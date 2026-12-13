/* CCC app — hash router, init, role/lang switch, Reset/Import/Export, Present. */
(function () {
  var ROUTES = ['ws-home','ws-contractors','ws-register','ws-import','ws-ops','ws-reports','ws-data','my-work','contractors','readiness','field','remediation','evaluation','present'];
  var current = { route: 'ws-home', params: {} };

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
    var raw = (location.hash || '#/ws-home').replace(/^#\/?/, '');
    var parts = raw.split('?');
    var route = parts[0] || 'ws-home';
    if (ROUTES.indexOf(route) === -1) route = 'ws-home';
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
    /* I2: Stop Work đang mở = chưa "Đã gỡ". */
    var isStopWorkOpen = function (x) { return !!x && x.status !== 'Đã gỡ'; };
    var ccBlocking = function (c) {
      var core = window.CCC && CCC.WsCore;
      if (core && core.blockingCriticalControls)
        return core.blockingCriticalControls(st, [c]).length > 0;
      return /mat hieu luc|het hieu luc/.test(norm(c.status || ''));
    };
    var decisions = sws.filter(isStopWorkOpen).length
      + ccs.filter(ccBlocking).length
      + ncrs.filter(function (n) { return /major/i.test(String(n.level || n.severity || '')) && isOpen(n); }).length;
    var openSw = sws.filter(isStopWorkOpen).length;
    var badCc = ccs.filter(ccBlocking).length;
    /* Badge Việc của tôi = decide + waiting của myWorkQueue(ws-core) — một
       nguồn thẩm quyền với panel Việc của tôi (AUD-E15). */
    var roleNow = roleOf(st);
    var roleDecisions = decisions;
    try {
      if (window.CCC && CCC.WsCore && CCC.WsCore.myWorkQueue) {
        var q = CCC.WsCore.myWorkQueue(st, roleNow, (CCC.Clock) ? CCC.Clock.now(st) : undefined);
        roleDecisions = (q.decide || []).length + (q.waiting || []).length;
      }
    } catch (e) { /* fallback: tổng quyết định toàn dự án */ }
    set('count-my-work', roleDecisions, roleDecisions > 0 && openSw + badCc > 0,
      roleDecisions + ' việc của vai ' + roleNow + ' (quyết/kết luận + đang chờ phía khác, theo myWorkQueue)');
    set('count-contractors', arr('contractors').length, false, arr('contractors').length + ' nhà thầu');
    /* H1: badge đếm theo Stage-Gate hiệu lực (KPI.stageGateOf — một nguồn sự thật
       với scorecard eligibility/WsCore), không tin trường stage thô. */
    var notReady = arr('contracts').filter(function (c) {
      if (window.CCC && CCC.KPI && CCC.KPI.stageGateOf) {
        try { return CCC.KPI.stageGateOf(st, c, (CCC.Clock) ? CCC.Clock.now(st) : new Date()).stage === 'Chưa đủ điều kiện'; } catch (e) {}
      }
      return /chua du|tu choi/.test(norm(c.stageGateState || c.gateState || ''));
    }).length;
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
    var present = !!(store() && store().isPresent && store().isPresent());
    if (foot && st) {
      foot.textContent = (present ? 'Present Mode — dữ liệu giả định · ' : 'Workspace — dữ liệu trên thiết bị · ')
        + arr('contractors').length + ' nhà thầu · ' + arr('contracts').length
        + ' hợp đồng · nhật ký ' + (arr('auditLog').length) + ' mục';
    }
    var badge = document.getElementById('modeBadge');
    var brTop = document.getElementById('btnReset');
    /* Reset workspace chỉ ở màn Dữ liệu & Backup (khu vực nguy hiểm, xác nhận 2 bước);
       nút Reset trên header chỉ hiện trong Present để về fixture demo. */
    if (brTop) { brTop.hidden = !present; brTop.textContent = 'Reset Demo (Present)'; }
    document.body.classList.toggle('ccc-present', present);
    if (badge) badge.textContent = present
      ? 'DEMO — dữ liệu giả định (Present)'
      : 'Workspace · dữ liệu trên thiết bị';
    var curLabel = document.getElementById('cccCurrentRoute');
    if (curLabel) {
      var activeNav = document.querySelector('.nav-item[data-route="' + current.route + '"] .nav-txt b');
      curLabel.textContent = activeNav ? activeNav.textContent : current.route;
    }
    var fm = document.getElementById('footerMode');
    if (fm) fm.textContent = present
      ? 'PRESENT MODE — Dữ liệu giả định để trình diễn, không trộn vào workspace thật. Thoát Present quay về dữ liệu thật nguyên vẹn.'
      : 'Không gian làm việc cá nhân — dữ liệu trên thiết bị (IndexedDB). Không nhập hồ sơ mật/dữ liệu thật lên bản công khai chưa phê duyệt bảo mật.';
    var wr = document.getElementById('count-ws-register');
    if (wr && window.CCC && CCC.WsCore && !present) {
      var k = CCC.WsCore.kpiSummary(st);
      var n = k.overdueDocs + k.expiredDocs;
      wr.textContent = n > 0 ? String(n) : ''; wr.classList.toggle('alert', n > 0);
      wr.title = n + ' hồ sơ quá hạn/hết hiệu lực';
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
      else if (current.route.indexOf('ws-') === 0 && window.CCC && CCC.WsViews) {
        if (store() && store().isPresent()) store().exitPresent();
        CCC.WsViews.render(current.route, el, current.params);
      }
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
    if (render._lastRoute !== current.route) {
      window.scrollTo(0, 0);
      document.body.classList.remove('ccc-nav-open');
      var mb = document.getElementById('cccMenuBtn');
      if (mb) mb.setAttribute('aria-expanded', 'false');
    }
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
    var labels = { A1: 'Trưởng ban HSE — quyết gỡ Stop Work, EA có điều kiện, đóng NCR Major',
      A2: 'Phó Trưởng ban HSE — gỡ Stop Work khi có ủy quyền', A3: 'Kỹ sư An toàn quy trình',
      A4: 'Control of Work & Interface Coordinator — kiểm chứng SIMOPS/PTW, không cấp PTW thay EPC',
      A6: 'System & Assurance Lead — xác minh CAPA, đề xuất Do Not Use', A7: 'Chuyên viên Môi trường',
      A8: 'Chuyên viên SKNN & Y tế — quyết điểm thiếu hụt ứng cứu', A9: 'Chuyên viên Đào tạo & Năng lực',
      A10: 'Chuyên viên Hồ sơ & Dữ liệu', B1: 'Trưởng khu LNG — Z2', B2: 'Trưởng khu Nhà máy điện — Z3',
      B3: 'Trưởng khu Biển — Z1', SEC: 'Security Coordinator (ngoài biên chế)',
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

  function markEmbed() {
    var embedded = false;
    try { embedded = window.self !== window.top; } catch (e) { embedded = true; }
    if (/[?&]embed=1\b/.test(location.search || '')) embedded = true;
    document.body.classList.toggle('ccc-embedded', embedded);
    document.body.classList.toggle('ccc-standalone', !embedded);
    /* Menu mobile nằm trong topbar duy nhất (không thêm hàng chrome riêng);
       mô tả nav thành tooltip vì sidebar chỉ còn 1 dòng/mục. */
    var menuBtn = document.getElementById('cccMenuBtn');
    var topbar = document.querySelector('.topbar');
    if (menuBtn && topbar && menuBtn.parentNode !== topbar) topbar.insertBefore(menuBtn, topbar.firstChild);
    document.querySelectorAll('.nav-item').forEach(function (a) {
      var small = a.querySelector('.nav-txt small');
      var b = a.querySelector('.nav-txt b');
      if (small && b && !a.title) a.title = b.textContent + ' — ' + small.textContent;
    });
  }

  function bindChrome() {
    markEmbed();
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
      var dl = function (text, name) {
        var blob = new Blob([text], { type: 'application/json' });
        var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
      };
      if (s && !s.isPresent() && s.makeBackup) {
        s.makeBackup().then(function (bk) {
          var plain = JSON.stringify(bk);
          var done = function (text, suffix) {
            dl(text, 'ccc-workspace-backup-' + bk.exportedAt.slice(0, 10) + suffix);
          };
          if (s.compressBackupText) {
            s.compressBackupText(plain).then(function (r) {
              done(r.text, r.compressed ? '.gzip.json' : '.json');
            }).catch(function () { done(plain, '.json'); });
          } else done(plain, '.json');
        }).catch(function (e) { alert('Backup lỗi: ' + e.message); });
        return;
      }
      try { dl(s.exportJSON(), 'ccc-present-fixture-export.json'); }
      catch (e) { alert('Export lỗi: ' + e.message); }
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
            var res = (s && s.importBackupText) ? s.importBackupText(String(r.result))
              : (s && s.importJSON) ? s.importJSON(String(r.result)) : null;
            Promise.resolve(res).then(function (res2) {
              if (res2 && res2.ok === false) { alert(res2.error || 'File không hợp lệ. Dữ liệu hiện tại còn nguyên.'); return; }
              if (!res2) { alert('Không nạp được file. Dữ liệu hiện tại còn nguyên.'); return; }
              if (res2.present) location.hash = '#/present'; else if (res2.workspace) location.hash = '#/ws-home';
              render();
              alert('Đã nạp dữ liệu từ file (' + res2.contracts + ' hợp đồng, ' + res2.workers + ' lao động).'
                + (res2.repairs && res2.repairs.length ? ' Chuẩn hoá khi nạp đã sửa ' + res2.repairs.length
                  + ' mục không khớp catalogue/gate (chi tiết trong nhật ký kiểm toán).' : ''));
            });
          } catch (e) { alert('Không nạp được file. Hãy chọn Backup workspace hoặc file demo cũ. Dữ liệu hiện tại còn nguyên.'); }
        };
        r.readAsText(f);
        fi.value = '';
      });
    }
    var br = document.getElementById('btnReset');
    if (br) br.addEventListener('click', function () {
      var s = store();
      if (s && s.isPresent()) {
        if (!confirm('Reset Present về dữ liệu giả lập gốc? Workspace thật không bị ảnh hưởng.')) return;
        try { s.reset(); } catch (e) { alert('Reset lỗi: ' + e.message); return; }
        render(); return;
      }
      location.hash = '#/ws-data';
      alert('Reset workspace cần xác nhận 2 bước ở mục Dữ liệu & Backup (về trống, không nạp demo).');
    });
    var menuBtn = document.getElementById('cccMenuBtn');
    if (menuBtn) menuBtn.addEventListener('click', function () {
      var open = document.body.classList.toggle('ccc-nav-open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    var navClose = document.getElementById('cccNavClose');
    if (navClose) navClose.addEventListener('click', function () {
      document.body.classList.remove('ccc-nav-open');
      if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
    });
    document.querySelectorAll('.nav-item').forEach(function (a) {
      a.addEventListener('click', function () {
        document.body.classList.remove('ccc-nav-open');
        if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
    window.addEventListener('hashchange', render);
  }

  function init() {
    var s = store();
    try { if (s && s.load) s.load(); } catch (e) {}
    if (s && s.ready) s.ready().then(function () { render(); }).catch(function () {});
    var st = state();
    // Ngôn ngữ mặc định VI trong CCC.I18N — không đọc/ghi state.lang.
    if (window.CCC && CCC.I18N) CCC.I18N.setLang('vi');
    var rs = document.getElementById('roleSelect');
    if (rs && st) rs.value = roleOf(st);
    bindChrome();
    if (!location.hash) { var st0 = state(); var last = st0 && st0.uiPrefs && st0.uiPrefs.lastRoute; location.hash = '#/' + (ROUTES.indexOf(last) >= 0 && last !== 'present' ? last : 'ws-home'); }
    render();
  }

  window.CCC = window.CCC || {};
  window.CCC.App = { render: render, current: function () { return current; } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
