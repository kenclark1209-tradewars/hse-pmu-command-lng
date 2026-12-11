/* CCC app — hash router, init, role/lang switch, Reset/Import/Export, Present. */
(function () {
  var ROUTES = ['my-work', 'contractors', 'readiness', 'field', 'remediation', 'evaluation', 'present'];
  var current = { route: 'my-work', params: {} };

  function norm(s) {
    return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd').replace(/Đ/g, 'd').toLowerCase().trim();
  }
  function store() { return (window.CCC && CCC.Store) || null; }
  function state() {
    var s = store();
    if (!s) return null;
    // Store thật expose get() (không có .state).
    try { if (typeof s.get === 'function') { var g = s.get(); if (g) return g; } } catch (e) {}
    return s.state || null;
  }
  function roleOf(st) { return (st && (st.currentRole || st.role)) || 'A1'; }
  function t(k) { return (window.CCC && CCC.I18N) ? CCC.I18N.t(k) : k; }

  function parseHash() {
    var raw = (location.hash || '#/my-work').replace(/^#\/?/, '');
    var parts = raw.split('?');
    var route = parts[0] || 'my-work';
    if (ROUTES.indexOf(route) === -1) route = 'my-work';
    var params = {};
    if (parts[1]) {
      parts[1].split('&').forEach(function (kv) {
        var p = kv.split('=');
        if (p[0]) params[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || '');
      });
    }
    return { route: route, params: params };
  }

  function navCounts() {
    var st = state();
    var set = function (id, n, okWhenZero) {
      var el = document.getElementById(id);
      if (!el) return;
      el.textContent = (n > 0) ? String(n) : '';
      el.classList.toggle('ok', !!okWhenZero && n === 0);
    };
    if (!st) return;
    var arr = function (k) { return (st[k] && st[k].slice) ? st[k] : []; };
    var ptws = arr('ptw').length ? arr('ptw') : arr('ptws');
    var ncrs = arr('ncrs');
    var incs = arr('incidents');
    var sws = arr('stopWorks');
    var ccs = arr('criticalControls');
    var isOpen = function (x) { return !/^(da dong|dong|da go|closed|released|hoan thanh|da cap xong)\b/.test(norm(x.status || x.state || '')); };
    var overdue = 0;
    try {
      if (window.CCC && CCC.KPI) {
        ['overduePTW', 'overdueNCR'].forEach(function (fnName) {
          if (!CCC.KPI[fnName]) return;
          var r = CCC.KPI[fnName](st, new Date());
          overdue += Array.isArray(r) ? r.length : ((r && (r.count !== undefined ? r.count : (r.items || []).length)) || 0);
        });
      }
    } catch (e) { /* fallback below */ }
    var decisions = sws.filter(isOpen).length
      + ccs.filter(function (c) { return /mat hieu luc/.test(norm(c.status || '')); }).length
      + ncrs.filter(function (n) { return /major/i.test(String(n.level || n.severity || '')) && isOpen(n); }).length;
    set('count-my-work', decisions);
    set('count-contractors', arr('contractors').length);
    set('count-readiness', arr('contracts').filter(function (c) { return !/du dieu kien/.test(norm(c.stageGateState || c.gateState || '')); }).length);
    set('count-field', ptws.filter(isOpen).length + ccs.filter(function (c) { var s = norm(c.status || ''); return !/hieu luc/.test(s) || /suy giam|mat|het/.test(s); }).length);
    set('count-remediation', incs.filter(isOpen).length + ncrs.filter(isOpen).length + sws.filter(isOpen).length);
    var el = document.getElementById('count-evaluation');
    if (el) el.textContent = '';
    var foot = document.getElementById('footState');
    if (foot && st) {
      foot.textContent = 'State v' + (st.version || '?') + ' · ' + arr('contractors').length
        + ' nhà thầu · ' + arr('contracts').length + ' hợp đồng · audit log '
        + (arr('auditLog').length) + ' mục';
    }
  }

  function render() {
    current = parseHash();
    document.querySelectorAll('.nav-item').forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('data-route') === current.route);
    });
    var el = document.getElementById('view');
    if (!el) return;
    try {
      if (current.route === 'present') { renderPresent(el); }
      else if (window.CCC && CCC.Views && CCC.Views.render) {
        CCC.Views.render(current.route, el, current.params);
      } else {
        el.innerHTML = '<div class="notice warn">views.js chưa nạp được — kiểm tra thứ tự script trong index.html.</div>';
      }
    } catch (err) {
      el.innerHTML = '<div class="notice warn"><b>Lỗi render route “' + current.route + '”:</b> '
        + String(err && err.message || err) + '</div>';
    }
    navCounts();
    window.scrollTo(0, 0);
  }

  function renderPresent(el) {
    if (window.CCC && CCC.Present && typeof CCC.Present.start === 'function') {
      CCC.Present.start(el);
      return;
    }
    el.innerHTML = '<div class="view-head"><div><h2>▶ ' + t('app.present').replace('▶ ', '') + '</h2>'
      + '<p class="lede">Chế độ trình diễn 7 bước (Interview Presentation Mode) — do worker khác viết sau.</p></div></div>'
      + '<div class="notice warn"><b>Đang hoàn thiện.</b> Chế độ trình diễn (CCC.Present) chưa được bàn giao — '
      + 'hiện vẫn dùng được toàn bộ 6 nhóm nghiệp vụ qua sidebar. '
      + 'Quay lại <a href="#/my-work">Việc của tôi</a> để tiếp tục trình diễn thủ công.</div>'
      + '<div class="panel"><h3>Các bước trình diễn dự kiến (theo thiết kế V1.1)</h3>'
      + '<ol><li>Bối cảnh dự án + cơ cấu 12 người V4-A</li><li>Passport 360° nhà thầu</li>'
      + '<li>Stage-Gate G0–G7: lập kế hoạch vs cho phép bắt đầu</li><li>Hiện trường: PTW, SIMOPS, kiểm soát trọng yếu</li>'
      + '<li>Khắc phục: sự cố → NCR → CAPA → Stop Work</li><li>Scorecard 4 đầu ra độc lập + xếp hạng</li>'
      + '<li>Kết luận + đề xuất cải thiện</li></ol></div>';
  }

  // Ngôn ngữ CHỈ giữ trong CCC.I18N — KHÔNG ghi state.lang vào state
  // (Export JSON phải sạch, không lẫn UI state).
  function applyLang(lang) {
    if (window.CCC && CCC.I18N) CCC.I18N.setLang(lang);
    render();
  }

  function applyRole(role) {
    var s = store();
    // Store thật có setRole() — ghi audit log + lưu; fallback: gán currentRole.
    if (s && typeof s.setRole === 'function') { try { s.setRole(role); } catch (e) {} }
    else {
      var st = state();
      if (st) { st.currentRole = role; st.role = role; }
      if (s && s.log) { try { s.log('role.change', { role: role }); } catch (e) {} }
      if (s && s.save) { try { s.save(); } catch (e) {} }
    }
    render();
  }

  function bindChrome() {
    var vi = document.getElementById('btnLangVi');
    var en = document.getElementById('btnLangEn');
    if (vi) vi.addEventListener('click', function () { applyLang('vi'); });
    if (en) en.addEventListener('click', function () { applyLang('en'); });
    var rs = document.getElementById('roleSelect');
    if (rs) rs.addEventListener('change', function () { applyRole(rs.value); });
    var bp = document.getElementById('btnPresent');
    if (bp) bp.addEventListener('click', function () { location.hash = '#/present'; });
    var be = document.getElementById('btnExport');
    if (be) be.addEventListener('click', function () {
      var s = store();
      var text = '';
      try { text = (s && s.exportJSON) ? s.exportJSON() : JSON.stringify(state() || {}, null, 2); }
      catch (e) { alert('Export lỗi: ' + e.message); return; }
      var blob = new Blob([text], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'ccc-demo-export-' + new Date().toISOString().slice(0, 10) + '.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
      if (s && s.log) { try { s.log('export', {}); } catch (e) {} }
    });
    var bi = document.getElementById('btnImport');
    var fi = document.getElementById('importFile');
    if (bi && fi) {
      bi.addEventListener('click', function () { fi.click(); });
      fi.addEventListener('change', function () {
        var f = fi.files && fi.files[0];
        if (!f) return;
        var r = new FileReader();
        r.onload = function () {
          var s = store();
          try {
            var res = (s && s.importJSON) ? s.importJSON(String(r.result)) : null;
            // Store thật trả {ok:false, error} thay vì throw.
            if (res && res.ok === false) { alert('Import lỗi: ' + (res.error || 'dữ liệu không hợp lệ')); return; }
            if (!res) throw new Error('Store.importJSON chưa có');
            render();
          } catch (e) { alert('Import lỗi: ' + e.message); }
        };
        r.readAsText(f);
        fi.value = '';
      });
    }
    var br = document.getElementById('btnReset');
    if (br) br.addEventListener('click', function () {
      if (!confirm('Reset Demo về dữ liệu giả lập gốc? Mọi thay đổi trong phiên này sẽ mất.')) return;
      var s = store();
      try { if (s && s.reset) s.reset(); } catch (e) { alert('Reset lỗi: ' + e.message); return; }
      render();
    });
    window.addEventListener('hashchange', render);
  }

  function init() {
    var s = store();
    try { if (s && s.load) s.load(); } catch (e) { /* Store tự seed fallback */ }
    var st = state();
    // Ngôn ngữ mặc định VI trong CCC.I18N — không đọc/ghi state.lang.
    if (window.CCC && CCC.I18N) CCC.I18N.setLang('vi');
    var rs = document.getElementById('roleSelect');
    if (rs && st) rs.value = roleOf(st);
    bindChrome();
    if (!location.hash) location.hash = '#/my-work';
    render();
  }

  window.CCC = window.CCC || {};
  window.CCC.App = { render: render, current: function () { return current; } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
