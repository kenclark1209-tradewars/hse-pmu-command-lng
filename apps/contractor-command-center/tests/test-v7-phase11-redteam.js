/* CCC V7 PHASE 1.1 — QA/Red Team ĐỘC LẬP tại Acceptance Gate (13/12/2026).
   Ca tấn công tự viết, kỳ vọng fail-closed. Chạy:
   node tests/test-v7-phase11-redteam.js */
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
  Library = window.CCC.ObligationLibrary, KPI = window.CCC.KPI, Rules = window.CCC.Rules;
let pass = 0, fail = 0; const fails = [];
function check(name, cond, detail) {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; fails.push(name); console.log('FAIL ' + name + (detail ? ' — ' + detail : '')); }
}
const NOW = '2026-12-13T09:00:00+07:00';
function base() {
  const st = W.emptyWorkspace(); st.currentRole = 'A1';
  W.addContractor(st, { code: 'NT-RT', name: 'RT', type: 'Nhà thầu phụ', taxCode: '0999RT' });
  W.addPackage(st, { code: 'GT-RT', name: 'Gói', zone: 'Khu A', mode: 'Mode 1',
    profile: { workTypes: ['hot-work'] } });
  W.addContract(st, { code: 'HD-RT', contractorId: 'NT-RT', packageId: 'GT-RT',
    name: 'Gói', zone: 'Khu A', mode: 'Mode 1', scope: 'Hàn',
    awardedDate: '2026-11-01', startDate: '2026-12-01' });
  return st;
}

/* RT01 cổng chưa sinh nhiệm vụ + hợp đồng ma qua đường authorize thật */
(function () {
  const st = base();
  check('RT01a chưa sync: cổng WORK_START chặn (không mặc định tuân thủ)',
    st.obligationTasks.length === 0
    && W.obligationGateBlockers(st, 'WORK_START', 'HD-RT', NOW).length > 0);
  const st2 = base();
  st2.workPlans.push({ id: 'WP-2026-001', contractId: 'HD-MA-999', name: 'Hàn',
    workType: 'hot-work', zone: 'Khu A', plannedStartDate: '2026-12-13',
    status: 'Đã lập kế hoạch', workerIds: [], equipmentIds: [] });
  check('RT01b authorize kế hoạch thuộc hợp đồng không tồn tại bị chặn',
    W.authorizeExecution(st2, 'WP-2026-001', { now: NOW, actor: 'A1' }).ok === false);
})();

/* RT02 PTW_REQUESTED producer: không bịa event, sinh+chặn tại cổng PTW_ISSUE */
(function () {
  const st = base();
  st.workPlans.push({ id: 'WP-RT', contractId: 'HD-RT', name: 'Hàn', workType: 'hot-work',
    zone: 'Khu A', plannedStartDate: '2026-12-13', status: 'Đã lập kế hoạch' });
  check('RT02a chưa yêu cầu PTW: buildEvents không bịa PTW_REQUESTED',
    !V7.buildEvents(st).some(e => e.type === 'PTW_REQUESTED'));
  const ptw = W.obligationGateBlockers(st, 'PTW_ISSUE', 'HD-RT', NOW,
    { workPlanId: 'WP-RT', workerIds: [], equipmentIds: [], zone: 'Khu A' });
  check('RT02b tại cổng PTW_ISSUE: nghĩa vụ PTW_REQUESTED sinh + chặn',
    ptw.some(t => t.eventType === 'PTW_REQUESTED'), 'blockers=' + ptw.length);
})();

/* RT03 bằng chứng bịa/sai phạm vi/bản ghi không tuân thủ */
(function () {
  const st = base(); V7.syncObligationTasks(st, { now: NOW });
  const t = st.obligationTasks.find(x => x.state === 'OPEN' && x.drLinks.length);
  const perf = (t.performRoleCodes || ['EPC'])[0];
  check('RT03a mã đẹp không tồn tại bản ghi bị chặn',
    V7.submitTaskEvidence(st, t.id, 'BB-2026-9999', perf).ok === false);
  st.documents.push({ id: 'DOC-2026-OTHER', catalogueCode: t.drLinks[0],
    contractId: 'HD-KHAC', status: 'Đạt', expiryDate: '2028-12-31', reviewer: 'A6', version: 1 });
  check('RT03b bằng chứng sai phạm vi hợp đồng bị chặn',
    V7.submitTaskEvidence(st, t.id, 'DOC-2026-OTHER', perf).ok === false);
  st.ncrs.push({ id: 'NCR-2026-001', contractId: 'HD-RT', title: 'Vi phạm', status: 'Đang mở' });
  st.swms.push({ id: 'SWMS-2026-001', contractId: 'HD-RT', title: 'Nháp', status: 'Chưa phê duyệt' });
  st.ptw.push({ id: 'PTW-2026-001', contractId: 'HD-RT', zone: 'Khu A',
    status: 'Đã hết hạn', expiryDate: '2026-01-01' });
  st.criticalControls.push({ id: 'CC-2026-001', contractId: 'HD-RT', name: 'CC',
    status: 'Chưa xác minh' });
  const open = st.obligationTasks.filter(x => x.state === 'OPEN');
  ['NCR-2026-001', 'SWMS-2026-001', 'PTW-2026-001', 'CC-2026-001'].forEach((ref, i) => {
    const task = open[i];
    const r = V7.submitTaskEvidence(st, task.id, ref, (task.performRoleCodes || ['EPC'])[0]);
    check('RT03c bản ghi không tuân thủ ' + ref + ' không làm bằng chứng nghĩa vụ '
      + task.obligationId, r.ok === false && task.state === 'OPEN',
      JSON.stringify(r));
  });
  // Dương: SWMS đã phê duyệt còn hiệu lực vẫn nộp được (không chặn oan loại bản ghi).
  const st2 = base(); V7.syncObligationTasks(st2, { now: NOW });
  st2.swms.push({ id: 'SWMS-2026-OK', contractId: 'HD-RT', title: 'SWMS hàn',
    status: 'Đã phê duyệt', expiryDate: '2028-12-31' });
  const t2 = st2.obligationTasks.find(x => x.state === 'OPEN');
  check('RT03d SWMS đã phê duyệt còn hiệu lực nộp được (dương)',
    V7.submitTaskEvidence(st2, t2.id, 'SWMS-2026-OK',
      (t2.performRoleCodes || ['EPC'])[0]).ok === true);
})();

/* RT04 GUEST / sai vai / tự xác minh đổi chuỗi hiển thị */
(function () {
  const st = base(); V7.syncObligationTasks(st, { now: NOW });
  const t = st.obligationTasks.find(x => x.state === 'OPEN' && x.drLinks.length);
  st.documents.push({ id: 'DOC-2026-001', catalogueCode: t.drLinks[0], contractId: 'HD-RT',
    status: 'Đạt', expiryDate: '2028-12-31', reviewer: 'A6', version: 1 });
  check('RT04a GUEST nộp bằng chứng bị chặn',
    V7.submitTaskEvidence(st, t.id, 'DOC-2026-001', 'GUEST').ok === false);
  const perf = (t.performRoleCodes || ['EPC'])[0];
  V7.submitTaskEvidence(st, t.id, 'DOC-2026-001', perf);
  check('RT04b GUEST xác minh bị chặn',
    V7.verifyTaskEvidence(st, t.id, 'approve', 'GUEST').ok === false);
  const wrongRole = ['A3', 'A7', 'A8', 'A9', 'SEC', 'EPC']
    .find(r => !(t.verifyRoleCodes || []).includes(r));
  check('RT04c xác minh sai vai (' + wrongRole + ') bị chặn',
    V7.verifyTaskEvidence(st, t.id, 'approve', wrongRole).ok === false
    && t.state === 'SUBMITTED');
  const tS = st.obligationTasks.find(x => x.state === 'OPEN' && x.drLinks.length
    && (x.performRoleCodes || []).some(r => (x.verifyRoleCodes || []).includes(r)));
  const role = tS.performRoleCodes.find(r => tS.verifyRoleCodes.includes(r));
  st.documents.push({ id: 'DOC-2026-002', catalogueCode: tS.drLinks[0], contractId: 'HD-RT',
    status: 'Đạt', expiryDate: '2028-12-31', reviewer: 'A6', version: 1 });
  V7.submitTaskEvidence(st, tS.id, 'DOC-2026-002', role);
  const v = V7.verifyTaskEvidence(st, tS.id, 'approve', role);
  check('RT04d tự xác minh cùng actor (' + role + ' nộp, ' + role
    + ' xác minh) bị chặn', v.ok === false && tS.state === 'SUBMITTED',
    JSON.stringify(v) + ' state=' + tS.state);
  /* GIỚI HẠN ghi nhận (không assert PASS giả): actor là chuỗi vai+tên tự khai
     trong app local mô phỏng vai — "A6" nộp, "A6 — Tên khác" xác minh được
     coi là người khác cùng vai (thiết kế hiện tại, 2 nghĩa vụ perform=verify
     cùng mã duy nhất). Chưa có xác thực danh tính người thật: PENDING. */
})();

/* RT05 restore chế tác: EA/PTW/VERIFIED tự phong + mode/scale fixture */
(function () {
  const st = base(); V7.syncObligationTasks(st, { now: NOW });
  const crafted = JSON.parse(JSON.stringify(st));
  crafted.executionAuthorizations.push({ id: 'EA-FAKE', workPlanId: 'WP-X',
    contractId: 'HD-RT', status: 'Đã cấp', issuedBy: 'A1', issuedAt: NOW });
  crafted.ptw.push({ id: 'PTW-FAKE', contractId: 'HD-RT', workPlanId: 'WP-X', zone: 'Khu A',
    status: 'Đã cấp', issuedAt: NOW, expiryDate: '2027-12-31' });
  const vt = crafted.obligationTasks.find(x => x.state === 'OPEN');
  vt.state = 'VERIFIED'; vt.evidence = { ref: 'BB-FAKE-001', recordId: 'BB-FAKE-001' };
  vt.verifiedBy = 'A6';
  crafted.mode = 'fixture'; crafted.scale = 'fixture';
  const rs = W.restoreBackup(W.makeBackup(crafted, []));
  check('RT05a restore backup chế tác checksum hợp lệ không crash', rs.ok === true);
  if (rs.ok) {
    const s = rs.state;
    check('RT05b EA tự phong bị loại khi restore',
      !s.executionAuthorizations.some(x => x.id === 'EA-FAKE'));
    const ptw = s.ptw.find(x => x.id === 'PTW-FAKE');
    check('RT05c PTW tự phong bị hạ chưa xác minh khi restore',
      !!ptw && /Chưa xác minh/.test(ptw.status), ptw && ptw.status);
    const task = s.obligationTasks.find(x => x.id === vt.id);
    check('RT05d nhiệm vụ VERIFIED bằng chứng bịa bị hạ khi restore',
      !!task && task.state !== 'VERIFIED', task && task.state);
    check('RT05e mode/scale fixture trong file nạp không tắt cổng nghĩa vụ',
      s.mode === 'workspace' && s.scale === 'workspace'
      && W.obligationGateBlockers(s, 'WORK_START', 'HD-RT', NOW).length > 0,
      'mode=' + s.mode + ' scale=' + s.scale);
  }
})();

/* RT06 scorecard không còn Assurance, kể cả weights chế tác */
(function () {
  const st = base();
  st.weights = { assurance: 100, cc: 0, cow: 0, ncrcapa: 0, competency: 0 };
  const sc = W.scorecard(st, 'HD-RT', NOW);
  check('RT06a WsCore scorecard không nhóm/trọng số assurance (weights chế tác bị bỏ)',
    !sc.groups.assurance && !sc.weights.assurance && !!sc.operationalKpi.assurance);
  const seed = window.CCC.Seed.baseSeed();
  const sc2 = KPI.scorecard(seed, 'HĐ-EPC-02-2026', '2026-12-11T07:00:00+07:00');
  check('RT06b KPI scorecard không nhóm assurance, operationalKpi riêng',
    !sc2.performanceRating.groups.assurance && !!sc2.operationalKpi.assurance);
  check('RT06c workspace mặc định không còn weights.assurance tồn đọng',
    !('assurance' in (W.emptyWorkspace().weights || {})));
})();

/* RT07 reuse chéo hợp đồng bị chặn */
(function () {
  const st = base();
  W.addContractor(st, { code: 'NT-RT2', name: 'RT2', type: 'Nhà thầu phụ', taxCode: '0999RT2' });
  W.addContract(st, { code: 'HD-RT2', contractorId: 'NT-RT2', packageId: 'GT-RT',
    name: 'Gói2', zone: 'Khu B', mode: 'Mode 1', scope: 'Hàn',
    awardedDate: '2026-11-01', startDate: '2026-12-01' });
  V7.syncObligationTasks(st, { now: NOW });
  const tA = st.obligationTasks.find(x => x.state === 'OPEN' && x.drLinks.length
    && x.contractId === 'HD-RT');
  st.documents.push({ id: 'DOC-2026-A', catalogueCode: tA.drLinks[0], contractId: 'HD-RT',
    status: 'Đạt', expiryDate: '2028-12-31', reviewer: 'A6', version: 1 });
  const tB = st.obligationTasks.find(x => x.state === 'OPEN' && x.contractId === 'HD-RT2'
    && x.drLinks.includes(tA.drLinks[0]));
  check('RT07 bằng chứng hợp đồng A không reuse cho nghĩa vụ hợp đồng B',
    !!tB && V7.submitTaskEvidence(st, tB.id, 'DOC-2026-A',
      (tB.performRoleCodes || ['EPC'])[0]).ok === false);
})();

/* RT08 SIMOPS/PTW xung đột + UNKNOWN không thành an toàn */
(function () {
  const st = base();
  st.ptw.push({ id: 'PTW-2026-100', contractId: 'HD-RT', zone: 'Khu A', type: 'Nâng hạ',
    status: 'Đã cấp', issuedAt: NOW, expiryDate: '2026-12-14' });
  const r = Rules.issuePTW(st, 'A4', { id: 'PTW-2026-101', contractId: 'HD-RT',
    zone: 'Khu A', type: 'Hàn cắt' }, { now: NOW });
  check('RT08a cấp PTW hàn cắt chồng khu vực PTW nâng hạ đang mở bị chặn',
    r.ok === false, 'code=' + r.code);
  const daily = V7.dailyCommand(st, W, NOW);
  check('RT08b chưa điểm danh: nhân lực có mặt UNKNOWN (null), không mặc định an toàn',
    daily.overview.presentKnown === false && daily.overview.presentToday === null
    && daily.overview.unknowns.some(u => /UNKNOWN/.test(u)));
})();

/* RT09 workspace mặc định trống, không dữ liệu QA */
(function () {
  const st = W.emptyWorkspace();
  check('RT09 workspace mặc định trống dữ liệu vận hành, không marker QA/test',
    st.contractors.length === 0 && st.contracts.length === 0
    && st.workers.length === 0 && st.documents.length === 0
    && st.obligationTasks.length === 0 && st.ptw.length === 0
    && !/V7QA|QA V7|NT-P11|HD-P11/.test(JSON.stringify(st)));
})();

/* RT10 thư viện 139 + PENDING APPROVAL 49 giữ nhãn */
(function () {
  const obs = Library.obligations;
  check('RT10a thư viện đúng 139 nghĩa vụ', obs.length === 139, 'total=' + obs.length);
  check('RT10b đúng 49 nghĩa vụ PENDING APPROVAL, tất cả có pendingRef',
    obs.filter(o => o.authorityStatus === 'PENDING APPROVAL').length === 49
    && obs.filter(o => o.authorityStatus === 'PENDING APPROVAL')
      .every(o => !!o.pendingRef));
})();

console.log('\nPHASE 1.1 RED TEAM (QA độc lập): ' + pass + '/' + (pass + fail) + ' PASS'
  + (fail ? ' — FAIL ' + fail + ': ' + fails.join(' | ') : ''));
process.exitCode = fail ? 1 : 0;
