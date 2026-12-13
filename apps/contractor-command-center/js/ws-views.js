/* CCC.WsViews — giao diện Personal Workspace V6.1 (dữ liệu thật nhập từ trống).
   Wizard/checklist/% hoàn thiện/cảnh báo/hành động tiếp theo; không form khổng lồ. */
(function () {
  'use strict';
  var UI = { contractId: '', contractorId: '', group: 'all', statusFilter: 'blocker', q: '',
    reqId: '', detailReqId: '', regLimit: 25,
    importKind: 'contractors', importPlan: null, importHeaders: [], importRows: [], importPaste: '', importMapping: {},
    reportKind: 'head', opsCollection: 'workers', opsEdit: null, msg: '', msgOk: true, msgRoute: '', currentRoute: '',
    resetStep: 0, tab: 'overview',
    obl: { view: 'all', q: '', sort: 'priority', page: 1, pageSize: 25, focusTaskId: null },
    ptwSel: { contractId: '', workPlanId: '', zone: '' } };
  function S() { return CCC.Store.get(); }
  function W() { return CCC.WsCore; }
  /* Chip Stage-Gate theo từng hợp đồng (màu như views.js): trạng thái hiệu lực
     hiển thị nguyên văn trong chip — hợp đồng đạt thật xanh "Đủ điều kiện",
     hợp đồng chưa đạt đỏ "Chưa đủ điều kiện", không trộn hai hợp đồng. */
  function stageChip(stage) {
    var cls = stage === 'Đủ điều kiện' ? 'st-ok'
      : stage === 'Đạt có điều kiện' ? 'st-missing' : 'st-fail';
    return '<span class="chip ' + cls + '">' + esc(stage) + '</span>';
  }
  /* Một bộ màu trạng thái duy nhất (đồng bộ views.js chip()):
     Đạt st-ok · Thiếu st-missing · Không đạt st-fail · Chưa hiệu lực st-notyet
     · Hết hạn st-expired · Sắp hết hạn st-expiring. */
  function stateClass(state, satisfied) {
    if (state === 'expiring') return 'st-expiring';
    if (satisfied || state === 'satisfied') return 'st-ok';
    if (state === 'expired') return 'st-expired';
    if (state === 'not-yet-effective' || state === 'disabled') return 'st-notyet';
    if (state === 'rejected' || state === 'invalid-acceptance' || state === 'invalid-gate') return 'st-fail';
    return 'st-missing'; /* missing / overdue / revision / chưa đạt */
  }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }
  function save() { CCC.Store.save(); }
  function rerender() { if (CCC.App && CCC.App.render) CCC.App.render(); }
  function setMsg(text, ok) { UI.msg = text; UI.msgOk = ok !== false; UI.msgRoute = UI.currentRoute || UI.msgRoute; }
  function scrollToId(id) {
    setTimeout(function () { var n = document.getElementById(id);
      if (n) n.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60);
  }
  function msgHtml() { return UI.msg ? '<div class="callout ' + (UI.msgOk ? 'green' : 'red') + '" role="status"><p>' + esc(UI.msg) + '</p></div>' : ''; }
  function download(name, content, mime) {
    var blob = content instanceof Blob ? content : new Blob([content], { type: mime || 'text/plain;charset=utf-8' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }
  function field(label, id, value, attrs) {
    return '<label class="ws-field"><span>' + esc(label) + '</span><input id="' + id + '" value="' + esc(value || '') + '" ' + (attrs || '') + '></label>';
  }
  function selectField(label, id, options, value) {
    return '<label class="ws-field"><span>' + esc(label) + '</span><select id="' + id + '">'
      + options.map(function (o) { var v = Array.isArray(o) ? o[0] : o, l = Array.isArray(o) ? o[1] : o;
        return '<option value="' + esc(v) + '"' + (String(v) === String(value) ? ' selected' : '') + '>' + esc(l) + '</option>'; }).join('')
      + '</select></label>';
  }
  function val(id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; }
  function head(title, lede) {
    return '<div class="view-head"><div><h2>' + esc(title) + '</h2><p class="lede">' + esc(lede) + '</p></div></div>' + msgHtml() + legacyBanner();
  }
  function legacyBanner() {
    var info = CCC.Store.legacyInfo && CCC.Store.legacyInfo();
    if (!info || CCC.Store.isPresent()) return '';
    return '<div class="callout yellow" id="legacyBanner"><p><b>Phát hiện dữ liệu demo cũ</b> (ccc-demo-v1'
      + (info.contractors != null ? ': ' + info.contractors + ' nhà thầu, ' + info.contracts + ' hợp đồng giả lập' : '')
      + '). Dữ liệu cũ <b>không bị tự xóa</b> và không trộn vào workspace thật. '
      + '<button type="button" class="btn btn-sm" data-ws-act="legacy-backup">Tải backup demo cũ</button> '
      + '<button type="button" class="btn btn-sm" data-ws-act="legacy-present">Mở trong Present Mode để xem</button> '
      + '<a class="btn btn-sm" href="#/ws-data">Quản lý dữ liệu</a></p></div>';
  }
  function storageWarning() {
    /* Banner thu gọn 1 dòng (Enterprise P0): cảnh báo cốt lõi luôn thấy,
       chi tiết mở khi cần — không còn khối kem át CTA. */
    return '<details class="storage-note"><summary>Dữ liệu trên thiết bị này — hãy Backup định kỳ. '
      + 'Không nhập hồ sơ mật/dữ liệu thật lên bản công khai chưa được phê duyệt bảo mật.</summary>'
      + '<p>Lưu trong IndexedDB của trình duyệt; dung lượng phụ thuộc trình duyệt, xóa dữ liệu trình duyệt/đổi máy có thể mất dữ liệu. '
      + 'Hệ thống không gửi dữ liệu ra ngoài.</p></details>';
  }
  function contractOptions(selected) {
    var st = S();
    return [['', '— Chọn hợp đồng —']].concat(st.contracts.map(function (c) {
      return [c.id, c.id + ' · ' + W().contractorName(st, c.contractorId) + ' · ' + c.mode];
    })).map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === selected ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('');
  }
  function pickContract(params) {
    var st = S();
    if (params && params.contract) UI.contractId = params.contract;
    if (!UI.contractId || !st.contracts.some(function (c) { return c.id === UI.contractId; }))
      UI.contractId = st.contracts.length ? st.contracts[0].id : '';
    return UI.contractId;
  }
  function trackRecent(route, label) {
    var st = S(); st.uiPrefs = st.uiPrefs || { favorites: [], recent: [] };
    st.uiPrefs.recent = (st.uiPrefs.recent || []).filter(function (x) { return x.route !== route; });
    st.uiPrefs.recent.unshift({ route: route, label: label, at: new Date().toISOString() });
    st.uiPrefs.recent = st.uiPrefs.recent.slice(0, 8);
    st.uiPrefs.lastRoute = route;
  }

  /* ================= WS-HOME ================= */
  function renderHome(el, params) {
    var st = S(), k = W().kpiSummary(st), p = st.project || {};
    trackRecent('ws-home', 'Không gian làm việc');
    var favs = (st.uiPrefs && st.uiPrefs.favorites) || [];
    var recent = (st.uiPrefs && st.uiPrefs.recent) || [];
    var isEmpty = !k.contractors && !k.contracts;
    var kpiHtml = '<div class="grid g4">'
      + stat(k.contractors, 'Nhà thầu đã đăng ký', k.contractors ? '' : 'Chưa có — đăng ký pháp nhân đầu tiên', '#/ws-contractors')
      + stat(k.contracts, 'Hợp đồng', k.contracts ? '' : 'Chưa có hợp đồng', '#/ws-contractors')
      + stat(k.workers, 'Lao động đã nhập', k.hours ? k.hours + ' giờ công' : 'Giờ công: chưa nhập', '#/ws-ops')
      + stat(k.trirLabel.indexOf('N/A') === 0 ? 'N/A' : k.trirLabel, 'TRIR / 200.000 giờ', k.trirLabel.indexOf('N/A') === 0 ? 'Chưa đủ dữ liệu — không hiển thị 0 giả' : 'Từ giờ công thật đã nhập', '#/ws-reports')
      + stat(k.overdueDocs, 'Hồ sơ quá hạn', '', '#/ws-register')
      + stat(k.expiredDocs, 'Hồ sơ hết hiệu lực', '', '#/ws-register')
      + stat(k.openNcr, 'NCR đang mở', k.openStopWork + ' Stop Work đang mở', '#/remediation')
      + stat(k.verificationLabel, 'Kiểm chứng hoàn thành', '', '#/field')
      + '</div>';
    var setupHtml = '<section class="panel"><h3>Thiết lập dự án</h3>'
      + (p.setupDone ? '<p class="progress-note">Đã thiết lập: <b>' + esc(p.name) + '</b> · ' + esc(p.phase) + ' · Khu vực: ' + esc((p.areas || []).join(', ')) + '</p>'
        : '<p class="progress-note">Chưa thiết lập dự án. Nhập thông tin do bạn xác nhận — hệ thống không tự điền quy mô/định biên giả định.</p>')
      + '<div class="ws-form">'
      + field('Tên dự án', 'pjName', p.name) + field('Chủ đầu tư / BQLDA', 'pjOwner', p.owner)
      + field('Khu vực (cách nhau dấu phẩy)', 'pjAreas', (p.areas || []).join(', '))
      + field('Giai đoạn', 'pjPhase', p.phase) + field('Mốc thời gian chính', 'pjMilestones', p.milestones)
      + field('Quy mô (do người dùng nhập)', 'pjScale', p.scale)
      + field('Định biên HSSE thực tế (do người dùng nhập)', 'pjStaffing', p.staffing)
      + '</div><p class="progress-note">Cơ cấu V4-A: <b>mẫu thiết kế đề xuất — chưa bố trí thực tế</b> (12 vai trò + SEC ngoài biên chế; tên nhân sự để trống cho tới khi bố trí thật).</p>'
      + '<button type="button" class="btn btn-primary" data-ws-act="save-project">Lưu thiết lập dự án</button></section>';
    var stepDone = [k.contractors > 0, k.contracts > 0,
      st.contracts.some(function (c) { return W().effectiveStageGateState(st, c) !== 'Chưa đủ điều kiện'; }),
      st.workers.length + st.ptw.length + st.ncrs.length + st.workHoursRecords.length > 0, false];
    var contractProgress = st.contracts.map(function (c) {
      var s = W().registerSummary(st, c.id), ev = W().gateEvaluation(st, c.id, 'G3');
      return '<li><b>' + esc(c.id) + '</b> (' + esc(W().contractorName(st, c.contractorId)) + '): '
        + s.mandatorySatisfied + '/' + s.mandatory + ' hồ sơ bắt buộc đạt · chặn G3: ' + ev.blockers.length
        + ' · Stage-Gate: ' + stageChip(W().effectiveStageGateState(st, c))
        + (function () { var e = W().operatingEligibility(st, c);
            return e.downgrade ? ' · Operating Eligibility: <b>' + esc(e.status) + '</b>' : ''; })() + '</li>';
    }).join('');
    var nextHtml = '<section class="panel"><h3>Hành động tiếp theo</h3><ol class="ws-steps">'
      + '<li>' + (stepDone[0] ? '✓ ' : '') + '<a href="#/ws-contractors">Đăng ký nhà thầu</a> → tạo gói thầu/hợp đồng (Mode 1/2/3 theo Q1)</li>'
      + '<li>' + (stepDone[1] ? '✓ ' : '') + '<a href="#/ws-register">Thiết lập danh mục hồ sơ</a> 127 yêu cầu/14 nhóm, bật/tắt theo hợp đồng</li>'
      + '<li>' + (stepDone[2] ? '✓ ' : '') + 'Tiền kiểm G1 → nộp hồ sơ huy động → kiểm tra đạt/không đạt → xác nhận readiness G3 (chặn thật khi thiếu hồ sơ bắt buộc)</li>'
      + '<li>' + (stepDone[3] ? '✓ ' : '') + '<a href="#/ws-ops">Vận hành hiện trường</a>: nhân sự, đào tạo, thiết bị, PTW, SIMOPS, sự cố, NCR/CAPA, Stop Work, giờ công</li>'
      + '<li><a href="#/ws-reports">Xuất báo cáo</a> CSV/Excel + <a href="#/ws-data">Backup</a> định kỳ</li></ol>'
      + (contractProgress ? '<p class="progress-note"><b>Tiến độ hồ sơ theo hợp đồng:</b></p><ul>' + contractProgress + '</ul>' : '')
      + '<div class="search-row">' + field('Tìm nhanh nhà thầu/hợp đồng/hồ sơ', 'wsSearchQ', '')
      + '<button type="button" class="btn" data-ws-act="ws-search">Tìm trong workspace</button></div>'
      + '<div id="wsSearchOut"></div></section>';
    var continueHtml = '<section class="panel"><h3>Tiếp tục công việc · Yêu thích</h3>'
      + (recent.length ? '<p>' + recent.map(function (r) { return '<a class="btn btn-sm" href="#/' + esc(r.route) + '">' + esc(r.label) + '</a>'; }).join(' ') + '</p>' : '<p class="muted">Chưa có mục gần đây.</p>')
      + (favs.length ? '<p>★ ' + favs.map(function (f) { return '<a class="btn btn-sm" href="#/' + esc(f.route) + '">' + esc(f.label) + '</a>'; }).join(' ') + '</p>' : '')
      + '<button type="button" class="btn btn-sm" data-ws-act="fav-home">☆ Yêu thích trang này</button></section>';
    /* Màn trống: không tường KPI 0 — 1 panel trống + hành động tiếp theo nổi bật. */
    var emptyHtml = '<section class="panel"><div class="empty"><b>Chưa có dữ liệu.</b> '
      + 'TRIR: N/A — chưa đủ dữ liệu, không hiển thị 0 giả. '
      + 'Bắt đầu bằng đăng ký nhà thầu đầu tiên, hoặc nhập hàng loạt từ CSV/Excel.'
      + '<br><a class="btn btn-primary" href="#/ws-contractors">Đăng ký nhà thầu</a> '
      + '<a class="btn" href="#/ws-import">Nhập hàng loạt</a></div></section>';
    /* V7 phần C: Daily Command Center ở đầu ws-home khi đã có hợp đồng thật;
       nhiệm vụ nghĩa vụ tự sinh/cập nhật idempotent từ dữ liệu workspace
       (workspace trống không sinh gì; Present fixture không qua đường này). */
    var dailyHtml = '';
    if (!isEmpty && window.CCC && CCC.V7Command && !(CCC.Store.isPresent && CCC.Store.isPresent())) {
      var _sync = CCC.V7Command.syncObligationTasks(st);
      if (_sync.created) save();
      dailyHtml = CCC.V7Command.renderDaily(st, W());
    }
    el.innerHTML = head('Không gian làm việc cá nhân', 'Vào để bắt đầu từ trống và nhập dữ liệu thật của dự án theo 5 bước. DEMO chỉ còn ở Present Mode.')
      + storageWarning()
      + dailyHtml
      + (isEmpty ? nextHtml + setupHtml + emptyHtml : kpiHtml + nextHtml + setupHtml)
      + continueHtml;
    bind(el);
  }
  function stat(num, lbl, sub, href) {
    return '<a class="stat stat-link" href="' + href + '"><div class="num">' + esc(num) + '</div><div class="lbl">' + esc(lbl)
      + ' <span class="stat-go">Xem →</span></div>' + (sub ? '<div class="sub">' + esc(sub) + '</div>' : '') + '</a>';
  }

  /* ================= NHÀ THẦU / PASSPORT ================= */
  function renderContractors(el, params) {
    var st = S();
    if (params && params.c) UI.contractorId = params.c;
    if (params && params.tab) UI.tab = params.tab;
    if (params && params.view) { UI.obl.view = params.view; UI.obl.page = 1; }
    if (params && params.task) UI.obl.focusTaskId = params.task;
    trackRecent('ws-contractors', 'Đăng ký nhà thầu');
    var list = W().searchContractors(st, UI.q, { includeArchived: true });
    var sel = st.contractors.find(function (c) { return c.id === UI.contractorId; }) || null;
    var html = head('Đăng ký nhà thầu & Contractor Passport', 'Vào để đăng ký pháp nhân, tạo gói thầu/hợp đồng và mở Passport 360°. Nhà thầu mới không tự có trạng thái đủ điều kiện.')
      + '<section class="panel"><h3>Bước 1 · Đăng ký pháp nhân</h3><div class="ws-form">'
      + field('Mã nhà thầu (để trống tự sinh)', 'ctCode', '') + field('Tên pháp nhân *', 'ctName', '')
      + selectField('Loại nhà thầu', 'ctType', [['','— Chưa phân loại (chọn loại) —'],'EPC (nhà thầu chính)','Nhà thầu phụ','Nhà cung cấp dịch vụ','Nhà cung cấp vật tư/thiết bị','Khác'], '')
      + field('Mã số thuế / đăng ký', 'ctTax', '') + field('Địa chỉ', 'ctAddress', '')
      + field('Người liên hệ', 'ctContact', '') + field('Email liên hệ', 'ctEmail', '') + field('Điện thoại', 'ctPhone', '')
      + '</div><button type="button" class="btn btn-primary" id="btnAddContractor" data-ws-act="add-contractor">Đăng ký nhà thầu</button>'
      + ' <span class="muted small">Sau khi tạo, wizard hướng dẫn: tạo gói thầu/hợp đồng → thiết lập danh mục hồ sơ → tiền kiểm → readiness.</span></section>'
      + '<section class="panel"><h3>Danh sách pháp nhân (' + list.length + ')</h3>'
      + '<div class="ws-form">' + field('Tra cứu theo mã/tên/mã số thuế', 'ctSearch', UI.q) + '</div>'
      + '<button type="button" class="btn btn-sm" data-ws-act="search-contractors">Tra cứu</button>'
      + (list.length ? '<div class="table-wrap"><table><thead><tr><th>Mã</th><th>Pháp nhân</th><th>Loại</th><th>Trạng thái</th><th>Hợp đồng</th><th></th></tr></thead><tbody>'
        + list.map(function (c) {
            var n = st.contracts.filter(function (x) { return x.contractorId === c.id; }).length;
            return '<tr><td><b>' + esc(c.id) + '</b></td><td>' + esc(c.name) + (c.archived ? ' <span class="chip st-notyet">Đã lưu trữ</span>' : '')
              + '</td><td>' + esc(c.type) + '</td><td>' + esc(W().effectiveContractorStatus(st, c)) + '</td><td>' + n + '</td>'
              + '<td><a class="btn btn-sm" href="#/ws-contractors?c=' + encodeURIComponent(c.id) + '">Passport 360°</a></td></tr>';
          }).join('') + '</tbody></table></div>'
        : '<div class="empty">Chưa có nhà thầu nào. Đăng ký pháp nhân đầu tiên ở Bước 1.</div>')
      + '</section>';
    if (sel) html += passportHtml(st, sel);
    el.innerHTML = html; bind(el);
  }
  /* ===== Trung tâm kiểm soát huy động (8 tab trong Passport) ===== */
  function chipState(satisfied, state) {
    var label = state === 'expiring' ? 'Đạt — sắp hết hạn'
      : satisfied ? 'Đủ'
      : state === 'expired' ? 'Hết hạn'
      : state === 'rejected' ? 'Không đạt'
      : state === 'not-yet-effective' ? 'Chưa hiệu lực'
      : (state === 'missing' || state === 'overdue') ? 'Thiếu'
      : state === 'revision' ? 'Bổ sung/sửa đổi'
      : state === 'disabled' ? 'Không áp dụng' : 'Chưa đạt';
    return '<span class="chip ' + stateClass(state, satisfied) + '">' + esc(label) + '</span>';
  }
  function gapsTable(gaps, limit) {
    if (!gaps.length) return '<div class="empty">Không có hồ sơ thiếu trong phạm vi tab này.</div>';
    return '<div class="table-wrap"><table><thead><tr><th>Đối tượng</th><th>Mã</th><th>Hồ sơ</th><th>Mức</th><th>Trạng thái</th></tr></thead><tbody>'
      + gaps.slice(0, limit || 40).map(function (g) {
          return '<tr><td>' + esc(g.subject) + '</td><td>' + esc(g.code) + '</td><td>' + esc(g.title)
            + '</td><td>' + esc(g.obligation) + (g.mandatory ? ' · bắt buộc' : '') + '</td><td>'
            + chipState(false, g.state) + ' ' + esc(g.label) + '</td></tr>';
        }).join('') + '</tbody></table></div>'
      + (gaps.length > (limit || 40) ? '<p class="muted small">… và ' + (gaps.length - (limit || 40)) + ' mục nữa — xuất danh sách cần bổ sung ở tab Đánh giá readiness.</p>' : '');
  }
  function mobilizationTabHtml(st, c, tab) {
    var contracts = st.contracts.filter(function (x) { return x.contractorId === c.id; });
    var parts = (st.participations || []).filter(function (x) { return x.contractorId === c.id; });
    if (tab === 'legal') {
      var html = '<h4>Tiền kiểm trước hợp đồng (gói thầu → dự thầu → tiền kiểm → trao thầu)</h4>'
        + '<div class="ws-form">'
        + selectField('Gói thầu', 'partPackage', [['','— Chọn gói thầu —']].concat(st.packages.map(function (p) { return [p.id, p.id + ' · ' + p.name]; })), '')
        + '</div><button type="button" class="btn" data-ws-act="add-participation">Đăng ký dự thầu + sinh hồ sơ G0–G2 theo phạm vi</button>';
      html += parts.length ? '<div class="table-wrap"><table><thead><tr><th>Tham dự</th><th>Gói thầu</th><th>Trạng thái</th><th>Tiền kiểm</th><th>Hồ sơ G0–G2</th><th></th></tr></thead><tbody>'
        + parts.map(function (pt) {
            var pq = st.prequalifications.find(function (x) { return x.participationId === pt.id; });
            var ev = W().subjectGateEvaluation(st, 'participation', pt.id, 'G1');
            return '<tr><td><b>' + esc(pt.id) + '</b></td><td>' + esc(pt.packageId) + '</td><td>' + esc(pt.status)
              + '</td><td>' + esc(pq ? pq.status : '—') + '</td><td>' + ev.satisfied.length + ' đạt · ' + ev.blockers.length + ' chặn</td>'
              + '<td>' + (pt.contractId ? 'Hợp đồng ' + esc(pt.contractId)
                : '<button type="button" class="btn btn-sm" data-ws-act="eval-participation" data-id="' + esc(pt.id) + '">Kết luận tiền kiểm Đạt</button> '
                  + '<button type="button" class="btn btn-sm" data-ws-act="award-participation" data-id="' + esc(pt.id) + '">Trao thầu → hợp đồng</button>')
              + '</td></tr>';
          }).join('') + '</tbody></table></div>'
        : '<div class="empty">Chưa có tham dự thầu nào. Tạo gói thầu ở tab Tổng quan (khai phạm vi/công việc/chức danh/thiết bị/rủi ro) rồi đăng ký dự thầu tại đây.</div>';
      html += contracts.map(function (ct) {
        var s = W().registerSummary(st, ct.id);
        var sum = W().mobilizationSummary(st, ct.id);
        return '<p><b>' + esc(ct.id) + '</b> · Hồ sơ hợp đồng bắt buộc đạt ' + s.mandatorySatisfied + '/' + s.mandatory
          + ' · <a class="btn btn-sm" href="#/ws-register?contract=' + encodeURIComponent(ct.id) + '">Document Register</a></p>'
          + gapsTable(sum.gaps.filter(function (g) { return g.subject.indexOf('Hợp đồng') === 0; }), 25);
      }).join('');
      return html;
    }
    if (!contracts.length)
      return '<div class="empty">Chưa có hợp đồng — hoàn thành tiền kiểm và trao thầu ở tab Hồ sơ pháp nhân, hoặc tạo hợp đồng ở tab Tổng quan.</div>';
    return contracts.map(function (ct) {
      var sum = W().mobilizationSummary(st, ct.id);
      var head4 = '<h4>' + esc(ct.id) + ' · ' + esc(ct.mode) + ' · ' + esc(ct.zone || '') + '</h4>';
      if (tab === 'org' || tab === 'training') {
        var rows = sum.workers.rows;
        var table = rows.length ? '<div class="table-wrap mob-matrix"><table><thead><tr><th>Lao động</th><th>Chức danh/công việc</th><th>Đợt</th><th>Induction</th><th>Bảo hiểm</th><th>Điều kiện</th><th>Hồ sơ thiếu</th></tr></thead><tbody>'
          + rows.map(function (r) {
              var w = r.worker, comp = r.compliance;
              return '<tr><td><button type="button" class="btn btn-sm" data-ws-act="worker-detail" data-id="' + esc(w.id) + '">'
                + esc(w.id) + '</button><br>' + esc(w.name || '') + '</td><td>' + esc(w.role || '') + '<br><span class="muted small">'
                + esc(w.workType || '') + '</span></td><td>' + esc(w.mobilizationBatch || w.batch || 'Đợt 1') + '</td><td>'
                + chipState(W().workerInducted(w), 'missing') + '</td><td>' + chipState(comp.insured, 'missing')
                + '</td><td>' + chipState(comp.eligible, 'missing') + '</td><td>'
                + comp.missing.map(function (m) { return esc(m.title) + ' (' + esc(m.code) + ')'; }).join('; ') + '</td></tr>';
            }).join('') + '</tbody></table></div>'
          : '<div class="empty">Chưa có lao động huy động cho hợp đồng này. Nhập hàng loạt ở màn Nhập dữ liệu (mẫu Lao động) — checklist tự sinh theo chức danh/công việc.</div>';
        var detail = '';
        if (UI.workerId) {
          var wr = rows.find(function (r) { return r.worker.id === UI.workerId; });
          if (wr) detail = '<div class="softcard"><h4>Hồ sơ lao động ' + esc(wr.worker.id) + ' · ' + esc(wr.worker.name || '') + '</h4>'
            + gapsTable(wr.compliance.items.filter(function (i) { return !i.satisfied; })
                .map(function (i) { return { subject: wr.worker.id, code: i.code, title: i.title,
                  obligation: i.obligation, mandatory: i.mandatory, state: i.state, label: i.label }; }), 30)
            + '<p class="muted small">Nộp/kiểm tra từng hồ sơ trong Document Register theo đối tượng lao động; bảo hiểm/huấn luyện/sức khỏe đối chiếu theo từng người.</p></div>';
        }
        return head4 + '<p>Lao động đủ điều kiện: <b>' + sum.workers.eligible + '/' + sum.workers.total + '</b>'
          + (sum.workers.planned ? ' (kế hoạch ' + sum.workers.planned + ')' : '')
          + ' · Theo đợt: ' + sum.workers.byBatch.map(function (b) { return esc(b.batch) + ' ' + b.eligible + '/' + b.total; }).join(' · ') + '</p>'
          + table + detail;
      }
      if (tab === 'equipment') {
        var erows = sum.equipment.rows;
        return head4 + '<p>Thiết bị đủ điều kiện: <b>' + sum.equipment.eligible + '/' + sum.equipment.total + '</b>'
          + (sum.equipment.planned ? ' (kế hoạch ' + sum.equipment.planned + ')' : '') + '</p>'
          + (erows.length ? '<div class="table-wrap mob-matrix"><table><thead><tr><th>Thiết bị</th><th>Loại</th><th>Serial/biển số</th><th>Kiểm định đến</th><th>Người vận hành</th><th>Điều kiện</th><th>Hồ sơ thiếu</th></tr></thead><tbody>'
            + erows.map(function (r) {
                var e = r.equipment;
                return '<tr><td><b>' + esc(e.id) + '</b><br>' + esc(e.name || '') + '</td><td>' + esc(e.type || '')
                  + '</td><td>' + esc(e.serial || '') + '</td><td>' + esc(e.inspectionExpiry || '—')
                  + (e.inspectionExpiry && e.inspectionExpiry < W().today() ? ' <span class="chip st-fail">Hết hạn</span>' : '') + '</td><td>'
                  + esc(e.operatorId || '') + '</td><td>' + chipState(r.compliance.eligible, 'missing') + '</td><td>'
                  + r.compliance.missing.map(function (m) { return esc(m.title) + ' (' + esc(m.code) + ')'; }).join('; ') + '</td></tr>';
              }).join('') + '</tbody></table></div>'
            : '<div class="empty">Chưa có thiết bị huy động. Nhập hàng loạt (mẫu Thiết bị) — yêu cầu tự sinh theo loại: kiểm định pháp định/kiểm tra nội bộ/hiệu chuẩn/bảo trì phân biệt rõ.</div>');
      }
      if (tab === 'method') {
        var swms = (st.swms || []).filter(function (x) { return x.contractId === ct.id; });
        var wps = (st.workPlans || []).filter(function (x) { return x.contractId === ct.id; });
        return head4 + '<p>SWMS: ' + (swms.length ? swms.map(function (x) {
            return esc(x.id + ' · ' + (x.title || '') + ' · ' + x.status + (x.zone ? ' · ' + x.zone : ''));
          }).join(' | ') : 'chưa có SWMS đã đăng ký')
          + '</p><p>Kế hoạch công việc: ' + (wps.length ? wps.map(function (x) {
            return esc(x.id + ' · ' + x.name + ' · ' + x.status);
          }).join(' | ') : 'chưa có') + '</p>'
          + gapsTable(sum.gaps.filter(function (g) { return /SWMS|JSA|biện pháp|phương án/i.test(g.title); }), 25);
      }
      if (tab === 'emergency') {
        return head4 + gapsTable(sum.gaps.filter(function (g) {
          return /ứng cứu|PCCC|môi trường|an ninh|cháy|tràn|y tế|sơ cứu/i.test(g.title);
        }), 40);
      }
      /* readiness */
      var d = W().readinessDistinction(st, ct.id), sc = W().scorecard(st, ct.id);
      var cnt = sum.counts;
      return head4
        + '<div class="ws-stats">'
        + [[cnt.applicable,'Hồ sơ áp dụng (4 cấp)',''],[cnt.verified,'Đã xác minh đạt','st-ok'],
           [cnt.missing,'Thiếu','st-missing'],[cnt.rejected,'Không đạt/bổ sung','st-fail'],
           [cnt.notYetEffective,'Chưa tới hiệu lực','st-notyet'],[cnt.expired,'Hết hạn','st-expired'],
           [cnt.expiring,'Sắp hết hạn ≤30 ngày','st-expiring'],
           [sum.workers.eligible + '/' + sum.workers.total,'Lao động đủ điều kiện',
             sum.workers.total && sum.workers.eligible === sum.workers.total ? 'st-ok' : 'st-missing'],
           [sum.equipment.eligible + '/' + sum.equipment.total,'Thiết bị đủ điều kiện',
             sum.equipment.total && sum.equipment.eligible === sum.equipment.total ? 'st-ok' : 'st-missing']]
          .map(function (c) {
            return '<div class="stat"><div class="num">'
              + (c[2] ? '<span class="chip ' + c[2] + '">' + esc(c[0]) + '</span>' : esc(c[0]))
              + '</div><div class="lbl">' + esc(c[1]) + '</div></div>';
          }).join('')
        + '</div>'
        + '<p class="muted small">Cột Induction/Bảo hiểm trong ma trận là đối chiếu dữ liệu gốc; '
        + 'hồ sơ thiếu liệt kê bằng chứng chưa được người kiểm tra kết luận Đạt — hai tiêu chí khác nhau.</p>'
        + '<p>' + esc(sum.scopeNote) + '</p>'
        + '<p>Stage-Gate: ' + stageChip(W().effectiveStageGateState(st, ct))
        + ' · Operating Eligibility: <b>' + esc(sc.operatingEligibility.status) + '</b>'
        + (sc.operatingEligibility.reason ? ' — ' + esc(sc.operatingEligibility.reason) : '')
        + (sc.operatingEligibility.gradeNote ? '<br>' + esc(sc.operatingEligibility.gradeNote) : '')
        + '<br>Scorecard: ' + (sc.performanceRating.score === null ? 'N/A — Chưa đủ dữ liệu'
            : sc.performanceRating.score + ' (hạng ' + sc.performanceRating.grade + ')')
        + ' · Quyền cấp PTW: ' + esc(d.ptwAuthority) + '</p>'
        + '<p><button type="button" class="btn btn-sm" data-ws-act="confirm-scope" data-id="' + esc(ct.id) + '">Xác nhận phạm vi + danh sách nhân sự/thiết bị áp dụng</button> '
        + '<button type="button" class="btn btn-sm" data-ws-act="export-gaps" data-id="' + esc(ct.id) + '">Xuất danh sách hồ sơ cần bổ sung (Excel)</button> '
        + '<button type="button" class="btn btn-sm" data-ws-act="export-templates" data-id="' + esc(ct.id) + '">Tải bộ biểu mẫu gửi nhà thầu (Excel)</button></p>'
        + '<p class="muted small">EPC lập/kiểm tra/quản lý thầu phụ; HSSE chủ đầu tư assurance theo trách nhiệm/rủi ro — không kiểm tay từng hồ sơ thay EPC. Không dùng tỷ lệ trung bình vượt điều kiện bắt buộc.</p>'
        + gapsTable(sum.mandatoryGaps, 30);
    }).join('');
  }
  function passportHtml(st, c) {
    var contracts = st.contracts.filter(function (x) { return x.contractorId === c.id; });
    var tab = UI.tab || 'overview';
    /* Phase 1.2: tab điều hành trước (360 → nghĩa vụ → readiness), rồi
       hồ sơ/tổ chức/đào tạo/thiết bị/biện pháp/ứng cứu. */
    var tabs = [['overview','Tổng quan'],['command360','Điều hành 360°'],['obligations','Nghĩa vụ & nhiệm vụ'],
      ['readiness','Đánh giá readiness'],['legal','Hồ sơ pháp nhân'],['org','Tổ chức và nhân sự'],
      ['training','Đào tạo, chứng chỉ, sức khỏe và bảo hiểm'],['equipment','Thiết bị'],
      ['method','Biện pháp thi công'],['emergency','Ứng cứu, môi trường và an ninh']];
    if (tab === 'docs') tab = 'legal';
    var html = '<section class="panel" id="passport"><h3>Contractor Passport 360° — ' + esc(c.id) + ' · ' + esc(c.name) + '</h3>'
      + '<div class="ws-tabs" role="tablist">' + tabs.map(function (t) {
          return '<a class="btn btn-sm' + (tab === t[0] ? ' btn-primary' : '') + '" href="#/ws-contractors?c=' + encodeURIComponent(c.id) + '&tab=' + t[0] + '">' + t[1] + '</a>';
        }).join(' ') + '</div>';
    if (tab === 'command360' || tab === 'obligations') {
      /* V7 phần C: Contractor 360 điều hành + nghĩa vụ trong Passport hiện có. */
      if (window.CCC && CCC.V7Command && !(CCC.Store.isPresent && CCC.Store.isPresent())) {
        var _sync2 = CCC.V7Command.syncObligationTasks(st);
        if (_sync2.created) save();
        html += tab === 'command360'
          ? CCC.V7Command.render360(st, W(), c.id)
          : CCC.V7Command.renderObligations(st, W(), c.id, null, UI.obl);
      } else {
        html += '<div class="empty">Present Mode dùng fixture trình diễn tách biệt — '
          + 'Điều hành 360°/nghĩa vụ chỉ tính từ workspace thật.</div>';
      }
    } else if (tab !== 'overview') {
      html += mobilizationTabHtml(st, c, tab);
    } else {
      html += '<div class="ws-form">'
        + field('Tên pháp nhân', 'edName', c.name) + field('Mã số thuế/đăng ký', 'edTax', c.taxCode)
        + field('Địa chỉ', 'edAddress', c.address) + field('Người liên hệ', 'edContact', c.contactName)
        + field('Email', 'edEmail', c.contactEmail)
        + selectField('Trạng thái vòng đời pháp nhân', 'edStatus', W().CONTRACTOR_STATUSES,
            W().effectiveContractorStatus(st, c))
        + '</div><button type="button" class="btn" data-ws-act="update-contractor">Lưu thay đổi</button> '
        + '<button type="button" class="btn" data-ws-act="archive-contractor">' + (c.archived ? 'Bỏ lưu trữ' : 'Lưu trữ (archive)') + '</button> '
        + '<button type="button" class="btn btn-sm" data-ws-act="fav-contractor">☆ Yêu thích nhà thầu này</button>'
        + '<h4 style="margin-top:16px">Bước 2 · Gói thầu dự kiến (trước hợp đồng)</h4><div class="ws-form">'
        + field('Mã gói thầu', 'pkCode', '') + field('Tên gói thầu', 'pkName', '') + field('Phạm vi', 'pkScope', '')
        + field('Khu vực', 'pkZone', '') + selectField('Mode dự kiến', 'pkMode', ['Mode 1','Mode 2','Mode 3'], 'Mode 2')
        + field('Loại nhà thầu', 'pkType', '') + field('Loại công việc (cách nhau dấu phẩy)', 'pkWorkTypes', '')
        + field('Chức danh huy động (cách nhau dấu phẩy)', 'pkRoles', '')
        + field('Loại thiết bị (cách nhau dấu phẩy)', 'pkEquipmentTypes', '')
        + field('Rủi ro chính (cách nhau dấu phẩy)', 'pkRisks', '')
        + field('Lao động kế hoạch', 'pkWorkers', '', 'type="number" min="0"')
        + field('Thiết bị kế hoạch', 'pkEquipment', '', 'type="number" min="0"')
        + '</div><p class="muted small">Phạm vi khai tại gói thầu quyết định danh mục hồ sơ áp dụng (127 yêu cầu là danh mục mẫu theo phạm vi; LAW/CONTRACT/PROJECT REQUIREMENT phân biệt rõ).</p>'
        + '<button type="button" class="btn" data-ws-act="add-package">Tạo gói thầu</button>'
        + (st.packages.length ? '<p class="progress-note">Gói thầu: ' + st.packages.map(function (p) { return esc(p.id + ' · ' + p.name); }).join(' | ') + '</p>' : '')
        + '<h4 style="margin-top:16px">Bước 3 · Hợp đồng (một pháp nhân nhiều hợp đồng độc lập)</h4><div class="ws-form">'
        + field('Mã hợp đồng', 'hdCode', '') + field('Tên/gói thầu', 'hdName', '')
        + selectField('Gói thầu dự kiến', 'hdPackage', [['','— Không gắn gói —']].concat(st.packages.map(function (p) { return [p.id, p.id + ' · ' + p.name]; })), '')
        + field('Khu vực', 'hdZone', '') + selectField('Mode quản lý (Q1)', 'hdMode', ['Mode 1','Mode 2','Mode 3'], 'Mode 2')
        + field('Căn cứ quyết định Mode', 'hdModeDecision', '') + field('Phạm vi công việc', 'hdScope', '')
        + field('Ngày bắt đầu', 'hdStart', '', 'type="date"') + field('Ngày kết thúc', 'hdEnd', '', 'type="date"')
        + field('Nghĩa vụ HSSE theo hợp đồng', 'hdObligations', '') + field('Phạm vi không giao thầu phụ', 'hdNonSub', '')
        + '</div><button type="button" class="btn btn-primary" id="btnAddContract" data-ws-act="add-contract">Tạo hợp đồng + thiết lập 127 yêu cầu hồ sơ</button>'
        + (contracts.length ? '<div class="table-wrap"><table><thead><tr><th>Hợp đồng</th><th>Mode</th><th>Khu vực</th><th>Vòng đời</th><th>Stage-Gate</th><th></th></tr></thead><tbody>'
          + contracts.map(function (ct) { return '<tr><td><b>' + esc(ct.id) + '</b><br><span class="muted small">' + esc(ct.package || ct.name || '') + '</span></td><td>' + esc(ct.mode)
            + '</td><td>' + esc(ct.zone) + '</td><td>' + esc(W().effectiveLifecycleState(st, ct)) + '</td><td>' + stageChip(W().effectiveStageGateState(st, ct))
            + '</td><td><a class="btn btn-sm" href="#/ws-register?contract=' + encodeURIComponent(ct.id) + '">Hồ sơ đầu vào</a></td></tr>'; }).join('')
          + '</tbody></table></div>' : '<div class="empty">Pháp nhân này chưa có hợp đồng.</div>')
        + '<h4 style="margin-top:16px">Phụ lục hợp đồng · Cây nhà thầu phụ theo hợp đồng</h4><div class="ws-form">'
        + '<label class="ws-field"><span>Hợp đồng</span><select id="subContract">' + contractOptions(contracts.length ? contracts[0].id : '') + '</select></label>'
        + field('Mã phụ lục', 'plCode', '') + field('Tiêu đề phụ lục', 'plTitle', '')
        + selectField('Nhà thầu phụ (pháp nhân đã đăng ký)', 'subId', [['','— Chọn —']].concat(st.contractors.filter(function (x) { return x.id !== c.id; }).map(function (x) { return [x.id, x.id + ' · ' + x.name]; })), '')
        + field('Phạm vi thầu phụ', 'subScope', '')
        + '</div><button type="button" class="btn" data-ws-act="add-addendum">Thêm phụ lục</button> '
        + '<button type="button" class="btn" data-ws-act="add-sub">Khai báo nhà thầu phụ</button>'
        + contracts.map(function (ct) {
            var tree = W().subcontractorTree(st, ct.id);
            return tree.length ? '<p class="progress-note">Cây thầu phụ ' + esc(ct.id) + ': '
              + tree.map(function (n) { return esc(n.relationship.subcontractorId + ' (' + n.relationship.status + ')'); }).join(' → ') + '</p>' : '';
          }).join('');
    }
    return html + '</section>';
  }

  /* ================= DOCUMENT REGISTER ================= */
  function renderRegister(el, params) {
    var st = S(); var contractId = pickContract(params);
    trackRecent('ws-register', 'Hồ sơ đầu vào' + (contractId ? ' · ' + contractId : ''));
    if (!contractId) {
      el.innerHTML = head('Hồ sơ đầu vào — Contractor Document Register', 'Vào để biết hồ sơ nào đang chặn gate và quyết định đạt/không đạt từng mục. 127 yêu cầu · 14 nhóm · Stage-Gate G0–G7.')
        + '<div class="empty">Chưa có hợp đồng nào. <a href="#/ws-contractors">Đăng ký nhà thầu và tạo hợp đồng</a> để sinh danh mục hồ sơ theo hợp đồng.</div>';
      bind(el); return;
    }
    var c = st.contracts.find(function (x) { return x.id === contractId; });
    var sum = W().registerSummary(st, contractId);
    var ev = W().gateEvaluation(st, contractId, 'G3');
    var dist = W().readinessDistinction(st, contractId);
    var allReqs = W().contractRequirements(st, contractId);
    var blockerIds = {}; ev.blockers.forEach(function (b) { blockerIds[b.requirementId] = true; });
    function countWhere(fn) { return allReqs.filter(fn).length; }
    var counts = {
      blocker: ev.blockers.length,
      notdone: countWhere(function (r) { return (r.enabled || W().isHardRequirement(r)) && !W().requirementStatus(st, W().effectiveRequirement(r)).satisfied; }),
      missing: countWhere(function (r) { var x = W().requirementStatus(st, r); return x.state === 'missing' || x.state === 'overdue'; }),
      satisfied: countWhere(function (r) { return !!W().requirementStatus(st, r).satisfied; }),
      all: allReqs.length
    };
    var groupCounts = {};
    allReqs.forEach(function (r) { groupCounts[r.group] = (groupCounts[r.group] || 0) + 1; });
    var reqs = allReqs.filter(function (r) {
      if (UI.group !== 'all' && r.group !== UI.group) return false;
      var s = W().requirementStatus(st, r);
      if (UI.statusFilter === 'blocker' && !blockerIds[r.id]) return false;
      if (UI.statusFilter === 'notdone' && !((r.enabled || W().isHardRequirement(r)) && !s.satisfied)) return false;
      if (UI.statusFilter === 'satisfied' && !s.satisfied) return false;
      if (UI.statusFilter === 'missing' && !(s.state === 'missing' || s.state === 'overdue')) return false;
      if (UI.q && W().norm(r.catalogueCode + ' ' + r.title).indexOf(W().norm(UI.q)) < 0) return false;
      return true;
    });
    var shownReqs = reqs.slice(0, UI.regLimit || 25);
    var selReq = st.requirements.find(function (r) { return r.id === UI.reqId; }) || null;
    var html = head('Hồ sơ đầu vào — Contractor Document Register',
      'Vào để xử lý hồ sơ đang chặn gate của hợp đồng ' + contractId + ' · ' + W().contractorName(st, c.contractorId) + ' · ' + c.mode
      + ' · Đã nộp ≠ đạt ≠ sẵn sàng huy động G3 ≠ sẵn sàng thực hiện G4 ≠ quyền PTW của EPC.')
      + '<section class="panel"><div class="ws-form">'
      + '<label class="ws-field"><span>Hợp đồng</span><select id="regContract">' + contractOptions(contractId) + '</select></label>'
      + selectField('Nhóm hồ sơ', 'regGroup', [['all','Tất cả 14 nhóm (' + counts.all + ')']].concat(
          W().GROUPS.map(function (g) { return [g[0], g[1] + ' (' + (groupCounts[g[0]] || 0) + ')']; })), UI.group)
      + selectField('Lọc trạng thái', 'regStatus', [
          ['blocker','Đang chặn gate G3 (' + counts.blocker + ')'],
          ['notdone','Chưa đạt — mọi cổng (' + counts.notdone + ')'],
          ['missing','Chưa nộp/quá hạn (' + counts.missing + ')'],
          ['satisfied','Đã đạt (' + counts.satisfied + ')'],
          ['all','Tất cả (' + counts.all + ')']], UI.statusFilter)
      + field('Tìm mã/tên hồ sơ', 'regQ', UI.q)
      + '</div><button type="button" class="btn" data-ws-act="reg-filter">Lọc</button> '
      + '<a class="btn" href="#/ws-import">Nhập hàng loạt CSV/Excel</a> <a class="btn" href="#/ws-reports">Xuất báo cáo hồ sơ</a>'
      + '<div class="ws-progress"><div style="width:' + (sum.mandatoryPct || 0) + '%"></div></div>'
      + '<p class="progress-note"><b>Hoàn thiện hồ sơ bắt buộc: ' + sum.mandatorySatisfied + '/' + sum.mandatory
      + ' (' + (sum.mandatoryPct === null ? 'N/A' : sum.mandatoryPct + '%') + ')</b> · Tổng yêu cầu đang áp dụng: ' + sum.total + '/127'
      + ' · Đã nộp ' + dist.submittedDocs + ' bản · Chặn G3: <b>' + ev.blockers.length + '</b> · Cảnh báo PROPOSED/PENDING (không chặn cứng): ' + ev.warnings.length
      + (ev.disabled.length ? ' · Đã tắt không áp dụng: <b>' + ev.disabled.length + '</b> (' + ev.disabled.map(function (x) { return esc(x.code); }).join(', ') + ')' : '') + '</p>'
      + (ev.disabled.length ? '<div class="callout yellow"><p><b>Mục đã tắt không áp dụng — lý do + người xác nhận:</b><br>'
        + ev.disabled.map(function (x) { return esc(x.code + ' · ' + x.title + ' — ' + x.reason + ' (xác nhận: ' + x.confirmedBy + ')'); }).join('<br>') + '</p></div>' : '')
      + (ev.blockers.length ? '<div class="callout red"><p><b>Chưa thể xác nhận readiness G3</b> — còn '
        + ev.blockers.length + ' hồ sơ bắt buộc chưa đạt:</p><ul class="ws-blockers">'
        + ev.blockers.slice(0, 5).map(function (b) { return '<li>' + esc(b.reason) + '</li>'; }).join('')
        + (ev.blockers.length > 5 ? '<li>… và ' + (ev.blockers.length - 5) + ' mục nữa (danh sách dưới đang lọc "Đang chặn gate G3").</li>' : '')
        + '</ul></div>'
        : '<div class="callout green"><p>Đủ hồ sơ bắt buộc tới G3. Có thể xác nhận sẵn sàng huy động (A2 thường; A1 khi có điều kiện).</p></div>')
      + '<div class="ws-form">' + field('Kế hoạch đóng điều kiện (A1 quyết, tối đa 2 mục không khóa cứng)', 'condPlan', '')
      + field('Phạm vi huy động có điều kiện', 'condScope', '')
      + field('Hạn đóng điều kiện', 'condDeadline', '', 'type="date"') + '</div>'
      + '<button type="button" class="btn' + (ev.blockers.length ? '' : ' btn-primary') + '" id="btnConfirmReadiness" data-ws-act="confirm-readiness">'
      + 'Xác nhận sẵn sàng huy động (G3)' + (ev.blockers.length ? ' — còn ' + ev.blockers.length + ' hồ sơ chặn' : '') + '</button> '
      + '<button type="button" class="btn" data-ws-act="confirm-conditional">Đạt có điều kiện (A1)</button> '
      + '<span class="muted small">Vai hiện tại: ' + esc(st.currentRole) + ' · Stage-Gate: ' + stageChip(W().effectiveStageGateState(st, c)) + '</span>'
      + '<h4 style="margin-top:14px">Kế hoạch công việc & cho phép bắt đầu (G4)</h4><div class="ws-form">'
      + field('Mã kế hoạch việc', 'wpCode', '') + field('Tên công việc', 'wpName', '')
      + field('Phạm vi công việc *', 'wpScope', '') + field('Khu vực *', 'wpZone', c.zone || '')
      + field('Mã lao động tổ đội, cách nhau dấu phẩy *', 'wpWorkers', '')
      + field('Mã giám sát trực tiếp (thuộc tổ đội) *', 'wpSupervisor', '')
      + field('Mã thiết bị, cách nhau dấu phẩy', 'wpEquipment', '')
      + field('Mã Critical Control, cách nhau dấu phẩy', 'wpCC', '')
      + '<label class="ws-field"><span>Khai tường minh không dùng thiết bị</span><input type="checkbox" id="wpNoEquipment"></label>'
      + '</div><button type="button" class="btn" data-ws-act="add-workplan">Tạo kế hoạch việc</button> '
      + st.workPlans.filter(function (w) { return w.contractId === contractId; }).map(function (w) {
          return '<button type="button" class="btn btn-sm" data-ws-act="authorize" data-id="' + esc(w.id) + '">Cho phép bắt đầu ' + esc(w.id) + ' (' + esc(w.status) + ')</button>';
        }).join(' ')
      + '</section>'
      + '<section class="panel" id="regList"><h3>Danh mục yêu cầu — hiển thị ' + shownReqs.length + '/' + reqs.length
      + ' mục theo bộ lọc</h3>'
      + '<p class="muted small">Dòng gọn để xử lý hằng ngày; bấm "Chi tiết" xem Nguồn/Phạm vi/Người kiểm tra/'
      + 'Trạng thái phê duyệt/Hiệu lực và bật/tắt áp dụng. Cột hành động luôn trong khung nhìn.</p>'
      + '<div class="table-wrap ws-register-table"><table><thead><tr>'
      + '<th class="reg-code">Mã</th><th>Hồ sơ yêu cầu</th><th class="reg-gate">Cổng · Mức</th>'
      + '<th class="reg-status">Trạng thái</th><th class="reg-action">Hành động</th></tr></thead><tbody>'
      + shownReqs.map(function (r) {
          var s = W().requirementStatus(st, r);
          var cls = stateClass(s.state, s.satisfied);
          var groupLabel = (W().GROUPS.find(function (g) { return g[0] === r.group; }) || ['', r.group])[1];
          var row = '<tr><td class="reg-code"><b>' + esc(r.catalogueCode) + '</b>'
            + (r.hardGate ? '<br><span class="chip st-fail">Khóa cứng ' + esc(r.rItem) + '</span>'
              : (r.rItem ? '<br><span class="chip st-notyet">' + esc(r.rItem) + '</span>' : ''))
            + (!r.enabled ? '<br><span class="chip ' + (W().isHardRequirement(r) ? 'red' : 'grey') + '">'
              + (W().isHardRequirement(r) ? 'Đã tắt trái quy định — vẫn chặn' : 'Không áp dụng') + '</span>' : '')
            + '</td><td class="reg-title"><b>' + esc(r.title) + '</b><br><span class="muted small">' + esc(groupLabel) + '</span></td>'
            + '<td class="reg-gate">' + esc(r.gate) + '<br><span class="muted small">'
            + esc(W().OBLIGATION_LABEL[r.obligation]) + '</span></td>'
            + '<td class="reg-status"><span class="chip ' + cls + '">' + esc(s.label) + '</span>'
            + (s.doc ? '<br><span class="muted small">' + esc(s.doc.id) + ' v' + s.doc.version
              + (s.doc.expiryDate ? ' · hết hạn ' + esc(s.doc.expiryDate) : '') + '</span>' : '') + '</td>'
            + '<td class="reg-action"><button type="button" class="btn btn-sm" data-ws-act="select-req" data-id="'
            + esc(r.id) + '">Nộp/kiểm tra</button> '
            + '<button type="button" class="btn btn-sm" data-ws-act="detail-req" data-id="' + esc(r.id)
            + '" aria-expanded="' + (UI.detailReqId === r.id) + '">'
            + (UI.detailReqId === r.id ? 'Thu gọn' : 'Chi tiết') + '</button></td></tr>';
          if (UI.detailReqId === r.id) {
            row += '<tr class="reg-detail-row"><td colspan="5"><div class="reg-detail">'
              + '<p><b>Nguồn:</b> ' + esc(r.source) + '</p>'
              + '<p><b>Phạm vi:</b> ' + esc(r.scope) + '</p>'
              + '<p><b>Người kiểm tra:</b> ' + esc(r.reviewer)
              + (W().checkerRolesFor ? ' · <b>Vai được kết luận:</b> ' + esc(W().checkerRolesFor(r).join('/')) : '')
              + (W().externalConfirmationFor && W().externalConfirmationFor(r)
                  ? ' · <b>Xác nhận ngoài hệ thống:</b> ' + esc(W().externalConfirmationFor(r)) + ' — kết luận Đạt phải kèm mã văn bản (externalConfirmationRef)' : '')
              + ' · <b>Hiệu lực/hạn:</b> ' + esc(r.dueRule)
              + (r.dueDate ? ' · Hạn cụ thể: ' + esc(r.dueDate) : '') + '</p>'
              + '<p><b>Trạng thái phê duyệt yêu cầu:</b> ' + esc(r.approvalStatus) + '</p>'
              + (r.evidence ? '<p><b>Bằng chứng chấp nhận:</b> ' + esc(r.evidence) + '</p>' : '')
              + (!r.enabled ? '<p><b>Đã tắt không áp dụng:</b> Lý do: ' + esc(r.disabledReason || r.enabledNote || '(chưa ghi)')
                + ' · Người xác nhận: ' + esc(r.disabledBy || '(chưa ghi)') + '</p>'
                : (r.enabledNote ? '<p><b>Ghi chú áp dụng:</b> ' + esc(r.enabledNote) + '</p>' : ''))
              + (r.enabled && W().isHardRequirement(r)
                ? '<p class="muted small"><b>' + (r.hardGate ? 'Mục khóa cứng' : 'Mục bắt buộc pháp luật (LAW)')
                  + ' — không tắt được để qua gate.</b> Phải nộp hồ sơ và được người kiểm tra kết luận Đạt.</p>'
                : '<button type="button" class="btn btn-sm" data-ws-act="toggle-req" data-id="' + esc(r.id) + '">'
                  + (r.enabled ? 'Đang áp dụng — tắt cho hợp đồng này (ghi lý do + người xác nhận)' : 'Đang tắt — bật lại') + '</button>')
              + '</div></td></tr>';
          }
          return row;
        }).join('') + '</tbody></table></div>'
      + (reqs.length > shownReqs.length
        ? '<p><button type="button" class="btn" data-ws-act="reg-more">Hiển thị thêm (còn '
          + (reqs.length - shownReqs.length) + ' mục)</button> '
          + '<span class="muted small">Hoặc lọc theo nhóm/trạng thái, tìm theo mã/tên để thu hẹp.</span></p>'
        : '')
      + '</section>';
    if (selReq) html += docPanelHtml(st, selReq);
    html += '<section class="panel"><h3>Thêm yêu cầu riêng cho hợp đồng</h3><div class="ws-form">'
      + field('Mã yêu cầu', 'cuCode', '') + field('Tên hồ sơ *', 'cuTitle', '')
      + selectField('Nhóm', 'cuGroup', W().GROUPS, 'readiness')
      + selectField('Cổng', 'cuGate', W().GATES, 'G3')
      + selectField('Mức bắt buộc', 'cuObligation', [['law','Bắt buộc pháp luật'],['contract','Bắt buộc hợp đồng'],['proposed','Đề xuất']], 'contract')
      + field('Nguồn/căn cứ', 'cuSource', '') + field('Người kiểm tra', 'cuReviewer', 'A6')
      + '</div><button type="button" class="btn" data-ws-act="add-custom-req">Thêm yêu cầu</button></section>';
    el.innerHTML = html; bind(el);
  }
  function docPanelHtml(st, req) {
    var docs = st.documents.filter(function (d) { return d.requirementId === req.id; });
    var s = W().requirementStatus(st, req);
    var extWho = W().externalConfirmationFor ? W().externalConfirmationFor(req) : '';
    var checkerRoles = W().checkerRolesFor ? W().checkerRolesFor(req) : [];
    return '<section class="panel" id="docPanel"><h3>Nộp / kiểm tra hồ sơ — ' + esc(req.catalogueCode) + ' · ' + esc(req.title) + '</h3>'
      + '<p><button type="button" class="btn btn-sm" data-ws-act="back-to-register">↑ Quay lại danh sách hồ sơ</button></p>'
      + '<p class="progress-note">Trạng thái hiện tại: <b>' + esc(s.label) + '</b> · Bằng chứng chấp nhận: ' + esc(req.evidence || 'Bản còn hiệu lực, đúng pháp nhân/hợp đồng/phạm vi.')
      + ' · Tải file ≠ đã kiểm tra; chỉ người kiểm tra kết luận Đạt mới tính đạt yêu cầu.'
      + (checkerRoles.length ? ' Vai được kết luận: <b>' + esc(checkerRoles.join('/')) + '</b>.' : '')
      + (extWho ? ' <b>Mục này cần xác nhận của ' + esc(extWho) + '</b> (ngoài hệ vai mô phỏng): kết luận Đạt phải nhập mã văn bản xác nhận ngoài hệ thống ở dòng hồ sơ — thiếu mã hệ thống sẽ chặn.' : '')
      + '</p>'
      + '<div class="ws-form">'
      + field('Mã hồ sơ (để trống tự sinh)', 'docCode', '') + field('Tên bản nộp', 'docTitle', req.title)
      + field('Ngày nhận', 'docReceived', W().today(), 'type="date"') + field('Hạn nộp', 'docDue', req.dueDate || '', 'type="date"')
      + field('Hiệu lực từ', 'docFrom', '', 'type="date"') + field('Ngày hết hạn', 'docExpiry', '', 'type="date"')
      + field('Người kiểm tra', 'docReviewer', req.reviewer)
      + '<label class="ws-field"><span>File đính kèm (lưu IndexedDB trên thiết bị)</span><input type="file" id="docFile"></label>'
      + '</div><button type="button" class="btn btn-primary" id="btnSubmitDoc" data-ws-act="submit-doc">Nộp hồ sơ (phiên bản mới)</button>'
      + (docs.length ? '<div class="table-wrap"><table><thead><tr><th>Mã / phiên bản</th><th>Trạng thái</th><th>Ngày nhận</th><th>Hết hạn</th><th>Người kiểm tra</th><th>Nhận xét</th><th>Thao tác kiểm tra</th></tr></thead><tbody>'
        + docs.map(function (d) {
            return '<tr><td><b>' + esc(d.id) + '</b> v' + d.version + (d.fileName ? '<br><span class="muted small">' + esc(d.fileName) + '</span>' : '')
              + (d.supersededBy ? '<br><span class="muted small">Đã có bản mới: ' + esc(d.supersededBy) + ' (bản cũ giữ nguyên)</span>' : '')
              + '</td><td>' + esc(d.status) + '</td><td>' + esc(d.receivedDate) + '</td><td>'
              + esc(d.expiryDate || (d.noExpiryConfirmed ? 'Không thời hạn (xác nhận: ' + (d.noExpiryConfirmedBy || '') + ')' : '—'))
              + '</td><td>' + esc(d.reviewer) + '</td><td>' + esc(d.comment || '') + '</td><td>'
              /* F4 UI: nút Đạt/Không đạt chỉ hiện ở bước "Đang xem xét". */
              + ({ 'Đã nộp': ['startReview:Bắt đầu xem xét', 'requestRevision:Yêu cầu bổ sung'],
                   'Nộp lại': ['startReview:Bắt đầu xem xét', 'requestRevision:Yêu cầu bổ sung'],
                   'Đang xem xét': ['accept:Đạt', 'reject:Không đạt', 'requestRevision:Yêu cầu bổ sung'],
                   'Đạt': ['expire:Hết hiệu lực', 'reassess:Tái đánh giá'],
                   'Hết hiệu lực': ['reassess:Tái đánh giá'],
                   'Không đạt': ['reassess:Tái đánh giá'] }[d.status] || []).map(function (pair) {
                  var p = pair.split(':');
                  return '<button type="button" class="btn btn-sm" data-ws-act="doc-transition" data-id="' + esc(d.id) + '" data-transition="' + p[0] + '">' + p[1] + '</button>';
                }).join(' ')
              + (d.attachmentIds && d.attachmentIds.length ? '<div>' + d.attachmentIds.map(function (aid) {
                  var meta = (st.attachments || []).find(function (a) { return a.id === aid; });
                  return '<button type="button" class="btn btn-sm" data-ws-act="att-preview" data-id="' + esc(aid) + '">Xem trước '
                    + esc(meta ? meta.name : aid) + '</button> '
                    + '<button type="button" class="btn btn-sm" data-ws-act="att-download" data-id="' + esc(aid) + '">Tải bản gốc</button>'
                    + (meta && meta.sha256 ? '<br><span class="muted small">SHA-256 ' + esc(meta.sha256.slice(0, 16)) + '… · '
                      + esc(meta.size) + ' bytes</span>' : '<br><span class="chip st-fail">Chưa có metadata/SHA-256 — kiểm tra file</span>');
                }).join('<br>') + '</div><div id="attPreview-' + esc(d.id) + '"></div>' : '')
              + '<details><summary>Checklist kiểm tra (' + ((d.checklist || []).filter(function (i) { return i.result === 'Đạt'; }).length)
              + '/' + ((d.checklist && d.checklist.length) || W().checklistTemplateFor(req).length) + ' đạt)</summary>'
              + ((d.checklist && d.checklist.length ? d.checklist : W().checklistTemplateFor(req)).map(function (ci, idx) {
                  return '<div class="ws-form">' + field('Tiêu chí ' + (idx + 1), 'chk-c-' + d.id + '-' + idx, ci.criterion)
                    + selectField('Kết quả', 'chk-r-' + d.id + '-' + idx, [['','— Chưa kiểm tra —'],'Đạt','Không đạt','Không áp dụng'], ci.result || '')
                    + field('Nhận xét', 'chk-n-' + d.id + '-' + idx, ci.comment || '') + '</div>';
                }).join(''))
              + '<button type="button" class="btn btn-sm" data-ws-act="save-checklist" data-id="' + esc(d.id) + '">Lưu checklist kiểm tra</button></details>'
              + '<div class="ws-form" style="margin-top:6px">' + field('Người kiểm tra kết luận', 'rev-' + d.id, st.currentRole)
              + field('Nhận xét/yêu cầu sửa', 'cmt-' + d.id, '')
              + field('Hết hạn khi Đạt', 'exp-' + d.id, d.expiryDate || '', 'type="date"')
              + (extWho ? field('Mã văn bản xác nhận ngoài hệ thống * (' + extWho + ')', 'extref-' + d.id,
                  d.externalConfirmationRef || '', 'placeholder="VD: VB-IPMT-2026-001" required') : '')
              + '<label class="ws-field"><span>Không thời hạn (người kiểm tra xác nhận)</span>'
              + '<input type="checkbox" id="noexp-' + esc(d.id) + '"></label></div>'
              + (d.externalConfirmationRef ? '<div class="muted small">Mã xác nhận ngoài đã ghi: <b>' + esc(d.externalConfirmationRef) + '</b></div>' : '')
              + '</td></tr>';
          }).join('') + '</tbody></table></div>'
        : '<div class="empty">Chưa nộp bản hồ sơ nào cho yêu cầu này.</div>')
      + (docs.length ? '<details><summary>Lịch sử thay đổi (không ghi đè)</summary><ul>'
        + docs.map(function (d) { return (d.history || []).map(function (h) { return '<li>' + esc(d.id) + ' v' + d.version + ' · ' + esc(h.at) + ' · ' + esc(h.action) + ' — ' + esc(h.detail) + '</li>'; }).join(''); }).join('')
        + '</ul></details>' : '')
      + '</section>';
  }

  /* ================= NHẬP HÀNG LOẠT ================= */
  function renderImport(el) {
    trackRecent('ws-import', 'Nhập hàng loạt');
    var kind = UI.importKind, spec = W().IMPORT_SPECS[kind];
    var plan = UI.importPlan;
    el.innerHTML = head('Nhập hàng loạt CSV / Excel', 'Vào để nhập hàng loạt có kiểm soát: xem trước → ánh xạ cột → phát hiện trùng/lỗi từng dòng → chỉ ghi khi bạn xác nhận.')
      + '<section class="panel"><div class="ws-form">'
      + selectField('Loại dữ liệu', 'impKind', Object.keys(W().IMPORT_SPECS).map(function (k) { return [k, W().IMPORT_SPECS[k].label]; }), kind)
      + '<label class="ws-field"><span>File .csv hoặc .xlsx</span><input type="file" id="impFile" accept=".csv,.xlsx,text/csv"></label>'
      + '</div><button type="button" class="btn" data-ws-act="imp-template-csv">Tải mẫu CSV</button> '
      + '<button type="button" class="btn" data-ws-act="imp-template-xls">Tải mẫu Excel (.xls)</button> '
      + '<span class="muted small">Cột mẫu: ' + esc(spec.fields.map(function (f) {
          return W().fieldLabel(kind, f) + ' (' + f + ')'; }).join(' · '))
      + ' · Tiêu đề file có thể viết tiếng Việt có dấu/không dấu (vd "Mã nhà thầu", "Ma nha thau", "Email liên hệ") hoặc tiếng Anh'
      + ' · Ngày YYYY-MM-DD · Xóa dòng ví dụ trước khi nhập.</span>'
      + '<label class="ws-field" style="margin-top:10px"><span>Hoặc dán nội dung CSV</span>'
      + '<textarea id="impPaste" rows="6" placeholder="Ma nha thau,Ten nha thau,Email lien he">'
      + esc(UI.importPaste || '') + '</textarea></label>'
      + '<button type="button" class="btn btn-primary" data-ws-act="imp-preview">Xem trước & kiểm tra</button></section>'
      + (plan ? '<section class="panel"><h3>Xác nhận ánh xạ cột</h3><div class="ws-form">'
        + spec.fields.map(function (f) {
            var required = spec.required.indexOf(f) >= 0;
            return '<label class="ws-field"><span>' + esc(W().fieldLabel(kind, f)) + ' (' + esc(f) + ')'
              + (required ? ' * bắt buộc' : '') + '</span><select data-map-field="' + esc(f) + '">'
              + '<option value="">— không ánh xạ —</option>'
              + (UI.importHeaders || []).map(function (h) {
                  return '<option value="' + esc(h) + '"' + ((UI.importMapping || {})[f] === h ? ' selected' : '') + '>' + esc(h) + '</option>';
                }).join('') + '</select></label>';
          }).join('')
        + '</div><p class="muted small">Đổi ánh xạ sẽ kiểm tra lại ngay; chỉ ghi khi bấm xác nhận ở dưới. '
        + 'Nội dung ô dán được giữ nguyên để sửa rồi xem trước lại.</p>'
        + '<h3>Kết quả kiểm tra trước khi ghi</h3>'
        + '<p>Dòng hợp lệ: <b>' + plan.validCount + '</b>'
        + (plan.updateCount ? ' (trong đó <b>' + plan.updateCount + '</b> dòng cập nhật bản ghi đã có mã)' : '')
        + ' · Dòng lỗi: <b>' + plan.errors.length + '</b> · Trùng: <b>' + plan.duplicates.length + '</b>'
        + (plan.warnings && plan.warnings.length ? ' · Cảnh báo cột: <b>' + plan.warnings.length + '</b>' : '')
        + '. Chưa ghi dữ liệu nào vào workspace.</p>'
        + (plan.warnings && plan.warnings.length
          ? '<div class="callout yellow" role="alert"><p><b>Cảnh báo — dữ liệu có thể bị bỏ qua:</b><br>'
            + plan.warnings.map(esc).join('<br>') + '</p>'
            + (plan.hasUnmappedData
              ? '<label class="ws-ack"><input type="checkbox" id="impAckUnmapped"> '
                + 'Tôi đã kiểm tra ánh xạ và đồng ý bỏ qua dữ liệu ở các cột chưa ánh xạ nêu trên.</label>'
              : '')
            + '</div>' : '')
        + (plan.errors.length ? '<div class="callout red"><p>' + plan.errors.map(function (e) { return 'Dòng ' + e.row + ': ' + esc(e.errors.join('; ')); }).join('<br>') + '</p></div>' : '')
        + (plan.duplicates.length ? '<div class="callout yellow"><p>' + plan.duplicates.map(function (d) { return 'Dòng ' + d.row + ': trùng — ' + esc(d.reason); }).join('<br>') + '</p></div>' : '')
        + '<div class="table-wrap"><table><thead><tr><th>Dòng</th>'
        + spec.fields.map(function (f) { return '<th>' + esc(W().fieldLabel(kind, f)) + '</th>'; }).join('')
        + '<th>Kết quả</th></tr></thead><tbody>'
        + plan.rows.slice(0, 50).map(function (r) { return '<tr><td>' + r.row + '</td>'
          + spec.fields.map(function (f) { return '<td>' + esc(r.data[f]) + '</td>'; }).join('')
          + '<td>' + (r.errors.length ? 'Lỗi: ' + esc(r.errors.join('; '))
            : r.duplicate ? 'Trùng — bỏ qua' : r.update ? 'Cập nhật bản ghi đã có mã (audit)' : 'Hợp lệ') + '</td></tr>'; }).join('')
        + '</tbody></table></div>'
        + '<button type="button" class="btn btn-primary" id="btnCommitImport" data-ws-act="imp-commit">Xác nhận ghi ' + plan.validCount + ' dòng hợp lệ</button></section>' : '');
    bind(el);
  }

  /* ================= VẬN HÀNH ================= */
  var OPS_LABELS = { workers:'Lao động/nhân sự', trainingRecords:'Đào tạo', equipment:'Thiết bị',
    criticalControls:'Kiểm soát trọng yếu (Critical Control)', audits:'Audit', inspections:'Inspection/kiểm tra',
    verificationChecks:'Kiểm chứng', swms:'SWMS', ptw:'PTW (ghi nhận/mô phỏng — PENDING APPROVAL)', incidents:'Sự cố',
    ncrs:'NCR', capas:'CAPA', stopWorks:'Stop Work', workHoursRecords:'Giờ công', tasks:'Nhiệm vụ/giao việc',
    evaluations:'Đánh giá nhà thầu' };
  /* M4 vòng sửa UX: mỗi loại bản ghi chỉ hiện trường liên quan; Trạng thái là select theo workflow
     của loại đó (không text tự do). Cấu hình: title/code/date/expiry/owner/note = nhãn hoặc null (ẩn);
     zone/hours/swms = hiện hay không; status = danh sách trạng thái hợp lệ. */
  var OPS_FORM = {
    workers: { code: 'Mã lao động (để trống tự sinh)', title: 'Họ tên lao động', zone: true,
      date: 'Ngày induction (để trống hoặc ngày tương lai = chưa induction — eligibility bị hạ cấp)', expiry: null, owner: 'Giám sát trực tiếp', note: 'Ghi chú',
      status: ['Đang huy động','Đang làm việc','Tạm vắng','Đã rút quân','Ngừng việc'] },
    trainingRecords: { code: 'Mã hồ sơ đào tạo (để trống tự sinh)', title: 'Tên khóa học / chứng chỉ', zone: false,
      date: 'Ngày đào tạo', expiry: 'Ngày hết hạn chứng chỉ', owner: 'Đơn vị/người đào tạo', note: 'Ghi chú (người được đào tạo, kết quả)',
      status: ['Còn hiệu lực','Đang đào tạo','Sắp hết hạn','Hết hiệu lực','Không đạt'] },
    equipment: { code: 'Mã thiết bị (để trống tự sinh)', title: 'Tên thiết bị', zone: true,
      date: 'Ngày kiểm tra gần nhất', expiry: 'Ngày hết hạn kiểm định', owner: 'Người quản lý thiết bị', note: 'Ghi chú',
      status: ['Đang sử dụng','Sẵn sàng','Đang bảo trì','Ngừng sử dụng','Hết hạn kiểm định'] },
    criticalControls: { code: 'Mã kiểm soát (để trống tự sinh)', title: 'Tên kiểm soát trọng yếu *', zone: true,
      date: null, expiry: null, owner: 'Chủ kiểm soát (control owner)', note: 'Mô tả / bằng chứng hiệu lực',
      status: (window.CCC && CCC.WsCore && CCC.WsCore.CC_STATUSES) || ['Chưa xác minh','Có hiệu lực','Suy giảm','Mất hiệu lực','Hết hiệu lực'] },
    audits: { code: 'Mã audit (để trống tự sinh)', title: 'Phạm vi audit', zone: true,
      date: 'Ngày audit', expiry: null, owner: 'Trưởng đoàn audit', note: 'Kết luận / finding chính',
      status: ['Đã lên kế hoạch','Đang thực hiện','Đã hoàn thành','Quá hạn','Đã hủy'] },
    inspections: { code: 'Mã inspection (để trống tự sinh)', title: 'Nội dung kiểm tra', zone: true,
      date: 'Ngày kiểm tra', expiry: null, owner: 'Người kiểm tra', note: 'Kết quả / phát hiện',
      status: ['Đã lên kế hoạch','Đang thực hiện','Đã hoàn thành','Quá hạn','Đã hủy'] },
    verificationChecks: { code: 'Mã kiểm chứng (để trống tự sinh)', title: 'Hạng mục kiểm chứng', zone: true,
      date: 'Ngày kiểm chứng', expiry: null, owner: 'Người kiểm chứng', note: 'Kết quả kiểm chứng',
      status: ['Chưa hoàn thành','Đang thực hiện','Đã hoàn thành','Quá hạn'] },
    swms: { code: 'Mã SWMS (để trống tự sinh)', title: 'Tên công việc / SWMS', zone: true,
      date: 'Ngày phê duyệt', expiry: 'Ngày hết hiệu lực SWMS', owner: 'Người phê duyệt SWMS (theo Mode của hợp đồng)', note: 'Ghi chú',
      status: ['Dự thảo','Đang xem xét','Đã phê duyệt','Yêu cầu sửa đổi','Hết hiệu lực'] },
    ptw: { code: 'Mã PTW (để trống tự sinh)', title: 'Công việc được cấp phép', zone: true,
      date: 'Ngày cấp PTW', expiry: 'Ngày hết hạn PTW', owner: 'Người điều phối PTW (nhãn theo Mode — xem luồng readiness)', note: 'Ghi chú', swms: true,
      status: ['Đã cấp (mô phỏng)','Đã cấp (EPC)','Đang thực hiện','Tạm dừng','Đã đóng','Hết hạn'] },
    incidents: { code: 'Mã sự cố (để trống tự sinh)', title: 'Tên sự cố', zone: true,
      date: 'Ngày xảy ra', expiry: null, owner: 'Người điều tra', note: 'Mô tả sự cố',
      type: (window.CCC && CCC.WsCore && CCC.WsCore.INCIDENT_TYPES) || ['FAT','LTI','MTC','RWDC','FirstAid','Near Miss','Môi trường','Giao thông'],
      status: ['Mở','Đang điều tra','Đang khắc phục','Đã đóng'] },
    ncrs: { code: 'Mã NCR (để trống tự sinh)', title: 'Tiêu đề NCR *', zone: true,
      date: 'Hạn khắc phục', expiry: null, owner: 'Người phụ trách khắc phục', note: 'Mô tả / phân loại (Major/Minor)',
      status: ['Mở','Đang khắc phục','Chờ xác minh','Đã đóng','Quá hạn'] },
    capas: { code: 'Mã CAPA (để trống tự sinh)', title: 'Hành động khắc phục/phòng ngừa *', zone: false,
      date: 'Hạn hoàn thành', expiry: null, owner: 'Người phụ trách', note: 'Mô tả / NCR liên kết',
      status: ['Mở','Đang thực hiện','Chờ xác minh','Đã đóng','Quá hạn'] },
    stopWorks: { code: 'Mã Stop Work (để trống tự sinh)', title: 'Lý do dừng việc *', zone: true,
      date: 'Ngày dừng việc', expiry: null, owner: 'Người ra lệnh dừng', note: 'Điều kiện gỡ dừng',
      status: (window.CCC && CCC.WsCore && CCC.WsCore.STOP_WORK_STATUSES) || ['Đang dừng','Đang khắc phục','Chờ gỡ','Đã gỡ'] },
    workHoursRecords: { code: 'Mã lao động (tùy chọn)', title: null, zone: false,
      date: 'Ngày làm việc', expiry: null, owner: null, note: 'Ghi chú', hours: true,
      status: ['Đã ghi nhận','Đã xác nhận','Cần sửa'] },
    tasks: { code: 'Mã nhiệm vụ (để trống tự sinh)', title: 'Tên nhiệm vụ *', zone: false,
      date: 'Hạn hoàn thành', expiry: null, owner: 'Người phụ trách', note: 'Mô tả nhiệm vụ',
      status: ['Mở','Đang thực hiện','Chờ phê duyệt','Đã hoàn thành','Quá hạn'] },
    evaluations: { code: 'Mã đánh giá (để trống tự sinh)', title: 'Kỳ / phạm vi đánh giá', zone: false,
      date: 'Ngày đánh giá', expiry: null, owner: 'Người đánh giá', note: 'Kết luận đánh giá',
      status: ['Đang đánh giá','Đã đánh giá','Cần đánh giá lại'] }
  };
  function renderOps(el, params) {
    var st = S(); var contractId = pickContract(params);
    trackRecent('ws-ops', 'Vận hành hiện trường');
    if (params && params.coll && OPS_LABELS[params.coll]) UI.opsCollection = params.coll;
    var coll = UI.opsCollection;
    var focusId = params && params.id ? params.id : null;
    var selContract = st.contracts.find(function (c) { return c.id === contractId; }) || null;
    var ptwLabel = (window.CCC && CCC.V7Command && CCC.V7Command.ptwModeLabel)
      ? CCC.V7Command.ptwModeLabel(selContract) : null;
    var cfg = OPS_FORM[coll] || OPS_FORM.workers;
    /* K1: sửa bản ghi lao động/CC ngay trên form vận hành (đường khôi phục). */
    var ed = UI.opsEdit && UI.opsEdit.collection === coll
      ? (st[coll] || []).find(function (r) { return r.id === UI.opsEdit.id; }) : null;
    if (UI.opsEdit && !ed) UI.opsEdit = null;
    if (ed && ed.contractId) contractId = ed.contractId;
    var counts = Object.keys(OPS_LABELS).map(function (k) { return OPS_LABELS[k] + ': ' + (st[k] || []).length; }).join(' · ');
    function dateField(label, id, value) {
      return '<label class="ws-field"><span>' + esc(label) + '</span><input type="date" id="' + id
        + '" value="' + esc(value || '') + '"></label>';
    }
    el.innerHTML = head('Vận hành hiện trường — tạo dữ liệu nguồn từ trống',
      'Vào để ghi dữ liệu vận hành nguồn (lao động, PTW, NCR, giờ công…). Trạng thái chọn theo workflow, không gõ tự do.')
      + '<section class="panel"><p class="progress-note">' + esc(counts) + ' · SIMOPS: ' + st.simops.scenarios.length + '</p>'
      + '<div class="ws-form">'
      + selectField('Phân hệ', 'opsColl', Object.keys(OPS_LABELS).map(function (k) { return [k, OPS_LABELS[k]]; }), coll)
      + '<label class="ws-field"><span>Hợp đồng' + (coll === 'tasks' ? ' (tùy chọn)' : ' *') + '</span><select id="opsContract">' + contractOptions(contractId) + '</select></label>'
      + (cfg.code ? field(ed ? 'Mã bản ghi (không đổi khi sửa)' : cfg.code, 'opsCode', ed ? ed.id : '', ed ? 'readonly' : '') : '')
      + (cfg.title ? field(cfg.title, 'opsTitle', ed ? (ed.title || ed.name || '') : '') : '')
      + selectField('Trạng thái (' + OPS_LABELS[coll] + ')', 'opsStatus', cfg.status, ed ? ed.status : cfg.status[0])
      + (cfg.type ? selectField('Loại sự cố (FAT = tử vong — đình chỉ toàn bộ)', 'opsType', cfg.type, 'Near Miss') : '')
      + (cfg.zone ? field('Khu vực', 'opsZone', ed ? (ed.zone || '') : '') : '')
      + (cfg.date ? dateField(cfg.date, 'opsDate', ed ? (ed.inductionDate || ed.date || '') : '') : '')
      + (cfg.expiry ? dateField(cfg.expiry, 'opsExpiry', ed ? (ed.expiryDate || '') : '') : '')
      + (cfg.owner ? field(cfg.owner, 'opsOwner', ed ? (ed.owner || ed.assignee || '') : '') : '')
      + (cfg.hours ? '<label class="ws-field"><span>Số giờ công *</span><input type="number" id="opsHours" min="0" step="0.5" inputmode="decimal"></label>' : '')
      + (cfg.note ? field(cfg.note, 'opsNote', ed ? (ed.note || '') : '') : '')
      + (cfg.swms ? field('Mã SWMS thật đã phê duyệt (swmsId) *', 'opsSwmsId', '')
          + field('Mã bằng chứng PTW gốc (evidenceRef) *', 'opsEvidenceRef', '') : '')
      + '</div>'
      + (ed ? '<div class="callout yellow"><p>Đang sửa bản ghi <b>' + esc(ed.id) + '</b> — lưu sẽ ghi lịch sử thay đổi (audit). '
        + 'Ghi lại cùng mã lao động/CC cũng là cập nhật bản ghi.</p></div>' : '')
      + (coll === 'criticalControls' ? '<p class="muted small">CC Hết hiệu lực là trạng thái cuối: đăng ký CC thay thế mã mới, Có hiệu lực, cùng hợp đồng + khu vực — CC cũ được đánh dấu đã thay thế (giữ lịch sử) và không còn chặn.</p>' : '')
      + (coll === 'workers' ? '<p class="muted small">Lao động bổ sung induction: bấm Sửa ở bảng dưới (hoặc ghi lại cùng mã / import cập nhật) và ghi ngày induction đã hoàn thành. Lao động Đã rút quân/Ngừng việc không tính induction.</p>' : '')
      + '<button type="button" class="btn btn-primary" id="btnAddOps" data-ws-act="add-ops">'
      + (ed ? 'Lưu cập nhật ' + esc(ed.id) : 'Tạo bản ghi ' + esc(OPS_LABELS[coll])) + '</button> '
      + (ed ? '<button type="button" class="btn" data-ws-act="cancel-edit-ops">Hủy sửa</button> ' : '')
      + (coll === 'ptw' && ptwLabel ? '<span class="muted small">' + esc(ptwLabel.issuer)
          + ' — PTW MÔ PHỎNG · PENDING APPROVAL; hợp đồng chưa đủ điều kiện sẽ bị chặn kèm lý do.</span>' : '')
      + '</section>'
      + (coll === 'ptw' && window.CCC && CCC.V7Command && CCC.V7Command.renderPtwWizard
          && !(CCC.Store.isPresent && CCC.Store.isPresent())
          ? CCC.V7Command.renderPtwWizard(st, W(),
              { contractId: UI.ptwSel.contractId || contractId,
                workPlanId: UI.ptwSel.workPlanId || ((st.workPlans || []).find(function (w) {
                  return w.contractId === (UI.ptwSel.contractId || contractId);
                }) || {}).id || '',
                zone: UI.ptwSel.zone })
          : '')
      + '<section class="panel"><h3>Tiền kiểm · SIMOPS</h3><div class="ws-form">'
      + '<label class="ws-field"><span>Hợp đồng tiền kiểm</span><select id="pqContract">' + contractOptions(contractId) + '</select></label>'
      + selectField('Kết luận tiền kiểm', 'pqVerdict', ['Đang đánh giá','Đạt','Đạt có điều kiện (HSEIP)','Không đạt','Hết hạn'], 'Đang đánh giá')
      + field('Điểm 0–100 (nếu có)', 'pqScore', '', 'type="number" min="0" max="100" step="0.1" inputmode="decimal"') + dateField('Hiệu lực đến', 'pqValid')
      + field('Kịch bản SIMOPS', 'simTitle', '') + field('Xung đột/biện pháp kiểm soát', 'simControl', '')
      + '</div><button type="button" class="btn" data-ws-act="eval-prequal">Ghi kết luận tiền kiểm</button> '
      + '<button type="button" class="btn" data-ws-act="add-simops">Tạo kịch bản SIMOPS</button>'
      + (st.prequalifications.length ? '<p class="progress-note">Tiền kiểm: ' + st.prequalifications.map(function (p) { return esc(p.contractId + ': ' + W().effectivePrequalStatus(st, p)); }).join(' | ') + '</p>' : '')
      + ((st.simops && st.simops.scenarios.length)
          ? '<div class="table-wrap"><table><thead><tr><th>SIMOPS</th><th>Khu vực</th><th>Xung đột / kiểm soát</th><th>Trạng thái</th></tr></thead><tbody>'
            + st.simops.scenarios.map(function (sc) {
                return '<tr' + (focusId === sc.id ? ' class="v7-focus-row" id="v7FocusRecord"' : '')
                  + '><td><b>' + esc(sc.id) + '</b><br>' + esc(sc.title || '') + '</td><td>' + esc(sc.zone || '')
                  + '</td><td>' + esc(sc.conflict || sc.control || '') + '</td><td>' + esc(sc.status || '') + '</td></tr>';
              }).join('') + '</tbody></table></div>'
          : '<p class="muted small">Chưa ghi nhận kịch bản SIMOPS nào — UNKNOWN xung đột đồng thời.</p>')
      + '</section>'
      + '<section class="panel"><h3>Bản ghi gần nhất — ' + esc(OPS_LABELS[coll]) + '</h3>'
      + ((st[coll] || []).length ? '<div class="table-wrap"><table><thead><tr><th>Mã</th><th>Hợp đồng</th><th>Tên/tiêu đề</th><th>Trạng thái</th>'
        + ((coll === 'workers' || coll === 'criticalControls') ? '<th>Thao tác</th>' : '') + '</tr></thead><tbody>'
        + (st[coll] || []).slice(-30).map(function (r) { return '<tr'
          + (focusId === r.id ? ' class="v7-focus-row" id="v7FocusRecord"' : '')
          + '><td><b>' + esc(r.id) + '</b></td><td>' + esc(r.contractId || '') + '</td><td>'
          + esc(r.title || r.name || r.reason || r.description || '') + '</td><td>' + esc(r.status || '')
          + (r.supersededBy ? ' (đã thay thế bởi ' + esc(r.supersededBy) + ')' : '')
          + (coll === 'ptw' ? ' <span class="chip st-missing">MÔ PHỎNG · PENDING APPROVAL</span>'
            + (r.swmsId ? '<br><span class="muted small">SWMS ' + esc(r.swmsId)
              + ' · bằng chứng ' + esc(r.evidenceRef || '—') + '</span>' : '') : '')
          + (coll === 'workers' ? ' · induction: ' + (r.inductionCompleted === true ? 'đã xác nhận' : 'chưa xác nhận')
            + (r.inductionDate ? ' (' + esc(r.inductionDate) + ')' : '') : '')
          + '</td>'
          + ((coll === 'workers' || coll === 'criticalControls')
            ? '<td><button type="button" class="btn btn-sm" data-ws-act="edit-ops" data-id="' + esc(r.id) + '">Sửa</button> '
              + '<button type="button" class="btn btn-sm" data-ws-act="delete-ops" data-id="' + esc(r.id) + '">Xoá</button></td>' : '')
          + '</tr>'; }).join('')
        + '</tbody></table></div>' : '<div class="empty">Chưa có bản ghi nào trong phân hệ này.</div>')
      + '</section>';
    bind(el);
    var opsCollEl = document.getElementById('opsColl');
    if (opsCollEl) opsCollEl.addEventListener('change', function () {
      UI.opsCollection = opsCollEl.value; UI.opsEdit = null; rerender();
    });
  }

  /* ================= BÁO CÁO ================= */
  function renderReports(el) {
    var st = S(); trackRecent('ws-reports', 'Báo cáo');
    var r = W().reportData(st, UI.reportKind);
    el.innerHTML = head('Báo cáo & đầu ra', 'Vào để xuất báo cáo gửi đi: CSV, Excel (.xls) hoặc bản in. Chọn loại báo cáo rồi tải — không sửa dữ liệu tại đây.')
      + '<section class="panel"><div class="ws-form">'
      + selectField('Loại báo cáo', 'repKind', W().REPORT_KINDS, UI.reportKind)
      + '</div><button type="button" class="btn" data-ws-act="rep-preview">Xem trước</button> '
      + '<button type="button" class="btn btn-primary" data-ws-act="rep-csv">Tải CSV</button> '
      + '<button type="button" class="btn btn-primary" data-ws-act="rep-xls">Tải Excel (.xls)</button> '
      + '<button type="button" class="btn" data-ws-act="rep-print">In báo cáo</button>'
      + '<h3 style="margin-top:14px">' + esc(r.title) + ' (' + r.rows.length + ' dòng)</h3>'
      + '<div class="table-wrap"><table><thead><tr>' + r.headers.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>'
      + r.rows.slice(0, 100).map(function (row) { return '<tr>' + row.map(function (c) { return '<td>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('')
      + '</tbody></table></div>' + (r.rows.length > 100 ? '<p class="muted small">Hiển thị 100 dòng đầu; file xuất chứa toàn bộ.</p>' : '')
      + '</section>';
    bind(el);
  }

  /* ================= DỮ LIỆU / BACKUP ================= */
  function renderData(el) {
    var st = S(); trackRecent('ws-data', 'Dữ liệu & Backup');
    var info = CCC.Store.legacyInfo && CCC.Store.legacyInfo();
    el.innerHTML = head('Dữ liệu, Backup & khôi phục', 'Vào để Backup/khôi phục và quản lý vòng đời dữ liệu trên thiết bị. Backup gồm dữ liệu + lịch sử + đính kèm; không gửi ra ngoài.')
      + storageWarning()
      + '<section class="panel"><h3>Trạng thái lưu trữ</h3><p id="storageInfo">Đang đọc dung lượng…</p>'
      + '<p class="progress-note">Workspace: ' + st.contractors.length + ' nhà thầu · ' + st.contracts.length + ' hợp đồng · '
      + st.documents.length + ' bản hồ sơ · ' + (st.attachments || []).length + ' đính kèm (metadata) · nhật ký ' + st.auditLog.length + ' mục.</p>'
      + '<button type="button" class="btn btn-primary" id="btnBackup" data-ws-act="backup">Tải Backup đầy đủ (JSON)</button> '
      + '<label class="btn">Khôi phục từ Backup <input type="file" id="restoreFile" accept=".json,application/json" hidden></label>'
      + '<p class="muted small">Restore kiểm chứng format/phiên bản/checksum trước khi ghi; file hỏng bị từ chối, dữ liệu hiện tại giữ nguyên.</p></section>'
      + (info ? '<section class="panel"><h3>Dữ liệu demo cũ (ccc-demo-v1)</h3><p>Phát hiện dữ liệu giả lập cũ'
        + (info.contractors != null ? ' (' + info.contractors + ' nhà thầu, ' + info.contracts + ' hợp đồng)' : '')
        + '. Hệ thống <b>không tự xóa</b>. Chọn: tải backup, mở trong Present Mode để xem/chuyển đổi an toàn, hoặc giữ nguyên.</p>'
        + '<button type="button" class="btn" data-ws-act="legacy-backup">Tải backup demo cũ</button> '
        + '<button type="button" class="btn" data-ws-act="legacy-present">Mở trong Present Mode</button></section>' : '')
      + '<section class="panel"><h3>Reset workspace về trống</h3>'
      + '<p>Xóa toàn bộ dữ liệu workspace + đính kèm trên thiết bị, về trạng thái trống (không nạp demo). Dữ liệu demo cũ ccc-demo-v1 vẫn giữ nguyên.</p>'
      + (UI.resetStep === 0
        ? '<button type="button" class="btn btn-danger" data-ws-act="reset-step1">Reset workspace…</button>'
        : '<div class="callout red"><p><b>Xác nhận bước 2:</b> chắc chắn xóa workspace? Hãy tải Backup trước nếu cần giữ dữ liệu.</p>'
          + '<button type="button" class="btn btn-danger" id="btnResetWs" data-ws-act="reset-step2">Xác nhận xóa và về trống</button> '
          + '<button type="button" class="btn" data-ws-act="reset-cancel">Hủy</button></div>')
      + '</section>';
    bind(el);
    if (CCC.Store.storageEstimate) CCC.Store.storageEstimate().then(function (est) {
      var n = document.getElementById('storageInfo'); if (!n) return;
      n.textContent = est && est.quota ? 'Dung lượng trình duyệt cấp: ~' + Math.round(est.quota / 1048576) + ' MB · Đã dùng: ~'
        + Math.round((est.usage || 0) / 1048576 * 10) / 10 + ' MB. Giới hạn thực tế tùy trình duyệt/thiết bị.'
        : 'Trình duyệt không báo dung lượng; dữ liệu lưu trong IndexedDB trên thiết bị này.';
    });
    var rf = document.getElementById('restoreFile');
    if (rf) rf.addEventListener('change', function () {
      var f = rf.files && rf.files[0]; if (!f) return;
      f.text().then(function (text) {
        var obj; try { obj = JSON.parse(text); } catch (e) { setMsg('File restore không phải JSON hợp lệ. Dữ liệu hiện tại giữ nguyên.', false); rerender(); return; }
        var v = W().validateBackup(obj);
        if (!v.ok) { setMsg(v.error, false); rerender(); return; }
        if (!confirm('Khôi phục backup (' + v.counts.contractors + ' nhà thầu, ' + v.counts.contracts + ' hợp đồng, ' + v.counts.attachments + ' đính kèm)? Dữ liệu workspace hiện tại sẽ được thay bằng backup.')) return;
        Promise.resolve(CCC.Store.restoreWorkspaceBackup(obj)).then(function (r) {
          setMsg(r.ok ? 'Đã khôi phục backup thành công.'
            + (r.repairs && r.repairs.length ? ' Chuẩn hoá khi nạp đã sửa ' + r.repairs.length
              + ' mục không khớp catalogue/gate (chi tiết trong nhật ký kiểm toán).' : '') : r.error, r.ok); rerender();
        });
      });
    });
  }

  /* ================= ACTIONS ================= */
  function done(res, okText) {
    if (res && res.ok) { setMsg((okText || 'Đã lưu. Mọi màn hình tính lại từ cùng nguồn dữ liệu.')
      + (res.warning ? ' ' + res.warning : ''), true); save(); }
    else setMsg((res && (res.error + (res.reasons ? ' Lý do: ' + res.reasons.join(' | ') : ''))) || 'Thao tác thất bại.', false);
    rerender();
  }
  function bind(el) {
    el.querySelectorAll('[data-ws-act]').forEach(function (btn) {
      btn.addEventListener('click', function () { act(btn.getAttribute('data-ws-act'), btn); });
    });
    /* V7 phần C: hành động nghĩa vụ (sinh nhiệm vụ / nộp / xác minh bằng chứng). */
    el.querySelectorAll('[data-v7-act]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var st = S(), a = btn.getAttribute('data-v7-act'), id = btn.getAttribute('data-id');
        if (!window.CCC || !CCC.V7Command) return;
        if (a === 'sync-obligations') {
          var r = CCC.V7Command.syncObligationTasks(st);
          done(r.ok ? { ok: true } : r, r.ok
            ? 'Đã sinh/cập nhật nhiệm vụ nghĩa vụ: +' + r.created + ' mới, tổng ' + r.total
              + (r.skippedNoAnchor && r.skippedNoAnchor.length
                ? '; chưa sinh ' + r.skippedNoAnchor.length + ' mục do thiếu mốc ngày (bổ sung ngày trao thầu/bắt đầu/huy động)' : '') + '.'
            : '');
        } else if (a === 'submit-evidence') {
          var evEl = document.getElementById(btn.getAttribute('data-ev'));
          done(CCC.V7Command.submitTaskEvidence(st, id, evEl ? evEl.value : ''),
            'Đã nộp bằng chứng — chờ người xác minh khác người nộp.');
        } else if (a === 'submit-evidence-reuse') {
          var evEl2 = document.getElementById(btn.getAttribute('data-ev'));
          var ref = evEl2 ? evEl2.value.trim() : '';
          var cand = CCC.V7Command.evidenceReuseCandidates(st, id, ref);
          if (!cand.ok) { done(cand, ''); return; }
          var r2 = CCC.V7Command.applyEvidenceToEquivalents(st, id, ref, cand.taskIds);
          done({ ok: r2.applied.length > 0,
            error: r2.rejected.map(function (x) { return x.taskId + ': ' + x.error; }).join(' | ') },
            'Đã nộp bằng chứng cho ' + r2.applied.length + ' nghĩa vụ tương đương cùng phạm vi/tiêu chí'
            + (r2.rejected.length ? '; ' + r2.rejected.length + ' mục bị chặn riêng (xem lý do)' : '')
            + ' — chờ người xác minh khác người nộp.');
        } else if (a === 'verify-task' || a === 'reject-task') {
          done(CCC.V7Command.verifyTaskEvidence(st, id, a === 'verify-task' ? 'approve' : 'reject'),
            a === 'verify-task' ? 'Đã xác minh đạt nhiệm vụ nghĩa vụ.' : 'Đã kết luận không đạt — nhà thầu bổ sung bằng chứng.');
        }
      });
    });
    /* Phase 1.1 B3: Obligation Center tabs/pager/search/sort */
    el.querySelectorAll('[data-v7-view]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        UI.obl.view = btn.getAttribute('data-v7-view'); UI.obl.page = 1; rerender();
      });
    });
    el.querySelectorAll('[data-v7-page]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        UI.obl.page = Number(btn.getAttribute('data-v7-page')) || 1; rerender();
      });
    });
    var oblQ = document.getElementById('v7OblQ');
    if (oblQ) oblQ.addEventListener('change', function () {
      UI.obl.q = oblQ.value.trim(); UI.obl.page = 1; rerender();
    });
    var oblSort = document.getElementById('v7OblSort');
    if (oblSort) oblSort.addEventListener('change', function () {
      UI.obl.sort = oblSort.value; UI.obl.page = 1; rerender();
    });
    var oblPs = document.getElementById('v7OblPageSize');
    if (oblPs) oblPs.addEventListener('change', function () {
      UI.obl.pageSize = Number(oblPs.value) || 25; UI.obl.page = 1; rerender();
    });
    /* Phase 1.1 B4: PTW wizard chọn hợp đồng/công việc/khu vực */
    var ptwC = document.getElementById('ptwContract');
    if (ptwC) ptwC.addEventListener('change', function () {
      UI.ptwSel.contractId = ptwC.value; UI.ptwSel.workPlanId = ''; UI.ptwSel.zone = '';
      UI.contractId = ptwC.value || UI.contractId; rerender();
    });
    var ptwW = document.getElementById('ptwWorkPlan');
    if (ptwW) ptwW.addEventListener('change', function () {
      UI.ptwSel.workPlanId = ptwW.value; rerender();
    });
    var ptwZ = document.getElementById('ptwZone');
    if (ptwZ) ptwZ.addEventListener('change', function () {
      UI.ptwSel.zone = ptwZ.value.trim(); rerender();
    });
    if (document.getElementById('v7FocusTask')) scrollToId('v7FocusTask');
    if (document.getElementById('v7FocusRecord')) scrollToId('v7FocusRecord');
    var impKindEl = document.getElementById('impKind');
    if (impKindEl) impKindEl.addEventListener('change', function () {
      var pasteEl = document.getElementById('impPaste');
      if (pasteEl) UI.importPaste = pasteEl.value;
      if (impKindEl.value !== UI.importKind) { UI.importKind = impKindEl.value; UI.importPlan = null; }
      rerender();
    });
    el.querySelectorAll('[data-map-field]').forEach(function (sel) {
      sel.addEventListener('change', function () {
        var pasteEl2 = document.getElementById('impPaste');
        if (pasteEl2) UI.importPaste = pasteEl2.value;
        UI.importMapping = UI.importMapping || {};
        UI.importMapping[sel.getAttribute('data-map-field')] = sel.value || null;
        UI.importPlan = W().planImport(S(), UI.importKind, UI.importRows || [], UI.importMapping, UI.importHeaders || []);
        setMsg('Đã cập nhật ánh xạ cột và kiểm tra lại — chưa ghi dữ liệu.', true); rerender();
      });
    });
    var impFile = document.getElementById('impFile');
    if (impFile) impFile.addEventListener('change', function () {
      var f = impFile.files && impFile.files[0]; if (!f) return;
      UI.importKind = val('impKind') || UI.importKind;
      var handle = function (parsed) {
        UI.importHeaders = parsed.headers; UI.importRows = parsed.rows;
        UI.importMapping = W().suggestMapping(UI.importKind, parsed.headers);
        UI.importPlan = W().planImport(S(), UI.importKind, parsed.rows, UI.importMapping, parsed.headers);
        setMsg('Đã đọc file ' + f.name + ': ' + parsed.rows.length + ' dòng. Kiểm tra ánh xạ/lỗi/trùng rồi xác nhận ghi.', true);
        rerender();
      };
      if (/\.xlsx$/i.test(f.name)) {
        f.arrayBuffer().then(function (buf) { return W().parseXLSX(buf); }).then(handle)
          .catch(function (e) { setMsg('Không đọc được .xlsx: ' + e.message, false); rerender(); });
      } else {
        f.text().then(function (text) { handle(W().parseCSV(text)); });
      }
    });
  }
  function act(action, btn) {
    var st = S(), Wc = W(), id = btn.getAttribute('data-id');
    switch (action) {
      case 'save-project': {
        /* Thẩm quyền: ws-core chưa có mutator thiết lập dự án riêng — đi qua
           guard assertActor với ACTION_ROLES['workspace.admin'] (A1/A10) cùng
           nguồn ma trận, thay vì gán thẳng không kiểm tra. Giới hạn còn lại:
           việc ghi st.project vẫn ở view; đề xuất ws-core bổ sung
           setupProject(st, data) để đóng hẳn đường ghi trực tiếp. */
        var _gp = Wc.assertActor ? Wc.assertActor(st, {}, (Wc.ACTION_ROLES || {})['workspace.admin'], 'thiết lập dự án') : null;
        if (_gp) { done(_gp); break; }
        st.project = { name: val('pjName'), owner: val('pjOwner'),
          areas: val('pjAreas').split(',').map(function (x) { return x.trim(); }).filter(Boolean),
          phase: val('pjPhase'), milestones: val('pjMilestones'), scale: val('pjScale'),
          staffing: val('pjStaffing'), orgModel: 'V4-A (12 người + SEC ngoài biên chế) — mẫu thiết kế đề xuất, chưa bố trí thực tế',
          setupDone: !!val('pjName'), createdAt: (st.project || {}).createdAt || new Date().toISOString() };
        st.meta.project = st.project.name;
        Wc.log(st, 'project-setup', 'Thiết lập dự án: ' + st.project.name);
        done({ ok: true }, 'Đã lưu thiết lập dự án.'); break;
      }
      case 'ws-search': {
        var out = Wc.searchWorkspace(st, val('wsSearchQ'));
        var n = document.getElementById('wsSearchOut');
        if (n) n.innerHTML = out.length ? out.map(function (r) {
          return '<a class="btn btn-sm" href="#/' + r.route + '">' + esc(r.type) + ': ' + esc(r.label) + '</a>';
        }).join(' ') : 'Không tìm thấy trong workspace.';
        break;
      }
      case 'fav-home': case 'fav-contractor': {
        st.uiPrefs = st.uiPrefs || { favorites: [], recent: [] };
        var fav = action === 'fav-home' ? { route: 'ws-home', label: 'Không gian làm việc' }
          : { route: 'ws-contractors?c=' + encodeURIComponent(UI.contractorId), label: 'Nhà thầu ' + UI.contractorId };
        if (!st.uiPrefs.favorites.some(function (f) { return f.route === fav.route; })) st.uiPrefs.favorites.push(fav);
        done({ ok: true }, 'Đã thêm vào yêu thích.'); break;
      }
      case 'legacy-backup': {
        var raw = CCC.Store.legacyBackupText();
        if (raw) download('ccc-demo-v1-backup.json', raw, 'application/json');
        setMsg('Đã tải backup dữ liệu demo cũ. Dữ liệu cũ vẫn giữ nguyên trên thiết bị.', true); rerender(); break;
      }
      case 'legacy-present': {
        var r = CCC.Store.openLegacyInPresent();
        if (r.ok) { location.hash = '#/present'; }
        else { setMsg(r.error, false); rerender(); }
        break;
      }
      case 'add-contractor': {
        var res = Wc.addContractor(st, { code: val('ctCode'), name: val('ctName'), type: val('ctType'),
          taxCode: val('ctTax'), address: val('ctAddress'), contactName: val('ctContact'),
          contactEmail: val('ctEmail'), contactPhone: val('ctPhone') });
        if (res.ok) { UI.contractorId = res.contractor.id; UI.tab = 'overview';
          done(res, 'Đã đăng ký ' + res.contractor.id + ' — chưa đủ điều kiện. Bước tiếp theo: ' + res.nextSteps.join(' → '));
          scrollToId('passport'); }
        else done(res);
        break;
      }
      case 'search-contractors': UI.q = val('ctSearch'); rerender(); break;
      case 'update-contractor':
        done(Wc.updateContractor(st, UI.contractorId, { name: val('edName'), taxCode: val('edTax'),
          address: val('edAddress'), contactName: val('edContact'), contactEmail: val('edEmail'), status: val('edStatus') }),
          'Đã cập nhật pháp nhân.'); break;
      case 'archive-contractor': {
        var c0 = st.contractors.find(function (x) { return x.id === UI.contractorId; });
        done(Wc.archiveContractor(st, UI.contractorId, !(c0 && c0.archived)), 'Đã đổi trạng thái lưu trữ.'); break;
      }
      case 'add-package': {
        var rp = Wc.addPackage(st, { code: val('pkCode'), name: val('pkName'), scope: val('pkScope'),
          zone: val('pkZone'), mode: val('pkMode'), plannedWorkers: Number(val('pkWorkers')) || 0,
          plannedEquipment: Number(val('pkEquipment')) || 0,
          profile: { contractorType: val('pkType'), workTypes: val('pkWorkTypes'), roles: val('pkRoles'),
            equipmentTypes: val('pkEquipmentTypes'), risks: val('pkRisks'), zone: val('pkZone') } });
        done(rp, 'Đã tạo gói thầu dự kiến. Bước tiếp theo: tạo hợp đồng ở Bước 3 ngay dưới.');
        if (rp.ok) scrollToId('passport');
        break;
      }
      case 'add-contract': {
        var rc = Wc.addContract(st, { code: val('hdCode'), contractorId: UI.contractorId, name: val('hdName'),
          package: val('hdName'), packageId: val('hdPackage'), zone: val('hdZone'), mode: val('hdMode'),
          modeDecision: val('hdModeDecision'), scope: val('hdScope'), startDate: val('hdStart'), endDate: val('hdEnd'),
          hsseObligations: val('hdObligations'), nonSubcontractableScope: val('hdNonSub') });
        if (rc.ok) { UI.contractId = rc.contract.id;
          done(rc, 'Đã tạo hợp đồng ' + rc.contract.id + ' + ' + rc.requirements + ' yêu cầu hồ sơ. Bước tiếp theo: ' + rc.nextSteps.join(' → '));
          scrollToId('passport'); }
        else done(rc);
        break;
      }
      case 'add-addendum':
        done(Wc.addAddendum(st, { contractId: val('subContract'), code: val('plCode'), title: val('plTitle') }), 'Đã thêm phụ lục.'); break;
      case 'add-sub':
        done(Wc.addRelationship(st, { contractId: val('subContract'), subcontractorId: val('subId'), scope: val('subScope') }),
          'Đã khai báo nhà thầu phụ theo hợp đồng (chờ phê duyệt + hồ sơ riêng).'); break;
      case 'reg-filter':
        UI.contractId = val('regContract'); UI.group = val('regGroup'); UI.statusFilter = val('regStatus'); UI.q = val('regQ');
        UI.regLimit = 25; rerender(); break;
      case 'reg-more': UI.regLimit = (UI.regLimit || 25) + 25; rerender(); break;
      case 'detail-req': UI.detailReqId = UI.detailReqId === id ? '' : id; rerender(); break;
      case 'toggle-req': {
        var req = st.requirements.find(function (x) { return x.id === id; });
        if (req && req.enabled) {
          if (Wc.isHardRequirement(req)) {
            setMsg('Không thể tắt ' + req.catalogueCode + ' — mục khóa cứng/bắt buộc pháp luật không tắt được để qua gate.', false);
            rerender(); break;
          }
          var note = prompt('Lý do không áp dụng yêu cầu này cho hợp đồng (bắt buộc ghi cụ thể, không xóa lặng lẽ):', '') || '';
          if (!note.trim()) { setMsg('Cần ghi lý do cụ thể khi tắt yêu cầu — chưa tắt.', false); rerender(); break; }
          var confirmedBy = prompt('Người xác nhận không áp dụng (vd: A2 — họ tên):', st.currentRole) || '';
          if (!confirmedBy.trim()) { setMsg('Cần ghi người xác nhận khi tắt yêu cầu — chưa tắt.', false); rerender(); break; }
          done(Wc.setRequirementEnabled(st, id, false, note.trim(), { confirmedBy: confirmedBy.trim() }),
            'Đã tắt yêu cầu kèm lý do + người xác nhận (hiển thị trong báo cáo readiness/Passport).');
        } else {
          done(Wc.setRequirementEnabled(st, id, true, ''), 'Đã bật lại yêu cầu cho hợp đồng.');
        }
        break;
      }
      case 'back-to-register': scrollToId('regList'); break;
      case 'select-req': UI.reqId = id; rerender();
        setTimeout(function () { var n = document.getElementById('docPanel'); if (n) n.scrollIntoView({ behavior: 'smooth' }); }, 50); break;
      case 'submit-doc': {
        var fileEl = document.getElementById('docFile');
        var file = fileEl && fileEl.files && fileEl.files[0];
        var snapshotBefore = JSON.stringify(st);
        var doSubmit = function (attRec) {
          if (attRec) {
            var reg = Wc.registerAttachment(st, { id: attRec.id, name: attRec.name, size: attRec.size,
              type: attRec.type, sha256: attRec.sha256 });
            if (!reg.ok) { done(reg); return; }
          }
          var res2 = Wc.submitDocument(st, { code: val('docCode'), requirementId: UI.reqId, title: val('docTitle'),
            receivedDate: val('docReceived'), dueDate: val('docDue'), effectiveFrom: val('docFrom'),
            expiryDate: val('docExpiry'), reviewer: val('docReviewer'), fileName: file ? file.name : '',
            attachmentIds: attRec ? [attRec.id] : [] });
          if (!res2.ok) {
            var restored = JSON.parse(snapshotBefore);
            Object.keys(st).forEach(function (k) { delete st[k]; });
            Object.assign(st, restored);
            done(res2); return;
          }
          if (attRec) {
            var meta = (st.attachments || []).find(function (a) { return a.id === attRec.id; });
            if (meta) meta.docId = res2.document.id;
            if (res2.document.attachmentIds.indexOf(attRec.id) < 0)
              res2.document.attachmentIds.push(attRec.id);
            CCC.Store.commitStateWithAttachments(st, [Object.assign({}, attRec, { docId: res2.document.id })])
              .then(function () {
                done(res2, 'Đã nộp hồ sơ v' + res2.document.version + ' + file đã lưu và đọc lại kiểm chứng SHA-256. Chưa kiểm tra — chưa tính đạt.');
              })
              .catch(function (e) {
                var restored2 = JSON.parse(snapshotBefore);
                Object.keys(st).forEach(function (k) { delete st[k]; });
                Object.assign(st, restored2);
                done({ ok: false, error: 'Lưu file thất bại: ' + e.message + ' Hồ sơ chưa được ghi nhận đã nộp.' });
              });
          } else {
            done(res2, 'Đã nộp hồ sơ v' + res2.document.version + ' (không file đính kèm). Chưa kiểm tra — chưa tính đạt.');
          }
        };
        if (file) {
          var attId = Wc.uid('ATT');
          CCC.Store.putAttachment({ id: attId, name: file.name, size: file.size, type: file.type }, file)
            .then(doSubmit)
            .catch(function (e) { done({ ok: false, error: 'Lưu file thất bại: ' + e.message + ' Hồ sơ chưa được ghi nhận đã nộp.' }); });
        } else doSubmit(null);
        break;
      }
      case 'att-preview': case 'att-download': {
        CCC.Store.getAttachment(id).then(function (rec) {
          if (!rec || !rec.blob) { setMsg('Không tìm thấy nội dung file ' + id + ' trên thiết bị — file thiếu/mất liên kết, cần bổ sung lại.', false); rerender(); return; }
          var url = URL.createObjectURL(rec.blob);
          var type = rec.type || rec.blob.type || '';
          if (action === 'att-download' || !/^(application\/pdf|image\/(png|jpeg|gif|webp))$/.test(type)) {
            var a = document.createElement('a'); a.href = url; a.download = rec.name || id; a.click();
            setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
            if (action === 'att-preview')
              setMsg('Định dạng này không xem trước trong ứng dụng (chỉ PDF/ảnh an toàn) — đã tải bản gốc.', true);
          } else {
            var host = document.querySelector('[id^="attPreview-"]');
            if (host) host.innerHTML = type === 'application/pdf'
              ? '<iframe title="Xem trước tài liệu" src="' + url + '" style="width:100%;height:480px;border:1px solid var(--border)"></iframe>'
              : '<img alt="Xem trước ảnh bằng chứng" src="' + url + '" style="max-width:100%">';
          }
        }).catch(function (e) { setMsg('Không mở được file: ' + e.message, false); rerender(); });
        break;
      }
      case 'save-checklist': {
        var doc0 = st.documents.find(function (d) { return d.id === id; });
        var req0 = doc0 && st.requirements.find(function (r) { return r.id === doc0.requirementId; });
        var tpl = (doc0 && doc0.checklist && doc0.checklist.length) ? doc0.checklist : Wc.checklistTemplateFor(req0);
        var items = tpl.map(function (ci, idx) {
          return { criterion: val('chk-c-' + id + '-' + idx), mandatory: ci.mandatory !== false,
            result: val('chk-r-' + id + '-' + idx), comment: val('chk-n-' + id + '-' + idx) };
        });
        done(Wc.setDocChecklist(st, id, items), 'Đã lưu checklist kiểm tra từng tiêu chí.'); break;
      }
      case 'add-participation': {
        var rpart = Wc.addParticipation(st, { packageId: val('partPackage'), contractorId: UI.contractorId });
        done(rpart, rpart.ok ? 'Đã đăng ký dự thầu — ' + rpart.requirements + ' yêu cầu G0–G2 theo phạm vi. Nộp hồ sơ năng lực rồi kết luận tiền kiểm.' : '');
        break;
      }
      case 'eval-participation':
        done(Wc.evaluateParticipationPrequalification(st, id, 'Đạt', { actor: st.currentRole }),
          'Đã kết luận tiền kiểm Đạt cho tham dự ' + id + '.'); break;
      case 'award-participation': {
        var raw2 = Wc.awardParticipation(st, id, { actor: st.currentRole });
        if (raw2.ok) UI.contractId = raw2.contract.id;
        done(raw2, raw2.ok ? 'Đã trao thầu → hợp đồng ' + raw2.contract.id + '; ' + raw2.transferredRequirements
          + ' yêu cầu tiền kiểm chuyển sang hợp đồng giữ nguyên lịch sử/phiên bản.' : ''); break;
      }
      case 'worker-detail': UI.workerId = UI.workerId === id ? '' : id; rerender(); break;
      case 'confirm-scope':
        done(Wc.confirmMobilizationScope(st, id, { scope: true, workforce: true, equipment: true, actor: st.currentRole }),
          'Đã xác nhận phạm vi + danh sách nhân sự/thiết bị áp dụng cho ' + id + '.'); break;
      case 'export-gaps': {
        var rep = Wc.reportData(st, 'mobilization-gaps');
        download('Ho-so-huy-dong-can-bo-sung-' + id + '.xls',
          Wc.toXLS([{ name: 'Can bo sung', headers: rep.headers,
            rows: rep.rows.filter(function (r) { return r[0] === id; }) }]), 'application/vnd.ms-excel');
        setMsg('Đã xuất danh sách hồ sơ cần bổ sung của ' + id + ' để gửi nhà thầu/EPC.', true); rerender(); break;
      }
      case 'export-templates': {
        var sheets = ['workers','equipment','documents'].map(function (kind) {
          var tpl2 = Wc.importTemplate(kind);
          return { name: kind, headers: tpl2.headers, rows: tpl2.rows };
        });
        download('Bieu-mau-gui-nha-thau-' + id + '.xls', Wc.toXLS(sheets), 'application/vnd.ms-excel');
        setMsg('Đã tải bộ biểu mẫu chuẩn (lao động/thiết bị/hồ sơ) để gửi nhà thầu điền và nhập hàng loạt.', true); rerender(); break;
      }
      case 'doc-transition': {
        var tr = btn.getAttribute('data-transition');
        var noExpEl = document.getElementById('noexp-' + id);
        done(Wc.transitionDocument(st, id, tr, { comment: val('cmt-' + id), expiryDate: val('exp-' + id),
          reviewer: val('rev-' + id) || st.currentRole,
          externalConfirmationRef: val('extref-' + id),
          noExpiryConfirmed: !!(noExpEl && noExpEl.checked) }), 'Đã cập nhật trạng thái hồ sơ. Mọi màn hình tính lại.'); break;
      }
      case 'confirm-readiness':
        done(Wc.confirmReadiness(st, UI.contractId, { actor: st.currentRole }),
          'Đã xác nhận sẵn sàng huy động G3 cho ' + UI.contractId + '.'); break;
      case 'confirm-conditional':
        done(Wc.confirmReadiness(st, UI.contractId, { actor: st.currentRole, conditional: true,
          conditionalPlan: val('condPlan'), conditionalScope: val('condScope'), conditionalDeadline: val('condDeadline') }),
          'Đã xác nhận Đạt có điều kiện (A1) kèm kế hoạch đóng.'); break;
      case 'add-workplan':
        done(Wc.createWorkPlan(st, { code: val('wpCode'), contractId: UI.contractId, name: val('wpName'),
          scope: val('wpScope'), zone: val('wpZone'),
          workerIds: val('wpWorkers').split(',').map(function (x) { return x.trim(); }).filter(Boolean),
          supervisorId: val('wpSupervisor'),
          equipmentIds: val('wpEquipment').split(',').map(function (x) { return x.trim(); }).filter(Boolean),
          criticalControlIds: val('wpCC').split(',').map(function (x) { return x.trim(); }).filter(Boolean),
          noEquipment: !!(document.getElementById('wpNoEquipment') && document.getElementById('wpNoEquipment').checked) }),
          'Đã tạo kế hoạch công việc (lập kế hoạch được kể cả khi gate chưa đạt; bắt đầu việc vẫn bị chặn G4 nếu thiếu điều kiện).'); break;
      case 'authorize':
        done(Wc.authorizeExecution(st, id, { actor: st.currentRole }),
          'Đã cho phép bắt đầu phạm vi (EA/G4). PTW việc cụ thể cấp/ghi nhận riêng theo thẩm quyền (Mode 2: EPC cấp; trực tiếp: PTW tập trung PENDING APPROVAL).'); break;
      case 'add-custom-req':
        done(Wc.addCustomRequirement(st, { contractId: UI.contractId, code: val('cuCode'), title: val('cuTitle'),
          group: val('cuGroup'), gate: val('cuGate'), obligation: val('cuObligation'),
          source: val('cuSource'), reviewer: val('cuReviewer') }), 'Đã thêm yêu cầu riêng cho hợp đồng.'); break;
      case 'imp-template-csv': case 'imp-template-xls': {
        UI.importKind = val('impKind') || UI.importKind;
        var tpl = Wc.importTemplate(UI.importKind);
        if (action === 'imp-template-csv') download('mau-nhap-' + UI.importKind + '.csv', Wc.toCSV(tpl.headers, tpl.rows), 'text/csv;charset=utf-8');
        else download('mau-nhap-' + UI.importKind + '.xls', Wc.toXLS([{ name: 'Mau nhap', headers: tpl.headers, rows: tpl.rows }]), 'application/vnd.ms-excel');
        setMsg('Đã tải mẫu nhập. ' + tpl.note, true); rerender(); break;
      }
      case 'imp-preview': {
        UI.importKind = val('impKind') || UI.importKind;
        UI.importPaste = (document.getElementById('impPaste') || {}).value || '';
        var parsed = Wc.parseCSV(UI.importPaste);
        if (!parsed.rows.length) { UI.importPlan = null; setMsg('Chưa có dữ liệu: chọn file hoặc dán CSV rồi xem trước.', false); rerender(); break; }
        UI.importHeaders = parsed.headers; UI.importRows = parsed.rows;
        UI.importMapping = Wc.suggestMapping(UI.importKind, parsed.headers);
        UI.importPlan = Wc.planImport(st, UI.importKind, parsed.rows, UI.importMapping, parsed.headers);
        setMsg('Đã kiểm tra ' + parsed.rows.length + ' dòng — chưa ghi dữ liệu.', true); rerender(); break;
      }
      case 'imp-commit': {
        if (UI.importPlan && UI.importPlan.hasUnmappedData) {
          var ack = document.getElementById('impAckUnmapped');
          if (!ack || !ack.checked) {
            setMsg('Chưa ghi: còn cột có dữ liệu chưa được ánh xạ (' +
              UI.importPlan.unmappedColumns.map(function (c) { return c.header; }).join(', ') +
              '). Ánh xạ các cột này, hoặc tick xác nhận đồng ý bỏ qua rồi bấm ghi lại.', false);
            rerender(); break;
          }
        }
        var cm = Wc.commitImport(st, UI.importPlan);
        UI.importPlan = null;
        done(cm, 'Đã ghi nhập hàng loạt: thêm ' + cm.added + ', cập nhật ' + (cm.updated || 0)
          + ', bỏ qua ' + cm.skipped + ' dòng lỗi/trùng.'); break;
      }
      case 'edit-ops': {
        UI.opsEdit = { collection: UI.opsCollection, id: id };
        var recEd = (st[UI.opsCollection] || []).find(function (r) { return r.id === id; });
        if (recEd && recEd.contractId) UI.contractId = recEd.contractId;
        setMsg('Đang sửa bản ghi ' + id + ' trên form phía trên.', true); rerender(); break;
      }
      case 'cancel-edit-ops': UI.opsEdit = null; setMsg('Đã hủy sửa bản ghi.', true); rerender(); break;
      case 'delete-ops': {
        var reasonDel = prompt('Lý do xoá bản ghi ' + id + ' (bắt buộc, ghi audit):', '') || '';
        if (!reasonDel.trim()) { setMsg('Cần ghi lý do xoá — chưa xoá bản ghi.', false); rerender(); break; }
        if (!confirm('Xoá bản ghi ' + id + '? Nhật ký kiểm toán vẫn giữ dấu vết xoá kèm lý do.')) break;
        var resDel = Wc.deleteOperational(st, UI.opsCollection, id,
          { confirm: true, reason: reasonDel.trim(), actor: st.currentRole });
        if (resDel.ok && UI.opsEdit && UI.opsEdit.id === id) UI.opsEdit = null;
        done(resDel, 'Đã xoá bản ghi ' + id + ' (audit đã ghi lý do).'); break;
      }
      case 'add-ops': {
        UI.opsCollection = val('opsColl') || UI.opsCollection;
        var coll = UI.opsCollection;
        var data = { code: val('opsCode'), contractId: val('opsContract') || undefined,
          title: val('opsTitle'), name: val('opsTitle'), status: val('opsStatus') || undefined,
          zone: val('opsZone'), dueDate: val('opsDate'), plannedDate: val('opsDate'), date: val('opsDate'),
          workDate: val('opsDate'), expiryDate: val('opsExpiry'), inspectionExpiry: val('opsExpiry'),
          assignee: val('opsOwner'), owner: val('opsOwner'), hoursWorked: val('opsHours') ? Number(val('opsHours')) : undefined,
          note: val('opsNote'), description: val('opsNote'), reason: val('opsNote') || val('opsTitle'),
          workerId: coll === 'workHoursRecords' ? val('opsCode') : undefined,
          /* J1: ô 'Ngày induction' ghi induction thật — có ngày = đã induction,
             để trống = chưa induction (false, fail-closed, hạ cấp eligibility). */
          inductionDate: coll === 'workers' ? val('opsDate') : undefined,
          inductionCompleted: coll === 'workers' ? !!val('opsDate') : undefined,
          type: coll === 'incidents' ? (val('opsType') || undefined) : undefined,
          /* V7 P0-C: không checkbox swmsApproved — gửi SWMS thật + mã bằng
             chứng, ws-core kiểm chứng và tự suy ra swmsApproved. */
          swmsId: coll === 'ptw' ? val('opsSwmsId') : undefined,
          evidenceRef: coll === 'ptw' ? val('opsEvidenceRef') : undefined };
        if (coll === 'workHoursRecords' && !(Number(val('opsHours')) > 0)) {
          setMsg('Thiếu trường bắt buộc: Số giờ công (phải lớn hơn 0).', false); rerender(); break;
        }
        if (coll === 'workHoursRecords') data.code = '';
        if (UI.opsEdit && UI.opsEdit.collection === coll) {
          var patchEd = { contractId: data.contractId, title: data.title, name: data.name,
            status: data.status, zone: data.zone, note: data.note, owner: data.owner,
            assignee: data.assignee, expiryDate: data.expiryDate };
          if (coll === 'workers') {
            patchEd.inductionDate = data.inductionDate;
            patchEd.inductionCompleted = data.inductionCompleted;
          }
          var resEd = Wc.updateOperational(st, coll, UI.opsEdit.id, patchEd,
            { actor: st.currentRole, reason: 'Sửa từ màn Vận hành hiện trường' });
          if (resEd.ok) UI.opsEdit = null;
          done(resEd, 'Đã cập nhật bản ghi ' + (resEd.record ? resEd.record.id : '') + ' (lịch sử thay đổi đã ghi).');
          break;
        }
        var resAdd = Wc.addOperational(st, coll, data, { actorRole: st.currentRole, recordOnly: coll === 'ptw' });
        done(resAdd, resAdd.ok && resAdd.updated
          ? 'Đã cập nhật bản ghi ' + resAdd.record.id + ' theo mã đã có (lịch sử thay đổi đã ghi).'
          : 'Đã tạo bản ghi ' + (OPS_LABELS[coll] || coll) + '.'); break;
      }
      case 'eval-prequal':
        done(Wc.evaluatePrequalification(st, val('pqContract'), val('pqVerdict'),
          { score: val('pqScore') ? Number(val('pqScore')) : null, validUntil: val('pqValid'), actor: st.currentRole }),
          'Đã ghi kết luận tiền kiểm.'); break;
      case 'add-simops':
        done(Wc.addSimopsScenario(st, { title: val('simTitle'), control: val('simControl'), contractIds: [UI.contractId] }),
          'Đã tạo kịch bản SIMOPS.'); break;
      case 'rep-preview': UI.reportKind = val('repKind'); rerender(); break;
      case 'rep-csv': case 'rep-xls': {
        UI.reportKind = val('repKind') || UI.reportKind;
        var ex = Wc.exportReport(st, UI.reportKind, action === 'rep-xls' ? 'xls' : 'csv');
        download(ex.filename, ex.content, ex.mime);
        setMsg('Đã xuất ' + ex.filename + '.', true); rerender(); break;
      }
      case 'rep-print': window.print(); break;
      case 'backup': {
        CCC.Store.makeBackup().then(function (bk) {
          var plain = JSON.stringify(bk);
          var finish = function (text, suffix, note) {
            download('ccc-workspace-backup-' + Wc.today() + suffix, text, 'application/json');
            setMsg('Đã tải Backup đầy đủ (dữ liệu + lịch sử + ' + bk.counts.attachments
              + ' đính kèm). ' + note, true); rerender();
          };
          if (CCC.Store.compressBackupText) {
            CCC.Store.compressBackupText(plain).then(function (r) {
              finish(r.text, r.compressed ? '.gzip.json' : '.json', r.note || '');
            }).catch(function () { finish(plain, '.json', ''); });
          } else finish(plain, '.json', '');
        }).catch(function (e) { setMsg('Backup lỗi: ' + e.message, false); rerender(); });
        break;
      }
      case 'reset-step1': UI.resetStep = 1; rerender(); break;
      case 'reset-cancel': UI.resetStep = 0; rerender(); break;
      case 'reset-step2': {
        CCC.Store.resetWorkspace(); UI.resetStep = 0; UI.contractId = ''; UI.contractorId = ''; UI.reqId = '';
        UI.currentRoute = 'ws-home';
        setMsg('Đã reset workspace về trống (không nạp demo). Dữ liệu demo cũ vẫn giữ nguyên.', true);
        location.hash = '#/ws-home'; rerender(); break;
      }
      default: break;
    }
  }
  function render(route, el, params) {
    /* Banner flash chỉ thuộc màn đã phát sinh — đổi route là xóa, không dính sang màn khác. */
    if (UI.msg && UI.msgRoute && UI.msgRoute !== route) UI.msg = '';
    UI.currentRoute = route;
    UI.msg = UI.msg || '';
    var map = { 'ws-home': renderHome, 'ws-contractors': renderContractors, 'ws-register': renderRegister,
      'ws-import': renderImport, 'ws-ops': renderOps, 'ws-reports': renderReports, 'ws-data': renderData };
    (map[route] || renderHome)(el, params || {});
  }
  window.CCC = window.CCC || {};
  window.CCC.WsViews = { render: render, _ui: UI };
})();
