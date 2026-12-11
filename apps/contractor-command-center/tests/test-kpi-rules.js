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
  check('c', 'EPC-02 Performance Rating = 62,5', sc.performanceRating.score === 62.5, 'score=' + sc.performanceRating.score);
  check('c', 'EPC-02 hạng C', sc.performanceRating.grade === 'C', 'grade=' + sc.performanceRating.grade);
  const g = sc.performanceRating.groups;
  check('c', 'Nhóm CC 0 / Assurance 100 / CoW 75 / NCR-CAPA 75 / Competency 100',
    g.cc.bandScore === 0 && g.assurance.bandScore === 100 && g.cow.bandScore === 75 && g.ncrcapa.bandScore === 75 && g.competency.bandScore === 100,
    JSON.stringify({ cc: g.cc.bandScore, assurance: g.assurance.bandScore, cow: g.cow.bandScore, ncrcapa: g.ncrcapa.bandScore, competency: g.competency.bandScore }));
  check('c', 'CoW tính theo thời gian thực: 21/25 = 84% (vẫn band B)', g.cow.numerator === 21 && g.cow.denominator === 25 && g.cow.pct === 84, g.cow.numerator + '/' + g.cow.denominator + ' = ' + g.cow.pct + '%');
  check('c', 'Assurance 23/25 = 92% band A; Competency 49/52 ≈ 94,23% band A',
    g.assurance.numerator === 23 && g.assurance.denominator === 25 && g.competency.numerator === 49 && g.competency.denominator === 52, '');
  check('c', '4 đầu ra độc lập đều có mặt', !!sc.performanceRating && !!sc.criticalControlStatus && !!sc.operatingEligibility && !!sc.contractualStatus, '');
  check('c', 'CC Status: 01 mất hiệu lực (CC-07) / 04 hiệu lực / 00 suy giảm',
    eq(sc.criticalControlStatus.ineffective, ['CC-07']) && sc.criticalControlStatus.effective === 4 && sc.criticalControlStatus.degraded === 0, JSON.stringify(sc.criticalControlStatus));
  check('c', 'Eligibility: Tạm dừng có điều kiện (điện tạm Z2)', sc.operatingEligibility.status === 'Tạm dừng có điều kiện' && /Z2/.test(sc.operatingEligibility.scope || ''), sc.operatingEligibility.status + ' / ' + sc.operatingEligibility.scope);
  check('c', 'Contractual: Bình thường + yêu cầu HSEIP (không tự đình chỉ dù CC mất hiệu lực)',
    sc.contractualStatus.status === 'Bình thường' && sc.contractualStatus.hseipRequired === true, JSON.stringify(sc.contractualStatus));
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
  const r = Rules.restoreCriticalControl(s, 'CC-07', { verifiedBy: 'B1', evidence: 'CVR-CC-07-RESTORE-2026-12-11', now: NOW });
  check('d', 'Khôi phục CC-07 thành công (có người xác minh + bằng chứng)', r.ok === true && r.changed === true, r.reason);
  const flow = Rules.liftStopWorkFlow(s, 'A1', 'SW-014', { now: NOW, swmsApproved: true, swmsId: 'SWMS-EPC02-118' });
  check('d', 'A1 gỡ SW-014 qua đủ 4 bước sau xác minh', flow.ok === true && flow.steps.length === 4 && flow.steps.every(x => x.ok), JSON.stringify(flow.steps.map(x => x.step + ':' + x.ok)));
  const sw = s.stopWorks.find(x => x.id === 'SW-014');
  check('d', 'SW-014 trạng thái Đã gỡ, có PTW cấp lại, đã cho thực hiện lại',
    sw.status === 'Đã gỡ' && !!sw.reissuedPtwId && sw.resumed === true, 'status=' + sw.status + ' ptw=' + sw.reissuedPtwId);
  check('d', 'Audit log ghi đủ 4 bước', s.auditLog.filter(e => /stopwork|ptw-reissued|work-resumed/.test(e.action)).length >= 4, '');
  // A2 có ủy quyền DEL-001 được gỡ; A2 không ủy quyền cho lệnh khác thì bị chặn.
  const s2 = fresh();
  Rules.restoreCriticalControl(s2, 'CC-07', { verifiedBy: 'B1', evidence: 'CVR-CC-07-RESTORE-2026-12-11', now: NOW });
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
  const eaOk = Rules.requestExecutionAuthorization(s4, 'A1', 'WP-TEST-02', { now: NOW });
  check('d', 'G3 Đạt có điều kiện: A1 cấp ExecutionAuthorization được', eaOk.ok === true, eaOk.reason);
})();

// ---------- (e) Khôi phục CC không gỡ lệnh dừng khác ----------
(function () {
  const s = fresh();
  const before = s.stopWorks.map(x => x.id + ':' + x.status).join(',');
  const r = Rules.restoreCriticalControl(s, 'CC-07', { verifiedBy: 'B1', evidence: 'CVR-CC-07-RESTORE-2026-12-11', now: NOW });
  const after = s.stopWorks.map(x => x.id + ':' + x.status).join(',');
  check('e', 'Khôi phục CC-07 không đổi trạng thái bất kỳ Stop Work nào', r.ok === true && before === after && s.stopWorks.find(x => x.id === 'SW-014').status === 'Đang dừng', before + ' → ' + after);
  const r10 = Rules.restoreCriticalControl(s, 'CC-10', { verifiedBy: 'B2', evidence: 'CVR-CC-10-RESTORE-2026-12-11', now: NOW });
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
  check('e', 'EPC-02: không Do Not Use dù CC mất hiệu lực + hạng C', dnu02.stage === 'none', dnu02.stage + ' | ' + dnu02.note);
  const decideBlocked = Rules.decideDoNotUse(s, 'A1', 'EPC-02', 'approve', {});
  check('e', 'A1 KHÔNG được quyết Do Not Use (chỉ cấp có thẩm quyền hợp đồng/GĐDA)', decideBlocked.ok === false, 'code=' + decideBlocked.code);
  const decideOk = Rules.decideDoNotUse(s, 'contract-authority', 'EPC-02', 'approve', { basis: 'Test — quyết định mô phỏng' });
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
