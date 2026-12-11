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
    // UX-024: badge trung tính mặc định; đỏ chỉ khi có cảnh báo thật.
    var set = function (id, n, alert, title) {
      var el = document.getElementById(id);
      if (!el) return;
      el.textContent = (n > 0) ? String(n) : '';
      el.classList.toggle('alert', !!alert && n > 0);
      el.classList.toggle('ok', !alert && n > 0);
      if (title) { el.title = title; el.setAttribute('aria-label', title); }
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
          var r = CCC.KPI[fnName](st, (window.CCC && CCC.Clock) ? CCC.Clock.now(st) : undefined); // AUD-001: badge nav tính theo snapshot, không theo giờ máy
          overdue += Array.isArray(r) ? r.length : ((r && (r.count !== undefined ? r.count : (r.items || []).length)) || 0);
        });
      }
    } catch (e) { /* fallback below */ }
    var decisions = sws.filter(isOpen).length
      + ccs.filter(function (c) { return /mat hieu luc/.test(norm(c.status || '')); }).length
      + ncrs.filter(function (n) { return /major/i.test(String(n.level || n.severity || '')) && isOpen(n); }).length;
    var openSw = sws.filter(isOpen).length;
    var badCc = ccs.filter(function (c) { return /mat hieu luc/.test(norm(c.status || '')); }).length;
    set('count-my-work', decisions, openSw + badCc > 0, decisions + ' việc cần quyết định (Stop Work mở + CC mất hiệu lực + NCR Major mở)');
    set('count-contractors', arr('contractors').length, false, arr('contractors').length + ' nhà thầu (GIẢ ĐỊNH)');
    var notReady = arr('contracts').filter(function (c) { return !/du dieu kien/.test(norm(c.stageGateState || c.gateState || '')); }).length;
    set('count-readiness', notReady, false, notReady + ' hợp đồng chưa đủ điều kiện Stage-Gate');
    var openPtw = ptws.filter(isOpen).length;
    set('count-field', openPtw, badCc > 0, openPtw + ' PTW đang mở' + (badCc ? ' · ' + badCc + ' kiểm soát trọng yếu mất hiệu lực' : ''));
    var openRem = incs.filter(isOpen).length + ncrs.filter(isOpen).length + openSw;
    set('count-remediation', openRem, openSw > 0, openRem + ' mục khắc phục đang mở (sự cố + NCR + Stop Work)');
    var graded = 0;
    try {
      if (window.CCC && CCC.KPI && CCC.KPI.dashboard) {
        var dash = CCC.KPI.dashboard(st, (window.CCC && CCC.Clock) ? CCC.Clock.now(st) : undefined);
        graded = (dash.scorecards && dash.scorecards.graded) || 0;
      }
    } catch (e) {}
    set('count-evaluation', graded, false, graded + ' hợp đồng đã có hạng scorecard (còn lại chưa đủ dữ liệu)');
    var foot = document.getElementById('footState');
    if (foot && st) {
      foot.textContent = 'Dữ liệu mô phỏng · ' + arr('contractors').length
        + ' nhà thầu · ' + arr('contracts').length + ' hợp đồng · nhật ký thao tác '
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
    if (window.CCC && CCC.I18N && CCC.I18N.translateDom) CCC.I18N.translateDom(el);
    navCounts();
    // Chỉ cuộn về đầu khi đổi route; thao tác trong trang giữ vị trí cuộn.
    if (render._lastRoute !== current.route) window.scrollTo(0, 0);
    render._lastRoute = current.route;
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
      + '<li>Khắc phục: sự cố → NCR → CAPA → Stop Work</li><li>Scorecard 5 đầu ra độc lập + xếp hạng</li>'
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
    // UX-023: phản hồi nhìn thấy khi đổi vai.
    var labels = { A1: 'Trưởng ban HSSE — quyết gỡ Stop Work, EA có điều kiện, đóng NCR Major',
      A2: 'Phó Trưởng ban — gỡ Stop Work khi có ủy quyền', A3: 'Quản lý xây dựng',
      A4: 'Control of Work — kiểm chứng SIMOPS/PTW, không cấp PTW thay EPC',
      A6: 'Assurance Lead — xác minh CAPA, đề xuất Do Not Use', A7: 'Môi trường',
      A8: 'Ứng cứu khẩn cấp — quyết điểm thiếu hụt ứng cứu', A9: 'Đào tạo & Năng lực',
      A10: 'Hồ sơ & Dữ liệu', B1: 'Trưởng khu LNG (Z2/Z4)', B2: 'Trưởng khu Nhà máy điện (Z3/Z4)',
      B3: 'Trưởng khu Biển (Z1/Z5)', SEC: 'An ninh (ngoài biên chế)',
      EPC: 'PTW Coordinator phía nhà thầu — cấp PTW, đánh dấu CAPA hoàn thành',
      'contract-authority': 'Cấp có thẩm quyền hợp đồng — quyết Do Not Use',
      'GĐDA': 'Giám đốc Dự án — quyết Do Not Use', GUEST: 'Khách xem — chỉ đọc' };
    var toast = document.getElementById('roleToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'roleToast'; toast.className = 'role-toast'; toast.setAttribute('role', 'status');
      document.body.appendChild(toast);
    }
    toast.textContent = 'Đang mô phỏng vai ' + role + ' — ' + (labels[role] || '');
    toast.classList.add('show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(function () { toast.classList.remove('show'); }, 3500);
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
      var st = state();
      var day = (window.CCC && CCC.Clock && st) ? CCC.Clock.dayStr(st) : '2026-12-11';
      a.download = 'ccc-demo-export-' + day + '.json';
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
            if (res && res.ok === false) { alert(res.error || 'File không hợp lệ. Dữ liệu hiện tại còn nguyên.'); return; }
            if (!res) throw new Error('chưa nạp được');
            render();
            alert('Đã nạp dữ liệu từ file (' + res.contracts + ' hợp đồng, ' + res.workers + ' lao động).');
          } catch (e) { alert('Không nạp được file. Hãy chọn file JSON đã Export từ demo này. Dữ liệu hiện tại còn nguyên.'); }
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
