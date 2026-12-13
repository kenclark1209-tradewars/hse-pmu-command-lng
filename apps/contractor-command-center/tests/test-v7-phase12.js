/* CCC V7 PHASE 1.2 — FINAL HARDENING negative test (Owner Review 13/12/2026).
   P0-1 Evidence Scope Integrity · P0-2 Continuous Operational Eligibility ·
   P0-3 Single Validation Engine · P1 exception grouping/overdue/dashboard/360/storage.
   Chạy TRƯỚC khi sửa: các check P0 phải FAIL (tái hiện lỗi). Sau sửa: PASS toàn bộ.
   Không nới rule an toàn để PASS — fixture dương đủ bằng chứng thật đúng đối tượng.
   Chạy: node tests/test-v7-phase12.js */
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
  Engine = window.CCC.ObligationEngine, Rules = window.CCC.Rules;
const NOW = '2026-12-13T09:00:00+07:00', TODAY = '2026-12-13';
const results = [];
function check(group, name, cond, detail) {
  results.push({ group, name, pass: !!cond });
  console.log((cond ? 'PASS' : 'FAIL') + ' [' + group + '] ' + name
    + (detail ? ' — ' + String(detail).slice(0, 200) : ''));
}
const clone = o => JSON.parse(JSON.stringify(o));
function reviewerFor(req) { const r = W.checkerRolesFor(req); return r.find(x => x !== 'A1' && x !== 'A2') || 'A1'; }
function acceptReq(st, req) {
  const prev = st.currentRole; st.currentRole = 'EPC';
  const r = W.submitDocument(st, { requirementId: req.id, expiryDate: '2028-12-31' });
  st.currentRole = prev; if (!r.ok) return r;
  const rev = reviewerFor(req);
  W.transitionDocument(st, r.document.id, 'startReview', { reviewer: rev });
  return W.transitionDocument(st, r.document.id, 'accept',
    { reviewer: rev, expiryDate: '2028-12-31', externalConfirmationRef: 'VB-P12-EXT-001' });
}
/* Hợp đồng trực tiếp Mode 1 đủ hồ sơ G4 + SWMS hai khóa + tổ đội/thiết bị/CC thật.
   Hai việc độc lập: WP-A (LD-A/TB-A/CC-A, Khu Z1) và WP-B (LD-B/TB-B/CC-B, Khu Z2)
   để kiểm chặn đúng phạm vi, việc không liên quan không bị chặn oan. */
function readyState() {
  const st = W.emptyWorkspace(NOW);
  st.currentRole = 'A1';
  W.addContractor(st, { code: 'NT-P12', name: 'NT Phase 1.2 QA', taxCode: 'TAX-P12' });
  /* Hai hợp đồng/khu vực độc lập: A=HD-P12/Z1, B=HD-P12B/Z2 — suy giảm ở A
     không được chặn oan việc B (phạm vi bị ảnh hưởng xác định rõ). */
  [['A', 'HD-P12', 'Z1'], ['B', 'HD-P12B', 'Z2']].forEach(([sfx, hid, zone]) => {
    W.addContract(st, { code: hid, contractorId: 'NT-P12', mode: 'Mode 1', zone: zone,
      scope: 'Thi công móng + kết cấu ' + zone, awardedDate: '2026-11-01',
      startDate: '2026-12-01', mobilizationDate: '2026-12-01',
      plannedWorkers: 4, plannedEquipment: 2 });
    W.gateEvaluation(st, hid, 'G4', NOW).blockers
      .forEach(b => acceptReq(st, st.requirements.find(r => r.id === b.requirementId)));
    W.evaluatePrequalification(st, hid, 'Đạt', { actor: 'A6', score: 85, validUntil: '2028-12-31' });
    W.confirmReadiness(st, hid, { actor: 'A2', now: NOW });
    W.addOperational(st, 'swms', { code: 'SWMS-P12' + (sfx === 'B' ? 'B' : ''),
      contractId: hid, title: 'SWMS móng ' + zone, status: 'Đã phê duyệt', zone: zone,
      expiryDate: '2028-12-31', constructionLockBy: 'Ban thi công — Chỉ huy trưởng',
      hsseLockBy: 'A4' });
    W.addOperational(st, 'workers', { code: 'LD-' + sfx, contractId: hid,
      name: 'Giám sát ' + sfx, role: 'Giám sát thi công', zone: zone,
      inductionDate: '2026-12-01', inductionCompleted: true, insuranceCovered: true,
      healthExpiry: '2028-12-31', certExpiry: '2028-12-31' });
    st.requirements.filter(r => r.subjectType === 'worker' && r.subjectId === 'LD-' + sfx)
      .forEach(r => acceptReq(st, r));
    W.addOperational(st, 'equipment', { code: 'TB-' + sfx, contractId: hid,
      name: 'Máy đào ' + sfx, type: 'Máy đào', zone: zone,
      inspectionExpiry: '2028-12-31', evidenceRef: 'KD-P12-' + sfx + '01' });
    st.requirements.filter(r => r.subjectType === 'equipment' && r.subjectId === 'TB-' + sfx)
      .forEach(r => acceptReq(st, r));
    W.addOperational(st, 'criticalControls', { code: 'CC-' + sfx, contractId: hid,
      name: 'Chống sạt lở ' + sfx, zone: zone, status: 'Có hiệu lực',
      verificationEvidenceRef: 'CC-BB-P12-' + sfx + '01' });
    W.createWorkPlan(st, { code: 'WP-' + sfx, contractId: hid, name: 'Đào móng ' + sfx,
      scope: 'Đào móng ' + zone + ' theo SWMS (' + sfx + ')', zone: zone,
      workType: 'excavation-deep', plannedStartDate: TODAY, plannedEndDate: '2026-12-20' });
    const wp = st.workPlans.find(w => w.id === 'WP-' + sfx);
    wp.workerIds = ['LD-' + sfx]; wp.supervisorId = 'LD-' + sfx;
    wp.equipmentIds = ['TB-' + sfx]; wp.criticalControlIds = ['CC-' + sfx];
    wp.swmsId = 'SWMS-P12' + (sfx === 'B' ? 'B' : '');
  });
  return st;
}
let evSeq = 0;
/* Bằng chứng đúng đối tượng cho một nhiệm vụ (hồ sơ tập thể có danh sách đối tượng). */
function evidenceForTask(st, t, over) {
  evSeq++;
  const doc = Object.assign({ id: 'EVP12-' + evSeq, contractId: t.contractId || 'HD-P12',
    catalogueCode: (t.drLinks || [])[0] || 'EV-P12', status: 'Đạt', version: 1,
    expiryDate: '2028-12-31', validFrom: '2026-01-01', validTo: '2028-12-31',
    subjectType: t.subjectType, subjectId: t.subjectId,
    coveredSubjectIds: [t.subjectId], zone: t.contractId === 'HD-P12B' ? 'Z2' : 'Z1',
    submittedByRole: 'EPC', reviewer: 'A4' }, over || {});
  st.documents.push(doc);
  return doc;
}
function verifyGate(st, action, scope, contractId) {
  for (let round = 0; round < 8; round++) {
    const blockers = W.obligationGateBlockers(st, action, contractId || 'HD-P12', NOW, scope || {});
    if (!blockers.length) return { ok: true };
    let progressed = false;
    blockers.forEach(t => {
      if (t.synthetic) return;
      const vCode = (t.verifyRoleCodes || [])[0] || 'A4';
      if (t.state !== 'SUBMITTED') {
        const doc = evidenceForTask(st, t);
        const pCode = (t.performRoleCodes || []).find(r => r !== vCode) || 'EPC';
        const sr = V7.submitTaskEvidence(st, t.id, doc.id,
          pCode === vCode ? pCode + ' — người thực hiện' : pCode, { now: NOW });
        if (!sr.ok) { if (process.env.DEBUG_P12) console.log('SUBMIT-FAIL', t.id, sr.error); return; }
      }
      const verifier = (t.evidence && t.evidence.submittedBy === vCode)
        ? vCode + ' — người xác minh độc lập' : vCode;
      const vr = V7.verifyTaskEvidence(st, t.id, 'approve', verifier, { now: NOW });
      if (vr.ok) progressed = true;
      else if (process.env.DEBUG_P12) console.log('VERIFY-FAIL', t.id, vr.error, JSON.stringify(t.evidence));
    });
    if (!progressed) return { ok: false, remaining: blockers.length };
  }
  return { ok: W.obligationGateBlockers(st, action, contractId || 'HD-P12', NOW, scope || {}).length === 0 };
}

/* ================= P0-1 EVIDENCE SCOPE INTEGRITY ================= */
(function p01() {
  const st = readyState();
  V7.syncObligationTasks(st, { now: NOW });
  const workerTasks = st.obligationTasks.filter(t => t.subjectType === 'worker');
  const autoVerifiedWorker = workerTasks.filter(t => t.state === 'VERIFIED'
    && t.history.some(h => h.action === 'AUTO_LINK_DR_VERIFIED'));
  check('P0-1', 'hồ sơ cấp hợp đồng KHÔNG auto-verify nhiệm vụ cấp lao động (S8)',
    autoVerifiedWorker.length === 0, 'autoVerifiedWorker=' + autoVerifiedWorker.length
    + '/' + workerTasks.length);
  const equipAuto = st.obligationTasks.filter(t => t.subjectType === 'equipment'
    && t.state === 'VERIFIED' && t.history.some(h => h.action === 'AUTO_LINK_DR_VERIFIED'));
  check('P0-1', 'hồ sơ cấp hợp đồng KHÔNG auto-verify nhiệm vụ cấp thiết bị',
    equipAuto.length === 0, 'autoVerifiedEquipment=' + equipAuto.length);
  const wpAuto = st.obligationTasks.filter(t => t.subjectType === 'workPackage'
    && t.state === 'VERIFIED' && t.history.some(h => h.action === 'AUTO_LINK_DR_VERIFIED'));
  check('P0-1', 'hồ sơ cấp hợp đồng KHÔNG auto-verify nhiệm vụ cấp công việc',
    wpAuto.length === 0, 'autoVerifiedWorkPackage=' + wpAuto.length);
  check('P0-1', 'Evidence Scope Matrix công khai đủ 6 chiều phạm vi',
    !!(V7.EVIDENCE_SCOPE_MATRIX && V7.EVIDENCE_SCOPE_MATRIX.contract
      && V7.EVIDENCE_SCOPE_MATRIX.worker && V7.EVIDENCE_SCOPE_MATRIX.equipment
      && V7.EVIDENCE_SCOPE_MATRIX.workPackage && V7.EVIDENCE_SCOPE_MATRIX.zone
      && V7.EVIDENCE_SCOPE_MATRIX.period));

  const wt = st.obligationTasks.find(t => t.subjectType === 'worker' && (t.drLinks || []).length);
  check('P0-1', 'chọn được nhiệm vụ lao động OPEN có DR link để kiểm scope', !!wt);
  if (wt) {
    const contractDoc = st.documents.find(d => d.contractId === 'HD-P12'
      && (wt.drLinks || []).includes(d.catalogueCode) && /Đạt/.test(d.status)
      && (d.subjectType === 'contract' || d.subjectId === 'HD-P12'));
    check('P0-1', 'có hồ sơ cấp hợp đồng Đạt cùng mã DR làm ca âm', !!contractDoc);
    if (contractDoc) {
      const v = V7.validateEvidenceRecord(st, wt, contractDoc.id, NOW);
      check('P0-1', 'validate: hồ sơ cấp hợp đồng không chứng minh nghĩa vụ cá nhân',
        v.ok === false && /SUBJECT|COVER|SCOPE/.test(v.code || ''), v.code + ' ' + (v.error || ''));
    }
    const otherWorkerDoc = evidenceForTask(st, wt,
      { subjectId: 'LD-KHAC', coveredSubjectIds: ['LD-KHAC'] });
    check('P0-1', 'validate: sai đối tượng (lao động khác) bị chặn',
      V7.validateEvidenceRecord(st, wt, otherWorkerDoc.id, NOW).ok === false);
    const wrongPeriodDoc = evidenceForTask(st, wt,
      { validFrom: '2025-01-01', validTo: '2025-12-31', expiryDate: '2028-12-31' });
    check('P0-1', 'validate: sai thời kỳ bao phủ bị chặn',
      V7.validateEvidenceRecord(st, wt, wrongPeriodDoc.id, NOW).ok === false);
    const wrongZoneDoc = evidenceForTask(st, wt, { zone: 'Z9' });
    check('P0-1', 'validate: sai khu vực bị chặn',
      V7.validateEvidenceRecord(st, wt, wrongZoneDoc.id, NOW).ok === false);
    const wrongDrDoc = evidenceForTask(st, wt, { catalogueCode: 'DR-KHONG-LIEN-QUAN' });
    check('P0-1', 'validate: sai loại nghĩa vụ/DR bị chặn',
      V7.validateEvidenceRecord(st, wt, wrongDrDoc.id, NOW).ok === false);
    const collective = evidenceForTask(st, wt,
      { subjectId: null, subjectType: null, coveredSubjectIds: ['LD-A', 'LD-B'] });
    check('P0-1', 'validate: hồ sơ tập thể có danh sách đối tượng chứa đúng người thì đạt',
      V7.validateEvidenceRecord(st, wt, collective.id, NOW).ok === true,
      JSON.stringify(V7.validateEvidenceRecord(st, wt, collective.id, NOW).error || ''));
    const collectiveMissing = evidenceForTask(st, wt,
      { subjectId: null, subjectType: null, coveredSubjectIds: ['LD-B'] });
    check('P0-1', 'validate: hồ sơ tập thể không chứa đối tượng thì bị chặn',
      V7.validateEvidenceRecord(st, wt, collectiveMissing.id, NOW).ok === false);
  }
  /* Repair: bản ghi đã auto-verify thiếu căn cứ bị hạ + audit khi load/restore. */
  const st2 = readyState();
  V7.syncObligationTasks(st2, { now: NOW });
  const victim = st2.obligationTasks.find(t => t.subjectType === 'worker');
  const cdoc = st2.documents.find(d => d.contractId === 'HD-P12' && /Đạt/.test(d.status) && (d.subjectType === 'contract' || d.subjectId === 'HD-P12'));
  victim.state = 'VERIFIED'; victim.verifiedBy = 'A4'; victim.verifiedAt = NOW;
  victim.evidence = { ref: cdoc.id, recordId: cdoc.id, recordType: 'documents',
    drCode: cdoc.catalogueCode, submittedBy: 'EPC', submittedAt: NOW };
  victim.history.push({ action: 'AUTO_LINK_DR_VERIFIED', actor: 'A4', at: NOW, note: 'ca cũ' });
  const norm = W.normalizeWorkspaceState(st2);
  const after = st2.obligationTasks.find(t => t.id === victim.id);
  check('P0-1', 'repair khi load/restore hạ auto-verify thiếu căn cứ + ghi audit/repair',
    after.state !== 'VERIFIED'
    && (norm.repairs.some(r => r.includes(victim.id))
      || after.history.some(h => /REPAIR|SCOPE/.test(h.action))),
    'state=' + after.state + ' repairs=' + norm.repairs.length);
  check('P0-1', 'repair giữ lịch sử xác minh cũ (không xóa dấu vết)',
    after.history.some(h => h.action === 'AUTO_LINK_DR_VERIFIED'));
})();

/* ================= P0-2 + P0-3: EA/PTW validity + single validator ================= */
(function p02p03() {
  const st = readyState();
  const scopeA = { workPlanId: 'WP-A', workerIds: ['LD-A'], equipmentIds: ['TB-A'], zone: 'Z1' };
  const vg = verifyGate(st, 'WORK_START', scopeA);
  verifyGate(st, 'PTW_ISSUE', Object.assign({ swmsId: 'SWMS-P12' }, scopeA));
  check('P0-2', 'chuẩn bị: xác minh nghĩa vụ chặn WORK_START của WP-A bằng bằng chứng đúng đối tượng',
    vg.ok === true, JSON.stringify(vg));
  const ea = W.authorizeExecution(st, 'WP-A', { actor: 'A1', now: NOW });
  check('P0-2', 'cấp EA khi đủ điều kiện', ea.ok === true,
    JSON.stringify((ea.reasons || []).slice(0, 3)));
  const eaRec = st.executionAuthorizations.find(x => x.workPlanId === 'WP-A');
  check('P0-2', 'EA lưu quyết định lịch sử tách khỏi hiệu lực hiện tại (currentValidity)',
    !!(eaRec && eaRec.currentValidity && eaRec.currentValidity.valid === true
      && eaRec.issuedAt && eaRec.status === 'Đã cho phép bắt đầu'),
    JSON.stringify(eaRec && eaRec.currentValidity));
  check('P0-3', 'validator core dùng chung tồn tại (validateWorkAuthorization)',
    typeof W.validateWorkAuthorization === 'function'
    && typeof V7.validateWorkAuthorization === 'function');
  const coreVal = typeof W.validateWorkAuthorization === 'function'
    ? W.validateWorkAuthorization(st, { contractId: 'HD-P12', workPlanId: 'WP-A',
        zone: 'Z1', swmsId: 'SWMS-P12', workerIds: ['LD-A'], equipmentIds: ['TB-A'],
        criticalControlIds: ['CC-A'], supervisorId: 'LD-A' }, { now: NOW, purpose: 'PTW_ISSUE' })
    : null;
  check('P0-3', 'validator core: việc đủ điều kiện thì ready (kèm nhãn mô phỏng PENDING)',
    !!(coreVal && coreVal.ready === true && /PENDING APPROVAL/.test(coreVal.authorityLabel || '')),
    JSON.stringify(coreVal && coreVal.reasons));
  const ui = V7.ptwReadiness(st, W, { contractId: 'HD-P12', workPlanId: 'WP-A' }, NOW);
  check('P0-3', 'UI readiness khớp validator core trên cùng dữ liệu',
    !!(coreVal && ui.ready === coreVal.ready
      && ui.steps.filter(s => s.key !== 'decision')
        .every(s => coreVal.checks.some(c => c.key === s.key && c.state === s.state))),
    'ui=' + ui.ready + ' steps=' + ui.steps.map(s => s.key + ':' + s.state).join(','));

  /* Suy giảm sau EA: thiết bị hết kiểm định + CC mất hiệu lực (chỉ phạm vi A). */
  st.equipment.find(e => e.id === 'TB-A').inspectionExpiry = '2026-12-12';
  st.criticalControls.find(c => c.id === 'CC-A').status = 'Mất hiệu lực';
  const refresh = typeof W.refreshOperationalEligibility === 'function'
    ? W.refreshOperationalEligibility(st, { now: NOW, reason: 'QA suy giảm' }) : null;
  check('P0-2', 'refresh hiệu lực: EA cũ mất hiệu lực hiện tại, quyết định lịch sử giữ nguyên',
    !!(refresh && eaRec.currentValidity && eaRec.currentValidity.valid === false
      && eaRec.status === 'Đã cho phép bắt đầu' && eaRec.issuedAt),
    JSON.stringify(eaRec && eaRec.currentValidity));
  check('P0-2', 'sinh cảnh báo P1 + yêu cầu đưa việc về trạng thái an toàn (không tự đình chỉ chính thức)',
    !!(refresh && refresh.alerts.some(a => a.priority === 'P1' && a.workPlanId === 'WP-A'
        && /trạng thái an toàn/i.test(a.requiredAction || ''))
      && !st.stopWorks.some(s => s.workPlanId === 'WP-A')),
    JSON.stringify(refresh && refresh.alerts));
  const daily = V7.dailyCommand(st, W, NOW);
  check('P0-2', 'Daily hiển thị cảnh báo mất hiệu lực EA ở Priority (P1)',
    daily.priority.some(p => p.severity === 1 && /WP-A|EA/.test(p.label + ' ' + (p.sub || ''))),
    daily.priority.slice(0, 3).map(p => p.label).join(' | '));
  const uiBad = V7.ptwReadiness(st, W, { contractId: 'HD-P12', workPlanId: 'WP-A' }, NOW);
  check('P0-3', 'dữ liệu đổi cùng ngày: UI readiness không còn Đạt (cache vô hiệu hóa theo hash)',
    uiBad.ready === false
    && uiBad.steps.some(s => s.state === 'fail' || s.state === 'missing'),
    uiBad.steps.map(s => s.key + ':' + s.state).join(','));
  const coreBad = typeof W.validateWorkAuthorization === 'function'
    ? W.validateWorkAuthorization(st, { contractId: 'HD-P12', workPlanId: 'WP-A',
        zone: 'Z1', swmsId: 'SWMS-P12', workerIds: ['LD-A'], equipmentIds: ['TB-A'],
        criticalControlIds: ['CC-A'], supervisorId: 'LD-A' }, { now: NOW, purpose: 'PTW_ISSUE' })
    : null;
  check('P0-3', 'UI-validator nhất quán ở trạng thái suy giảm (cùng ready + cùng bước fail)',
    !!(coreBad && uiBad.ready === coreBad.ready && coreBad.ready === false
      && uiBad.steps.filter(s => s.key !== 'decision')
        .every(s => coreBad.checks.some(c => c.key === s.key && c.state === s.state))));

  /* Việc không liên quan WP-B không bị chặn oan bởi suy giảm của A. */
  const scopeB = { workPlanId: 'WP-B', workerIds: ['LD-B'], equipmentIds: ['TB-B'], zone: 'Z2' };
  verifyGate(st, 'WORK_START', scopeB, 'HD-P12B');
  const eaB = W.authorizeExecution(st, 'WP-B', { actor: 'A1', now: NOW });
  check('P0-2', 'việc không liên quan (WP-B) không bị chặn oan', eaB.ok === true,
    JSON.stringify((eaB.reasons || []).slice(0, 3)));

  /* Khắc phục hồ sơ KHÔNG tự khôi phục quyền: cần kiểm chứng + cho phép tiếp tục tường minh. */
  st.equipment.find(e => e.id === 'TB-A').inspectionExpiry = '2028-12-31';
  const ccA = st.criticalControls.find(c => c.id === 'CC-A');
  ccA.status = 'Có hiệu lực'; ccA.verificationEvidenceRef = 'CC-BB-P12-A02';
  if (typeof W.refreshOperationalEligibility === 'function')
    W.refreshOperationalEligibility(st, { now: NOW, reason: 'QA khắc phục' });
  check('P0-2', 'bổ sung hồ sơ xong KHÔNG tự khôi phục quyền làm việc',
    eaRec.currentValidity && eaRec.currentValidity.valid === false
    && /kiểm chứng|cho phép tiếp tục/i.test(
      (eaRec.currentValidity.reasons || []).join(' ') + (eaRec.currentValidity.state || '')),
    JSON.stringify(eaRec.currentValidity));
  const resumeNoEvidence = typeof W.resumeWorkAuthorization === 'function'
    ? W.resumeWorkAuthorization(st, eaRec.id, { actor: 'A1', now: NOW }) : { ok: true };
  check('P0-2', 'cho phép tiếp tục thiếu bằng chứng kiểm chứng bị chặn',
    resumeNoEvidence.ok === false);
  const resume = typeof W.resumeWorkAuthorization === 'function'
    ? W.resumeWorkAuthorization(st, eaRec.id,
        { actor: 'A1', now: NOW, verificationEvidenceRef: 'BB-KIEMCHUNG-P12-001' })
    : { ok: false };
  check('P0-2', 'kiểm chứng + cho phép tiếp tục tường minh khôi phục hiệu lực',
    resume.ok === true && eaRec.currentValidity.valid === true,
    JSON.stringify(resume.error || resume.reasons || ''));
  check('P0-2', 'lịch sử hiệu lực ghi đủ suy giảm → khắc phục → tiếp tục (audit trail)',
    Array.isArray(eaRec.validityHistory) && eaRec.validityHistory.length >= 3
    && st.auditLog.some(a => /validity|hiệu lực|tiếp tục/i.test(a.action + ' ' + a.detail)),
    JSON.stringify(eaRec.validityHistory && eaRec.validityHistory.map(h => h.state)));
})();

/* P0-3 ca âm: SWMS duyệt + induction + ngày kiểm định chưa đủ để Đạt. */
(function p03neg() {
  const st = readyState();
  /* SWMS mất hai khóa + giám sát mất căn cứ + CC thiếu bằng chứng. */
  const sw = st.swms.find(s => s.id === 'SWMS-P12');
  sw.hsseLockBy = '';
  st.criticalControls.find(c => c.id === 'CC-A').verificationEvidenceRef = '';
  const ui = V7.ptwReadiness(st, W, { contractId: 'HD-P12', workPlanId: 'WP-A' }, NOW);
  check('P0-3', 'SWMS đã phê duyệt nhưng thiếu khóa HSSE/CC thiếu bằng chứng: UI không Đạt',
    ui.ready === false && ui.steps.find(s => s.key === 'swms').state !== 'pass',
    ui.steps.map(s => s.key + ':' + s.state).join(','));
  const core = typeof W.validateWorkAuthorization === 'function'
    ? W.validateWorkAuthorization(st, { contractId: 'HD-P12', workPlanId: 'WP-A', zone: 'Z1',
        swmsId: 'SWMS-P12', workerIds: ['LD-A'], equipmentIds: ['TB-A'],
        criticalControlIds: ['CC-A'], supervisorId: 'LD-A' }, { now: NOW, purpose: 'EA' })
    : null;
  check('P0-3', 'validator core chặn cùng lý do hai khóa SWMS + bằng chứng CC',
    !!(core && core.ready === false
      && core.reasons.some(r => /hai khóa|khóa HSSE/i.test(r))
      && core.reasons.some(r => /Critical Control/i.test(r))),
    JSON.stringify(core && core.reasons));
})();

/* ================= P1: exception grouping + overdue + 360 + storage ================= */
(function p1() {
  const st = readyState();
  V7.syncObligationTasks(st, { now: NOW });
  /* Tạo ngoại lệ: 1 CC mất hiệu lực, 1 Stop Work, nghĩa vụ quá hạn thường + chặn cổng. */
  st.criticalControls.find(c => c.id === 'CC-B').status = 'Mất hiệu lực';
  st.stopWorks.push({ id: 'SW-P12', contractId: 'HD-P12', zone: 'Z1',
    status: 'Đang dừng', reason: 'QA stop work', issuedAt: NOW });
  const overduePlain = st.obligationTasks.find(t => t.state === 'OPEN'
    && !(t.blocking && (t.blocking.blocks || []).length));
  if (overduePlain) overduePlain.dueAt = '2026-12-01T00:00:00+07:00';
  const submittedOverdue = st.obligationTasks.find(t => t.state === 'OPEN' && t !== overduePlain);
  if (submittedOverdue) {
    submittedOverdue.state = 'SUBMITTED';
    submittedOverdue.dueAt = '2026-12-02T00:00:00+07:00';
    submittedOverdue.evidence = { ref: 'EVP12-X', recordId: 'EVP12-X', submittedBy: 'EPC' };
  }
  const daily = V7.dailyCommand(st, W, NOW);
  check('P1-MBE', 'ngoại lệ được nhóm (exceptionGroups) theo nhà thầu/khu vực/nghĩa vụ/rủi ro/phụ trách',
    Array.isArray(daily.exceptionGroups) && daily.exceptionGroups.length > 0
    && daily.exceptionGroups.every(g => g.count >= 1 && g.affectedSubjects != null
      && g.affectedWork != null && g.managementAction && Array.isArray(g.items)));
  check('P1-MBE', 'Critical Control/Stop Work không bị gộp mất (nhóm riêng, drill-down bản ghi nguồn)',
    !!(daily.exceptionGroups
      && daily.exceptionGroups.some(g => g.kind === 'CRITICAL_CONTROL'
        && g.items.some(i => /CC-B/.test(i.label) && i.href.includes('CC-B')))
      && daily.exceptionGroups.some(g => g.kind === 'STOP_WORK'
        && g.items.some(i => /SW-P12/.test(i.label)))));
  check('P1-MBE', 'không mọi quá hạn thành P1; tách ngay/hôm nay/tuần này/theo dõi',
    !!(daily.exceptionGroups
      && daily.exceptionGroups.every(g => ['now', 'today', 'week', 'watch'].includes(g.horizon))
      && daily.exceptionGroups.some(g => g.horizon !== 'now')));
  const sum = Engine.summarize(st.obligationTasks, NOW);
  const tab = V7.filterObligations(st.obligationTasks, { view: 'overdue', role: 'A1' }, NOW);
  check('P1-OVERDUE', 'một định nghĩa quá hạn dùng chung: summarize = tab = Daily (kể cả SUBMITTED)',
    sum.overdueTaskIds.length === tab.counts.overdue
    && daily.overview.overduePastDueTotal === sum.overdueTaskIds.length
    && typeof Engine.isOverdue === 'function',
    'sum=' + sum.overdueTaskIds.length + ' tab=' + tab.counts.overdue
    + ' daily=' + daily.overview.overduePastDueTotal);
  const html = V7.renderDaily(st, W, NOW);
  check('P1-DASH', 'Executive dashboard: KPI đầu trang + Priority trái + Eligibility phải + SIMOPS/Lookahead dưới',
    /exec-kpi|Executive/.test(html) && /Priority Action Center/.test(html)
    && /Contractor Eligibility/.test(html) && /Lookahead/.test(html));
  const m = V7.contractor360Model(st, W, 'NT-P12', NOW);
  check('P1-360', '360 tách pháp nhân/hợp đồng/huy động/quyền bắt đầu/PTW/CC + mẫu số tuân thủ',
    !!(m.statusSplit && m.statusSplit.legalEntity && m.statusSplit.contract
      && m.statusSplit.mobilization && m.statusSplit.workStartRight
      && m.statusSplit.ptw && m.statusSplit.criticalControl
      && m.obligations.denominator != null
      && m.obligations.notYetDue != null && m.obligations.notApplicable != null
      && m.obligations.pendingApproval != null));
  check('P1-360', 'không nhãn Được phép làm việc chung khi mới G3/chưa có EA hiệu lực',
    !!(m.statusSplit && !/^Được phép làm việc$/.test(m.statusSplit.workStartRight.label || '')),
    m.statusSplit && m.statusSplit.workStartRight.label);
  check('P1-360', 'định biên HSSE theo phạm vi + chênh lệch nhu cầu + UNKNOWN khi thiếu dữ liệu',
    !!(m.organization.staffing && m.organization.staffing.required != null
      && 'gap' in m.organization.staffing));
  const store = window.CCC.Store;
  check('P1-STORAGE', 'nén backup CompressionStream + fallback (API có mặt, không tự xóa dữ liệu)',
    !!(store && typeof store.compressBackupText === 'function'
      && typeof store.decompressBackupText === 'function'));
  const empty = W.emptyWorkspace(NOW);
  check('P1', 'workspace mặc định vẫn trống', empty.contractors.length === 0
    && empty.contracts.length === 0 && empty.obligationTasks.length === 0);
})();

/* Round-trip nén backup thật (gzip) + fallback JSON thường. */
(async function storageRoundTrip() {
  const store = window.CCC.Store;
  const payload = JSON.stringify({ format: 'ccc-workspace-backup',
    data: 'x'.repeat(20000), note: 'kiểm tra nén Phase 1.2' });
  try {
    const c = await store.compressBackupText(payload);
    const d = await store.decompressBackupText(c.text);
    check('P1-STORAGE', 'round-trip nén/giải nén backup giữ nguyên payload + nhỏ hơn gốc',
      d.text === payload && (!c.compressed || c.storedBytes < c.originalBytes),
      'compressed=' + c.compressed + ' ' + c.originalBytes + '->' + c.storedBytes);
    const plain = await store.decompressBackupText(payload);
    check('P1-STORAGE', 'backup JSON thường (không nén) vẫn import được qua đường giải nén',
      plain.compressed === false && plain.text === payload);
  } catch (e) {
    check('P1-STORAGE', 'round-trip nén/giải nén backup', false, e.message);
  }
  printSummary();
})();
function printSummary() {
const byGroup = {};
results.forEach(r => {
  byGroup[r.group] = byGroup[r.group] || { pass: 0, fail: 0 };
  byGroup[r.group][r.pass ? 'pass' : 'fail']++;
});
console.log('\n===== PHASE 1.2 THEO NHÓM =====');
Object.keys(byGroup).forEach(g =>
  console.log(g + ': ' + byGroup[g].pass + ' PASS / ' + byGroup[g].fail + ' FAIL'));
const pass = results.filter(r => r.pass).length;
console.log('V7 PHASE 1.2: ' + pass + '/' + results.length + ' PASS'
  + (pass < results.length
    ? ' — FAIL: ' + results.filter(r => !r.pass).map(r => '[' + r.group + '] ' + r.name).join(' | ')
    : ''));
process.exitCode = pass === results.length ? 0 : 1;
}
