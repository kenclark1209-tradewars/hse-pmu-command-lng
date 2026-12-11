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

  // Import: validate version + cấu trúc tối thiểu, báo lỗi rõ nếu sai.
  // KHÔNG tự sửa dữ liệu sai — trả {ok:false, error} để UI hiển thị.
  function importJSON(text) {
    var o;
    try {
      o = JSON.parse(text);
    } catch (e) {
      return { ok: false, error: 'JSON không hợp lệ: ' + e.message };
    }
    if (!o || typeof o !== 'object') {
      return { ok: false, error: 'Dữ liệu import phải là một object JSON.' };
    }
    if (o.version !== VERSION) {
      return { ok: false, error: 'version không khớp: cần "' + VERSION + '", nhận "' + (o.version || '(thiếu)') + '".' };
    }
    var missing = [];
    if (!Array.isArray(o.contractors)) missing.push('contractors');
    if (!Array.isArray(o.contracts)) missing.push('contracts');
    if (!Array.isArray(o.workers)) missing.push('workers');
    if (!Array.isArray(o.ptw)) missing.push('ptw');
    if (!Array.isArray(o.ncrs)) missing.push('ncrs');
    if (!Array.isArray(o.criticalControls)) missing.push('criticalControls');
    if (missing.length) {
      return { ok: false, error: 'Thiếu mảng bắt buộc: ' + missing.join(', ') + '.' };
    }
    if (!Array.isArray(o.auditLog)) o.auditLog = [];
    state = o;
    save();
    log('import', 'Import JSON thành công (' + o.contracts.length + ' hợp đồng, ' + o.workers.length + ' lao động).');
    save();
    return { ok: true, contracts: o.contracts.length, workers: o.workers.length };
  }

  // Ghi audit log mô phỏng: mọi thao tác (gỡ dừng, khôi phục CC, quyết định...)
  // đều ghi lại với vai trò mô phỏng hiện tại (state.currentRole).
  function log(action, detail) {
    var s = get();
    if (!Array.isArray(s.auditLog)) s.auditLog = [];
    var entry = {
      ts: new Date().toISOString(),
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
