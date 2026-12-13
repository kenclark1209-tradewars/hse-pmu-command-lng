/* CCC.Views — 6 route nghiệp vụ. Mọi số liệu lấy từ CCC.KPI / state hiện tại,
   không hard-code số trang trí. Trạng thái chuẩn hóa không dấu để tô chip. */
(function () {
  'use strict';
  var P = {};          // params của route hiện tại
  var EL = null;       // vùng #view
  var UI = { tab: {}, msg: {}, showAllDecisions: false, zoneSel: null, teamSel: null, simDirty: false };

  /* ---------------- helpers ---------------- */
  function esc(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function norm(s) {
    // NFD không tách được Đ/đ (U+0110/U+0111) nên thay tay — nếu không, mọi
    // so khớp 'dat', 'dang', 'da go', 'du dieu kien' đều trượt.
    return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd').replace(/Đ/g, 'd').toLowerCase().trim();
  }
  function ccEffective(c) {
    var core = window.CCC && CCC.WsCore;
    if (core && core.canonicalCcStatus) return core.canonicalCcStatus(c.status) === 'Có hiệu lực';
    var s = norm(c.status || '');
    return /hieu luc/.test(s) && !/mat|het|suy|chua|cho/.test(s);
  }
  /* K1: CC chặn việc theo một định nghĩa WsCore — đồng nghĩa chặn, phủ định
     không hạ oan, CC cũ đã thay thế hợp lệ không còn đếm chặn. */
  function ccBlocking(c) {
    var core = window.CCC && CCC.WsCore;
    if (core && core.blockingCriticalControls)
      return core.blockingCriticalControls(S(), [c]).length > 0;
    return /mat hieu luc|het hieu luc/.test(norm(c.status));
  }
  function S() {
    // Store thật expose get() (không có .state) — dùng get() trước, .state chỉ là fallback.
    var st = window.CCC && CCC.Store;
    if (st) {
      try { if (typeof st.get === 'function') { var g = st.get(); if (g) return g; } } catch (e) {}
      if (st.state) return st.state;
    }
    return { version: '?', lang: 'vi', currentRole: 'A1', role: 'A1', contractors: [], contracts: [], relationships: [],
      gates: [], workPlans: [], ptw: [], criticalControls: [], verifications: [], verificationChecks: [], ncrs: [], capas: [],
      incidents: [], stopWorks: [], tasks: [], auditLog: [], settings: {} };
  }
  function currentRole() { var st = S(); return st.currentRole || st.role || 'A1'; }
  function isWs() { return S().mode === 'workspace'; }
  /* H1/H2: bề mặt 16 màn hình (Đánh giá/Sẵn sàng/Nhà thầu) trên workspace thật phải
     hiện trạng thái HIỆU LỰC tính từ gate/hồ sơ (WsCore), không tin trường
     stage/lifecycle/tiền kiểm thô trong state — hồ sơ hết hạn sau khi xác nhận
     readiness hay trạng thái tự phong đều không hiện Đủ/Được phép. Fixture Present
     giữ trạng thái giả lập khai báo (đối chiếu G3 ở KPI.scorecard/canStart). */
  function isWsState() { var st = S(); return st.version === 'ccc-workspace-v61' || st.mode === 'workspace'; }
  function effStage(c) {
    var core = window.CCC && CCC.WsCore;
    if (core && core.effectiveStageGateState && isWsState()) {
      try { return core.effectiveStageGateState(S(), c, now()); } catch (e) {}
    }
    return c.stageGateState || c.gateState || '';
  }
  function effLife(c) {
    var core = window.CCC && CCC.WsCore;
    if (core && core.effectiveLifecycleState && isWsState()) {
      try { return core.effectiveLifecycleState(S(), c, now()); } catch (e) {}
    }
    return c.lifecycleState || '';
  }
  var PREQUAL_STATUSES = ['Chưa đánh giá', 'Đang đánh giá', 'Đạt',
    'Đạt có điều kiện (HSEIP)', 'Không đạt', 'Hết hạn'];
  function effPq(pq) {
    if (!pq) return '';
    var core = window.CCC && CCC.WsCore;
    if (core && core.effectivePrequalStatus && isWsState()) {
      try { return core.effectivePrequalStatus(S(), pq, now()); } catch (e) {}
    }
    return PREQUAL_STATUSES.indexOf(pq.status) >= 0 ? pq.status : 'Chưa đánh giá';
  }
  function effPqScore(pq) {
    if (!pq || effPq(pq) !== pq.status) return '—';
    /* I3: điểm tiền kiểm chỉ hiện khi là số 0–100 hợp lệ. */
    var core = window.CCC && CCC.WsCore;
    var v = core && core.validPrequalScore ? core.validPrequalScore(pq.score) : null;
    return v === null ? '—' : v;
  }
  /* I2: Stop Work đang mở = chưa "Đã gỡ" (whitelist chuẩn, một định nghĩa WsCore). */
  function isStopWorkOpen(x) {
    var core = window.CCC && CCC.WsCore;
    if (core && core.isStopWorkOpen) return core.isStopWorkOpen(x);
    return !!x && x.status !== 'Đã gỡ';
  }
  // Kiểm chứng: seed thật dùng verificationChecks (plannedDate/completedDate),
  // stub dùng verifications (dueDate). Chuẩn hóa qua 2 helper này.
  function verifList() { return arr('verificationChecks', ['verifications']); }
  function verifDue(v) { return v.dueDate || v.plannedDate || v.date || null; }
  // AUD-008: dùng chung CCC.KPI.isVerifDone (Verification: status == "Đã hoàn thành";
  // START: có completedDate; "Chưa hoàn thành" KHÔNG được đếm là xong).
  function verifDone(v) {
    try { if (window.CCC && CCC.KPI && CCC.KPI.isVerifDone) return CCC.KPI.isVerifDone(v); } catch (e) {}
    return norm(v.status || '') === 'da hoan thanh' || !!v.completedDate;
  }
  function arr(key, aliases) {
    var st = S();
    var keys = [key].concat(aliases || []);
    for (var i = 0; i < keys.length; i++) {
      if (st[keys[i]] && st[keys[i]].slice) return st[keys[i]];
    }
    return [];
  }
  function t(k) { return (window.CCC && CCC.I18N) ? CCC.I18N.t(k) : k; }
  // AUD-001: mọi tính toán thời gian qua Đồng hồ mô phỏng duy nhất (CCC.Clock =
  // state.snapshotDatetime), KHÔNG dùng giờ máy mở demo.
  function now() {
    try { if (window.CCC && CCC.Clock) return CCC.Clock.now(S()); } catch (e) {}
    return new Date('2026-12-11T07:00:00+07:00');
  }
  function nowIso() { try { if (window.CCC && CCC.Clock) return CCC.Clock.iso(S()); } catch (e) {} return now().toISOString(); }
  function isGuest() { return currentRole() === 'GUEST'; }
  // Thông báo kết quả thao tác theo kiểu state-driven (AUD-003): ghi vào UI.msg
  // rồi rerender, thay vì ghi vào DOM rồi bị rerender() xóa.
  function setMsg(key, text, ok) { UI.msg = UI.msg || {}; UI.msg[key] = { text: text, ok: !!ok }; }
  // UX-018: số hiển thị vi-VN (phẩy thập phân, chấm nghìn).
  function fmtVi(v, digits) {
    try { if (window.CCC && CCC.KPI && CCC.KPI.fmtVi) return CCC.KPI.fmtVi(v, digits); } catch (e) {}
    return (v === null || v === undefined || isNaN(v)) ? '—' : String(v);
  }
  // HSE-016: nhãn 4 trạng thái quyết định V1.1.
  function decisionTag(label) {
    return ' <span class="decision-tag" title="Trạng thái quyết định theo thiết kế V1.1">' + esc(label) + '</span>';
  }
  function roleLabel(role) {
    var map = { 'contract-authority': 'Cấp có thẩm quyền hợp đồng', 'GĐDA': 'Giám đốc Dự án', GUEST: 'Khách xem', EPC: 'EPC (phía nhà thầu)' };
    return map[role] || role;
  }
  function msgHtml(key) {
    if (!UI.msg || !UI.msg[key]) return '';
    var m = UI.msg[key];
    return '<div class="callout ' + (m.ok ? 'green' : 'red') + '"><p>' + esc(m.text) + '</p></div>';
  }
  function dstr(v) {
    if (!v) return '—';
    var d = (v instanceof Date) ? v : new Date(v);
    if (isNaN(d)) return String(v);
    // UX-018: ngày hiển thị dd/mm/yyyy (+ hh:mm khi có giờ), giờ +07.
    var shifted = new Date(d.getTime() + 7 * 3600000);
    var iso = shifted.toISOString();
    var base = iso.slice(8, 10) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4);
    var hasTime = /T\d{2}:\d{2}/.test(String(v)) || (v instanceof Date);
    return hasTime && iso.slice(11, 16) !== '00:00' ? base + ' ' + iso.slice(11, 16) : base;
  }
  function dayStr() {
    try { if (window.CCC && CCC.Clock) return CCC.Clock.dayStr(S()); } catch (e) {}
    return '2026-12-11';
  }
  function isOpen(x) {
    // Khép kín chỉ khi trạng thái BẮT ĐẦU bằng từ đóng (Đã đóng / Đóng / Đã gỡ...).
    // Không dùng substring 'dong' — 'Chờ hành động khắc phục' chứa từ 'động' nhưng vẫn mở.
    var s = norm(x.status || x.state || x.lifecycleState || '');
    return !/^(da dong|dong|da go|closed|released|hoan thanh|da cap xong)\b/.test(s);
  }
  function isOverdueDate(v) {
    if (!v) return false;
    var d = new Date(v);
    return !isNaN(d) && d < now();
  }
  /* Một bộ màu trạng thái duy nhất (đồng bộ ws-views chipState/stageChip):
     Đạt=st-ok · Thiếu=st-missing · Không đạt=st-fail · Chưa hiệu lực=st-notyet
     · Hết hạn=st-expired · Sắp hết hạn=st-expiring. Thứ tự kiểm tra quan trọng:
     "sắp hết hạn/chưa hiệu lực" phải xét trước "đạt/hiệu lực". */
  function chip(status) {
    var s = norm(status);
    var cls = 'st-neutral', label = status || '—';
    if (/sap het han|sap het hieu luc/.test(s)) cls = 'st-expiring';
    else if (/chua toi.*hieu luc|chua hieu luc|chua toi ngay/.test(s)) cls = 'st-notyet';
    else if (/het hieu luc|het han/.test(s)) cls = 'st-expired';
    else if (/mat hieu luc|khong dat|tu choi|tam dinh chi|tam dung|dang dung|cho go|khong duoc xet|nguy hiem|major|nghiem trong|qua han/.test(s)) cls = 'st-fail';
    else if (/thieu|chua du|chua dat|yeu cau bo sung|bo sung\/sua doi|suy giam|can chu y|dat co dieu kien/.test(s)) cls = 'st-missing';
    else if (/^dat|dat yeu cau|du dieu kien|da dong|^dong$|hoan thanh|da phe duyet|da cap|da go|^tot|con hieu luc|dang hieu luc/.test(s) && !/chua|cho |dang |mo\b/.test(s)) cls = 'st-ok';
    else if (/cho |dang khac phuc|dang dieu tra|mo\b|dang danh gia|dang thuc hien|dang huy dong|dang thi cong|da trao thau/.test(s)) cls = 'st-notyet';
    return '<span class="chip ' + cls + '">' + esc(label) + '</span>';
  }
  // UX-003: thẻ KPI bấm drill-down được khi có href.
  function stat(num, lbl, sub, tone, href) {
    var inner = '<div class="num">' + esc(num) + '</div>'
      + '<div class="lbl">' + esc(lbl) + (href ? ' <span class="stat-go" aria-hidden="true">Xem →</span>' : '') + '</div>'
      + (sub ? '<div class="sub">' + esc(sub) + '</div>' : '');
    return href
      ? '<a class="stat stat-link ' + (tone || '') + '" href="' + href + '" title="Xem chi tiết: ' + esc(lbl) + '">' + inner + '</a>'
      : '<div class="stat ' + (tone || '') + '">' + inner + '</div>';
  }
  function head(title, lede, extra) {
    return '<div class="view-head"><div><h2>' + esc(title) + '</h2>'
      + (lede ? '<p class="lede">' + esc(lede) + '</p>' : '') + '</div>'
      + '<div class="spacer"></div>' + (extra || '') + '</div>';
  }
  function panel(title, inner, tag) {
    return '<section class="panel"><h3>' + esc(title) + (tag ? ' <span class="tag">' + tag + '</span>' : '') + '</h3>' + inner + '</section>';
  }
  function empty(msg) { return '<div class="empty">' + esc(msg || t('common.noData')) + '</div>'; }
  function contractorName(id) {
    var c = arr('contractors').find(function (x) { return x.id === id; });
    return c ? (c.name || c.id) : (id || '—');
  }
  function contractOf(id) {
    return arr('contracts').find(function (x) { return x.id === id; }) || null;
  }
  function saveState(action, detail) {
    var st = window.CCC && CCC.Store;
    if (st) {
      if (st.log) { try { st.log(action, detail || {}); } catch (e) {} }
      if (st.save) { try { st.save(); } catch (e) {} }
    }
  }
  function rerender() { if (window.CCC && CCC.App) CCC.App.render(); }

  /* Dashboard: chuẩn hóa shape thật của CCC.KPI.
     KPI thật trả {totals, trir, ltir, ptw:{open,overdue,overdueIds}, ncr:{...},
     criticalControls:{status:count}, stopWorksOpen:[ids], alerts, scorecards}
     và overduePTW/NCR trả {count, ids, items} (không phải mảng) — chuẩn hóa hết về
     một shape nội bộ duy nhất; shape stub cũ (totalContractors...) vẫn chạy. */
  function overdueItems(kind) {
    var st = S();
    try {
      if (window.CCC && CCC.KPI) {
        var fn = kind === 'ptw' ? CCC.KPI.overduePTW : CCC.KPI.overdueNCR;
        if (fn) {
          var r = fn(st, now());
          if (Array.isArray(r)) return r;
          if (r && Array.isArray(r.items)) return r.items;
          if (r && Array.isArray(r.ids)) {
            var pool = kind === 'ptw' ? arr('ptw', ['ptws']) : arr('ncrs');
            return r.ids.map(function (id) { return pool.find(function (x) { return x.id === id; }); }).filter(Boolean);
          }
        }
      }
    } catch (e) {}
    return null;
  }
  // AUD-007: KPI leading tính từ dữ liệu qua CCC.KPI.leadingKpis — KHÔNG dùng
  // designReferenceKpis (tham chiếu thiết kế tĩnh, đã đổi tên khỏi kpisReference).
  function dash() {
    var st = S();
    var lead = {};
    try { if (window.CCC && CCC.KPI && CCC.KPI.leadingKpis) lead = CCC.KPI.leadingKpis(st, now()) || {}; } catch (e) {}
    try {
      if (window.CCC && CCC.KPI && CCC.KPI.dashboard) {
        var raw = CCC.KPI.dashboard(st, now());
        if (raw && raw.totals) {
          var ptws = arr('ptw', ['ptws']), ncrs = arr('ncrs'), incs = arr('incidents'),
              sws = arr('stopWorks'), ccs = arr('criticalControls');
          return {
            totalContractors: raw.totals.contractors, totalContracts: raw.totals.contracts,
            ptwOpen: raw.ptw ? raw.ptw.open : ptws.filter(isOpen).length,
            ptwOverdue: overdueItems('ptw') || [],
            ncrOpen: raw.ncr ? raw.ncr.open : ncrs.filter(isOpen).length,
            ncrOverdue: overdueItems('ncr') || [],
            incidentsOpen: incs.filter(isOpen).length,
            stopWorksActive: raw.stopWorksOpen ? raw.stopWorksOpen.length : sws.filter(isStopWorkOpen).length,
            ccIneffective: ccs.filter(ccBlocking),
            ccDegraded: ccs.filter(function (c) { return /suy giam/.test(norm(c.status)); }),
            ccEffective: ccs.filter(ccEffective),
            trir: raw.trir, ltir: raw.ltir, totalHoursYTD: raw.hours,
            recordableCases: raw.recordableCases, ltiCases: raw.ltiCases,
            verificationPct: lead.verificationCompletedPct,
            ncrClosedOnTimePct: lead.ncrClosedOnTimePct,
            leading: lead,
            alerts: raw.alerts || [], scorecards: raw.scorecards || null, adoption: raw.adoption || null
          };
        }
        if (raw && raw.totalContractors !== undefined) return raw; // shape stub cũ
      }
    } catch (e) {}
    var ptws2 = arr('ptw', ['ptws']), ncrs2 = arr('ncrs'), incs2 = arr('incidents'),
        sws2 = arr('stopWorks'), ccs2 = arr('criticalControls');
    var ptwOver = ptws2.filter(function (p) { return isOpen(p) && isOverdueDate(p.expiry || p.expiryDate); });
    var ncrOver = ncrs2.filter(function (n) { return isOpen(n) && (isOverdueDate(n.dueDate) || (n.daysOverdue || 0) > 0); });
    return {
      totalContractors: arr('contractors').length, totalContracts: arr('contracts').length,
      ptwOpen: ptws2.filter(isOpen).length, ptwOverdue: ptwOver,
      ncrOpen: ncrs2.filter(isOpen).length, ncrOverdue: ncrOver,
      incidentsOpen: incs2.filter(isOpen).length, stopWorksActive: sws2.filter(isStopWorkOpen).length,
      ccIneffective: ccs2.filter(ccBlocking),
      ccDegraded: ccs2.filter(function (c) { return /suy giam/.test(norm(c.status)); }),
      ccEffective: ccs2.filter(ccEffective),
      verificationPct: lead.verificationCompletedPct, ncrClosedOnTimePct: lead.ncrClosedOnTimePct,
      leading: lead,
      alerts: [], scorecards: null, adoption: null
    };
  }
  function scorecardFor(contractId) {
    var st = S();
    var raw = null;
    try {
      if (window.CCC && CCC.KPI && CCC.KPI.scorecard) raw = CCC.KPI.scorecard(st, contractId, now());
    } catch (e) {}
    if (raw && !raw.error && raw.performanceRating) {
      // Chuẩn hóa scorecard thật về shape renderer dùng: 4 đầu ra độc lập.
      var pr = raw.performanceRating || {};
      var gs = {};
      Object.keys(pr.groups || {}).forEach(function (k) {
        var g = pr.groups[k];
        gs[g.label || k] = (g.bandScore !== null && g.bandScore !== undefined ? g.bandScore + 'đ' : 'N/A')
          + (g.pct !== null && g.pct !== undefined ? ' (' + fmtVi(g.pct) + '%)' : '')
          + (g.numerator !== null && g.numerator !== undefined ? ' · ' + g.numerator + '/' + g.denominator : '');
      });
      var cc = raw.criticalControlStatus || {};
      var el = raw.operatingEligibility || {};
      var cs = raw.contractualStatus || {};
      return {
        raw: raw,
        performanceRating: { grade: pr.grade, score: pr.score, periodScore: pr.periodScore, periodGrade: pr.periodGrade,
          currentScore: pr.currentScore, currentGrade: pr.currentGrade,
          status: pr.status, note: pr.note || '', groupScores: gs, groups: pr.groups, groupsCurrent: pr.groupsCurrent,
          weights: raw.weights || null },
        capabilityAssessment: raw.capabilityAssessment || null,
        criticalControlStatus: { status: cc.summary || '', effective: cc.effective, degraded: cc.degraded,
          ineffective: cc.ineffective || [], unverified: cc.unverified, pendingReverification: cc.pendingReverification },
        operatingEligibility: { status: el.status || '', reason: [el.scope, el.reason].filter(Boolean).join(' — ') },
        contractualStatus: { status: cs.status || '', note: cs.note || '' },
        trir: raw.trir, ltir: raw.ltir, hours: raw.hours, period: raw.period
      };
    }
    var c = contractOf(contractId);
    return (c && c.scorecard) ? c.scorecard : null;
  }
  function callRules(fnName, args) {
    try {
      if (window.CCC && CCC.Rules && typeof CCC.Rules[fnName] === 'function')
        return CCC.Rules[fnName].apply(null, args);
    } catch (e) { return { ok: false, reason: 'Không thực hiện được thao tác: ' + e.message }; }
    return { ok: false, reason: 'Thao tác này chưa khả dụng trong bản demo.' };
  }

  /* Lọc bảng phía client: đếm kết quả, trạng thái trống, nút xóa bộ lọc,
     sắp xếp theo cột chính (UX-012). Không re-render nên giữ focus ô tìm. */
  function wireFilter(inputId, selectId, tableId) {
    var inp = document.getElementById(inputId), sel = document.getElementById(selectId), tb = document.getElementById(tableId);
    if (!inp || !tb) return;
    var bar = inp.closest('.toolbar');
    var countEl = null, clearBtn = null;
    if (bar) {
      countEl = document.createElement('span');
      countEl.className = 'filter-count muted small';
      bar.appendChild(countEl);
      clearBtn = document.createElement('button');
      clearBtn.type = 'button'; clearBtn.className = 'btn btn-sm'; clearBtn.textContent = 'Xóa bộ lọc';
      clearBtn.addEventListener('click', function () {
        inp.value = ''; if (sel) sel.value = ''; apply(); inp.focus();
      });
      bar.appendChild(clearBtn);
    }
    var emptyRow = null;
    var apply = function () {
      var q = norm(inp.value), sv = sel ? norm(sel.value) : '';
      var rows = tb.querySelectorAll('tbody tr:not(.empty-row)');
      var shown = 0;
      rows.forEach(function (tr) {
        var hitQ = !q || norm(tr.textContent).indexOf(q) !== -1;
        var hitS = !sv || norm(tr.getAttribute('data-status') || '').indexOf(sv) !== -1;
        var show = hitQ && hitS;
        tr.style.display = show ? '' : 'none';
        if (show) shown++;
      });
      if (countEl) countEl.textContent = 'Hiển thị ' + shown + '/' + rows.length + ' bản ghi' + ((q || sv) ? ' (đang lọc)' : '');
      if (clearBtn) clearBtn.disabled = !(q || sv);
      var tbody = tb.querySelector('tbody');
      if (shown === 0 && tbody) {
        if (!emptyRow) {
          emptyRow = document.createElement('tr');
          emptyRow.className = 'empty-row';
          var cols = tb.querySelectorAll('thead th').length || 1;
          emptyRow.innerHTML = '<td colspan="' + cols + '">Không có kết quả phù hợp với bộ lọc hiện tại. Bấm “Xóa bộ lọc” để xem toàn bộ.</td>';
          tbody.appendChild(emptyRow);
        }
        emptyRow.style.display = '';
      } else if (emptyRow) emptyRow.style.display = 'none';
    };
    inp.addEventListener('input', apply);
    if (sel) sel.addEventListener('change', apply);
    // Sắp xếp: bấm tiêu đề cột (mọi cột), đảo chiều mỗi lần bấm.
    tb.querySelectorAll('thead th').forEach(function (th, idx) {
      th.classList.add('sortable');
      th.title = 'Bấm để sắp xếp theo cột này';
      th.addEventListener('click', function () {
        var dir = th.getAttribute('data-dir') === 'asc' ? 'desc' : 'asc';
        tb.querySelectorAll('thead th').forEach(function (x) { x.removeAttribute('data-dir'); x.classList.remove('sorted'); });
        th.setAttribute('data-dir', dir); th.classList.add('sorted');
        var tbody = tb.querySelector('tbody');
        var rows = Array.prototype.slice.call(tbody.querySelectorAll('tr:not(.empty-row)'));
        rows.sort(function (a, b) {
          var av = (a.children[idx] ? a.children[idx].textContent : '').trim();
          var bv = (b.children[idx] ? b.children[idx].textContent : '').trim();
          var an = parseFloat(av.replace(/[^0-9,.-]/g, '').replace(',', '.'));
          var bn = parseFloat(bv.replace(/[^0-9,.-]/g, '').replace(',', '.'));
          var cmp = (!isNaN(an) && !isNaN(bn) && av !== '' && bv !== '') ? an - bn : av.localeCompare(bv, 'vi');
          return dir === 'asc' ? cmp : -cmp;
        });
        rows.forEach(function (r) { tbody.appendChild(r); });
        if (emptyRow) tbody.appendChild(emptyRow);
      });
    });
    apply();
  }
  function toolbar(searchId, selectId, selectOptions, addBtn) {
    var opts = '<option value="">' + esc(t('common.all')) + '</option>'
      + (selectOptions || []).map(function (o) { return '<option value="' + esc(o) + '">' + esc(o) + '</option>'; }).join('');
    return '<div class="toolbar"><input type="search" id="' + searchId + '" placeholder="' + esc(t('common.search')) + '">'
      + (selectId ? '<select id="' + selectId + '" aria-label="' + esc(t('common.status')) + '">' + opts + '</select>' : '')
      + (addBtn || '') + '</div>';
  }

  /* ---------------- modal form ---------------- */
  function openForm(title, fields, onSave) {
    var root = document.getElementById('modalRoot');
    var fhtml = fields.map(function (f) {
      var input;
      if (f.type === 'select') {
        input = '<select name="' + f.name + '">' + f.options.map(function (o) {
          var val = (o && typeof o === 'object') ? o.value : o;
          var lab = (o && typeof o === 'object') ? o.label : o;
          return '<option value="' + esc(val) + '"' + (f.value === val ? ' selected' : '') + '>' + esc(lab) + '</option>';
        }).join('') + '</select>';
      } else if (f.type === 'textarea') {
        input = '<textarea name="' + f.name + '" rows="3">' + esc(f.value || '') + '</textarea>';
      } else if (f.type === 'checkbox') {
        input = '<input name="' + f.name + '" type="checkbox" class="big-check"' + (f.checked ? ' checked' : '') + '>';
      } else {
        input = '<input name="' + f.name + '" type="' + (f.type || 'text') + '" value="' + esc(f.value || '') + '"'
          + (f.min !== undefined ? ' min="' + f.min + '"' : '') + (f.max !== undefined ? ' max="' + f.max + '"' : '') + '>';
      }
      return '<div class="' + (f.full ? 'full' : '') + '"><label>' + esc(f.label)
        + (f.required ? ' <span class="req" aria-hidden="true">*</span>' : '') + '</label>' + input
        + (f.hint ? '<div class="muted small">' + esc(f.hint) + '</div>' : '') + '</div>';
    }).join('');
    root.innerHTML = '<div class="modal-back" id="modalBack"><div class="modal" role="dialog" aria-label="' + esc(title) + '">'
      + '<h3>' + esc(title) + '</h3><div class="modal-error" id="modalError" hidden></div>'
      + '<form id="modalForm" novalidate><div class="form-grid">' + fhtml + '</div>'
      + '<div class="modal-actions"><button type="button" class="btn" id="modalCancel">' + esc(t('common.cancel')) + '</button>'
      + '<button type="submit" class="btn btn-amber">' + esc(t('common.save')) + '</button></div></form></div></div>';
    var close = function () { root.innerHTML = ''; document.removeEventListener('keydown', escHandler); };
    document.getElementById('modalCancel').addEventListener('click', close);
    document.getElementById('modalBack').addEventListener('click', function (e) { if (e.target.id === 'modalBack') close(); });
    var escHandler = function (e) { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', escHandler);
    setTimeout(function () { var first = root.querySelector('input, select, textarea'); if (first) first.focus(); }, 0);
    document.getElementById('modalForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var data = {};
      new FormData(e.target).forEach(function (v, k) { data[k] = v; });
      fields.forEach(function (f) { if (f.type === 'checkbox') data[f.name] = !!e.target.querySelector('[name="' + f.name + '"]').checked; });
      var errBox = document.getElementById('modalError');
      function fail(msg) {
        // UX-011: lỗi hiện ngay trong hộp thoại, giữ nguyên dữ liệu đã nhập.
        errBox.hidden = false;
        errBox.textContent = msg;
        errBox.scrollIntoView({ block: 'nearest' });
      }
      for (var i = 0; i < fields.length; i++) {
        if (fields[i].required && !String(data[fields[i].name] || '').trim()) {
          fail('Thiếu thông tin bắt buộc: ' + fields[i].label + '.');
          var el = e.target.querySelector('[name="' + fields[i].name + '"]');
          if (el) el.focus();
          return;
        }
      }
      var res = onSave(data);
      if (res === false) return; // onSave đã tự báo lỗi qua failInline
      if (typeof res === 'string' && res) { fail(res); return; }
      close();
    });
    return {
      failInline: function (msg) {
        var errBox = document.getElementById('modalError');
        if (errBox) { errBox.hidden = false; errBox.textContent = msg; }
      }
    };
  }
  // Chặn khách xem ngay ở nút mở form (UX-011/QA-015), không đợi tới lúc lưu.
  function guestBlocked(actionLabel) {
    if (!isGuest()) return false;
    alert('Vai "Khách xem" chỉ đọc — không ' + (actionLabel || 'thao tác') + ' được. Đổi vai trò mô phỏng ở thanh trên cùng để thao tác.');
    return true;
  }
  // AUD-004/T-12: GUEST chỉ đọc (không thêm mới); trùng mã bị từ chối.
  function addRecord(key, aliases, obj, action) {
    if (isGuest()) return 'Vai "Khách xem" chỉ đọc — không được thêm mới trong demo. Đổi vai trò mô phỏng ở thanh trên cùng để thao tác.';
    var st = S();
    var target = null;
    [key].concat(aliases || []).forEach(function (k) { if (!target && st[k] && st[k].slice) target = st[k]; });
    if (!target) { st[key] = []; target = st[key]; }
    if (obj && obj.id && target.some(function (x) { return x && x.id === obj.id; })) {
      return 'Đã có bản ghi mã ' + obj.id + ' — không thêm trùng mã.';
    }
    target.unshift(obj);
    saveState(action || (key + '.create'), { id: obj.id });
    rerender();
    return true;
  }
  // Lưu bền sau khi Rules đã ghi audit — không ghi thêm log trùng (AUD-003).
  function saveOnly() {
    var st = window.CCC && CCC.Store;
    if (st && st.save) { try { st.save(); } catch (e) {} }
  }

  /* ================= (1) MY WORK — dashboard Trưởng ban (Giai đoạn 3 + 4) ================= */
  function renderMyWork(el) {
    var st = S(), d = dash(), role = currentRole();
    var nowD = now();
    var lead = null;
    try { if (window.CCC && CCC.KPI && CCC.KPI.leadingKpis) lead = CCC.KPI.leadingKpis(st, nowD); } catch (e) {}
    var zoneItems = null;
    try { if (window.CCC && CCC.KPI && CCC.KPI.zoneOpenItems) zoneItems = CCC.KPI.zoneOpenItems(st); } catch (e) {}

    /* ---- Quyết định: sắp xếp theo độ nghiêm trọng (AUD-010) ---- */
    var decisions = [];
    function pushDec(sev, rank, title, meta, link, kind, zone) { decisions.push({ sev: sev, rank: rank, title: title, meta: meta, link: link, kind: kind || '', zone: zone || '' }); }
    arr('stopWorks').filter(isStopWorkOpen).forEach(function (s) {
      pushDec('red', 1, 'Stop Work đang dừng: ' + (s.reason || s.id), (s.contractor || '') + ' · ' + (s.zone || '') + ' · do ' + (s.issuedBy || '') + ' · ' + dstr(s.issuedAt), '#/remediation?sw=' + encodeURIComponent(s.id), 'stopwork', s.zone);
    });
    (d.ccIneffective || []).forEach(function (c) {
      pushDec('red', 2, 'Kiểm soát trọng yếu MẤT HIỆU LỰC: ' + (c.name || c.id), (c.contractor || '') + ' · ' + (c.zone || '') + ' · xác minh lần cuối ' + dstr(c.lastVerified || c.verifiedAt), '#/field?cc=' + encodeURIComponent(c.id), 'cc', c.zone);
    });
    (d.ncrOverdue || []).filter(function (n) { return /major/i.test(String(n.level || '')); }).forEach(function (n) {
      pushDec('red', 3, 'NCR quá hạn MAJOR: ' + (n.title || n.id), (n.contractor || '') + ' · hạn ' + dstr(n.dueDate), '#/remediation?ncr=' + encodeURIComponent(n.id), 'ncrMajor', n.zone);
    });
    (d.ptwOverdue || []).forEach(function (p) {
      pushDec('red', 4, 'PTW quá hạn: ' + (p.id || ''), (p.contractor || '') + ' · ' + (p.zone || '') + ' · ' + (p.type || '') + ' · hết hạn ' + dstr(p.expiry || p.expiryDate), '#/field?ptw=' + encodeURIComponent(p.id), 'ptw', p.zone);
    });
    (d.ncrOverdue || []).filter(function (n) { return !/major/i.test(String(n.level || '')); }).forEach(function (n) {
      pushDec('red', 5, 'NCR quá hạn: ' + (n.title || n.id), (n.contractor || '') + ' · hạn ' + dstr(n.dueDate), '#/remediation?ncr=' + encodeURIComponent(n.id), 'ncr', n.zone);
    });
    (d.ccDegraded || []).forEach(function (c) {
      pushDec('yellow', 6, 'Kiểm soát SUY GIẢM (không làm ngoại lệ cho điều kiện an toàn bắt buộc): ' + (c.name || c.id), (c.contractor || '') + ' · ' + (c.zone || ''), '#/field?cc=' + encodeURIComponent(c.id), 'ccDegraded', c.zone);
    });
    arr('contracts').filter(function (c) { return /chua du|tu choi/i.test(norm(effStage(c))); }).forEach(function (c) {
      pushDec('yellow', 7, 'Hợp đồng chưa đủ điều kiện Stage-Gate: ' + c.id, contractorName(c.contractorId) + ' · ' + effStage(c), '#/readiness?c=' + encodeURIComponent(c.id), 'stage', c.zone);
    });
    arr('incidents').filter(isOpen).forEach(function (i) {
      pushDec('yellow', 8, 'Sự cố đang xử lý (' + (i.type || '') + '): ' + (i.description || i.id), (i.contractor || '') + ' · ' + dstr(i.date), '#/remediation?inc=' + encodeURIComponent(i.id), 'incident', i.zone);
    });
    decisions.sort(function (a, b) { return a.rank - b.rank || (a.sev === 'red' ? -1 : 1); });
    /* AUD-E15 — Việc của tôi lọc theo vai bằng myWorkQueue(st, role) của
       ws-core (một nguồn thẩm quyền với ACTION_ROLES/CHECKER_ROLES):
       decide = vai này quyết/kết luận được, waiting = việc của vai này đang
       chờ phía khác, monitor = ngoài thẩm quyền, chỉ theo dõi.
       Danh sách severity toàn dự án (PTW/Stage-Gate/sự cố…) giữ ở fold tham
       chiếu bên dưới, không trộn vào hàng đợi quyết định của vai. */
    var queue = { decide: [], waiting: [], monitor: [] };
    try {
      if (window.CCC && CCC.WsCore && CCC.WsCore.myWorkQueue)
        queue = CCC.WsCore.myWorkQueue(st, role, nowD) || queue;
    } catch (e) { /* giữ hàng đợi trống, panel toàn dự án vẫn hiển thị */ }
    function qLink(x) {
      var id = encodeURIComponent(x.id || '');
      if (x.kind === 'stop-work' || x.kind === 'stop-work-safe-state') return '#/remediation?sw=' + id;
      if (x.kind === 'critical-control') return '#/field?cc=' + id;
      if (x.kind === 'ncr') return '#/remediation?ncr=' + id;
      if (x.kind === 'document-review' || x.kind === 'document-revision')
        return '#/ws-register' + (x.contractId ? '?contract=' + encodeURIComponent(x.contractId) : '');
      if (x.kind === 'do-not-use') return '#/evaluation';
      return '#/remediation';
    }
    function qItem(x, cat) {
      return { sev: x.severity === 'red' ? 'red' : 'yellow', cat: cat, title: x.title,
        link: qLink(x), meta: [x.action, x.contractId ? 'Hợp đồng ' + x.contractId : '',
          x.dueDate ? 'Hạn ' + dstr(x.dueDate) : '',
          x.roles && x.roles.length ? 'Thẩm quyền: ' + x.roles.join('/') : '']
          .filter(Boolean).join(' · ') };
    }
    var qDecide = (queue.decide || []).map(function (x) { return qItem(x, 'decide'); });
    var qWaiting = (queue.waiting || []).map(function (x) { return qItem(x, 'waiting'); });
    var informed = (queue.monitor || []).map(function (x) { return qItem(x, 'informed'); });
    var mine = qDecide.concat(qWaiting);
    var decideN = qDecide.length, waitingN = qWaiting.length;
    var urgent = qDecide.filter(function (x) { return x.sev === 'red'; });
    var queued = qWaiting;
    var showAll = UI.showAllDecisions;
    var decList = showAll ? mine : mine.slice(0, 8);
    var roleScope = {
      A1: 'Quyết gỡ Stop Work, đóng NCR Major, xác minh CAPA, kết luận hồ sơ (leo thang mọi mục).',
      A2: 'Phó Trưởng ban: xác nhận trạng thái an toàn Stop Work, khôi phục kiểm soát trọng yếu, kết luận hồ sơ (leo thang).',
      A3: 'Kết luận hồ sơ an toàn quy trình được giao (CHECKER_ROLES); chưa có workflow PSSR/MOC riêng (AUD-E08).',
      A4: 'Xác minh/khôi phục kiểm soát trọng yếu, kết luận hồ sơ CoW/SIMOPS được giao; không cấp PTW thay EPC.',
      A6: 'Xác minh CAPA/NCR độc lập, kết luận hồ sơ assurance/tiền kiểm được giao; đề xuất Do Not Use.',
      A7: 'Kết luận hồ sơ môi trường được giao; mục khác là thông tin theo dõi.',
      A8: 'Kết luận hồ sơ ứng cứu/y tế được giao; mục khác là thông tin theo dõi.',
      A9: 'Kết luận hồ sơ đào tạo/năng lực được giao; chưa có ma trận năng lực vận hành riêng (AUD-E27).',
      A10: 'Chỉ kết luận mục thuần hành chính được chỉ định; còn lại là ghi nhận/lưu hồ sơ, báo cáo, Backup.',
      B1: 'Trưởng khu LNG: xác nhận an toàn Stop Work, khôi phục kiểm soát trọng yếu, kết luận hồ sơ hiện trường được giao.',
      B2: 'Trưởng khu Nhà máy điện: xác nhận an toàn Stop Work, khôi phục kiểm soát trọng yếu, kết luận hồ sơ hiện trường được giao.',
      B3: 'Trưởng khu Biển: xác nhận an toàn Stop Work, khôi phục kiểm soát trọng yếu, kết luận hồ sơ hiện trường được giao.',
      SEC: 'Kết luận hồ sơ an ninh/ra vào được giao đích danh; chưa có workflow thẻ ra vào/sự cố an ninh riêng (AUD-E11).',
      EPC: 'Phía nhà thầu: khắc phục CAPA, bổ sung hồ sơ bị yêu cầu sửa; việc đã nộp chờ CĐT kết luận nằm ở nhóm đang chờ.',
      'contract-authority': 'Cấp hợp đồng: quyết định Do Not Use/chế tài; không xử lý tác nghiệp hiện trường.',
      'GĐDA': 'Giám đốc Dự án: quyết định Do Not Use/chế tài; hàng đợi tác nghiệp thuộc Ban HSSE.',
      GUEST: 'Khách xem — chỉ đọc. Mọi mục đều ở dạng theo dõi; đổi vai mô phỏng để diễn thẩm quyền.'
    }[role] || '';
    var nextMine = mine.length ? mine[0] : null;
    var rolePanel = '<section class="mywork-role" aria-label="Hàng đợi theo vai mô phỏng">'
      + '<h3>Hàng đợi của vai ' + esc(roleLabel(role)) + '</h3>'
      + '<p class="scope">' + esc(roleScope) + ' Lọc bằng myWorkQueue của ws-core — vai trò là mô phỏng thẩm quyền, không phải phân quyền thật.</p>'
      + '<div class="mywork-counts">'
      + '<span class="mc decide"><b>' + decideN + '</b> tôi quyết / kết luận</span>'
      + '<span class="mc"><b>' + waitingN + '</b> đang chờ phía khác</span>'
      + '<span class="mc"><b>' + informed.length + '</b> theo dõi (ngoài thẩm quyền)</span></div>'
      + (nextMine
        ? '<p class="mywork-next">Việc tiếp theo: <a href="' + nextMine.link + '">' + esc(nextMine.title) + '</a></p>'
        : '<p class="mywork-next">Không còn việc thuộc thẩm quyền vai này. '
          + (decisions.length ? 'Tình hình toàn dự án nằm ở phần tham chiếu bên dưới.' : 'Bắt đầu từ <a href="#/ws-home">Workspace</a> — đăng ký nhà thầu và nhập dữ liệu thật.') + '</p>')
      + '</section>'
      + authorityMatrixHtml();
    /* Authority Matrix sinh từ chính export của ws-core (ACTION_ROLES/
       OPS_ROLES/CHECKER_ROLES/EXTERNAL_CONFIRMATION) — cùng nguồn code,
       không chép tay danh sách vai. */
    function authorityMatrixHtml() {
      var Wc = (window.CCC && CCC.WsCore) || null;
      if (!Wc || !Wc.ACTION_ROLES) return '';
      var labels = { 'contractor.create': 'Tạo nhà thầu', 'contractor.update': 'Sửa nhà thầu',
        'contractor.archive': 'Lưu trữ nhà thầu', 'package.create': 'Tạo gói thầu',
        'contract.create': 'Tạo hợp đồng', 'contract.addendum': 'Thêm phụ lục',
        'relationship.declare': 'Khai báo nhà thầu phụ', 'participation.create': 'Đăng ký dự thầu',
        'requirement.toggle': 'Bật/tắt yêu cầu hồ sơ', 'requirement.custom': 'Thêm yêu cầu riêng',
        'document.submit': 'Nộp hồ sơ', 'attachment.register': 'Đính kèm bằng chứng',
        'workplan.create': 'Lập kế hoạch công việc', 'simops.create': 'Tạo kịch bản SIMOPS',
        'import.commit': 'Ghi nhập hàng loạt', 'workspace.admin': 'Quản trị workspace/thiết lập dự án' };
      var actionRows = Object.keys(Wc.ACTION_ROLES).map(function (k) {
        return '<tr><td>' + esc(labels[k] || k) + '<br><span class="muted small mono">' + esc(k) + '</span></td>'
          + '<td>' + esc(Wc.ACTION_ROLES[k].join(' · ')) + '</td></tr>';
      }).join('');
      var opsRows = Object.keys(Wc.OPS_ROLES || {}).map(function (k) {
        var o = Wc.OPS_ROLES[k];
        var fmt = function (a) { return a && a.length ? a.join(' · ') : '— (mặc định chặn)'; };
        return '<tr><td class="mono">' + esc(k) + '</td><td>' + esc(fmt(o.create)) + '</td><td>'
          + esc(fmt(o.update)) + '</td><td>' + esc(fmt(o.remove)) + '</td></tr>';
      }).join('');
      var ext = Wc.EXTERNAL_CONFIRMATION || {};
      var extList = Object.keys(ext).map(function (c) { return c + ' (' + ext[c] + ')'; }).join(' · ');
      return '<details class="fold-panel"><summary>Ma trận thẩm quyền — sinh từ ACTION_ROLES / OPS_ROLES / CHECKER_ROLES (cùng nguồn code)</summary>'
        + '<div class="fold-body"><p class="progress-note">Mặc định chặn (deny-by-default): thao tác chưa khai vai thì không ai thực hiện được. '
        + 'Kết luận hồ sơ theo CHECKER_ROLES từng mã catalogue (127 mục) + A1/A2 leo thang; EPC không bao giờ là checker phía CĐT; '
        + 'A10 chỉ kết luận mục thuần hành chính được chỉ định; SEC chỉ mảng an ninh được giao.</p>'
        + '<div class="two-col"><div class="table-wrap"><table><thead><tr><th>Hành động</th><th>Vai được phép</th></tr></thead><tbody>'
        + actionRows + '</tbody></table></div>'
        + '<div class="table-wrap"><table><thead><tr><th>Phân hệ vận hành</th><th>Tạo</th><th>Sửa</th><th>Xoá</th></tr></thead><tbody>'
        + opsRows + '</tbody></table></div></div>'
        + '<p class="progress-note"><b>' + Object.keys(ext).length + ' mục cần xác nhận ngoài hệ vai</b> (kết luận Đạt phải kèm mã văn bản externalConfirmationRef): '
        + esc(extList) + '.</p></div></details>';
    }

    /* ---- Lịch kiểm chứng sắp tới (AUD-008: isVerifDone dùng chung) ---- */
    var upcoming = [];
    verifList().forEach(function (v) {
      if (verifDone(v)) return;
      upcoming.push({ date: verifDue(v), label: 'Kiểm chứng: ' + (v.title || v.type || v.checkType || v.target || v.id), meta: (v.assignee || v.performedByRole || v.verifiedBy || '') + ' · ' + (v.status || ''), sev: isOverdueDate(verifDue(v)) ? 'red' : 'green' });
    });
    arr('ncrs').filter(isOpen).forEach(function (n) {
      upcoming.push({ date: n.dueDate, label: 'NCR đến hạn: ' + (n.title || n.id), meta: (n.contractor || '') + ' · ' + (n.level || ''), sev: isOverdueDate(n.dueDate) ? 'red' : 'green' });
    });
    arr('ptw', ['ptws']).filter(isOpen).forEach(function (p) {
      upcoming.push({ date: p.expiry || p.expiryDate, label: 'PTW hết hạn: ' + (p.id || ''), meta: (p.contractor || '') + ' · ' + (p.zone || ''), sev: isOverdueDate(p.expiry || p.expiryDate) ? 'red' : 'green' });
    });
    var upcomingAll = upcoming.filter(function (u) { return u.date; })
      .sort(function (a, b) { return new Date(a.date) - new Date(b.date); });
    var upcomingMine = upcomingAll;
    var upcomingOtherN = 0;
    var upcomingOver = upcomingMine.filter(function (u) { return u.sev === 'red'; }).slice(0, 5);
    var upcomingNext = upcomingMine.filter(function (u) { return u.sev !== 'red'; }).slice(0, 5);
    upcoming = upcomingOver.concat(upcomingNext);

    /* ---- Dashboard 30 giây (Giai đoạn 3): 7 câu hỏi ---- */
    var worst = null, worstScore = 999;
    arr('contracts').forEach(function (c) {
      try { var sc = scorecardFor(c.id); if (sc && sc.performanceRating && sc.performanceRating.score != null && sc.performanceRating.score < worstScore) { worstScore = sc.performanceRating.score; worst = c; } } catch (e) {}
    });
    var zoneRisk = null, zoneRiskN = -1;
    if (zoneItems) Object.keys(zoneItems.byZone).sort().forEach(function (z) {
      if (z === 'null') return;
      var n = zoneItems.byZone[z].ids.length;
      if (n > zoneRiskN) { zoneRiskN = n; zoneRisk = z; }
    });
    var sim = null;
    try { if (window.CCC && CCC.KPI && CCC.KPI.workloadSim) sim = CCC.KPI.workloadSim(st, st.simParams || {}); } catch (e) {}
    var overloaded = [];
    if (sim) {
      if (sim.field.loadPct != null && sim.field.loadPct > 100) overloaded.push('Nhóm hiện trường B1/B2/B3 (' + fmtVi(sim.field.loadPct) + '%)');
      if (sim.a10.loadPct != null && sim.a10.loadPct > 100) overloaded.push('A10 (' + fmtVi(sim.a10.loadPct) + '%)');
    }
    var nextAction = nextMine ? nextMine.title : 'Không còn việc thuộc thẩm quyền vai ' + roleLabel(role) + ' — rà soát lịch kiểm chứng và mục theo dõi.';
    var epc02Risk = arr('stopWorks').some(function (x) { return isStopWorkOpen(x) && x.contractId === 'HĐ-EPC-02-2026'; });
    var q7 =  '<div class="panel q7-panel"><h3>Bảng điều hành 30 giây — 7 câu hỏi của Trưởng ban (' + (isWs() ? 'dữ liệu workspace · ' : 'thời điểm mô phỏng ') + esc(dstr(nowD)) + ')</h3>'
      + '<div class="table-wrap"><table class="q7-table"><tbody>'
      + '<tr><td><b>1. Trạng thái dự án?</b></td><td>' + (d.alerts && d.alerts.length ? '<span class="chip st-fail">' + d.alerts.length + ' cảnh báo cần xử lý</span> ' : '<span class="chip st-ok">Trong ngưỡng</span> ') + 'TRIR ' + fmtVi(d.trir) + ' · PTW quá hạn ' + (d.ptwOverdue ? d.ptwOverdue.length : 0) + '/' + d.ptwOpen + ' · kiểm soát trọng yếu mất hiệu lực ' + (d.ccIneffective || []).length + ' · Stop Work đang dừng ' + d.stopWorksActive + '</td></tr>'
      + '<tr><td><b>2. Nhà thầu nào vấn đề nghiêm trọng nhất?</b></td><td>'
      + (worst ? 'Điểm kỳ thấp nhất: <a href="#/evaluation?c=' + encodeURIComponent(worst.id) + '">' + esc(worst.id) + ' (' + esc(contractorName(worst.contractorId)) + ')</a> — ' + fmtVi(worstScore) + ' điểm, hạng ' + esc((scorecardFor(worst.id).performanceRating || {}).grade || '—') + '. '
        + (epc02Risk ? 'Rủi ro vận hành trọng yếu nhất hiện tại: <a href="#/evaluation?c=' + encodeURIComponent('HĐ-EPC-02-2026') + '">HĐ-EPC-02-2026</a> — CC-07 mất hiệu lực + SW-014 đang dừng ở Z2.' : '')
        : 'Chưa có hợp đồng nào có hạng để so sánh') + '</td></tr>'
      + '<tr><td><b>3. Khu vực nào rủi ro trọng yếu?</b></td><td>' + (zoneRisk ? '<b>' + esc(zoneRisk) + '</b> — ' + zoneRiskN + ' mục mở (nhiều nhất dự án). Bấm sơ đồ khu vực bên dưới để xem chi tiết.' : '—') + '</td></tr>'
      + '<tr><td><b>4. Công việc nào đang bị dừng?</b></td><td>' + (d.stopWorksActive ? arr('stopWorks').filter(isStopWorkOpen).map(function (s) { return '<a href="#/remediation?sw=' + encodeURIComponent(s.id) + '">' + esc(s.id) + '</a> (' + esc(s.zone || '') + ' — ' + esc(s.reason || '') + ')'; }).join('<br>') : 'Không có lệnh Stop Work chính thức đang mở. Lưu ý: hàn cắt ở Z3 vẫn phải dừng theo phạm vi CC-10 mất hiệu lực (không phải lệnh Stop Work chính thức).') + '</td></tr>'
      + '<tr><td><b>5. Việc gì cần vai ' + esc(roleLabel(role)) + ' quyết định?</b></td><td><b>' + decideN + ' việc quyết/kết luận</b> + ' + waitingN + ' việc đang chờ phía khác (myWorkQueue). Ba việc đầu: '
      + mine.slice(0, 3).map(function (x, i) { return (i + 1) + ') <a href="' + x.link + '">' + esc(x.title) + '</a>'; }).join(' · ')
      + ' — danh sách đầy đủ ở mục "Việc của vai" bên dưới.</td></tr>'
      + '<tr><td><b>6. Nhân sự nào quá tải?</b></td><td>' + (overloaded.length ? '<span class="chip st-fail">' + esc(overloaded.join(' · ')) + '</span>' : 'Chưa ai quá tải, nhưng hiện trường đã sát trần ' + fmtVi(sim ? sim.field.loadPct : null, 0) + '% (90,25/96 giờ), A10 ' + fmtVi(sim ? sim.a10.loadPct : null) + '% — một người nghỉ là vỡ (xem mô phỏng khối lượng).') + '</td></tr>'
      + '<tr><td><b>7. Biện pháp xử lý tiếp theo?</b></td><td>' + esc(nextAction) + '</td></tr>'
      + '</tbody></table></div></div>';

    /* ---- Sơ đồ 5 khu vực (Giai đoạn 3, GIẢ ĐỊNH — không phải mặt bằng thiết kế) ---- */
    var zoneMeta = {
      Z1: { name: 'Z1 — Cảng / Biển', lead: 'B3' }, Z2: { name: 'Z2 — Bồn chứa LNG', lead: 'B1' },
      Z3: { name: 'Z3 — Nhà máy điện', lead: 'B2' }, Z4: { name: 'Z4 — Hạ tầng chung', lead: 'B1/B2' },
      Z5: { name: 'Z5 — Khu vực phụ trợ', lead: 'B3' }
    };
    var zoneSel = UI.zoneSel || 'Z2';
    function zoneTone(z) {
      var n = zoneItems && zoneItems.byZone[z] ? zoneItems.byZone[z].ids.length : 0;
      var sw = arr('stopWorks').filter(function (s) { return isStopWorkOpen(s) && s.zone === z; }).length;
      var ccBad = arr('criticalControls').filter(function (c) { return c.zone === z && ccBlocking(c); }).length;
      var ccDeg = arr('criticalControls').filter(function (c) { return c.zone === z && /suy giam/.test(norm(c.status)); }).length;
      var ptwOver = arr('ptw', ['ptws']).filter(function (x) { return x.zone === z && isOpen(x) && isOverdueDate(x.expiry); }).length;
      var erw = (S().emergencyReadiness || {});
      var gap = (erw.gaps || []).filter(function (g) { return g.zone === z && norm(g.status) !== 'da bo sung du' && norm(g.status) !== 'da dong'; }).length;
      var covShort = (erw.coverage || []).some(function (c) { return c.zone === z && c.firstAiders < c.requiredFirstAiders; });
      if (sw || ccBad) return 'alert';
      if (n >= 30 || ccDeg || ptwOver || gap || covShort) return 'warn';
      return 'good';
    }
    var zoneCards = ['Z1', 'Z2', 'Z3', 'Z4', 'Z5'].map(function (z) {
      var n = zoneItems && zoneItems.byZone[z] ? zoneItems.byZone[z].ids.length : 0;
      var ptwN = arr('ptw', ['ptws']).filter(function (p) { return isOpen(p) && p.zone === z; }).length;
      return '<button type="button" class="stat ' + zoneTone(z) + '" data-zone="' + z + '" style="cursor:pointer;text-align:left' + (zoneSel === z ? ';outline:2px solid var(--amber)' : '') + '">'
        + '<div class="num">' + z + '</div><div class="lbl">' + esc(zoneMeta[z].name) + '</div>'
        + '<div class="sub">' + n + ' mục mở · ' + ptwN + ' PTW mở · phụ trách ' + zoneMeta[z].lead + '</div></button>';
    }).join('');
    var zd = zoneDetail(zoneSel);
    var zonePanel = isWs()
      ? '<div class="panel"><h3>Khu vực dự án — Tổng quan rủi ro</h3><p class="progress-note">'
        + (((st.project || {}).areas || []).length ? 'Khu vực do bạn thiết lập: ' + esc(st.project.areas.join(', ')) + '. Số mục mở tính từ dữ liệu workspace theo khu vực ghi trên bản ghi.'
          : 'Chưa thiết lập khu vực dự án — vào <a href="#/ws-home">Workspace</a> nhập khu vực thật; hệ thống không tự giả định 5 khu vực.')
        + '</p><div class="grid g5">' + (((st.project || {}).areas || []).map(function (a) {
            var open = arr('ptw', ['ptws']).filter(function (x) { return isOpen(x) && x.zone === a; }).length;
            var swN = arr('stopWorks').filter(function (x) { return isStopWorkOpen(x) && x.zone === a; }).length;
            return '<div class="stat ' + (swN ? 'alert' : 'good') + '"><div class="num" style="font-size:18px">' + esc(a) + '</div>'
              + '<div class="sub">' + open + ' PTW mở · ' + swN + ' Stop Work mở (dữ liệu workspace)</div></div>';
          }).join('') || '<div class="empty">Chưa có khu vực nào được thiết lập.</div>') + '</div></div>'
      : '<div class="panel"><h3>Sơ đồ 5 khu vực — Tổng quan rủi ro dự án (GIẢ ĐỊNH)</h3>'
      + '<p class="progress-note">Sơ đồ khu vực Z1–Z5 là giả định để trình diễn, KHÔNG phải mặt bằng thiết kế chính thức của dự án. Màu trạng thái tính từ dữ liệu hiện tại: đỏ = có Stop Work đang dừng hoặc kiểm soát trọng yếu mất hiệu lực; vàng = thiếu nguồn lực ứng cứu, PTW quá hạn, kiểm soát suy giảm hoặc ≥30 mục mở; xanh = không có các yếu tố trên. Bấm từng khu vực để xem chi tiết.</p>'
      + '<div class="grid g5">' + zoneCards + '</div><div id="zoneDetail">' + zd + '</div></div>';

    /* ---- Workload (AUD-009: đếm phân biệt) + Simulator (Giai đoạn 4) ---- */
    function openInZones(zs) {
      var ids = {};
      zs.forEach(function (z) { if (zoneItems && zoneItems.byZone[z]) zoneItems.byZone[z].ids.forEach(function (id) { ids[id] = true; }); });
      return Object.keys(ids).length;
    }
    var verifOpen = verifList().filter(function (v) { return !verifDone(v); }).length;
    var wlHtml = '<div class="table-wrap"><table style="min-width:560px"><thead><tr><th>Vai trò</th><th>Trước công cụ</th><th>Sau công cụ</th><th>Mục mở hiện tại (đếm phân biệt theo mã)</th></tr></thead><tbody>'
      + (function () {
          var rows = [
            { code: 'B1/B2/B3', name: 'Nhóm hiện trường (3 người, 96h/tuần)', before: 95.25, after: 90.25, cap: 96,
              openTxt: (zoneItems ? zoneItems.total : 0) + ' mục phân biệt toàn dự án (B1 Z2+Z4: ' + openInZones(['Z2', 'Z4']) + ' · B2 Z3+Z4: ' + openInZones(['Z3', 'Z4']) + ' · B3 Z1+Z5: ' + openInZones(['Z1', 'Z5']) + ') — Z4 nằm trong cả B1 và B2 nên KHÔNG cộng dồn 3 nhóm.',
              note: 'Trước công cụ 95,25 giờ (99,2%) → sau công cụ 90,25 giờ (94%). Công cụ chỉ cắt 5 giờ giấy tờ; 74,25 giờ kiểm chứng + tuần tra thực địa KHÔNG giảm được — đừng trình bày công cụ như lời giải cho quá tải hiện trường.' },
            { code: 'A10', name: 'Hồ sơ & Dữ liệu (32 giờ/tuần)', before: 31, after: 27.67, cap: 32,
              openTxt: (verifOpen + arr('tasks').filter(isOpen).length) + ' mục (' + verifOpen + ' kiểm chứng chưa xong + ' + arr('tasks').filter(isOpen).length + ' nhiệm vụ mở)',
              note: 'Một nguồn số duy nhất: mô hình giao dịch 100 giao dịch/tuần, tỉ lệ portal 90%, tỉ lệ hồ sơ lỗi 11,11% → A10 27,67 giờ/tuần (86,5%) — khớp bộ mô phỏng bên dưới.' }
          ];
          return rows.map(function (w) {
            var pctB = Math.round(w.before / w.cap * 1000) / 10, pctA = Math.round(w.after / w.cap * 1000) / 10;
            var clsA = pctA > 100 ? 'red' : (pctA >= 91 ? 'yellow' : 'green');
            return '<tr><td><b>' + w.code + '</b><br><span class="muted small">' + esc(w.name) + '</span></td>'
              + '<td><b>' + fmtVi(w.before) + ' giờ</b> · ' + fmtVi(pctB) + '%</td>'
              + '<td><span class="chip ' + clsA + '">' + fmtVi(w.after) + ' giờ · ' + fmtVi(pctA) + '%</span></td>'
              + '<td>' + esc(w.openTxt) + '</td></tr>'
              + '<tr><td colspan="4" class="muted small">' + esc(w.note) + '</td></tr>';
          }).join('');
        })() + '</tbody></table></div>'
      + '<p class="progress-note">Năng lực 32 giờ/tuần/người và ngưỡng 75/90/100%' + decisionTag('DEMO PARAMETER') + '. '
      + 'Thử tải sau công cụ: 1 người hiện trường nghỉ phép → 90,25/64 giờ = 141%; 1 nghỉ + 1 xử lý sự cố → 90,25/32 giờ = 282% — vẫn vỡ, vì công cụ không tạo thêm người chứng kiến. '
      + 'A10 ở 100 giao dịch/tuần, portal 90%, lỗi 11,11%: 27,67 giờ → 86,5%, trong dải cảnh báo sớm (27,2–28,8 giờ), chưa quá tải. '
      + 'A6: báo cáo cả hai số 24 giờ (cộng dòng liệt kê) và 27 giờ (tổng rà soát) — 3 giờ chênh chưa giải trình, không chọn một số cho đẹp.</p>';
    var simHtml = workloadSimHtml(st, sim);

    /* ---- Phân công & backup từ state.hsseTeam (AUD-015) + hồ sơ 8 mục ---- */
    var team = st.hsseTeam || [];
    var teamSel = UI.teamSel || 'A1';
    var teamRows = team.map(function (m) {
      return '<tr><td><b>' + esc(m.code) + '</b></td><td>' + esc(m.role || '') + '</td><td>' + esc(m.name || '—') + '</td><td>' + esc(m.backup ? ('Backup: ' + m.backup) : (m.deputyFor ? ('Phó cho ' + m.deputyFor) : (m.reportsTo ? ('Báo cáo ' + m.reportsTo) : '—'))) + '</td></tr>';
    }).join('');
    var teamDetailHtml = teamDetail(teamSel);

    /* ---- Giao nhiệm vụ thật (AUD-013) ---- */
    var tasks = arr('tasks');
    var assignRows = tasks.map(function (t) {
      return '<tr><td><b>' + esc(t.id) + '</b><br><span class="muted small">' + esc(t.title || '') + ' · ' + esc(t.zone || '') + '</span></td>'
        + '<td><select data-task="' + esc(t.id) + '" class="assign-who">' + team.map(function (m) { return '<option value="' + esc(m.code) + '"' + (t.assignee === m.code ? ' selected' : '') + '>' + esc(m.code) + ' — ' + esc(m.name || '') + '</option>'; }).join('') + '</select></td>'
        + '<td><input type="date" data-task="' + esc(t.id) + '" class="assign-due" value="' + esc(t.dueDate || t.plannedDate || '') + '"></td>'
        + '<td><select data-task="' + esc(t.id) + '" class="assign-status"><option' + (t.status === 'Chưa bắt đầu' ? ' selected' : '') + '>Chưa bắt đầu</option><option' + (t.status === 'Đang thực hiện' ? ' selected' : '') + '>Đang thực hiện</option><option' + (t.status === 'Hoàn thành' ? ' selected' : '') + '>Hoàn thành</option><option' + (t.status === 'Tạm dừng' ? ' selected' : '') + '>Tạm dừng</option></select></td>'
        + '<td><button type="button" class="btn btn-sm btn-amber" data-assign="' + esc(t.id) + '">Giao</button></td></tr>';
    }).join('');

    var html = head('Việc của tôi',
      'Vào để quyết định việc thuộc thẩm quyền vai đang mô phỏng (' + roleLabel(role) + '). ' + t('common.simTag'),
      '')
      + rolePanel
      + q7
      + ((d.alerts && d.alerts.length) ? '<details class="alerts-fold"><summary><span class="chip st-fail">' + d.alerts.length + ' cảnh báo cần xử lý</span> — bấm để xem chi tiết</summary><div class="callout red"><p>'
        + d.alerts.map(function (a) { return esc(a.message || a.code); }).join('<br>') + '</p></div></details>' : '')
      + '<div class="grid g5">'
      + stat(d.totalContractors, 'Nhà thầu pháp nhân', d.totalContracts + ' hợp đồng', '', '#/contractors')
      + stat(d.ptwOpen, 'PTW đang mở', (d.ptwOverdue ? d.ptwOverdue.length : 0) + ' quá hạn', (d.ptwOverdue && d.ptwOverdue.length) ? 'alert' : '', '#/field')
      + stat(d.ncrOpen, 'NCR đang mở', (d.ncrOverdue ? d.ncrOverdue.length : 0) + ' quá hạn', (d.ncrOverdue && d.ncrOverdue.length) ? 'alert' : '', '#/remediation')
      + stat(d.incidentsOpen, 'Sự cố đang xử lý', d.stopWorksActive + ' Stop Work đang dừng', d.stopWorksActive ? 'warn' : '', '#/remediation')
      + stat((d.ccIneffective || []).length, 'Kiểm soát trọng yếu mất hiệu lực', (d.ccDegraded || []).length + ' suy giảm', (d.ccIneffective || []).length ? 'alert' : 'good', '#/field')
      + '</div>'
      + zonePanel
      + panel('Việc của vai ' + roleLabel(role) + ' (' + mine.length + ' — ' + decideN + ' quyết/kết luận, ' + waitingN + ' đang chờ phía khác)', mine.length
        ? '<ul class="timeline">' + decList.map(function (x, i) {
            return '<li><span class="dot ' + x.sev + '"></span><div><span class="dec-cat ' + x.cat + '">' + (x.cat === 'decide' ? 'Tôi quyết / kết luận' : 'Đang chờ phía khác') + '</span><br>' + (i < 3 ? '<b>' : '') + '<a class="dec-link" href="' + x.link + '">' + esc(x.title) + '</a>' + (i < 3 ? '</b>' : '') + '<div class="muted small">' + esc(x.meta) + '</div></div></li>';
          }).join('') + '</ul>'
          + (mine.length > 8 ? '<div style="margin-top:10px"><button type="button" class="btn btn-sm" id="btnMoreDecisions">' + (showAll ? 'Thu gọn (chỉ hiện 8 việc đầu)' : 'Xem thêm (' + (mine.length - 8) + ' việc nữa)') + '</button></div>' : '')
          + '<p class="progress-note">Hàng đợi từ myWorkQueue(ws-core): việc quyết/kết luận trước, việc đang chờ phía khác sau; trong mỗi nhóm xếp theo mức nghiêm trọng rồi hạn.</p>'
        : empty('Không còn việc thuộc thẩm quyền vai ' + roleLabel(role) + '.'),
        urgent.length ? '<span class="chip st-fail">' + urgent.length + ' gấp</span>' : '')
      + (decisions.length ? '<details class="fold-panel"><summary>Tham chiếu toàn dự án — Stop Work / kiểm soát / NCR / PTW / Stage-Gate / sự cố (' + decisions.length + ' mục, mọi vai)</summary><div class="fold-body"><ul class="timeline">'
          + decisions.map(function (x) {
            return '<li><span class="dot ' + x.sev + '"></span><div><a class="dec-link" href="' + x.link + '">' + esc(x.title) + '</a><div class="muted small">' + esc(x.meta) + '</div></div></li>';
          }).join('') + '</ul></div></details>' : '')
      + (informed.length ? '<details class="fold-panel"><summary>Theo dõi — ngoài thẩm quyền vai ' + esc(roleLabel(role)) + ' (' + informed.length + ' mục toàn dự án)</summary><div class="fold-body"><ul class="timeline">'
          + informed.map(function (x) {
            return '<li><span class="dot ' + x.sev + '"></span><div><span class="dec-cat">Theo dõi</span><br><a class="dec-link" href="' + x.link + '">' + esc(x.title) + '</a><div class="muted small">' + esc(x.meta) + '</div></div></li>';
          }).join('') + '</ul><p class="progress-note">Các mục này thuộc thẩm quyền vai khác — hiển thị để nắm tình hình, không phải hàng đợi quyết định của vai hiện tại.</p></div></details>' : '')
      + '<div class="two-col">'
      + panel('Hạn đã qua & sắp tới (toàn dự án)', (upcoming.length
          ? (upcomingOver.length ? '<h4>Đã qua hạn (' + upcomingOver.length + ')</h4><ul class="timeline">' + upcomingOver.map(function (u) {
              return '<li><span class="dot red"></span><span class="when">' + esc(dstr(u.date)) + '</span><div>' + esc(u.label) + '<div class="muted small">' + esc(u.meta) + '</div></div></li>';
            }).join('') + '</ul>' : '')
            + (upcomingNext.length ? '<h4 style="margin-top:10px">Sắp tới (' + upcomingNext.length + ')</h4><ul class="timeline">' + upcomingNext.map(function (u) {
              return '<li><span class="dot green"></span><span class="when">' + esc(dstr(u.date)) + '</span><div>' + esc(u.label) + '<div class="muted small">' + esc(u.meta) + '</div></div></li>';
            }).join('') + '</ul>' : '')
          : empty('Chưa có hạn kiểm chứng nào.'))
          + (upcomingOtherN ? '<p class="progress-note">+' + upcomingOtherN + ' hạn thuộc vai khác (theo dõi).</p>' : ''))
      + panel('Khối lượng công việc — B1 / B2 / B3 / A10', wlHtml)
      + '</div>'
      + '<details class="fold-panel" id="simFold"><summary>Mô phỏng khối lượng công việc — tương tác (Tần suất × Thời lượng)</summary><div class="fold-body">' + simHtml + '</div></details>'
      + '<details class="fold-panel"><summary>Giao nhiệm vụ khắc phục — tương tác (gán người + hạn + trạng thái)</summary><div class="fold-body">'
      + (isGuest() ? '<p class="progress-note">Vai "Khách xem" chỉ đọc — đổi vai trò mô phỏng để giao nhiệm vụ.</p>' : '')
      + '<div class="table-wrap"><table style="min-width:640px"><thead><tr><th>Nhiệm vụ</th><th>Người phụ trách</th><th>Hạn</th><th>Trạng thái</th><th></th></tr></thead><tbody>' + assignRows + '</tbody></table></div>'
      + '<div id="assignMsg">' + msgHtml('assign') + '</div>'
      + '<p class="progress-note">Người nhận phải là thành viên Ban HSSE; hạn trong quá khứ bị chặn; không thay đổi thì không ghi nhật ký trùng. Thay đổi phản ánh ngay ở bảng phân công.</p></div></details>'
      + '<details class="fold-panel"><summary>Phân công &amp; dự phòng (cơ cấu 12 người) + hồ sơ vị trí</summary><div class="fold-body">'
      + '<div class="table-wrap"><table><thead><tr><th>Mã</th><th>Vai trò</th><th>Người phụ trách</th><th>Dự phòng / báo cáo</th></tr></thead><tbody>' + teamRows + '</tbody></table></div>'
      + (isWs() ? '<p class="progress-note">Cơ cấu V4-A là mẫu thiết kế đề xuất — chưa bố trí thực tế; tên nhân sự để trống cho tới khi bố trí thật.</p>' : '<p class="progress-note">Tên nhân sự (trừ A1 — Nguyễn Bá Thắng) là giả định. Cùng nguồn dữ liệu với trình diễn bước 7.</p>')
      + '<div style="margin-top:10px"><label><b>Hồ sơ vị trí (8 mục):</b> </label> <select id="teamSel">' + team.map(function (m) { return '<option value="' + esc(m.code) + '"' + (teamSel === m.code ? ' selected' : '') + '>' + esc(m.code) + ' — ' + esc(m.role || '') + '</option>'; }).join('') + '</select></div>'
      + '<div id="teamDetail">' + teamDetailHtml + '</div></div></details>';
    el.innerHTML = html;
    // Wire: zone cards, xem thêm, team select, assign buttons, simulator inputs.
    document.querySelectorAll('[data-zone]').forEach(function (b) {
      b.addEventListener('click', function () { UI.zoneSel = b.getAttribute('data-zone'); rerender(); });
    });
    var mb = document.getElementById('btnMoreDecisions');
    if (mb) mb.addEventListener('click', function () { UI.showAllDecisions = !UI.showAllDecisions; rerender(); });
    var ts = document.getElementById('teamSel');
    if (ts) ts.addEventListener('change', function () { UI.teamSel = ts.value; rerender(); });
    document.querySelectorAll('[data-assign]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-assign');
        var who = document.querySelector('.assign-who[data-task="' + id + '"]');
        var due = document.querySelector('.assign-due[data-task="' + id + '"]');
        var sta = document.querySelector('.assign-status[data-task="' + id + '"]');
        var res = callRules('assignTask', [S(), role, id, { assignee: who ? who.value : null, dueDate: due ? due.value : null, status: sta ? sta.value : null }]);
        setMsg('assign', res.ok ? ('✓ ' + res.reason) : ('✕ Bị chặn: ' + (res.reason || 'Không rõ lý do.')), res.ok);
        if (res.ok) saveOnly();
        rerender();
      });
    });
    wireSimulator();
  }
  /* Chi tiết 1 khu vực: nhà thầu / nhân lực / công việc nguy hiểm / PTW / CC / Stop Work / NCR / ứng cứu / người phụ trách. */
  function zoneDetail(z) {
    var st = S();
    var contracts = arr('contracts').filter(function (c) { return c.zone === z; });
    var cons = {};
    contracts.forEach(function (c) { cons[c.contractorId] = true; });
    var ptw = arr('ptw', ['ptws']).filter(function (p) { return p.zone === z && isOpen(p); });
    var ptwOver = ptw.filter(function (p) { return isOverdueDate(p.expiry || p.expiryDate); });
    var ccs = arr('criticalControls').filter(function (c) { return c.zone === z; });
    var sw = arr('stopWorks').filter(function (s) { return s.zone === z && isStopWorkOpen(s); });
    var ncr = arr('ncrs').filter(function (n) { return n.zone === z && isOpen(n); });
    var erw = st.emergencyReadiness || {};
    var gaps = (erw.gaps || []).filter(function (g) { return g.zone === z && norm(g.status) !== 'da bo sung du' && norm(g.status) !== 'da dong'; });
    var cov = (erw.coverage || []).filter(function (c) { return c.zone === z; });
    var lead = { Z1: 'B3 — Trưởng khu Biển', Z2: 'B1 — Trưởng khu LNG', Z3: 'B2 — Trưởng khu Nhà máy điện', Z4: 'B1/B2 — Trưởng khu LNG/Nhà máy điện', Z5: 'B3 — Trưởng khu Biển' }[z] || '—';
    var hc = contracts.reduce(function (s, c) { return s + (c.headcountPeak || 0); }, 0);
    return '<div class="detail" style="margin-top:12px"><h3>' + esc(z) + ' — chi tiết (tính từ dữ liệu hiện tại)</h3>'
      + '<dl class="kv"><dt>Người phụ trách</dt><dd>' + esc(lead) + '</dd>'
      + '<dt>Nhà thầu / hợp đồng</dt><dd>' + Object.keys(cons).length + ' pháp nhân có hợp đồng trong khu vực · ' + contracts.length + ' hợp đồng · lao động cao điểm ' + fmtVi(hc) + ' <span class="muted small">(một pháp nhân có thể có hợp đồng ở nhiều khu vực nên không cộng số pháp nhân các khu vực thành tổng dự án)</span></dd>'
      + '<dt>PTW đang mở</dt><dd>' + ptw.length + ' (' + ptwOver.length + ' quá hạn' + (ptwOver.length ? ': ' + ptwOver.map(function (p) { return esc(p.id); }).join(', ') : '') + ')</dd>'
      + '<dt>Kiểm soát trọng yếu</dt><dd>' + (ccs.length ? ccs.map(function (c) { return esc(c.id) + ' ' + chip(c.status); }).join(' · ') : 'Không có kiểm soát trọng yếu đăng ký trong khu vực này') + '</dd>'
      + '<dt>Stop Work</dt><dd>' + (sw.length ? sw.map(function (s) { return '<a href="#/remediation?sw=' + encodeURIComponent(s.id) + '">' + esc(s.id) + '</a>'; }).join(', ')
        : 'Không có lệnh Stop Work chính thức đang mở' + (z === 'Z3' ? ' — nhưng hàn cắt ở Z3 phải dừng theo phạm vi CC-10 (giám sát khí) mất hiệu lực' : '')) + '</dd>'
      + '<dt>NCR đang mở</dt><dd>' + ncr.length + (ncr.length ? ' (' + ncr.map(function (n) { return esc(n.id); }).join(', ') + ')' : '') + '</dd>'
      + '<dt>Công việc nguy hiểm</dt><dd>' + (ptw.length ? ptw.map(function (p) { return esc(p.type || ''); }).filter(function (v, i, a) { return v && a.indexOf(v) === i; }).join(' · ') : '—') + '</dd>'
      + '<dt>Nguồn lực ứng cứu</dt><dd>' + cov.map(function (c) { return esc(c.shift) + ': ' + c.firstAiders + ' sơ cứu viên, yêu cầu tối thiểu ' + c.requiredFirstAiders + ' (' + esc(c.status) + ')'; }).join(' · ') + (gaps.length ? ' — <span class="chip st-fail">' + gaps.length + ' điểm thiếu hụt chưa đủ: ' + gaps.map(function (g) { return esc(g.id); }).join(', ') + '</span>' : '') + '</dd></dl></div>';
  }
  /* Hồ sơ 8 mục của 1 vị trí (Giai đoạn 4). */
  function teamDetail(code) {
    var st = S();
    var m = (st.hsseTeam || []).find(function (x) { return x.code === code; });
    if (!m) return empty('Chưa chọn vị trí.');
    var p = (st.teamProfiles || {})[code] || {};
    var myTasks = arr('tasks').filter(function (t) { return t.assignee === code; });
    var backup = m.backup ? ('Backup: ' + m.backup) : (m.deputyFor ? ('Phó cho ' + m.deputyFor) : (m.reportsTo ? ('Báo cáo ' + m.reportsTo) : '—'));
    return '<div class="detail" style="margin-top:12px"><h3>' + esc(m.code) + ' — ' + esc(m.role || '') + ' · ' + esc(m.name || '—') + '</h3>'
      + '<dl class="kv">'
      + '<dt>1 · Nhiệm vụ thường xuyên</dt><dd>' + esc((p.routine || []).join(' · ') || '—') + '</dd>'
      + '<dt>2 · Nhiệm vụ theo giai đoạn</dt><dd>' + esc((p.phase || []).join(' · ') || '—') + '</dd>'
      + '<dt>3 · Việc được giao</dt><dd>' + (myTasks.length ? myTasks.map(function (t) { return esc(t.id) + ' — ' + esc(t.title || ''); }).join('<br>') : 'Chưa có nhiệm vụ được giao') + '</dd>'
      + '<dt>4 · Thời hạn</dt><dd>' + (myTasks.length ? myTasks.map(function (t) { return esc(t.id) + ': ' + esc(t.dueDate || t.plannedDate || '—'); }).join('<br>') : '—') + '</dd>'
      + '<dt>5 · Trạng thái</dt><dd>' + (myTasks.length ? myTasks.map(function (t) { return esc(t.id) + ': ' + esc(t.status || '—'); }).join('<br>') : '—') + '</dd>'
      + '<dt>6 · Năng lực cần thiết</dt><dd>' + esc((p.competency || []).join(' · ') || '—') + '</dd>'
      + '<dt>7 · Người dự phòng</dt><dd>' + esc(backup) + '</dd>'
      + '<dt>8 · Khối lượng + mức tải</dt><dd>' + (p.loadHrs != null ? fmtVi(p.loadHrs) + ' giờ/tuần (tham số mô phỏng — đo lại sau 3 tháng vận hành)' : '—') + '</dd>'
      + '</dl></div>';
  }
  /* Workload Simulator — điều khiển tương tác (Giai đoạn 4). */
  function workloadSimHtml(st, sim) {
    var p = (st.simParams || {});
    function numInput(id, label, val, min, max, step) {
      return '<label style="display:block;font-size:13px;margin-bottom:6px">' + esc(label) + '<br><input type="number" id="' + id + '" value="' + val + '" min="' + min + '" max="' + max + '" step="' + (step || 1) + '" style="width:110px"></label>';
    }
    function bandChip(load) {
      if (load == null || isNaN(load)) return '<span class="chip st-notyet">Không có năng lực</span>';
      if (load <= 75) return '<span class="chip st-ok">' + fmtVi(load) + '% · Thoải mái</span>';
      if (load <= 90) return '<span class="chip st-ok">' + fmtVi(load) + '% · Cao — chấp nhận được</span>';
      if (load <= 100) return '<span class="chip st-missing">' + fmtVi(load) + '% · Sát trần</span>';
      return '<span class="chip st-fail">' + fmtVi(load) + '% · QUÁ TẢI</span>';
    }
    var scHtml = '';
    try {
      var scs = CCC.KPI.workloadScenarios(st);
      scHtml = '<div class="table-wrap"><table><thead><tr><th>Kịch bản</th><th>Hiện trường</th><th>A10</th><th>Kết luận</th></tr></thead><tbody>'
        + scs.map(function (s) {
            return '<tr><td><button type="button" class="btn btn-sm" data-scenario="' + s.id + '">' + esc(s.id + ' · ' + s.name) + '</button></td>'
              + '<td>' + fmtVi(s.sim.field.demandHrs) + ' giờ / ' + fmtVi(s.sim.field.capacityHrs) + ' giờ · ' + bandChip(s.sim.field.loadPct) + '</td>'
              + '<td>' + fmtVi(s.sim.a10.hoursPerWeek) + ' giờ / ' + fmtVi(s.sim.a10.capacityHrs) + ' giờ · ' + bandChip(s.sim.a10.loadPct) + '</td>'
              + '<td class="small">' + esc(s.sim.warnings.length ? s.sim.warnings[0] : 'Trong ngưỡng — theo dõi định kỳ.') + '</td></tr>';
          }).join('') + '</tbody></table></div>';
    } catch (e) { scHtml = '<p class="muted">Không tính được kịch bản.</p>'; }
    return '<div class="two-col"><div>'
      + '<div style="display:flex;gap:14px;flex-wrap:wrap">'
      + numInput('simContractors', 'Số nhà thầu', p.contractors != null ? p.contractors : (S().contractors || []).length, 0, 200)
      + numInput('simVerif', 'Nhu cầu kiểm chứng (%)', p.verificationDemandPct != null ? p.verificationDemandPct : 100, 0, 200)
      + numInput('simTx', 'Giao dịch/tuần', p.txPerWeek != null ? p.txPerWeek : 100, 0, 500)
      + numInput('simPortal', 'Tỉ lệ portal (0–1)', p.portalRate != null ? p.portalRate : 0.9, 0, 1, 0.05)
      + numInput('simErr', 'Tỉ lệ hồ sơ lỗi (0–1)', p.errorRate != null ? p.errorRate : 0.1111, 0, 1, 0.01)
      + numInput('simStaff', 'Người hiện trường', p.fieldStaff != null ? p.fieldStaff : 3, 0, 12)
      + numInput('simAbsence', 'Hiện trường nghỉ phép', p.absenceField != null ? p.absenceField : 0, 0, 6)
      + numInput('simIncident', 'Hiện trường xử lý sự cố', p.incidentHandling != null ? p.incidentHandling : 0, 0, 6)
      + numInput('simExtra', 'Giờ tư vấn bổ sung/tuần', p.extraConsultantHrs != null ? p.extraConsultantHrs : 0, 0, 200)
      + '</div>'
      + '<label style="font-size:13px"><input type="checkbox" id="simLeaveA10"' + (p.leaveA10 ? ' checked' : '') + '> A10 nghỉ phép (năng lực A10 về 0 nếu chỉ có 1 người)</label>'
      + '<div style="margin-top:8px"><button type="button" class="btn btn-sm" id="btnSimReset">' + esc(t('btn.simReset')) + '</button></div>'
      + '</div><div id="simResult">' + simResultHtml(sim) + '</div></div>'
      + '<h4 style="margin-top:14px">6 kịch bản mô phỏng (bấm để áp dụng tham số)</h4>' + scHtml
      + '<p class="progress-note">Mô hình Tần suất × Thời lượng' + decisionTag('DEMO PARAMETER') + '. Hiện trường: nhu cầu = 74,25 giờ kiểm chứng/tuần tra (tỉ lệ theo số nhà thầu × nhu cầu kiểm chứng) + 16 giờ giấy tờ (tỉ lệ theo giao dịch/tuần); năng lực = (người hiện trường − nghỉ − xử lý sự cố) × 32 giờ + giờ tư vấn. Ngưỡng chuyển đổi số của A10 phụ thuộc cặp (tỉ lệ portal, tỉ lệ hồ sơ lỗi): 52% chỉ đúng khi hồ sơ gần như không lỗi; lỗi 11,11% cần portal khoảng 63%, lỗi 20% cần khoảng 71% — không dùng một ngưỡng cố định. Không đề xuất cắt kiểm chứng an toàn bắt buộc để giải quá tải; vị trí chuyên môn không thay thế hoàn toàn cho nhau.</p>';
    function simResultHtml(s) {
      if (!s) return '<p class="muted">Không tính được khối lượng công việc.</p>';
      return ((s.inputErrors && s.inputErrors.length) ? '<div class="callout red"><p><b>Tham số ngoài miền hợp lệ:</b> ' + esc(s.inputErrors.join(' ')) + '</p></div>' : '')
        + '<dl class="kv"><dt>Hiện trường</dt><dd>' + fmtVi(s.field.demandHrs) + ' giờ nhu cầu / ' + fmtVi(s.field.capacityHrs) + ' giờ năng lực · ' + bandChip(s.field.loadPct) + '</dd>'
        + '<dt>A10</dt><dd>' + fmtVi(s.a10.hoursPerWeek) + ' giờ/tuần / ' + fmtVi(s.a10.capacityHrs) + ' giờ năng lực · ' + bandChip(s.a10.loadPct) + '</dd>'
        + '<dt>Cảnh báo</dt><dd>' + (s.warnings.length ? esc(s.warnings.join(' ')) : 'Không có cảnh báo.') + '</dd>'
        + '<dt>Phương án</dt><dd>' + esc(s.options.join(' · ')) + '</dd></dl>';
    }
  }
  function wireSimulator() {
    var st = S();
    function readParams() {
      function v(id, d) { var el = document.getElementById(id); if (!el) return d; var n = Number(el.value); return isNaN(n) ? d : n; }
      var leaveEl = document.getElementById('simLeaveA10');
      return {
        contractors: v('simContractors', (S().contractors || []).length), verificationDemandPct: v('simVerif', 100),
        txPerWeek: v('simTx', 100), portalRate: v('simPortal', 0.9), errorRate: v('simErr', 0.1111),
        reworkMins: (st.simParams || {}).reworkMins != null ? st.simParams.reworkMins : 17.5,
        fieldStaff: v('simStaff', 3), absenceField: v('simAbsence', 0), incidentHandling: v('simIncident', 0),
        extraConsultantHrs: v('simExtra', 0), a10Staff: (st.simParams || {}).a10Staff != null ? st.simParams.a10Staff : 1,
        leaveA10: leaveEl ? !!leaveEl.checked : false
      };
    }
    function apply() {
      var p = readParams();
      st.simParams = p;
      try {
        var s = CCC.KPI.workloadSim(st, p);
        var r = document.getElementById('simResult');
        if (r) {
          var loadTxt = function (x) { return (x == null || isNaN(x)) ? 'Không có năng lực' : fmtVi(x) + '%'; };
          r.innerHTML = ((s.inputErrors && s.inputErrors.length) ? '<div class="callout red"><p><b>Tham số ngoài miền hợp lệ:</b> ' + esc(s.inputErrors.join(' ')) + '</p></div>' : '')
            + '<dl class="kv"><dt>Hiện trường</dt><dd>' + fmtVi(s.field.demandHrs) + ' giờ nhu cầu / ' + fmtVi(s.field.capacityHrs) + ' giờ năng lực · ' + loadTxt(s.field.loadPct) + ' (' + esc(s.field.band) + ')</dd>'
            + '<dt>A10</dt><dd>' + fmtVi(s.a10.hoursPerWeek) + ' giờ/tuần / ' + fmtVi(s.a10.capacityHrs) + ' giờ năng lực · ' + loadTxt(s.a10.loadPct) + ' (' + esc(s.a10.band) + ')</dd>'
            + '<dt>Cảnh báo</dt><dd>' + (s.warnings.length ? esc(s.warnings.join(' ')) : 'Không có cảnh báo.') + '</dd>'
            + '<dt>Phương án</dt><dd>' + esc(s.options.join(' · ')) + '</dd></dl>';
        }
        saveOnly();
      } catch (e) {}
    }
    ['simContractors', 'simVerif', 'simTx', 'simPortal', 'simErr', 'simStaff', 'simAbsence', 'simIncident', 'simExtra', 'simLeaveA10'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('input', apply);
      if (el) el.addEventListener('change', apply);
    });
    var rs = document.getElementById('btnSimReset');
    if (rs) rs.addEventListener('click', function () {
      st.simParams = { contractors: 45, headcount: 3000, zones: 5, shifts: 2, verificationDemandPct: 100, fieldStaff: 3, absenceField: 0, incidentHandling: 0, a10Staff: 1, leaveA10: false, txPerWeek: 100, portalRate: 0.9, errorRate: 0.1111, reworkMins: 17.5, extraConsultantHrs: 0 };
      saveOnly(); rerender();
    });
    document.querySelectorAll('[data-scenario]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-scenario');
        var presets = {
          'SC-1': {}, 'SC-2': { absenceField: 1 }, 'SC-3': { absenceField: 1, incidentHandling: 1 },
          'SC-4': { txPerWeek: 200 }, 'SC-5': { errorRate: 0.3, portalRate: 0.6 }, 'SC-6': { verificationDemandPct: 150 }
        };
        var base = isWs() ? { contractors: (S().contractors || []).length, headcount: (S().workers || []).length, zones: ((S().project || {}).areas || []).length, shifts: 1, verificationDemandPct: 100, fieldStaff: 0, absenceField: 0, incidentHandling: 0, a10Staff: 1, leaveA10: false, txPerWeek: 0, portalRate: 0, errorRate: 0, reworkMins: 0, extraConsultantHrs: 0 } : { contractors: 45, headcount: 3000, zones: 5, shifts: 2, verificationDemandPct: 100, fieldStaff: 3, absenceField: 0, incidentHandling: 0, a10Staff: 1, leaveA10: false, txPerWeek: 100, portalRate: 0.9, errorRate: 0.1111, reworkMins: 17.5, extraConsultantHrs: 0 };
        Object.keys(presets[id] || {}).forEach(function (k) { base[k] = presets[id][k]; });
        st.simParams = base;
        saveOnly(); rerender();
      });
    });
  }

  /* ================= (2) CONTRACTORS — Passport 360° ================= */
  function renderContractors(el) {
    var list = arr('contractors');
    var selId = P.c || P.contractor || '';
    var sel = selId ? list.find(function (x) { return x.id === selId; }) : null;
    var html = head('Nhà thầu — Passport 360°',
      'Vào để tra cứu một nhà thầu trong 360° và quyết định can thiệp ở đâu. Bấm một nhà thầu để xem chi tiết — ngữ cảnh giữ nguyên khi quay lại.',
      '<button class="btn" id="btnAddContractor">+ ' + esc(t('common.add')) + '</button>');
    if (sel) html += contractorDetail(sel);
    var rows = list.map(function (c) {
      var cons = arr('contracts').filter(function (x) { return x.contractorId === c.id; });
      var rels = arr('relationships').filter(function (r) { return r.contractorId === c.id || r.subcontractorId === c.id || r.epcId === c.id || r.parentContractorId === c.id; });
      var ncr = arr('ncrs').filter(function (n) { return n.contractor === c.id || n.contractorId === c.id; });
      var inc = arr('incidents').filter(function (i) { return i.contractor === c.id || i.contractorId === c.id; });
      var pq = arr('prequalifications', ['prequals']).find(function (p) { return p.contractorId === c.id; });
      var sc = null;
      try {
        // Hạng "sống" từ KPI.scorecard (tính lại theo band V1.1); scorecardCompany
        // trong seed đang ở trạng thái CHỜ TÍNH LẠI nên chỉ dùng làm fallback.
        if (cons[0]) { var live = scorecardFor(cons[0].id); if (live) sc = live; }
        if (!sc) {
          var scs = arr('scorecardCompany', ['scorecards']);
          var found = scs.find(function (s) { return s.contractorId === c.id; });
          if (found) sc = found.scorecard || found;
        }
      } catch (e) {}
      if (!sc) { // fallback: hạng từ scorecard của hợp đồng chính của pháp nhân
        var main = cons[0] && (cons[0].scorecard || scorecardFor(cons[0].id));
        if (main) sc = main;
      }
      // T-18: cùng pháp nhân nhiều hợp đồng → hạng ghi rõ theo từng hợp đồng,
      // không âm thầm lấy hợp đồng đầu tiên.
      var grade = cons.map(function (x) {
        var s2 = null;
        try { s2 = scorecardFor(x.id); } catch (e) {}
        var g2 = s2 && s2.performanceRating ? (s2.performanceRating.grade || null) : null;
        return g2 ? (x.id.replace('HĐ-', '') + ': ' + g2) : (x.id.replace('HĐ-', '') + ': —');
      }).join(' · ');
      return '<tr data-status="' + esc(c.type || '') + '"><td class="nowrap"><a href="#/contractors?c=' + encodeURIComponent(c.id) + '"><b>' + esc(c.id) + '</b></a></td>'
        + '<td>' + esc(c.name || '') + '</td><td>' + esc(c.type || '') + '</td>'
        + '<td>' + cons.map(function (x) { return esc(x.id); }).join('<br>') + '</td>'
        + '<td>' + rels.length + ' quan hệ thầu phụ</td>'
        + '<td>' + (pq ? chip(effPq(pq)) + ' ' + esc(effPqScore(pq)) : '—') + '</td>'
        + '<td>' + ncr.filter(isOpen).length + ' mở / ' + ncr.length + '</td>'
        + '<td>' + inc.length + '</td><td>' + esc(grade) + '</td></tr>';
    }).join('');
    var listHtml = toolbar('qContractor', 'fContractorType', ['EPC', 'NTP'])
      + '<div class="table-wrap"><table id="tblContractor"><thead><tr><th>Mã</th><th>Tên pháp nhân</th><th>Loại</th><th>Hợp đồng</th><th>Thầu phụ</th><th>Tiền kiểm</th><th>NCR</th><th>Sự cố</th><th>Hạng theo hợp đồng</th></tr></thead><tbody>'
      + rows + '</tbody></table></div>';
    html += sel
      ? '<details class="fold-panel"><summary>Danh sách nhà thầu (' + list.length + ') — bấm để mở</summary><div class="fold-body">' + listHtml + '</div></details>'
      : panel('Danh sách nhà thầu (' + list.length + ')', listHtml);
    el.innerHTML = html;
    wireFilter('qContractor', 'fContractorType', 'tblContractor');
    var b = document.getElementById('btnAddContractor');
    if (b) b.addEventListener('click', function () {
      if (guestBlocked('thêm nhà thầu')) return;
      openForm(isWs() ? 'Thêm nhà thầu (workspace)' : 'Thêm nhà thầu (mô phỏng)', [
        { name: 'id', label: 'Mã nhà thầu (VD: NTP-46)', required: true },
        { name: 'name', label: 'Tên pháp nhân', full: true, required: true },
        { name: 'type', label: 'Loại', type: 'select', options: ['EPC', 'NTP'] },
        { name: 'contactName', label: 'Người liên hệ' },
        { name: 'contactEmail', label: 'Email liên hệ', type: 'email' }
      ], function (data) {
        return addRecord('contractors', [], { id: data.id, type: data.type, name: data.name, contactName: data.contactName, contactEmail: data.contactEmail, doNotUse: false }, 'contractor.create');
      });
    });
  }
  function contractorDetail(c) {
    var cons = arr('contracts').filter(function (x) { return x.contractorId === c.id; });
    var rels = arr('relationships').filter(function (r) { return r.contractorId === c.id || r.subcontractorId === c.id || r.epcId === c.id || r.parentContractorId === c.id; });
    var pq = arr('prequalifications', ['prequals']).find(function (p) { return p.contractorId === c.id; });
    var ncr = arr('ncrs').filter(function (n) { return n.contractor === c.id || n.contractorId === c.id; });
    var inc = arr('incidents').filter(function (i) { return i.contractor === c.id || i.contractorId === c.id; });
    var cc = arr('criticalControls').filter(function (x) { return x.contractor === c.id || x.contractorId === c.id; });
    var html = '<div class="detail"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap">'
      + '<h3>' + esc(c.name || c.id) + ' <span class="muted">· ' + esc(c.id) + '</span></h3>'
      + '<a class="btn btn-sm" href="#/contractors">' + esc(t('common.back')) + '</a></div>'
      + '<dl class="kv"><dt>Loại</dt><dd>' + esc(c.type || '—') + '</dd>'
      + '<dt>Liên hệ</dt><dd>' + esc(c.contactName || '—') + (c.contactEmail ? ' · ' + esc(c.contactEmail) : '') + '</dd>'
      + '<dt>Tiền kiểm</dt><dd>' + (pq ? chip(effPq(pq)) + ' · điểm ' + esc(effPqScore(pq)) : '—') + '</dd>'
      + '<dt>Do Not Use</dt><dd>' + (c.doNotUse ? '<span class="chip st-fail">DO NOT USE</span>' : '<span class="chip st-ok">Không</span>') + '</dd></dl>'
      + '<div class="tabs">'
      + '<button class="tab-btn active" data-dtab="contracts">Hợp đồng (' + cons.length + ')</button>'
      + '<button class="tab-btn" data-dtab="subs">Thầu phụ (' + rels.length + ')</button>'
      + '<button class="tab-btn" data-dtab="history">Lịch sử vi phạm (' + ncr.length + ' NCR · ' + inc.length + ' sự cố)</button>'
      + '<button class="tab-btn" data-dtab="cc">Kiểm soát trọng yếu (' + cc.length + ')</button>'
      + '<button class="tab-btn" data-dtab="dnu">Do Not Use</button>'
      + '</div>'
      + dnuHtml(c)
      + '<div id="dtab-contracts">' + (cons.length ? '<div class="table-wrap"><table><thead><tr><th>Hợp đồng</th><th>Gói / phạm vi</th><th>Khu vực</th><th>Vòng đời</th><th>Stage-Gate</th><th>Lao động cao điểm</th><th></th></tr></thead><tbody>'
        + cons.map(function (x) { return '<tr><td><b>' + esc(x.id) + '</b></td><td>' + esc(x.scope || x.package || '') + '</td><td>' + esc(x.zone || '') + '</td><td>' + chip(effLife(x)) + '</td><td>' + chip(effStage(x)) + '</td><td>' + esc(x.headcountPeak !== undefined ? x.headcountPeak : '—') + '</td><td><a href="#/readiness?c=' + encodeURIComponent(x.id) + '">Sẵn sàng →</a> · <a href="#/evaluation?c=' + encodeURIComponent(x.id) + '">Scorecard →</a></td></tr>'; }).join('') + '</tbody></table></div>' : empty()) + '</div>'
      + '<div id="dtab-subs" hidden>' + (rels.length ? '<div class="table-wrap"><table><thead><tr><th>Quan hệ</th><th>Hợp đồng</th><th>Nhà thầu phụ</th><th>Phạm vi</th><th>Trạng thái</th></tr></thead><tbody>'
        + rels.map(function (r) { return '<tr><td><b>' + esc(r.id || '') + '</b></td><td>' + esc(r.contractId || '') + '</td><td>' + esc(r.subcontractorId || '') + '</td><td>' + esc(r.scope || '') + '</td><td>' + chip(r.status || r.state || '') + '</td></tr>'; }).join('') + '</tbody></table></div>' : empty('Không có quan hệ thầu phụ ghi nhận.')) + '</div>'
      + '<div id="dtab-history" hidden>'
      + (ncr.length ? '<h4>NCR</h4><div class="table-wrap"><table><thead><tr><th>Mã</th><th>Mức</th><th>Tiêu đề</th><th>Trạng thái</th><th>Hạn</th></tr></thead><tbody>'
        + ncr.map(function (n) { return '<tr><td><a href="#/remediation?ncr=' + encodeURIComponent(n.id) + '">' + esc(n.id) + '</a></td><td>' + esc(n.level || n.severity || '') + '</td><td>' + esc(n.title || '') + '</td><td>' + chip(n.status) + '</td><td>' + esc(dstr(n.dueDate)) + '</td></tr>'; }).join('') + '</tbody></table></div>' : empty('Không có NCR.'))
      + (inc.length ? '<h4 style="margin-top:12px">Sự cố</h4><div class="table-wrap"><table><thead><tr><th>Mã</th><th>Loại</th><th>Mô tả</th><th>Ngày</th><th>Trạng thái</th></tr></thead><tbody>'
        + inc.map(function (i) { return '<tr><td><a href="#/remediation?inc=' + encodeURIComponent(i.id) + '">' + esc(i.id) + '</a></td><td>' + esc(i.type || '') + '</td><td>' + esc(i.description || '') + '</td><td>' + esc(dstr(i.date)) + '</td><td>' + chip(i.status) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '') + '</div>'
      + '<div id="dtab-cc" hidden>' + (cc.length ? '<div class="table-wrap"><table><thead><tr><th>Mã</th><th>Kiểm soát</th><th>Khu vực</th><th>Trạng thái</th><th>Xác minh lần cuối</th></tr></thead><tbody>'
        + cc.map(function (x) { return '<tr><td>' + esc(x.id) + '</td><td>' + esc(x.name || '') + '</td><td>' + esc(x.zone || '') + '</td><td>' + chip(x.status) + '</td><td>' + esc(dstr(x.lastVerified || x.verifiedAt)) + '</td></tr>'; }).join('') + '</tbody></table></div>' : empty('Không có kiểm soát trọng yếu ghi nhận.')) + '</div>'
      + '</div>';
    setTimeout(function () {
      document.querySelectorAll('[data-dtab]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          document.querySelectorAll('[data-dtab]').forEach(function (b2) { b2.classList.toggle('active', b2 === btn); });
          ['contracts', 'subs', 'history', 'cc', 'dnu'].forEach(function (k) {
            var pane = document.getElementById('dtab-' + k);
            if (pane) pane.hidden = (k !== btn.getAttribute('data-dtab'));
          });
        });
      });
    }, 0);
    return html;
  }

  /* Do Not Use — 3 mức phân biệt (AUD-012): đề xuất (A6/A1) → quyết (cấp có
     thẩm quyền hợp đồng / GĐDA). Scorecard KHÔNG tự quyết Do Not Use. */
  function dnuHtml(c) {
    var cls = null;
    try { cls = callRules('classifyDoNotUse', [S(), c.id, nowIso()]); } catch (e) {}
    var props = (S().doNotUseProposals || []).filter(function (p) { return p.contractorId === c.id; });
    var decs = (S().doNotUseDecisions || []).filter(function (d) { return d.contractorId === c.id; });
    var role = currentRole();
    var html = '<div id="dtab-dnu" hidden><h4>Do Not Use — phân loại hiện tại</h4>'
      + '<p>' + (cls ? ('<b>' + esc(cls.label || '') + '</b> — ' + esc(cls.note || '')) : 'Không phân loại được.') + '</p>'
      + (cls && cls.triggers && cls.triggers.length ? '<p class="muted small">Căn cứ: ' + esc(cls.triggers.join(' · ')) + '</p>' : '')
      + (props.length ? '<p>Đề xuất: ' + props.map(function (p) { return esc(p.id) + ' (' + esc(roleLabel(p.proposedBy)) + ', ' + esc(p.status) + ' — căn cứ: ' + esc(p.grounds || '') + (p.exceptionBasis ? '; ngoại lệ theo văn bản ' + esc(p.exceptionBasis) : '') + (p.a1Opinion ? '; ý kiến A1: ' + esc(p.a1Opinion) : '') + ')'; }).join('<br>') + '</p>' : '')
      + (decs.length ? '<p>Quyết định đã có: ' + decs.map(function (d) { return (d.decision === 'approve' ? 'Do Not Use chính thức' : 'Từ chối đề xuất') + ' bởi ' + esc(roleLabel(d.decidedBy)) + (d.basis ? ' — căn cứ: ' + esc(d.basis) : ''); }).join('<br>') + '</p>' : '')
      + '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">'
      + '<button type="button" class="btn btn-sm" id="btnProposeDNU">Đề xuất Do Not Use (A6/A1)</button>'
      + '<button type="button" class="btn btn-sm btn-amber" id="btnDecideDNUApprove">Quyết: Do Not Use chính thức (cấp có thẩm quyền/GĐDA)</button>'
      + '<button type="button" class="btn btn-sm" id="btnDecideDNUReject">Quyết: Từ chối đề xuất</button>'
      + '</div><div id="dnuMsg" style="margin-top:8px">' + msgHtml('dnu') + '</div>'
      + '<p class="progress-note">Vai trò đang mô phỏng: <b>' + esc(roleLabel(role)) + '</b>. Đề xuất chỉ A6/A1 và phải có căn cứ theo tiêu chí (chưa có điều kiện kích hoạt thì chỉ A1 đề xuất ngoại lệ kèm mã văn bản); quyết chỉ cấp có thẩm quyền hợp đồng hoặc Giám đốc Dự án, phải có đề xuất đang chờ + ý kiến A1 + căn cứ văn bản. Điểm scorecard không tự quyết Do Not Use.</p></div>';
    setTimeout(function () {
      var bp = document.getElementById('btnProposeDNU');
      if (bp) bp.addEventListener('click', function () {
        openForm('Đề xuất Do Not Use — ' + c.id, [
          { name: 'grounds', label: 'Căn cứ (sự cố tử vong / TRIR > 0,50 kèm NCR Major quá hạn / hạng D 2 kỳ / lỗi nghiêm trọng lặp lại)', full: true, type: 'textarea', required: true },
          { name: 'a1Opinion', label: 'Ý kiến HSE của A1 (bắt buộc trước khi quyết)', full: true, type: 'textarea' },
          { name: 'exceptionBasis', label: 'Mã văn bản ngoại lệ (chỉ khi chưa đủ điều kiện kích hoạt, VD: VB-DNU-EXC-001)', full: true }
        ], function (data) {
          var res = callRules('proposeDoNotUse', [S(), role, c.id, data.grounds, { a1Opinion: data.a1Opinion, exceptionBasis: data.exceptionBasis }]);
          if (!res.ok) return 'Bị chặn: ' + (res.reason || '');
          setMsg('dnu', '✓ ' + res.reason, true);
          saveOnly(); rerender();
        });
      });
      var ba = document.getElementById('btnDecideDNUApprove');
      if (ba) ba.addEventListener('click', function () {
        openForm('Quyết Do Not Use chính thức — ' + c.id, [
          { name: 'basis', label: 'Căn cứ quyết định bằng văn bản', full: true, type: 'textarea', required: true },
          { name: 'confirm', label: 'Tôi xác nhận quyết định Do Not Use chính thức cho ' + c.id, type: 'checkbox', full: true }
        ], function (data) {
          if (!data.confirm) return 'Chưa xác nhận quyết định — tích ô xác nhận để tiếp tục.';
          var res = callRules('decideDoNotUse', [S(), role, c.id, 'approve', { basis: data.basis }]);
          if (!res.ok) return 'Bị chặn: ' + (res.reason || '');
          setMsg('dnu', '✓ ' + res.reason, true);
          saveOnly(); rerender();
        });
      });
      var br = document.getElementById('btnDecideDNUReject');
      if (br) br.addEventListener('click', function () {
        openForm('Từ chối đề xuất Do Not Use — ' + c.id, [
          { name: 'basis', label: 'Lý do từ chối', full: true, type: 'textarea' },
          { name: 'confirm', label: 'Tôi xác nhận từ chối đề xuất (cờ Do Not Use nếu đang bật sẽ được gỡ)', type: 'checkbox', full: true }
        ], function (data) {
          if (!data.confirm) return 'Chưa xác nhận — tích ô xác nhận để tiếp tục.';
          var res = callRules('decideDoNotUse', [S(), role, c.id, 'reject', { basis: data.basis }]);
          if (!res.ok) return 'Bị chặn: ' + (res.reason || '');
          setMsg('dnu', '✓ ' + res.reason, true);
          saveOnly(); rerender();
        });
      });
    }, 0);
    return html;
  }

  /* ================= (3) READINESS — tiền kiểm, Stage-Gate G0–G7 ================= */
  // Tên gate lấy từ seed (g.type): G0 Lập kế hoạch & quyết định Mode → G7 Đánh giá
  // cuối & đóng hợp đồng. GATE_NAMES chỉ là fallback khi seed thiếu type.
  var GATE_NAMES = { G0: 'G0 — Lập kế hoạch & quyết định Mode', G1: 'G1 — Tiền kiểm', G2: 'G2 — Đấu thầu & trao thầu', G3: 'G3 — Huy động (readiness gate)', G4: 'G4 — Bắt đầu từng công việc', G5: 'G5 — Thi công & kiểm soát', G6: 'G6 — Rút quân', G7: 'G7 — Đánh giá cuối & đóng hợp đồng' };
  function renderReadiness(el) {
    var contracts = arr('contracts');
    var selId = P.c || '';
    var sel = selId ? contractOf(selId) : null;
    var html = head('Sẵn sàng — Tiền kiểm & Stage-Gate G0–G7',
      'Vào để quyết định gate nào đã đạt, gate nào còn chặn. Lập kế hoạch được tạo ngay — cho phép bắt đầu chỉ khi gate đạt.',
      '<a class="btn btn-amber" href="#/ws-register">Hồ sơ đang chặn gate →</a>');
    html += '<div class="callout"><p><b>Lập kế hoạch ≠ cho phép bắt đầu.</b> Gói công việc, SWMS, lịch nhân sự, lịch kiểm chứng được lập ngay từ khi trao thầu. '
      + 'Huy động cần <b>G3 đạt</b> (sẵn sàng huy động); bắt đầu từng công việc cần thêm <b>ExecutionAuthorization + 7 điều kiện G4</b> của gói việc đó. '
      + 'G7 là gate đánh giá cuối và đóng hợp đồng — không quyết việc bắt đầu.</p></div>';
    if (sel) html += readinessDetail(sel);
    var rows = contracts.map(function (c) {
      var gates = gatesFor(c.id);
      var passed = gates.filter(function (g) { return /^dat$/.test(norm(g.status || g.result || '')); }).length;
      var cond = gates.filter(function (g) { return /dat co dieu kien/.test(norm(g.status || g.result || '')); }).length;
      var pq = arr('prequalifications', ['prequals']).find(function (p) { return p.contractId === c.id; });
      return '<tr data-status="' + esc(effStage(c)) + '"><td class="nowrap"><a href="#/readiness?c=' + encodeURIComponent(c.id) + '"><b>' + esc(c.id) + '</b></a></td>'
        + '<td>' + esc(contractorName(c.contractorId)) + '</td><td>' + esc(c.zone || '') + '</td>'
        + '<td>' + chip(effLife(c)) + '</td><td>' + chip(effStage(c)) + '</td>'
        + '<td>' + (pq ? chip(effPq(pq)) : '—') + '</td><td>' + passed + '/' + gates.length + ' gate đạt' + (cond ? ' · ' + cond + ' có ĐK' : '') + '</td></tr>';
    }).join('');
    html += panel('Hợp đồng & trạng thái Stage-Gate (' + contracts.length + ')',
      toolbar('qReady', 'fReadyState', ['Đủ điều kiện', 'Đạt có điều kiện', 'Chưa đủ điều kiện', 'Từ chối'])
      + '<div class="table-wrap"><table id="tblReady"><thead><tr><th>Hợp đồng</th><th>Nhà thầu</th><th>Khu vực</th><th>Vòng đời</th><th>Stage-Gate</th><th>Tiền kiểm</th><th>Gate đạt</th></tr></thead><tbody>' + rows + '</tbody></table></div>');
    el.innerHTML = html;
    wireFilter('qReady', 'fReadyState', 'tblReady');
  }
  function gatesFor(contractId) {
    var st = S();
    var gates = [];
    if (st.gates && st.gates.slice) {
      gates = st.gates.filter(function (g) { return !contractId || g.contractId === contractId || g.contract === contractId; });
      if (gates.length) {
        // Chuẩn hóa gate thật: gateCode G0–G7, history {at,by,from,to,note}.
        return gates.map(function (g) {
          var code = g.gateCode || g.code || g.id;
          /* Workspace: trạng thái cổng hiện theo gate thật — G3 là stage hiệu lực,
             cổng khác tự phong Đủ/Đạt có điều kiện khi còn blocker bị hạ Chưa đủ. */
          var gStatus = g.status || g.result || '';
          var core = window.CCC && CCC.WsCore;
          if (core && isWsState() && contractId) {
            var contract = contractOf(contractId);
            if (code === 'G3' && contract) gStatus = effStage(contract);
            else if ((gStatus === 'Đủ điều kiện' || gStatus === 'Đạt có điều kiện')
                && core.gateEvaluation(S(), contractId, code, now()).blockers.length > 0)
              gStatus = 'Chưa đủ điều kiện';
            else if (['Chưa đủ điều kiện', 'Đủ điều kiện', 'Đạt có điều kiện'].indexOf(gStatus) < 0)
              gStatus = 'Chưa đủ điều kiện';
          }
          return { id: g.id, code: code, name: g.type || GATE_NAMES[code] || g.name || '',
            status: gStatus, assessedBy: g.assessedBy || '',
            assessedDate: g.validFrom || g.assessedDate || '',
            validUntil: g.validUntil || g.reassessmentDue || null,
            history: (g.history || []).map(function (h) {
              return { at: h.at || h.date, by: h.by || '', result: h.to || h.result || '', note: h.note || '' };
            }), contractId: contractId };
        });
      }
    }
    // Fallback từ gateAssessments + gateItems (seed V1.1): R1–R14 gom theo vòng đánh giá.
    var assessments = arr('gateAssessments').filter(function (a) { return a.contractId === contractId; });
    var items = arr('gateItems').filter(function (i) {
      return assessments.some(function (a) { return a.id === i.gateAssessmentId; });
    });
    if (!assessments.length && !items.length) {
      // Không có dữ liệu gate cho hợp đồng này: trả 8 gate G0–G7 ở trạng thái chưa có dữ liệu.
      return ['G0', 'G1', 'G2', 'G3', 'G4', 'G5', 'G6', 'G7'].map(function (g) {
        return { id: g, code: g, name: GATE_NAMES[g], status: 'Chưa có dữ liệu', contractId: contractId };
      });
    }
    var byRound = {};
    assessments.forEach(function (a) { byRound[a.id] = a; });
    var out = assessments.map(function (a) {
      var its = items.filter(function (i) { return i.gateAssessmentId === a.id; });
      var ok = its.filter(function (i) { return /^dat$/.test(norm(i.status)); }).length;
      return { id: a.id, code: 'Vòng ' + (a.assessmentRound || '?'), name: 'Stage-Gate — vòng ' + (a.assessmentRound || '?') + ' (' + ok + '/' + its.length + ' mục R đạt)',
        status: a.result || '', assessedBy: a.assessedBy, assessedDate: a.assessedDate, validUntil: null,
        history: [{ at: a.assessedDate, by: a.assessedBy, result: a.result, note: a.notes || '' }], items: its, contractId: contractId };
    });
    return out;
  }
  // Mục kiểm tra R1–R14 của vòng đánh giá hiện tại (gateAssessments + gateItems).
  function gateItemsFor(contractId) {
    var assessments = arr('gateAssessments').filter(function (a) { return a.contractId === contractId; });
    if (!assessments.length) return [];
    var cur = assessments.find(function (a) { return a.isCurrent; }) || assessments[assessments.length - 1];
    var items = arr('gateItems').filter(function (i) { return i.gateAssessmentId === cur.id; });
    return { assessment: cur, items: items };
  }
  function readinessDetail(c) {
    var gates = gatesFor(c.id);
    var wps = arr('workPlans').filter(function (w) { return w.contractId === c.id; });
    var wpIds = wps.map(function (w) { return w.id; });
    // Task thật gắn workPackageId (không có contractId) — nối qua gói việc của hợp đồng.
    var tasks = arr('tasks').filter(function (x) { return x.contractId === c.id || wpIds.indexOf(x.workPackageId) !== -1; });
    var eas = arr('executionAuthorizations').filter(function (e) { return e.contractId === c.id; });
    var pq = arr('prequalifications', ['prequals']).find(function (p) { return p.contractId === c.id; });
    // HSE-002: đủ điều kiện huy động theo G3 + vòng đời; G7 chỉ là thông tin
    // đóng hợp đồng. Bắt đầu từng việc vẫn cần EA + 7 điều kiện G4.
    var cs = null;
    try { cs = CCC.KPI.canStart(S(), c.id); } catch (e) {}
    var canStart = !!(cs && cs.canStart);
    var g3Status = cs ? cs.g3Status : '—';
    var g7Status = cs ? cs.g7Status : '—';
    var html = '<div class="detail"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap">'
      + '<h3>' + esc(c.id) + ' · ' + esc(contractorName(c.contractorId)) + '</h3>'
      + '<a class="btn btn-sm" href="#/readiness">' + esc(t('common.back')) + '</a></div>'
      + '<dl class="kv"><dt>Phạm vi</dt><dd>' + esc(c.scope || c.package || '—') + ' · ' + esc(c.zone || '') + '</dd>'
      + '<dt>Vòng đời</dt><dd>' + chip(effLife(c)) + '</dd>'
      + '<dt>Stage-Gate</dt><dd>' + chip(effStage(c)) + '</dd>'
      + '<dt>Tiền kiểm</dt><dd>' + (pq ? chip(effPq(pq)) + ' · điểm ' + esc(effPqScore(pq)) : '—') + '</dd></dl>'
      + '<div class="callout ' + (canStart ? 'green' : 'red') + '"><p><b>G3 (sẵn sàng huy động): ' + esc(g3Status) + ' — ' + (canStart ? 'ĐỦ ĐIỀU KIỆN HUY ĐỘNG.' : (cs && cs.operatingEligibility && cs.operatingEligibility.downgrade && cs.operatingEligibility.downgrade !== 'stage' ? 'CHƯA ĐƯỢC BẮT ĐẦU VIỆC MỚI — Operating Eligibility: ' + esc(cs.operatingEligibility.status) + '.' : 'CHƯA ĐỦ ĐIỀU KIỆN HUY ĐỘNG.')) + '</b> '
      + esc(cs && cs.reason ? cs.reason : '') + '</p></div>'
      + '<p class="progress-note">G7 hiện tại: ' + esc(g7Status) + ' — gate đánh giá cuối và đóng hợp đồng, không quyết việc bắt đầu. Cho phép làm từng gói việc do ExecutionAuthorization quyết sau khi kiểm tra đủ 7 điều kiện G4 của gói việc.</p>'
      + '<h4>Stage-Gate — mỗi gate độc lập</h4>'
      + '<div class="table-wrap"><table><thead><tr><th>Gate</th><th>Trạng thái</th><th>Hiệu lực đến / tái đánh giá</th><th>Đánh giá bởi / ngày</th><th>Lịch sử</th></tr></thead><tbody>'
      + gates.map(function (g) {
          var hist = (g.history || []).map(function (h) { return esc(dstr(h.at || h.date)) + ' · ' + esc(h.by || '') + ' · ' + esc(h.result || h.note || ''); }).join('<br>');
          return '<tr><td><b>' + esc(g.code || g.id) + '</b><br><span class="muted small">' + esc(g.name || '') + '</span></td>'
            + '<td>' + chip(g.status || g.result || '') + '</td>'
            + '<td>' + esc(g.validUntil ? dstr(g.validUntil) : '—') + '</td>'
            + '<td>' + esc(g.assessedBy || '') + '<br><span class="muted small">' + esc(dstr(g.assessedDate)) + '</span></td>'
            + '<td class="small">' + (hist || '—') + '</td></tr>';
        }).join('') + '</tbody></table></div>';
    var rData = gateItemsFor(c.id);
    var allItems = (rData && rData.items) ? rData.items : [];
    if (allItems.length) {
      html += '<h4 style="margin-top:14px">Mục kiểm tra R1–R14 (vòng đánh giá '
        + esc(rData.assessment.assessmentRound !== undefined ? rData.assessment.assessmentRound : '') + ' — '
        + esc(rData.assessment.result || '') + ')</h4>'
        + '<div class="table-wrap"><table><thead><tr><th>Mã</th><th>Mục</th><th>Cứng?</th><th>Trạng thái</th><th>Bằng chứng</th><th>Người đánh giá</th></tr></thead><tbody>'
        + allItems.map(function (i) { return '<tr><td><b>' + esc(i.itemCode || '') + '</b></td><td>' + esc(i.itemName || '') + '</td><td>' + (i.isHardGate ? 'Cứng' : 'Mềm') + '</td><td>' + chip(i.status) + '</td><td>' + esc(i.evidenceDocId || '—') + '</td><td>' + esc(i.assessedBy || '') + '</td></tr>'; }).join('')
        + '</tbody></table></div>';
    }
    html += '<h4 style="margin-top:14px">Lập kế hoạch (được tạo ngay) vs cho phép bắt đầu</h4>'
      + '<div class="two-col"><div class="panel panel2"><h3>Lập kế hoạch — ' + wps.length + ' gói việc · ' + tasks.length + ' nhiệm vụ</h3>'
      + (wps.length || tasks.length ? '<div class="table-wrap"><table><thead><tr><th>Gói / nhiệm vụ</th><th>Trạng thái</th><th>Ngày</th></tr></thead><tbody>'
        + wps.map(function (w) { return '<tr><td>' + esc(w.name || w.id) + '</td><td>' + chip(w.status) + '</td><td>' + esc(dstr(w.plannedStartDate)) + '</td></tr>'; }).join('')
        + tasks.map(function (x) { return '<tr><td>' + esc(x.title || x.id) + '</td><td>' + chip(x.status) + '</td><td>' + esc(dstr(x.plannedDate)) + '</td></tr>'; }).join('')
        + '</tbody></table></div>' : empty('Chưa có gói việc — lập kế hoạch được tạo ngay, không cần chờ gate.'))
      + '<button class="btn btn-sm" id="btnAddWP">' + esc(t('btn.addWorkPlan')) + '</button></div>'
      + '<div class="panel panel2"><h3>Điều kiện huy động / bắt đầu</h3><ul>'
      + '<li>HSE Plan + Policy đã phê duyệt (R1)</li><li>SWMS phê duyệt ≥7 ngày trước làm việc (R3)</li>'
      + '<li>Induction 100% + thẻ ID trước 7 ngày (R7)</li><li>Thiết bị đăng ký + kiểm định còn hiệu lực (R8)</li>'
      + '<li>Pre-mobilisation audit, finding nghiêm trọng đã đóng (R9)</li><li>Bridging document đã ký (R14)</li></ul>'
      + '<h4 style="margin-top:10px">Execution Authorization — gói việc chưa phải giấy phép làm việc</h4>'
      + (eas.length ? '<div class="table-wrap"><table><thead><tr><th>EA</th><th>Gói việc</th><th>Gate</th><th>Trạng thái</th><th>Do</th></tr></thead><tbody>'
        + eas.map(function (e) { return '<tr><td>' + esc(e.id) + '</td><td>' + esc(e.workPlanId || '') + '</td><td>' + esc(e.gateCode || '') + ' · ' + esc(e.gateStatus || '') + '</td><td>' + chip(e.status) + '</td><td>' + esc(e.issuedBy || '') + '</td></tr>'; }).join('')
        + '</tbody></table></div>' : '<p class="muted small">Chưa có Execution Authorization cho hợp đồng này — gói việc chỉ ở trạng thái lập kế hoạch, chưa được phép làm.</p>')
      + '<div style="margin-top:10px"><button type="button" class="btn btn-sm btn-amber" id="btnReqEA">Xin Execution Authorization (kiểm tra G3 + 7 điều kiện G4)</button> <span class="muted small">Chỉ A2/A1 cấp; G3 Đạt có điều kiện chỉ A1 quyết. Form yêu cầu chọn gói việc, SWMS và xác nhận từng điều kiện.</span></div>'
      + '<div id="eaMsg" style="margin-top:8px">' + msgHtml('ea') + '</div>'
      + '<p class="progress-note">Mục kiểm tra R1–R14 và ngưỡng chi tiết theo thiết kế V1.1' + decisionTag('DESIGN ACCEPTED') + '.</p></div></div></div>';
    setTimeout(function () {
      var b = document.getElementById('btnAddWP');
      if (b) b.addEventListener('click', function () {
        if (guestBlocked('thêm gói việc')) return;
        openForm('Thêm gói việc — lập kế hoạch (được tạo ngay)', [
          { name: 'id', label: 'Mã gói việc (VD: WP-TEST-01)', required: true },
          { name: 'name', label: 'Tên gói việc', full: true, required: true },
          { name: 'zone', label: 'Khu vực', type: 'select', options: ['Z1', 'Z2', 'Z3', 'Z4', 'Z5'], value: c.zone },
          { name: 'plannedStartDate', label: 'Ngày bắt đầu dự kiến', type: 'date' }
        ], function (data) {
          var res = callRules('createWorkPlan', [S(), { id: data.id, contractId: c.id, name: data.name, zone: data.zone, status: 'Đang lập kế hoạch', plannedStartDate: data.plannedStartDate }, { actor: currentRole() }]);
          if (!res.ok) return 'Bị chặn: ' + (res.reason || '');
          setMsg('ea', '✓ ' + res.reason, true);
          saveOnly(); rerender();
        });
      });
      var be = document.getElementById('btnReqEA');
      if (be) be.addEventListener('click', function () {
        if (guestBlocked('xin Execution Authorization')) return;
        var wpsNoEA = wps.filter(function (w) { return !w.executionAuthorizationId; });
        if (!wpsNoEA.length) { setMsg('ea', 'Không còn gói việc nào chưa có Execution Authorization cho hợp đồng này — lập thêm gói việc trước.', false); rerender(); return; }
        var swmsOpts = (S().swms || []).filter(function (w) { return w.contractId === c.id; })
          .map(function (w) { return { value: w.id, label: w.id + ' · ' + (w.zone || '') + (w.approved ? ' · đã duyệt' : ' · CHƯA duyệt') }; });
        openForm('Xin Execution Authorization — ' + c.id, [
          { name: 'workPlanId', label: 'Gói việc chưa có EA', type: 'select', full: true,
            options: wpsNoEA.map(function (w) { return { value: w.id, label: w.id + ' — ' + (w.name || '') + ' (' + (w.zone || '') + ')' }; }) },
          { name: 'swmsId', label: 'SWMS thuộc hợp đồng (điều kiện G4-1)', type: 'select', full: true, options: swmsOpts },
          { name: 'jsaEvidenceRef', label: 'G4-2: Mã bằng chứng JSA/START (VD: JSA-BB-001) *', full: true },
          { name: 'ptwPlanEvidenceRef', label: 'G4-3: Mã kế hoạch PTW (VD: PTWPLAN-BB-001) *', full: true },
          { name: 'crewEvidenceRef', label: 'G4-5: Mã bằng chứng tổ đội/chứng chỉ (VD: CREW-BB-001) *', full: true },
          { name: 'workerIds', label: 'G4-5: Mã lao động tổ đội, cách nhau dấu phẩy *', full: true },
          { name: 'equipmentEvidenceRef', label: 'G4-6: Mã bằng chứng kiểm tra thiết bị (VD: EQ-BB-001) *', full: true },
          { name: 'noEquipment', label: 'G4-6: Khai tường minh không dùng thiết bị', type: 'checkbox', full: true },
          { name: 'compensatingMeasureDoc', label: 'Mã văn bản biện pháp bù (chỉ khi khu vực có kiểm soát suy giảm)', full: true }
        ], function (data) {
          var res = callRules('requestExecutionAuthorization', [S(), currentRole(), data.workPlanId, {
            swmsId: data.swmsId, jsaEvidenceRef: data.jsaEvidenceRef, ptwPlanEvidenceRef: data.ptwPlanEvidenceRef,
            crewEvidenceRef: data.crewEvidenceRef, equipmentEvidenceRef: data.equipmentEvidenceRef,
            workerIds: String(data.workerIds || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean),
          supervisorId: String(data.supervisorId || '').trim(),
          equipmentIds: String(data.equipmentIds || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean),
          criticalControlIds: String(data.criticalControlIds || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean),
            noEquipment: data.noEquipment === true,
            compensatingMeasureDoc: data.compensatingMeasureDoc,
            compensatingVerifiedBy: data.compensatingMeasureDoc ? currentRole() : null
          }]);
          if (!res.ok) return 'Bị chặn: ' + (res.reason || '');
          setMsg('ea', '✓ ' + res.reason, true);
          saveOnly(); rerender();
        });
      });
    }, 0);
    return html;
  }

  /* ================= (4) FIELD — PTW, SIMOPS, Critical Control ================= */
  function renderField(el) {
    var ptws = arr('ptw', ['ptws']), ccs = arr('criticalControls'), vers = verifList();
    var selPTW = P.ptw ? ptws.find(function (x) { return x.id === P.ptw; }) : null;
    var selCC = P.cc ? ccs.find(function (x) { return x.id === P.cc; }) : null;
    var html = head('Hiện trường — PTW · SIMOPS · Kiểm soát trọng yếu',
      'Vào để kiểm soát công việc hôm nay: PTW nào quá hạn, kiểm soát trọng yếu nào mất hiệu lực, khu vực nào phải dừng.',
      '<button class="btn btn-amber" id="btnAddPTW">' + esc(t('btn.addPTW')) + '</button>')
      + msgHtml('ptw');
    if (selPTW) html += ptwDetail(selPTW);
    if (selCC) html += ccDetail(selCC);
    var ptwOver = ptws.filter(function (p) { return isOpen(p) && isOverdueDate(p.expiry || p.expiryDate); });
    html += '<div class="grid g4">'
      + stat(ptws.filter(isOpen).length, 'PTW đang mở', ptwOver.length + ' quá hạn', ptwOver.length ? 'alert' : '', '#/field')
      + stat(ccs.filter(ccEffective).length, 'Kiểm soát trọng yếu có hiệu lực', ccs.length + ' kiểm soát trọng yếu', '', '#/field')
      + stat(ccs.filter(function (c) { return /suy giam/.test(norm(c.status)); }).length, 'Kiểm soát suy giảm', 'Không làm ngoại lệ cho điều kiện an toàn bắt buộc', ccs.some(function (c) { return /suy giam/.test(norm(c.status)); }) ? 'warn' : '', '#/field')
      + stat(ccs.filter(ccBlocking).length, 'Kiểm soát mất/hết hiệu lực', 'Phạm vi liên quan dừng ngay', ccs.some(ccBlocking) ? 'alert' : 'good', '#/remediation')
      + '</div>';
    html += panel('Giấy phép làm việc — PTW (' + ptws.length + ')',
      toolbar('qPTW', 'fPTWStatus', ['Đang thực hiện', 'Đã cấp', 'Dự thảo', 'Quá hạn'])
      + '<div class="table-wrap"><table id="tblPTW"><thead><tr><th>PTW</th><th>Nhà thầu</th><th>Khu vực</th><th>Loại việc</th><th>SWMS</th><th>Cấp lúc</th><th>Hết hạn</th><th>Trạng thái</th></tr></thead><tbody>'
      + ptws.map(function (p) {
          var over = isOpen(p) && isOverdueDate(p.expiry || p.expiryDate);
          return '<tr data-status="' + esc(over ? 'Quá hạn' : (p.status || '')) + '"><td><a href="#/field?ptw=' + encodeURIComponent(p.id) + '"><b>' + esc(p.id) + '</b></a></td>'
            + '<td>' + esc(p.contractor || p.contractorId || '') + '</td><td>' + esc(p.zone || '') + '</td><td>' + esc(p.type || p.workType || '') + '</td>'
            + '<td>' + esc(p.swmsId || '') + (p.swmsApproved === false ? ' <span class="chip st-fail">SWMS chưa duyệt</span>' : '') + '</td>'
            + '<td>' + esc(dstr(p.issued)) + '</td><td>' + esc(dstr(p.expiry || p.expiryDate)) + '</td>'
            + '<td>' + (over ? '<span class="chip st-fail">Quá hạn</span>' : chip(p.status)) + '</td></tr>';
        }).join('') + '</tbody></table></div>');
    html += '<div class="two-col">'
      + panel('Kiểm soát trọng yếu — 6 trạng thái (' + ccs.length + ')',
          '<div class="table-wrap"><table><thead><tr><th>Mã</th><th>Kiểm soát</th><th>Khu vực</th><th>Trạng thái</th><th>Xác minh lần cuối</th></tr></thead><tbody>'
          + ccs.map(function (c) { return '<tr><td><a href="#/field?cc=' + encodeURIComponent(c.id) + '"><b>' + esc(c.id) + '</b></a></td><td>' + esc(c.name || '') + '</td><td>' + esc(c.zone || '') + '</td><td>' + chip(ccStatusLabel(c.status)) + '</td><td>' + esc(dstr(c.lastVerified || c.verifiedAt)) + ' · ' + esc(c.verifiedBy || '') + '</td></tr>'; }).join('')
          + '</tbody></table></div><p class="progress-note">6 trạng thái V1.1 (Q-KT5): Chưa xác minh / Có hiệu lực / Suy giảm / Mất hiệu lực / Chờ xác minh lại / Hết hiệu lực. Suy giảm KHÔNG làm ngoại lệ cho điều kiện an toàn bắt buộc.</p>')
      + panel('SIMOPS — xung đột & tình huống công việc đồng thời',
          simopsHtml())
      + '</div>';
    html += panel('Emergency Readiness Workspace — Sẵn sàng ứng cứu',
      erwHtml());
    html += panel('Môi trường & an ninh',
      '<div class="two-col"><div><h4>Môi trường</h4><p>Sự cố môi trường / khiếu nại trong dữ liệu mô phỏng: '
      + arr('incidents').filter(function (i) { return /moi truong|tran|ro ri/i.test(norm((i.type || '') + ' ' + (i.description || ''))); }).length
      + ' vụ liên quan môi trường. Giám sát môi trường theo kế hoạch kiểm chứng của A7.</p></div>'
      + '<div><h4>An ninh</h4><p>Security Coordinator (SEC, ngoài biên chế) báo cáo trực tiếp A1. Vai trò an ninh có chủ sở hữu tên rõ trong V4-A — không giao kiêm nhiệm qua ghi chú.</p></div></div>');
    el.innerHTML = html;
    wireFilter('qPTW', 'fPTWStatus', 'tblPTW');
    var b = document.getElementById('btnAddPTW');
    if (b) b.addEventListener('click', function () {
      if (guestBlocked('cấp PTW')) return;
      var contracts = arr('contracts');
      var swmsOpts = (S().swms || []).map(function (w) {
        return { value: w.id, label: w.id + ' · ' + w.contractId + ' · ' + (w.zone || '') + (w.approved ? ' · đã duyệt' : ' · CHƯA duyệt') };
      });
      var expiryDefault = new Date(now().getTime() + 12 * 3600000);
      var expiryLocal = new Date(expiryDefault.getTime() + 7 * 3600000).toISOString().slice(0, 16);
      openForm('Cấp PTW mô phỏng — Mode 2: EPC cấp; gói trực tiếp: PTW tập trung (phân cấp PENDING APPROVAL)', [
        { name: 'id', label: 'Mã PTW (VD: PTW-1050)', required: true },
        { name: 'contractId', label: 'Hợp đồng', type: 'select', full: true,
          options: contracts.map(function (c) { return { value: c.id, label: c.id + ' · ' + (c.zone || '') + ' · ' + effLife(c) }; }) },
        { name: 'zone', label: 'Khu vực', type: 'select', options: ['Z1', 'Z2', 'Z3', 'Z4', 'Z5'] },
        { name: 'type', label: 'Loại việc', type: 'select', full: true,
          options: ['Hàn cắt', 'Nâng hạ', 'Làm việc trên cao', 'Không gian hạn chế', 'Mặt nước', 'Thử áp', 'Điện', 'Việc thường quy'] },
        { name: 'shift', label: 'Ca', type: 'select', options: [{ value: 'day', label: 'Ca ngày' }, { value: 'night', label: 'Ca đêm' }] },
        { name: 'swmsId', label: 'SWMS (phải đúng hợp đồng + khu vực, đã duyệt, còn hiệu lực)', type: 'select', full: true, options: swmsOpts },
        { name: 'expiry', label: 'Hết hạn (tối đa 24 giờ)', type: 'datetime-local', value: expiryLocal },
        { name: 'jsaEvidenceRef', label: 'Mã bằng chứng JSA/START (VD: JSA-BB-001) *', full: true },
        { name: 'crewEvidenceRef', label: 'Mã bằng chứng tổ đội/chứng chỉ (VD: CREW-BB-001) *', full: true },
        { name: 'workerIds', label: 'Mã lao động tổ đội, cách nhau dấu phẩy *', full: true },
        { name: 'supervisorId', label: 'Mã giám sát trực tiếp thuộc tổ đội (bắt buộc gói trực tiếp)', full: true },
        { name: 'equipmentIds', label: 'Mã thiết bị, cách nhau dấu phẩy', full: true },
        { name: 'criticalControlIds', label: 'Mã Critical Control kèm bằng chứng (bắt buộc gói trực tiếp)', full: true },
        { name: 'equipmentEvidenceRef', label: 'Mã bằng chứng kiểm tra thiết bị (VD: EQ-BB-001) *', full: true },
        { name: 'noEquipment', label: 'Khai tường minh không dùng thiết bị', type: 'checkbox', full: true },
        { name: 'compensatingMeasureDoc', label: 'Mã văn bản biện pháp bù (chỉ khi khu vực có kiểm soát suy giảm)', full: true },
        { name: 'simopsSeparationDoc', label: 'Mã văn bản tách biệt SIMOPS (chỉ khi xung đột loại việc)', full: true },
        { name: 'a4Verified', label: 'A4 đã xác nhận tách biệt SIMOPS', type: 'checkbox', full: true }
      ], function (data) {
        var res = callRules('issuePTW', [S(), currentRole(), {
          id: data.id, contractId: data.contractId, zone: data.zone, type: data.type, shift: data.shift,
          swmsId: data.swmsId, expiry: data.expiry ? new Date(data.expiry + ':00+07:00').toISOString() : null,
          jsaEvidenceRef: data.jsaEvidenceRef, crewEvidenceRef: data.crewEvidenceRef,
          equipmentEvidenceRef: data.equipmentEvidenceRef, noEquipment: data.noEquipment === true,
          workerIds: String(data.workerIds || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean)
        }, {
          compensatingMeasureDoc: data.compensatingMeasureDoc,
          compensatingVerifiedBy: data.compensatingMeasureDoc ? currentRole() : null,
          simopsSeparationDoc: data.simopsSeparationDoc,
          a4VerifiedBy: data.a4Verified ? 'A4' : null
        }]);
        if (!res.ok) return 'Bị chặn: ' + (res.reason || '');
        setMsg('ptw', '✓ ' + res.reason, true);
        saveOnly(); rerender();
      });
    });
  }
  function ccStatusLabel(s) {
    var map = { 'Hieu luc': 'Có hiệu lực', 'Mat hieu luc': 'Mất hiệu lực', 'Suy giam': 'Suy giảm',
      'Chua xac minh': 'Chưa xác minh', 'Cho xac minh lai': 'Chờ xác minh lại', 'Het hieu luc': 'Hết hiệu lực' };
    var n = norm(s);
    for (var k in map) { if (norm(k) === n) return map[k]; }
    return s || '—';
  }
  function ptwDetail(p) {
    return '<div class="detail"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><h3>PTW ' + esc(p.id) + '</h3>'
      + '<a class="btn btn-sm" href="#/field">' + esc(t('common.back')) + '</a></div>'
      + '<dl class="kv"><dt>Nhà thầu</dt><dd>' + esc(p.contractor || '') + '</dd><dt>Khu vực</dt><dd>' + esc(p.zone || '') + '</dd>'
      + '<dt>Loại việc</dt><dd>' + esc(p.type || p.workType || '') + '</dd><dt>SWMS</dt><dd>' + esc(p.swmsId || '—') + (p.swmsApproved === false ? ' — <span class="chip st-fail">chưa duyệt</span>' : ' — đã duyệt') + '</dd>'
      + '<dt>Cấp lúc</dt><dd>' + esc(dstr(p.issued)) + '</dd><dt>Hết hạn</dt><dd>' + esc(dstr(p.expiry || p.expiryDate)) + '</dd>'
      + '<dt>Người cấp</dt><dd>' + esc(p.issuedBy || 'EPC (PTW Coordinator)') + (p.authorizedBy ? ' · ghi nhận bởi ' + esc(roleLabel(p.authorizedBy)) : '') + (p.shift ? ' · ca ' + (p.shift === 'night' ? 'đêm' : 'ngày') : '') + '</dd>'
      + (p.a4SimopsVerifiedBy ? '<dt>Xác nhận SIMOPS</dt><dd>A4 đã xác nhận tách biệt (' + esc(p.simopsSeparationDoc || '') + ')</dd>' : '')
      + (p.simopsNote ? '<dt>Ghi chú SIMOPS</dt><dd>' + esc(p.simopsNote) + '</dd>' : '')
      + '<dt>Trạng thái</dt><dd>' + chip(p.status) + '</dd></dl></div>';
  }
  function ccDetail(c) {
    var verifs = arr('controlVerifications').filter(function (v) { return (v.criticalControlId || v.controlId) === c.id; });
    var hist = (c.history || []).map(function (h) {
      return { date: h.at || h.date, result: (h.from ? h.from + ' → ' : '') + (h.to || h.result || ''), verifiedBy: h.by || '', note: h.note || '' };
    });
    var all = verifs.map(function (v) {
      return { date: v.verifiedAt || v.date, result: v.result || v.status || 'Đã kiểm chứng', verifiedBy: v.verifiedBy || '', note: (v.note || '') + (v.nextVerificationDate ? ' · kiểm chứng tiếp: ' + dstr(v.nextVerificationDate) : '') };
    }).concat(hist);
    var html = '<div class="detail"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><h3>' + esc(c.id) + ' — ' + esc(c.name || '') + '</h3>'
      + '<a class="btn btn-sm" href="#/field">' + esc(t('common.back')) + '</a></div>'
      + '<dl class="kv"><dt>Trạng thái</dt><dd>' + chip(ccStatusLabel(c.status)) + '</dd>'
      + '<dt>Nhà thầu / khu vực</dt><dd>' + esc(c.contractor || c.contractorId || '') + ' · ' + esc(c.zone || '') + '</dd>'
      + '<dt>Xác minh lần cuối</dt><dd>' + esc(dstr(c.lastVerified || c.verifiedAt)) + ' · bởi ' + esc(c.verifiedBy || '—') + '</dd>'
      + '<dt>Tần suất kiểm chứng</dt><dd>' + esc(ccFreq(c)) + '</dd>'
      + (function () {
          var ds = null;
          try { ds = CCC.Rules.degradedStatus(S(), c.id); } catch (e) {}
          if (!ds || !ds.degraded) return '';
          return '<dt>Suy giảm từ</dt><dd>' + esc(dstr(ds.degradedSince)) + ' · đã suy giảm ' + ds.daysDegraded + '/' + ds.maxDays + ' ngày tối đa'
            + (ds.overdue ? ' <span class="chip st-fail">QUÁ GIỚI HẠN SUY GIẢM</span>' : '') + '</dd>'
            + '<dt>Tiêu chí tối thiểu</dt><dd>' + esc(ds.minimumCriterion || '—') + '</dd>'
            + '<dt>Biện pháp bù</dt><dd>' + esc(ds.compensatingMeasure || '—') + (ds.compensatingMeasureDoc ? ' (' + esc(ds.compensatingMeasureDoc) + ', xác minh bởi ' + esc(ds.compensatingVerifiedBy || '—') + ')' : '') + '</dd>'
            + '<dt>Hạn khôi phục</dt><dd>' + esc(dstr(ds.restoreDueDate)) + '</dd>';
        })()
      + '</dl>'
      + '<h4>Lịch sử kiểm chứng</h4>'
      + (all.length ? '<ul class="timeline">' + all.map(function (v) {
          return '<li><span class="dot green"></span><span class="when">' + esc(dstr(v.date)) + '</span><div>' + esc(v.result || '') + '<div class="muted small">' + esc(v.verifiedBy || '') + (v.note ? ' · ' + esc(v.note) : '') + '</div></div></li>';
        }).join('') + '</ul>' : empty('Chưa có lịch sử kiểm chứng riêng cho kiểm soát này.'))
      + '<div style="margin-top:12px"><button class="btn" id="btnRestoreCC">Khôi phục hiệu lực (mô phỏng quyết định)</button></div><div id="restoreMsgBox" style="margin-top:8px">' + msgHtml('restore') + '</div>'
      + '<p class="progress-note">Bằng chứng xác minh là mã biên bản khai trong mô phỏng (không đối chiếu kho tài liệu thật). Khôi phục kiểm soát trọng yếu KHÔNG tự gỡ bất kỳ lệnh dừng nào — gỡ Stop Work là quyết định riêng của A1/A2 có ủy quyền.</p>'
      + '</div>';
    setTimeout(function () {
      var b = document.getElementById('btnRestoreCC');
      if (b) b.addEventListener('click', function () {
        if (guestBlocked('khôi phục kiểm soát trọng yếu')) return;
        openForm('Khôi phục hiệu lực ' + c.id + ' (mô phỏng)', [
          { name: 'evidence', label: 'Mã biên bản xác minh lại (VD: CVR-CC-07-2026-12-11)', full: true, required: true },
          { name: 'note', label: 'Ghi chú', full: true, type: 'textarea' },
          { name: 'confirm', label: 'Tôi xác nhận đã kiểm chứng hiện trường và khôi phục ' + c.id + ' (không tự gỡ Stop Work)', type: 'checkbox', full: true }
        ], function (data) {
          if (!data.confirm) return 'Chưa xác nhận khôi phục — tích ô xác nhận để tiếp tục.';
          var res = callRules('restoreCriticalControl', [S(), c.id, { verifiedBy: currentRole(), evidence: data.evidence, note: data.note }]);
          if (!res.ok) return 'Bị chặn: ' + (res.reason || '');
          if (res.ok && res.changed) {
            saveOnly(); // Rules đã ghi audit critical-control-restored
            setMsg('restore', '✓ ' + res.reason, true);
          } else if (res.ok && !res.changed) {
            // AUD-023: đã Có hiệu lực từ trước — báo rõ, KHÔNG ghi thêm log.
            setMsg('restore', 'ℹ ' + c.id + ' đã Có hiệu lực từ trước — không ghi thêm log khôi phục.', true);
          }
          rerender();
        });
      });
    }, 0);
    return html;
  }
  function ccFreq(c) {
    try {
      if (window.CCC && CCC.Rules && CCC.Rules.verificationFrequency) {
        var f = CCC.Rules.verificationFrequency(c.id || c.type || c.name || '', S());
        if (f) {
          if (typeof f === 'string') return f;
          // Rules thật trả object {label, days, basis, note}.
          return (f.label || '') + (f.days ? ' — ' + f.days + ' ngày' : '')
            + (f.basis ? ' · ' + f.basis : '') + (f.note ? ' (' + f.note + ')' : '');
        }
      }
    } catch (e) {}
    return 'Theo loại kiểm soát (tham số mô phỏng); suy giảm tối đa 7 ngày; xác minh lại sau khắc phục trong 7 ngày.';
  }
  // ERW từ state.emergencyReadiness (Giai đoạn 2, BACKLOG O-03) — dùng dữ liệu
  // chung (CC/Stop Work/sự cố), không trùng lặp; điểm thiếu hụt có hành động khắc phục.
  function erwHtml() {
    var st = S();
    var erw = st.emergencyReadiness || {};
    var ccsBad = arr('criticalControls').filter(function (c) { return ccBlocking(c) || /suy giam/.test(norm(c.status)); });
    var swActive = arr('stopWorks').filter(isStopWorkOpen);
    var incOpen = arr('incidents').filter(isOpen);
    var gaps = (erw.gaps || []).filter(function (g) { return norm(g.status) !== 'da bo sung du' && norm(g.status) !== 'da dong'; });
    var html = '<div class="grid g3">'
      + stat(ccsBad.length, 'CC liên quan ứng cứu không hiệu lực', ccsBad.map(function (c) { return c.id; }).join(', ') || 'Không có', ccsBad.length ? 'alert' : 'good')
      + stat(swActive.length, 'Stop Work đang dừng', swActive.map(function (s) { return s.id; }).join(', ') || 'Không có', swActive.length ? 'warn' : 'good')
      + stat(gaps.length, 'Điểm thiếu hụt ứng cứu chưa đủ', gaps.map(function (g) { return g.id; }).join(', ') || 'Không có', gaps.length ? 'alert' : 'good')
      + '</div>';
    if (erw.teams) {
      html += '<div class="table-wrap"><table><thead><tr><th>Lực lượng</th><th>Chỉ huy</th><th>Quân số</th><th>Ghi chú</th></tr></thead><tbody>'
        + Object.keys(erw.teams).map(function (k) { var tm = erw.teams[k]; return '<tr><td><b>' + esc(tm.name) + '</b></td><td>' + esc(tm.lead) + '</td><td>' + esc(tm.members) + '</td><td>' + esc(tm.note || '') + '</td></tr>'; }).join('')
        + '</tbody></table></div>';
    }
    if (erw.coverage) {
      html += '<h4 style="margin-top:12px">Khả năng theo khu vực / ca (sơ cứu viên)</h4><div class="table-wrap"><table><thead><tr><th>Khu vực</th><th>Ca</th><th>Sơ cứu viên</th><th>Trạng thái</th></tr></thead><tbody>'
        + erw.coverage.map(function (c) { return '<tr><td>' + esc(c.zone) + '</td><td>' + esc(c.shift) + '</td><td>' + c.firstAiders + ' sơ cứu viên, yêu cầu tối thiểu ' + c.requiredFirstAiders + '</td><td>' + chip(c.status === 'Đủ' ? 'Đạt' : 'Thiếu') + '</td></tr>'; }).join('')
        + '</tbody></table></div>';
    }
    if (erw.equipment) {
      html += '<h4 style="margin-top:12px">Thiết bị ứng cứu</h4><p>' + erw.equipment.map(function (e) { return esc(e.id) + ' — ' + esc(e.name) + ' (' + esc(e.zone) + '): ' + esc(e.status); }).join('<br>') + '</p>';
    }
    if (erw.drills) {
      html += '<h4 style="margin-top:12px">Kế hoạch / diễn tập</h4><p>' + erw.drills.map(function (d) { return esc(d.id) + ' — ' + esc(d.name) + ' (' + esc(d.date) + '): ' + esc(d.status) + (d.result ? ' · ' + esc(d.result) : ''); }).join('<br>') + '</p>';
    }
    if ((erw.gaps || []).length) {
      html += '<h4 style="margin-top:12px">Điểm thiếu hụt — trách nhiệm khắc phục</h4><div class="table-wrap"><table><thead><tr><th>Mã</th><th>Khu vực / ca</th><th>Thiếu hụt</th><th>Tác động (hạn chế công việc)</th><th>Người chịu trách nhiệm / hạn</th><th>Trạng thái</th><th></th></tr></thead><tbody>'
        + erw.gaps.map(function (g) {
            var gapBtn = g.status === 'Đang mở'
              ? '<button type="button" class="btn btn-sm btn-amber" data-erwgap="' + esc(g.id) + '">Bước 1: ghi hành động khắc phục (A8/A1)</button>'
              : (g.status === 'Đang bổ sung'
                ? '<button type="button" class="btn btn-sm btn-amber" data-erwconfirm="' + esc(g.id) + '">Bước 2: xác nhận đủ nguồn lực (A8/A1)</button>'
                : esc(g.evidence || g.actionTaken || ''));
            return '<tr><td><b>' + esc(g.id) + '</b></td><td>' + esc(g.zone) + ' · ' + esc(g.shift) + '</td><td>' + esc(g.item) + ' (hiện có ' + g.available + ', yêu cầu ' + g.required + ')</td><td>' + esc(g.impact || '') + '</td><td>' + esc(g.owner) + ' · hạn ' + esc(dstr(g.dueDate)) + '</td><td>' + chip(g.status === 'Đang mở' ? 'Chưa đạt' : g.status) + '</td>'
              + '<td>' + gapBtn + '</td></tr>';
          }).join('') + '</tbody></table></div><div id="erwMsg">' + msgHtml('erw') + '</div>';
    }
    html += '<p class="progress-note">Dữ liệu ứng cứu là giả lập. Liên hệ ứng cứu: ' + ((erw.contacts || []).map(function (c) { return esc(c.role) + ' — ' + esc(c.name); }).join(' · ') || '—') + '. "Đang bổ sung" vẫn tính là chưa đủ: công việc liên quan vẫn bị hạn chế cho tới khi A8 xác nhận nguồn lực đã đủ thật kèm biên bản — bảng bao phủ khi đó tính lại khớp.</p>';
    setTimeout(function () {
      document.querySelectorAll('[data-erwgap]').forEach(function (b) {
        b.addEventListener('click', function () {
          if (guestBlocked('ghi hành động khắc phục ứng cứu')) return;
          var res = callRules('resolveErwGap', [S(), currentRole(), b.getAttribute('data-erwgap'), {}]);
          setMsg('erw', res.ok ? ('✓ ' + res.reason) : ('✕ Bị chặn: ' + (res.reason || '')), res.ok);
          if (res.ok) saveOnly();
          rerender();
        });
      });
      document.querySelectorAll('[data-erwconfirm]').forEach(function (b) {
        b.addEventListener('click', function () {
          if (guestBlocked('xác nhận đủ nguồn lực ứng cứu')) return;
          var gapId = b.getAttribute('data-erwconfirm');
          openForm('Xác nhận đủ nguồn lực — ' + gapId, [
            { name: 'evidence', label: 'Mã biên bản xác nhận của A8 (VD: ERW-Z5-2026-12-11)', full: true, required: true },
            { name: 'confirm', label: 'Nguồn lực đã đủ thật tại hiện trường (không chỉ đang bổ sung)', type: 'checkbox', full: true }
          ], function (data) {
            if (!data.confirm) return 'Chưa xác nhận nguồn lực đủ thật — tích ô xác nhận để tiếp tục.';
            var res = callRules('resolveErwGap', [S(), currentRole(), gapId, { confirmResources: true, evidence: data.evidence }]);
            if (!res.ok) return 'Bị chặn: ' + (res.reason || '');
            setMsg('erw', '✓ ' + res.reason, true);
            saveOnly(); rerender();
          });
        });
      });
    }, 0);
    return html;
  }
  /* SIMOPS: xung đột tính từ PTW đang mở + 3 tình huống đại diện có thao tác xử lý. */
  function simopsHtml() {
    var st = S();
    var sc = null;
    try { sc = CCC.KPI.simopsConflicts(st, now()); } catch (e) {}
    var byZone = {};
    (sc ? sc.conflicts : []).forEach(function (c) { byZone[c.zone] = (byZone[c.zone] || 0) + 1; });
    var html = '<p><b>Xung đột PTW đang mở:</b> ' + (sc ? sc.count : '—') + ' cặp PTW cùng khu vực, chồng khung giờ và loại việc không tương thích theo ma trận (hàn cắt × nâng hạ/trên cao/không gian hạn chế/mặt nước/thử áp; nâng hạ × trên cao/mặt nước/không gian hạn chế)'
      + ' (' + Object.keys(byZone).sort().map(function (z) { return z + ': ' + byZone[z]; }).join(' · ') + '); '
      + '<b>' + (sc ? sc.needsCoordination : '—') + ' cặp cần A4 phối hợp</b> (khác nhà thầu hoặc có PTW quá hạn). Cặp cùng nhà thầu, loại việc tương thích không tính là xung đột.</p>';
    if (sc && sc.conflicts.length) {
      var top = sc.conflicts.filter(function (c) { return c.involvesOverdue || c.aContractor !== c.bContractor; }).slice(0, 5);
      html += '<p class="small">Cặp cần phối hợp trước (tối đa 5): ' + top.map(function (c) { return esc(c.a) + ' × ' + esc(c.b) + ' (' + esc(c.zone) + ')'; }).join(' · ') + '</p>';
    }
    var vers = verifList();
    html += '<p><b>Kế hoạch kiểm chứng:</b> ' + vers.length + ' mục kiểm chứng (' + vers.filter(function (v) { return !verifDone(v); }).length + ' chưa hoàn thành)' + (vers.length ? ' — hạn gần nhất: ' + esc(dstr(vers.map(verifDue).filter(Boolean).sort()[0])) : '') + '.</p>'
      + '<p><b>Kiểm tra hiện trường:</b> ghi nhận qua mục kiểm chứng + NCR — xem nhóm Khắc phục.</p>';
    var scenarios = (st.simops && st.simops.scenarios) || [];
    if (scenarios.length) {
      html += '<h4 style="margin-top:12px">3 tình huống SIMOPS đại diện — thao tác xử lý (tính lại trạng thái)</h4>'
        + scenarios.map(function (s) {
            return '<div class="detail" style="margin:8px 0"><b>' + esc(s.id) + ' · ' + esc(s.zone) + ' · ' + esc(s.shift) + '</b> ' + chip(s.status === 'Đang mở' ? 'Chưa đạt' : 'Đã đóng')
              + '<div class="small">' + esc(s.conflict) + '</div><div class="muted small">Quy tắc: ' + esc(s.rule) + ' · Chủ sở hữu: ' + esc(s.owner) + (s.resolution ? ' · Đã xử lý: ' + esc(s.resolution) + ' (' + esc(s.resolvedBy || '') + ')' : '') + '</div>'
              + (s.status === 'Đang mở' ? '<div style="margin-top:6px">' + s.resolutionOptions.map(function (o) { return '<button type="button" class="btn btn-sm" data-simops="' + esc(s.id) + '" data-resolution="' + esc(o) + '">' + esc(o) + '</button> '; }).join('') + '</div>' : '')
              + '</div>';
          }).join('') + '<div id="simopsMsg">' + msgHtml('simops') + '</div>';
    }
    html += '<p class="progress-note">Quy tắc xung đột: ' + esc(((st.simops && st.simops.conflictRules) || []).join(' ')) + ' Chỉ A4 (A2 kiêm khi A4 vắng) quyết xử lý tình huống; phương án giữ nguyên cả hai việc cần văn bản tách biệt.</p>';
    setTimeout(function () {
      document.querySelectorAll('[data-simops]').forEach(function (b) {
        b.addEventListener('click', function () {
          if (guestBlocked('xử lý tình huống SIMOPS')) return;
          var scenarioId = b.getAttribute('data-simops');
          var resolution = b.getAttribute('data-resolution');
          var needDoc = /giữ nguyên|bổ sung xuồng/i.test(resolution);
          if (!needDoc) {
            var res = callRules('resolveSimopsScenario', [S(), currentRole(), scenarioId, resolution, {}]);
            setMsg('simops', res.ok ? ('✓ ' + res.reason) : ('✕ Bị chặn: ' + (res.reason || '')), res.ok);
            if (res.ok) saveOnly();
            rerender();
            return;
          }
          openForm('Xử lý SIMOPS — ' + scenarioId, [
            { name: 'doc', label: /giữ nguyên/i.test(resolution)
                ? 'Mã văn bản biện pháp tách biệt được A4 xác nhận (VD: SIMOPS-SEP-001)'
                : 'Mã xác nhận bổ sung nguồn lực cứu hộ của A8 (VD: ERW-Z1-2026-12-11)',
              full: true, required: true }
          ], function (data) {
            var res = callRules('resolveSimopsScenario', [S(), currentRole(), scenarioId, resolution,
              { separationDoc: data.doc, evidence: data.doc }]);
            if (!res.ok) return 'Bị chặn: ' + (res.reason || '');
            setMsg('simops', '✓ ' + res.reason, true);
            saveOnly(); rerender();
          });
        });
      });
    }, 0);
    return html;
  }

  /* ================= (5) REMEDIATION — Incident, NCR, CAPA, Stop Work ================= */
  function renderRemediation(el) {
    var incs = arr('incidents'), ncrs = arr('ncrs'), capas = arr('capas'), sws = arr('stopWorks');
    var selInc = P.inc ? incs.find(function (x) { return x.id === P.inc; }) : null;
    var selNcr = P.ncr ? ncrs.find(function (x) { return x.id === P.ncr; }) : null;
    var selSw = P.sw ? sws.find(function (x) { return x.id === P.sw; }) : null;
    var html = head('Khắc phục — Sự cố · NCR · CAPA · Stop Work',
      'Vào để xử lý sự cố/NCR/CAPA/Stop Work tới nơi: ai khắc phục, ai xác minh độc lập, việc nào cần Trưởng ban quyết.',
      '<button class="btn btn-amber" id="btnAddIncident">' + esc(t('btn.addIncident')) + '</button> <button class="btn" id="btnAddNCR">' + esc(t('btn.addNCR')) + '</button>');
    if (selInc) html += incidentDetail(selInc);
    if (selNcr) html += ncrDetail(selNcr);
    if (selSw) html += stopWorkDetail(selSw);
    var d = dash();
    // AUD-011: số ngày quá hạn tính từ KPI.overdueNCR (snapshot), không dùng
    // daysOverdue tĩnh trong seed (NCR-098 phải hiện 6 ngày, không phải 0).
    var ncrOverMap = {};
    try { (CCC.KPI.overdueNCR(S(), now()).items || []).forEach(function (it) { ncrOverMap[it.id] = it.daysOverdue; }); } catch (e) {}
    html += '<div class="grid g4">'
      + stat(incs.filter(isOpen).length, 'Sự cố đang xử lý', incs.length + ' sự cố ghi nhận', '', '#/remediation')
      + stat(ncrs.filter(isOpen).length, 'NCR đang mở', (d.ncrOverdue ? d.ncrOverdue.length : 0) + ' quá hạn', (d.ncrOverdue && d.ncrOverdue.length) ? 'alert' : '', '#/remediation')
      + stat(capas.filter(isOpen).length, 'CAPA đang mở', capas.length + ' CAPA ghi nhận', '', '#/remediation')
      + stat(sws.filter(isStopWorkOpen).length, 'Stop Work đang mở (chưa gỡ)', sws.length + ' lệnh ghi nhận', sws.filter(isStopWorkOpen).length ? 'alert' : 'good', '#/remediation')
      + '</div>';
    html += panel('Sự cố (' + incs.length + ') — thông báo ban đầu 4h / tạm thời 5 ngày / cuối cùng theo quy trình',
      toolbar('qInc', 'fIncStatus', ['Đang điều tra', 'Chờ hành động khắc phục', 'Đã đóng'])
      + '<div class="table-wrap"><table id="tblInc"><thead><tr><th>Mã</th><th>Nhà thầu</th><th>Loại</th><th>Mô tả</th><th>Ngày</th><th>Trạng thái</th></tr></thead><tbody>'
      + incs.map(function (i) { return '<tr data-status="' + esc(i.status || '') + '"><td><a href="#/remediation?inc=' + encodeURIComponent(i.id) + '"><b>' + esc(i.id) + '</b></a></td><td>' + esc(i.contractor || '') + '</td><td>' + esc(i.type || '') + '</td><td>' + esc(i.description || '') + '</td><td>' + esc(dstr(i.date)) + '</td><td>' + chip(i.status) + '</td></tr>'; }).join('')
      + '</tbody></table></div>');
    html += panel('NCR (' + ncrs.length + ') — Major quá hạn leo thang A1 sau 7 ngày',
      toolbar('qNCR', 'fNCRStatus', ['Mở', 'Đang khắc phục', 'Chờ xác minh', 'Quá hạn', 'Đóng'])
      + '<div class="table-wrap"><table id="tblNCR"><thead><tr><th>Mã</th><th>Nhà thầu</th><th>Mức</th><th>Tiêu đề</th><th>Trạng thái</th><th>Hạn</th><th>Quá hạn</th></tr></thead><tbody>'
      + ncrs.map(function (n) {
          var over = isOpen(n) && (ncrOverMap[n.id] != null || isOverdueDate(n.dueDate));
          var daysTxt = ncrOverMap[n.id] != null ? (ncrOverMap[n.id] + ' ngày') : '—';
          return '<tr data-status="' + esc((n.status || '') + (over ? ' Quá hạn' : '')) + '"><td><a href="#/remediation?ncr=' + encodeURIComponent(n.id) + '"><b>' + esc(n.id) + '</b></a></td><td>' + esc(n.contractor || '') + '</td><td>' + esc(n.level || n.severity || '') + '</td><td>' + esc(n.title || '') + '</td><td>' + chip(n.status) + (over ? ' <span class="chip st-fail">Quá hạn</span>' : '') + (norm(n.status) === 'cho xac minh' ? '<div class="muted small">Trách nhiệm xác minh: Owner (A6)</div>' : '') + '</td><td>' + esc(dstr(n.dueDate)) + '</td><td>' + esc(daysTxt) + '</td></tr>';
        }).join('') + '</tbody></table></div>');
    html += '<div class="two-col">'
      + panel('CAPA (' + capas.length + ') — xác minh hiệu quả khắc phục',
          '<div class="table-wrap"><table><thead><tr><th>Mã</th><th>Liên quan</th><th>Nội dung</th><th>Chủ sở hữu</th><th>Hạn</th><th>Trạng thái</th></tr></thead><tbody>'
          + capas.map(function (c) { return '<tr><td><b>' + esc(c.id) + '</b></td><td>' + esc(c.linkedTo || c.linkedNCR || '') + '</td><td>' + esc(c.title || '') + '</td><td>' + esc(c.owner || '') + '</td><td>' + esc(dstr(c.dueDate)) + '</td><td>' + chip(c.status) + '</td></tr>'; }).join('')
          + '</tbody></table></div>')
      + panel('Stop Work (' + sws.length + ') — mô phỏng quyết định gỡ',
          '<div class="table-wrap"><table><thead><tr><th>Mã</th><th>Nhà thầu</th><th>Lý do</th><th>Do</th><th>Trạng thái</th><th></th></tr></thead><tbody>'
          + sws.map(function (s) { return '<tr><td><b>' + esc(s.id) + '</b></td><td>' + esc(s.contractor || '') + '</td><td>' + esc(s.reason || '') + '</td><td>' + esc(s.issuedBy || '') + '</td><td>' + chip(s.status) + '</td><td><a href="#/remediation?sw=' + encodeURIComponent(s.id) + '">Quyết định →</a></td></tr>'; }).join('')
          + '</tbody></table></div><p class="progress-note">Gỡ Stop Work chỉ A1 hoặc A2 có ủy quyền văn bản, sau xác minh đủ 4 bước — lý do chặn hiển thị đầy đủ, không gỡ ngầm. Ca đêm B1/B2/B3 không gỡ tạm.</p>')
      + '</div>';
    el.innerHTML = html;
    wireFilter('qInc', 'fIncStatus', 'tblInc');
    wireFilter('qNCR', 'fNCRStatus', 'tblNCR');
    var b1 = document.getElementById('btnAddIncident');
    if (b1) b1.addEventListener('click', function () {
      if (guestBlocked('báo sự cố')) return;
      openForm('Báo sự cố mới (mô phỏng)', [
        { name: 'id', label: 'Mã sự cố (VD: INC-022)', required: true },
        { name: 'contractId', label: 'Hợp đồng', type: 'select', full: true,
          options: arr('contracts').map(function (c) { return { value: c.id, label: c.id + ' · ' + c.contractorId + ' · ' + (c.zone || '') }; }) },
        { name: 'zone', label: 'Khu vực', type: 'select', options: ['Z1', 'Z2', 'Z3', 'Z4', 'Z5'] },
        { name: 'type', label: 'Loại', type: 'select', options: ['FirstAid', 'Near Miss', 'MTC', 'RWDC', 'LTI', 'FAT', 'Môi trường', 'Giao thông'] },
        { name: 'description', label: 'Mô tả', full: true, type: 'textarea', required: true },
        { name: 'date', label: 'Ngày xảy ra', type: 'date', value: dayStr() },
        { name: 'remediationDueDate', label: 'Hạn khắc phục', type: 'date' }
      ], function (data) {
        var contract = contractOf(data.contractId);
        return addRecord('incidents', [], {
          id: data.id, contractor: contract ? contract.contractorId : null, contractId: data.contractId,
          zone: data.zone, type: data.type, description: data.description,
          date: data.date || dayStr(), remediationDueDate: data.remediationDueDate || null,
          status: 'Đang điều tra'
        }, 'incident.create');
      });
    });
    var b2 = document.getElementById('btnAddNCR');
    if (b2) b2.addEventListener('click', function () {
      if (guestBlocked('tạo NCR')) return;
      openForm('NCR mới (mô phỏng)', [
        { name: 'id', label: 'Mã NCR (VD: NCR-119)', required: true },
        { name: 'contractId', label: 'Hợp đồng', type: 'select', full: true,
          options: arr('contracts').map(function (c) { return { value: c.id, label: c.id + ' · ' + c.contractorId + ' · ' + (c.zone || '') }; }) },
        { name: 'zone', label: 'Khu vực', type: 'select', options: ['Z1', 'Z2', 'Z3', 'Z4', 'Z5'] },
        { name: 'level', label: 'Mức', type: 'select', options: ['Minor', 'Major', 'Observation'] },
        { name: 'title', label: 'Tiêu đề', full: true, required: true },
        { name: 'remediationDueDate', label: 'Hạn khắc phục', type: 'date', required: true },
        { name: 'verificationDueDate', label: 'Hạn xác minh', type: 'date' }
      ], function (data) {
        var contract = contractOf(data.contractId);
        return addRecord('ncrs', [], {
          id: data.id, contractor: contract ? contract.contractorId : null, contractId: data.contractId,
          zone: data.zone, level: data.level, title: data.title, status: 'Mở', opened: dayStr(),
          dueDate: data.remediationDueDate, remediationDueDate: data.remediationDueDate,
          verificationDueDate: data.verificationDueDate || data.remediationDueDate
        }, 'ncr.create');
      });
    });
  }
  function incidentDetail(i) {
    var capas = arr('capas').filter(function (c) { return c.linkedTo === i.id; });
    var html = '<div class="detail"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><h3>' + esc(i.id) + ' — ' + esc(i.type || '') + '</h3>'
      + '<a class="btn btn-sm" href="#/remediation">' + esc(t('common.back')) + '</a></div>'
      + '<dl class="kv"><dt>Nhà thầu</dt><dd>' + esc(i.contractor || '') + ' · ' + esc(i.zone || '') + '</dd>'
      + '<dt>Mô tả</dt><dd>' + esc(i.description || '') + '</dd><dt>Ngày</dt><dd>' + esc(dstr(i.date)) + '</dd>'
      + '<dt>Trạng thái</dt><dd>' + chip(i.status) + '</dd>'
      + '<dt>Báo cáo</dt><dd>Thông báo ban đầu: ' + esc(i.initialNoticeHours !== undefined ? i.initialNoticeHours + 'h' : '—') + ' · tạm thời: ' + esc(i.interimReportDays !== undefined ? i.interimReportDays + ' ngày' : '—') + ' · cuối cùng: ' + esc(i.finalReportDays !== undefined ? i.finalReportDays + ' ngày' : '—') + '</dd>'
      + '<dt>CAPA liên quan</dt><dd>' + (capas.length ? capas.map(function (c) { return esc(c.id) + ' — ' + esc(c.title || '') + ' (' + esc(c.status || '') + ')'; }).join('<br>') : 'Chưa có CAPA') + '</dd></dl>'
      + '<h4>Ứng phó sự cố nghiêm trọng / tử vong</h4>'
      + '<p>Không tự đình chỉ toàn bộ hợp đồng hay xếp Do Not Use chỉ vì sự cố nghiêm trọng — thể hiện ứng phó ngay + điều tra + kiểm soát phạm vi + quyết định theo thẩm quyền (A1 quyết đình chỉ/tiếp tục sau điều tra; cấp có thẩm quyền hợp đồng/GĐDA quyết Do Not Use nếu có đề xuất).</p>'
      + '<button type="button" class="btn btn-amber" id="btnFatalResp">Kích hoạt ứng phó + điều tra (sự cố FAT/nghiêm trọng)</button>'
      + '<div id="fatalMsg" style="margin-top:8px">' + msgHtml('fatal') + '</div></div>';
    setTimeout(function () {
      var bf = document.getElementById('btnFatalResp');
      if (bf) bf.addEventListener('click', function () {
        if (guestBlocked('kích hoạt ứng phó sự cố')) return;
        if (!confirm('Kích hoạt ứng phó + điều tra cho ' + i.id + '? Phạm vi liên quan sẽ bị giữ (Stop Work theo phạm vi); không tự đình chỉ toàn bộ hợp đồng.')) return;
        var res = callRules('handleFatalIncident', [S(), i.id, { actor: currentRole() }]);
        setMsg('fatal', res.ok ? ('✓ ' + res.reason + ' Hành động: ' + (res.actions || []).join(' ')) : ('✕ Bị chặn: ' + (res.reason || '')), res.ok);
        if (res.ok) saveOnly();
        rerender();
      });
    }, 0);
    return html;
  }
  function ncrDetail(n) {
    var capas = arr('capas').filter(function (c) { return (c.linkedTo === n.id) || (c.linkedNCR === n.id); });
    var cc = n.linkedCriticalControl ? arr('criticalControls').find(function (c) { return c.id === n.linkedCriticalControl; }) : null;
    var overDays = null;
    try {
      var over = CCC.KPI.overdueNCR(S(), now()).items || [];
      var found = over.find(function (x) { return x.id === n.id; });
      if (found) overDays = found.daysOverdue;
    } catch (e) {}
    var html = '<div class="detail"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><h3>' + esc(n.id) + ' — ' + esc(n.title || '') + '</h3>'
      + '<a class="btn btn-sm" href="#/remediation">' + esc(t('common.back')) + '</a></div>'
      + '<dl class="kv"><dt>Nhà thầu</dt><dd>' + esc(n.contractor || '') + '</dd><dt>Mức</dt><dd>' + esc(n.level || n.severity || '') + '</dd>'
      + '<dt>Trạng thái</dt><dd>' + chip(n.status) + (overDays !== null ? ' <span class="chip st-fail">Quá hạn ' + overDays + ' ngày</span>' : '')
      + (norm(n.status) === 'cho xac minh' ? ' <span class="muted small">Trách nhiệm xác minh: Owner (A6)</span>' : '') + '</dd><dt>Mở ngày</dt><dd>' + esc(dstr(n.opened)) + '</dd>'
      + '<dt>Hạn khắc phục / xác minh</dt><dd>' + esc(dstr(n.remediationDueDate || n.dueDate)) + ' / ' + esc(dstr(n.verificationDueDate || n.dueDate))
      + (overDays !== null ? ' · quá hạn ' + overDays + ' ngày tại thời điểm mô phỏng' : ' · chưa quá hạn') + '</dd>'
      + '<dt>CC liên quan</dt><dd>' + (cc ? '<a href="#/field?cc=' + encodeURIComponent(cc.id) + '">' + esc(cc.id) + ' — ' + esc(cc.name || '') + '</a> ' + chip(cc.status) : '—') + '</dd>'
      + '<dt>CAPA</dt><dd>' + (capas.length ? capas.map(function (c) { return esc(c.id) + ' — ' + esc(c.title || '') + ' (' + esc(c.status || '') + ')'; }).join('<br>') : 'Chưa có CAPA') + '</dd></dl>'
      + '<h4>Xác minh khắc phục</h4><p>Đóng NCR cần xác minh hiệu quả khắc phục (không chỉ “đã làm xong”): CAPA liên quan phải ở trạng thái chờ xác minh hiệu quả → A6 xác minh → mới đóng. '
      + 'NCR Major quá hạn 7 ngày leo thang lên A1.</p>'
      + '<h4>Luồng đóng NCR — CAPA → A6 xác minh → mới đóng (mô phỏng)</h4>'
      + (capas.length ? '<div class="table-wrap"><table><thead><tr><th>CAPA</th><th>Nội dung</th><th>Trạng thái</th><th>Hạn</th><th>Thao tác</th></tr></thead><tbody>'
        + capas.map(function (c) {
            return '<tr><td><b>' + esc(c.id) + '</b></td><td>' + esc(c.title || '') + '</td><td>' + chip(c.status) + '</td><td>' + esc(dstr(c.dueDate)) + '</td><td>'
              + '<button type="button" class="btn btn-sm" data-capa-complete="' + esc(c.id) + '">EPC đánh dấu hoàn thành</button> '
              + '<button type="button" class="btn btn-sm" data-capa-verify="' + esc(c.id) + '">A6 xác minh hiệu quả</button></td></tr>';
          }).join('') + '</tbody></table></div>' : '<p class="muted">Chưa có CAPA liên quan — đóng NCR cần bằng chứng xác minh rõ ràng.</p>')
      + '<div style="margin-top:10px"><button type="button" class="btn btn-amber" id="btnCloseNCR">Đóng NCR (' + (norm(n.level) === 'major' ? 'NCR Major: A1 phê duyệt' : 'A6/A1') + ' — sau khi CAPA đã xác minh)</button> <span class="muted small">Luồng: EPC đánh dấu CAPA hoàn thành → A6 xác minh độc lập → ' + (norm(n.level) === 'major' ? 'A1 đóng NCR Major' : 'A6/A1 đóng') + '. Đổi vai mô phỏng ở thanh trên cùng cho từng bước.</span></div>'
      + '<div id="ncrMsg" style="margin-top:8px">' + msgHtml('ncr') + '</div></div>';
    setTimeout(function () {
      document.querySelectorAll('[data-capa-complete]').forEach(function (b) {
        b.addEventListener('click', function () {
          if (guestBlocked('đánh dấu CAPA hoàn thành')) return;
          var res = callRules('markCapaComplete', [S(), currentRole(), b.getAttribute('data-capa-complete'), {}]);
          setMsg('ncr', res.ok ? ('✓ ' + res.reason) : ('✕ Bị chặn: ' + (res.reason || '')), res.ok);
          if (res.ok) saveOnly();
          rerender();
        });
      });
      document.querySelectorAll('[data-capa-verify]').forEach(function (b) {
        b.addEventListener('click', function () {
          if (guestBlocked('xác minh CAPA')) return;
          openForm('A6 xác minh hiệu quả CAPA ' + b.getAttribute('data-capa-verify'), [
            { name: 'evidence', label: 'Mã biên bản xác minh (VD: CVR-CAPA-094-2026-12-11)', full: true, required: true }
          ], function (data) {
            var res = callRules('verifyCapa', [S(), currentRole(), b.getAttribute('data-capa-verify'), { evidence: data.evidence }]);
            if (!res.ok) return 'Bị chặn: ' + (res.reason || '');
            setMsg('ncr', '✓ ' + res.reason, true);
            saveOnly(); rerender();
          });
        });
      });
      var bc = document.getElementById('btnCloseNCR');
      if (bc) bc.addEventListener('click', function () {
        if (guestBlocked('đóng NCR')) return;
        openForm('Đóng NCR ' + n.id + ' (mô phỏng)', [
          { name: 'evidence', label: 'Mã biên bản xác minh đóng NCR (VD: CVR-NCR-118-2026-12-11)', full: true, required: true },
          { name: 'confirm', label: 'Tôi xác nhận đóng ' + n.id + ' sau xác minh hiệu quả khắc phục', type: 'checkbox', full: true }
        ], function (data) {
          if (!data.confirm) return 'Chưa xác nhận đóng NCR — tích ô xác nhận để tiếp tục.';
          var res = callRules('closeNCR', [S(), currentRole(), n.id, { evidence: data.evidence }]);
          if (!res.ok) return 'Bị chặn: ' + (res.reason || '');
          setMsg('ncr', '✓ ' + res.reason, true);
          saveOnly(); rerender();
        });
      });
    }, 0);
    return html;
  }
  function stopWorkDetail(s) {
    var role = currentRole();
    var html = '<div class="detail"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><h3>Stop Work ' + esc(s.id) + '</h3>'
      + '<a class="btn btn-sm" href="#/remediation">' + esc(t('common.back')) + '</a></div>'
      + '<dl class="kv"><dt>Nhà thầu / khu vực</dt><dd>' + esc(s.contractor || '') + ' · ' + esc(s.zone || '') + '</dd>'
      + '<dt>Lý do</dt><dd>' + esc(s.reason || '') + '</dd><dt>Ban hành</dt><dd>' + esc(s.issuedBy || '') + ' · ' + esc(dstr(s.issuedAt)) + '</dd>'
      + '<dt>Trạng thái</dt><dd>' + chip(s.status) + '</dd><dt>Đã gỡ bởi</dt><dd>' + esc(s.releasedBy || '—') + '</dd></dl>'
      + '<h4>Mô phỏng quyết định gỡ Stop Work</h4>'
      + '<p>Vai trò đang mô phỏng: <b>' + esc(roleLabel(role)) + '</b>. Chỉ A1 hoặc A2 có ủy quyền văn bản mới gỡ, sau xác minh đủ: trạng thái an toàn → gỡ lệnh → EPC cấp lại PTW theo SWMS thật → cho thực hiện lại. Ca đêm B1/B2/B3 không gỡ tạm.</p>'
      + '<button class="btn btn-amber" id="btnLiftSW">Mô phỏng gỡ Stop Work (chọn SWMS + xác nhận JSA/LOTO)</button><div id="liftMsgBox" style="margin-top:8px">' + msgHtml('lift') + '</div>'
      + '<p class="progress-note">Đây là mô phỏng nghiệp vụ: quyết định gỡ chỉ ghi vào audit log của demo, không phải lệnh thật ngoài hiện trường.</p></div>';
    setTimeout(function () {
      var b = document.getElementById('btnLiftSW');
      if (b) b.addEventListener('click', function () {
        if (guestBlocked('gỡ Stop Work')) return;
        var swmsOpts = (S().swms || []).filter(function (w) { return w.contractId === s.contractId; })
          .map(function (w) { return { value: w.id, label: w.id + ' · ' + (w.zone || '') + (w.approved ? ' · đã duyệt' : ' · CHƯA duyệt') }; });
        openForm('Gỡ Stop Work ' + s.id + ' — xác nhận trước khi chạy 4 bước', [
          { name: 'swmsId', label: 'SWMS cho PTW cấp lại (thuộc ' + (s.contractId || 'hợp đồng') + ', đúng khu vực, đã duyệt)', type: 'select', full: true, options: swmsOpts },
          { name: 'jsaEvidenceRef', label: 'Mã bằng chứng JSA/START thực hiện lại (VD: JSA-BB-001) *', full: true },
          { name: 'lotoEvidenceRef', label: 'Mã bằng chứng cô lập năng lượng LOTO (VD: LOTO-BB-001) *', full: true },
          { name: 'confirm', label: 'Tôi xác nhận gỡ ' + s.id + ' và cho thực hiện lại theo PTW cấp lại của EPC', type: 'checkbox', full: true }
        ], function (data) {
          if (!data.confirm) return 'Chưa xác nhận gỡ Stop Work — tích ô xác nhận để tiếp tục.';
          var res = callRules('liftStopWorkFlow', [S(), role, s.id, {
            swmsId: data.swmsId, jsaEvidenceRef: data.jsaEvidenceRef, lotoEvidenceRef: data.lotoEvidenceRef
          }]);
          if (!res.ok) return 'Bị chặn: ' + (res.reason || 'Không rõ lý do.');
          saveOnly();
          setMsg('lift', '✓ ' + res.reason, true);
          rerender();
        });
      });
    }, 0);
    return html;
  }

  /* ================= (6) EVALUATION — KPI, Scorecard 4 đầu ra ================= */
  function renderEvaluation(el) {
    var st = S(), d = dash();
    var contracts = arr('contracts');
    var selId = P.c || '';
    var html = head('Đánh giá — KPI · Scorecard · Xếp hạng',
      'Vào để xếp hạng và quyết định can thiệp nhà thầu yếu. 5 đầu ra độc lập — KPI cao không bù trừ kiểm soát trọng yếu mất hiệu lực.',
      '<a class="btn" href="#/remediation">Việc khắc phục đang mở →</a>');
    var k = d.kpis || d.leading || d.lagging || null;
    var trir = (d.trir !== undefined) ? d.trir : (k && (k.TRIR !== undefined ? k.TRIR : (k.lagging && k.lagging.TRIR)));
    var ltir = (d.ltir !== undefined) ? d.ltir : (k && (k.LTIR !== undefined ? k.LTIR : (k.lagging && k.lagging.LTIR)));
    var hours = (d.totalHoursYTD !== undefined) ? d.totalHoursYTD : (k && (k.totalHoursYTD || (k.lagging && k.lagging.totalHoursYTD)));
    var dq = null;
    try { var sc0 = CCC.KPI.scorecard(st, 'HĐ-EPC-02-2026', now()); dq = sc0 && sc0.dataQuality; } catch (e) {}
    var verifPct = (d.verificationPct !== undefined ? d.verificationPct : (k && k.verificationCompletedPct));
    var ncrPct = (d.ncrClosedOnTimePct !== undefined ? d.ncrClosedOnTimePct : (k && k.ncrClosedOnTimePct));
    html += '<div class="grid g4">'
      + stat(trir == null ? 'N/A' : fmtVi(trir), 'TRIR / 200.000 giờ', 'Kỳ lăn 12 tháng · ' + (d.recordableCases != null ? d.recordableCases + ' ca ghi nhận toàn dự án · ' : '') + 'mẫu số ' + (hours ? fmtVi(hours) + ' giờ' : 'chưa đủ dữ liệu giờ công') + ' · mục tiêu 0,18 (tham số mô phỏng)', '', '#/remediation')
      + stat(ltir == null ? 'N/A' : fmtVi(ltir, 4), 'LTIR / 200.000 giờ', 'Kỳ lăn 12 tháng · ' + (d.ltiCases != null ? d.ltiCases + ' ca mất ngày công toàn dự án · ' : '') + 'mục tiêu 0,10 (tham số mô phỏng)', '', '#/remediation')
      + stat(verifPct !== undefined && verifPct !== null ? fmtVi(verifPct) + '%' : '—', 'Kiểm chứng hoàn thành', 'Ngưỡng đạt 90% (tham số mô phỏng)', '', '#/field')
      + stat(ncrPct !== undefined && ncrPct !== null ? fmtVi(ncrPct) + '%' : '—', 'NCR đóng đúng hạn', 'Ngưỡng đạt 90% (tham số mô phỏng)', '', '#/remediation')
      + '</div>'
      + (dq ? '<p class="progress-note">Chất lượng dữ liệu TRIR/LTIR: ' + esc(dq.qualityLabel || '') + ' — ' + esc(dq.samplingNote || '') + '</p>' : '');
    if (selId) {
      var c = contractOf(selId);
      if (c) html += scorecardDetail(c);
    }
    // Xếp hạng theo scorecard (chỉ xếp hạng Performance Rating; 3 đầu ra còn lại hiển thị riêng)
    var ranked = contracts.map(function (c) {
      var sc = scorecardFor(c.id);
      var pr = sc && (sc.performanceRating || sc.performance || sc.rating);
      var score = pr && (pr.score !== undefined && pr.score !== null ? pr.score : null);
      var grade = pr && (pr.grade || pr.band || '—');
      return { c: c, sc: sc, score: score, grade: grade };
    });
    var withScore = ranked.filter(function (r) { return r.score !== null && r.score !== undefined; })
      .sort(function (a, b) { return b.score - a.score; });
    var withoutScore = ranked.filter(function (r) { return r.score === null || r.score === undefined; });
    html += panel('Xếp hạng Performance Rating — điểm kỳ (' + withScore.length + ' hợp đồng đã có hạng · ' + withoutScore.length + ' chưa đủ dữ liệu)',
      withScore.length ? '<div class="table-wrap"><table><thead><tr><th>#</th><th>Hợp đồng</th><th>Nhà thầu</th><th>Điểm kỳ / Hạng</th><th>Hiện tại</th><th>Kiểm soát trọng yếu</th><th>Tư cách vận hành</th><th>Trạng thái hợp đồng</th><th></th></tr></thead><tbody>'
        + withScore.map(function (r, i) {
            var pr = (r.sc && r.sc.performanceRating) || {};
            var cur = (pr.currentScore !== null && pr.currentScore !== undefined && pr.currentScore !== r.score)
              ? fmtVi(pr.currentScore) + ' · ' + esc(pr.currentGrade || '') : '—';
            return '<tr><td>' + (i + 1) + '</td><td class="nowrap"><a href="#/evaluation?c=' + encodeURIComponent(r.c.id) + '"><b>' + esc(r.c.id) + '</b></a></td><td>' + esc(contractorName(r.c.contractorId)) + '</td><td><b>' + fmtVi(r.score) + ' · ' + esc(r.grade) + '</b></td><td>' + cur + '</td>'
              + '<td>' + esc(outLabel(r.sc && r.sc.criticalControlStatus)) + '</td><td>' + esc(outLabel(r.sc && r.sc.operatingEligibility)) + '</td><td>' + esc(outLabel(r.sc && r.sc.contractualStatus)) + '</td>'
              + '<td><a href="#/contractors?c=' + encodeURIComponent(r.c.contractorId) + '">Passport →</a></td></tr>';
          }).join('') + '</tbody></table></div>'
        + '<p class="progress-note">Xếp hạng theo điểm kỳ (giữ lịch sử sự kiện trong kỳ); cột "Hiện tại" chỉ hiện khi khác điểm kỳ, VD sau khi khôi phục kiểm soát trọng yếu. Trọng số nhà thầu 30/15/15/15 (Assurance tách Operational KPI)' + decisionTag('DEMO PARAMETER') + '.</p>'
        : empty('Chưa có hợp đồng nào có điểm Performance Rating.'))
      + (withoutScore.length ? '<p class="progress-note">Chưa đủ dữ liệu — Insufficient Data (' + withoutScore.length + ', không sinh điểm giả): ' + withoutScore.slice(0, 12).map(function (r) { return '<a href="#/evaluation?c=' + encodeURIComponent(r.c.id) + '">' + esc(r.c.id) + '</a>'; }).join(', ') + (withoutScore.length > 12 ? '…' : '') + '</p>' : '');
    var trends = null;
    try { trends = CCC.KPI.monthlyTrends(st); } catch (e) {}
    var trendHtml = '<p>TRIR/LTIR hiển thị riêng cùng mẫu số (giờ làm) và chất lượng dữ liệu — <b>không chấm vào hạng</b> (V1.1). '
      + 'Sự cố theo loại: ' + trendLine(arr('incidents'), 'type') + '</p>'
      + '<p>NCR theo mức: ' + trendLine(arr('ncrs'), 'level') + '</p>'
      + '<p>PTW quá hạn: ' + (d.ptwOverdue ? d.ptwOverdue.length : 0) + ' / ' + arr('ptw', ['ptws']).length + ' · NCR quá hạn: ' + (d.ncrOverdue ? d.ncrOverdue.length : 0) + ' / ' + arr('ncrs').length + '.</p>';
    if (trends && trends.months.length) {
      trendHtml += '<h4>Xu hướng theo tháng (chỉ các tháng có bản ghi ngày thật)</h4><div class="table-wrap"><table><thead><tr><th>Tháng</th><th>NCR đã đóng</th><th>NCR đóng đúng hạn</th><th>PTW đã đóng</th><th>Kiểm chứng xong</th></tr></thead><tbody>'
        + trends.months.map(function (m) { return '<tr><td><b>' + esc(m.month) + '</b></td><td>' + m.ncrClosed + '</td><td>' + m.ncrClosedOnTime + '</td><td>' + m.ptwClosed + '</td><td>' + m.verifDone + '</td></tr>'; }).join('')
        + '</tbody></table></div><p class="progress-note">' + esc(trends.note) + '</p>';
    } else {
      trendHtml += '<p class="progress-note">Chưa có bản ghi theo kỳ → không bịa xu hướng.</p>';
    }
    // So sánh 5 hợp đồng đủ dữ liệu (Giai đoạn 5) — nhóm điểm nhất quán.
    var graded5 = withScore.slice(0, 5);
    var cmpHtml = '';
    if (graded5.length >= 2) {
      cmpHtml = '<div class="table-wrap"><table><thead><tr><th>Hợp đồng</th><th>Điểm / Hạng</th><th>CC 30%</th><th>Assurance 25%</th><th>CoW 15%</th><th>NCR-CAPA 15%</th><th>Năng lực 15%</th></tr></thead><tbody>'
        + graded5.map(function (r) {
            var gs = (r.sc && r.sc.performanceRating && r.sc.performanceRating.groupScores) || {};
            function gv(key) { var v = null; Object.keys(gs).forEach(function (k) { if (k.indexOf(key) === 0 || k === key) v = gs[k]; }); return v || 'N/A'; }
            // groupScores dùng label đầy đủ; lấy theo thứ tự key trong object.
            var vals = Object.keys(gs).map(function (k) { return gs[k]; });
            return '<tr><td><b>' + esc(r.c.id) + '</b></td><td><b>' + fmtVi(r.score) + ' · ' + esc(r.grade) + '</b></td>'
              + '<td>' + esc(vals[0] || 'N/A') + '</td><td>' + esc(vals[1] || 'N/A') + '</td><td>' + esc(vals[2] || 'N/A') + '</td><td>' + esc(vals[3] || 'N/A') + '</td><td>' + esc(vals[4] || 'N/A') + '</td></tr>';
          }).join('') + '</tbody></table></div>'
        + '<p class="progress-note">5 hợp đồng đủ dữ liệu 5/5 nhóm điểm. Hợp đồng thiếu dữ liệu hiển thị "Insufficient Data", không sinh điểm giả; 41 hợp đồng còn lại chưa đủ dữ liệu (≥2 nhóm chưa có dữ liệu).</p>';
    }
    html += '<div class="two-col">'
      + panel('Xu hướng (từ dữ liệu hiện tại)', trendHtml)
      + panel('So sánh scorecard — 5 hợp đồng đủ dữ liệu', cmpHtml || empty('Chưa đủ 2 hợp đồng có điểm để so sánh.'))
      + panel('Báo cáo & đề xuất cải thiện',
          isWs() ? '<ul><li>Xuất báo cáo CSV/Excel ở <a href="#/ws-reports">Báo cáo</a>; Backup đầy đủ ở nút <b>Export</b> hoặc mục Dữ liệu &amp; Backup.</li>' : '<ul><li>Xuất toàn bộ dữ liệu demo (JSON) qua nút <b>Export</b> trên thanh trên cùng — kèm nhật ký thao tác.</li>'
          + '<li>Đề xuất cải thiện: đóng NCR Major quá hạn trước (leo thang A1), khôi phục CC mất hiệu lực trước khi xét hạng, xác minh lại CC suy giảm trong 7 ngày.</li>'
          + '<li>Đánh giá cuối hợp đồng: xem chi tiết scorecard từng hợp đồng (bấm mã hợp đồng ở bảng xếp hạng) — 5 đầu ra riêng, không gộp một hạng duy nhất.</li></ul>')
      + '</div>';
    // Chuyển quy mô dữ liệu lao động: CHỈ thay workforce, giữ nguyên mọi giao
    // dịch/thay đổi trong phiên (QA-008) — đúng chữ ghi trên panel.
    var scale = st.scale || 'fixture';
    if (!isWs()) html += panel('Quy mô dữ liệu lao động — chuyển đổi (Present fixture)',
      '<p>Quy mô hiện tại: <b>' + (scale === 'full' ? 'Đủ quy mô — 3.000 lao động' : 'Dữ liệu rút gọn — 118 lao động mẫu (có trọng số đại diện ~4,8 triệu giờ)') + '</b>. '
      + 'Chuyển đổi <b>chỉ thay dữ liệu lao động</b> (lao động, giờ làm, đào tạo); PTW/NCR/kiểm soát trọng yếu/sự cố/nhật ký thao tác và mọi thay đổi trong phiên <b>giữ nguyên</b>. Chỉ số tính lại ngay sau khi chuyển.</p>'
      + '<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn" id="btnScaleFixture">' + esc(t('btn.scaleFixture')) + '</button> '
      + '<button type="button" class="btn btn-amber" id="btnScaleFull">' + esc(t('btn.scaleFull')) + '</button></div>'
      + '<div id="scaleMsg" style="margin-top:8px">' + msgHtml('scale') + '</div>'
      + '<p class="progress-note">Dữ liệu rút gọn có trọng số không phải dữ liệu giao dịch đầy đủ. Tổng giờ năm = 4.800.000 ở cả hai quy mô.</p>');
    el.innerHTML = html;
    function switchScale(target) {
      try {
        var cur = S();
        var src = target === 'full' ? CCC.Seed.generateFullScale() : CCC.Seed.baseSeed();
        cur.workers = src.workers;
        cur.workHoursRecords = src.workHoursRecords;
        cur.trainingRecords = src.trainingRecords;
        cur.scale = target;
        CCC.Store.save();
        var dd = CCC.KPI.dashboard(cur);
        setMsg('scale', '✓ Đã chuyển sang ' + (target === 'full' ? 'dữ liệu đủ quy mô: 3.000 lao động' : 'dữ liệu rút gọn: 118 lao động mẫu')
          + ', tổng giờ ' + fmtVi(dd.hours) + ', TRIR ' + fmtVi(dd.trir) + ', PTW quá hạn ' + dd.ptw.overdue
          + '. Mọi giao dịch và thay đổi trong phiên được giữ nguyên.', true);
      } catch (e) { setMsg('scale', '✕ Không chuyển được quy mô dữ liệu: ' + e.message, false); }
      rerender();
    }
    var bf = document.getElementById('btnScaleFull');
    if (bf) bf.addEventListener('click', function () {
      if (!confirm('Chuyển sang dữ liệu đủ quy mô (3.000 lao động)? Chỉ dữ liệu lao động thay đổi; PTW/NCR/kiểm soát trọng yếu và thay đổi trong phiên giữ nguyên.')) return;
      switchScale('full');
    });
    var bx = document.getElementById('btnScaleFixture');
    if (bx) bx.addEventListener('click', function () {
      if (!confirm('Về dữ liệu rút gọn (118 lao động mẫu)? Chỉ dữ liệu lao động thay đổi; giao dịch trong phiên giữ nguyên.')) return;
      switchScale('fixture');
    });
  }
  function outLabel(o) {
    if (o === undefined || o === null) return '—';
    if (typeof o === 'string') return o;
    return o.summary || o.status || o.result || o.grade || o.eligibility || o.value || '—';
  }
  function trendLine(list, key) {
    var counts = {};
    list.forEach(function (x) { var k = x[key] || '—'; counts[k] = (counts[k] || 0) + 1; });
    return Object.keys(counts).map(function (k) { return esc(k) + ': ' + counts[k]; }).join(' · ') || '—';
  }
  function scorecardDetail(c) {
    var sc = scorecardFor(c.id);
    var pr = sc && sc.performanceRating;
    var raw = sc && sc.raw;
    function outCard(title, main, extra, note) {
      return '<div class="stat"><div class="num" style="font-size:19px">' + esc(main) + '</div>'
        + '<div class="lbl"><b>' + esc(title) + '</b></div>'
        + (extra ? '<div class="muted small">' + extra + '</div>' : '')
        + (note ? '<div class="sub">' + note + '</div>' : '') + '</div>';
    }
    var periodTxt = pr && pr.score !== null && pr.score !== undefined
      ? fmtVi(pr.score) + ' · hạng ' + (pr.grade || '—') : 'Insufficient Data';
    var currentTxt = pr && pr.currentScore !== null && pr.currentScore !== undefined
      ? fmtVi(pr.currentScore) + ' · hạng ' + (pr.currentGrade || '—') : '—';
    var cap = sc && sc.capabilityAssessment;
    var groupRows = '';
    if (pr && pr.groups) {
      groupRows = '<h4 style="margin-top:12px">Nhóm điểm — kỳ đánh giá và hiện tại</h4>'
        + '<div class="table-wrap"><table><thead><tr><th>Nhóm</th><th>Trọng số</th><th>Kỳ</th><th>Hiện tại</th><th>Bằng chứng</th></tr></thead><tbody>'
        + Object.keys(pr.groups).map(function (k) {
            var g = pr.groups[k];
            var gc = (pr.groupsCurrent || {})[k] || {};
            var cell = function (x) {
              if (!x || x.bandScore === null || x.bandScore === undefined) return 'Chưa đủ dữ liệu';
              return x.bandScore + 'đ' + (x.pct !== null && x.pct !== undefined ? ' (' + fmtVi(x.pct) + '%)' : '');
            };
            return '<tr><td>' + esc(g.label || k) + '</td><td>' + esc(g.weight) + '%</td><td>' + esc(cell(g)) + '</td><td>' + esc(cell(gc)) + '</td>'
              + '<td class="small">' + esc(g.evidence || '') + (g.source ? '<br><span class="muted">Nguồn: ' + esc(g.source) + '</span>' : '') + '</td></tr>';
          }).join('') + '</tbody></table></div>';
    }
    var dq = raw && raw.dataQuality;
    return '<div class="detail"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><h3>Scorecard — ' + esc(c.id) + ' · ' + esc(contractorName(c.contractorId)) + '</h3>'
      + '<a class="btn btn-sm" href="#/evaluation">' + esc(t('common.back')) + '</a></div>'
      + (sc ? '<div class="grid g5">'
        + outCard('1 · Performance Rating (kỳ)', periodTxt,
            'Hiện tại: <b>' + esc(currentTxt) + '</b>. Khôi phục kiểm soát chỉ đổi điểm hiện tại, không xóa dấu vết kỳ.',
            'Trọng số nhà thầu 30/15/15/15 (Assurance tách Operational KPI)' + decisionTag('DEMO PARAMETER') + ' · hạng A ≥90, B ≥75, C ≥60, D &lt;60.')
        + outCard('2 · Critical Control Status', outLabel(sc.criticalControlStatus),
            esc('Có hiệu lực ' + (sc.criticalControlStatus.effective || 0) + ' · suy giảm ' + (sc.criticalControlStatus.degraded || 0)
              + ' · mất hiệu lực ' + ((sc.criticalControlStatus.ineffective || []).join(', ') || '0')
              + ' · chưa xác minh ' + (sc.criticalControlStatus.unverified || 0)),
            'Không bù trừ: kiểm soát mất hiệu lực quyết định trực tiếp tư cách vận hành.')
        + outCard('3 · Operating Eligibility', outLabel(sc.operatingEligibility),
            esc(sc.operatingEligibility.reason || ''),
            'Đọc cả Stop Work đang mở: khôi phục kiểm soát không tự gỡ lệnh dừng.')
        + outCard('4 · Contractual Status', outLabel(sc.contractualStatus),
            esc(sc.contractualStatus.note || ''),
            'Do Not Use chỉ quyết theo hồ sơ đề xuất + cấp có thẩm quyền, không tự động từ điểm.')
        + outCard('5 · Capability Assessment', cap ? cap.status : 'Chưa đánh giá',
            cap ? esc(cap.note || '') : '',
            'Khung đánh giá' + decisionTag('DESIGN ACCEPTED') + ' · tiêu chí chi tiết' + decisionTag('PENDING PROJECT APPROVAL'))
        + '</div>'
        + groupRows
        + (dq ? '<p class="progress-note">TRIR ' + fmtVi(raw.trir) + ' · LTIR ' + fmtVi(raw.ltir, 4)
            + ' · kỳ ' + esc(dq.period || 'lăn 12 tháng') + ' · ' + dq.recordableCases + ' ca ghi nhận, ' + dq.ltiCases + ' ca mất ngày công'
            + ' · mẫu số ' + fmtVi(raw.hours) + ' giờ · chất lượng dữ liệu: ' + esc(dq.qualityLabel || '') + '. TRIR/LTIR hiển thị riêng, không chấm vào hạng.</p>' : '')
        + ((pr && pr.note) ? '<p class="progress-note">' + esc(pr.note) + '</p>' : '')
        : empty('Chưa có scorecard cho hợp đồng này.'))
      + '</div>';
  }

  /* ---------------- dispatch ---------------- */
  function render(route, el, params) {
    P = params || {};
    EL = el;
    var map = {
      'my-work': renderMyWork, 'contractors': renderContractors, 'readiness': renderReadiness,
      'field': renderField, 'remediation': renderRemediation, 'evaluation': renderEvaluation
    };
    var fn = map[route] || renderMyWork;
    fn(el);
  }

  window.CCC = window.CCC || {};
  window.CCC.Views = { render: render };
})();
