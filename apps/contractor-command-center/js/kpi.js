// CCC.KPI — hàm THUẦN nhận (state, now). Không đọc Date.now(), không mutate state.
// Nguồn: file 09 §3.2–§3.6 (scorecard 4 đầu ra, band điểm, trọng số DEMO PARAMETER
// 30/25/15/15/15 theo OWNER DECISION V1.1 (b)); TRIR/LTIR NSRP-0001 §12.2.
// now truyền vào được để test (mặc định: state.snapshot).
// Quy tắc N/A (quyết định (b)): thành phần không có dữ liệu thì KHÔNG cho 100 điểm —
// hiển thị "N/A — không đủ dữ liệu", loại khỏi điểm tổng, chuẩn hóa lại trọng số.
// Nếu ≥ 2 thành phần N/A thì không công bố hạng Performance Rating kỳ đó.
(function () {
  'use strict';

  var WEIGHTS = { cc: 30, assurance: 25, cow: 15, ncrcapa: 15, competency: 15 };
  var FORMULA_VERSION = 'Scorecard v1.1 — band scoring MVP (OWNER DECISION V1.1 (b))';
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
  function recordableIncidents(state, contractId) {
    var types = ['FAT', 'LTI', 'MTC', 'RWDC'];
    return (state.incidents || []).filter(function (i) {
      return i && i.contractId === contractId && types.indexOf(String(i.type).toUpperCase()) >= 0;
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

  // ---------- Scorecard 4 đầu ra độc lập (file 09 §3.2–§3.3) ----------
  function scorecard(state, contractId, nowInput) {
    var now = toNow(nowInput, state);
    var contract = findContract(state, contractId);
    if (!contract) return { error: 'contract-not-found', contractId: contractId };
    var contractor = findContractor(state, contract.contractorId);

    // Nhóm 1 — Critical Control Performance (30). Ngoại lệ band nhóm 1 (Q6):
    // có CC Mất hiệu lực → 0đ; chỉ Suy giảm → tối đa 50đ; 100% hiệu lực → 100đ.
    var ccs = byContract(state.criticalControls, contractId);
    if (!ccs.length && contract.contractorId) {
      ccs = (state.criticalControls || []).filter(function (c) { return c.contractorId === contract.contractorId; });
    }
    var activeCC = ccs.filter(function (c) { return norm(c.status) !== 'het hieu luc'; });
    var eff = activeCC.filter(function (c) { return norm(c.status) === 'co hieu luc'; });
    var deg = activeCC.filter(function (c) { return norm(c.status) === 'suy giam'; });
    var ineff = activeCC.filter(function (c) { return norm(c.status) === 'mat hieu luc'; });
    var unv = activeCC.filter(function (c) { return norm(c.status) === 'chua xac minh'; });
    var pend = activeCC.filter(function (c) { return norm(c.status) === 'cho xac minh lai'; });
    var exp = ccs.filter(function (c) { return norm(c.status) === 'het hieu luc'; });
    var gCC;
    if (!activeCC.length) {
      gCC = { key: 'cc', status: 'na', numerator: null, denominator: 0, pct: null, band: null, bandScore: null, contribution: null };
    } else if (ineff.length) {
      gCC = { key: 'cc', status: 'ok', numerator: eff.length, denominator: activeCC.length, pct: round(eff.length / activeCC.length * 100, 2), band: 'D', bandScore: 0, contribution: 0 };
    } else if (deg.length) {
      gCC = { key: 'cc', status: 'ok', numerator: eff.length, denominator: activeCC.length, pct: round(eff.length / activeCC.length * 100, 2), band: 'C', bandScore: 50, contribution: round(50 * WEIGHTS.cc / 100, 2) };
    } else {
      gCC = { key: 'cc', status: 'ok', numerator: eff.length, denominator: activeCC.length, pct: 100, band: 'A', bandScore: 100, contribution: WEIGHTS.cc };
    }
    gCC.label = 'Critical Control Performance';
    gCC.weight = WEIGHTS.cc;
    gCC.definition = '% CC Có hiệu lực tại thời điểm chốt = số CC Có hiệu lực / tổng số CC đang hoạt động (CC Hết hiệu lực không tính vào mẫu số).';
    gCC.source = 'criticalControls + controlVerifications';
    gCC.evidence = ineff.length ? ('CC mất hiệu lực: ' + ineff.map(function (c) { return c.id; }).join(', ')) : (deg.length ? ('CC suy giảm: ' + deg.map(function (c) { return c.id; }).join(', ')) : 'Tất cả CC đang hoạt động đều Có hiệu lực.');
    if (gCC.status === 'na') { gCC.definition += ' Không có CC đang hoạt động → N/A.'; gCC.evidence = 'Không có dữ liệu CC cho hợp đồng này trong kỳ.'; }

    // Nhóm 2 — Verification, Monitoring & Assurance (25): % Verification hoàn thành.
    var verifs = byContract(state.verificationChecks, contractId)
      .filter(function (r) { return norm(r.checkType) === 'verification'; });
    var verDone = verifs.filter(function (r) { return norm(r.status) === 'da hoan thanh'; });
    var gAs = groupFromPct('assurance', 'Verification, Monitoring & Assurance', WEIGHTS.assurance,
      verDone.length, verifs.length,
      '% Verification hoàn thành theo kế hoạch = số check Verification đã hoàn thành / tổng số check Verification theo kế hoạch.',
      'verificationChecks (checkType = Verification)');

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
    gCow.note = 'PTW-1042 (expiry đã qua, status chưa cập nhật) tính là quá hạn theo thời gian thực — khác cách đếm theo status trong file giao dịch (22/25) nhưng cùng band.';

    // Nhóm 4 — NCR/CAPA Effectiveness (15): % NCR đóng đúng hạn.
    var ncrClosed = byContract(state.ncrsClosed, contractId);
    var ncrOnTime = ncrClosed.filter(function (r) { return r.closedOnTime === true; });
    var gNcr = groupFromPct('ncrcapa', 'NCR/CAPA & Corrective Action Effectiveness', WEIGHTS.ncrcapa,
      ncrOnTime.length, ncrClosed.length,
      '% NCR đóng đúng hạn = số NCR đóng trong hạn / số NCR đã đóng trong kỳ (Major/Minor riêng; Observation không tính).',
      'ncrsClosed');
    gNcr.recurrence = null;
    gNcr.note = 'Không có dữ liệu tái phát NCR Major trong fixture → không hạ band vì tái phát (ghi rõ, không giả định = 0).';

    // Nhóm 5 — Competency, Training & Contractual Compliance (15): % chứng chỉ còn hiệu lực.
    var trainings = byContract(state.trainingRecords, contractId);
    var trainValid = trainings.filter(function (r) { return norm(r.status) === 'con hieu luc'; });
    var gCom = groupFromPct('competency', 'Competency, Training & Contractual Compliance', WEIGHTS.competency,
      trainValid.length, trainings.length,
      '% chứng chỉ còn hiệu lực = số TrainingRecord Còn hiệu lực / tổng số TrainingRecord của hợp đồng.',
      'trainingRecords');

    var groups = { cc: gCC, assurance: gAs, cow: gCow, ncrcapa: gNcr, competency: gCom };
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

    // Đầu ra 3 — Operating Eligibility (file 09 §3.3). Ưu tiên: FAT / đình chỉ →
    // Tạm đình chỉ toàn bộ; CC mất hiệu lực → Tạm dừng có điều kiện (phạm vi CC);
    // hạng D → Không được xét thầu mới; có lao động chưa induction → Tạm dừng có
    // điều kiện (nhóm lao động liên quan); còn lại → Được phép làm việc.
    var recs = recordableIncidents(state, contractId);
    var hasFAT = recs.some(function (i) { return String(i.type).toUpperCase() === 'FAT'; });
    var suspended = norm(contract.lifecycleState) === 'tam dinh chi';
    var incidentHold = !!contract.incidentHold;
    var noInduction = (state.workers || []).filter(function (w) {
      return w.contractId === contractId && w.inductionCompleted === false;
    });
    var eligibility = 'Được phép làm việc', eligibilityScope = null, eligibilityReason = 'Không có CC mất hiệu lực, không đình chỉ, không FAT, 100% induction.';
    if (hasFAT || suspended || incidentHold) {
      eligibility = 'Tạm đình chỉ toàn bộ';
      eligibilityReason = hasFAT ? 'Có sự cố tử vong (FAT) trong kỳ — chờ điều tra + quyết định A1.'
        : (incidentHold ? 'Sự cố nghiêm trọng đang điều tra — chờ quyết định A1.'
        : 'Hợp đồng đang ở trạng thái Tạm đình chỉ.');
    } else if (ineff.length) {
      eligibility = 'Tạm dừng có điều kiện';
      eligibilityScope = (ineff[0].affectedScope || ('Khu vực ' + (ineff[0].zone || ''))).trim();
      eligibilityReason = 'Có ' + ineff.length + ' CC mất hiệu lực (' + ineff.map(function (c) { return c.id; }).join(', ') + ').';
    } else if (grade === 'D') {
      eligibility = 'Không được xét thầu mới';
      eligibilityReason = 'Performance Rating hạng D trong kỳ.';
    } else if (noInduction.length) {
      eligibility = 'Tạm dừng có điều kiện';
      eligibilityScope = 'Nhóm ' + noInduction.length + ' lao động chưa induction (' + noInduction.map(function (w) { return w.id; }).join(', ') + ')';
      eligibilityReason = 'Có lao động vào công trường chưa induction (KPI-D8 < 100%).';
    }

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
      contractual.hseipRequired = (grade === 'C' || grade === 'D');
      contractual.note = grade === 'C'
        ? 'Hạng C 1 kỳ → yêu cầu HSEIP có deadline trước khi xét thầu tiếp (trạng thái vẫn Bình thường).'
        : (grade === 'D' ? 'Hạng D → yêu cầu HSEIP + không được xét thầu mới cho tới khi khắc phục + tái đánh giá đạt tối thiểu C.'
        : 'Chưa đủ điều kiện đề xuất Do Not Use.');
    }

    // TRIR/LTIR hiển thị RIÊNG kèm giờ công — không chấm vào hạng (§3.6).
    var ltiCases = recs.filter(function (i) {
      var t = String(i.type).toUpperCase(); return t === 'FAT' || t === 'LTI';
    }).length;
    var dataQuality = {
      hours: hours,
      hoursSource: 'contractHoursYTD (Σ representedHours — fixture có trọng số lấy mẫu)',
      workersFixture: state.scale || 'fixture',
      samplingNote: 'Fixture nhỏ: 118 lao động mẫu / 370 WorkHoursRecord, samplingWeight đại diện ~4,8 triệu giờ — chỉ đủ kiểm thử công thức, KHÔNG dùng để chứng minh dashboard.',
      sufficient: hours > 0,
      warnings: hours > 0 ? [] : ['Không có giờ công → TRIR/LTIR không tính được.']
    };

    return {
      contractId: contractId, contractorId: contract.contractorId,
      period: state.meta && state.meta.period ? state.meta.period : '2026-12 (tháng T18)',
      asOf: now.toISOString(), formulaVersion: FORMULA_VERSION, weights: clone(WEIGHTS),
      performanceRating: {
        score: totalScore, grade: grade, status: ratingStatus,
        groups: groups, naGroups: naGroups,
        totalWeightUsed: totalWeight,
        note: ratingStatus === 'insufficient-data'
          ? ('Không công bố hạng: ' + naGroups.length + ' thành phần N/A (' + naGroups.join(', ') + '). Chỉ công bố 3 đầu ra còn lại + TRIR/LTIR.')
          : 'Điểm tổng = Σ(điểm band × trọng số) / Σ(trọng số có dữ liệu). Trọng số là DEMO PARAMETER.'
      },
      criticalControlStatus: ccStatus,
      operatingEligibility: { status: eligibility, scope: eligibilityScope, reason: eligibilityReason },
      contractualStatus: contractual,
      trir: trirVal, ltir: hours > 0 ? round(ltiCases * 200000 / hours, 4) : null,
      recordableCases: recs.length,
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
      g.evidence = num + '/' + den + ' = ' + pct + '% → band ' + b.band + ' (' + b.score + 'đ).';
      return g;
    }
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
      method: 'RR-06: p = số giao dịch qua portal / TỔNG SỐ giao dịch (mọi kênh), không phải chỉ giao dịch đúng chuẩn.',
      note: 'Mẫu 20 giao dịch W48–W49 (fixture). p = 18/20 = 0,90.'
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
      return ['FAT', 'LTI', 'MTC', 'RWDC'].indexOf(String(i.type).toUpperCase()) >= 0;
    });
    var lti = recs.filter(function (i) {
      var t = String(i.type).toUpperCase(); return t === 'FAT' || t === 'LTI';
    }).length;
    var ccByStatus = {};
    (state.criticalControls || []).forEach(function (c) {
      var k = c.status || '(không rõ)';
      ccByStatus[k] = (ccByStatus[k] || 0) + 1;
    });
    var stopOpen = (state.stopWorks || []).filter(function (s) { return norm(s.status) === 'dang dung'; });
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
    if (ptw.aboveThreshold) alerts.push({ code: 'R-PTW-OVERDUE', level: 'red', message: 'PTW quá hạn ' + ptw.count + '/' + ptw.open + ' (' + (ptw.rate * 100).toFixed(1) + '%) vượt ngưỡng 5% (file 09 R-04).' });
    if (ncr.byReason.remediationOverdue.length) alerts.push({ code: 'R-NCR-MAJOR', level: 'red', message: 'NCR Major quá hạn khắc phục: ' + ncr.byReason.remediationOverdue.join(', ') + ' — leo thang A1 ngay.' });
    if (ncr.byReason.ownerVerificationOverdue.length) alerts.push({ code: 'R-NCR-VERIFY', level: 'amber', message: 'NCR chờ Owner xác minh quá hạn: ' + ncr.byReason.ownerVerificationOverdue.join(', ') + '.' });
    if ((ccByStatus['Mất hiệu lực'] || 0) > 0) alerts.push({ code: 'R-CC-INEFFECTIVE', level: 'red', message: ccByStatus['Mất hiệu lực'] + ' kiểm soát trọng yếu Mất hiệu lực — dừng việc theo phạm vi.' });
    if (stopOpen.length) alerts.push({ code: 'R-STOPWORK-OPEN', level: 'red', message: stopOpen.length + ' lệnh Stop Work đang mở: ' + stopOpen.map(function (s) { return s.id; }).join(', ') + '.' });
    if (ad.p != null && ad.p < 0.9) alerts.push({ code: 'R-ADOPTION', level: 'amber', message: 'Adoption portal p = ' + ad.p + ' dưới mục tiêu demo 0,90.' });
    return {
      asOf: now.toISOString(), snapshot: state.snapshotDatetime || SNAPSHOT_DEFAULT,
      scale: state.scale || 'fixture',
      totals: {
        contractors: (state.contractors || []).length,
        contracts: (state.contracts || []).length,
        relationships: (state.relationships || []).length,
        workersFixture: (state.workers || []).length,
        headcountPeak: 3000,
        hoursYTD: hoursTotal
      },
      trir: hoursTotal ? round(recs.length * 200000 / hoursTotal, 4) : null,
      ltir: hoursTotal ? round(lti * 200000 / hoursTotal, 4) : null,
      recordableCases: recs.length, hours: hoursTotal,
      ptw: { open: ptw.open, overdue: ptw.count, overdueIds: ptw.ids, rate: ptw.rate, aboveThreshold: ptw.aboveThreshold },
      ncr: { open: ncr.open, majorOpen: ncr.majorOpen, overdue: ncr.count, overdueIds: ncr.ids, byReason: ncr.byReason },
      criticalControls: ccByStatus,
      stopWorksOpen: stopOpen.map(function (s) { return s.id; }),
      adoption: ad,
      scorecards: { graded: graded, notGraded: notGraded, gradeCounts: gradeCounts, note: 'notGraded = hợp đồng có ≥2 thành phần N/A nên không công bố hạng (fixture mỏng — chỉ EPC-02 đủ dữ liệu 5/5 nhóm).' },
      eligibilityCounts: eligibilityCounts,
      alerts: alerts,
      dataQuality: {
        workersNote: 'Fixture nhỏ: 118 lao động mẫu / 370 WorkHoursRecord, samplingWeight đại diện ~4,8 triệu giờ — chỉ đủ kiểm thử công thức, KHÔNG dùng để chứng minh dashboard.',
        fullScaleAvailable: 'Chuyển sang "Dữ liệu đủ quy mô" (Seed.generateFullScale) để có 3.000 lao động.'
      }
    };
  }

  window.CCC = window.CCC || {};
  window.CCC.KPI = {
    WEIGHTS: WEIGHTS,
    FORMULA_VERSION: FORMULA_VERSION,
    DNU_TRIR_THRESHOLD: DNU_TRIR_THRESHOLD,
    scorecard: scorecard,
    overduePTW: overduePTW,
    overdueNCR: overdueNCR,
    adoption: adoption,
    dashboard: dashboard,
    _norm: norm,
    _parseTime: parseTime
  };
})();
