/* CCC.Present — Interview Presentation Mode (7 bước, ~5–7 phút).
   Overlay toàn màn hình trên app (không trang riêng). Mọi số liệu tính lại
   từ state hiện tại qua CCC.KPI / CCC.Rules — KHÔNG hard-code số trang trí.
   Kịch bản mô phỏng: người trình diễn là A1 (Trưởng ban HSSE phía CĐT).
   Mọi quyết định trong bước 5 chạy qua CCC.Rules thật (có chặn, có audit log).
   Kịch bản nói: tiếng Việt (phỏng vấn bằng tiếng Việt). */
(function () {
  'use strict';

  var overlay = null;
  var keyHandler = null;
  var hashHandler = null;
  // P: step 0..6, sub: bước con trong bước 4 (phát hiện), log: nhật ký hành động bước 5.
  var P = { step: 0, sub: 0, log: [] };
  var EVIDENCE_CC07 = 'CVR-CC-07-2026-12-11'; // mã bằng chứng mô phỏng, hiển thị rõ cho người xem

  /* ---------------- helpers ---------------- */
  function esc(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function norm(s) {
    return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd').replace(/Đ/g, 'd').toLowerCase().trim();
  }
  function S() {
    var st = window.CCC && CCC.Store;
    if (st && typeof st.get === 'function') { try { var g = st.get(); if (g) return g; } catch (e) {} }
    return null;
  }
  function save() { try { if (CCC.Store && CCC.Store.save) CCC.Store.save(); } catch (e) {} }
  function role() { var st = S(); return (st && st.currentRole) || 'A1'; }
  function nowStr() { var st = S(); return (st && st.snapshotDatetime) || '2026-12-11T07:00:00+07:00'; }
  function dash() {
    try { return CCC.KPI.dashboard(S(), nowStr()); } catch (e) { return null; }
  }
  function sc(contractId, st) {
    try { return CCC.KPI.scorecard(st || S(), contractId, nowStr()); } catch (e) { return null; }
  }
  function findCC(id) { var st = S(); return (st.criticalControls || []).find(function (c) { return c.id === id; }) || null; }
  function findSW(id) { var st = S(); return (st.stopWorks || []).find(function (s) { return s.id === id; }) || null; }
  function findNCR(id) { var st = S(); return (st.ncrs || []).find(function (n) { return n.id === id; }) || null; }
  function fmt(n) { return (n === null || n === undefined) ? '—' : String(n); }
  function chip(status) {
    var s = norm(status);
    var cls = 'grey';
    if (/mat hieu luc|het hieu luc|qua han|tam dinh chi|dang dung/.test(s)) cls = 'red';
    else if (/suy giam|dat co dieu kien/.test(s)) cls = 'yellow';
    else if (/hieu luc|^dat$|da go|du dieu kien|da dong|hoan thanh/.test(s)) cls = 'green';
    else if (/dang thuc hien|dang thi cong/.test(s)) cls = 'blue';
    return '<span class="chip ' + cls + '">' + esc(status || '—') + '</span>';
  }
  function stat(num, lbl, sub, tone) {
    var long = String(num).length > 12;
    return '<div class="stat ' + (tone || '') + '"><div class="num"' + (long ? ' style="font-size:20px"' : '') + '>' + esc(num) + '</div>'
      + '<div class="lbl">' + esc(lbl) + '</div>' + (sub ? '<div class="sub">' + esc(sub) + '</div>' : '') + '</div>';
  }
  function sayBox(text) {
    return '<div class="callout present-say"><p><b>Nói gì (~30–45 giây):</b> ' + esc(text) + '</p></div>';
  }
  function noteHtml(text) { return '<p class="progress-note">' + esc(text) + '</p>'; }

  /* ---------------- workload (file 12, V1.1) — cùng tham số với views.js ---------------- */
  // Năng lực kế hoạch 32h/tuần/người (ASSUMPTION v4-review); nhóm hiện trường 96h.
  // Ngưỡng: ≤75% thoải mái; 76–90% cao, chấp nhận được; 91–100% sát trần; >100% quá tải.
  var WL = [
    { code: 'B1/B2/B3', name: 'Nhóm hiện trường (3 người, 96h/tuần)', before: 95.25, after: 90.25, cap: 96,
      note: 'Trước 99,2% → sau ~94%. Công cụ chỉ cắt 5h giấy tờ; 74,25h kiểm chứng + tuần tra thực địa KHÔNG giảm được.' },
    { code: 'A10', name: 'Hồ sơ & Dữ liệu (32h/tuần)', before: 31, after: 17.5, cap: 32,
      note: 'Trước 97% → sau 55%. Giảm nhiều nhất vì tải A10 gần như toàn bộ là xử lý giao dịch.' }
  ];
  function workloadTable() {
    return '<div class="table-wrap"><table><thead><tr><th>Vai trò</th><th>Trước công cụ</th><th>Sau công cụ</th><th>Kết luận</th></tr></thead><tbody>'
      + WL.map(function (w) {
          var pctB = Math.round(w.before / w.cap * 100), pctA = Math.round(w.after / w.cap * 100);
          var clsA = pctA > 100 ? 'red' : (pctA >= 91 ? 'yellow' : 'green');
          return '<tr><td><b>' + w.code + '</b><br><span class="muted small">' + esc(w.name) + '</span></td>'
            + '<td><b>' + w.before + 'h</b> · ' + pctB + '%</td>'
            + '<td><span class="chip ' + clsA + '">' + w.after + 'h · ' + pctA + '%</span></td>'
            + '<td class="small">' + esc(w.note) + '</td></tr>';
        }).join('') + '</tbody></table></div>'
      + noteHtml('Năng lực 32h/tuần/người + ngưỡng 75/90/100% là ASSUMPTION kế thừa v4-review (file 12 §1.2). Số giờ trước/sau công cụ là ASSUMPTION — đo lại sau 3 tháng vận hành. A6 baseline 24h (cộng dòng liệt kê) / 27h (tổng v4-review — X6 báo cáo cả hai; 3h chênh chưa giải trình).');
  }

  /* ---------------- từng bước ---------------- */
  var STEPS = [
    { id: 'overview', title: 'Tổng quan dự án',
      say: 'Dự án LNG Nghi Sơn ở tháng T18: 45 pháp nhân, 46 hợp đồng, 3.000 lao động cao điểm. Tôi điều hành bằng 4 con số mỗi sáng — TRIR, PTW quá hạn, kiểm soát trọng yếu mất hiệu lực và lệnh dừng việc đang mở — và hôm nay cả 4 đều đang đỏ ở một điểm: điện tạm Z2.' },
    { id: 'readiness', title: 'Kiểm soát trước huy động',
      say: 'Không nhà thầu nào được làm việc chỉ vì đã ký hợp đồng. Mỗi hợp đồng đi qua 8 gate G0 đến G7 độc lập — lập kế hoạch thì được làm ngay, nhưng cho phép bắt đầu thì chỉ khi gate đạt. EPC-02 đang ở G3 đạt có điều kiện, G4 và G5 còn đang thực hiện.' },
    { id: 'field', title: 'Kiểm soát trong thi công',
      say: 'Trong thi công tôi kiểm soát bằng 3 thứ: giấy phép làm việc, công việc đồng thời SIMOPS và kiểm soát trọng yếu. Hôm nay có 85 PTW đang mở, 8 quá hạn — vượt ngưỡng 5 phần trăm — và 2 kiểm soát trọng yếu mất hiệu lực. Con số này không nằm trong báo cáo tháng; nó nằm trên dashboard của tôi mỗi sáng.' },
    { id: 'detect', title: 'Phát hiện kiểm soát mất hiệu lực',
      say: 'Sáng 10 tháng 12, kiểm tra lấy mẫu phát hiện 1 máy đo khí hết hạn hiệu chuẩn từ 2 tháng 12. Máy không chứng minh được chức năng thì kiểm soát giám sát khí coi như mất hiệu lực — và toàn bộ công việc hàn cắt ở Z3 dừng ngay, không chờ họp.' },
    { id: 'stopwork', title: 'Dừng việc — khắc phục — khôi phục',
      say: 'Dừng việc thì dễ, gỡ dừng mới khó. Luật của tôi: chỉ Trưởng ban hoặc người được Trưởng ban ủy quyền bằng văn bản mới được gỡ, sau khi đủ xác minh, qua đúng 4 bước. Ca đêm không có ngoại lệ gỡ tạm — quy tắc cũ đó đã bị bãi bỏ.' },
    { id: 'scorecard', title: 'Đánh giá bằng Scorecard',
      say: 'Cuối kỳ tôi không chấm nhà thầu bằng cảm giác mà bằng 4 đầu ra độc lập: điểm hiệu quả, trạng thái kiểm soát trọng yếu, tư cách vận hành và trạng thái hợp đồng. EPC-02 được 62,5 điểm, hạng C — và 1 kiểm soát mất hiệu lực đã kéo cả nhóm 30 điểm về 0.' },
    { id: 'team', title: 'Điều hành bộ máy HSSE 12 người',
      say: 'Cả hệ thống này vận hành bằng 12 người. Nhóm hiện trường 3 người đang ở 99 phần trăm năng lực — phần mềm không cứu được chỗ đó, chỉ có phương án dự phòng cứu được: người nghỉ phép, người xử lý sự cố, và việc trọng yếu trùng giờ thì dời việc, không làm mù.' }
  ];

  function stepOverview() {
    var d = dash();
    if (!d) return '<div class="notice warn">Không tính được dashboard từ state hiện tại.</div>';
    var wt = S().workforceTotals || {};
    return '<div class="grid g4">'
      + stat(d.totals.contractors, 'Nhà thầu pháp nhân', d.totals.contracts + ' hợp đồng')
      + stat(d.totals.headcountPeak.toLocaleString('vi-VN'), 'Lao động cao điểm', 'Hiện tại ' + (wt.headcountCurrentSnapshot || '—') + ' · induction ' + (wt.inductionRatePct || '—') + '%')
      + stat(fmt(d.trir), 'TRIR / 200.000 giờ', 'LTIR ' + fmt(d.ltir) + ' · ' + (d.hours || 0).toLocaleString('vi-VN') + ' giờ YTD')
      + stat(d.ptw.open, 'PTW đang mở', d.ptw.overdue + ' quá hạn (' + (d.ptw.rate * 100).toFixed(1) + '% — ngưỡng 5%)', d.ptw.aboveThreshold ? 'alert' : '')
      + '</div>'
      + '<div class="grid g4">'
      + stat(d.ncr.overdue, 'NCR quá hạn', d.ncr.open + ' NCR đang mở · ' + d.ncr.majorOpen + ' Major mở', d.ncr.overdue ? 'alert' : '')
      + stat(d.criticalControls['Mất hiệu lực'] || 0, 'CC mất hiệu lực', (d.criticalControls['Suy giảm'] || 0) + ' suy giảm · ' + (d.criticalControls['Có hiệu lực'] || 0) + ' có hiệu lực', (d.criticalControls['Mất hiệu lực'] || 0) ? 'alert' : 'good')
      + stat(d.stopWorksOpen.length, 'Stop Work đang dừng', d.stopWorksOpen.join(', ') || 'Không có', d.stopWorksOpen.length ? 'alert' : 'good')
      + stat(d.scorecards.graded + '/' + (d.scorecards.graded + d.scorecards.notGraded), 'Hợp đồng đã có hạng', d.scorecards.notGraded + ' chờ tính lại (≥2 nhóm N/A)', '')
      + '</div>'
      + '<div class="panel"><h3>Cảnh báo đang mở (' + d.alerts.length + ')</h3><ul>'
      + d.alerts.map(function (a) { return '<li>' + esc(a.message || a.code) + '</li>'; }).join('') + '</ul></div>'
      + noteHtml('Số liệu tính lại từ state hiện tại (snapshot ' + esc(nowStr()) + '). Fixture nhỏ: 118 lao động mẫu / 370 WorkHoursRecord, samplingWeight đại diện ~4,8 triệu giờ — chỉ đủ kiểm thử công thức, KHÔNG dùng để chứng minh dashboard.');
  }

  function stepReadiness() {
    var st = S();
    var byStatus = {};
    (st.gates || []).forEach(function (g) { var k = g.status || '—'; byStatus[k] = (byStatus[k] || 0) + 1; });
    var gatesEPC02 = (st.gates || []).filter(function (g) { return g.contractId === 'HĐ-EPC-02-2026'; })
      .sort(function (a, b) { return String(a.gateCode).localeCompare(String(b.gateCode)); });
    var pq = st.prequalifications || [];
    var pqOk = pq.filter(function (p) { return /dat|du dieu kien/i.test(norm(p.status || '')); }).length;
    var eas = st.executionAuthorizations || [];
    return '<div class="grid g3">'
      + stat((st.gates || []).length, 'Gate đã đánh giá', '46 hợp đồng × 8 gate G0–G7 = 368')
      + stat(pqOk + '/' + pq.length, 'Tiền kiểm đạt', 'Tiền kiểm hết hạn chặn mời thầu mới (Q-KT7)')
      + stat(eas.length, 'Execution Authorization đã cấp', 'WorkPlan tạo được ngay cả khi gate chưa đạt (RR-01)')
      + '</div>'
      + '<div class="panel"><h3>Gate theo trạng thái (toàn dự án — tính từ state)</h3><p>'
      + Object.keys(byStatus).map(function (k) { return esc(k) + ': <b>' + byStatus[k] + '</b>'; }).join(' · ')
      + '</p></div>'
      + '<div class="panel"><h3>HĐ-EPC-02-2026 — Stage-Gate G0–G7 (mỗi gate độc lập)</h3><div class="table-wrap"><table><thead><tr><th>Gate</th><th>Trạng thái</th></tr></thead><tbody>'
      + gatesEPC02.map(function (g) { return '<tr><td><b>' + esc(g.gateCode) + '</b></td><td>' + chip(g.status) + '</td></tr>'; }).join('')
      + '</tbody></table></div>'
      + noteHtml('G3 “Đạt có điều kiện” — chỉ A1 mới quyết cho phép làm việc có điều kiện (Q3 P-A sửa đổi). Lập kế hoạch ≠ cho phép bắt đầu: gói việc, SWMS, lịch nhân sự được lập ngay từ khi trao thầu; công việc chỉ bắt đầu khi G7 đạt.')
      + '</div>';
  }

  function stepField() {
    var d = dash();
    var st = S();
    var ptwOpen = (st.ptw || []).filter(function (p) { return ['da cap', 'dang thuc hien', 'qua han'].indexOf(norm(p.status)) >= 0; });
    var byZone = {};
    ptwOpen.forEach(function (p) { var z = p.zone || '—'; byZone[z] = (byZone[z] || 0) + 1; });
    var freq = { label: '—', days: null };
    try { var f = CCC.Rules.verificationFrequency('CC-10', st); if (f) freq = f; } catch (e) {}
    return '<div class="grid g4">'
      + stat(d.ptw.open, 'PTW đang mở', d.ptw.overdue + ' quá hạn — xem danh sách dưới', d.ptw.aboveThreshold ? 'alert' : '')
      + stat(d.criticalControls['Có hiệu lực'] || 0, 'CC có hiệu lực', (d.criticalControls['Suy giảm'] || 0) + ' suy giảm · ' + (d.criticalControls['Mất hiệu lực'] || 0) + ' mất hiệu lực')
      + stat((st.verificationChecks || []).length, 'Mục kiểm chứng trong seed', (st.verificationChecks || []).filter(function (v) { return /da hoan thanh/.test(norm(v.status)); }).length + ' đã hoàn thành')
      + stat(freq.days !== null ? freq.days + ' ngày' : '—', 'Tần suất xác minh máy đo khí', esc(freq.label || '') + ' (RR-04: theo loại, không áp chung 30 ngày)')
      + '</div>'
      + '<div class="panel"><h3>PTW quá hạn (' + d.ptw.overdue + ') — tính theo thời gian thực (expiry &lt; now)</h3><p>'
      + d.ptw.overdueIds.map(function (id) { return '<code>' + esc(id) + '</code>'; }).join(' · ')
      + '</p>' + noteHtml('PTW-1042: expiry đã qua nhưng status vẫn “Đang thực hiện” — đếm theo status chỉ ra 7, đếm theo thời gian thực ra 8.')
      + '</div>'
      + '<div class="panel"><h3>SIMOPS — suy ra từ PTW đang mở</h3><p>PTW đang mở theo khu vực: '
      + Object.keys(byZone).sort().map(function (z) { return esc(z) + ': <b>' + byZone[z] + '</b>'; }).join(' · ')
      + '.</p>' + noteHtml('Suy ra từ dữ liệu đang mở — chưa có ma trận SIMOPS đầy đủ trong seed (xem BACKLOG.md). Đối chiếu xung đột trước khi cấp phép mới: kiểm tra thủ công theo khu vực trong demo.')
      + '</div>';
  }

  function stepDetect() {
    var cc10 = findCC('CC-10'), cc07 = findCC('CC-07'), cc03 = findCC('CC-03');
    var sw = findSW('SW-014');
    var sub = P.sub;
    var rows = [];
    // Mỗi bước phát hiện bấm để hiện — nội dung lấy từ state hiện tại.
    rows.push({ n: 1, title: 'Kiểm tra lấy mẫu 10/12 — máy đo khí Z3',
      body: cc10
        ? 'Kiểm tra lấy mẫu phát hiện: ' + esc(cc10.evidence || '1 máy đo khí hết hạn hiệu chuẩn 02/12.') + ' Xác minh lần cuối ' + esc(cc10.lastVerified || '—') + ' bởi ' + esc(cc10.verifiedBy || '—') + '.'
        : 'Không tìm thấy CC-10 trong state.' });
    rows.push({ n: 2, title: 'Kết luận: CC-10 MẤT HIỆU LỰC',
      body: cc10
        ? 'Trạng thái hiện tại: ' + chip(cc10.status) + ' Phạm vi ảnh hưởng: ' + esc(cc10.affectedScope || '—') + '. Máy hết hạn hiệu chuẩn = không chứng minh được chức năng → Mất hiệu lực (V1.1 P0-05, file 09 §3.5).'
        : '—' });
    rows.push({ n: 3, title: 'Đối chiếu toàn cảnh — không chỉ 1 kiểm soát',
      body: 'CC-07 (LOTO điện tạm Z2): ' + (cc07 ? chip(cc07.status) : '—') + ' · Lệnh dừng liên quan: ' + (sw ? '<b>' + esc(sw.id) + '</b> ' + chip(sw.status) : '—')
        + ' · CC-03 (chống rơi Z3): ' + (cc03 ? chip(cc03.status) + ' — suy giảm tối đa 7 ngày, có biện pháp bù trừ' : '—')
        + '. Hai kiểm soát mất hiệu lực ở hai khu vực khác nhau (Z2 điện tạm, Z3 hàn cắt) — xử lý riêng từng phạm vi, không gộp một lệnh dừng chung.' });
    var html = '<div class="panel"><h3>CC-10 — ' + esc(cc10 ? (cc10.name || '') : '') + '</h3>'
      + '<dl class="kv"><dt>Nhà thầu / khu vực</dt><dd>' + esc(cc10 ? (cc10.contractorId || '') : '—') + ' · ' + esc(cc10 ? (cc10.zone || '') : '—') + '</dd>'
      + '<dt>Trạng thái hiện tại</dt><dd>' + (cc10 ? chip(cc10.status) : '—') + '</dd>'
      + '<dt>Xác minh lần cuối</dt><dd>' + esc(cc10 ? (cc10.lastVerified || '—') : '—') + ' · bởi ' + esc(cc10 ? (cc10.verifiedBy || '—') : '—') + '</dd></dl></div>';
    if (cc10 && norm(cc10.status) === 'co hieu luc') {
      html += '<div class="callout green"><p><b>CC-10 đã được khôi phục về Có hiệu lực trong phiên này.</b> Muốn diễn lại kịch bản phát hiện từ đầu, bấm “Bắt đầu từ dữ liệu gốc” để reset về seed.</p></div>';
    }
    html += '<ol class="timeline present-steps">';
    rows.forEach(function (r, i) {
      var shown = i < sub;
      html += '<li><span class="dot ' + (shown ? 'red' : '') + '"></span><div><b>Bước phát hiện ' + r.n + ': ' + esc(r.title) + '</b>'
        + (shown ? '<div class="muted">' + r.body + '</div>' : '<div class="muted small">— chưa mở —</div>') + '</div></li>';
    });
    html += '</ol>';
    html += '<div class="present-actions"><button type="button" class="btn btn-amber" id="btnDetectNext"'
      + (sub >= rows.length ? ' disabled' : '') + '>'
      + (sub === 0 ? '▶ Bắt đầu phát hiện (bước 1)' : (sub < rows.length ? '▶ Bước phát hiện tiếp theo (' + (sub + 1) + '/' + rows.length + ')' : 'Đã mở hết các bước phát hiện')) + '</button> '
      + '<button type="button" class="btn" id="btnDetectAgain"' + (sub === 0 ? ' disabled' : '') + '>↺ Chạy lại phát hiện</button></div>';
    if (sub >= rows.length) {
      html += '<div class="callout"><p><b>Kết luận để nói trước hội đồng:</b> phát hiện bằng kiểm tra lấy mẫu, không chờ sự cố; dừng đúng phạm vi (hàn cắt Z3), không dừng cả dự án; và luôn đối chiếu toàn cảnh trước khi quyết.</p></div>';
    }
    return html;
  }

  function stepStopWork() {
    var sw = findSW('SW-014');
    var cc07 = findCC('CC-07'), cc10 = findCC('CC-10');
    var ncr = findNCR('NCR-118');
    var st = S();
    var del = (st.delegations || []).find(function (d) { return d.stopWorkId === 'SW-014' && norm(d.status) === 'co hieu luc'; });
    var html = '<div class="panel"><h3>SW-014 — tình trạng hiện tại (tính lại từ state)</h3>'
      + '<dl class="kv"><dt>Lệnh dừng</dt><dd><b>' + esc(sw ? sw.id : 'SW-014') + '</b> ' + (sw ? chip(sw.status) : '') + ' · ' + esc(sw ? (sw.reason || '') : '') + '</dd>'
      + '<dt>Nhà thầu / khu vực</dt><dd>' + esc(sw ? (sw.contractor || '') : '—') + ' · ' + esc(sw ? (sw.zone || '') : '—') + ' · do ' + esc(sw ? (sw.issuedBy || '') : '—') + ' ban hành ' + esc(sw ? (sw.issuedAt || '') : '') + '</dd>'
      + '<dt>CC liên quan</dt><dd>' + (cc07 ? '<b>CC-07</b> ' + chip(cc07.status) : '—') + ' · NCR liên quan: ' + (ncr ? '<b>NCR-118</b> ' + chip(ncr.status) + ' · hạn ' + esc(ncr.remediationDueDate || ncr.dueDate || '—') : '—') + '</dd>'
      + '<dt>Ủy quyền gỡ</dt><dd>' + (del ? 'DEL-001: A1 ủy quyền cho <b>A2</b> gỡ riêng SW-014, hiệu lực tới ' + esc(del.validUntil || '') + ' (bằng văn bản, mô phỏng).' : 'Không có ủy quyền gỡ đang hiệu lực.') + '</dd>'
      + '<dt>Vai trò mô phỏng</dt><dd><b>' + esc(role()) + '</b> — đổi ở thanh trên cùng nếu cần diễn vai khác.</dd></dl></div>';
    html += '<div class="panel"><h3>Giao nhiệm vụ khắc phục (từ dữ liệu seed)</h3><div class="table-wrap"><table><thead><tr><th>Việc</th><th>Người phụ trách</th><th>Hạn</th><th>Backup / ghi chú</th></tr></thead><tbody>'
      + '<tr><td>Khắc phục LOTO điện tạm Z2 (NCR-118)</td><td>EPC-02 · ghi nhận bởi A6</td><td>' + esc(ncr ? (ncr.remediationDueDate || ncr.dueDate || '—') : '—') + '</td><td>B1 trưởng khu Z2 theo dõi; B2 backup khu vực khi B1 vắng</td></tr>'
      + '<tr><td>Xác minh lại CC-07 (LOTO)</td><td>' + esc(cc07 ? (cc07.verifiedBy || 'B1') : 'B1') + ' xác minh lần cuối ' + esc(cc07 ? (cc07.lastVerified || '—') : '—') + '</td><td>Tần suất LOTO 14 ngày (RR-04)</td><td>Khôi phục CC cần verifiedBy + bằng chứng (Rules.restoreCriticalControl)</td></tr>'
      + '<tr><td>Xác minh lại CC-10 (máy đo khí Z3)</td><td>B2 (xác minh lần cuối ' + esc(cc10 ? (cc10.lastVerified || '—') : '—') + ')</td><td>Tần suất khí 7 ngày (RR-04)</td><td>Hiệu chuẩn lại máy đo khí hết hạn 02/12 — phạm vi hàn cắt Z3</td></tr>'
      + '</tbody></table></div>'
      + noteHtml('Người phụ trách + hạn lấy từ NCR-118 / CC-07 / CC-10 trong seed; backup theo cơ cấu V4-A (B1 là phó cho A2, B2 trưởng khu Z3). Không bịa tên người ngoài seed.')
      + '</div>';
    html += '<div class="panel"><h3>Mô phỏng quyết định — chạy CCC.Rules thật</h3>'
      + '<div class="present-actions">'
      + '<button type="button" class="btn" data-act="block-night">1 · B1 ca đêm thử gỡ SW-014</button> '
      + '<button type="button" class="btn" data-act="try-lift">2 · A1 thử gỡ (kiểm tra xác minh)</button> '
      + '<button type="button" class="btn btn-amber" data-act="restore-cc07">3 · Khôi phục CC-07 (xác minh lại)</button> '
      + '<button type="button" class="btn btn-amber" data-act="lift-flow">4 · Chạy 4 bước gỡ Stop Work</button>'
      + '</div>'
      + '<p class="progress-note">Thứ tự đúng: (3) khôi phục CC-07 trước, rồi (4) mới gỡ được. (1) và (2) là hai cách bị chặn để diễn cho hội đồng thấy luật chặn ở đâu. Bước (4) cần SWMS đã phê duyệt (SWMS-EPC02-118, mô phỏng) và vai trò A1 — hoặc A2 theo ủy quyền DEL-001.</p>'
      + '<div id="presentLog">' + logHtml() + '</div></div>';
    html += '<div class="callout"><p><b>Điểm mấu chốt để nói:</b> khôi phục CC <b>không tự gỡ</b> bất kỳ lệnh dừng nào — sau khi CC-07 về Có hiệu lực, SW-014 vẫn Đang dừng cho tới khi người có thẩm quyền gỡ riêng; và CC-10 (Z3) vẫn Mất hiệu lực, không bị “kéo theo”.</p></div>';
    return html;
  }
  function logHtml() {
    if (!P.log.length) return '<p class="muted small">Chưa có hành động mô phỏng nào trong bước này.</p>';
    return '<ul class="timeline">' + P.log.map(function (e) {
      return '<li><span class="dot ' + (e.ok ? 'green' : 'red') + '"></span><div><b>' + esc(e.title) + '</b><div class="muted small">' + esc(e.msg) + '</div></div></li>';
    }).join('') + '</ul>';
  }
  function pushLog(ok, title, msg) {
    P.log.push({ ok: !!ok, title: title, msg: msg });
    save();
    render();
  }

  function stepScorecard() {
    var orig = null;
    try { orig = sc('HĐ-EPC-02-2026', CCC.Seed.baseSeed()); } catch (e) {}
    var cur = sc('HĐ-EPC-02-2026');
    function cardHtml(label, s) {
      if (!s || s.error) return '<div class="panel"><h3>' + esc(label) + '</h3><p class="muted">Không tính được scorecard.</p></div>';
      var pr = s.performanceRating || {};
      var groups = pr.groups || {};
      var rows = Object.keys(groups).map(function (k) {
        var g = groups[k];
        return '<tr><td>' + esc(g.label || k) + ' (' + g.weight + '%)</td><td>' + (g.pct !== null && g.pct !== undefined ? g.pct + '%' : 'N/A') + '</td><td>' + (g.band || '—') + '</td><td>' + (g.bandScore !== null && g.bandScore !== undefined ? g.bandScore + 'đ' : 'N/A') + '</td><td>' + (g.contribution !== null && g.contribution !== undefined ? g.contribution : '—') + '</td></tr>';
      }).join('');
      return '<div class="panel"><h3>' + esc(label) + '</h3>'
        + '<div class="grid g4">'
        + stat(pr.score !== null && pr.score !== undefined ? pr.score : '—', 'Performance Rating', 'Hạng ' + (pr.grade || '—') + (pr.status === 'insufficient-data' ? ' · không công bố (≥2 nhóm N/A)' : ''), pr.grade === 'A' ? 'good' : (pr.grade === 'C' ? 'warn' : ''))
        + stat((s.criticalControlStatus && s.criticalControlStatus.effective) || 0, 'CC có hiệu lực', (s.criticalControlStatus && s.criticalControlStatus.summary) || '')
        + stat((s.operatingEligibility && s.operatingEligibility.status) || '—', 'Operating Eligibility', (s.operatingEligibility && s.operatingEligibility.reason) || '')
        + stat((s.contractualStatus && s.contractualStatus.status) || '—', 'Contractual Status', (s.contractualStatus && s.contractualStatus.note) || '')
        + '</div>'
        + '<div class="table-wrap"><table><thead><tr><th>Nhóm</th><th>%</th><th>Band</th><th>Điểm band</th><th>Đóng góp</th></tr></thead><tbody>' + rows + '</tbody></table></div>'
        + '<p class="progress-note">TRIR ' + fmt(s.trir) + ' · LTIR ' + fmt(s.ltir) + ' · ' + fmt(s.hours) + ' giờ — hiển thị riêng, KHÔNG chấm vào hạng (§3.6). Trọng số 30/25/15/15/15 là DEMO PARAMETER (quyết định (b)).</p></div>';
    }
    var delta = '';
    if (orig && cur && orig.performanceRating && cur.performanceRating
        && orig.performanceRating.score !== cur.performanceRating.score) {
      delta = '<div class="callout green"><p><b>Thay đổi sau bước 5 (tính lại thật):</b> EPC-02 từ <b>' + orig.performanceRating.score + ' hạng ' + orig.performanceRating.grade + '</b> (lúc mở đầu) lên <b>' + cur.performanceRating.score + ' hạng ' + cur.performanceRating.grade + '</b> — vì nhóm Critical Control (30%) từ 0đ (có CC mất hiệu lực) lên 100đ sau khi CC-07 được khôi phục. Đây là minh chứng sống: 1 kiểm soát mất hiệu lực kéo cả hạng xuống.</p></div>';
    } else if (orig && cur) {
      delta = '<div class="callout"><p><b>Chưa thay đổi so với lúc mở đầu:</b> EPC-02 vẫn <b>' + cur.performanceRating.score + ' hạng ' + cur.performanceRating.grade + '</b>. Muốn thấy điểm nhảy lên, quay lại bước 5 và chạy “Khôi phục CC-07”, rồi quay lại đây — scorecard tính lại ngay.</p></div>';
    }
    var d = dash();
    return delta
      + cardHtml('HĐ-EPC-02-2026 — hiện tại (tính lại từ state)', cur)
      + cardHtml('HĐ-EPC-02-2026 — lúc mở đầu (seed gốc, để đối chiếu)', orig)
      + '<div class="panel"><h3>Toàn dự án</h3><p>Đã có hạng: <b>' + (d ? d.scorecards.graded : '—') + '</b> hợp đồng · Chờ tính lại: <b>' + (d ? d.scorecards.notGraded : '—') + '</b> (≥2 nhóm N/A — fixture mỏng, chỉ EPC-02 đủ dữ liệu 5/5 nhóm). Phân bố hạng: '
      + (d ? Object.keys(d.scorecards.gradeCounts).map(function (g) { return g + ': ' + d.scorecards.gradeCounts[g]; }).join(' · ') : '—') + '.</p>'
      + noteHtml('Xu hướng theo tháng: seed không có dữ liệu theo kỳ nên KHÔNG bịa trend — xem ghi chú trong view Đánh giá. Hạng lấy trực tiếp từ KPI.scorecard theo band V1.1 (A ≥90 · B ≥75 · C ≥60 · D <60).')
      + '</div>';
  }

  function stepTeam() {
    var st = S();
    var team = st.hsseTeam || [];
    var inHouse = team.filter(function (m) { return m.code !== 'SEC'; });
    var sec = team.find(function (m) { return m.code === 'SEC'; });
    return '<div class="panel"><h3>Cơ cấu 12 người V4-A (+ SEC ngoài biên chế)</h3><div class="table-wrap"><table><thead><tr><th>Mã</th><th>Vai trò</th><th>Người phụ trách</th><th>Backup / báo cáo</th></tr></thead><tbody>'
      + team.map(function (m) {
          return '<tr><td><b>' + esc(m.code) + '</b></td><td>' + esc(m.role || '') + '</td><td>' + esc(m.name || '—') + '</td><td>' + esc(m.backup ? ('Backup: ' + m.backup) : (m.deputyFor ? ('Phó cho ' + m.deputyFor) : (m.reportsTo ? ('Báo cáo ' + m.reportsTo) : '—'))) + '</td></tr>';
        }).join('') + '</tbody></table></div>'
      + noteHtml('Tên thật duy nhất là A1 (Nguyễn Bá Thắng — ứng viên Trưởng ban); các tên còn lại là GIẢ ĐỊNH trong seed. SEC ngoài 12 người, do BQLDA bố trí, báo cáo trực tiếp A1.')
      + '</div>'
      + '<div class="panel"><h3>Workload — B1/B2/B3/A10 (file 12, V1.1)</h3>' + workloadTable() + '</div>'
      + '<div class="panel"><h3>Phương án dự phòng (standby)</h3><ul>'
      + '<li><b>1 người hiện trường nghỉ phép:</b> nhu cầu 95,25h / năng lực còn 64h → <b>141%</b> (trước công cụ 148,8%) — vẫn quá tải; 2 khu còn lại gánh thêm, dời việc không trọng yếu.</li>'
      + '<li><b>1 nghỉ + 1 xử lý sự cố:</b> nhu cầu 95,25h / năng lực còn 32h → <b>282%</b> — vỡ; kích hoạt hỗ trợ từ A2 + dời toàn bộ việc trọng yếu có thể dời.</li>'
      + '<li><b>2 khu cùng việc trọng yếu</b> (cẩu lớn Z2 + thử áp Z3): đủ 96h nhưng không đủ người chứng kiến cho cả hai → <b>dời 1 việc</b>, không làm “mù”.</li>'
      + '<li><b>A3 GĐ3 PSSR cao điểm:</b> ~34h → 106%; sau công cụ ~31,5h → 98% — vẫn sát trần; 3 gói PSSR/tuần thay vì 2 là vượt lên 117%.</li>'
      + '<li><b>A10 ở 100 giao dịch/tuần</b> (mô hình §7.4, p=0,90): 27,67h → 86% — trong dải cảnh báo sớm Q14 (27,2–28,8h); tỉ lệ hồ sơ lỗi ~37% là A10 lại quá tải — chất lượng dữ liệu EPC mới là biến quyết định.</li>'
      + '</ul>' + noteHtml('Stress test theo file 12 §5 (ASSUMPTION từ v4-review). Backup: A2 ↔ B1 (B1 là phó cho A2); SEC báo cáo A1. Toàn Ban 12 người: baseline 321,5h → sau công cụ 275,75h (tiết kiệm 45,75h/tuần, 14,2% — ASSUMPTION, đo lại sau 3 tháng).')
      + '</div>';
  }

  var RENDERERS = [stepOverview, stepReadiness, stepField, stepDetect, stepStopWork, stepScorecard, stepTeam];

  /* ---------------- khung overlay ---------------- */
  function render() {
    if (!overlay) return;
    var st = S();
    var step = STEPS[P.step];
    var inner = overlay.querySelector('.present-inner');
    if (!inner) return;
    inner.innerHTML =
      '<div class="present-top">'
      + '<div><div class="present-kicker">INTERVIEW PRESENTATION MODE · DEMO — DỮ LIỆU GIẢ ĐỊNH</div>'
      + '<h2>Bước ' + (P.step + 1) + '/7 — ' + esc(step.title) + '</h2></div>'
      + '<div class="present-top-actions">'
      + '<button type="button" class="btn btn-sm" id="btnPresentResetSeed" title="Reset về seed gốc và quay lại bước 1">↺ Bắt đầu từ dữ liệu gốc</button> '
      + '<button type="button" class="btn btn-sm" id="btnPresentRestore" title="Reset về seed gốc, giữ nguyên bước hiện tại">Khôi phục dữ liệu demo</button> '
      + '<button type="button" class="btn btn-sm btn-danger" id="btnPresentEnd">✕ Kết thúc trình diễn</button>'
      + '</div></div>'
      + '<div class="present-progress" role="progressbar" aria-valuenow="' + (P.step + 1) + '" aria-valuemin="1" aria-valuemax="7">'
      + STEPS.map(function (s, i) {
          return '<button type="button" class="present-dot' + (i === P.step ? ' active' : '') + (i < P.step ? ' done' : '') + '" data-step="' + i + '" title="Bước ' + (i + 1) + ': ' + esc(s.title) + '">' + (i + 1) + '</button>';
        }).join('<span class="present-line"></span>')
      + '</div>'
      + '<div class="present-steps-label">' + STEPS.map(function (s, i) { return '<span class="' + (i === P.step ? 'on' : '') + '">' + esc(s.title) + '</span>'; }).join('') + '</div>'
      + sayBox(step.say)
      + '<div class="present-body">' + RENDERERS[P.step]() + '</div>'
      + '<div class="present-nav">'
      + '<button type="button" class="btn" id="btnPresentPrev"' + (P.step === 0 ? ' disabled' : '') + '>← Trước</button>'
      + '<span class="muted small">Vai trò mô phỏng: <b>' + esc(role()) + '</b> · Snapshot ' + esc(nowStr()) + ' · Mọi số liệu tính lại từ state — bấm “Khôi phục dữ liệu demo” để diễn lại.</span>'
      + '<button type="button" class="btn btn-amber" id="btnPresentNext">' + (P.step === STEPS.length - 1 ? 'Kết thúc trình diễn ✓' : 'Sau →') + '</button>'
      + '</div>';
    bind(inner);
    overlay.scrollTop = 0;
  }

  function bind(inner) {
    function on(id, fn) { var el = inner.querySelector('#' + id); if (el) el.addEventListener('click', fn); }
    on('btnPresentPrev', function () { if (P.step > 0) { P.step--; P.sub = 0; render(); } });
    on('btnPresentNext', function () {
      if (P.step === STEPS.length - 1) { end(); return; }
      P.step++; P.sub = 0; render();
    });
    on('btnPresentEnd', function () { end(); });
    on('btnPresentResetSeed', function () {
      try { if (CCC.Store && CCC.Store.reset) CCC.Store.reset(); } catch (e) {}
      P.step = 0; P.sub = 0; P.log = [];
      render();
    });
    on('btnPresentRestore', function () {
      try { if (CCC.Store && CCC.Store.reset) CCC.Store.reset(); } catch (e) {}
      P.log = [];
      render();
    });
    inner.querySelectorAll('.present-dot').forEach(function (d) {
      d.addEventListener('click', function () { P.step = parseInt(d.getAttribute('data-step'), 10) || 0; P.sub = 0; render(); });
    });
    // Bước 4: phát hiện từng bước.
    on('btnDetectNext', function () { P.sub = Math.min(P.sub + 1, 3); render(); });
    on('btnDetectAgain', function () { P.sub = 0; render(); });
    // Bước 5: mô phỏng quyết định qua Rules thật.
    inner.querySelectorAll('[data-act]').forEach(function (b) {
      b.addEventListener('click', function () { doAction(b.getAttribute('data-act')); });
    });
  }

  function doAction(act) {
    var st = S();
    if (!st) return;
    var r;
    if (act === 'block-night') {
      r = CCC.Rules.canLiftStopWork(st, 'B1', 'SW-014', { shift: 'night', now: nowStr() });
      pushLog(r.ok, 'B1 ca đêm thử gỡ SW-014', r.ok ? ('Được phép (không như kỳ vọng): ' + r.reason) : ('BỊ CHẶN [' + (r.code || '') + ']: ' + r.reason));
    } else if (act === 'try-lift') {
      r = CCC.Rules.canLiftStopWork(st, 'A1', 'SW-014', { now: nowStr() });
      pushLog(r.ok, 'A1 thử gỡ SW-014 (kiểm tra xác minh)', r.ok ? ('Đủ điều kiện gỡ: ' + r.reason) : ('BỊ CHẶN [' + (r.code || '') + ']: ' + r.reason));
    } else if (act === 'restore-cc07') {
      r = CCC.Rules.restoreCriticalControl(st, 'CC-07', { verifiedBy: role(), evidence: EVIDENCE_CC07, note: 'Xác minh lại sau khắc phục LOTO — mô phỏng trong trình diễn.', now: nowStr() });
      if (r.ok && r.changed) {
        try { CCC.Store.log('critical-control-restored', 'CC-07 khôi phục trong trình diễn (bằng chứng ' + EVIDENCE_CC07 + ').'); } catch (e) {}
        save();
      }
      pushLog(r.ok, 'Khôi phục CC-07 (xác minh lại, bằng chứng ' + EVIDENCE_CC07 + ')',
        r.ok ? (r.reason + ' SW-014 vẫn Đang dừng — không có lệnh dừng nào tự gỡ. CC-10 vẫn Mất hiệu lực.')
             : ('BỊ CHẶN [' + (r.code || '') + ']: ' + r.reason));
    } else if (act === 'lift-flow') {
      var curRole = role();
      r = CCC.Rules.liftStopWorkFlow(st, curRole, 'SW-014', { swmsApproved: true, swmsId: 'SWMS-EPC02-118', now: nowStr() });
      if (r.ok) { try { CCC.Store.log('stopwork-lifted', 'SW-014 gỡ trong trình diễn — 4 bước hoàn thành.'); } catch (e) {} save(); }
      var detail = r.ok ? r.reason : ('BỊ CHẶN [' + (r.code || '') + ']: ' + r.reason
        + (r.steps ? ' — đã qua: ' + r.steps.filter(function (s) { return s.ok; }).map(function (s) { return 'bước ' + s.step; }).join(', ') : ''));
      if (!r.ok && (r.code === 'ROLE_NOT_AUTHORIZED' || r.code === 'DELEGATION_REQUIRED')) {
        detail += ' Diễn tiếp: đổi vai trò mô phỏng sang A1 (thanh trên cùng) rồi bấm lại — hoặc dùng A2 theo ủy quyền DEL-001.';
      }
      pushLog(r.ok, 'Chạy 4 bước gỡ SW-014 (vai trò ' + curRole + ', SWMS đã duyệt)', detail);
    }
  }

  function start(el) {
    if (overlay) { render(); return; }
    overlay = document.createElement('div');
    overlay.className = 'present-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-label', 'Interview Presentation Mode — Contractor Command Center');
    overlay.innerHTML = '<div class="present-inner"></div>';
    document.body.appendChild(overlay);
    document.body.classList.add('present-open');
    keyHandler = function (e) {
      if (!overlay) return;
      if (e.key === 'ArrowRight') { var n = document.getElementById('btnPresentNext'); if (n) n.click(); }
      else if (e.key === 'ArrowLeft') { var p = document.getElementById('btnPresentPrev'); if (p) p.click(); }
      else if (e.key === 'Escape') { end(); }
    };
    document.addEventListener('keydown', keyHandler);
    hashHandler = function () {
      if (overlay && location.hash !== '#/present') end(true);
    };
    window.addEventListener('hashchange', hashHandler);
    render();
  }

  function end(silent) {
    if (!overlay) return;
    overlay.remove();
    overlay = null;
    document.body.classList.remove('present-open');
    if (keyHandler) { document.removeEventListener('keydown', keyHandler); keyHandler = null; }
    if (hashHandler) { window.removeEventListener('hashchange', hashHandler); hashHandler = null; }
    P.step = 0; P.sub = 0; P.log = [];
    if (!silent && location.hash === '#/present') location.hash = '#/my-work';
  }

  window.CCC = window.CCC || {};
  window.CCC.Present = {
    start: start, end: end,
    goTo: function (i) { P.step = Math.max(0, Math.min(STEPS.length - 1, i | 0)); P.sub = 0; render(); },
    stepCount: function () { return STEPS.length; },
    _state: function () { return { step: P.step, sub: P.sub, log: P.log.slice() }; }
  };
})();
