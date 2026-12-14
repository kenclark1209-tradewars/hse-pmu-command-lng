// Workflow trực quan + xem biểu mẫu (14/12/2026): kiểm chứng không mất nội dung.
// 55 tài liệu có lưu đồ / 428 bước / 24 điểm quyết định; 63 biểu mẫu / 23 tài liệu.
const vm = require('vm'), fs = require('fs'), assert = require('assert');
const html = fs.readFileSync(__dirname + '/../index.html', 'utf8');
const m = html.match(/<script id="app-data" type="application\/json">([\s\S]*?)<\/script>/);
assert(m, 'Embedded source JSON missing');
const data = JSON.parse(m[1]);
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
assert(scripts.length);
const elements = {};
function mk(id) {
  return elements[id] || (elements[id] = {
    innerHTML: '', textContent: '', value: '', dataset: {}, checked: false,
    addEventListener: (name, fn) => { elements[id][name] = fn; },
    focus() {}, setSelectionRange() {}, scrollIntoView() {}, click() {}, style: {},
    classList: { toggle() {}, contains() { return false; }, add() {}, remove() {} },
  });
}
const handlers = {}; let store = {};
const document = {
  getElementById(id) { if (id === 'app-data') return { textContent: m[1] }; return mk('#' + id); },
  querySelector(q) { return mk(q); },
  querySelectorAll() { return []; },
  addEventListener(k, fn) { handlers[k] = fn; },
  documentElement: { setAttribute() {}, getAttribute() { return 'dark'; }, dataset: {}, style: { setProperty() {}, getPropertyValue() { return ''; } } },
  createElement() { return { href: '', download: '', style: {}, click() {}, remove() {} }; },
  body: { appendChild() {}, classList: { toggle() {}, add() {}, remove() {} } },
};
const context = {
  document,
  window: { scrollTo() {}, print() {}, innerWidth: 1440, innerHeight: 1000, addEventListener() {} },
  localStorage: { getItem(k) { return store[k] || null; }, setItem(k, v) { store[k] = v; } },
  alert() {}, confirm() { return true; }, console, Date, Math, JSON, Object, Array, String, Number,
  Blob, URL: { createObjectURL() { return 'blob:dummy'; }, revokeObjectURL() {} },
  setTimeout() {}, clearTimeout() {},
  fetch(url) { fetchUrls.push(url); return Promise.resolve({ ok: true, text: () => Promise.resolve('<div class="fx-page"><table class="fx-table"><tr><td>Ô mẫu</td></tr></table></div>') }); },
};
const fetchUrls = [];
context.window.window = context.window;
vm.createContext(context);
vm.runInContext(scripts.map(x => x[1]).join('\n'), context, { timeout: 15000 });
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function click(dataset) { handlers.click({ target: { closest() { return { dataset }; } } }); }
const appHtml = () => elements['#app'].innerHTML;

// --- Số liệu gốc không đổi ---
const fd = data.nsrpFlowchartData;
assert.strictEqual(Object.keys(fd).length, 59, '59 flowchart records');
assert.strictEqual(Object.values(fd).filter(v => v.steps.length).length, 55, '55 docs with flowchart steps');
assert.strictEqual(Object.values(fd).filter(v => !v.steps.length).length, 4, '4 docs without steps');
assert.strictEqual(Object.values(fd).reduce((n, v) => n + v.steps.length, 0), 428, '428 steps');
assert.strictEqual(Object.values(fd).reduce((n, v) => n + v.steps.filter(s => s.kind === 'decision').length, 0), 24, '24 decision points');
assert.strictEqual(Object.values(data.nsrpStandaloneForms).reduce((n, v) => n + v.length, 0), 63, '63 standalone forms');
assert.strictEqual(Object.keys(data.nsrpStandaloneForms).length, 23, '23 docs with forms');
assert(Object.values(data.nsrpStandaloneForms).every(list => list.every(f => f.file.endsWith('.docx'))),
  'all 63 forms are Word .docx (no HTML/PDF/image in data)');

// --- Sơ đồ workflow cho cả 55 tài liệu: đủ nút, thoi, nhánh ---
let totalNodes = 0, totalDec = 0, totalBranches = 0;
for (const item of data.nsrpLibrary.items) {
  const rec = fd[item.id];
  if (!rec || !rec.steps.length) continue;
  click({ nsrpdetail: item.id });
  const out = appHtml();
  assert(out.includes('wf-viewport'), item.id + ' renders workflow viewport');
  assert(out.includes('BẮT ĐẦU') && out.includes('KẾT THÚC'), item.id + ' start/end terminals');
  assert(out.includes('wf-tap-hint') && out.includes('Bấm vào một bước bất kỳ'), item.id + ' tap hint banner');
  assert(out.includes('wf-overview'), item.id + ' read-fast overview');
  assert(out.includes('Xem chi tiết ›'), item.id + ' node detail affordance');
  if (rec.steps.some(s => !s.responsible || s.responsible.startsWith('['))) {
    assert(out.includes('tài liệu chưa ghi'), item.id + ' missing-role chip honest');
  }
  assert(out.includes('data-action="wf-zoom-fit"') && out.includes('Vừa khung'), item.id + ' fit control');
  assert(out.includes('data-action="wf-zoom-in"') && out.includes('data-action="wf-zoom-out"')
    && out.includes('data-action="wf-zoom-100"'), item.id + ' zoom controls');
  const nodes = (out.match(/class="wf-node[ "]/g) || []).length;
  const decs = (out.match(/wf-node wf-dec/g) || []).length;
  const branches = (out.match(/class="wf-branch /g) || []).length;
  assert.strictEqual(nodes, rec.steps.length, item.id + ' node count = step count');
  assert.strictEqual(decs, rec.steps.filter(s => s.kind === 'decision').length, item.id + ' diamond count');
  assert.strictEqual(branches,
    rec.steps.reduce((n, s) => n + ((s.branches || []).length), 0), item.id + ' branch count');
  totalNodes += nodes; totalDec += decs; totalBranches += branches;
  // Tiêu đề + chip vai trò (khi có) hiện trên nút; không bịa vai trò khi placeholder.
  for (const s of rec.steps) {
    assert(out.includes(esc(s.title)), item.id + ' step title on diagram: ' + s.title);
    if (s.responsible && !s.responsible.startsWith('[')) {
      assert(out.includes(esc(s.responsible)), item.id + ' role chip: ' + s.responsible);
    }
  }
}
assert.strictEqual(totalNodes, 428, '428 workflow nodes rendered');
assert.strictEqual(totalDec, 24, '24 decision diamonds rendered');
assert.strictEqual(totalBranches, 48, '48 decision branches rendered');

// --- Không mất chữ: bản chữ toàn văn + drawer từng bước chứa đủ detail/nhánh/vai trò ---
let drawerChecked = 0;
for (const item of data.nsrpLibrary.items) {
  const rec = fd[item.id];
  if (!rec || !rec.steps.length) continue;
  click({ nsrpdetail: item.id });
  const text = appHtml();
  rec.steps.forEach((s, idx) => {
    assert(text.includes(esc(s.detail)), item.id + ' step ' + s.n + ' detail in text list');
    for (const b of s.branches || []) {
      assert(text.includes(esc(b.label)), item.id + ' branch label kept');
      assert(text.includes(esc(b.text)), item.id + ' branch text kept');
    }
    click({ action: 'wf-step', doc: item.id, idx: String(idx) });
    const drawer = appHtml();
    assert(drawer.includes('wf-drawer'), item.id + ' drawer opens step ' + s.n);
    assert(drawer.includes(esc(s.title)), item.id + ' drawer title step ' + s.n);
    assert(drawer.includes(esc(s.detail)), item.id + ' drawer detail step ' + s.n);
    for (const b of s.branches || []) {
      assert(drawer.includes(esc(b.text)), item.id + ' drawer branch text step ' + s.n);
    }
    const roles = [s.responsible, s.requestedBy, s.approvedBy];
    if (roles.some(r => !r || r.startsWith('['))) {
      assert(drawer.includes('cần bổ sung theo hồ sơ dự án'), item.id + ' drawer honest role note step ' + s.n);
    }
    assert(drawer.includes('Toàn văn bước'), item.id + ' drawer full-text section step ' + s.n);
    assert(drawer.includes('Đầu vào / đầu ra'), item.id + ' drawer io section step ' + s.n);
    assert(drawer.includes('Biểu mẫu'), item.id + ' drawer forms section step ' + s.n);
    if (idx > 0) assert(drawer.includes(esc(rec.steps[idx - 1].title)), item.id + ' drawer prev title step ' + s.n);
    if (idx < rec.steps.length - 1) assert(drawer.includes(esc(rec.steps[idx + 1].title)), item.id + ' drawer next title step ' + s.n);
    drawerChecked++;
  });
}
assert.strictEqual(drawerChecked, 428, 'drawer verified for all 428 steps');
click({ action: 'wf-close' });

// --- 4 tài liệu không lưu đồ giữ lý do trung thực ---
for (const item of data.nsrpLibrary.items) {
  const rec = fd[item.id];
  if (rec && !rec.steps.length) {
    assert(rec.reason && rec.reason.length > 20, item.id + ' keeps honest no-flowchart reason');
    click({ nsrpdetail: item.id });
    assert(!appHtml().includes('wf-viewport'), item.id + ' no fake workflow diagram');
    assert(appHtml().includes(esc(rec.reason)), item.id + ' reason shown in detail');
  }
}

// --- Biểu mẫu: modal xem đủ 63, metadata + tải bản gốc + giới hạn trung thực ---
let formChecked = 0;
for (const [docId, list] of Object.entries(data.nsrpStandaloneForms)) {
  for (const f of list) {
    click({ action: 'form-view', doc: docId, form: f.formId });
    const modal = appHtml();
    assert(modal.includes('wf-modal'), docId + ' form modal opens ' + f.formId);
    assert(modal.includes(esc(f.name)), docId + ' modal form name ' + f.formId);
    assert(modal.includes('href="' + f.file + '"'), docId + ' modal download original ' + f.formId);
    assert(!modal.includes('Giới hạn xem trực tiếp'), docId + ' modal no longer metadata-only ' + f.formId);
    assert(modal.includes('Đang tải biểu mẫu đúng định dạng') || modal.includes('fx-page'),
      docId + ' modal loads true-format form ' + f.formId);
    assert(fetchUrls.includes(f.file.replace('assets/forms/', 'assets/forms-html/').replace(/\.docx$/, '.html')),
      docId + ' lazy fetch forms-html ' + f.formId);
    assert(modal.includes('.docx'), docId + ' modal word filename ' + f.formId);
    formChecked++;
  }
}
assert.strictEqual(formChecked, 63, 'form viewer verified for all 63 forms');
click({ action: 'form-close' });
click({ view: 'nsrplibrary' });
const index = appHtml();
assert.strictEqual((index.match(/data-action="form-view"/g) || []).length, 63, 'form index has 63 view buttons');
assert.strictEqual((index.match(/download>Tải ↓/g) || []).length, 63, 'form index keeps 63 download links');
assert(index.includes('63 mẫu riêng'), 'form index total label');

// --- Phương án C: một danh sách trái + xem trước phải, không trùng hai danh sách ---
for (const [docId, list] of Object.entries(data.nsrpStandaloneForms)) {
  click({ nsrpdetail: docId });
  const det = appHtml();
  assert.strictEqual((det.match(/data-action="form-select"/g) || []).length, list.length,
    docId + ' option C single list has every form once');
  assert(det.includes('fx-split') && det.includes('fx-preview'), docId + ' option C split+preview');
  assert(!det.includes('Biểu mẫu trong tài liệu nguồn') && !det.includes('Biểu mẫu riêng tách từ tài liệu'),
    docId + ' duplicate form lists gone');
  assert(det.includes('Ghi chú về biểu mẫu'), docId + ' long notes folded');
  assert(det.includes(esc(list[0].name)), docId + ' first form preselected in preview');
  assert(det.includes('href="' + list[0].file + '"'), docId + ' preview Word download for preselected form');
  if (list.length > 1) assert(det.includes('Tải tất cả (Word)'), docId + ' download-all present');
  if (list.length > 4) assert(det.includes('id="formSelSearch"'), docId + ' in-section search for many forms');
}
// Chọn mẫu khác -> panel xem trước đổi đúng mẫu; trạng thái chưa xác minh ô ký hiện rõ.
click({ nsrpdetail: 'NSRP-0300' });
assert(appHtml().includes('Chưa xác minh ô ký'), 'unverified signature status explicit in list');
click({ action: 'form-select', doc: 'NSRP-0300', form: 'Form-04' });
assert(appHtml().includes('Yêu cầu chở hàng + xác nhận của lái xe'), 'preview switches to selected form');
assert(appHtml().includes('Chưa xác minh ô ký — cần đối chiếu bản PDF gốc trang 31'), 'unverified note visible in preview');
assert(appHtml().includes('Xem trong quy trình'), 'preview keeps view-in-procedure');
assert(appHtml().includes('Mẫu Ban QLDA liên quan'), 'PMU strip kept');
// Tìm kiếm trong mục 01 (12 mẫu) lọc danh sách, xem trước theo mẫu khớp đầu tiên.
click({ nsrpdetail: 'NSRP-0120' });
handlers.input({ target: { id: 'formSelSearch', value: 'lời khai', selectionStart: 8 } });
assert(appHtml().includes('Mẫu biên bản lấy lời khai'), 'in-section search finds form');
assert.strictEqual((appHtml().match(/data-action="form-select"/g) || []).length, 1, 'in-section search filters list');
handlers.input({ target: { id: 'formSelSearch', value: '', selectionStart: 0 } });
assert.strictEqual((appHtml().match(/data-action="form-select"/g) || []).length, 12, 'clearing search restores 12 forms');

// --- QA fix 14/12 (1): từ khóa tìm kiếm không rò sang tài liệu khác ---
handlers.input({ target: { id: 'formSelSearch', value: 'zzzqq', selectionStart: 5 } });
assert.strictEqual((appHtml().match(/data-action="form-select"/g) || []).length, 0, 'no-match query filters 0120 to 0');
click({ nsrpdetail: 'NSRP-0300' });
assert.strictEqual((appHtml().match(/data-action="form-select"/g) || []).length, 4,
  'switching to 4-form doc resets leaked query, all 4 forms listed');
assert(!appHtml().includes('Không có biểu mẫu khớp'), 'no trapped empty-list message on 4-form doc');
click({ nsrpdetail: 'NSRP-0120' });
assert.strictEqual((appHtml().match(/data-action="form-select"/g) || []).length, 12, 'returning to 0120 query cleared, 12 forms');

// --- QA fix 14/12 (2): "Xem trong quy trình" chuyển tab Toàn văn đúng neo ---
click({ nsrpdetail: 'NSRP-0300' });
click({ action: 'form-select', doc: 'NSRP-0300', form: 'Form-04' });
click({ action: 'nsrp-reader', anchor: 'bieu-mau-6' });
assert.strictEqual(elements['#app'].dataset.v6tab, 'full', 'nsrp-reader switches to full-text tab');
assert(appHtml().includes('#bieu-mau-6'), 'reader iframe anchored at Form-04 appendix');
assert(appHtml().includes('Đang mở tại phụ lục'), 'appendix chip shown in reader');
click({ action: 'nsrp-reader', anchor: '' });
assert.strictEqual(elements['#app'].dataset.v6tab, 'full', 'Xem toàn văn stays on full-text tab');
assert(!appHtml().includes('#bieu-mau-6'), 'Xem toàn văn clears appendix anchor');
// Nút trong modal biểu mẫu (form-reader) cũng phải tới tab Toàn văn.
click({ action: 'form-view', doc: 'NSRP-0300', form: 'Form-04' });
click({ action: 'form-reader', doc: 'NSRP-0300', anchor: 'bieu-mau-6' });
assert.strictEqual(elements['#app'].dataset.v6tab, 'full', 'form-reader (modal) switches to full-text tab');
assert(appHtml().includes('#bieu-mau-6'), 'form-reader anchored at appendix');

// --- QA fix 14/12 (3): panel xem trước không bị header dính che khi tự cuộn ---
assert(html.includes('.fx-preview{') && /scroll-margin-top:128px/.test(html), 'fx-preview scroll-margin desktop/iPad');
assert(/@media\(max-width:760px\)\{\.fx-preview\{scroll-margin-top:160px\}\}/.test(html), 'fx-preview scroll-margin mobile');

// Sau khi fetch xong, modal chứa đúng fragment biểu mẫu (bảng/ô) — không phải metadata.
(async () => {
  await new Promise(r => setImmediate(r));
  await new Promise(r => setImmediate(r));
  const firstDoc = Object.keys(data.nsrpStandaloneForms)[0];
  const firstForm = data.nsrpStandaloneForms[firstDoc][0];
  click({ action: 'form-view', doc: firstDoc, form: firstForm.formId });
  assert(appHtml().includes('fx-page') && appHtml().includes('fx-table'),
    'form modal renders true-format fragment after lazy load');
  assert.strictEqual(new Set(fetchUrls).size, 63, '63 distinct forms-html urls fetched lazily');
  console.log('PASS workflow/forms: 55 diagrams / 428 nodes / 24 diamonds / 48 branches, drawer+text list keep full text for 428 steps, 4 no-flowchart reasons kept, 63/63 form viewers lazy-load true-format HTML + original Word download');
})().catch(e => { console.error(e); process.exit(1); });
