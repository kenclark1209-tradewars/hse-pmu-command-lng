/* CCC V7 PHASE 1.1 — Phần B UX REDESIGN (negative test viết TRƯỚC khi sửa).
   Tái hiện: render 60 nhiệm vụ không truy cập đầy đủ; OVERDUE=0 fallback;
   nhãn EPC sót ở gói trực tiếp; thiếu dữ liệu mặc định an toàn; Daily 5 lớp;
   360 ngoại lệ trước; Obligation Center 9 chế độ xem + tìm/lọc/sắp/phân trang;
   PTW luồng readiness; một bằng chứng cho nhiều nghĩa vụ tương đương.
   Chạy: node tests/test-v7-phase11-ux.js */
'use strict';
const fs = require('fs'); const path = require('path');
global.window = global;
global.localStorage = { _m: {}, getItem(k) { return k in this._m ? this._m[k] : null; },
  setItem(k, v) { this._m[k] = String(v); }, removeItem(k) { delete this._m[k]; } };
function loadJs(rel) { eval.call(null, fs.readFileSync(path.join(__dirname, '..', rel), 'utf8')); }
['js/seed.js', 'js/register-catalogue.js', 'js/obligation-library.js',
 'js/obligation-engine.js', 'js/ws-core.js', 'js/v7-command.js', 'js/store.js',
 'js/kpi.js', 'js/rules.js'].forEach(loadJs);
const W = window.CCC.WsCore, V7 = window.CCC.V7Command;
let pass = 0, fail = 0; const fails = [];
function check(name, cond, detail) {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; fails.push(name); console.log('FAIL ' + name + (detail ? ' — ' + detail : '')); }
}
const NOW = '2026-12-13T09:00:00+07:00';

function baseState(mode) {
  const st = W.emptyWorkspace(); st.currentRole = 'A1';
  W.addContractor(st, { code: 'NT-UX', name: 'Nhà thầu UX QA', type: 'Nhà thầu phụ', taxCode: '0111UX' });
  W.addPackage(st, { code: 'GT-UX', name: 'Gói cơ khí trực tiếp', zone: 'Khu A', mode: mode || 'Mode 1',
    profile: { workTypes: ['hot-work'] } });
  W.addContract(st, { code: 'HD-UX', contractorId: 'NT-UX', packageId: 'GT-UX',
    name: 'Gói cơ khí trực tiếp', zone: 'Khu A', mode: mode || 'Mode 1', scope: 'Hàn cắt Khu A',
    awardedDate: '2026-11-01', startDate: '2026-12-01', plannedWorkers: 20, plannedEquipment: 3 });
  return st;
}
function mkTask(i, over) {
  return Object.assign({
    id: 'OBL-UX-' + i + '@contract:HD-UX', obligationId: 'OBL-UX-' + i,
    title: 'Nghĩa vụ UX số ' + i, domain: 'MOBILIZATION', classification: 'CONTRACT',
    subjectType: 'contract', subjectId: 'HD-UX', contractId: 'HD-UX', contractorId: 'NT-UX',
    state: 'OPEN', dueAt: '2026-12-20', triggeredAt: '2026-12-01',
    roles: { perform: 'HSE Manager nhà thầu', verify: 'A6' },
    verifyRoleCodes: ['A6'], performRoleCodes: [],
    source: { docs: ['HD-HSSE'], clause: 'Điều ' + i }, drLinks: [],
    blocking: { blocks: [], hard: false }, authorityPending: false, history: []
  }, over || {});
}

/* ===== B3-01: render 60 không truy cập đầy đủ -> phân trang truy cập hết ===== */
(function B301() {
  const st = baseState();
  st.obligationTasks = Array.from({ length: 150 }, (_, i) => mkTask(i + 1));
  const p1 = V7.renderObligations(st, W, 'NT-UX', NOW, { page: 1, pageSize: 25 });
  const p6 = V7.renderObligations(st, W, 'NT-UX', NOW, { page: 6, pageSize: 25 });
  check('B3-01 phân trang: trang 1 + trang 6 khác nhau, có điều hướng trang, tổng 150 hiển thị',
    /data-v7-page/.test(p1) && /150/.test(p1) && p1 !== p6
    && /OBL-UX-150/.test(p6) && !/OBL-UX-150/.test(p1),
    'p1 có pagination=' + /data-v7-page/.test(p1));
  const all = [1, 2, 3, 4, 5, 6].map(pg =>
    V7.renderObligations(st, W, 'NT-UX', NOW, { page: pg, pageSize: 25 })).join('');
  const seen = new Set((all.match(/OBL-UX-\d+@/g) || []));
  check('B3-02 mọi nhiệm vụ đều truy cập được qua các trang (150/150, không cắt 60)',
    seen.size >= 150, 'seen=' + seen.size);
})();

/* ===== B3-03: OVERDUE=0 không fallback thành số khác ===== */
(function B303() {
  const st = baseState();
  st.obligationTasks = [mkTask(1), mkTask(2, { state: 'VERIFIED', verifiedBy: 'A6' })];
  const html = V7.renderObligations(st, W, 'NT-UX', NOW, {});
  const d = V7.dailyCommand(st, W, NOW);
  check('B3-03 OVERDUE=0 hiển thị 0 (không fallback 9) ở Obligation + Daily',
    /Quá hạn[^0-9<]*<b>0<\/b>/.test(html) && d.obligationSummary.overdueTaskIds.length === 0
    && !/9 nghĩa vụ quá hạn/.test(V7.renderDaily(st, W, NOW)),
    html.slice(0, 300));
})();

/* ===== B3-04: 9 chế độ xem + tìm kiếm/lọc/sắp xếp ===== */
(function B304() {
  const st = baseState(); st.currentRole = 'A6';
  st.obligationTasks = [
    mkTask(1, { dueAt: '2026-12-01' }),                                   // overdue + của tôi (verify A6)
    mkTask(2, { dueAt: '2026-12-15' }),                                   // sắp đến hạn
    mkTask(3, { state: 'SUBMITTED', evidence: { ref: 'DOC-1', submittedBy: 'EPC' } }),
    mkTask(4, { blocking: { blocks: ['WORK_START'], hard: true }, dueAt: '2026-12-01' }),
    mkTask(5, { authorityPending: true, pendingRef: 'P-01' }),
    mkTask(6, { title: 'Kiểm tra cần trục đặc biệt', domain: 'EQUIPMENT' })
  ];
  const views = ['mine', 'overdue', 'due-soon', 'awaiting-verify', 'blocking',
    'by-contractor', 'by-type', 'by-source', 'pending-approval'];
  const okViews = views.every(v => {
    const r = V7.filterObligations && V7.filterObligations(st.obligationTasks,
      { view: v, role: 'A6' }, NOW);
    return r && Array.isArray(r.rows);
  });
  check('B3-04 đủ 9 chế độ xem nghĩa vụ (filterObligations)', okViews,
    'filterObligations=' + typeof V7.filterObligations);
  if (V7.filterObligations) {
    const f = (view, extra) => V7.filterObligations(st.obligationTasks,
      Object.assign({ view, role: 'A6' }, extra || {}), NOW).rows.map(t => t.obligationId);
    check('B3-05 lọc đúng: quá hạn/chờ xác minh/chặn việc/PENDING APPROVAL/của tôi',
      f('overdue').includes('OBL-UX-1') && !f('overdue').includes('OBL-UX-2')
      && f('awaiting-verify').join() === 'OBL-UX-3'
      && f('blocking').includes('OBL-UX-4')
      && f('pending-approval').join() === 'OBL-UX-5'
      && f('mine').length >= 1,
      JSON.stringify({ o: f('overdue'), a: f('awaiting-verify'), b: f('blocking'), p: f('pending-approval'), m: f('mine') }));
    check('B3-06 tìm kiếm + sắp xếp theo hạn',
      f('all', { q: 'cần trục' }).join() === 'OBL-UX-6'
      && f('all', { sort: 'due-asc' })[0] !== undefined
      && V7.filterObligations(st.obligationTasks, { view: 'all', sort: 'due-asc' }, NOW)
        .rows[0].dueAt <= '2026-12-01',
      f('all', { q: 'cần trục' }).join());
    const html = V7.renderObligations(st, W, 'NT-UX', NOW, { view: 'overdue' });
    check('B3-07 UI có tab 9 chế độ + ô tìm kiếm + chọn sắp xếp',
      (html.match(/data-v7-view=/g) || []).length >= 9
      && /id="v7OblQ"/.test(html) && /id="v7OblSort"/.test(html),
      'tabs=' + (html.match(/data-v7-view=/g) || []).length);
  }
})();

/* ===== B3-08: một bằng chứng cho nhiều nghĩa vụ tương đương, không bypass ===== */
(function B308() {
  const st = baseState();
  st.documents.push({ id: 'DOC-UX-1', contractId: 'HD-UX', catalogueCode: 'DR-01',
    status: 'Đạt', version: 1, expiryDate: '2028-12-31', requirementId: 'REQ-UX-1' });
  const t1 = mkTask(11, { drLinks: ['DR-01'] });
  const t2 = mkTask(12, { drLinks: ['DR-01'] });              // tương đương: cùng phạm vi + tiêu chí DR
  const t3 = mkTask(13, { drLinks: ['DR-99'] });              // khác tiêu chí -> không dùng chung
  const t4 = mkTask(14, { drLinks: ['DR-01'], contractId: 'HD-KHAC', subjectId: 'HD-KHAC' });
  st.obligationTasks = [t1, t2, t3, t4];
  const cand = V7.evidenceReuseCandidates && V7.evidenceReuseCandidates(st, t1.id, 'DOC-UX-1', NOW);
  check('B3-08 ứng viên dùng chung bằng chứng: chỉ nghĩa vụ tương đương đúng phạm vi/tiêu chí',
    !!cand && cand.ok && cand.taskIds.includes(t2.id)
    && !cand.taskIds.includes(t3.id) && !cand.taskIds.includes(t4.id),
    JSON.stringify(cand));
  const bad = V7.applyEvidenceToEquivalents
    && V7.applyEvidenceToEquivalents(st, t1.id, 'DOC-KHONG-TON-TAI', [t2.id], 'A1', { now: NOW });
  check('B3-09 bằng chứng không tồn tại bị từ chối khi áp cho nhiều nghĩa vụ (không bypass Phần A)',
    !!bad && bad.ok === false && t2.state === 'OPEN', JSON.stringify(bad));
  const good = V7.applyEvidenceToEquivalents
    && V7.applyEvidenceToEquivalents(st, t1.id, 'DOC-UX-1', [t2.id, t3.id], 'A1', { now: NOW });
  check('B3-10 áp bằng chứng: tương đương được nộp, khác tiêu chí bị chặn riêng',
    !!good && t1.state === 'SUBMITTED' && t2.state === 'SUBMITTED' && t3.state === 'OPEN'
    && good.rejected && good.rejected.length === 1,
    JSON.stringify(good && { ok: good.ok, applied: good.applied, rejected: good.rejected }));
})();

/* ===== B1: Daily 5 lớp + phân biệt đăng ký/hoạt động + UNKNOWN ===== */
(function B1() {
  const st = baseState();
  st.workers.push({ id: 'LD-UX-1', contractId: 'HD-UX', name: 'Thợ hàn', role: 'Thợ hàn',
    status: 'Đang làm việc', inductionCompleted: true, inductionDate: '2026-12-01' });
  st.equipment.push({ id: 'TB-UX-1', contractId: 'HD-UX', name: 'Máy hàn', status: 'Sẵn sàng' });
  st.obligationTasks = [mkTask(1, { dueAt: '2026-12-01' })];
  const html = V7.renderDaily(st, W, NOW);
  const layers = ['Project Operational Overview', 'Priority Action Center',
    'Contractor Eligibility Overview', 'High-risk Work', 'Lookahead'];
  check('B1-01 Daily đủ 5 lớp điều hành', layers.every(l => html.includes(l)),
    layers.filter(l => !html.includes(l)).join(','));
  check('B1-02 phân biệt đăng ký vs đang hoạt động (hợp đồng/nhân lực/thiết bị/PTW)',
    /đăng ký/.test(html) && /đang hoạt động|đang huy động/.test(html)
    && /khai báo|kế hoạch/.test(html) && /có mặt thực tế|UNKNOWN/.test(html)
    && /ghi nhận/.test(html) && /còn hiệu lực/.test(html));
  check('B1-03 thiếu dữ liệu có mặt thực tế -> UNKNOWN/chưa cập nhật, không mặc định an toàn',
    /UNKNOWN/.test(html) && /chưa cập nhật|chưa có dữ liệu/.test(html)
    && !/Mọi CC đã đăng ký đều Có hiệu lực/.test(html));
  check('B1-04 cảnh báo dẫn thẳng bản ghi xử lý (link kèm task/hợp đồng cụ thể)',
    /tab=obligations(&|&amp;)task=/.test(html) || /data-v7-task=/.test(html));
  const d = V7.dailyCommand(st, W, NOW);
  check('B1-05 model daily có overview + priority + eligibility + lookahead/myWork',
    !!(d.overview && d.priority && d.eligibilityOverview && d.lookahead && d.myWork),
    Object.keys(d).join(','));
})();

/* ===== B2: Contractor 360 trực quan, ngoại lệ trước ===== */
(function B2() {
  const st = baseState();
  st.obligationTasks = [mkTask(1, { dueAt: '2026-12-01' })];
  st.ncrs.push({ id: 'NCR-UX-1', contractId: 'HD-UX', title: 'Thiếu che chắn', status: 'Mở', dueDate: '2026-12-10' });
  const html = V7.render360(st, W, 'NT-UX', NOW);
  check('B2-01 360 có header pháp nhân + lifecycle progress + eligibility/phạm vi',
    /c360-header/.test(html) && /lifecycle/.test(html) && /phạm vi được phép|Eligibility/.test(html));
  check('B2-02 ngoại lệ hiển thị trước chi tiết (exceptions trước details/drawer)',
    html.indexOf('c360-exceptions') >= 0
    && html.indexOf('c360-exceptions') < html.indexOf('<details'));
  check('B2-03 chi tiết trong drawer/tab (details), không 8 đoạn văn dài một màn',
    (html.match(/<details/g) || []).length >= 4
    && !/1 · Pháp nhân/.test(html));
  check('B2-04 360 có compliance overview + nghĩa vụ quá hạn + NCR/CAPA/Stop Work + lịch sử quyết định',
    /[Cc]ompliance/.test(html) && /quá hạn/.test(html) && /NCR/.test(html)
    && /lịch sử quyết định/i.test(html));
})();

/* ===== B4: PTW bỏ nhãn EPC ở gói trực tiếp + luồng readiness ===== */
(function B4() {
  const st = baseState('Mode 1');   // gói trực tiếp
  st.workPlans.push({ id: 'WP-UX', contractId: 'HD-UX', name: 'Hàn cắt Khu A', zone: 'Khu A',
    workType: 'hot-work', status: 'Đã lên kế hoạch', plannedStartDate: '2026-12-13',
    plannedEndDate: '2026-12-13', workerIds: [], equipmentIds: [] });
  const r = V7.ptwReadiness && V7.ptwReadiness(st, W,
    { contractId: 'HD-UX', workPlanId: 'WP-UX' }, NOW);
  check('B4-01 ptwReadiness trả checklist đạt/không đạt/thiếu theo bước luồng',
    !!r && Array.isArray(r.steps) && r.steps.length >= 7
    && r.steps.every(s => ['pass', 'fail', 'missing'].includes(s.state)),
    JSON.stringify(r && r.steps && r.steps.map(s => s.key + ':' + s.state)));
  const html = V7.renderPtwWizard ? V7.renderPtwWizard(st, W, { contractId: 'HD-UX', workPlanId: 'WP-UX' }, NOW) : '';
  /* Phase 1.2: assertion về NHÃN ISSUER — tiêu đề nghĩa vụ nguồn có thể
     nhắc EPC như một bên liên quan, không phải nhãn cấp PTW. */
  check('B4-02 PTW gói trực tiếp (Mode 1) không còn nhãn EPC, ghi rõ mô phỏng PENDING APPROVAL',
    html.length > 0 && !/EPC cấp|PTW Coordinator phía EPC|Đã cấp \(EPC\)/.test(html)
    && /PTW tập trung phía chủ đầu tư/.test(html)
    && /MÔ PHỎNG/.test(html) && /PENDING APPROVAL/.test(html),
    html.slice(0, 200));
  const st2 = baseState('Mode 2');
  st2.workPlans.push({ id: 'WP-UX', contractId: 'HD-UX', name: 'Hàn cắt', zone: 'Khu A',
    workType: 'hot-work', status: 'Đã lên kế hoạch', plannedStartDate: '2026-12-13', workerIds: [], equipmentIds: [] });
  const html2 = V7.renderPtwWizard ? V7.renderPtwWizard(st2, W, { contractId: 'HD-UX', workPlanId: 'WP-UX' }, NOW) : '';
  check('B4-03 PTW Mode 2 vẫn ghi đúng phía EPC cấp/ghi nhận', /EPC/.test(html2));
  const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'ws-views.js'), 'utf8');
  check('B4-04 ws-views: nhãn PTW theo Mode (không hard-code EPC cho mọi gói)',
    !/owner: 'PTW Coordinator phía EPC'/.test(src)
    && !/status: \['Đã cấp \(EPC\)'/.test(src));
})();

/* ===== B5: responsive hooks trong CSS ===== */
(function B5() {
  const css = fs.readFileSync(path.join(__dirname, '..', 'css', 'app.css'), 'utf8');
  check('B5-01 CSS có breakpoint iPad ngang 1180 + iPad dọc 820 cho lớp V7 UX',
    /max-width:\s*1240px/.test(css) && /v7-layer/.test(css)
    && /max-width:\s*820px[\s\S]{0,4000}v7-/.test(css));
  check('B5-02 tab cuộn ngang + vùng bấm tối thiểu cho điều hướng nghĩa vụ/360',
    /\.v7-viewtabs[^}]*overflow-x:\s*auto/.test(css)
    && /\.v7-viewtabs[^}]*min-height:\s*(4[0-9]|5[0-9])px/.test(css));
})();

console.log('\nUX Phase 1.1: ' + pass + ' PASS / ' + fail + ' FAIL');
if (fails.length) console.log('FAIL list: ' + fails.join(' | '));
process.exit(fail ? 1 : 0);
