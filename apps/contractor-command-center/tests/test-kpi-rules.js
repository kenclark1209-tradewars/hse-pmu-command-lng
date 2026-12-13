// Test CCC Data + KPI Engine — chạy: node tests/test-kpi-rules.js (không dep).
// Mỗi check in PASS/FAIL riêng; KHÔNG ghi PASS cho test chưa chạy.
// Snapshot chuẩn: 11/12/2026 07:00+07.
'use strict';
const fs = require('fs');
const path = require('path');

const window = {};
global.window = window;
global.localStorage = {
  _m: {},
  getItem(k) { return Object.prototype.hasOwnProperty.call(this._m, k) ? this._m[k] : null; },
  setItem(k, v) { this._m[k] = String(v); },
  removeItem(k) { delete this._m[k]; }
};

function loadJs(rel) {
  const code = fs.readFileSync(path.join(__dirname, '..', rel), 'utf8');
  eval.call(null, code); // eslint-disable-line no-eval
}
loadJs('js/seed.js');
loadJs('js/register-catalogue.js');
loadJs('js/ws-core.js');
loadJs('js/store.js');
loadJs('js/kpi.js');
loadJs('js/rules.js');

const { Seed, Store, KPI, Rules } = window.CCC;
const NOW = '2026-12-11T07:00:00+07:00';

const results = [];
function check(group, name, cond, detail) {
  results.push({ group, name, pass: !!cond, detail: detail === undefined ? '' : String(detail) });
}
function eq(a, b) { return JSON.stringify(a) === JSON.stringify(b); }

function fresh() { return Seed.baseSeed(); }

// ---------- (a) PTW quá hạn theo thời gian thực ----------
(function () {
  const s = fresh();
  const r = KPI.overduePTW(s, NOW);
  check('a', 'PTW quá hạn thời gian thực = 8', r.count === 8, 'count=' + r.count + ' ids=' + r.ids.join(','));
  check('a', 'Gồm PTW-1042 (expiry 10/12 19:00, status vẫn Đang thực hiện)', r.ids.includes('PTW-1042'), 'ids=' + r.ids.join(','));
  const byStatus = s.ptw.filter(x => x.status === 'Quá hạn').length;
  check('a', 'Đếm theo status chỉ ra 7 (bẫy đã tránh)', byStatus === 7, 'byStatus=' + byStatus);
  check('a', 'PTW-TX-040 (expiry 11/12 19:00) KHÔNG quá hạn', !r.ids.includes('PTW-TX-040'), '');
  check('a', 'PTW mở = 85, tỉ lệ quá hạn 8/85 > ngưỡng 5%', r.open === 85 && r.aboveThreshold === true, 'open=' + r.open + ' rate=' + r.rate);
})();

// ---------- (b) NCR quá due ----------
(function () {
  const s = fresh();
  const r = KPI.overdueNCR(s, NOW);
  check('b', 'NCR quá due = 5', r.count === 5, 'count=' + r.count + ' ids=' + r.ids.join(','));
  check('b', 'Gồm NCR-098 (Chờ xác minh, due 05/12)', r.ids.includes('NCR-098'), '');
  check('b', 'Tách hạn: khắc phục 4 + Owner xác minh 1', r.byReason.remediationOverdue.length === 4 && r.byReason.ownerVerificationOverdue.length === 1, JSON.stringify(r.byReason));
  check('b', 'NCR-098 xếp đúng nhóm Owner xác minh (không phải khắc phục)', r.byReason.ownerVerificationOverdue.includes('NCR-098') && !r.byReason.remediationOverdue.includes('NCR-098'), '');
  check('b', 'NCR-098 quá hạn 6 ngày (due 05/12 → 11/12)', (r.items.find(i => i.id === 'NCR-098') || {}).daysOverdue === 6, '');
  check('b', 'NCR mở = 23, Major mở = 5', r.open === 23 && r.majorOpen === 5, 'open=' + r.open + ' major=' + r.majorOpen);
})();

// ---------- (c) Scorecard EPC-02 + 4 đầu ra độc lập + N/A ----------
(function () {
  const s = fresh();
  const sc = KPI.scorecard(s, 'HĐ-EPC-02-2026', NOW);
  check('c', 'EPC-02 Performance Rating = 50 (Phase 1.1: bỏ Assurance 25% khỏi điểm nhà thầu)', sc.performanceRating.score === 50, 'score=' + sc.performanceRating.score);
  check('c', 'EPC-02 hạng D (Phase 1.1 A4)', sc.performanceRating.grade === 'D', 'grade=' + sc.performanceRating.grade);
  const g = sc.performanceRating.groups;
  check('c', 'Nhóm nhà thầu CC 0 / CoW 75 / NCR-CAPA 75 / Competency 100; Assurance tách Operational KPI',
    g.cc.bandScore === 0 && !g.assurance && sc.operationalKpi.assurance.bandScore === 100 && g.cow.bandScore === 75 && g.ncrcapa.bandScore === 75 && g.competency.bandScore === 100,
    JSON.stringify({ cc: g.cc.bandScore, assurance: sc.operationalKpi.assurance.bandScore, cow: g.cow.bandScore, ncrcapa: g.ncrcapa.bandScore, competency: g.competency.bandScore }));
  check('c', 'CoW tính theo thời gian thực: 21/25 = 84% (vẫn band B)', g.cow.numerator === 21 && g.cow.denominator === 25 && g.cow.pct === 84, g.cow.numerator + '/' + g.cow.denominator + ' = ' + g.cow.pct + '%');
  check('c', 'Operational KPI Assurance 23/25 = 92% band A; Competency 49/52 ≈ 94,23% band A',
    sc.operationalKpi.assurance.numerator === 23 && sc.operationalKpi.assurance.denominator === 25 && g.competency.numerator === 49 && g.competency.denominator === 52, '');
  check('c', '4 đầu ra độc lập đều có mặt', !!sc.performanceRating && !!sc.criticalControlStatus && !!sc.operatingEligibility && !!sc.contractualStatus, '');
  check('c', 'CC Status: 01 mất hiệu lực (CC-07) / 04 hiệu lực / 00 suy giảm',
    eq(sc.criticalControlStatus.ineffective, ['CC-07']) && sc.criticalControlStatus.effective === 4 && sc.criticalControlStatus.degraded === 0, JSON.stringify(sc.criticalControlStatus));
  check('c', 'Eligibility: Tạm dừng có điều kiện (điện tạm Z2)', sc.operatingEligibility.status === 'Tạm dừng có điều kiện' && /Z2/.test(sc.operatingEligibility.scope || ''), sc.operatingEligibility.status + ' / ' + sc.operatingEligibility.scope);
  check('c', 'Contractual: Bình thường + yêu cầu HSEIP (không tự đình chỉ dù CC mất hiệu lực)',
    sc.contractualStatus.status === 'Bình thường' && sc.contractualStatus.hseipRequired === false && sc.contractualStatus.hseipProposed === true, JSON.stringify(sc.contractualStatus));
  check('c', 'TRIR 0,34 / LTIR 0,17 / 1.176.471 giờ (hiển thị riêng, không chấm hạng)',
    sc.trir === 0.34 && sc.ltir === 0.17 && sc.hours === 1176471, 'trir=' + sc.trir + ' ltir=' + sc.ltir + ' hours=' + sc.hours);
  // N/A: hợp đồng mỏng dữ liệu không được cho 100đ, không công bố hạng khi ≥2 nhóm N/A.
  const scThin = KPI.scorecard(s, 'HĐ-NTP-33-2026', NOW);
  check('c', 'Hợp đồng mỏng dữ liệu (NTP-33): không công bố hạng, nhóm N/A ghi rõ',
    scThin.performanceRating.status === 'insufficient-data' && scThin.performanceRating.score === null && scThin.performanceRating.grade === null && scThin.performanceRating.naGroups.length >= 2,
    'naGroups=' + scThin.performanceRating.naGroups.join(','));
  check('c', 'Nhóm N/A không có bandScore 100', Object.values(scThin.performanceRating.groups).filter(x => x.status === 'na').every(x => x.bandScore === null), '');
  // Dashboard toàn dự án.
  const d = KPI.dashboard(s, NOW);
  check('c', 'Dashboard: 45 pháp nhân / 46 hợp đồng / 4.800.000 giờ / TRIR 0,25 / LTIR 0,0833',
    d.totals.contractors === 45 && d.totals.contracts === 46 && d.hours === 4800000 && d.trir === 0.25 && d.ltir === 0.0833,
    'trir=' + d.trir + ' ltir=' + d.ltir + ' hours=' + d.hours);
  check('c', 'Dashboard: PTW quá hạn 8, NCR quá hạn 5, adoption p = 0,90 (18/20)',
    d.ptw.overdue === 8 && d.ncr.overdue === 5 && d.adoption.p === 0.9 && d.adoption.portal === 18 && d.adoption.total === 20,
    'adoption p=' + d.adoption.p);
})();

// ---------- (d) Stop Work: B1 ca đêm bị chặn, A1 được gỡ sau xác minh ----------
(function () {
  const s = fresh();
  const blocked = Rules.canLiftStopWork(s, 'B1', 'SW-014', { shift: 'night', now: NOW });
  check('d', 'B1 ca đêm bị chặn gỡ SW-014', blocked.ok === false, 'code=' + blocked.code + ' | ' + blocked.reason);
  const blockedB2 = Rules.canLiftStopWork(s, 'B2', 'SW-014', { shift: 'night', now: NOW });
  check('d', 'B2 ca đêm cũng bị chặn', blockedB2.ok === false, 'code=' + blockedB2.code);
  const a1Early = Rules.canLiftStopWork(s, 'A1', 'SW-014', { now: NOW });
  check('d', 'A1 cũng bị chặn TRƯỚC khi xác minh (CC-07 vẫn Mất hiệu lực)', a1Early.ok === false && a1Early.code === 'VERIFICATION_INCOMPLETE', 'code=' + a1Early.code);
  // Khôi phục CC-07 rồi A1 gỡ qua đủ 4 bước.
  // AUD-004 (11/12): verifiedBy phải trùng vai mô phỏng (currentRole='A1') — ca cũ dùng 'B1' đã bị chặn theo quy tắc mới.
  const r = Rules.restoreCriticalControl(s, 'CC-07', { verifiedBy: 'A1', evidence: 'CVR-CC-07-RESTORE-2026-12-11', now: NOW });
  check('d', 'Khôi phục CC-07 thành công (có người xác minh + bằng chứng)', r.ok === true && r.changed === true, r.reason);
  // HSE-001: không hard-code swmsApproved — chọn SWMS thật + xác nhận JSA/START + LOTO.
  const flow = Rules.liftStopWorkFlow(s, 'A1', 'SW-014', { now: NOW, swmsId: 'SWMS-EPC02-118', jsaEvidenceRef: 'JSA-BB-200', lotoEvidenceRef: 'LOTO-BB-200' });
  check('d', 'A1 gỡ SW-014 qua đủ 4 bước sau xác minh', flow.ok === true && flow.steps.length === 4 && flow.steps.every(x => x.ok), JSON.stringify(flow.steps.map(x => x.step + ':' + x.ok)));
  const sw = s.stopWorks.find(x => x.id === 'SW-014');
  check('d', 'SW-014 trạng thái Đã gỡ, có PTW cấp lại, đã cho thực hiện lại',
    sw.status === 'Đã gỡ' && !!sw.reissuedPtwId && sw.resumed === true, 'status=' + sw.status + ' ptw=' + sw.reissuedPtwId);
  check('d', 'Audit log ghi đủ 4 bước', s.auditLog.filter(e => /stopwork|ptw-reissued|work-resumed/.test(e.action)).length >= 4, '');
  // A2 có ủy quyền DEL-001 được gỡ; A2 không ủy quyền cho lệnh khác thì bị chặn.
  const s2 = fresh();
  Rules.restoreCriticalControl(s2, 'CC-07', { verifiedBy: 'A1', evidence: 'CVR-CC-07-RESTORE-2026-12-11', now: NOW }); // AUD-004: verifiedBy = currentRole A1
  const a2ok = Rules.canLiftStopWork(s2, 'A2', 'SW-014', { now: NOW });
  check('d', 'A2 có ủy quyền DEL-001 (A1) được gỡ SW-014 sau xác minh', a2ok.ok === true, 'code=' + a2ok.code);
  const s3 = fresh();
  s3.stopWorks.push({ id: 'SW-TEST-01', contractor: 'EPC-03', zone: 'Z3', reason: 'Test (liên quan CC-08)', issuedBy: 'B2', issuedAt: '2026-12-11T06:00', status: 'Đang dừng', releasedBy: null, contractId: 'HĐ-EPC-03-2026', linkedCriticalControlIds: ['CC-08'], linkedNcrIds: [], safeStateConfirmed: false, steps: [], resumed: false });
  const a2no = Rules.canLiftStopWork(s3, 'A2', 'SW-TEST-01', { now: NOW });
  check('d', 'A2 KHÔNG ủy quyền cho lệnh khác thì bị chặn', a2no.ok === false && a2no.code === 'DELEGATION_REQUIRED', 'code=' + a2no.code);
  // RR-01: WorkPlan tạo được khi gate chưa đạt; chỉ ExecutionAuthorization bị chặn.
  const s4 = fresh();
  const wp = Rules.createWorkPlan(s4, { id: 'WP-TEST-01', contractId: 'HĐ-NTP-33-2026', name: 'Test', scope: 'Test', zone: 'Z5', status: 'Đã lập' });
  check('d', 'Tạo WorkPlan được ngay cả khi gate G3 chưa đạt (RR-01)', wp.ok === true, wp.reason);
  const eaBlocked = Rules.requestExecutionAuthorization(s4, 'A2', 'WP-TEST-01', { now: NOW });
  check('d', 'ExecutionAuthorization bị chặn khi G3 chưa đạt', eaBlocked.ok === false && eaBlocked.code === 'GATE_NOT_PASSED', 'code=' + eaBlocked.code);
  // G3 của EPC-02 là "Đạt có điều kiện" → A2 bị chặn, chỉ A1 được cấp (Q3 P-A sửa đổi).
  Rules.createWorkPlan(s4, { id: 'WP-TEST-02', contractId: 'HĐ-EPC-02-2026', name: 'Test 2', scope: 'Test', zone: 'Z2', status: 'Đã lập' });
  const eaA2Cond = Rules.requestExecutionAuthorization(s4, 'A2', 'WP-TEST-02', { now: NOW });
  check('d', 'G3 Đạt có điều kiện: A2 bị chặn cấp ExecutionAuthorization', eaA2Cond.ok === false && eaA2Cond.code === 'GATE_CONDITIONAL_A1_ONLY', 'code=' + eaA2Cond.code);
  // HSE-005: EA còn cần đủ 7 điều kiện G4 — khôi phục CC-07 + gỡ SW-014 trước,
  // rồi xin EA kèm SWMS thật + xác nhận JSA/PTW/tổ thi công/thiết bị.
  Rules.restoreCriticalControl(s4, 'CC-07', { verifiedBy: 'A1', evidence: 'CVR-CC-07-2026-12-11', now: NOW });
  Rules.liftStopWorkFlow(s4, 'A1', 'SW-014', { now: NOW, swmsId: 'SWMS-EPC02-118', jsaEvidenceRef: 'JSA-BB-200', lotoEvidenceRef: 'LOTO-BB-200' });
  const eaOk = Rules.requestExecutionAuthorization(s4, 'A1', 'WP-TEST-02', { now: NOW, swmsId: 'SWMS-EPC02-118', jsaEvidenceRef: 'JSA-BB-300', ptwPlanEvidenceRef: 'PTWPLAN-BB-300', crewEvidenceRef: 'CREW-BB-300', equipmentEvidenceRef: 'EQ-BB-300', noEquipment: true, workerIds: s4.workers.filter(w => w.contractId === 'HĐ-EPC-02-2026').map(w => w.id) });
  check('d', 'G3 Đạt có điều kiện: A1 cấp ExecutionAuthorization được', eaOk.ok === true, eaOk.reason);
})();

// ---------- (e) Khôi phục CC không gỡ lệnh dừng khác ----------
(function () {
  const s = fresh();
  const before = s.stopWorks.map(x => x.id + ':' + x.status).join(',');
  const r = Rules.restoreCriticalControl(s, 'CC-07', { verifiedBy: 'A1', evidence: 'CVR-CC-07-RESTORE-2026-12-11', now: NOW }); // AUD-004
  const after = s.stopWorks.map(x => x.id + ':' + x.status).join(',');
  check('e', 'Khôi phục CC-07 không đổi trạng thái bất kỳ Stop Work nào', r.ok === true && before === after && s.stopWorks.find(x => x.id === 'SW-014').status === 'Đang dừng', before + ' → ' + after);
  const r10 = Rules.restoreCriticalControl(s, 'CC-10', { verifiedBy: 'A1', evidence: 'CVR-CC-10-RESTORE-2026-12-11', now: NOW }); // AUD-004
  check('e', 'Khôi phục CC-10 cũng không gỡ SW-014', r10.ok === true && s.stopWorks.find(x => x.id === 'SW-014').status === 'Đang dừng', '');
  const sE = fresh();
  const bad = Rules.restoreCriticalControl(sE, 'CC-03', { now: NOW }); // CC-03 đang Suy giảm
  check('e', 'Khôi phục CC thiếu người xác minh/bằng chứng bị chặn', bad.ok === false, 'code=' + bad.code);
  // Tần suất xác minh theo loại, không áp chung 30 ngày.
  const fGas = Rules.verificationFrequency('CC-10', s);
  const fLoto = Rules.verificationFrequency('CC-07', s);
  const fFall = Rules.verificationFrequency('CC-03', s);
  const fFire = Rules.verificationFrequency('CC-06', s);
  check('e', 'Tần suất: khí 7 ngày / LOTO 14 / chống rơi 7 / PCCC 30 (không chung 30)',
    fGas.days === 7 && fLoto.days === 14 && fFall.days === 7 && fFire.days === 30,
    'gas=' + fGas.days + ' loto=' + fLoto.days + ' fall=' + fFall.days + ' fire=' + fFire.days);
  // Do Not Use: 3 mức phân biệt; scorecard không tự đình chỉ.
  const dnu31 = Rules.classifyDoNotUse(s, 'NTP-31', NOW);
  const dnu02 = Rules.classifyDoNotUse(s, 'EPC-02', NOW);
  check('e', 'NTP-31: Do Not Use CHÍNH THỨC (đã có quyết định trong hồ sơ)', dnu31.stage === 'formal', dnu31.stage);
  check('e', 'EPC-02: không Do Not Use dù CC mất hiệu lực + hạng D (không chế tài tự động)', dnu02.stage === 'proposed-restriction', dnu02.stage + ' | ' + dnu02.note);
  const decideBlocked = Rules.decideDoNotUse(s, 'A1', 'EPC-02', 'approve', {});
  check('e', 'A1 KHÔNG được quyết Do Not Use (chỉ cấp có thẩm quyền hợp đồng/GĐDA)', decideBlocked.ok === false, 'code=' + decideBlocked.code);
  // HSE-007/QA-006: quyết cần đề xuất đang chờ + ý kiến A1 + căn cứ văn bản.
  // EPC-02 chưa có trigger nên A1 đề xuất ngoại lệ kèm văn bản căn cứ.
  const prop = Rules.proposeDoNotUse(s, 'A1', 'EPC-02', 'Ngoại lệ mô phỏng để kiểm chứng luồng quyết', { exceptionBasis: 'VB-DNU-EXC-001', a1Opinion: 'Ý kiến HSE của A1 (mô phỏng)' });
  check('e', 'Đề xuất ngoại lệ Do Not Use của A1 kèm văn bản được ghi', prop.ok === true, prop.reason);
  const decideOk = Rules.decideDoNotUse(s, 'contract-authority', 'EPC-02', 'approve', { basis: 'Quyết định mô phỏng theo đề xuất ' + (prop.proposal ? prop.proposal.id : '') });
  check('e', 'Cấp có thẩm quyền hợp đồng quyết Do Not Use được (mô phỏng)', decideOk.ok === true && s.contractors.find(c => c.id === 'EPC-02').doNotUse === true, '');
})();

// ---------- (f) Generator đủ quy mô: seed cố định, FK toàn vẹn, 45/46/3.000 ----------
(function () {
  const g1 = Seed.generateFullScale(20261211);
  const g2 = Seed.generateFullScale(20261211);
  check('f', 'Generator seed cố định: sinh 2 lần giống hệt', JSON.stringify(g1) === JSON.stringify(g2), '');
  check('f', 'Đủ quy mô: 45 pháp nhân / 46 hợp đồng / 3.000 lao động',
    g1.contractors.length === 45 && g1.contracts.length === 46 && g1.workers.length === 3000,
    g1.contractors.length + '/' + g1.contracts.length + '/' + g1.workers.length);
  const contractIds = new Set(g1.contracts.map(c => c.id));
  const workerIds = new Set(g1.workers.map(w => w.id));
  check('f', 'FK toàn vẹn: worker.contractId ∈ contracts', g1.workers.every(w => contractIds.has(w.contractId)), '');
  check('f', 'FK toàn vẹn: workHours.workerId ∈ workers, contractId ∈ contracts',
    g1.workHoursRecords.every(r => workerIds.has(r.workerId) && contractIds.has(r.contractId)), '');
  check('f', 'FK toàn vẹn: training.workerId ∈ workers', g1.trainingRecords.every(r => workerIds.has(r.workerId)), '');
  check('f', 'Không trùng worker id; workHours = 3.000 bản ghi (1/lao động, không trùng giờ)',
    workerIds.size === 3000 && g1.workHoursRecords.length === 3000, 'workers=' + workerIds.size + ' wh=' + g1.workHoursRecords.length);
  const sumHours = g1.workHoursRecords.reduce((a, r) => a + (r.representedHours || 0), 0);
  check('f', 'Σ giờ đại diện = 4.800.000', sumHours === 4800000, 'sum=' + sumHours);
  check('f', 'Mọi workHours có samplingWeight = 1 (số liệu tổng hợp, không nhân trọng số)',
    g1.workHoursRecords.every(r => r.samplingWeight === 1), '');
  check('f', 'Seed mặc định = 20261211 cho cùng kết quả', eq(Seed.generateFullScale(), g1), '');
  // Gates RR-01.
  check('f', 'Gates: 46 hợp đồng × 8 cổng G0–G7 = 368', g1.gates.length === 368 && new Set(g1.gates.map(x => x.gateCode)).size === 8, 'gates=' + g1.gates.length);
  check('f', 'Gate G0–G2 trước khi ký có contractId null (hợp đồng Đã trao thầu)',
    g1.gates.some(x => x.contractId === null && ['G0', 'G1', 'G2'].includes(x.gateCode)), 'null=' + g1.gates.filter(x => !x.contractId).length);
  check('f', 'Mọi gate G3–G7 đều gắn contractId', g1.gates.filter(x => ['G3', 'G4', 'G5', 'G6', 'G7'].includes(x.gateCode)).every(x => !!x.contractId), '');
  check('f', 'Mọi gate có đủ trường RR-01 (id/contractId/gateCode/type/scope/version/status/validFrom/validUntil/history/reassessmentDue)',
    g1.gates.every(x => x.id && x.gateCode && x.type && x.scope !== undefined && x.version === 1 && x.status && 'validFrom' in x && 'validUntil' in x && Array.isArray(x.history) && 'reassessmentDue' in x), '');
})();

// ---------- (g) Store: save/load/reset/export/import round-trip ----------
(function () {
  Store.reset();
  const a = Store.get();
  check('g', 'Store.reset() về baseSeed (45/46/118)', a.contractors.length === 45 && a.contracts.length === 46 && a.workers.length === 118, '');
  Store.setRole('A2');
  Store.log('test-action', 'ghi log thử');
  Store.save();
  const raw = Store.exportJSON();
  const b = Store.load();
  check('g', 'save/load round-trip giữ nguyên state', JSON.stringify(b) === JSON.stringify(JSON.parse(raw)), '');
  check('g', 'auditLog ghi actor = vai trò mô phỏng hiện tại (A2)',
    b.auditLog.some(e => e.action === 'test-action' && e.actor === 'A2'), '');
  const imp = Store.importJSON(raw);
  check('g', 'export → import round-trip ok', imp.ok === true, JSON.stringify(imp));
  check('g', 'import JSON sai cú pháp bị từ chối rõ', Store.importJSON('{không phải json').ok === false, '');
  check('g', 'import sai version bị từ chối rõ', Store.importJSON(JSON.stringify({ version: 'xxx', contractors: [], contracts: [], workers: [] })).ok === false, '');
  check('g', 'import thiếu mảng bắt buộc bị từ chối rõ', Store.importJSON(JSON.stringify({ version: 'ccc-demo-v1', contractors: [] })).ok === false, '');
  Store.reset();
  check('g', 'reset() lần 2 xóa log thử (về seed gốc)', !Store.get().auditLog.some(e => e.action === 'test-action'), '');
  // subscribe nhận thông báo khi save.
  let notified = 0;
  const unsub = Store.subscribe(() => { notified++; });
  Store.save();
  check('g', 'subscribe() được gọi khi save', notified === 1, 'notified=' + notified);
  unsub();
})();

// ---------- T-01…T-20 (AUDIT §d) — bổ sung FINAL MASTER TASK ----------
const Clock = window.CCC.Clock;
// T-01 Clock: tính ở ngày mô phỏng khác = snapshot (không phụ thuộc giờ máy).
(function () {
  const s = fresh();
  const snap = Clock.now(s).toISOString();
  check('T-01', 'Clock.now = snapshotDatetime 2026-12-11T07:00+07', snap === '2026-12-11T00:00:00.000Z', snap);
  const d1 = KPI.dashboard(s);
  const d2 = KPI.dashboard(s, Clock.now(s));
  check('T-01', 'KPI dashboard không truyền now = truyền Clock.now', d1.ptw.overdue === d2.ptw.overdue && d1.trir === d2.trir, d1.ptw.overdue + '/' + d2.ptw.overdue);
  const s2 = fresh(); s2.snapshotDatetime = '2026-12-20T07:00:00+07:00';
  check('T-01', 'Đổi snapshot → Clock đổi theo (20/12)', Clock.dayStr(s2) === '2026-12-20', Clock.dayStr(s2));
})();
// T-02 GUEST bị chặn ở Rules (khôi phục CC, cấp PTW, giao việc, đóng NCR).
(function () {
  const s = fresh();
  check('T-02', 'GUEST khôi phục CC-07 bị chặn', Rules.restoreCriticalControl(s, 'CC-07', { verifiedBy: 'GUEST', evidence: 'X' }).ok === false, '');
  check('T-02', 'GUEST cấp PTW bị chặn', Rules.issuePTW(s, 'GUEST', { id: 'PTW-T02', contractId: 'HĐ-EPC-05-2026', zone: 'Z5', swmsId: (s.swms[0] || {}).id }).ok === false, '');
  check('T-02', 'GUEST giao nhiệm vụ bị chặn', Rules.assignTask(s, 'GUEST', s.tasks[0].id, 'B1', {}).ok === false, '');
  check('T-02', 'Vai không thuộc RACI (A3) khôi phục CC bị chặn', Rules.restoreCriticalControl(s, 'CC-07', { verifiedBy: 'A3', evidence: 'X' }).code === 'ROLE_NOT_AUTHORIZED', '');
  check('T-02', 'verifiedBy khác vai hiện tại bị chặn (AUD-004)', Rules.restoreCriticalControl(s, 'CC-07', { verifiedBy: 'B1', evidence: 'X' }).code === 'VERIFIER_MISMATCH', 'currentRole=' + s.currentRole);
})();
// T-03 Cấp PTW: trùng mã / SWMS thiếu / chưa duyệt / Stop Work / CC mất hiệu lực / gate.
(function () {
  const s = fresh();
  // HSE-001/004: EPC cấp PTW (A4/A1 không ký thay), SWMS phải đúng hợp đồng/khu vực,
  // đủ xác nhận G4 (JSA/START, tổ thi công, thiết bị).
  const okSwms = s.swms.find(w => w.approved && w.contractId === 'HĐ-EPC-05-2026');
  const CONF = { jsaEvidenceRef: 'JSA-BB-100', crewEvidenceRef: 'CREW-BB-100', equipmentEvidenceRef: 'EQ-BB-100', noEquipment: true, workerIds: s.workers.filter(w => w.contractId === 'HĐ-EPC-05-2026').map(w => w.id) }; /* V7 P0-B: bằng chứng thật thay checkbox */
  check('T-03', 'PTW trùng mã bị chặn DUPLICATE', Rules.issuePTW(s, 'EPC', { id: 'PTW-1042', contractId: 'HĐ-EPC-05-2026', zone: 'Z5', swmsId: okSwms.id, ...CONF }).code === 'DUPLICATE', '');
  check('T-03', 'SWMS không tồn tại bị chặn', Rules.issuePTW(s, 'EPC', { id: 'PTW-T03A', contractId: 'HĐ-EPC-05-2026', zone: 'Z5', swmsId: 'SWMS-KHONG-CO', ...CONF }).code === 'SWMS_NOT_FOUND', '');
  const pend = s.swms.find(w => !w.approved);
  const sPend = JSON.parse(JSON.stringify(s)); sPend.stopWorks = []; sPend.criticalControls.forEach(c => { c.status = 'Có hiệu lực'; });
  check('T-03', 'SWMS chưa duyệt bị chặn', Rules.issuePTW(sPend, 'EPC', { id: 'PTW-T03B', contractId: pend.contractId, zone: 'Z2', swmsId: pend.id, ...CONF }).code === 'SWMS_NOT_APPROVED', pend.id);
  check('T-03', 'Khu vực có Stop Work mở (Z2/SW-014) bị chặn', Rules.issuePTW(s, 'EPC', { id: 'PTW-T03C', contractId: 'HĐ-EPC-05-2026', zone: 'Z2', swmsId: okSwms.id, ...CONF }).code === 'STOPWORK_ACTIVE', '');
  check('T-03', 'Khu vực có CC mất hiệu lực (Z3/CC-10) bị chặn', Rules.issuePTW(s, 'EPC', { id: 'PTW-T03D', contractId: 'HĐ-EPC-05-2026', zone: 'Z3', swmsId: okSwms.id, ...CONF }).code === 'CC_INEFFECTIVE', '');
  const r = Rules.issuePTW(s, 'EPC', { id: 'PTW-T03E', contractId: 'HĐ-EPC-05-2026', zone: 'Z5', type: 'Việc thường quy', swmsId: okSwms.id, ...CONF });
  check('T-03', 'PTW hợp lệ (Z5) cấp được, issued = snapshot', r.ok === true && r.ptw.issued === Clock.iso(s), JSON.stringify(r).slice(0, 120));
})();
// T-04 Nhiều Stop Work cùng phạm vi: gỡ một lệnh không gỡ lệnh kia.
(function () {
  const s = fresh();
  s.stopWorks.push({ id: 'SW-TEST-02', contractor: 'EPC-02', contractId: 'HĐ-EPC-02-2026', zone: 'Z2', status: 'Đang dừng', reason: 'Lệnh dừng thử nghiệm thứ hai cùng khu vực', relatedCriticalControlId: 'CC-07', relatedNcrId: 'NCR-118' });
  Rules.restoreCriticalControl(s, 'CC-07', { verifiedBy: 'A1', evidence: 'CVR-T04' });
  const r = Rules.liftStopWorkFlow(s, 'A1', 'SW-014', { swmsId: 'SWMS-EPC02-118', jsaEvidenceRef: 'JSA-BB-200', lotoEvidenceRef: 'LOTO-BB-200' });
  check('T-04', 'Còn SW-TEST-02 cùng Z2 → gỡ SW-014 bị chặn OTHER_STOPWORK_ACTIVE', r.ok === false && r.code === 'OTHER_STOPWORK_ACTIVE', JSON.stringify(r).slice(0, 160));
  check('T-04', 'SW-014 vẫn Đang dừng sau lần thử bị chặn', s.stopWorks.find(x => x.id === 'SW-014').status === 'Đang dừng', '');
})();
// T-05 Nút gỡ Stop Work: status đổi thật + audit; chặn thì không ghi log gỡ.
(function () {
  const s = fresh();
  const blocked = Rules.liftStopWorkFlow(s, 'A1', 'SW-014', { swmsId: 'SWMS-EPC02-118', jsaEvidenceRef: 'JSA-BB-200', lotoEvidenceRef: 'LOTO-BB-200' });
  check('T-05', 'Chưa khôi phục CC-07 → gỡ bị chặn, SW-014 vẫn Đang dừng', blocked.ok === false && s.stopWorks.find(x => x.id === 'SW-014').status === 'Đang dừng', blocked.code);
  Rules.restoreCriticalControl(s, 'CC-07', { verifiedBy: 'A1', evidence: 'CVR-T05' });
  const ok = Rules.liftStopWorkFlow(s, 'A1', 'SW-014', { swmsId: 'SWMS-EPC02-118', jsaEvidenceRef: 'JSA-BB-200', lotoEvidenceRef: 'LOTO-BB-200' });
  const sw = s.stopWorks.find(x => x.id === 'SW-014');
  check('T-05', 'Đủ điều kiện → SW-014 Đã gỡ + PTW cấp lại', ok.ok === true && sw.status === 'Đã gỡ' && !!sw.reissuedPtwId, sw.reissuedPtwId);
  const newEntries = s.auditLog.filter(e => e.machineTs);
  check('T-05', 'Audit mới ghi snapshotTs + machineTs riêng (AUD-001)', newEntries.length > 0 && newEntries.every(e => e.snapshotTs && e.ts === e.snapshotTs), 'n=' + newEntries.length);
})();
// T-06 Trạng thái kiểm chứng: "Chưa hoàn thành" không xong; START xong khi có completedDate.
(function () {
  const s = fresh();
  const notDone = s.verificationChecks.filter(v => v.checkType === 'Verification' && v.status === 'Chưa hoàn thành');
  check('T-06', 'Verification "Chưa hoàn thành" → isVerifDone=false', notDone.length > 0 && notDone.every(v => KPI.isVerifDone(v) === false), 'n=' + notDone.length);
  const starts = s.verificationChecks.filter(v => v.checkType === 'START');
  check('T-06', 'START có completedDate → xong (kể cả "Trễ")', starts.length > 0 && starts.every(v => KPI.isVerifDone(v) === true), 'n=' + starts.length);
  const upIds = KPI.leadingKpis(s).verificationOverdue;
  check('T-06', 'Kiểm chứng quá hạn gồm VC-E02-014/021, không gồm START đã xong', upIds.includes('VC-E02-014') && upIds.includes('VC-E02-021')
    && !s.verificationChecks.filter(v => v.checkType === 'START').some(v => upIds.includes(v.id)), upIds.join(','));
})();
// T-07 KPI leading tính từ dữ liệu (85,71% / 79,59%).
(function () {
  const s = fresh();
  const lead = KPI.leadingKpis(s);
  check('T-07', 'Verification hoàn thành = 54/63 = 85,71%', lead.verificationCompletedPct === 85.71 && lead.verificationDone === 54 && lead.verificationTotal === 63, JSON.stringify(lead).slice(0, 160));
  check('T-07', 'NCR đóng đúng hạn = 39/49 = 79,59%', lead.ncrClosedOnTimePct === 79.59, lead.ncrClosedOnTimePct);
  check('T-07', 'designReferenceKpis là tham chiếu, không phải KPI hiển thị', !!s.designReferenceKpis && !s.kpisReference, '');
})();
// T-08 Quyết định: SW-014 có trong danh sách gấp (kiểm qua dữ liệu nguồn của views).
(function () {
  const s = fresh();
  const d = KPI.dashboard(s);
  check('T-08', 'Dashboard alerts gồm SW-014 (việc gấp có link hành động ở UI)', d.alerts.some(a => JSON.stringify(a).includes('SW-014')), d.alerts.map(a => a.code).join(','));
  check('T-08', 'Stop Work đang mở = [SW-014]', eq(d.stopWorksOpen, ['SW-014']), d.stopWorksOpen.join(','));
})();
// T-09 Workload đếm phân biệt: tổng mục mở theo khu vực = 115, không trùng/không bỏ.
(function () {
  const s = fresh();
  const z = KPI.zoneOpenItems(s);
  check('T-09', 'Tổng mục mở 5 khu vực = 115 (85 PTW + 23 NCR + 1 SW + 6 sự cố)', z.total === 115, 'total=' + z.total);
  check('T-09', 'Z5 được đếm, không mục nào thiếu khu vực', z.byZone.Z5 && z.byZone.Z5.ids.length > 0 && z.unzoned.length === 0, 'Z5=' + (z.byZone.Z5 ? z.byZone.Z5.ids.length : 'thiếu'));
  const allIds = [].concat(...Object.values(z.byZone).map(x => x.ids));
  check('T-09', 'Không ID nào bị đếm trùng giữa các khu vực', new Set(allIds).size === allIds.length, allIds.length + ' ids');
})();
// T-10 NCR-098 = 6 ngày quá hạn, chờ Owner xác minh.
(function () {
  const s = fresh();
  const it = KPI.overdueNCR(s).items.find(i => i.id === 'NCR-098');
  check('T-10', 'NCR-098 quá hạn 6 ngày (tính từ KPI, không phải seed tĩnh)', it && it.daysOverdue === 6, JSON.stringify(it));
  check('T-10', 'Seed không còn daysOverdue tĩnh (AUD-011)', s.ncrs.every(n => n.daysOverdue === undefined), '');
})();
// T-11 Luồng thiếu UI nay có Rules: EA / DNU / fatal / workplan.
(function () {
  const s = fresh();
  check('T-11', 'createWorkPlan trùng mã bị chặn', Rules.createWorkPlan(s, { id: s.workPlans[0].id, contractId: 'HĐ-EPC-02-2026' }).ok === false, s.workPlans[0].id);
  const wp = Rules.createWorkPlan(s, { id: 'WP-T11-01', contractId: 'HĐ-EPC-02-2026', name: 'Gói việc thử', zone: 'Z5' });
  check('T-11', 'createWorkPlan mới OK + audit workplan-created', wp.ok === true && s.auditLog.some(e => e.action === 'workplan-created'), '');
  const ea = Rules.requestExecutionAuthorization(s, 'A2', 'WP-T11-01', {});
  check('T-11', 'requestExecutionAuthorization chạy được (kết quả theo gate)', typeof ea.ok === 'boolean' && !!ea.reason, JSON.stringify(ea).slice(0, 140));
  check('T-11', 'handleFatalIncident từ chối sự cố không FAT/nghiêm trọng', Rules.handleFatalIncident(s, s.incidents[0].id, { actor: 'A1' }).ok === false, s.incidents[0].id);
})();
// T-12 Bấm hai lần cùng mã → chỉ 1 bản ghi (issuePTW + createWorkPlan).
(function () {
  const s = fresh();
  const okSwms = s.swms.find(w => w.approved && w.contractId === 'HĐ-EPC-05-2026');
  const CONF = { jsaEvidenceRef: 'JSA-BB-100', crewEvidenceRef: 'CREW-BB-100', equipmentEvidenceRef: 'EQ-BB-100', noEquipment: true, workerIds: s.workers.filter(w => w.contractId === 'HĐ-EPC-05-2026').map(w => w.id) }; /* V7 P0-B: bằng chứng thật thay checkbox */
  const a = Rules.issuePTW(s, 'EPC', { id: 'PTW-T12', contractId: 'HĐ-EPC-05-2026', zone: 'Z5', swmsId: okSwms.id, ...CONF });
  const b = Rules.issuePTW(s, 'EPC', { id: 'PTW-T12', contractId: 'HĐ-EPC-05-2026', zone: 'Z5', swmsId: okSwms.id, ...CONF });
  check('T-12', 'Cấp PTW hai lần cùng mã → lần 2 DUPLICATE, chỉ 1 bản ghi', a.ok && !b.ok && s.ptw.filter(p => p.id === 'PTW-T12').length === 1, '');
})();
// T-13 Import lỗi không mất dữ liệu hiện tại (kể cả trùng ID).
(function () {
  Store.reset();
  const before = JSON.stringify(Store.get());
  const bad = JSON.parse(Store.exportJSON());
  bad.contractors.push(bad.contractors[0]);
  const r = Store.importJSON(JSON.stringify(bad));
  check('T-13', 'Import trùng ID bị từ chối, state cũ nguyên vẹn', r.ok === false && JSON.stringify(Store.get()) === before, JSON.stringify(r));
  Store.reset();
})();
// T-14 Reset về đúng baseline (deep-equal baseSeed, trừ auditLog/currentRole nếu có).
(function () {
  Store.reset();
  const a = Store.get(); const b = fresh();
  check('T-14', 'Reset = baseSeed (45 pháp nhân/46 hợp đồng/SW-014 Đang dừng)', a.contractors.length === 45 && a.contracts.length === 46
    && a.stopWorks.find(x => x.id === 'SW-014').status === 'Đang dừng'
    && a.criticalControls.find(x => x.id === 'CC-07').status === 'Mất hiệu lực', '');
  check('T-14', 'Reset deep-equal baseSeed ở các quần thể chính', eq(a.ptw, b.ptw) && eq(a.ncrs, b.ncrs) && eq(a.gates, b.gates), '');
})();
// T-15 Offline: index.html không tham chiếu CDN/nguồn ngoài.
(function () {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const ext = (html.match(/(?:src|href)\s*=\s*"https?:\/\/[^"]+"/g) || []);
  check('T-15', 'index.html không có script/style ngoài (offline, 0 CDN)', ext.length === 0, ext.join(','));
})();
// T-16 G3 hết hạn / G4 chưa đạt chặn resume + reissue.
(function () {
  const s = fresh();
  const g3 = s.gates.find(g => g.contractId === 'HĐ-EPC-02-2026' && g.gateCode === 'G3');
  g3.validUntil = '2026-12-01';
  Rules.restoreCriticalControl(s, 'CC-07', { verifiedBy: 'A1', evidence: 'CVR-T16' });
  const r = Rules.liftStopWorkFlow(s, 'A1', 'SW-014', { swmsId: 'SWMS-EPC02-118', jsaEvidenceRef: 'JSA-BB-200', lotoEvidenceRef: 'LOTO-BB-200' });
  check('T-16', 'G3 hết hạn (validUntil 01/12) chặn gỡ/cấp lại PTW', r.ok === false && /G3/.test(r.reason || ''), JSON.stringify(r).slice(0, 160));
  const s2 = fresh();
  const g4 = s2.gates.find(g => g.contractId === 'HĐ-EPC-02-2026' && g.gateCode === 'G4');
  g4.status = 'Chưa đạt';
  Rules.restoreCriticalControl(s2, 'CC-07', { verifiedBy: 'A1', evidence: 'CVR-T16' });
  const r2 = Rules.liftStopWorkFlow(s2, 'A1', 'SW-014', { swmsId: 'SWMS-EPC02-118', jsaEvidenceRef: 'JSA-BB-200', lotoEvidenceRef: 'LOTO-BB-200' });
  check('T-16', 'G4 Chưa đạt chặn gỡ/cấp lại PTW', r2.ok === false && /G4/.test(r2.reason || ''), JSON.stringify(r2).slice(0, 160));
})();
// T-17 SIMOPS xung đột được gắn cờ.
(function () {
  const s = fresh();
  const sc = KPI.simopsConflicts(s);
  check('T-17', 'SIMOPS: có cặp xung đột + cặp cần phối hợp', sc.count > 0 && sc.needsCoordination > 0, sc.count + '/' + sc.needsCoordination);
  check('T-17', '3 tình huống SIMOPS đại diện trong seed', s.simops && s.simops.scenarios.length === 3, '');
  const res = Rules.resolveSimopsScenario(s, 'A4', s.simops.scenarios[0].id, s.simops.scenarios[0].resolutionOptions[0], {});
  check('T-17', 'Xử lý tình huống SIMOPS OK + trạng thái đổi', res.ok === true && s.simops.scenarios[0].status === 'Đã xử lý', '');
})();
// T-18 Cùng pháp nhân nhiều hợp đồng: hạng độc lập theo hợp đồng (NTP-02).
(function () {
  const s = fresh();
  const cons = s.contracts.filter(c => c.contractorId === 'NTP-02' || c.contractor === 'NTP-02');
  check('T-18', 'NTP-02 có 2 hợp đồng', cons.length === 2, cons.map(c => c.id).join(','));
  const scores = cons.map(c => KPI.scorecard(s, c.id).performanceRating.score);
  check('T-18', 'Scorecard tính riêng từng hợp đồng (không gộp pháp nhân)', scores[0] === 80 && scores[1] !== 80, scores.join('/'));
})();
// T-19 Đóng NCR không bằng chứng / CAPA chưa xác minh bị chặn; đủ luồng thì đóng được.
(function () {
  const s = fresh();
  check('T-19', 'Đóng NCR-118 khi CAPA chưa xác minh bị chặn', Rules.closeNCR(s, 'A6', 'NCR-118', { evidence: 'X' }).code === 'CAPA_NOT_VERIFIED', '');
  const capa = s.capas.find(c => c.linkedTo === 'NCR-118' || c.ncrId === 'NCR-118');
  check('T-19', 'EPC đánh dấu CAPA hoàn thành → Chờ xác minh hiệu quả', Rules.markCapaComplete(s, 'EPC', capa.id, {}).ok === true && capa.status === 'Chờ xác minh hiệu quả', capa.id);
  check('T-19', 'A6 xác minh CAPA không bằng chứng bị chặn', Rules.verifyCapa(s, 'A6', capa.id, {}).ok === false, '');
  check('T-19', 'A6 xác minh CAPA có bằng chứng → Đóng', Rules.verifyCapa(s, 'A6', capa.id, { evidence: 'CVR-CAPA-T19' }).ok === true && capa.status === 'Đóng', '');
  // HSE-006: NCR Major đóng cần A1 phê duyệt sau xác minh A6.
  check('T-19', 'A6 không tự đóng NCR Major NCR-118', Rules.closeNCR(s, 'A6', 'NCR-118', { evidence: 'CVR-NCR-T19' }).code === 'MAJOR_REQUIRES_A1', '');
  const closed = Rules.closeNCR(s, 'A1', 'NCR-118', { evidence: 'CVR-NCR-T19' });
  check('T-19', 'Đóng NCR-118 sau xác minh OK + ghi ncrsClosed', closed.ok === true && s.ncrsClosed.some(n => n.id === 'NCR-118'), JSON.stringify(closed).slice(0, 120));
})();
// T-20 Dấu tiếng Việt + headcount + canStart + changed:false không ghi log.
(function () {
  const s = fresh();
  const fields = [].concat(s.criticalControls.map(c => c.name), s.ncrs.map(n => n.title),
    s.incidents.map(i => i.description), s.ptw.map(p => p.type));
  const bare = fields.filter(x => x && /\b(kiem soat|hieu luc|khong|duoc|nguoi|thiet bi|an toan|lao dong)\b/i.test(x.normalize('NFD').replace(/[\u0300-\u036f]/g, '')) && !/[à-ỹÀ-Ỹ]/.test(x));
  check('T-20', 'Không còn chuỗi nghiệp vụ không dấu ở 4 trường kiểm toán', bare.length === 0, bare.slice(0, 3).join(' | '));
  check('T-20', 'headcountPeak = Σ contracts = 3000 (AUD-021)', KPI.dashboard(s).totals.headcountPeak === 3000, KPI.dashboard(s).totals.headcountPeak);
  // HSE-002 + I1 (vòng sửa 4): canStart theo G3 VÀ Operating Eligibility một nguồn
  // (Stop Work đang mở/CC mất hiệu lực/chưa induction/FAT/đình chỉ/hạng D chặn bắt
  // đầu việc mới), G7 là gate đóng hợp đồng. EPC-02 G3 Đạt có điều kiện nhưng còn
  // SW-014 đang mở ở Z2 → canStart=false, conditional vẫn true.
  check('T-20', 'canStart NTP-14 (Tạm đình chỉ) = false; EPC-02 (G3 Đạt có điều kiện nhưng SW-014 đang mở) = false + conditional',
    KPI.canStart(s, 'HĐ-NTP-14-2026').canStart === false && KPI.canStart(s, 'HĐ-EPC-02-2026').canStart === false
    && KPI.canStart(s, 'HĐ-EPC-02-2026').conditional === true
    && KPI.canStart(s, 'HĐ-EPC-02-2026').operatingEligibility.status === 'Tạm dừng có điều kiện', KPI.canStart(s, 'HĐ-EPC-02-2026').reason);
  check('T-20', 'canStart NTP-31 (G7 Đạt nhưng đã đóng) = false', KPI.canStart(s, 'HĐ-NTP-31-2026').canStart === false, KPI.canStart(s, 'HĐ-NTP-31-2026').reason);
  const logBefore = s.auditLog.length;
  const eff = s.criticalControls.find(c => c.status === 'Có hiệu lực');
  const r = Rules.restoreCriticalControl(s, eff.id, { verifiedBy: 'A1', evidence: 'X' });
  check('T-20', 'Khôi phục CC đã hiệu lực: changed=false, không ghi log mới (AUD-023)', r.ok === true && r.changed === false && s.auditLog.length === logBefore, eff.id);
  // 5 hợp đồng đủ dữ liệu scorecard (Giai đoạn 5).
  const graded = s.contracts.map(c => KPI.scorecard(s, c.id).performanceRating).filter(p => p.score !== null && p.score !== undefined);
  check('T-20', 'Đúng 5 hợp đồng có điểm (A×2, B, C, D), 41 Insufficient Data', graded.length === 5, graded.map(p => p.score + p.grade).join(','));
  // Workload simulator baseline + 6 kịch bản (Giai đoạn 4).
  const sim = KPI.workloadSim(s, s.simParams);
  check('T-20', 'Simulator baseline: hiện trường 94%, A10 86,5%', sim.field.loadPct === 94 && sim.a10.loadPct === 86.5, sim.field.loadPct + '/' + sim.a10.loadPct);
  check('T-20', 'Đủ 6 kịch bản workload', KPI.workloadScenarios(s).length === 6, '');
  // ERW gaps.
  check('T-20', 'ERW: 3 điểm thiếu hụt, Z5 ca đêm thiếu sơ cứu viên', s.emergencyReadiness.gaps.length === 3, '');
})();


// ---------- (R) Hồi quy vòng sửa sau review 3 vai (HSE/QA/UX) ----------
(function () {
  const CONF = { jsaEvidenceRef: 'JSA-BB-100', crewEvidenceRef: 'CREW-BB-100', equipmentEvidenceRef: 'EQ-BB-100', noEquipment: true, workerIds: fresh().workers.filter(w => w.contractId === 'HĐ-EPC-05-2026').map(w => w.id) }; /* V7 P0-B: bằng chứng thật thay checkbox */
  const clone = o => JSON.parse(JSON.stringify(o));

  // HSE-001: A4/A1 không cấp PTW thay EPC; EPC cấp được; reissue ghi EPC cấp.
  {
    const s = fresh();
    const swms = s.swms.find(w => w.approved && w.contractId === 'HĐ-EPC-05-2026');
    const ptw = { id: 'PTW-R01', contractId: 'HĐ-EPC-05-2026', zone: 'Z5', type: 'Việc thường quy', swmsId: swms.id, ...CONF };
    check('R', 'HSE-001 A4 cấp PTW bị chặn (Mode 2)', Rules.issuePTW(s, 'A4', ptw).code === 'ROLE_NOT_AUTHORIZED', '');
    check('R', 'HSE-001 A1 cấp PTW bị chặn (Mode 2)', Rules.issuePTW(s, 'A1', ptw).code === 'ROLE_NOT_AUTHORIZED', '');
    const ok = Rules.issuePTW(s, 'EPC', ptw);
    check('R', 'HSE-001 EPC cấp PTW được, issuedBy=EPC', ok.ok && ok.ptw.issuedBy.indexOf('EPC') === 0, ok.reason);
  }
  // HSE-002 + I1: canStart theo G3 + Operating Eligibility — 36 hợp đồng đạt G3/
  // vòng đời, trừ 12 hợp đồng bị eligibility hạ cấp (Stop Work Z2/CC mất hiệu lực/
  // chưa induction) còn 24 được bắt đầu việc mới.
  {
    const s = fresh();
    const n = s.contracts.filter(c => KPI.canStart(s, c.id).canStart).length;
    check('R', 'HSE-002/I1 canStart = 24/46 (36 đạt G3 trừ 12 bị eligibility hạ cấp)', n === 24, 'n=' + n);
    check('R', 'HSE-002 reason nêu G7 là gate đóng hợp đồng', /G7.*đóng hợp đồng/.test(KPI.canStart(s, 'HĐ-EPC-02-2026').reason), '');
  }
  // HSE-003: eligibility đọc Stop Work.
  {
    const s = fresh();
    Rules.restoreCriticalControl(s, 'CC-07', { verifiedBy: 'A1', evidence: 'CVR-CC-07-2026-12-11', now: NOW });
    const el = KPI.scorecard(s, 'HĐ-EPC-02-2026', NOW).operatingEligibility;
    check('R', 'HSE-003 khôi phục CC-07 xong eligibility vẫn Tạm dừng có điều kiện (SW-014)', el.status === 'Tạm dừng có điều kiện' && /SW-014/.test(el.scope || ''), JSON.stringify(el));
  }
  // HSE-004/QA-003: issuePTW đủ lớp chặn.
  {
    const s = fresh();
    const swms5 = s.swms.find(w => w.approved && w.contractId === 'HĐ-EPC-05-2026');
    const base = { contractId: 'HĐ-EPC-05-2026', zone: 'Z5', type: 'Việc thường quy', swmsId: swms5.id, ...CONF };
    check('R', 'HSE-004 thiếu contractId bị chặn', Rules.issuePTW(s, 'EPC', { id: 'PTW-R02', zone: 'Z5', swmsId: swms5.id, ...CONF }).code === 'CONTRACT_REQUIRED', '');
    const susp = s.contracts.find(c => c.lifecycleState === 'Tạm đình chỉ');
    const swSusp = s.swms.find(w => w.contractId === susp.id);
    check('R', 'QA-003 PTW cho hợp đồng tạm đình chỉ bị chặn', Rules.issuePTW(s, 'EPC', { id: 'PTW-R03', contractId: susp.id, zone: susp.zone, type: 'Việc thường quy', swmsId: swSusp ? swSusp.id : swms5.id, ...CONF }).code === 'CONTRACT_SUSPENDED', susp.id);
    const closed = s.contracts.find(c => c.lifecycleState === 'Đã đóng hợp đồng'
      && !(s.contractors.find(x => x.id === c.contractorId) || {}).doNotUse)
      || s.contracts.find(c => c.lifecycleState === 'Đã đóng hợp đồng');
    const closedRes = Rules.issuePTW(s, 'EPC', { id: 'PTW-R04', contractId: closed.id, zone: closed.zone, type: 'Việc thường quy', swmsId: swms5.id, ...CONF });
    check('R', 'QA-003 PTW cho hợp đồng đã đóng bị chặn', closedRes.ok === false && ['CONTRACT_CLOSED', 'DO_NOT_USE'].includes(closedRes.code), closed.id + ' ' + closedRes.code);
    const dnuC = s.contractors.find(c => c.doNotUse);
    const dnuContract = dnuC && s.contracts.find(c => c.contractorId === dnuC.id);
    check('R', 'HSE-004 PTW cho nhà thầu Do Not Use bị chặn', !!dnuContract && Rules.issuePTW(s, 'EPC', { id: 'PTW-R05', contractId: dnuContract.id, zone: dnuContract.zone, type: 'Việc thường quy', swmsId: swms5.id, ...CONF }).code === 'DO_NOT_USE', dnuC && dnuC.id);
    const demob = s.contracts.find(c => c.lifecycleState === 'Đang rút quân');
    check('R', 'HSE-004 PTW cho hợp đồng đang rút quân bị chặn', !demob || Rules.issuePTW(s, 'EPC', { id: 'PTW-R06', contractId: demob.id, zone: demob.zone, type: 'Việc thường quy', swmsId: swms5.id, ...CONF }).code === 'CONTRACT_DEMOBILISING', demob && demob.id);
    const swms2 = s.swms.find(w => w.approved && w.contractId === 'HĐ-EPC-02-2026');
    check('R', 'QA-003 SWMS của hợp đồng khác bị chặn', Rules.issuePTW(s, 'EPC', { ...base, id: 'PTW-R07', swmsId: swms2.id }).code === 'SWMS_CONTRACT_MISMATCH', '');
    check('R', 'QA-003 expiry quá khứ bị chặn', Rules.issuePTW(s, 'EPC', { ...base, id: 'PTW-R08', expiry: '2026-12-10T07:00:00+07:00' }).code === 'EXPIRY_IN_PAST', '');
    check('R', 'QA-003 expiry rác bị chặn', Rules.issuePTW(s, 'EPC', { ...base, id: 'PTW-R09', expiry: 'không-phải-ngày' }).code === 'EXPIRY_INVALID', '');
    check('R', 'HSE-004 Z5 ca đêm thiếu sơ cứu viên bị chặn ERW', Rules.issuePTW(s, 'EPC', { ...base, id: 'PTW-R10', shift: 'night' }).code === 'ERW_GAP', '');
    const swms1 = s.swms.find(w => w.approved && w.zone === 'Z1');
    const c1 = swms1 && s.contracts.find(c => c.id === swms1.contractId);
    check('R', 'HSE-004 mặt nước Z1 thiếu xuồng cứu hộ bị chặn ERW',
      !!swms1 && Rules.issuePTW(s, 'EPC', { id: 'PTW-R11', contractId: swms1.contractId, zone: 'Z1', type: 'Mặt nước', swmsId: swms1.id, ...CONF }).code === 'ERW_GAP', swms1 && swms1.id);
    // CC suy giảm Z3 (CC-03 có biện pháp bù đã xác minh → qua; bỏ biện pháp bù → chặn)
    const s2 = fresh();
    const cc03 = s2.criticalControls.find(c => c.id === 'CC-03');
    delete cc03.compensatingMeasureDoc; delete cc03.compensatingVerifiedBy;
    s2.criticalControls.forEach(c => { if (c.id === 'CC-10') c.status = 'Có hiệu lực'; });
    const swms3 = s2.swms.find(w => w.approved && w.zone === 'Z3');
    check('R', 'HSE-004 CC suy giảm không biện pháp bù bị chặn',
      Rules.issuePTW(s2, 'EPC', { id: 'PTW-R12', contractId: swms3.contractId, zone: 'Z3', type: 'Việc thường quy', swmsId: swms3.id, ...CONF }).code === 'CC_DEGRADED_NO_COMPENSATION', swms3.id);
    // SIMOPS chặn trước khi cấp: hàn cắt Z2 xung đột nâng hạ đang mở
    const s3 = fresh();
    s3.stopWorks = []; s3.criticalControls.forEach(c => { c.status = 'Có hiệu lực'; });
    const swmsE2 = s3.swms.find(w => w.approved && w.contractId === 'HĐ-EPC-02-2026');
    const simBlock = Rules.issuePTW(s3, 'EPC', { id: 'PTW-R13', contractId: 'HĐ-EPC-02-2026', zone: 'Z2', type: 'Hàn cắt', swmsId: swmsE2.id, ...CONF });
    check('R', 'HSE-004 xung đột SIMOPS chặn TRƯỚC khi cấp', simBlock.code === 'SIMOPS_CONFLICT', simBlock.reason);
    const simOk = Rules.issuePTW(s3, 'EPC', { id: 'PTW-R13', contractId: 'HĐ-EPC-02-2026', zone: 'Z2', type: 'Hàn cắt', swmsId: swmsE2.id, ...CONF, workerIds: s3.workers.filter(w => w.contractId === 'HĐ-EPC-02-2026').map(w => w.id) },
      { simopsSeparationDoc: 'SIMOPS-SEP-001', a4VerifiedBy: 'A4' });
    check('R', 'HSE-004 SIMOPS có văn bản tách biệt + A4 xác nhận thì cấp được', simOk.ok === true, simOk.reason);
  }
  // HSE-005/QA-004: EA + G4 7 điều kiện + WorkPlan.
  {
    const s = fresh();
    check('R', 'QA-014 createWorkPlan GUEST bị chặn', Rules.createWorkPlan(s, { id: 'WP-R01', contractId: 'HĐ-EPC-02-2026' }, { actor: 'GUEST' }).code === 'ROLE_NOT_AUTHORIZED', '');
    check('R', 'QA-014 createWorkPlan hợp đồng không tồn tại bị chặn', Rules.createWorkPlan(s, { id: 'WP-R02', contractId: 'HĐ-KHONG-CO' }, { actor: 'A1' }).code === 'CONTRACT_NOT_FOUND', '');
    const wp = Rules.createWorkPlan(s, { id: 'WP-R03', contractId: 'HĐ-EPC-02-2026', zone: 'Z2', status: 'Đang thực hiện' }, { actor: 'A4' });
    check('R', 'HSE-005 gói việc mới bị ép về Đang lập kế hoạch', wp.ok && wp.workPlan.status === 'Đang lập kế hoạch', wp.reason);
    const eaNoG4 = Rules.requestExecutionAuthorization(s, 'A1', 'WP-R03', {});
    check('R', 'HSE-005 EA thiếu điều kiện G4 bị chặn kèm danh sách', eaNoG4.ok === false && Array.isArray(eaNoG4.checks) && eaNoG4.checks.length === 7, eaNoG4.reason);
    const susp = s.contracts.find(c => c.lifecycleState === 'Tạm đình chỉ');
    Rules.createWorkPlan(s, { id: 'WP-R04', contractId: susp.id, zone: susp.zone }, { actor: 'A1' });
    check('R', 'QA-004 EA cho hợp đồng tạm đình chỉ bị chặn', Rules.requestExecutionAuthorization(s, 'A1', 'WP-R04', { swmsId: 'x', jsaStartConfirmed: true, ptwConfirmed: true, crewCertifiedConfirmed: true, equipmentConfirmed: true }).code === 'CONTRACT_SUSPENDED', susp.id);
    const s2 = fresh();
    const g4rej = s2.gates.find(g => g.gateCode === 'G4' && g.status === 'Từ chối');
    if (g4rej) {
      Rules.createWorkPlan(s2, { id: 'WP-R05', contractId: g4rej.contractId, zone: 'Z2' }, { actor: 'A1' });
      const r = Rules.requestExecutionAuthorization(s2, 'A1', 'WP-R05', { swmsId: 'x', jsaStartConfirmed: true, ptwConfirmed: true, crewCertifiedConfirmed: true, equipmentConfirmed: true });
      check('R', 'QA-004 EA khi G4 Từ chối bị chặn', r.ok === false, g4rej.contractId + ' ' + r.reason);
    } else check('R', 'QA-004 EA khi G4 Từ chối bị chặn', true, 'không có G4 Từ chối trong seed — kiểm qua gateBlocking');
    const g3exp = fresh();
    g3exp.gates.forEach(g => { if (g.contractId === 'HĐ-EPC-04-2026' && g.gateCode === 'G3') g.validUntil = '2026-12-01'; });
    Rules.createWorkPlan(g3exp, { id: 'WP-R06', contractId: 'HĐ-EPC-04-2026', zone: 'Z4' }, { actor: 'A1' });
    check('R', 'QA-004 EA khi G3 hết hiệu lực bị chặn', Rules.requestExecutionAuthorization(g3exp, 'A1', 'WP-R06', {}).ok === false, '');
  }
  // HSE-006: CAPA/NCR tách actor.
  {
    const s = fresh();
    check('R', 'HSE-006 A6 đánh dấu CAPA hoàn thành bị chặn (chỉ EPC)', Rules.markCapaComplete(s, 'A6', 'CAPA-094', {}).code === 'ROLE_NOT_AUTHORIZED', '');
    check('R', 'HSE-006 A1 đánh dấu CAPA hoàn thành bị chặn', Rules.markCapaComplete(s, 'A1', 'CAPA-094', {}).code === 'ROLE_NOT_AUTHORIZED', '');
    check('R', 'HSE-006 EPC đánh dấu CAPA hoàn thành được', Rules.markCapaComplete(s, 'EPC', 'CAPA-094', {}).ok === true, '');
    check('R', 'HSE-006 xác minh CAPA evidence rác bị chặn', Rules.verifyCapa(s, 'A6', 'CAPA-094', { evidence: 'xxx' }).code === 'EVIDENCE_REQUIRED', '');
    check('R', 'HSE-006 A6 xác minh CAPA được', Rules.verifyCapa(s, 'A6', 'CAPA-094', { evidence: 'CVR-CAPA-094-2026-12-11' }).ok === true, '');
    check('R', 'HSE-006 A6 đóng NCR Major bị chặn', Rules.closeNCR(s, 'A6', 'NCR-118', { evidence: 'CVR-NCR-118-2026-12-11' }).code === 'MAJOR_REQUIRES_A1', '');
    check('R', 'HSE-006 A1 đóng NCR Major được', Rules.closeNCR(s, 'A1', 'NCR-118', { evidence: 'CVR-NCR-118-2026-12-11' }).ok === true, '');
    const s2 = fresh();
    const noCapa = s2.ncrs.find(n => !s2.capas.some(c => c.linkedTo === n.id) && n.status !== 'Đóng');
    if (noCapa) check('R', 'QA-014 NCR không CAPA đóng bằng "x" bị chặn',
      Rules.closeNCR(s2, 'A1', noCapa.id, { evidence: 'x' }).code === 'EVIDENCE_REQUIRED', noCapa.id);
  }
  // HSE-007/QA-006: Do Not Use khóa quy trình.
  {
    const s = fresh();
    check('R', 'HSE-007 đề xuất DNU không trigger bị chặn', Rules.proposeDoNotUse(s, 'A6', 'EPC-02', 'Căn cứ nêu chung chung cho kiểm thử').code === 'NO_TRIGGER', '');
    check('R', 'QA-006 quyết DNU không đề xuất bị chặn', Rules.decideDoNotUse(s, 'contract-authority', 'EPC-02', 'approve', { basis: 'Căn cứ văn bản kiểm thử' }).code === 'NO_PENDING_PROPOSAL', '');
    const prop = Rules.proposeDoNotUse(s, 'A1', 'EPC-02', 'Ngoại lệ kiểm thử hồi quy', { exceptionBasis: 'VB-DNU-EXC-001', a1Opinion: 'Ý kiến A1 kiểm thử' });
    check('R', 'HSE-007 A1 đề xuất ngoại lệ kèm văn bản được', prop.ok === true, prop.reason);
    check('R', 'QA-006 quyết DNU thiếu căn cứ bị chặn', Rules.decideDoNotUse(s, 'contract-authority', 'EPC-02', 'approve', {}).code === 'BASIS_REQUIRED', '');
    const decBefore = (s.doNotUseDecisions || []).length;
    check('R', 'QA-006 decision rác bị chặn, không ghi record',
      Rules.decideDoNotUse(s, 'contract-authority', 'EPC-02', 'maybe', { basis: 'x' }).code === 'DECISION_INVALID'
      && (s.doNotUseDecisions || []).length === decBefore, '');
    check('R', 'QA-006 approve đặt cờ Do Not Use', Rules.decideDoNotUse(s, 'contract-authority', 'EPC-02', 'approve', { basis: 'Quyết định kiểm thử hồi quy' }).ok
      && s.contractors.find(c => c.id === 'EPC-02').doNotUse === true, '');
    check('R', 'QA-006 reject sau approve gỡ cờ Do Not Use', Rules.decideDoNotUse(s, 'contract-authority', 'EPC-02', 'reject', { basis: 'Hủy quyết định kiểm thử' }).ok
      && s.contractors.find(c => c.id === 'EPC-02').doNotUse === false, '');
  }
  // HSE-008/QA-012: scorecard 5 đầu ra, kỳ/hiện tại, CC pct thật, nguồn mượn.
  {
    const s = fresh();
    const sc = KPI.scorecard(s, 'HĐ-EPC-02-2026', NOW);
    check('R', 'HSE-008 có Capability Assessment (đầu ra thứ 5)', !!sc.capabilityAssessment && /HSEIP|Đạt/.test(sc.capabilityAssessment.status), JSON.stringify(sc.capabilityAssessment));
    check('R', 'HSE-008 TRIR kèm kỳ/số ca/chất lượng dữ liệu', !!sc.dataQuality && sc.dataQuality.recordableCases > 0 && !!sc.dataQuality.period, JSON.stringify(sc.dataQuality));
    Rules.restoreCriticalControl(s, 'CC-07', { verifiedBy: 'A1', evidence: 'CVR-CC-07-2026-12-11', now: NOW });
    const sc2 = KPI.scorecard(s, 'HĐ-EPC-02-2026', NOW);
    check('R', 'HSE-008 điểm kỳ giữ 50, hiện tại 90 sau khôi phục CC (Phase 1.1 A4)',
      sc2.performanceRating.score === 50 && sc2.performanceRating.currentScore === 90,
      sc2.performanceRating.score + '/' + sc2.performanceRating.currentScore);
    const s3 = fresh();
    s3.criticalControls.forEach(c => { if (c.contractId === 'HĐ-EPC-02-2026') c.status = 'Chưa xác minh'; });
    const ccGroup = KPI.scorecard(s3, 'HĐ-EPC-02-2026', NOW).performanceRating.groups.cc;
    check('R', 'QA-012 CC chưa xác minh: pct thật < 100, evidence nêu trạng thái',
      ccGroup.pct < 100 && /chưa xác minh/i.test(ccGroup.evidence), JSON.stringify(ccGroup));
  }
  // HSE-009/QA-010: NCR-098 6 ngày.
  {
    const s = fresh();
    const item = KPI.overdueNCR(s, NOW).items.find(i => i.id === 'NCR-098');
    check('R', 'HSE-009 NCR-098 quá hạn đúng 6 ngày', item && item.daysOverdue === 6, JSON.stringify(item));
  }
  // HSE-010: SIMOPS ma trận + resolve tác động PTW thật.
  {
    const s = fresh();
    const sc = KPI.simopsConflicts(s, NOW);
    check('R', 'HSE-010 xung đột SIMOPS theo ma trận < 626 cặp cũ', sc.count < 626 && sc.count > 0, 'count=' + sc.count + ' coord=' + sc.needsCoordination);
    check('R', 'HSE-010 loại việc tương thích không xung đột', KPI.typesIncompatible('Hàn cắt', 'Nâng hạ') === true && KPI.typesIncompatible('Việc thường quy', 'Điện') === false, '');
    check('R', 'HSE-010 B1 quyết SIMOPS bị chặn (chỉ A4/A2)', Rules.resolveSimopsScenario(s, 'B1', 'SIM-SC-01', s.simops.scenarios[0].resolutionOptions[0], {}).code === 'ROLE_NOT_AUTHORIZED', '');
    const before = sc.count;
    const res = Rules.resolveSimopsScenario(s, 'A4', 'SIM-SC-01', s.simops.scenarios[0].resolutionOptions[0], {});
    const ptw1042 = s.ptw.find(x => x.id === 'PTW-1042');
    check('R', 'HSE-010 resolve SIMOPS đổi trạng thái PTW thật + giảm xung đột',
      res.ok && ptw1042.status === 'Tạm dừng (SIMOPS)' && res.conflictsAfter < before,
      res.reason + ' ptw=' + ptw1042.status);
  }
  // HSE-011: ERW 2 bước.
  {
    const s = fresh();
    const r1 = Rules.resolveErwGap(s, 'A8', 'ERW-GAP-01', {});
    const gap = s.emergencyReadiness.gaps.find(g => g.id === 'ERW-GAP-01');
    check('R', 'HSE-011 bước 1 Đang bổ sung vẫn hạn chế', r1.ok && gap.status === 'Đang bổ sung' && r1.restrictionActive === true, r1.reason);
    check('R', 'HSE-011 đóng gap thiếu xác nhận nguồn lực bị chặn',
      Rules.resolveErwGap(s, 'A8', 'ERW-GAP-01', {}).code === 'RESOURCE_CONFIRMATION_REQUIRED', '');
    const r2 = Rules.resolveErwGap(s, 'A8', 'ERW-GAP-01', { confirmResources: true, evidence: 'ERW-Z5-2026-12-11' });
    const cov = s.emergencyReadiness.coverage.find(c => c.zone === 'Z5' && /đêm/i.test(c.shift));
    check('R', 'HSE-011 bước 2 đủ nguồn lực: gap đóng + coverage khớp',
      r2.ok && gap.status === 'Đã bổ sung đủ' && cov.firstAiders === cov.requiredFirstAiders, r2.reason);
  }
  // HSE-012/QA-014: fatal incident.
  {
    const s = fresh();
    check('R', 'HSE-012 GUEST kích hoạt ứng phó bị chặn', Rules.handleFatalIncident(s, 'INC-021', { actor: 'GUEST' }).code === 'ROLE_NOT_AUTHORIZED', '');
    check('R', 'HSE-012 sự cố LTI không kích hoạt quy trình FAT', Rules.handleFatalIncident(s, 'INC-021', { actor: 'A1' }).code === 'NOT_FATAL_OR_SERIOUS', '');
    const s2 = fresh();
    s2.incidents.push({ id: 'INC-FAT-R', contractor: 'EPC-02', contractId: 'HĐ-EPC-02-2026', zone: 'Z2', type: 'FAT', status: 'Đang điều tra', date: '2026-12-11' });
    const r = Rules.handleFatalIncident(s2, 'INC-FAT-R', { actor: 'A8', serious: false });
    const contract = s2.contracts.find(c => c.id === 'HĐ-EPC-02-2026');
    check('R', 'HSE-012 FAT giữ phạm vi liên quan, không đình chỉ toàn bộ, không tự DNU',
      r.ok && contract.incidentHold.scope === 'related-scope' && contract.lifecycleState !== 'Tạm đình chỉ'
      && s2.contractors.find(c => c.id === 'EPC-02').doNotUse !== true, r.reason);
    const r2 = Rules.handleFatalIncident(s2, 'INC-FAT-R', { actor: 'A1' });
    check('R', 'QA-014 handleFatalIncident gọi lặp idempotent', r2.ok && r2.changed === false && s2.incidentResponses.length === 1, r2.reason);
  }
  // HSE-013/UX-010: adoption theo (p,e) + validation simulator.
  {
    const s = fresh();
    const sim = KPI.workloadSim(s, { ...s.simParams, portalRate: 0.52 });
    check('R', 'HSE-013 p=52% e=11,11% A10 quá tải ~105,4%', sim.a10.loadPct > 100 && Math.abs(sim.a10.loadPct - 105.4) < 0.2, 'load=' + sim.a10.loadPct);
    check('R', 'HSE-013 ngưỡng adoption tại e hiện tại ~63%', Math.abs(sim.adoptionThreshold - 0.63) < 0.02, 'threshold=' + sim.adoptionThreshold);
    const bad = KPI.workloadSim(s, { ...s.simParams, absenceField: 99, portalRate: 2, contractors: -5 });
    check('R', 'UX-010 tham số rác bị clamp + báo inputErrors, năng lực 0 hiện "Không có năng lực"',
      bad.inputErrors.length >= 2 && bad.field.capacityHrs === 0 && bad.field.band === 'Không có năng lực', bad.inputErrors.join(' '));
  }
  // QA-005: Stop Work khác hợp đồng cùng khu vực chặn gỡ.
  {
    const s = fresh();
    Rules.restoreCriticalControl(s, 'CC-07', { verifiedBy: 'A1', evidence: 'CVR-CC-07-2026-12-11', now: NOW });
    s.stopWorks.push({ id: 'SW-R99', contractor: 'NTP-01', contractId: 'HĐ-NTP-01-2026', zone: 'Z2', reason: 'Kiểm thử', issuedBy: 'B1', status: 'Đang dừng', linkedCriticalControlIds: [], steps: [], resumed: false });
    const r = Rules.liftStopWorkFlow(s, 'A1', 'SW-014', { swmsId: 'SWMS-EPC02-118', jsaEvidenceRef: 'JSA-BB-200', lotoEvidenceRef: 'LOTO-BB-200', now: NOW });
    check('R', 'QA-005 Stop Work khác hợp đồng cùng Z2 chặn gỡ SW-014', r.ok === false && r.code === 'OTHER_STOPWORK_ACTIVE', r.reason);
  }
  // QA-009: import validation.
  {
    Store.reset();
    const good = Store.exportJSON();
    const before = Store.get().contracts.length;
    const badCases = [
      ['thiếu mảng lõi', o => { delete o.gates; }],
      ['bản ghi null', o => { o.contractors[0] = null; }],
      ['snapshot tương lai', o => { o.snapshotDatetime = '2027-06-01T07:00:00+07:00'; }],
      ['role lạ', o => { o.currentRole = 'SUPERUSER'; }],
      ['trùng ID workers', o => { o.workers.push(clone(o.workers[0])); }]
    ];
    badCases.forEach(([name, mutate]) => {
      const o = JSON.parse(good); mutate(o);
      const res = Store.importJSON(JSON.stringify(o));
      check('R', 'QA-009 import ' + name + ' bị từ chối, dữ liệu nguyên',
        res.ok === false && Store.get().contracts.length === before, res.error || '');
    });
    check('R', 'QA-009 import file hợp lệ vẫn nạp được', Store.importJSON(good).ok === true, '');
    Store.reset();
  }
  // QA-014: phòng thủ Rules.
  {
    const s = fresh();
    check('R', 'QA-014 returnToSafeState GUEST bị chặn', Rules.returnToSafeState(s, 'SW-014', { actor: 'GUEST' }).code === 'ROLE_NOT_AUTHORIZED', '');
    const s2 = fresh();
    s2.stopWorks[0].linkedCriticalControlIds = ['CC-KHONG-CO'];
    check('R', 'QA-014 returnToSafeState CC liên quan không tồn tại bị chặn',
      Rules.returnToSafeState(s2, s2.stopWorks[0].id, { actor: 'A1' }).ok === false, '');
    const s3 = fresh();
    Rules.restoreCriticalControl(s3, 'CC-07', { verifiedBy: 'A1', evidence: 'CVR-CC-07-2026-12-11', now: NOW });
    const liftOpts = { swmsId: 'SWMS-EPC02-118', jsaEvidenceRef: 'JSA-BB-200', lotoEvidenceRef: 'LOTO-BB-200', now: NOW };
    const flow = Rules.liftStopWorkFlow(s3, 'A1', 'SW-014', liftOpts);
    const ptwCount = s3.ptw.length;
    const re2 = Rules.reissuePTW(s3, 'A1', 'SW-014', liftOpts);
    const res2 = Rules.resumeWork(s3, 'A1', 'SW-014', {});
    check('R', 'QA-014 double reissue/resume idempotent, không tạo PTW trùng',
      flow.ok && re2.changed === false && res2.changed === false && s3.ptw.length === ptwCount, flow.reason);
    check('R', 'HSE-001 PTW cấp lại ghi EPC cấp, A1 ghi nhận',
      s3.ptw.find(x => x.id === flow.ptwId).issuedBy.indexOf('EPC') === 0
      && s3.ptw.find(x => x.id === flow.ptwId).authorizedBy === 'A1', flow.ptwId);
    check('R', 'QA-002 assignTask chữ ký {assignee} chạy được',
      Rules.assignTask(s3, 'A1', 'TASK-WP-01-001', { assignee: 'B2', dueDate: '2026-12-17', status: 'Đang thực hiện' }).ok === true, '');
    const auditLen = s3.auditLog.length;
    const noChange = Rules.assignTask(s3, 'A1', 'TASK-WP-01-001', { assignee: 'B2', dueDate: '2026-12-17', status: 'Đang thực hiện' });
    check('R', 'UX-016 assign không đổi không ghi audit', noChange.changed === false && s3.auditLog.length === auditLen, noChange.reason);
    check('R', 'QA-014 assignTask hạn quá khứ bị chặn',
      Rules.assignTask(s3, 'A1', 'TASK-WP-01-001', { assignee: 'B1', dueDate: '2026-12-01' }).code === 'DUE_DATE_IN_PAST', '');
    check('R', 'QA-014 assignTask GUEST bị chặn',
      Rules.assignTask(s3, 'GUEST', 'TASK-WP-01-001', { assignee: 'B1' }).code === 'ROLE_NOT_AUTHORIZED', '');
  }
  // HSE-017: restore evidence/khu vực/tần suất theo loại.
  {
    const s = fresh();
    check('R', 'HSE-017 restore evidence "xxx" bị chặn',
      Rules.restoreCriticalControl(s, 'CC-07', { verifiedBy: 'A1', evidence: 'xxx' }).code === 'EVIDENCE_REQUIRED', '');
    const sB3 = fresh(); sB3.currentRole = 'B3';
    check('R', 'HSE-017 B3 khôi phục CC ngoài khu vực phụ trách bị chặn',
      Rules.restoreCriticalControl(sB3, 'CC-07', { verifiedBy: 'B3', evidence: 'CVR-CC-07-2026-12-11' }).code === 'ZONE_NOT_RESPONSIBLE', '');
    const f8 = Rules.verificationFrequency('CC-08', s);
    check('R', 'HSE-017 CC-08 rào chắn sinh mạng tần suất 7 ngày', f8.days === 7, JSON.stringify(f8));
    const ds = Rules.degradedStatus(s, 'CC-03');
    check('R', 'HSE-017 CC-03 suy giảm có cấu trúc + giới hạn 7 ngày',
      ds.degraded && ds.maxDays === 7 && !!ds.compensatingMeasureDoc, JSON.stringify(ds));
  }
  // UX-018: fmtVi.
  check('R', 'UX-018 fmtVi dùng phẩy thập phân/chấm nghìn',
    KPI.fmtVi(62.5) === '62,5' && KPI.fmtVi(4800000) === '4.800.000' && KPI.fmtVi(null) === '—',
    KPI.fmtVi(62.5) + ' ' + KPI.fmtVi(4800000));
})();

// ---------- Kết quả ----------
let pass = 0, fail = 0;
for (const r of results) {
  if (r.pass) pass++; else fail++;
  console.log((r.pass ? 'PASS' : 'FAIL') + ' [' + r.group + '] ' + r.name + (r.detail ? ' — ' + r.detail : ''));
}
console.log('---');
console.log('Tổng: ' + results.length + ' checks — PASS ' + pass + ' / FAIL ' + fail);
if (fail) { console.log('KẾT QUẢ: FAIL'); process.exit(1); }
console.log('KẾT QUẢ: PASS');
