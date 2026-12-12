/* Test THẨM QUYỀN AUD-E01/E02/E10/E11/E12/E15/E16 (Enterprise Refinement 11/12)
   node tests/test-authority-v61.js — mỗi lỗi audit một nhóm ca độc lập:
   EPC tự accept, EPC tắt requirement, xoá CC/lao động, A10 accept chuyên môn,
   SEC/GĐDA vượt thẩm quyền, actor-thay có audit, My Work theo vai. */
'use strict';
const fs = require('fs'); const path = require('path');
global.window = global;
global.localStorage = { _m: {}, getItem(k) { return k in this._m ? this._m[k] : null; },
  setItem(k, v) { this._m[k] = String(v); }, removeItem(k) { delete this._m[k]; } };
function loadJs(rel) { eval.call(null, fs.readFileSync(path.join(__dirname, '..', rel), 'utf8')); }
['js/seed.js','js/register-catalogue.js','js/ws-core.js','js/store.js','js/kpi.js','js/rules.js']
  .forEach(loadJs);
const W = window.CCC.WsCore, Store = window.CCC.Store, Rules = window.CCC.Rules;
const results = [];
function check(name, cond, detail) {
  results.push({ name, pass: !!cond });
  console.log((cond ? 'PASS ' : 'FAIL ') + name + (detail ? ' — ' + detail : ''));
}
function freshContract(code) {
  const st = W.emptyWorkspace(); // currentRole A1
  W.addContractor(st, { code: 'NT-' + code, name: 'Nhà thầu ' + code });
  W.addContract(st, { code: 'HD-' + code, contractorId: 'NT-' + code, mode: 'Mode 2', zone: 'Z1' });
  return st;
}
function reqOf(st, contractId, catCode) {
  return st.requirements.find(r => r.contractId === contractId && r.catalogueCode === catCode);
}

/* ---- E01: EPC không tự kết luận hồ sơ của mình (kể cả mục ghi "EPC phê duyệt") ---- */
{
  const st = freshContract('E01');
  const req = reqOf(st, 'HD-E01', 'DR-10-01'); // "EPC phê duyệt (Mode 2) + A6 kiểm tra"
  st.currentRole = 'EPC';
  const sub = W.submitDocument(st, { requirementId: req.id, expiryDate: '2028-12-31' });
  check('E01 EPC nộp hồ sơ của mình được', sub.ok === true);
  check('E01 EPC tự startReview/accept hồ sơ của mình bị chặn',
    W.transitionDocument(st, sub.document.id, 'startReview', { reviewer: 'EPC' }).ok === false
    && W.transitionDocument(st, sub.document.id, 'accept',
      { reviewer: 'EPC', expiryDate: '2028-12-31' }).ok === false
    && sub.document.status === 'Đã nộp');
  check('E01 EPC khai reviewer A6 (spoof) bị chặn',
    W.transitionDocument(st, sub.document.id, 'accept',
      { reviewer: 'A6', expiryDate: '2028-12-31' }).code === 'ACTOR_SPOOF');
  // Mọi mục catalogue: EPC không nằm trong checkerRoles
  const epcChecker = W.CATALOGUE.filter(c =>
    W.checkerRolesFor({ catalogueCode: c.code }).includes('EPC'));
  check('E01 EPC không là checker của bất kỳ mục nào trong 127 mục', epcChecker.length === 0,
    epcChecker.map(c => c.code).join(','));
  // Checker đúng thẩm quyền kết luận được
  st.currentRole = 'A6';
  check('E01 A6 (checker đích danh DR-10-01) accept được',
    W.transitionDocument(st, sub.document.id, 'startReview', { reviewer: 'A6' }).ok === true
    && W.transitionDocument(st, sub.document.id, 'accept',
      { reviewer: 'A6', expiryDate: '2028-12-31' }).ok === true);
  // Hồ sơ Đạt tiêm sẵn bởi EPC không tính đạt
  const st2 = freshContract('E01B');
  const req2 = reqOf(st2, 'HD-E01B', 'DR-10-01');
  st2.documents.push({ id: 'DOC-INJ', requirementId: req2.id, catalogueCode: 'DR-10-01',
    contractId: 'HD-E01B', contractorId: 'NT-E01B', version: 1, status: 'Đạt',
    reviewer: 'EPC', expiryDate: '2028-12-31', history: [] });
  check('E01 hồ sơ Đạt do EPC tự kết luận (tiêm) không tính satisfied',
    W.requirementStatus(st2, req2).satisfied !== true
    && W.requirementStatus(st2, req2).state === 'invalid-acceptance');
  // Phân tách người nộp ≠ người kết luận (vai chuyên môn)
  const st3 = freshContract('E01C');
  const req3 = reqOf(st3, 'HD-E01C', 'DR-04-01');
  st3.currentRole = 'A6';
  const sub3 = W.submitDocument(st3, { requirementId: req3.id, expiryDate: '2028-12-31' });
  check('E01 A6 ghi nhận nộp rồi tự kết luận bị chặn (tách nộp/kết luận)',
    W.transitionDocument(st3, sub3.document.id, 'accept',
      { reviewer: 'A6', expiryDate: '2028-12-31' }).code === 'SUBMITTER_CHECKER_SAME');
}

/* ---- E16: A10 không accept thay chuyên môn; mục hành chính chỉ định thì được ---- */
{
  const st = freshContract('E16');
  const hsse = reqOf(st, 'HD-E16', 'DR-04-01'); // A6 nội dung, A10 hồ sơ, A1 phê duyệt
  st.currentRole = 'EPC';
  const sub = W.submitDocument(st, { requirementId: hsse.id, expiryDate: '2028-12-31' });
  st.currentRole = 'A10';
  check('E16 A10 accept HSSE Plan (chuyên môn A6) bị chặn',
    W.transitionDocument(st, sub.document.id, 'accept',
      { reviewer: 'A10', expiryDate: '2028-12-31' }).ok === false);
  check('E16 A10 ghi checklist chuyên môn bị chặn',
    W.setDocChecklist(st, sub.document.id,
      [{ criterion: 'x', result: 'Đạt' }]).ok === false);
  const admin = reqOf(st, 'HD-E16', 'DR-06-07'); // A10 đối soát — hành chính chỉ định
  st.currentRole = 'EPC';
  const subA = W.submitDocument(st, { requirementId: admin.id, expiryDate: '2028-12-31' });
  st.currentRole = 'A10';
  check('E16 A10 accept mục hành chính chỉ định DR-06-07 được',
    W.transitionDocument(st, subA.document.id, 'accept',
      { reviewer: 'A10', expiryDate: '2028-12-31' }).ok === true);
  // Mục cần IPMT/HR: thiếu mã văn bản xác nhận ngoài thì không Đạt
  const legal = reqOf(st, 'HD-E16', 'DR-01-01');
  st.currentRole = 'EPC';
  const subL = W.submitDocument(st, { requirementId: legal.id, expiryDate: '2028-12-31' });
  st.currentRole = 'A6';
  check('E16 accept mục IPMT thiếu mã xác nhận ngoài bị chặn',
    W.transitionDocument(st, subL.document.id, 'accept',
      { reviewer: 'A6', expiryDate: '2028-12-31' }).code === 'EXTERNAL_CONFIRMATION_REQUIRED');
  check('E16 accept mục IPMT kèm mã văn bản xác nhận ngoài được',
    W.transitionDocument(st, subL.document.id, 'accept',
      { reviewer: 'A6', expiryDate: '2028-12-31', externalConfirmationRef: 'VB-IPMT-2026-001' }).ok === true
    && subL.document.externalConfirmationRef === 'VB-IPMT-2026-001');
  // SEC chỉ checker mảng an ninh đích danh
  const secReq = reqOf(st, 'HD-E16', 'DR-04-05'); // kế hoạch an ninh: SEC + A6
  st.currentRole = 'EPC';
  const subS = W.submitDocument(st, { requirementId: secReq.id, expiryDate: '2028-12-31' });
  st.currentRole = 'SEC';
  check('E11/E16 SEC accept kế hoạch an ninh (đích danh) được',
    W.transitionDocument(st, subS.document.id, 'accept',
      { reviewer: 'SEC', expiryDate: '2028-12-31' }).ok === true);
  const trReq = reqOf(st, 'HD-E16', 'DR-07-02'); // ma trận đào tạo A9
  st.currentRole = 'EPC';
  const subT = W.submitDocument(st, { requirementId: trReq.id, expiryDate: '2028-12-31' });
  st.currentRole = 'SEC';
  check('E11 SEC accept hồ sơ đào tạo (ngoài mảng) bị chặn',
    W.transitionDocument(st, subT.document.id, 'accept',
      { reviewer: 'SEC', expiryDate: '2028-12-31' }).ok === false);
}

/* ---- E02: guard deny-by-default theo ma trận ---- */
{
  const st = freshContract('E02');
  const soft = st.requirements.find(r => r.contractId === 'HD-E02' && !r.hardGate
    && r.obligation !== 'law');
  W.addOperational(st, 'workers', { code: 'LD-E02', contractId: 'HD-E02', name: 'Thợ QA' });
  W.addOperational(st, 'criticalControls',
    { code: 'CC-E02', contractId: 'HD-E02', name: 'CC QA', status: 'Chưa xác minh', zone: 'Z1' });
  const plan = W.planImport(st, 'workers',
    [{ code: 'LD-IMP', contractId: 'HD-E02', name: 'Nhập QA' }],
    { code: 'code', contractId: 'contractId', name: 'name' }, ['code', 'contractId', 'name']);

  st.currentRole = 'EPC';
  check('E02 EPC tắt requirement bị chặn',
    W.setRequirementEnabled(st, soft.id, false, 'Không áp dụng',
      { confirmedBy: 'EPC' }).ok === false && soft.enabled !== false);
  check('E02 EPC xoá CC/lao động bị chặn',
    W.deleteOperational(st, 'criticalControls', 'CC-E02',
      { confirm: true, reason: 'x' }).ok === false
    && W.deleteOperational(st, 'workers', 'LD-E02',
      { confirm: true, reason: 'x' }).ok === false);
  check('E02 EPC tạo/sửa nhà thầu, hợp đồng, import ghi đè bị chặn',
    W.addContractor(st, { name: 'X' }).ok === false
    && W.addContract(st, { contractorId: 'NT-E02' }).ok === false
    && W.commitImport(st, plan).ok === false
    && W.addCustomRequirement(st, { contractId: 'HD-E02', title: 'X' }).ok === false);
  check('E02 EPC tự xác nhận induction / tạo CC Có hiệu lực bị chặn',
    W.addOperational(st, 'workers', { code: 'LD-EPC', contractId: 'HD-E02',
      name: 'Thợ EPC', inductionCompleted: true }).ok === false
    && W.addOperational(st, 'criticalControls', { code: 'CC-EPC', contractId: 'HD-E02',
      name: 'CC EPC', status: 'Có hiệu lực' }).ok === false);
  check('E02 EPC khai lao động (chưa induction) + khai thầu phụ được',
    W.addOperational(st, 'workers', { code: 'LD-EPC2', contractId: 'HD-E02',
      name: 'Thợ EPC 2' }).ok === true);

  st.currentRole = 'SEC';
  check('E02 SEC tắt requirement/xoá CC/import/tạo nhà thầu bị chặn',
    W.setRequirementEnabled(st, soft.id, false, 'x', { confirmedBy: 'SEC' }).ok === false
    && W.deleteOperational(st, 'criticalControls', 'CC-E02',
      { confirm: true, reason: 'x' }).ok === false
    && W.commitImport(st, plan).ok === false
    && W.addContractor(st, { name: 'Y' }).ok === false);

  st.currentRole = 'GĐDA';
  check('E02 GĐDA không nhập liệu vận hành (tắt/xoá/import/sửa nhà thầu)',
    W.setRequirementEnabled(st, soft.id, false, 'x', { confirmedBy: 'GĐDA' }).ok === false
    && W.deleteOperational(st, 'workers', 'LD-E02',
      { confirm: true, reason: 'x' }).ok === false
    && W.commitImport(st, plan).ok === false
    && W.updateContractor(st, 'NT-E02', { name: 'Z' }).ok === false
    && W.addOperational(st, 'ncrs', { contractId: 'HD-E02', title: 'NCR GĐDA' }).ok === false);

  st.currentRole = 'A10';
  check('E02 A10 import được nhưng không tắt requirement/xoá CC',
    W.commitImport(st, plan).ok === true
    && W.setRequirementEnabled(st, soft.id, false, 'x', { confirmedBy: 'A10' }).ok === false
    && W.deleteOperational(st, 'criticalControls', 'CC-E02',
      { confirm: true, reason: 'x' }).ok === false);

  st.currentRole = 'A6';
  check('E02 A6 tắt requirement mềm kèm lý do+xác nhận đúng vai được',
    W.setRequirementEnabled(st, soft.id, false, 'Không áp dụng phạm vi QA',
      { confirmedBy: 'A6 — QA' }).ok === true);
  check('E02 A6 xác nhận thay A2 (spoof) bị chặn',
    (() => { const s2 = freshContract('E02B'); s2.currentRole = 'A6';
      const sf = s2.requirements.find(r => !r.hardGate && r.obligation !== 'law');
      return W.setRequirementEnabled(s2, sf.id, false, 'x',
        { confirmedBy: 'A2 — QA' }).code === 'ACTOR_SPOOF'; })());

  check('E02 assertActor allowed=null mặc định chặn (deny-by-default)',
    W.assertActor(st, {}, null, 'thao tác chưa khai thẩm quyền') !== null
    && W.assertActor(st, {}, [], 'thao tác chưa khai thẩm quyền') !== null);
  // Store: import/restore/reset workspace chỉ A1/A10
  Store.resetWorkspace(); // A1 mặc định
  Store.setRole('EPC');
  check('E02 EPC import ghi đè workspace + reset workspace bị chặn (Store)',
    Store.importJSON(JSON.stringify(W.emptyWorkspace())).ok === false
    && Store.resetWorkspace().ok === false);
  Store.setRole('A1');
}

/* ---- E12: A1 khai actor thay vai phải có audit ghi-thay ---- */
{
  const st = freshContract('E12');
  const req = reqOf(st, 'HD-E12', 'DR-04-01');
  st.currentRole = 'EPC'; // EPC nộp thật; A1 ghi-thay A6 kết luận (QA-N3: A1 tự nộp thì bị chặn ở mục dưới)
  const sub = W.submitDocument(st, { requirementId: req.id, expiryDate: '2028-12-31' });
  st.currentRole = 'A1';
  const before = st.auditLog.length;
  W.transitionDocument(st, sub.document.id, 'accept',
    { reviewer: 'A6', expiryDate: '2028-12-31' }); // currentRole A1 ghi thay A6
  const ob = st.auditLog.slice(before).find(e => e.action === 'actor-on-behalf');
  check('E12 A1 ghi thay A6 có audit actor-on-behalf, actor=A1, onBehalfOf=A6',
    !!ob && ob.actor === 'A1' && ob.onBehalfOf === 'A6'
    && /Ghi nhận thay vai A6 bởi A1/.test(ob.detail));
  // rules.js: A1 ghi thay EPC đánh dấu CAPA
  const s = window.CCC.Seed.baseSeed(); // currentRole A1
  const capa = s.capas.find(c => /mo|dang thuc hien/.test(W.norm(c.status || '')));
  const r = Rules.markCapaComplete(s, 'EPC', capa.id, {});
  const ob2 = s.auditLog.find(e => e.action === 'actor-on-behalf' && e.onBehalfOf === 'EPC');
  const capaLog = s.auditLog.find(e => e.action === 'capa-completed');
  check('E12 rules: A1 ghi thay EPC có audit ghi-thay, log CAPA actor=A1',
    r.ok === true && !!ob2 && !!capaLog && capaLog.actor === 'A1'
    && capaLog.onBehalfOf === 'EPC');
  // GUEST khai vai khác trong rules mutator trước đây thiếu guard
  const s2 = window.CCC.Seed.baseSeed(); s2.currentRole = 'GUEST';
  check('E02/E12 GUEST khai A6/A1 trong rules (propose/assign/CAPA) bị chặn',
    Rules.proposeDoNotUse(s2, 'A6', 'EPC-02', 'Căn cứ kiểm thử dài hơn mười ký tự').ok === false
    && Rules.assignTask(s2, 'A1', s2.tasks[0].id, { assignee: 'B1' }).ok === false
    && Rules.markCapaComplete(s2, 'EPC', s2.capas[0].id, {}).ok === false
    && Rules.decideDoNotUse(s2, 'GĐDA', 'EPC-02', 'approve', { basis: 'x'.repeat(12) }).ok === false);
  const s3 = window.CCC.Seed.baseSeed(); s3.currentRole = 'EPC';
  check('E02 EPC khai A1 gỡ Stop Work / đóng NCR bị chặn (spoof)',
    Rules.liftStopWork(s3, 'A1', s3.stopWorks[0].id, {}).code === 'ACTOR_SPOOF'
    && Rules.closeNCR(s3, 'A1', s3.ncrs[0].id, {}).code === 'ACTOR_SPOOF');
}

/* ---- E15: My Work lọc theo vai (tầng dữ liệu) ---- */
{
  const st = freshContract('E15');
  W.addOperational(st, 'stopWorks',
    { code: 'SW-E15', contractId: 'HD-E15', reason: 'Dừng QA', status: 'Đang dừng', zone: 'Z1' });
  W.addOperational(st, 'criticalControls',
    { code: 'CC-E15', contractId: 'HD-E15', name: 'CC QA', status: 'Mất hiệu lực', zone: 'Z1' });
  W.addOperational(st, 'ncrs',
    { code: 'NCR-E15', contractId: 'HD-E15', title: 'NCR Major QA', level: 'Major' });
  const req = reqOf(st, 'HD-E15', 'DR-04-01');
  st.currentRole = 'EPC';
  W.submitDocument(st, { requirementId: req.id, expiryDate: '2028-12-31' });
  const qA1 = W.myWorkQueue(st, 'A1');
  const qEpc = W.myWorkQueue(st, 'EPC');
  const qSec = W.myWorkQueue(st, 'SEC');
  const qA9 = W.myWorkQueue(st, 'A9');
  check('E15 A1 thấy Stop Work/NCR Major trong nhóm quyết định',
    qA1.decide.some(i => i.kind === 'stop-work')
    && qA1.decide.some(i => i.kind === 'ncr'));
  check('E15 EPC không quyết Stop Work/NCR; thấy hồ sơ chờ checker ở nhóm chờ',
    !qEpc.decide.some(i => i.kind === 'stop-work' || i.kind === 'ncr')
    && qEpc.waiting.some(i => i.kind === 'document-awaiting-check'));
  check('E15 SEC/A9 không có hàng đợi quyết định của Trưởng ban',
    !qSec.decide.some(i => i.kind === 'stop-work' || i.kind === 'ncr' || i.kind === 'critical-control')
    && !qA9.decide.some(i => i.kind === 'stop-work' || i.kind === 'document-review'));
  check('E15 A6 thấy hồ sơ DR-04-01 trong nhóm quyết định',
    W.myWorkQueue(st, 'A6').decide.some(i => i.kind === 'document-review'));
}

/* ---- Bảng checker phủ đủ 127 mục, không EPC/GĐDA/contract-authority ---- */
{
  const missing = W.CATALOGUE.filter(c =>
    !Object.prototype.hasOwnProperty.call(W.CHECKER_ROLES, c.code));
  const bad = W.CATALOGUE.filter(c => {
    const roles = W.checkerRolesFor({ catalogueCode: c.code });
    return roles.includes('EPC') || roles.includes('GĐDA')
      || roles.includes('contract-authority') || roles.includes('GUEST')
      || (roles.includes('A10') && !W.ADMIN_ONLY_CODES.includes(c.code));
  });
  check('E01/E16 CHECKER_ROLES phủ 127/127, A10 chỉ mục hành chính chỉ định',
    missing.length === 0 && bad.length === 0,
    'missing=' + missing.map(c => c.code).join(',') + ' bad=' + bad.map(c => c.code).join(','));
}

/* ---- QA-N1 vòng 2: B chỉ xoá/sửa/tạo/khôi phục CC khu vực của mình (PA1) ---- */
{
  const st = freshContract('N1');
  const mkCc = (code, zone, status) => W.addOperational(st, 'criticalControls',
    { code, contractId: 'HD-N1', name: 'CC ' + code, zone, status: status || 'Mất hiệu lực' });
  mkCc('CC-N1-Z1', 'Z1'); mkCc('CC-N1-Z1B', 'Z1'); mkCc('CC-N1-Z2', 'Z2');
  mkCc('CC-N1-Z3', 'Z3'); mkCc('CC-N1-NZ', '');
  st.currentRole = 'B3'; // B3 = Z1
  check('QA-N1 B3 xoá/sửa/đổi trạng thái CC Z2 bị chặn, CC nguyên vẹn',
    W.deleteOperational(st, 'criticalControls', 'CC-N1-Z2', { confirm: true, reason: 'x' }).code === 'ZONE_NOT_RESPONSIBLE'
    && W.updateOperational(st, 'criticalControls', 'CC-N1-Z2', { name: 'Đổi tên' }).code === 'ZONE_NOT_RESPONSIBLE'
    && W.updateOperational(st, 'criticalControls', 'CC-N1-Z2', { status: 'Có hiệu lực' }).code === 'ZONE_NOT_RESPONSIBLE'
    && st.criticalControls.some(c => c.id === 'CC-N1-Z2' && c.status === 'Mất hiệu lực'));
  check('QA-N1 B3 tạo CC Z2 (kể cả Có hiệu lực thay thế) + CC không khu vực bị chặn',
    W.addOperational(st, 'criticalControls', { code: 'CC-N1-X', contractId: 'HD-N1', name: 'X', zone: 'Z2', status: 'Có hiệu lực' }).code === 'ZONE_NOT_RESPONSIBLE'
    && W.deleteOperational(st, 'criticalControls', 'CC-N1-NZ', { confirm: true, reason: 'x' }).code === 'ZONE_NOT_RESPONSIBLE'
    && !st.criticalControls.some(c => c.id === 'CC-N1-X'));
  check('QA-N1 B3 khôi phục CC Z2 qua rules bị chặn; khôi phục CC Z1 của mình được',
    Rules.restoreCriticalControl(st, 'CC-N1-Z2', { verifiedBy: 'B3', evidence: 'CVR-N1-Z2-2026' }).code === 'ZONE_NOT_RESPONSIBLE'
    && Rules.restoreCriticalControl(st, 'CC-N1-Z1', { verifiedBy: 'B3', evidence: 'CVR-N1-Z1-2026' }).ok === true);
  check('QA-N1 B3 sửa/xoá CC Z1 của mình được; dời CC mình sang Z2 bị chặn',
    W.updateOperational(st, 'criticalControls', 'CC-N1-Z1B', { name: 'CC Z1 đã sửa' }).ok === true
    && W.updateOperational(st, 'criticalControls', 'CC-N1-Z1B', { zone: 'Z2' }).code === 'ZONE_NOT_RESPONSIBLE'
    && W.deleteOperational(st, 'criticalControls', 'CC-N1-Z1B', { confirm: true, reason: 'Dọn bản ghi QA' }).ok === true);
  st.currentRole = 'B1'; // B1 = Z2
  check('QA-N1 B1 sửa CC Z2 được, xoá CC Z3 bị chặn',
    W.updateOperational(st, 'criticalControls', 'CC-N1-Z2', { name: 'CC Z2 B1 sửa' }).ok === true
    && W.deleteOperational(st, 'criticalControls', 'CC-N1-Z3', { confirm: true, reason: 'x' }).code === 'ZONE_NOT_RESPONSIBLE');
  st.currentRole = 'A1';
  check('QA-N1 A1 ghi-thay B3 xoá CC Z2 vẫn bị scope theo vai ghi-thay',
    W.deleteOperational(st, 'criticalControls', 'CC-N1-Z2',
      { confirm: true, reason: 'x', actor: 'B3' }).code === 'ZONE_NOT_RESPONSIBLE');
  st.currentRole = 'A4';
  check('QA-N1 A4 giữ quyền toàn dự án: sửa CC Z3 + xoá CC không khu vực được',
    W.updateOperational(st, 'criticalControls', 'CC-N1-Z3', { name: 'CC Z3 A4 sửa' }).ok === true
    && W.deleteOperational(st, 'criticalControls', 'CC-N1-NZ', { confirm: true, reason: 'CC không khu vực' }).ok === true);
  st.currentRole = 'A2';
  check('QA-N1 A2 giữ quyền toàn dự án: xoá CC Z3 được',
    W.deleteOperational(st, 'criticalControls', 'CC-N1-Z3', { confirm: true, reason: 'QA' }).ok === true);
  const qB3 = W.myWorkQueue(st, 'B3');
  check('QA-N1 Việc của tôi: B3 chỉ quyết CC Z1, CC Z2 ở theo dõi',
    !qB3.decide.some(i => i.kind === 'critical-control' && i.id === 'CC-N1-Z2')
    && qB3.monitor.some(i => i.kind === 'critical-control' && i.id === 'CC-N1-Z2'));
}

/* ---- QA-N2 vòng 2: EPC tạo thiết bị/lao động/chứng chỉ chờ xác minh ---- */
{
  const st = freshContract('N2');
  st.currentRole = 'EPC';
  const eq = W.addOperational(st, 'equipment', { code: 'TB-N2', contractId: 'HD-N2',
    name: 'Cần trục QA', type: 'Cần trục', serial: 'SN-N2', zone: 'Z1',
    status: 'Đang sử dụng', inspectionExpiry: '2028-12-31' });
  check('QA-N2 EPC tạo thiết bị hạn tương lai → chờ xác minh, hạn khai báo chưa hiệu lực',
    eq.ok === true && eq.record.status === 'Chờ xác minh kiểm định'
    && eq.record.inspectionExpiry === '' && eq.record.claimedInspectionExpiry === '2028-12-31'
    && eq.record.inspectionVerificationStatus === 'pending'
    && W.equipmentCompliance(st, eq.record).eligible === false
    && W.equipmentCompliance(st, eq.record).missing.some(m => m.code === 'MOB-E-INSP-PENDING'));
  // Checklist hồ sơ thiết bị đạt hết vẫn chưa đủ điều kiện khi kiểm định chờ xác minh
  W.subjectRequirements(st, 'equipment', 'TB-N2').forEach(r => {
    const s = W.submitDocument(st, { requirementId: r.id, expiryDate: '2028-12-31' });
    st.currentRole = 'A1';
    W.transitionDocument(st, s.document.id, 'accept',
      { reviewer: 'B3', expiryDate: '2028-12-31', externalConfirmationRef: 'VB-N2' });
    st.currentRole = 'EPC';
  });
  check('QA-N2 hồ sơ thiết bị đạt hết nhưng kiểm định chưa xác minh → vẫn chưa đủ điều kiện',
    W.equipmentCompliance(st, eq.record).eligible === false);
  check('QA-N2 EPC sửa hạn/trạng thái thiết bị + ghi lại cùng mã bị chặn',
    W.updateOperational(st, 'equipment', 'TB-N2', { inspectionExpiry: '2029-01-01' }).ok === false
    && W.updateOperational(st, 'equipment', 'TB-N2', { status: 'Đang sử dụng' }).ok === false
    && W.addOperational(st, 'equipment', { code: 'TB-N2', contractId: 'HD-N2',
      inspectionExpiry: '2029-01-01' }).ok === false
    && eq.record.inspectionVerificationStatus === 'pending');
  st.currentRole = 'B3';
  check('QA-N2 B xác minh hạn không kèm bằng chứng bị chặn; kèm bằng chứng thì có hiệu lực',
    W.updateOperational(st, 'equipment', 'TB-N2',
      { inspectionVerificationStatus: 'verified', status: 'Đang sử dụng' }).ok === false
    && W.updateOperational(st, 'equipment', 'TB-N2', { inspectionExpiry: '2028-12-31' }).code === 'EVIDENCE_REQUIRED'
    && W.updateOperational(st, 'equipment', 'TB-N2', { inspectionExpiry: '2028-12-31' },
      { evidenceRef: 'KD-TB-N2-2026' }).ok === true
    && eq.record.inspectionExpiry === '2028-12-31'
    && eq.record.inspectionVerificationStatus === 'verified'
    && eq.record.inspectionVerifiedBy === 'B3'
    && eq.record.status === 'Đang sử dụng'
    && W.equipmentCompliance(st, eq.record).eligible === true);
  st.currentRole = 'A1';
  const eqNoEv = W.addOperational(st, 'equipment', { code: 'TB-N2B', contractId: 'HD-N2',
    name: 'Máy phát QA', zone: 'Z1', inspectionExpiry: '2028-12-31' });
  const eqEv = W.addOperational(st, 'equipment', { code: 'TB-N2C', contractId: 'HD-N2',
    name: 'Máy nén QA', zone: 'Z1', inspectionExpiry: '2028-12-31', evidenceRef: 'KD-TB-N2C-2026' });
  check('QA-N2 CĐT tạo thiết bị có hạn nhưng không bằng chứng → chờ xác minh; kèm bằng chứng → hiệu lực',
    eqNoEv.record.inspectionVerificationStatus === 'pending' && eqNoEv.record.inspectionExpiry === ''
    && eqEv.record.inspectionVerificationStatus === 'verified'
    && eqEv.record.inspectionExpiry === '2028-12-31');

  st.currentRole = 'EPC';
  const wk = W.addOperational(st, 'workers', { code: 'LD-N2', contractId: 'HD-N2',
    name: 'Thợ QA', role: 'Thợ hàn', inductionDate: '2026-12-01',
    insuranceCovered: true, healthExpiry: '2028-12-31', certNo: 'CC-N2', certExpiry: '2028-12-31' });
  check('QA-N2 EPC khai lao động: induction/bảo hiểm/sức khỏe/chứng chỉ chờ A9 xác minh',
    wk.ok === true && wk.record.inductionCompleted === false
    && wk.record.insuranceCovered === false && wk.record.healthExpiry === ''
    && wk.record.certExpiry === '' && wk.record.claimedCertExpiry === '2028-12-31'
    && wk.record.verificationStatus === 'pending'
    && W.workerCompliance(st, wk.record).eligible === false);
  check('QA-N2 EPC sửa trường chứng chỉ lao động bị chặn',
    W.updateOperational(st, 'workers', 'LD-N2', { certExpiry: '2029-01-01' }).ok === false
    && W.updateOperational(st, 'workers', 'LD-N2', { insuranceCovered: true }).ok === false);
  st.currentRole = 'A9';
  check('QA-N2 A9 xác nhận induction/bảo hiểm/chứng chỉ thì có hiệu lực',
    W.updateOperational(st, 'workers', 'LD-N2', { inductionCompleted: true,
      insuranceCovered: true, healthExpiry: '2028-12-31', certNo: 'CC-N2',
      certExpiry: '2028-12-31' }).ok === true
    && wk.record.inductionCompleted === true && wk.record.insuranceCovered === true
    && wk.record.certExpiry === '2028-12-31');

  st.currentRole = 'EPC';
  const tr = W.addOperational(st, 'trainingRecords', { code: 'DT-N2', contractId: 'HD-N2',
    title: 'Chứng chỉ hàn QA', status: 'Đạt', expiryDate: '2028-12-31' });
  check('QA-N2 EPC tạo đào tạo Đạt/hạn tương lai → chờ xác minh, scorecard không tính còn hiệu lực',
    tr.ok === true && tr.record.status === 'Chờ xác minh' && tr.record.expiryDate === ''
    && tr.record.claimedExpiryDate === '2028-12-31'
    && W.scorecard(st, 'HD-N2').groups.competency.numerator === 0);
  st.currentRole = 'A9';
  check('QA-N2 A9 xác minh đào tạo không bằng chứng bị chặn; kèm bằng chứng thì còn hiệu lực',
    W.updateOperational(st, 'trainingRecords', 'DT-N2',
      { status: 'Còn hiệu lực', expiryDate: '2028-12-31' }).code === 'EVIDENCE_REQUIRED'
    && W.updateOperational(st, 'trainingRecords', 'DT-N2',
      { status: 'Còn hiệu lực', expiryDate: '2028-12-31' },
      { evidenceRef: 'DT-CC-N2-2026' }).ok === true
    && tr.record.verificationStatus === 'verified'
    && W.scorecard(st, 'HD-N2').groups.competency.numerator === 1);
}

/* ---- QA-N3/E12 vòng 2: A1 nộp thật không ghi-thay checker tự kết luận ---- */
{
  const st = freshContract('N3'); // currentRole A1
  const req = reqOf(st, 'HD-N3', 'DR-04-01');
  const sub = W.submitDocument(st, { requirementId: req.id, expiryDate: '2028-12-31' });
  const auditBefore = st.auditLog.length;
  check('QA-N3 A1 nộp rồi ghi-thay A6 startReview/accept + tự accept A1 đều bị chặn',
    sub.ok === true && sub.document.recordedByRole === 'A1'
    && W.transitionDocument(st, sub.document.id, 'startReview', { reviewer: 'A6' }).code === 'SUBMITTER_CHECKER_SAME'
    && W.transitionDocument(st, sub.document.id, 'accept',
      { reviewer: 'A6', expiryDate: '2028-12-31' }).code === 'SUBMITTER_CHECKER_SAME'
    && W.transitionDocument(st, sub.document.id, 'accept',
      { reviewer: 'A1', expiryDate: '2028-12-31' }).code === 'SUBMITTER_CHECKER_SAME'
    && sub.document.status === 'Đã nộp');
  check('QA-N3 audit ghi-thay vẫn giữ nguyên khi bị chặn',
    st.auditLog.slice(auditBefore).some(e => e.action === 'actor-on-behalf'
      && e.actor === 'A1' && e.onBehalfOf === 'A6'));
  const req2 = reqOf(st, 'HD-N3', 'DR-04-02');
  const subClaim = W.submitDocument(st, { requirementId: req2.id, actor: 'EPC', expiryDate: '2028-12-31' });
  check('QA-N3 A1 khai actor EPC nộp (không khai ghi nhận hộ) vẫn là người nộp thật A1',
    subClaim.ok === true && subClaim.document.recordedByRole === 'A1'
    && W.transitionDocument(st, subClaim.document.id, 'accept',
      { reviewer: 'A6', expiryDate: '2028-12-31' }).code === 'SUBMITTER_CHECKER_SAME');
  st.currentRole = 'A6'; // đổi vai mô phỏng = checker thật khác người nộp
  check('QA-N3 đổi vai mô phỏng sang A6 thì kết luận hồ sơ A1 nộp được',
    W.transitionDocument(st, sub.document.id, 'accept',
      { reviewer: 'A6', expiryDate: '2028-12-31' }).ok === true);
  st.currentRole = 'A1';
  const req3 = reqOf(st, 'HD-N3', 'DR-04-03');
  const subAdmin = W.submitDocument(st, { requirementId: req3.id, adminRecorded: true,
    expiryDate: '2028-12-31' });
  check('QA-N3 ghi nhận hộ hành chính tường minh (tác giả EPC) → A1 ghi-thay checker kết luận được + audit',
    subAdmin.ok === true && subAdmin.document.submittedByRole === 'EPC'
    && subAdmin.document.recordedByRole === 'A1'
    && subAdmin.document.submissionKind === 'admin-recorded-receipt'
    && W.transitionDocument(st, subAdmin.document.id, 'accept',
      { reviewer: 'A8', expiryDate: '2028-12-31', externalConfirmationRef: 'VB-HR-N3' }).ok === true);
  const req4 = reqOf(st, 'HD-N3', 'DR-04-04');
  st.currentRole = 'A10';
  const subA10 = W.submitDocument(st, { requirementId: req4.id, expiryDate: '2028-12-31' });
  st.currentRole = 'A1';
  check('QA-N3 A10 ghi nhận hành chính nộp → A1 ghi-thay A7 kết luận được (ngoại lệ hành chính)',
    subA10.ok === true
    && W.transitionDocument(st, subA10.document.id, 'accept',
      { reviewer: 'A7', expiryDate: '2028-12-31' }).ok === true);
  st.currentRole = 'EPC';
  check('QA-N3 EPC khai ghi nhận hộ hành chính bị chặn',
    W.submitDocument(st, { requirementId: req4.id, adminRecorded: true }).ok === false);
}

const failed = results.filter(r => !r.pass);
console.log('\n' + (results.length - failed.length) + '/' + results.length + ' PASS'
  + (failed.length ? ' — FAIL: ' + failed.map(r => r.name).join(' | ') : ''));
process.exit(failed.length ? 1 : 0);
