// CCC.Store — trạng thái demo + persistence (localStorage) + audit log mô phỏng.
// Single-User Interactive Demo. KHÔNG mật khẩu, KHÔNG dữ liệu thật, KHÔNG Auth.
// Script nối tiếp sau js/seed.js; gán vào window.CCC. Vanilla JS, không dep.
(function () {
  'use strict';

  var KEY = 'ccc-demo-v1';
  var VERSION = 'ccc-demo-v1';

  var state = null;
  var listeners = [];
  var memFallback = null; // dùng khi localStorage không có (VD: chạy test Node)

  function ls() {
    try {
      if (typeof localStorage !== 'undefined' && localStorage) return localStorage;
    } catch (e) { /* localStorage bị chặn — dùng bộ nhớ tạm */ }
    return null;
  }

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function notify() {
    for (var i = 0; i < listeners.length; i++) {
      try { listeners[i](state); } catch (e) { /* listener lỗi không được phá state */ }
    }
  }

  function get() {
    if (!state) load();
    return state;
  }

  // Đọc state đã lưu; chưa có thì khởi tạo từ baseSeed (fixture nhỏ).
  function load() {
    var store = ls();
    var raw = store ? store.getItem(KEY) : memFallback;
    if (!raw) {
      state = window.CCC.Seed.baseSeed();
      return state;
    }
    try {
      state = JSON.parse(raw);
    } catch (e) {
      state = window.CCC.Seed.baseSeed();
    }
    if (!state || state.version !== VERSION || !Array.isArray(state.contracts)) {
      state = window.CCC.Seed.baseSeed();
    }
    return state;
  }

  function save() {
    var raw = JSON.stringify(get());
    var store = ls();
    if (store) { try { store.setItem(KEY, raw); } catch (e) { memFallback = raw; } }
    else { memFallback = raw; }
    notify();
    return true;
  }

  function reset() {
    state = window.CCC.Seed.baseSeed();
    save();
    return state;
  }

  function setState(next) {
    state = next;
    return state;
  }

  function exportJSON() {
    return JSON.stringify(get(), null, 2);
  }

  // Import: kiểm tra đầy đủ TRƯỚC khi thay dữ liệu đang dùng — file hỏng bị
  // từ chối với lý do tiếng Việt, dữ liệu hiện tại còn nguyên (QA-009).
  var CORE_ARRAYS = ['contractors', 'contracts', 'workers', 'ptw', 'ncrs', 'criticalControls',
    'gates', 'stopWorks', 'hsseTeam', 'swms', 'incidents', 'tasks', 'capas',
    'verificationChecks', 'trainingRecords', 'workHoursRecords', 'contractHoursYTD',
    'prequalifications', 'relationships', 'workPlans', 'executionAuthorizations'];
  var ID_ARRAYS = ['contractors', 'contracts', 'workers', 'ptw', 'ncrs', 'criticalControls',
    'stopWorks', 'incidents', 'tasks', 'capas', 'swms', 'workPlans'];
  var VALID_ROLES = ['A1', 'A2', 'A3', 'A4', 'A6', 'A7', 'A8', 'A9', 'A10',
    'B1', 'B2', 'B3', 'SEC', 'EPC', 'contract-authority', 'GĐDA', 'GUEST'];
  var SNAPSHOT = '2026-12-11T07:00:00+07:00';

  function importJSON(text) {
    var o;
    try {
      o = JSON.parse(text);
    } catch (e) {
      return { ok: false, error: 'File không phải JSON hợp lệ. Hãy chọn file đã xuất (Export) từ demo này. Dữ liệu hiện tại còn nguyên.' };
    }
    if (!o || typeof o !== 'object' || Array.isArray(o)) {
      return { ok: false, error: 'File import phải là dữ liệu demo dạng object JSON. Dữ liệu hiện tại còn nguyên.' };
    }
    if (o.version !== VERSION) {
      return { ok: false, error: 'Phiên bản dữ liệu không khớp (cần bản demo hiện tại, nhận "' + (o.version || '(thiếu)') + '"). Hãy Export lại từ demo này rồi Import. Dữ liệu hiện tại còn nguyên.' };
    }
    var missing = CORE_ARRAYS.filter(function (k) { return !Array.isArray(o[k]); });
    if (missing.length) {
      return { ok: false, error: 'File thiếu dữ liệu lõi (' + missing.join(', ') + ') — không nạp file chưa đủ cấu trúc. Dữ liệu hiện tại còn nguyên.' };
    }
    if (!o.simops || !Array.isArray(o.simops.scenarios) ||
        !o.emergencyReadiness || !Array.isArray(o.emergencyReadiness.gaps) ||
        !Array.isArray(o.emergencyReadiness.coverage)) {
      return { ok: false, error: 'File thiếu khối SIMOPS/ứng cứu — không nạp. Dữ liệu hiện tại còn nguyên.' };
    }
    // Bản ghi null/không phải object trong mảng lõi → từ chối (không phá màn hình).
    for (var ai = 0; ai < CORE_ARRAYS.length; ai++) {
      var arr = o[CORE_ARRAYS[ai]];
      for (var aj = 0; aj < arr.length; aj++) {
        if (!arr[aj] || typeof arr[aj] !== 'object' || Array.isArray(arr[aj])) {
          return { ok: false, error: 'File có bản ghi hỏng trong "' + CORE_ARRAYS[ai] + '" (vị trí ' + (aj + 1) + '). Import bị từ chối, dữ liệu hiện tại còn nguyên.' };
        }
      }
    }
    // Trùng mã ở mọi quần thể có mã (kể cả lao động).
    for (var di = 0; di < ID_ARRAYS.length; di++) {
      var key = ID_ARRAYS[di];
      var seen = {};
      for (var dj = 0; dj < o[key].length; dj++) {
        var rec = o[key][dj];
        var id = rec.id != null ? rec.id : rec.code;
        if (id == null || id === '') continue;
        if (seen[id]) return { ok: false, error: 'Trùng mã trong file import: "' + key + '" có 2 bản ghi "' + id + '". Import bị từ chối, dữ liệu hiện tại còn nguyên.' };
        seen[id] = true;
      }
    }
    var snap = o.snapshotDatetime ? new Date(o.snapshotDatetime) : null;
    if (!snap || isNaN(snap.getTime())) {
      return { ok: false, error: 'File thiếu thời điểm mô phỏng hợp lệ — không nạp. Dữ liệu hiện tại còn nguyên.' };
    }
    if (snap.getTime() > new Date(SNAPSHOT).getTime()) {
      return { ok: false, error: 'Thời điểm mô phỏng trong file (' + o.snapshotDatetime + ') ở tương lai so với mốc demo 11/12/2026 07:00 — nạp sẽ làm sai mọi hạn quá hạn. Import bị từ chối, dữ liệu hiện tại còn nguyên.' };
    }
    if (o.currentRole && VALID_ROLES.indexOf(o.currentRole) < 0) {
      return { ok: false, error: 'Vai trò mô phỏng "' + o.currentRole + '" trong file không thuộc cơ cấu Ban HSSE — không nạp. Dữ liệu hiện tại còn nguyên.' };
    }
    if (!Array.isArray(o.auditLog)) o.auditLog = [];
    state = o;
    save();
    log('import', 'Nạp dữ liệu JSON thành công (' + o.contracts.length + ' hợp đồng, ' + o.workers.length + ' lao động).');
    save();
    return { ok: true, contracts: o.contracts.length, workers: o.workers.length };
  }

  // Ghi audit log mô phỏng: mọi thao tác (gỡ dừng, khôi phục CC, quyết định...)
  // đều ghi lại với vai trò mô phỏng hiện tại (state.currentRole).
  // AUD-001: audit log ghi cả snapshotTs (giờ mô phỏng) và machineTs (giờ máy).
  function log(action, detail) {
    var s = get();
    if (!Array.isArray(s.auditLog)) s.auditLog = [];
    var snap = null;
    try {
      if (window.CCC && window.CCC.Clock) snap = window.CCC.Clock.iso(s);
      else if (s.snapshotDatetime) snap = new Date(s.snapshotDatetime).toISOString();
    } catch (e) {}
    if (!snap) snap = new Date().toISOString();
    var entry = {
      ts: snap, snapshotTs: snap, machineTs: new Date().toISOString(),
      actor: s.currentRole || 'A1',
      action: action,
      detail: detail || ''
    };
    s.auditLog.push(entry);
    return entry;
  }

  function setRole(role) {
    var s = get();
    s.currentRole = role;
    log('role-changed', 'Vai trò mô phỏng hiện tại: ' + role + ' (mô phỏng nghiệp vụ — không phải phân quyền thật).');
    save();
    return role;
  }

  function subscribe(fn) {
    if (typeof fn !== 'function') return function () {};
    listeners.push(fn);
    return function unsubscribe() {
      var i = listeners.indexOf(fn);
      if (i >= 0) listeners.splice(i, 1);
    };
  }

  window.CCC = window.CCC || {};
  window.CCC.Store = {
    KEY: KEY,
    VERSION: VERSION,
    get: get,
    load: load,
    save: save,
    reset: reset,
    setState: setState,
    exportJSON: exportJSON,
    importJSON: importJSON,
    log: log,
    setRole: setRole,
    subscribe: subscribe
  };
})();
