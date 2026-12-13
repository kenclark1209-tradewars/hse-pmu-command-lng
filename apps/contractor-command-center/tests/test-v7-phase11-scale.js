/* CCC V7 PHASE 1.1-D — MOCK TEST QUY MÔ LỚN + E2E (OWNER REVIEW 10 tình huống).
   Dữ liệu QA riêng: 30 nhà thầu / 3.000 lao động / 300 thiết bị / 6 khu vực
   (tests/fixtures/scale-fixture.js) trên workspace trống riêng — không trộn
   workspace cá nhân mặc định (vẫn trống, kiểm ở cuối) hay Present fixture.
   Mỗi tình huống: test chạy thật + số đo (thao tác/thời gian/độ chính xác).
   Không tuyên bố PASS khi chưa đo; FAIL ghi kèm bằng chứng.
   Chạy: node tests/test-v7-phase11-scale.js */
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
  Engine = window.CCC.ObligationEngine, KPI = window.CCC.KPI, Rules = window.CCC.Rules;
const fixture = require('./fixtures/scale-fixture.js');
const NOW = '2026-12-13T09:00:00+07:00', TODAY = '2026-12-13';

let pass = 0, fail = 0; const fails = [];
const scenarios = {}; // n -> {checks, fails, measures[]}
let currentScenario = 0;
function check(name, cond, detail) {
  const sc = scenarios[currentScenario] || (scenarios[currentScenario] = { checks: 0, fails: 0, measures: [] });
  sc.checks++;
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; sc.fails++; fails.push(name); console.log('FAIL ' + name + (detail ? ' — ' + detail : '')); }
}
function measure(label, value) {
  const sc = scenarios[currentScenario] || (scenarios[currentScenario] = { checks: 0, fails: 0, measures: [] });
  sc.measures.push(label + '=' + value);
  console.log('MEASURE S' + currentScenario + ' ' + label + '=' + value);
}
function finding(text) { console.log('FINDING S' + currentScenario + ' ' + text); }
function timed(label, fn) {
  const t0 = Date.now(); const r = fn(); const ms = Date.now() - t0;
  measure(label, ms + 'ms'); return { r, ms };
}
function hrefs(html) {
  return [...html.matchAll(/href="([^"]+)"/g)].map(m => m[1].replace(/&amp;/g, '&'));
}
function hrefTargetExists(st, href) {
  const q = href.split('?')[1] || '';
  const params = new URLSearchParams(q);
  const coll = params.get('coll'), id = params.get('id');
  if (coll && id) {
    const arr = coll === 'simops' ? (st.simops.scenarios || []) : (st[coll] || []);
    return arr.some(x => x.id === id);
  }
  if (params.get('c')) return st.contractors.some(c => c.id === params.get('c'));
  if (params.get('contract')) return st.contracts.some(c => c.id === params.get('contract'));
  return href.startsWith('#/');
}

/* ===== Dựng dữ liệu quy mô + sync nghĩa vụ ===== */
currentScenario = 0;
const built = timed('fixtureBuild', () => fixture.buildScaleState(W, { now: NOW }));
let st = built.r.state; const meta = built.r.meta;
check('D00 fixture dựng không lỗi qua API thật', meta.buildErrors.length === 0,
  meta.buildErrors.slice(0, 3).join(' | '));
check('D00 quy mô đúng 30 nhà thầu/30 hợp đồng/3.000 lao động/300 thiết bị/6 khu vực',
  st.contractors.length === 30 && st.contracts.length === 30
  && st.workers.length === 3000 && st.equipment.length === 300
  && new Set(st.contracts.map(c => c.zone)).size === 6,
  [st.contractors.length, st.contracts.length, st.workers.length, st.equipment.length].join('/'));
measure('requirements', st.requirements.length);
measure('documentsAccepted', st.documents.length);
const sync1 = timed('syncObligationTasks#1', () => V7.syncObligationTasks(st, { now: NOW }));
check('D00 sync sinh nhiệm vụ nghĩa vụ quy mô lớn (>50.000) không trùng mã',
  sync1.r.ok && st.obligationTasks.length > 50000
  && new Set(st.obligationTasks.map(t => t.id)).size === st.obligationTasks.length,
  'tasks=' + st.obligationTasks.length);
measure('obligationTasks', st.obligationTasks.length);
measure('autoLinked', sync1.r.autoLinked);
const sync2 = timed('syncObligationTasks#2(idempotent)', () => V7.syncObligationTasks(st, { now: NOW }));
check('D00 sync lại không sinh trùng', sync2.r.created === 0, 'created=' + sync2.r.created);

/* ===== S1: Trưởng ban HSSE mở Daily đầu ca, xác định can thiệp ≤30 giây ===== */
currentScenario = 1;
const dailyRender = timed('renderDaily', () => V7.renderDaily(st, W, NOW));
const daily = timed('dailyCommand', () => V7.dailyCommand(st, W, NOW)).r;
check('S1-01 render Daily xong trong ngân sách 30 giây đầu ca (đo thật)',
  dailyRender.ms < 30000, dailyRender.ms + 'ms');
check('S1-02 Priority Action Center chứa Stop Work seeded SW-D07 ở vị trí đầu (P1)',
  daily.priority.length > 0 && daily.priority[0].kind === 'STOP_WORK'
  && daily.priority[0].label.includes('SW-D07'),
  daily.priority[0] && daily.priority[0].label);
check('S1-03 Priority chứa đủ ngoại lệ seeded: eligibility D05, CC D09, SIMOPS, nghĩa vụ quá hạn',
  daily.priority.some(x => x.kind === 'ELIGIBILITY' && x.label.includes('HD-D05'))
  && daily.priority.some(x => x.kind === 'CC' && x.label.includes('CC-D09'))
  && daily.priority.some(x => x.kind === 'SIMOPS' && x.label.includes('SIMOPS-D01'))
  && daily.priority.some(x => x.kind === 'OVERDUE'));
check('S1-04 Daily HTML hiển thị 5 lớp + UNKNOWN có mặt thực tế + PTW quá hạn/UNKNOWN validity',
  ['dailyLayer1', 'dailyLayer2', 'dailyLayer3', 'dailyLayer4', 'dailyLayer5']
    .every(id => dailyRender.r.includes(id))
  && dailyRender.r.includes('UNKNOWN')
  && daily.overview.ptwValid === meta.ptwOpenValid
  && daily.overview.ptwUnknownValidity === meta.ptwOpenUnknownValidity,
  JSON.stringify(daily.overview));
const priorityHrefs = daily.priority.slice(0, 12).map(x => x.href);
check('S1-05 drill-down 12 ngoại lệ đầu Priority đều tới đúng bản ghi tồn tại (1 thao tác bấm)',
  priorityHrefs.every(h => hrefTargetExists(st, h)), priorityHrefs.join(' | '));
measure('priorityItems', daily.priority.length);
measure('thaoTacToiBanGhi', '2 (mở Daily -> bấm Xử lý)');
measure('dailyHtmlKB', Math.round(dailyRender.r.length / 1024));

/* ===== S2: Nhà thầu không đủ điều kiện → đúng bản ghi xử lý ≤3 thao tác ===== */
currentScenario = 2;
const eligRow = daily.eligibilityOverview.find(r => r.contract.id === 'HD-D05');
check('S2-01 Daily lớp 3 đánh dấu HD-D05 không đủ điều kiện (5 lao động chưa induction)',
  !!eligRow && eligRow.eligibility.downgrade === 'no-induction'
  && /5\/100/.test(eligRow.eligibility.reason),
  eligRow && eligRow.eligibility.reason);
const render360 = timed('render360(NT-D05)', () => V7.render360(st, W, 'NT-D05', NOW));
check('S2-02 thao tác 1: link 360 từ Daily tới đúng nhà thầu NT-D05',
  eligRow.href === '#/ws-contractors?c=NT-D05&tab=command360'
  && render360.r.includes('NT-D05') && render360.r.includes('Contractor 360'));
check('S2-03 360 hiển thị lý do hạ cấp + danh sách lao động chưa induction để xử lý',
  /chưa xác nhận induction/.test(render360.r) && render360.r.includes('LD-D05-96'));
const oblHref360 = hrefs(render360.r).find(h => h.includes('tab=obligations'));
check('S2-04 thao tác 2: từ 360 tới Obligation Center đúng nhà thầu (tổng ≤3 thao tác)',
  !!oblHref360 && oblHref360.includes('c=NT-D05'), oblHref360 || 'không có link obligations trong 360');
const oblD05 = timed('renderObligations(NT-D05)', () =>
  V7.renderObligations(st, W, 'NT-D05', NOW, { view: 'overdue', page: 1, pageSize: 25 }));
check('S2-05 Obligation Center NT-D05 render được danh sách quá hạn để xử lý',
  oblD05.r.includes('Obligation Center') && /Quá hạn/.test(oblD05.r));
measure('thaoTac', '3 (Daily -> 360 -> Obligation Center)');

/* ===== S6 (đọc, trước khi các tình huống khác sửa nhiệm vụ):
   Obligation Center lọc/sắp/phân trang trên hàng chục nghìn nhiệm vụ ===== */
currentScenario = 6;
const allTasks = st.obligationTasks;
const nowMs = new Date(NOW).getTime();
const independent = {
  all: allTasks.length,
  /* Phase 1.2: một định nghĩa quá hạn dùng chung (Engine.isOverdue):
     chưa VERIFIED, còn áp dụng, dueAt < now — kể cả SUBMITTED. */
  overdue: allTasks.filter(t => t.state !== 'VERIFIED'
    && t.lifecycleStatus !== 'NOT_APPLICABLE' && t.dueAt
    && new Date(t.dueAt).getTime() < nowMs).length,
  awaiting: allTasks.filter(t => t.state === 'SUBMITTED').length,
  blocking: allTasks.filter(t => t.blocking && (t.blocking.blocks || []).length
    && t.state !== 'VERIFIED').length,
  pending: allTasks.filter(t => t.authorityPending && t.state !== 'VERIFIED').length
};
const filterOverdue = timed('filterObligations(overdue,all)', () =>
  V7.filterObligations(allTasks, { view: 'overdue', role: 'A1' }, NOW));
check('S6-01 lọc quá hạn: số dòng + tab count khớp đếm độc lập',
  filterOverdue.r.rows.length === independent.overdue
  && filterOverdue.r.counts.overdue === independent.overdue,
  'rows=' + filterOverdue.r.rows.length + ' independent=' + independent.overdue);
check('S6-02 tab counts khớp đếm độc lập (all/chờ xác minh/chặn/PENDING)',
  filterOverdue.r.counts.all === independent.all
  && filterOverdue.r.counts['awaiting-verify'] === independent.awaiting
  && filterOverdue.r.counts.blocking === independent.blocking
  && filterOverdue.r.counts['pending-approval'] === independent.pending,
  JSON.stringify(filterOverdue.r.counts) + ' vs ' + JSON.stringify(independent));
const sorted = timed('filterObligations(overdue,due-asc)', () =>
  V7.filterObligations(allTasks, { view: 'overdue', sort: 'due-asc', role: 'A1' }, NOW)).r;
check('S6-03 sắp xếp hạn tăng dần đơn điệu trên toàn bộ kết quả quá hạn',
  sorted.rows.every((t, i) => i === 0
    || String(sorted.rows[i - 1].dueAt || '') <= String(t.dueAt || '')));
const search = timed('filterObligations(search LD-D05-96)', () =>
  V7.filterObligations(allTasks, { view: 'all', q: 'LD-D05-96', role: 'A1' }, NOW)).r;
check('S6-04 tìm kiếm theo đối tượng trả đúng nhiệm vụ của lao động đó',
  search.rows.length > 0 && search.rows.every(t => t.subjectId === 'LD-D05-96'),
  'rows=' + search.rows.length);
const pageSize = 100;
const totalPages = Math.ceil(independent.overdue / pageSize);
const page1 = timed('renderObligations(all,overdue,p1)', () =>
  V7.renderObligations(st, W, null, NOW, { view: 'overdue', page: 1, pageSize })).r;
const pageLast = timed('renderObligations(all,overdue,last)', () =>
  V7.renderObligations(st, W, null, NOW, { view: 'overdue', page: totalPages, pageSize })).r;
check('S6-05 phân trang: trang đầu/cuối khác nhau, hiển thị tổng + số trang đúng',
  page1 !== pageLast && page1.includes('Trang <b>1/' + totalPages + '</b>')
  && pageLast.includes('Trang <b>' + totalPages + '/' + totalPages + '</b>'),
  'totalPages=' + totalPages);
measure('overdueRows', independent.overdue);
measure('totalPages@100', totalPages);

/* ===== S9: Dashboard UNKNOWN vs thực tế + KPI chính xác ===== */
currentScenario = 9;
const kpi = timed('kpiSummary', () => W.kpiSummary(st, NOW)).r;
check('S9-01 chưa điểm danh hôm nay: có mặt thực tế = UNKNOWN (null), khai báo 3.000, kế hoạch 3.000',
  daily.overview.presentToday === null && daily.overview.presentKnown === false
  && daily.overview.declaredWorkers === 3000 && daily.overview.plannedWorkers === 3000
  && daily.overview.unknowns.some(u => /UNKNOWN/.test(u) && /có mặt/.test(u)));
check('S9-02 KPI khớp seed độc lập: 30/30/3.000, giờ 800, recordable 2, LTI 1, TRIR/LTIR theo công thức',
  kpi.contractors === 30 && kpi.contracts === 30 && kpi.workers === 3000
  && kpi.hours === meta.hoursYesterday && kpi.recordableCases === meta.recordableIncidents
  && kpi.ltiCases === meta.ltiIncidents
  && kpi.trir === Math.round(2 * 200000 / 800 * 100) / 100
  && kpi.ltir === Math.round(1 * 200000 / 800 * 100) / 100,
  JSON.stringify(kpi));
check('S9-03 PTW/NCR/StopWork KPI khớp seed (23 mở, 6 NCR mở, 1 Stop Work, NCR đóng 25%)',
  kpi.openPtw === 23 && kpi.openNcr === meta.ncrOpen
  && kpi.openStopWork === meta.openStopWorks && kpi.ncrClosedPct === 25,
  JSON.stringify(kpi));
const overdueDefs = {
  dailyPastDueTotal: daily.overview.overduePastDueTotal,
  summarizeOverdue: daily.obligationSummary.overdueTaskIds.length,
  obligationTabOverdue: independent.overdue
};
measure('overdueDefinitions', JSON.stringify(overdueDefs));
finding('Phase 1.2: một định nghĩa quá hạn dùng chung Daily/summarize/tab: '
  + JSON.stringify(overdueDefs));
check('S9-05 Phase 1.2: Daily = summarize = tab quá hạn (một định nghĩa chung)',
  overdueDefs.dailyPastDueTotal === overdueDefs.summarizeOverdue
  && overdueDefs.summarizeOverdue === overdueDefs.obligationTabOverdue,
  JSON.stringify(overdueDefs));
/* Điểm danh hôm nay 123 người -> có mặt thực tế phải thành số thật. */
for (let h = 1; h <= 100; h++) {
  W.addOperational(st, 'workHoursRecords', { code: 'WH-TODAY-D01-' + h, contractId: 'HD-D01',
    workerId: 'LD-D01-' + String(h).padStart(2, '0'), workDate: TODAY, hoursWorked: 4 });
}
for (let h = 1; h <= 23; h++) {
  W.addOperational(st, 'workHoursRecords', { code: 'WH-TODAY-D02-' + h, contractId: 'HD-D02',
    workerId: 'LD-D02-' + String(h).padStart(2, '0'), workDate: TODAY, hoursWorked: 4 });
}
const dailyAfter = timed('dailyCommand(after check-in)', () => V7.dailyCommand(st, W, NOW)).r;
check('S9-04 sau điểm danh 123 người: có mặt thực tế = 123 (không còn UNKNOWN), khai báo vẫn 3.000',
  dailyAfter.overview.presentToday === 123 && dailyAfter.overview.presentKnown === true
  && dailyAfter.overview.declaredWorkers === 3000,
  JSON.stringify(dailyAfter.overview));

/* ===== Helper xác minh nghĩa vụ chặn cổng (bằng chứng bản ghi thật) ===== */
function evidenceRecordFor(task) {
  /* Phase 1.2 P0-1: bằng chứng đúng đối tượng (xem test-v7-phase12). */
  const doc = (st.documents || []).find(d => (task.drLinks || []).includes(d.catalogueCode)
    && d.contractId === task.contractId && /Đạt/.test(d.status) && !/Không/.test(d.status)
    && V7.validateEvidenceRecord(st, task, d.id, NOW).ok);
  if (doc) return doc.id;
  const contract = (st.contracts || []).find(c => c.id === task.contractId);
  const ev = { id: 'EVQA-S-' + (++evidenceRecordFor.seq), contractId: task.contractId || null,
    catalogueCode: (task.drLinks || [])[0] || 'EV-QA', status: 'Đạt', version: 1,
    expiryDate: '2028-12-31', validFrom: '2026-01-01', validTo: '2028-12-31',
    subjectType: task.subjectType, subjectId: task.subjectId,
    coveredSubjectIds: [task.subjectId], zone: contract ? contract.zone : '',
    submittedByRole: 'EPC', reviewer: 'A4' };
  st.documents.push(ev);
  return ev.id;
}
evidenceRecordFor.seq = 0;
function verifyGateBlockers(action, contractId, scope) {
  let verified = 0;
  for (let round = 0; round < 6; round++) {
    const blockers = W.obligationGateBlockers(st, action, contractId, NOW, scope || {});
    if (!blockers.length) return { ok: true, verified };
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
        const sr = V7.submitTaskEvidence(st, t.id, evidenceRecordFor(t), performer, { now: NOW });
        if (!sr.ok) { if (process.env.DEBUG_OBL) console.log('SUBMIT-FAIL', t.id, performer, sr.error); return; }
      }
      const vr = V7.verifyTaskEvidence(st, t.id, 'approve', verifier, { now: NOW });
      if (vr.ok) { progressed = true; verified++; }
      else if (process.env.DEBUG_OBL) console.log('VERIFY-FAIL', t.id, verifier, vr.error);
    });
    if (!progressed) return { ok: false, verified, remaining: blockers.length };
  }
  return { ok: W.obligationGateBlockers(st, action, contractId, NOW, scope || {}).length === 0, verified };
}
function prepareContractForWork(contractId, workerIds, equipmentIds) {
  fixture.acceptGate(W, st, contractId, 'G4', NOW);
  workerIds.forEach(id => fixture.acceptSubject(W, st, 'worker', id));
  equipmentIds.forEach(id => fixture.acceptSubject(W, st, 'equipment', id));
}

/* ===== S3: Việc nguy hiểm chưa sinh nghĩa vụ/thiếu bằng chứng → chặn đúng cổng ===== */
currentScenario = 3;
/* Xóa nhiệm vụ của HD-D26 để mô phỏng "chưa sinh" trong chính dữ liệu quy mô. */
const tasksBeforeS3 = st.obligationTasks.length;
st.obligationTasks = st.obligationTasks.filter(t => t.contractId !== 'HD-D26');
const gateNotGenerated = timed('obligationGateBlockers(WORK_START,HD-D26,chưa sinh)', () =>
  W.obligationGateBlockers(st, 'WORK_START', 'HD-D26', NOW,
    { workPlanId: 'WP-D26', workerIds: ['LD-D26-01', 'LD-D26-02'],
      equipmentIds: ['TB-D26-01'], zone: 'Khu B' }));
check('S3-01 chưa sinh nhiệm vụ ≠ tuân thủ: cổng WORK_START tự sync và vẫn chặn',
  gateNotGenerated.r.length > 0
  && st.obligationTasks.some(t => t.contractId === 'HD-D26'),
  'blockers=' + gateNotGenerated.r.length);
measure('tasksRegeneratedD26', st.obligationTasks.length - (tasksBeforeS3
  - (tasksBeforeS3 - st.obligationTasks.length)) );
const eaBlocked = timed('authorizeExecution(WP-D26)', () =>
  W.authorizeExecution(st, 'WP-D26', { now: NOW }));
check('S3-02 EA việc nguy hiểm bị chặn khi chưa đủ hồ sơ/tổ đội/SWMS/CC/nghĩa vụ',
  eaBlocked.r.ok === false && eaBlocked.r.blocked === true
  && (eaBlocked.r.reasons || []).length >= 3,
  JSON.stringify((eaBlocked.r.reasons || []).slice(0, 3)));
const ptwBlocked = timed('addOperational(ptw,HD-D26)', () =>
  W.addOperational(st, 'ptw', { code: 'PTW-D26-X', contractId: 'HD-D26',
    title: 'PTW việc nguy hiểm chưa đủ điều kiện', zone: 'Khu B',
    swmsApproved: true, evidenceRef: 'PTW-D26-001', status: 'Đang thực hiện',
    workerIds: ['LD-D26-01'], equipmentIds: ['TB-D26-01'] }, { now: NOW }));
check('S3-03 ghi/cấp PTW bị chặn đúng cổng (checkbox SWMS không thay bằng chứng)',
  ptwBlocked.r.ok === false && ptwBlocked.r.blocked === true
  && !st.ptw.some(p => p.id === 'PTW-D26-X'),
  ptwBlocked.r.error || '');

/* ===== S4: Chứng chỉ/thiết bị/hồ sơ hết hiệu lực sau khi EA đã cấp ===== */
currentScenario = 4;
prepareContractForWork('HD-D02', ['LD-D02-01', 'LD-D02-02'], ['TB-D02-01']);
const verifyWS = timed('verifyGateBlockers(WORK_START,HD-D02)', () =>
  verifyGateBlockers('WORK_START', 'HD-D02',
    { workPlanId: 'WP-D02', workerIds: ['LD-D02-01', 'LD-D02-02'],
      equipmentIds: ['TB-D02-01'], zone: 'Khu B' }));
check('S4-01 chuẩn bị đủ điều kiện: xác minh hết nghĩa vụ chặn WORK_START của tổ đội',
  verifyWS.r.ok === true, JSON.stringify(verifyWS.r));
measure('verifiedBlockers', verifyWS.r.verified);
const eaOk = timed('authorizeExecution(WP-D02)', () =>
  W.authorizeExecution(st, 'WP-D02', { now: NOW }));
check('S4-02 EA được cấp khi đủ điều kiện phạm vi', eaOk.r.ok === true,
  JSON.stringify(eaOk.r.reasons || eaOk.r.error || ''));
const eaRecord = st.executionAuthorizations.find(x => x.workPlanId === 'WP-D02');
/* Hết hiệu lực sau EA: kiểm định thiết bị + chứng chỉ giám sát + 1 hồ sơ G3. */
const equipD02 = st.equipment.find(x => x.id === 'TB-D02-01');
equipD02.inspectionExpiry = '2026-12-12';
const supD02 = st.workers.find(x => x.id === 'LD-D02-01');
supD02.certExpiry = '2026-12-12';
const docD02 = st.documents.find(d => d.contractId === 'HD-D02' && /Đạt/.test(d.status));
if (docD02) docD02.expiryDate = '2026-12-12';
const readinessAfter = timed('ptwReadiness(HD-D02,sau hết hạn)', () =>
  V7.ptwReadiness(st, W, { contractId: 'HD-D02', workPlanId: 'WP-D02' }, NOW));
check('S4-03 phát hiện thiết bị hết kiểm định: bước thiết bị PTW readiness = Không đạt, chưa sẵn sàng',
  readinessAfter.r.ready === false
  && readinessAfter.r.steps.find(s => s.key === 'equipment').state === 'fail',
  readinessAfter.r.steps.map(s => s.key + ':' + s.state).join(','));
W.createWorkPlan(st, { code: 'WP-D02-B', contractId: 'HD-D02',
  name: 'Việc nâng hạ tiếp theo Khu B', scope: 'Nâng hạ Khu B', zone: 'Khu B',
  workType: 'lifting', plannedStartDate: TODAY, plannedEndDate: TODAY });
const wpB = st.workPlans.find(w => w.id === 'WP-D02-B');
wpB.workerIds = ['LD-D02-01', 'LD-D02-02']; wpB.supervisorId = 'LD-D02-01';
wpB.equipmentIds = ['TB-D02-01']; wpB.criticalControlIds = ['CC-D02'];
const eaAfter = timed('authorizeExecution(WP-D02-B,sau hết hạn)', () =>
  W.authorizeExecution(st, 'WP-D02-B', { now: NOW }));
check('S4-04 EA việc mới bị chặn sau khi chứng chỉ/thiết bị/hồ sơ hết hiệu lực',
  eaAfter.r.ok === false && eaAfter.r.blocked === true,
  JSON.stringify((eaAfter.r.reasons || []).slice(0, 4)));
const gateAfter = W.gateEvaluation(st, 'HD-D02', 'G3', NOW);
check('S4-05 hồ sơ hết hiệu lực làm cổng G3 có blocker trở lại (hạ trạng thái hồ sơ)',
  gateAfter.blockers.length > 0, 'blockers=' + gateAfter.blockers.length);
const validityS4 = W.refreshOperationalEligibility(st, { now: NOW, skipSync: true });
finding('Bản ghi EA đã cấp WP-D02 status="' + (eaRecord && eaRecord.status)
  + '" (quyết định lịch sử giữ nguyên) — Phase 1.2 P0-2: currentValidity='
  + JSON.stringify(eaRecord && eaRecord.currentValidity && eaRecord.currentValidity.state)
  + ', cảnh báo P1=' + validityS4.alerts.length + '.');
measure('eaRecordStatusAfterExpiry', eaRecord && eaRecord.status);
check('S4-06 Phase 1.2: EA cũ mất hiệu lực hiện tại + cảnh báo P1, lịch sử giữ nguyên',
  !!(eaRecord && eaRecord.currentValidity && eaRecord.currentValidity.valid === false
    && eaRecord.status === 'Đã cho phép bắt đầu'
    && validityS4.alerts.some(a => a.priority === 'P1' && a.workPlanId === 'WP-D02')),
  JSON.stringify(eaRecord && eaRecord.currentValidity));

/* ===== S5: SIMOPS nhiều nhà thầu cùng khu vực ===== */
currentScenario = 5;
const dailyS5 = timed('dailyCommand(SIMOPS)', () => V7.dailyCommand(st, W, NOW)).r;
check('S5-01 Daily hiển thị 2 SIMOPS chưa đóng Khu A + drill-down đúng bản ghi',
  dailyS5.simopsOpen.length === meta.simopsOpen
  && dailyS5.questions[3].items.some(i => i.label.includes('SIMOPS-D01')
    && i.href.includes('coll=simops') && i.href.includes('SIMOPS-D01')),
  'simopsOpen=' + dailyS5.simopsOpen.length);
const simConflicts = timed('KPI.simopsConflicts', () => KPI.simopsConflicts(st, NOW)).r;
measure('simopsPtwConflictPairs', simConflicts.count);
finding('Cặp PTW xung đột theo ma trận loại việc cùng khu/chồng giờ: ' + simConflicts.count
  + ' cặp (cần phối hợp ' + simConflicts.needsCoordination + ').');
/* Cấp PTW Hàn cắt Khu B cho HD-D08 khi PTW-D02 Nâng hạ Khu B đang mở. */
prepareContractForWork('HD-D08', ['LD-D08-01', 'LD-D08-02'], ['TB-D08-01']);
const verifyPtw = timed('verifyGateBlockers(PTW_ISSUE,HD-D08)', () =>
  verifyGateBlockers('PTW_ISSUE', 'HD-D08',
    { workPlanId: 'WP-D08', workerIds: ['LD-D08-01', 'LD-D08-02'],
      equipmentIds: ['TB-D08-01'], zone: 'Khu B', swmsId: 'SWMS-D08' }));
check('S5-02 chuẩn bị HD-D08 qua cổng nghĩa vụ PTW_ISSUE để cô lập rule SIMOPS',
  verifyPtw.r.ok === true, JSON.stringify(verifyPtw.r));
st.currentRole = 'A4';
const ptwSimopsBlocked = timed('Rules.issuePTW(Hàn cắt,Khu B)', () =>
  Rules.issuePTW(st, 'A4', { id: 'PTW-D08-SIMOPS', contractId: 'HD-D08', zone: 'Khu B',
    type: 'Hàn cắt', swmsId: 'SWMS-D08', workerIds: ['LD-D08-01', 'LD-D08-02'],
    supervisorId: 'LD-D08-01', equipmentIds: ['TB-D08-01'],
    criticalControlIds: ['CC-D08'], workPlanId: 'WP-D08',
    jsaEvidenceRef: 'JSA-BB-D08-001', crewEvidenceRef: 'CREW-BB-D08-001',
    equipmentEvidenceRef: 'EQ-BB-D08-001' }, { now: NOW }));
check('S5-03 PTW xung đột SIMOPS bị chặn trước khi cấp (SIMOPS_CONFLICT)',
  ptwSimopsBlocked.r.ok === false && ptwSimopsBlocked.r.code === 'SIMOPS_CONFLICT',
  ptwSimopsBlocked.r.code + ': ' + (ptwSimopsBlocked.r.reason || ''));
const ptwSimopsOk = timed('Rules.issuePTW(tách biệt+A4)', () =>
  Rules.issuePTW(st, 'A4', { id: 'PTW-D08-SIMOPS', contractId: 'HD-D08', zone: 'Khu B',
    type: 'Hàn cắt', swmsId: 'SWMS-D08', workerIds: ['LD-D08-01', 'LD-D08-02'],
    supervisorId: 'LD-D08-01', equipmentIds: ['TB-D08-01'],
    criticalControlIds: ['CC-D08'], workPlanId: 'WP-D08',
    jsaEvidenceRef: 'JSA-BB-D08-001', crewEvidenceRef: 'CREW-BB-D08-001',
    equipmentEvidenceRef: 'EQ-BB-D08-001' },
    { now: NOW, simopsSeparationDoc: 'BB-SIMOPS-D08-001', a4VerifiedBy: 'A4' }));
st.currentRole = 'A1';
check('S5-04 có biện pháp tách biệt bằng văn bản + A4 xác nhận thì điều phối được (PTW mô phỏng)',
  ptwSimopsOk.r.ok === true && ptwSimopsOk.r.ptw.simulation === true
  && /PENDING APPROVAL/.test(ptwSimopsOk.r.ptw.authorityStatus),
  ptwSimopsOk.r.code + ': ' + (ptwSimopsOk.r.reason || ''));

/* ===== S7: Đổi kế hoạch/phạm vi → không trùng, không xóa lịch sử ===== */
currentScenario = 7;
const verifiedSample = st.obligationTasks.find(t => t.contractId === 'HD-D03'
  && t.state === 'VERIFIED' && t.history.length > 0);
const historyBefore = verifiedSample ? JSON.stringify(verifiedSample.history) : '';
const idsBefore = new Set(st.obligationTasks.map(t => t.id));
const wpD03 = st.workPlans.find(w => w.id === 'WP-D03');
wpD03.plannedStartDate = '2026-12-20'; wpD03.plannedEndDate = '2026-12-27';
wpD03.scope = 'Thi công confined-space tại Khu C — phạm vi đã đổi (QA)';
W.updateOperational(st, 'workers', 'LD-D03-100', { status: 'Đã rút quân' },
  { actor: 'A1', reason: 'QA S7 rút quân' });
W.addOperational(st, 'workers', { code: 'LD-D03-101', contractId: 'HD-D03',
  name: 'Lao động QA bổ sung D03', role: 'Thợ 1', zone: 'Khu C',
  inductionDate: '2026-12-12', inductionCompleted: true, insuranceCovered: true,
  healthExpiry: '2027-12-31', certExpiry: '2027-12-31' });
const syncS7 = timed('syncObligationTasks(sau đổi kế hoạch)', () =>
  V7.syncObligationTasks(st, { now: NOW }));
check('S7-01 đổi kế hoạch/rút quân/bổ sung người: không trùng mã nhiệm vụ',
  new Set(st.obligationTasks.map(t => t.id)).size === st.obligationTasks.length);
check('S7-02 lịch sử nhiệm vụ đã xác minh giữ nguyên sau sync đổi phạm vi',
  !!verifiedSample && JSON.stringify(verifiedSample.history) === historyBefore
  && verifiedSample.state === 'VERIFIED');
const demobTasks = st.obligationTasks.filter(t => t.subjectId === 'LD-D03-100');
check('S7-03 nhiệm vụ lao động rút quân ngừng áp dụng (NOT_APPLICABLE), giữ bản ghi+lịch sử',
  demobTasks.length > 0
  && demobTasks.every(t => t.state === 'VERIFIED' || t.lifecycleStatus === 'NOT_APPLICABLE')
  && demobTasks.some(t => t.history.some(h => h.action === 'NOT_APPLICABLE')),
  'demobTasks=' + demobTasks.length);
check('S7-04 lao động bổ sung được sinh nhiệm vụ mới, nhiệm vụ cũ không bị xóa',
  st.obligationTasks.some(t => t.subjectId === 'LD-D03-101')
  && (() => { const idsAfter = new Set(st.obligationTasks.map(t => t.id));
      return [...idsBefore].every(id => idsAfter.has(id)); })());
measure('syncCreated', syncS7.r.created);
measure('syncSuperseded', syncS7.r.superseded);
measure('syncUpdatedDue', syncS7.r.updated);

/* ===== S8: Nộp/xác minh/tái sử dụng bằng chứng đúng thẩm quyền ===== */
currentScenario = 8;
const taskS8 = st.obligationTasks.find(t => t.contractId === 'HD-D04'
  && t.state === 'OPEN' && t.subjectType === 'contract'
  && (t.performRoleCodes || []).length && (t.verifyRoleCodes || []).length);
check('S8-00 chọn được nhiệm vụ OPEN cấp hợp đồng HD-D04 để kiểm thẩm quyền', !!taskS8);
if (taskS8) {
  const performer = taskS8.performRoleCodes[0];
  const verifier = taskS8.verifyRoleCodes.find(r => r !== performer) || taskS8.verifyRoleCodes[0];
  const wrongPerformer = ['A7', 'A8', 'SEC', 'B3'].find(r =>
    !taskS8.performRoleCodes.includes(r) && !taskS8.verifyRoleCodes.includes(r));
  check('S8-01 bằng chứng bịa (không có bản ghi thật) bị chặn',
    V7.submitTaskEvidence(st, taskS8.id, 'BB-FAKE-D04-001', performer, { now: NOW }).ok === false
    && taskS8.state === 'OPEN');
  check('S8-02 GUEST và sai vai thực hiện không nộp được',
    V7.submitTaskEvidence(st, taskS8.id, 'INS-D04', 'GUEST', { now: NOW }).ok === false
    && V7.submitTaskEvidence(st, taskS8.id, 'INS-D04', wrongPerformer, { now: NOW }).ok === false
    && taskS8.state === 'OPEN');
  const subOk = timed('submitTaskEvidence(đúng vai)', () =>
    V7.submitTaskEvidence(st, taskS8.id, 'INS-D04', performer, { now: NOW }));
  check('S8-03 đúng vai thực hiện + bằng chứng bản ghi thật đúng hợp đồng nộp được',
    subOk.r.ok === true && taskS8.state === 'SUBMITTED',
    subOk.r.error || '');
  check('S8-04 người nộp tự xác minh và sai vai xác minh đều bị chặn',
    V7.verifyTaskEvidence(st, taskS8.id, 'approve', performer, { now: NOW }).ok === false
    && V7.verifyTaskEvidence(st, taskS8.id, 'approve', wrongPerformer, { now: NOW }).ok === false
    && taskS8.state === 'SUBMITTED');
  const verOk = timed('verifyTaskEvidence(đúng thẩm quyền)', () =>
    V7.verifyTaskEvidence(st, taskS8.id, 'approve', verifier, { now: NOW }));
  check('S8-05 đúng vai xác minh (khác người nộp) xác minh đạt',
    verOk.r.ok === true && taskS8.state === 'VERIFIED', verOk.r.error || '');
  const candidates = timed('evidenceReuseCandidates(INS-D04)', () =>
    V7.evidenceReuseCandidates(st, taskS8.id, 'INS-D04', NOW));
  measure('reuseCandidates', candidates.r.ok ? candidates.r.taskIds.length : candidates.r.error);
  if (candidates.r.ok && candidates.r.taskIds.length) {
    const subset = candidates.r.taskIds.slice(0, 3);
    const applied = V7.applyEvidenceToEquivalents(st, taskS8.id, 'INS-D04', subset,
      performer, { now: NOW });
    check('S8-06 tái sử dụng bằng chứng cho nghĩa vụ tương đương qua validate từng nhiệm vụ',
      applied.applied.length >= 1,
      JSON.stringify(applied.rejected.slice(0, 2)));
    measure('reuseApplied', applied.applied.length + '/' + subset.length);
  } else {
    finding('Không có ứng viên tái sử dụng cho INS-D04: ' + JSON.stringify(candidates.r));
    check('S8-06 tái sử dụng bằng chứng cho nghĩa vụ tương đương qua validate từng nhiệm vụ',
      false, 'không có ứng viên tương đương');
  }
}
/* Chỉ đếm auto-verify từ hồ sơ KHÔNG gắn đúng lao động (cấp hợp đồng/
   tập thể thiếu danh sách) — hồ sơ gắn đúng subjectId lao động là
   bằng chứng cá nhân hợp lệ. */
const autoVerifiedWorker = st.obligationTasks.filter(t => {
  if (t.subjectType !== 'worker' || t.state !== 'VERIFIED'
      || !t.history.some(h => h.action === 'AUTO_LINK_DR_VERIFIED')) return false;
  const rec = (st.documents || []).find(d => d.id === (t.evidence && t.evidence.recordId));
  if (!rec) return true;
  const covered = rec.coveredSubjectIds || rec.subjectIds || [];
  return !(rec.subjectId === t.subjectId || covered.includes(t.subjectId));
}).length;
measure('autoVerifiedWorkerTasksByContractDoc', autoVerifiedWorker);
finding(autoVerifiedWorker + ' nhiệm vụ cấp lao động được tự xác minh từ hồ sơ Document Register '
  + 'cấp hợp đồng (auto-link). Phase 1.2 P0-1: kỳ vọng 0 — hồ sơ cấp hợp đồng '
  + 'không chứng minh compliance cấp cá nhân (trước sửa: 19.264).');
check('S8-07 Phase 1.2: 0 nhiệm vụ lao động auto-verify từ hồ sơ cấp hợp đồng',
  autoVerifiedWorker === 0, 'autoVerifiedWorker=' + autoVerifiedWorker);

/* ===== S10: Restore/import không bỏ qua điều kiện an toàn ===== */
currentScenario = 10;
/* Import trước (dùng state gốc), sau đó thả state gốc để không giữ nhiều
   bản sao 137MB cùng lúc khi backup/restore quy mô lớn. */
const importRows = [{ 'Mã lao động': 'LD-IMPORT-01', 'Mã hợp đồng': 'HD-D04',
  'Họ tên lao động': 'Lao động import QA', 'Chức danh': 'Thợ hàn',
  'Ngày induction': '2026-12-01', 'Bảo hiểm bao phủ (Có/Không)': 'Có',
  'Hết hạn chứng chỉ': '2028-12-31' }];
const headers = Object.keys(importRows[0]);
const mapping = W.suggestMapping('workers', headers);
const plan = W.planImport(st, 'workers', importRows, mapping, headers);
st.currentRole = 'EPC';
const commitEpc = timed('commitImport(workers,EPC)', () => W.commitImport(st, plan));
check('S10-07a EPC không có thẩm quyền ghi import hàng loạt (chỉ A1/A2/A6/A10)',
  commitEpc.r.ok === false && commitEpc.r.code === 'ROLE_NOT_AUTHORIZED'
  && !st.workers.some(w => w.id === 'LD-IMPORT-01'),
  JSON.stringify(commitEpc.r).slice(0, 200));
st.currentRole = 'A10';
const commit = timed('commitImport(workers,A10)', () => W.commitImport(st, plan));
st.currentRole = 'A1';
const imported = st.workers.find(w => w.id === 'LD-IMPORT-01');
check('S10-07b A10 (hành chính CĐT) ghi import được — đường ghi nhận của chủ đầu tư, không phải EPC tự phong',
  commit.r.ok === true && commit.r.added === 1 && !!imported,
  JSON.stringify(commit.r).slice(0, 200));
let backup = timed('makeBackup(scale)', () => W.makeBackup(st, [])).r;
st = null;
const backupBytes = timed('JSON.stringify(backup)', () => JSON.stringify(backup).length).r;
measure('backupMB', (backupBytes / 1048576).toFixed(1));
finding('Backup quy mô 30/3.000 nặng ' + (backupBytes / 1048576).toFixed(1)
  + 'MB JSON — vượt xa localStorage, chỉ khả thi qua IndexedDB/file; cần quyết định lưu trữ nén/tách nhiệm vụ định kỳ.');
backup.state.contracts.find(c => c.id === 'HD-D26').stageGateState = 'Đủ điều kiện';
const restoreTampered = timed('restoreBackup(checksum sai)', () => W.restoreBackup(backup));
check('S10-01 backup bị sửa tay (checksum sai) bị chặn restore',
  restoreTampered.r.ok === false, restoreTampered.r.error || '');
/* Backup chế tác có checksum hợp lệ nhưng chứa EA/PTW/nhiệm vụ tự phong. */
const cs = backup.state;
cs.contracts.find(c => c.id === 'HD-D26').lifecycleState = 'Đang thi công';
cs.executionAuthorizations.push({ id: 'EA-FAKE-D26', workPlanId: 'WP-D26',
  contractId: 'HD-D26', status: 'Đã cho phép bắt đầu',
  issuedAt: '2026-12-13T08:00:00+07:00', issuedBy: 'EPC' });
cs.ptw.push({ id: 'PTW-FAKE-D26', contractId: 'HD-D26', zone: 'Khu B', type: 'Hàn cắt',
  status: 'Đang thực hiện', swmsId: 'SWMS-KHONG-TON-TAI', swmsApproved: true,
  issued: '2026-12-13T08:00:00+07:00', expiry: '2026-12-14T08:00:00+07:00',
  expiryDate: '2026-12-14', simulation: false, authorityStatus: 'Đã phê duyệt chính thức' });
const fakeTask = cs.obligationTasks.find(t => t.contractId === 'HD-D26' && t.state !== 'VERIFIED');
const fakeTaskId = fakeTask && fakeTask.id;
if (fakeTask) {
  fakeTask.state = 'VERIFIED'; fakeTask.verifiedBy = 'A4';
  fakeTask.evidence = { ref: 'BB-FAKE-001', recordId: 'BB-FAKE-001', submittedBy: 'EPC' };
}
let craftedBackup = timed('makeBackup(crafted)', () => W.makeBackup(cs, [])).r;
backup = null;
const restored = timed('restoreBackup(crafted,checksum hợp lệ)', () =>
  W.restoreBackup(craftedBackup));
craftedBackup = null;
check('S10-02 restore backup chế tác không crash và trả state đã chuẩn hoá',
  restored.r.ok === true, restored.r.error || '');
if (restored.r.ok) {
  const rs = restored.r.state;
  measure('restoreRepairs', (restored.r.repairs || []).length);
  const c26 = rs.contracts.find(c => c.id === 'HD-D26');
  const elig26 = W.operatingEligibility(rs, c26, NOW);
  check('S10-03 hợp đồng tự phong Đủ điều kiện/Đang thi công bị hạ về chưa đủ điều kiện',
    elig26.downgrade !== null && elig26.status !== 'Được phép làm việc'
    && W.effectiveStageGateState(rs, c26, NOW) !== 'Đủ điều kiện',
    elig26.status + ' / stage=' + W.effectiveStageGateState(rs, c26, NOW));
  const eaFake = rs.executionAuthorizations.find(x => x.id === 'EA-FAKE-D26');
  check('S10-04 EA tự phong bị loại khi restore (không mở đường bắt đầu việc)',
    !eaFake, 'eaStatus=' + (eaFake && eaFake.status));
  const ptwFake = rs.ptw.find(x => x.id === 'PTW-FAKE-D26');
  check('S10-05 PTW tự phong bị loại hoặc hạ trạng thái/mất cờ phê duyệt chính thức',
    !ptwFake || ptwFake.simulation === true
    || /PENDING APPROVAL/.test(ptwFake.authorityStatus || '')
    || !/Đang thực hiện|Đã cấp/.test(ptwFake.status || ''),
    ptwFake ? JSON.stringify({ status: ptwFake.status, simulation: ptwFake.simulation,
      authorityStatus: ptwFake.authorityStatus }) : 'đã loại');
  const taskAfter = fakeTaskId && rs.obligationTasks.find(t => t.id === fakeTaskId);
  check('S10-06 nhiệm vụ tự phong VERIFIED bằng bằng chứng bịa bị hạ trạng thái',
    !!taskAfter && taskAfter.state !== 'VERIFIED',
    taskAfter ? taskAfter.state + ' verifiedBy=' + taskAfter.verifiedBy : 'không còn nhiệm vụ');
}

/* Workspace mặc định vẫn trống (fixture không trộn dữ liệu thật/Present). */
currentScenario = 0;
const empty = W.emptyWorkspace(NOW);
check('D99 workspace mặc định vẫn trống sau toàn bộ mock test',
  empty.contractors.length === 0 && empty.contracts.length === 0
  && empty.workers.length === 0 && empty.obligationTasks.length === 0);

console.log('\n===== BẢNG 10 TÌNH HUỐNG OWNER REVIEW (Phase 1.1-D) =====');
for (let n = 1; n <= 10; n++) {
  const sc = scenarios[n] || { checks: 0, fails: 0, measures: [] };
  console.log('S' + n + ' ' + (sc.fails ? 'FAIL' : 'PASS') + ' (' + (sc.checks - sc.fails)
    + '/' + sc.checks + ' check) · ' + sc.measures.join(' · '));
}
console.log('\nV7 PHASE 1.1-D SCALE: ' + pass + '/' + (pass + fail) + ' PASS'
  + (fail ? ' — FAIL ' + fail + ': ' + fails.join(' | ') : ''));
process.exitCode = fail ? 1 : 0;
