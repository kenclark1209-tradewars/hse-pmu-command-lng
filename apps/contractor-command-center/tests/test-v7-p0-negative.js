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
['js/seed.js', 'js/register-catalogue.js', 'js/ws-core.js', 'js/store.js', 'js/kpi.js', 'js/rules.js'].forEach(loadJs);
const W = window.CCC.WsCore, Rules = window.CCC.Rules, Seed = window.CCC.Seed;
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
  W.addContract(st, { code: 'HD-V7', contractorId: 'NT-V7', mode: mode || 'Mode 2', zone: 'Z1', scope: 'Thi công móng Z1' });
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
    zone: 'Z1', workerIds: ['LD-V7'], equipmentIds: ['TB-V7'], criticalControlIds: ['CC-V7'], supervisorId: 'LD-V7' }, over || {});
  const r = W.createWorkPlan(st, data);
  return r.workPlan || data;
}
const blockedWith = (res, re) => res && res.ok === false && (res.reasons || [res.error || res.reason || '']).some(x => re.test(x));

/* ---------- P0-A: authorizeExecution ---------- */
{
  const st = readyState(); const wp = workPlan(st);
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

const pass = results.filter(r => r.pass).length;
console.log('\nV7 P0 negative: ' + pass + '/' + results.length + ' PASS');
process.exit(pass === results.length ? 0 : 1);
