/* Test CONTRACTOR MOBILIZATION & COMPLIANCE CONTROL + FINAL RELEASE BLOCKER V6.1
   node tests/test-mobilization-v61.js — QA tự tạo nhà thầu từ workspace trống. */
'use strict';
const fs = require('fs'); const path = require('path');
global.window = global;
global.localStorage = { _m: {}, getItem(k) { return k in this._m ? this._m[k] : null; },
  setItem(k, v) { this._m[k] = String(v); }, removeItem(k) { delete this._m[k]; } };
function loadJs(rel) { eval.call(null, fs.readFileSync(path.join(__dirname, '..', rel), 'utf8')); }
['js/seed.js','js/register-catalogue.js','js/ws-core.js','js/store.js','js/kpi.js','js/rules.js']
  .forEach(loadJs);
const W = window.CCC.WsCore, KPI = window.CCC.KPI, Rules = window.CCC.Rules;
const results = [];
function check(name, cond, detail) {
  results.push({ name, pass: !!cond });
  console.log((cond ? 'PASS ' : 'FAIL ') + name + (detail ? ' — ' + detail : ''));
}
function reviewerFor(req) {
  /* AUD-E01/E16 (11/12): helper cũ suy checker bằng regex chuỗi reviewer tự
     do — chính là lỗi thẩm quyền đã sửa (EPC/A10/SEC tự kết luận được).
     Nay lấy checker chuyên môn đầu tiên từ CHECKER_ROLES cấu trúc. */
  const roles = W.checkerRolesFor(req);
  return roles.find(r => r !== 'A1' && r !== 'A2') || 'A1';
}
function acceptReq(st, req, opts) {
  opts = opts || {};
  /* QA-N3 vòng 2: EPC nộp thật, CĐT kết luận — A1 nộp rồi ghi-thay checker
     tự accept bị chặn, helper phải mô hình đúng tách vai. */
  const prevRole = st.currentRole; st.currentRole = 'EPC';
  const sub = W.submitDocument(st, { requirementId: req.id, expiryDate: opts.expiry || '2028-12-31',
    effectiveFrom: opts.effectiveFrom || '' });
  st.currentRole = prevRole;
  if (!sub.ok) return sub;
  const rev = reviewerFor(req);
  W.transitionDocument(st, sub.document.id, 'startReview', { reviewer: rev });
  return W.transitionDocument(st, sub.document.id, 'accept',
    { reviewer: rev, expiryDate: opts.expiry || '2028-12-31', effectiveFrom: opts.effectiveFrom || '', externalConfirmationRef: 'VB-QA-EXT-001' });
}
function acceptSubject(st, subjectType, subjectId, skipCodes) {
  W.subjectRequirements(st, subjectType, subjectId)
    .filter(r => !(skipCodes || []).includes(r.catalogueCode))
    .forEach(r => acceptReq(st, r));
}
function freshContract(code) {
  const st = W.emptyWorkspace();
  W.addContractor(st, { code: 'NT-' + code, name: 'Nhà thầu ' + code });
  W.addContract(st, { code: 'HD-' + code, contractorId: 'NT-' + code, mode: 'Mode 2', zone: 'Z1' });
  return st;
}
/* V7 P0-A: fixture đủ thật gồm tổ đội/giám sát/thiết bị/CC bằng chứng. */
function makeCrewReady(st, cid, code) {
  W.addOperational(st, 'workers', { code: 'LD-CREW-' + code, contractId: cid, name: 'Giám sát ' + code,
    role: 'Giám sát thi công', zone: 'Z1', inductionDate: '2026-12-01', inductionCompleted: true,
    insuranceCovered: true, healthExpiry: '2028-12-31', certExpiry: '2028-12-31' });
  st.requirements.filter(r => r.subjectType === 'worker' && r.subjectId === 'LD-CREW-' + code)
    .forEach(r => acceptReq(st, r));
  W.addOperational(st, 'equipment', { code: 'TB-CREW-' + code, contractId: cid, name: 'Thiết bị ' + code,
    type: 'Máy đào', zone: 'Z1', inspectionExpiry: '2028-12-31', evidenceRef: 'KD-' + code + '-001' });
  st.requirements.filter(r => r.subjectType === 'equipment' && r.subjectId === 'TB-CREW-' + code)
    .forEach(r => acceptReq(st, r));
  W.addOperational(st, 'criticalControls', { code: 'CC-CREW-' + code, contractId: cid,
    name: 'CC ' + code, zone: 'Z1', status: 'Có hiệu lực', verificationEvidenceRef: 'CC-BB-' + code + '-001' });
  return { workerIds: ['LD-CREW-' + code], equipmentIds: ['TB-CREW-' + code],
    criticalControlIds: ['CC-CREW-' + code], supervisorId: 'LD-CREW-' + code,
    scope: 'Phạm vi việc ' + code + ' khu Z1', zone: 'Z1' };
}
function readyContract(code) {
  const st = freshContract(code);
  W.gateEvaluation(st, 'HD-' + code, 'G4').blockers
    .forEach(b => acceptReq(st, st.requirements.find(r => r.id === b.requirementId)));
  W.confirmReadiness(st, 'HD-' + code, { actor: 'A2' });
  W.addOperational(st, 'swms', { code: 'SWMS-' + code, contractId: 'HD-' + code,
    title: 'SWMS', status: 'Đã phê duyệt', zone: 'Z1' });
  W.createWorkPlan(st, Object.assign({ code: 'WP-' + code, contractId: 'HD-' + code, name: 'Việc' },
    makeCrewReady(st, 'HD-' + code, code)));
  return st;
}

(async function () {
  /* 1. GUEST + spoof */
  {
    const st = readyContract('G1');
    st.currentRole = 'GUEST';
    check('GUEST bị chặn mọi mutator + confirm/authorize (kể cả khai actor A1)',
      W.addContractor(st, { name: 'X' }).ok === false
      && W.confirmReadiness(st, 'HD-G1', { actor: 'A1' }).ok === false
      && W.authorizeExecution(st, 'WP-G1', { actor: 'A1' }).ok === false
      && W.deleteOperational(st, 'workers', 'x', { confirm: true, reason: 'r' }).ok === false
      && W.submitDocument(st, { requirementId: st.requirements[0].id }).ok === false);
    st.currentRole = 'A10';
    check('Vai thường khai actor A1 = spoof bị chặn',
      W.confirmReadiness(st, 'HD-G1', { actor: 'A1' }).code === 'ACTOR_SPOOF');
    st.currentRole = 'A2';
    const wp2 = W.createWorkPlan(st, { code: 'WP-G1B', contractId: 'HD-G1', name: 'Việc 2', zone: 'Z1',
      scope: 'Phạm vi việc 2 khu Z1', workerIds: ['LD-CREW-G1'], equipmentIds: ['TB-CREW-G1'],
      criticalControlIds: ['CC-CREW-G1'], supervisorId: 'LD-CREW-G1' });
    check('Thiếu actor không mặc định: A2 authorize được bằng vai hiện tại',
      W.authorizeExecution(st, wp2.workPlan.id, {}).ok === true);
    check('Authorize lặp bị chặn',
      W.authorizeExecution(st, wp2.workPlan.id, {}).ok === false);
    check('Present Rules: GUEST khai vai A1 vẫn bị chặn',
      Rules.issuePTW(Object.assign({}, st, { currentRole: 'GUEST' }), 'A1',
        { id: 'PTW-X', contractId: 'HD-G1', zone: 'Z1' }).ok === false);
  }
  /* 2. Hồ sơ tương lai / reject bản mới giữ bản cũ / checklist */
  {
    const st = freshContract('D1');
    const req = st.requirements.find(r => r.contractId === 'HD-D1' && r.gate === 'G0');
    acceptReq(st, req, { effectiveFrom: '2099-01-01' });
    check('Hồ sơ Đạt effectiveFrom tương lai không tính đạt',
      W.requirementStatus(st, req).state === 'not-yet-effective'
      && !W.requirementStatus(st, req).satisfied);
    const st2 = freshContract('D2');
    const req2 = st2.requirements.find(r => r.contractId === 'HD-D2' && r.gate === 'G0');
    acceptReq(st2, req2);
    st2.currentRole='EPC'; const sub2 = W.submitDocument(st2, { requirementId: req2.id, expiryDate: '2028-12-31' }); st2.currentRole='A1';
    W.transitionDocument(st2, sub2.document.id, 'startReview', { reviewer: reviewerFor(req2) });
    W.transitionDocument(st2, sub2.document.id, 'reject',
      { reviewer: reviewerFor(req2), comment: 'Bản mới thiếu dấu' });
    check('Phiên bản mới bị reject không làm mất satisfied của bản cũ còn hiệu lực',
      W.requirementStatus(st2, req2).satisfied === true);
    st2.currentRole='EPC'; const sub3 = W.submitDocument(st2, { requirementId: req2.id, expiryDate: '2028-12-31' }); st2.currentRole='A1';
    const tpl = W.checklistTemplateFor(req2);
    W.setDocChecklist(st2, sub3.document.id,
      tpl.map((c, i) => ({ criterion: c.criterion, result: i === 0 ? 'Không đạt' : 'Đạt' })));
    W.transitionDocument(st2, sub3.document.id, 'startReview', { reviewer: reviewerFor(req2) });
    check('Checklist còn tiêu chí bắt buộc Không đạt → không kết luận Đạt',
      W.transitionDocument(st2, sub3.document.id, 'accept',
        { reviewer: reviewerFor(req2), expiryDate: '2028-12-31' }).ok === false);
    check('Reviewer sai thẩm quyền bị chặn (EPC kết luận hồ sơ chủ đầu tư)',
      (() => { const s3 = freshContract('D3');
        const r3 = s3.requirements.find(r => r.contractId === 'HD-D3' && /A6/.test(r.reviewer || ''));
        const sb = W.submitDocument(s3, { requirementId: r3.id });
        return W.transitionDocument(s3, sb.document.id, 'startReview', { reviewer: 'EPC' }).ok === false; })());
  }
  /* 3. CC chưa xác minh/suy giảm/khác loại */
  {
    const st = readyContract('C1');
    W.addOperational(st, 'criticalControls', { code: 'CC-GAS', contractId: 'HD-C1',
      name: 'Đầu dò khí gas', status: 'Chưa xác minh', zone: 'Z1' });
    check('CC bắt buộc chưa xác minh chặn authorize + canStart',
      W.authorizeExecution(st, 'WP-C1', { actor: 'A2' }).ok === false
      && KPI.canStart(st, 'HD-C1').canStart === false);
    W.addOperational(st, 'criticalControls', { code: 'CC-FIRE', contractId: 'HD-C1',
      name: 'Bình chữa cháy', status: 'Có hiệu lực', zone: 'Z1' });
    check('CC khác loại (bình chữa cháy) không gỡ chặn đầu dò khí gas',
      W.authorizeExecution(st, 'WP-C1', { actor: 'A2' }).ok === false);
    const st2 = readyContract('C2');
    W.addOperational(st2, 'criticalControls', { code: 'CC-DEG', contractId: 'HD-C2',
      name: 'Hàng rào', status: 'Suy giảm', zone: 'Z1' });
    const blocked = W.authorizeExecution(st2, 'WP-C2', { actor: 'A2' }).ok === false;
    const cc = st2.criticalControls.find(x => x.id === 'CC-DEG');
    cc.compensatingMeasureDoc = 'BB-BU-01'; cc.compensatingVerifiedBy = 'A4';
    check('CC suy giảm không biện pháp bù chặn; có biện pháp bù đã xác minh thì mở',
      blocked && W.authorizeExecution(st2, 'WP-C2', { actor: 'A2' }).ok === true);
  }
  /* 4. FAT lịch sử / đình chỉ có quyết định / grade D / hợp đồng đóng */
  {
    const st = readyContract('F1');
    W.addOperational(st, 'incidents', { code: 'INC-OLD', contractId: 'HD-F1', type: 'FAT',
      title: 'FAT năm trước đã đóng', status: 'Đã đóng' });
    check('FAT lịch sử đã đóng không tự đình chỉ toàn bộ',
      W.operatingEligibility(st, st.contracts[0]).status === 'Được phép làm việc'
      && W.authorizeExecution(st, 'WP-F1', { actor: 'A2' }).ok === true);
    const st2 = readyContract('F2');
    W.addOperational(st2, 'incidents', { code: 'INC-NEW', contractId: 'HD-F2', type: 'FAT',
      title: 'FAT đang điều tra', status: 'Mở' });
    const elig = W.operatingEligibility(st2, st2.contracts[0]);
    check('FAT đang mở giữ phạm vi, không đình chỉ toàn bộ vô thời hạn',
      elig.status === 'Tạm dừng có điều kiện' && elig.blockers.length >= 1);
    check('Đình chỉ toàn bộ cần quyết định A1 + lý do; gỡ cần bằng chứng',
      W.decideSuspension(st2, 'HD-F2', { actor: 'A2', reason: 'x' }).ok === false
      && W.decideSuspension(st2, 'HD-F2', { actor: 'A1', reason: 'Điều tra FAT' }).ok === true
      && W.operatingEligibility(st2, st2.contracts[0]).status === 'Tạm đình chỉ toàn bộ'
      && W.releaseSuspension(st2, 'HD-F2', { actor: 'A1', evidence: 'BB đóng điều tra' }).ok === true);
    const gradeD = W.operatingEligibility(st, st.contracts[0], null, { grade: 'D' });
    check('Grade D kỳ trước chặn thầu mới, không tự cấm việc đang thực hiện',
      gradeD.newTenderBlocked === true && gradeD.status === 'Được phép làm việc');
    const st3 = readyContract('F3');
    st3.contracts[0].lifecycleState = 'Đã đóng';
    check('Hợp đồng đã đóng không authorize',
      W.authorizeExecution(st3, 'WP-F3', { actor: 'A2' }).ok === false);
    check('Gate không hợp lệ không ready',
      W.gateEvaluation(st, 'HD-F1', 'G9').ready === false
      && W.subjectGateEvaluation(st, 'worker', 'x', 'GX').ready === false);
  }
  /* 5. Tiền kiểm trước hợp đồng + applicability + chuyển hồ sơ */
  {
    const st = W.emptyWorkspace();
    W.addContractor(st, { code: 'NT-P1', name: 'EPC Một' });
    const pkg = W.addPackage(st, { code: 'GT-P1', name: 'Gói cơ khí', scope: 'Lắp đặt cơ khí',
      zone: 'Z1', mode: 'Mode 2', plannedWorkers: 20, plannedEquipment: 3,
      profile: { contractorType: 'EPC', workTypes: ['cơ khí', 'hàn'], roles: ['thợ hàn'],
        equipmentTypes: ['cần trục'], risks: ['nâng hạ'] } });
    check('Tạo gói thầu khai phạm vi', pkg.ok);
    const part = W.addParticipation(st, { packageId: 'GT-P1', contractorId: 'NT-P1' });
    check('Dự thầu sinh hồ sơ G0–G2 theo phạm vi (không ép hợp đồng trước)',
      part.ok && part.requirements > 0 && st.contracts.length === 0
      && W.subjectRequirements(st, 'participation', part.participation.id)
        .every(r => ['G0','G1','G2'].includes(r.gate)));
    check('Trao thầu bị chặn khi tiền kiểm chưa Đạt',
      W.awardParticipation(st, part.participation.id, { actor: 'A1' }).ok === false);
    acceptSubject(st, 'participation', part.participation.id);
    check('Kết luận tiền kiểm Đạt sau khi hồ sơ G0–G1 đạt',
      W.evaluateParticipationPrequalification(st, part.participation.id, 'Đạt', { actor: 'A6' }).ok === true);
    const beforeIds = W.subjectRequirements(st, 'participation', part.participation.id).map(r => r.id);
    const award = W.awardParticipation(st, part.participation.id,
      { actor: 'A1', code: 'HD-P1', awardNote: 'Đánh giá trao thầu đạt' });
    check('Trao thầu chuyển hồ sơ sang hợp đồng giữ nguyên ID/lịch sử',
      award.ok && beforeIds.every(id => st.requirements.some(r => r.id === id && r.contractId === 'HD-P1'))
      && st.documents.filter(d => d.contractId === 'HD-P1').length >= beforeIds.length - 2);
    const applicable = award.contract.applicableCodes.length;
    check('127 là danh mục mẫu: profile hẹp áp dụng ít hơn 127, LAW giữ nguyên',
      applicable < 127 && W.CATALOGUE.filter(c => c.obligation === 'law')
        .every(c => award.contract.applicableCodes.includes(c.code)), 'applicable=' + applicable);
  }
  /* 6. Huy động bốn cấp: nhân sự/thiết bị/bảo hiểm/chứng chỉ sai việc */
  {
    const st = freshContract('M1');
    const w1 = W.addOperational(st, 'workers', { code: 'LD-01', contractId: 'HD-M1',
      name: 'Thợ hàn A', role: 'Thợ hàn', workType: 'Hàn kết cấu', zone: 'Z1',
      mobilizationBatch: 'Đợt 1', inductionDate: '2026-12-01', inductionCompleted: true,
      insuranceCovered: true });
    const w2 = W.addOperational(st, 'workers', { code: 'LD-02', contractId: 'HD-M1',
      name: 'Thợ điện B', role: 'Thợ điện', workType: 'Điện tạm', zone: 'Z1',
      mobilizationBatch: 'Đợt 1' });
    check('Checklist lao động tự sinh theo chức danh (hàn ≠ điện)',
      W.subjectRequirements(st, 'worker', 'LD-01').some(r => r.catalogueCode === 'MOB-W-WELD')
      && W.subjectRequirements(st, 'worker', 'LD-02').some(r => r.catalogueCode === 'MOB-W-ELEC')
      && !W.subjectRequirements(st, 'worker', 'LD-02').some(r => r.catalogueCode === 'MOB-W-WELD'));
    acceptSubject(st, 'worker', 'LD-01');
    let sum = W.mobilizationSummary(st, 'HD-M1');
    check('Đủ loại hồ sơ hợp đồng nhưng một lao động thiếu → chưa đủ điều kiện, ma trận chỉ đúng người',
      sum.workers.eligible === 1 && sum.workers.total === 2
      && sum.gaps.some(g => g.subject.includes('LD-02'))
      && sum.ready === false);
    check('Chưa xác nhận phạm vi/danh sách → không kết luận đủ hồ sơ',
      sum.scopeConfirmed === false && /không kết luận/.test(sum.scopeNote));
    /* Bảo hiểm không bao phủ hết danh sách */
    acceptSubject(st, 'worker', 'LD-02', ['MOB-W-INS']);
    const w2rec = st.workers.find(w => w.id === 'LD-02');
    w2rec.inductionCompleted = true; w2rec.inductionDate = '2026-12-01';
    let comp2 = W.workerCompliance(st, w2rec);
    check('Bảo hiểm không bao phủ người này → chưa đủ điều kiện dù hồ sơ khác đạt',
      comp2.eligible === false && comp2.missing.some(m => /INS/.test(m.code)));
    st.contracts[0].insuranceCoveredWorkerIds = ['LD-02'];
    acceptSubject(st, 'worker', 'LD-02');
    comp2 = W.workerCompliance(st, w2rec);
    check('Đối chiếu bảo hiểm theo danh sách → đủ điều kiện', comp2.eligible === true);
    /* Thiết bị hết hạn kiểm định chỉ chặn thiết bị đó */
    W.addOperational(st, 'equipment', { code: 'TB-01', contractId: 'HD-M1', name: 'Cần trục 50T',
      type: 'Cần trục', serial: 'SN-1', zone: 'Z1', inspectionExpiry: '2020-01-01', operatorId: 'LD-01', evidenceRef: 'KD-TB01-2020' });
    W.addOperational(st, 'equipment', { code: 'TB-02', contractId: 'HD-M1', name: 'Máy phát',
      type: 'Máy phát điện', serial: 'SN-2', zone: 'Z1', inspectionExpiry: '2028-01-01', evidenceRef: 'KD-TB02-2026' });
    acceptSubject(st, 'equipment', 'TB-02');
    sum = W.mobilizationSummary(st, 'HD-M1');
    check('Thiết bị hết hạn kiểm định bị chặn riêng, thiết bị khác vẫn đủ',
      sum.equipment.eligible === 1 && sum.equipment.total === 2
      && sum.gaps.some(g => g.subject.includes('TB-01')));
    /* Thay đổi danh sách phát sinh yêu cầu mới */
    const before = W.subjectRequirements(st, 'worker', 'LD-02').length;
    w2rec.role = 'Thợ hàn kiêm nâng hạ'; w2rec.workType = 'Hàn + nâng hạ';
    W.generateWorkerRequirements(st, w2rec);
    check('Đổi công việc/chức danh phát sinh yêu cầu chứng chỉ mới',
      W.subjectRequirements(st, 'worker', 'LD-02').length > before);
    /* Xuất thiếu + nhập bổ sung + tính lại */
    const gaps = W.reportData(st, 'mobilization-gaps');
    check('Xuất danh sách cần bổ sung theo đối tượng',
      gaps.rows.length > 0 && gaps.rows.some(r => String(r[2]).includes('TB-01')));
    const plan = W.planImport(st, 'workers', [
      { 'Mã lao động': 'LD-03', 'Mã hợp đồng': 'HD-M1', 'Họ tên lao động': 'Lao động C',
        'Chức danh': 'Thợ hàn', 'Công việc': 'Hàn', 'Đợt huy động': 'Đợt 2',
        'Ngày induction': '2026-12-02', 'Bảo hiểm bao phủ (Có/Không)': 'Có' },
      { 'Mã lao động': 'LD-03', 'Mã hợp đồng': 'HD-M1', 'Họ tên lao động': 'Trùng' },
      { 'Mã lao động': 'LD-04', 'Mã hợp đồng': 'HD-KHONG-CO', 'Họ tên lao động': 'Lỗi' }
    ], W.suggestMapping('workers', ['Mã lao động','Mã hợp đồng','Họ tên lao động','Chức danh','Công việc','Đợt huy động','Ngày induction','Bảo hiểm bao phủ (Có/Không)']), ['Mã lao động','Mã hợp đồng','Họ tên lao động','Chức danh','Công việc','Đợt huy động','Ngày induction','Bảo hiểm bao phủ (Có/Không)']);
    const commit = W.commitImport(st, plan);
    check('Nhập hàng loạt: xem trước/trùng/lỗi + checklist tự sinh + tính lại readiness',
      commit.added === 1 && W.subjectRequirements(st, 'worker', 'LD-03').length >= 7
      && W.mobilizationSummary(st, 'HD-M1').workers.total === 3,
      JSON.stringify({ added: commit.added, skipped: commit.skipped }));
    const eqPlan = W.planImport(st, 'equipment', [
      { 'Mã thiết bị': 'TB-03', 'Mã hợp đồng': 'HD-M1', 'Tên thiết bị': 'Xe nâng',
        'Loại thiết bị': 'Xe nâng', 'Serial/biển số': 'FL-9', 'Hết hạn kiểm định': '2028-06-01' }
    ], W.suggestMapping('equipment', ['Mã thiết bị','Mã hợp đồng','Tên thiết bị','Loại thiết bị','Serial/biển số','Hết hạn kiểm định']), ['Mã thiết bị','Mã hợp đồng','Tên thiết bị','Loại thiết bị','Serial/biển số','Hết hạn kiểm định']);
    check('Nhập thiết bị hàng loạt + yêu cầu theo loại',
      W.commitImport(st, eqPlan).added === 1
      && W.subjectRequirements(st, 'equipment', 'TB-03').some(r => r.catalogueCode === 'MOB-E-FORK'));
  }
  /* 7. Hai hợp đồng một pháp nhân không lẫn */
  {
    const st = W.emptyWorkspace();
    W.addContractor(st, { code: 'NT-2C', name: 'Hai hợp đồng' });
    W.addContract(st, { code: 'HD-2A', contractorId: 'NT-2C', zone: 'Z1' });
    W.addContract(st, { code: 'HD-2B', contractorId: 'NT-2C', zone: 'Z2' });
    W.addOperational(st, 'workers', { code: 'LD-A', contractId: 'HD-2A', name: 'A', role: 'Thợ hàn' });
    W.addOperational(st, 'workers', { code: 'LD-B', contractId: 'HD-2B', name: 'B', role: 'Thợ điện' });
    const sumA = W.mobilizationSummary(st, 'HD-2A');
    const sumB = W.mobilizationSummary(st, 'HD-2B');
    check('Hai hợp đồng cùng pháp nhân không lẫn nhân sự/hồ sơ',
      sumA.workers.total === 1 && sumB.workers.total === 1
      && sumA.gaps.every(g => !g.subject.includes('LD-B')));
  }
  /* 8. Đính kèm SHA-256 + backup/restore đối chiếu */
  {
    const st = freshContract('A1');
    const sha = 'a'.repeat(64);
    check('Đăng ký đính kèm cần SHA-256 hợp lệ',
      W.registerAttachment(st, { id: 'ATT-1', name: 'a.pdf', size: 10, sha256: 'xyz' }).ok === false
      && W.registerAttachment(st, { id: 'ATT-1', name: 'a.pdf', size: 10, sha256: sha }).ok === true);
    check('Nộp hồ sơ với file chưa lưu bị chặn (không báo đã nộp)',
      W.submitDocument(st, { requirementId: st.requirements[0].id, attachmentIds: ['ATT-KHONG-CO'] }).ok === false);
    const verify = W.verifyAttachments(st, [{ id: 'ATT-1', sha256: 'b'.repeat(64), size: 10 }]);
    check('Đối chiếu metadata–Blob phát hiện lệch hash',
      verify.ok === false && verify.mismatch.includes('ATT-1'));
    const backup = W.makeBackup(st, [{ id: 'ATT-1', name: 'a.pdf', size: 10, type: 'application/pdf',
      sha256: sha, dataBase64: Buffer.from('0123456789').toString('base64') }]);
    const restored = W.restoreBackup(JSON.parse(JSON.stringify(backup)));
    check('Backup/restore giữ schemaRev=2 + participations + attachment metadata',
      restored.ok && restored.state.schemaRev === 2 && Array.isArray(restored.state.participations)
      && restored.state.attachments.some(a => a.id === 'ATT-1' && a.sha256 === sha));
    const old = W.emptyWorkspace(); delete old.participations; old.schemaRev = 1;
    const norm = W.normalizeWorkspaceState(JSON.parse(JSON.stringify(old)));
    check('Migration schemaRev=2 grandfather dữ liệu cũ không mất blocker',
      norm.state.schemaRev === 2 && Array.isArray(norm.state.participations));
  }
  /* 9. Simultaneous blockers đầy đủ */
  {
    const st = readyContract('S1');
    W.addOperational(st, 'stopWorks', { code: 'SW-S1', contractId: 'HD-S1', reason: 'Dừng', status: 'Đang dừng', zone: 'Z1' });
    W.addOperational(st, 'criticalControls', { code: 'CC-S1', contractId: 'HD-S1', name: 'CC', status: 'Mất hiệu lực', zone: 'Z1' });
    W.addOperational(st, 'workers', { code: 'LD-S1', contractId: 'HD-S1', name: 'Chưa induction', role: 'Thợ hàn' });
    const elig = W.operatingEligibility(st, st.contracts[0]);
    const auth = W.authorizeExecution(st, 'WP-S1', { actor: 'A2' });
    check('Simultaneous blockers hiển thị đầy đủ, không chỉ blocker đầu tiên',
      elig.blockers.length >= 3 && auth.ok === false && auth.reasons.length >= 3,
      elig.blockers.join(' | ') + ' || auth: ' + JSON.stringify(auth.reasons || auth.error));
  }

  const pass = results.filter(r => r.pass).length;
  console.log('\n' + pass + '/' + results.length + ' PASS');
  if (pass !== results.length) process.exitCode = 1;
})();
