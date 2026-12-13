/* CCC V7 Phase 1.1-D — fixture QA quy mô lớn (mock test + E2E).
   30 nhà thầu / 30 hợp đồng / 3.000 lao động / 300 thiết bị / 6 khu vực,
   dựng bằng API thật của WsCore (addContractor/addPackage/addContract/
   addOperational/submitDocument/transitionDocument/evaluatePrequalification/
   confirmReadiness/addSimopsScenario) trên workspace trống riêng — KHÔNG
   trộn workspace cá nhân mặc định, KHÔNG dùng Present fixture/dữ liệu
   trình diễn công khai. Chỉ PTW lịch sử đang mở được seed trực tiếp thành
   bản ghi (simulation:true, PENDING APPROVAL) vì ghi PTW qua cổng bắt buộc
   xác minh nghĩa vụ PTW_ISSUE trước — đường cấp/ghi PTW thật được kiểm
   riêng trong test (tình huống 3/5), không seed vòng qua cổng.

   Ngoại lệ seeded có số đếm biết trước (meta):
   - HD-D01..D24: hồ sơ G1+G3 Đạt, tiền kiểm Đạt, readiness G3 xác nhận.
   - HD-D25..D30: chưa nộp hồ sơ gate (chưa đủ điều kiện huy động).
   - HD-D05: 5 lao động chưa induction; HD-D11: 3 lao động chứng chỉ hết hạn.
   - HD-D07: 1 Stop Work đang mở; HD-D09: 1 Critical Control Mất hiệu lực.
   - HD-D03: 2 thiết bị kiểm định hết hạn.
   - PTW: 20 đang mở còn hạn (D01..D20), 2 quá hạn còn trạng thái mở
     (D21,D22), 1 chưa ghi hạn hiệu lực (D23) = UNKNOWN validity.
   - SIMOPS: 2 kịch bản đang mở Khu A, 1 đã đóng.
   - NCR: 6 đang mở (2 quá hạn), 2 đã đóng; sự cố: 1 LTI + 1 MTC + 1 FAC.
   - Giờ công: chỉ ngày hôm qua (D01: 100 người × 8h) — hôm nay chưa điểm
     danh nên nhân lực có mặt thực tế phải là UNKNOWN.
   Chạy qua tests/test-v7-phase11-scale.js. */
'use strict';

var ZONES = ['Khu A', 'Khu B', 'Khu C', 'Khu D', 'Khu E', 'Khu F'];
var WORK_TYPES = ['hot-work', 'lifting', 'confined-space', 'electrical',
  'working-at-height', 'excavation'];
var PTW_TYPES = ['Hàn cắt', 'Nâng hạ', 'Không gian kín', 'Điện', 'Làm việc trên cao', 'Đào đất'];
var EQUIP_TYPES = ['Máy hàn', 'Cần trục', 'Máy phát điện', 'Giàn giáo', 'Máy nén khí'];

function pad(n) { return String(n).padStart(2, '0'); }

function reviewerFor(W, req) {
  var roles = W.checkerRolesFor(req);
  return roles.find(function (r) { return r !== 'A1' && r !== 'A2'; }) || 'A1';
}
function acceptReq(W, st, req) {
  var prev = st.currentRole; st.currentRole = 'EPC';
  var sub = W.submitDocument(st, { requirementId: req.id, expiryDate: '2028-12-31' });
  st.currentRole = prev;
  if (!sub.ok) return sub;
  var rev = reviewerFor(W, req);
  W.transitionDocument(st, sub.document.id, 'startReview', { reviewer: rev });
  return W.transitionDocument(st, sub.document.id, 'accept',
    { reviewer: rev, expiryDate: '2028-12-31', externalConfirmationRef: 'VB-QA-D-EXT-001' });
}
function acceptGate(W, st, contractId, gate, now) {
  var n = 0, fails = [];
  W.gateEvaluation(st, contractId, gate, now).blockers.forEach(function (b) {
    var req = st.requirements.find(function (r) { return r.id === b.requirementId; });
    if (!req) return;
    var r = acceptReq(W, st, req);
    if (r.ok) n++; else fails.push(req.catalogueCode + ': ' + (r.error || ''));
  });
  return { accepted: n, fails: fails };
}
function acceptSubject(W, st, type, id) {
  var n = 0;
  W.subjectRequirements(st, type, id).forEach(function (req) {
    if (acceptReq(W, st, req).ok) n++;
  });
  return n;
}

function buildScaleState(W, opts) {
  opts = opts || {};
  var now = opts.now || '2026-12-13T09:00:00+07:00';
  var t0 = Date.now();
  var st = W.emptyWorkspace(now);
  st.currentRole = 'A1';
  var meta = { now: now, contractors: 30, contracts: 30, workers: 3000,
    equipment: 300, zones: ZONES.slice(), gateReadyContracts: 24,
    noInductionWorkers: 5, expiredCertWorkers: 3, expiredEquipment: 2,
    openStopWorks: 1, ineffectiveCC: 1, ptwOpenValid: 20, ptwOpenExpired: 2,
    ptwOpenUnknownValidity: 1, simopsOpen: 2, simopsClosed: 1,
    ncrOpen: 6, ncrOpenOverdue: 2, ncrClosed: 2, recordableIncidents: 2,
    ltiIncidents: 1, hoursYesterday: 800, buildErrors: [] };
  function must(label, r) {
    if (!r || !r.ok) meta.buildErrors.push(label + ': ' + ((r && (r.error || r.reason)) || 'không rõ'));
    return r;
  }

  for (var i = 1; i <= 30; i++) {
    var cid = 'NT-D' + pad(i), pid = 'GT-D' + pad(i), hid = 'HD-D' + pad(i);
    var zone = ZONES[(i - 1) % 6], mode = 'Mode ' + (1 + (i % 3));
    var wt = WORK_TYPES[(i - 1) % 6];
    must('addContractor ' + cid, W.addContractor(st,
      { code: cid, name: 'Nhà thầu QA Scale ' + pad(i), type: 'Nhà thầu phụ',
        taxCode: '09' + (2000 + i), contactEmail: 'qa' + i + '@example.invalid' }));
    must('addPackage ' + pid, W.addPackage(st,
      { code: pid, name: 'Gói QA Scale ' + pad(i), zone: zone, mode: mode,
        profile: { workTypes: [wt] } }));
    must('addContract ' + hid, W.addContract(st,
      { code: hid, contractorId: cid, packageId: pid,
        name: 'Gói QA Scale ' + pad(i), zone: zone, mode: mode,
        scope: 'Thi công ' + wt + ' tại ' + zone,
        awardedDate: '2026-10-01', startDate: '2026-11-01',
        plannedWorkers: 100, plannedEquipment: 10 }));

    for (var j = 1; j <= 100; j++) {
      var w = { code: 'LD-D' + pad(i) + '-' + pad(j), contractId: hid,
        name: 'Lao động QA ' + pad(i) + '-' + pad(j),
        role: j === 1 ? 'Giám sát thi công' : (j === 2 ? 'Thợ hàn — người nhận giấy phép (permit receiver)' : 'Thợ ' + (j % 7)),
        zone: zone, inductionDate: '2026-11-15', inductionCompleted: true,
        insuranceCovered: true, healthExpiry: '2027-12-31', certExpiry: '2027-12-31' };
      if (i === 5 && j > 95) { w.inductionCompleted = false; delete w.inductionDate; }
      if (i === 11 && j > 97) w.certExpiry = '2026-11-30';
      must('worker ' + w.code, W.addOperational(st, 'workers', w));
    }
    for (var e = 1; e <= 10; e++) {
      must('equipment TB-D' + pad(i) + '-' + e, W.addOperational(st, 'equipment',
        { code: 'TB-D' + pad(i) + '-' + pad(e), contractId: hid,
          name: EQUIP_TYPES[e % 5] + ' QA ' + pad(i) + '-' + e,
          type: EQUIP_TYPES[e % 5], zone: zone,
          inspectionExpiry: (i === 3 && e <= 2) ? '2026-12-01' : '2027-12-31',
          evidenceRef: 'KD-D' + pad(i) + '-' + e }));
    }
    must('workPlan WP-D' + pad(i), W.createWorkPlan(st,
      { code: 'WP-D' + pad(i), contractId: hid,
        name: 'Việc ' + wt + ' ' + zone + ' hôm nay', scope: 'Thi công ' + wt + ' tại ' + zone,
        zone: zone, workType: wt, plannedStartDate: '2026-12-13',
        plannedEndDate: '2026-12-20' }));
    var wp = st.workPlans.find(function (x) { return x.id === 'WP-D' + pad(i); });
    if (wp) {
      wp.workerIds = ['LD-D' + pad(i) + '-01', 'LD-D' + pad(i) + '-02'];
      wp.supervisorId = 'LD-D' + pad(i) + '-01';
      wp.equipmentIds = ['TB-D' + pad(i) + '-01'];
    }
    if (i <= 24) {
      must('swms SWMS-D' + pad(i), W.addOperational(st, 'swms',
        { code: 'SWMS-D' + pad(i), contractId: hid, title: 'SWMS ' + wt + ' ' + zone,
          status: 'Đã phê duyệt', zone: zone,
          constructionLockBy: 'Ban thi công — Chỉ huy trưởng QA ' + pad(i),
          hsseLockBy: 'A2' }));
      must('cc CC-D' + pad(i), W.addOperational(st, 'criticalControls',
        { code: 'CC-D' + pad(i), contractId: hid,
          name: 'Kiểm soát trọng yếu ' + wt + ' ' + zone, zone: zone,
          status: i === 9 ? 'Mất hiệu lực' : 'Có hiệu lực',
          verificationEvidenceRef: 'CC-BB-D' + pad(i) + '-001' }));
      if (wp) wp.criticalControlIds = ['CC-D' + pad(i)];
      must('inspection INS-D' + pad(i), W.addOperational(st, 'inspections',
        { code: 'INS-D' + pad(i), contractId: hid,
          title: 'Kiểm tra hiện trường ' + zone, result: 'Đạt',
          completedDate: '2026-12-12' }));
    }
  }

  /* Hồ sơ gate cho 24 hợp đồng đầu: G1+G3 Đạt → tiền kiểm → readiness. */
  meta.docsAccepted = 0;
  for (var g = 1; g <= 24; g++) {
    var hid2 = 'HD-D' + pad(g);
    var a1 = acceptGate(W, st, hid2, 'G1', now);
    var a3 = acceptGate(W, st, hid2, 'G3', now);
    meta.docsAccepted += a1.accepted + a3.accepted;
    a1.fails.concat(a3.fails).forEach(function (f) { meta.buildErrors.push(hid2 + ' ' + f); });
    must('prequal ' + hid2, W.evaluatePrequalification(st, hid2, 'Đạt'));
    must('readiness ' + hid2, W.confirmReadiness(st, hid2, { now: now }));
  }

  /* PTW lịch sử đang mở (bản ghi mô phỏng) — xem ghi chú đầu file. */
  for (var p = 1; p <= 23; p++) {
    var zone2 = ZONES[(p - 1) % 6];
    var rec = { id: 'PTW-D' + pad(p), contractId: 'HD-D' + pad(p),
      contractorId: 'NT-D' + pad(p), title: 'PTW ' + PTW_TYPES[(p - 1) % 6] + ' ' + zone2,
      type: PTW_TYPES[(p - 1) % 6], zone: zone2, status: 'Đang thực hiện',
      swmsId: 'SWMS-D' + pad(p), swmsApproved: true,
      workPlanId: 'WP-D' + pad(p),
      workerIds: ['LD-D' + pad(p) + '-01', 'LD-D' + pad(p) + '-02'],
      equipmentIds: ['TB-D' + pad(p) + '-01'],
      issuedAt: '2026-12-13T06:00:00+07:00', issued: '2026-12-13T06:00:00+07:00',
      expiryDate: '2026-12-14', expiry: '2026-12-14T06:00:00+07:00',
      simulation: true,
      authorityStatus: 'PENDING APPROVAL — PTW mô phỏng/ghi nhận, không phải giấy phép thật' };
    if (p === 21 || p === 22) {
      rec.issuedAt = rec.issued = '2026-12-11T06:00:00+07:00';
      rec.expiryDate = '2026-12-12'; rec.expiry = '2026-12-12T06:00:00+07:00';
    }
    if (p === 23) { delete rec.expiryDate; delete rec.expiry; }
    st.ptw.push(rec);
  }

  must('stopWork SW-D07', W.addOperational(st, 'stopWorks',
    { code: 'SW-D07', contractId: 'HD-D07', zone: 'Khu A',
      reason: 'Thiếu che chắn tia lửa tại điểm hàn Khu A (QA seeded)',
      status: 'Đang dừng' }));
  must('simops 1', W.addSimopsScenario(st,
    { code: 'SIMOPS-D01', title: 'Hàn cắt gần khu vực nâng hạ Khu A', zone: 'Khu A',
      contractIds: ['HD-D01', 'HD-D07'], conflict: 'Tia lửa hàn vs nâng hạ đồng thời',
      control: 'Chờ Ban thi công điều phối ca, Ban HSSE quản trị điều kiện an toàn',
      status: 'Đang đánh giá' }));
  must('simops 2', W.addSimopsScenario(st,
    { code: 'SIMOPS-D02', title: 'Đào đất gần tuyến điện tạm Khu A', zone: 'Khu A',
      contractIds: ['HD-D13', 'HD-D19'], conflict: 'Đào đất vs điện tạm đồng thời',
      control: 'Chờ điều phối giao diện', status: 'Đang đánh giá' }));
  must('simops 3', W.addSimopsScenario(st,
    { code: 'SIMOPS-D03', title: 'Xung đột đã điều phối Khu B', zone: 'Khu B',
      contractIds: ['HD-D02'], conflict: 'Đã tách ca', control: 'Tách ca hoàn thành',
      status: 'Đã giải quyết' }));

  for (var n = 1; n <= 6; n++) {
    must('ncr NCR-D' + pad(n), W.addOperational(st, 'ncrs',
      { code: 'NCR-D' + pad(n), contractId: 'HD-D' + pad(n),
        title: 'NCR QA số ' + n, level: n === 1 ? 'Major' : 'Minor',
        owner: 'LD-D' + pad(n) + '-01', status: 'Mở',
        dueDate: n <= 2 ? '2026-12-10' : '2026-12-20' }));
  }
  for (var n2 = 7; n2 <= 8; n2++) {
    must('ncr closed NCR-D' + pad(n2), W.addOperational(st, 'ncrs',
      { code: 'NCR-D' + pad(n2), contractId: 'HD-D' + pad(n2),
        title: 'NCR QA đã đóng ' + n2, level: 'Minor',
        owner: 'LD-D' + pad(n2) + '-01', status: 'Đã đóng', dueDate: '2026-12-01',
        closedOnTime: true }));
  }
  must('incident LTI', W.addOperational(st, 'incidents',
    { code: 'INC-D01', contractId: 'HD-D02', type: 'LTI',
      occurredAt: '2026-12-10T14:35:00+07:00', date: '2026-12-10', status: 'Đang xử lý' }));
  must('incident MTC', W.addOperational(st, 'incidents',
    { code: 'INC-D02', contractId: 'HD-D03', type: 'MTC',
      occurredAt: '2026-12-11T08:10:00+07:00', date: '2026-12-11', status: 'Đang xử lý' }));
  must('incident FAC', W.addOperational(st, 'incidents',
    { code: 'INC-D03', contractId: 'HD-D04', type: 'FAC',
      occurredAt: '2026-12-12T09:00:00+07:00', date: '2026-12-12', status: 'Đang xử lý' }));

  /* Giờ công hôm qua cho HD-D01 (100 người × 8h); hôm nay chưa điểm danh. */
  for (var h = 1; h <= 100; h++) {
    must('hours WH-D01-' + h, W.addOperational(st, 'workHoursRecords',
      { code: 'WH-D01-' + pad(h), contractId: 'HD-D01',
        workerId: 'LD-D01-' + pad(h), workDate: '2026-12-12', hoursWorked: 8 }));
  }

  meta.buildMs = Date.now() - t0;
  meta.requirements = st.requirements.length;
  meta.documents = st.documents.length;
  return { state: st, meta: meta };
}

module.exports = { buildScaleState: buildScaleState, acceptGate: acceptGate,
  acceptSubject: acceptSubject, acceptReq: acceptReq, pad: pad, ZONES: ZONES };
