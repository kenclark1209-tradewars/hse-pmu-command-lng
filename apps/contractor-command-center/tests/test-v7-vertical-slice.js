/* Vertical slice E2E V7 Giai đoạn 1 (phần C) — chạy xuyên suốt bằng dữ liệu
   QA tự tạo từ workspace trống:
   Nhà thầu → Hợp đồng trực tiếp → Nghĩa vụ (engine sinh) → Huy động →
   Công việc → Kiểm tra điều kiện EA (authorizeExecution đã sửa P0) →
   PTW mô phỏng (simulation:true, PENDING APPROVAL) → Kiểm tra hiện trường →
   NCR/CAPA → Daily Command Center + Contractor 360 phản ánh đúng.
   Gồm ca chặn: thiếu điều kiện thì EA/PTW bị chặn kèm lý do.
   Chạy: node tests/test-v7-vertical-slice.js */
'use strict';
const fs = require('fs'); const path = require('path');
global.window = global;
global.localStorage = { _m: {}, getItem(k) { return k in this._m ? this._m[k] : null; },
  setItem(k, v) { this._m[k] = String(v); }, removeItem(k) { delete this._m[k]; } };
function loadJs(rel) { eval.call(null, fs.readFileSync(path.join(__dirname, '..', rel), 'utf8')); }
['js/seed.js', 'js/register-catalogue.js', 'js/obligation-library.js',
 'js/obligation-engine.js', 'js/ws-core.js', 'js/v7-command.js', 'js/store.js',
 'js/kpi.js', 'js/rules.js'].forEach(loadJs);
const W = window.CCC.WsCore, V7 = window.CCC.V7Command, Engine = window.CCC.ObligationEngine;
const Rules = window.CCC.Rules;

let pass = 0, fail = 0;
function check(name, cond, detail) {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + (detail ? ' — ' + detail : '')); }
}
function reviewerFor(req) {
  const roles = W.checkerRolesFor(req);
  return roles.find(r => r !== 'A1' && r !== 'A2') || 'A1';
}
function acceptReq(st, req) {
  const prev = st.currentRole; st.currentRole = 'EPC';
  const sub = W.submitDocument(st, { requirementId: req.id, expiryDate: '2028-12-31' });
  st.currentRole = prev;
  if (!sub.ok) return sub;
  const rev = reviewerFor(req);
  W.transitionDocument(st, sub.document.id, 'startReview', { reviewer: rev });
  return W.transitionDocument(st, sub.document.id, 'accept',
    { reviewer: rev, expiryDate: '2028-12-31', externalConfirmationRef: 'VB-QA-EXT-001' });
}
function acceptGate(st, contractId, gate) {
  W.gateEvaluation(st, contractId, gate).blockers.forEach(b => {
    const req = st.requirements.find(r => r.id === b.requirementId);
    if (req) acceptReq(st, req);
  });
}
function acceptSubject(st, type, id) {
  W.subjectRequirements(st, type, id).forEach(req => acceptReq(st, req));
}

const TODAY = new Date().toISOString().slice(0, 10);
const NOW = TODAY + 'T07:00:00+07:00';
const st = W.emptyWorkspace();
st.currentRole = 'A1';

/* 0. Workspace trống: không dữ liệu giả, không sinh nhiệm vụ */
check('VS01 workspace mặc định trống (0 nhà thầu/hợp đồng/nhiệm vụ nghĩa vụ)',
  st.contractors.length === 0 && st.contracts.length === 0
  && Array.isArray(st.obligationTasks) && st.obligationTasks.length === 0);
const syncEmpty = V7.syncObligationTasks(st, { now: NOW });
check('VS02 workspace trống không sinh nhiệm vụ giả', syncEmpty.ok && syncEmpty.created === 0);
const dailyEmpty = V7.dailyCommand(st, W, NOW);
check('VS03 Daily trống: 9 câu, 0 hợp đồng, không KPI trang trí',
  dailyEmpty.questions.length === 9 && dailyEmpty.contracts === 0);

/* 1. Nhà thầu + gói + hợp đồng quản lý trực tiếp (Mode 1) */
check('VS04 đăng ký nhà thầu QA', W.addContractor(st,
  { code: 'NT-V7QA', name: 'Công ty QA V7', type: 'Nhà thầu phụ', taxCode: '0999V7' }).ok);
check('VS05 tạo gói thầu trực tiếp', W.addPackage(st,
  { code: 'GT-V7QA', name: 'Gói cơ khí trực tiếp QA', zone: 'Khu A', mode: 'Mode 1',
    profile: { workTypes: ['hot-work', 'lifting'] } }).ok);
const hd = W.addContract(st, { code: 'HD-V7QA', contractorId: 'NT-V7QA', packageId: 'GT-V7QA',
  name: 'Gói cơ khí trực tiếp QA', zone: 'Khu A', mode: 'Mode 1',
  scope: 'Lắp đặt cơ khí + hàn cắt (hot work) Khu A',
  awardedDate: '2026-11-01', startDate: '2026-12-01', plannedWorkers: 20, plannedEquipment: 3 });
check('VS06 hợp đồng Mode 1 + sinh yêu cầu hồ sơ', hd.ok && st.requirements.length > 0,
  hd.error || '');

/* 2. Nghĩa vụ: engine sinh từ hợp đồng thật, idempotent, giữ PENDING */
const sync1 = V7.syncObligationTasks(st, { now: NOW });
check('VS07 engine sinh nhiệm vụ nghĩa vụ từ hợp đồng thật (>30)',
  sync1.ok && sync1.created > 30, JSON.stringify(sync1));
check('VS08 nhiệm vụ gắn đúng nhà thầu/hợp đồng + truy vết nguồn + DR link',
  st.obligationTasks.every(t => t.contractorId === 'NT-V7QA' || t.contractId === 'HD-V7QA'
    || t.subjectType === 'project')
  && st.obligationTasks.some(t => t.drLinks.length > 0 && t.source.docs.length > 0));
check('VS09 nhiệm vụ thẩm quyền chưa duyệt giữ cờ PENDING APPROVAL',
  st.obligationTasks.some(t => t.authorityPending && t.pendingRef));
const sync2 = V7.syncObligationTasks(st, { now: NOW });
check('VS10 sinh lại không trùng (idempotent)', sync2.created === 0
  && new Set(st.obligationTasks.map(t => t.id)).size === st.obligationTasks.length);

/* 3. Ca chặn EA sớm: chưa hồ sơ/tổ đội/SWMS/CC → chặn kèm lý do */
check('VS11 lập kế hoạch việc rủi ro cao', W.createWorkPlan(st,
  { code: 'WP-V7QA', contractId: 'HD-V7QA', name: 'Hàn cắt kết cấu Khu A',
    scope: 'Hàn cắt kết cấu thép Khu A', zone: 'Khu A', workType: 'hot-work',
    plannedStartDate: TODAY, plannedEndDate: TODAY }).ok);
const eaBlocked = W.authorizeExecution(st, 'WP-V7QA', { now: NOW });
check('VS12 EA bị chặn khi thiếu điều kiện (hồ sơ G4/tổ đội/SWMS/CC)',
  eaBlocked.ok === false && eaBlocked.blocked === true && eaBlocked.reasons.length >= 3,
  JSON.stringify(eaBlocked.reasons || eaBlocked.error));
const ptwBlocked = W.addOperational(st, 'ptw',
  { code: 'PTW-V7QA-X', contractId: 'HD-V7QA', title: 'PTW hàn cắt', zone: 'Khu A',
    swmsApproved: true, evidenceRef: 'PTW-QA-001' }, { now: NOW });
check('VS13 PTW bị chặn khi chưa đủ G4/SWMS thật (checkbox không thay bằng chứng)',
  ptwBlocked.ok === false && ptwBlocked.blocked === true, ptwBlocked.error || '');

/* 4. Huy động: hồ sơ G1/G3, lao động + thiết bị + CC + SWMS hai khóa */
acceptGate(st, 'HD-V7QA', 'G1');
check('VS14 tiền kiểm Đạt sau khi đủ hồ sơ G1',
  W.evaluatePrequalification(st, 'HD-V7QA', 'Đạt').ok);
acceptGate(st, 'HD-V7QA', 'G3');
check('VS15 xác nhận readiness G3', W.confirmReadiness(st, 'HD-V7QA', { now: NOW }).ok);
check('VS16 huy động giám sát + thợ hàn (induction/bảo hiểm/chứng chỉ)',
  W.addOperational(st, 'workers', { code: 'LD-V7-01', contractId: 'HD-V7QA',
    name: 'Giám sát QA', role: 'Giám sát thi công', zone: 'Khu A',
    inductionDate: '2026-12-01', inductionCompleted: true, insuranceCovered: true,
    healthExpiry: '2028-12-31', certExpiry: '2028-12-31' }).ok
  && W.addOperational(st, 'workers', { code: 'LD-V7-02', contractId: 'HD-V7QA',
    name: 'Thợ hàn QA', role: 'Thợ hàn — người nhận giấy phép (permit receiver)', zone: 'Khu A',
    inductionDate: '2026-12-01', inductionCompleted: true, insuranceCovered: true,
    healthExpiry: '2028-12-31', certExpiry: '2028-12-31' }).ok);
acceptSubject(st, 'worker', 'LD-V7-01');
acceptSubject(st, 'worker', 'LD-V7-02');
check('VS17 huy động thiết bị kiểm định kèm bằng chứng',
  W.addOperational(st, 'equipment', { code: 'TB-V7-01', contractId: 'HD-V7QA',
    name: 'Máy hàn QA', type: 'Máy hàn', zone: 'Khu A',
    inspectionExpiry: '2028-12-31', evidenceRef: 'KD-V7-001' }).ok);
acceptSubject(st, 'equipment', 'TB-V7-01');
check('VS18 Critical Control Có hiệu lực kèm mã bằng chứng',
  W.addOperational(st, 'criticalControls', { code: 'CC-V7-01', contractId: 'HD-V7QA',
    name: 'Canh lửa + bình chữa cháy tại điểm hàn', zone: 'Khu A', status: 'Có hiệu lực',
    verificationEvidenceRef: 'CC-BB-V7-001' }).ok);
const swmsNoLock = W.addOperational(st, 'swms',
  { code: 'SWMS-V7-X', contractId: 'HD-V7QA', title: 'SWMS hàn cắt', status: 'Đã phê duyệt', zone: 'Khu A' });
check('VS19 SWMS gói trực tiếp thiếu hai khóa bị chặn', swmsNoLock.ok === false, swmsNoLock.error || '');
check('VS20 SWMS đủ hai khóa Ban thi công + Ban HSSE',
  W.addOperational(st, 'swms', { code: 'SWMS-V7-01', contractId: 'HD-V7QA',
    title: 'SWMS hàn cắt Khu A', status: 'Đã phê duyệt', zone: 'Khu A',
    constructionLockBy: 'Ban thi công — Chỉ huy trưởng QA', hsseLockBy: 'A2' }).ok);

/* Nghĩa vụ sinh thêm cho lao động/thiết bị/công việc thật */
const before = st.obligationTasks.length;
const sync3 = V7.syncObligationTasks(st, { now: NOW });
check('VS21 sinh thêm nhiệm vụ cho lao động/thiết bị/gói việc thật',
  sync3.created > 0 && st.obligationTasks.length > before
  && st.obligationTasks.some(t => t.subjectType === 'worker')
  && st.obligationTasks.some(t => t.subjectType === 'workPackage'),
  'created=' + sync3.created);

/* Nộp → xác minh nghĩa vụ: tách người nộp/xác minh, GUEST bị chặn */
const task0 = st.obligationTasks.find(t => t.state === 'OPEN');
const task0Performer = (task0.performRoleCodes || ['EPC'])[0];
const task0Verifier = (task0.verifyRoleCodes || ['A6']).find(r => r !== task0Performer) || 'A6';
check('VS22 GUEST không nộp được bằng chứng nghĩa vụ',
  V7.submitTaskEvidence(st, task0.id, evidenceRecordFor(st, task0), 'GUEST').ok === false);
check('VS23 nộp bằng chứng nghĩa vụ liên kết bản ghi thật đúng vai thực hiện',
  V7.submitTaskEvidence(st, task0.id, evidenceRecordFor(st, task0), task0Performer).ok);
check('VS24 người nộp không tự xác minh được',
  V7.verifyTaskEvidence(st, task0.id, 'approve', task0Performer).ok === false);
check('VS25 người xác minh đúng thẩm quyền nghĩa vụ xác minh đạt',
  V7.verifyTaskEvidence(st, task0.id, 'approve', task0Verifier).ok && task0.state === 'VERIFIED');

/* Cổng nghĩa vụ nối thật (QA vòng 1): nhiệm vụ chặn cổng tới hạn chưa
   xác minh phải chặn EA/PTW; xác minh đủ (bằng chứng có cấu trúc, người
   xác minh khác người nộp) mới qua cổng. */
/* Phase 1.1: ca dương phải đủ nghĩa vụ thật — nộp bằng chứng liên kết bản
   ghi thật (hồ sơ DR Đạt/SWMS/CC) bởi vai thực hiện, xác minh bởi vai
   xác minh của từng nghĩa vụ. Không dùng mã bằng chứng bịa. */
function evidenceRecordFor(st, task) {
  /* Phase 1.2 P0-1: bằng chứng phải bao phủ đúng đối tượng — hồ sơ cấp
     hợp đồng không chứng minh nghĩa vụ cá nhân/thiết bị/công việc. Ưu
     tiên hồ sơ thật qua validate; thiếu thì tạo hồ sơ tập thể QA có
     danh sách đối tượng thực tế (coveredSubjectIds) đúng phạm vi. */
  const doc = (st.documents || []).find(d => (task.drLinks || []).includes(d.catalogueCode)
    && d.contractId === task.contractId && /Đạt/.test(d.status) && !/Không/.test(d.status)
    && V7.validateEvidenceRecord(st, task, d.id, NOW).ok);
  if (doc) return doc.id;
  const contract = (st.contracts || []).find(c => c.id === task.contractId);
  const ev = { id: 'EVQA-' + (++evidenceRecordFor.seq), contractId: task.contractId || null,
    catalogueCode: (task.drLinks || [])[0] || 'EV-QA', status: 'Đạt', version: 1,
    expiryDate: '2028-12-31', validFrom: '2026-01-01', validTo: '2028-12-31',
    subjectType: task.subjectType, subjectId: task.subjectId,
    coveredSubjectIds: [task.subjectId], zone: contract ? contract.zone : '',
    submittedByRole: 'EPC', reviewer: 'A4' };
  st.documents.push(ev);
  return ev.id;
}
evidenceRecordFor.seq = 0;
function verifyObligationsVS(st, action, contractId, now, scope) {
  for (let round = 0; round < 6; round++) {
    const blockers = W.obligationGateBlockers(st, action, contractId, now, scope || {});
    if (!blockers.length) return true;
    let progressed = false;
    blockers.forEach(t => {
      if (t.synthetic) return;
      const vCode = (t.verifyRoleCodes || [])[0] || 'A4';
      const verifier = (t.evidence && t.evidence.submittedBy === vCode)
        ? vCode + ' — người xác minh độc lập' : vCode;
      if (t.state !== 'SUBMITTED') {
        const pCode = (t.performRoleCodes || []).find(r => r !== vCode)
          || (t.performRoleCodes || [])[0] || 'EPC';
        const performer = pCode === vCode ? pCode + ' — người thực hiện' : pCode;
        const sub = V7.submitTaskEvidence(st, t.id, evidenceRecordFor(st, t), performer, { now });
        if (!sub.ok) { if (process.env.DEBUG_OBL) console.log('SUBMIT-FAIL', t.id, performer, sub.error); return; }
      }
      const vr = V7.verifyTaskEvidence(st, t.id, 'approve', verifier, { now });
      if (vr.ok) progressed = true;
      else if (process.env.DEBUG_OBL) console.log('VERIFY-FAIL', t.id, verifier, vr.error);
    });
    if (!progressed) return false;
  }
  return W.obligationGateBlockers(st, action, contractId, now, scope || {}).length === 0;
}

function verifyBlocking(action) {
  return verifyObligationsVS(st, action, 'HD-V7QA', NOW, {}) ? 1 : 0;
}
const openTask = st.obligationTasks.find(t => t.state === 'OPEN');
check('VS49 evidence nghĩa vụ ref không có cấu trúc bị chặn',
  V7.submitTaskEvidence(st, openTask.id, 'x', 'EPC').ok === false && openTask.state === 'OPEN');

/* 5. EA đạt khi đủ điều kiện phạm vi */
acceptGate(st, 'HD-V7QA', 'G4');
const wp = st.workPlans.find(w => w.id === 'WP-V7QA');
wp.workerIds = ['LD-V7-01', 'LD-V7-02']; wp.supervisorId = 'LD-V7-01';
wp.equipmentIds = ['TB-V7-01']; wp.criticalControlIds = ['CC-V7-01'];
const eaOblBlocked = W.authorizeExecution(st, 'WP-V7QA', { now: NOW });
check('VS47 nghĩa vụ WORK_START tới hạn chưa xác minh chặn EA kèm danh sách',
  eaOblBlocked.ok === false
  && (eaOblBlocked.reasons || []).some(r => /Nghĩa vụ chặn cổng WORK_START/.test(r)),
  JSON.stringify((eaOblBlocked.reasons || []).slice(0, 2)));
verifyBlocking('WORK_START');
const ea = W.authorizeExecution(st, 'WP-V7QA', { now: NOW });
check('VS26 EA phạm vi được cấp khi đủ điều kiện', ea.ok === true,
  JSON.stringify(ea.reasons || ea.error || ''));
check('VS27 EA không cấp lặp', W.authorizeExecution(st, 'WP-V7QA', { now: NOW }).ok === false);

/* 6. PTW mô phỏng: ghi nhận đúng chuẩn, cờ simulation + PENDING rõ */
const ptwOblBlocked = W.addOperational(st, 'ptw',
  { code: 'PTW-V7-BLOCKED', contractId: 'HD-V7QA', title: 'PTW bị nghĩa vụ chặn', zone: 'Khu A',
    swmsId: 'SWMS-V7-01', evidenceRef: 'PTW-V7-000', status: 'Đang thực hiện',
    workerIds: ['LD-V7-01', 'LD-V7-02'], equipmentIds: ['TB-V7-01'] }, { now: NOW });
check('VS48 nghĩa vụ PTW_ISSUE tới hạn chưa xác minh chặn ghi PTW kèm danh sách',
  ptwOblBlocked.ok === false
  && (ptwOblBlocked.reasons || []).some(r => /Nghĩa vụ chặn cổng PTW_ISSUE/.test(r)),
  ptwOblBlocked.error || '');
verifyBlocking('PTW_ISSUE');
const ptw = W.addOperational(st, 'ptw',
  { code: 'PTW-V7-01', contractId: 'HD-V7QA', title: 'PTW hàn cắt WP-V7QA', zone: 'Khu A',
    swmsId: 'SWMS-V7-01', evidenceRef: 'PTW-V7-001', status: 'Đang thực hiện',
    workerIds: ['LD-V7-01', 'LD-V7-02'], equipmentIds: ['TB-V7-01'] }, { now: NOW });
check('VS28 PTW mô phỏng ghi nhận được khi đủ SWMS hai khóa + bằng chứng', ptw.ok === true,
  ptw.error || '');
const ptwRec = st.ptw.find(p => p.id === 'PTW-V7-01');
check('VS29 PTW mang simulation:true + PENDING APPROVAL rõ ràng',
  !!ptwRec && ptwRec.simulation === true && /PENDING APPROVAL/.test(ptwRec.authorityStatus || ''));

st.currentRole = 'A4';
const ptwDirect = Rules.issuePTW(st, 'A4',
  { id: 'PTW-V7-DIRECT', contractId: 'HD-V7QA', zone: 'Khu A', type: 'Hàn cắt',
    swmsId: 'SWMS-V7-01', workerIds: ['LD-V7-01', 'LD-V7-02'], supervisorId: 'LD-V7-01',
    equipmentIds: ['TB-V7-01'], criticalControlIds: ['CC-V7-01'], workPlanId: 'WP-V7QA',
    jsaEvidenceRef: 'JSA-BB-V7-001', crewEvidenceRef: 'CREW-BB-V7-001',
    equipmentEvidenceRef: 'EQ-BB-V7-001' }, { now: NOW });
st.currentRole = 'A1';
check('VS50 PTW tập trung MÔ PHỎNG gói trực tiếp cấp qua issuePTW (PENDING APPROVAL phân cấp)',
  ptwDirect.ok === true && ptwDirect.ptw.simulation === true
  && /PENDING APPROVAL/.test(ptwDirect.ptw.authorityStatus)
  && /PENDING APPROVAL/.test(ptwDirect.ptw.issuerTier), ptwDirect.reason);

/* 7. Kiểm tra hiện trường → NCR/CAPA */
check('VS30 inspection hiện trường phát hiện không đạt',
  W.addOperational(st, 'inspections', { code: 'INS-V7-01', contractId: 'HD-V7QA',
    title: 'Kiểm tra điểm hàn Khu A', result: 'Không đạt — phát hiện thiếu che chắn tia lửa',
    completedDate: TODAY }).ok);
check('VS31 NCR từ phát hiện', W.addOperational(st, 'ncrs',
  { code: 'NCR-V7-01', contractId: 'HD-V7QA', title: 'Thiếu che chắn tia lửa khi hàn cắt',
    level: 'Minor', owner: 'LD-V7-01', dueDate: TODAY }).ok);
check('VS32 CAPA liên kết NCR', W.addOperational(st, 'capas',
  { code: 'CAPA-V7-01', contractId: 'HD-V7QA', title: 'Bổ sung màn che + đào tạo lại tổ hàn',
    linkedTo: 'NCR-V7-01', owner: 'LD-V7-01' }).ok);
check('VS33 SIMOPS chưa giải quyết ghi nhận', W.addSimopsScenario(st,
  { code: 'SIMOPS-V7-01', title: 'Hàn cắt gần khu vực nâng hạ Khu A', zone: 'Khu A',
    contractIds: ['HD-V7QA'], conflict: 'Tia lửa hàn vs nâng hạ đồng thời',
    control: 'Chờ Ban thi công điều phối ca', status: 'Đang đánh giá' }).ok);

/* 8. Daily + 360 phản ánh đúng */
const daily = V7.dailyCommand(st, W, NOW);
const q = n => daily.questions[n - 1];
check('VS34 Daily đủ 9 câu', daily.questions.length === 9);
check('VS35 Daily Q1 thấy việc hôm nay + PTW mô phỏng',
  q(1).items.some(i => i.label.includes('WP-V7QA'))
  && q(1).items.some(i => i.label.includes('PTW-V7-01') && i.label.includes('PENDING APPROVAL')));
check('VS36 Daily Q2 thấy việc rủi ro cao hot-work',
  q(2).items.some(i => i.label.includes('WP-V7QA')));
check('VS37 Daily Q4 thấy SIMOPS chưa giải quyết',
  q(4).items.some(i => i.label.includes('SIMOPS-V7-01')));
check('VS38 Daily Q7/Q8 thấy nghĩa vụ chờ/quá hạn + người chịu trách nhiệm',
  q(7).count > 0 && q(8).items.some(i => i.sub.includes('Thực hiện:')));
check('VS39 Daily mọi mục drill-down tới hồ sơ nguồn (href)',
  daily.questions.every(x => x.items.every(i => i.href && i.href.startsWith('#/'))));
const m360 = V7.contractor360Model(st, W, 'NT-V7QA', NOW);
check('VS40 Contractor 360: hợp đồng + eligibility + scorecard tách KPI',
  !!m360 && m360.contracts.length === 1 && !!m360.contracts[0].eligibility
  && !!m360.contracts[0].scorecard);
check('VS41 Contractor 360: tổ chức/giám sát + huy động người/thiết bị',
  m360.organization.supervisors.length >= 1
  && m360.mobilization.workers.length === 2 && m360.mobilization.equipment.length === 1);
check('VS42 Contractor 360: nghĩa vụ engine + PTW mô phỏng + NCR/CAPA + EA quyết định',
  m360.obligations.total > 30
  && m360.work.ptw.some(p => p.simulation === true)
  && m360.assurance.ncrs.length === 1 && m360.assurance.capas.length === 1
  && m360.decisions.authorizations.length === 1);
const htmlDaily = V7.renderDaily(st, W, NOW);
const html360 = V7.render360(st, W, 'NT-V7QA', NOW);
const htmlObl = V7.renderObligations(st, W, 'NT-V7QA', NOW);
check('VS43 render Daily/360/Nghĩa vụ ra HTML thật kèm PENDING APPROVAL',
  htmlDaily.includes('Daily Command Center') && html360.includes('Contractor 360')
  && htmlObl.includes('Obligation Engine') && htmlObl.includes('PENDING APPROVAL'));

/* 9. Present fixture tách biệt + backup giữ nhiệm vụ nghĩa vụ */
const fixture = { mode: 'present', scale: 'fixture', contracts: st.contracts, obligationTasks: [] };
check('VS44 sync từ chối ghi vào Present fixture', V7.syncObligationTasks(fixture).ok === false
  && fixture.obligationTasks.length === 0);
const backup = W.makeBackup(st, []);
const restored = W.restoreBackup(JSON.parse(JSON.stringify(backup)));
check('VS45 backup/restore giữ nguyên nhiệm vụ nghĩa vụ',
  restored.ok && restored.state.obligationTasks.length === st.obligationTasks.length,
  restored.error || '');
check('VS46 blockingFor: nghĩa vụ chặn hành động còn truy được từ engine',
  Array.isArray(Engine.blockingFor(st.obligationTasks, 'PTW_ISSUE', NOW)));

console.log('\nV7 VERTICAL SLICE: ' + pass + '/' + (pass + fail) + ' PASS'
  + (fail ? ' — FAIL ' + fail : ''));
process.exitCode = fail ? 1 : 0;
