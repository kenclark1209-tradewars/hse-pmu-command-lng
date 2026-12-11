/* CCC.Views — 6 route nghiệp vụ. Mọi số liệu lấy từ CCC.KPI / state hiện tại,
   không hard-code số trang trí. Trạng thái chuẩn hóa không dấu để tô chip. */
(function () {
  'use strict';
  var P = {};          // params của route hiện tại
  var EL = null;       // vùng #view
  var UI = { tab: {} }; // tab đang mở theo route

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
    var s = norm(c.status || '');
    return /hieu luc/.test(s) && !/mat|het|suy|chua|cho/.test(s);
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
  // Kiểm chứng: seed thật dùng verificationChecks (plannedDate/completedDate),
  // stub dùng verifications (dueDate). Chuẩn hóa qua 2 helper này.
  function verifList() { return arr('verificationChecks', ['verifications']); }
  function verifDue(v) { return v.dueDate || v.plannedDate || v.date || null; }
  function verifDone(v) { return /da hoan thanh|hoan thanh|dong/.test(norm(v.status || '')); }
  function arr(key, aliases) {
    var st = S();
    var keys = [key].concat(aliases || []);
    for (var i = 0; i < keys.length; i++) {
      if (st[keys[i]] && st[keys[i]].slice) return st[keys[i]];
    }
    return [];
  }
  function t(k) { return (window.CCC && CCC.I18N) ? CCC.I18N.t(k) : k; }
  function now() { return new Date(); }
  function dstr(v) {
    if (!v) return '—';
    var d = (v instanceof Date) ? v : new Date(v);
    if (isNaN(d)) return String(v);
    return d.toISOString().slice(0, 10);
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
  function chip(status) {
    var s = norm(status);
    var cls = 'grey', label = status || '—';
    if (/mat hieu luc|het hieu luc|qua han|tam dinh chi|tu choi|chua du|khong dat|dang dung|nguy hiem|major|nghi[em]m trong/.test(s)) cls = 'red';
    else if (/dat co dieu kien|suy giam/.test(s)) cls = 'yellow';
    else if (/dat|hieu luc|da dong|^dong$|hoan thanh|du dieu kien|da phe duyet|da cap|da go|tot/.test(s) && !/chua|cho |dang |mo\b|het/.test(s)) cls = 'green';
    else if (/cho |dang khac phuc|dang dieu tra|mo\b|dang danh gia/.test(s)) cls = 'yellow';
    else if (/dang thuc hien|dang huy dong|dang thi cong|da trao thau/.test(s)) cls = 'blue';
    else if (/suy giam|can chu y/.test(s)) cls = 'yellow';
    return '<span class="chip ' + cls + '">' + esc(label) + '</span>';
  }
  function stat(num, lbl, sub, tone) {
    return '<div class="stat ' + (tone || '') + '"><div class="num">' + esc(num) + '</div>'
      + '<div class="lbl">' + esc(lbl) + '</div>' + (sub ? '<div class="sub">' + esc(sub) + '</div>' : '') + '</div>';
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
  function dash() {
    var st = S();
    var ref = st.kpisReference || {};
    var lead = ref.leading || {};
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
            stopWorksActive: raw.stopWorksOpen ? raw.stopWorksOpen.length : sws.filter(isOpen).length,
            ccIneffective: ccs.filter(function (c) { return /mat hieu luc/.test(norm(c.status)); }),
            ccDegraded: ccs.filter(function (c) { return /suy giam/.test(norm(c.status)); }),
            ccEffective: ccs.filter(ccEffective),
            trir: raw.trir, ltir: raw.ltir, totalHoursYTD: raw.hours,
            verificationPct: lead.verificationCompletedPct,
            ncrClosedOnTimePct: lead.ncrClosedOnTimePct,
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
      incidentsOpen: incs2.filter(isOpen).length, stopWorksActive: sws2.filter(isOpen).length,
      ccIneffective: ccs2.filter(function (c) { return /mat hieu luc/.test(norm(c.status)); }),
      ccDegraded: ccs2.filter(function (c) { return /suy giam/.test(norm(c.status)); }),
      ccEffective: ccs2.filter(ccEffective),
      verificationPct: lead.verificationCompletedPct, ncrClosedOnTimePct: lead.ncrClosedOnTimePct,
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
          + (g.pct !== null && g.pct !== undefined ? ' (' + g.pct + '%)' : '')
          + (g.numerator !== null && g.numerator !== undefined ? ' · ' + g.numerator + '/' + g.denominator : '');
      });
      var cc = raw.criticalControlStatus || {};
      var el = raw.operatingEligibility || {};
      var cs = raw.contractualStatus || {};
      return {
        performanceRating: { grade: pr.grade, score: pr.score, status: pr.status, note: pr.note || '', groupScores: gs,
          weights: raw.weights || null },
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
    } catch (e) { return { ok: false, reason: 'Lỗi Rules: ' + e.message }; }
    return { ok: false, reason: 'CCC.Rules.' + fnName + ' chưa được bàn giao (worker dữ liệu).' };
  }

  /* Lọc bảng phía client (giữ focus ô tìm kiếm, không re-render). */
  function wireFilter(inputId, selectId, tableId) {
    var inp = document.getElementById(inputId), sel = document.getElementById(selectId), tb = document.getElementById(tableId);
    if (!inp || !tb) return;
    var apply = function () {
      var q = norm(inp.value), sv = sel ? norm(sel.value) : '';
      tb.querySelectorAll('tbody tr').forEach(function (tr) {
        var hitQ = !q || norm(tr.textContent).indexOf(q) !== -1;
        var hitS = !sv || norm(tr.getAttribute('data-status') || '').indexOf(sv) !== -1;
        tr.style.display = (hitQ && hitS) ? '' : 'none';
      });
    };
    inp.addEventListener('input', apply);
    if (sel) sel.addEventListener('change', apply);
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
          return '<option value="' + esc(o) + '">' + esc(o) + '</option>';
        }).join('') + '</select>';
      } else if (f.type === 'textarea') {
        input = '<textarea name="' + f.name + '" rows="3"></textarea>';
      } else {
        input = '<input name="' + f.name + '" type="' + (f.type || 'text') + '" value="' + esc(f.value || '') + '">';
      }
      return '<div class="' + (f.full ? 'full' : '') + '"><label>' + esc(f.label) + '</label>' + input + '</div>';
    }).join('');
    root.innerHTML = '<div class="modal-back" id="modalBack"><div class="modal" role="dialog" aria-label="' + esc(title) + '">'
      + '<h3>' + esc(title) + '</h3><form id="modalForm"><div class="form-grid">' + fhtml + '</div>'
      + '<div class="modal-actions"><button type="button" class="btn" id="modalCancel">' + esc(t('common.cancel')) + '</button>'
      + '<button type="submit" class="btn btn-amber">' + esc(t('common.save')) + '</button></div></form></div></div>';
    document.getElementById('modalCancel').addEventListener('click', function () { root.innerHTML = ''; });
    document.getElementById('modalBack').addEventListener('click', function (e) { if (e.target.id === 'modalBack') root.innerHTML = ''; });
    document.getElementById('modalForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var data = {};
      new FormData(e.target).forEach(function (v, k) { data[k] = v; });
      root.innerHTML = '';
      onSave(data);
    });
  }
  function addRecord(key, aliases, obj, action) {
    var st = S();
    var target = null;
    [key].concat(aliases || []).forEach(function (k) { if (!target && st[k] && st[k].slice) target = st[k]; });
    if (!target) { st[key] = []; target = st[key]; }
    target.unshift(obj);
    saveState(action || (key + '.create'), { id: obj.id });
    rerender();
  }

  /* ================= (1) MY WORK — dashboard Trưởng ban ================= */
  function renderMyWork(el) {
    var st = S(), d = dash(), role = currentRole();
    var decisions = [];
    (d.ccIneffective || []).forEach(function (c) {
      decisions.push({ sev: 'red', title: 'Kiểm soát trọng yếu MẤT HIỆU LỰC: ' + (c.name || c.id), meta: (c.contractor || '') + ' · ' + (c.zone || '') + ' · xác minh lần cuối ' + dstr(c.lastVerified || c.verifiedAt), link: '#/field?cc=' + encodeURIComponent(c.id) });
    });
    (d.ptwOverdue || []).forEach(function (p) {
      decisions.push({ sev: 'red', title: 'PTW quá hạn: ' + (p.id || ''), meta: (p.contractor || '') + ' · ' + (p.zone || '') + ' · ' + (p.type || '') + ' · hết hạn ' + dstr(p.expiry || p.expiryDate), link: '#/field?ptw=' + encodeURIComponent(p.id) });
    });
    (d.ncrOverdue || []).forEach(function (n) {
      decisions.push({ sev: 'red', title: 'NCR quá hạn' + (/major/i.test(String(n.level || '')) ? ' MAJOR' : '') + ': ' + (n.title || n.id), meta: (n.contractor || '') + ' · hạn ' + dstr(n.dueDate), link: '#/remediation?ncr=' + encodeURIComponent(n.id) });
    });
    arr('stopWorks').filter(isOpen).forEach(function (s) {
      decisions.push({ sev: 'red', title: 'Stop Work đang dừng: ' + (s.reason || s.id), meta: (s.contractor || '') + ' · ' + (s.zone || '') + ' · do ' + (s.issuedBy || '') + ' · ' + dstr(s.issuedAt), link: '#/remediation?sw=' + encodeURIComponent(s.id) });
    });
    (d.ccDegraded || []).forEach(function (c) {
      decisions.push({ sev: 'yellow', title: 'Kiểm soát SUY GIẢM (không làm ngoại lệ cho điều kiện an toàn bắt buộc): ' + (c.name || c.id), meta: (c.contractor || '') + ' · ' + (c.zone || ''), link: '#/field?cc=' + encodeURIComponent(c.id) });
    });
    arr('contracts').filter(function (c) { return /chua du|tu choi/i.test(norm(c.stageGateState || c.gateState || '')); }).forEach(function (c) {
      decisions.push({ sev: 'yellow', title: 'Hợp đồng chưa đủ điều kiện Stage-Gate: ' + c.id, meta: contractorName(c.contractorId) + ' · ' + (c.stageGateState || ''), link: '#/readiness?c=' + encodeURIComponent(c.id) });
    });
    arr('incidents').filter(isOpen).forEach(function (i) {
      decisions.push({ sev: 'yellow', title: 'Sự cố đang xử lý (' + (i.type || '') + '): ' + (i.description || i.id), meta: (i.contractor || '') + ' · ' + dstr(i.date), link: '#/remediation?inc=' + encodeURIComponent(i.id) });
    });

    // Lịch kiểm chứng sắp tới: verifications + NCR hạn + PTW hết hạn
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
    upcoming = upcoming.filter(function (u) { return u.date; })
      .sort(function (a, b) { return new Date(a.date) - new Date(b.date); }).slice(0, 10);

    // Workload B1/B2/B3/A10 — tham số từ file 12-phan-tich-workload.md (V1.1).
    // Năng lực kế hoạch 32 giờ/tuần/người (ASSUMPTION từ v4-review §2: tuần 40h
    // trừ 8h đệm); nhóm hiện trường 3 người = 96 giờ/tuần. Ngưỡng đọc: ≤75%
    // thoải mái; 76–90% cao nhưng chấp nhận được với 8h đệm; 91–100% sát trần;
    // >100% quá tải. Số giờ "trước/sau công cụ" là ASSUMPTION (chưa đo thực tế,
    // đo lại sau 3 tháng vận hành) — cột "mục mở hiện tại" mới tính từ state.
    var zoneOf = { B1: ['Z2', 'Z4'], B2: ['Z3', 'Z4'], B3: ['Z1'] };
    function zoneLoad(code) {
      var zs = zoneOf[code] || [];
      var n = 0;
      arr('ptw', ['ptws']).filter(isOpen).forEach(function (p) { if (zs.indexOf(p.zone) !== -1) n++; });
      arr('ncrs').filter(isOpen).forEach(function (x) { if (zs.indexOf(x.zone) !== -1) n++; });
      arr('stopWorks').filter(isOpen).forEach(function (x) { if (zs.indexOf(x.zone) !== -1) n++; });
      arr('incidents').filter(isOpen).forEach(function (x) { if (zs.indexOf(x.zone) !== -1) n++; });
      return n;
    }
    // file 12 §2–§4 (V1.1): giờ/tuần trước → sau công cụ; % = giờ ÷ năng lực.
    var WL = [
      { code: 'B1/B2/B3', name: 'Nhóm hiện trường (3 người, 96h/tuần)', before: 95.25, after: 90.25, cap: 96,
        note: 'Trước 99,2% → sau ~94%. Công cụ chỉ cắt 5h giấy tờ; 74,25h kiểm chứng + tuần tra thực địa KHÔNG giảm được — đừng trình bày công cụ như lời giải cho quá tải hiện trường (file 12 §4.7).' },
      { code: 'A10', name: 'Hồ sơ & Dữ liệu (32h/tuần)', before: 31, after: 17.5, cap: 32,
        note: 'Trước 97% → sau 55%. Giảm nhiều nhất vì tải A10 gần như toàn bộ là xử lý giao dịch — đúng việc phần mềm làm thay được.' }
    ];
    var wlHtml = '<div class="table-wrap"><table style="min-width:560px"><thead><tr><th>Vai trò</th><th>Trước công cụ</th><th>Sau công cụ</th><th>Mục mở hiện tại (state)</th></tr></thead><tbody>'
      + WL.map(function (w) {
          var pctB = Math.round(w.before / w.cap * 100), pctA = Math.round(w.after / w.cap * 100);
          var clsA = pctA > 100 ? 'red' : (pctA >= 91 ? 'yellow' : 'green');
          var openTxt = (w.code === 'A10')
            ? (verifList().filter(function (v) { return !verifDone(v); }).length + arr('tasks').filter(isOpen).length) + ' mục'
            : (zoneLoad('B1') + zoneLoad('B2') + zoneLoad('B3')) + ' mục (B1 ' + zoneLoad('B1') + ' · B2 ' + zoneLoad('B2') + ' · B3 ' + zoneLoad('B3') + ')';
          return '<tr><td><b>' + w.code + '</b><br><span class="muted small">' + esc(w.name) + '</span></td>'
            + '<td><b>' + w.before + 'h</b> · ' + pctB + '%</td>'
            + '<td><span class="chip ' + clsA + '">' + w.after + 'h · ' + pctA + '%</span></td>'
            + '<td>' + openTxt + '</td></tr>'
            + '<tr><td colspan="4" class="muted small">' + esc(w.note) + '</td></tr>';
        }).join('') + '</tbody></table></div>'
      + '<p class="progress-note">Năng lực 32h/tuần/người + ngưỡng 75/90/100% là ASSUMPTION kế thừa v4-review (file 12 §1.2). '
      + 'Stress test sau công cụ (file 12 §5): 1 người hiện trường nghỉ phép → 141% (trước 148,8%); 1 nghỉ + 1 xử lý sự cố → 282% — vẫn vỡ, vì công cụ không tạo thêm người chứng kiến. '
      + 'A10 ở 100 giao dịch/tuần (mô hình §7.4, p=0,90): 27,67h → 86% — trong dải cảnh báo sớm Q14 (27,2–28,8h), chưa quá tải. '
      + 'A6 baseline 24h (cộng dòng liệt kê) / 27h (tổng v4-review — X6 báo cáo cả hai; 3h chênh chưa giải trình).</p>';

    var kpis = (d.kpis || d.leading || null);
    var html = head('Việc của tôi — Dashboard Trưởng ban',
      'Vai trò đang mô phỏng: ' + role + ' · ' + t('common.simTag') + ' Quyết định trước, số liệu tính lại từ state hiện tại.',
      '<a class="btn btn-amber" href="#/present">▶ ' + esc(t('app.present').replace('▶ ', '')) + '</a>')
      + ((d.alerts && d.alerts.length) ? '<div class="callout red"><p><b>Cảnh báo từ KPI (' + d.alerts.length + '):</b> '
        + d.alerts.map(function (a) { return esc(a.message || a.code); }).join('<br>') + '</p></div>' : '')
      + '<div class="grid g5">'
      + stat(d.totalContractors, 'Nhà thầu pháp nhân', d.totalContracts + ' hợp đồng')
      + stat(d.ptwOpen, 'PTW đang mở', (d.ptwOverdue ? d.ptwOverdue.length : 0) + ' quá hạn', (d.ptwOverdue && d.ptwOverdue.length) ? 'alert' : '')
      + stat(d.ncrOpen, 'NCR đang mở', (d.ncrOverdue ? d.ncrOverdue.length : 0) + ' quá hạn', (d.ncrOverdue && d.ncrOverdue.length) ? 'alert' : '')
      + stat(d.incidentsOpen, 'Sự cố đang xử lý', d.stopWorksActive + ' Stop Work đang dừng', d.stopWorksActive ? 'warn' : '')
      + stat((d.ccIneffective || []).length, 'CC mất hiệu lực', (d.ccDegraded || []).length + ' suy giảm', (d.ccIneffective || []).length ? 'alert' : 'good')
      + '</div>'
      + panel('Việc cần quyết định (' + decisions.length + ')', decisions.length
        ? '<ul class="timeline">' + decisions.slice(0, 12).map(function (x) {
            return '<li><span class="dot ' + x.sev + '"></span><div><a href="' + x.link + '">' + esc(x.title) + '</a><div class="muted small">' + esc(x.meta) + '</div></div></li>';
          }).join('') + '</ul>'
        : empty('Không còn việc cần quyết định — mọi chỉ số đang trong ngưỡng.'),
        decisions.length ? '<span class="chip red">' + decisions.filter(function (x) { return x.sev === 'red'; }).length + ' gấp</span>' : '')
      + '<div class="two-col">'
      + panel('Lịch kiểm chứng & hạn sắp tới', upcoming.length
          ? '<ul class="timeline">' + upcoming.map(function (u) {
              return '<li><span class="dot ' + u.sev + '"></span><span class="when">' + esc(dstr(u.date)) + '</span><div>' + esc(u.label) + '<div class="muted small">' + esc(u.meta) + '</div></div></li>';
            }).join('') + '</ul>'
          : empty('Chưa có lịch kiểm chứng trong seed.'))
      + panel('Workload — B1 / B2 / B3 / A10 (file 12, V1.1)', wlHtml)
      + '</div>'
      + panel('Phân công & backup (V4-A)',
          '<div class="table-wrap"><table><thead><tr><th>Mã</th><th>Vai trò</th><th>Người phụ trách</th><th>Backup / báo cáo</th></tr></thead><tbody>'
          + [['A1', 'Trưởng ban HSSE', 'Nguyễn Bá Thắng', '—'],
             ['A2', 'Phó Trưởng ban', '—', 'Backup: B1'],
             ['B1', 'Trưởng khu LNG', '—', 'Phó cho A2'],
             ['B2', 'Trưởng khu Nhà máy điện', '—', '—'],
             ['B3', 'Trưởng khu Biển', '—', '—'],
             ['A10', 'Hồ sơ & Dữ liệu', '—', '—'],
             ['SEC', 'Security Coordinator (ngoài biên chế)', '—', 'Báo cáo A1']]
            .map(function (r) { return '<tr><td><b>' + r[0] + '</b></td><td>' + esc(r[1]) + '</td><td>' + esc(r[2]) + '</td><td>' + esc(r[3]) + '</td></tr>'; }).join('')
          + '</tbody></table></div><p class="progress-note">Tên nhân sự (trừ A1) là giả định trong seed V1.1 — xem hồ sơ nhân sự ở nhóm Sẵn sàng.</p>');
    el.innerHTML = html;
  }

  /* ================= (2) CONTRACTORS — Passport 360° ================= */
  function renderContractors(el) {
    var list = arr('contractors');
    var selId = P.c || P.contractor || '';
    var sel = selId ? list.find(function (x) { return x.id === selId; }) : null;
    var html = head('Nhà thầu — Passport 360°',
      'Pháp nhân, hợp đồng, nhà thầu phụ, năng lực, lịch sử vi phạm, hồ sơ, nghĩa vụ hợp đồng. Bấm một nhà thầu để xem chi tiết.',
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
      var grade = sc && sc.performanceRating ? (sc.performanceRating.grade || '—') : '—';
      return '<tr data-status="' + esc(c.type || '') + '"><td class="nowrap"><a href="#/contractors?c=' + encodeURIComponent(c.id) + '"><b>' + esc(c.id) + '</b></a></td>'
        + '<td>' + esc(c.name || '') + '</td><td>' + esc(c.type || '') + '</td>'
        + '<td>' + cons.map(function (x) { return esc(x.id); }).join('<br>') + '</td>'
        + '<td>' + rels.length + ' quan hệ thầu phụ</td>'
        + '<td>' + (pq ? chip(pq.status) + ' ' + esc(pq.score !== undefined ? pq.score : '') : '—') + '</td>'
        + '<td>' + ncr.filter(isOpen).length + ' mở / ' + ncr.length + '</td>'
        + '<td>' + inc.length + '</td><td>' + esc(grade) + '</td></tr>';
    }).join('');
    html += panel('Danh sách nhà thầu (' + list.length + ')',
      toolbar('qContractor', 'fContractorType', ['EPC', 'NTP'])
      + '<div class="table-wrap"><table id="tblContractor"><thead><tr><th>Mã</th><th>Tên pháp nhân</th><th>Loại</th><th>Hợp đồng</th><th>Thầu phụ</th><th>Tiền kiểm</th><th>NCR</th><th>Sự cố</th><th>Hạng</th></tr></thead><tbody>'
      + rows + '</tbody></table></div>');
    el.innerHTML = html;
    wireFilter('qContractor', 'fContractorType', 'tblContractor');
    var b = document.getElementById('btnAddContractor');
    if (b) b.addEventListener('click', function () {
      openForm('Thêm nhà thầu (mô phỏng)', [
        { name: 'id', label: 'Mã nhà thầu (VD: NTP-46)' },
        { name: 'name', label: 'Tên pháp nhân', full: true },
        { name: 'type', label: 'Loại', type: 'select', options: ['EPC', 'NTP'] },
        { name: 'contactName', label: 'Người liên hệ' },
        { name: 'contactEmail', label: 'Email liên hệ', type: 'email' }
      ], function (data) {
        if (!data.id) { alert('Cần nhập mã nhà thầu.'); return; }
        addRecord('contractors', [], { id: data.id, type: data.type, name: data.name, contactName: data.contactName, contactEmail: data.contactEmail, doNotUse: false }, 'contractor.create');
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
      + '<dt>Tiền kiểm</dt><dd>' + (pq ? chip(pq.status) + ' · điểm ' + esc(pq.score !== undefined ? pq.score : '—') : '—') + '</dd>'
      + '<dt>Do Not Use</dt><dd>' + (c.doNotUse ? '<span class="chip red">DO NOT USE</span>' : '<span class="chip green">Không</span>') + '</dd></dl>'
      + '<div class="tabs">'
      + '<button class="tab-btn active" data-dtab="contracts">Hợp đồng (' + cons.length + ')</button>'
      + '<button class="tab-btn" data-dtab="subs">Thầu phụ (' + rels.length + ')</button>'
      + '<button class="tab-btn" data-dtab="history">Lịch sử vi phạm (' + ncr.length + ' NCR · ' + inc.length + ' sự cố)</button>'
      + '<button class="tab-btn" data-dtab="cc">Kiểm soát trọng yếu (' + cc.length + ')</button>'
      + '</div>'
      + '<div id="dtab-contracts">' + (cons.length ? '<div class="table-wrap"><table><thead><tr><th>Hợp đồng</th><th>Gói / phạm vi</th><th>Khu vực</th><th>Vòng đời</th><th>Stage-Gate</th><th>Lao động cao điểm</th><th></th></tr></thead><tbody>'
        + cons.map(function (x) { return '<tr><td><b>' + esc(x.id) + '</b></td><td>' + esc(x.scope || x.package || '') + '</td><td>' + esc(x.zone || '') + '</td><td>' + chip(x.lifecycleState || '') + '</td><td>' + chip(x.stageGateState || x.gateState || '') + '</td><td>' + esc(x.headcountPeak !== undefined ? x.headcountPeak : '—') + '</td><td><a href="#/readiness?c=' + encodeURIComponent(x.id) + '">Sẵn sàng →</a> · <a href="#/evaluation?c=' + encodeURIComponent(x.id) + '">Scorecard →</a></td></tr>'; }).join('') + '</tbody></table></div>' : empty()) + '</div>'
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
          ['contracts', 'subs', 'history', 'cc'].forEach(function (k) {
            var pane = document.getElementById('dtab-' + k);
            if (pane) pane.hidden = (k !== btn.getAttribute('data-dtab'));
          });
        });
      });
    }, 0);
    return html;
  }

  /* ================= (3) READINESS — tiền kiểm, Stage-Gate G0–G7 ================= */
  var GATE_NAMES = { G0: 'G0 — Trao thầu / khởi động', G1: 'G1 — HSSE Plan & Policy', G2: 'G2 — SWMS / JSA', G3: 'G3 — Nhân sự & đào tạo', G4: 'G4 — Thiết bị & kiểm định', G5: 'G5 — Pre-mobilisation audit', G6: 'G6 — Readiness review', G7: 'G7 — Cho phép bắt đầu' };
  function renderReadiness(el) {
    var contracts = arr('contracts');
    var selId = P.c || '';
    var sel = selId ? contractOf(selId) : null;
    var html = head('Sẵn sàng — Tiền kiểm & Stage-Gate G0–G7',
      'Mỗi gate độc lập: trạng thái + hiệu lực + lịch sử riêng. Phân biệt rõ: “lập kế hoạch” được tạo ngay — “cho phép bắt đầu” chỉ khi gate đạt.');
    html += '<div class="callout"><p><b>Lập kế hoạch ≠ cho phép bắt đầu.</b> Gói công việc, SWMS, lịch nhân sự, lịch kiểm chứng được lập ngay từ khi trao thầu. '
      + 'Công việc chỉ được <b>bắt đầu</b> khi Stage-Gate đạt (G7) — gate nào chưa đạt thì phạm vi của gate đó dừng, không chờ toàn bộ.</p></div>';
    if (sel) html += readinessDetail(sel);
    var rows = contracts.map(function (c) {
      var gates = gatesFor(c.id);
      var passed = gates.filter(function (g) { return /^dat$/.test(norm(g.status || g.result || '')); }).length;
      var cond = gates.filter(function (g) { return /dat co dieu kien/.test(norm(g.status || g.result || '')); }).length;
      var cond = gates.filter(function (g) { return /dat co dieu kien/.test(norm(g.status || g.result || '')); }).length;
      var pq = arr('prequalifications', ['prequals']).find(function (p) { return p.contractId === c.id; });
      return '<tr data-status="' + esc(c.stageGateState || '') + '"><td class="nowrap"><a href="#/readiness?c=' + encodeURIComponent(c.id) + '"><b>' + esc(c.id) + '</b></a></td>'
        + '<td>' + esc(contractorName(c.contractorId)) + '</td><td>' + esc(c.zone || '') + '</td>'
        + '<td>' + chip(c.lifecycleState || '') + '</td><td>' + chip(c.stageGateState || c.gateState || '') + '</td>'
        + '<td>' + (pq ? chip(pq.status) : '—') + '</td><td>' + passed + '/' + gates.length + ' gate đạt' + (cond ? ' · ' + cond + ' có ĐK' : '') + '</td></tr>';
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
          return { id: g.id, code: code, name: GATE_NAMES[code] || g.type || g.name || '',
            status: g.status || g.result || '', assessedBy: g.assessedBy || '',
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
    var canStart = /du dieu kien/.test(norm(c.stageGateState || c.gateState || '')) && !/chua|khong/.test(norm(c.stageGateState || ''));
    var html = '<div class="detail"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap">'
      + '<h3>' + esc(c.id) + ' · ' + esc(contractorName(c.contractorId)) + '</h3>'
      + '<a class="btn btn-sm" href="#/readiness">' + esc(t('common.back')) + '</a></div>'
      + '<dl class="kv"><dt>Phạm vi</dt><dd>' + esc(c.scope || c.package || '—') + ' · ' + esc(c.zone || '') + '</dd>'
      + '<dt>Vòng đời</dt><dd>' + chip(c.lifecycleState || '') + '</dd>'
      + '<dt>Stage-Gate</dt><dd>' + chip(c.stageGateState || c.gateState || '') + '</dd>'
      + '<dt>Tiền kiểm</dt><dd>' + (pq ? chip(pq.status) + ' · điểm ' + esc(pq.score !== undefined ? pq.score : '—') : '—') + '</dd></dl>'
      + '<div class="callout ' + (canStart ? 'green' : 'red') + '"><p><b>' + (canStart ? 'ĐƯỢC PHÉP BẮT ĐẦU (G7 đạt).' : 'CHƯA ĐƯỢC PHÉP BẮT ĐẦU.') + '</b> '
      + (canStart ? 'Gate đạt — công việc trong phạm vi đã duyệt được bắt đầu.' : 'Chỉ được lập kế hoạch (gói việc, SWMS, lịch nhân sự). Muốn bắt đầu phải đóng đủ gate chưa đạt bên dưới.') + '</p></div>'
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
      + '<button class="btn btn-sm" id="btnAddWP">+ Thêm gói việc (lập kế hoạch)</button></div>'
      + '<div class="panel panel2"><h3>Điều kiện huy động / bắt đầu</h3><ul>'
      + '<li>HSE Plan + Policy đã phê duyệt (R1)</li><li>SWMS phê duyệt ≥7 ngày trước làm việc (R3)</li>'
      + '<li>Induction 100% + thẻ ID trước 7 ngày (R7)</li><li>Thiết bị đăng ký + kiểm định còn hiệu lực (R8)</li>'
      + '<li>Pre-mobilisation audit, finding nghiêm trọng đã đóng (R9)</li><li>Bridging document đã ký (R14)</li></ul>'
      + '<h4 style="margin-top:10px">Execution Authorization — RR-01 (WorkPlan ≠ được phép làm)</h4>'
      + (eas.length ? '<div class="table-wrap"><table><thead><tr><th>EA</th><th>Gói việc</th><th>Gate</th><th>Trạng thái</th><th>Do</th></tr></thead><tbody>'
        + eas.map(function (e) { return '<tr><td>' + esc(e.id) + '</td><td>' + esc(e.workPlanId || '') + '</td><td>' + esc(e.gateCode || '') + ' · ' + esc(e.gateStatus || '') + '</td><td>' + chip(e.status) + '</td><td>' + esc(e.issuedBy || '') + '</td></tr>'; }).join('')
        + '</tbody></table></div>' : '<p class="muted small">Chưa có Execution Authorization cho hợp đồng này — gói việc chỉ ở trạng thái lập kế hoạch, chưa được phép làm.</p>')
      + '<p class="progress-note">Nguồn: mục R1–R14 trong seed V1.1; ngưỡng chi tiết theo BRS/FRS.</p></div></div></div>';
    setTimeout(function () {
      var b = document.getElementById('btnAddWP');
      if (b) b.addEventListener('click', function () {
        openForm('Thêm gói việc — lập kế hoạch (được tạo ngay)', [
          { name: 'name', label: 'Tên gói việc', full: true },
          { name: 'zone', label: 'Khu vực', type: 'select', options: ['Z1', 'Z2', 'Z3', 'Z4', 'Z5'] },
          { name: 'plannedStartDate', label: 'Ngày bắt đầu dự kiến', type: 'date' },
          { name: 'status', label: 'Trạng thái', type: 'select', options: ['Đang lập kế hoạch', 'Đang thực hiện', 'Tạm dừng', 'Hoàn thành'] }
        ], function (data) {
          addRecord('workPlans', [], { id: 'WP-' + c.id + '-' + Date.now().toString(36).toUpperCase(), contractId: c.id, name: data.name, zone: data.zone, status: data.status, plannedStartDate: data.plannedStartDate }, 'workplan.create');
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
      'Giấy phép làm việc, công việc đồng thời, 6 trạng thái kiểm soát trọng yếu, kiểm tra hiện trường, sẵn sàng ứng cứu, môi trường, an ninh.',
      '<button class="btn btn-amber" id="btnAddPTW">+ PTW mới</button>');
    if (selPTW) html += ptwDetail(selPTW);
    if (selCC) html += ccDetail(selCC);
    var ptwOver = ptws.filter(function (p) { return isOpen(p) && isOverdueDate(p.expiry || p.expiryDate); });
    html += '<div class="grid g4">'
      + stat(ptws.filter(isOpen).length, 'PTW đang mở', ptwOver.length + ' quá hạn', ptwOver.length ? 'alert' : '')
      + stat(ccs.filter(ccEffective).length, 'CC có hiệu lực', ccs.length + ' kiểm soát trọng yếu', '')
      + stat(ccs.filter(function (c) { return /suy giam/.test(norm(c.status)); }).length, 'CC suy giảm', 'Không làm ngoại lệ cho điều kiện an toàn bắt buộc', ccs.some(function (c) { return /suy giam/.test(norm(c.status)); }) ? 'warn' : '')
      + stat(ccs.filter(function (c) { return /mat hieu luc/.test(norm(c.status)); }).length, 'CC mất hiệu lực', 'Phạm vi liên quan dừng ngay', ccs.some(function (c) { return /mat hieu luc/.test(norm(c.status)); }) ? 'alert' : 'good')
      + '</div>';
    html += panel('Giấy phép làm việc — PTW (' + ptws.length + ')',
      toolbar('qPTW', 'fPTWStatus', ['Đang thực hiện', 'Đã cấp', 'Dự thảo', 'Quá hạn'])
      + '<div class="table-wrap"><table id="tblPTW"><thead><tr><th>PTW</th><th>Nhà thầu</th><th>Khu vực</th><th>Loại việc</th><th>SWMS</th><th>Cấp lúc</th><th>Hết hạn</th><th>Trạng thái</th></tr></thead><tbody>'
      + ptws.map(function (p) {
          var over = isOpen(p) && isOverdueDate(p.expiry || p.expiryDate);
          return '<tr data-status="' + esc(over ? 'Quá hạn' : (p.status || '')) + '"><td><a href="#/field?ptw=' + encodeURIComponent(p.id) + '"><b>' + esc(p.id) + '</b></a></td>'
            + '<td>' + esc(p.contractor || p.contractorId || '') + '</td><td>' + esc(p.zone || '') + '</td><td>' + esc(p.type || p.workType || '') + '</td>'
            + '<td>' + esc(p.swmsId || '') + (p.swmsApproved === false ? ' <span class="chip red">SWMS chưa duyệt</span>' : '') + '</td>'
            + '<td>' + esc(dstr(p.issued)) + '</td><td>' + esc(dstr(p.expiry || p.expiryDate)) + '</td>'
            + '<td>' + (over ? '<span class="chip red">Quá hạn</span>' : chip(p.status)) + '</td></tr>';
        }).join('') + '</tbody></table></div>');
    html += '<div class="two-col">'
      + panel('Kiểm soát trọng yếu — 6 trạng thái (' + ccs.length + ')',
          '<div class="table-wrap"><table><thead><tr><th>Mã</th><th>Kiểm soát</th><th>Khu vực</th><th>Trạng thái</th><th>Xác minh lần cuối</th></tr></thead><tbody>'
          + ccs.map(function (c) { return '<tr><td><a href="#/field?cc=' + encodeURIComponent(c.id) + '"><b>' + esc(c.id) + '</b></a></td><td>' + esc(c.name || '') + '</td><td>' + esc(c.zone || '') + '</td><td>' + chip(ccStatusLabel(c.status)) + '</td><td>' + esc(dstr(c.lastVerified || c.verifiedAt)) + ' · ' + esc(c.verifiedBy || '') + '</td></tr>'; }).join('')
          + '</tbody></table></div><p class="progress-note">6 trạng thái V1.1 (Q-KT5): Chưa xác minh / Có hiệu lực / Suy giảm / Mất hiệu lực / Chờ xác minh lại / Hết hiệu lực. Suy giảm KHÔNG làm ngoại lệ cho điều kiện an toàn bắt buộc.</p>')
      + panel('SIMOPS & kiểm tra hiện trường',
          '<p><b>SIMOPS:</b> ' + arr('ptw', ['ptws']).filter(isOpen).length + ' PTW đang mở trên 5 khu vực — đối chiếu xung đột trước khi cấp phép mới (kiểm tra thủ công trong demo: xem bảng PTW theo khu vực).</p>'
          + '<p><b>Kế hoạch kiểm chứng:</b> ' + vers.length + ' mục kiểm chứng trong seed (' + vers.filter(function (v) { return !verifDone(v); }).length + ' chưa hoàn thành)' + (vers.length ? ' — mục đến hạn gần nhất: ' + esc(vers.map(verifDue).filter(Boolean).sort()[0] || '—') : '') + '.</p>'
          + '<p><b>Kiểm tra hiện trường:</b> ghi nhận qua mục kiểm chứng + NCR — xem nhóm Khắc phục.</p>'
          + '<p class="progress-note">Dữ liệu SIMOPS chi tiết (ma trận tương tác) nằm trong seed của worker dữ liệu nếu có state.simops; hiện suy ra từ PTW đang mở.</p>')
      + '</div>';
    html += panel('Emergency Readiness Workspace — Sẵn sàng ứng cứu',
      erwHtml());
    html += panel('Môi trường & an ninh',
      '<div class="two-col"><div><h4>Môi trường</h4><p>Sự cố môi trường / khiếu nại trong seed: '
      + arr('incidents').filter(function (i) { return /moi truong|tran|ro ri/i.test(norm((i.type || '') + ' ' + (i.description || ''))); }).length
      + ' vụ liên quan môi trường. Giám sát môi trường theo kế hoạch kiểm chứng của A7.</p></div>'
      + '<div><h4>An ninh</h4><p>Security Coordinator (SEC, ngoài biên chế) báo cáo trực tiếp A1. Vai trò an ninh có chủ sở hữu tên rõ trong V4-A — không giao kiêm nhiệm qua ghi chú.</p></div></div>');
    el.innerHTML = html;
    wireFilter('qPTW', 'fPTWStatus', 'tblPTW');
    var b = document.getElementById('btnAddPTW');
    if (b) b.addEventListener('click', function () {
      openForm('Cấp PTW mới (mô phỏng)', [
        { name: 'id', label: 'Mã PTW (VD: PTW-1043)' },
        { name: 'contractor', label: 'Nhà thầu', type: 'select', options: arr('contractors').map(function (c) { return c.id; }) },
        { name: 'zone', label: 'Khu vực', type: 'select', options: ['Z1', 'Z2', 'Z3', 'Z4', 'Z5'] },
        { name: 'type', label: 'Loại việc', full: true },
        { name: 'swmsId', label: 'SWMS liên quan' },
        { name: 'expiry', label: 'Hết hạn', type: 'datetime-local' }
      ], function (data) {
        if (!data.id) { alert('Cần nhập mã PTW.'); return; }
        addRecord('ptw', ['ptws'], { id: data.id, contractor: data.contractor, zone: data.zone, type: data.type, swmsId: data.swmsId, swmsApproved: true, status: 'Đã cấp', issued: new Date().toISOString(), expiry: data.expiry }, 'ptw.create');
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
      + '<dt>Loại việc</dt><dd>' + esc(p.type || p.workType || '') + '</dd><dt>SWMS</dt><dd>' + esc(p.swmsId || '—') + (p.swmsApproved === false ? ' — <span class="chip red">chưa duyệt</span>' : ' — đã duyệt') + '</dd>'
      + '<dt>Cấp lúc</dt><dd>' + esc(dstr(p.issued)) + '</dd><dt>Hết hạn</dt><dd>' + esc(dstr(p.expiry || p.expiryDate)) + '</dd>'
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
      + '<dt>Tần suất kiểm chứng</dt><dd>' + esc(ccFreq(c)) + '</dd></dl>'
      + '<h4>Lịch sử kiểm chứng</h4>'
      + (all.length ? '<ul class="timeline">' + all.map(function (v) {
          return '<li><span class="dot green"></span><span class="when">' + esc(dstr(v.date)) + '</span><div>' + esc(v.result || '') + '<div class="muted small">' + esc(v.verifiedBy || '') + (v.note ? ' · ' + esc(v.note) : '') + '</div></div></li>';
        }).join('') + '</ul>' : empty('Chưa có lịch sử kiểm chứng riêng cho kiểm soát này trong seed.'))
      + '<div style="margin-top:12px"><button class="btn" id="btnRestoreCC">Khôi phục hiệu lực (mô phỏng quyết định)</button> <span class="muted small" id="restoreMsg"></span></div>'
      + '</div>';
    setTimeout(function () {
      var b = document.getElementById('btnRestoreCC');
      if (b) b.addEventListener('click', function () {
        // Rules.restoreCriticalControl yêu cầu verifiedBy + evidence — hỏi rõ
        // trong form thay vì bịa bằng chứng.
        openForm('Khôi phục hiệu lực ' + c.id + ' (mô phỏng)', [
          { name: 'verifiedBy', label: 'Người xác minh lại', value: currentRole() },
          { name: 'evidence', label: 'Bằng chứng xác minh (mã biên bản CVR)', full: true },
          { name: 'note', label: 'Ghi chú', full: true, type: 'textarea' }
        ], function (data) {
          if (!data.evidence) { alert('Cần nhập mã bằng chứng xác minh (VD: CVR-CC-07-2026-12-11).'); return; }
          var res = callRules('restoreCriticalControl', [S(), c.id, { verifiedBy: data.verifiedBy || currentRole(), evidence: data.evidence, note: data.note }]);
          var msg = document.getElementById('restoreMsg');
          if (res.ok) {
            saveState('criticalControl.restore', { id: c.id, verifiedBy: data.verifiedBy, evidence: data.evidence });
            rerender();
          } else if (msg) {
            msg.textContent = '✕ ' + (res.reason || 'Bị chặn.');
            saveState('criticalControl.restoreBlocked', { id: c.id, reason: res.reason, code: res.code });
          }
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
    return 'Định kỳ tối đa 30 ngày (CC_KIEM_CHUNG_DINH_KY_NGAY — PROPOSED); suy giảm tối đa 7 ngày; xác minh lại sau khắc phục trong 7 ngày.';
  }
  function erwHtml() {
    var ccsBad = arr('criticalControls').filter(function (c) { return /mat hieu luc|suy giam/.test(norm(c.status)); });
    var swActive = arr('stopWorks').filter(isOpen);
    var incOpen = arr('incidents').filter(isOpen);
    return '<div class="grid g3">'
      + stat(ccsBad.length, 'CC liên quan ứng cứu không hiệu lực', ccsBad.map(function (c) { return c.id; }).join(', ') || 'Không có', ccsBad.length ? 'alert' : 'good')
      + stat(swActive.length, 'Stop Work đang dừng', swActive.map(function (s) { return s.id; }).join(', ') || 'Không có', swActive.length ? 'warn' : 'good')
      + stat(incOpen.length, 'Sự cố đang xử lý', incOpen.map(function (i) { return i.id; }).join(', ') || 'Không có', incOpen.length ? 'warn' : 'good')
      + '</div><p class="progress-note">Workspace sẵn sàng ứng cứu: điểm tập kết, diễn tập, thiết bị ứng cứu và liên lạc khẩn cấp hiển thị đầy đủ khi seed của worker dữ liệu có state.emergencyReadiness (diễn tập, thiết bị, ca trực). Hiện suy ra từ kiểm soát trọng yếu + Stop Work + sự cố đang mở.</p>';
  }

  /* ================= (5) REMEDIATION — Incident, NCR, CAPA, Stop Work ================= */
  function renderRemediation(el) {
    var incs = arr('incidents'), ncrs = arr('ncrs'), capas = arr('capas'), sws = arr('stopWorks');
    var selInc = P.inc ? incs.find(function (x) { return x.id === P.inc; }) : null;
    var selNcr = P.ncr ? ncrs.find(function (x) { return x.id === P.ncr; }) : null;
    var selSw = P.sw ? sws.find(function (x) { return x.id === P.sw; }) : null;
    var html = head('Khắc phục — Sự cố · NCR · CAPA · Stop Work',
      'Bốn thực thể riêng biệt, không gộp chung một số đếm: sự cố ≠ NCR hệ thống ≠ vi phạm cá nhân ≠ quyết định chế tài.',
      '<button class="btn btn-amber" id="btnAddIncident">+ Báo sự cố</button> <button class="btn" id="btnAddNCR">+ NCR mới</button>');
    if (selInc) html += incidentDetail(selInc);
    if (selNcr) html += ncrDetail(selNcr);
    if (selSw) html += stopWorkDetail(selSw);
    var d = dash();
    html += '<div class="grid g4">'
      + stat(incs.filter(isOpen).length, 'Sự cố đang xử lý', incs.length + ' sự cố trong seed')
      + stat(ncrs.filter(isOpen).length, 'NCR đang mở', (d.ncrOverdue ? d.ncrOverdue.length : 0) + ' quá hạn', (d.ncrOverdue && d.ncrOverdue.length) ? 'alert' : '')
      + stat(capas.filter(isOpen).length, 'CAPA đang mở', capas.length + ' CAPA trong seed')
      + stat(sws.filter(isOpen).length, 'Stop Work đang dừng', sws.length + ' lệnh trong seed', sws.filter(isOpen).length ? 'alert' : 'good')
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
          var over = isOpen(n) && (isOverdueDate(n.dueDate) || (n.daysOverdue || 0) > 0);
          return '<tr data-status="' + esc(over ? 'Quá hạn' : (n.status || '')) + '"><td><a href="#/remediation?ncr=' + encodeURIComponent(n.id) + '"><b>' + esc(n.id) + '</b></a></td><td>' + esc(n.contractor || '') + '</td><td>' + esc(n.level || n.severity || '') + '</td><td>' + esc(n.title || '') + '</td><td>' + (over ? '<span class="chip red">Quá hạn</span>' : chip(n.status)) + '</td><td>' + esc(dstr(n.dueDate)) + '</td><td>' + esc(n.daysOverdue || 0) + ' ngày</td></tr>';
        }).join('') + '</tbody></table></div>');
    html += '<div class="two-col">'
      + panel('CAPA (' + capas.length + ') — xác minh hiệu quả khắc phục',
          '<div class="table-wrap"><table><thead><tr><th>Mã</th><th>Liên quan</th><th>Nội dung</th><th>Chủ sở hữu</th><th>Hạn</th><th>Trạng thái</th></tr></thead><tbody>'
          + capas.map(function (c) { return '<tr><td><b>' + esc(c.id) + '</b></td><td>' + esc(c.linkedTo || c.linkedNCR || '') + '</td><td>' + esc(c.title || '') + '</td><td>' + esc(c.owner || '') + '</td><td>' + esc(dstr(c.dueDate)) + '</td><td>' + chip(c.status) + '</td></tr>'; }).join('')
          + '</tbody></table></div>')
      + panel('Stop Work (' + sws.length + ') — mô phỏng quyết định gỡ',
          '<div class="table-wrap"><table><thead><tr><th>Mã</th><th>Nhà thầu</th><th>Lý do</th><th>Do</th><th>Trạng thái</th><th></th></tr></thead><tbody>'
          + sws.map(function (s) { return '<tr><td><b>' + esc(s.id) + '</b></td><td>' + esc(s.contractor || '') + '</td><td>' + esc(s.reason || '') + '</td><td>' + esc(s.issuedBy || '') + '</td><td>' + chip(s.status) + '</td><td><a href="#/remediation?sw=' + encodeURIComponent(s.id) + '">Quyết định →</a></td></tr>'; }).join('')
          + '</tbody></table></div><p class="progress-note">Gỡ Stop Work chỉ A1/A2 mô phỏng quyết định, qua CCC.Rules.canLiftStopWork — lý do chặn hiển thị đầy đủ, không gỡ ngầm.</p>')
      + '</div>';
    el.innerHTML = html;
    wireFilter('qInc', 'fIncStatus', 'tblInc');
    wireFilter('qNCR', 'fNCRStatus', 'tblNCR');
    var b1 = document.getElementById('btnAddIncident');
    if (b1) b1.addEventListener('click', function () {
      openForm('Báo sự cố mới (mô phỏng)', [
        { name: 'id', label: 'Mã sự cố (VD: INC-022)' },
        { name: 'contractor', label: 'Nhà thầu', type: 'select', options: arr('contractors').map(function (c) { return c.id; }) },
        { name: 'type', label: 'Loại', type: 'select', options: ['FirstAid', 'Near Miss', 'MTC', 'RWDC', 'LTI', 'FAT', 'Môi trường', 'Giao thông'] },
        { name: 'description', label: 'Mô tả', full: true, type: 'textarea' },
        { name: 'date', label: 'Ngày xảy ra', type: 'date' }
      ], function (data) {
        if (!data.id) { alert('Cần nhập mã sự cố.'); return; }
        addRecord('incidents', [], { id: data.id, contractor: data.contractor, type: data.type, description: data.description, date: data.date || new Date().toISOString().slice(0, 10), status: 'Đang điều tra' }, 'incident.create');
      });
    });
    var b2 = document.getElementById('btnAddNCR');
    if (b2) b2.addEventListener('click', function () {
      openForm('NCR mới (mô phỏng)', [
        { name: 'id', label: 'Mã NCR (VD: NCR-119)' },
        { name: 'contractor', label: 'Nhà thầu', type: 'select', options: arr('contractors').map(function (c) { return c.id; }) },
        { name: 'level', label: 'Mức', type: 'select', options: ['Minor', 'Major', 'Critical'] },
        { name: 'title', label: 'Tiêu đề', full: true },
        { name: 'dueDate', label: 'Hạn khắc phục', type: 'date' }
      ], function (data) {
        if (!data.id) { alert('Cần nhập mã NCR.'); return; }
        addRecord('ncrs', [], { id: data.id, contractor: data.contractor, level: data.level, title: data.title, status: 'Mở', opened: new Date().toISOString().slice(0, 10), dueDate: data.dueDate, daysOverdue: 0 }, 'ncr.create');
      });
    });
  }
  function incidentDetail(i) {
    var capas = arr('capas').filter(function (c) { return c.linkedTo === i.id; });
    return '<div class="detail"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><h3>' + esc(i.id) + ' — ' + esc(i.type || '') + '</h3>'
      + '<a class="btn btn-sm" href="#/remediation">' + esc(t('common.back')) + '</a></div>'
      + '<dl class="kv"><dt>Nhà thầu</dt><dd>' + esc(i.contractor || '') + ' · ' + esc(i.zone || '') + '</dd>'
      + '<dt>Mô tả</dt><dd>' + esc(i.description || '') + '</dd><dt>Ngày</dt><dd>' + esc(dstr(i.date)) + '</dd>'
      + '<dt>Trạng thái</dt><dd>' + chip(i.status) + '</dd>'
      + '<dt>Báo cáo</dt><dd>Thông báo ban đầu: ' + esc(i.initialNoticeHours !== undefined ? i.initialNoticeHours + 'h' : '—') + ' · tạm thời: ' + esc(i.interimReportDays !== undefined ? i.interimReportDays + ' ngày' : '—') + ' · cuối cùng: ' + esc(i.finalReportDays !== undefined ? i.finalReportDays + ' ngày' : '—') + '</dd>'
      + '<dt>CAPA liên quan</dt><dd>' + (capas.length ? capas.map(function (c) { return esc(c.id) + ' — ' + esc(c.title || '') + ' (' + esc(c.status || '') + ')'; }).join('<br>') : 'Chưa có CAPA') + '</dd></dl></div>';
  }
  function ncrDetail(n) {
    var capas = arr('capas').filter(function (c) { return (c.linkedTo === n.id) || (c.linkedNCR === n.id); });
    var cc = n.linkedCriticalControl ? arr('criticalControls').find(function (c) { return c.id === n.linkedCriticalControl; }) : null;
    return '<div class="detail"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><h3>' + esc(n.id) + ' — ' + esc(n.title || '') + '</h3>'
      + '<a class="btn btn-sm" href="#/remediation">' + esc(t('common.back')) + '</a></div>'
      + '<dl class="kv"><dt>Nhà thầu</dt><dd>' + esc(n.contractor || '') + '</dd><dt>Mức</dt><dd>' + esc(n.level || n.severity || '') + '</dd>'
      + '<dt>Trạng thái</dt><dd>' + chip(n.status) + '</dd><dt>Mở ngày</dt><dd>' + esc(dstr(n.opened)) + '</dd>'
      + '<dt>Hạn</dt><dd>' + esc(dstr(n.dueDate)) + ' · quá hạn ' + esc(n.daysOverdue || 0) + ' ngày</dd>'
      + '<dt>CC liên quan</dt><dd>' + (cc ? '<a href="#/field?cc=' + encodeURIComponent(cc.id) + '">' + esc(cc.id) + ' — ' + esc(cc.name || '') + '</a> ' + chip(cc.status) : '—') + '</dd>'
      + '<dt>CAPA</dt><dd>' + (capas.length ? capas.map(function (c) { return esc(c.id) + ' — ' + esc(c.title || '') + ' (' + esc(c.status || '') + ')'; }).join('<br>') : 'Chưa có CAPA') + '</dd></dl>'
      + '<h4>Xác minh khắc phục</h4><p>Đóng NCR cần xác minh hiệu quả khắc phục (không chỉ “đã làm xong”): CAPA liên quan phải ở trạng thái chờ xác minh hiệu quả → A6 xác minh → mới đóng. '
      + 'NCR Major quá hạn 7 ngày leo thang lên A1.</p></div>';
  }
  function stopWorkDetail(s) {
    var role = currentRole();
    var html = '<div class="detail"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><h3>Stop Work ' + esc(s.id) + '</h3>'
      + '<a class="btn btn-sm" href="#/remediation">' + esc(t('common.back')) + '</a></div>'
      + '<dl class="kv"><dt>Nhà thầu / khu vực</dt><dd>' + esc(s.contractor || '') + ' · ' + esc(s.zone || '') + '</dd>'
      + '<dt>Lý do</dt><dd>' + esc(s.reason || '') + '</dd><dt>Ban hành</dt><dd>' + esc(s.issuedBy || '') + ' · ' + esc(dstr(s.issuedAt)) + '</dd>'
      + '<dt>Trạng thái</dt><dd>' + chip(s.status) + '</dd><dt>Đã gỡ bởi</dt><dd>' + esc(s.releasedBy || '—') + '</dd></dl>'
      + '<h4>Mô phỏng quyết định gỡ Stop Work</h4>'
      + '<p>Vai trò đang mô phỏng: <b>' + esc(role) + '</b>. Quyết định chạy qua CCC.Rules.canLiftStopWork(state, role, id) — nếu bị chặn, lý do hiển thị đầy đủ bên dưới.</p>'
      + '<button class="btn btn-amber" id="btnLiftSW">Mô phỏng gỡ Stop Work</button> <span id="liftMsg" class="muted"></span>'
      + '<p class="progress-note">Đây là mô phỏng nghiệp vụ: quyết định gỡ chỉ ghi vào audit log của demo, không phải lệnh thật ngoài hiện trường.</p></div>';
    setTimeout(function () {
      var b = document.getElementById('btnLiftSW');
      if (b) b.addEventListener('click', function () {
        var res = callRules('canLiftStopWork', [S(), role, s.id]);
        var msg = document.getElementById('liftMsg');
        if (msg) msg.textContent = res.ok ? '✓ ' + (res.reason || 'Được phép gỡ (mô phỏng).') : '✕ BỊ CHẶN: ' + (res.reason || 'Không rõ lý do.');
        if (res.ok) { saveState('stopwork.lift', { id: s.id, role: role }); rerender(); }
        else saveState('stopwork.liftBlocked', { id: s.id, role: role, reason: res.reason });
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
      'Scorecard V1.1 tách 4 đầu ra độc lập: Performance Rating, Critical Control Status, Operating Eligibility, Contractual Status. KPI cao không bù trừ kiểm soát trọng yếu mất hiệu lực.');
    var k = d.kpis || d.leading || d.lagging || null;
    var trir = (d.trir !== undefined) ? d.trir : (k && (k.TRIR !== undefined ? k.TRIR : (k.lagging && k.lagging.TRIR)));
    var ltir = (d.ltir !== undefined) ? d.ltir : (k && (k.LTIR !== undefined ? k.LTIR : (k.lagging && k.lagging.LTIR)));
    var hours = (d.totalHoursYTD !== undefined) ? d.totalHoursYTD : (k && (k.totalHoursYTD || (k.lagging && k.lagging.totalHoursYTD)));
    html += '<div class="grid g4">'
      + stat(trir !== undefined && trir !== null ? String(trir) : '—', 'TRIR / 200.000 giờ', 'Mục tiêu 0,18 (PROPOSED) · mẫu số ' + (hours ? Number(hours).toLocaleString('vi-VN') + ' giờ' : '—'), '')
      + stat(ltir !== undefined && ltir !== null ? String(ltir) : '—', 'LTIR / 200.000 giờ', 'Mục tiêu 0,10 (PROPOSED)')
      + stat((d.verificationPct !== undefined ? d.verificationPct : (k && (k.verificationCompletedPct !== undefined ? k.verificationCompletedPct : (k.leading && k.leading.verificationCompletedPct)))) || '—', '% kiểm chứng hoàn thành', 'Ngưỡng đạt 90% (PROPOSED)')
      + stat((d.ncrClosedOnTimePct !== undefined ? d.ncrClosedOnTimePct : (k && (k.ncrClosedOnTimePct !== undefined ? k.ncrClosedOnTimePct : (k.leading && k.leading.ncrClosedOnTimePct)))) || '—', '% NCR đóng đúng hạn', 'Ngưỡng đạt 90% (PROPOSED)')
      + '</div>';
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
    html += panel('Xếp hạng Performance Rating (' + withScore.length + ' hợp đồng đã có điểm · ' + withoutScore.length + ' chờ tính lại)',
      withScore.length ? '<div class="table-wrap"><table><thead><tr><th>#</th><th>Hợp đồng</th><th>Nhà thầu</th><th>Điểm</th><th>Hạng</th><th>CC Status</th><th>Eligibility</th><th>Contractual</th><th></th></tr></thead><tbody>'
        + withScore.map(function (r, i) {
            return '<tr><td>' + (i + 1) + '</td><td class="nowrap"><a href="#/evaluation?c=' + encodeURIComponent(r.c.id) + '"><b>' + esc(r.c.id) + '</b></a></td><td>' + esc(contractorName(r.c.contractorId)) + '</td><td><b>' + esc(r.score) + '</b></td><td>' + esc(r.grade) + '</td>'
              + '<td>' + esc(outLabel(r.sc && r.sc.criticalControlStatus)) + '</td><td>' + esc(outLabel(r.sc && r.sc.operatingEligibility)) + '</td><td>' + esc(outLabel(r.sc && r.sc.contractualStatus)) + '</td>'
              + '<td><a href="#/contractors?c=' + encodeURIComponent(r.c.contractorId) + '">Passport →</a></td></tr>';
          }).join('') + '</tbody></table></div>'
        : empty('Chưa có hợp đồng nào có điểm Performance Rating — scorecard trong seed V1.1 đang ở trạng thái “CHỜ TÍNH LẠI” theo band điểm mới (quyết định (b)). Bấm một hợp đồng bên dưới để xem 4 đầu ra.'))
      + (withoutScore.length ? '<p class="progress-note">Chờ tính lại (' + withoutScore.length + '): ' + withoutScore.slice(0, 12).map(function (r) { return '<a href="#/evaluation?c=' + encodeURIComponent(r.c.id) + '">' + esc(r.c.id) + '</a>'; }).join(', ') + (withoutScore.length > 12 ? '…' : '') + '</p>' : '');
    html += '<div class="two-col">'
      + panel('Xu hướng (từ dữ liệu hiện tại)',
          '<p>TRIR/LTIR hiển thị riêng cùng mẫu số (giờ làm) và chất lượng dữ liệu — <b>không chấm vào hạng</b> (V1.1). '
          + 'Sự cố theo loại: ' + trendLine(arr('incidents'), 'type') + '</p>'
          + '<p>NCR theo mức: ' + trendLine(arr('ncrs'), 'level') + '</p>'
          + '<p>PTW quá hạn: ' + (d.ptwOverdue ? d.ptwOverdue.length : 0) + ' / ' + arr('ptw', ['ptws']).length + ' · NCR quá hạn: ' + (d.ncrOverdue ? d.ncrOverdue.length : 0) + ' / ' + arr('ncrs').length + '.</p>'
          + '<p class="progress-note">Chuỗi xu hướng theo tháng cần seed có dữ liệu theo kỳ — worker dữ liệu bổ sung state.trends nếu có; hiện tổng hợp từ toàn bộ seed.</p>')
      + panel('Báo cáo & đề xuất cải thiện',
          '<ul><li>Xuất toàn bộ state demo (JSON) qua nút <b>Export</b> trên header — kèm audit log.</li>'
          + '<li>Đề xuất cải thiện: đóng NCR Major quá hạn trước (leo thang A1), khôi phục CC mất hiệu lực trước khi xét hạng, xác minh lại CC suy giảm trong 7 ngày.</li>'
          + '<li>Đánh giá cuối hợp đồng: xem chi tiết scorecard từng hợp đồng (bấm mã hợp đồng ở bảng xếp hạng) — 4 đầu ra riêng, không gộp một hạng duy nhất.</li></ul>')
      + '</div>';
    el.innerHTML = html;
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
    var pr = sc && (sc.performanceRating || sc.performance || sc.rating);
    var rows = '';
    function outCard(title, o, note) {
      var main = outLabel(o);
      var extra = '';
      if (o && typeof o === 'object') {
        var bits = [];
        ['score', 'grade', 'effective', 'degraded', 'ineffective', 'unverified', 'pendingReverification', 'reason', 'note'].forEach(function (k) {
          if (o[k] !== undefined && o[k] !== null && o[k] !== '') bits.push(k + ': ' + (Array.isArray(o[k]) ? o[k].join(', ') : o[k]));
        });
        if (o.groupScores && typeof o.groupScores === 'object') {
          bits.push('Nhóm: ' + Object.keys(o.groupScores).map(function (k) { return k + ' ' + o.groupScores[k]; }).join(' · '));
        }
        extra = bits.length ? '<div class="muted small">' + esc(bits.join(' · ')) + '</div>' : '';
      }
      return '<div class="stat"><div class="num" style="font-size:20px">' + esc(main) + '</div><div class="lbl"><b>' + esc(title) + '</b></div>' + extra + (note ? '<div class="sub">' + esc(note) + '</div>' : '') + '</div>';
    }
    return '<div class="detail"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><h3>Scorecard — ' + esc(c.id) + ' · ' + esc(contractorName(c.contractorId)) + '</h3>'
      + '<a class="btn btn-sm" href="#/evaluation">' + esc(t('common.back')) + '</a></div>'
      + (sc ? '<div class="grid g4">'
        + outCard('1 · Performance Rating', pr, 'Trọng số V1.1: CC 30 / Assurance 25 / Control of Work 15 / NCR-CAPA 15 / Năng lực 15. Hạng A ≥90 · B ≥75 · C ≥60 · D <60 (PROPOSED).')
        + outCard('2 · Critical Control Status', sc.criticalControlStatus, 'Không bù trừ: CC mất hiệu lực quyết định trực tiếp tư cách vận hành.')
        + outCard('3 · Operating Eligibility', sc.operatingEligibility, 'Được phép vận hành / hạn chế / dừng — theo CC Status + Stop Work.')
        + outCard('4 · Contractual Status', sc.contractualStatus, 'Gồm xem xét Do Not Use khi TRIR lăn 12 tháng > 0,50 + NCR Major quá hạn.')
        + '</div>'
        + ((pr && pr.note) ? '<p class="progress-note">' + esc(pr.note) + '</p>' : '')
        : empty('Chưa có scorecard cho hợp đồng này trong state — worker dữ liệu sẽ tính qua CCC.KPI.scorecard theo band điểm V1.1.'))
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
