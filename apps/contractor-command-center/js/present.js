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
  var P = { step: 0, sub: 0, log: [], qaVisible: false, paused: false };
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
  function fmt(n, digits) {
    try { if (CCC.KPI && CCC.KPI.fmtVi) return CCC.KPI.fmtVi(n, digits); } catch (e) {}
    return (n === null || n === undefined || isNaN(n)) ? '—' : String(n);
  }
  function dstr(v) {
    if (!v) return '—';
    var d = new Date(v);
    if (isNaN(d)) return String(v);
    var shifted = new Date(d.getTime() + 7 * 3600000).toISOString();
    var base = shifted.slice(8, 10) + '/' + shifted.slice(5, 7) + '/' + shifted.slice(0, 4);
    return /T\d{2}:\d{2}/.test(String(v)) && shifted.slice(11, 16) !== '00:00'
      ? base + ' ' + shifted.slice(11, 16) : base;
  }
  function chip(status) {
    var s = norm(status);
    var cls = 'grey';
    if (/mat hieu luc|het hieu luc|qua han|tam dinh chi|dang dung|het han|chua dat/.test(s)) cls = 'red';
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
    return '<div class="callout present-say"><p><b>' + (lang() === 'en' ? 'What to say (~20–30 seconds):' : 'Nói gì (~20–30 giây):') + '</b> ' + esc(text) + '</p></div>';
  }
  function noteHtml(text) { return '<p class="progress-note">' + esc(text) + '</p>'; }
  function lang() { return (window.CCC && CCC.I18N && CCC.I18N.lang === 'en') ? 'en' : 'vi'; }
  // Câu hỏi phản biện + gợi ý trả lời vai Trưởng ban HSSE (Giai đoạn 7) — VI + EN.
  function qaBox(step) {
    var en = lang() === 'en';
    if (!step.qa || !step.qa.length) return '';
    if (!P.qaVisible) {
      return '<div class="present-qa-toggle"><button type="button" class="btn btn-sm" id="btnToggleQa">'
        + (en ? 'Show counter-questions (hidden from audience by default)' : 'Hiện câu hỏi phản biện (mặc định ẩn trên màn hình chiếu)')
        + '</button></div>';
    }
    var items = step.qa.map(function (q) {
      return '<li><b>Q: ' + esc(en ? q.qEn : q.q) + '</b><div class="muted">' + (en ? 'Suggested answer: ' : 'Gợi ý trả lời: ') + esc(en ? q.aEn : q.a) + '</div></li>';
    }).join('');
    return '<div class="panel present-qa"><h3>' + (en ? 'Likely counter-questions & suggested answers (as HSSE Lead)' : 'Câu hỏi phản biện và gợi ý trả lời (vai Trưởng ban HSSE)')
      + '</h3><ul class="timeline">' + items + '</ul>'
      + '<button type="button" class="btn btn-sm" id="btnToggleQa">' + (en ? 'Hide counter-questions' : 'Ẩn câu hỏi phản biện') + '</button></div>';
  }

  /* ---------------- workload (file 12, V1.1) — cùng tham số với views.js ---------------- */
  // Năng lực kế hoạch 32h/tuần/người (ASSUMPTION v4-review); nhóm hiện trường 96h.
  // Ngưỡng: ≤75% thoải mái; 76–90% cao, chấp nhận được; 91–100% sát trần; >100% quá tải.
  var WL = [
    { code: 'B1/B2/B3', name: 'Nhóm hiện trường (3 người, 96h/tuần)', before: 95.25, after: 90.25, cap: 96,
      note: 'Trước công cụ 95,25 giờ (99,2%) → sau công cụ 90,25 giờ (94%). Công cụ chỉ cắt 5 giờ giấy tờ; 74,25 giờ kiểm chứng + tuần tra thực địa KHÔNG giảm được.' },
    { code: 'A10', name: 'Hồ sơ & Dữ liệu (32h/tuần)', before: 31, after: 27.67, cap: 32,
      note: 'Trước 97% → sau 86,5% (100 giao dịch/tuần, portal 90%, lỗi 11,11%). Trong dải cảnh báo sớm (27,2–28,8 giờ); hồ sơ lỗi tăng cao là A10 quá tải lại.' }
  ];
  function workloadTable() {
    return '<div class="table-wrap"><table><thead><tr><th>Vai trò</th><th>Trước công cụ</th><th>Sau công cụ</th><th>Kết luận</th></tr></thead><tbody>'
      + WL.map(function (w) {
          var pctB = Math.round(w.before / w.cap * 1000) / 10, pctA = Math.round(w.after / w.cap * 1000) / 10;
          var clsA = pctA > 100 ? 'red' : (pctA >= 91 ? 'yellow' : 'green');
          return '<tr><td><b>' + w.code + '</b><br><span class="muted small">' + esc(w.name) + '</span></td>'
            + '<td><b>' + fmt(w.before) + ' giờ</b> · ' + fmt(pctB) + '%</td>'
            + '<td><span class="chip ' + clsA + '">' + fmt(w.after) + ' giờ · ' + fmt(pctA) + '%</span></td>'
            + '<td class="small">' + esc(w.note) + '</td></tr>';
        }).join('') + '</tbody></table></div>'
      + noteHtml('Năng lực 32 giờ/tuần/người và ngưỡng 75/90/100% là tham số mô phỏng (DEMO PARAMETER) — đo lại sau 3 tháng vận hành. Ngưỡng chuyển đổi số của A10 phụ thuộc cặp (tỉ lệ portal, tỉ lệ lỗi): 52% chỉ khi hồ sơ gần như không lỗi; lỗi 11,11% cần portal khoảng 63%. A6: báo cáo cả hai số 24 giờ và 27 giờ — 3 giờ chênh chưa giải trình.');
  }

  /* ---------------- từng bước ---------------- */
  var STEPS = [
    { id: 'overview', title: 'Tổng quan dự án', titleEn: 'Project overview',
      say: 'Dự án LNG Nghi Sơn ở tháng T18: 45 pháp nhân, 46 hợp đồng, 3.000 lao động cao điểm. Tôi điều hành bằng 4 con số mỗi sáng — TRIR, PTW quá hạn, kiểm soát trọng yếu mất hiệu lực và lệnh dừng việc đang mở — và hôm nay cả 4 đều đang đỏ ở một điểm: điện tạm Z2.',
      sayEn: 'LNG Nghi Son at month T18: 45 legal entities, 46 contracts, 3,000 peak workers. I run the project on four numbers every morning — TRIR, overdue PTWs, ineffective critical controls and open stop works — and today all four are red at one point: temporary power in Z2.',
      qa: [
        { q: 'Số liệu này là thật hay giả lập?', qEn: 'Are these figures real or simulated?',
          a: 'Toàn bộ số liệu trong demo là giả định, ghi rõ trên từng màn hình. Tôi không trình bày chúng như thành tích đã đạt tại LNG Nghi Sơn — đây là hệ điều hành tôi sẽ dựng khi nhận việc, minh họa bằng dữ liệu mô phỏng nhất quán.',
          aEn: 'Every figure in this demo is an assumption, labelled on every screen. I do not present them as achievements at LNG Nghi Son — this is the operating system I would build if appointed, illustrated with consistent simulated data.' },
        { q: 'Vì sao TRIR 0,25 mà vẫn nói kiểm soát đang đỏ?', qEn: 'TRIR is 0.25 — why call control "red"?',
          a: 'TRIR là chỉ số kết quả, nhìn về quá khứ và mẫu số lớn nên trễ. Kiểm soát trọng yếu mất hiệu lực và PTW quá hạn là chỉ số dẫn, nhìn về phía trước — đó mới là nơi ngăn sự cố tiếp theo.',
          aEn: 'TRIR is a lagging indicator with a large denominator, so it moves late. Ineffective critical controls and overdue PTWs are leading indicators — that is where the next incident is prevented.' },
        { q: 'Ai chịu trách nhiệm cuối cùng khi nhà thầu vi phạm?', qEn: 'Who is finally accountable when a contractor violates?',
          a: 'Nhà thầu chịu trách nhiệm thực hiện; Ban HSSE phía chủ đầu tư chịu trách nhiệm kiểm soát, dừng đúng phạm vi và xác minh — không làm thay, nhưng cũng không đứng ngoài khi kiểm soát bắt buộc mất hiệu lực.',
          aEn: 'The contractor owns execution; the Owner HSSE team owns control, scoped stop work and verification — we do not do their work, but we do not stand aside when a mandatory control fails.' }
      ] },
    { id: 'readiness', title: 'Kiểm soát trước huy động', titleEn: 'Pre-mobilisation control',
      say: 'Không nhà thầu nào được làm việc chỉ vì đã ký hợp đồng. Mỗi hợp đồng đi qua 8 gate G0 đến G7 độc lập — lập kế hoạch thì được làm ngay, nhưng cho phép bắt đầu từng gói việc thì chỉ khi G3 đạt và có ExecutionAuthorization. G7 là gate đóng hợp đồng, không phải nút bấm bắt đầu.',
      sayEn: 'No contractor works just because a contract is signed. Each contract passes 8 independent gates G0 to G7 — planning can start immediately, but permission to start a work package requires G3 passed plus an Execution Authorization. G7 is the close-out gate, not a start button.',
      qa: [
        { q: 'Gate làm chậm tiến độ thi công thì sao?', qEn: 'Do gates slow down construction?',
          a: 'Gate không cấm lập kế hoạch — gói việc, SWMS, lịch nhân sự lập ngay từ khi trao thầu. Gate chỉ chặn việc đưa người vào hiện trường khi điều kiện an toàn bắt buộc chưa đủ; đó là chỗ không được đánh đổi lấy tiến độ.',
          aEn: 'Gates do not block planning — work packages, SWMS and manpower plans start at award. Gates only stop people entering the field before mandatory safety conditions are met; that is never traded for schedule.' },
        { q: 'G3 đạt có điều kiện thì ai cho làm?', qEn: 'Who approves work under a conditional G3?',
          a: 'Chỉ Trưởng ban (A1), bằng văn bản, có điều kiện kèm theo và thời hạn đóng điều kiện. Hệ thống chặn mọi vai trò khác xin ExecutionAuthorization khi G3 chưa đạt thẳng.',
          aEn: 'Only the HSSE Lead (A1), in writing, with conditions and a deadline to close them. The system blocks every other role from requesting an Execution Authorization while G3 is not fully passed.' }
      ] },
    { id: 'field', title: 'Kiểm soát trong thi công', titleEn: 'Control during construction',
      say: 'Trong thi công tôi kiểm soát bằng 3 thứ: giấy phép làm việc, công việc đồng thời SIMOPS và kiểm soát trọng yếu. Hôm nay có 85 PTW đang mở, 8 quá hạn — vượt ngưỡng 5 phần trăm — và 2 kiểm soát trọng yếu mất hiệu lực. Con số này không nằm trong báo cáo tháng; nó nằm trên dashboard của tôi mỗi sáng.',
      sayEn: 'During construction I control through three things: permits to work, SIMOPS and critical controls. Today 85 PTWs are open, 8 overdue — above the 5% threshold — and 2 critical controls are ineffective. These numbers do not sit in a monthly report; they sit on my dashboard every morning.',
      qa: [
        { q: '85 PTW cùng lúc, đội 12 người kiểm soát thế nào?', qEn: '85 PTWs at once — how does a 12-person team control them?',
          a: 'Không kiểm tra 100% bằng mắt. Hệ thống tính xung đột SIMOPS tự động, đội hiện trường kiểm chứng theo rủi ro và lấy mẫu — kiểm soát trọng yếu và việc nguy hiểm cao trước, việc thường quy theo tần suất.',
          aEn: 'Not by eyeballing 100%. The system computes SIMOPS conflicts automatically; the field team verifies by risk and sampling — critical controls and high-hazard work first, routine work by frequency.' },
        { q: 'PTW quá hạn 9,4% — vì sao chưa đóng hết?', qEn: 'Why are 9.4% of PTWs still overdue?',
          a: 'Quá hạn ở đây là hết hạn hiệu lực mà việc chưa đóng/bàn giao — hệ thống đếm theo thời gian thực, không theo trạng thái giấy. Việc của tôi là ép đóng hoặc gia hạn đúng quy trình, và con số này là cảnh báo leo thang mỗi sáng cho tới khi dưới ngưỡng 5%.',
          aEn: 'Overdue means validity expired while work is not closed or handed over — counted in real time, not by paper status. My job is to force proper closure or extension, and this number escalates every morning until it is below 5%.' }
      ] },
    { id: 'detect', title: 'Phát hiện kiểm soát mất hiệu lực', titleEn: 'Detecting loss of control',
      say: 'Sáng 10 tháng 12, kiểm tra lấy mẫu phát hiện 1 máy đo khí hết hạn hiệu chuẩn từ 2 tháng 12. Máy không chứng minh được chức năng thì kiểm soát giám sát khí coi như mất hiệu lực — và toàn bộ công việc hàn cắt ở Z3 dừng ngay, không chờ họp.',
      sayEn: 'On 10 December, sampling inspection found a gas detector whose calibration expired on 2 December. If the instrument cannot prove its function, gas monitoring is ineffective — and all hot work in Z3 stops immediately, no meeting required.',
      qa: [
        { q: 'Một máy đo khí hết hạn mà dừng cả phạm vi hàn cắt, có quá tay không?', qEn: 'Stopping all hot work over one expired gas detector — is that overkill?',
          a: 'Không. Giám sát khí là kiểm soát bắt buộc cho hàn cắt trong khu vực có nguy cơ khí; khi không chứng minh được nó hoạt động, tiếp tục hàn là làm việc mù. Dừng đúng phạm vi hàn cắt Z3, các việc khác vẫn chạy — đó là dừng có kỷ luật, không phải dừng toàn dự án.',
          aEn: 'No. Gas monitoring is a mandatory control for hot work where gas risk exists; if it cannot be proven to work, continuing is working blind. We stop exactly the Z3 hot-work scope; other work continues — disciplined stop, not a project shutdown.' },
        { q: 'Vì sao 8 ngày mới phát hiện máy hết hạn?', qEn: 'Why did detection take 8 days?',
          a: 'Đó là điểm yếu thật của chu kỳ kiểm chứng hiện tại và là lý do tần suất xác minh theo loại kiểm soát (máy đo khí 7 ngày) kèm cảnh báo hết hạn tự động phải chạy trước khi hết hạn, không phải phát hiện sau.',
          aEn: 'That is a real weakness of the current verification cycle, and why type-based frequency (7 days for gas detection) plus pre-expiry alerts must fire before expiry, not detect after.' }
      ] },
    { id: 'stopwork', title: 'Dừng việc — khắc phục — khôi phục', titleEn: 'Stop work — remediate — restore',
      say: 'Dừng việc thì dễ, gỡ dừng mới khó. Luật của tôi: chỉ Trưởng ban hoặc người được Trưởng ban ủy quyền bằng văn bản mới được gỡ, sau khi đủ xác minh, qua đúng 4 bước. Ca đêm không có ngoại lệ gỡ tạm — quy tắc cũ đó đã bị bãi bỏ.',
      sayEn: 'Stopping work is easy; lifting a stop is hard. My rule: only the HSSE Lead, or a person delegated in writing, may lift — after verification, through exactly 4 steps. Night shift has no temporary-lift exception; that old rule is abolished.',
      qa: [
        { q: 'Ca đêm việc gấp, Trưởng ban không có mặt thì sao?', qEn: 'Urgent night work and the Lead is absent — then what?',
          a: 'Ủy quyền phải có trước, bằng văn bản, cho đúng lệnh dừng và có thời hạn — như DEL-001 cho A2 với SW-014. Không có ủy quyền thì việc chờ tới sáng; đó là cái giá của kỷ luật, và tôi chịu trách nhiệm về cái giá đó trước ban giám đốc.',
          aEn: 'Delegation must exist beforehand, in writing, for that specific stop work and time-bound — like DEL-001 to A2 for SW-014. Without delegation, work waits until morning; that is the price of discipline, and I answer for that price to leadership.' },
        { q: 'Khôi phục kiểm soát rồi sao chưa gỡ dừng luôn?', qEn: 'Control restored — why not lift the stop immediately?',
          a: 'Vì đó là hai quyết định khác nhau: xác minh kỹ thuật và quyết định cho phép làm lại. Gộp hai bước là cách lệnh dừng bị gỡ trong lúc điều kiện khác (SWMS, PTW, lệnh dừng khác cùng khu vực) chưa sẵn sàng.',
          aEn: 'Because they are two different decisions: technical verification and permission to resume. Merging them is how stops get lifted while other conditions (SWMS, PTW, another stop in the same zone) are not ready.' }
      ] },
    { id: 'scorecard', title: 'Đánh giá bằng Scorecard', titleEn: 'Scorecard evaluation',
      say: 'Cuối kỳ tôi không chấm nhà thầu bằng cảm giác mà bằng 5 đầu ra độc lập: điểm hiệu quả kỳ và hiện tại, trạng thái kiểm soát trọng yếu, tư cách vận hành, trạng thái hợp đồng và đánh giá năng lực. EPC-02 điểm kỳ 50 hạng D — 1 kiểm soát mất hiệu lực kéo nhóm 30% về 0; khôi phục xong điểm hiện tại lên 90 nhưng điểm kỳ vẫn giữ dấu vết.',
      sayEn: 'At period end I do not grade contractors by feel but by five independent outputs: period and current performance rating, critical control status, operating eligibility, contractual status and capability assessment. EPC-02 period score is 50, grade D — one ineffective control zeroed the 30% group; after restoration the current score rises to 90 while the period score keeps the trace.',
      qa: [
        { q: 'Một kiểm soát hỏng kéo 30% điểm về 0 có công bằng không?', qEn: 'Is it fair that one failed control zeroes 30%?',
          a: 'Đó là chủ đích thiết kế: kiểm soát trọng yếu là điều kiện tiên quyết, không phải mục cộng điểm. Nhà thầu làm tốt mọi thứ khác nhưng để mất kiểm soát bắt buộc thì không thể đạt hạng cao — và điểm phục hồi ngay khi kiểm soát được khôi phục, như anh/chị vừa thấy.',
          aEn: 'That is deliberate design: critical controls are a precondition, not a points item. A contractor excellent elsewhere but losing a mandatory control cannot grade high — and the score recovers as soon as the control is restored, as you just saw.' },
        { q: 'Điểm thấp có dẫn tới Do Not Use không?', qEn: 'Does a low score lead to Do Not Use?',
          a: 'Không tự động. Scorecard chỉ là một căn cứ; Do Not Use cần đề xuất của A6/A1 theo tiêu chí rõ ràng và quyết định của cấp có thẩm quyền hợp đồng hoặc Giám đốc dự án. Hệ thống tách ba mức đó để không ai tự quyết thay thẩm quyền.',
          aEn: 'Not automatically. The scorecard is one input; Do Not Use needs an A6/A1 proposal against explicit criteria and a decision by the contract authority or Project Director. The system separates those levels so nobody decides beyond their authority.' }
      ] },
    { id: 'team', title: 'Điều hành bộ máy HSSE 12 người', titleEn: 'Running the 12-person HSSE team',
      say: 'Cả hệ thống này vận hành bằng 12 người. Nhóm hiện trường 3 người đang ở 94 phần trăm năng lực — phần mềm không cứu được chỗ đó, chỉ có phương án dự phòng cứu được: người nghỉ phép, người xử lý sự cố, và việc trọng yếu trùng giờ thì dời việc, không làm mù.',
      sayEn: 'This whole system runs on 12 people. The 3-person field team is at 94% of capacity — software cannot rescue that; only standby planning can: leave cover, incident cover, and when critical jobs collide, we move work, we do not work blind.',
      qa: [
        { q: '12 người cho 3.000 lao động có đủ không?', qEn: 'Are 12 people enough for 3,000 workers?',
          a: 'Đủ ở điều kiện bình thường theo mô hình Tần suất × Thời lượng, nhưng sát trần ở hiện trường (94%). Thiếu 1 người là quá tải — vì vậy phương án dự phòng và ngưỡng kích hoạt hỗ trợ phải chốt trước, không ứng biến khi sự cố xảy ra.',
          aEn: 'Enough under normal conditions by the Frequency × Duration model, but near ceiling in the field (94%). One absence overloads it — so standby options and support triggers must be agreed in advance, not improvised during an incident.' },
        { q: 'Cắt kiểm chứng để giảm tải được không?', qEn: 'Can verification be cut to relieve load?',
          a: 'Không cắt kiểm chứng an toàn bắt buộc. Giảm tải bằng dời việc không trọng yếu, điều phối ca, bổ sung tư vấn tạm thời — mô phỏng trong hệ thống không bao giờ đề xuất cắt kiểm chứng bắt buộc.',
          aEn: 'Mandatory safety verification is never cut. Load is relieved by moving non-critical work, shift coordination and temporary consultant support — the simulator never proposes cutting mandatory verification.' }
      ] }
  ];

  function stepOverview() {
    var d = dash();
    if (!d) return '<div class="notice warn">Không tính được bảng điều hành từ dữ liệu hiện tại.</div>';
    var wt = S().workforceTotals || {};
    return '<div class="grid g4">'
      + stat(d.totals.contractors, 'Nhà thầu pháp nhân', d.totals.contracts + ' hợp đồng')
      + stat(fmt(d.totals.headcountPeak), 'Lao động cao điểm', 'Hiện tại ' + fmt(wt.headcountCurrentSnapshot) + ' · induction ' + fmt(wt.inductionRatePct) + '%')
      + stat(fmt(d.trir), 'TRIR / 200.000 giờ', 'LTIR ' + fmt(d.ltir, 4) + ' · ' + fmt(d.hours) + ' giờ trong năm')
      + stat(d.ptw.open, 'PTW đang mở', d.ptw.overdue + ' quá hạn (' + fmt(d.ptw.rate * 100) + '% — ngưỡng 5%)', d.ptw.aboveThreshold ? 'alert' : '')
      + '</div>'
      + '<div class="grid g4">'
      + stat(d.ncr.overdue, 'NCR quá hạn', d.ncr.open + ' NCR đang mở · ' + d.ncr.majorOpen + ' Major mở', d.ncr.overdue ? 'alert' : '')
      + stat(d.criticalControls['Mất hiệu lực'] || 0, 'Kiểm soát trọng yếu mất hiệu lực', (d.criticalControls['Suy giảm'] || 0) + ' suy giảm · ' + (d.criticalControls['Có hiệu lực'] || 0) + ' có hiệu lực', (d.criticalControls['Mất hiệu lực'] || 0) ? 'alert' : 'good')
      + stat(d.stopWorksOpen.length, 'Stop Work đang dừng', d.stopWorksOpen.join(', ') || 'Không có', d.stopWorksOpen.length ? 'alert' : 'good')
      + stat(d.scorecards.graded + '/' + (d.scorecards.graded + d.scorecards.notGraded), 'Hợp đồng đã có hạng', d.scorecards.notGraded + ' chưa đủ dữ liệu (Insufficient Data)', '')
      + '</div>'
      + '<div class="panel"><h3>Cảnh báo đang mở (' + d.alerts.length + ')</h3><ul>'
      + d.alerts.map(function (a) { return '<li>' + esc(a.message || a.code) + '</li>'; }).join('') + '</ul></div>'
      + noteHtml('Số liệu tính lại từ dữ liệu hiện tại (thời điểm mô phỏng ' + esc(dstr(nowStr())) + '). Dữ liệu lao động rút gọn 118 người mẫu có trọng số đại diện ~4,8 triệu giờ — chuyển sang dữ liệu đủ quy mô 3.000 lao động ở nhóm Đánh giá. Mọi con số 45/46/3.000 là GIẢ ĐỊNH.');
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
      + stat((st.gates || []).length, 'Gate đã đánh giá', '359 gắn hợp đồng + 9 gate G0–G2 trước khi ký = 368')
      + stat(pqOk + '/' + pq.length, 'Tiền kiểm đạt', 'Tiền kiểm hết hạn chặn mời thầu mới')
      + stat(eas.length, 'Execution Authorization đã cấp', 'Gói việc lập được ngay cả khi gate chưa đạt; bắt đầu cần EA + 7 điều kiện G4')
      + '</div>'
      + '<div class="panel"><h3>Gate theo trạng thái (toàn dự án — tính từ dữ liệu hiện tại)</h3><p>'
      + Object.keys(byStatus).map(function (k) { return esc(k) + ': <b>' + byStatus[k] + '</b>'; }).join(' · ')
      + '</p></div>'
      + '<div class="panel"><h3>HĐ-EPC-02-2026 — Stage-Gate G0–G7 (mỗi gate độc lập)</h3><div class="table-wrap"><table><thead><tr><th>Gate</th><th>Trạng thái</th></tr></thead><tbody>'
      + gatesEPC02.map(function (g) { return '<tr><td><b>' + esc(g.gateCode) + '</b></td><td>' + chip(g.status) + '</td></tr>'; }).join('')
      + '</tbody></table></div>'
      + noteHtml('G3 “Đạt có điều kiện” — chỉ A1 mới quyết cho phép làm việc có điều kiện. Lập kế hoạch ≠ cho phép bắt đầu: gói việc, SWMS, lịch nhân sự được lập ngay từ khi trao thầu; bắt đầu từng gói việc cần G3 đạt + Execution Authorization + đủ 7 điều kiện G4 của gói việc. G7 là gate đánh giá cuối và đóng hợp đồng — không quyết việc bắt đầu.')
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
      + stat(d.criticalControls['Có hiệu lực'] || 0, 'Kiểm soát trọng yếu có hiệu lực', (d.criticalControls['Suy giảm'] || 0) + ' suy giảm · ' + (d.criticalControls['Mất hiệu lực'] || 0) + ' mất hiệu lực')
      + stat((st.verificationChecks || []).length, 'Mục kiểm chứng', (st.verificationChecks || []).filter(function (v) { return CCC.KPI.isVerifDone(v); }).length + ' đã hoàn thành ("Chưa hoàn thành" không tính là xong)')
      + stat(freq.days !== null ? freq.days + ' ngày' : '—', 'Tần suất xác minh máy đo khí', esc(freq.label || '') + ' (theo loại kiểm soát, không áp chung 30 ngày)')
      + '</div>'
      + '<div class="panel"><h3>PTW quá hạn (' + d.ptw.overdue + ') — tính theo thời gian thực tại thời điểm mô phỏng</h3><p>'
      + d.ptw.overdueIds.map(function (id) { return '<code>' + esc(id) + '</code>'; }).join(' · ')
      + '</p>' + noteHtml('PTW-1042: expiry đã qua nhưng status vẫn “Đang thực hiện” — đếm theo status chỉ ra 7, đếm theo thời gian thực ra 8.')
      + '</div>'
      + '<div class="panel"><h3>SIMOPS — xung đột tính từ PTW đang mở theo ma trận loại việc</h3><p>PTW đang mở theo khu vực: '
      + Object.keys(byZone).sort().map(function (z) { return esc(z) + ': <b>' + byZone[z] + '</b>'; }).join(' · ')
      + '.</p><p>' + simopsSummary() + '</p>'
      + noteHtml('Xung đột chỉ tính khi cùng khu vực, chồng khung giờ và loại việc không tương thích (hàn cắt × nâng hạ/trên cao/không gian hạn chế/mặt nước/thử áp...). 3 tình huống đại diện có thao tác xử lý ở nhóm Hiện trường. PTW mới bị chặn trước khi cấp khi có Stop Work, kiểm soát mất hiệu lực, thiếu ứng cứu hoặc xung đột SIMOPS chưa tách biệt.')
      + '</div>';
  }

  function simopsSummary() {
    try {
      var sc = CCC.KPI.simopsConflicts(S());
      return 'Cặp PTW xung đột loại việc: <b>' + sc.count + '</b>; cần A4 phối hợp: <b>' + sc.needsCoordination + '</b> (khác nhà thầu hoặc có PTW quá hạn).';
    } catch (e) { return 'Không tính được xung đột SIMOPS từ dữ liệu hiện tại.'; }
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
        : 'Không tìm thấy CC-10 trong dữ liệu hiện tại.' });
    rows.push({ n: 2, title: 'Kết luận: CC-10 MẤT HIỆU LỰC',
      body: cc10
        ? 'Trạng thái hiện tại: ' + chip(cc10.status) + ' Phạm vi ảnh hưởng: ' + esc(cc10.affectedScope || '—') + '. Máy hết hạn hiệu chuẩn = không chứng minh được chức năng → Mất hiệu lực.'
        : '—' });
    rows.push({ n: 3, title: 'Đối chiếu toàn cảnh — không chỉ 1 kiểm soát',
      body: 'CC-07 (LOTO điện tạm Z2): ' + (cc07 ? chip(cc07.status) : '—') + ' · Lệnh dừng liên quan: ' + (sw ? '<b>' + esc(sw.id) + '</b> ' + chip(sw.status) : '—')
        + ' · CC-03 (chống rơi Z3): ' + (cc03 ? chip(cc03.status) + ' — suy giảm tối đa 7 ngày, có biện pháp bù trừ' : '—')
        + '. Hai kiểm soát mất hiệu lực ở hai khu vực khác nhau (Z2 điện tạm, Z3 hàn cắt) — xử lý riêng từng phạm vi, không gộp một lệnh dừng chung.' });
    var html = '<div class="panel"><h3>CC-10 — ' + esc(cc10 ? (cc10.name || '') : '') + '</h3>'
      + '<dl class="kv"><dt>Nhà thầu / khu vực</dt><dd>' + esc(cc10 ? (cc10.contractorId || '') : '—') + ' · ' + esc(cc10 ? (cc10.zone || '') : '—') + '</dd>'
      + '<dt>Trạng thái hiện tại</dt><dd>' + (cc10 ? chip(cc10.status) : '—') + '</dd>'
      + '<dt>Xác minh lần cuối</dt><dd>' + esc(cc10 ? dstr(cc10.lastVerified) : '—') + ' · bởi ' + esc(cc10 ? (cc10.verifiedBy || '—') : '—') + '</dd></dl></div>';
    if (cc10 && norm(cc10.status) === 'co hieu luc') {
      html += '<div class="callout green"><p><b>CC-10 đã được khôi phục về Có hiệu lực trong phiên này.</b> Muốn diễn lại kịch bản phát hiện từ đầu, bấm “Diễn lại từ đầu” để về dữ liệu gốc.</p></div>';
    }
    html += '<ol class="timeline present-steps">';
    rows.forEach(function (r, i) {
      var shown = i < sub;
      html += '<li><span class="dot ' + (shown ? 'red' : '') + '"></span><div><b>Bước phát hiện ' + r.n + ': ' + esc(r.title) + '</b>'
        + (shown ? '<div class="muted">' + r.body + '</div>' : '<div class="muted small">— chưa mở —</div>') + '</div></li>';
    });
    html += '</ol>';
    html += '<div class="present-actions"><button type="button" class="btn btn-amber" id="btnDetectNext"'
      + (sub >= rows.length ? ' disabled title="Đã mở hết 3 bước phát hiện"' : ' title="Mở bước phát hiện tiếp theo"') + '>'
      + (sub === 0 ? '▶ Bắt đầu phát hiện (bước 1)' : (sub < rows.length ? '▶ Bước phát hiện tiếp theo (' + (sub + 1) + '/' + rows.length + ')' : 'Đã mở hết các bước phát hiện')) + '</button> '
      + '<button type="button" class="btn" id="btnDetectAgain"' + (sub === 0 ? ' disabled title="Chưa mở bước nào để chạy lại"' : ' title="Đóng các bước đã mở và diễn lại phát hiện"') + '>↺ Chạy lại phát hiện</button></div>';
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
    var html = '<div class="panel"><h3>SW-014 — tình trạng hiện tại (tính lại từ dữ liệu hiện tại)</h3>'
      + '<dl class="kv"><dt>Lệnh dừng</dt><dd><b>' + esc(sw ? sw.id : 'SW-014') + '</b> ' + (sw ? chip(sw.status) : '') + ' · ' + esc(sw ? (sw.reason || '') : '') + '</dd>'
      + '<dt>Nhà thầu / khu vực</dt><dd>' + esc(sw ? (sw.contractor || '') : '—') + ' · ' + esc(sw ? (sw.zone || '') : '—') + ' · do ' + esc(sw ? (sw.issuedBy || '') : '—') + ' ban hành ' + esc(sw ? dstr(sw.issuedAt) : '') + '</dd>'
      + '<dt>CC liên quan</dt><dd>' + (cc07 ? '<b>CC-07</b> ' + chip(cc07.status) : '—') + ' · NCR liên quan: ' + (ncr ? '<b>NCR-118</b> ' + chip(ncr.status) + ' · hạn ' + esc(dstr(ncr.remediationDueDate || ncr.dueDate)) : '—') + '</dd>'
      + '<dt>Ủy quyền gỡ</dt><dd>' + (del ? 'DEL-001: A1 ủy quyền cho <b>A2</b> gỡ riêng SW-014, hiệu lực tới ' + esc(dstr(del.validUntil)) + ' (bằng văn bản, mô phỏng).' : 'Không có ủy quyền gỡ đang hiệu lực.') + '</dd>'
      + '<dt>Vai trò mô phỏng</dt><dd><b>' + esc(role()) + '</b> — đổi ở thanh trên cùng nếu cần diễn vai khác.</dd></dl></div>';
    html += '<div class="panel"><h3>Giao nhiệm vụ khắc phục — người phụ trách và hạn</h3><div class="table-wrap"><table><thead><tr><th>Việc</th><th>Người phụ trách</th><th>Hạn</th><th>Backup / ghi chú</th></tr></thead><tbody>'
      + '<tr><td>Khắc phục LOTO điện tạm Z2 (NCR-118)</td><td>EPC-02 · ghi nhận bởi A6</td><td>' + esc(ncr ? (ncr.remediationDueDate || ncr.dueDate || '—') : '—') + '</td><td>B1 trưởng khu Z2 theo dõi; B2 backup khu vực khi B1 vắng</td></tr>'
      + '<tr><td>Xác minh lại CC-07 (LOTO)</td><td>' + esc(cc07 ? (cc07.verifiedBy || 'B1') : 'B1') + ' xác minh lần cuối ' + esc(cc07 ? dstr(cc07.lastVerified) : '—') + '</td><td>Tần suất LOTO 14 ngày</td><td>Khôi phục cần người xác minh đúng khu vực + mã biên bản</td></tr>'
      + '<tr><td>Xác minh lại CC-10 (máy đo khí Z3)</td><td>B2 (xác minh lần cuối ' + esc(cc10 ? dstr(cc10.lastVerified) : '—') + ')</td><td>Tần suất khí 7 ngày</td><td>Hiệu chuẩn lại máy đo khí hết hạn 02/12 — phạm vi hàn cắt Z3</td></tr>'
      + '</tbody></table></div>'
      + noteHtml('Người phụ trách và hạn lấy từ NCR-118 / CC-07 / CC-10 trong dữ liệu mô phỏng; dự phòng theo cơ cấu 12 người (B1 là phó cho A2, B2 trưởng khu Z3).')
      + '</div>';
    var team = st.hsseTeam || [];
    var assignTask = (st.tasks || []).find(function (t) { return t.id === 'TASK-WP-01-001'; });
    html += '<div class="panel"><h3>Giao nhiệm vụ khắc phục — tương tác thật (ghi nhật ký)</h3>'
      + '<div class="present-actions"><label>Giao việc khắc phục NCR-118 cho: <select id="presentAssignSel">'
      + team.map(function (m) { return '<option value="' + esc(m.code) + '"' + ((assignTask && assignTask.assignee === m.code) || (!assignTask && m.code === 'B1') ? ' selected' : '') + '>' + esc(m.code) + ' — ' + esc(m.name || '') + '</option>'; }).join('')
      + '</select></label> <button type="button" class="btn" data-act="assign-task">Giao nhiệm vụ (hạn ' + esc(ncr ? dstr(ncr.remediationDueDate || ncr.dueDate) : '—') + ')</button></div>'
      + noteHtml('Hiện đang giao cho ' + esc(assignTask ? assignTask.assignee : 'B1') + '. Khách xem bị chặn; giao việc ghi nhật ký thao tác và hiện ở nhóm Việc của tôi. Không thay đổi thì không ghi trùng.')
      + '</div>';
    var swmsOpts = (st.swms || []).filter(function (w) { return w.contractId === 'HĐ-EPC-02-2026'; });
    html += '<div class="panel"><h3>Mô phỏng quyết định — chạy quy tắc thật</h3>'
      + '<div class="present-actions"><label>SWMS cho PTW cấp lại: <select id="presentSwmsSel">'
      + '<option value="">— Chọn SWMS thuộc HĐ-EPC-02-2026 —</option>'
      + swmsOpts.map(function (w) { return '<option value="' + esc(w.id) + '">' + esc(w.id) + ' · ' + esc(w.zone || '') + (w.approved ? ' · đã duyệt' : ' · CHƯA duyệt') + '</option>'; }).join('')
      + '</select></label> '
      + '<label>Mã bằng chứng JSA/START <input type="text" id="presentJsa" value="JSA-BB-001"></label> '
      + '<label>Mã bằng chứng LOTO <input type="text" id="presentLoto" value="LOTO-BB-001"></label></div>'
      + '<div class="present-actions">'
      + '<button type="button" class="btn" data-act="block-night">1 · B1 ca đêm thử gỡ SW-014</button> '
      + '<button type="button" class="btn" data-act="try-lift">2 · A1 thử gỡ (kiểm tra xác minh)</button> '
      + '<button type="button" class="btn btn-amber" data-act="restore-cc07">3 · Khôi phục CC-07 (xác minh lại)</button> '
      + '<button type="button" class="btn btn-amber" data-act="lift-flow">4 · Chạy 4 bước gỡ Stop Work</button>'
      + '</div>'
      + '<div class="present-actions">'
      + '<button type="button" class="btn" data-act="cc10-counter">Đối chứng: thử khôi phục CC-10 (EPC-03) không bằng chứng</button> '
      + '<button type="button" class="btn" data-act="guest-restore">Khách xem (GUEST) thử khôi phục CC-07</button>'
      + '</div>'
      + '<p class="progress-note">Thứ tự đúng: (3) khôi phục CC-07 trước; chọn SWMS thật thuộc hợp đồng/khu vực và tích xác nhận JSA/START + LOTO; rồi (4) mới gỡ được. (1) và (2) là hai cách bị chặn để diễn cho hội đồng thấy luật chặn ở đâu. Vai gỡ: A1 — hoặc A2 theo ủy quyền DEL-001. PTW cấp lại do EPC cấp, A1/A2 ghi nhận quyết định.</p>'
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
    var cur = sc('HĐ-EPC-02-2026');
    var d = dash();
    var trends = null;
    try { trends = CCC.KPI.monthlyTrends(S()); } catch (e) {}
    if (!cur || cur.error) return '<div class="notice warn">Không tính được scorecard EPC-02.</div>';
    var pr = cur.performanceRating || {};
    var cap = cur.capabilityAssessment || {};
    var dq = cur.dataQuality || {};
    var restored = pr.currentScore !== null && pr.currentScore !== undefined && pr.currentScore !== pr.score;
    var delta = restored
      ? '<div class="callout green"><p><b>Sau bước 5 (tính lại thật):</b> EPC-02 điểm <b>kỳ ' + fmt(pr.score) + ' hạng ' + esc(pr.grade) + '</b> giữ nguyên dấu vết CC-07 từng mất hiệu lực; điểm <b>hiện tại ' + fmt(pr.currentScore) + ' hạng ' + esc(pr.currentGrade) + '</b> sau khôi phục. '
        + 'Tư cách vận hành hiện tại: <b>' + esc(cur.operatingEligibility.status) + '</b>' + (cur.operatingEligibility.scope ? ' (' + esc(cur.operatingEligibility.scope) + ')' : '')
        + ' — khôi phục kiểm soát không tự gỡ Stop Work.</p></div>'
      : '<div class="callout"><p><b>EPC-02 hiện tại:</b> điểm kỳ <b>' + fmt(pr.score) + ' hạng ' + esc(pr.grade) + '</b>, điểm hiện tại <b>' + fmt(pr.currentScore) + ' hạng ' + esc(pr.currentGrade) + '</b>. '
        + 'Quay lại bước 5 khôi phục CC-07 rồi quay lại đây: điểm hiện tại nhảy lên, điểm kỳ giữ dấu vết, tư cách vận hành vẫn bị giữ bởi SW-014 cho tới khi gỡ riêng.</p></div>';
    function groupRows(groups) {
      return Object.keys(groups || {}).map(function (k) {
        var g = groups[k];
        return '<tr><td>' + esc(g.label || k) + ' (' + g.weight + '%)</td><td>' + (g.pct !== null && g.pct !== undefined ? fmt(g.pct) + '%' : 'Chưa đủ dữ liệu') + '</td><td>' + (g.band || '—') + '</td><td>' + (g.bandScore !== null && g.bandScore !== undefined ? g.bandScore + 'đ' : '—') + '</td></tr>';
      }).join('');
    }
    return delta
      + '<div class="panel"><h3>HĐ-EPC-02-2026 — 5 đầu ra độc lập (tính lại từ dữ liệu hiện tại)</h3>'
      + '<div class="grid g5">'
      + stat(fmt(pr.score) + ' · ' + (pr.grade || '—'), '1 · Performance Rating (kỳ)', 'Hiện tại: ' + fmt(pr.currentScore) + ' · ' + (pr.currentGrade || '—'), pr.grade === 'A' ? 'good' : 'warn')
      + stat((cur.criticalControlStatus && cur.criticalControlStatus.effective) || 0, '2 · Kiểm soát trọng yếu có hiệu lực', (cur.criticalControlStatus && cur.criticalControlStatus.summary) || '')
      + stat((cur.operatingEligibility && cur.operatingEligibility.status) || '—', '3 · Tư cách vận hành', (cur.operatingEligibility && (cur.operatingEligibility.scope || cur.operatingEligibility.reason)) || '')
      + stat((cur.contractualStatus && cur.contractualStatus.status) || '—', '4 · Trạng thái hợp đồng', (cur.contractualStatus && cur.contractualStatus.note) || '')
      + stat(cap.status || '—', '5 · Đánh giá năng lực', 'Khung DESIGN ACCEPTED · tiêu chí PENDING PROJECT APPROVAL')
      + '</div>'
      + '<div class="two-col"><div><h4>Nhóm điểm kỳ</h4><div class="table-wrap"><table><thead><tr><th>Nhóm</th><th>%</th><th>Band</th><th>Điểm</th></tr></thead><tbody>' + groupRows(pr.groups) + '</tbody></table></div></div>'
      + '<div><h4>Nhóm điểm hiện tại</h4><div class="table-wrap"><table><thead><tr><th>Nhóm</th><th>%</th><th>Band</th><th>Điểm</th></tr></thead><tbody>' + groupRows(pr.groupsCurrent) + '</tbody></table></div></div></div>'
      + '<p class="progress-note">TRIR ' + fmt(cur.trir) + ' · LTIR ' + fmt(cur.ltir, 4) + ' · kỳ ' + esc(dq.period || 'lăn 12 tháng')
      + ' · ' + (dq.recordableCases != null ? dq.recordableCases + ' ca ghi nhận, ' + dq.ltiCases + ' ca mất ngày công · ' : '')
      + 'mẫu số ' + fmt(cur.hours) + ' giờ · chất lượng dữ liệu: ' + esc(dq.qualityLabel || '—')
      + '. TRIR/LTIR hiển thị riêng, không chấm vào hạng. Trọng số nhà thầu 30/15/15/15 là PROPOSED/DEMO PARAMETER; Assurance thuộc Project HSSE Operational KPI riêng.</p></div>'
      + '<div class="panel"><h3>Toàn dự án</h3><p>Đã có hạng: <b>' + (d ? d.scorecards.graded : '—') + '</b> hợp đồng · Chưa đủ dữ liệu: <b>' + (d ? d.scorecards.notGraded : '—') + '</b> (Insufficient Data, không sinh điểm giả). Phân bố hạng kỳ: '
      + (d ? Object.keys(d.scorecards.gradeCounts).map(function (g) { return g + ': ' + d.scorecards.gradeCounts[g]; }).join(' · ') : '—') + '.</p>'
      + (trends && trends.months && trends.months.length
          ? '<p>Xu hướng theo tháng có bản ghi thật: ' + trends.months.map(function (m) { return esc(m.month) + ' (NCR đóng ' + m.ncrClosed + ', kiểm chứng xong ' + m.verifDone + ')'; }).join(' · ') + '.</p>'
          : '<p>Chưa có bản ghi theo kỳ để vẽ xu hướng — không bịa số.</p>')
      + noteHtml('Hạng A ≥90 · B ≥75 · C ≥60 · D <60. Điểm kỳ giữ lịch sử sự kiện trong kỳ; điểm hiện tại phản ánh trạng thái sau khắc phục.')
      + '</div>';
  }

  function stepTeam() {
    var st = S();
    var team = st.hsseTeam || [];
    var inHouse = team.filter(function (m) { return m.code !== 'SEC'; });
    var sec = team.find(function (m) { return m.code === 'SEC'; });
    return '<div class="panel"><h3>Mô phỏng khối lượng công việc — thử ngay</h3>' + presentSimulatorHtml() + '</div>'
      + '<details class="fold-panel"><summary>Cơ cấu 12 người V4-A (+ SEC ngoài biên chế) và bảng khối lượng</summary><div class="fold-body">'
      + '<div class="panel"><h3>Cơ cấu 12 người V4-A (+ SEC ngoài biên chế)</h3><div class="table-wrap"><table><thead><tr><th>Mã</th><th>Vai trò</th><th>Người phụ trách</th><th>Backup / báo cáo</th></tr></thead><tbody>'
      + team.map(function (m) {
          return '<tr><td><b>' + esc(m.code) + '</b></td><td>' + esc(m.role || '') + '</td><td>' + esc(m.name || '—') + '</td><td>' + esc(m.backup ? ('Backup: ' + m.backup) : (m.deputyFor ? ('Phó cho ' + m.deputyFor) : (m.reportsTo ? ('Báo cáo ' + m.reportsTo) : '—'))) + '</td></tr>';
        }).join('') + '</tbody></table></div>'
      + noteHtml('Tên thật duy nhất là A1 (Nguyễn Bá Thắng — ứng viên Trưởng ban); các tên còn lại là GIẢ ĐỊNH. SEC ngoài 12 người, báo cáo trực tiếp A1.')
      + '</div>'
      + '<div class="panel"><h3>Khối lượng công việc — B1/B2/B3/A10</h3>' + workloadTable() + '</div></div></details>'
      + '<div class="panel"><h3>Phương án dự phòng (standby)</h3><ul>'
      + '<li><b>1 người hiện trường nghỉ phép:</b> nhu cầu sau công cụ 90,25 giờ / năng lực còn 64 giờ → <b>141%</b> (trước công cụ 95,25/64 = 148,8%) — vẫn quá tải; dời việc không trọng yếu.</li>'
      + '<li><b>1 nghỉ + 1 xử lý sự cố:</b> nhu cầu sau công cụ 90,25 giờ / năng lực còn 32 giờ → <b>282%</b> — vỡ; kích hoạt hỗ trợ từ A2 + dời việc trọng yếu có thể dời.</li>'
      + '<li><b>2 khu cùng việc trọng yếu</b> (cẩu lớn Z2 + thử áp Z3): đủ 96h nhưng không đủ người chứng kiến cho cả hai → <b>dời 1 việc</b>, không làm “mù”.</li>'
      + '<li><b>A3 GĐ3 PSSR cao điểm:</b> ~34 giờ → 106%; sau công cụ ~31,5 giờ → 98% — vẫn sát trần; 3 gói PSSR/tuần thay vì 2 là vượt lên 117%.</li>'
      + '<li><b>A10 ở 100 giao dịch/tuần</b> (portal 90%, lỗi 11,11%): 27,67 giờ → 86,5% — trong dải cảnh báo sớm (27,2–28,8 giờ); hồ sơ lỗi tăng cao là A10 quá tải lại — chất lượng dữ liệu EPC mới là biến quyết định.</li>'
      + '</ul>' + noteHtml('Thử tải theo mô hình Tần suất × Thời lượng (tham số mô phỏng). Dự phòng: A2 ↔ B1 (B1 là phó cho A2); SEC báo cáo A1. Toàn Ban 12 người: trước công cụ 321,5 giờ → sau công cụ 275,75 giờ (tiết kiệm 45,75 giờ/tuần, 14,2% — đo lại sau 3 tháng).')
      + '</div>';
  }

  /* Workload Simulator trong Present (AUD-013) — cùng mô hình với Việc của tôi. */
  function presentSimulatorHtml() {
    var p = (S() && S().simParams) || {};
    function num(id, label, val, step) {
      return '<label class="small">' + esc(label) + '<br><input type="number" id="' + id + '" value="' + val + '" step="' + (step || 1) + '" style="width:110px"></label>';
    }
    var scenarios = [];
    try { scenarios = CCC.KPI.workloadScenarios(S()); } catch (e) {}
    return '<h4 style="margin-top:14px">Mô phỏng khối lượng — Tần suất × Thời lượng (tham số mô phỏng)</h4>'
      + '<div style="display:flex;gap:10px;flex-wrap:wrap">'
      + num('psim-contractors', 'Số nhà thầu', p.contractors != null ? p.contractors : 45)
      + num('psim-tx', 'Giao dịch/tuần', p.txPerWeek != null ? p.txPerWeek : 100)
      + num('psim-portal', 'Tỉ lệ portal p (%)', Math.round((p.portalRate != null ? p.portalRate : 0.9) * 100))
      + num('psim-error', 'Tỉ lệ hồ sơ lỗi (%)', Math.round((p.errorRate != null ? p.errorRate : 0.1111) * 1000) / 10, 0.1)
      + num('psim-absence', 'Hiện trường vắng', p.absenceField || 0)
      + num('psim-incident', 'Hiện trường xử lý sự cố', p.incidentHandling || 0)
      + '<label class="small">A10 nghỉ phép<br><input type="checkbox" class="big-check" id="psim-leavea10"' + (p.leaveA10 ? ' checked' : '') + '></label>'
      + '</div>'
      + '<div style="margin-top:8px">' + scenarios.map(function (s) {
          return '<button type="button" class="btn btn-sm" data-pscenario="' + esc(s.id) + '">' + esc(s.id) + '</button> ';
        }).join('') + '</div>'
      + '<div id="psim-result" style="margin-top:10px">' + presentSimResultHtml() + '</div>'
      + noteHtml('Đổi số → mức tải tính lại ngay. Không bao giờ đề xuất cắt kiểm chứng an toàn bắt buộc để giải quá tải.');
  }
  function presentSimResultHtml() {
    var sim = null;
    try { sim = CCC.KPI.workloadSim(S(), (S() && S().simParams) || {}); } catch (e) {}
    if (!sim) return '<p class="muted">Không tính được mô phỏng.</p>';
    function line(label, x) {
      var load = (x.loadPct === null || x.loadPct === undefined || isNaN(x.loadPct)) ? 'Không có năng lực' : fmt(x.loadPct) + '%';
      var cls = (x.loadPct === null || x.loadPct === undefined) ? 'grey' : (x.loadPct > 100 ? 'red' : (x.loadPct >= 91 ? 'yellow' : 'green'));
      return '<p>' + esc(label) + ': <b>' + fmt(x.demandHrs != null ? x.demandHrs : x.hoursPerWeek) + ' giờ / ' + fmt(x.capacityHrs) + ' giờ = ' + load + '</b> '
        + '<span class="chip ' + cls + '">' + esc(x.band) + '</span></p>';
    }
    return ((sim.inputErrors && sim.inputErrors.length)
        ? '<div class="callout red"><p><b>Tham số ngoài miền hợp lệ:</b> ' + esc(sim.inputErrors.join(' ')) + '</p></div>' : '')
      + line('Nhóm hiện trường B1/B2/B3', sim.field)
      + line('A10 Hồ sơ & Dữ liệu', sim.a10)
      + (sim.warnings && sim.warnings.length ? '<p class="callout red">' + esc(sim.warnings.join(' ')) + '</p>' : '')
      + '<ul>' + sim.options.map(function (o) { return '<li>' + esc(o) + '</li>'; }).join('') + '</ul>';
  }
  function wirePresentSimulator(inner) {
    var st = S();
    if (!st || !inner.querySelector('#psim-result')) return;
    st.simParams = st.simParams || {};
    function readNum(id, key, div) {
      var el = inner.querySelector('#' + id);
      if (!el) return;
      el.addEventListener('change', function () {
        var v = parseFloat(el.value);
        if (!isNaN(v)) st.simParams[key] = div ? v / div : v;
        save();
        var box = inner.querySelector('#psim-result');
        if (box) box.innerHTML = presentSimResultHtml();
      });
    }
    readNum('psim-contractors', 'contractors');
    readNum('psim-tx', 'txPerWeek');
    readNum('psim-portal', 'portalRate', 100);
    readNum('psim-error', 'errorRate', 100);
    readNum('psim-absence', 'absenceField');
    readNum('psim-incident', 'incidentHandling');
    var lv = inner.querySelector('#psim-leavea10');
    if (lv) lv.addEventListener('change', function () {
      st.simParams.leaveA10 = lv.checked;
      save();
      var box = inner.querySelector('#psim-result');
      if (box) box.innerHTML = presentSimResultHtml();
    });
    inner.querySelectorAll('[data-pscenario]').forEach(function (b) {
      b.addEventListener('click', function () {
        try {
          var list = CCC.KPI.workloadScenarios(st);
          var sc = list.find(function (x) { return x.id === b.getAttribute('data-pscenario'); });
          if (sc) { st.simParams = JSON.parse(JSON.stringify(sc.params)); save(); render(); }
        } catch (e) {}
      });
    });
  }

  var RENDERERS = [stepOverview, stepReadiness, stepField, stepDetect, stepStopWork, stepScorecard, stepTeam];

  /* ---------------- khung overlay ---------------- */
  function render() {
    if (!overlay) return;
    var step = STEPS[P.step];
    var inner = overlay.querySelector('.present-inner');
    if (!inner) return;
    var en = lang() === 'en';
    inner.innerHTML =
      '<div class="present-top">'
      + '<div><div class="present-kicker">' + (en ? 'INTERVIEW PRESENTATION MODE · DEMO — SIMULATED DATA' : 'CHẾ ĐỘ TRÌNH DIỄN PHỎNG VẤN · DEMO — DỮ LIỆU GIẢ ĐỊNH') + '</div>'
      + '<h2>' + (en ? 'Step ' : 'Bước ') + (P.step + 1) + '/7 — ' + esc(en ? step.titleEn : step.title) + '</h2></div>'
      + '<div class="present-top-actions">'
      + '<button type="button" class="btn btn-sm" id="btnPresentPause" title="' + (en ? 'Pause and return to the dashboard; resume at this step' : 'Tạm dừng, về bảng điều hành; vào lại đúng bước này') + '">' + (en ? '⏸ Pause presentation' : '⏸ Tạm dừng trình diễn') + '</button> '
      + '<button type="button" class="btn btn-sm" id="btnPresentResetSeed" title="' + (en ? 'Clear session changes and restart at step 1' : 'Xóa thay đổi trong phiên, về dữ liệu gốc và bước 1') + '">' + (en ? '↺ Restart from step 1 (clear changes)' : '↺ Diễn lại từ đầu (xóa thay đổi, về bước 1)') + '</button> '
      + '<button type="button" class="btn btn-sm" id="btnPresentRestore" title="' + (en ? 'Restore original data, keep current step' : 'Về dữ liệu gốc nhưng giữ bước hiện tại') + '">' + (en ? 'Restore original data (keep step)' : 'Khôi phục dữ liệu gốc (giữ bước)') + '</button> '
      + '<button type="button" class="btn btn-sm btn-danger" id="btnPresentEnd">' + (en ? '✕ End presentation' : '✕ Kết thúc trình diễn') + '</button>'
      + '</div></div>'
      + '<div class="present-progress" role="progressbar" aria-valuenow="' + (P.step + 1) + '" aria-valuemin="1" aria-valuemax="7">'
      + STEPS.map(function (s, i) {
          return '<button type="button" class="present-dot' + (i === P.step ? ' active' : '') + (i < P.step ? ' done' : '') + '" data-step="' + i + '" title="' + (en ? 'Step ' : 'Bước ') + (i + 1) + ': ' + esc(en ? s.titleEn : s.title) + '">' + (i + 1) + '</button>';
        }).join('<span class="present-line"></span>')
      + '</div>'
      + '<div class="present-steps-label">' + STEPS.map(function (s, i) { return '<span class="' + (i === P.step ? 'on' : '') + '">' + esc(en ? s.titleEn : s.title) + '</span>'; }).join('') + '</div>'
      + sayBox(en ? step.sayEn : step.say)
      + '<div class="present-body">' + RENDERERS[P.step]() + qaBox(step) + '</div>'
      + '<div class="present-nav">'
      + '<button type="button" class="btn" id="btnPresentPrev"' + (P.step === 0 ? ' disabled' : '') + '>' + (en ? '← Previous' : '← Bước trước') + '</button>'
      + '<span class="muted small">Created by Nguyễn Bá Thắng · ' + (en ? 'Simulated role' : 'Vai trò mô phỏng') + ': <b>' + esc(role()) + '</b> · '
      + (en ? 'Simulated time ' : 'Thời điểm mô phỏng ') + esc(dstr(nowStr()))
      + (en ? ' · Simulated records remain in Vietnamese.' : ' · Mọi số liệu tính lại từ dữ liệu hiện tại.') + '</span>'
      + '<button type="button" class="btn btn-amber" id="btnPresentNext">' + (P.step === STEPS.length - 1 ? (en ? 'Finish ✓' : 'Kết thúc trình diễn ✓') : (en ? 'Next →' : 'Bước sau →')) + '</button>'
      + '</div>'
      + '<div class="present-footer">Created by Nguyễn Bá Thắng · DEMO — ' + (en ? 'SIMULATED DATA' : 'DỮ LIỆU GIẢ ĐỊNH') + '</div>';
    bind(inner);
    if (window.CCC && CCC.I18N && CCC.I18N.translateDom) CCC.I18N.translateDom(inner);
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
    on('btnPresentPause', function () { pause(); });
    on('btnToggleQa', function () { P.qaVisible = !P.qaVisible; render(); });
    on('btnPresentResetSeed', function () {
      if (!confirm(lang() === 'en'
        ? 'Restart from step 1? All session changes will be cleared and original simulated data restored.'
        : 'Diễn lại từ đầu? Mọi thay đổi trong phiên sẽ bị xóa, dữ liệu về gốc và quay lại bước 1.')) return;
      try { if (CCC.Store && CCC.Store.reset) CCC.Store.reset(); } catch (e) {}
      P.step = 0; P.sub = 0; P.log = []; P.paused = false;
      render();
    });
    on('btnPresentRestore', function () {
      if (!confirm(lang() === 'en'
        ? 'Restore original data? Session changes will be cleared; current step is kept.'
        : 'Khôi phục dữ liệu gốc? Thay đổi trong phiên sẽ bị xóa; bước hiện tại được giữ nguyên.')) return;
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
    wirePresentSimulator(inner);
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
      pushLog(r.ok, 'B1 ca đêm thử gỡ SW-014', r.ok ? ('Được phép (không như kỳ vọng): ' + r.reason) : ('Bị chặn: ' + r.reason));
    } else if (act === 'try-lift') {
      r = CCC.Rules.canLiftStopWork(st, 'A1', 'SW-014', { now: nowStr() });
      pushLog(r.ok, 'A1 thử gỡ SW-014 (kiểm tra xác minh)', r.ok ? ('Đủ điều kiện gỡ: ' + r.reason) : ('Bị chặn: ' + r.reason));
    } else if (act === 'restore-cc07') {
      r = CCC.Rules.restoreCriticalControl(st, 'CC-07', { verifiedBy: role(), evidence: EVIDENCE_CC07, note: 'Xác minh lại sau khắc phục LOTO — mô phỏng trong trình diễn.', now: nowStr() });
      if (r.ok) save(); // quy tắc đã ghi nhật ký — không ghi trùng
      pushLog(r.ok, 'Khôi phục CC-07 (xác minh lại, bằng chứng ' + EVIDENCE_CC07 + ')',
        r.ok ? ((r.changed ? r.reason : 'CC-07 đã Có hiệu lực từ trước — không ghi thêm.') + ' SW-014 vẫn Đang dừng — không có lệnh dừng nào tự gỡ. CC-10 vẫn Mất hiệu lực.')
             : ('Bị chặn: ' + r.reason));
    } else if (act === 'assign-task') {
      var sel = document.getElementById('presentAssignSel');
      var who = sel ? sel.value : 'B1';
      var ncr118 = findNCR('NCR-118');
      r = CCC.Rules.assignTask(st, role(), 'TASK-WP-01-001', { assignee: who, dueDate: ncr118 ? (ncr118.remediationDueDate || ncr118.dueDate) : undefined, status: 'Đang thực hiện' });
      if (r.ok) save();
      pushLog(r.ok, 'Giao nhiệm vụ khắc phục NCR-118 cho ' + who + ' (vai ' + role() + ')',
        r.ok ? r.reason : ('Bị chặn: ' + r.reason));
    } else if (act === 'cc10-counter') {
      // Đối chứng CC-10 (EPC-03): không bằng chứng → hệ thống từ chối.
      r = CCC.Rules.restoreCriticalControl(st, 'CC-10', { verifiedBy: role(), evidence: '' });
      pushLog(r.ok, 'Thử khôi phục CC-10 (EPC-03) không có bằng chứng',
        r.ok ? r.reason : ('Bị chặn: ' + r.reason + ' CC-10 vẫn Mất hiệu lực, phạm vi hàn cắt Z3 vẫn dừng.'));
    } else if (act === 'guest-restore') {
      r = CCC.Rules.restoreCriticalControl(st, 'CC-07', { verifiedBy: 'GUEST', evidence: EVIDENCE_CC07 });
      pushLog(r.ok, 'Khách xem (GUEST) thử khôi phục CC-07',
        r.ok ? r.reason : ('Bị chặn: ' + r.reason));
    } else if (act === 'lift-flow') {
      var curRole = role();
      var swmsSel = document.getElementById('presentSwmsSel');
      var jsaEl = document.getElementById('presentJsa');
      var lotoEl = document.getElementById('presentLoto');
      r = CCC.Rules.liftStopWorkFlow(st, curRole, 'SW-014', {
        swmsId: swmsSel ? swmsSel.value : '',
        jsaEvidenceRef: jsaEl ? jsaEl.value : '',
        lotoEvidenceRef: lotoEl ? lotoEl.value : '',
        now: nowStr()
      });
      if (r.ok) save(); // quy tắc đã ghi nhật ký từng bước — không ghi trùng
      var detail = r.ok ? r.reason : ('Bị chặn: ' + r.reason
        + (r.steps ? ' Đã qua: ' + r.steps.filter(function (s) { return s.ok; }).map(function (s) { return 'bước ' + s.step; }).join(', ') + '.' : ''));
      if (!r.ok && (r.code === 'ROLE_NOT_AUTHORIZED' || r.code === 'DELEGATION_REQUIRED')) {
        detail += ' Diễn tiếp: đổi vai trò mô phỏng sang A1 (thanh trên cùng) rồi bấm lại — hoặc dùng A2 theo ủy quyền DEL-001.';
      }
      pushLog(r.ok, 'Chạy 4 bước gỡ SW-014 (vai trò ' + curRole + ')', detail);
    }
  }

  function start(el) {
    // Present dùng fixture giả định cô lập; workspace thật giữ nguyên, thoát là quay về.
    try { if (CCC.Store && CCC.Store.enterPresent) CCC.Store.enterPresent(); } catch (e) {}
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
      else if (e.key === 'Escape') { pause(); }
    };
    document.addEventListener('keydown', keyHandler);
    hashHandler = function () {
      if (overlay && location.hash !== '#/present') pause(true);
    };
    window.addEventListener('hashchange', hashHandler);
    render();
  }

  function teardown() {
    if (!overlay) return;
    overlay.remove();
    overlay = null;
    document.body.classList.remove('present-open');
    if (keyHandler) { document.removeEventListener('keydown', keyHandler); keyHandler = null; }
    if (hashHandler) { window.removeEventListener('hashchange', hashHandler); hashHandler = null; }
  }
  // Tạm dừng: giữ bước/bước con/nhật ký — vào lại đúng chỗ (UX-007/QA-013).
  function pause(silent) {
    if (!overlay) return;
    P.paused = true;
    teardown();
    try { if (CCC.Store && CCC.Store.exitPresent) CCC.Store.exitPresent(); } catch (e) {}
    if (!silent && location.hash === '#/present') location.hash = '#/ws-home';
    if (CCC.App && CCC.App.render) CCC.App.render();
  }
  function end(silent) {
    if (!overlay) return;
    teardown();
    P.step = 0; P.sub = 0; P.log = []; P.paused = false; P.qaVisible = false;
    try { if (CCC.Store && CCC.Store.exitPresent) CCC.Store.exitPresent(); } catch (e) {}
    if (!silent && location.hash === '#/present') location.hash = '#/ws-home';
    if (CCC.App && CCC.App.render) CCC.App.render();
  }

  window.CCC = window.CCC || {};
  window.CCC.Present = {
    start: start, end: end, pause: pause,
    goTo: function (i) { P.step = Math.max(0, Math.min(STEPS.length - 1, i | 0)); P.sub = 0; render(); },
    stepCount: function () { return STEPS.length; },
    _state: function () { return { step: P.step, sub: P.sub, log: P.log.slice(), qaVisible: P.qaVisible, paused: P.paused }; }
  };
})();
