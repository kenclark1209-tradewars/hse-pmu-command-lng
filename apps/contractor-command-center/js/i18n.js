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
      'app.present': '▶ Bắt đầu trình diễn',
      'app.export': 'Export',
      'app.import': 'Import',
      'app.reset': 'Reset Demo',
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
      'common.simTag': 'Mô phỏng nghiệp vụ — không phải phân quyền thật.'
    },
    en: {
      'app.title': 'Contractor Command Center — Nghi Son LNG',
      'app.subtitle': 'Contractor operations centre · Owner side · EPC execution + Owner assurance',
      'app.demoBadge': 'DEMO — SIMULATED DATA',
      'app.creator': 'Created by Nguyễn Bá Thắng',
      'app.roleLabel': 'SIMULATED ROLE',
      'app.present': '▶ Start presentation',
      'app.export': 'Export',
      'app.import': 'Import',
      'app.reset': 'Reset Demo',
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
      'common.simTag': 'Business simulation — not real delegation.'
    }
  };

  var I18N = {
    lang: 'vi',
    STRINGS: STRINGS,
    t: function (key) {
      var pack = STRINGS[I18N.lang] || STRINGS.vi;
      if (pack[key] !== undefined) return pack[key];
      if (STRINGS.vi[key] !== undefined) return STRINGS.vi[key];
      return key;
    },
    setLang: function (lang) {
      I18N.lang = (lang === 'en') ? 'en' : 'vi';
      document.documentElement.lang = I18N.lang;
      document.querySelectorAll('[data-i18n]').forEach(function (el) {
        el.textContent = I18N.t(el.getAttribute('data-i18n'));
      });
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
