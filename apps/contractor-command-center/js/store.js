/* CCC.Store V6.1 — Personal Workspace (IndexedDB) + Present fixture cô lập.
   - Mở lần đầu: workspace TRỐNG (không nạp baseSeed).
   - Dữ liệu demo cũ localStorage 'ccc-demo-v1': phát hiện, KHÔNG tự xóa/ghi đè;
     UI hỏi: tải backup / mở trong Present / giữ nguyên.
   - Present Mode dùng fixture seed riêng; thoát Present quay về workspace nguyên vẹn.
   - Đính kèm lưu IndexedDB, không nhét file lớn vào localStorage. Không gửi dữ liệu ra ngoài. */
(function () {
  'use strict';
  var LEGACY_KEY = 'ccc-demo-v1';
  var WS_LS_KEY = 'ccc-workspace-v61-fallback';
  var PRESENT_LS_KEY = 'ccc-present-fixture-v61';
  var DB_NAME = 'ccc-workspace-v61';
  var state = null;            // state hiện hành (workspace hoặc fixture khi Present)
  var workspaceState = null;   // giữ nguyên khi vào Present
  var mode = 'workspace';      // 'workspace' | 'present'
  var listeners = [];
  var legacyInfo = null;
  var idb = null, idbReady = null, memFallback = null;

  function ls() { try { if (typeof localStorage !== 'undefined' && localStorage) return localStorage; } catch (e) {} return null; }
  function core() { return (typeof window !== 'undefined' && window.CCC && window.CCC.WsCore) || null; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function notify() { listeners.forEach(function (fn) { try { fn(state); } catch (e) {} }); }
  function emptyWs() { var c = core(); return c ? c.emptyWorkspace() : { version: 'ccc-workspace-v61', mode: 'workspace', contractors: [], contracts: [], workers: [], auditLog: [] }; }
  /* Mọi đường nạp state workspace (Import JSON thô, restore backup, đọc lại từ
     IndexedDB/localStorage) đi qua CÙNG chuẩn hoá của WsCore: dựng lại catalogue
     127 mục + hạ trạng thái tự phong theo gate thật (R06/R07). State hỏng cấu trúc
     (thiếu mảng lõi) không chuẩn hoá được thì giữ nguyên để lớp validate báo lỗi. */
  function normalizeWs(o) {
    var c = core();
    if (!c || !o || o.version !== 'ccc-workspace-v61') return { state: o, repairs: [] };
    var vs = c.validateWorkspaceState ? c.validateWorkspaceState(o) : { ok: false };
    if (!vs.ok) return { state: o, repairs: [] };
    return c.normalizeWorkspaceState(o);
  }

  /* ---------- IndexedDB ---------- */
  function openDb() {
    if (idbReady) return idbReady;
    idbReady = new Promise(function (resolve) {
      if (typeof indexedDB === 'undefined') { resolve(null); return; }
      var req;
      try { req = indexedDB.open(DB_NAME, 1); } catch (e) { resolve(null); return; }
      req.onupgradeneeded = function () {
        var db = req.result;
        if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv');
        if (!db.objectStoreNames.contains('attachments')) db.createObjectStore('attachments', { keyPath: 'id' });
      };
      req.onsuccess = function () { idb = req.result; resolve(idb); };
      req.onerror = function () { resolve(null); };
    });
    return idbReady;
  }
  function idbGet(store, key) {
    return openDb().then(function (db) {
      if (!db) return null;
      return new Promise(function (resolve) {
        var rq = db.transaction(store, 'readonly').objectStore(store).get(key);
        rq.onsuccess = function () { resolve(rq.result || null); };
        rq.onerror = function () { resolve(null); };
      });
    });
  }
  function idbPut(store, value, key) {
    return openDb().then(function (db) {
      if (!db) return false;
      return new Promise(function (resolve) {
        var tx = db.transaction(store, 'readwrite');
        if (key !== undefined) tx.objectStore(store).put(value, key); else tx.objectStore(store).put(value);
        tx.oncomplete = function () { resolve(true); };
        tx.onerror = function () { resolve(false); };
      });
    });
  }
  function idbAll(store) {
    return openDb().then(function (db) {
      if (!db) return [];
      return new Promise(function (resolve) {
        var rq = db.transaction(store, 'readonly').objectStore(store).getAll();
        rq.onsuccess = function () { resolve(rq.result || []); };
        rq.onerror = function () { resolve([]); };
      });
    });
  }
  function idbDelete(store, key) {
    return openDb().then(function (db) {
      if (!db) return false;
      return new Promise(function (resolve) {
        var tx = db.transaction(store, 'readwrite');
        tx.objectStore(store).delete(key);
        tx.oncomplete = function () { resolve(true); };
        tx.onerror = function () { resolve(false); };
      });
    });
  }

  /* ---------- load / save ---------- */
  function detectLegacy() {
    var store = ls(); var c = core();
    if (!store || !c) { legacyInfo = null; return null; }
    legacyInfo = c.detectLegacy(store.getItem(LEGACY_KEY));
    return legacyInfo;
  }
  function load() {
    detectLegacy();
    if (state) return state;
    // Đồng bộ: fallback localStorage (chỉ khi IDB không có) — mặc định TRỐNG.
    var store = ls(); var raw = store ? store.getItem(WS_LS_KEY) : memFallback;
    if (raw) {
      try { var o = JSON.parse(raw); if (o && o.version === 'ccc-workspace-v61') workspaceState = normalizeWs(o).state; } catch (e) {}
    }
    if (!workspaceState) workspaceState = emptyWs();
    workspaceState.snapshotDatetime = new Date().toISOString();
    state = workspaceState; mode = 'workspace';
    return state;
  }
  /* Nạp IndexedDB bất đồng bộ; xong thì notify để UI render lại đúng dữ liệu thật. */
  function ready() {
    load();
    return idbGet('kv', 'workspace').then(function (saved) {
      if (saved && saved.version === 'ccc-workspace-v61' && mode === 'workspace') {
        workspaceState = normalizeWs(saved).state;
        workspaceState.snapshotDatetime = new Date().toISOString();
        state = workspaceState;
        notify();
      } else if (!saved) {
        return saveAsync();
      }
      return state;
    });
  }
  function save() {
    if (!state) load();
    if (mode === 'present') {
      var store = ls();
      if (store) { try { store.setItem(PRESENT_LS_KEY, JSON.stringify(state)); } catch (e) {} }
      notify(); return true;
    }
    workspaceState = state;
    state.snapshotDatetime = new Date().toISOString();
    saveAsync();
    notify(); return true;
  }
  function saveAsync() {
    var snapshot = clone(workspaceState || state);
    return openDb().then(function (db) {
      if (db) return idbPut('kv', snapshot, 'workspace');
      var store = ls(); var raw = JSON.stringify(snapshot);
      if (store) { try { store.setItem(WS_LS_KEY, raw); } catch (e) { memFallback = raw; } }
      else memFallback = raw;
      return true;
    });
  }
  function get() { if (!state) load(); return state; }
  function setState(next) {
    if (next && next.version === 'ccc-workspace-v61') next = normalizeWs(next).state;
    state = next; if (mode === 'workspace') workspaceState = next; return state;
  }

  /* ---------- Present fixture cô lập ---------- */
  function enterPresent() {
    load();
    if (mode === 'present') return state;
    workspaceState = state; saveAsync();
    var store = ls(); var raw = store ? store.getItem(PRESENT_LS_KEY) : null;
    var fixture = null;
    if (raw) { try { var o = JSON.parse(raw); if (o && o.version === 'ccc-demo-v1') fixture = o; } catch (e) {} }
    state = fixture || window.CCC.Seed.baseSeed();
    mode = 'present'; notify(); return state;
  }
  function exitPresent() {
    if (mode !== 'present') return state;
    state = workspaceState || emptyWs(); mode = 'workspace';
    state.snapshotDatetime = new Date().toISOString();
    notify(); return state;
  }
  function isPresent() { return mode === 'present'; }
  /* reset(): ngữ nghĩa cũ = reset fixture Present (test hồi quy + nút trong Present).
     KHÔNG dùng để reset workspace — dùng resetWorkspace(). */
  function reset() {
    if (mode !== 'present') { load(); workspaceState = state; mode = 'present'; }
    state = window.CCC.Seed.baseSeed(); save(); return state;
  }
  function resetWorkspace() {
    workspaceState = emptyWs(); state = workspaceState; mode = 'workspace';
    var store = ls(); if (store) { try { store.removeItem(WS_LS_KEY); } catch (e) {} }
    saveAsync();
    // Xóa đính kèm workspace (người dùng đã xác nhận 2 bước ở UI); legacy demo giữ nguyên.
    idbAll('attachments').then(function (all) {
      all.forEach(function (a) { idbDelete('attachments', a.id); });
    });
    notify(); return state;
  }
  function legacyBackupText() { var store = ls(); return store ? store.getItem(LEGACY_KEY) : null; }
  function openLegacyInPresent() {
    var raw = legacyBackupText(); if (!raw) return { ok: false, error: 'Không có dữ liệu demo cũ.' };
    var res = importJSON(raw);
    return res;
  }

  /* ---------- export / import ---------- */
  function exportJSON() { return JSON.stringify(get(), null, 2); }
  var CORE_ARRAYS = ['contractors','contracts','workers','ptw','ncrs','criticalControls','gates','stopWorks',
    'hsseTeam','swms','incidents','tasks','capas','verificationChecks','trainingRecords','workHoursRecords',
    'contractHoursYTD','prequalifications','relationships','workPlans','executionAuthorizations'];
  var ID_ARRAYS = ['contractors','contracts','workers','ptw','ncrs','criticalControls','stopWorks','incidents','tasks','capas','swms','workPlans'];
  var VALID_ROLES = ['A1','A2','A3','A4','A6','A7','A8','A9','A10','B1','B2','B3','SEC','EPC','contract-authority','GĐDA','GUEST'];
  function importJSON(text) {
    var o;
    try { o = JSON.parse(text); } catch (e) {
      return { ok: false, error: 'File không phải JSON hợp lệ. Dữ liệu hiện tại còn nguyên.' };
    }
    // Backup workspace V6.1
    if (o && o.format === 'ccc-workspace-backup') {
      var c = core(); var r = c.restoreBackup(o);
      if (!r.ok) return r;
      return restoreWorkspaceBackup(o);
    }
    if (o && o.version === 'ccc-workspace-v61') {
      /* State thô (không wrapper backup/checksum) đi qua CÙNG chuẩn hoá như restore
         backup (R06): đủ mảng lõi mới nạp; catalogue 127 mục được dựng lại, khóa
         cứng/LAW đã tắt bật lại, status/stage/lifecycle tự phong hạ theo gate thật.
         Thiếu mảng lõi là từ chối, dữ liệu hiện tại giữ nguyên (không crash sau nạp). */
      var c2 = core();
      var vs = c2 && c2.validateWorkspaceState ? c2.validateWorkspaceState(o) : { ok: false, error: 'Chưa nạp được lõi kiểm chứng.' };
      if (!vs.ok) return { ok: false, error: vs.error };
      var normRes = c2.normalizeWorkspaceState(o);
      workspaceState = o; state = o; mode = 'workspace';
      log('workspace-imported', 'Nạp state workspace từ file Import (không qua backup/checksum).'
        + (normRes.repairs.length ? ' Chuẩn hoá khi nạp sửa ' + normRes.repairs.length + ' mục: '
          + normRes.repairs.slice(0, 10).join(' | ') + (normRes.repairs.length > 10 ? ' | …' : '') : ''));
      save();
      return { ok: true, contracts: o.contracts.length, workers: o.workers.length, workspace: true,
        repairs: normRes.repairs };
    }
    if (!o || typeof o !== 'object' || Array.isArray(o))
      return { ok: false, error: 'File import phải là dữ liệu dạng object JSON. Dữ liệu hiện tại còn nguyên.' };
    if (o.version !== 'ccc-demo-v1')
      return { ok: false, error: 'Phiên bản dữ liệu không khớp (nhận "' + (o.version || '(thiếu)') + '"). Dữ liệu hiện tại còn nguyên.' };
    var missing = CORE_ARRAYS.filter(function (k) { return !Array.isArray(o[k]); });
    if (missing.length)
      return { ok: false, error: 'File thiếu dữ liệu lõi (' + missing.join(', ') + '). Dữ liệu hiện tại còn nguyên.' };
    if (!o.simops || !Array.isArray(o.simops.scenarios) || !o.emergencyReadiness ||
        !Array.isArray(o.emergencyReadiness.gaps) || !Array.isArray(o.emergencyReadiness.coverage))
      return { ok: false, error: 'File thiếu khối SIMOPS/ứng cứu — không nạp. Dữ liệu hiện tại còn nguyên.' };
    for (var ai = 0; ai < CORE_ARRAYS.length; ai++) {
      var arr = o[CORE_ARRAYS[ai]];
      for (var aj = 0; aj < arr.length; aj++) {
        if (!arr[aj] || typeof arr[aj] !== 'object' || Array.isArray(arr[aj]))
          return { ok: false, error: 'File có bản ghi hỏng trong "' + CORE_ARRAYS[ai] + '" (vị trí ' + (aj + 1) + '). Dữ liệu hiện tại còn nguyên.' };
      }
    }
    for (var di = 0; di < ID_ARRAYS.length; di++) {
      var key = ID_ARRAYS[di], seen = {};
      for (var dj = 0; dj < o[key].length; dj++) {
        var rec = o[key][dj], id = rec.id != null ? rec.id : rec.code;
        if (id == null || id === '') continue;
        if (seen[id]) return { ok: false, error: 'Trùng mã trong file import: "' + key + '" có 2 bản ghi "' + id + '". Dữ liệu hiện tại còn nguyên.' };
        seen[id] = true;
      }
    }
    var snap = o.snapshotDatetime ? new Date(o.snapshotDatetime) : null;
    if (!snap || isNaN(snap.getTime()))
      return { ok: false, error: 'File thiếu thời điểm mô phỏng hợp lệ — không nạp. Dữ liệu hiện tại còn nguyên.' };
    if (snap.getTime() > new Date('2026-12-11T07:00:00+07:00').getTime())
      return { ok: false, error: 'Thời điểm mô phỏng trong file ở tương lai so với mốc demo 11/12/2026 — import bị từ chối, dữ liệu hiện tại còn nguyên.' };
    if (o.currentRole && VALID_ROLES.indexOf(o.currentRole) < 0)
      return { ok: false, error: 'Vai trò mô phỏng không thuộc cơ cấu Ban HSSE — không nạp. Dữ liệu hiện tại còn nguyên.' };
    if (!Array.isArray(o.auditLog)) o.auditLog = [];
    // Dữ liệu demo chỉ vào Present fixture, không trộn vào workspace thật.
    if (mode !== 'present') { load(); workspaceState = state; }
    state = o; mode = 'present'; save();
    log('import', 'Nạp dữ liệu demo JSON vào Present fixture (' + o.contracts.length + ' hợp đồng). Workspace thật giữ nguyên.');
    save();
    return { ok: true, contracts: o.contracts.length, workers: o.workers.length, present: true };
  }
  function restoreWorkspaceBackup(obj) {
    var c = core(); var r = c.restoreBackup(obj);
    if (!r.ok) return r;
    workspaceState = r.state; state = r.state; mode = 'workspace';
    saveAsync();
    // Khôi phục đính kèm (base64 → Blob trong IndexedDB)
    var jobs = (r.attachments || []).map(function (a) {
      var blob = null;
      try {
        var bin = atob(a.dataBase64 || ''); var bytes = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        blob = new Blob([bytes], { type: a.type || 'application/octet-stream' });
      } catch (e) {}
      return idbPut('attachments', { id: a.id, docId: a.docId || '', name: a.name, size: a.size, type: a.type, blob: blob });
    });
    return Promise.all(jobs).then(function () { notify(); return { ok: true, counts: r.counts, workspace: true,
      repairs: r.repairs || [],
      contracts: r.state.contracts.length, workers: r.state.workers.length }; });
  }
  function makeBackup() {
    return idbAll('attachments').then(function (all) {
      return Promise.all(all.map(function (a) {
        if (!a.blob || !a.blob.arrayBuffer) return { id: a.id, docId: a.docId, name: a.name, size: a.size, type: a.type, dataBase64: '' };
        return a.blob.arrayBuffer().then(function (buf) {
          var bytes = new Uint8Array(buf), bin = '';
          for (var i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode.apply(null, bytes.slice(i, i + 8192));
          return { id: a.id, docId: a.docId, name: a.name, size: a.size, type: a.type, dataBase64: btoa(bin) };
        });
      })).then(function (atts) { return core().makeBackup(workspaceState || get(), atts); });
    });
  }
  /* ---------- đính kèm ---------- */
  function putAttachment(meta, blob) {
    var rec = { id: meta.id || ('ATT-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7)), docId: meta.docId || '', name: meta.name, size: meta.size, type: meta.type, blob: blob };
    return idbPut('attachments', rec).then(function (ok) {
      if (!ok) throw new Error('IndexedDB không khả dụng — không lưu được file đính kèm trên trình duyệt này.');
      return rec;
    });
  }
  function listAttachments() {
    return idbAll('attachments').then(function (all) {
      return all.map(function (a) { return { id: a.id, docId: a.docId, name: a.name, size: a.size, type: a.type }; });
    });
  }
  function getAttachment(id) { return idbGet('attachments', id); }
  function deleteAttachment(id) { return idbDelete('attachments', id); }
  function storageEstimate() {
    if (typeof navigator !== 'undefined' && navigator.storage && navigator.storage.estimate)
      return navigator.storage.estimate();
    return Promise.resolve(null);
  }

  function log(action, detail) {
    var s = get();
    if (!Array.isArray(s.auditLog)) s.auditLog = [];
    var snap = null;
    try {
      if (window.CCC && window.CCC.Clock) snap = window.CCC.Clock.iso(s);
      else if (s.snapshotDatetime) snap = new Date(s.snapshotDatetime).toISOString();
    } catch (e) {}
    if (!snap) snap = new Date().toISOString();
    var entry = { ts: snap, snapshotTs: snap, machineTs: new Date().toISOString(),
      actor: s.currentRole || 'A1', action: action, detail: detail || '' };
    s.auditLog.push(entry); return entry;
  }
  function setRole(role) {
    var s = get(); s.currentRole = role;
    log('role-changed', 'Vai trò hiện tại: ' + role + ' (mô phỏng thẩm quyền — không phải phân quyền thật).');
    save(); return role;
  }
  function subscribe(fn) {
    if (typeof fn !== 'function') return function () {};
    listeners.push(fn);
    return function () { var i = listeners.indexOf(fn); if (i >= 0) listeners.splice(i, 1); };
  }
  window.CCC = window.CCC || {};
  window.CCC.Store = {
    KEY: LEGACY_KEY, VERSION: 'ccc-demo-v1', WORKSPACE_VERSION: 'ccc-workspace-v61',
    get: get, load: load, ready: ready, save: save, saveAsync: saveAsync, reset: reset,
    resetWorkspace: resetWorkspace, setState: setState, exportJSON: exportJSON, importJSON: importJSON,
    log: log, setRole: setRole, subscribe: subscribe,
    mode: function () { return mode; }, isPresent: isPresent,
    enterPresent: enterPresent, exitPresent: exitPresent,
    legacyInfo: function () { return legacyInfo || detectLegacy(); },
    legacyBackupText: legacyBackupText, openLegacyInPresent: openLegacyInPresent,
    makeBackup: makeBackup, restoreWorkspaceBackup: restoreWorkspaceBackup,
    putAttachment: putAttachment, listAttachments: listAttachments,
    getAttachment: getAttachment, deleteAttachment: deleteAttachment,
    storageEstimate: storageEstimate
  };
})();
