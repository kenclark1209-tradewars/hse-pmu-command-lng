/* CCC V7 PHASE 1.1 — Phần A Business Rules (OWNER REVIEW 12:41 13/12/2026).
   Negative test tái hiện từng lỗi A1–A5: viết TRƯỚC khi sửa, chạy lại sau sửa.
   Chạy: node tests/test-v7-phase11-business-rules.js */
'use strict';
const fs = require('fs'); const path = require('path');
global.window = global;
global.localStorage = { _m: {}, getItem(k) { return k in this._m ? this._m[k] : null; },
  setItem(k, v) { this._m[k] = String(v); }, removeItem(k) { delete this._m[k]; } };
function loadJs(rel) { eval.call(null, fs.readFileSync(path.join(__dirname, '..', rel), 'utf8')); }
['js/seed.js', 'js/register-catalogue.js', 'js/obligation-library.js',
 'js/obligation-engine.js', 'js/ws-core.js', 'js/v7-command.js', 'js/store.js',
 'js/kpi.js', 'js/rules.js'].forEach(loadJs);
const W = window.CCC.WsCore, V7 = window.CCC.V7Command,
  Engine = window.CCC.ObligationEngine, Library = window.CCC.ObligationLibrary,
  KPI = window.CCC.KPI;
let pass = 0, fail = 0; const fails = [];
function check(name, cond, detail) {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; fails.push(name); console.log('FAIL ' + name + (detail ? ' — ' + detail : '')); }
}
const NOW = '2026-12-13T09:00:00+07:00';

function baseState() {
  const st = W.emptyWorkspace(); st.currentRole = 'A1';
  W.addContractor(st, { code: 'NT-P11', name: 'Nhà thầu Phase11', type: 'Nhà thầu phụ', taxCode: '0111P11' });
  W.addPackage(st, { code: 'GT-P11', name: 'Gói cơ khí', zone: 'Khu A', mode: 'Mode 1',
    profile: { workTypes: ['hot-work'] } });
  W.addContract(st, { code: 'HD-P11', contractorId: 'NT-P11', packageId: 'GT-P11',
    name: 'Gói cơ khí', zone: 'Khu A', mode: 'Mode 1', scope: 'Hàn cắt Khu A',
    awardedDate: '2026-11-01', startDate: '2026-12-01' });
  return st;
}

/* ===== A1 Obligation Gate: chưa sinh nhiệm vụ ≠ tuân thủ ===== */
(function A1() {
  const st = baseState();
  check('A1-01 workspace có hợp đồng nhưng CHƯA sync: cổng WORK_START vẫn chặn (không mặc định tuân thủ)',
    st.obligationTasks.length === 0
    && W.obligationGateBlockers(st, 'WORK_START', 'HD-P11', NOW).length > 0,
    'blockers=' + W.obligationGateBlockers(st, 'WORK_START', 'HD-P11', NOW).length);
  check('A1-02 cổng tự đồng bộ nhiệm vụ theo hợp đồng/sự kiện hiện có',
    st.obligationTasks.length > 0, 'tasks=' + st.obligationTasks.length);
  const ev = V7.obligationGateEvaluate && V7.obligationGateEvaluate(st, 'WORK_START', 'HD-P11', NOW, {});
  check('A1-03 evaluateGate phân biệt đủ 7 trạng thái nghĩa vụ',
    !!ev && ['NOT_APPLICABLE','INSUFFICIENT_DATA','NOT_GENERATED','NOT_DUE','NON_COMPLIANT','VERIFIED','AUTHORITY_PENDING']
      .every(s => Array.isArray(ev.byState && ev.byState[s])),
    ev ? JSON.stringify(Object.keys(ev.byState || {})) : 'thiếu obligationGateEvaluate');
  // Phạm vi: nghĩa vụ của lao động ngoài tổ đội không chặn EA của tổ đội này.
  const st2 = baseState();
  V7.syncObligationTasks(st2, { now: NOW });
  st2.workers.push({ id: 'LD-OUT', contractId: 'HD-P11', name: 'Người ngoài tổ đội', role: 'Thợ hàn',
    startDate: '2026-12-01', status: 'Đang huy động' });
  V7.syncObligationTasks(st2, { now: NOW });
  const scoped = W.obligationGateBlockers(st2, 'WORK_START', 'HD-P11', NOW,
    { workPlanId: 'WP-X', workerIds: [], equipmentIds: [], zone: 'Khu A' });
  check('A1-04 phạm vi người: nhiệm vụ của lao động ngoài tổ đội không chặn oan EA',
    !scoped.some(t => t.subjectType === 'worker' && t.subjectId === 'LD-OUT'),
    scoped.filter(t => t.subjectId === 'LD-OUT').map(t => t.id).join(','));
  const other = W.obligationGateBlockers(st2, 'WORK_START', 'HD-KHAC', NOW, {});
  check('A1-05 nghĩa vụ hợp đồng khác không chặn cổng hợp đồng này',
    !other.some(t => t.contractId === 'HD-P11'));
  // Thiếu dữ liệu xác định áp dụng: thiết bị chưa phân loại loại thiết bị.
  const st3 = baseState();
  st3.equipment.push({ id: 'TB-UNK', contractId: 'HD-P11', name: 'Thiết bị lạ', type: 'Chưa rõ',
    arrivalDate: '2026-12-01', status: 'Đang sử dụng' });
  const ev3 = V7.obligationGateEvaluate && V7.obligationGateEvaluate(st3, 'WORK_START', 'HD-P11', NOW,
    { equipmentIds: ['TB-UNK'] });
  check('A1-06 chưa đủ dữ liệu xác định áp dụng (loại thiết bị) = INSUFFICIENT_DATA, không coi là không áp dụng',
    !!ev3 && ev3.byState.INSUFFICIENT_DATA.some(x => x.subjectId === 'TB-UNK'),
    ev3 ? JSON.stringify(ev3.byState.INSUFFICIENT_DATA.map(x => x.obligationId)) : 'thiếu evaluate');
})();

/* ===== A2 Event Engine ===== */
(function A2() {
  const libEvents = [...new Set(Library.obligations
    .filter(o => o.trigger.type === 'event').map(o => o.trigger.event))];
  const reg = V7.EVENT_REGISTRY || {};
  check('A2-01 event registry thống nhất: mọi trigger event của thư viện có producer khai báo',
    libEvents.every(e => reg[e] && reg[e].producer),
    'thiếu: ' + libEvents.filter(e => !reg[e]).join(','));
  ['WORK_PLANNED','EA_REQUESTED','EA_AUTHORIZED','PTW_REQUESTED','PTW_ISSUED','WORK_STARTED',
   'PTW_SUSPENDED','PTW_EXPIRED','PTW_CLOSED','WORK_COMPLETED'].forEach(e =>
    check('A2-02 registry phân biệt mốc vòng đời ' + e, !!(reg[e] && reg[e].producer)));
  // Producer thật cho từng event: dựng state có bản ghi nguồn cho mọi loại.
  const st = baseState();
  st.workPlans.push({ id: 'WP-P11', contractId: 'HD-P11', name: 'Hàn cắt', workType: 'hot-work',
    zone: 'Khu A', plannedStartDate: '2026-12-13', status: 'Đã lập kế hoạch',
    createdAt: '2026-12-10T08:15:00+07:00', ptwRequestedAt: '2026-12-13T06:30:00+07:00' });
  st.executionAuthorizations.push({ id: 'EA-P11', workPlanId: 'WP-P11', contractId: 'HD-P11',
    requestedAt: '2026-12-12T10:00:00+07:00', issuedAt: '2026-12-12T15:45:00+07:00' });
  st.ptw.push({ id: 'PTW-P11', contractId: 'HD-P11', workPlanId: 'WP-P11', zone: 'Khu A',
    status: 'Đã cấp', issuedAt: '2026-12-13T06:50:00+07:00', expiryDate: '2026-12-14' });
  st.incidents.push({ id: 'INC-P11', contractId: 'HD-P11', type: 'LTI',
    occurredAt: '2026-12-12T14:35:00+07:00', date: '2026-12-12' });
  const evs = V7.buildEvents ? V7.buildEvents(st) : [];
  const ptwReq = evs.find(e => e.type === 'PTW_REQUESTED');
  check('A2-03 PTW_REQUESTED có producer thật (yêu cầu PTW của kế hoạch việc)',
    !!ptwReq && ptwReq.occurredAt === '2026-12-13T06:30:00+07:00',
    JSON.stringify(ptwReq || evs.map(e => e.type)));
  const inc = evs.find(e => /INCIDENT/.test(e.type));
  check('A2-04 timestamp sự cố giữ giờ thật 14:35, không quy về 07:00',
    !!inc && /T14:35/.test(inc.occurredAt), inc && inc.occurredAt);
  check('A2-05 phân biệt work planned / EA authorized / PTW issued bằng event riêng',
    ['WORK_PLANNED','EA_AUTHORIZED','PTW_ISSUED'].every(t => evs.some(e => e.type === t)),
    evs.map(e => e.type).join(','));
  // Không vòng lặp: nghĩa vụ PTW_REQUESTED không chặn EA (WORK_START), chặn PTW_ISSUE.
  const st2 = baseState();
  st2.workPlans.push({ id: 'WP-P11B', contractId: 'HD-P11', name: 'Hàn cắt', workType: 'hot-work',
    zone: 'Khu A', plannedStartDate: '2026-12-13', status: 'Đã lập kế hoạch' });
  const eaBlock = W.obligationGateBlockers(st2, 'WORK_START', 'HD-P11', NOW,
    { workPlanId: 'WP-P11B', workerIds: [], equipmentIds: [], zone: 'Khu A' });
  check('A2-06 nghĩa vụ kích hoạt PTW_REQUESTED không chặn EA (chưa tới bước PTW)',
    !eaBlock.some(t => t.eventType === 'PTW_REQUESTED'),
    eaBlock.filter(t => t.eventType === 'PTW_REQUESTED').map(t => t.id).join(','));
  const ptwBlock = W.obligationGateBlockers(st2, 'PTW_ISSUE', 'HD-P11', NOW,
    { workPlanId: 'WP-P11B', workerIds: [], equipmentIds: [], zone: 'Khu A', swmsId: 'SWMS-X' });
  check('A2-07 tại cổng cấp PTW, nghĩa vụ PTW_REQUESTED áp dụng được sinh + chặn đúng bước',
    ptwBlock.some(t => t.eventType === 'PTW_REQUESTED'),
    'ptwBlockers=' + ptwBlock.length);
})();

/* ===== A3 Evidence & Authority ===== */
(function A3() {
  const st = baseState(); V7.syncObligationTasks(st, { now: NOW });
  const task = st.obligationTasks.find(t => t.state === 'OPEN' && t.drLinks.length);
  const performer = (task.performRoleCodes || ['EPC'])[0];
  const fake = V7.submitTaskEvidence(st, task.id, 'BB-FAKE-001', performer);
  check('A3-01 mã đúng định dạng nhưng không tồn tại bản ghi thật → bị chặn',
    fake.ok === false && task.state === 'OPEN', JSON.stringify(fake));
  // Hồ sơ thật nhưng sai hợp đồng.
  st.documents.push({ id: 'DOC-OTHER-001', catalogueCode: task.drLinks[0], contractId: 'HD-KHAC',
    status: 'Đạt', expiryDate: '2028-12-31', reviewer: 'A6', version: 1 });
  const wrongScope = V7.submitTaskEvidence(st, task.id, 'DOC-OTHER-001', performer);
  check('A3-02 bằng chứng sai phạm vi hợp đồng → bị chặn', wrongScope.ok === false,
    JSON.stringify(wrongScope));
  // Hồ sơ đúng hợp đồng nhưng hết hiệu lực.
  st.documents.push({ id: 'DOC-EXP-001', catalogueCode: task.drLinks[0], contractId: 'HD-P11',
    status: 'Đạt', expiryDate: '2026-01-01', reviewer: 'A6', version: 1 });
  const expired = V7.submitTaskEvidence(st, task.id, 'DOC-EXP-001', performer);
  check('A3-03 bằng chứng hết hiệu lực → bị chặn', expired.ok === false, JSON.stringify(expired));
  // Hồ sơ đúng hợp đồng/hiệu lực nhưng không thuộc DR link của nghĩa vụ.
  st.documents.push({ id: 'DOC-WRONGDR-001', catalogueCode: 'DR-14-10', contractId: 'HD-P11',
    status: 'Đạt', expiryDate: '2028-12-31', reviewer: 'A6', version: 1 });
  if (task.drLinks.indexOf('DR-14-10') < 0) {
    const wrongDr = V7.submitTaskEvidence(st, task.id, 'DOC-WRONGDR-001', performer);
    check('A3-04 hồ sơ không thuộc Document Register link của nghĩa vụ → bị chặn',
      wrongDr.ok === false, JSON.stringify(wrongDr));
  }
  // Hồ sơ hợp lệ thật.
  st.documents.push({ id: 'DOC-OK-001', catalogueCode: task.drLinks[0], contractId: 'HD-P11',
    status: 'Đạt', expiryDate: '2028-12-31', reviewer: 'A6', version: 2,
    submittedByRole: 'EPC' });
  const okSub = V7.submitTaskEvidence(st, task.id, 'DOC-OK-001', performer);
  check('A3-05 bằng chứng liên kết bản ghi thật đúng phạm vi/phiên bản/hiệu lực → nộp được',
    okSub.ok === true && task.evidence && task.evidence.recordId === 'DOC-OK-001',
    JSON.stringify(okSub));
  const codes = (task.verifyRoleCodes || []);
  const wrongRole = ['A3','A7','A8','A9','SEC'].find(r => codes.indexOf(r) < 0);
  const badVerify = V7.verifyTaskEvidence(st, task.id, 'approve', wrongRole);
  check('A3-06 xác minh bởi vai ngoài thẩm quyền của nghĩa vụ (' + wrongRole
    + ' ∉ ' + codes.join('/') + ') → bị chặn',
    badVerify.ok === false && task.state === 'SUBMITTED', JSON.stringify(badVerify));
  check('A3-07 nhiệm vụ mang mã vai thực hiện/xác minh có cấu trúc theo nghĩa vụ',
    Array.isArray(task.verifyRoleCodes) && task.verifyRoleCodes.length > 0
    && Array.isArray(task.performRoleCodes) && task.performRoleCodes.length > 0,
    JSON.stringify({ p: task.performRoleCodes, v: task.verifyRoleCodes }));
  const pendTask = st.obligationTasks.find(t => t.authorityPending && t.state === 'OPEN'
    && t.drLinks.length);
  if (pendTask) {
    st.documents.push({ id: 'DOC-PEND-001', catalogueCode: pendTask.drLinks[0],
      contractId: 'HD-P11', status: 'Đạt', expiryDate: '2028-12-31', reviewer: 'A6', version: 1 });
    V7.submitTaskEvidence(st, pendTask.id, 'DOC-PEND-001',
      (pendTask.performRoleCodes || ['EPC'])[0]);
    const v = V7.verifyTaskEvidence(st, pendTask.id, 'approve',
      (pendTask.verifyRoleCodes || ['A6'])[0]);
    check('A3-08 PENDING APPROVAL xác minh vận hành không thành phê duyệt chính thức',
      v.ok === true && /PENDING APPROVAL/.test(pendTask.verificationAuthority || '')
      && pendTask.authorityPending === true, JSON.stringify(v));
  }
})();

/* ===== A4 Scorecard tách Operational KPI ===== */
(function A4() {
  const seed = window.CCC.Seed && window.CCC.Seed.baseSeed
    ? window.CCC.Seed.baseSeed() : null;
  check('A4-00 có fixture để kiểm scorecard', !!seed);
  if (!seed) return;
  const sc = KPI.scorecard(seed, 'HĐ-EPC-02-2026', '2026-12-11T07:00:00+07:00');
  const g = sc.performanceRating.groups;
  check('A4-01 Contractor Performance Scorecard không còn nhóm Assurance 25%',
    !g.assurance && !(sc.weights && sc.weights.assurance),
    JSON.stringify(Object.keys(g)) + ' weights=' + JSON.stringify(sc.weights));
  check('A4-02 Assurance chuyển sang Project HSSE Operational KPI riêng',
    !!(sc.operationalKpi && sc.operationalKpi.assurance
      && sc.operationalKpi.assurance.numerator === 23),
    JSON.stringify(sc.operationalKpi || null));
  check('A4-03 điểm nhà thầu EPC-02 tính lại không Assurance = 50 (0×30+75×15+75×15+100×15)/75',
    sc.performanceRating.score === 50, 'score=' + sc.performanceRating.score);
  check('A4-04 công thức/trọng số chưa duyệt mang nhãn PROPOSED/DEMO PARAMETER',
    /PROPOSED|DEMO PARAMETER/.test(sc.formulaVersion + ' ' + sc.performanceRating.note),
    sc.formulaVersion);
  check('A4-05 điểm thấp không tự động chế tài (không tự HSEIP/Do Not Use/đình chỉ)',
    sc.contractualStatus.status === 'Bình thường'
    && sc.contractualStatus.hseipRequired !== true
    && sc.contractualStatus.doNotUseStage === 'none',
    JSON.stringify(sc.contractualStatus));
})();

/* ===== A5 Lifecycle ===== */
(function A5() {
  const st = baseState();
  st.workers.push({ id: 'LD-P11', contractId: 'HD-P11', name: 'Thợ hàn', role: 'Thợ hàn',
    startDate: '2026-12-01', status: 'Đang huy động' });
  const s1 = V7.syncObligationTasks(st, { now: NOW });
  const n1 = st.obligationTasks.length;
  const s2 = V7.syncObligationTasks(st, { now: NOW });
  check('A5-01 sync lại không sinh trùng', s2.created === 0
    && st.obligationTasks.length === n1
    && new Set(st.obligationTasks.map(t => t.id)).size === n1);
  // Đổi ngày huy động → hạn nhiệm vụ cập nhật, không sinh bản sao.
  const mobTask = st.obligationTasks.find(t => t.subjectType === 'contract'
    && /2026-12-01/.test(t.dueAt || ''));
  st.contracts[0].mobilizationDate = '2026-12-20'; st.contracts[0].startDate = '2026-12-20';
  const s3 = V7.syncObligationTasks(st, { now: NOW });
  check('A5-02 đổi ngày huy động cập nhật dueAt nhiệm vụ hiện có (không trùng, giữ lịch sử)',
    !!mobTask && /2026-12-20/.test(mobTask.dueAt || '')
    && (mobTask.history || []).some(h => /due|hạn|anchor/i.test(h.action + ' ' + (h.note || ''))),
    mobTask && mobTask.dueAt);
  // Rút quân: nhiệm vụ người đó ngừng áp dụng, không xóa lịch sử, không chặn cổng.
  st.workers[0].status = 'Đã rút quân'; st.workers[0].demobilizedAt = '2026-12-13T08:00:00+07:00';
  V7.syncObligationTasks(st, { now: NOW });
  const wTasks = st.obligationTasks.filter(t => t.subjectType === 'worker' && t.subjectId === 'LD-P11');
  check('A5-03 rút quân: nhiệm vụ giữ lại (không xóa) nhưng đánh dấu không còn áp dụng',
    wTasks.length > 0 && wTasks.every(t => t.lifecycleStatus === 'NOT_APPLICABLE'
      || t.state === 'VERIFIED'),
    JSON.stringify(wTasks.map(t => t.lifecycleStatus || t.state)));
  const gate = W.obligationGateBlockers(st, 'WORK_START', 'HD-P11', NOW,
    { workerIds: ['LD-P11'], equipmentIds: [], zone: 'Khu A' });
  check('A5-04 nhiệm vụ không còn áp dụng không chặn cổng',
    !gate.some(t => t.subjectId === 'LD-P11'));
  // Liên kết Document Register: hồ sơ Đạt sẵn có tự liên kết, tránh nộp/xác minh lặp.
  const st2 = baseState();
  const anyObl = Library.obligations.find(o => o.appliesTo.subjectType === 'contract'
    && o.evidence.drLinks.length && o.trigger.type === 'once'
    && o.trigger.anchor === 'mobilizationDate');
  st2.documents.push({ id: 'DOC-DR-001', catalogueCode: anyObl.evidence.drLinks[0],
    contractId: 'HD-P11', status: 'Đạt', expiryDate: '2028-12-31',
    reviewer: 'A6', version: 1, submittedByRole: 'EPC' });
  V7.syncObligationTasks(st2, { now: NOW });
  const linked = st2.obligationTasks.find(t => t.obligationId === anyObl.id);
  check('A5-05 hồ sơ Document Register Đạt sẵn có được tự liên kết làm bằng chứng (không nộp lặp)',
    !!linked && linked.evidence && linked.evidence.recordId === 'DOC-DR-001'
    && (linked.state === 'VERIFIED' || linked.state === 'SUBMITTED'),
    linked && JSON.stringify({ state: linked.state, ev: linked.evidence }));
  // Một bằng chứng dùng cho nhiều nghĩa vụ tương đương cùng phạm vi.
  const st3 = baseState(); V7.syncObligationTasks(st3, { now: NOW });
  const same = st3.obligationTasks.filter(t => t.state === 'OPEN' && t.drLinks.length
    && t.contractId === 'HD-P11');
  const dr = same.length && same[0].drLinks[0];
  const equiv = same.filter(t => t.drLinks.indexOf(dr) >= 0).slice(0, 2);
  if (equiv.length === 2) {
    st3.documents.push({ id: 'DOC-SHARE-001', catalogueCode: dr, contractId: 'HD-P11',
      status: 'Đạt', expiryDate: '2028-12-31', reviewer: 'A6', version: 1 });
    const r1 = V7.submitTaskEvidence(st3, equiv[0].id, 'DOC-SHARE-001',
      (equiv[0].performRoleCodes || ['EPC'])[0]);
    const r2 = V7.submitTaskEvidence(st3, equiv[1].id, 'DOC-SHARE-001',
      (equiv[1].performRoleCodes || ['EPC'])[0]);
    check('A5-06 một bằng chứng dùng cho nhiều nghĩa vụ tương đương cùng phạm vi/tiêu chí DR',
      r1.ok && r2.ok, JSON.stringify([r1, r2]));
  }
  // Phiên bản yêu cầu đổi: nhiệm vụ đã xác minh theo bản cũ phải đánh giá lại, giữ lịch sử.
  const st4 = baseState(); V7.syncObligationTasks(st4, { now: NOW });
  const vt = st4.obligationTasks.find(t => t.state === 'OPEN');
  vt.state = 'VERIFIED'; vt.obligationVersion = 'OLD-VERSION';
  vt.history.push({ action: 'APPROVE', actor: 'A6', at: NOW });
  V7.syncObligationTasks(st4, { now: NOW });
  check('A5-07 phiên bản yêu cầu đổi: nhiệm vụ xác minh bản cũ mở lại đánh giá, giữ lịch sử',
    vt.state !== 'VERIFIED' && vt.history.some(h => h.action === 'APPROVE'),
    'state=' + vt.state);
})();

console.log('\nPHASE 1.1 BUSINESS RULES: ' + pass + '/' + (pass + fail) + ' PASS'
  + (fail ? ' — FAIL ' + fail + ': ' + fails.join(' | ') : ''));
process.exitCode = fail ? 1 : 0;
