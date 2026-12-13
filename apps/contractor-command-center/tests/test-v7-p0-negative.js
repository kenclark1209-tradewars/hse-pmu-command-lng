/* V7 Giai đoạn 1 — Negative test 3 lỗi P0 (OWNER DECISION V2.0, 13/12/2026).
   Chạy: node tests/test-v7-p0-negative.js
   Mỗi case kỳ vọng BỊ CHẶN kèm lý do cụ thể. Trước khi sửa P0, các case
   đánh dấu [lỗ] sẽ FAIL (lọt qua) — đó là tái hiện lỗi. Không nới rule
   an toàn để PASS: fixture dương phải đủ bằng chứng thật. */
'use strict';
const fs = require('fs'); const path = require('path');
global.window = global;
global.localStorage = { _m: {}, getItem(k) { return k in this._m ? this._m[k] : null; },
  setItem(k, v) { this._m[k] = String(v); }, removeItem(k) { delete this._m[k]; } };
function loadJs(rel) { eval.call(null, fs.readFileSync(path.join(__dirname, '..', rel), 'utf8')); }
['js/seed.js', 'js/register-catalogue.js', 'js/obligation-library.js', 'js/obligation-engine.js',
 'js/ws-core.js', 'js/v7-command.js', 'js/store.js', 'js/kpi.js', 'js/rules.js'].forEach(loadJs);
const W = window.CCC.WsCore, Rules = window.CCC.Rules, Seed = window.CCC.Seed;
const Engine = window.CCC.ObligationEngine, V7 = window.CCC.V7Command;
const results = [];
function check(group, name, cond, detail) {
  results.push({ group, name, pass: !!cond });
  console.log((cond ? 'PASS' : 'FAIL') + ' [' + group + '] ' + name + (detail ? ' — ' + String(detail).slice(0, 220) : ''));
}
const clone = o => JSON.parse(JSON.stringify(o));
function reviewerFor(req) { const r = W.checkerRolesFor(req); return r.find(x => x !== 'A1' && x !== 'A2') || 'A1'; }
function acceptReq(st, req) {
  const prev = st.currentRole; st.currentRole = 'EPC';
  const r = W.submitDocument(st, { requirementId: req.id, expiryDate: '2028-12-31' });
  st.currentRole = prev; if (!r.ok) return r;
  const rev = reviewerFor(req);
  W.transitionDocument(st, r.document.id, 'startReview', { reviewer: rev });
  return W.transitionDocument(st, r.document.id, 'accept', { reviewer: rev, expiryDate: '2028-12-31', externalConfirmationRef: 'VB-V7-EXT-001' });
}
/* Hợp đồng đủ hồ sơ G4 + SWMS duyệt + tổ đội/thiết bị/CC đủ bằng chứng thật. */
function readyState(mode) {
  const st = W.emptyWorkspace();
  W.addContractor(st, { code: 'NT-V7', name: 'NT V7', taxCode: 'TAX-V7' });
  W.addContract(st, { code: 'HD-V7', contractorId: 'NT-V7', mode: mode || 'Mode 2', zone: 'Z1', scope: 'Thi công móng Z1',
    awardedDate: '2026-11-01', startDate: '2026-12-01', mobilizationDate: '2026-12-01' });
  W.addContract(st, { code: 'HD-V7B', contractorId: 'NT-V7', mode: 'Mode 2', zone: 'Z9', scope: 'Việc khác' });
  W.gateEvaluation(st, 'HD-V7', 'G4').blockers.forEach(b => acceptReq(st, st.requirements.find(r => r.id === b.requirementId)));
  W.evaluatePrequalification(st, 'HD-V7', 'Đạt', { actor: 'A6', score: 85, validUntil: '2028-12-31' });
  W.confirmReadiness(st, 'HD-V7', { actor: 'A2' });
  const swmsData = { code: 'SWMS-V7', contractId: 'HD-V7', title: 'SWMS móng', status: 'Đã phê duyệt', zone: 'Z1', expiryDate: '2028-12-31' };
  if (mode && mode !== 'Mode 2') { swmsData.constructionLockBy = 'Ban thi công — Trưởng khu Z1'; swmsData.hsseLockBy = 'A4'; }
  W.addOperational(st, 'swms', swmsData);
  // Lao động đủ điều kiện thật: induction + bảo hiểm + checklist hồ sơ đạt.
  W.addOperational(st, 'workers', { code: 'LD-V7', contractId: 'HD-V7', name: 'Giám sát V7', role: 'Giám sát thi công',
    zone: 'Z1', inductionDate: '2026-12-01', inductionCompleted: true, insuranceCovered: true,
    healthExpiry: '2028-12-31', certExpiry: '2028-12-31' });
  st.requirements.filter(r => r.subjectType === 'worker' && r.subjectId === 'LD-V7')
    .forEach(r => acceptReq(st, r));
  // Thiết bị đủ điều kiện thật: kiểm định xác minh kèm bằng chứng + checklist đạt.
  W.addOperational(st, 'equipment', { code: 'TB-V7', contractId: 'HD-V7', name: 'Máy đào V7', type: 'Máy đào',
    zone: 'Z1', inspectionExpiry: '2028-12-31', evidenceRef: 'KD-V7-001' });
  st.requirements.filter(r => r.subjectType === 'equipment' && r.subjectId === 'TB-V7')
    .forEach(r => acceptReq(st, r));
  W.addOperational(st, 'criticalControls', { code: 'CC-V7', contractId: 'HD-V7', name: 'Chống sạt lở hố đào',
    zone: 'Z1', status: 'Có hiệu lực', verificationEvidenceRef: 'CC-BB-001' });
  return st;
}
function workPlan(st, over) {
  const data = Object.assign({ code: 'WP-V7', contractId: 'HD-V7', name: 'Đào móng', scope: 'Đào móng Z1 theo SWMS-V7',
    plannedStartDate: '2026-12-13', plannedEndDate: '2026-12-20',
    zone: 'Z1', workerIds: ['LD-V7'], equipmentIds: ['TB-V7'], criticalControlIds: ['CC-V7'], supervisorId: 'LD-V7' }, over || {});
  const r = W.createWorkPlan(st, data);
  return r.workPlan || data;
}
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
    && V7.validateEvidenceRecord(st, task, d.id, undefined).ok);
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
function verifyObligations(st, action, contractId, now, scope) {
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
const blockedWith = (res, re) => res && res.ok === false && (res.reasons || [res.error || res.reason || '']).some(x => re.test(x));

/* ---------- P0-A: authorizeExecution ---------- */
{
  const st = readyState(); const wp = workPlan(st);
  verifyObligations(st, 'WORK_START', 'HD-V7', null,
    { workPlanId: wp.id, workerIds: ['LD-V7'], equipmentIds: ['TB-V7'], zone: 'Z1' });
  const okRes = W.authorizeExecution(st, wp.id, { actor: 'A2' });
  check('P0-A', 'Dương: đủ tổ đội/thiết bị/CC/phạm vi/giám sát + SWMS → EA được cấp (phạm vi, không thay PTW)',
    okRes.ok === true, JSON.stringify(okRes.reasons || okRes.error || ''));
}
{
  const st = readyState();
  W.addOperational(st, 'workers', { code: 'LD-THIEU', contractId: 'HD-V7', name: 'Thiếu bảo hiểm', zone: 'Z1',
    inductionDate: '2026-12-01', inductionCompleted: true });
  const wp = workPlan(st, { workerIds: ['LD-V7', 'LD-THIEU'] });
  check('P0-A', '[lỗ] Lao động đã induction nhưng workerCompliance thiếu (bảo hiểm/checklist) → chặn',
    blockedWith(W.authorizeExecution(st, wp.id, { actor: 'A2' }), /LD-THIEU/), '');
}
{
  const st = readyState();
  W.addOperational(st, 'workers', { code: 'LD-KHAC', contractId: 'HD-V7B', name: 'Hợp đồng khác', zone: 'Z9',
    inductionDate: '2026-12-01', inductionCompleted: true, insuranceCovered: true });
  const wp = workPlan(st, { workerIds: ['LD-KHAC'], supervisorId: 'LD-KHAC' });
  check('P0-A', '[lỗ] Tổ đội thuộc hợp đồng khác → chặn quan hệ hợp đồng',
    blockedWith(W.authorizeExecution(st, wp.id, { actor: 'A2' }), /hợp đồng/), '');
}
{
  const st = readyState();
  W.addOperational(st, 'equipment', { code: 'TB-CHUA', contractId: 'HD-V7', name: 'Chưa checklist', type: 'Máy đào', zone: 'Z1' });
  const wp = workPlan(st, { equipmentIds: ['TB-CHUA'] });
  check('P0-A', '[lỗ] Thiết bị chưa equipmentCompliance (checklist/kiểm định) → chặn',
    blockedWith(W.authorizeExecution(st, wp.id, { actor: 'A2' }), /TB-CHUA/), '');
}
{
  const st = readyState();
  W.addOperational(st, 'equipment', { code: 'TB-KHAC', contractId: 'HD-V7B', name: 'TB hợp đồng khác', zone: 'Z9', inspectionExpiry: '2028-12-31', evidenceRef: 'KD-KHAC-001' });
  const wp = workPlan(st, { equipmentIds: ['TB-KHAC'] });
  check('P0-A', '[lỗ] Thiết bị thuộc hợp đồng khác → chặn',
    blockedWith(W.authorizeExecution(st, wp.id, { actor: 'A2' }), /hợp đồng/), '');
}
{
  const st = readyState(); const wp = workPlan(st, { workerIds: [] });
  check('P0-A', '[lỗ] Không khai tổ đội → chặn', blockedWith(W.authorizeExecution(st, wp.id, { actor: 'A2' }), /tổ đội/i), '');
}
{
  const st = readyState(); const wp = workPlan(st, { supervisorId: '' });
  check('P0-A', '[lỗ] Không có giám sát trực tiếp → chặn', blockedWith(W.authorizeExecution(st, wp.id, { actor: 'A2' }), /giám sát/i), '');
}
{
  const st = readyState(); const wp = workPlan(st, { scope: '' });
  check('P0-A', '[lỗ] Không khai phạm vi công việc → chặn', blockedWith(W.authorizeExecution(st, wp.id, { actor: 'A2' }), /phạm vi/i), '');
}
{
  const st = readyState(); const wp = workPlan(st, { zone: 'Z9' });
  check('P0-A', '[lỗ] Khu vực ngoài phạm vi hợp đồng → chặn', blockedWith(W.authorizeExecution(st, wp.id, { actor: 'A2' }), /khu vực|phạm vi/i), '');
}
{
  const st = readyState(); const wp = workPlan(st, { criticalControlIds: [] });
  st.criticalControls = st.criticalControls.filter(c => c.id !== 'CC-V7');
  check('P0-A', '[lỗ] Không có bằng chứng Critical Control trong phạm vi → chặn',
    blockedWith(W.authorizeExecution(st, wp.id, { actor: 'A2' }), /Critical Control|kiểm soát trọng yếu/i), '');
}
{
  const st = readyState();
  const cc = st.criticalControls.find(c => c.id === 'CC-V7'); delete cc.verificationEvidenceRef;
  const wp = workPlan(st);
  check('P0-A', '[lỗ] CC Có hiệu lực nhưng thiếu mã bằng chứng xác minh → chặn',
    blockedWith(W.authorizeExecution(st, wp.id, { actor: 'A2' }), /bằng chứng/i), '');
}
{
  const st = readyState('Mode 1');
  const sw = st.swms.find(s => s.id === 'SWMS-V7'); delete sw.hsseLockBy;
  const wp = workPlan(st);
  check('P0-A', '[lỗ] Gói trực tiếp: SWMS thiếu khóa HSSE (hai khóa thi công+HSSE) → chặn',
    blockedWith(W.authorizeExecution(st, wp.id, { actor: 'A2' }), /hai khóa|khóa HSSE/i), '');
}

/* ---------- P0-B: g4JobCheck + issuePTW ---------- */
function seedJob() {
  const s = Seed.baseSeed();
  const swms = s.swms.find(x => x.contractId === 'HĐ-EPC-05-2026' && x.approved === true && x.zone === 'Z5')
    || s.swms.find(x => x.approved === true);
  return { s, swms };
}
{
  const { s, swms } = seedJob();
  const g4 = Rules.g4JobCheck(s, { contractId: swms.contractId, zone: swms.zone, swmsId: swms.id, ptwId: 'PTW-MA-001' },
    { jsaStartConfirmed: true, crewCertifiedConfirmed: true, equipmentConfirmed: true, ptwConfirmed: true, scopeConfirmed: true });
  check('P0-B', '[lỗ] Checkbox + PTW ID đơn thuần không thay bằng chứng → G4 không đạt', g4.ok === false, g4.reason);
}
{
  const { s, swms } = seedJob();
  const crew = s.workers.filter(w => w.contractId === swms.contractId).map(w => w.id);
  const g4 = Rules.g4JobCheck(s, { contractId: swms.contractId, zone: swms.zone, swmsId: swms.id, workerIds: crew },
    { jsaEvidenceRef: 'JSA-BB-001', crewEvidenceRef: 'CREW-BB-001', equipmentEvidenceRef: 'EQ-BB-001', ptwPlanEvidenceRef: 'PTWPLAN-BB-001', noEquipment: true });
  check('P0-B', 'Dương: bằng chứng có mã (JSA/tổ đội/thiết bị/kế hoạch PTW) + tổ đội thật → G4 đạt', g4.ok === true, g4.reason);
}
{
  const { s, swms } = seedJob();
  const res = Rules.issuePTW(s, 'EPC', { id: 'PTW-V7-CHK', contractId: swms.contractId, zone: swms.zone, type: 'Việc thường quy',
    swmsId: swms.id, jsaStartConfirmed: true, crewCertifiedConfirmed: true, equipmentConfirmed: true });
  check('P0-B', '[lỗ] issuePTW chỉ checkbox → chặn, không tạo PTW', res.ok === false && !s.ptw.some(p => p.id === 'PTW-V7-CHK'), res.reason);
}
{
  const { s, swms } = seedJob();
  const crew = s.workers.filter(w => w.contractId === swms.contractId).map(w => w.id);
  const res = Rules.issuePTW(s, 'EPC', { id: 'PTW-V7-OK', contractId: swms.contractId, zone: swms.zone, type: 'Việc thường quy',
    swmsId: swms.id, workerIds: crew, noEquipment: true, jsaEvidenceRef: 'JSA-BB-002', crewEvidenceRef: 'CREW-BB-002', equipmentEvidenceRef: 'EQ-BB-002' });
  check('P0-B', 'Dương: issuePTW đủ bằng chứng → cấp mô phỏng, ghi rõ PENDING/không phải giấy phép thật',
    res.ok === true && res.ptw && res.ptw.simulation === true && /PENDING/.test(res.ptw.authorityStatus || ''), res.reason);
}
{
  const { s, swms } = seedJob();
  const res = Rules.issuePTW(s, 'A1', { id: 'PTW-V7-A1', contractId: swms.contractId, zone: swms.zone, swmsId: swms.id,
    jsaEvidenceRef: 'JSA-BB-003', crewEvidenceRef: 'CREW-BB-003', equipmentEvidenceRef: 'EQ-BB-003' });
  check('P0-B', 'Mode 2 giữ nguyên: A1 không cấp PTW thay EPC (phân cấp trực tiếp PENDING APPROVAL)',
    res.ok === false && /PENDING|Mode 2/.test(res.reason), res.reason);
}

/* ---------- P0-C: addOperational PTW + đường nhập/sửa/restore ---------- */
{
  const st = readyState();
  const res = W.addOperational(st, 'ptw', { code: 'PTW-GHI-1', contractId: 'HD-V7', title: 'Việc ghi nhận', zone: 'Z1',
    status: 'Đã cấp (EPC)', swmsApproved: true }, { recordOnly: true });
  check('P0-C', '[lỗ] Ghi nhận PTW bằng checkbox swmsApproved, không SWMS thật/bằng chứng → chặn',
    res.ok === false && !st.ptw.some(p => p.id === 'PTW-GHI-1'), res.error);
}
{
  const st = readyState();
  verifyObligations(st, 'PTW_ISSUE', 'HD-V7', null, { zone: 'Z1', swmsId: 'SWMS-V7' });
  const res = W.addOperational(st, 'ptw', { code: 'PTW-GHI-2', contractId: 'HD-V7', title: 'Việc ghi nhận', zone: 'Z1',
    status: 'Đã cấp (EPC)', swmsId: 'SWMS-V7', evidenceRef: 'PTW-EPC-001',
    date: '2026-12-13', expiryDate: '2026-12-14' }, { recordOnly: true });
  check('P0-C', 'Dương: ghi nhận PTW có SWMS thật đúng hợp đồng/khu vực + mã bằng chứng → ghi, swmsApproved suy ra',
    res.ok === true && res.record.swmsApproved === true && res.record.simulation === true, res.error || '');
}
{
  const st = readyState();
  const res = W.addOperational(st, 'ptw', { code: 'PTW-GHI-3', contractId: 'HD-V7', title: 'Sai khu vực', zone: 'Z9',
    status: 'Đã cấp (EPC)', swmsId: 'SWMS-V7', evidenceRef: 'PTW-EPC-002' }, { recordOnly: true });
  check('P0-C', '[lỗ] Ghi nhận PTW sai khu vực so với SWMS/hợp đồng → chặn', res.ok === false, res.error);
}
{
  const st = readyState();
  const upd = W.updateOperational(st, 'ptw', 'PTW-GHI-X', { status: 'Đã cấp (EPC)', swmsApproved: true }, { actor: 'A1' });
  check('P0-C', 'Đường sửa PTW trực tiếp bị chặn (không đường tắt sửa trạng thái)', upd.ok === false, upd.error);
}
{
  const st = readyState();
  st.ptw.push({ id: 'PTW-TIEM-1', contractId: 'HD-V7', zone: 'Z1', status: 'Đã cấp (EPC)', swmsApproved: true, swmsId: 'SWMS-KHONG-CO' });
  const rs = W.restoreBackup(clone(W.makeBackup(st, [])));
  const p = rs.ok && rs.state.ptw.find(x => x.id === 'PTW-TIEM-1');
  check('P0-C', '[lỗ] Restore PTW tiêm swmsApproved không SWMS thật → hạ cờ, ghi repair',
    !!p && p.swmsApproved === false && (rs.repairs || []).some(r => /PTW-TIEM-1/.test(r)), JSON.stringify(rs.repairs || []).slice(0, 200));
}

/* ---------- QA Acceptance Gate vòng 1: 5 lỗ phải sửa ---------- */
function obligationTask(action, over) {
  return Object.assign({ id: 'OBL-QA-' + action + '@contract:HD-V7#once', obligationId: 'OBL-QA',
    title: 'Nghĩa vụ QA chặn ' + action, subjectType: 'contract', subjectId: 'HD-V7',
    contractId: 'HD-V7', contractorId: 'NT-V7', dueAt: '2026-12-01T00:00:00.000Z',
    blocking: { blocks: [action], hard: true }, state: 'OPEN', evidence: null, history: [],
    roles: { perform: 'EPC', verify: 'A6' }, performRoleCodes: ['EPC'],
    verifyRoleCodes: ['A6'], drLinks: [] }, over || {});
}
{
  const st = readyState(); const wp = workPlan(st);
  st.executionAuthorizations.push({ id: 'EA-GHOST', workPlanId: 'WP-MA', contractId: 'HD-V7',
    status: 'Đã cho phép bắt đầu', issuedBy: 'A1', issuedAt: new Date().toISOString() });
  wp.status = 'Đã cho phép bắt đầu'; wp.executionAuthorizationId = 'EA-GHOST';
  const rs = W.restoreBackup(clone(W.makeBackup(st, [])));
  const wpAfter = rs.ok && rs.state.workPlans.find(w => w.id === wp.id);
  check('QA-1', '[lỗ] Restore EA ma (workPlanId không tồn tại) → loại EA, hạ trạng thái kế hoạch, ghi repair',
    rs.ok && !rs.state.executionAuthorizations.some(e => e.id === 'EA-GHOST')
      && wpAfter.status !== 'Đã cho phép bắt đầu' && !wpAfter.executionAuthorizationId
      && (rs.repairs || []).some(r => /EA-GHOST/.test(r)), JSON.stringify(rs.repairs || []).slice(0, 240));
}
{
  const st = readyState(); const wp = workPlan(st, { workerIds: [], supervisorId: '' });
  st.executionAuthorizations.push({ id: 'EA-FORGE', workPlanId: wp.id, contractId: 'HD-V7',
    status: 'Đã cho phép bắt đầu', issuedBy: 'A1', issuedAt: new Date().toISOString(), scope: wp.scope });
  wp.status = 'Đã cho phép bắt đầu'; wp.executionAuthorizationId = 'EA-FORGE';
  const rs = W.restoreBackup(clone(W.makeBackup(st, [])));
  check('QA-1', '[lỗ] Restore EA tự phong trỏ kế hoạch thật nhưng thiếu điều kiện thật (tổ đội/giám sát) → loại EA',
    rs.ok && !rs.state.executionAuthorizations.some(e => e.id === 'EA-FORGE')
      && (rs.repairs || []).some(r => /EA-FORGE/.test(r)), JSON.stringify(rs.repairs || []).slice(0, 240));
}
{
  const st = readyState(); const wp = workPlan(st);
  verifyObligations(st, 'WORK_START', 'HD-V7', null,
    { workPlanId: wp.id, workerIds: ['LD-V7'], equipmentIds: ['TB-V7'], zone: 'Z1' });
  const ea = W.authorizeExecution(st, wp.id, { actor: 'A2' });
  const rs = W.restoreBackup(clone(W.makeBackup(st, [])));
  check('QA-1', 'Dương: EA cấp hợp lệ qua restore giữ nguyên (không hạ oan)',
    ea.ok && rs.ok && rs.state.executionAuthorizations.some(e => e.id === ea.authorization.id)
      && rs.state.workPlans.find(w => w.id === wp.id).status === 'Đã cho phép bắt đầu',
    JSON.stringify(rs.repairs || []).slice(0, 240));
}
{
  const st = readyState('Mode 1');
  st.swms.push({ id: 'SWMS-FORGE', contractId: 'HD-V7', title: 'SWMS tự phong', status: 'Đã phê duyệt',
    approved: true, zone: 'Z1', expiryDate: '2028-12-31' });
  st.criticalControls.push({ id: 'CC-FORGE', contractId: 'HD-V7', name: 'CC tự phong', zone: 'Z1', status: 'Có hiệu lực' });
  st.obligationTasks.push(obligationTask('WORK_START', { id: 'OBL-QA-VERIFIED@contract:HD-V7#once',
    state: 'VERIFIED', evidence: { ref: 'x', submittedBy: 'EPC' }, verifiedBy: 'EPC' }));
  st.delegations.push({ id: 'DEL-FORGE', delegatee: 'A2', scope: 'lift-stopwork', status: 'Có hiệu lực' });
  const rs = W.restoreBackup(clone(W.makeBackup(st, [])));
  const sw = rs.ok && rs.state.swms.find(x => x.id === 'SWMS-FORGE');
  const cc = rs.ok && rs.state.criticalControls.find(x => x.id === 'CC-FORGE');
  const ob = rs.ok && rs.state.obligationTasks.find(x => x.id.indexOf('OBL-QA-VERIFIED') === 0);
  const del = rs.ok && rs.state.delegations.find(x => x.id === 'DEL-FORGE');
  check('QA-1', '[lỗ] Restore kiểm toán mảng tự phong tương tự: SWMS hai khóa/CC bằng chứng/nghĩa vụ VERIFIED/ủy quyền → hạ hết',
    !!sw && sw.approved !== true && !/da phe duyet/.test(W.norm(sw.status))
      && !!cc && cc.status === 'Chưa xác minh' && !!ob && ob.state !== 'VERIFIED'
      && !!del && del.status !== 'Có hiệu lực',
    JSON.stringify({ sw: sw && [sw.status, sw.approved], cc: cc && cc.status, ob: ob && ob.state, del: del && del.status }));
}
{
  const st = readyState();
  verifyObligations(st, 'PTW_ISSUE', 'HD-V7', null, { zone: 'Z1', swmsId: 'SWMS-V7' });
  W.addOperational(st, 'ptw', { code: 'PTW-AUTH-1', contractId: 'HD-V7', title: 'PTW ghi nhận', zone: 'Z1',
    status: 'Đã cấp (EPC)', swmsId: 'SWMS-V7', evidenceRef: 'PTW-EPC-009' }, { recordOnly: true });
  const p0 = st.ptw.find(p => p.id === 'PTW-AUTH-1');
  p0.authorityStatus = 'CHÍNH THỨC'; p0.simulation = false;
  const rs = W.restoreBackup(clone(W.makeBackup(st, [])));
  const p = rs.ok && rs.state.ptw.find(x => x.id === 'PTW-AUTH-1');
  check('QA-2', '[lỗ] Restore PTW authorityStatus tự phong CHÍNH THỨC → ghi đè PENDING APPROVAL/mô phỏng + repair',
    !!p && /PENDING APPROVAL/.test(p.authorityStatus) && p.simulation === true
      && (rs.repairs || []).some(r => /PTW-AUTH-1/.test(r)), p && p.authorityStatus);
}
{
  const st = readyState();
  W.addOperational(st, 'workers', { code: 'LD-PHO-THONG', contractId: 'HD-V7', name: 'Lao động phổ thông',
    role: 'Lao động phổ thông', zone: 'Z1', inductionDate: '2026-12-01', inductionCompleted: true,
    insuranceCovered: true, healthExpiry: '2028-12-31', certExpiry: '2028-12-31' });
  st.requirements.filter(r => r.subjectType === 'worker' && r.subjectId === 'LD-PHO-THONG')
    .forEach(r => acceptReq(st, r));
  const wp = workPlan(st, { workerIds: ['LD-V7', 'LD-PHO-THONG'], supervisorId: 'LD-PHO-THONG' });
  check('QA-3', '[lỗ] Supervisor là lao động phổ thông đủ compliance nhưng thiếu căn cứ năng lực giám sát → chặn EA',
    blockedWith(W.authorizeExecution(st, wp.id, { actor: 'A2' }), /năng lực giám sát/), '');
}
{
  const st = readyState(); const wp = workPlan(st);
  st.obligationTasks.push(obligationTask('WORK_START'));
  const blocked = W.authorizeExecution(st, wp.id, { actor: 'A2' });
  check('QA-4', '[lỗ] Nghĩa vụ WORK_START tới hạn chưa xác minh → chặn EA kèm danh sách nhiệm vụ',
    blockedWith(blocked, /OBL-QA-WORK_START/), JSON.stringify(blocked.reasons || blocked.error || ''));
  const sub = V7.submitTaskEvidence(st, 'OBL-QA-WORK_START@contract:HD-V7#once', 'SWMS-V7', 'EPC');
  const ver = V7.verifyTaskEvidence(st, 'OBL-QA-WORK_START@contract:HD-V7#once', 'approve', 'A6');
  verifyObligations(st, 'WORK_START', 'HD-V7', null,
    { workPlanId: wp.id, workerIds: ['LD-V7'], equipmentIds: ['TB-V7'], zone: 'Z1' });
  check('QA-4', 'Dương: nghĩa vụ chặn đã nộp bằng chứng có cấu trúc + xác minh khác người → EA cấp được',
    sub.ok && ver.ok && W.authorizeExecution(st, wp.id, { actor: 'A2' }).ok === true,
    JSON.stringify({ sub: sub.error || sub.reason, ver: ver.error || ver.reason }));
}
{
  const st = readyState();
  st.obligationTasks.push(obligationTask('PTW_ISSUE'));
  const res = W.addOperational(st, 'ptw', { code: 'PTW-OBL-1', contractId: 'HD-V7', title: 'PTW bị nghĩa vụ chặn',
    zone: 'Z1', status: 'Đã cấp (EPC)', swmsId: 'SWMS-V7', evidenceRef: 'PTW-EPC-010' }, { recordOnly: true });
  check('QA-4', '[lỗ] Nghĩa vụ PTW_ISSUE chưa xác minh → chặn addOperational(ptw) kèm danh sách',
    res.ok === false && /OBL-QA-PTW_ISSUE/.test(JSON.stringify(res.reasons || res.error || '')), res.error || '');
}
{
  const st = readyState();
  st.obligationTasks.push(obligationTask('PTW_ISSUE'));
  const task = st.obligationTasks[0];
  const bad = V7.submitTaskEvidence(st, task.id, 'x', 'EPC');
  const badEngine = Engine.submitEvidence(clone(task), { ref: 'x' }, 'EPC');
  check('QA-4', "[lỗ] Evidence nộp nghĩa vụ ref 'x' không có cấu trúc → chặn (engine + đường V7)",
    bad.ok === false && badEngine.ok === false && task.state === 'OPEN',
    JSON.stringify({ bad: bad.error || bad.reason, badEngine: badEngine.reason }));
}
function directPtw(st, over) {
  return Rules.issuePTW(st, 'A4', Object.assign({ id: 'PTW-DIRECT-1', contractId: 'HD-V7', zone: 'Z1',
    type: 'Việc thường quy', swmsId: 'SWMS-V7', workerIds: ['LD-V7'], supervisorId: 'LD-V7',
    equipmentIds: ['TB-V7'], criticalControlIds: ['CC-V7'],
    jsaEvidenceRef: 'JSA-BB-D01', crewEvidenceRef: 'CREW-BB-D01', equipmentEvidenceRef: 'EQ-BB-D01' }, over || {}));
}
{
  const st = readyState('Mode 1'); st.currentRole = 'A4';
  verifyObligations(st, 'PTW_ISSUE', 'HD-V7', null,
    { workerIds: ['LD-V7'], equipmentIds: ['TB-V7'], zone: 'Z1', swmsId: 'SWMS-V7' });
  const res = directPtw(st);
  check('QA-5', '[lỗ] Gói trực tiếp: issuePTW tập trung MÔ PHỎNG cấp được khi đủ SWMS hai khóa/tổ đội/giám sát/thiết bị/CC/bằng chứng',
    res.ok === true && res.ptw && res.ptw.simulation === true
      && /PENDING APPROVAL/.test(res.ptw.authorityStatus || '')
      && /PENDING APPROVAL/.test(res.ptw.issuerTier || ''), res.reason);
}
{
  const st = readyState('Mode 1'); st.currentRole = 'EPC';
  const res = Rules.issuePTW(st, 'EPC', { id: 'PTW-DIRECT-EPC', contractId: 'HD-V7', zone: 'Z1',
    swmsId: 'SWMS-V7', workerIds: ['LD-V7'], supervisorId: 'LD-V7', equipmentIds: ['TB-V7'],
    criticalControlIds: ['CC-V7'], jsaEvidenceRef: 'JSA-BB-D02', crewEvidenceRef: 'CREW-BB-D02',
    equipmentEvidenceRef: 'EQ-BB-D02' });
  check('QA-5', 'Gói trực tiếp: nhà thầu/EPC là phía nhận việc, không tự cấp PTW tập trung',
    res.ok === false && !st.ptw.some(p => p.id === 'PTW-DIRECT-EPC'), res.reason);
}
{
  const st = readyState('Mode 1'); st.currentRole = 'A4';
  verifyObligations(st, 'PTW_ISSUE', 'HD-V7', null,
    { workerIds: ['LD-V7'], equipmentIds: ['TB-V7'], zone: 'Z1', swmsId: 'SWMS-V7' });
  delete st.swms.find(s => s.id === 'SWMS-V7').hsseLockBy;
  const res = directPtw(st, { id: 'PTW-DIRECT-NOLOCK' });
  check('QA-5', '[lỗ] PTW trực tiếp SWMS thiếu khóa HSSE → chặn, không tạo PTW',
    res.ok === false && /hai khóa|khóa HSSE/.test(res.reason) && !st.ptw.some(p => p.id === 'PTW-DIRECT-NOLOCK'), res.reason);
}
{
  const st = readyState('Mode 1'); st.currentRole = 'A4';
  verifyObligations(st, 'PTW_ISSUE', 'HD-V7', null,
    { workerIds: ['LD-V7'], equipmentIds: ['TB-V7'], zone: 'Z1', swmsId: 'SWMS-V7' });
  const res = directPtw(st, { id: 'PTW-DIRECT-NOCC', criticalControlIds: ['CC-KHONG-CO'] });
  check('QA-5', '[lỗ] PTW trực tiếp CC khai báo không tồn tại/không bằng chứng → chặn',
    res.ok === false && /Critical Control|kiểm soát trọng yếu/.test(res.reason), res.reason);
}
{
  const st = readyState('Mode 1'); st.currentRole = 'A4';
  st.obligationTasks.push(obligationTask('PTW_ISSUE'));
  const res = directPtw(st, { id: 'PTW-DIRECT-OBL' });
  check('QA-4', '[lỗ] Nghĩa vụ PTW_ISSUE chưa xác minh → chặn issuePTW trực tiếp kèm danh sách',
    res.ok === false && /OBL-QA-PTW_ISSUE/.test(res.reason), res.reason);
}


const pass = results.filter(r => r.pass).length;
console.log('\nV7 P0 negative: ' + pass + '/' + results.length + ' PASS');
process.exit(pass === results.length ? 0 : 1);
