// CCC.KPI — hàm THUẦN nhận (state, now). Không đọc Date.now(), không mutate state.
// Nguồn: file 09 §3.2–§3.6 (scorecard 4 đầu ra, band điểm); TRIR/LTIR NSRP-0001 §12.2.
// Phase 1.1 A4 (OWNER REVIEW 13/12): Contractor Performance Scorecard TÁCH
// khỏi Project HSSE Operational KPI — nhóm Assurance 25% của V1.1 (hoạt
// động kiểm chứng của Ban HSSE, không phải trách nhiệm nhà thầu) bỏ khỏi
// điểm nhà thầu, chuyển sang operationalKpi riêng. Trọng số còn lại
// 30/15/15/15 chuẩn hóa theo Σ trọng số có dữ liệu; công thức chưa duyệt
// = PROPOSED / DEMO PARAMETER, không chế tài tự động từ điểm.
// now truyền vào được để test (mặc định: state.snapshot).
// Quy tắc N/A (quyết định (b)): thành phần không có dữ liệu thì KHÔNG cho 100 điểm —
// hiển thị "N/A — không đủ dữ liệu", loại khỏi điểm tổng, chuẩn hóa lại trọng số.
// Nếu ≥ 2 thành phần N/A thì không công bố hạng Performance Rating kỳ đó.
(function () {
  'use strict';

  var WEIGHTS = { cc: 30, cow: 15, ncrcapa: 15, competency: 15 };
  var FORMULA_VERSION = 'Contractor Performance Scorecard Phase 1.1 — PROPOSED / DEMO PARAMETER (chưa phê duyệt thang điểm; Assurance tách sang Project HSSE Operational KPI)';
  var SNAPSHOT_DEFAULT = '2026-12-11T07:00:00+07:00';
  var PTW_OVERDUE_RATE_THRESHOLD = 0.05; // file 09 R-04: 5% — PROPOSED
  var DNU_TRIR_THRESHOLD = 0.50; // file 09 §3.4 NGUONG_DNU_TRIR — PROPOSED

  // ---------- tiện ích ----------
  function norm(s) {
    return String(s == null ? '' : s)
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\u0110\u0111]/g, 'd')
      .toLowerCase().trim().replace(/\s+/g, ' ');
  }
  // Mọi thời gian trong mock đều là giờ địa phương dự án (+07:00). Chuỗi không múi
  // giờ được hiểu là +07:00 để so sánh expiry/dueDate không lệch múi giờ máy chạy.
  function parseTime(v) {
    if (v == null || v === '') return null;
    if (v instanceof Date) return v;
    var s = String(v).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return new Date(s + 'T00:00:00+07:00');
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(s)) return new Date(s + '+07:00');
    var d = new Date(s);
    return isNaN(d.getTime()) ? null : d;
  }
  function toNow(now, state) {
    // AUD-001: khi không truyền now tường minh, lấy từ CCC.Clock (snapshot).
    // Lưu ý: caller KHÔNG được truyền new Date() — mọi lời gọi trong app/views
    // đã đổi sang CCC.Clock.now(state). now tường minh chỉ dùng cho test.
    if (now != null) {
      var d = parseTime(now);
      if (d) return d;
    }
    if (state && state.snapshotDatetime) {
      var s = parseTime(state.snapshotDatetime);
      if (s) return s;
    }
    return parseTime(SNAPSHOT_DEFAULT);
  }
  // Định dạng số vi-VN duy nhất cho hiển thị (UX-018): 62,5 · 85,71% · 4.800.000.
  function fmtVi(v, digits) {
    if (v === null || v === undefined || (typeof v === 'number' && isNaN(v))) return '—';
    if (typeof v !== 'number') return String(v);
    if (digits === undefined || digits === null) {
      return v.toLocaleString('vi-VN', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
    }
    return v.toLocaleString('vi-VN', { minimumFractionDigits: digits, maximumFractionDigits: digits });
  }
  function round(v, digits) {
    var p = Math.pow(10, digits == null ? 2 : digits);
    return Math.round(v * p) / p;
  }
  function bandOf(pct) {
    if (pct == null) return null;
    if (pct >= 90) return { band: 'A', score: 100 };
    if (pct >= 80) return { band: 'B', score: 75 };
    if (pct >= 60) return { band: 'C', score: 50 };
    return { band: 'D', score: 0 };
  }
  function gradeOf(score) {
    if (score == null) return null;
    if (score >= 90) return 'A';
    if (score >= 75) return 'B';
    if (score >= 60) return 'C';
    return 'D';
  }
  function byContract(list, contractId) {
    return (list || []).filter(function (r) { return r && r.contractId === contractId; });
  }
  function findContract(state, contractId) {
    return (state.contracts || []).find(function (c) { return c.id === contractId; }) || null;
  }
  function findContractor(state, contractorId) {
    return (state.contractors || []).find(function (c) { return c.id === contractorId; }) || null;
  }
  // PTW đang mở (file 10-mock-transactions recomputation R3).
  var PTW_OPEN = ['da cap', 'dang thuc hien', 'qua han'];
  function isPtwOpen(r) { return r && PTW_OPEN.indexOf(norm(r.status)) >= 0; }
  function isPtwOverdueByTime(r, now) {
    if (!isPtwOpen(r)) return false;
    if (norm(r.status) === 'qua han') {
      var e = parseTime(r.expiry);
      return !e || e.getTime() <= now.getTime(); // status Quá hạn + không có expiry → vẫn quá hạn
    }
    var exp = parseTime(r.expiry);
    return !!exp && exp.getTime() < now.getTime();
  }
  function hoursForContract(state, contractId) {
    var row = (state.contractHoursYTD || []).find(function (c) { return c.contractId === contractId; });
    if (row && typeof row.hoursWorkedYTD === 'number') return row.hoursWorkedYTD;
    var sum = 0;
    (state.workHoursRecords || []).forEach(function (r) {
      if (r.contractId === contractId) sum += (r.representedHours || 0);
    });
    return sum;
  }
  /* U09: loại sự cố chuẩn hoá qua WsCore (biến thể FAT/Fatality/Tử vong). */
  function incidentType(i) {
    var core = wsCore();
    if (core && core.canonicalIncidentType) return core.canonicalIncidentType(i);
    return String((i && i.type) || '').trim().toUpperCase();
  }
  function recordableIncidents(state, contractId) {
    var types = ['FAT', 'LTI', 'MTC', 'RWDC'];
    return (state.incidents || []).filter(function (i) {
      return i && i.contractId === contractId && types.indexOf(incidentType(i)) >= 0;
    });
  }

  // ---------- PTW quá hạn theo THỜI GIAN THỰC (không dùng status lưu sẵn) ----------
  // Tại snapshot 11/12/2026 07:00+07 phải ra 8, gồm PTW-1042 (expiry 10/12 19:00
  // nhưng status vẫn "Đang thực hiện") — đếm theo status chỉ ra 7.
  function overduePTW(state, nowInput) {
    var now = toNow(nowInput, state);
    var items = [];
    (state.ptw || []).forEach(function (r) {
      if (!isPtwOpen(r)) return;
      if (!isPtwOverdueByTime(r, now)) return;
      var exp = parseTime(r.expiry);
      items.push({
        id: r.id, contractId: r.contractId || null, contractor: r.contractor || null,
        zone: r.zone || null, type: r.type || null, status: r.status,
        expiry: r.expiry || null,
        overdueBy: norm(r.status) === 'qua han' ? 'status+expiry' : 'expiry (status chưa cập nhật)',
        daysOverdue: exp ? Math.max(0, Math.floor((now.getTime() - exp.getTime()) / 86400000)) : null
      });
    });
    var open = (state.ptw || []).filter(isPtwOpen).length;
    var byContract = {};
    items.forEach(function (it) { byContract[it.contractId] = (byContract[it.contractId] || 0) + 1; });
    return {
      asOf: now.toISOString(), count: items.length, ids: items.map(function (i) { return i.id; }),
      items: items, open: open,
      rate: open ? round(items.length / open, 4) : null,
      rateThreshold: PTW_OVERDUE_RATE_THRESHOLD,
      aboveThreshold: open ? (items.length / open) > PTW_OVERDUE_RATE_THRESHOLD : false,
      byContract: byContract,
      method: 'Thời gian thực: PTW mở VÀ expiry < now (không dùng status lưu sẵn).'
    };
  }

  // ---------- NCR quá due — tách 3 mốc ----------
  // - Hạn EPC hoàn thành khắc phục (remediationDueDate): status Mở / Đang khắc phục /
  //   Quá hạn mà quá dueDate → quá hạn khắc phục.
  // - Hạn Owner xác minh (verificationDueDate): status "Chờ xác minh" mà quá dueDate →
  //   quá hạn XÁC MINH (khắc phục đã xong, chưa được xác minh — NCR vẫn CHƯA đóng
  //   chính thức nên vẫn tính quá due; khác quy tắc trạng thái+ngày trong file
  //   giao dịch R4 vốn loại NCR-098 ra và chỉ cho 4).
  // - Trạng thái đóng chính thức (officiallyClosed): chỉ NCR đã đóng mới hết quá hạn.
  function overdueNCR(state, nowInput) {
    var now = toNow(nowInput, state);
    // Ngày theo giờ dự án (+07:00): chuyển now/due sang wall-date +07 rồi so chuỗi ngày.
    var nowDayStr = new Date(now.getTime() + 7 * 3600000).toISOString().slice(0, 10);
    function daysOver(dueStr) {
      var d = parseTime(dueStr);
      if (!d) return null;
      var dueDayStr = new Date(d.getTime() + 7 * 3600000).toISOString().slice(0, 10);
      return Math.round((Date.parse(nowDayStr) - Date.parse(dueDayStr)) / 86400000);
    }
    var items = [];
    (state.ncrs || []).forEach(function (r) {
      if (!r || r.officiallyClosed === true) return;
      if (norm(r.status) === 'da dong' || norm(r.status) === 'dong') return;
      var due = r.remediationDueDate || r.dueDate;
      var vdue = r.verificationDueDate || r.dueDate;
      var st = norm(r.status);
      var remOver = (st === 'mo' || st === 'dang khac phuc' || st === 'qua han') && due && daysOver(due) > 0;
      var verOver = st === 'cho xac minh' && vdue && daysOver(vdue) > 0;
      if (!remOver && !verOver) return;
      items.push({
        id: r.id, contractId: r.contractId || null, contractor: r.contractor || null,
        level: r.level || null, status: r.status,
        dueDate: r.dueDate || null,
        remediationDueDate: due || null, verificationDueDate: vdue || null,
        remediationOverdue: !!remOver, verificationOverdue: !!verOver,
        daysOverdue: daysOver(due), officiallyClosed: false
      });
    });
    var open = (state.ncrs || []).length;
    var majorOpen = (state.ncrs || []).filter(function (r) { return norm(r.level) === 'major'; }).length;
    return {
      asOf: now.toISOString(), count: items.length,
      ids: items.map(function (i) { return i.id; }), items: items,
      open: open, majorOpen: majorOpen,
      byReason: {
        remediationOverdue: items.filter(function (i) { return i.remediationOverdue; }).map(function (i) { return i.id; }),
        ownerVerificationOverdue: items.filter(function (i) { return i.verificationOverdue; }).map(function (i) { return i.id; })
      },
      method: 'Quá due khi dueDate < ngày snapshot VÀ chưa đóng chính thức; tách hạn EPC khắc phục / hạn Owner xác minh.'
    };
  }

  /* H1 (nghiệm thu cuối vòng sửa 2): Operating Eligibility phải kết hợp Stage-Gate/G3
     thật — một nguồn sự thật với WsCore. Workspace thật (ccc-workspace-v61 / hợp đồng có
     danh mục hồ sơ catalogue): stage hiệu lực tính từ hồ sơ/gate G3 qua WsCore, không tin
     trường stageGateState trong state/file. Fixture Present (dữ liệu giả lập, không có
     catalogue 127 mục/hợp đồng): stage khai báo đối chiếu bản ghi cổng G3 của chính
     fixture — stage Chưa đủ/Từ chối hoặc G3 chưa đạt thì không "Được phép làm việc",
     Đạt có điều kiện hiện text có điều kiện, không nâng thành Được phép đầy đủ. */
  function wsCore() {
    return (typeof window !== 'undefined' && window.CCC && window.CCC.WsCore) || null;
  }
  /* I2: Stop Work đang mở = mọi trạng thái chưa "Đã gỡ" (whitelist chuẩn ở
     WsCore.isStopWorkOpen — một định nghĩa dùng chung mọi bề mặt). */
  function isStopWorkOpen(sw) {
    var core = wsCore();
    if (core && core.isStopWorkOpen) return core.isStopWorkOpen(sw);
    return !!sw && sw.status !== 'Đã gỡ';
  }
  function isWorkspaceState(state, contract) {
    if (!state) return false;
    if (state.version === 'ccc-workspace-v61') return true;
    return !!(contract && (state.requirements || []).some(function (r) {
      return r && r.contractId === contract.id && /^DR-\d\d-\d\d$/.test(String(r.catalogueCode || ''));
    }));
  }
  function stageGateOf(state, contract, now) {
    var core = wsCore();
    if (core && core.effectiveStageGateState && isWorkspaceState(state, contract)) {
      var ev = null;
      try { ev = core.gateEvaluation(state, contract.id, 'G3', now); } catch (e) {}
      var stage = core.effectiveStageGateState(state, contract, now);
      return { stage: stage, g3Status: stage, source: 'ws-gate',
        blockers: ev ? ev.blockers.length : null };
    }
    var g3 = (state.gates || []).find(function (g) {
      return g.contractId === contract.id && g.gateCode === 'G3';
    }) || null;
    var g3Status = g3 ? (g3.status || 'Chưa có dữ liệu') : 'Chưa có dữ liệu';
    var g3n = norm(g3Status);
    var g3Pass = g3n === 'dat' || g3n === 'du dieu kien';
    var g3Cond = g3n === 'dat co dieu kien';
    var g3Expired = !!(g3 && g3.validUntil && parseTime(g3.validUntil)
      && parseTime(g3.validUntil).getTime() < now.getTime());
    var declared = contract.stageGateState || contract.gateState || '';
    var stage2 = 'Chưa đủ điều kiện';
    if (!g3Expired) {
      if (declared === 'Đủ điều kiện' && (!g3 || g3Pass)) stage2 = 'Đủ điều kiện';
      else if ((declared === 'Đủ điều kiện' || declared === 'Đạt có điều kiện')
          && (!g3 || g3Cond || g3Pass)) stage2 = 'Đạt có điều kiện';
    }
    return { stage: stage2, g3Status: g3Status, source: 'declared+g3', blockers: null };
  }

  // Đầu ra 5 — Capability Assessment (HSE-008, Q2): từ tiền kiểm, độc lập với
  // Performance Rating. Tiêu chí chi tiết: PENDING PROJECT APPROVAL.
  // H2: chỉ whitelist trạng thái tiền kiểm chuẩn mới được tính/hiển thị là đạt —
  // biến thể tự phong ("Đủ điều kiện", "Đạt có điều kiện" thiếu (HSEIP), "Pass"…)
  // hạ về Chưa đánh giá/Insufficient Data, điểm không hiện.
  var PREQUAL_STATUSES = ['Chưa đánh giá', 'Đang đánh giá', 'Đạt',
    'Đạt có điều kiện (HSEIP)', 'Không đạt', 'Hết hạn'];
  function capabilityAssessment(state, contract, contractor, now) {
    var pq = (state.prequalifications || []).find(function (p) { return p.contractId === contract.id; })
      || (state.prequalifications || []).find(function (p) { return p.contractorId === contract.contractorId; }) || null;
    if (!pq) {
      return { status: 'Chưa đánh giá', classification: 'Insufficient Data', score: null,
        decisionState: 'DESIGN ACCEPTED', criteriaState: 'PENDING PROJECT APPROVAL',
        note: 'Chưa có hồ sơ tiền kiểm/năng lực cho hợp đồng này — không tự cho đạt.' };
    }
    var known = PREQUAL_STATUSES.indexOf(pq.status) >= 0;
    var core = wsCore();
    var eff;
    if (core && core.effectivePrequalStatus && isWorkspaceState(state, contract)) {
      eff = core.effectivePrequalStatus(state, pq, now);
    } else if (!known) {
      eff = 'Chưa đánh giá';
    } else if ((pq.status === 'Đạt' || pq.status === 'Đạt có điều kiện (HSEIP)')
        && pq.validUntil && parseTime(pq.validUntil)
        && parseTime(pq.validUntil).getTime() < now.getTime()) {
      eff = 'Hết hạn';
    } else {
      eff = pq.status;
    }
    var expired = eff === 'Hết hạn';
    var conditional = eff === 'Đạt có điều kiện (HSEIP)';
    var passed = eff === 'Đạt';
    return {
      status: expired ? 'Hết hạn tiền kiểm' : eff,
      classification: !known ? 'Insufficient Data'
        : (expired ? 'Không đủ điều kiện mời thầu mới'
        : (conditional ? 'Đạt có điều kiện (HSEIP)' : (passed ? 'Đạt' : 'Chưa đạt'))),
      /* I3: điểm chỉ hiện khi là số 0–100 hợp lệ (999/-5/chuỗi lạ → null). */
      score: (eff !== pq.status || !core || !core.validPrequalScore)
        ? null : core.validPrequalScore(pq.score),
      validUntil: pq.validUntil || null,
      decisionState: 'DESIGN ACCEPTED', criteriaState: 'PENDING PROJECT APPROVAL',
      note: 'Đánh giá năng lực từ tiền kiểm (đầu ra độc lập thứ 5). Khung đánh giá DESIGN ACCEPTED; tiêu chí chi tiết PENDING PROJECT APPROVAL — không trình bày như yêu cầu chính thức đã phê duyệt.'
        + (known ? '' : ' Trạng thái tiền kiểm trong dữ liệu không thuộc danh mục chuẩn nên không được tính là đạt.')
    };
  }

  // ---------- Scorecard 5 đầu ra độc lập (file 09 §3.2–§3.3, Q2) ----------
  function scorecard(state, contractId, nowInput) {
    var now = toNow(nowInput, state);
    var contract = findContract(state, contractId);
    if (!contract) return { error: 'contract-not-found', contractId: contractId };
    var contractor = findContractor(state, contract.contractorId);

    // Nhóm 1 — Critical Control Performance (30). Ngoại lệ band nhóm 1 (Q6):
    // có CC Mất hiệu lực → 0đ; chỉ Suy giảm → tối đa 50đ; 100% hiệu lực → 100đ.
    var ccs = byContract(state.criticalControls, contractId);
    var ccBorrowedFlag = false;
    if (!ccs.length && contract.contractorId) {
      ccs = (state.criticalControls || []).filter(function (c) { return c.contractorId === contract.contractorId; });
      ccBorrowedFlag = ccs.length > 0;
    }
    /* K1: phân loại CC theo canonical WsCore (đồng nghĩa/phủ định) + CC cũ đã
       thay thế hợp lệ không tính vào CC đang hoạt động/chặn việc hiện tại. */
    var ccCore = wsCore();
    function ccCanon(c) {
      return ccCore && ccCore.canonicalCcStatus ? ccCore.canonicalCcStatus(c.status) : c.status;
    }
    function ccSuperseded(c) {
      return !!(ccCore && ccCore.isCcSuperseded && ccCore.isCcSuperseded(state, c));
    }
    var activeCC = ccs.filter(function (c) { return ccCanon(c) !== 'Hết hiệu lực' && !ccSuperseded(c); });
    var eff = activeCC.filter(function (c) { return ccCanon(c) === 'Có hiệu lực'; });
    var deg = activeCC.filter(function (c) { return ccCanon(c) === 'Suy giảm'; });
    var ineff = activeCC.filter(function (c) { return ccCanon(c) === 'Mất hiệu lực'; });
    var unv = activeCC.filter(function (c) { return ccCanon(c) === 'Chưa xác minh'; });
    var pend = activeCC.filter(function (c) { return ccCanon(c) === 'Chờ xác minh lại'; });
    var exp = ccs.filter(function (c) { return ccCanon(c) === 'Hết hiệu lực' && !ccSuperseded(c); });
    var ccBorrowed = ccBorrowedFlag;
    // (QA-012) pct = hiệu lực/hoạt động THẬT; band bị trần bởi trạng thái xấu nhất:
    // Mất hiệu lực → 0đ; Suy giảm/Chưa xác minh/Chờ xác minh lại → tối đa 50đ.
    function ccGroup(ineffList, degList, labelSuffix) {
      var g;
      if (!activeCC.length) {
        g = { key: 'cc', status: 'na', numerator: null, denominator: 0, pct: null, band: null, bandScore: null, contribution: null };
      } else {
        var pct = round(eff.length / activeCC.length * 100, 2);
        var b = bandOf(pct);
        var score = b.score, band = b.band;
        if (ineffList.length) { score = 0; band = 'D'; }
        else if (degList.length || unv.length || pend.length) { score = Math.min(score, 50); if (score === 50) band = 'C'; }
        g = { key: 'cc', status: 'ok', numerator: eff.length, denominator: activeCC.length, pct: pct,
          band: band, bandScore: score, contribution: round(score * WEIGHTS.cc / 100, 2) };
      }
      g.label = 'Critical Control Performance' + (labelSuffix || '');
      g.weight = WEIGHTS.cc;
      g.definition = '% CC Có hiệu lực = số CC Có hiệu lực / tổng số CC đang hoạt động (CC Hết hiệu lực không tính vào mẫu số). Mất hiệu lực trong kỳ → nhóm 0đ; suy giảm/chưa xác minh → tối đa 50đ.';
      g.source = 'criticalControls + controlVerifications' + (ccBorrowed ? ' (hợp đồng không có CC riêng — dùng CC của pháp nhân, ghi rõ nguồn)' : '');
      var ev = [];
      if (ineffList.length) ev.push('CC mất hiệu lực: ' + ineffList.map(function (c) { return c.id; }).join(', '));
      if (degList.length) ev.push('CC suy giảm: ' + degList.map(function (c) { return c.id; }).join(', '));
      if (unv.length) ev.push('CC chưa xác minh: ' + unv.map(function (c) { return c.id; }).join(', '));
      if (pend.length) ev.push('CC chờ xác minh lại: ' + pend.map(function (c) { return c.id; }).join(', '));
      g.evidence = ev.length ? ev.join(' · ') : 'Tất cả CC đang hoạt động đều Có hiệu lực (' + eff.length + '/' + activeCC.length + ').';
      if (g.status === 'na') { g.definition += ' Không có CC đang hoạt động → N/A.'; g.evidence = 'Không có dữ liệu CC cho hợp đồng này trong kỳ.'; }
      return g;
    }
    // Điểm KỲ đánh giá giữ lịch sử: CC từng Mất hiệu lực/Suy giảm trong kỳ (history)
    // vẫn tính vào điểm kỳ dù đã khôi phục; trạng thái HIỆN TẠI tính riêng (HSE-008).
    var periodIneff = ineff.slice(), periodDeg = deg.slice();
    activeCC.forEach(function (c) {
      (c.history || []).forEach(function (h) {
        if (norm(h.from) === 'mat hieu luc' && periodIneff.indexOf(c) < 0) periodIneff.push(c);
        if (norm(h.from) === 'suy giam' && periodDeg.indexOf(c) < 0) periodDeg.push(c);
      });
    });
    var gCC = ccGroup(periodIneff, periodDeg, '');
    var gCCCurrent = ccGroup(ineff, deg, ' (hiện tại)');

    // Project HSSE Operational KPI (KHÔNG vào điểm nhà thầu — Phase 1.1 A4):
    // Verification/Monitoring/Assurance là hoạt động của Ban HSSE chủ đầu tư,
    // đo vận hành dự án, không đo trách nhiệm nhà thầu.
    var verifs = byContract(state.verificationChecks, contractId)
      .filter(function (r) { return norm(r.checkType) === 'verification'; });
    var verDone = verifs.filter(function (r) { return norm(r.status) === 'da hoan thanh'; });
    var gAs = groupFromPct('assurance', 'Verification, Monitoring & Assurance (Operational KPI)', 0,
      verDone.length, verifs.length,
      '% Verification hoàn thành theo kế hoạch của Ban HSSE = số check Verification đã hoàn thành / tổng số check Verification theo kế hoạch. Chỉ số vận hành dự án — không chấm vào Contractor Performance Scorecard.',
      'verificationChecks (checkType = Verification)');
    gAs.weight = null; gAs.contribution = null;

    // Nhóm 3 — Control of Work & SIMOPS (15): % PTW tuân thủ (thời gian thực).
    var ptwOpen = byContract(state.ptw, contractId).filter(isPtwOpen);
    var ptwOver = ptwOpen.filter(function (r) { return isPtwOverdueByTime(r, now); });
    var ptwClosed = byContract(state.ptwClosed, contractId);
    var ptwClosedOnTime = ptwClosed.filter(function (r) { return r.closedOnTime === true; });
    var cowNum = (ptwOpen.length - ptwOver.length) + ptwClosedOnTime.length;
    var cowDen = ptwOpen.length + ptwClosed.length;
    var gCow = groupFromPct('cow', 'Control of Work & SIMOPS', WEIGHTS.cow, cowNum, cowDen,
      '% PTW tuân thủ = (PTW mở không quá hạn theo thời gian thực + PTW đã đóng đúng hạn) / (PTW mở + PTW đã đóng trong kỳ).',
      'ptw (mở, tính quá hạn theo expiry) + ptwClosed');
    gCow.note = 'PTW-1042 (đã hết hạn hiệu lực nhưng trạng thái chưa cập nhật) tính là quá hạn theo thời gian thực.';

    // Nhóm 4 — NCR/CAPA Effectiveness (15): % NCR đóng đúng hạn.
    var ncrClosed = byContract(state.ncrsClosed, contractId);
    var ncrOnTime = ncrClosed.filter(function (r) { return r.closedOnTime === true; });
    var gNcr = groupFromPct('ncrcapa', 'NCR/CAPA & Corrective Action Effectiveness', WEIGHTS.ncrcapa,
      ncrOnTime.length, ncrClosed.length,
      '% NCR đóng đúng hạn = số NCR đóng trong hạn / số NCR đã đóng trong kỳ (Major/Minor riêng; Observation không tính).',
      'ncrsClosed');
    gNcr.recurrence = null;
    gNcr.note = 'Chưa có dữ liệu tái phát NCR Major trong dữ liệu mô phỏng → không hạ band vì tái phát (ghi rõ, không giả định = 0).';

    // Nhóm 5 — Competency, Training & Contractual Compliance (15): % chứng chỉ còn hiệu lực.
    var trainings = byContract(state.trainingRecords, contractId);
    var trainValid = trainings.filter(function (r) { return norm(r.status) === 'con hieu luc'; });
    var gCom = groupFromPct('competency', 'Competency, Training & Contractual Compliance', WEIGHTS.competency,
      trainValid.length, trainings.length,
      '% chứng chỉ còn hiệu lực = số TrainingRecord Còn hiệu lực / tổng số TrainingRecord của hợp đồng.',
      'trainingRecords');

    var groups = { cc: gCC, cow: gCow, ncrcapa: gNcr, competency: gCom };
    var groupsCurrent = { cc: gCCCurrent, cow: gCow, ncrcapa: gNcr, competency: gCom };
    var operationalKpi = { assurance: gAs,
      note: 'Project HSSE Operational KPI — vận hành Ban HSSE/dự án, tách khỏi Contractor Performance Scorecard (Phase 1.1 A4). Không dùng để chấm/chế tài nhà thầu.' };
    var withData = Object.keys(groups).filter(function (k) { return groups[k].status === 'ok'; });
    var naGroups = Object.keys(groups).filter(function (k) { return groups[k].status === 'na'; });
    var totalWeight = withData.reduce(function (s, k) { return s + groups[k].weight; }, 0);
    var totalScore = null, grade = null, ratingStatus = 'ok';
    if (naGroups.length >= 2) {
      ratingStatus = 'insufficient-data'; // file 09 §3.2: ≥2 thành phần N/A → không công bố hạng
    } else if (withData.length) {
      var weighted = withData.reduce(function (s, k) { return s + groups[k].bandScore * groups[k].weight; }, 0);
      totalScore = round(weighted / totalWeight, 2);
      grade = gradeOf(totalScore);
    } else {
      ratingStatus = 'insufficient-data';
    }

    var currentScore = null, currentGrade = null;
    if (ratingStatus === 'ok' && withData.length) {
      var wCur = withData.reduce(function (s, k) { return s + groupsCurrent[k].bandScore * groupsCurrent[k].weight; }, 0);
      currentScore = round(wCur / totalWeight, 2);
      currentGrade = gradeOf(currentScore);
    }

    // Đầu ra 2 — Critical Control Status (đếm theo từng trạng thái Q-KT5).
    var ccStatus = {
      effective: eff.length, degraded: deg.length,
      ineffective: ineff.map(function (c) { return c.id; }),
      unverified: unv.length, pendingReverification: pend.length, expired: exp.length,
      total: ccs.length, active: activeCC.length,
      summary: ineff.length
        ? ('0' + ineff.length + ' CC mất hiệu lực (' + ineff.map(function (c) { return c.id; }).join(', ') + ') / 0' + eff.length + ' hiệu lực / 0' + deg.length + ' suy giảm')
        : (eff.length + ' CC hiệu lực / ' + deg.length + ' suy giảm / 0 mất hiệu lực'),
      ineffectiveDetail: ineff.map(function (c) {
        return { id: c.id, name: c.name, zone: c.zone, affectedScope: c.affectedScope || null, lastVerified: c.lastVerified || null };
      })
    };

    // Đầu ra 3 — Operating Eligibility (file 09 §3.3): I1 một nguồn sự thật
    // WsCore.operatingEligibility dùng chung Scorecard KPI/WsCore/báo cáo
    // scorecard/Passport/trang chủ/canStart/authorizeExecution. KPI chỉ truyền
    // stage hiệu lực (stageGateOf) + hạng Performance Rating của chính KPI;
    // thứ tự hạ cấp FAT/đình chỉ/incidentHold/Stop Work đang mở (I2: chưa
    // "Đã gỡ")/CC mất hiệu lực/hạng D/chưa induction/Stage-Gate nằm ở WsCore.
    var stageInfo = stageGateOf(state, contract, now);
    var recs = recordableIncidents(state, contractId);
    var hasFAT = recs.some(function (i) { return incidentType(i) === 'FAT'; });
    var coreElig = wsCore();
    var eligObj = coreElig.operatingEligibility(state, contract, now, {
      stage: stageInfo.stage, stageSource: stageInfo.source,
      gateBlockers: stageInfo.blockers, grade: grade,
      declaredStage: contract.stageGateState || contract.gateState || '',
      g3Status: stageInfo.g3Status });
    var eligibility = eligObj.status;

    // Đầu ra 4 — Contractual Status (file 09 §3.3–§3.4). Scorecard KHÔNG tự đình
    // chỉ hợp đồng và KHÔNG tự quyết Do Not Use: tối đa là "Đề xuất Do Not Use";
    // "Do Not Use" chỉ khi đã có quyết định chính thức (contractor.doNotUse).
    var ncrOver = overdueNCR(state, now);
    var majorOverdue = ncrOver.items.filter(function (i) {
      return i.contractId === contractId && norm(i.level) === 'major';
    }).length;
    var hours = hoursForContract(state, contractId);
    var trirVal = hours > 0 ? round(recs.length * 200000 / hours, 4) : null;
    var dnuTrigger = hasFAT || (trirVal != null && trirVal > DNU_TRIR_THRESHOLD && majorOverdue > 0);
    var formalDNU = !!(contractor && contractor.doNotUse === true) ||
      (contract.scorecard && contract.scorecard.contractualStatus === 'Do Not Use');
    var contractual = { status: 'Bình thường', hseipRequired: false, doNotUseStage: 'none', note: '' };
    if (formalDNU) {
      contractual.status = 'Do Not Use';
      contractual.doNotUseStage = 'formal';
      contractual.note = 'Đã có quyết định Do Not Use chính thức trong hồ sơ (không phải do scorecard tự quyết).';
    } else if (dnuTrigger) {
      contractual.status = 'Đề xuất Do Not Use';
      contractual.doNotUseStage = 'proposed';
      contractual.note = 'Đủ điều kiện đề xuất Do Not Use (§3.4: FAT, hoặc TRIR > 0,50 kèm NCR Major quá hạn). Quyết định cuối thuộc cấp có thẩm quyền hợp đồng/GĐDA (Q3).';
    } else {
      /* Phase 1.1 A4: điểm/hạng không tự động chế tài — HSEIP/hạn chế
         xét thầu chỉ là ĐỀ XUẤT (PROPOSED) chờ cấp có thẩm quyền quyết. */
      contractual.hseipRequired = false;
      contractual.hseipProposed = (grade === 'C' || grade === 'D');
      contractual.note = grade === 'C'
        ? 'Hạng C: ĐỀ XUẤT HSEIP có deadline (PROPOSED — chờ cấp có thẩm quyền phê duyệt, scorecard không tự áp chế tài; trạng thái vẫn Bình thường).'
        : (grade === 'D' ? 'Hạng D: ĐỀ XUẤT HSEIP + xem xét hạn chế xét thầu mới (PROPOSED — chờ cấp có thẩm quyền phê duyệt, scorecard không tự áp chế tài).'
        : 'Chưa đủ điều kiện đề xuất Do Not Use.');
    }

    // TRIR/LTIR hiển thị RIÊNG kèm giờ công — không chấm vào hạng (§3.6).
    var ltiCases = recs.filter(function (i) {
      var t = incidentType(i); return t === 'FAT' || t === 'LTI';
    }).length;
    var dataQuality = {
      hours: hours,
      hoursSource: 'contractHoursYTD (Σ representedHours — fixture có trọng số lấy mẫu)',
      workersFixture: state.scale || 'fixture',
      samplingNote: 'Dữ liệu mô phỏng rút gọn: 118 lao động mẫu đại diện ~4,8 triệu giờ — dùng để kiểm chứng công thức, không phải số liệu vận hành thật.',
      period: 'lăn 12 tháng tới 11/12/2026',
      recordableCases: recs.length,
      ltiCases: ltiCases,
      qualityLabel: hours > 0 ? 'Đủ giờ công để tính (dữ liệu giả lập)' : 'Không đủ giờ công — không tính được',
      sufficient: hours > 0,
      warnings: hours > 0 ? [] : ['Không có giờ công → TRIR/LTIR không tính được.']
    };

    return {
      contractId: contractId, contractorId: contract.contractorId,
      period: 'lăn 12 tháng tới 11/12/2026',
      asOf: now.toISOString(), formulaVersion: FORMULA_VERSION, weights: clone(WEIGHTS),
      operationalKpi: operationalKpi,
      performanceRating: {
        score: totalScore, grade: grade, status: ratingStatus,
        periodScore: totalScore, periodGrade: grade,
        currentScore: currentScore, currentGrade: currentGrade,
        groups: groups, groupsCurrent: groupsCurrent, naGroups: naGroups,
        totalWeightUsed: totalWeight,
        note: ratingStatus === 'insufficient-data'
          ? ('Không công bố hạng: ' + naGroups.length + ' thành phần N/A (' + naGroups.join(', ') + '). Chỉ công bố 3 đầu ra còn lại + TRIR/LTIR.')
          : 'Điểm KỲ đánh giá nhà thầu (chốt, giữ lịch sử CC mất hiệu lực trong kỳ) = Σ(điểm band × trọng số) / Σ(trọng số có dữ liệu), trọng số PROPOSED/DEMO PARAMETER 30/15/15/15 (CC/CoW/NCR-CAPA/Competency — chỉ đo trách nhiệm nhà thầu; Assurance thuộc Project HSSE Operational KPI riêng). Trạng thái hiện tại tính lại riêng — khôi phục CC chỉ đổi trạng thái hiện tại, không xóa dấu vết kỳ. Điểm không tự động chế tài.'
      },
      criticalControlStatus: ccStatus,
      operatingEligibility: eligObj,
      contractualStatus: contractual,
      capabilityAssessment: capabilityAssessment(state, contract, contractor, now),
      trir: trirVal, ltir: hours > 0 ? round(ltiCases * 200000 / hours, 4) : null,
      recordableCases: recs.length,
      ltiCases: ltiCases,
      recordableDetail: recs.map(function (i) { return i.id + ' (' + i.type + ')'; }),
      hours: hours, dataQuality: dataQuality
    };

    function clone(o) { return JSON.parse(JSON.stringify(o)); }
    function groupFromPct(key, label, weight, num, den, definition, source) {
      var g = { key: key, label: label, weight: weight, numerator: num, denominator: den, definition: definition, source: source };
      if (!den) {
        g.status = 'na'; g.pct = null; g.band = null; g.bandScore = null; g.contribution = null;
        g.evidence = 'Không có dữ liệu / không có hoạt động được kiểm chứng trong kỳ → N/A (không tự cho 100đ).';
        return g;
      }
      var pct = round(num / den * 100, 2);
      var b = bandOf(pct);
      g.status = 'ok'; g.pct = pct; g.band = b.band; g.bandScore = b.score;
      g.contribution = round(b.score * weight / 100, 2);
      g.evidence = num + '/' + den + ' = ' + fmtVi(pct) + '% → band ' + b.band + ' (' + b.score + 'đ).';
      return g;
    }
  }

  // ---------- AUD-008: một hàm "đã hoàn thành" duy nhất cho kiểm chứng ----------
  // Verification: status chuẩn hóa == "Đã hoàn thành" (không khớp chuỗi con —
  // "Chưa hoàn thành" chứa "hoàn thành" nhưng KHÔNG phải đã xong).
  // START: xong khi có completedDate (phân biệt "Đúng hạn"/"Trễ" là xong đúng/trễ hạn).
  // Monitoring: xong khi status "Đã thực hiện" (hoặc "Đã hoàn thành").
  function isVerifDone(v) {
    if (!v) return false;
    var ct = norm(v.checkType || '');
    if (ct === 'start') return !!v.completedDate;
    if (ct === 'monitoring') return norm(v.status) === 'da thuc hien' || norm(v.status) === 'da hoan thanh';
    if (v.completedDate && norm(v.status) === 'da hoan thanh') return true;
    return norm(v.status) === 'da hoan thanh';
  }
  function verifOverdue(v, now) {
    if (isVerifDone(v)) return false;
    var due = parseTime(v.plannedDate || v.dueDate || v.date);
    return !!due && due.getTime() < now.getTime();
  }

  // ---------- AUD-007: KPI leading tính từ dữ liệu (không dùng kpisReference) ----------
  function leadingKpis(state, nowInput) {
    var now = toNow(nowInput, state);
    var verifs = (state.verificationChecks || []).filter(function (r) { return norm(r.checkType) === 'verification'; });
    var verDone = verifs.filter(isVerifDone);
    var closed = state.ncrsClosed || [];
    var closedOnTime = closed.filter(function (r) { return r.closedOnTime === true; });
    return {
      verificationCompletedPct: verifs.length ? round(verDone.length / verifs.length * 100, 2) : null,
      verificationDone: verDone.length, verificationTotal: verifs.length,
      verificationOverdue: verifs.filter(function (v) { return verifOverdue(v, now); }).map(function (v) { return v.id; }),
      ncrClosedOnTimePct: closed.length ? round(closedOnTime.length / closed.length * 100, 2) : null,
      ncrClosedOnTime: closedOnTime.length, ncrClosedTotal: closed.length,
      startDone: (state.verificationChecks || []).filter(function (r) { return norm(r.checkType) === 'start' && isVerifDone(r); }).length,
      startTotal: (state.verificationChecks || []).filter(function (r) { return norm(r.checkType) === 'start'; }).length,
      method: 'Tính từ hồ sơ kiểm chứng và NCR đã đóng trong dữ liệu mô phỏng. Số tham chiếu thiết kế không hiển thị làm KPI.',
      thresholdPct: 90
    };
  }

  // ---------- canStart (HSE-002): sẵn sàng bắt đầu từ G3, KHÔNG phải G7 ----------
  // G7 là gate đóng hợp đồng (đánh giá cuối) — không quyết việc bắt đầu.
  // Điều kiện cấp hợp đồng: G3 Đạt/Đạt có điều kiện còn hiệu lực + vòng đời được
  // phép + không incidentHold/Tạm đình chỉ/Do Not Use. Bắt đầu TỪNG công việc còn
  // cần điều kiện G4 của công việc đó + ExecutionAuthorization (Rules kiểm tra).
  function canStart(state, contractId, nowInput) {
    var now = toNow(nowInput, state);
    var contract = findContract(state, contractId);
    if (!contract) return { canStart: false, code: 'NOT_FOUND', reason: 'Không tìm thấy hợp đồng ' + contractId + '.' };
    var g3 = (state.gates || []).find(function (g) { return g.contractId === contractId && g.gateCode === 'G3'; }) || null;
    var g7 = (state.gates || []).find(function (g) { return g.contractId === contractId && g.gateCode === 'G7'; }) || null;
    /* H1: một nguồn sự thật Stage-Gate/G3 với scorecard eligibility + WsCore —
       workspace tính từ hồ sơ/gate thật (bản ghi G3 workspace mang trạng thái
       Stage-Gate "Đủ điều kiện", không phải "Đạt" của fixture). */
    var stageInfo = stageGateOf(state, contract, now);
    var g3Status = stageInfo.source === 'ws-gate' ? stageInfo.stage
      : (g3 ? g3.status : 'Chưa có dữ liệu');
    var g7Status = g7 ? g7.status : 'Chưa có dữ liệu';
    var reasons = [];
    var ok = true;
    if (stageInfo.stage !== 'Đủ điều kiện' && stageInfo.stage !== 'Đạt có điều kiện') {
      ok = false; reasons.push('G3 (sẵn sàng huy động) đang "' + g3Status + '" — chưa đạt'
        + (stageInfo.blockers != null ? ' (còn ' + stageInfo.blockers + ' hồ sơ bắt buộc chưa đạt)' : '') + '.');
    }
    if (stageInfo.source !== 'ws-gate' && g3 && g3.validUntil && parseTime(g3.validUntil) && parseTime(g3.validUntil).getTime() < now.getTime()) {
      ok = false; reasons.push('G3 đã hết hiệu lực (' + g3.validUntil + ') — cần đánh giá lại.');
    }
    var core = wsCore();
    var lifecycle = (core && core.effectiveLifecycleState && isWorkspaceState(state, contract))
      ? core.effectiveLifecycleState(state, contract, now) : (contract.lifecycleState || '');
    var lc = norm(lifecycle);
    if (['dang thi cong', 'dang huy dong', 'da trao thau'].indexOf(lc) < 0) {
      ok = false; reasons.push('Vòng đời "' + (lifecycle || '—') + '" không được bắt đầu việc mới.');
    }
    if (contract.incidentHold) { ok = false; reasons.push('Đang bị giữ do sự cố nghiêm trọng — chờ quyết định A1.'); }
    /* I1: canStart dùng cùng Operating Eligibility một nguồn — stage Đủ/Đạt có
       điều kiện nhưng còn Stop Work đang mở (chưa "Đã gỡ")/CC mất hiệu lực/chưa
       induction/FAT/đình chỉ/hạng D thì không bắt đầu việc mới. */
    var elig = scorecard(state, contractId, now).operatingEligibility;
    if (elig.downgrade && elig.downgrade !== 'stage') {
      ok = false; reasons.push('Operating Eligibility: ' + elig.status + ' — ' + elig.reason);
    }
    if (core && core.ccWorkBlockers) {
      var ccBlock = core.ccWorkBlockers(state, (state.criticalControls || [])
        .filter(function (x) { return x.contractId === contractId; }));
      if (ccBlock.length) {
        ok = false;
        reasons.push('Kiểm soát trọng yếu bắt buộc chưa xác minh/suy giảm/mất hiệu lực: '
          + ccBlock.map(function (x) { return x.id + ' (' + x.status + ')'; }).join(', ')
          + ' — chặn bắt đầu việc trong phạm vi.');
      }
    }
    var contractor = findContractor(state, contract.contractorId);
    if (contractor && contractor.doNotUse === true) { ok = false; reasons.push('Nhà thầu đang Do Not Use chính thức.'); }
    var conditional = stageInfo.stage === 'Đạt có điều kiện';
    return { canStart: ok, code: ok ? 'OK' : 'NOT_STARTABLE', g3Status: g3Status, g7Status: g7Status,
      stageGateState: stageInfo.stage, gateBlockers: stageInfo.blockers,
      conditional: conditional, lifecycleState: lifecycle || null,
      operatingEligibility: elig,
      asOf: now.toISOString(),
      reason: ok
        ? ('G3 ' + g3Status + (conditional ? ' (chỉ A1 quyết cho phép làm việc có điều kiện)' : '') + ' + Operating Eligibility "' + elig.status + '" + vòng đời "' + lifecycle + '" + không bị giữ. Bắt đầu từng công việc vẫn cần đủ điều kiện G4 của công việc đó và ExecutionAuthorization. G7 (' + g7Status + ') là gate đóng hợp đồng, không quyết việc bắt đầu.')
        : reasons.join(' ') + ' G7 (' + g7Status + ') là gate đóng hợp đồng, không phải điều kiện bắt đầu.' };
  }

  // ---------- AUD-009: đếm mục mở phân biệt theo ID (Set), không đếm trùng ----------
  function zoneOpenItems(state) {
    var seen = {}, byZone = {};
    function add(list, kind) {
      (list || []).forEach(function (r) {
        if (!r || !r.id || seen[r.id]) return;
        seen[r.id] = kind;
        var z = r.zone || null;
        if (!byZone[z]) byZone[z] = { ids: [], byKind: {} };
        byZone[z].ids.push(r.id);
        byZone[z].byKind[kind] = (byZone[z].byKind[kind] || 0) + 1;
      });
    }
    var isOpen = function (r) { return !/^(da dong|dong|da go|closed|released|hoan thanh|da cap xong)\b/.test(norm(r.status || r.state || '')); };
    add((state.ptw || []).filter(isOpen), 'ptw');
    add((state.ncrs || []).filter(isOpen), 'ncr');
    add((state.stopWorks || []).filter(isStopWorkOpen), 'stopwork');
    add((state.incidents || []).filter(isOpen), 'incident');
    var total = Object.keys(seen).length;
    var unzoned = byZone[null] ? byZone[null].ids.slice() : [];
    return { total: total, byZone: byZone, unzoned: unzoned,
      note: 'Đếm phân biệt theo mã: mỗi mục mở chỉ đếm một lần ở khu vực của nó.' };
  }

  // ---------- SIMOPS: xung đột theo MA TRẬN TƯƠNG THÍCH loại việc (HSE-010) ----------
  // Chỉ cặp loại việc không tương thích (hàn cắt × nâng hạ/trên cao/không gian
  // hạn chế/mặt nước; nâng hạ × trên cao/mặt nước/không gian hạn chế; thử áp ×
  // hàn cắt) cùng khu vực + chồng khung giờ mới là xung đột — không phải mọi
  // cặp PTW chồng giờ (626 cặp cũ làm loãng tín hiệu phối hợp của A4).
  function workTypeClass(type) {
    var n = norm(type || '');
    if (/han cat|hot work/.test(n)) return 'hot-work';
    if (/nang ha|cau lon|lifting/.test(n)) return 'lifting';
    if (/tren cao|height/.test(n)) return 'height';
    if (/khong gian han che|confined/.test(n)) return 'confined';
    if (/mat nuoc|water/.test(n)) return 'water';
    if (/thu ap|pressure/.test(n)) return 'pressure';
    if (/dien|electrical/.test(n)) return 'electrical';
    return 'routine';
  }
  var INCOMPATIBLE = {
    'hot-work': ['lifting', 'height', 'confined', 'water', 'pressure'],
    'lifting': ['hot-work', 'height', 'water', 'confined'],
    'height': ['hot-work', 'lifting'],
    'confined': ['hot-work', 'lifting'],
    'water': ['hot-work', 'lifting'],
    'pressure': ['hot-work'],
    'electrical': [],
    'routine': []
  };
  function typesIncompatible(aType, bType) {
    var a = workTypeClass(aType), b = workTypeClass(bType);
    return (INCOMPATIBLE[a] || []).indexOf(b) >= 0;
  }
  function simopsConflicts(state, nowInput) {
    var now = toNow(nowInput, state);
    // PTW đã tạm dừng (SIMOPS) không còn xung đột đang hoạt động.
    var open = (state.ptw || []).filter(function (x) {
      return isPtwOpen(x) && norm(x.status || '').indexOf('tam dung') !== 0;
    });
    var conflicts = [];
    for (var i = 0; i < open.length; i++) {
      for (var j = i + 1; j < open.length; j++) {
        var a = open[i], b = open[j];
        if ((a.zone || null) !== (b.zone || null) || !a.zone) continue;
        if (!typesIncompatible(a.type, b.type)) continue;
        var aFrom = parseTime(a.issued), aTo = parseTime(a.expiry);
        var bFrom = parseTime(b.issued), bTo = parseTime(b.expiry);
        // PTW quá hạn mà vẫn mở = việc đang tiếp diễn quá hạn → cửa sổ hiệu lực
        // kéo dài tới thời điểm mô phỏng khi xét xung đột đồng thời.
        if (aTo && aTo.getTime() < now.getTime()) aTo = now;
        if (bTo && bTo.getTime() < now.getTime()) bTo = now;
        if (!aFrom || !aTo || !bFrom || !bTo) continue;
        if (aFrom.getTime() >= bTo.getTime() || bFrom.getTime() >= aTo.getTime()) continue;
        var over = isPtwOverdueByTime(a, now) || isPtwOverdueByTime(b, now);
        conflicts.push({ zone: a.zone, a: a.id, b: b.id, aType: a.type || null, bType: b.type || null,
          aContractor: a.contractor || null, bContractor: b.contractor || null,
          overlapFrom: new Date(Math.max(aFrom.getTime(), bFrom.getTime())).toISOString(),
          overlapTo: new Date(Math.min(aTo.getTime(), bTo.getTime())).toISOString(),
          involvesOverdue: over, severity: over ? 'Cao' : 'Trung bình',
          rule: 'Loại việc không tương thích cùng khu vực + chồng khung giờ → A4 phối hợp/tách biệt bằng văn bản trước khi cấp phép mới.' });
      }
    }
    function needsCoord(c) {
      return c.aContractor !== c.bContractor || c.involvesOverdue;
    }
    return { asOf: now.toISOString(), count: conflicts.length, conflicts: conflicts,
      needsCoordination: conflicts.filter(needsCoord).length,
      scenarios: (state.simops && state.simops.scenarios) || [],
      method: 'Cặp PTW đang mở cùng khu vực, chồng khung giờ VÀ loại việc không tương thích theo ma trận SIMOPS (hàn cắt × nâng hạ/trên cao/không gian hạn chế/mặt nước/thử áp; nâng hạ × trên cao/mặt nước). "Cần phối hợp" = khác nhà thầu hoặc có PTW quá hạn.' };
  }

  // ---------- Xu hướng theo tháng: CHỈ từ bản ghi có ngày thật trong seed ----------
  function monthlyTrends(state) {
    var months = {};
    function bump(dateStr, key) {
      if (!dateStr) return;
      var m = String(dateStr).slice(0, 7);
      if (!/^\d{4}-\d{2}$/.test(m)) return;
      if (!months[m]) months[m] = { month: m, ncrClosed: 0, ncrClosedOnTime: 0, ptwClosed: 0, verifDone: 0 };
      months[m][key]++;
    }
    (state.ncrsClosed || []).forEach(function (r) { bump(r.closedDate, 'ncrClosed'); if (r.closedOnTime) bump(r.closedDate, 'ncrClosedOnTime'); });
    (state.ptwClosed || []).forEach(function (r) { bump(r.closedAt, 'ptwClosed'); });
    (state.verificationChecks || []).forEach(function (r) { if (r.completedDate) bump(r.completedDate, 'verifDone'); });
    var list = Object.keys(months).sort().map(function (k) { return months[k]; });
    return { months: list, count: list.length,
      note: list.length ? ('Chỉ ' + list.length + ' tháng có bản ghi có ngày trong dữ liệu mô phỏng (' + list.map(function (m) { return m.month; }).join(', ') + ') — không bịa thêm kỳ nào.') : 'Dữ liệu mô phỏng không có bản ghi theo kỳ → không vẽ xu hướng.' };
  }

  // ---------- Workload Simulator (Giai đoạn 4): Frequency × Duration, file 12 ----------
  // Hiện trường: nhu cầu = 74,25h kiểm chứng/tuần tra (tỉ lệ theo số nhà thầu ×
  // nhu cầu kiểm chứng) + 16h giấy tờ (tỉ lệ theo giao dịch/tuần). Năng lực =
  // (số người hiện trường − nghỉ − xử lý sự cố) × 32h + giờ tư vấn bổ sung.
  // A10: công thức file 12 §7.4 T_A10(N,p,e,t_r) = N×[p×(8+e×t_r)+(1−p)×15]/60 + (17−7,5p).
  // Ngưỡng A10 đã hiệu chỉnh ~52% (không dùng 21% cũ): adoption dưới ngưỡng →
  // giờ giấy tờ tăng vì giao dịch ngoài portal tốn 15 phút thay vì 8 phút.
  // KHÔNG đề xuất cắt kiểm chứng an toàn bắt buộc để giải quá tải.
  function workloadSim(state, params) {
    var p = params || (state && state.simParams) || {};
    function num(v, d) { var n = Number(v); return isNaN(n) ? d : n; }
    // UX-010: chặn tham số ngoài miền hợp lệ — không bao giờ ra null%/NaN/âm vô lý.
    var inputErrors = [];
    function clamp(key, v, lo, hi, label) {
      if (v < lo || v > hi) { inputErrors.push(label + ' = ' + v + ' ngoài miền hợp lệ (' + lo + '–' + hi + ') — đã giới hạn về ' + Math.min(hi, Math.max(lo, v)) + '.'); }
      return Math.min(hi, Math.max(lo, v));
    }
    var contractors = clamp('contractors', num(p.contractors, 45), 0, 200, 'Số nhà thầu');
    var verifPct = clamp('verificationDemandPct', num(p.verificationDemandPct, 100), 0, 300, 'Nhu cầu kiểm chứng (%)');
    var txPerWeek = clamp('txPerWeek', num(p.txPerWeek, 100), 0, 1000, 'Giao dịch/tuần');
    var portalRate = clamp('portalRate', num(p.portalRate, 0.9), 0, 1, 'Tỉ lệ portal');
    var errorRate = clamp('errorRate', num(p.errorRate, 0.1111), 0, 1, 'Tỉ lệ hồ sơ lỗi');
    var reworkMins = clamp('reworkMins', num(p.reworkMins, 17.5), 0, 120, 'Thời gian xử lý lại (phút)');
    var fieldStaff = clamp('fieldStaff', num(p.fieldStaff, 3), 0, 12, 'Người hiện trường');
    var absence = clamp('absenceField', num(p.absenceField, 0), 0, 12, 'Hiện trường nghỉ phép');
    var incident = clamp('incidentHandling', num(p.incidentHandling, 0), 0, 12, 'Hiện trường xử lý sự cố');
    var extraHrs = clamp('extraConsultantHrs', num(p.extraConsultantHrs, 0), 0, 200, 'Giờ tư vấn bổ sung');
    var a10Staff = clamp('a10Staff', num(p.a10Staff, 1), 0, 5, 'Người A10'), leaveA10 = !!p.leaveA10;
    if (absence + incident > fieldStaff) inputErrors.push('Nghỉ phép + xử lý sự cố (' + (absence + incident) + ') vượt số người hiện trường (' + fieldStaff + ') — năng lực hiện trường về 0, cần phương án dự phòng.');
    var fieldDemand = round(74.25 * (contractors / 45) * (verifPct / 100) + 16 * (txPerWeek / 100), 2);
    var fieldCapacity = Math.max(0, (fieldStaff - absence - incident)) * 32 + extraHrs;
    var fieldLoad = fieldCapacity > 0 ? round(fieldDemand / fieldCapacity * 100, 1) : null;
    var a10Hours = round(txPerWeek * (portalRate * (8 + errorRate * reworkMins) + (1 - portalRate) * 15) / 60 + (17 - 7.5 * portalRate), 2);
    var a10Capacity = leaveA10 ? Math.max(0, (a10Staff - 1)) * 32 : a10Staff * 32;
    var a10Load = a10Capacity > 0 ? round(a10Hours / a10Capacity * 100, 1) : null;
    function band(load) {
      if (load == null) return 'Không có năng lực';
      if (load <= 75) return 'Thoải mái';
      if (load <= 90) return 'Cao — chấp nhận được';
      if (load <= 100) return 'Sát trần';
      return 'QUÁ TẢI';
    }
    var warnings = [];
    if (fieldLoad != null && fieldLoad > 100) warnings.push('Nhóm hiện trường quá tải (' + fieldLoad + '%): dời việc không trọng yếu, điều phối B1/B2/B3, huy động tư vấn bổ sung — KHÔNG cắt kiểm chứng bắt buộc.');
    if (a10Load != null && a10Load > 100) warnings.push('A10 quá tải (' + a10Load + '%): tăng tỉ lệ portal / giảm tỉ lệ hồ sơ lỗi mới là biến quyết định.');
    // HSE-013: ngưỡng adoption phụ thuộc tỉ lệ lỗi e — 52% chỉ khi e ≈ 0;
    // e = 20% → ngưỡng ~71%. Cảnh báo theo cặp (p, e) từ chính mô hình A10.
    var a10At = function (pp) { return txPerWeek * (pp * (8 + errorRate * reworkMins) + (1 - pp) * 15) / 60 + (17 - 7.5 * pp); };
    var pThreshold = null;
    if (a10Capacity > 0 && a10At(1) <= a10Capacity && a10At(0) > a10Capacity) {
      var lo = 0, hi = 1;
      for (var it = 0; it < 40; it++) { var mid = (lo + hi) / 2; if (a10At(mid) > a10Capacity) lo = mid; else hi = mid; }
      pThreshold = round(hi, 2);
    } else if (a10Capacity > 0 && a10At(0) <= a10Capacity) pThreshold = 0;
    if (pThreshold !== null && portalRate < pThreshold) {
      warnings.push('Adoption p = ' + fmtVi(portalRate) + ' dưới ngưỡng cần thiết ~' + fmtVi(pThreshold * 100, 0) + '% tại tỉ lệ lỗi e = ' + fmtVi(errorRate * 100, 1) + '% (ngưỡng 52% chỉ đúng khi e ≈ 0; e = 20% → ngưỡng ~71%): hồ sơ ngoài portal tốn 15 phút/giao dịch thay vì 8 phút.');
    }
    if (absence > 0 && incident > 0) warnings.push('Vừa nghỉ phép vừa xử lý sự cố: năng lực hiện trường chỉ còn ' + fieldCapacity + 'h — kích hoạt phương án dự phòng ngay.');
    var options = ['Dời việc không trọng yếu sang tuần sau (không dời việc trọng yếu)', 'Điều phối chéo B1/B2/B3 theo khu vực', 'Huy động giờ tư vấn bổ sung (hiện +' + extraHrs + 'h)', 'Tăng adoption portal (p) và giảm tỉ lệ hồ sơ lỗi (e) để giảm tải A10', 'Tạm dừng cấp PTW mới ở khu vực quá tải cho tới khi đủ người chứng kiến'];
    return {
      params: { contractors: contractors, verificationDemandPct: verifPct, txPerWeek: txPerWeek, portalRate: portalRate, errorRate: errorRate, reworkMins: reworkMins, fieldStaff: fieldStaff, absenceField: absence, incidentHandling: incident, extraConsultantHrs: extraHrs, a10Staff: a10Staff, leaveA10: leaveA10 },
      field: { demandHrs: fieldDemand, capacityHrs: fieldCapacity, loadPct: fieldLoad, band: band(fieldLoad), baselineDemandHrs: 90.25, baselineCapacityHrs: 96 },
      a10: { hoursPerWeek: a10Hours, capacityHrs: a10Capacity, loadPct: a10Load, band: band(a10Load) },
      warnings: warnings, options: options, inputErrors: inputErrors,
      adoptionThreshold: pThreshold,
      adoptionNote: 'Ngưỡng adoption phụ thuộc tỉ lệ lỗi e: ~52% chỉ khi e ≈ 0; e = 20% → ngưỡng ~71%. Cảnh báo tính theo cặp (p, e) từ mô hình, không theo một mốc p cố định.',
      note: 'Mô hình Tần suất × Thời lượng. Năng lực kế hoạch 32h/tuần/người (giả định — DEMO PARAMETER); vị trí chuyên môn không thay thế hoàn toàn cho nhau; tổng giờ đủ không có nghĩa đủ nhân sự.'
    };
  }
  function workloadScenarios(state) {
    var base = (state && state.simParams) || {};
    function withOver(o) { var p = {}; Object.keys(base).forEach(function (k) { p[k] = base[k]; }); Object.keys(o).forEach(function (k) { p[k] = o[k]; }); return workloadSim(state, p); }
    return [
      { id: 'SC-1', name: 'Bình thường', sim: withOver({}) },
      { id: 'SC-2', name: '1 kỹ sư hiện trường nghỉ phép', sim: withOver({ absenceField: 1 }) },
      { id: 'SC-3', name: '1 nghỉ phép + 1 xử lý sự cố', sim: withOver({ absenceField: 1, incidentHandling: 1 }) },
      { id: 'SC-4', name: 'Hồ sơ EPC tăng đột biến (200 giao dịch/tuần)', sim: withOver({ txPerWeek: 200 }) },
      { id: 'SC-5', name: 'Dữ liệu EPC chất lượng kém (lỗi 30%, portal 60%)', sim: withOver({ errorRate: 0.3, portalRate: 0.6 }) },
      { id: 'SC-6', name: 'Nhiều công việc trọng yếu đồng thời (nhu cầu kiểm chứng 150%)', sim: withOver({ verificationDemandPct: 150 }) }
    ];
  }

  // ---------- Adoption p (RR-06): tỉ lệ TOÀN BỘ giao dịch qua portal ----------
  function adoption(state) {
    var subs = state.portalSubmissions || [];
    var portal = subs.filter(function (r) { return norm(r.channel) === 'portal'; }).length;
    var errors = subs.filter(function (r) { return r.hasError === true; }).length;
    return {
      p: subs.length ? round(portal / subs.length, 4) : null,
      portal: portal, total: subs.length,
      nonPortal: subs.length - portal, errors: errors,
      errorRateAmongPortal: portal ? round(subs.filter(function (r) { return norm(r.channel) === 'portal' && r.hasError === true; }).length / portal, 4) : null,
      method: 'p = số giao dịch qua portal / TỔNG SỐ giao dịch (mọi kênh), không phải chỉ giao dịch đúng chuẩn.',
      note: 'Mẫu 20 giao dịch tuần 48–49 (dữ liệu mô phỏng). p = 18/20 = 0,90.'
    };
  }

  // ---------- Dashboard toàn dự án ----------
  function dashboard(state, nowInput) {
    var now = toNow(nowInput, state);
    var ptw = overduePTW(state, now);
    var ncr = overdueNCR(state, now);
    var ad = adoption(state);
    var hoursTotal = (state.contractHoursYTD || []).reduce(function (s, c) { return s + (c.hoursWorkedYTD || 0); }, 0);
    var recs = (state.incidents || []).filter(function (i) {
      return ['FAT', 'LTI', 'MTC', 'RWDC'].indexOf(incidentType(i)) >= 0;
    });
    var lti = recs.filter(function (i) {
      var t = incidentType(i); return t === 'FAT' || t === 'LTI';
    }).length;
    var ccByStatus = {};
    (state.criticalControls || []).forEach(function (c) {
      var k = c.status || '(không rõ)';
      ccByStatus[k] = (ccByStatus[k] || 0) + 1;
    });
    var stopOpen = (state.stopWorks || []).filter(isStopWorkOpen);
    var gradeCounts = { A: 0, B: 0, C: 0, D: 0 };
    var graded = 0, notGraded = 0;
    var eligibilityCounts = {};
    (state.contracts || []).forEach(function (c) {
      var sc = scorecard(state, c.id, now);
      if (sc.error) { notGraded++; return; }
      if (sc.performanceRating.status === 'ok' && sc.performanceRating.grade) {
        graded++; gradeCounts[sc.performanceRating.grade]++;
      } else { notGraded++; }
      var e = sc.operatingEligibility.status;
      eligibilityCounts[e] = (eligibilityCounts[e] || 0) + 1;
    });
    var alerts = [];
    if (ptw.aboveThreshold) alerts.push({ code: 'R-PTW-OVERDUE', level: 'red', message: 'PTW quá hạn ' + ptw.count + '/' + ptw.open + ' (' + fmtVi(ptw.rate * 100, 1) + '%) vượt ngưỡng 5% (DEMO PARAMETER).' });
    if (ncr.byReason.remediationOverdue.length) alerts.push({ code: 'R-NCR-MAJOR', level: 'red', message: 'NCR Major quá hạn khắc phục: ' + ncr.byReason.remediationOverdue.join(', ') + ' — leo thang A1 ngay.' });
    if (ncr.byReason.ownerVerificationOverdue.length) alerts.push({ code: 'R-NCR-VERIFY', level: 'amber', message: 'NCR chờ Owner xác minh quá hạn: ' + ncr.byReason.ownerVerificationOverdue.join(', ') + '.' });
    var dashCore = wsCore();
    var ccBlockingCount = dashCore && dashCore.blockingCriticalControls
      ? dashCore.blockingCriticalControls(state, state.criticalControls || []).length
      : (ccByStatus['Mất hiệu lực'] || 0) + (ccByStatus['Hết hiệu lực'] || 0);
    if (ccBlockingCount > 0) alerts.push({ code: 'R-CC-INEFFECTIVE', level: 'red', message: ccBlockingCount + ' kiểm soát trọng yếu mất/hết hiệu lực — dừng việc theo phạm vi.' });
    if (stopOpen.length) alerts.push({ code: 'R-STOPWORK-OPEN', level: 'red', message: stopOpen.length + ' lệnh Stop Work đang mở: ' + stopOpen.map(function (s) { return s.id; }).join(', ') + '.' });
    if (ad.p != null && ad.p < 0.9) alerts.push({ code: 'R-ADOPTION', level: 'amber', message: 'Tỉ lệ giao dịch qua portal p = ' + fmtVi(ad.p) + ' dưới mục tiêu mô phỏng 0,90.' });
    return {
      asOf: now.toISOString(), snapshot: state.snapshotDatetime || SNAPSHOT_DEFAULT,
      scale: state.scale || 'fixture',
      totals: {
        contractors: (state.contractors || []).length,
        contracts: (state.contracts || []).length,
        relationships: (state.relationships || []).length,
        workersFixture: (state.workers || []).length,
        headcountPeak: (state.contracts || []).reduce(function (s, c) { return s + (c.headcountPeak || 0); }, 0), // AUD-021: Σ contracts.headcountPeak (= 3000, có test kiểm chứng)
        hoursYTD: hoursTotal
      },
      trir: hoursTotal ? round(recs.length * 200000 / hoursTotal, 4) : null,
      ltir: hoursTotal ? round(lti * 200000 / hoursTotal, 4) : null,
      recordableCases: recs.length,
      ltiCases: lti, hours: hoursTotal,
      ptw: { open: ptw.open, overdue: ptw.count, overdueIds: ptw.ids, rate: ptw.rate, aboveThreshold: ptw.aboveThreshold },
      ncr: { open: ncr.open, majorOpen: ncr.majorOpen, overdue: ncr.count, overdueIds: ncr.ids, byReason: ncr.byReason },
      criticalControls: ccByStatus,
      stopWorksOpen: stopOpen.map(function (s) { return s.id; }),
      adoption: ad,
      leading: leadingKpis(state, now),
      zoneOpenItems: zoneOpenItems(state),
      scorecards: { graded: graded, notGraded: notGraded, gradeCounts: gradeCounts, note: 'Hợp đồng chưa có hạng = có ≥2 thành phần không đủ dữ liệu nên không công bố hạng (41 hợp đồng; 5 hợp đồng đủ dữ liệu 5/5 nhóm).' },
      eligibilityCounts: eligibilityCounts,
      alerts: alerts,
      dataQuality: {
        workersNote: 'Dữ liệu mô phỏng rút gọn: 118 lao động mẫu đại diện ~4,8 triệu giờ — dùng để kiểm chứng công thức, không phải số liệu vận hành thật.',
        fullScaleAvailable: 'Chuyển sang "Dữ liệu đủ quy mô" để có 3.000 lao động.'
      }
    };
  }

  window.CCC = window.CCC || {};
  window.CCC.KPI = {
    WEIGHTS: WEIGHTS,
    FORMULA_VERSION: FORMULA_VERSION,
    DNU_TRIR_THRESHOLD: DNU_TRIR_THRESHOLD,
    scorecard: scorecard,
    leadingKpis: leadingKpis,
    isVerifDone: isVerifDone,
    verifOverdue: verifOverdue,
    canStart: canStart,
    zoneOpenItems: zoneOpenItems,
    simopsConflicts: simopsConflicts,
    monthlyTrends: monthlyTrends,
    workloadSim: workloadSim,
    workloadScenarios: workloadScenarios,
    overduePTW: overduePTW,
    overdueNCR: overdueNCR,
    adoption: adoption,
    dashboard: dashboard,
    fmtVi: fmtVi,
    workTypeClass: workTypeClass,
    typesIncompatible: typesIncompatible,
    capabilityAssessment: capabilityAssessment,
    stageGateOf: stageGateOf, PREQUAL_STATUSES: PREQUAL_STATUSES, isStopWorkOpen: isStopWorkOpen,
    _norm: norm,
    _parseTime: parseTime
  };
})();
