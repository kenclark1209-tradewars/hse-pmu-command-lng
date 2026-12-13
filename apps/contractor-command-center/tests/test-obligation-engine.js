// Test Requirement & Obligation Engine (V7 Giai đoạn 1, phần B).
// Chạy: node tests/test-obligation-engine.js (không dep, không chạy code luồng A).
// Chỉ nạp 2 module mới; mã DR đọc từ register-catalogue.js dạng TEXT (regex),
// không eval/execute catalogue — kiểm chứng liên kết DR không nhân bản 127 mục.
'use strict';
const fs = require('fs');
const path = require('path');

const Library = require(path.join(__dirname, '..', 'js', 'obligation-library.js'));
const Engine = require(path.join(__dirname, '..', 'js', 'obligation-engine.js'));

let pass = 0, fail = 0;
function check(name, cond, detail) {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + (detail ? ' — ' + detail : '')); }
}
function eq(name, a, b) { check(name, a === b, 'got ' + JSON.stringify(a) + ' want ' + JSON.stringify(b)); }

// ---------- 1. Thư viện + liên kết DR ----------
const catalogueText = fs.readFileSync(path.join(__dirname, '..', 'js', 'register-catalogue.js'), 'utf8');
const registerCodes = [...new Set(catalogueText.match(/DR-\d\d-\d\d/g) || [])];
eq('Document Register có đúng 127 mã DR', registerCodes.length, 127);
eq('Thư viện có đúng 59 tài liệu', Library.documents.length, 59);
check('Số nghĩa vụ thực chất (>=80)', Library.obligations.length >= 80, 'got ' + Library.obligations.length);
const v = Engine.validateLibrary(Library, registerCodes);
check('validateLibrary ok (mọi DR link tồn tại trong 127 mục)', v.ok, v.errors.join('; '));
eq('Không cảnh báo PENDING thiếu pendingRef', v.warnings.length, 0);

const cov = Engine.coverage(Library);
eq('Truy vết 58/59 tài liệu (Phase 1.1-C: LNG-0305 có OBL-GOV-13)', cov.documentsTraced, 58);
eq('Chưa truy vết đúng LNG-0170 (bối cảnh camp, không nghĩa vụ vận hành)', cov.documentsUntraced.sort().join(','), 'LNG-0170');
check('Có tài liệu truy vết tới điều khoản kiểm chứng', cov.documentsClauseVerified >= 10, 'got ' + cov.documentsClauseVerified);
check('Liên kết DR phân biệt >=60 mã (tái sử dụng, không nhân bản)', cov.drLinksDistinct >= 60, 'got ' + cov.drLinksDistinct);
check('Có nghĩa vụ PENDING APPROVAL giữ cờ', cov.authorityPending > 0, 'got ' + cov.authorityPending);
['LAW', 'CONTRACT', 'PROJECT STANDARD', 'PROPOSED'].forEach(c =>
  check('Có phân loại ' + c, (cov.byClassification[c] || 0) > 0));
// Không bịa trang: trang chỉ ghi khi mục lục tài liệu ghi số trang (Phase 1.1-C),
// còn lại ghi rõ chưa xác định trang.
check('Mọi nghĩa vụ ghi rõ tình trạng trang (không bịa số trang)',
  Library.obligations.every(o => o.source.page === 'chưa xác định trang' || /^tr\./.test(o.source.page)));
check('Có nghĩa vụ truy vết tới trang mục lục (Phase 1.1-C)',
  Library.obligations.filter(o => /^tr\./.test(o.source.page)).length >= 25);
// Vertical slice domains đều có nghĩa vụ
['Tiền kiểm & trao thầu', 'Huy động & readiness', 'Induction & năng lực', 'SWMS/JSA/START',
 'PTW & SIMOPS', 'Critical Control & kiểm tra', 'Sự cố & ứng cứu', 'An ninh & ra vào',
 'Thiết bị & dụng cụ'].forEach(d => check('Domain vertical slice: ' + d, (cov.byDomain[d] || 0) >= 5));

// ---------- 2. Sinh nhiệm vụ theo điều kiện áp dụng ----------
const NOW = '2026-12-13T07:00:00+07:00';
const ctx = {
  project: { id: 'PRJ', phase: 'construction', constructionStart: '2026-12-01', commissioningStart: '2027-06-01' },
  contracts: [{
    id: 'CT-01', contractorId: 'NT-01', phase: 'construction', scope: 'direct',
    tenderDate: '2026-10-01', awardDate: '2026-11-01', mobilizationDate: '2026-12-01',
    workTypes: ['hot-work', 'confined-space'], riskLevel: 'high'
  }],
  workers: [
    { id: 'W-01', contractId: 'CT-01', contractorId: 'NT-01', startDate: '2026-12-10', roles: ['permit-receiver', 'driver'] },
    { id: 'W-02', contractId: 'CT-01', contractorId: 'NT-01', startDate: '2026-12-10', roles: ['worker'] }
  ],
  equipment: [
    { id: 'EQ-01', contractId: 'CT-01', contractorId: 'NT-01', arrivalDate: '2026-12-05', equipmentType: 'crane' },
    { id: 'EQ-02', contractId: 'CT-01', contractorId: 'NT-01', arrivalDate: '2026-12-05', equipmentType: 'hand-tool' }
  ],
  workPackages: [
    { id: 'WP-HOT', contractId: 'CT-01', contractorId: 'NT-01', plannedStart: '2026-12-20', workTypes: ['hot-work'], riskLevel: 'high' },
    { id: 'WP-OFFICE', contractId: 'CT-01', contractorId: 'NT-01', plannedStart: '2026-12-20', workTypes: ['office'], riskLevel: 'low' }
  ],
  events: []
};
const gen1 = Engine.generateTasks(Library, ctx, { now: NOW, horizonDays: 30 });
const tasks = gen1.created;
check('Sinh được nhiệm vụ từ thư viện', tasks.length > 50, 'got ' + tasks.length);
const byObl = id => tasks.filter(t => t.obligationId === id);

eq('Induction sinh cho cả 2 lao động', byObl('OBL-IND-01').length, 2);
eq('Thẻ uỷ quyền chỉ sinh cho worker có vai trò (W-01)', byObl('OBL-IND-06').map(t => t.subjectId).join(','), 'W-01');
eq('PTW receiver chỉ sinh cho W-01', byObl('OBL-PTW-02').map(t => t.subjectId).join(','), 'W-01');
eq('Thiết bị nâng chỉ sinh cho cẩu EQ-01', byObl('OBL-EQ-06').map(t => t.subjectId).join(','), 'EQ-01');
eq('Thẻ dụng cụ quý chỉ sinh cho EQ-02', byObl('OBL-EQ-05').filter(t => t.subjectId === 'EQ-02').length >= 1, true);
check('PTW bắt buộc sinh cho việc nóng, không sinh cho việc văn phòng',
  byObl('OBL-PTW-01').some(t => t.subjectId === 'WP-HOT') && !byObl('OBL-PTW-01').some(t => t.subjectId === 'WP-OFFICE'));
check('SWMS sinh cho mọi gói việc (kể cả văn phòng — SWMS mọi công việc)',
  byObl('OBL-SWMS-01').length === 2);
const swmsHot = byObl('OBL-SWMS-01').find(t => t.subjectId === 'WP-HOT');
eq('SWMS hạn nộp = plannedStart - 7 ngày', swmsHot.dueAt.slice(0, 10), '2026-12-13');
const mob01 = byObl('OBL-MOB-01')[0];
eq('Kế hoạch HSSE hạn = awardDate + 30 ngày', mob01.dueAt.slice(0, 10), '2026-12-01');
check('Nhiệm vụ mang drLinks liên kết Register', swmsHot.drLinks.includes('DR-10-01'));
check('Nhiệm vụ PTW phân cấp giữ cờ authorityPending + P2',
  byObl('OBL-PTW-01')[0].authorityPending === true && byObl('OBL-PTW-01')[0].pendingRef === 'P2');

// ---------- 3. Không sinh trùng (idempotent) ----------
const gen2 = Engine.generateTasks(Library, ctx, { now: NOW, horizonDays: 30, existingTasks: tasks });
eq('Sinh lại với existingTasks không tạo trùng', gen2.created.length, 0);
check('skippedExisting đếm đúng số đã có', gen2.skippedExisting >= tasks.length, 'got ' + gen2.skippedExisting);
const ids = tasks.map(t => t.id);
eq('Mọi task id duy nhất', new Set(ids).size, ids.length);

// ---------- 4. Định kỳ ----------
const weekly = byObl('OBL-INS-02'); // kiểm tra tuần, project, từ constructionStart 01/12
check('Kiểm tra tuần sinh nhiều kỳ trong horizon', weekly.length >= 4, 'got ' + weekly.length);
const dues = weekly.map(t => t.dueAt).sort();
check('Kỳ định kỳ cách nhau 7 ngày', (Date.parse(dues[1]) - Date.parse(dues[0])) === 7 * 86400000);
check('Không sinh toàn bộ lịch sử quá khứ (kỳ đầu gần now)',
  Date.parse(dues[0]) >= Date.parse('2026-11-24'));
const daily = byObl('OBL-INS-01');
check('Kiểm tra hằng ngày sinh theo ngày, có trần chống vô hạn', daily.length > 10 && daily.length <= 120, 'got ' + daily.length);

// ---------- 5. Sự kiện kích hoạt ----------
const ctxEv = JSON.parse(JSON.stringify(ctx));
ctxEv.events = [
  { id: 'EV-INC-1', type: 'MAJOR_INCIDENT', occurredAt: '2026-12-13T08:00:00+07:00' },
  { id: 'EV-PTW-1', type: 'PTW_REQUESTED', occurredAt: '2026-12-13T09:00:00+07:00', subjectId: 'WP-HOT', contractId: 'CT-01' },
  { id: 'EV-EXP-1', type: 'DOCUMENT_EXPIRY', occurredAt: '2027-01-15T00:00:00+07:00', subjectId: 'W-01' }
];
const genEv = Engine.generateTasks(Library, ctxEv, { now: NOW, horizonDays: 30, existingTasks: tasks });
const evTasks = genEv.created;
const inf = evTasks.find(t => t.obligationId === 'OBL-INC-03');
check('Sự cố lớn sinh nhiệm vụ INF', !!inf);
eq('INF hạn = sự cố + 4 giờ', inf && inf.dueAt, '2026-12-13T05:00:00.000Z'); // 08:00+07 +4h = 12:00+07
const inv20 = evTasks.find(t => t.obligationId === 'OBL-INC-05');
eq('Điều tra cuối hạn = sự cố + 20 ngày', inv20 && inv20.dueAt.slice(0, 10), '2027-01-02');
check('PTW_REQUESTED gắn WP-HOT chỉ sinh cho WP-HOT (không sinh WP-OFFICE)',
  evTasks.filter(t => t.obligationId === 'OBL-PTW-04').every(t => t.subjectId === 'WP-HOT') &&
  evTasks.some(t => t.obligationId === 'OBL-PTW-04'));
check('DOCUMENT_EXPIRY gắn W-01 chỉ sinh nhiệm vụ hết hạn cho W-01',
  evTasks.filter(t => t.obligationId === 'OBL-IND-08').map(t => t.subjectId).join(',') === 'W-01');
const genEv2 = Engine.generateTasks(Library, ctxEv, { now: NOW, horizonDays: 30, existingTasks: tasks.concat(evTasks) });
eq('Sự kiện sinh lại không trùng', genEv2.created.length, 0);

// ---------- 6. Quá hạn / escalation / chặn ----------
const all = tasks.concat(evTasks);
const indW1 = all.find(t => t.obligationId === 'OBL-IND-01' && t.subjectId === 'W-01');
eq('Induction W-01 quá hạn tại 13/12 (start 10/12)', Engine.taskStatus(indW1, NOW), 'OVERDUE');
check('overdueDays >= 2', Engine.overdueDays(indW1, NOW) >= 2, 'got ' + Engine.overdueDays(indW1, NOW));
const escEarly = Engine.escalationLevel(indW1, '2026-12-10T12:00:00+07:00');
check('Escalation CRITICAL kích hoạt ngay khi quá hạn (E2)', escEarly && escEarly.level === 'E2', JSON.stringify(escEarly));
const escNow = Engine.escalationLevel(indW1, NOW);
check('Quá hạn 3 ngày escalation đã ở E3', escNow && escNow.level === 'E3', JSON.stringify(escNow));
const escLater = Engine.escalationLevel(indW1, '2026-12-20T07:00:00+07:00');
check('Escalation leo thang E3 sau 1 ngày quá hạn (CRITICAL)', escLater && escLater.level === 'E3', JSON.stringify(escLater));
const blockAccess = Engine.blockingFor(all, 'SITE_ACCESS', NOW);
check('Chưa induction chặn SITE_ACCESS', blockAccess.some(t => t.id === indW1.id));
const blockPtwStrict = Engine.blockingFor(all, 'PTW_ISSUE', NOW, { strictGate: true });
check('strictGate: SWMS chưa xác minh chặn PTW_ISSUE ngay cả chưa tới hạn',
  blockPtwStrict.some(t => t.obligationId === 'OBL-SWMS-01'));
const future = all.find(t => t.obligationId === 'OBL-GOV-05');
check('Nhiệm vụ chưa tới hạn không chặn ở chế độ thường',
  !Engine.blockingFor([future], 'PTW_ISSUE', NOW).length || future.dueAt <= NOW);

// ---------- 7. Vòng đời bằng chứng → xác minh ----------
const t1 = JSON.parse(JSON.stringify(indW1));
eq('Nộp bằng chứng thiếu ref bị chặn', Engine.submitEvidence(t1, {}, 'NT-01/HSE').ok, false);
eq("Nộp bằng chứng ref 'x' không có cấu trúc bị chặn (chuẩn P0)",
  Engine.submitEvidence(t1, { ref: 'x' }, 'NT-01/HSE').code, 'EVIDENCE_UNSTRUCTURED');
check('Xác minh đạt bị chặn khi bằng chứng đã nộp không có cấu trúc',
  Engine.verifyTask({ state: 'SUBMITTED', evidence: { ref: 'x', submittedBy: 'NT-01/HSE' }, history: [] },
    'approve', 'A9', NOW).code === 'EVIDENCE_UNSTRUCTURED');
check('Nộp bằng chứng ok', Engine.submitEvidence(t1, { ref: 'BB-INDUCTION-W01-001', drCode: 'DR-07-01' }, 'NT-01/HSE', NOW).ok);
eq('Trạng thái SUBMITTED sau nộp', Engine.taskStatus(t1, NOW), 'SUBMITTED');
eq('Tự xác minh bị cấm (tách người nộp/xác minh)',
  Engine.verifyTask(t1, 'approve', 'NT-01/HSE', NOW).code, 'SELF_VERIFY_FORBIDDEN');
check('Người khác xác minh approve ok', Engine.verifyTask(t1, 'approve', 'A9', NOW).ok);
eq('Trạng thái VERIFIED', Engine.taskStatus(t1, NOW), 'VERIFIED');
check('Đã VERIFIED thì không còn chặn SITE_ACCESS',
  !Engine.blockingFor([t1], 'SITE_ACCESS', NOW, { strictGate: true }).length);
const t2 = JSON.parse(JSON.stringify(all.find(t => t.obligationId === 'OBL-PTW-01')));
Engine.submitEvidence(t2, { ref: 'ptw-001' }, 'GS-NT', NOW);
check('Verify reject ok', Engine.verifyTask(t2, 'reject', 'B1', NOW, 'Thiếu thử khí').ok);
eq('REJECTED quay về hàng chờ xử lý (không VERIFIED)', t2.state, 'REJECTED');
check('Reopen sau reject ok', Engine.reopenTask(t2, 'GS-NT', NOW, 'Bổ sung thử khí').ok);
const t3 = JSON.parse(JSON.stringify(evTasks.find(t => t.obligationId === 'OBL-PTW-03')));
Engine.submitEvidence(t3, { ref: 'ptw-decision-1' }, 'B1', NOW);
Engine.verifyTask(t3, 'approve', 'A4', NOW);
check('Xác minh nhiệm vụ PENDING ghi rõ verificationAuthority PENDING APPROVAL (P2)',
  /PENDING APPROVAL \(P2\)/.test(t3.verificationAuthority || ''), t3.verificationAuthority);

// ---------- 8. Tổng hợp Daily Command Center / Contractor 360 ----------
const sum = Engine.summarize(all, NOW);
eq('summarize total khớp', sum.total, all.length);
check('summarize có overdue + blockingNow', sum.overdueTaskIds.length > 0 && sum.blockingNow.length > 0);
check('summarize đếm authorityPendingOpen > 0', sum.authorityPendingOpen > 0);
const c360 = Engine.contractor360(all, { contractId: 'CT-01' }, NOW);
check('Contractor 360 lọc theo hợp đồng', c360.total > 0 && c360.tasks.every(t => !t.contractId || t.contractId === 'CT-01'));
check('Contractor 360 có escalations quá hạn', c360.escalations.length > 0);

// ---------- 9. Thiếu anchor không crash, báo rõ ----------
const ctxNoAnchor = { contracts: [{ id: 'CT-X', phase: 'construction' }], workers: [], equipment: [], workPackages: [], events: [] };
const genNA = Engine.generateTasks(Library, ctxNoAnchor, { now: NOW });
check('Thiếu anchor: không crash, skippedNoAnchor ghi rõ', genNA.skippedNoAnchor.length > 0);

console.log('\n=== ' + pass + ' PASS / ' + fail + ' FAIL ===');
process.exit(fail ? 1 : 0);
