/* CCC.I18N — VI mặc định; VI/EN cho nhãn điều hướng / tiêu đề / nút.
   Không hiển thị song ngữ trên cùng một phần tử. */
(function () {
  var STRINGS = {
    vi: {
      'app.title': 'Contractor Command Center — LNG Nghi Sơn',
      'app.subtitle': 'Trung tâm điều hành nhà thầu · Phía chủ đầu tư · EPC execution + Owner assurance',
      'app.demoBadge': 'DEMO — DỮ LIỆU GIẢ ĐỊNH',
      'app.creator': 'Created by Nguyễn Bá Thắng',
      'app.roleLabel': 'MÔ PHỎNG VAI TRÒ',
      'app.present': '▶ Trình diễn',
      'app.export': 'Backup',
      'app.import': 'Khôi phục',
      'app.reset': 'Reset Demo',
      'nav.wsSection': 'KHÔNG GIAN LÀM VIỆC (DỮ LIỆU THẬT)',
      'nav.wsContractors': 'Đăng ký nhà thầu',
      'nav.wsRegister': 'Hồ sơ đầu vào',
      'nav.wsImport': 'Nhập hàng loạt',
      'nav.wsOps': 'Vận hành',
      'nav.wsReports': 'Báo cáo',
      'nav.wsData': 'Dữ liệu & Backup',
      'nav.groups': '6 NHÓM NGHIỆP VỤ',
      'nav.myWork': 'Việc của tôi',
      'nav.myWorkSub': 'Dashboard Trưởng ban',
      'nav.contractors': 'Nhà thầu',
      'nav.contractorsSub': 'Passport 360°',
      'nav.readiness': 'Sẵn sàng',
      'nav.readinessSub': 'Tiền kiểm · Stage-Gate G0–G7',
      'nav.field': 'Hiện trường',
      'nav.fieldSub': 'PTW · SIMOPS · Kiểm soát trọng yếu',
      'nav.remediation': 'Khắc phục',
      'nav.remediationSub': 'Sự cố · NCR · CAPA · Stop Work',
      'nav.evaluation': 'Đánh giá',
      'nav.evaluationSub': 'KPI · Scorecard · Xếp hạng',
      'nav.simNote': 'Vai trò, thẩm quyền và luồng phê duyệt trong demo này chỉ là mô phỏng nghiệp vụ, không phải phân quyền thật.',
      'nav.org': 'Cơ cấu 12 người · V4-A · 45 nhà thầu · 3.000 lao động cao điểm · 5 khu vực',
      'footer.sim': 'MÔ PHỎNG — Mọi vai trò, thẩm quyền, luồng phê duyệt và số liệu trong demo này là giả định để luyện tập và trình diễn, không phải phân quyền thật, không phải số liệu thật của dự án LNG Nghi Sơn.',
      'footer.design': 'Thiết kế V1.1 · 32 Owner Decisions · BRS / FRS / ERD / RACI / RTM / Workflow / Test',
      'common.search': 'Tìm kiếm…',
      'common.all': 'Tất cả',
      'common.add': 'Thêm mới',
      'common.close': 'Đóng',
      'common.save': 'Lưu',
      'common.cancel': 'Hủy',
      'common.view': 'Xem',
      'common.status': 'Trạng thái',
      'common.contract': 'Hợp đồng',
      'common.contractor': 'Nhà thầu',
      'common.zone': 'Khu vực',
      'common.due': 'Hạn',
      'common.overdue': 'Quá hạn',
      'common.noData': 'Chưa có dữ liệu.',
      'common.back': '← Quay lại danh sách',
      'common.simTag': 'Mô phỏng nghiệp vụ — không phải phân quyền thật.',
      'btn.addPTW': '+ PTW mới',
      'btn.addIncident': '+ Báo sự cố',
      'btn.addNCR': '+ NCR mới',
      'btn.addWorkPlan': '+ Thêm gói việc (lập kế hoạch)',
      'btn.simReset': '↺ Về tham số gốc của mô hình',
      'btn.scaleFixture': 'Dữ liệu rút gọn (118 lao động)',
      'btn.scaleFull': 'Dữ liệu đủ quy mô (3.000 lao động)',
      'btn.reqEA': 'Xin ExecutionAuthorization (G3)',
      'btn.assign': 'Giao',
      'btn.showMore': 'Xem thêm',
      'btn.showLess': 'Thu gọn'
    },
    en: {
      'app.title': 'Contractor Command Center — Nghi Son LNG',
      'app.subtitle': 'Contractor operations centre · Owner side · EPC execution + Owner assurance',
      'app.demoBadge': 'DEMO — SIMULATED DATA',
      'app.creator': 'Created by Nguyễn Bá Thắng',
      'app.roleLabel': 'SIMULATED ROLE',
      'app.present': '▶ Present',
      'app.export': 'Backup',
      'app.import': 'Restore',
      'app.reset': 'Reset Demo',
      'nav.wsSection': 'WORKSPACE (REAL DATA)',
      'nav.wsContractors': 'Contractor registration',
      'nav.wsRegister': 'Input documents',
      'nav.wsImport': 'Bulk import',
      'nav.wsOps': 'Operations',
      'nav.wsReports': 'Reports',
      'nav.wsData': 'Data & Backup',
      'nav.groups': '6 BUSINESS GROUPS',
      'nav.myWork': 'My Work',
      'nav.myWorkSub': 'HSSE Lead dashboard',
      'nav.contractors': 'Contractors',
      'nav.contractorsSub': 'Passport 360°',
      'nav.readiness': 'Readiness',
      'nav.readinessSub': 'Prequalification · Stage-Gate G0–G7',
      'nav.field': 'Field',
      'nav.fieldSub': 'PTW · SIMOPS · Critical Controls',
      'nav.remediation': 'Remediation',
      'nav.remediationSub': 'Incidents · NCR · CAPA · Stop Work',
      'nav.evaluation': 'Evaluation',
      'nav.evaluationSub': 'KPI · Scorecard · Ranking',
      'nav.simNote': 'Roles, authority and approval flows in this demo are business simulations only, not real delegation.',
      'nav.org': '12-person structure · V4-A · 45 contractors · 3,000 peak workers · 5 zones',
      'footer.sim': 'SIMULATION — All roles, authority, approval flows and figures in this demo are assumed data for practice and presentation, not real delegation and not real Nghi Son LNG project data.',
      'footer.design': 'Design V1.1 · 32 Owner Decisions · BRS / FRS / ERD / RACI / RTM / Workflow / Test',
      'common.search': 'Search…',
      'common.all': 'All',
      'common.add': 'Add new',
      'common.close': 'Close',
      'common.save': 'Save',
      'common.cancel': 'Cancel',
      'common.view': 'View',
      'common.status': 'Status',
      'common.contract': 'Contract',
      'common.contractor': 'Contractor',
      'common.zone': 'Zone',
      'common.due': 'Due',
      'common.overdue': 'Overdue',
      'common.noData': 'No data yet.',
      'common.back': '← Back to list',
      'common.simTag': 'Business simulation — not real delegation.',
      'btn.addPTW': '+ New PTW',
      'btn.addIncident': '+ Report incident',
      'btn.addNCR': '+ New NCR',
      'btn.addWorkPlan': '+ Add work package (planning)',
      'btn.simReset': '↺ Reset model parameters',
      'btn.scaleFixture': 'Reduced dataset (118 workers)',
      'btn.scaleFull': 'Full-scale data (3,000 workers)',
      'btn.reqEA': 'Request Execution Authorization (G3)',
      'btn.assign': 'Assign',
      'btn.showMore': 'Show more',
      'btn.showLess': 'Show less'
    }
  };


  // UX-006: EN cho nội dung màn hình chính + Present. Dịch theo cụm từ trên
  // text node sau khi render (không phá handler); bản ghi giả lập (tên sự cố,
  // mô tả NCR...) giữ tiếng Việt và ghi rõ ở thanh trên cùng.
  var PHRASES = [
    ['Bảng điều hành 30 giây — 7 câu hỏi của Trưởng ban', '30-second command board — 7 HSSE Lead questions'],
      ['Bảng điều hành 30 giây — 7 câu hỏi của Trưởng ban (dữ liệu không gian làm việc)', '30-second command board — 7 HSSE Lead questions (workspace data)'],
    ['Dashboard Trưởng ban — trả lời trong 30 giây', 'HSSE Lead dashboard — answered in 30 seconds'],
    ['Sơ đồ 5 khu vực — Tổng quan rủi ro dự án (GIẢ ĐỊNH)', '5-zone map — Project Risk Overview (ASSUMED)'],
    ['Cảnh báo cần xử lý ngay', 'Alerts needing immediate action'],
    ['Chỉ số chính (bấm để xem chi tiết)', 'Key indicators (click for detail)'],
    ['Khối lượng công việc Ban HSSE', 'HSSE team workload'],
    ['Mô phỏng khối lượng công việc', 'Workload simulator'],
    ['Giao nhiệm vụ khắc phục', 'Assign remediation task'],
    ['Hồ sơ vị trí Ban HSSE', 'HSSE position profiles'],
    ['Danh sách nhà thầu', 'Contractor list'],
    ['Danh sách hợp đồng và Stage-Gate', 'Contracts and Stage-Gate list'],
    ['Điều kiện huy động / bắt đầu', 'Mobilisation / start conditions'],
    ['Gói việc và ExecutionAuthorization', 'Work packages and Execution Authorization'],
    ['Giấy phép làm việc (PTW) đang mở', 'Open permits to work (PTW)'],
    ['Kiểm soát trọng yếu', 'Critical Controls'],
    ['Ứng cứu khẩn cấp', 'Emergency readiness'],
    ['Sự cố', 'Incidents'],
    ['Lệnh dừng việc (Stop Work)', 'Stop Work orders'],
    ['Chỉ số an toàn toàn dự án', 'Project safety indicators'],
    ['Xếp hạng Performance Rating', 'Performance Rating ranking'],
    ['Xếp hạng scorecard hợp đồng', 'Contract scorecard ranking'],
    ['So sánh các hợp đồng có hạng', 'Comparison of graded contracts'],
    ['Xu hướng theo tháng', 'Monthly trend'],
    ['Quy mô dữ liệu lao động', 'Workforce data scale'],
    ['Câu hỏi phản biện và gợi ý trả lời', 'Likely counter-questions & suggested answers'],
    ['Hiện câu hỏi phản biện', 'Show counter-questions'],
    ['Ẩn câu hỏi phản biện', 'Hide counter-questions'],
    ['Tạm dừng trình diễn', 'Pause presentation'],
    ['Tiếp tục trình diễn', 'Resume presentation'],
    ['Kết thúc trình diễn', 'End presentation'],
    ['Diễn lại từ đầu', 'Restart from step 1'],
    ['Khôi phục dữ liệu gốc', 'Restore original data'],
    ['Bước trước', 'Previous'],
    ['Bước sau', 'Next'],
    ['Nói gì', 'What to say'],
    ['Thao tác trên màn hình', 'On-screen actions'],
    ['Cơ cấu 12 người V4-A (+ SEC ngoài biên chế)', '12-person V4-A structure (+ SEC off-establishment)'],
    ['Cảnh báo đang mở', 'Open alerts'],
    ['Toàn dự án', 'Whole project'],
    ['Phương án dự phòng (standby)', 'Standby option'],
    ['Mô phỏng quyết định', 'Decision simulation'],
    ['Đang dừng', 'Stopped'],
    ['Đã gỡ', 'Lifted'],
    ['Mất hiệu lực', 'Ineffective'],
    ['Có hiệu lực', 'Effective'],
    ['Suy giảm', 'Degraded'],
    ['Chưa xác minh', 'Unverified'],
    ['Chờ xác minh lại', 'Awaiting re-verification'],
    ['Chờ xác minh', 'Awaiting verification'],
    ['Quá hạn', 'Overdue'],
    ['Đang mở', 'Open'],
    ['Đã đóng', 'Closed'],
    ['Đang thi công', 'Under construction'],
    ['Tạm đình chỉ', 'Suspended'],
    ['Đang huy động', 'Mobilising'],
    ['Đang rút quân', 'Demobilising'],
    ['Đã trao thầu', 'Awarded'],
    ['Đủ điều kiện', 'Eligible'],
    ['Chưa đủ điều kiện', 'Not yet eligible'],
    ['Được phép làm việc', 'Permitted to work'],
    ['Tạm dừng có điều kiện', 'Conditional stop'],
    ['Tạm đình chỉ toàn bộ', 'Fully suspended'],
    ['Đạt có điều kiện', 'Conditional pass'],
    ['Chưa áp dụng', 'Not applicable yet'],
    ['Chưa đạt', 'Not met'],
    ['Từ chối', 'Rejected'],
    ['Hợp đồng', 'Contract'],
    ['Nhà thầu', 'Contractor'],
    ['Khu vực', 'Zone'],
    ['Trạng thái', 'Status'],
    ['Hạn', 'Due'],
    ['Tìm kiếm', 'Search'],
    ['Tất cả', 'All'],
    ['Xóa bộ lọc', 'Clear filters'],
    ['Không có kết quả phù hợp', 'No matching results'],
    ['GIẢ ĐỊNH', 'ASSUMED'],
    ['DỮ LIỆU GIẢ ĐỊNH', 'SIMULATED DATA'],
    ['thời điểm mô phỏng', 'simulated time'],
    ['Thời điểm mô phỏng', 'Simulated time']
  ];
  function translateDom(root) {
    if (I18N.lang !== 'en' || !root || typeof document === 'undefined') return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (n) {
      var txt = n.nodeValue;
      if (!txt || !/[À-ỹ]/.test(txt)) return;
      var out = txt;
      PHRASES.forEach(function (pair) {
        if (out.indexOf(pair[0]) >= 0) out = out.split(pair[0]).join(pair[1]);
      });
      if (out !== txt) n.nodeValue = out;
    });
    root.querySelectorAll('[placeholder]').forEach(function (el) {
      var ph = el.getAttribute('placeholder');
      PHRASES.forEach(function (pair) {
        if (ph && ph.indexOf(pair[0]) >= 0) ph = ph.split(pair[0]).join(pair[1]);
      });
      el.setAttribute('placeholder', ph);
    });
  }

  var I18N = {
    lang: 'vi',
    STRINGS: STRINGS,
    t: function (key) {
      var pack = STRINGS[I18N.lang] || STRINGS.vi;
      if (pack[key] !== undefined) return pack[key];
      if (STRINGS.vi[key] !== undefined) return STRINGS.vi[key];
      return key;
    },
    translateDom: translateDom,
    setLang: function (lang) {
      I18N.lang = (lang === 'en') ? 'en' : 'vi';
      document.documentElement.lang = I18N.lang;
      document.querySelectorAll('[data-i18n]').forEach(function (el) {
        el.textContent = I18N.t(el.getAttribute('data-i18n'));
      });
      var note = document.getElementById('enScopeNote');
      if (note) note.hidden = I18N.lang !== 'en';
      var vi = document.getElementById('btnLangVi');
      var en = document.getElementById('btnLangEn');
      if (vi) vi.classList.toggle('active', I18N.lang === 'vi');
      if (en) en.classList.toggle('active', I18N.lang === 'en');
      return I18N.lang;
    }
  };

  window.CCC = window.CCC || {};
  window.CCC.I18N = I18N;
})();
