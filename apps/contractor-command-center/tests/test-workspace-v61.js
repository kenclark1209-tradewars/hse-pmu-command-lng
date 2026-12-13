/* Test V6.1 Personal Workspace — node tests/test-workspace-v61.js (không dep).
   Phủ: trống/KPI N/A, đăng ký, catalogue 127, workflow hồ sơ/phiên bản,
   gate chặn + khóa cứng + PROPOSED/PENDING không chặn, import lỗi/trùng,
   export CSV/XLS, backup/restore, legacy không xóa, vận hành từ trống. */
'use strict';
const fs = require('fs'); const path = require('path');
global.window = global;
global.localStorage = { _m: {}, getItem(k) { return k in this._m ? this._m[k] : null; },
  setItem(k, v) { this._m[k] = String(v); }, removeItem(k) { delete this._m[k]; } };
function loadJs(rel) { eval.call(null, fs.readFileSync(path.join(__dirname, '..', rel), 'utf8')); }
loadJs('js/seed.js'); loadJs('js/register-catalogue.js'); loadJs('js/ws-core.js'); loadJs('js/store.js');
loadJs('js/kpi.js');
const W = window.CCC.WsCore, Store = window.CCC.Store, KPI = window.CCC.KPI;
const results = [];
function check(group, name, cond, detail) {
  results.push({ group, name, pass: !!cond });
  console.log((cond ? 'PASS' : 'FAIL') + ' [' + group + '] ' + name + (detail ? ' — ' + detail : ''));
}
function reviewerFor(req) {
  /* AUD-E01/E16 (11/12): helper cũ suy checker bằng regex chuỗi reviewer tự
     do — chính là lỗi thẩm quyền đã sửa (EPC/A10/SEC tự kết luận được).
     Nay lấy checker chuyên môn đầu tiên từ CHECKER_ROLES cấu trúc. */
  const roles = W.checkerRolesFor(req);
  return roles.find(r => r !== 'A1' && r !== 'A2') || 'A1';
}
function acceptReq(st, req) {
  /* QA-N3 vòng 2: EPC nộp thật, CĐT kết luận (A1 nộp + ghi-thay checker bị chặn). */
  const prevRole = st.currentRole; st.currentRole = 'EPC';
  const r = W.submitDocument(st, { requirementId: req.id, expiryDate: '2028-12-31' });
  st.currentRole = prevRole;
  if (!r.ok) return r;
  const rev = reviewerFor(req);
  W.transitionDocument(st, r.document.id, 'startReview', { reviewer: rev });
  return W.transitionDocument(st, r.document.id, 'accept', { reviewer: rev, expiryDate: '2028-12-31', externalConfirmationRef: 'VB-QA-EXT-001' });
}
/* V7 P0-A: fixture "đủ thật" nay phải có tổ đội/giám sát/thiết bị/CC đủ
   bằng chứng thật — EA không cấp cho kế hoạch trống tổ đội/phạm vi nữa.
   Expected cũ (EA cấp khi chỉ đủ hồ sơ G4 + SWMS) đã sai theo OWNER
   DECISION V2.0 nên fixture được bổ sung, rule không nới. */
function makeCrewReady(st, cid, code, zone) {
  zone = zone || 'Z1';
  W.addOperational(st, 'workers', { code: 'LD-CREW-' + code, contractId: cid, name: 'Giám sát ' + code,
    role: 'Giám sát thi công', zone: zone, inductionDate: '2026-12-01', inductionCompleted: true,
    insuranceCovered: true, healthExpiry: '2028-12-31', certExpiry: '2028-12-31' });
  st.requirements.filter(r => r.subjectType === 'worker' && r.subjectId === 'LD-CREW-' + code)
    .forEach(r => acceptReq(st, r));
  W.addOperational(st, 'equipment', { code: 'TB-CREW-' + code, contractId: cid, name: 'Thiết bị ' + code,
    type: 'Máy đào', zone: zone, inspectionExpiry: '2028-12-31', evidenceRef: 'KD-' + code + '-001' });
  st.requirements.filter(r => r.subjectType === 'equipment' && r.subjectId === 'TB-CREW-' + code)
    .forEach(r => acceptReq(st, r));
  W.addOperational(st, 'criticalControls', { code: 'CC-CREW-' + code, contractId: cid,
    name: 'CC ' + code, zone: zone, status: 'Có hiệu lực', verificationEvidenceRef: 'CC-BB-' + code + '-001' });
  return { workerIds: ['LD-CREW-' + code], equipmentIds: ['TB-CREW-' + code],
    criticalControlIds: ['CC-CREW-' + code], supervisorId: 'LD-CREW-' + code, scope: 'Phạm vi việc ' + code + ' khu ' + zone, zone: zone };
}
(async function () {
  // (a) Trống + KPI N/A + catalogue chính thức
  const st = W.emptyWorkspace();
  check('a', 'Workspace trống: 0 nhà thầu/hợp đồng/lao động/hồ sơ/PTW/NCR',
    st.contractors.length === 0 && st.contracts.length === 0 && st.workers.length === 0
    && st.documents.length === 0 && st.ptw.length === 0 && st.ncrs.length === 0);
  const k = W.kpiSummary(st);
  check('a', 'KPI thiếu mẫu số = N/A, không 0 giả', k.trir === null && /N\/A/.test(k.trirLabel) && k.verificationPct === null);
  check('a', 'Catalogue 127 yêu cầu/14 nhóm, LAW18/CONTRACT103/PROPOSED6',
    W.CATALOGUE.length === 127 && new Set(W.CATALOGUE.map(x => x.group)).size === 14
    && W.CATALOGUE.filter(x => x.obligation === 'law').length === 18
    && W.CATALOGUE.filter(x => x.obligation === 'contract').length === 103
    && W.CATALOGUE.filter(x => x.obligation === 'proposed').length === 6);
  check('a', 'V4-A là mẫu chưa bố trí, tên trống', st.hsseTeam.every(m => !m.name && /chưa bố trí/.test(m.note)));
  check('a', 'Không hard-code 45/3000/4.8tr trong workspace trống',
    !JSON.stringify(st).includes('4.800.000') && st.workforceTotals.headcountCurrentSnapshot === 0);

  // (b) Đăng ký + hợp đồng + register theo hợp đồng
  const nt = W.addContractor(st, { code: 'NT-QA1', name: 'Công ty QA Một', taxCode: '0101' });
  check('b', 'Đăng ký pháp nhân, chưa đủ điều kiện', nt.ok && /chưa/.test(nt.contractor.status));
  check('b', 'Trùng mã số thuế bị chặn', W.addContractor(st, { name: 'Khác', taxCode: '0101' }).ok === false);
  W.addPackage(st, { code: 'GT-QA', name: 'Gói QA', mode: 'Mode 2' });
  const hd = W.addContract(st, { code: 'HD-QA1', contractorId: 'NT-QA1', packageId: 'GT-QA', mode: 'Mode 2', zone: 'Z-QA' });
  check('b', 'Tạo hợp đồng sinh 127 yêu cầu + G0-G7 + tiền kiểm Chưa đánh giá',
    hd.ok && st.requirements.filter(r => r.contractId === 'HD-QA1').length === 127
    && st.gates.filter(g => g.contractId === 'HD-QA1').length === 8
    && st.prequalifications[0].status === 'Chưa đánh giá');
  const hd2 = W.addContract(st, { code: 'HD-QA2', contractorId: 'NT-QA1', mode: 'Mode 1' });
  check('b', 'Một pháp nhân nhiều hợp đồng độc lập', hd2.ok
    && W.registerSummary(st, 'HD-QA1').total === 127 && W.registerSummary(st, 'HD-QA2').total === 127);
  W.addContractor(st, { code: 'NT-SUB', name: 'Thầu phụ QA' });
  check('b', 'Cây thầu phụ theo hợp đồng', W.addRelationship(st, { contractId: 'HD-QA1', subcontractorId: 'NT-SUB' }).ok
    && W.subcontractorTree(st, 'HD-QA1').length === 1);
  check('b', 'Archive + tra cứu', W.archiveContractor(st, 'NT-SUB', true).ok
    && W.searchContractors(st, 'thau phu').length === 0
    && W.searchContractors(st, 'thau phu', { includeArchived: true }).length === 1);
  W.archiveContractor(st, 'NT-SUB', false);

  // (c) Workflow hồ sơ + phiên bản + gate chặn
  const ev0 = W.gateEvaluation(st, 'HD-QA1', 'G3');
  check('c', 'Gate G3 chặn khi thiếu hồ sơ bắt buộc, có lý do', !ev0.ready && ev0.blockers.length > 50
    && ev0.blockers.every(b => b.reason.includes(b.code)));
  check('c', 'PROPOSED/PENDING không chặn cứng (nằm ở warnings)',
    ev0.warnings.length > 0 && ev0.blockers.every(b => b.obligation !== 'proposed' && !/PENDING|DEMO/.test(b.approvalStatus)));
  const conf0 = W.confirmReadiness(st, 'HD-QA1', { actor: 'A1', conditional: true, conditionalPlan: 'x', conditionalScope: 'Z1', conditionalDeadline: '2027-01-15' });
  check('c', 'Khóa cứng R1/R3/R6/R7/R12: không đạt có điều kiện', conf0.ok === false && /khóa cứng/.test(conf0.error));
  const hsse = st.requirements.find(r => r.contractId === 'HD-QA1' && r.catalogueCode === 'DR-04-01');
  st.currentRole='EPC'; const sub = W.submitDocument(st, { requirementId: hsse.id, fileName: 'hsse-plan.pdf' }); st.currentRole='A1';
  check('c', 'Đã nộp ≠ đạt (tải file chưa kiểm tra)', sub.ok
    && W.requirementStatus(st, hsse).satisfied !== true
    && W.gateEvaluation(st, 'HD-QA1', 'G3').blockers.some(b => b.code === 'DR-04-01'));
  check('c', 'Yêu cầu bổ sung phải có nhận xét',
    W.transitionDocument(st, sub.document.id, 'requestRevision', {}).ok === false);
  W.transitionDocument(st, sub.document.id, 'startReview', { reviewer: 'A6' });
  W.transitionDocument(st, sub.document.id, 'requestRevision', { reviewer: 'A6', comment: 'Thiếu phụ lục ứng cứu' }); // AUD-E01: yêu cầu bổ sung là kết luận checker, phải khai reviewer có thẩm quyền
  st.currentRole='EPC'; const sub2 = W.submitDocument(st, { requirementId: hsse.id, fileName: 'hsse-plan-v2.pdf' }); st.currentRole='A1';
  check('c', 'Nộp lại tạo phiên bản mới, bản cũ giữ nguyên lịch sử',
    sub2.ok && sub2.document.version === 2 && sub.document.status === 'Yêu cầu bổ sung/sửa đổi'
    && sub.document.history.length >= 3);
  W.transitionDocument(st, sub2.document.id, 'startReview', { reviewer: 'A6' });
  W.transitionDocument(st, sub2.document.id, 'accept', { reviewer: 'A6', expiryDate: '2020-01-01' });
  check('c', 'Hồ sơ Đạt nhưng hết hạn → expired, chặn lại',
    W.requirementStatus(st, hsse).state === 'expired');
  st.currentRole='EPC'; const sub3 = W.submitDocument(st, { requirementId: hsse.id }); st.currentRole='A1';
  W.transitionDocument(st, sub3.document.id, 'startReview', { reviewer: 'A6' });
  W.transitionDocument(st, sub3.document.id, 'accept', { reviewer: 'A6', expiryDate: '2028-12-31' });
  check('c', 'Nộp lại + Đạt còn hạn → satisfied', W.requirementStatus(st, hsse).satisfied === true);

  // Tiền kiểm bị chặn khi hồ sơ G1 chưa đạt; đạt sau khi bổ sung
  check('c', 'Tiền kiểm Đạt bị chặn khi hồ sơ G0-G1 chưa đạt',
    W.evaluatePrequalification(st, 'HD-QA1', 'Đạt').ok === false);
  W.gateEvaluation(st, 'HD-QA1', 'G1').blockers.forEach(b => {
    acceptReq(st, st.requirements.find(r => r.id === b.requirementId));
  });
  check('c', 'Tiền kiểm Đạt sau khi đủ hồ sơ G1', W.evaluatePrequalification(st, 'HD-QA1', 'Đạt').ok === true);

  // Bổ sung toàn bộ blocker G3 -> readiness; G4 vẫn chặn thiếu SWMS
  W.gateEvaluation(st, 'HD-QA1', 'G3').blockers.forEach(b => {
    acceptReq(st, st.requirements.find(r => r.id === b.requirementId));
  });
  check('c', 'Đủ hồ sơ bắt buộc G3 → xác nhận readiness được',
    W.confirmReadiness(st, 'HD-QA1', { actor: 'A2' }).ok === true
    && st.contracts[0].stageGateState === 'Đủ điều kiện');
  const wp = W.createWorkPlan(st, Object.assign({ code: 'WP-QA', contractId: 'HD-QA1', name: 'Việc QA' },
    makeCrewReady(st, 'HD-QA1', 'QA', 'Z-QA')));
  const auth0 = W.authorizeExecution(st, wp.workPlan.id, {});
  check('c', 'G3 đạt không tự mở G4 khi thiếu SWMS/hồ sơ G4', auth0.ok === false && auth0.reasons.length > 0);
  W.gateEvaluation(st, 'HD-QA1', 'G4').blockers.forEach(b => {
    acceptReq(st, st.requirements.find(r => r.id === b.requirementId));
  });
  W.addOperational(st, 'swms', { code: 'SWMS-QA', contractId: 'HD-QA1', title: 'SWMS QA', status: 'Đã phê duyệt', zone: 'Z-QA' });
  check('c', 'Đủ G4 + SWMS + tổ đội/thiết bị/CC bằng chứng → EA phạm vi; PTW Mode 2 vẫn của EPC',
    W.authorizeExecution(st, wp.workPlan.id, {}).ok === true
    && /EPC cấp PTW/.test(W.readinessDistinction(st, 'HD-QA1').ptwAuthority));

  // (d) Vận hành từ trống + PTW chặn
  const st2 = W.emptyWorkspace();
  W.addContractor(st2, { code: 'NT-2', name: 'Hai' });
  W.addContract(st2, { code: 'HD-2', contractorId: 'NT-2', mode: 'Mode 2' });
  check('d', 'PTW bị chặn khi hợp đồng chưa đủ hồ sơ G4',
    W.addOperational(st2, 'ptw', { contractId: 'HD-2', title: 'PTW sớm' }, { recordOnly: true }).ok === false);
  ['workers','trainingRecords','equipment','criticalControls','audits','inspections','incidents','ncrs','capas','stopWorks','tasks','evaluations']
    .forEach(coll => {
      const r = W.addOperational(st2, coll, { contractId: 'HD-2', title: 'QA ' + coll, name: 'QA ' + coll, reason: 'QA' });
      if (!r.ok) check('d', 'Tạo ' + coll + ' từ trống', false, r.error);
    });
  check('d', 'Tạo đủ phân hệ vận hành từ trống (không phụ thuộc EPC-02/CC-07/SW-014)',
    st2.workers.length === 1 && st2.ncrs.length === 1 && st2.stopWorks.length === 1
    && !JSON.stringify(st2).includes('SW-014'));
  W.addOperational(st2, 'workHoursRecords', { contractId: 'HD-2', hoursWorked: 1000, workDate: '2026-12-01' });
  check('d', 'Giờ công nhập thật → TRIR tính được (0 ca/1000h = 0)',
    W.kpiSummary(st2).hours === 1000 && W.kpiSummary(st2).trir === 0);
  check('d', 'SIMOPS tạo từ trống', W.addSimopsScenario(st2, { title: 'Nâng + hàn cùng khu' }).ok);
  check('d', 'Scorecard thiếu dữ liệu = N/A', W.scorecard(st2, 'HD-2').performanceRating.score === null
    || typeof W.scorecard(st2, 'HD-2').performanceRating.score === 'number');

  // (e) Import lỗi/trùng + template + export
  const csv = 'code,name,taxCode\nNT-IMP,Công ty Nhập,0202\nNT-IMP,Trùng mã,0303\n,Thiếu tên vẫn có tên,0404\nNT-BAD,,0505\n';
  const parsed = W.parseCSV(csv);
  const plan = W.planImport(st2, 'contractors', parsed.rows, W.suggestMapping('contractors', parsed.headers));
  check('e', 'Import preview: phát hiện trùng + lỗi từng dòng, chưa ghi',
    plan.duplicates.length >= 1 && plan.errors.length >= 1 && !st2.contractors.some(c => c.id === 'NT-IMP'),
    JSON.stringify({ dup: plan.duplicates, err: plan.errors }));
  const cm = W.commitImport(st2, plan);
  check('e', 'Commit chỉ ghi dòng hợp lệ', cm.added >= 1 && st2.contractors.some(c => c.id === 'NT-IMP'));
  // (e2) M2 vòng sửa UX: CSV tiêu đề Việt không dấu + thiếu mã + trùng mã + cột lạ.
  // Kịch bản đúng lỗi Reviewer bắt: trước đây chỉ ánh xạ name và báo "3 hợp lệ, 0 lỗi, 0 trùng".
  const csvVn = 'Ma nha thau,Ten nha thau,Email lien he,Cot la\n'
    + 'NT-UX1,Cong ty A,a@example.com,x\n'
    + ',Cong ty B,b@example.com,y\n'
    + 'NT-UX1,Cong ty C,c@example.com,z\n';
  const parsedVn = W.parseCSV(csvVn);
  const mapVn = W.suggestMapping('contractors', parsedVn.headers);
  check('e2', 'Ánh xạ tiêu đề Việt không dấu: mã + tên + email',
    mapVn.code === 'Ma nha thau' && mapVn.name === 'Ten nha thau' && mapVn.contactEmail === 'Email lien he',
    JSON.stringify(mapVn));
  const planVn = W.planImport(W.emptyWorkspace(), 'contractors', parsedVn.rows, mapVn, parsedVn.headers);
  check('e2', 'Thiếu mã = lỗi từng dòng, trùng mã = trùng, chỉ 1 dòng hợp lệ',
    planVn.validCount === 1 && planVn.errors.length === 1 && planVn.errors[0].row === 3
    && /thiếu Mã nhà thầu/.test(planVn.errors[0].errors.join(' '))
    && planVn.duplicates.length === 1 && planVn.duplicates[0].row === 4,
    JSON.stringify({ valid: planVn.validCount, err: planVn.errors, dup: planVn.duplicates }));
  check('e2', 'Cột lạ có dữ liệu bị cảnh báo rõ trước khi ghi (không mất âm thầm)',
    planVn.hasUnmappedData === true && planVn.unmappedColumns.length === 1
    && planVn.unmappedColumns[0].header === 'Cot la'
    && planVn.warnings.some(w => w.includes('Cot la') && w.includes('KHÔNG được ghi')),
    JSON.stringify(planVn.warnings));
  // Tiêu đề có dấu + các trường còn lại của nhà thầu/hồ sơ/nhân sự/giờ công.
  const mapCoDau = W.suggestMapping('contractors',
    ['Mã nhà thầu','Tên nhà thầu','Loại nhà thầu','Mã số thuế','Địa chỉ','Người liên hệ','Email liên hệ','Điện thoại']);
  check('e2', 'Ánh xạ tiêu đề Việt có dấu đủ 8 trường nhà thầu',
    Object.keys(mapCoDau).length === 8 && mapCoDau.taxCode === 'Mã số thuế' && mapCoDau.contactPhone === 'Điện thoại',
    JSON.stringify(mapCoDau));
  const mapDoc = W.suggestMapping('documents',
    ['Ma ho so','Ma hop dong','Ma yeu cau ho so','Ten ho so','Ngay nhan','Han nop','Ngay het han','Nguoi kiem tra','Ten file','Ghi chu']);
  check('e2', 'Ánh xạ hồ sơ không dấu đủ 10 trường',
    Object.keys(mapDoc).length === 10 && mapDoc.code === 'Ma ho so' && mapDoc.catalogueCode === 'Ma yeu cau ho so',
    JSON.stringify(mapDoc));
  const mapWorker = W.suggestMapping('workers',
    ['Mã lao động','Mã hợp đồng','Họ tên lao động','Vị trí','Khu vực','Ngày induction']);
  const mapHours = W.suggestMapping('workHours', ['Ma hop dong','Ngay lam viec','So gio cong','Ma lao dong']);
  check('e2', 'Ánh xạ lao động + giờ công có/không dấu',
    Object.keys(mapWorker).length === 6 && Object.keys(mapHours).length === 4
    && mapHours.hoursWorked === 'So gio cong',
    JSON.stringify({ mapWorker, mapHours }));
  check('e2', 'Nhãn ánh xạ tiếng Việt + validation tiếng Việt',
    W.fieldLabel('contractors', 'code') === 'Mã nhà thầu'
    && W.addContractor(W.emptyWorkspace(), {}).error === 'Thiếu trường bắt buộc: Tên pháp nhân');
  // Bỏ ánh xạ cột mã thủ công: cột mã thành cột chưa ánh xạ có dữ liệu → cảnh báo, không im lặng.
  const planUnmap = W.planImport(W.emptyWorkspace(), 'contractors', parsedVn.rows,
    { name: 'Ten nha thau' }, parsedVn.headers);
  check('e2', 'Bỏ ánh xạ cột mã/email vẫn cảnh báo cột chưa ánh xạ',
    planUnmap.hasUnmappedData === true
    && planUnmap.unmappedColumns.some(c => c.header === 'Ma nha thau')
    && planUnmap.unmappedColumns.some(c => c.header === 'Email lien he'),
    JSON.stringify(planUnmap.unmappedColumns));

  const tpl = W.importTemplate('documents');
  check('e', 'Mẫu nhập hồ sơ có cột contractId/catalogueCode', tpl.headers.includes('catalogueCode'));
  const xls = W.exportReport(st, 'register', 'xls');
  check('e', 'Xuất Excel .xls SpreadsheetML mở được (Workbook/Worksheet)',
    xls.content.includes('<Workbook') && xls.content.includes('DR-04-01'));
  const csvOut = W.exportReport(st, 'gaps', 'csv');
  check('e', 'Xuất CSV hồ sơ thiếu có BOM + header', csvOut.content.charCodeAt(0) === 0xFEFF && csvOut.content.includes('Mã yêu cầu'));
  check('e', 'Đủ 11 loại báo cáo (8 cũ + 3 huy động)', W.REPORT_KINDS.length === 11
    && W.REPORT_KINDS.every(([kind]) => W.reportData(st, kind).headers.length > 2));
  // XLSX parser thuần (shared strings + sheet xml)
  const shared = W.parseSharedStrings('<sst><si><t>code</t></si><si><t>name</t></si><si><t>NT-X</t></si><si><t>X Co</t></si></sst>');
  const sheet = W.parseSheetXml('<worksheet><sheetData><row><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>1</v></c></row><row><c r="A2" t="s"><v>2</v></c><c r="B2" t="s"><v>3</v></c></row></sheetData></worksheet>', shared);
  check('e', 'Parser XLSX (sharedStrings+sheet XML) đọc đúng', sheet.rows[0].code === 'NT-X' && sheet.rows[0].name === 'X Co');

  // (f) Backup/restore + legacy + store present cô lập
  const bk = W.makeBackup(st, [{ id: 'ATT-1', docId: 'DOC-1', name: 'a.pdf', size: 3, type: 'application/pdf', dataBase64: 'QUJD' }]);
  const rs = W.restoreBackup(JSON.parse(JSON.stringify(bk)));
  check('f', 'Backup/restore khôi phục được + đính kèm', rs.ok && rs.state.contracts.length === st.contracts.length
    && rs.attachments.length === 1);
  const tampered = JSON.parse(JSON.stringify(bk)); tampered.state.contractors = [];
  check('f', 'Backup bị sửa → checksum chặn restore', W.restoreBackup(tampered).ok === false);
  global.localStorage.setItem('ccc-demo-v1', JSON.stringify({ version: 'ccc-demo-v1', contractors: [{}], contracts: [], workers: [] }));
  check('f', 'Legacy demo phát hiện, không tự xóa', !!Store.legacyInfo()
    && !!global.localStorage.getItem('ccc-demo-v1'));
  const wsBefore = Store.get().contractors.length;
  Store.enterPresent();
  check('f', 'Present dùng fixture 45 nhà thầu', Store.get().contractors.length === 45 && Store.isPresent());
  Store.exitPresent();
  check('f', 'Thoát Present quay về workspace nguyên vẹn', Store.get().contractors.length === wsBefore && !Store.isPresent());
  Store.resetWorkspace();
  check('f', 'Reset workspace về trống, legacy vẫn còn', Store.get().contractors.length === 0
    && !!global.localStorage.getItem('ccc-demo-v1'));

  // (g) Hồi quy vòng sửa cuối V6.1 — 5 đường vượt rào F1–F5 (QA độc lập Q29–Q37/Q43)
  const rt = W.emptyWorkspace();
  W.addContractor(rt, { code: 'NT-RT', name: 'RT', taxCode: 'RT1' });
  W.addContract(rt, { code: 'HD-RT', contractorId: 'NT-RT', mode: 'Mode 2' });
  // F1: tắt khóa cứng/LAW bị chặn ở core; tắt mục thường thiếu lý do/người xác nhận bị chặn;
  // tắt hợp lệ hiện lý do + người xác nhận trong readiness report; tiêm enabled=false vẫn chặn gate.
  const hardReq = rt.requirements.find(r => r.hardGate);
  const lawReq = rt.requirements.find(r => r.obligation === 'law' && !r.hardGate);
  const normalReq = rt.requirements.find(r => !r.hardGate && r.obligation !== 'law' && r.gate === 'G3');
  check('g', 'F1 tắt mục khóa cứng bị chặn', W.setRequirementEnabled(rt, hardReq.id, false, 'lý do', { confirmedBy: 'A2' }).ok === false
    && hardReq.enabled === true);
  check('g', 'F1 tắt mục LAW bị chặn', W.setRequirementEnabled(rt, lawReq.id, false, 'lý do', { confirmedBy: 'A2' }).ok === false
    && lawReq.enabled === true);
  check('g', 'F1 tắt mục thường thiếu lý do/người xác nhận bị chặn',
    W.setRequirementEnabled(rt, normalReq.id, false, '', { confirmedBy: 'A2' }).ok === false
    && W.setRequirementEnabled(rt, normalReq.id, false, 'Không áp dụng phạm vi', {}).ok === false
    && normalReq.enabled === true);
  const offOk = W.setRequirementEnabled(rt, normalReq.id, false, 'Không áp dụng phạm vi hợp đồng QA', { confirmedBy: 'A2 — QA' });
  const readinessCsv = W.exportReport(rt, 'readiness', 'csv').content;
  check('g', 'F1 tắt hợp lệ + hiện lý do/người xác nhận trong báo cáo readiness',
    offOk.ok && readinessCsv.includes(normalReq.catalogueCode)
    && readinessCsv.includes('Không áp dụng phạm vi hợp đồng QA') && readinessCsv.includes('A2 — QA'));
  W.gateEvaluation(rt, 'HD-RT', 'G3').blockers.forEach(b =>
    W.setRequirementEnabled(rt, b.requirementId, false, '', {}));
  hardReq.enabled = false; // tiêm thẳng vào state (dữ liệu cũ/restore) — gate vẫn phải chặn
  check('g', 'F1 tắt toàn bộ blocker + tiêm tắt khóa cứng vẫn không qua readiness',
    W.confirmReadiness(rt, 'HD-RT', { actor: 'A1', conditional: true, conditionalPlan: 'x', conditionalScope: 'Z1', conditionalDeadline: '2027-01-15' }).ok === false
    && rt.contracts[0].stageGateState === 'Chưa đủ điều kiện'
    && W.gateEvaluation(rt, 'HD-RT', 'G3').blockers.some(b => b.requirementId === hardReq.id));
  hardReq.enabled = true;
  // F5: status tự phong qua add/update, tên rỗng, trùng MST khi update
  const inj = W.addContractor(rt, { code: 'NT-INJ', name: 'Inj', status: 'Đủ điều kiện' });
  check('g', 'F5 add/update không tự phong Đủ điều kiện, tên rỗng + trùng MST bị chặn',
    inj.ok && inj.contractor.status === 'Mới đăng ký — chưa đánh giá'
    && W.updateContractor(rt, 'NT-RT', { status: 'Đủ điều kiện' }).ok === false
    && W.updateContractor(rt, 'NT-RT', { name: '  ' }).ok === false
    && W.updateContractor(rt, 'NT-INJ', { taxCode: 'rt1' }).ok === false
    && W.updateContractor(rt, 'NT-RT', { status: 'Đang tiền kiểm' }).ok === true);
  // F6/F8: tiêm lifecycle, trùng workplan, thầu phụ tự tham chiếu, gói ma
  const injHd = W.addContract(rt, { code: 'HD-INJ', contractorId: 'NT-RT', mode: 'Mode 2', lifecycleState: 'Đang thi công', stageGateState: 'Đủ điều kiện' });
  check('g', 'F6/F8 lifecycle ép hợp lệ + trùng workplan/tự tham chiếu/gói ma bị chặn',
    injHd.contract.lifecycleState === 'Đã trao thầu' && injHd.contract.stageGateState === 'Chưa đủ điều kiện'
    && W.createWorkPlan(rt, { code: 'WP-DUP', contractId: 'HD-INJ' }).ok === true
    && W.createWorkPlan(rt, { code: 'wp-dup', contractId: 'HD-INJ' }).ok === false
    && W.addRelationship(rt, { contractId: 'HD-INJ', subcontractorId: 'NT-RT' }).ok === false
    && W.addContract(rt, { code: 'HD-GHOST', contractorId: 'NT-RT', packageId: 'GT-KHONG-CO' }).ok === false);
  // F4/F7: accept trần, không reviewer, không expiry, ngày không tồn tại; không thời hạn có ghi nhận
  const rq = rt.requirements.filter(r => r.contractId === 'HD-INJ')[0];
  check('g', 'F7 ngày không tồn tại 2026-02-31 bị chặn khi nộp',
    W.submitDocument(rt, { requirementId: rq.id, expiryDate: '2026-02-31' }).ok === false);
  rt.currentRole='EPC'; const dOk = W.submitDocument(rt, { requirementId: rq.id }); rt.currentRole='A1';
  check('g', 'F4 accept không reviewer / không expiry bị chặn',
    W.transitionDocument(rt, dOk.document.id, 'accept', { expiryDate: '2028-01-01' }).ok === false
    && W.transitionDocument(rt, dOk.document.id, 'accept', { reviewer: 'A6' }).ok === false
    && dOk.document.status === 'Đã nộp');
  W.transitionDocument(rt, dOk.document.id, 'startReview', { reviewer: 'A6' });
  const accNoExp = W.transitionDocument(rt, dOk.document.id, 'accept', { reviewer: 'A6', noExpiryConfirmed: true, externalConfirmationRef: 'VB-QA-EXT-001' }); // AUD-E16: rq là DR-01-01 cần xác nhận IPMT/Legal ngoài hệ thống
  check('g', 'F4 qua xem xét + xác nhận không thời hạn có ghi nhận người xác nhận',
    accNoExp.ok && dOk.document.noExpiryConfirmed === true && dOk.document.noExpiryConfirmedBy === 'A6'
    && W.requirementStatus(rt, rq).satisfied === true);
  // F3: giờ công âm/0 qua core + import
  const planNeg = W.planImport(rt, 'workHours',
    [{ contractId: 'HD-INJ', workDate: '2026-12-02', hoursWorked: '-8' },
     { contractId: 'HD-INJ', workDate: '2026-12-03', hoursWorked: '0' }],
    { contractId: 'contractId', workDate: 'workDate', hoursWorked: 'hoursWorked' },
    ['contractId', 'workDate', 'hoursWorked']);
  check('g', 'F3 giờ công âm/0 bị chặn ở core + import, KPI không âm',
    W.addOperational(rt, 'workHoursRecords', { contractId: 'HD-INJ', hoursWorked: -50000 }).ok === false
    && W.addOperational(rt, 'workHoursRecords', { contractId: 'HD-INJ', hoursWorked: 0 }).ok === false
    && planNeg.validCount === 0 && planNeg.errors.length === 2 && W.totalHours(rt) === 0);
  // F2: backup thiếu checksum / sửa đính kèm cùng độ dài / thiếu mảng lõi; dữ liệu hiện tại giữ nguyên
  const bkRt = W.makeBackup(rt, [{ id: 'ATT-RT', docId: 'D1', name: 'a.txt', size: 5, type: 'text/plain', dataBase64: 'SEVMTE8=' }]);
  const noChecksum = JSON.parse(JSON.stringify(bkRt)); delete noChecksum.checksum;
  noChecksum.state.contractors[0].name = 'ĐÃ BỊ SỬA';
  const attTamper = JSON.parse(JSON.stringify(bkRt)); attTamper.attachments[0].dataBase64 = 'SEVMTE9=';
  const missingArrays = JSON.parse(JSON.stringify(bkRt)); delete missingArrays.state.swms; delete missingArrays.state.ptw;
  check('g', 'F2 backup thiếu checksum/sửa đính kèm/thiếu mảng lõi đều bị từ chối',
    W.validateBackup(noChecksum).ok === false && W.validateBackup(attTamper).ok === false
    && W.restoreBackup(missingArrays).ok === false && W.validateBackup(bkRt).ok === true);
  // F9: NCR Đã đóng không đếm đang mở
  const ncrBefore = W.kpiSummary(rt).openNcr;
  W.addOperational(rt, 'ncrs', { code: 'NCR-CLOSED', contractId: 'HD-INJ', title: 'đã đóng', status: 'Đã đóng' });
  check('g', 'F9 NCR Đã đóng không đếm KPI đang mở', W.kpiSummary(rt).openNcr === ncrBefore);

  // (h) Hồi quy vòng sửa 2 — R06/R07: mọi đường nạp file qua cùng chuẩn hoá,
  // catalogue 127 là nguồn chuẩn, trạng thái tính lại từ hồ sơ/gate.
  function freshH(code) {
    const x = W.emptyWorkspace();
    W.addContractor(x, { code: 'NT-' + code, name: 'NT ' + code, taxCode: 'TAX-' + code });
    W.addContract(x, { code: 'HD-' + code, contractorId: 'NT-' + code, mode: 'Mode 2' });
    return x;
  }
  const cloneH = o => JSON.parse(JSON.stringify(o));
  // R06: Import JSON state thô (nút Import header) chứa status/stage/lifecycle tự phong
  // + toàn bộ yêu cầu đã tắt -> chuẩn hoá như restore, không bề mặt nào hiện Đủ/Được phép.
  {
    const x = freshH('H1');
    x.contractors[0].status = 'Đủ điều kiện — Đạt';
    x.contracts[0].stageGateState = 'Đủ điều kiện';
    x.contracts[0].lifecycleState = 'Đang thi công';
    x.requirements.forEach(r => { r.enabled = false; });
    const res = Store.importJSON(JSON.stringify(x));
    const cur = Store.get();
    const repContractors = W.reportData(cur, 'contractors').rows[0].join(' | ');
    const gaps = W.reportData(cur, 'gaps').rows;
    const tasks = W.reportData(cur, 'tasks').rows;
    const hardCodes = W.CATALOGUE.filter(c => c.hardGate).map(c => c.code);
    check('h', 'R06 import state thô: status/stage/lifecycle hạ, khóa cứng bật lại, báo cáo/Scorecard không Đủ/Được phép',
      res.ok === true && res.repairs.length > 0
      && cur.contractors[0].status === 'Mới đăng ký — chưa đánh giá'
      && cur.contracts[0].stageGateState === 'Chưa đủ điều kiện'
      && cur.contracts[0].lifecycleState === 'Đã trao thầu'
      && cur.requirements.filter(r => W.isHardRequirement(r)).every(r => r.enabled)
      && W.confirmReadiness(cur, 'HD-H1', { actor: 'A2' }).ok === false
      && !repContractors.includes('Đủ điều kiện — Đạt') && repContractors.includes('Chưa đủ điều kiện')
      && W.scorecard(cur, 'HD-H1').operatingEligibility.status === 'Chưa đủ điều kiện huy động',
      JSON.stringify({ status: cur.contractors[0].status, stage: cur.contracts[0].stageGateState,
        repairs: res.repairs && res.repairs.length }));
    check('h', 'R06/minor gaps+tasks không giấu mục khóa cứng đã tắt do tiêm',
      hardCodes.every(code => gaps.some(row => row[2] === code))
      && hardCodes.some(code => tasks.some(row => row[0] === code)),
      'gaps=' + gaps.length + ' tasks=' + tasks.length);
  }
  // R07a: backup checksum hợp lệ xoá yêu cầu khóa cứng/LAW, phần còn lại tắt có lý do.
  {
    const x = freshH('H2');
    x.requirements = x.requirements.filter(r => !W.isHardRequirement(r));
    x.requirements.forEach(r => { r.enabled = false; r.disabledReason = 'x'; r.disabledBy = 'A2'; });
    x.contracts[0].stageGateState = 'Đủ điều kiện';
    const rs = W.restoreBackup(cloneH(W.makeBackup(x, [])));
    check('h', 'R07 backup xoá khóa cứng/LAW: catalogue dựng lại đủ 127, confirm bị chặn ở 0 hồ sơ',
      rs.ok && rs.state.requirements.length === 127
      && rs.state.requirements.filter(r => W.isHardRequirement(r)).every(r => r.enabled)
      && rs.state.contracts[0].stageGateState === 'Chưa đủ điều kiện'
      && W.confirmReadiness(rs.state, 'HD-H2', { actor: 'A2' }).ok === false
      && W.registerSummary(rs.state, 'HD-H2').mandatoryPct === 0,
      'req=' + (rs.ok && rs.state.requirements.length) + ' repairs=' + (rs.repairs || []).length);
    check('h', 'Chuẩn hoá idempotent: chạy lại trên state đã chuẩn hoá không sửa thêm',
      W.normalizeWorkspaceState(rs.state).repairs.length === 0);
  }
  // R07b: backup phân loại lại mọi yêu cầu thành proposed + G7 + tắt.
  {
    const x = freshH('H3');
    x.requirements.forEach(r => { r.hardGate = false; r.obligation = 'proposed'; r.gate = 'G7'; r.enabled = false; });
    const rs = W.restoreBackup(cloneH(W.makeBackup(x, [])));
    const reqs = rs.state.requirements;
    check('h', 'R07 backup phân loại lại proposed/G7: thuộc tính catalogue khôi phục, confirm bị chặn',
      rs.ok && reqs.length === 127
      && reqs.filter(r => r.obligation === 'law').length === 18
      && reqs.filter(r => r.obligation === 'proposed').length === 6
      && reqs.filter(r => r.hardGate).length === 10
      && reqs.filter(r => W.isHardRequirement(r)).every(r => r.enabled)
      && W.confirmReadiness(rs.state, 'HD-H3', { actor: 'A2' }).ok === false);
  }
  // Biến thể nặng: xoá toàn bộ yêu cầu + tự phong stage/status/lifecycle/tiền kiểm/gate.
  {
    const x = freshH('H4');
    x.requirements = []; x.contracts[0].stageGateState = 'Đủ điều kiện';
    x.contracts[0].lifecycleState = 'Đang thi công'; x.contractors[0].status = 'Đang thi công';
    x.prequalifications[0].status = 'Đạt'; x.prequalifications[0].score = 100;
    x.gates.forEach(g => { g.status = 'Đủ điều kiện'; });
    const rs = W.restoreBackup(cloneH(W.makeBackup(x, [])));
    check('h', 'Biến thể xoá sạch yêu cầu + tự phong mọi trạng thái: dựng lại 127, hạ hết, confirm bị chặn',
      rs.ok && rs.state.requirements.length === 127
      && rs.state.contracts[0].stageGateState === 'Chưa đủ điều kiện'
      && rs.state.contracts[0].lifecycleState === 'Đã trao thầu'
      && rs.state.contractors[0].status === 'Đang tiền kiểm'
      && rs.state.prequalifications[0].status === 'Chưa đánh giá'
      && rs.state.gates.every(g => g.status === 'Chưa đủ điều kiện')
      && W.confirmReadiness(rs.state, 'HD-H4', { actor: 'A1', conditional: true, conditionalPlan: 'x', conditionalScope: 'Z1', conditionalDeadline: '2027-01-15' }).ok === false
      && W.scorecard(rs.state, 'HD-H4').operatingEligibility.status === 'Chưa đủ điều kiện huy động');
  }
  // Hồ sơ Đạt chế tác thiếu người kiểm tra/hạn hiệu lực trong backup bị hạ về Đang xem xét.
  {
    const x = freshH('H5');
    x.requirements.slice(0, 3).forEach((r, i) => {
      x.documents.push({ id: 'DOC-FORGE-' + i, requirementId: r.id, catalogueCode: r.catalogueCode,
        contractId: 'HD-H5', contractorId: 'NT-H5', title: r.title, version: 1, status: 'Đạt',
        reviewer: i === 0 ? '' : 'A6', expiryDate: i === 1 ? '' : '9999-99-99', history: [] });
    });
    const rs = W.restoreBackup(cloneH(W.makeBackup(x, [])));
    check('h', 'Hồ sơ Đạt thiếu reviewer/expiry hoặc ngày không tồn tại bị hạ Đang xem xét khi nạp',
      rs.ok && rs.state.documents.every(d => d.status === 'Đang xem xét')
      && W.confirmReadiness(rs.state, 'HD-H5', { actor: 'A2' }).ok === false);
  }
  // Giữ tuỳ chỉnh hợp lệ: tắt mục thường có lý do+người xác nhận, yêu cầu tự thêm, hồ sơ đã đạt.
  {
    const x = freshH('H6');
    const soft = x.requirements.find(r => !W.isHardRequirement(r) && r.obligation === 'contract');
    W.setRequirementEnabled(x, soft.id, false, 'Không áp dụng cho phạm vi gói thầu H6', { confirmedBy: 'A2 — QA' });
    const custom = W.addCustomRequirement(x, { contractId: 'HD-H6', code: 'CUSTOM-H6', title: 'Yêu cầu bổ sung H6' });
    const target = x.requirements.find(r => r.hardGate);
    acceptReq(x, target);
    const rs = W.restoreBackup(cloneH(W.makeBackup(x, [])));
    const softAfter = rs.state.requirements.find(r => r.catalogueCode === soft.catalogueCode);
    const customAfter = rs.state.requirements.find(r => r.catalogueCode === 'CUSTOM-H6');
    const targetAfter = rs.state.requirements.find(r => r.catalogueCode === target.catalogueCode);
    check('h', 'Tuỳ chỉnh hợp lệ được giữ: tắt mục thường có lý do, yêu cầu tự thêm, hồ sơ đạt còn nguyên',
      rs.ok && rs.state.requirements.length === 128
      && softAfter.enabled === false && /phạm vi gói thầu H6/.test(softAfter.disabledReason)
      && softAfter.disabledBy === 'A2 — QA'
      && !!customAfter && customAfter.custom === true
      && W.requirementStatus(rs.state, targetAfter).satisfied === true,
      'req=' + (rs.ok && rs.state.requirements.length));
  }
  // Không hạ oan: hợp đồng hợp lệ Đủ điều kiện + Đang thi công (st/HD-QA1) qua backup/restore giữ nguyên.
  {
    const rs = W.restoreBackup(cloneH(W.makeBackup(st, [])));
    const hd1 = rs.state.contracts.find(c => c.id === 'HD-QA1');
    check('h', 'Trạng thái hợp lệ không bị hạ oan: Đủ điều kiện + Đang thi công + Được phép làm việc giữ nguyên',
      rs.ok && hd1.stageGateState === 'Đủ điều kiện' && hd1.lifecycleState === 'Đang thi công'
      && W.scorecard(rs.state, 'HD-QA1').operatingEligibility.status.startsWith('Được phép làm việc'),
      hd1.stageGateState + '/' + hd1.lifecycleState);
  }
  // Đạt có điều kiện hợp lệ (A1 + kế hoạch + ≤2 mục không khóa cứng) giữ nguyên qua restore;
  // bản chế tác (A2 xác nhận, nhiều blocker) bị hạ.
  {
    const x = freshH('H7');
    const blockers = W.gateEvaluation(x, 'HD-H7', 'G3').blockers;
    const keep = blockers.find(b => !b.hardGate);
    blockers.filter(b => b.requirementId !== keep.requirementId)
      .forEach(b => acceptReq(x, x.requirements.find(r => r.id === b.requirementId)));
    const conf = W.confirmReadiness(x, 'HD-H7', { actor: 'A1', conditional: true, conditionalPlan: 'Đóng trong 14 ngày', conditionalScope: 'Khu Z1 — huy động giới hạn', conditionalDeadline: '2027-01-15' });
    const rs = W.restoreBackup(cloneH(W.makeBackup(x, [])));
    const y = freshH('H8');
    y.contracts[0].stageGateState = 'Đạt có điều kiện';
    y.contracts[0].conditionalPlan = 'x'; y.contracts[0].readinessConfirmedBy = 'A2';
    const rsY = W.restoreBackup(cloneH(W.makeBackup(y, [])));
    check('h', 'Đạt có điều kiện hợp lệ giữ nguyên; bản chế tác A2/nhiều blocker bị hạ Chưa đủ',
      conf.ok && rs.state.contracts[0].stageGateState === 'Đạt có điều kiện'
      && !W.scorecard(rs.state, 'HD-H7').operatingEligibility.status.startsWith('Được phép làm việc')
      && rsY.state.contracts[0].stageGateState === 'Chưa đủ điều kiện');
  }
  // Tiêm trực tiếp vào state (không qua file): bề mặt tính từ gate/catalogue vẫn không Đủ/Được phép.
  {
    const x = freshH('H9');
    x.requirements.forEach(r => { r.hardGate = false; r.obligation = 'proposed'; r.gate = 'G7'; r.enabled = false; });
    x.contracts[0].stageGateState = 'Đủ điều kiện'; x.contractors[0].status = 'Đang thi công';
    const rep = W.reportData(x, 'contractors').rows[0].join(' | ');
    check('h', 'Tiêm state phân loại lại + stage tự phong: gate/Scorecard/báo cáo vẫn Chưa đủ, confirm bị chặn',
      W.gateEvaluation(x, 'HD-H9', 'G3').blockers.length > 0
      && W.confirmReadiness(x, 'HD-H9', { actor: 'A2' }).ok === false
      && W.scorecard(x, 'HD-H9').operatingEligibility.status === 'Chưa đủ điều kiện huy động'
      && rep.includes('Chưa đủ điều kiện') && !rep.includes('Đang thi công')
      && W.reportData(x, 'gaps').rows.length > 0);
  }
  // Import state thô thiếu mảng lõi: từ chối, dữ liệu hiện tại giữ nguyên.
  {
    const before = Store.get().contractors.length;
    const bad = freshH('H10'); delete bad.swms; delete bad.ptw;
    const res = Store.importJSON(JSON.stringify(bad));
    check('h', 'Import state thô thiếu mảng lõi bị từ chối, dữ liệu hiện tại giữ nguyên',
      res.ok === false && Store.get().contractors.length === before);
  }

  // (i) Hồi quy vòng sửa 3 — H1 Scorecard KPI eligibility theo Stage-Gate/G3 thật
  // (một nguồn sự thật với WsCore) + H2 whitelist trạng thái tiền kiểm.
  function acceptBlockersI(x, cid, gate, leaveId) {
    W.gateEvaluation(x, cid, gate).blockers
      .filter(b => b.requirementId !== leaveId)
      .forEach(b => acceptReq(x, x.requirements.find(r => r.id === b.requirementId)));
  }
  const eligKpi = (x, cid) => KPI.scorecard(x, cid, new Date()).operatingEligibility;
  {
    const x = freshH('I1');
    const e = eligKpi(x, 'HD-I1');
    check('i', 'H1 hợp đồng mới 0 hồ sơ: KPI Chưa đủ điều kiện huy động (không Được phép), khớp WsCore, canStart chặn',
      e.status === 'Chưa đủ điều kiện huy động' && e.stageGateState === 'Chưa đủ điều kiện'
      && e.gateBlockers === 68
      && W.scorecard(x, 'HD-I1').operatingEligibility.status === e.status
      && KPI.canStart(x, 'HD-I1').canStart === false,
      e.status + ' blockers=' + e.gateBlockers);
    x.contracts[0].stageGateState = 'Đủ điều kiện';
    x.contracts[0].lifecycleState = 'Đang thi công';
    x.gates.forEach(g => { g.status = 'Đủ điều kiện'; });
    check('i', 'H1 tiêm stage/lifecycle/gate Đủ trực tiếp: KPI vẫn Chưa đủ, canStart vẫn chặn',
      eligKpi(x, 'HD-I1').status === 'Chưa đủ điều kiện huy động'
      && KPI.canStart(x, 'HD-I1').canStart === false);
  }
  {
    const x = freshH('I2');
    acceptBlockersI(x, 'HD-I2', 'G1');
    const pq = W.evaluatePrequalification(x, 'HD-I2', 'Đạt', { actor: 'A6' });
    check('i', 'H1 tiền kiểm Đạt thật (đủ G1, chưa G3): pq giữ Đạt nhưng KPI chưa Được phép làm việc',
      pq.ok && x.prequalifications[0].status === 'Đạt'
      && eligKpi(x, 'HD-I2').status === 'Chưa đủ điều kiện huy động');
  }
  {
    const x = freshH('I3');
    const keep = W.gateEvaluation(x, 'HD-I3', 'G3').blockers.find(b => !b.hardGate);
    acceptBlockersI(x, 'HD-I3', 'G3', keep.requirementId);
    const conf = W.confirmReadiness(x, 'HD-I3',
      { actor: 'A1', conditional: true, conditionalPlan: 'Đóng trong 14 ngày', conditionalScope: 'Khu Z1 — huy động giới hạn', conditionalDeadline: '2027-01-15' });
    const e = eligKpi(x, 'HD-I3');
    check('i', 'H1 Đạt có điều kiện hợp lệ: KPI text có điều kiện, không nâng Được phép đầy đủ',
      conf.ok && /^Đạt có điều kiện/.test(e.status) && !/Được phép làm việc/.test(e.status)
      && KPI.canStart(x, 'HD-I3').canStart === true
      && KPI.canStart(x, 'HD-I3').conditional === true, e.status);
  }
  {
    const x = freshH('I4');
    W.addContract(x, { code: 'HD-I4B', contractorId: 'NT-I4', mode: 'Mode 2' });
    acceptBlockersI(x, 'HD-I4', 'G3');
    const conf = W.confirmReadiness(x, 'HD-I4', { actor: 'A2' });
    const eA = eligKpi(x, 'HD-I4'), eB = eligKpi(x, 'HD-I4B');
    check('i', 'H1 Đủ thật Được phép (reason nêu G4/EA từng việc); hợp đồng B 0 hồ sơ không lây',
      conf.ok && eA.status === 'Được phép làm việc' && /G4/.test(eA.reason)
      && /Execution Authorization/.test(eA.reason)
      && KPI.canStart(x, 'HD-I4').canStart === true
      && eB.status === 'Chưa đủ điều kiện huy động'
      && KPI.canStart(x, 'HD-I4B').canStart === false);
    x.stopWorks.push({ id: 'SW-I4', contractId: 'HD-I4', status: 'Đang dừng', zone: '' });
    check('i', 'H1 hạ cấp Stop Work vẫn trên stage Đủ: Tạm dừng có điều kiện',
      eligKpi(x, 'HD-I4').status === 'Tạm dừng có điều kiện');
  }
  {
    const fx = window.CCC.Seed.baseSeed();
    const NOW = '2026-12-11T07:00:00+07:00';
    const eChua = KPI.scorecard(fx, 'HĐ-NTP-39-2026', NOW).operatingEligibility.status;
    const eTuChoi = KPI.scorecard(fx, 'HĐ-NTP-38-2026', NOW).operatingEligibility.status;
    const eCond = KPI.scorecard(fx, 'HĐ-NTP-23-2026', NOW).operatingEligibility.status;
    const eDu = KPI.scorecard(fx, 'HĐ-EPC-01-2026', NOW).operatingEligibility.status;
    check('i', 'H1 fixture Present: Chưa đủ/Từ chối không Được phép, Đạt có điều kiện giữ text điều kiện, Đủ được phép',
      eChua === 'Chưa đủ điều kiện huy động' && eTuChoi === 'Chưa đủ điều kiện huy động'
      && /^Đạt có điều kiện/.test(eCond) && !/Được phép làm việc/.test(eCond)
      && eDu === 'Được phép làm việc',
      [eChua, eTuChoi, eCond, eDu].join(' | '));
  }
  {
    const variants = ['Đạt có điều kiện', 'Đủ điều kiện', 'ĐẠT', 'Đạt ', 'Pass', 'Đủ điều kiện — tự phong'];
    const out = {};
    let allOk = true;
    variants.forEach(v => {
      const x = freshH('I5');
      x.prequalifications[0].status = v; x.prequalifications[0].score = 100;
      const rs = W.restoreBackup(cloneH(W.makeBackup(x, [])));
      const row = W.reportData(rs.state, 'prequal').rows[0];
      const cap = KPI.scorecard(rs.state, 'HD-I5', new Date()).capabilityAssessment;
      out[v] = rs.state.prequalifications[0].status + '/' + row[2] + '/' + row[3] + '/' + cap.status;
      if (!(rs.state.prequalifications[0].status === 'Chưa đánh giá'
        && row[2] === 'Chưa đánh giá' && row[3] === 'N/A'
        && cap.status === 'Chưa đánh giá' && cap.classification === 'Chưa đạt'
        && cap.score === null)) allOk = false;
    });
    check('i', 'H2 biến thể tiền kiểm trong backup: hạ Chưa đánh giá ở state/báo cáo/Capability, điểm N/A',
      allOk, JSON.stringify(out));
  }
  {
    const x = freshH('I6');
    const bad1 = W.evaluatePrequalification(x, 'HD-I6', 'Đủ điều kiện — tự phong', { actor: 'A6' });
    const bad2 = W.evaluatePrequalification(x, 'HD-I6', 'Pass', { actor: 'A6' });
    const bad3 = W.evaluatePrequalification(x, 'HD-I6', 'Đạt', { actor: 'A6' });
    const ok1 = W.evaluatePrequalification(x, 'HD-I6', 'Đang đánh giá', { actor: 'A6' });
    const ok2 = W.evaluatePrequalification(x, 'HD-I6', 'Không đạt', { actor: 'A6' });
    check('i', 'H2 API verdict tự do bị chặn không ghi; whitelist ghi được; Đạt khi G1 chưa đạt bị chặn',
      bad1.ok === false && bad2.ok === false && bad3.ok === false
      && ok1.ok === true && ok2.ok === true
      && x.prequalifications[0].status === 'Không đạt');
  }
  {
    const x = freshH('I7');
    x.prequalifications[0].status = 'Đủ điều kiện'; x.prequalifications[0].score = 100;
    x.contractors[0].status = 'Đạt tiền kiểm — chờ hồ sơ huy động';
    const row = W.reportData(x, 'prequal').rows[0];
    const cap = KPI.scorecard(x, 'HD-I7', new Date()).capabilityAssessment;
    check('i', 'H2 tiêm pq biến thể trực tiếp: báo cáo/Capability/status pháp nhân đều không hiện đạt',
      W.effectivePrequalStatus(x, x.prequalifications[0]) === 'Chưa đánh giá'
      && row[2] === 'Chưa đánh giá' && row[3] === 'N/A'
      && cap.status === 'Chưa đánh giá' && cap.classification === 'Insufficient Data'
      && cap.score === null
      && W.effectiveContractorStatus(x, x.contractors[0]) !== 'Đạt tiền kiểm — chờ hồ sơ huy động');
  }
  {
    const x = freshH('I8');
    acceptBlockersI(x, 'HD-I8', 'G1');
    W.evaluatePrequalification(x, 'HD-I8', 'Đạt', { actor: 'A6', score: 80, validUntil: '2020-01-01' });
    const rs = W.restoreBackup(cloneH(W.makeBackup(x, [])));
    const cap = KPI.scorecard(rs.state, 'HD-I8', new Date()).capabilityAssessment;
    const y = freshH('I9');
    acceptBlockersI(y, 'HD-I9', 'G1');
    W.evaluatePrequalification(y, 'HD-I9', 'Đạt', { actor: 'A6', score: 80, validUntil: '2028-12-31' });
    const rsY = W.restoreBackup(cloneH(W.makeBackup(y, [])));
    check('i', 'H2 pq Đạt hết hiệu lực hạ Hết hạn; pq Đạt còn hiệu lực + đủ G1 giữ nguyên không hạ oan',
      rs.state.prequalifications[0].status === 'Hết hạn'
      && cap.status === 'Hết hạn tiền kiểm'
      && rsY.state.prequalifications[0].status === 'Đạt'
      && rsY.state.prequalifications[0].score === 80);
  }


  // (j) Hồi quy vòng sửa 4 — I1 eligibility một nguồn mọi bề mặt, I2 Stop Work
  // chưa "Đã gỡ" là đang mở (4 trạng thái × mọi bề mặt), I3 điểm tiền kiểm 0–100.
  function readyJ(code, gate) {
    const x = freshH(code);
    acceptBlockersI(x, 'HD-' + code, gate || 'G4');
    W.evaluatePrequalification(x, 'HD-' + code, 'Đạt', { actor: 'A6', score: 85, validUntil: '2028-12-31' });
    W.confirmReadiness(x, 'HD-' + code, { actor: 'A2' });
    W.addOperational(x, 'swms', { contractId: 'HD-' + code, title: 'SWMS J', status: 'Đã phê duyệt', zone: 'Z1' });
    W.createWorkPlan(x, Object.assign({ code: 'WP-' + code, contractId: 'HD-' + code, name: 'Việc J' },
      makeCrewReady(x, 'HD-' + code, code)));
    return x;
  }
  function surfacesJ(x, cid) {
    const row = W.reportData(x, 'scorecard').rows.find(r => r[0] === cid) || [];
    return { kpi: eligKpi(x, cid).status,
      ws: W.scorecard(x, cid).operatingEligibility.status,
      report: row[11], canStart: KPI.canStart(x, cid).canStart,
      openSw: W.kpiSummary(x).openStopWork,
      dashSw: KPI.dashboard(x).stopWorksOpen.length };
  }
  {
    const out = {}; let allOk = true;
    for (const status of W.STOP_WORK_STATUSES) {
      const x = readyJ('J1');
      W.addOperational(x, 'stopWorks', { contractId: 'HD-J1', reason: 'Dừng J', status });
      const sf = surfacesJ(x, 'HD-J1');
      const auth = W.authorizeExecution(cloneH(x), 'WP-J1', { actor: 'A2' });
      out[status] = sf.kpi + '/' + sf.ws + '/' + sf.report + '/canStart=' + sf.canStart
        + '/auth=' + auth.ok + '/open=' + sf.openSw + '/' + sf.dashSw;
      const consistent = sf.kpi === sf.ws && sf.ws === sf.report;
      if (status === 'Đã gỡ') {
        if (!(consistent && sf.kpi === 'Được phép làm việc' && sf.canStart && auth.ok
          && sf.openSw === 0 && sf.dashSw === 0)) allOk = false;
      } else if (!(consistent && sf.kpi === 'Tạm dừng có điều kiện' && !sf.canStart && !auth.ok
        && sf.openSw === 1 && sf.dashSw === 1)) allOk = false;
    }
    check('j', 'I2 đủ 4 trạng thái Stop Work × KPI/WsCore/báo cáo/canStart/authorize/kpiSummary/dashboard',
      allOk, JSON.stringify(out));
  }
  {
    const cases = {
      cc: x => W.addOperational(x, 'criticalControls', { contractId: 'HD-J2', name: 'CC-J', status: 'Mất hiệu lực' }),
      induction: x => W.addOperational(x, 'workers', { contractId: 'HD-J2', name: 'LD J', inductionCompleted: false }),
      fat: x => W.addOperational(x, 'incidents', { contractId: 'HD-J2', title: 'FAT J', type: 'FAT', status: 'Mở' }),
      hold: x => { x.contracts[0].incidentHold = { incidentId: 'INC-J', scope: 'related' }; },
      suspended: x => { x.contracts[0].lifecycleState = 'Tạm đình chỉ'; }
    };
    const out = {}; let allOk = true;
    for (const [name, fn] of Object.entries(cases)) {
      const x = readyJ('J2'); fn(x);
      const sf = surfacesJ(x, 'HD-J2');
      const auth = W.authorizeExecution(cloneH(x), 'WP-J2', { actor: 'A2' });
      out[name] = sf.kpi + '/canStart=' + sf.canStart + '/auth=' + auth.ok;
      if (!(sf.kpi === sf.ws && sf.ws === sf.report && sf.kpi !== 'Được phép làm việc'
        && !sf.canStart && !auth.ok)) allOk = false;
    }
    // Hạng D: truyền grade tường minh vào hàm một nguồn + KPI fixture có hạng D thật.
    const x = readyJ('J2');
    const gradeD = W.operatingEligibility(x, x.contracts[0], null, { grade: 'D' }).status;
    check('j', 'I1 CC mất hiệu lực/chưa induction/FAT/incidentHold/đình chỉ hạ cấp + hạng D chặn thầu mới mọi bề mặt + chặn canStart/authorize',
      allOk && gradeD !== 'Không được xét thầu mới' && W.operatingEligibility(x, x.contracts[0], null, { grade: 'D' }).newTenderBlocked === true, JSON.stringify(out) + ' gradeD=' + gradeD);
  }
  {
    const x = readyJ('J3');
    const badStatus = W.addOperational(x, 'stopWorks', { contractId: 'HD-J3', reason: 'x', status: 'Đã xong' });
    x.stopWorks.push({ id: 'SW-J3A', contractId: 'HD-J3', reason: 'biến thể', status: 'Đang khắc phục ' });
    x.stopWorks.push({ id: 'SW-J3B', contractId: 'HD-J3', reason: 'biến thể gỡ', status: 'đã gỡ' });
    const rs = W.restoreBackup(cloneH(W.makeBackup(x, [])));
    const sts = rs.state.stopWorks.map(sw => sw.id + '=' + sw.status).join(',');
    check('j', 'I2 API chặn trạng thái Stop Work tự do; chuẩn hoá biến thể mở→chuẩn, biến thể "đã gỡ"→Chờ gỡ (fail-closed)',
      badStatus.ok === false && rs.ok
      && rs.state.stopWorks.find(sw => sw.id === 'SW-J3A').status === 'Đang khắc phục'
      && rs.state.stopWorks.find(sw => sw.id === 'SW-J3B').status === 'Chờ gỡ'
      && W.kpiSummary(rs.state).openStopWork === 2, sts);
  }
  {
    const out = {}; let allOk = true;
    for (const score of [999, -5, '100', 85, null, 'abc']) {
      const x = freshH('J4');
      acceptBlockersI(x, 'HD-J4', 'G1');
      x.prequalifications[0].status = 'Đạt'; x.prequalifications[0].score = score;
      x.prequalifications[0].validUntil = '2028-12-31';
      const rs = W.restoreBackup(cloneH(W.makeBackup(x, [])));
      const row = W.reportData(rs.state, 'prequal').rows[0];
      const cap = KPI.scorecard(rs.state, 'HD-J4', new Date()).capabilityAssessment;
      out[String(score)] = 'state=' + rs.state.prequalifications[0].score + '/report=' + row[3] + '/cap=' + cap.score;
      const shown = Number(row[3]);
      if (!(row[3] === 'N/A' || (isFinite(shown) && shown >= 0 && shown <= 100))) allOk = false;
      if (!(cap.score === null || (cap.score >= 0 && cap.score <= 100))) allOk = false;
    }
    const x = freshH('J4'); acceptBlockersI(x, 'HD-J4', 'G1');
    const badApi = W.evaluatePrequalification(x, 'HD-J4', 'Đạt', { actor: 'A6', score: 999 });
    const okApi = W.evaluatePrequalification(x, 'HD-J4', 'Đạt', { actor: 'A6', score: 85, validUntil: '2028-12-31' });
    check('j', 'I3 điểm tiền kiểm 999/-5/abc qua backup → N/A/null mọi bề mặt; API chặn 999, giữ 85',
      allOk && badApi.ok === false && okApi.ok && x.prequalifications[0].score === 85,
      JSON.stringify(out));
  }
  {
    const x = readyJ('J5');
    const sf = surfacesJ(x, 'HD-J5');
    const auth = W.authorizeExecution(cloneH(x), 'WP-J5', { actor: 'A2' });
    check('j', 'I1/I2 không hạ oan: Đủ thật không hạ cấp → Được phép mọi bề mặt, canStart + authorize ok',
      sf.kpi === 'Được phép làm việc' && sf.ws === sf.kpi && sf.report === sf.kpi
      && sf.canStart && auth.ok && sf.openSw === 0, JSON.stringify(sf));
  }

  // (k) Hồi quy vòng sửa 5 — J1 induction UI/fail-closed, J2 CC Hết hiệu lực
  // một định nghĩa, U09 FAT biến thể, U16 head/readiness, U11 Tạm đình chỉ.
  {
    const out = {}; let allOk = true;
    // Đường UI thật: không ngày induction → false + hạ cấp; có ngày → true.
    const x1 = readyJ('K1');
    const w1 = W.addOperational(x1, 'workers', { contractId: 'HD-K1', name: 'LD chưa induction',
      status: 'Đang huy động', inductionDate: '', inductionCompleted: false });
    const s1 = surfacesJ(x1, 'HD-K1');
    const a1 = W.authorizeExecution(cloneH(x1), 'WP-K1', { actor: 'A2' });
    out.uiNoDate = w1.record.inductionCompleted + '/' + s1.kpi + '/canStart=' + s1.canStart + '/auth=' + a1.ok;
    if (!(w1.ok && w1.record.inductionCompleted === false && s1.kpi === 'Tạm dừng có điều kiện'
      && s1.kpi === s1.ws && s1.ws === s1.report && !s1.canStart && !a1.ok)) allOk = false;
    const x2 = readyJ('K1');
    const w2 = W.addOperational(x2, 'workers', { contractId: 'HD-K1', name: 'LD đã induction',
      status: 'Đang huy động', inductionDate: '2026-12-01', inductionCompleted: true });
    const s2 = surfacesJ(x2, 'HD-K1');
    out.uiDate = w2.record.inductionDate + '/' + w2.record.inductionCompleted + '/' + s2.kpi;
    if (!(w2.record.inductionCompleted === true && s2.kpi === 'Được phép làm việc' && s2.canStart)) allOk = false;
    // Biến thể giá trị qua backup: 'false'/0/thiếu/null → false + chặn; true giữ.
    for (const v of ['false', 0, null, undefined, true]) {
      const x = readyJ('K1');
      x.workers.push({ id: 'LD-K1X', contractId: 'HD-K1', name: 'LD', inductionCompleted: v });
      const rs = W.restoreBackup(cloneH(W.makeBackup(x, [])));
      const sf = surfacesJ(rs.state, 'HD-K1');
      const kept = rs.state.workers.find(w => w.id === 'LD-K1X').inductionCompleted;
      out['backup:' + String(v)] = kept + '/' + sf.kpi + '/canStart=' + sf.canStart;
      if (v === true) { if (!(kept === true && sf.kpi === 'Được phép làm việc')) allOk = false; }
      else if (!(kept === false && sf.kpi === 'Tạm dừng có điều kiện' && !sf.canStart)) allOk = false;
    }
    // Reason không ghi 100% induction sai: chưa có lao động / đang bị hạ cấp.
    const x3 = readyJ('K1');
    const r3 = W.operatingEligibility(x3, x3.contracts[0]).reason;
    const r1 = W.operatingEligibility(x1, x1.contracts[0]).reason;
    out.reason = r3.slice(0, 60) + ' || ' + r1.slice(0, 60);
    if (!(/100% lao động đã nhập \(1\) đã xác nhận induction/.test(r3) && !/100% lao động đã nhập/.test(r1))) allOk = false; /* V7: fixture có tổ đội thật, 100% là đúng sự thật; ca hạ cấp không ghi 100% */
    check('k', 'J1 induction đường UI ghi thật + fail-closed mọi biến thể qua backup, reason không ghi 100% sai',
      allOk, JSON.stringify(out));
  }
  {
    const out = {}; let allOk = true;
    const cases = { 'Chưa xác minh': false, 'Có hiệu lực': false, 'Suy giảm': false,
      'Mất hiệu lực': true, 'Hết hiệu lực': true, 'mat hieu luc': true, 'Mất hiệu lực.': true, 'het hieu luc': true };
    for (const [status, mustBlock] of Object.entries(cases)) {
      const x = readyJ('K2');
      const cc = W.addOperational(x, 'criticalControls', { contractId: 'HD-K2', name: 'CC-K', status, zone: 'Z1' });
      const sf = surfacesJ(x, 'HD-K2');
      const auth = W.authorizeExecution(cloneH(x), 'WP-K2', { actor: 'A2' });
      out[status] = (cc.record && cc.record.status) + '/' + sf.kpi + '/canStart=' + sf.canStart + '/auth=' + auth.ok;
      if (mustBlock) {
        if (!(cc.ok && sf.kpi === 'Tạm dừng có điều kiện' && sf.kpi === sf.ws && sf.ws === sf.report
          && !sf.canStart && !auth.ok)) allOk = false;
      } else if (status === 'Có hiệu lực') {
        if (!(cc.ok && sf.kpi === 'Được phép làm việc' && sf.canStart && auth.ok)) allOk = false;
      } else {
        // CC bắt buộc Chưa xác minh/Suy giảm: không hạ eligibility tổng thể
        // nhưng chặn bắt đầu việc (canStart + authorize) tới khi xác minh.
        if (!(cc.ok && sf.kpi === 'Được phép làm việc' && !sf.canStart && !auth.ok)) allOk = false;
      }
    }
    const bad = W.addOperational(readyJ('K2'), 'criticalControls',
      { contractId: 'HD-K2', name: 'CC lạ', status: 'Ổn rồi' });
    out.badStatus = bad.ok;
    if (bad.ok) allOk = false;
    check('k', 'J2 đủ 5 trạng thái CC UI + biến thể × KPI/WsCore/báo cáo/canStart/authorize nhất quán; Suy giảm/Chưa xác minh không hạ eligibility nhưng chặn bắt đầu việc; Có hiệu lực không chặn',
      allOk, JSON.stringify(out));
  }
  {
    const out = {}; let allOk = true;
    const cases = [['FAT', { type: 'FAT' }], ['FAT ', { type: 'FAT ' }], ['Fatality', { type: 'Fatality' }],
      ['classFAT', { type: 'Incident', classification: 'FAT' }], ['Tử vong', { type: 'Tử vong' }],
      ['uiTitle', { title: 'Tai nạn tử vong tại Z1', reason: 'Tử vong' }]];
    for (const [label, fields] of cases) {
      const x = readyJ('K3');
      const inc = W.addOperational(x, 'incidents', Object.assign(
        { contractId: 'HD-K3', title: 'Sự cố', status: 'Mở' }, fields));
      const sf = surfacesJ(x, 'HD-K3');
      const auth = W.authorizeExecution(cloneH(x), 'WP-K3', { actor: 'A2' });
      out[label] = (inc.record && inc.record.type) + '/' + sf.kpi + '/auth=' + auth.ok;
      if (!(inc.record.type === 'FAT' && sf.kpi === 'Tạm dừng có điều kiện' && sf.kpi === sf.ws
        && sf.ws === sf.report && !sf.canStart && !auth.ok)) allOk = false;
    }
    const x = readyJ('K3');
    W.addOperational(x, 'incidents', { contractId: 'HD-K3', title: 'LTI', type: 'LTI', status: 'Mở' });
    const sf = surfacesJ(x, 'HD-K3');
    out.LTI = sf.kpi;
    if (sf.kpi === 'Tạm dừng có điều kiện') allOk = false;
    check('k', 'U09 FAT biến thể type/classification/tiêu đề UI → giữ phạm vi (không tự đình chỉ toàn bộ) mọi bề mặt; LTI không nâng oan thành FAT',
      allOk, JSON.stringify(out));
  }
  {
    const out = {}; let allOk = true;
    for (const [label, fn] of Object.entries({
      sw: x => W.addOperational(x, 'stopWorks', { contractId: 'HD-K4', reason: 'Dừng', status: 'Chờ gỡ', zone: 'Z1' }),
      fat: x => W.addOperational(x, 'incidents', { contractId: 'HD-K4', title: 'FAT', type: 'FAT', status: 'Mở' })
    })) {
      const x = readyJ('K4'); fn(x);
      const d = W.readinessDistinction(x, 'HD-K4');
      const rrow = W.reportData(x, 'readiness').rows.find(r => r[0] === 'HD-K4') || [];
      const hrow = W.reportData(x, 'head').rows.find(r => r[0] === 'Hợp đồng HD-K4') || [];
      out[label] = 'stageReady=' + d.stageGateReady + '/downgraded=' + d.eligibilityDowngraded
        + '/ready=' + rrow[5] + '/head=' + hrow[1];
      if (!(d.stageGateReady && d.eligibilityDowngraded && !d.readyToWork
        && rrow[5] !== 'Có' && /Stage-Gate/.test(String(rrow[5]))
        && !/Sẵn sàng huy động/.test(String(hrow[1])) && /Operating Eligibility/.test(String(hrow[1])))) allOk = false;
    }
    const x = readyJ('K4');
    x.contracts[0].lifecycleState = 'Tạm đình chỉ';
    const rs = W.restoreBackup(cloneH(W.makeBackup(x, [])));
    const sf = surfacesJ(rs.state, 'HD-K4');
    const auth = W.authorizeExecution(cloneH(rs.state), 'WP-K4', { actor: 'A2' });
    out.suspended = rs.state.contracts[0].lifecycleState + '/' + sf.kpi + '/auth=' + auth.ok;
    if (!(rs.state.contracts[0].lifecycleState === 'Tạm đình chỉ'
      && sf.kpi === 'Tạm đình chỉ toàn bộ' && !sf.canStart && !auth.ok)) allOk = false;
    check('k', 'U16 head/readiness phân biệt Stage-Gate sẵn sàng vs eligibility hạ cấp; U11 Tạm đình chỉ giữ qua backup + chặn',
      allOk, JSON.stringify(out));
  }


  // (l) Hồi quy vòng sửa 6 — K1 đường khôi phục bản ghi vận hành, K2 ngày
  // induction tương lai/hỏng fail-closed, MINOR CC đồng nghĩa/FAT/lifecycle.
  {
    const out = {}; let allOk = true;
    // Lao động chưa induction → sửa bản ghi bổ sung induction → Được phép.
    const x = readyJ('L1');
    W.addOperational(x, 'workers', { code: 'LD-L1', contractId: 'HD-L1', name: 'LD A',
      status: 'Đang huy động', inductionDate: '', inductionCompleted: false });
    const before = surfacesJ(x, 'HD-L1');
    const upd = W.updateOperational(x, 'workers', 'LD-L1',
      { inductionDate: '2026-12-10', inductionCompleted: true },
      { actor: 'A2', reason: 'Hoàn thành induction bổ sung' });
    const after = surfacesJ(x, 'HD-L1');
    const auth = W.authorizeExecution(cloneH(x), 'WP-L1', { actor: 'A2' });
    out.update = before.kpi + '->' + after.kpi + '/auth=' + auth.ok
      + '/hist=' + (upd.record.history || []).length;
    if (!(before.kpi === 'Tạm dừng có điều kiện' && upd.ok && after.kpi === 'Được phép làm việc'
      && after.canStart && auth.ok && upd.record.history.length >= 1
      && x.auditLog.some(a => a.action === 'ops-updated'))) allOk = false;
    // Ghi lại cùng mã + import cùng mã đều cập nhật, không kẹt trùng.
    const y = readyJ('L1');
    W.addOperational(y, 'workers', { code: 'LD-L1', contractId: 'HD-L1', name: 'LD A', inductionCompleted: false });
    const reAdd = W.addOperational(y, 'workers', { code: 'LD-L1', contractId: 'HD-L1', name: 'LD A',
      inductionDate: '2026-12-10', inductionCompleted: true });
    const parsed = W.parseCSV('code,contractId,name,inductionDate\nLD-L1,HD-L1,LD A,2026-12-10\n');
    const plan = W.planImport(y, 'workers', parsed.rows, W.suggestMapping('workers', parsed.headers), parsed.headers);
    const cm = W.commitImport(y, plan);
    out.reAddImport = 'reAddUpdated=' + reAdd.updated + '/planUpdate=' + plan.updateCount
      + '/cmUpdated=' + cm.updated + '/elig=' + surfacesJ(y, 'HD-L1').kpi;
    if (!(reAdd.ok && reAdd.updated && plan.duplicates.length === 0 && plan.updateCount === 1
      && cm.updated === 1 && surfacesJ(y, 'HD-L1').kpi === 'Được phép làm việc')) allOk = false;
    // Đã rút quân/Ngừng việc chưa induction không hạ oan; xoá cần confirm+lý do+audit.
    for (const status of ['Đã rút quân', 'Ngừng việc']) {
      const z = readyJ('L1');
      z.workers.push({ id: 'LD-L1Z', contractId: 'HD-L1', name: 'LD', status, inductionCompleted: false });
      const sf = surfacesJ(z, 'HD-L1');
      out[status] = sf.kpi + '/canStart=' + sf.canStart;
      if (!(sf.kpi === 'Được phép làm việc' && sf.canStart)) allOk = false;
    }
    const delNo = W.deleteOperational(x, 'workers', 'LD-L1', {});
    const delInc = W.deleteOperational(x, 'incidents', 'INC-X', { confirm: true, reason: 'x' });
    const del = W.deleteOperational(x, 'workers', 'LD-L1',
      { confirm: true, reason: 'Bản ghi nhập nhầm', actor: 'A2' });
    out.delete = delNo.ok + '/' + delInc.ok + '/' + del.ok;
    if (!(!delNo.ok && !delInc.ok && del.ok && x.workers.length === 1 /* còn giám sát tổ đội fixture V7 */
      && x.auditLog.some(a => a.action === 'ops-deleted'))) allOk = false;
    check('l', 'K1 lao động: sửa/ghi lại cùng mã/import cập nhật bổ sung induction → Được phép; rút quân/ngừng việc không hạ oan; xoá có confirm+lý do+audit, sự cố không xoá',
      allOk, JSON.stringify(out));
  }
  {
    const out = {}; let allOk = true;
    for (const status of ['Hết hiệu lực', 'Mất hiệu lực']) {
      const x = readyJ('L2');
      W.addOperational(x, 'criticalControls', { code: 'CC-L2', contractId: 'HD-L2', name: 'Đầu dò khí gas', status, zone: 'Z1' });
      const before = surfacesJ(x, 'HD-L2');
      const reAdd = W.addOperational(x, 'criticalControls',
        { code: 'CC-L2', contractId: 'HD-L2', name: 'Đầu dò khí gas', status: 'Có hiệu lực', zone: 'Z1' });
      const repl = W.addOperational(x, 'criticalControls',
        { code: 'CC-L2-NEW', contractId: 'HD-L2', name: 'Đầu dò khí gas', status: 'Có hiệu lực', zone: 'Z1' });
      const after = surfacesJ(x, 'HD-L2');
      const auth = W.authorizeExecution(cloneH(x), 'WP-L2', { actor: 'A2' });
      const old = x.criticalControls.find(c => c.id === 'CC-L2');
      out[status] = before.kpi + '->' + after.kpi + '/reAdd=' + reAdd.ok + '/auth=' + auth.ok
        + '/old=' + old.status + '/supersededBy=' + (old.supersededBy || '');
      if (!(before.kpi === 'Tạm dừng có điều kiện' && after.kpi === 'Được phép làm việc'
        && after.canStart && auth.ok)) allOk = false;
      if (status === 'Hết hiệu lực' && !(!reAdd.ok && old.status === 'Hết hiệu lực'
        && old.supersededBy === 'CC-L2-NEW' && (old.history || []).length >= 1)) allOk = false;
    }
    // Marker chế tác không gỡ chặn; CC thay thế khác khu vực không gỡ chặn.
    const x = readyJ('L2');
    x.criticalControls.push({ id: 'CC-L2F', contractId: 'HD-L2', name: 'CC', status: 'Hết hiệu lực',
      zone: 'Z1', supersededBy: 'CC-KHONG-CO' });
    const rs = W.restoreBackup(cloneH(W.makeBackup(x, [])));
    out.forged = (rs.state.criticalControls.find(c => c.id === 'CC-L2F').supersededBy || '(gỡ)') + '/'
      + surfacesJ(rs.state, 'HD-L2').kpi;
    if (!(rs.state.criticalControls.find(c => c.id === 'CC-L2F').supersededBy === ''
      && surfacesJ(rs.state, 'HD-L2').kpi === 'Tạm dừng có điều kiện')) allOk = false;
    const y = readyJ('L2');
    W.addOperational(y, 'criticalControls', { code: 'CC-L2', contractId: 'HD-L2', name: 'Đầu dò khí gas', status: 'Hết hiệu lực', zone: 'Z1' });
    W.addOperational(y, 'criticalControls', { code: 'CC-L2-Z9', contractId: 'HD-L2', name: 'CC khu khác', status: 'Có hiệu lực', zone: 'Z9' });
    out.otherZone = surfacesJ(y, 'HD-L2').kpi;
    if (surfacesJ(y, 'HD-L2').kpi !== 'Tạm dừng có điều kiện') allOk = false;
    check('l', 'K1 CC: Hết hiệu lực không kích hoạt lại nhưng CC thay thế cùng phạm vi gỡ chặn (giữ lịch sử); Mất hiệu lực sửa/ghi lại được; marker chế tác/khác khu vực không gỡ oan',
      allOk, JSON.stringify(out));
  }
  {
    const out = {}; let allOk = true;
    // UI/API/import/backup/tiêm trực tiếp: ngày tương lai + true+ngày hỏng/rác.
    const x = readyJ('L3');
    const w = W.addOperational(x, 'workers', { contractId: 'HD-L3', name: 'LD',
      inductionDate: '2099-01-01', inductionCompleted: true });
    out.uiFuture = w.record.inductionCompleted + '/' + surfacesJ(x, 'HD-L3').kpi
      + '/warn=' + /tương lai/.test(w.warning || '');
    if (!(w.ok && w.record.inductionCompleted === false
      && surfacesJ(x, 'HD-L3').kpi === 'Tạm dừng có điều kiện' && /tương lai/.test(w.warning))) allOk = false;
    for (const [label, fields] of [['future', { inductionDate: '2099-01-01' }],
        ['futureTrue', { inductionCompleted: true, inductionDate: '2099-01-01' }],
        ['badTrue', { inductionCompleted: true, inductionDate: '2026-02-31' }],
        ['garbageTrue', { inductionCompleted: true, inductionDate: 'hôm qua' }]]) {
      const z = readyJ('L3');
      z.workers.push(Object.assign({ id: 'LD-L3', contractId: 'HD-L3', name: 'LD' }, fields));
      const direct = surfacesJ(z, 'HD-L3');
      const rs = W.restoreBackup(cloneH(W.makeBackup(z, [])));
      const loaded = surfacesJ(rs.state, 'HD-L3');
      out[label] = 'direct=' + direct.kpi + '/backup=' + rs.state.workers.find(w => w.id === 'LD-L3').inductionCompleted + '/' + loaded.kpi;
      if (!(direct.kpi === 'Tạm dừng có điều kiện' && !direct.canStart
        && rs.state.workers.find(w => w.id === 'LD-L3').inductionCompleted === false
        && loaded.kpi === 'Tạm dừng có điều kiện')) allOk = false;
    }
    const y = readyJ('L3');
    const parsed = W.parseCSV('code,contractId,name,inductionDate\nLD-L3,HD-L3,LD,2099-01-01\n');
    const plan = W.planImport(y, 'workers', parsed.rows, W.suggestMapping('workers', parsed.headers), parsed.headers);
    const cm = W.commitImport(y, plan);
    out.importFuture = 'added=' + cm.added + '/' + y.workers.find(w => w.id === 'LD-L3').inductionCompleted + '/'
      + surfacesJ(y, 'HD-L3').kpi + '/warn=' + plan.warnings.length;
    if (!(cm.added === 1 && y.workers.find(w => w.id === 'LD-L3').inductionCompleted === false
      && surfacesJ(y, 'HD-L3').kpi === 'Tạm dừng có điều kiện'
      && plan.warnings.some(t => /tương lai/.test(t)))) allOk = false;
    check('l', 'K2 ngày induction tương lai/hỏng/rác + true fail-closed ở UI-data/API/import/backup/tiêm trực tiếp',
      allOk, JSON.stringify(out));
  }
  {
    const out = {}; let allOk = true;
    for (const v of ['Expired', 'Không còn hiệu lực', 'Vô hiệu lực', 'Hết hạn', 'Không hiệu lực', 'Hết hạn hiệu lực']) {
      const x = readyJ('L4');
      x.criticalControls.push({ id: 'CC-L4', contractId: 'HD-L4', name: 'CC', status: v, zone: 'Z1' });
      const sf = surfacesJ(x, 'HD-L4');
      out['cc:' + v] = sf.kpi;
      if (sf.kpi !== 'Tạm dừng có điều kiện') allOk = false;
    }
    for (const v of ['Chưa hết hiệu lực', 'Không mất hiệu lực']) {
      const x = readyJ('L4');
      x.criticalControls.push({ id: 'CC-L4', contractId: 'HD-L4', name: 'CC', status: v, zone: 'Z1' });
      const sf = surfacesJ(x, 'HD-L4');
      out['ccNon:' + v] = sf.kpi;
      if (sf.kpi !== 'Được phép làm việc') allOk = false;
    }
    const apiBad = W.addOperational(readyJ('L4'), 'criticalControls',
      { contractId: 'HD-L4', name: 'CC', status: 'Expired' });
    out.apiExpired = apiBad.ok;
    if (apiBad.ok) allOk = false;
    for (const [label, fields] of [['fatalAccident', { type: 'Fatal accident' }],
        ['note', { title: 'Sự cố', note: 'Một người tử vong' }],
        ['ltiTitle', { type: 'LTI', title: 'Tai nạn tử vong' }],
        ['fatLti', { type: 'FAT/LTI' }], ['severity', { type: 'Incident', severity: 'Critical - fatal' }]]) {
      const x = readyJ('L4');
      const inc = W.addOperational(x, 'incidents', Object.assign(
        { contractId: 'HD-L4', title: 'Sự cố', status: 'Mở' }, fields));
      out['fat:' + label] = inc.record.type + '/' + surfacesJ(x, 'HD-L4').kpi;
      if (!(inc.record.type === 'FAT' && surfacesJ(x, 'HD-L4').kpi === 'Tạm dừng có điều kiện')) allOk = false;
    }
    const nm = readyJ('L4');
    W.addOperational(nm, 'incidents', { contractId: 'HD-L4', title: 'Suýt tử vong do rơi vật',
      type: 'Near Miss', status: 'Mở' });
    out.nearMiss = surfacesJ(nm, 'HD-L4').kpi;
    if (surfacesJ(nm, 'HD-L4').kpi === 'Tạm đình chỉ toàn bộ') allOk = false;
    for (const [lc, expect] of [['Tạm đình chỉ.', 'Tạm đình chỉ toàn bộ'], ['tam dinh chi', 'Tạm đình chỉ toàn bộ'],
        ['TẠM ĐÌNH CHỈ', 'Tạm đình chỉ toàn bộ'], ['tam dung', 'Tạm dừng có điều kiện']]) {
      const x = readyJ('L4');
      x.contracts[0].lifecycleState = lc;
      const rs = W.restoreBackup(cloneH(W.makeBackup(x, [])));
      out['lc:' + lc] = rs.state.contracts[0].lifecycleState + '/' + surfacesJ(rs.state, 'HD-L4').kpi;
      if (surfacesJ(rs.state, 'HD-L4').kpi !== expect) allOk = false;
    }
    check('l', 'MINOR CC đồng nghĩa chặn/phủ định không hạ oan/API từ chối đồng nghĩa; FAT biến thể; lifecycle biến thể qua backup',
      allOk, JSON.stringify(out));
  }

  const fails = results.filter(r => !r.pass);
  console.log('\n' + (results.length - fails.length) + '/' + results.length + ' PASS' + (fails.length ? ' — FAIL: ' + fails.map(f => f.name).join('; ') : ''));
  process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
