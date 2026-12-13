/* CCC.WsCore — logic thuần V6.1 Personal Workspace (không DOM, test bằng node).
   Một nguồn dữ liệu: Contractor → Contract → Requirement → Document → Review
   → Gate → Work Package → Execution Authorization → Field Assurance → Scorecard.
   Fixture demo (seed.js) KHÔNG dùng ở đây; workspace mở lần đầu là TRỐNG. */
(function () {
  'use strict';
  var VERSION = 'ccc-workspace-v61';
  var seq = 0;
  function uid(prefix) {
    seq++;
    /* Luôn chứa chữ số để mã bản ghi dùng làm mã bằng chứng có cấu trúc
       (evidenceStructured) không bị từ chối ngẫu nhiên khi phần ngẫu
       nhiên không có chữ số. */
    return (prefix || 'ID') + '-' + Date.now().toString(36).toUpperCase() + '-' + seq.toString(36).toUpperCase()
      + Math.floor(Math.random() * 1296).toString(36).toUpperCase() + seq;
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function norm(s) {
    return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd').replace(/Đ/g, 'd').toLowerCase().trim();
  }
  function today(now) {
    var d = now ? new Date(now) : new Date();
    return new Date(d.getTime() + 7 * 3600000).toISOString().slice(0, 10);
  }
  /* Ngày phải tồn tại thật trên lịch (2026-02-31 bị chặn — JS Date tự tràn sang tháng 3). */
  function isDateStr(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
    if (!m) return false;
    var y = +m[1], mo = +m[2], d = +m[3];
    if (mo < 1 || mo > 12 || d < 1 || d > 31) return false;
    var dt = new Date(Date.UTC(y, mo - 1, d));
    return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d;
  }
  function badDateField(data, fields) {
    for (var i = 0; i < fields.length; i++) {
      var v = data && data[fields[i]];
      if (v !== undefined && v !== null && String(v).trim() !== '' && !isDateStr(String(v).trim()))
        return { ok: false, error: 'Ngày không tồn tại hoặc sai định dạng YYYY-MM-DD: ' + fields[i] + ' = ' + v };
    }
    return null;
  }
  function daysBetween(a, b) { return Math.round((new Date(b + 'T00:00:00+07:00') - new Date(a + 'T00:00:00+07:00')) / 86400000); }

  /* ============ CATALOGUE 14 NHÓM (đối chiếu BRS/FRS/R1–R14/Requirement Register/59 quy trình) ============
     obligation: 'law' bắt buộc pháp luật | 'contract' bắt buộc hợp đồng/quy trình dự án | 'proposed' đề xuất.
     Không mặc định hồ sơ đề xuất là bắt buộc pháp luật. approvalStatus: trạng thái phê duyệt của YÊU CẦU. */
  var GROUPS = [
    ['legal', '1 · Pháp lý doanh nghiệp'], ['prequal', '2 · Năng lực / tiền kiểm'],
    ['contract', '3 · Hợp đồng / nghĩa vụ HSSE'], ['hsse-system', '4 · Hệ thống HSSE / HSE Plan / Policy'],
    ['key-personnel', '5 · Tổ chức / nhân sự chủ chốt'], ['workforce', '6 · Danh sách lao động'],
    ['training', '7 · Đào tạo / năng lực'], ['health', '8 · Sức khỏe'],
    ['equipment', '9 · Thiết bị / kiểm định / bảo trì'], ['method', '10 · Method Statement / SWMS / JSA / đánh giá rủi ro'],
    ['insurance', '11 · Bảo hiểm'], ['emergency', '12 · Ứng cứu khẩn cấp'],
    ['environment', '13 · Môi trường'], ['readiness', '14 · Bridging / audit trước huy động / readiness']
  ];
  // [code, group, title, source, gate, obligation, reviewer, dueRule, types, rItem, hard]
  var CAT = [
    ['LEG-01','legal','Giấy chứng nhận đăng ký doanh nghiệp / đăng ký kinh doanh','Pháp luật doanh nghiệp VN hiện hành — xác minh văn bản áp dụng cho pháp nhân','G1','law','A10','Trước tiền kiểm; cập nhật khi thay đổi','all','',1],
    ['LEG-02','legal','Mã số thuế + xác nhận tình trạng thuế (nếu áp dụng)','Pháp luật thuế VN hiện hành','G1','law','A10','Trước tiền kiểm','all','',0],
    ['LEG-03','legal','Giấy phép / chứng chỉ hành nghề theo ngành nghề có điều kiện (nếu phạm vi yêu cầu)','Pháp luật chuyên ngành tương ứng phạm vi — xác minh điều kiện áp dụng','G1','law','A6','Trước tiền kiểm; theo dõi hết hạn','conditional','',1],
    ['LEG-04','legal','Điều lệ / ủy quyền người đại diện ký kết','Hồ sơ pháp lý pháp nhân; yêu cầu hợp đồng','G2','contract','A10','Trước ký hợp đồng','all','',0],
    ['LEG-05','legal','Khai báo nhà thầu phụ + hồ sơ pháp lý từng nhà thầu phụ','0250 khai báo NTP; R13 (PROPOSED — học TotalEnergies, nguồn thứ cấp)','G3','proposed','A6','Trước huy động; cập nhật khi đổi NTP','all','R13',0],
    ['PQ-01','prequal','Bảng câu hỏi năng lực HSE (mẫu 423-01 — chưa đối chiếu bản chính thức)','IOGP 423 GĐ2; Q2 V1.1 (PENDING PROJECT APPROVAL tiêu chí)','G1','contract','A6','Theo lịch tiền kiểm gói thầu','all','',0],
    ['PQ-02','prequal','Hồ sơ HSE-MS hiện hành của nhà thầu (sổ tay/quy trình cốt lõi)','IOGP 423 GĐ2 — đánh giá HSE-MS trước mời thầu','G1','contract','A6','Theo lịch tiền kiểm','all','',0],
    ['PQ-03','prequal','Dữ liệu hiệu quả HSE 3 năm (giờ công, sự cố, TRIR/LTIR tự khai + bằng chứng)','IOGP 423 GĐ2; 0001 §12.2 công thức TRIR/LTIR','G1','contract','A6','Theo lịch tiền kiểm','all','',0],
    ['PQ-04','prequal','Danh mục công việc tương tự đã thực hiện + tham chiếu khách hàng','IOGP 423 GĐ2','G1','contract','A6','Theo lịch tiền kiểm','all','',0],
    ['PQ-05','prequal','HSE Improvement Plan (HSEIP) khi tiền kiểm Đạt có điều kiện','Workflow 06 §3.1 (1.3/1.6); R12 khóa cứng huy động','G1','contract','A6','Deadline ≤90 ngày (PROPOSED)','conditional','R12',1],
    ['CON-01','contract','Hợp đồng đã ký + phụ lục HSSE (HSE Specification/Requirements)','G2: HSE Plan thành phần hợp đồng (06 §2)','G2','contract','A10','Khi trao thầu','all','',1],
    ['CON-02','contract','Quyết định Mode quản lý (1/2/3) riêng cho hợp đồng + căn cứ đánh giá','Q1 V1.1 DESIGN ACCEPTED — quyết Mode từng hợp đồng','G0','contract','A1','Trước trao thầu (G0)','all','',1],
    ['CON-03','contract','Cam kết nghĩa vụ HSSE theo hợp đồng (bảng nghĩa vụ + điều khoản chế tài/dừng việc)','Q13 V1.1 — ghi rõ trong hợp đồng EPC','G2','contract','A6','Khi ký hợp đồng','all','',0],
    ['CON-04','contract','Danh mục phạm vi không được giao thầu phụ (non-subcontractable scope)','Thiết kế V1.1 — kiểm soát giao thầu phụ','G2','contract','A6','Khi ký hợp đồng','all','',0],
    ['CON-05','contract','Bảo lãnh / bảo đảm thực hiện hợp đồng (nếu hợp đồng yêu cầu)','Điều khoản hợp đồng cụ thể','G2','contract','A10','Theo hợp đồng','conditional','',0],
    ['HSSE-01','hsse-system','HSSE Plan đã phê duyệt (nộp trong 30 ngày sau trao thầu)','0250 §8.7 (VERIFIED); R1 khóa cứng','G3','contract','A6','30 ngày sau trao thầu','all','R1',1],
    ['HSSE-02','hsse-system','HSE Policy có chữ ký lãnh đạo nhà thầu','0250 §8.7; R1','G3','contract','A6','Cùng HSSE Plan','all','R1',1],
    ['HSSE-03','hsse-system','Sơ đồ tổ chức HSSE đã phê duyệt + niêm yết công khai','0250 §8.1; R2','G3','contract','A2','Trước huy động','all','R2',0],
    ['HSSE-04','hsse-system','Bộ quy trình HSSE áp dụng (PTW, LOTO, làm việc trên cao, không gian hạn chế… theo phạm vi)','0250; 59 quy trình LNG liên quan phạm vi','G3','contract','A6','Trước huy động','all','',0],
    ['HSSE-05','hsse-system','Kế hoạch kiểm chứng/giám sát (verification plan)','IOGP 423 §6.2; workflow 06 §3.9','G3','contract','A6','Cùng HSSE Plan','all','',0],
    ['KP-01','key-personnel','Danh sách nhân sự chủ chốt + CV/chứng chỉ (HSE Manager, giám sát, PTW Coordinator…)','0250 Phụ lục 2; R6','G3','contract','A2','Trước huy động','all','R6',1],
    ['KP-02','key-personnel','Bằng chứng tỉ lệ nhân sự HSE 1:50/ca','0250 §5.6 (VERIFIED); R6 khóa cứng','G3','contract','A2','Trước huy động; duy trì theo ca','all','R6',1],
    ['KP-03','key-personnel','Quyết định bổ nhiệm / ủy quyền nhân sự chủ chốt','Yêu cầu hợp đồng/HSSE Plan','G3','contract','A10','Trước huy động','all','',0],
    ['KP-04','key-personnel','Kế hoạch thay thế/backup nhân sự chủ chốt','Thiết kế V1.1 (kiêm nhiệm/ủy quyền/backup)','G3','proposed','A2','Trước huy động','all','',0],
    ['WF-01','workforce','Danh sách lao động huy động (Worker ID nội bộ, không lưu số giấy tờ gốc mặc định)','Q-KT6 V1.1; 0210 §2','G3','contract','A10','7 ngày trước huy động (kèm ảnh)','all','R7',1],
    ['WF-02','workforce','Hợp đồng lao động / xác nhận quan hệ lao động + BHXH theo pháp luật (mẫu/xác nhận tổng hợp)','Pháp luật lao động/BHXH VN hiện hành','G3','law','A10','Trước huy động','all','',0],
    ['WF-03','workforce','Lịch nhân lực ≥2 tháng trước huy động, cập nhật hằng tháng','0250 §6; 0990 §8; R11','G3','contract','A10','2 tháng trước huy động','all','R11',0],
    ['WF-04','workforce','Thẻ ID / kiểm soát ra vào đã cấp cho 100% nhân sự huy động','0210 §5.1/§6.2; R7 khóa cứng','G3','contract','A9','Trước vào công trường','all','R7',1],
    ['TR-01','training','Chứng nhận induction 100% nhân sự + thẻ an toàn lao động','0210 §2; R7','G3','contract','A9','Trước làm việc','all','R7',1],
    ['TR-02','training','Chứng chỉ đào tạo an toàn theo nhóm đối tượng (NĐ 44 — xác minh nhóm áp dụng)','Nghị định 44/2016/NĐ-CP (huấn luyện ATVSLĐ) — xác minh hiệu lực/nhóm','G3','law','A9','Trước làm việc; theo dõi hết hạn','conditional','',1],
    ['TR-03','training','Chứng chỉ nghề/chuyên môn cho công việc có yêu cầu (hàn, điện, nâng hạ, lái xe…)','Pháp luật/quy chuẩn chuyên ngành tương ứng','G4','law','A9','Trước từng công việc','conditional','',1],
    ['TR-04','training','Ma trận đào tạo theo vị trí + kế hoạch đào tạo bổ sung','0250; A9 Đào tạo & Năng lực','G3','contract','A9','Trước huy động','all','',0],
    ['TR-05','training','Hồ sơ đào tạo nhận diện mối nguy / Life-Saving Rules dự án','Q7 V1.1 — bộ quy tắc cấp dự án','G4','contract','A9','Trước làm việc','all','',0],
    ['HE-01','health','Khám sức khỏe trước khi làm việc + định kỳ theo quy định','Pháp luật ATVSLĐ/y tế lao động VN hiện hành','G3','law','A9','Trước huy động; định kỳ','all','',1],
    ['HE-02','health','Đánh giá phù hợp công việc đặc thù (làm việc trên cao, không gian hạn chế, lái xe…)','Yêu cầu y tế nghề nghiệp theo công việc','G4','contract','A9','Trước từng công việc','conditional','',0],
    ['HE-03','health','Kế hoạch sơ cấp cứu + danh sách sơ cứu viên + túi/trạm sơ cứu','0250; ứng cứu A8','G3','contract','A8','Trước huy động','all','',0],
    ['EQ-01','equipment','Danh mục thiết bị huy động + hồ sơ đăng ký thiết bị','0250 §13; R8','G3','contract','B-khu vực','Trước huy động','all','R8',0],
    ['EQ-02','equipment','Giấy chứng nhận kiểm định thiết bị có yêu cầu nghiêm ngặt (nâng, áp lực…)','Pháp luật kiểm định ATVSLĐ VN hiện hành; X3 chặn cứng thiết bị','G3','law','B-khu vực','Trước sử dụng; theo dõi hết hạn','conditional','R8',1],
    ['EQ-03','equipment','Hồ sơ bảo trì/bảo dưỡng + kiểm tra trước ca (pre-start check)','0250 §13','G4','contract','B-khu vực','Trước từng ca/công việc','all','',0],
    ['EQ-04','equipment','Thẻ kiểm tra dụng cụ cầm tay hằng quý','0250 §13; R8','G3','contract','B-khu vực','Hằng quý','all','R8',0],
    ['EQ-05','equipment','Chứng chỉ người vận hành thiết bị + giấy phép lái xe/vận hành','Pháp luật chuyên ngành tương ứng','G4','law','A9','Trước vận hành','conditional','',1],
    ['MS-01','method','Method Statement cho phạm vi thi công','0250 §8.3 (SWMS ≥7 ngày); R3 khóa cứng','G3','contract','A6','≥7 ngày trước làm việc','all','R3',1],
    ['MS-02','method','SWMS đã phê duyệt theo Mode (Mode 2: EPC phê duyệt, CĐT kiểm tra)','Q11 V1.1; R3','G4','contract','EPC/A6','≥7 ngày trước công việc','all','R3',1],
    ['MS-03','method','JSA đã rà soát theo luồng 8 bước','0100 §7 (VERIFIED); R4','G4','contract','B-khu vực','Trước từng công việc','all','R4',0],
    ['MS-04','method','Đánh giá rủi ro / HAZID cho phạm vi + biện pháp kiểm soát trọng yếu','Critical Risk; 0100','G3','contract','A6','Trước huy động/công việc','all','',0],
    ['MS-05','method','Kế hoạch nâng hạ / lifting plan cho ca nâng trọng yếu (nếu áp dụng)','Quy trình nâng hạ dự án','G4','contract','A4','Trước ca nâng','conditional','',0],
    ['INS-01','insurance','Bảo hiểm bồi thường lao động / tai nạn lao động','0250 §5.8; R5','G3','contract','A10','Trước làm việc; theo dõi hết hạn','all','R5',1],
    ['INS-02','insurance','Bảo hiểm y tế gồm sơ tán khẩn cấp','0250 §5.8; R5','G3','contract','A10','Trước làm việc','all','R5',1],
    ['INS-03','insurance','Bảo hiểm xe/cơ giới/bên thứ ba','0250 §5.8; R5; pháp luật bảo hiểm bắt buộc TNDS xe cơ giới','G3','law','A10','Trước huy động phương tiện','conditional','R5',0],
    ['INS-04','insurance','Bảo hiểm mọi rủi ro thi công / trách nhiệm dân sự (nếu hợp đồng yêu cầu)','Điều khoản hợp đồng cụ thể','G3','contract','A10','Theo hợp đồng','conditional','',0],
    ['EM-01','emergency','Kế hoạch ứng cứu khẩn cấp của nhà thầu + sơ đồ liên lạc 24/7','ERP dự án; A8 Emergency Readiness Workspace (Q-(a))','G3','contract','A8','Trước huy động','all','',0],
    ['EM-02','emergency','Danh sách đội ứng cứu + trang thiết bị ứng cứu đã kiểm tra','A8; 0130 sơ tán/điểm tập kết','G3','contract','A8','Trước huy động','all','',0],
    ['EM-03','emergency','Bằng chứng diễn tập ứng cứu / sơ tán theo kế hoạch','0130; kế hoạch diễn tập dự án','G5','contract','A8','Theo lịch diễn tập','all','',0],
    ['EM-04','emergency','Phương án PCCC + đội PCCC theo diện áp dụng (xác định theo pháp luật/cơ quan)','X5 V1.1 PENDING PROJECT APPROVAL diện đội','G3','proposed','A8','Trước huy động','conditional','',0],
    ['EN-01','environment','Kế hoạch quản lý môi trường (EMP) cho phạm vi thi công','0910–0940 môi trường; A7','G3','contract','A7','Trước huy động','all','',0],
    ['EN-02','environment','Giấy phép môi trường / xác nhận áp dụng ĐTM-GPMT liên quan phạm vi (nếu áp dụng)','Pháp luật bảo vệ môi trường VN hiện hành — xác minh đối tượng','G2','law','A7','Trước hoạt động thuộc diện','conditional','',1],
    ['EN-03','environment','Kế hoạch quản lý chất thải / hóa chất + SDS','0913/0920 chất thải; quản lý hóa chất','G3','contract','A7','Trước huy động','all','',0],
    ['EN-04','environment','Kế hoạch ứng phó tràn dầu/hóa chất (nếu phạm vi có nguy cơ)','0911/0912 ứng phó tràn','G3','contract','A7','Trước hoạt động có nguy cơ','conditional','',0],
    ['RD-01','readiness','Bridging document đã ký (nối HSE-MS nhà thầu với HSE-MS chủ đầu tư)','IOGP 423 Mode 2; R14 PROPOSED','G3','proposed','A6','Trước huy động','all','R14',0],
    ['RD-02','readiness','Pre-mobilisation audit đã thực hiện + finding nghiêm trọng đã đóng','IOGP 423 §4.2; R9 (mẫu PROPOSED)','G3','contract','A6','Trước huy động','all','R9',0],
    ['RD-03','readiness','Biên bản readiness review / readiness to commence work','IOGP 423 §4.6/§5.2; 0250 §5.5; R10','G3','contract','A2','Trước cho phép làm việc','all','R10',1],
    ['RD-04','readiness','Checklist huy động R1–R14 đầy đủ bằng chứng (GateItem từng mục)','Workflow 06 §3.2 — khóa cứng G3','G3','contract','A2','Trước cho phép làm việc','all','',1],
    ['RD-05','readiness','Kế hoạch rút quân + bàn giao hồ sơ (demobilization)','Workflow 06 §3.6.1; G6','G6','contract','A6','Trước rút quân','all','',0],
    ['RD-06','readiness','Hồ sơ đánh giá cuối hợp đồng + scorecard 4 đầu ra','Workflow 06 §3.6; file 09 §3.3; G7','G7','contract','A6','Đóng hợp đồng','all','',0]
  ];
  var CATALOGUE = CAT.map(function (r) {
    return { code: r[0], group: r[1], title: r[2], source: r[3], gate: r[4], obligation: r[5],
      reviewer: r[6], dueRule: r[7], contractorTypes: r[8], rItem: r[9] || '', hardGate: !!r[10],
      scope: r[8] === 'conditional' ? 'Chỉ khi phạm vi/loại công việc áp dụng — người dùng xác nhận bật/tắt theo hợp đồng'
        : 'Mọi nhà thầu/hợp đồng thuộc phạm vi dự án',
      approvalStatus: r[5] === 'proposed' ? 'Đề xuất — chờ phê duyệt dự án (không dùng làm căn cứ chặn/phạt chính thức)'
        : (r[5] === 'law' ? 'Bắt buộc theo pháp luật — xác minh văn bản/hiệu lực trước khi áp dụng'
          : 'Bắt buộc theo hợp đồng/quy trình dự án — đối chiếu điều khoản đã ký') };
  });
  // Catalogue chính thức HSE Reviewer (127 mục) nạp từ js/register-catalogue.js — thay bản tự dựng ở trên.
  if (typeof window !== 'undefined' && window.CCC && Array.isArray(window.CCC.RegisterCatalogue) && window.CCC.RegisterCatalogue.length) {
    CATALOGUE = window.CCC.RegisterCatalogue;
  } else if (typeof globalThis !== 'undefined' && globalThis.CCC && Array.isArray(globalThis.CCC.RegisterCatalogue)) {
    CATALOGUE = globalThis.CCC.RegisterCatalogue;
  }
  if (CATALOGUE.length < 127 && typeof require === 'function' && typeof module !== 'undefined') {
    try { var rc = require('./register-catalogue.js'); if (rc && rc.catalogue && rc.catalogue.length) CATALOGUE = rc.catalogue; } catch (e) {}
  }
  var OBLIGATION_LABEL = { law: 'Bắt buộc pháp luật', contract: 'Bắt buộc hợp đồng', proposed: 'Đề xuất' };
  var GATES = ['G0','G1','G2','G3','G4','G5','G6','G7'];
  var GATE_NAMES = { G0:'Lập kế hoạch & quyết định Mode', G1:'Tiền kiểm', G2:'Đấu thầu & trao thầu',
    G3:'Huy động — readiness gate', G4:'Bắt đầu từng công việc', G5:'Thi công & kiểm soát',
    G6:'Rút quân', G7:'Đánh giá cuối & đóng hợp đồng' };

  /* ============ WORKSPACE TRỐNG ============ */
  /* Danh mục chức danh chuẩn PA1 — đồng bộ content.json orgChart.chartA1
     (org-hierarchy v2, 12/12/2026). Chỉ nhãn hiển thị; mã vai và thẩm
     quyền trong rules/ws-core không đổi theo nhãn. */
  var HSSE_TEMPLATE = [
    ['A1','Trưởng ban HSE'],['A2','Phó Trưởng ban HSE'],['A3','Kỹ sư An toàn quy trình'],
    ['A4','Control of Work & Interface Coordinator'],['A6','System & Assurance Lead'],['A7','Chuyên viên Môi trường'],
    ['A8','Chuyên viên SKNN & Y tế'],['A9','Chuyên viên Đào tạo & Năng lực'],['A10','Chuyên viên Hồ sơ & Dữ liệu'],
    ['B1','Trưởng khu LNG — Z2'],['B2','Trưởng khu Nhà máy điện — Z3'],['B3','Trưởng khu Biển — Z1'],
    ['SEC','Security Coordinator (ngoài biên chế)']
  ];
  function emptyWorkspace(nowIso) {
    var now = nowIso || new Date().toISOString();
    var st = {
      version: VERSION, mode: 'workspace', snapshot: 'Không gian làm việc cá nhân — dữ liệu trên thiết bị',
      snapshotDatetime: now, scale: 'workspace',
      formulaVersion: 'Scorecard v1.1 — band scoring (trọng số DEMO PARAMETER, chờ phê duyệt trước khi dùng thật)',
      weights: { cc: 30, cow: 15, ncrcapa: 15, competency: 15 },
      meta: { project: '', status: 'Workspace trống — chưa nhập dữ liệu', period: '', fixtureNote: '', sources: [] },
      project: { name: '', owner: '', areas: [], phase: '', milestones: '', scale: '', staffing: '',
        orgModel: 'V4-A (12 người + SEC ngoài biên chế) — mẫu thiết kế đề xuất, chưa bố trí thực tế',
        setupDone: false, createdAt: now },
      currentRole: 'A1',
      hsseTeam: HSSE_TEMPLATE.map(function (r) {
        return { code: r[0], role: r[1], name: '', note: 'Mẫu thiết kế đề xuất (V4-A) — chưa bố trí thực tế' };
      }),
      schemaRev: 2,
      contractors: [], packages: [], participations: [], contracts: [], contractAddenda: [], relationships: [],
      prequalifications: [], scorecardCompany: [], gates: [], gateAssessments: [], gateItems: [],
      workPlans: [], executionAuthorizations: [], tasks: [], obligationTasks: [],
      shifts: [], workerAssignments: [],
      ptw: [], ptwClosed: [], ptwOtherSamples: [], criticalControls: [], controlVerifications: [],
      verificationChecks: [], inspections: [], ncrs: [], ncrsClosed: [], capas: [], incidents: [],
      stopWorks: [], mocs: [], documents: [], requirements: [], requirementVersions: [],
      approvalRecords: [], jsaAssessments: [], audits: [], trainingRecords: [], workers: [],
      equipment: [], workHoursRecords: [], contractHoursYTD: [], portalSubmissions: [],
      duplicateCases: [], disciplinaryActions: [], evaluations: [], attachments: [],
      workforceTotals: { headcountPeak: null, headcountCurrentSnapshot: 0, inducted: 0, inductionRatePct: null,
        newWorkersUnder6Months: 0, firstAiders: 0, hseStaffEPC: 0, ratioHSE: null, note: 'Chưa có dữ liệu lao động.' },
      delegations: [], doNotUseProposals: [], doNotUseDecisions: [], incidentResponses: [],
      auditLog: [{ ts: now, snapshotTs: now, machineTs: now, actor: 'A1', action: 'workspace-created',
        detail: 'Khởi tạo không gian làm việc trống (không nạp dữ liệu giả lập).' }],
      designReferenceKpis: { period: '', totalHoursYTD: null, totalHoursMonth: null, lagging: {}, leading: {}, note: 'Chưa đủ dữ liệu.' },
      swms: [], simops: { note: 'Chưa có kịch bản SIMOPS — tạo từ dữ liệu thật của dự án.', shifts: [], conflictRules: [], scenarios: [] },
      emergencyReadiness: { note: 'Chưa nhập dữ liệu ứng cứu.', teams: [], equipment: [], coverage: [], drills: [], gaps: [], contacts: [] },
      teamProfiles: {},
      simParams: { contractors: 0, headcount: 0, zones: 0, shifts: 1, verificationDemandPct: 100, fieldStaff: 0,
        absenceField: 0, incidentHandling: 0, a10Staff: 1, leaveA10: false, txPerWeek: 0, portalRate: 0,
        errorRate: 0, reworkMins: 0, extraConsultantHrs: 0 },
      uiPrefs: { favorites: [], recent: [], lastRoute: '', lastParams: {}, filters: {} },
      legacyNotice: null
    };
    return st;
  }
  function log(st, action, detail) {
    if (!Array.isArray(st.auditLog)) st.auditLog = [];
    var now = new Date().toISOString();
    st.auditLog.push({ ts: now, snapshotTs: now, machineTs: now, actor: st.currentRole || 'A1', action: action, detail: detail || '' });
  }
  function find(arr, id) { return (arr || []).find(function (x) { return x.id === id; }) || null; }
  /* Phase 1.1-D scale: index nhóm tăng dần cho requirements/documents.
     Ở quy mô 30 nhà thầu/3.000 lao động, requirements ~26 nghìn và
     documents ~1,6 nghìn; quét toàn mảng cho từng yêu cầu/hồ sơ (gate,
     KPI, Daily, sinh checklist huy động) là O(n²). Index khóa theo trường
     định danh không đổi trong mọi luồng ghi chuẩn (contractId/subjectType/
     subjectId/requirementId/id); mảng chỉ tăng bằng push trong các luồng
     đó nên index bổ sung phần tử mới, mảng bị thay/rút ngắn thì dựng lại.
     Chỉ đổi cách tra cứu — không đổi rule/trạng thái/kết quả. */
  var _groupIndexCache = (typeof WeakMap !== 'undefined') ? new WeakMap() : null;
  function groupedIndex(arr, keyName, keyFn) {
    if (!arr || !_groupIndexCache) {
      var plain = {};
      (arr || []).forEach(function (x) {
        var k = keyFn(x); (plain[k] = plain[k] || []).push(x);
      });
      return plain;
    }
    var perArray = _groupIndexCache.get(arr);
    if (!perArray) { perArray = {}; _groupIndexCache.set(arr, perArray); }
    var slot = perArray[keyName];
    if (!slot || slot.len > arr.length) {
      slot = { len: 0, map: {} }; perArray[keyName] = slot;
    }
    for (var i = slot.len; i < arr.length; i++) {
      var k2 = keyFn(arr[i]);
      (slot.map[k2] = slot.map[k2] || []).push(arr[i]);
    }
    slot.len = arr.length;
    return slot.map;
  }
  function requirementsBySubject(st) {
    return groupedIndex(st.requirements || [], 'reqBySubject', function (r) {
      return (r.subjectType || '') + '|' + (r.subjectId || '');
    });
  }
  /* ===== THẨM QUYỀN MÔ PHỎNG MỘT NGUỒN (AUD-E01/E02/E12/E15/E16, 11/12) =====
     Vai hiệu lực = st.currentRole (vai đang mô phỏng, single-user — mô phỏng
     thẩm quyền, KHÔNG phải phân quyền thật/backend). Nguyên tắc:
     (1) DENY-BY-DEFAULT: mọi mutator phải khai danh sách vai trong
         ACTION_ROLES/OPS_ROLES dưới đây; allowed=null/rỗng = CHẶN, không còn
         "mọi vai trừ GUEST". GUEST chỉ đọc. GĐDA/contract-authority chỉ quyết
         việc cấp cao (trao thầu/đình chỉ/Do Not Use ở rules.js), không nhập
         liệu vận hành. EPC chỉ nộp hồ sơ/khai báo của mình + CAPA/PTW theo
         rules.js; SEC chỉ mảng an ninh được giao đích danh.
     (2) Actor khai khác vai mô phỏng = spoof, trừ A1 quản trị workspace cá
         nhân ghi nhận thay — khi đó audit ghi rõ "ghi nhận thay" + vai thật
         A1 (AUD-E12), không ghi hành động dưới tên vai khác một cách mờ vết.
     (3) Quyền kết luận hồ sơ suy từ CHECKER_ROLES có cấu trúc theo mã yêu
         cầu, KHÔNG regex trên chuỗi reviewer tự do (AUD-E01). */
  var ROLE_CODES = ['A1','A2','A3','A4','A6','A7','A8','A9','A10','B1','B2','B3','SEC','EPC','contract-authority','GĐDA','GUEST'];
  var OWNER_ROLES = ['A1','A2','A3','A4','A6','A7','A8','A9','A10','B1','B2','B3'];
  var ACTION_ROLES = {
    'contractor.create': ['A1','A2','A6','A10'],
    'contractor.update': ['A1','A2','A6','A10'],
    'contractor.archive': ['A1','A2','A6'],
    'package.create': ['A1','A2','A6','A10'],
    'contract.create': ['A1','A2','A6','A10','contract-authority'],
    'contract.addendum': ['A1','A2','A6','A10','contract-authority'],
    'relationship.declare': ['A1','A2','A6','A10','EPC'],
    'participation.create': ['A1','A2','A6','A10'],
    'requirement.toggle': ['A1','A2','A6'],
    'requirement.custom': ['A1','A2','A6'],
    'document.submit': OWNER_ROLES.concat(['SEC','EPC']),
    'attachment.register': OWNER_ROLES.concat(['SEC','EPC']),
    'workplan.create': ['A1','A2','A4','A6','B1','B2','B3','EPC'],
    'simops.create': ['A1','A2','A4','B1','B2','B3'],
    'import.commit': ['A1','A2','A6','A10'],
    'workspace.admin': ['A1','A10']
  };
  /* Ma trận theo collection vận hành: tạo/sửa/xoá tách riêng. Xoá CC chỉ
     A1/A2/A4/B-khu vực; xoá lao động chỉ quản trị dữ liệu/đào tạo phía CĐT;
     EPC/SEC/GĐDA không xoá được bản ghi hệ thống (AUD-E02). */
  var OPS_ROLES = {
    workers:            { create: ['A1','A2','A9','A10','EPC'], update: ['A1','A2','A9','A10','EPC'], remove: ['A1','A2','A9','A10'] },
    trainingRecords:    { create: ['A1','A2','A9','EPC'], update: ['A1','A2','A9'] },
    equipment:          { create: ['A1','A2','B1','B2','B3','EPC'], update: ['A1','A2','B1','B2','B3','EPC'] },
    criticalControls:   { create: ['A1','A2','A4','A6','B1','B2','B3'], update: ['A1','A2','A4','B1','B2','B3'], remove: ['A1','A2','A4','B1','B2','B3'] },
    audits:             { create: ['A1','A2','A6'] },
    inspections:        { create: ['A1','A2','A3','A4','A6','A7','A8','A9','B1','B2','B3'] },
    verificationChecks: { create: ['A1','A2','A3','A4','A6','A7','A8','A9','B1','B2','B3'] },
    swms:               { create: ['A1','A2','A4','A6','B1','B2','B3','EPC'] },
    ptw:                { create: ['EPC','A1','A2','A4','B1','B2','B3'] },
    incidents:          { create: OWNER_ROLES.concat(['SEC','EPC']) },
    ncrs:               { create: ['A1','A2','A3','A4','A6','A7','A8','A9','B1','B2','B3'] },
    capas:              { create: ['A1','A2','A6','EPC'] },
    stopWorks:          { create: OWNER_ROLES.concat(['SEC','EPC']) },
    workHoursRecords:   { create: ['A1','A2','A6','A10','EPC'] },
    tasks:              { create: ['A1','A2','A4','A6','B1','B2','B3'] },
    evaluations:        { create: ['A1','A2','A6'] }
  };
  /* QA-N1 (vòng 2): trưởng khu B chỉ thao tác Critical Control thuộc khu vực
     của mình theo sơ đồ PA1 — B1=Z2, B2=Z3, B3=Z1. A1/A2/A4 giữ quyền toàn
     dự án. Khu vực trống/không xác định được mã Z duy nhất = fail-closed với
     B (không chứng minh được thuộc khu mình thì không xoá/sửa/khôi phục). */
  var B_ZONE_RESPONSIBILITY = { B1: 'Z2', B2: 'Z3', B3: 'Z1' };
  function zoneCodeOf(zone) {
    var m = String(zone == null ? '' : zone).toUpperCase().match(/\bZ\s*-?\s*(\d+)\b/g);
    if (!m || m.length !== 1) return '';
    return 'Z' + m[0].replace(/[^0-9]/g, '');
  }
  function ccZoneGuard(role, zone, actionLabel) {
    var own = B_ZONE_RESPONSIBILITY[role];
    if (!own) return null;
    var z = zoneCodeOf(zone);
    if (z === own) return null;
    return { ok: false, blocked: true, code: 'ZONE_NOT_RESPONSIBLE',
      error: role + ' phụ trách khu vực ' + own + ' (sơ đồ PA1) — không được '
        + (actionLabel || 'thao tác') + ' kiểm soát trọng yếu ở khu vực '
        + (z || '(chưa xác định khu vực)') + '. Chuyển trưởng khu phụ trách hoặc leo thang A1/A2/A4.' };
  }
  function evidenceRefOf(opts, data) {
    opts = opts || {}; data = data || {};
    return String(opts.evidenceRef || opts.evidence || data.evidenceRef || data.evidence
      || data.inspectionEvidenceRef || data.verificationEvidenceRef || '').trim();
  }
  /* V7 P0: bằng chứng phải là mã biên bản có cấu trúc (khớp rules.evidenceOk),
     checkbox/chuỗi tự do không thay bằng chứng. */
  function evidenceStructured(v) {
    var t = String(v == null ? '' : v).trim();
    return t.length >= 5 && /^[A-Za-z0-9][A-Za-z0-9\-_\/.]*$/.test(t) && /[0-9]/.test(t) && /[-_\/]/.test(t);
  }
  /* OWNER DECISION V2.0 (13/12/2026) — Giai đoạn 1: gói quản lý trực tiếp mặc
     định Chủ đầu tư kiêm Tổng thầu, một hệ HSSE thống nhất; Mode 2 giữ cho gói
     EPC độc lập, không tự chuyển dữ liệu cũ. Phân cấp ký PTW/SWMS theo năng
     lực/loại việc/rủi ro/khu vực/ca/custody chưa duyệt = PENDING APPROVAL,
     không mặc định A1 ký mọi thứ. 1:50 (HSSE nhà thầu) và 1:10 (giám sát) là
     tham số cấu hình tham chiếu, chưa phải định mức. Scorecard (đánh giá nhà
     thầu theo kỳ) tách khỏi Operational KPI (vận hành hằng ngày). */
  var GOVERNANCE_V7 = {
    decision: 'OWNER DECISION V2.0 — 13/12/2026, Giai đoạn 1',
    defaultModel: 'Chủ đầu tư kiêm Tổng thầu — quản lý trực tiếp nhà thầu, một hệ HSSE thống nhất',
    mode2: 'Giữ cho gói EPC độc lập; không tự chuyển dữ liệu cũ sang mô hình trực tiếp',
    ptw: 'PTW tập trung; EA = điều kiện sẵn sàng phạm vi, PTW = kiểm soát việc cụ thể, không phê duyệt trùng lặp; phân cấp cấp phép PENDING APPROVAL',
    swms: 'SWMS hai khóa Ban thi công + Ban HSSE (gói trực tiếp); người lập khác người phê duyệt',
    simops: 'Ban thi công điều phối giao diện; Ban HSSE quản trị điều kiện an toàn; custody theo đơn vị được ủy quyền',
    staffing: { corePA1: 12, flexibleResources: true,
      contractorHseRatioRef: '1:50', supervisorRatioRef: '1:10',
      ratioStatus: 'Tham số cấu hình tham chiếu — chưa phải định mức, PENDING APPROVAL khi áp dụng' },
    pendingApproval: ['Phân cấp issuer PTW theo loại việc/rủi ro/khu vực/ca + trực đêm/cuối tuần',
      'Danh mục SWMS life-critical và cấp ký hai khóa theo rủi ro', 'Ma trận SIMOPS/custody chi tiết',
      'Thang điểm Scorecard và hệ quả hợp đồng', 'Định mức nhân sự HSSE/giám sát (1:50, 1:10)']
  };

  /* PTW trong workspace luôn là ghi nhận/mô phỏng: phân cấp cấp phép tập
     trung chưa duyệt (PENDING APPROVAL), không phải giấy phép thật. Mọi
     đường tạo/nạp PTW ghi đè authorityStatus về chuẩn này hoặc dạng
     PENDING APPROVAL tương đương — không giữ trạng thái tự phong. */
  var PTW_AUTHORITY_PENDING = 'PENDING APPROVAL — ghi nhận/mô phỏng PTW, không phải giấy phép thật; phân cấp cấp phép chờ phê duyệt (OWNER DECISION V2.0)';
  function swmsTwoLockOk(sw) {
    return !!sw && String(sw.constructionLockBy || '').trim() !== ''
      && String(sw.hsseLockBy || '').trim() !== ''
      && statusKey(sw.constructionLockBy) !== statusKey(sw.hsseLockBy);
  }
  function swmsApprovedOk(sw) {
    return !!sw && (sw.approved === true || /da phe duyet|^da duyet$/.test(norm(sw.status || '')));
  }
  /* ===== CỔNG NGHĨA VỤ (Phase 1.1 A1 — OWNER REVIEW 13/12) =====
     Chưa sinh nhiệm vụ ≠ tuân thủ: cổng xác định nghĩa vụ áp dụng ngay
     tại điểm quyết định (V7Command.obligationGateEvaluate đồng bộ nhiệm
     vụ theo hợp đồng/sự kiện hiện có rồi đánh giá 7 trạng thái theo
     phạm vi hợp đồng/người/thiết bị/gói việc/khu vực). Nghĩa vụ không
     liên quan phạm vi không chặn oan; nghĩa vụ PTW_REQUESTED chặn đúng
     bước cấp PTW, không chặn EA. Khi module V7 chưa nạp (chỉ xảy ra ở
     test nạp từng phần — index.html luôn nạp đủ), fallback lọc nhiệm vụ
     đã sinh như trước. */
  function obligationGateBlockers(st, action, contractId, now, scope) {
    var v7 = (typeof window !== 'undefined' && window.CCC && window.CCC.V7Command) || null;
    if (v7 && v7.obligationGateBlockers && st && (st.contracts || []).length)
      return v7.obligationGateBlockers(st, action, contractId, now, scope || {});
    var tasks = (st && st.obligationTasks) || [];
    var nowMs = now ? new Date(now).getTime() : Date.now();
    if (isNaN(nowMs)) nowMs = Date.now();
    return tasks.filter(function (t) {
      if (!t || t.state === 'VERIFIED' || t.lifecycleStatus === 'NOT_APPLICABLE') return false;
      if (!t.blocking || (t.blocking.blocks || []).indexOf(action) < 0) return false;
      if (t.eventType === 'PTW_REQUESTED' && action === 'WORK_START') return false;
      var inScope = !contractId || t.contractId === contractId
        || t.subjectType === 'project' || (!t.contractId && !t.subjectType);
      if (!inScope) return false;
      if (scope) {
        if (t.subjectType === 'worker' && Array.isArray(scope.workerIds)
            && scope.workerIds.indexOf(t.subjectId) < 0) return false;
        if (t.subjectType === 'equipment' && Array.isArray(scope.equipmentIds)
            && scope.equipmentIds.indexOf(t.subjectId) < 0) return false;
        if (t.subjectType === 'workPackage' && scope.workPlanId
            && t.subjectId !== scope.workPlanId) return false;
      }
      var dueMs = t.dueAt ? new Date(t.dueAt).getTime() : NaN;
      return isNaN(dueMs) || dueMs <= nowMs;
    });
  }
  function obligationGateReasons(st, action, contractId, now, scope) {
    var v7 = (typeof window !== 'undefined' && window.CCC && window.CCC.V7Command) || null;
    if (v7 && v7.obligationGateReasons && st && (st.contracts || []).length)
      return v7.obligationGateReasons(st, action, contractId, now, scope || {});
    return obligationGateBlockers(st, action, contractId, now, scope).map(function (t) {
      return 'Nghĩa vụ chặn cổng ' + action + ' chưa xác minh: ' + t.id
        + (t.title ? ' · ' + t.title : '') + ' (trạng thái ' + (t.state || 'OPEN')
        + (t.dueAt ? ', hạn ' + String(t.dueAt).slice(0, 10) : ', không hạn cứng — theo sự kiện')
        + ') — nộp bằng chứng liên kết bản ghi thật và xác minh đúng thẩm quyền nghĩa vụ trước khi qua cổng.';
    });
  }
  /* ===== NĂNG LỰC GIÁM SÁT TRỰC TIẾP (QA vòng 1, lỗ 3) =====
     Tiêu chí tạm thời bám dữ liệu hiện có, KHÔNG bịa định mức:
     (1) chức danh/vai trò giám sát-quản lý tuyến (line management):
         giám sát/supervisor/quản lý/manager/đội trưởng/tổ trưởng/
         foreman/chỉ huy/trưởng nhóm/team lead/superintendent; và
     (2) căn cứ bổ nhiệm/năng lực kiểm chứng được: yêu cầu MOB-W-SUP
         (quyết định bổ nhiệm + CV giám sát) đã đạt trong checklist huy
         động, HOẶC mã quyết định bổ nhiệm có cấu trúc
         (appointmentRef/supervisorEvidenceRef), HOẶC chứng chỉ đào tạo
         giám sát còn hiệu lực đã xác minh.
     Cờ tự khai (isSupervisor) hoặc đủ compliance lao động phổ thông
     không thay hai căn cứ trên. Chuẩn năng lực chi tiết theo loại
     việc/rủi ro, kinh nghiệm tối thiểu và tỉ lệ giám sát 1:10 vẫn
     PENDING APPROVAL — chưa áp như định mức. */
  var SUPERVISOR_TITLE_RE = /giam sat|supervisor|quan ly|manager|doi truong|to truong|foreman|chi huy|truong nhom|team lead|superintendent|line management/;
  function supervisorCompetence(st, worker, now) {
    var reasons = [];
    if (!worker) return { ok: false, reasons: ['không tìm thấy bản ghi giám sát trong danh sách huy động'] };
    var title = norm([worker.role, worker.workType, worker.position, worker.jobTitle].join(' '));
    if (!SUPERVISOR_TITLE_RE.test(title))
      reasons.push('chức danh/vai trò "' + (worker.role || worker.workType || '(chưa khai)')
        + '" không phải vai giám sát/quản lý tuyến (line management)');
    var supReq = subjectRequirements(st, 'worker', worker.id)
      .find(function (r) { return r.catalogueCode === 'MOB-W-SUP'; });
    var appointmentOk = evidenceStructured(worker.appointmentRef || worker.supervisorEvidenceRef
      || worker.appointmentEvidenceRef || '');
    var trainingOk = (st.trainingRecords || []).some(function (t) {
      return t.workerId === worker.id && t.verificationStatus !== 'pending'
        && SUPERVISOR_TITLE_RE.test(norm([t.title, t.course, t.type].join(' ')))
        && (!t.expiryDate || (isDateStr(t.expiryDate) && t.expiryDate >= today(now)));
    });
    if (!(supReq && requirementStatus(st, supReq, now).satisfied) && !appointmentOk && !trainingOk)
      reasons.push('chưa có căn cứ bổ nhiệm/năng lực giám sát kiểm chứng được '
        + '(MOB-W-SUP quyết định bổ nhiệm + CV đã đạt, hoặc mã quyết định bổ nhiệm, '
        + 'hoặc chứng chỉ đào tạo giám sát còn hiệu lực đã xác minh)');
    return { ok: reasons.length === 0, reasons: reasons,
      criterion: 'Chức danh giám sát/quản lý tuyến + căn cứ bổ nhiệm/năng lực (MOB-W-SUP/mã bổ nhiệm/chứng chỉ giám sát); chuẩn chi tiết + tỉ lệ 1:10 PENDING APPROVAL' };
  }
  function actorRoleOf(v) {
    var t = String(v == null ? '' : v).trim();
    if (!t) return '';
    for (var i = 0; i < ROLE_CODES.length; i++) {
      var r = ROLE_CODES[i];
      if (t === r || t.indexOf(r + ' ') === 0 || t.indexOf(r + '—') === 0 || t.indexOf(r + '-') === 0
          || t.indexOf(r + '·') === 0 || t.indexOf(r + ':') === 0) return r;
    }
    return '';
  }
  /* AUD-E12: A1 ghi nhận thay vai khác phải để lại dấu vết tường minh ngay
     trong auditLog: actor = vai thật A1, onBehalfOf = vai được ghi thay. */
  function logOnBehalf(st, claimed, actionLabel) {
    if (!st || !claimed || claimed === st.currentRole) return;
    if (!Array.isArray(st.auditLog)) st.auditLog = [];
    var last = st.auditLog[st.auditLog.length - 1];
    var nowMs = Date.now();
    if (last && last.action === 'actor-on-behalf' && last.onBehalfOf === claimed
        && last.detail.indexOf(actionLabel || '') >= 0 && nowMs - (last._ms || 0) < 2000) return;
    var now = new Date(nowMs).toISOString();
    st.auditLog.push({ ts: now, snapshotTs: now, machineTs: now, _ms: nowMs,
      actor: st.currentRole, recordedBy: st.currentRole, simulatedRole: st.currentRole,
      onBehalfOf: claimed, action: 'actor-on-behalf',
      detail: 'Ghi nhận thay vai ' + claimed + ' bởi ' + st.currentRole
        + ' (vai thật đang mô phỏng: ' + st.currentRole + ') — ' + (actionLabel || 'thao tác')
        + '. Mô phỏng single-user: đây là ghi nhận thay, không phải ' + claimed + ' tự thực hiện.' });
  }
  function assertActor(st, opts, allowed, actionLabel) {
    opts = opts || {};
    var current = (st && st.currentRole) || '';
    if (!current || ROLE_CODES.indexOf(current) < 0)
      return { ok: false, blocked: true, code: 'ROLE_NOT_AUTHORIZED',
        error: 'Chưa xác định vai trò mô phỏng hợp lệ — không thực hiện ' + (actionLabel || 'thao tác') + '.' };
    var claimed = actorRoleOf(opts.actor || opts.actorRole || opts.role || '');
    if (current === 'GUEST')
      return { ok: false, blocked: true, code: 'ROLE_NOT_AUTHORIZED',
        error: 'Khách xem (GUEST) chỉ đọc — không được ' + (actionLabel || 'thay đổi dữ liệu')
          + (claimed ? ' (khai actor "' + claimed + '" không nâng quyền được)' : '') + '.' };
    if (claimed && claimed !== current && current !== 'A1')
      return { ok: false, blocked: true, code: 'ACTOR_SPOOF',
        error: 'Actor khai "' + claimed + '" không trùng vai đang mô phỏng "' + current
          + '" — không thao tác thay vai khác. Hãy đổi vai mô phỏng rồi thực hiện lại.' };
    var effective = claimed || current;
    /* Deny-by-default (AUD-E02): không khai danh sách vai = không ai được làm. */
    if (!allowed || !allowed.length)
      return { ok: false, blocked: true, code: 'ROLE_NOT_AUTHORIZED',
        error: 'Thao tác "' + (actionLabel || 'thay đổi dữ liệu') + '" chưa được khai thẩm quyền trong ma trận ACTION_ROLES — mặc định chặn (deny-by-default).' };
    if (allowed.indexOf(effective) < 0)
      return { ok: false, blocked: true, code: 'ROLE_NOT_AUTHORIZED',
        error: 'Vai ' + effective + ' không có thẩm quyền ' + (actionLabel || 'thực hiện thao tác này')
          + ' (thẩm quyền: ' + allowed.join('/') + ').' };
    if (claimed && claimed !== current) logOnBehalf(st, claimed, actionLabel);
    return null;
  }
  /* ===== CHECKER_ROLES: vai CĐT được kết luận hồ sơ theo từng mã catalogue =====
     Suy từ cột reviewer/checker_v4a của catalogue 127 mục nhưng đã tách rõ:
     - EPC/nhà thầu (lập/phê duyệt nội bộ Mode 2, khai báo, giảng dạy, thực
       hiện, thu thập) KHÔNG BAO GIỜ là checker phía CĐT (AUD-E01).
     - A10 (lưu hồ sơ/ghi nhận/báo cáo) chỉ là checker ở mục thuần hành chính
       được chỉ định rõ dưới đây (đối soát/dữ liệu/danh bạ/quy trình khai báo);
       A10 không kết luận thay chuyên môn (AUD-E16).
     - SEC chỉ checker mảng an ninh/ra vào/thẻ được giao đích danh.
     - Chủ thể ngoài hệ vai (IPMT/Legal-Contracts, HR, Finance, TVĐL) ghi ở
       EXTERNAL_CONFIRMATION: kết luận Đạt phải kèm mã văn bản xác nhận ngoài
       hệ thống (externalConfirmationRef) do checker CĐT ghi nhận — không ai
       trong hệ vai tự đóng vai IPMT/HR (AUD-E16).
     - A1/A2 (Trưởng/Phó ban) là cấp leo thang kết luận mọi mục, cộng thêm
       khi tra checkerRolesFor — không ghi lặp trong bảng. */
  var CHECKER_ROLES = {
    'DR-01-01':'A6','DR-01-02':'A6','DR-01-03':'A6','DR-01-04':'A6 A3 A4 B1 B2 B3',
    'DR-01-05':'A6','DR-01-06':'A6','DR-01-07':'A10','DR-01-08':'A6',
    'DR-02-01':'A6','DR-02-02':'A6','DR-02-03':'A6','DR-02-04':'A6','DR-02-05':'A6',
    'DR-02-06':'A6','DR-02-07':'A6','DR-02-08':'A6 A9 A7 A8','DR-02-09':'A6','DR-02-10':'A6',
    'DR-03-01':'A6','DR-03-02':'A6','DR-03-03':'A6','DR-03-04':'A6','DR-03-05':'A6',
    'DR-03-06':'A6','DR-03-07':'A6','DR-03-08':'A10 A6','DR-03-09':'A6',
    'DR-04-01':'A6','DR-04-02':'A6','DR-04-03':'A8 A6','DR-04-04':'A7 A6',
    'DR-04-05':'SEC A6','DR-04-06':'A8 A6','DR-04-07':'A6 A4 B1 B2 B3','DR-04-08':'A6',
    'DR-04-09':'A6 B1 B2 B3','DR-04-10':'A6 B1 B2 B3',
    'DR-05-01':'','DR-05-02':'A9','DR-05-03':'A9 B1 B2 B3','DR-05-04':'A6 A9',
    'DR-05-05':'A9','DR-05-06':'B1 B2 B3','DR-05-07':'A6','DR-05-08':'A8',
    'DR-06-01':'A10 A9','DR-06-02':'A9 SEC A10','DR-06-03':'SEC A9 A8','DR-06-04':'A6',
    'DR-06-05':'SEC','DR-06-06':'A9 B1 B2 B3','DR-06-07':'A10 A6','DR-06-08':'SEC',
    'DR-07-01':'A9 SEC','DR-07-02':'A9','DR-07-03':'A9','DR-07-04':'A9 B1 B2 B3 A4',
    'DR-07-05':'A9 A4 B1 B2 B3 SEC','DR-07-06':'A9 B1 B2 B3 SEC','DR-07-07':'A9 A8',
    'DR-07-08':'A9 B1 B2 B3','DR-07-09':'A9','DR-07-10':'A8 A9',
    'DR-08-01':'A8','DR-08-02':'A8','DR-08-03':'A8 A6 A7','DR-08-04':'A8 A7',
    'DR-08-05':'A8','DR-08-06':'A8 SEC','DR-08-07':'A8 SEC',
    'DR-09-01':'B1 B2 B3','DR-09-02':'B1 B2 B3 A6 A3','DR-09-03':'B1 B2 B3',
    'DR-09-04':'B1 B2 B3','DR-09-05':'B1 B2 B3','DR-09-06':'B1 B2 B3 A4 A3',
    'DR-09-07':'B1 B2 B3 A9','DR-09-08':'A4 B1 B2 B3 A3','DR-09-09':'B1 B2 B3',
    'DR-09-10':'B1 B2 B3 SEC','DR-09-11':'B1 B2 B3 A6 A8','DR-09-12':'B1 B2 B3 A9',
    'DR-10-01':'A6 A4 B1 B2 B3','DR-10-02':'A6 B1 B2 B3','DR-10-03':'B1 B2 B3',
    'DR-10-04':'B1 B2 B3','DR-10-05':'A4 B1 B2 B3','DR-10-06':'A4 B1 B2 B3 A3',
    'DR-10-07':'A6 A8 A7 B1 B2 B3','DR-10-08':'A4 B1 B2 B3','DR-10-09':'A4 B1 B2 B3',
    'DR-11-01':'A6','DR-11-02':'A8','DR-11-03':'B1 B2 B3 SEC','DR-11-04':'A6',
    'DR-11-05':'A6','DR-11-06':'A10 A6',
    'DR-12-01':'A8 SEC','DR-12-02':'A8 B1 B2 B3 SEC','DR-12-03':'A8 A9',
    'DR-12-04':'A8 B1 B2 B3 SEC','DR-12-05':'A7 A8 B3','DR-12-06':'A8 SEC A10',
    'DR-12-07':'A8 B1 B2 B3 SEC','DR-12-08':'B3 A8 SEC','DR-12-09':'A8',
    'DR-13-01':'A7','DR-13-02':'A7 A6','DR-13-03':'A7 B1 B2 B3','DR-13-04':'A7',
    'DR-13-05':'A7 B1 B2 B3 A8','DR-13-06':'A7 B1 B2 B3 A3','DR-13-07':'A7 B3',
    'DR-13-08':'A7','DR-13-09':'A7 B1 B2 B3','DR-13-10':'A7','DR-13-11':'A8 A7',
    'DR-14-01':'A6','DR-14-02':'A6 A4','DR-14-03':'A6 A8 A7 SEC','DR-14-04':'',
    'DR-14-05':'A6 B1 B2 B3','DR-14-06':'A6 B1 B2 B3','DR-14-07':'A6',
    'DR-14-08':'A6 A9','DR-14-09':'A6 SEC','DR-14-10':'A3'
  };
  var EXTERNAL_CONFIRMATION = {
    'DR-01-01':'IPMT/Legal-Contracts','DR-01-02':'IPMT/Legal-Contracts',
    'DR-01-03':'IPMT/Legal-Contracts','DR-01-05':'IPMT/Legal-Contracts',
    'DR-01-07':'IPMT/Finance-Contracts','DR-02-10':'IPMT/HR',
    'DR-03-01':'IPMT/Legal-Contracts','DR-03-03':'IPMT/Legal-Contracts',
    'DR-04-03':'HR','DR-04-10':'HR','DR-06-04':'HR','DR-06-05':'HR',
    'DR-08-02':'HR','DR-08-07':'HR','DR-11-01':'IPMT/Contracts',
    'DR-11-04':'IPMT/Contracts','DR-11-05':'IPMT/Contracts/Legal',
    'DR-11-06':'IPMT/Contracts','DR-13-01':'IPMT/Legal','DR-13-09':'HR',
    'DR-13-11':'HR','DR-14-07':'TVĐL/IPMT'
  };
  /* Mục thuần hành chính A10 được kết luận (chỉ định rõ — AUD-E16). */
  var ADMIN_ONLY_CODES = ['DR-01-07','DR-03-08','DR-06-01','DR-06-02','DR-06-07','DR-11-06','DR-12-06'];
  var GROUP_CHECKER_FALLBACK = {
    legal: ['A6'], prequal: ['A6'], contract: ['A6'], 'hsse-system': ['A6'],
    'key-personnel': ['A9'], workforce: ['A9'], training: ['A9'], health: ['A8'],
    equipment: ['B1','B2','B3'], method: ['A6','A4','B1','B2','B3'],
    insurance: ['A6'], emergency: ['A8'], environment: ['A7'], readiness: ['A6']
  };
  function checkerRolesFor(req) {
    var roles = [];
    function add(list) { (list || []).forEach(function (r) { if (roles.indexOf(r) < 0) roles.push(r); }); }
    var code = req && req.catalogueCode;
    if (code && Object.prototype.hasOwnProperty.call(CHECKER_ROLES, code)) {
      add(String(CHECKER_ROLES[code]).split(/\s+/).filter(Boolean));
    } else if (req && Array.isArray(req.checkerRoles) && req.checkerRoles.length) {
      /* Yêu cầu tự thêm: checkerRoles cấu trúc do người tạo khai, lọc cứng —
         EPC/GUEST/GĐDA/contract-authority không bao giờ là checker; A10 chỉ
         khi mục được đánh dấu thuần hành chính (adminOnly). Chuỗi reviewer
         tự do không cấp quyền. */
      add(req.checkerRoles.filter(function (r) {
        return OWNER_ROLES.indexOf(r) >= 0 || r === 'SEC';
      }).filter(function (r) { return r !== 'A10' || req.adminOnly === true; }));
      if (!roles.length) add(['A6']);
    } else if (req && req.subjectType === 'worker') add(['A9','A8']);
    else if (req && req.subjectType === 'equipment') add(['B1','B2','B3']);
    else if (req && req.subjectType === 'work') add(['A6','A4','B1','B2','B3']);
    else add((req && GROUP_CHECKER_FALLBACK[req.group]) || ['A6']);
    add(['A1','A2']); // leo thang Trưởng/Phó ban
    return roles;
  }
  function externalConfirmationFor(req) {
    if (!req) return '';
    if (EXTERNAL_CONFIRMATION[req.catalogueCode]) return EXTERNAL_CONFIRMATION[req.catalogueCode];
    return String(req.externalConfirmation || '').trim();
  }
  var FIELD_LABELS_VI = { name: 'Tên pháp nhân', contractorId: 'Nhà thầu', contractId: 'Hợp đồng',
    title: 'Tên/tiêu đề', reason: 'Lý do', code: 'Mã', catalogueCode: 'Mã yêu cầu hồ sơ',
    hoursWorked: 'Số giờ công', taxCode: 'Mã số thuế', contactEmail: 'Email liên hệ' };
  function reqFields(data, fields) {
    var miss = fields.filter(function (f) { return data[f] === undefined || data[f] === null || String(data[f]).trim() === ''; });
    return miss.length ? { ok: false, error: 'Thiếu trường bắt buộc: ' + miss.map(function (f) { return FIELD_LABELS_VI[f] || f; }).join(', ') } : null;
  }

  /* ============ ĐĂNG KÝ NHÀ THẦU / GÓI THẦU / HỢP ĐỒNG ============ */
  /* F5: trạng thái pháp nhân chỉ theo vòng đời cố định — KHÔNG có giá trị "Đủ điều kiện"
     gõ tay/tự phong; đủ điều kiện chỉ là kết quả Stage-Gate của từng hợp đồng. */
  var CONTRACTOR_STATUSES = ['Mới đăng ký — chưa đánh giá', 'Đang tiền kiểm',
    'Đạt tiền kiểm — chờ hồ sơ huy động', 'Đang huy động', 'Đang thi công',
    'Tạm dừng', 'Đã hoàn thành hợp đồng', 'Đã lưu trữ'];
  function addContractor(st, data) {
    var _g = assertActor(st, (typeof opts !== 'undefined' ? opts : (typeof data !== 'undefined' ? data : {})), ACTION_ROLES['contractor.create'], 'tạo nhà thầu'); if (_g) return _g;
    data = data || {};
    var bad = reqFields(data, ['name']); if (bad) return bad;
    if (data.contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(data.contactEmail).trim()))
      return { ok: false, error: 'Email liên hệ không đúng định dạng email: ' + data.contactEmail };
    var code = (data.code || data.id || '').trim();
    if (code && st.contractors.some(function (c) { return norm(c.id) === norm(code); }))
      return { ok: false, error: 'Trùng mã nhà thầu: ' + code };
    if (data.taxCode && st.contractors.some(function (c) { return c.taxCode && norm(c.taxCode) === norm(data.taxCode) && !c.archived; }))
      return { ok: false, error: 'Trùng mã số thuế/đăng ký với pháp nhân đã có: ' + data.taxCode };
    var c = { id: code || uid('NT'), type: data.type || 'Nhà thầu', name: data.name.trim(),
      taxCode: data.taxCode || '', registrationNo: data.registrationNo || '', address: data.address || '',
      contactName: data.contactName || '', contactEmail: data.contactEmail || '', contactPhone: data.contactPhone || '',
      representatives: Array.isArray(data.representatives) ? data.representatives : [],
      status: 'Mới đăng ký — chưa đánh giá', archived: false, doNotUse: false,
      createdAt: new Date().toISOString(), history: [{ at: new Date().toISOString(), action: 'created', detail: 'Đăng ký pháp nhân. Chưa có trạng thái đủ điều kiện.' }] };
    st.contractors.push(c);
    log(st, 'contractor-created', 'Đăng ký nhà thầu ' + c.id + ' — ' + c.name + ' (chưa đủ điều kiện, cần tiền kiểm/hồ sơ).');
    return { ok: true, contractor: c, nextSteps: ['Tạo gói thầu/hợp đồng', 'Thiết lập danh mục hồ sơ theo hợp đồng', 'Tiền kiểm (G1)', 'Readiness huy động (G3)'] };
  }
  function updateContractor(st, id, patch) {
    var _g = assertActor(st, (typeof opts !== 'undefined' ? opts : (typeof data !== 'undefined' ? data : {})), ACTION_ROLES['contractor.update'], 'sửa nhà thầu'); if (_g) return _g;
    patch = patch || {};
    var c = find(st.contractors, id); if (!c) return { ok: false, error: 'Không tìm thấy nhà thầu ' + id };
    if (patch.name !== undefined && !String(patch.name).trim())
      return { ok: false, error: 'Thiếu trường bắt buộc: Tên pháp nhân (không được để trống khi sửa).' };
    if (patch.status !== undefined && CONTRACTOR_STATUSES.indexOf(patch.status) < 0)
      return { ok: false, error: 'Trạng thái pháp nhân phải chọn theo vòng đời (' + CONTRACTOR_STATUSES.join(' · ')
        + '). Không tự ghi "Đủ điều kiện" — trạng thái đó chỉ do Stage-Gate từng hợp đồng kết luận.' };
    if (patch.taxCode !== undefined && String(patch.taxCode).trim()
        && st.contractors.some(function (x) { return x.id !== id && x.taxCode && norm(x.taxCode) === norm(patch.taxCode) && !x.archived; }))
      return { ok: false, error: 'Trùng mã số thuế/đăng ký với pháp nhân đã có: ' + patch.taxCode };
    if (patch.contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(patch.contactEmail).trim()))
      return { ok: false, error: 'Email liên hệ không đúng định dạng email: ' + patch.contactEmail };
    ['name','type','taxCode','registrationNo','address','contactName','contactEmail','contactPhone','status'].forEach(function (k) {
      if (patch[k] !== undefined) c[k] = typeof patch[k] === 'string' ? patch[k].trim() : patch[k];
    });
    if (patch.status !== undefined) c.archived = patch.status === 'Đã lưu trữ';
    if (Array.isArray(patch.representatives)) c.representatives = patch.representatives;
    c.history = c.history || []; c.history.push({ at: new Date().toISOString(), action: 'updated', detail: Object.keys(patch).join(', ') });
    log(st, 'contractor-updated', 'Cập nhật nhà thầu ' + id);
    return { ok: true, contractor: c };
  }
  function archiveContractor(st, id, archived) {
    var _g = assertActor(st, (typeof opts !== 'undefined' ? opts : (typeof data !== 'undefined' ? data : {})), ACTION_ROLES['contractor.archive'], 'lưu trữ nhà thầu'); if (_g) return _g;
    var c = find(st.contractors, id); if (!c) return { ok: false, error: 'Không tìm thấy nhà thầu ' + id };
    c.archived = archived !== false;
    c.status = c.archived ? 'Đã lưu trữ' : 'Mới đăng ký — chưa đánh giá';
    log(st, c.archived ? 'contractor-archived' : 'contractor-unarchived', 'Nhà thầu ' + id);
    return { ok: true, contractor: c };
  }
  function searchContractors(st, q, opts) {
    opts = opts || {}; var nq = norm(q);
    return st.contractors.filter(function (c) {
      if (!opts.includeArchived && c.archived) return false;
      if (!nq) return true;
      return norm([c.id, c.name, c.type, c.taxCode, c.contactName].join(' ')).indexOf(nq) >= 0;
    });
  }
  function addPackage(st, data) {
    var _g = assertActor(st, (typeof opts !== 'undefined' ? opts : (typeof data !== 'undefined' ? data : {})), ACTION_ROLES['package.create'], 'tạo gói thầu'); if (_g) return _g;
    data = data || {}; var bad = reqFields(data, ['name']); if (bad) return bad;
    var badPkgDate = badDateField(data, ['plannedStart', 'plannedEnd']); if (badPkgDate) return badPkgDate;
    var p = { id: (data.code || '').trim() || uid('GT'), name: data.name.trim(), scope: data.scope || '',
      zone: data.zone || '', mode: data.mode || 'Mode 2',
      profile: normalizeProfile(data.profile || data),
      plannedWorkers: Number(data.plannedWorkers) || 0, plannedEquipment: Number(data.plannedEquipment) || 0,
      status: ['Dự kiến — chưa trao thầu', 'Đang đấu thầu', 'Đã trao thầu', 'Đã hủy'].indexOf(data.status) >= 0
        ? data.status : 'Dự kiến — chưa trao thầu',
      plannedStart: data.plannedStart || '', plannedEnd: data.plannedEnd || '', createdAt: new Date().toISOString() };
    if (st.packages.some(function (x) { return norm(x.id) === norm(p.id); })) return { ok: false, error: 'Trùng mã gói thầu: ' + p.id };
    st.packages.push(p); log(st, 'package-created', 'Gói thầu dự kiến ' + p.id + ' — ' + p.name);
    return { ok: true, package: p };
  }
  function normalizeProfile(profile) {
    profile = profile || {};
    function arr(v) { return Array.isArray(v) ? v.map(String).filter(Boolean)
      : String(v || '').split(/[,;]/).map(function (x) { return x.trim(); }).filter(Boolean); }
    return { contractorType: profile.contractorType || profile.type || '',
      workTypes: arr(profile.workTypes || profile.workType), roles: arr(profile.roles || profile.role),
      equipmentTypes: arr(profile.equipmentTypes || profile.equipmentType),
      zone: profile.zone || '', risks: arr(profile.risks || profile.risk),
      phase: profile.phase || '', includeCodes: arr(profile.includeCodes),
      excludeCodes: arr(profile.excludeCodes) };
  }
  function profileTokens(profile) {
    profile = normalizeProfile(profile);
    return [profile.contractorType, profile.zone, profile.phase]
      .concat(profile.workTypes, profile.roles, profile.equipmentTypes, profile.risks)
      .map(function (x) { return norm(x); }).filter(function (x) { return x.length >= 3; });
  }
  function profileIsEmpty(profile) { return profileTokens(profile).length === 0; }
  /* 127 yêu cầu là danh mục MẪU: áp dụng theo loại hợp đồng/công việc/rủi ro/
     nghĩa vụ phê duyệt. Không có profile = áp dụng toàn bộ (grandfather dữ liệu
     cũ + hợp đồng tạo không khai phạm vi). Có profile: mục conditional thường
     chỉ áp dụng khi khớp phạm vi hoặc được chọn tường minh; mục LAW/khóa cứng
     luôn giữ để không tắt nghĩa vụ pháp luật bằng cách khai profile hẹp. */
  function catalogueApplicable(cat, profile) {
    profile = normalizeProfile(profile);
    if (profile.excludeCodes.indexOf(cat.code) >= 0 && cat.obligation !== 'law' && !cat.hardGate) return false;
    if (profile.includeCodes.indexOf(cat.code) >= 0) return true;
    if (profileIsEmpty(profile)) return true;
    /* Loại nhà thầu: catalogue ghi contractorTypes[] cho từng yêu cầu. */
    var typeKey = norm(profile.contractorType || '');
    if (typeKey && Array.isArray(cat.contractorTypes) && cat.contractorTypes.length) {
      var typesNorm = cat.contractorTypes.map(function (t) { return norm(t); }).join(' | ');
      var typeMatches = (typeKey.indexOf('epc') >= 0 && typesNorm.indexOf('epc') >= 0)
        || (typeKey.indexOf('thau phu') >= 0 && typesNorm.indexOf('thau phu') >= 0)
        || (typeKey.indexOf('dich vu') >= 0 && typesNorm.indexOf('dich vu') >= 0)
        || ((typeKey.indexOf('vat tu') >= 0 || typeKey.indexOf('thiet bi') >= 0)
            && typesNorm.indexOf('vat tu') >= 0)
        || (typeKey.indexOf('tu van') >= 0 && typesNorm.indexOf('tu van') >= 0)
        || typesNorm.indexOf(typeKey) >= 0;
      if (!typeMatches) return false;
    }
    /* Phạm vi có điều kiện ("khi áp dụng/nếu…") chỉ áp dụng khi khớp công việc/
       rủi ro/chức danh/thiết bị đã khai; mục LAW/khóa cứng luôn giữ. */
    var scopeNorm = norm(cat.scope || '');
    if (/(khi ap dung|neu |truong hop|chi khi)/.test(scopeNorm)
        && cat.obligation !== 'law' && !cat.hardGate) {
      var hay = norm([cat.title, cat.group, cat.scope, cat.evidence].join(' '));
      var matched = profileTokens(profile).some(function (tok) {
        return tok.length >= 4 && hay.indexOf(tok) >= 0;
      });
      if (!matched) return false;
    }
    return true;
  }
  function applicableCatalogue(profile, gateMax) {
    var gi = gateMax ? GATES.indexOf(gateMax) : 99;
    return CATALOGUE.filter(function (cat) {
      return GATES.indexOf(cat.gate) <= gi && catalogueApplicable(cat, profile);
    });
  }
  function instantiateCatalogueFor(st, subject, profile, gateMax) {
    var created = [];
    var subjectReqs = subjectRequirements(st, subject.subjectType, subject.subjectId);
    applicableCatalogue(profile, gateMax).forEach(function (cat) {
      var exists = subjectReqs.some(function (r) { return r.catalogueCode === cat.code; });
      if (exists) return;
      var inst = { id: uid('REQ'), contractId: subject.contractId || '', contractorId: subject.contractorId || '',
        packageId: subject.packageId || '', participationId: subject.participationId || '',
        subjectType: subject.subjectType, subjectId: subject.subjectId,
        catalogueCode: cat.code, group: cat.group, title: cat.title, source: cat.source, scope: cat.scope,
        gate: cat.gate, contractorTypes: cat.contractorTypes, obligation: cat.obligation,
        reviewer: cat.reviewer, dueRule: cat.dueRule, approvalStatus: cat.approvalStatus,
        rItem: cat.rItem || '', hardGate: !!cat.hardGate, enabled: true,
        groupNo: cat.groupNo || '', groupVi: cat.groupVi || '', gateText: cat.gateText || cat.gate,
        mandatoryCode: cat.mandatory_code || '', gateBlocking: cat.gateBlocking || '', evidence: cat.evidence || '',
        enabledNote: '', dueDate: '', custom: false,
        history: [{ at: new Date().toISOString(), action: 'instantiated',
          detail: 'Từ danh mục mẫu 14 nhóm, áp dụng theo phạm vi đã khai.' }] };
      st.requirements.push(inst); created.push(inst);
    });
    return created;
  }
  function instantiateRequirements(st, contract, profile) {
    var prof = normalizeProfile(profile || contract.profile || {});
    contract.profile = prof;
    contract.applicableCodes = applicableCatalogue(prof).map(function (c) { return c.code; });
    return instantiateCatalogueFor(st,
      { subjectType: 'contract', subjectId: contract.id, contractId: contract.id, contractorId: contract.contractorId },
      prof, null);
  }
  function addContract(st, data) {
    var _g = assertActor(st, (typeof opts !== 'undefined' ? opts : (typeof data !== 'undefined' ? data : {})), ACTION_ROLES['contract.create'], 'tạo hợp đồng'); if (_g) return _g;
    data = data || {};
    var bad = reqFields(data, ['contractorId']); if (bad) return bad;
    var contractor = find(st.contractors, data.contractorId);
    if (!contractor) return { ok: false, error: 'Không tìm thấy pháp nhân ' + data.contractorId };
    if (contractor.archived) return { ok: false, error: 'Pháp nhân đã lưu trữ — bỏ lưu trữ trước khi tạo hợp đồng.' };
    var id = (data.code || data.id || '').trim() || uid('HD');
    if (st.contracts.some(function (c) { return norm(c.id) === norm(id); })) return { ok: false, error: 'Trùng mã hợp đồng: ' + id };
    var mode = data.mode || 'Mode 2';
    if (['Mode 1','Mode 2','Mode 3'].indexOf(mode) < 0) return { ok: false, error: 'Mode phải là Mode 1/2/3 (Q1 V1.1).' };
    if (data.packageId && !find(st.packages, data.packageId))
      return { ok: false, error: 'Không tìm thấy gói thầu ' + data.packageId + ' — tạo gói thầu trước hoặc bỏ gắn gói.' };
    var badContractDate = badDateField(data, ['startDate', 'endDate', 'awardedDate']);
    if (badContractDate) return badContractDate;
    var c = { id: id, contractorId: data.contractorId, packageId: data.packageId || '',
      package: data.package || data.name || '', name: data.name || data.package || id,
      zone: data.zone || '', mode: mode, modeDecision: data.modeDecision || '',
      modesByScope: Array.isArray(data.modesByScope) ? data.modesByScope : [],
      scope: data.scope || '', startDate: data.startDate || '', endDate: data.endDate || '',
      awardedDate: data.awardedDate || '', hsseObligations: data.hsseObligations || '',
      representatives: Array.isArray(data.representatives) ? data.representatives : [],
      /* Vòng đời/Stage-Gate không nhận từ dữ liệu tiêm vào: hợp đồng mới luôn
         "Đã trao thầu" + "Chưa đủ điều kiện", chỉ workflow gate mới đổi được. */
      lifecycleState: 'Đã trao thầu', lifecycleStateBeforeSuspension: null,
      stageGateState: 'Chưa đủ điều kiện', headcountPeak: null, ptwOpen: 0, ptwOverdue: 0,
      ncrOpen: 0, ncrMajorOpen: 0, recordableIncidentsYTD: 0, scorecard: null,
      nonSubcontractableScope: data.nonSubcontractableScope || '', archived: false,
      profile: normalizeProfile(data.profile || (data.packageId && find(st.packages, data.packageId)
        ? find(st.packages, data.packageId).profile : {})),
      plannedWorkers: Number(data.plannedWorkers) || 0, plannedEquipment: Number(data.plannedEquipment) || 0,
      scopeConfirmed: false, workforceListConfirmed: false, equipmentListConfirmed: false,
      insuranceCoveredWorkerIds: Array.isArray(data.insuranceCoveredWorkerIds) ? data.insuranceCoveredWorkerIds : [],
      readinessConfirmedAt: null, readinessConfirmedBy: '', createdAt: new Date().toISOString() };
    st.contracts.push(c);
    GATES.forEach(function (g) {
      st.gates.push({ id: uid('GATE'), contractId: c.id, contractorId: c.contractorId, gateCode: g,
        type: GATE_NAMES[g], scope: c.scope, version: 1, status: 'Chưa đủ điều kiện',
        validFrom: '', validUntil: '', reassessmentDue: '', history: [] });
    });
    var reqs = instantiateRequirements(st, c);
    st.prequalifications.push({ id: uid('PQ'), contractorId: c.contractorId, contractId: c.id,
      status: 'Chưa đánh giá', score: null, validUntil: '', criteriaNote: 'Chưa tiền kiểm — nhà thầu mới không tự đủ điều kiện.' });
    log(st, 'contract-created', 'Hợp đồng ' + c.id + ' (' + contractor.name + ', ' + mode + '), ' + reqs.length + ' yêu cầu hồ sơ đã thiết lập.');
    return { ok: true, contract: c, requirements: reqs.length,
      nextSteps: ['Rà soát bật/tắt danh mục hồ sơ cho hợp đồng', 'Tiền kiểm G1', 'Nộp hồ sơ huy động G3', 'Xác nhận readiness khi đủ hồ sơ bắt buộc'] };
  }
  function addAddendum(st, data) {
    var _g = assertActor(st, (typeof opts !== 'undefined' ? opts : (typeof data !== 'undefined' ? data : {})), ACTION_ROLES['contract.addendum'], 'thêm phụ lục'); if (_g) return _g;
    var c = find(st.contracts, data.contractId); if (!c) return { ok: false, error: 'Không tìm thấy hợp đồng.' };
    var a = { id: (data.code || '').trim() || uid('PL'), contractId: c.id, title: data.title || '',
      signedDate: data.signedDate || '', scopeChange: data.scopeChange || '', hsseImpact: data.hsseImpact || '' };
    st.contractAddenda.push(a); log(st, 'addendum-created', 'Phụ lục ' + a.id + ' cho ' + c.id);
    return { ok: true, addendum: a };
  }
  function addRelationship(st, data) {
    var _g = assertActor(st, (typeof opts !== 'undefined' ? opts : (typeof data !== 'undefined' ? data : {})), ACTION_ROLES['relationship.declare'], 'khai báo nhà thầu phụ'); if (_g) return _g;
    data = data || {};
    var c = find(st.contracts, data.contractId); if (!c) return { ok: false, error: 'Không tìm thấy hợp đồng.' };
    var sub = find(st.contractors, data.subcontractorId);
    if (!sub) return { ok: false, error: 'Không tìm thấy nhà thầu phụ ' + data.subcontractorId + ' — đăng ký pháp nhân trước.' };
    var parentId = data.parentContractorId || c.contractorId;
    if (sub.id === c.contractorId || sub.id === parentId)
      return { ok: false, error: 'Nhà thầu phụ không thể là chính nhà thầu chính/cấp trên của hợp đồng (tự tham chiếu).' };
    if (!find(st.contractors, parentId))
      return { ok: false, error: 'Không tìm thấy pháp nhân cấp trên ' + parentId + '.' };
    if (st.relationships.some(function (x) { return x.contractId === c.id && x.subcontractorId === sub.id
        && x.parentContractorId === parentId; }))
      return { ok: false, error: 'Đã khai báo ' + sub.id + ' là thầu phụ của ' + parentId + ' theo hợp đồng ' + c.id + ' (trùng khai báo).' };
    var r = { id: uid('REL'), contractId: c.id, subcontractorId: sub.id,
      parentContractorId: parentId, workPackageId: data.workPackageId || '',
      scope: data.scope || '',
      status: ['Đã khai báo — chờ phê duyệt', 'Đã phê duyệt', 'Từ chối'].indexOf(data.status) >= 0
        ? data.status : 'Đã khai báo — chờ phê duyệt',
      declaredBy: data.declaredBy || '', declaredDate: data.declaredDate || today(),
      prequalificationId: '', approvedBy: '', approvedDate: '', rejectionReason: '' };
    st.relationships.push(r); log(st, 'subcontractor-declared', sub.id + ' là thầu phụ theo hợp đồng ' + c.id);
    return { ok: true, relationship: r };
  }
  function subcontractorTree(st, contractId) {
    return st.relationships.filter(function (r) { return r.contractId === contractId; }).map(function (r) {
      var sub = find(st.contractors, r.subcontractorId);
      return { relationship: r, contractor: sub,
        children: st.relationships.filter(function (x) { return x.contractId === contractId && x.parentContractorId === r.subcontractorId; }) };
    });
  }
  /* F1 (spec §7.2): mục không áp dụng phải ghi lý do + người xác nhận, không xóa lặng lẽ.
     Mục khóa cứng (R1/R3/R6/R7/R12…) và mục bắt buộc pháp luật (LAW) KHÔNG tắt được
     để qua gate — chỉ có đường nộp hồ sơ và được người kiểm tra kết luận Đạt. */
  /* Catalogue 127 mục là NGUỒN CHUẨN (vòng sửa 2, R06/R07): thuộc tính chặn gate của một
     yêu cầu thuộc catalogue lấy từ catalogue theo catalogueCode, không tin bản sao trong
     file nạp/state tiêm — xoá mục, tắt mục, hay phân loại lại thành proposed/G7 trong file
     đều không làm mất blocker. Yêu cầu người dùng thêm (mã ngoài catalogue) giữ nguyên. */
  var CATALOGUE_BY_CODE = {};
  CATALOGUE.forEach(function (cat) { CATALOGUE_BY_CODE[cat.code] = cat; });
  function catalogueEntry(code) { return CATALOGUE_BY_CODE[code] || null; }
  function isHardRequirement(r) {
    if (!r) return false;
    var cat = catalogueEntry(r.catalogueCode);
    return !!(r.hardGate || r.obligation === 'law' || (cat && (cat.hardGate || cat.obligation === 'law')));
  }
  /* Bản yêu cầu "hiệu lực" để tính gate/báo cáo: trường catalogue ghi đè trường instance,
     giữ id/enabled/dueDate/lý do tắt của instance. */
  function effectiveRequirement(r) {
    var cat = r && catalogueEntry(r.catalogueCode);
    if (!cat) return r;
    var eff = {};
    Object.keys(r).forEach(function (k) { eff[k] = r[k]; });
    eff.group = cat.group; eff.groupNo = cat.groupNo || ''; eff.groupVi = cat.groupVi || '';
    eff.title = cat.title; eff.source = cat.source; eff.scope = cat.scope;
    eff.gate = cat.gate; eff.gateText = cat.gateText || cat.gate;
    eff.contractorTypes = cat.contractorTypes; eff.obligation = cat.obligation;
    eff.mandatoryCode = cat.mandatory_code || ''; eff.gateBlocking = cat.gateBlocking || '';
    eff.reviewer = cat.reviewer; eff.dueRule = cat.dueRule;
    eff.approvalStatus = cat.approvalStatus; eff.rItem = cat.rItem || '';
    eff.hardGate = !!cat.hardGate; eff.evidence = cat.evidence || ''; eff.custom = false;
    return eff;
  }
  function setRequirementEnabled(st, reqId, enabled, note, opts) {
    var _g = assertActor(st, (typeof opts !== 'undefined' ? opts : (typeof data !== 'undefined' ? data : {})), ACTION_ROLES['requirement.toggle'], 'bật/tắt yêu cầu hồ sơ'); if (_g) return _g;
    opts = opts || {};
    if (note && typeof note === 'object') { opts = note; note = opts.reason || opts.note || ''; }
    var r = find(st.requirements, reqId); if (!r) return { ok: false, error: 'Không tìm thấy yêu cầu ' + reqId };
    if (!enabled) {
      if (isHardRequirement(r)) {
        log(st, 'requirement-disable-blocked', r.catalogueCode + ' · ' + r.contractId
          + ' — chặn tắt mục ' + (r.hardGate ? 'khóa cứng' + (r.rItem ? ' ' + r.rItem : '') : 'bắt buộc pháp luật') + '.');
        return { ok: false, blocked: true, error: 'Không thể tắt ' + r.catalogueCode + ' — '
          + (r.hardGate ? 'mục khóa cứng' + (r.rItem ? ' (' + r.rItem + ')' : '') : 'mục bắt buộc theo pháp luật (LAW)')
          + ' không được tắt để qua gate. Phải nộp hồ sơ và được người kiểm tra kết luận Đạt.' };
      }
      var reason = String(opts.reason || note || '').trim();
      var confirmedBy = String(opts.confirmedBy || opts.actor || '').trim();
      if (!reason) return { ok: false, error: 'Tắt yêu cầu phải ghi lý do không áp dụng (không để trống, không dùng lý do mặc định).' };
      if (!confirmedBy) return { ok: false, error: 'Tắt yêu cầu phải ghi người xác nhận không áp dụng (vd: A2 — họ tên).' };
      var confRole = actorRoleOf(confirmedBy);
      if (confRole && confRole !== st.currentRole && st.currentRole !== 'A1')
        return { ok: false, blocked: true, code: 'ACTOR_SPOOF',
          error: 'Người xác nhận khai "' + confirmedBy + '" không trùng vai đang mô phỏng "' + st.currentRole + '" — không xác nhận thay vai khác.' };
      if (confRole && confRole !== st.currentRole) logOnBehalf(st, confRole, 'xác nhận tắt yêu cầu hồ sơ');
      r.enabled = false; r.enabledNote = reason;
      r.disabledReason = reason; r.disabledBy = confirmedBy; r.disabledAt = new Date().toISOString();
      r.history = r.history || [];
      r.history.push({ at: r.disabledAt, action: 'disabled', detail: 'Lý do: ' + reason + ' · Người xác nhận: ' + confirmedBy });
      log(st, 'requirement-disabled', r.catalogueCode + ' · ' + r.contractId + ' — Lý do: ' + reason + ' · Người xác nhận: ' + confirmedBy);
      return { ok: true, requirement: r };
    }
    r.enabled = true; r.enabledNote = String(note || '').trim();
    r.disabledReason = ''; r.disabledBy = ''; r.disabledAt = '';
    r.history = r.history || [];
    r.history.push({ at: new Date().toISOString(), action: 'enabled', detail: r.enabledNote });
    log(st, 'requirement-enabled', r.catalogueCode + ' · ' + r.contractId);
    return { ok: true, requirement: r };
  }
  function disabledRequirements(st, contractId) {
    return contractRequirements(st, contractId).filter(function (r) { return !r.enabled; }).map(function (r) {
      return { requirementId: r.id, code: r.catalogueCode, title: r.title, gate: r.gate,
        obligation: r.obligation, hardGate: !!r.hardGate,
        reason: r.disabledReason || r.enabledNote || '(chưa ghi lý do — dữ liệu cũ/tiêm vào)',
        confirmedBy: r.disabledBy || '(chưa ghi người xác nhận)', disabledAt: r.disabledAt || '' };
    });
  }
  function addCustomRequirement(st, data) {
    var _g = assertActor(st, (typeof opts !== 'undefined' ? opts : (typeof data !== 'undefined' ? data : {})), ACTION_ROLES['requirement.custom'], 'thêm yêu cầu hồ sơ'); if (_g) return _g;
    var c = find(st.contracts, data.contractId); if (!c) return { ok: false, error: 'Không tìm thấy hợp đồng.' };
    var bad = reqFields(data, ['title']); if (bad) return bad;
    var r = { id: uid('REQ'), contractId: c.id, contractorId: c.contractorId,
      catalogueCode: (data.code || '').trim() || uid('CUSTOM'), group: data.group || 'readiness',
      title: data.title, source: data.source || 'Yêu cầu bổ sung theo hợp đồng (người dùng thêm)',
      scope: data.scope || '', gate: GATES.indexOf(data.gate) >= 0 ? data.gate : 'G3',
      contractorTypes: data.contractorTypes || 'all',
      obligation: ['law','contract','proposed'].indexOf(data.obligation) >= 0 ? data.obligation : 'contract',
      reviewer: data.reviewer || 'A6', checkerRoles: Array.isArray(data.checkerRoles) ? data.checkerRoles.slice() : [],
      adminOnly: data.adminOnly === true, externalConfirmation: String(data.externalConfirmation || '').trim(),
      dueRule: data.dueRule || '', dueDate: data.dueDate || '',
      approvalStatus: data.approvalStatus || 'Yêu cầu người dùng thêm — xác nhận căn cứ phê duyệt',
      rItem: '', hardGate: !!data.hardGate, enabled: true, enabledNote: '', custom: true,
      history: [{ at: new Date().toISOString(), action: 'created-custom', detail: '' }] };
    st.requirements.push(r); log(st, 'requirement-custom', r.catalogueCode + ' · ' + c.id);
    return { ok: true, requirement: r };
  }

  /* ============ HỒ SƠ: WORKFLOW + PHIÊN BẢN ============ */
  var DOC_STATES = ['Chưa nộp','Đã nộp','Đang xem xét','Yêu cầu bổ sung/sửa đổi','Nộp lại','Đạt','Không đạt','Hết hiệu lực','Tái đánh giá'];
  var DOC_TRANSITIONS = {
    submit: ['Chưa nộp'], startReview: ['Đã nộp','Nộp lại'],
    requestRevision: ['Đang xem xét','Đã nộp','Nộp lại'],
    accept: ['Đang xem xét','Đã nộp','Nộp lại'], reject: ['Đang xem xét','Đã nộp','Nộp lại'],
    expire: ['Đạt'], reassess: ['Hết hiệu lực','Không đạt','Đạt']
  };
  function docsForRequirement(st, reqId) {
    var byReq = groupedIndex(st.documents || [], 'docByRequirement', function (d) {
      return d.requirementId || '';
    });
    return (byReq[reqId] || []).slice()
      .sort(function (a, b) { return (a.version || 1) - (b.version || 1); });
  }
  function latestDoc(st, reqId) { var ds = docsForRequirement(st, reqId); return ds.length ? ds[ds.length - 1] : null; }
  function submitDocument(st, data) {
    var _g = assertActor(st, (typeof opts !== 'undefined' ? opts : (typeof data !== 'undefined' ? data : {})), ACTION_ROLES['document.submit'], 'nộp hồ sơ'); if (_g) return _g;
    data = data || {};
    var req = (groupedIndex(st.requirements || [], 'reqById', function (r) { return r.id || ''; })
      [data.requirementId] || [])[0] || null;
    if (!req) return { ok: false, error: 'Không tìm thấy yêu cầu hồ sơ — chọn yêu cầu trong danh mục của hợp đồng.' };
    var badDocDate = badDateField(data, ['requestedDate', 'dueDate', 'receivedDate', 'effectiveFrom', 'expiryDate']);
    if (badDocDate) return badDocDate;
    var prev = latestDoc(st, req.id);
    if (prev && ['Đã nộp','Đang xem xét'].indexOf(prev.status) >= 0 && !data.forceNewVersion)
      return { ok: false, error: 'Hồ sơ phiên bản ' + prev.version + ' đang ' + prev.status + ' — chờ kết quả kiểm tra hoặc tạo phiên bản mới có lý do.' };
    var version = prev ? (prev.version || 1) + 1 : 1;
    var attIds = Array.isArray(data.attachmentIds) ? data.attachmentIds : [];
    var missingAtt = attIds.filter(function (aid) {
      return !(st.attachments || []).some(function (a) { return a.id === aid; });
    });
    if (missingAtt.length)
      return { ok: false, error: 'File bằng chứng chưa lưu thành công (' + missingAtt.join(', ')
        + ') — không ghi nhận hồ sơ đã nộp đầy đủ. Hãy tải file lại.' };
    /* QA-N3/E12 vòng 2: phân biệt người nộp THẬT (vai đang mô phỏng) với
       ghi nhận hộ hành chính. Mặc định A1 nộp = A1 là người nộp thật, sau đó
       A1 không kết luận được dù ghi-thay vai chuyên môn nào. Chỉ khi khai
       tường minh adminRecorded (A1/A10 ghi nhận hộ hồ sơ của nhà thầu —
       tác giả là EPC, người ghi chỉ làm hành chính) mới thuộc ngoại lệ ghi
       nhận hộ đã quy định; audit ghi-thay vẫn giữ nguyên. */
    var claimedSubmitter = actorRoleOf(data.actor || data.actorRole || '');
    var adminRecorded = data.adminRecorded === true
      || data.submissionKind === 'admin-recorded-receipt';
    if (adminRecorded && ['A1','A10'].indexOf(st.currentRole) < 0)
      return { ok: false, blocked: true, code: 'ROLE_NOT_AUTHORIZED',
        error: 'Ghi nhận hộ hành chính hồ sơ nhà thầu chỉ A1/A10 — vai ' + st.currentRole
          + ' nộp hồ sơ dưới vai của chính mình.' };
    var submittedBy = adminRecorded ? 'EPC' : (claimedSubmitter || st.currentRole);
    var doc = { id: (data.code || '').trim() || uid('DOC'), requirementId: req.id,
      catalogueCode: req.catalogueCode, contractId: req.contractId, contractorId: req.contractorId,
      subjectType: req.subjectType || 'contract', subjectId: req.subjectId || req.contractId,
      packageId: req.packageId || '', participationId: req.participationId || '', checklist: [],
      title: data.title || req.title, type: data.type || req.title, scope: data.scope || req.scope || '',
      version: version, supersedesId: prev ? prev.id : '',
      status: 'Đã nộp', requestedDate: data.requestedDate || '', dueDate: data.dueDate || req.dueDate || '',
      receivedDate: data.receivedDate || today(data.now), effectiveFrom: data.effectiveFrom || '',
      expiryDate: data.expiryDate || '', reviewer: data.reviewer || req.reviewer || '',
      submittedByRole: submittedBy,
      recordedByRole: st.currentRole,
      adminRecorded: adminRecorded,
      submissionKind: adminRecorded ? 'admin-recorded-receipt'
        : (submittedBy === 'EPC' && st.currentRole === 'EPC'
          ? 'contractor-submission' : 'owner-submission'),
      result: '', comment: data.comment || '', attachmentIds: data.attachmentIds || [],
      fileName: data.fileName || '', history: [{ at: new Date().toISOString(), action: prev ? 'resubmitted' : 'submitted',
        detail: 'Phiên bản ' + version + (data.fileName ? ' · file: ' + data.fileName : '')
          + (adminRecorded ? ' · Ghi nhận hộ hành chính bởi ' + st.currentRole + ' (tác giả hồ sơ: nhà thầu/EPC)' : '')
          + ' · Tải file không đồng nghĩa đã kiểm tra.' }] };
    if (st.documents.some(function (d) { return norm(d.id) === norm(doc.id); }))
      return { ok: false, error: 'Trùng mã hồ sơ: ' + doc.id };
    if (prev && !prev.supersededBy) prev.supersededBy = doc.id; // phiên bản cũ giữ nguyên trạng thái/lịch sử
    st.documents.push(doc);
    log(st, 'document-submitted', doc.id + ' v' + version + ' (' + req.catalogueCode + ' · ' + req.contractId + ') — Đã nộp, chưa kiểm tra.');
    var validityDoc = refreshAfterMutation(st, 'documents', doc, (typeof opts !== 'undefined' && opts && opts.now) || (typeof data !== 'undefined' && data && data.now));
    return { ok: true, document: doc, validityAlerts: validityDoc.alerts };
  }
  function transitionDocument(st, docId, action, opts) {
    opts = opts || {};
    var doc = find(st.documents, docId);
    if (!doc) return { ok: false, error: 'Không tìm thấy hồ sơ ' + docId };
    var allowed = DOC_TRANSITIONS[action];
    if (!allowed) return { ok: false, error: 'Hành động không hợp lệ: ' + action };
    if (allowed.indexOf(doc.status) < 0)
      return { ok: false, error: 'Không thể "' + action + '" khi hồ sơ đang "' + doc.status + '" (cho phép từ: ' + allowed.join(', ') + ').' };
    var next = { submit: 'Đã nộp', startReview: 'Đang xem xét', requestRevision: 'Yêu cầu bổ sung/sửa đổi',
      accept: 'Đạt', reject: 'Không đạt', expire: 'Hết hiệu lực', reassess: 'Tái đánh giá' }[action];
    if ((action === 'requestRevision' || action === 'reject') && !String(opts.comment || '').trim())
      return { ok: false, error: 'Phải ghi nhận xét/yêu cầu sửa khi yêu cầu bổ sung hoặc kết luận Không đạt.' };
    /* AUD-E01/E16: quyền kiểm tra/kết luận (gồm yêu cầu bổ sung — cũng là kết
       luận chuyên môn) suy từ CHECKER_ROLES cấu trúc theo mã yêu cầu, không
       regex chuỗi reviewer tự do. EPC không bao giờ tự kết luận hồ sơ của
       mình; A10 chỉ mục hành chính chỉ định; SEC chỉ mảng an ninh đích danh.
       F4 giữ nguyên: phải khai người kiểm tra đích danh. */
    var reviewer = String(opts.reviewer || '').trim();
    var req0 = find(st.requirements, doc.requirementId);
    var checkerActions = ['startReview','accept','reject','requestRevision'];
    if (checkerActions.indexOf(action) >= 0) {
      if (!reviewer)
        return { ok: false, error: 'Phải ghi người kiểm tra khi ' + (action === 'startReview' ? 'bắt đầu xem xét' : 'kết luận hồ sơ') + '.' };
      var revRole = actorRoleOf(reviewer);
      if (!revRole)
        return { ok: false, blocked: true, code: 'ROLE_NOT_AUTHORIZED',
          error: 'Người kiểm tra "' + reviewer + '" không xác định được vai CĐT — ghi theo mã vai (vd: A6 — họ tên). Chuỗi tự do không cấp quyền kết luận.' };
      var allowedRev = checkerRolesFor(req0 || { catalogueCode: doc.catalogueCode });
      var _grv = assertActor(st, Object.assign({}, opts, { actor: revRole }),
        allowedRev, 'kiểm tra/kết luận hồ sơ ' + (doc.catalogueCode || doc.id)); if (_grv) return _grv;
      /* Phân tách người nộp ≠ người kết luận (QA-N3/E12 vòng 2): người nộp
         THẬT là A1 (recordedByRole=A1, không khai ghi nhận hộ hành chính)
         thì A1 không kết luận được dù ghi-thay vai chuyên môn nào — ghi-thay
         không vòng qua phân tách trách nhiệm. Ngoại lệ duy nhất: ghi nhận hộ
         hành chính đã quy định (adminRecorded bởi A1/A10, tác giả là nhà
         thầu) và A10 nộp/ghi nhận hành chính. Đổi vai mô phỏng sang checker
         thật (vd A6) vẫn kết luận được; audit ghi-thay giữ nguyên. */
      var realSubmitter = doc.recordedByRole || doc.submittedByRole || '';
      var adminReceipt = doc.adminRecorded === true
        || doc.submissionKind === 'admin-recorded-receipt'
        || doc.submittedByRole === 'A10';
      if (!adminReceipt && realSubmitter === 'A1' && st.currentRole === 'A1')
        return { ok: false, blocked: true, code: 'SUBMITTER_CHECKER_SAME',
          error: 'A1 là người nộp thật hồ sơ này — không tự kết luận dù ghi-thay vai '
            + revRole + '. Đổi vai mô phỏng sang checker có thẩm quyền (' + allowedRev.join('/')
            + ') hoặc để checker khác kết luận. (Ngoại lệ ghi nhận hộ hành chính phải khai tường minh khi nộp.)' };
      if (doc.submittedByRole && doc.submittedByRole === revRole
          && doc.submittedByRole !== 'A10')
        return { ok: false, blocked: true, code: 'SUBMITTER_CHECKER_SAME',
          error: 'Vai ' + revRole + ' đã ghi nhận nộp hồ sơ này — không tự kết luận hồ sơ mình đã nộp/ghi nhận. Chuyển checker khác trong thẩm quyền (' + allowedRev.join('/') + ') hoặc leo thang A1/A2.' };
      /* AUD-E16: mục cần xác nhận chủ thể ngoài hệ vai (IPMT/HR/Finance/TVĐL)
         — kết luận Đạt phải kèm mã văn bản xác nhận ngoài hệ thống. */
      var extWho = externalConfirmationFor(req0 || { catalogueCode: doc.catalogueCode });
      if (action === 'accept' && extWho && !String(opts.externalConfirmationRef || doc.externalConfirmationRef || '').trim())
        return { ok: false, blocked: true, code: 'EXTERNAL_CONFIRMATION_REQUIRED',
          error: 'Mục ' + (doc.catalogueCode || '') + ' cần xác nhận của ' + extWho
            + ' (chủ thể ngoài hệ vai mô phỏng) — kết luận Đạt phải ghi mã văn bản xác nhận ngoài hệ thống (externalConfirmationRef), checker CĐT ghi nhận kèm mã đó, không tự đóng vai ' + extWho + '.' };
      if (action === 'accept' && extWho) doc.externalConfirmationRef = String(opts.externalConfirmationRef || doc.externalConfirmationRef).trim();
    } else if (action === 'expire' || action === 'reassess') {
      var _ge = assertActor(st, opts,
        checkerRolesFor(req0 || { catalogueCode: doc.catalogueCode }).concat(['A6','A10']),
        action === 'expire' ? 'đánh dấu hồ sơ hết hiệu lực' : 'yêu cầu tái đánh giá hồ sơ');
      if (_ge) return _ge;
    } else { /* submit */
      var _gs = assertActor(st, opts, ACTION_ROLES['document.submit'], 'nộp hồ sơ');
      if (_gs) return _gs;
    }
    var expiry = String(opts.expiryDate || doc.expiryDate || '').trim();
    if (action === 'accept' && Array.isArray(doc.checklist) && doc.checklist.length) {
      var badCrit = doc.checklist.filter(function (ci) {
        return ci.mandatory !== false && ci.result !== 'Đạt';
      });
      if (badCrit.length)
        return { ok: false, blocked: true, error: 'Chưa thể kết luận Đạt: checklist còn '
          + badCrit.length + ' tiêu chí bắt buộc chưa Đạt (' + badCrit.map(function (ci) { return ci.criterion; }).join('; ') + ').' };
    }
    if (action === 'accept') {
      if (expiry && !isDateStr(expiry))
        return { ok: false, error: 'Ngày hết hạn không tồn tại hoặc sai định dạng YYYY-MM-DD: ' + expiry };
      if (opts.effectiveFrom && !isDateStr(opts.effectiveFrom))
        return { ok: false, error: 'Ngày hiệu lực không tồn tại hoặc sai định dạng YYYY-MM-DD: ' + opts.effectiveFrom };
      if (!expiry && opts.noExpiryConfirmed !== true)
        return { ok: false, error: 'Hồ sơ Đạt phải có ngày hết hạn, hoặc người kiểm tra xác nhận rõ "không thời hạn" (noExpiryConfirmed) để hệ thống ghi nhận — không để hồ sơ đạt vĩnh viễn không dấu vết.' };
    }
    doc.history = doc.history || [];
    if (action === 'accept' && doc.status !== 'Đang xem xét')
      doc.history.push({ at: new Date().toISOString(), action: 'startReview',
        detail: 'Bắt đầu xem xét và kết luận trong cùng thao tác · Người kiểm tra: ' + reviewer });
    doc.status = next;
    if (reviewer) doc.reviewer = reviewer;
    if (opts.comment) doc.comment = opts.comment;
    if (action === 'accept') { doc.result = 'Đạt'; doc.expiryDate = expiry;
      doc.noExpiryConfirmed = !expiry; doc.noExpiryConfirmedBy = !expiry ? reviewer : '';
      if (opts.effectiveFrom) doc.effectiveFrom = opts.effectiveFrom; }
    if (action === 'reject') doc.result = 'Không đạt';
    doc.history = doc.history || [];
    doc.history.push({ at: new Date().toISOString(), action: action, detail: (opts.comment || '') + (opts.reviewer ? ' · Người kiểm tra: ' + opts.reviewer : '') });
    log(st, 'document-' + action, doc.id + ' v' + doc.version + ' → ' + next + (opts.comment ? ' — ' + opts.comment : ''));
    var validityDoc = refreshAfterMutation(st, 'documents', doc, (typeof opts !== 'undefined' && opts && opts.now) || (typeof data !== 'undefined' && data && data.now));
    return { ok: true, document: doc, validityAlerts: validityDoc.alerts };
  }
  /* Hồ sơ đạt hiệu lực: Đạt + đúng subject/scope + reviewer đích danh +
     effectiveFrom <= hôm nay <= expiry (hoặc xác nhận không thời hạn).
     Phiên bản mới bị reject/yêu cầu bổ sung KHÔNG làm mất satisfied của
     phiên bản cũ còn hiệu lực. Hồ sơ effectiveFrom tương lai = chưa hiệu lực. */
  function docEffectiveState(st, req, doc, now) {
    var t = today(now);
    if (!doc) return null;
    if (req) {
      if (doc.requirementId && doc.requirementId !== req.id) return 'scope-mismatch';
      if (req.contractId && doc.contractId && doc.contractId !== req.contractId) return 'scope-mismatch';
      if (req.contractorId && doc.contractorId && doc.contractorId !== req.contractorId) return 'scope-mismatch';
      if (req.subjectType && doc.subjectType && doc.subjectType !== req.subjectType) return 'scope-mismatch';
      if (req.subjectId && doc.subjectId && doc.subjectId !== req.subjectId) return 'scope-mismatch';
    }
    if (doc.status !== 'Đạt') return null;
    if (!String(doc.reviewer || '').trim()) return 'no-reviewer';
    /* Kết luận Đạt ghi sẵn/tiêm vào bởi vai không có thẩm quyền checker
       (EPC tự đạt, A10 kết luận chuyên môn, SEC ngoài mảng) không tính đạt. */
    if (req && checkerRolesFor(req).indexOf(actorRoleOf(doc.reviewer)) < 0) return 'checker-not-authorized';
    if (req && externalConfirmationFor(req) && !String(doc.externalConfirmationRef || '').trim()) return 'external-confirmation-missing';
    if (doc.effectiveFrom && !isDateStr(doc.effectiveFrom)) return 'bad-effective-from';
    if (doc.effectiveFrom && doc.effectiveFrom > t) return 'not-yet-effective';
    if (doc.expiryDate) {
      if (!isDateStr(doc.expiryDate)) return 'bad-expiry';
      if (doc.effectiveFrom && doc.expiryDate < doc.effectiveFrom) return 'bad-validity-window';
      if (doc.expiryDate < t) return 'expired';
    } else if (!(doc.noExpiryConfirmed === true && String(doc.noExpiryConfirmedBy || '').trim())) {
      return 'no-expiry-confirmation';
    }
    return 'effective';
  }
  function requirementStatus(st, req, now) {
    var t = today(now);
    if (!req.enabled && !isHardRequirement(req))
      return { state: 'disabled', label: 'Không áp dụng (đã tắt'
        + (req.disabledBy ? ' · xác nhận: ' + req.disabledBy : '') + ')', doc: latestDoc(st, req.id) };
    var docs = docsForRequirement(st, req.id);
    var doc = docs.length ? docs[docs.length - 1] : null;
    if (!doc) {
      var overdue = req.dueDate && req.dueDate < t;
      return { state: overdue ? 'overdue' : 'missing', label: overdue ? 'Chưa nộp — quá hạn' : 'Chưa nộp', doc: null };
    }
    // Ưu tiên phiên bản Đạt còn hiệu lực (kể cả khi bản mới nhất đang bị reject/bổ sung).
    var effective = null;
    for (var i = docs.length - 1; i >= 0; i--) {
      if (docEffectiveState(st, req, docs[i], now) === 'effective') { effective = docs[i]; break; }
    }
    if (effective) {
      var expiring = effective.expiryDate && daysBetween(t, effective.expiryDate) <= 30;
      var newerNote = doc.id !== effective.id
        ? ' (phiên bản mới v' + doc.version + ' đang "' + doc.status + '" — bản đạt v' + effective.version + ' còn hiệu lực)' : '';
      return { state: expiring ? 'expiring' : 'satisfied',
        label: (expiring ? 'Đạt — sắp hết hạn ' + effective.expiryDate : 'Đạt yêu cầu') + newerNote,
        doc: effective, satisfied: true };
    }
    var latestState = docEffectiveState(st, req, doc, now);
    if (latestState === 'not-yet-effective')
      return { state: 'not-yet-effective', label: 'Đạt nhưng chưa tới ngày hiệu lực ' + doc.effectiveFrom + ' — chưa tính đạt', doc: doc };
    if (latestState === 'expired' || doc.status === 'Hết hiệu lực')
      return { state: 'expired', label: 'Hết hiệu lực' + (doc.expiryDate ? ' (' + doc.expiryDate + ')' : '') + ' — cần tái đánh giá/nộp lại', doc: doc };
    if (latestState && latestState !== 'effective')
      return { state: 'invalid-acceptance', label: 'Kết luận Đạt không hợp lệ (' + latestState + ') — cần kiểm tra lại', doc: doc };
    if (doc.status === 'Không đạt') return { state: 'rejected', label: 'Không đạt — nộp lại sau khắc phục', doc: doc };
    if (doc.status === 'Yêu cầu bổ sung/sửa đổi') return { state: 'revision', label: 'Yêu cầu bổ sung/sửa đổi', doc: doc };
    var od = doc.dueDate && doc.dueDate < t;
    return { state: od ? 'overdue' : 'in-progress', label: doc.status + (od ? ' — quá hạn kiểm tra/nộp' : '') + ' (đã nộp ≠ đạt)', doc: doc };
  }
  function contractRequirements(st, contractId) {
    var byContract = groupedIndex(st.requirements || [], 'reqByContractSubject', function (r) {
      return (r.contractId || '') + '|' + (r.subjectType || 'contract');
    });
    return (byContract[contractId + '|contract'] || []).slice();
  }
  function subjectRequirements(st, subjectType, subjectId) {
    return (requirementsBySubject(st)[subjectType + '|' + subjectId] || []).slice();
  }
  function registerSummary(st, contractId, now) {
    /* Mục khóa cứng/LAW bị tắt vẫn nằm trong mẫu số bắt buộc — tắt không làm % đẹp lên.
       Mục catalogue bị xoá khỏi hợp đồng cũng vẫn nằm trong mẫu số (catalogue là chuẩn):
       xoá yêu cầu không làm % hồ sơ đạt đẹp lên. */
    var present = {};
    var reqs = contractRequirements(st, contractId).filter(function (r) { return r.enabled || isHardRequirement(r); });
    var byState = {}; var satisfied = 0, mandatory = 0, mandatorySatisfied = 0;
    contractRequirements(st, contractId).forEach(function (r) { present[r.catalogueCode] = true; });
    reqs.forEach(function (r0) {
      var r = effectiveRequirement(r0);
      var s = requirementStatus(st, r, now);
      byState[s.state] = (byState[s.state] || 0) + 1;
      if (s.satisfied) satisfied++;
      if (r.obligation !== 'proposed') { mandatory++; if (s.satisfied) mandatorySatisfied++; }
    });
    var _ct = find(st.contracts, contractId);
    var missingCat = _ct
      ? CATALOGUE.filter(function (cat) {
          return !present[cat.code]
            && (!_ct.applicableCodes || _ct.applicableCodes.indexOf(cat.code) >= 0);
        }) : [];
    missingCat.forEach(function (cat) {
      byState.missing = (byState.missing || 0) + 1;
      if (cat.obligation !== 'proposed') mandatory++;
    });
    var total = reqs.length + missingCat.length;
    var disabled = disabledRequirements(st, contractId);
    return { total: total, satisfied: satisfied, mandatory: mandatory, mandatorySatisfied: mandatorySatisfied,
      pct: total ? Math.round(satisfied / total * 100) : null,
      mandatoryPct: mandatory ? Math.round(mandatorySatisfied / mandatory * 100) : null, byState: byState,
      missingCatalogue: missingCat.length,
      disabledCount: disabled.length, disabled: disabled };
  }
  /* Gate: chỉ yêu cầu bắt buộc (pháp luật/hợp đồng) đang bật mới chặn;
     yêu cầu đề xuất chưa phê duyệt KHÔNG chặn (PF-05.4) nhưng hiển thị cảnh báo.
     Thuộc tính gate/obligation/khóa cứng lấy từ catalogue chuẩn (effectiveRequirement);
     mục catalogue bị xoá khỏi hợp đồng tính là blocker "thiếu trong danh mục" —
     đường nạp file chế tác không thể xoá/phân loại lại để qua gate (R07). */
  function gateEvaluation(st, contractId, gate, now) {
    gate = gate || 'G3';
    if (GATES.indexOf(gate) < 0)
      return { contractId: contractId, gate: gate, ready: false, warnings: [], satisfied: [], disabled: [],
        blockers: [{ requirementId: '', code: '—', title: 'Cổng không hợp lệ: ' + gate, gate: gate,
          obligation: 'contract', hardGate: true, state: 'invalid-gate', label: 'Cổng không hợp lệ',
          approvalStatus: '', reason: 'Cổng "' + gate + '" không thuộc Stage-Gate G0–G7 — không thể kết luận đủ điều kiện.' }] };
    var gi = GATES.indexOf(gate);
    var blockers = [], warnings = [], satisfied = [];
    var contract = find(st.contracts, contractId);
    if (!contract) {
      blockers.push({ requirementId: '', code: '—', title: 'Không tìm thấy hợp đồng ' + contractId,
        gate: gate || 'G3', obligation: 'contract', hardGate: true, state: 'missing',
        label: 'Không tìm thấy hợp đồng', approvalStatus: '',
        reason: 'Không tìm thấy hợp đồng ' + contractId + ' — không thể kết luận đủ điều kiện.' });
      return { contractId: contractId, gate: gate || 'G3', blockers: blockers, warnings: warnings,
        satisfied: satisfied, ready: false, disabled: [] };
    }
    var present = {};
    contractRequirements(st, contractId).forEach(function (r0) {
      present[r0.catalogueCode] = true;
      var r = effectiveRequirement(r0);
      if (!r.enabled && !isHardRequirement(r)) return; // tắt hợp lệ: hiện ở disabled, không chặn
      if (GATES.indexOf(r.gate) > gi) return; // hồ sơ cổng sau chưa tới hạn ở cổng này
      var s = requirementStatus(st, r, now);
      var item = { requirementId: r.id, code: r.catalogueCode, title: r.title, gate: r.gate,
        obligation: r.obligation, hardGate: !!r.hardGate, state: s.state, label: s.label,
        reason: r.catalogueCode + ' · ' + r.title + ' — ' + s.label + ' (' + OBLIGATION_LABEL[r.obligation] + ', cổng ' + r.gate + ')'
          + (!r.enabled ? ' · Mục khóa cứng/pháp luật đã bị tắt trái quy định — vẫn chặn gate, phải bật lại và nộp hồ sơ đạt' : '') };
      item.approvalStatus = r.approvalStatus || '';
      if (s.satisfied) satisfied.push(item);
      else if (r.obligation === 'proposed' || /PENDING PROJECT APPROVAL|DEMO PARAMETER/.test(r.approvalStatus || '')) {
        item.reason += ' · ' + (r.approvalStatus || 'PROPOSED') + ' — ghi nhận/cảnh báo, không chặn cứng tới khi dự án phê duyệt';
        warnings.push(item);
      } else blockers.push(item);
    });
    CATALOGUE.forEach(function (cat) {
      if (present[cat.code] || GATES.indexOf(cat.gate) > gi) return;
      if (contract.applicableCodes && contract.applicableCodes.indexOf(cat.code) < 0) return;
      var item = { requirementId: '', code: cat.code, title: cat.title, gate: cat.gate,
        obligation: cat.obligation, hardGate: !!cat.hardGate, state: 'missing',
        label: 'Thiếu trong danh mục hợp đồng', approvalStatus: cat.approvalStatus || '',
        reason: cat.code + ' · ' + cat.title + ' — Thiếu trong danh mục hợp đồng (mục catalogue chuẩn bị xoá/thiếu trong dữ liệu nạp vào) ('
          + OBLIGATION_LABEL[cat.obligation] + ', cổng ' + cat.gate + ')' };
      if (cat.obligation === 'proposed' || /PENDING PROJECT APPROVAL|DEMO PARAMETER/.test(cat.approvalStatus || '')) {
        item.reason += ' · ' + (cat.approvalStatus || 'PROPOSED') + ' — ghi nhận/cảnh báo, không chặn cứng tới khi dự án phê duyệt';
        warnings.push(item);
      } else blockers.push(item);
    });
    return { contractId: contractId, gate: gate || 'G3', blockers: blockers, warnings: warnings,
      satisfied: satisfied, ready: blockers.length === 0,
      disabled: disabledRequirements(st, contractId) };
  }
  /* Trạng thái hiệu lực tính lại từ dữ liệu hồ sơ/gate — bề mặt hiển thị (Passport, báo cáo,
     Scorecard, readiness) dùng các hàm này thay vì tin trường stage/status/lifecycle trong
     state, nên state tiêm/chế tác không hiện "Đủ điều kiện"/"Được phép làm việc" khi
     hồ sơ bắt buộc chưa đạt (R06). Chuẩn hoá khi nạp file ghi các giá trị này về state. */
  /* J/U11: 'Tạm đình chỉ' là vòng đời hợp lệ (fixture Present + quyết định A1) —
     giữ nguyên khi nạp file để eligibility hạ cấp, không hạ về Đã trao thầu. */
  var LIFECYCLE_STATES = ['Đã trao thầu', 'Đang huy động', 'Đang thi công', 'Tạm dừng',
    'Tạm đình chỉ', 'Đã hoàn thành', 'Đã đóng'];
  /* K1/K2 vòng sửa 6 (MINOR lifecycle): biến thể ghi vòng đời (dấu chấm cuối,
     không dấu, hoa/thường) chuẩn hoá về whitelist như Stop Work/CC — 'Tạm đình
     chỉ.'/'tam dinh chi' không được hạ về Đã trao thầu/Được phép qua nạp file. */
  function canonicalLifecycleState(s) {
    var n = norm(s).replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, ' ');
    var map = { 'da trao thau': 'Đã trao thầu', 'dang huy dong': 'Đang huy động',
      'dang thi cong': 'Đang thi công', 'tam dung': 'Tạm dừng',
      'tam dinh chi': 'Tạm đình chỉ', 'da hoan thanh': 'Đã hoàn thành',
      'da dong': 'Đã đóng', 'da dong hop dong': 'Đã đóng' };
    return map[n] || null;
  }
  function effectiveStageGateState(st, c, now) {
    if (!c) return 'Chưa đủ điều kiện';
    if (c.stageGateState !== 'Đủ điều kiện' && c.stageGateState !== 'Đạt có điều kiện')
      return 'Chưa đủ điều kiện';
    var g3rec = (st.gates || []).find(function (x) { return x.contractId === c.id && x.gateCode === 'G3'; });
    if (g3rec) {
      var tNow = today(now);
      if (g3rec.validUntil && (!isDateStr(g3rec.validUntil) || g3rec.validUntil < tNow)) return 'Chưa đủ điều kiện';
      if (g3rec.reassessmentDue && isDateStr(g3rec.reassessmentDue) && g3rec.reassessmentDue < tNow) return 'Chưa đủ điều kiện';
      if (g3rec.validFrom && isDateStr(g3rec.validFrom) && g3rec.validFrom > tNow) return 'Chưa đủ điều kiện';
    }
    if (c.stageGateState === 'Đạt có điều kiện'
        && c.conditionalDeadline && (!isDateStr(c.conditionalDeadline) || c.conditionalDeadline < today(now)))
      return 'Chưa đủ điều kiện';
    var ev = gateEvaluation(st, c.id, 'G3', now);
    if (c.stageGateState === 'Đủ điều kiện')
      return ev.blockers.length === 0 ? 'Đủ điều kiện' : 'Chưa đủ điều kiện';
    var hard = ev.blockers.some(function (b) { return b.hardGate; });
    var okConditional = !hard && ev.blockers.length <= 2
      && String(c.conditionalPlan || '').trim() !== ''
      && /^A1(\b|\s|—|-)/.test(String(c.readinessConfirmedBy || '').trim());
    return okConditional ? 'Đạt có điều kiện' : 'Chưa đủ điều kiện';
  }
  /* H2 (nghiệm thu cuối vòng sửa 2): trạng thái tiền kiểm chỉ theo whitelist chuẩn —
     biến thể tự phong ("Đạt có điều kiện" thiếu (HSEIP), "Đủ điều kiện", "ĐẠT", "Đạt ",
     "Pass"…) không bao giờ được hiển thị/tính là đạt, ở mọi bề mặt (báo cáo tiền kiểm,
     Passport, trạng thái pháp nhân, Capability Assessment). Kết luận Đạt/Đạt có điều
     kiện (HSEIP) còn phải chứng minh được bằng gate G1 thật + hiệu lực chưa hết. */
  var PREQUAL_STATUSES = ['Chưa đánh giá', 'Đang đánh giá', 'Đạt',
    'Đạt có điều kiện (HSEIP)', 'Không đạt', 'Hết hạn'];
  function effectivePrequalStatus(st, pq, now) {
    if (!pq || PREQUAL_STATUSES.indexOf(pq.status) < 0) return 'Chưa đánh giá';
    if (pq.status === 'Đạt' || pq.status === 'Đạt có điều kiện (HSEIP)') {
      if (pq.validUntil) {
        if (!isDateStr(pq.validUntil)) return 'Chưa đánh giá';
        if (pq.validUntil < today(now)) return 'Hết hạn';
      }
      if (!pq.contractId || gateEvaluation(st, pq.contractId, 'G1', now).blockers.length > 0)
        return 'Chưa đánh giá';
    }
    return pq.status;
  }
  function effectiveLifecycleState(st, c, now) {
    var lc = c && canonicalLifecycleState(c.lifecycleState);
    if (!c || !lc) return 'Đã trao thầu';
    var stage = effectiveStageGateState(st, c, now);
    var stageOk = stage === 'Đủ điều kiện' || stage === 'Đạt có điều kiện';
    if (lc === 'Đang thi công') {
      var authorized = (st.executionAuthorizations || []).some(function (x) { return x.contractId === c.id && x.status === 'Đã cho phép bắt đầu'; });
      if (stageOk && authorized) return 'Đang thi công';
      return stageOk ? 'Đang huy động' : 'Đã trao thầu';
    }
    if (lc === 'Đang huy động') return stageOk ? 'Đang huy động' : 'Đã trao thầu';
    return lc;
  }
  function effectiveContractorStatus(st, ct, now) {
    if (!ct || CONTRACTOR_STATUSES.indexOf(ct.status) < 0) return 'Mới đăng ký — chưa đánh giá';
    var contracts = st.contracts.filter(function (c) { return c.contractorId === ct.id; });
    function fallback() {
      if (contracts.some(function (c) { return effectiveStageGateState(st, c, now) !== 'Chưa đủ điều kiện'; }))
        return 'Đang huy động';
      return contracts.length ? 'Đang tiền kiểm' : 'Mới đăng ký — chưa đánh giá';
    }
    if (ct.status === 'Đang thi công')
      return contracts.some(function (c) { return effectiveLifecycleState(st, c, now) === 'Đang thi công'; })
        ? 'Đang thi công' : fallback();
    if (ct.status === 'Đang huy động')
      return contracts.some(function (c) { return effectiveStageGateState(st, c, now) !== 'Chưa đủ điều kiện'; })
        ? 'Đang huy động' : fallback();
    if (ct.status === 'Đạt tiền kiểm — chờ hồ sơ huy động') {
      var pqOk = contracts.some(function (c) {
        var pq = st.prequalifications.find(function (x) { return x.contractId === c.id; });
        var eff = effectivePrequalStatus(st, pq, now);
        return eff === 'Đạt' || eff === 'Đạt có điều kiện (HSEIP)';
      });
      return pqOk ? ct.status : fallback();
    }
    if (ct.status === 'Đã hoàn thành hợp đồng')
      return contracts.some(function (c) {
        return c.lifecycleState === 'Đã hoàn thành' || c.lifecycleState === 'Đã đóng';
      }) ? ct.status : fallback();
    return ct.status;
  }

  /* ============ I1/I2 (vòng sửa 4): OPERATING ELIGIBILITY — MỘT NGUỒN SỰ THẬT ============
     Mọi bề mặt dùng chung hàm này: Scorecard KPI (route Đánh giá), Scorecard WsCore,
     báo cáo scorecard, Passport/trang chủ workspace, KPI.canStart, authorizeExecution.
     Thứ tự hạ cấp giữ nguyên của KPI trước đây: FAT/đình chỉ toàn bộ → incidentHold →
     Stop Work đang mở → CC Mất hiệu lực → hạng D → chưa induction → Stage-Gate
     (Đạt có điều kiện giữ text điều kiện; Chưa đủ → Chưa đủ điều kiện huy động);
     chỉ còn lại mới "Được phép làm việc".
     I2: Stop Work đang mở = MỌI trạng thái chưa "Đã gỡ" theo whitelist chuẩn
     (Đang dừng/Đang khắc phục/Chờ gỡ); trạng thái lạ/biến thể cũng tính đang mở
     (fail-closed) — chỉ đúng nguyên văn "Đã gỡ" mới đóng, không hạ oan bản đã gỡ. */
  var STOP_WORK_STATUSES = ['Đang dừng', 'Đang khắc phục', 'Chờ gỡ', 'Đã gỡ'];
  function isStopWorkOpen(sw) { return !!sw && sw.status !== 'Đã gỡ'; }
  /* J2 (vòng sửa 5): MỘT định nghĩa CC chặn việc dùng chung eligibility/canStart/
     authorizeExecution/Rules PTW/G4 — CC 'Mất hiệu lực' HOẶC 'Hết hiệu lực' (trạng
     thái chọn được trên select UI; Hết hiệu lực là trạng thái cuối T-15, không tự
     kích hoạt lại) đều chặn bắt đầu việc trong phạm vi. 'Suy giảm'/'Chưa xác minh'/
     'Chờ xác minh lại'/'Có hiệu lực' KHÔNG hạ cấp eligibility (luật hiện hành:
     suy giảm/chưa xác minh chỉ trần điểm CC, không dừng việc). Biến thể ghi
     (không dấu/hoa/thường/thừa khoảng trắng/dấu chấm cuối) chuẩn hoá về whitelist. */
  var CC_STATUSES = ['Chưa xác minh', 'Có hiệu lực', 'Suy giảm', 'Mất hiệu lực', 'Hết hiệu lực'];
  function statusKey(s) {
    return norm(s).replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, ' ');
  }
  /* K1 vòng sửa 6 (MINOR CC đồng nghĩa/phủ định): chuẩn hoá RỘNG cho đường nạp
     file/tiêm trực tiếp — đồng nghĩa hết/mất hiệu lực (Expired/Không còn hiệu
     lực/Vô hiệu lực/Hết hạn/Không hiệu lực…) đều chặn; phủ định (Chưa hết hiệu
     lực/Không mất hiệu lực/Còn hiệu lực) là Có hiệu lực, không hạ oan. API ghi
     mới vẫn chỉ nhận whitelist canonical (isCcStatusInputAccepted) — trạng thái
     tự do/đồng nghĩa qua API bị từ chối, chọn đúng danh mục chuẩn trên UI. */
  function canonicalCcStatus(s) {
    var n = statusKey(s);
    if (!n) return null;
    if (/^(chua|khong) (het|mat|vo) (hieu luc|han)/.test(n)
        || n === 'con hieu luc' || n === 'van con hieu luc' || n === 'van co hieu luc'
        || n === 'not expired' || n === 'still effective' || n === 'still valid')
      return 'Có hiệu lực';
    if (/(^| )mat hieu luc( |$)/.test(n) || n === 'ineffective' || n === 'not effective'
        || n === 'no longer effective') return 'Mất hiệu lực';
    if (/(^| )het hieu luc( |$)/.test(n) || /(^| )het han( |$)/.test(n)
        || n === 'khong con hieu luc' || n === 'vo hieu luc' || n === 'khong hieu luc'
        || n === 'expired' || n === 'expire' || n === 'invalid'
        || n === 'het thoi han hieu luc') return 'Hết hiệu lực';
    if (n === 'co hieu luc' || /(^| )co hieu luc$/.test(n)) return 'Có hiệu lực';
    if (n === 'suy giam' || n === 'degraded') return 'Suy giảm';
    if (n === 'chua xac minh' || n === 'unverified') return 'Chưa xác minh';
    if (n === 'cho xac minh lai') return 'Chờ xác minh lại';
    return null;
  }
  function isCcStatusInputAccepted(s) {
    var n = statusKey(s);
    if (['chua xac minh', 'co hieu luc', 'suy giam', 'cho xac minh lai'].indexOf(n) >= 0)
      return true;
    if (/^(chua|khong) (het|mat) hieu luc/.test(n)) return false;
    return /(^| )(mat|het) hieu luc( |$)/.test(n);
  }
  function isCcBlocking(cc) {
    var c = cc && canonicalCcStatus(cc.status);
    return c === 'Mất hiệu lực' || c === 'Hết hiệu lực';
  }
  /* K1: CC cũ đã được thay thế bởi CC Có hiệu lực CÙNG phạm vi (cùng hợp đồng,
     cùng khu vực) thì không còn chặn — bản ghi cũ giữ nguyên trạng thái Hết/Mất
     + dấu supersededBy + lịch sử (không xoá dấu vết). Marker chỉ hợp lệ khi bản
     thay thế thật sự tồn tại, đang Có hiệu lực, cùng phạm vi; marker chế tác
     trong file nạp bị chuẩn hoá gỡ bỏ, tiêm trực tiếp cũng không qua được
     eligibility vì hàm này đối chiếu bản thay thế trong state. */
  function isCcSuperseded(st, cc) {
    if (!st || !cc || !cc.supersededBy) return false;
    var repl = (st.criticalControls || []).find(function (x) {
      return x && norm(x.id) === norm(cc.supersededBy) && norm(x.id) !== norm(cc.id);
    });
    if (!repl || canonicalCcStatus(repl.status) !== 'Có hiệu lực') return false;
    var sameContract = cc.contractId && repl.contractId && cc.contractId === repl.contractId;
    var sameContractor = !cc.contractId && !repl.contractId && cc.contractorId
      && repl.contractorId === cc.contractorId;
    var typeOf = function (x) { return statusKey(x.ccType || x.type || x.controlType || x.name || x.title || ''); };
    return !!(sameContract || sameContractor)
      && statusKey(cc.zone || '') === statusKey(repl.zone || '')
      && typeOf(cc) !== '' && typeOf(cc) === typeOf(repl);
  }
  function blockingCriticalControls(st, list) {
    return (list || []).filter(function (cc) {
      return isCcBlocking(cc) && !isCcSuperseded(st, cc);
    });
  }
  /* CC bắt buộc chưa xác minh/chờ xác minh lại/suy giảm không biện pháp bù đã
     xác minh: chặn BẮT ĐẦU việc trong phạm vi (authorize/canStart/G4), kể cả
     khi eligibility tổng thể chưa hạ cấp. Suy giảm có biện pháp bù ghi văn bản
     + người xác minh A1/A2/A4/B trưởng khu thì không chặn. */
  function ccWorkBlockers(st, list) {
    return (list || []).filter(function (cc) {
      if (isCcSuperseded(st, cc)) return false;
      if (isCcBlocking(cc)) return true;
      if (cc.mandatory === false) return false;
      var c = canonicalCcStatus(cc.status);
      if (c === 'Chưa xác minh' || c === 'Chờ xác minh lại') return true;
      if (c === 'Suy giảm') {
        var compOk = String(cc.compensatingMeasureDoc || cc.compensatingMeasure || '').trim() !== ''
          && ['A1','A2','A4','B1','B2','B3'].indexOf(actorRoleOf(cc.compensatingVerifiedBy || '')) >= 0;
        return !compOk;
      }
      return false;
    });
  }
  /* J1+K2: induction FAIL-CLOSED — chỉ inductionCompleted === true (boolean)
     VÀ ngày induction kèm theo (nếu có) là ngày thật không ở tương lai mới tính
     đã induction. Ngày tương lai (gõ nhầm năm 2099 trên UI), ngày hỏng/rác kèm
     true đều chưa induction ở mọi đường (UI/API/import/backup/tiêm trực tiếp).
     true không kèm ngày vẫn là xác nhận hợp lệ (đường canonical cũ). */
  function inductionDateOf(w) {
    if (!w) return '';
    return String(w.inductionDate || w.date || '').trim();
  }
  function isPastOrTodayDate(s, now) {
    return isDateStr(s) && s <= today(now);
  }
  function workerInducted(w, now) {
    if (!w || w.inductionCompleted !== true) return false;
    var d = inductionDateOf(w);
    return !d || isPastOrTodayDate(d, now);
  }
  /* K1: lao động Đã rút quân/Ngừng việc không còn làm việc — chưa induction của
     họ không hạ cấp hợp đồng (biến thể ghi chuẩn hoá như trạng thái khác). */
  var WORKER_STATUSES = ['Đang huy động', 'Đang làm việc', 'Tạm vắng', 'Đã rút quân', 'Ngừng việc'];
  function canonicalWorkerStatus(s) {
    var n = statusKey(s);
    var map = { 'dang huy dong': 'Đang huy động', 'dang lam viec': 'Đang làm việc',
      'tam vang': 'Tạm vắng', 'da rut quan': 'Đã rút quân', 'ngung viec': 'Ngừng việc',
      'da nghi viec': 'Ngừng việc', 'nghi viec': 'Ngừng việc' };
    return map[n] || null;
  }
  function isWorkerActive(w) {
    var c = w && canonicalWorkerStatus(w.status);
    return c !== 'Đã rút quân' && c !== 'Ngừng việc';
  }
  /* U09+K vòng sửa 6 (MINOR FAT biến thể): mọi ghi nhận tử vong ở
     type/classification/severity/tiêu đề/lý do/mô tả/ghi chú đều là FAT, kể cả
     xung đột type LTI + tiêu đề tử vong (fail-closed). Suýt tử vong/Near Miss/
     phủ định (không/chưa tử vong, non-fatal) không nâng oan. */
  var INCIDENT_TYPES = ['FAT', 'LTI', 'MTC', 'RWDC', 'FirstAid', 'Near Miss',
    'Môi trường', 'Giao thông'];
  function hasFatalText(n) {
    if (!n) return false;
    if (/(^| )(suyt|khong|chua|non) (co nguoi |nguoi )?(tu vong|fatal|chet nguoi)/.test(n))
      return false;
    if (/(^| )near miss( |$)/.test(n) && !/(^| )(tu vong|fatality)( |$)/.test(n.replace(/suyt tu vong/g, '')))
      return false;
    return /(^| )(fat|fatal|fatality|fatalities|death|deaths)( |$)/.test(n)
      || /(^| )tu vong( |$)/.test(n) || /(^| )chet nguoi( |$)/.test(n);
  }
  function canonicalIncidentType(rec) {
    if (!rec || typeof rec !== 'object') return null;
    var fields = [rec.type, rec.classification, rec.severity];
    var i, n;
    for (i = 0; i < fields.length; i++) {
      if (hasFatalText(statusKey(fields[i]))) return 'FAT';
    }
    var text = statusKey([rec.title, rec.name, rec.reason, rec.description, rec.note].join(' '));
    if (hasFatalText(text)) return 'FAT';
    for (i = 0; i < fields.length; i++) {
      n = statusKey(fields[i]);
      if (!n) continue;
      if (n === 'lti' || n === 'lost time injury' || n === 'mat ngay cong') return 'LTI';
      if (n === 'mtc' || n === 'medical treatment case') return 'MTC';
      if (n === 'rwdc' || n === 'restricted work day case') return 'RWDC';
      if (n === 'firstaid' || n === 'first aid' || n === 'so cuu') return 'FirstAid';
      if (n.indexOf('near miss') === 0 || n.indexOf('suyt xay ra') === 0
          || n.indexOf('suyt') === 0) return 'Near Miss';
      if (n === 'moi truong') return 'Môi trường';
      if (n === 'giao thong') return 'Giao thông';
    }
    return null;
  }
  function isFatIncident(rec) { return canonicalIncidentType(rec) === 'FAT'; }
  /* I3: điểm tiền kiểm hợp lệ là số 0–100 (chuỗi số thuần được chuẩn hoá thành số);
     ngoài thang/không phải số → null (hiển thị N/A), không hiện nguyên văn 999/-5
     và không tự kẹp thành 100/0 gây hiểu nhầm là điểm thật. */
  function validPrequalScore(v) {
    if (typeof v === 'number') return isFinite(v) && v >= 0 && v <= 100 ? v : null;
    if (typeof v === 'string' && /^\d+(\.\d+)?$/.test(v.trim())) {
      var n = Number(v.trim());
      return n >= 0 && n <= 100 ? n : null;
    }
    return null;
  }
  function operatingEligibility(st, c, now, opts) {
    opts = opts || {};
    if (!c) return { status: 'Chưa đủ điều kiện huy động', scope: null,
      reason: 'Không tìm thấy hợp đồng — chưa đủ điều kiện huy động, chưa được phép làm việc.',
      stageGateState: 'Chưa đủ điều kiện', gateBlockers: null, downgrade: 'not-found' };
    var stage = opts.stage || effectiveStageGateState(st, c, now);
    var blockers = opts.gateBlockers != null ? opts.gateBlockers
      : (opts.stageSource === 'declared+g3' ? null : gateEvaluation(st, c.id, 'G3', now).blockers.length);
    /* Hạng Performance Rating: KPI là nguồn tính hạng (band scoring); caller KPI
       truyền grade tường minh để tránh đệ quy, caller khác để hàm tự tra KPI.
       Không có KPI (WsCore đứng một mình) thì caller truyền grade của WsCore. */
    var grade = ('grade' in opts) ? opts.grade : null;
    if (!('grade' in opts) && typeof window !== 'undefined' && window.CCC && window.CCC.KPI
        && window.CCC.KPI.scorecard) {
      try {
        var ksc = window.CCC.KPI.scorecard(st, c.id, now);
        grade = ksc && ksc.performanceRating ? ksc.performanceRating.grade : null;
      } catch (e) { grade = null; }
    }
    /* FAT lịch sử đã đóng/ứng phó xong KHÔNG tự đình chỉ vô thời hạn: chỉ FAT
       đang mở/đang ứng phó mới giữ phạm vi; đình chỉ toàn bộ cần quyết định
       của cấp có thẩm quyền (A1/GĐDA/contract-authority) ghi rõ phạm vi. */
    var fatIncidents = (st.incidents || []).filter(function (i) {
      return i && i.contractId === c.id && isFatIncident(i);
    });
    var isIncidentClosed = function (i) {
      return /da dong|hoan thanh|closed|da xu ly xong/.test(statusKey(i.status || ''))
        || i.responseClosed === true || !!i.closedAt;
    };
    var openFAT = fatIncidents.filter(function (i) { return !isIncidentClosed(i); });
    var hasFAT = openFAT.length > 0;
    var lifecycleN = statusKey(c.lifecycleState);
    var suspended = lifecycleN === 'tam dinh chi';
    var paused = lifecycleN === 'tam dung';
    var incidentHold = !!c.incidentHold;
    var suspDec = c.suspensionDecision || (incidentHold && c.incidentHold.decision) || null;
    var suspValid = !!(suspDec && ['A1','GĐDA','contract-authority'].indexOf(actorRoleOf(suspDec.by || suspDec.decidedBy || '')) >= 0
      && !suspDec.releasedAt && (!suspDec.until || !isDateStr(suspDec.until) || suspDec.until >= today(now)));
    var holdFull = suspValid && (suspDec.scope === 'full-suspension' || suspDec.scope === 'toàn bộ hợp đồng');
    var openStopWorks = (st.stopWorks || []).filter(function (sw) {
      return isStopWorkOpen(sw)
        && (sw.contractId === c.id || (c.zone && sw.zone === c.zone));
    });
    var ccs = (st.criticalControls || []).filter(function (x) { return x.contractId === c.id; });
    if (!ccs.length && c.contractorId)
      ccs = (st.criticalControls || []).filter(function (x) { return x.contractorId === c.contractorId; });
    var ineff = blockingCriticalControls(st, ccs);
    /* K1: chỉ lao động thuộc hợp đồng + đang làm việc mới tính induction —
       Đã rút quân/Ngừng việc, lao động hợp đồng khác/chỉ gắn pháp nhân không hạ oan. */
    var contractWorkers = (st.workers || []).filter(function (w) {
      return w.contractId === c.id && isWorkerActive(w);
    });
    var noInduction = contractWorkers.filter(function (w) { return !workerInducted(w, now); });
    var status = 'Được phép làm việc', scope = 'Trong phạm vi Stage-Gate G3 đã xác nhận',
      reason = 'Stage-Gate G3 Đủ điều kiện; không có lệnh dừng đang mở, không có CC mất/hết hiệu lực, không đình chỉ, không FAT, '
        + (contractWorkers.length
          ? '100% lao động đã nhập (' + contractWorkers.length + ') đã xác nhận induction.'
          : 'chưa có lao động nào đang làm việc được nhập cho hợp đồng (induction chưa áp dụng — lao động nhập sau phải xác nhận induction mới được làm việc).')
        + ' Bắt đầu từng công việc vẫn cần đủ điều kiện G4 của công việc đó và Execution Authorization.',
      downgrade = null;
    if (suspended || holdFull) {
      status = 'Tạm đình chỉ toàn bộ'; downgrade = 'suspended';
      reason = holdFull ? 'Cấp có thẩm quyền đã quyết đình chỉ toàn bộ sau sự cố nghiêm trọng (quyết định ghi trong hồ sơ hợp đồng).'
        : 'Hợp đồng đang ở trạng thái Tạm đình chỉ.';
    } else if (hasFAT || incidentHold) {
      if (hasFAT && !incidentHold) {
        status = 'Tạm dừng có điều kiện'; downgrade = 'fat-response';
        scope = 'Phạm vi liên quan sự cố ' + openFAT.map(function (i) { return i.id; }).join(', ');
        reason = 'Có sự cố tử vong (FAT) đang mở/đang ứng phó (' + openFAT.map(function (i) { return i.id; }).join(', ')
          + ') — giữ phạm vi liên quan chờ điều tra + quyết định cấp có thẩm quyền; không tự đình chỉ toàn bộ hợp đồng vô thời hạn chỉ vì tồn tại bản ghi FAT.';
      } else {
      status = 'Tạm dừng có điều kiện'; downgrade = 'incident-hold';
      scope = 'Phạm vi liên quan sự cố ' + (c.incidentHold.incidentId || '');
      reason = 'Giữ phạm vi liên quan chờ đánh giá ban đầu + quyết định A1 — chưa đình chỉ toàn bộ hợp đồng.';
      }
    } else if (paused) {
      status = 'Tạm dừng có điều kiện'; downgrade = 'paused';
      scope = 'Toàn bộ hợp đồng (vòng đời Tạm dừng)';
      reason = 'Hợp đồng đang ở vòng đời Tạm dừng — chưa được phép làm việc cho tới khi khôi phục vòng đời.';
    } else if (openStopWorks.length) {
      status = 'Tạm dừng có điều kiện'; downgrade = 'stop-work';
      scope = openStopWorks.map(function (sw) { return sw.id + ' (' + (sw.zone || '') + (sw.contractId === c.id ? '' : ', hợp đồng ' + (sw.contractId || 'khác')) + ')'; }).join(', ');
      reason = 'Còn lệnh Stop Work đang mở trong phạm vi/khu vực (' + openStopWorks.map(function (sw) { return sw.id + ': ' + sw.status; }).join(', ') + ') — khôi phục CC không tự gỡ lệnh dừng; chỉ được làm lại sau khi lệnh được gỡ đúng thẩm quyền (trạng thái "Đã gỡ").';
    } else if (ineff.length) {
      status = 'Tạm dừng có điều kiện'; downgrade = 'cc-ineffective';
      scope = (ineff[0].affectedScope || ('Khu vực ' + (ineff[0].zone || ''))).trim();
      reason = 'Có ' + ineff.length + ' CC mất/hết hiệu lực (' + ineff.map(function (x) {
        return x.id + ': ' + (canonicalCcStatus(x.status) || x.status); }).join(', ')
        + ') — chặn bắt đầu việc trong phạm vi cho tới khi CC được khôi phục/xác minh lại (Mất hiệu lực) hoặc đăng ký CC thay thế Có hiệu lực cùng hợp đồng + khu vực (CC cũ được đánh dấu đã thay thế, giữ lịch sử; Hết hiệu lực là trạng thái cuối, không kích hoạt lại bản ghi cũ).';
    } else if (noInduction.length) {
      status = 'Tạm dừng có điều kiện'; downgrade = 'no-induction';
      scope = 'Nhóm ' + noInduction.length + ' lao động chưa xác nhận induction (' + noInduction.map(function (w) { return w.id; }).join(', ') + ')';
      var futureInd = noInduction.filter(function (w) {
        var d = inductionDateOf(w); return isDateStr(d) && d > today(now);
      });
      reason = 'Có ' + noInduction.length + '/' + contractWorkers.length
        + ' lao động chưa xác nhận induction (chỉ inductionCompleted=true kèm ngày induction không ở tương lai mới tính đã induction — KPI-D8 < 100%)'
        + (futureInd.length ? '; trong đó ' + futureInd.length + ' lao động có ngày induction ở tương lai ('
          + futureInd.map(function (w) { return w.id + ': ' + inductionDateOf(w); }).join(', ')
          + ') — chưa tới ngày induction thì chưa được tính đã induction' : '')
        + '; chưa được phân công việc cho tới khi hoàn thành induction và cập nhật bản ghi lao động (sửa bản ghi/ghi lại cùng mã/import cập nhật).';
    } else if (stage === 'Đạt có điều kiện') {
      status = 'Đạt có điều kiện — chỉ huy động theo kế hoạch đóng điều kiện đã phê duyệt (A1), chưa được phép làm việc đầy đủ';
      scope = 'Chỉ huy động theo kế hoạch đóng điều kiện đã phê duyệt (A1)';
      reason = 'Stage-Gate G3 Đạt có điều kiện — chưa được phép làm việc đầy đủ; chỉ huy động trong phạm vi kế hoạch đóng điều kiện A1. Bắt đầu từng công việc vẫn cần đủ điều kiện G4 của công việc đó và Execution Authorization.';
    } else if (stage !== 'Đủ điều kiện') {
      status = 'Chưa đủ điều kiện huy động'; scope = null; downgrade = 'stage';
      reason = opts.stageSource === 'declared+g3'
        ? ('Stage-Gate đang "' + (opts.declaredStage || c.stageGateState || c.gateState || '—')
          + '", cổng G3 "' + (opts.g3Status || '—') + '" — chưa đủ điều kiện huy động, chưa được phép làm việc.')
        : ('Stage-Gate G3 chưa đạt: còn ' + blockers + ' hồ sơ bắt buộc chưa đạt — chưa đủ điều kiện huy động, chưa được phép làm việc.');
    }
    var allBlockers = [];
    if (suspended || holdFull) allBlockers.push('Đình chỉ toàn bộ hợp đồng');
    if (hasFAT) allBlockers.push('FAT đang mở: ' + openFAT.map(function (i) { return i.id; }).join(', '));
    if (incidentHold && !holdFull) allBlockers.push('Incident hold phạm vi liên quan');
    if (paused) allBlockers.push('Vòng đời Tạm dừng');
    openStopWorks.forEach(function (sw) { allBlockers.push('Stop Work đang mở ' + sw.id); });
    ineff.forEach(function (x) { allBlockers.push('CC mất/hết hiệu lực ' + x.id); });
    if (noInduction.length) allBlockers.push(noInduction.length + ' lao động chưa induction');
    if (stage !== 'Đủ điều kiện') allBlockers.push('Stage-Gate G3: ' + stage);
    return { status: status, scope: scope, reason: reason, stageGateState: stage,
      gateBlockers: blockers, downgrade: downgrade, blockers: allBlockers,
      newTenderBlocked: grade === 'D',
      gradeNote: grade === 'D' ? 'Performance Rating hạng D — không xét thầu mới; không tự cấm hoạt động đang thực hiện.' : '',
      openStopWorks: openStopWorks.map(function (sw) { return sw.id; }) };
  }
  function confirmReadiness(st, contractId, opts) {
    opts = opts || {};
    var _gr = assertActor(st, opts, ['A1','A2'], 'xác nhận readiness'); if (_gr) return _gr;
    var c = find(st.contracts, contractId);
    if (!c) return { ok: false, error: 'Không tìm thấy hợp đồng ' + contractId };
    var ev = gateEvaluation(st, contractId, 'G3', opts.now);
    var conditional = false;
    if (!ev.ready) {
      var hard = ev.blockers.filter(function (b) { return b.hardGate; });
      var canConditional = opts.conditional && !hard.length && ev.blockers.length <= 2 &&
        (actorRoleOf(opts.actor || '') || st.currentRole) === 'A1' && String(opts.conditionalPlan || '').trim()
        && String(opts.conditionalScope || '').trim()
        && isDateStr(opts.conditionalDeadline || '') && opts.conditionalDeadline >= today(opts.now);
      if (!canConditional) {
        log(st, 'readiness-blocked', contractId + ': chặn xác nhận readiness — ' + ev.blockers.length + ' hồ sơ bắt buộc chưa đạt' + (hard.length ? ' (gồm ' + hard.length + ' mục khóa cứng R1/R3/R6/R7/R12 — không đạt có điều kiện)' : '') + '.');
        return { ok: false, blocked: true, error: 'Chưa thể xác nhận sẵn sàng huy động: còn ' + ev.blockers.length + ' hồ sơ bắt buộc chưa đạt.' +
          (hard.length ? ' Có mục khóa cứng (R1 HSSE Plan/Policy, R3 SWMS, R6 nhân sự HSE 1:50, R7 induction/thẻ ID, R12 HSEIP) — không bao giờ đạt có điều kiện.' : ''),
          reasons: ev.blockers.map(function (b) { return b.reason; }), evaluation: ev };
      }
      conditional = true;
    }
    c.stageGateState = conditional ? 'Đạt có điều kiện' : 'Đủ điều kiện';
    c.conditionalPlan = conditional ? opts.conditionalPlan : '';
    if (c.lifecycleState === 'Đã trao thầu') c.lifecycleState = 'Đang huy động';
    c.readinessConfirmedAt = new Date().toISOString();
    c.readinessConfirmedBy = actorRoleOf(opts.actor || '') || st.currentRole;
    c.conditionalScope = conditional ? opts.conditionalScope : '';
    c.conditionalDeadline = conditional ? opts.conditionalDeadline : '';
    var g = st.gates.find(function (x) { return x.contractId === contractId && x.gateCode === 'G3'; });
    if (g) { g.status = c.stageGateState; g.validFrom = today(opts.now);
      g.validUntil = opts.validUntil && isDateStr(opts.validUntil) ? opts.validUntil : '';
      g.reassessmentDue = opts.reassessmentDue && isDateStr(opts.reassessmentDue) ? opts.reassessmentDue
        : (conditional ? opts.conditionalDeadline : '');
      g.history = g.history || [];
      g.history.push({ at: c.readinessConfirmedAt, action: 'confirmed', by: c.readinessConfirmedBy }); }
    st.gateAssessments.push({ id: uid('GA'), contractId: contractId, assessmentRound: st.gateAssessments.filter(function (x) { return x.contractId === contractId; }).length + 1,
      result: c.stageGateState, assessedBy: c.readinessConfirmedBy, assessedDate: today(opts.now), isCurrent: true,
      gateApproverParam: 'A2 thường / A1 có điều kiện (Q3 P-A sửa đổi)',
      notes: [ev.warnings.length ? 'Còn ' + ev.warnings.length + ' hồ sơ đề xuất chưa đạt (không chặn).' : '',
        ev.disabled.length ? 'Mục đã tắt không áp dụng (' + ev.disabled.length + '): '
          + ev.disabled.map(function (d) { return d.code + ' — ' + d.reason + ' (xác nhận: ' + d.confirmedBy + ')'; }).join(' | ') : ''
      ].filter(Boolean).join(' ') });
    log(st, 'readiness-confirmed', contractId + ' đủ điều kiện huy động (G3) bởi ' + c.readinessConfirmedBy + '.');
    return { ok: true, contract: c, evaluation: ev };
  }
  function readinessDistinction(st, contractId, now) {
    var c = find(st.contracts, contractId);
    var sum = registerSummary(st, contractId, now);
    var ev = gateEvaluation(st, contractId, 'G3', now);
    var submitted = st.documents.filter(function (d) { return d.contractId === contractId; }).length;
    /* U16: phân biệt rõ Stage-Gate sẵn sàng (hồ sơ G3) với Operating Eligibility
       bị hạ cấp (Stop Work/FAT/CC/induction…) — báo cáo head/readiness và
       Passport không được đọc nhầm "sẵn sàng huy động" thành được phép làm việc. */
    var elig = c ? operatingEligibility(st, c, now) : null;
    var stageReady = !!c && effectiveStageGateState(st, c, now) !== 'Chưa đủ điều kiện';
    return { submittedDocs: submitted, acceptedMandatory: sum.mandatorySatisfied + '/' + sum.mandatory,
      mobilizationReady: stageReady, stageGateReady: stageReady,
      stageGateState: c ? effectiveStageGateState(st, c, now) : 'Chưa đủ điều kiện',
      operatingEligibility: elig,
      eligibilityDowngraded: !!(elig && elig.downgrade && elig.downgrade !== 'stage'),
      readyToWork: !!(elig && elig.status === 'Được phép làm việc'),
      gateReadyByDocuments: ev.ready,
      executionReady: ev.ready && st.workPlans.some(function (w) { return w.contractId === contractId && /da phe duyet|dang thuc hien/.test(norm(w.status)); }),
      ptwAuthority: !c ? '—' : (c.mode === 'Mode 2' ? 'EPC cấp PTW (Mode 2 — gói EPC độc lập) — chủ đầu tư kiểm chứng, không cấp thay EPC'
        : 'PTW tập trung Ban HSSE (quản lý trực tiếp) — phân cấp cấp phép PENDING APPROVAL, hiện chỉ mô phỏng/ghi nhận, không phát hành giấy phép thật'),
      blockers: ev.blockers, warnings: ev.warnings, disabledRequirements: ev.disabled };
  }
  function createWorkPlan(st, data) {
    var _g = assertActor(st, (typeof opts !== 'undefined' ? opts : (typeof data !== 'undefined' ? data : {})), ACTION_ROLES['workplan.create'], 'lập kế hoạch công việc'); if (_g) return _g;
    data = data || {};
    var c = find(st.contracts, data.contractId); if (!c) return { ok: false, error: 'Không tìm thấy hợp đồng.' };
    var badWpDate = badDateField(data, ['plannedStartDate', 'plannedEndDate']);
    if (badWpDate) return badWpDate;
    var wpId = (data.code || '').trim() || uid('WP');
    if (st.workPlans.some(function (x) { return norm(x.id) === norm(wpId); }))
      return { ok: false, error: 'Trùng mã kế hoạch công việc: ' + wpId };
    var w = { id: wpId, contractId: c.id, name: data.name || 'Kế hoạch công việc',
      scope: data.scope || '', zone: data.zone || c.zone || '', status: 'Đã lên kế hoạch',
      workType: data.workType || '', workerIds: Array.isArray(data.workerIds) ? data.workerIds : [],
      equipmentIds: Array.isArray(data.equipmentIds) ? data.equipmentIds : [],
      criticalControlIds: Array.isArray(data.criticalControlIds) ? data.criticalControlIds : [],
      noEquipment: data.noEquipment === true,
      plannedStartDate: data.plannedStartDate || '', plannedEndDate: data.plannedEndDate || '',
      actualStartDate: '', actualEndDate: '', supervisorId: data.supervisorId || '', executionAuthorizationId: '' };
    st.workPlans.push(w); log(st, 'workplan-created', w.id + ' · ' + c.id + ' (lập kế hoạch được kể cả khi gate chưa đạt)');
    return { ok: true, workPlan: w };
  }
  /* ===== Phase 1.2 P0-3: SINGLE VALIDATION ENGINE =====
     MỘT bộ validation thống nhất cho UI readiness / EA / PTW / eligibility
     phạm vi việc / bắt đầu việc. UI không tự suy diễn Đạt: ptwReadiness
     (v7-command) gọi đúng hàm này; authorizeExecution gọi đúng hàm này;
     refreshOperationalEligibility tính lại hiệu lực EA/PTW bằng hàm này.
     Không Đạt chỉ vì có SWMS phê duyệt/induction/ngày kiểm định: kiểm
     phạm vi, năng lực, hiệu lực, phiên bản SWMS, giám sát, hai khóa SWMS
     gói trực tiếp, Critical Control áp dụng + bằng chứng, Stop Work,
     SIMOPS (PTW), cổng hồ sơ G4, cổng nghĩa vụ, eligibility phạm vi.
     PTW luôn MÔ PHỎNG — PENDING APPROVAL. */
  function validationDataHash(st, sel) {
    /* Hash dữ liệu liên quan: đổi bất kỳ bản ghi nào trong phạm vi (kể cả
       cùng ngày) là đổi hash — cache hiển thị vô hiệu hóa theo hash này,
       không theo ngày/số đếm. */
    sel = sel || {};
    var parts = [];
    function pick(col, ids) {
      (ids || []).forEach(function (id) {
        var r = (st[col] || []).find(function (x) { return x.id === id; });
        parts.push(col + ':' + id + ':' + (r ? JSON.stringify(r) : 'MISSING'));
      });
    }
    pick('contracts', [sel.contractId]);
    pick('workPlans', [sel.workPlanId]);
    pick('swms', [sel.swmsId]);
    pick('workers', sel.workerIds);
    pick('equipment', sel.equipmentIds);
    pick('criticalControls', sel.criticalControlIds);
    /* QA Phase 1.2 P0-3: hash phải gồm MỌI đầu vào validator — selection
       override (zone/scope/giám sát/loại PTW) và hồ sơ/yêu cầu/sự cố/
       Do Not Use/gate/đào tạo của hợp đồng. Thiếu các đầu vào này, đổi
       dữ liệu cùng ngày (hồ sơ G4 bị Không đạt, FAT, Do Not Use) vẫn
       trúng cache Đạt cũ trong khi validator core đã chặn. */
    parts.push('sel:' + JSON.stringify({ zone: sel.zone || '', scope: sel.scope || '',
      supervisorId: sel.supervisorId || '', ptwType: sel.ptwType || sel.type || '',
      noEquipment: sel.noEquipment === true, swmsId: sel.swmsId || '',
      workerIds: sel.workerIds || [], equipmentIds: sel.equipmentIds || [],
      criticalControlIds: sel.criticalControlIds || [] }));
    var contractRec = (st.contracts || []).find(function (x) { return x.id === sel.contractId; });
    if (contractRec) pick('contractors', [contractRec.contractorId]);
    ['documents', 'requirements', 'incidents', 'gates', 'prequalifications',
     'workers', 'swms', 'trainingRecords'].forEach(function (col) {
      (st[col] || []).forEach(function (x) {
        if (x.contractId === sel.contractId
            || (col === 'trainingRecords' && (sel.workerIds || []).indexOf(x.workerId) >= 0)
            || (col === 'requirements' && ((sel.workerIds || []).indexOf(x.subjectId) >= 0
              || (sel.equipmentIds || []).indexOf(x.subjectId) >= 0)))
          parts.push(col + 'Scope:' + JSON.stringify(x));
      });
    });
    (st.doNotUseDecisions || []).forEach(function (x) {
      parts.push('dnu:' + JSON.stringify(x));
    });
    (st.criticalControls || []).forEach(function (x) {
      if (x.contractId === sel.contractId) parts.push('ccScope:' + JSON.stringify(x));
    });
    (st.stopWorks || []).forEach(function (x) {
      if (x.contractId === sel.contractId || (sel.zone && x.zone === sel.zone))
        parts.push('sw:' + JSON.stringify(x));
    });
    (st.ptw || []).forEach(function (x) {
      if (sel.zone && x.zone === sel.zone) parts.push('ptwZone:' + JSON.stringify(x));
    });
    var obl = (st.obligationTasks || []).filter(function (t) {
      return t.contractId === sel.contractId || t.subjectType === 'project';
    });
    parts.push('obl:' + obl.length + ':' + obl.filter(function (t) {
      return t.state === 'VERIFIED';
    }).length + ':' + obl.map(function (t) {
      return t.id + '=' + t.state + '/' + (t.evidence && t.evidence.recordId || '');
    }).join(','));
    var s = parts.join('|'), h = 5381;
    for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
    return 'h' + h.toString(36) + '-' + s.length;
  }
  function validateWorkAuthorization(st, sel, opts) {
    sel = sel || {}; opts = opts || {};
    var purpose = opts.purpose || 'WORK_START';
    var now = opts.now;
    var wp = sel.workPlanId ? find(st.workPlans, sel.workPlanId) : null;
    var contractId = sel.contractId || (wp && wp.contractId) || '';
    var contract = contractId ? find(st.contracts, contractId) : null;
    var zone = String(sel.zone || (wp && wp.zone) || (contract && contract.zone) || '').trim();
    var scopeText = String(sel.scope || (wp && wp.scope) || '').trim();
    var workerIds = Array.isArray(sel.workerIds) ? sel.workerIds
      : (wp && Array.isArray(wp.workerIds) ? wp.workerIds : []);
    var equipmentIds = Array.isArray(sel.equipmentIds) ? sel.equipmentIds
      : (wp && Array.isArray(wp.equipmentIds) ? wp.equipmentIds : []);
    var ccIds = Array.isArray(sel.criticalControlIds) ? sel.criticalControlIds
      : (wp && Array.isArray(wp.criticalControlIds) ? wp.criticalControlIds : []);
    var supervisorId = sel.supervisorId || (wp && wp.supervisorId) || '';
    var swmsId = sel.swmsId || (wp && wp.swmsId) || '';
    var noEquipment = sel.noEquipment === true || (wp && wp.noEquipment === true);
    var checks = [];
    function addCheck(key, label, state, reasons, detail) {
      checks.push({ key: key, label: label, state: state,
        reasons: reasons || [], detail: detail || (reasons || []).join(' ') });
    }
    /* 1 · Hợp đồng */
    var contractReasons = [];
    if (!contract) contractReasons.push('Không tìm thấy hợp đồng ' + (contractId || '(chưa chọn)')
      + ' — không cho phép bắt đầu/cấp phép việc.');
    else {
      var lcPre = canonicalLifecycleState(contract.lifecycleState);
      if (contract.archived || lcPre === 'Đã đóng' || lcPre === 'Đã hoàn thành')
        contractReasons.push('Hợp đồng ' + contract.id + ' đã đóng/hoàn thành/lưu trữ — không cho phép bắt đầu công việc.');
      if ((st.doNotUseDecisions || []).some(function (d) {
        return d.contractorId === contract.contractorId
          && /da quyet|do not use|khong duoc/.test(norm(d.status || d.decision || ''));
      })) contractReasons.push('Pháp nhân đang có quyết định Do Not Use hiệu lực — không cho phép bắt đầu công việc mới.');
    }
    addCheck('contract', '1 · Hợp đồng', !contract ? 'missing'
      : (contractReasons.length ? 'fail' : 'pass'), contractReasons,
      contract ? contract.id + ' · ' + contract.mode + ' · ' + (contract.zone || 'UNKNOWN khu vực')
        : 'Chưa chọn hợp đồng');
    /* 2 · Công việc */
    var workReasons = [];
    if (!wp && sel.workPlanId) workReasons.push('Không tìm thấy kế hoạch công việc ' + sel.workPlanId + '.');
    if (wp && contractId && wp.contractId !== contractId)
      workReasons.push('Kế hoạch ' + wp.id + ' thuộc hợp đồng ' + wp.contractId
        + ', không thuộc ' + contractId + '.');
    if (!scopeText) workReasons.push('Chưa khai phạm vi công việc (scope)'
      + (wp ? ' của kế hoạch ' + wp.id : '') + ' — EA/PTW chỉ cấp cho phạm vi xác định.');
    addCheck('work', '2 · Công việc', (!wp && !scopeText) ? 'missing'
      : (workReasons.length ? 'fail' : 'pass'), workReasons,
      wp ? wp.id + ' · ' + wp.name + ' — ' + wp.status : (scopeText || 'Chưa chọn kế hoạch công việc'));
    /* 3 · Khu vực */
    var zoneReasons = [];
    if (!zone) zoneReasons.push('Chưa xác định khu vực công việc — không cấp EA/PTW không khu vực.');
    else if (contract && contract.zone && statusKey(zone) !== statusKey(contract.zone)
        && !(zoneCodeOf(zone) && zoneCodeOf(zone) === zoneCodeOf(contract.zone)))
      zoneReasons.push('Khu vực công việc ' + zone + ' ngoài phạm vi hợp đồng ' + contract.id
        + ' (' + contract.zone + ') — sửa phạm vi/khu vực hoặc phụ lục hợp đồng trước khi xin EA/PTW.');
    addCheck('zone', '3 · Khu vực', !zone ? 'missing'
      : (zoneReasons.length ? 'fail' : 'pass'), zoneReasons,
      zone || 'UNKNOWN — chưa khai khu vực việc');
    /* 4 · SWMS: đúng hợp đồng/công việc/khu vực, đã phê duyệt, còn hiệu lực,
       phiên bản hiện hành, hai khóa gói trực tiếp. SWMS đã phê duyệt đơn
       thuần không đủ Đạt. */
    var directMode = !contract || contract.mode !== 'Mode 2';
    function swmsProblems(x) {
      var probs = [];
      if (x.contractId !== contractId) probs.push('thuộc hợp đồng ' + (x.contractId || '(chưa gắn)'));
      if (x.workPlanId && wp && x.workPlanId !== wp.id) probs.push('gắn công việc ' + x.workPlanId);
      if (x.zone && zone && statusKey(x.zone) !== statusKey(zone)
          && !(zoneCodeOf(x.zone) && zoneCodeOf(x.zone) === zoneCodeOf(zone)))
        probs.push('áp dụng khu vực ' + x.zone);
      if (!swmsApprovedOk(x)) probs.push('đang "' + (x.status || 'chưa rõ trạng thái') + '" — chưa phê duyệt');
      var exp = x.expiryDate || x.validUntil;
      if (exp && !(isDateStr(exp) && exp >= today(now))) probs.push('hết hiệu lực ' + exp);
      if (directMode && !swmsTwoLockOk(x))
        probs.push('gói quản lý trực tiếp chưa đủ hai khóa Ban thi công + Ban HSSE (hai người/khóa khác nhau) — khóa HSSE/khóa thi công còn thiếu');
      var newer = (st.swms || []).some(function (y) {
        return y.id !== x.id && x.swmsGroupId && y.swmsGroupId === x.swmsGroupId
          && (y.version || 1) > (x.version || 1) && swmsApprovedOk(y);
      });
      if (newer) probs.push('đã có phiên bản SWMS mới đã phê duyệt — dùng phiên bản hiện hành');
      return probs;
    }
    var swmsReasons = [], swmsChosen = null;
    if (swmsId) {
      swmsChosen = (st.swms || []).find(function (x) { return x.id === swmsId; }) || null;
      if (!swmsChosen) swmsReasons.push('SWMS ' + swmsId + ' không có trong sổ đăng ký — chọn SWMS thật đã phê duyệt.');
      else swmsProblems(swmsChosen).forEach(function (p) {
        swmsReasons.push('SWMS ' + swmsChosen.id + ' ' + p + ' — chưa đủ điều kiện EA/PTW.');
      });
    } else {
      var candidates = (st.swms || []).filter(function (x) { return x.contractId === contractId; });
      swmsChosen = candidates.find(function (x) { return !swmsProblems(x).length; }) || null;
      if (!swmsChosen) {
        if (!candidates.length)
          swmsReasons.push('Chưa có SWMS đã phê duyệt đúng hợp đồng/công việc/khu vực và còn hiệu lực (G4-1).');
        else {
          var best = candidates.slice().sort(function (a, b) {
            return swmsProblems(a).length - swmsProblems(b).length;
          })[0];
          swmsProblems(best).forEach(function (p) {
            swmsReasons.push('SWMS ' + best.id + ' ' + p + ' — chưa đủ điều kiện EA/PTW.');
          });
          swmsChosen = best;
        }
      }
    }
    addCheck('swms', '4 · SWMS', (!swmsChosen && !swmsId) ? 'missing'
      : (swmsReasons.length ? 'fail' : 'pass'), swmsReasons,
      swmsChosen ? swmsChosen.id + ' · ' + (swmsChosen.title || '') + ' — ' + swmsChosen.status
        + (directMode ? (swmsTwoLockOk(swmsChosen) ? ' · đủ hai khóa' : ' · THIẾU hai khóa') : '')
        : 'Chưa có SWMS đã phê duyệt cho hợp đồng này');
    /* 5 · Tổ đội + giám sát: năng lực đầy đủ, không chỉ induction. */
    var crewReasons = [];
    if (!workerIds.length)
      crewReasons.push('Chưa khai tổ đội (workerIds)' + (wp ? ' cho kế hoạch ' + wp.id : '')
        + ' — EA/PTW không cấp cho việc không tổ đội xác định.');
    workerIds.forEach(function (wid) {
      var wk = (st.workers || []).find(function (x) { return x.id === wid; });
      if (!wk) { crewReasons.push('Lao động phân công ' + wid + ' không tồn tại trong danh sách huy động.'); return; }
      if (wk.contractId !== contractId) {
        crewReasons.push('Lao động ' + wid + ' thuộc hợp đồng ' + (wk.contractId || '(chưa gắn)')
          + ', không thuộc hợp đồng ' + contractId + ' — không phân công chéo hợp đồng khi chưa có quan hệ hợp đồng/phụ lục.');
        return;
      }
      var comp = workerCompliance(st, wk, now);
      if (!comp.eligible)
        crewReasons.push('Lao động ' + wid + ' chưa đủ điều kiện (workerCompliance): '
          + (comp.missing.length ? comp.missing.map(function (m) {
              return m.title + ' — ' + m.label;
            }).join('; ') : 'chưa có checklist huy động để kiểm chứng') + '.');
    });
    if (!String(supervisorId || '').trim())
      crewReasons.push('Chưa khai giám sát trực tiếp (supervisorId) của tổ đội — nhà thầu phải cử giám sát line management cho việc này.');
    else if (workerIds.indexOf(supervisorId) < 0)
      crewReasons.push('Giám sát trực tiếp ' + supervisorId + ' không nằm trong tổ đội đã khai — giám sát phải thuộc tổ đội thực thi.');
    else {
      var supWorker = (st.workers || []).find(function (x) { return x.id === supervisorId; });
      var supComp = supervisorCompetence(st, supWorker, now);
      if (!supComp.ok)
        crewReasons.push('Giám sát trực tiếp ' + supervisorId + ' thiếu căn cứ năng lực giám sát: '
          + supComp.reasons.join('; ') + '. Tiêu chí: ' + supComp.criterion + '.');
    }
    addCheck('crew', '5 · Tổ đội', !workerIds.length ? 'missing'
      : (crewReasons.length ? 'fail' : 'pass'), crewReasons,
      workerIds.length ? workerIds.join(', ') + ' · giám sát ' + (supervisorId || 'UNKNOWN')
        : 'UNKNOWN — chưa khai tổ đội (workerIds) cho công việc');
    /* 6 · Thiết bị: compliance đầy đủ, không chỉ ngày kiểm định. */
    var equipReasons = [];
    if (!equipmentIds.length && !noEquipment)
      equipReasons.push('Chưa khai thiết bị (equipmentIds) và chưa khai tường minh không dùng thiết bị (noEquipment) — không mặc định bỏ qua kiểm tra thiết bị.');
    equipmentIds.forEach(function (eid) {
      var eq = (st.equipment || []).find(function (x) { return x.id === eid; });
      if (!eq) { equipReasons.push('Thiết bị phân công ' + eid + ' không tồn tại trong danh sách thiết bị.'); return; }
      if (eq.contractId !== contractId) {
        equipReasons.push('Thiết bị ' + eid + ' thuộc hợp đồng ' + (eq.contractId || '(chưa gắn)')
          + ', không thuộc hợp đồng ' + contractId + ' — không dùng chéo hợp đồng khi chưa có quan hệ hợp đồng/phụ lục.');
        return;
      }
      var ecomp = equipmentCompliance(st, eq, now);
      if (!ecomp.eligible)
        equipReasons.push('Thiết bị ' + eid + ' chưa đủ điều kiện (equipmentCompliance): '
          + (ecomp.missing.length ? ecomp.missing.map(function (m) {
              return m.title + ' — ' + m.label;
            }).join('; ') : 'chưa có checklist thiết bị để kiểm chứng') + '.');
    });
    addCheck('equipment', '6 · Thiết bị', (!equipmentIds.length && !noEquipment) ? 'missing'
      : (equipReasons.length ? 'fail' : 'pass'), equipReasons,
      equipmentIds.length ? equipmentIds.join(', ')
        : (noEquipment ? 'Khai tường minh không dùng thiết bị' : 'UNKNOWN — chưa khai thiết bị cho công việc'));
    /* 7 · Critical Control áp dụng + Stop Work phạm vi. */
    var controlReasons = [];
    function ccEvidenceOk(x) {
      return evidenceStructured(x.verificationEvidenceRef || x.evidenceRef || x.evidence || '');
    }
    if (ccIds.length) {
      ccIds.forEach(function (cid) {
        var cc = (st.criticalControls || []).find(function (x) { return x.id === cid; });
        if (!cc) { controlReasons.push('Critical Control khai báo ' + cid + ' không tồn tại.'); return; }
        if (cc.contractId !== contractId)
          controlReasons.push('Critical Control ' + cid + ' thuộc hợp đồng ' + (cc.contractId || '(chưa gắn)')
            + ', không thuộc hợp đồng ' + contractId + '.');
        else if (canonicalCcStatus(cc.status) !== 'Có hiệu lực')
          controlReasons.push('Critical Control bắt buộc ' + cid + ' đang ' + cc.status + ' — chưa Có hiệu lực, chặn bắt đầu việc trong phạm vi.');
        else if (!ccEvidenceOk(cc))
          controlReasons.push('Critical Control ' + cid + ' Có hiệu lực nhưng thiếu mã bằng chứng xác minh (verificationEvidenceRef) — trạng thái tự khai không thay bằng chứng.');
      });
    } else {
      var ccInScope = (st.criticalControls || []).filter(function (x) {
        return x.contractId === contractId
          && (!x.zone || !zone || statusKey(x.zone) === statusKey(zone)
            || (zoneCodeOf(x.zone) && zoneCodeOf(x.zone) === zoneCodeOf(zone)));
      });
      if (!ccInScope.some(function (x) {
        return canonicalCcStatus(x.status) === 'Có hiệu lực' && ccEvidenceOk(x);
      })) controlReasons.push('Chưa có bằng chứng Critical Control Có hiệu lực trong phạm vi hợp đồng/khu vực (kèm mã bằng chứng xác minh) — khai criticalControlIds hoặc đăng ký CC đã xác minh trước khi xin EA/PTW.');
    }
    var ccScope = (st.criticalControls || []).filter(function (x) {
      return x.contractId === contractId
        && (!ccIds.length || ccIds.indexOf(x.id) >= 0
          || !x.zone || !zone || statusKey(x.zone) === statusKey(zone));
    });
    ccWorkBlockers(st, ccScope).forEach(function (x) {
      var msg = 'Kiểm soát trọng yếu bắt buộc ' + x.id + ' đang ' + x.status
        + ' — chặn bắt đầu việc trong phạm vi tới khi xác minh/khôi phục hoặc có biện pháp bù đã xác minh.';
      if (!controlReasons.some(function (r) { return r.indexOf(x.id) >= 0; }))
        controlReasons.push(msg);
    });
    var swOpen = (st.stopWorks || []).filter(function (x) {
      return isStopWorkOpen(x) && (x.contractId === contractId || (zone && x.zone === zone));
    });
    swOpen.forEach(function (x) {
      controlReasons.push('Stop Work ' + x.id + ' đang mở (' + x.status
        + ') — không bắt đầu việc trong phạm vi bị dừng cho tới khi lệnh được gỡ đúng thẩm quyền ("Đã gỡ").');
    });
    var ccRegistered = (st.criticalControls || []).filter(function (x) {
      return x.contractId === contractId;
    }).length;
    addCheck('controls', '7 · Điều kiện kiểm soát (Critical Control)',
      (!ccRegistered && !ccIds.length) ? 'missing'
        : (controlReasons.length ? 'fail' : 'pass'), controlReasons,
      ccRegistered ? ccRegistered + ' CC đăng ký cho hợp đồng'
        : 'UNKNOWN — chưa đăng ký Critical Control cho hợp đồng/khu vực');
    /* 8 · Readiness: cổng hồ sơ G4 + cổng nghĩa vụ + eligibility phạm vi
       + SIMOPS (PTW). Eligibility hạ cấp toàn hợp đồng (đình chỉ/FAT/hold/
       tạm dừng/stage) chặn; nguyên nhân phạm vi (CC khu vực/induction tổ
       đội/Stop Work) đã chặn ở bước 5/7 đúng phạm vi, không chặn oan
       việc ngoài phạm vi. */
    var readinessReasons = [];
    var gateBlockers = [];
    if (contract) {
      /* Cache theo lượt refresh (scale): gateEvaluation quét requirements
         toàn bộ — 23 PTW × mỗi mutation không được quét lại 23 lần. */
      var _cache = opts._cache || null;
      var evG4 = _cache && _cache['g4|' + contractId]
        ? _cache['g4|' + contractId]
        : gateEvaluation(st, contractId, 'G4', now);
      if (_cache) _cache['g4|' + contractId] = evG4;
      evG4.blockers.forEach(function (b) { readinessReasons.push(b.reason); });
      /* QA Phase 1.2 P0-2: PTW đã qua hạn hiệu lực thì mất hiệu lực hiện
         tại dù status lưu sẵn vẫn "Đã cấp" — refresh không giữ VALID. */
      if (sel.ptwExpiry) {
        var ptwExpMs = new Date(sel.ptwExpiry).getTime();
        var nowMs = now ? new Date(now).getTime() : Date.now();
        if (!isNaN(ptwExpMs) && ptwExpMs <= nowMs)
          readinessReasons.push('PTW đã hết hạn hiệu lực ' + sel.ptwExpiry
            + ' — không còn hiệu lực hiện tại, cấp lại theo ca/phạm vi mới trước khi tiếp tục việc.');
      }
      if (!opts.skipObligationGate) {
        var action = /^PTW/.test(purpose) ? 'PTW_ISSUE' : 'WORK_START';
        var scope = { workPlanId: wp && wp.id, workerIds: workerIds,
          equipmentIds: equipmentIds, zone: zone, swmsId: swmsId };
        if (opts.skipObligationSync) scope._skipSync = true;
        if (opts._cache) {
          if (!opts._cache._taskIndex) {
            var idx = {};
            (st.obligationTasks || []).forEach(function (t) {
              if (!t) return;
              var k = t.obligationId + '|' + t.subjectType + '|' + t.subjectId;
              (idx[k] = idx[k] || []).push(t);
            });
            opts._cache._taskIndex = idx;
          }
          scope._tasksByOblSubject = opts._cache._taskIndex;
          var v7ctx = (typeof window !== 'undefined' && window.CCC
            && window.CCC.V7Command) || null;
          if (v7ctx && v7ctx.buildContext) {
            if (!opts._cache._context) opts._cache._context = v7ctx.buildContext(st);
            scope._context = opts._cache._context;
          }
        }
        gateBlockers = obligationGateBlockers(st, action, contractId, now, scope);
        /* QA Phase 1.2: PTW cho việc chưa qua cổng WORK_START thì không
           ready — nghĩa vụ chặn bắt đầu việc mở lại phải làm PTW mất
           hiệu lực cùng EA, không giữ PTW VALID trên việc bị chặn. */
        if (action === 'PTW_ISSUE') {
          var seenGate = {};
          gateBlockers.forEach(function (t) { seenGate[t.id] = true; });
          obligationGateBlockers(st, 'WORK_START', contractId, now,
            Object.assign({}, scope, { _skipSync: true })).forEach(function (t) {
              if (!seenGate[t.id]) { seenGate[t.id] = true; gateBlockers.push(t); }
            });
        }
        gateBlockers.forEach(function (t) {
          readinessReasons.push('Nghĩa vụ chặn cổng ' + action + ' chưa tuân thủ ['
            + (t.gateState || t.state) + ']: ' + t.id
            + (t.title ? ' · ' + t.title : '')
            + (t.dueAt ? ' (hạn ' + String(t.dueAt).slice(0, 10) + ')' : '')
            + ' — ' + (t.gateReason || 'nộp bằng chứng đúng đối tượng và xác minh đúng thẩm quyền trước khi qua cổng.'));
        });
      }
      var elig = _cache && _cache['elig|' + contractId]
        ? _cache['elig|' + contractId]
        : operatingEligibility(st, contract, now);
      if (_cache) _cache['elig|' + contractId] = elig;
      /* Eligibility toàn hợp đồng là rule an toàn đã chốt (I1): CC mất
         hiệu lực/lao động chưa induction/Stop Work trong hợp đồng chặn
         bắt đầu việc mới; việc thuộc hợp đồng khác không bị ảnh hưởng. */
      (elig.blockers || []).forEach(function (b) {
        readinessReasons.push('Operating Eligibility: ' + b + ' (' + elig.status + ').');
      });
      if ((!elig.blockers || !elig.blockers.length) && elig.downgrade
          && ['suspended', 'fat-response', 'incident-hold', 'paused', 'stage']
            .indexOf(elig.downgrade) >= 0)
        readinessReasons.push('Operating Eligibility: ' + elig.status + ' — ' + elig.reason);
      if (/^PTW/.test(purpose)) {
        var kpi = (typeof window !== 'undefined' && window.CCC && window.CCC.KPI) || null;
        var ptwType = sel.ptwType || sel.type || (wp && wp.workType) || '';
        if (kpi && kpi.typesIncompatible && ptwType && zone) {
          var conflicts = (st.ptw || []).filter(function (p) {
            return p.id !== sel.ptwId && p.zone === zone
              && ['da cap', 'dang thuc hien', 'qua han'].indexOf(norm(p.status)) >= 0
              && kpi.typesIncompatible(ptwType, p.type);
          });
          var sepOk = evidenceStructured(opts.simopsSeparationDoc || sel.simopsSeparationDoc || '')
            && (opts.a4VerifiedBy || sel.a4VerifiedBy) === 'A4';
          if (conflicts.length && !sepOk)
            readinessReasons.push('Xung đột SIMOPS với ' + conflicts.length
              + ' PTW đang mở cùng khu vực ' + zone + ' (' + conflicts.slice(0, 5).map(function (p) {
                return p.id + ' ' + (p.type || '');
              }).join(', ') + ') — phải dời việc hoặc có biện pháp tách biệt bằng văn bản được A4 xác nhận TRƯỚC khi cấp.');
        }
      }
    }
    addCheck('readiness', '8 · Readiness (cổng hồ sơ G4 + nghĩa vụ + eligibility phạm vi)',
      !contract ? 'missing' : (readinessReasons.length ? 'fail' : 'pass'),
      readinessReasons,
      readinessReasons.length ? readinessReasons.length + ' lý do chặn readiness'
        : 'Không còn blocker hồ sơ/nghĩa vụ/eligibility trong phạm vi việc');
    var reasons = [];
    checks.forEach(function (c) { c.reasons.forEach(function (r) { reasons.push(r); }); });
    var ready = checks.every(function (c) { return c.state === 'pass'; });
    var resolvedSel = { contractId: contractId, workPlanId: wp && wp.id, zone: zone,
      scope: scopeText, swmsId: swmsChosen ? swmsChosen.id : swmsId,
      workerIds: workerIds.slice(), equipmentIds: equipmentIds.slice(),
      criticalControlIds: ccIds.slice(), supervisorId: supervisorId,
      noEquipment: noEquipment };
    return { ready: ready, purpose: purpose, checks: checks, reasons: reasons,
      gateBlockers: gateBlockers, selection: resolvedSel,
      dataHash: validationDataHash(st, resolvedSel),
      authorityLabel: 'PTW MÔ PHỎNG — PENDING APPROVAL (phân cấp cấp phép chờ phê duyệt; '
        + 'EA = điều kiện sẵn sàng phạm vi, PTW = kiểm soát việc cụ thể)' };
  }

  /* ===== Phase 1.2 P0-2: CONTINUOUS OPERATIONAL ELIGIBILITY =====
     Quyết định lịch sử (authorization record: status/issuedBy/issuedAt/
     scope) tách khỏi hiệu lực hiện tại (currentValidity tính lại bằng
     validator core mỗi khi điều kiện đổi). Mất điều kiện bắt buộc →
     currentValidity.valid=false + cảnh báo P1 + yêu cầu đưa việc về
     trạng thái an toàn; KHÔNG tự cấp quyền đình chỉ chính thức vượt
     Authority Matrix (chỉ cảnh báo/yêu cầu — đình chỉ chính thức theo
     thẩm quyền mô phỏng rõ: decideSuspension A1/Stop Work đúng vai).
     Bổ sung hồ sơ xong KHÔNG tự khôi phục: cần kiểm chứng + cho phép
     tiếp tục tường minh (resumeWorkAuthorization). */
  function authorizationSelection(st, rec, kind) {
    var wp = rec.workPlanId ? find(st.workPlans, rec.workPlanId) : null;
    var snap = rec.scopeSnapshot || {};
    return { contractId: rec.contractId || (wp && wp.contractId) || '',
      workPlanId: rec.workPlanId || (wp && wp.id) || null,
      zone: rec.zone || snap.zone || (wp && wp.zone) || '',
      scope: rec.scope || snap.scope || (wp && wp.scope) || rec.title || '',
      swmsId: rec.swmsId || snap.swmsId || (wp && wp.swmsId) || '',
      workerIds: rec.workerIds || snap.workerIds || (wp && wp.workerIds) || [],
      equipmentIds: rec.equipmentIds || snap.equipmentIds || (wp && wp.equipmentIds) || [],
      criticalControlIds: rec.criticalControlIds || snap.criticalControlIds
        || (wp && wp.criticalControlIds) || [],
      supervisorId: rec.supervisorId || snap.supervisorId || (wp && wp.supervisorId) || '',
      noEquipment: rec.noEquipment === true || snap.noEquipment === true
        || (wp && wp.noEquipment === true),
      ptwId: kind === 'PTW' ? rec.id : null,
      ptwExpiry: kind === 'PTW' ? (rec.expiry || rec.expiryDate || rec.validUntil || '') : '',
      ptwType: rec.type || (wp && wp.workType) || '' };
  }
  function isAuthorizationOpen(rec, kind) {
    if (!rec) return false;
    var n = norm(rec.status || '');
    if (kind === 'EA') return n === 'da cho phep bat dau';
    return /da cap|dang thuc hien/.test(n) && !/tam dung|da dong|het han/.test(n);
  }
  /* Mutation không thể đổi điều kiện bắt buộc (giờ công/NCR/CAPA) không
     kích hoạt refresh; mutation khác chỉ refresh phạm vi bị ảnh hưởng. */
  function refreshAfterMutation(st, collection, rec, now) {
    if (['workHoursRecords', 'ncrs', 'capas'].indexOf(collection) >= 0)
      return { ok: true, alerts: [], changed: [], skipped: collection };
    return refreshOperationalEligibility(st, { now: now,
      affectedContractId: rec && rec.contractId || null,
      affectedZone: rec && rec.zone || null });
  }
  function refreshOperationalEligibility(st, opts) {
    opts = opts || {};
    var now = opts.now || new Date().toISOString();
    var alerts = [], changed = [];
    if (!st || st.scale === 'fixture' || (st.mode && st.mode !== 'workspace'))
      return { ok: true, alerts: alerts, changed: changed, fixture: true };
    /* Không EA/PTW đang mở thì không có hiệu lực nào để tính lại — tránh
       sync nghĩa vụ toàn bộ ở mỗi lần ghi dữ liệu quy mô lớn. */
    var hasOpen = (st.executionAuthorizations || []).some(function (r) {
        return isAuthorizationOpen(r, 'EA');
      }) || (st.ptw || []).some(function (r) { return isAuthorizationOpen(r, 'PTW'); });
    if (!hasOpen) return { ok: true, alerts: alerts, changed: changed };
    /* Phase 1.2 scale: refresh KHÔNG sync nghĩa vụ toàn bộ theo mặc định.
       Validator kiểm trực tiếp lao động/thiết bị/SWMS/CC/eligibility từ
       bản ghi thật + cổng nghĩa vụ từ nhiệm vụ hiện có; sync toàn bộ
       (sinh 66k nhiệm vụ) sau mỗi mutation khi có PTW mở là O(n²) ở quy
       mô 30/3.000. Caller cần nhiệm vụ mới sinh tường minh truyền
       syncObligation:true (normalize/Daily sync riêng theo lịch của nó). */
    var v7 = (typeof window !== 'undefined' && window.CCC && window.CCC.V7Command) || null;
    /* Refresh tường minh (opts.reason/syncObligation — người dùng/hệ thống
       chủ động đánh giá lại sau khắc phục) sync nghĩa vụ để auto-link/
       repair phản ánh hồ sơ bổ sung; trigger mutation tự động không sync. */
    if ((opts.syncObligation || opts.reason) && v7 && v7.syncObligationTasks
        && (st.contracts || []).length && !opts.skipSync) {
      try { v7.syncObligationTasks(st, { now: now }); } catch (e) { /* validator vẫn chạy */ }
    }
    var batchCache = {};
    var records = (st.executionAuthorizations || []).map(function (r) {
        return { rec: r, kind: 'EA' };
      }).concat((st.ptw || []).map(function (r) { return { rec: r, kind: 'PTW' }; }));
    records.forEach(function (entry) {
      var rec = entry.rec, kind = entry.kind;
      if (!isAuthorizationOpen(rec, kind)) return;
      /* Phase 1.2 scale: mutation trigger chỉ tính lại EA/PTW cùng hợp
         đồng hoặc cùng khu vực bị ảnh hưởng — việc không liên quan không
         bị chặn oan và không tốn validator toàn bộ 23 PTW mỗi lần ghi. */
      if (opts.affectedContractId || opts.affectedZone) {
        var recZone = rec.zone || '';
        if (!recZone && rec.workPlanId) {
          var wp0 = (st.workPlans || []).find(function (w) { return w.id === rec.workPlanId; });
          recZone = wp0 ? (wp0.zone || '') : '';
        }
        if (rec.contractId !== opts.affectedContractId
            && (!opts.affectedZone || recZone !== opts.affectedZone)) return;
      }
      var sel = authorizationSelection(st, rec, kind);
      var val = validateWorkAuthorization(st, sel,
        { now: now, purpose: kind === 'PTW' ? 'PTW_ISSUE' : 'WORK_START',
          skipObligationSync: true, _cache: batchCache,
          simopsSeparationDoc: rec.simopsSeparationDoc,
          a4VerifiedBy: rec.a4SimopsVerifiedBy });
      var prev = rec.currentValidity || null;
      if (!Array.isArray(rec.validityHistory)) rec.validityHistory = [];
      if (val.ready) {
        if (prev && prev.valid === false) {
          /* Đã khắc phục điều kiện nhưng chưa kiểm chứng/cho phép tiếp
             tục tường minh: giữ mất hiệu lực, đổi trạng thái chờ tiếp tục. */
          if (prev.state !== 'AWAITING_VERIFICATION') {
            rec.currentValidity = { valid: false, state: 'AWAITING_VERIFICATION',
              checkedAt: now, dataHash: val.dataHash,
              reasons: ['Điều kiện bắt buộc đã được bổ sung — cần kiểm chứng hiện trường '
                + 'và cho phép tiếp tục tường minh (resumeWorkAuthorization) mới khôi phục '
                + 'quyền làm việc; hệ thống không tự khôi phục sau bổ sung hồ sơ.'] };
            rec.validityHistory.push({ state: 'AWAITING_VERIFICATION', at: now,
              by: 'system', note: 'Điều kiện đã đủ trở lại theo validator; chờ kiểm chứng + cho phép tiếp tục.' });
            changed.push(rec.id);
          }
          alerts.push({ priority: 'P1', kind: kind + '_AWAITING_RESUME',
            authorizationId: rec.id, workPlanId: rec.workPlanId || null,
            contractId: rec.contractId, zone: sel.zone,
            label: kind + ' ' + rec.id + ' chờ kiểm chứng + cho phép tiếp tục',
            requiredAction: 'Kiểm chứng hiện trường và cho phép tiếp tục tường minh; '
              + 'chưa khôi phục quyền làm việc chỉ vì đã bổ sung hồ sơ.' });
        } else {
          rec.currentValidity = { valid: true, state: 'VALID', checkedAt: now,
            dataHash: val.dataHash, reasons: [] };
          if (!prev) rec.validityHistory.push({ state: 'VALID', at: now, by: 'system',
            note: 'Hiệu lực hiện tại xác nhận theo validator core.' });
        }
        return;
      }
      var wasInvalid = prev && prev.valid === false;
      rec.currentValidity = { valid: false, state: 'INVALID_PENDING_RESUME',
        checkedAt: now, dataHash: val.dataHash, reasons: val.reasons.slice() };
      if (!wasInvalid) {
        rec.validityHistory.push({ state: 'INVALID_PENDING_RESUME', at: now, by: 'system',
          note: 'Mất điều kiện bắt buộc: ' + val.reasons.slice(0, 3).join(' | ') });
        changed.push(rec.id);
        log(st, 'authorization-validity-lost', kind + ' ' + rec.id
          + ' mất hiệu lực hiện tại (quyết định lịch sử giữ nguyên): '
          + val.reasons.slice(0, 3).join(' | ')
          + ' — cảnh báo P1, yêu cầu đưa việc về trạng thái an toàn; '
          + 'đình chỉ chính thức theo Authority Matrix, hệ thống không tự đình chỉ.');
      }
      alerts.push({ priority: 'P1', kind: kind + '_VALIDITY_LOST',
        authorizationId: rec.id, workPlanId: rec.workPlanId || null,
        contractId: rec.contractId, zone: sel.zone,
        label: kind + ' ' + rec.id + ' mất hiệu lực hiện tại'
          + (rec.workPlanId ? ' · ' + rec.workPlanId : ''),
        reasons: val.reasons.slice(),
        requiredAction: 'Đưa việc về trạng thái an toàn ngay, khắc phục điều kiện bắt buộc, '
          + 'kiểm chứng và cho phép tiếp tục tường minh. Đình chỉ chính thức (nếu cần) '
          + 'do cấp có thẩm quyền theo Authority Matrix quyết — cảnh báo này không thay '
          + 'quyết định đình chỉ.' });
    });
    return { ok: true, alerts: alerts, changed: changed };
  }
  function resumeWorkAuthorization(st, authorizationId, opts) {
    opts = opts || {};
    var _g = assertActor(st, opts, ['A1', 'A2', 'A4'], 'cho phép tiếp tục công việc');
    if (_g) return _g;
    var rec = (st.executionAuthorizations || []).find(function (x) { return x.id === authorizationId; })
      || (st.ptw || []).find(function (x) { return x.id === authorizationId; });
    if (!rec) return { ok: false, error: 'Không tìm thấy EA/PTW ' + authorizationId };
    var kind = (st.executionAuthorizations || []).indexOf(rec) >= 0 ? 'EA' : 'PTW';
    if (!evidenceStructured(opts.verificationEvidenceRef || opts.evidenceRef || ''))
      return { ok: false, blocked: true, code: 'VERIFICATION_EVIDENCE_REQUIRED',
        error: 'Cho phép tiếp tục phải kèm mã bằng chứng kiểm chứng hiện trường '
          + '(verificationEvidenceRef) — bổ sung hồ sơ không tự khôi phục quyền làm việc.' };
    var now = opts.now || new Date().toISOString();
    refreshOperationalEligibility(st, { now: now, reason: 'resume-verification' });
    var sel = authorizationSelection(st, rec, kind);
    var val = validateWorkAuthorization(st, sel,
      { now: now, purpose: kind === 'PTW' ? 'PTW_ISSUE' : 'WORK_START',
        skipObligationSync: true,
        simopsSeparationDoc: rec.simopsSeparationDoc,
        a4VerifiedBy: rec.a4SimopsVerifiedBy });
    if (!val.ready)
      return { ok: false, blocked: true, error: 'Chưa đủ điều kiện cho phép tiếp tục.',
        reasons: val.reasons };
    var actor = actorRoleOf(opts.actor || '') || st.currentRole;
    rec.currentValidity = { valid: true, state: 'VALID', checkedAt: now,
      dataHash: val.dataHash, reasons: [], resumedBy: actor,
      resumedAt: now, verificationEvidenceRef: opts.verificationEvidenceRef || opts.evidenceRef };
    if (!Array.isArray(rec.validityHistory)) rec.validityHistory = [];
    rec.validityHistory.push({ state: 'VALID', at: now, by: actor,
      note: 'Kiểm chứng ' + (opts.verificationEvidenceRef || opts.evidenceRef)
        + ' + cho phép tiếp tục tường minh bởi ' + actor + '.' });
    log(st, 'authorization-resumed', kind + ' ' + rec.id
      + ' được kiểm chứng (' + (opts.verificationEvidenceRef || opts.evidenceRef)
      + ') và cho phép tiếp tục tường minh bởi ' + actor + '.');
    return { ok: true, authorization: rec, validation: val };
  }

  function authorizeExecution(st, workPlanId, opts) {
    opts = opts || {};
    var _ga = assertActor(st, opts, ['A1','A2','A4'], 'cho phép bắt đầu công việc'); if (_ga) return _ga;
    var w = find(st.workPlans, workPlanId); if (!w) return { ok: false, error: 'Không tìm thấy kế hoạch công việc ' + workPlanId };
    /* Phase 1.2 P0-3: EA dùng ĐÚNG validator core thống nhất với UI/PTW/
       eligibility — không còn bộ rule riêng cho từng bề mặt. */
    var val = validateWorkAuthorization(st,
      { contractId: w.contractId, workPlanId: w.id }, { now: opts.now, purpose: 'WORK_START' });
    var reasons = val.reasons.slice();
    if (w.executionAuthorizationId || /da cho phep bat dau|dang thuc hien/.test(norm(w.status || '')))
      reasons.unshift('Kế hoạch công việc ' + w.id + ' đã được cho phép bắt đầu/đang thực hiện — không authorize lặp.');
    if (reasons.length) {
      log(st, 'execution-blocked', workPlanId + ': chặn cho phép bắt đầu việc (' + reasons.length + ' lý do).');
      return { ok: false, blocked: true, error: 'Chưa thể cho phép bắt đầu công việc.',
        reasons: reasons, validation: val };
    }
    var issuedAt = new Date().toISOString();
    var ea = { id: uid('EA'), workPlanId: w.id, contractId: w.contractId, gateCode: 'G4', gateId: '',
      gateStatus: 'Đủ điều kiện', status: 'Đã cho phép bắt đầu',
      issuedBy: actorRoleOf(opts.actor || '') || st.currentRole,
      issuedAt: issuedAt, scope: w.scope,
      /* Phase 1.2 P0-2: quyết định lịch sử (trên) tách khỏi hiệu lực hiện
         tại (currentValidity) + snapshot phạm vi để tính lại đúng phạm vi. */
      scopeSnapshot: val.selection,
      currentValidity: { valid: true, state: 'VALID', checkedAt: issuedAt,
        dataHash: val.dataHash, reasons: [] },
      validityHistory: [{ state: 'VALID', at: issuedAt,
        by: actorRoleOf(opts.actor || '') || st.currentRole,
        note: 'Cấp EA khi validator core đủ điều kiện phạm vi.' }] };
    st.executionAuthorizations.push(ea); w.executionAuthorizationId = ea.id; w.status = 'Đã cho phép bắt đầu';
    var g4rec = (st.gates || []).find(function (x) { return x.contractId === w.contractId && x.gateCode === 'G4'; });
    if (g4rec) g4rec.status = 'Đủ điều kiện';
    var c = find(st.contracts, w.contractId); if (c && c.lifecycleState === 'Đang huy động') c.lifecycleState = 'Đang thi công';
    log(st, 'execution-authorized', w.id + ' được phép bắt đầu phạm vi (EA/G4) bởi ' + ea.issuedBy + '. EA là điều kiện sẵn sàng phạm vi — PTW việc cụ thể vẫn phải cấp/ghi nhận riêng theo thẩm quyền (Mode 2: EPC cấp; trực tiếp: PTW tập trung, phân cấp PENDING APPROVAL).');
    return { ok: true, authorization: ea, workPlan: w, validation: val };
  }

  /* ============ KPI N/A + SCORECARD TỪ DỮ LIỆU THẬT ============ */
  function totalHours(st, contractId) {
    var h = 0;
    (st.workHoursRecords || []).forEach(function (r) {
      if (contractId && r.contractId !== contractId) return;
      var v = Number(r.representedHours != null ? r.representedHours : (r.hoursWorked || 0) * (r.samplingWeight || 1)) || 0;
      if (v > 0) h += v; // bản ghi âm (dữ liệu cũ/tiêm) không được làm mẫu số KPI âm
    });
    if (!h) (st.contractHoursYTD || []).forEach(function (r) {
      if (contractId && r.contractId !== contractId) return;
      var v = Number(r.hoursWorkedYTD) || 0; if (v > 0) h += v;
    });
    return h;
  }
  function kpiSummary(st, now) {
    var hours = totalHours(st);
    var rec = st.incidents.filter(function (i) {
      var t = canonicalIncidentType(i);
      return t === 'FAT' || t === 'LTI' || t === 'MTC' || t === 'RWDC'
        || /recordable/i.test(String(i.type || '') + ' ' + String(i.classification || ''));
    }).length;
    var lti = st.incidents.filter(function (i) {
      var t = canonicalIncidentType(i); return t === 'FAT' || t === 'LTI';
    }).length;
    function rate(n) { return hours > 0 ? Math.round(n * 200000 / hours * 100) / 100 : null; }
    var verif = st.verificationChecks, verifDone = verif.filter(function (v) { return norm(v.status) === 'da hoan thanh' || v.completedDate; }).length;
    var ncrClosedInOpen = st.ncrs.filter(function (n) { return /da dong|hoan thanh|closed/.test(norm(n.status)); }).length;
    var ncrClosed = st.ncrsClosed.length + ncrClosedInOpen, ncrTotal = st.ncrs.length + st.ncrsClosed.length;
    return { contractors: st.contractors.filter(function (c) { return !c.archived; }).length,
      contracts: st.contracts.length, workers: st.workers.length, hours: hours,
      trir: rate(rec), ltir: rate(lti), recordableCases: rec, ltiCases: lti,
      trirLabel: hours > 0 ? String(rate(rec)) : 'N/A — Chưa đủ dữ liệu (chưa nhập giờ công)',
      verificationPct: verif.length ? Math.round(verifDone / verif.length * 100) : null,
      verificationLabel: verif.length ? Math.round(verifDone / verif.length * 100) + '%' : 'N/A — Chưa đủ dữ liệu',
      ncrClosedPct: ncrTotal ? Math.round(ncrClosed / ncrTotal * 100) : null,
      openPtw: st.ptw.filter(function (p) { return !/da dong|dong/.test(norm(p.status)); }).length,
      openNcr: st.ncrs.length - ncrClosedInOpen, openStopWork: (st.stopWorks || []).filter(isStopWorkOpen).length,
      overdueDocs: st.requirements.filter(function (r) { return (r.enabled || isHardRequirement(r)) && requirementStatus(st, r, now).state === 'overdue'; }).length,
      expiredDocs: st.requirements.filter(function (r) { return (r.enabled || isHardRequirement(r)) && requirementStatus(st, r, now).state === 'expired'; }).length };
  }
  function scorecard(st, contractId, now) {
    var c = find(st.contracts, contractId);
    if (!c) return null;
    var ccs = st.criticalControls.filter(function (x) { return x.contractId === contractId; });
    var verif = st.verificationChecks.filter(function (x) { return x.contractId === contractId; });
    var verifDone = verif.filter(function (v) { return norm(v.status) === 'da hoan thanh' || v.completedDate; }).length;
    var ptws = st.ptw.concat(st.ptwClosed).filter(function (x) { return x.contractId === contractId; });
    var ncrs = st.ncrs.filter(function (x) { return x.contractId === contractId; });
    var capas = st.capas.filter(function (x) { return x.contractId === contractId; });
    var training = st.trainingRecords.filter(function (x) { return x.contractId === contractId; });
    /* QA-N2: chứng chỉ đào tạo chờ xác minh (EPC tự khai) không tính còn
       hiệu lực — chỉ trạng thái Còn/Sắp hết hiệu lực + hạn thật mới tính. */
    var trainingValid = training.filter(function (x) {
      return x.verificationStatus !== 'pending'
        && (norm(x.status) === 'con hieu luc' || norm(x.status) === 'sap het han')
        && x.expiryDate && x.expiryDate >= today(now);
    }).length;
    function grp(num, den) { return den > 0 ? { pct: Math.round(num / den * 100), numerator: num, denominator: den } : { pct: null, numerator: num, denominator: den, label: 'N/A — Chưa đủ dữ liệu' }; }
    /* Phase 1.1 A4: Assurance (kiểm chứng của Ban HSSE) thuộc Project
       HSSE Operational KPI riêng — không vào điểm nhà thầu. Trọng số
       PROPOSED/DEMO PARAMETER 30/15/15/15, chuẩn hóa theo dữ liệu có. */
    var groups = {
      cc: grp(ccs.filter(function (x) { return canonicalCcStatus(x.status) === 'Có hiệu lực'; }).length,
        ccs.filter(function (x) { return !isCcSuperseded(st, x); }).length),
      cow: grp(ptws.filter(function (p) { return p.swmsApproved; }).length, ptws.length),
      ncrcapa: grp(capas.filter(function (x) { return /da dong|hoan thanh/.test(norm(x.status)); }).length, capas.length + ncrs.length),
      competency: grp(trainingValid, training.length)
    };
    var operationalKpi = { assurance: grp(verifDone, verif.length),
      note: 'Project HSSE Operational KPI — tách khỏi Contractor Performance Scorecard, không chấm/chế tài nhà thầu.' };
    var weights = { cc: 30, cow: 15, ncrcapa: 15, competency: 15 };
    if (st.weights) Object.keys(weights).forEach(function (k) {
      if (typeof st.weights[k] === 'number') weights[k] = st.weights[k];
    });
    var wsum = 0, total = 0;
    Object.keys(groups).forEach(function (k) { if (groups[k].pct !== null) { total += groups[k].pct * weights[k]; wsum += weights[k]; } });
    var score = wsum >= 50 ? Math.round(total / wsum * 10) / 10 : null;
    var hours = totalHours(st, contractId);
    return { contractId: contractId, contractorId: c.contractorId, groups: groups, weights: weights,
      operationalKpi: operationalKpi,
      formulaVersion: 'Contractor Performance Scorecard Phase 1.1 — PROPOSED / DEMO PARAMETER',
      performanceRating: { score: score, grade: score === null ? 'N/A — Chưa đủ dữ liệu' : (score >= 90 ? 'A' : score >= 75 ? 'B' : score >= 60 ? 'C' : 'D') },
      criticalControlStatus: { total: ccs.length, ineffective: blockingCriticalControls(st, ccs).map(function (x) { return x.id; }) },
      /* I1: eligibility MỘT nguồn sự thật operatingEligibility (stage hiệu lực +
         Stop Work mở/CC mất hiệu lực/chưa induction/FAT/đình chỉ/incidentHold/
         hạng D) — khớp Scorecard KPI, báo cáo scorecard, canStart, authorize.
         Hạng D lấy từ KPI khi có; WsCore đứng một mình dùng hạng của chính nó. */
      operatingEligibility: operatingEligibility(st, c, now,
        (typeof window !== 'undefined' && window.CCC && window.CCC.KPI && window.CCC.KPI.scorecard)
          ? {} : { grade: score === null ? null : (score >= 90 ? 'A' : score >= 75 ? 'B' : score >= 60 ? 'C' : 'D') }),
      contractualStatus: { status: 'Bình thường', note: 'Do Not Use chỉ quyết theo hồ sơ + cấp có thẩm quyền, không tự động từ điểm.' },
      hours: hours, trirLabel: hours > 0 ? '' : 'N/A — Chưa đủ dữ liệu giờ công' };
  }

  /* ============ TẠO DỮ LIỆU VẬN HÀNH TỪ TRỐNG ============ */
  var OPS = {
    workers: { prefix: 'LD', required: ['contractId'], label: 'Lao động/nhân sự' },
    trainingRecords: { prefix: 'DT', required: ['contractId'], label: 'Đào tạo' },
    equipment: { prefix: 'TB', required: ['contractId'], label: 'Thiết bị' },
    criticalControls: { prefix: 'CC', required: ['contractId','name'], label: 'Kiểm soát trọng yếu' },
    audits: { prefix: 'AUD', required: ['contractId'], label: 'Audit' },
    inspections: { prefix: 'INS', required: ['contractId'], label: 'Inspection/kiểm tra' },
    verificationChecks: { prefix: 'VC', required: ['contractId'], label: 'Kiểm chứng' },
    swms: { prefix: 'SWMS', required: ['contractId'], label: 'SWMS' },
    ptw: { prefix: 'PTW', required: ['contractId'], label: 'PTW' },
    incidents: { prefix: 'INC', required: ['contractId'], label: 'Sự cố' },
    ncrs: { prefix: 'NCR', required: ['contractId','title'], label: 'NCR' },
    capas: { prefix: 'CAPA', required: ['contractId','title'], label: 'CAPA' },
    stopWorks: { prefix: 'SW', required: ['contractId','reason'], label: 'Stop Work' },
    workHoursRecords: { prefix: 'WH', required: ['contractId'], label: 'Giờ công' },
    tasks: { prefix: 'TASK', required: ['title'], label: 'Nhiệm vụ' },
    evaluations: { prefix: 'EV', required: ['contractId'], label: 'Đánh giá nhà thầu' }
  };

  /* K1 vòng sửa 6: ĐƯỜNG KHÔI PHỤC bản ghi vận hành — sửa/cập nhật + xoá có
     audit cho lao động/CC (tối thiểu theo QA), ghi lại cùng mã = cập nhật,
     import cùng mã lao động = cập nhật. Sự cố/Stop Work KHÔNG sửa/xoá qua
     đường này (không xoá dấu vết sự cố/lệnh dừng — workflow riêng). */
  function opsHistory(rec, action, by, changes, reason) {
    rec.history = Array.isArray(rec.history) ? rec.history : [];
    rec.history.push({ at: new Date().toISOString(), action: action, by: by || '',
      changes: changes || {}, reason: reason || '' });
  }
  function deriveInduction(data, now) {
    var date = String((data && (data.inductionDate || data.date)) || '').trim();
    var completed = data && data.inductionCompleted !== undefined
      ? (data.inductionCompleted === true && (!date || isPastOrTodayDate(date, now)))
      : isPastOrTodayDate(date, now);
    var warning = '';
    if (date && isDateStr(date) && date > today(now))
      warning = 'Ngày induction ' + date + ' ở tương lai — chưa tính đã induction, eligibility vẫn hạ cấp cho tới ngày đó và khi cập nhật xác nhận induction.';
    return { inductionDate: date, inductionCompleted: completed, warning: warning };
  }
  function updateOperational(st, collection, id, patch, opts) {
    opts = opts || {}; patch = patch || {};
    if (collection !== 'workers' && collection !== 'criticalControls' && collection !== 'equipment'
        && collection !== 'trainingRecords')
      return { ok: false, error: 'Chỉ hỗ trợ sửa bản ghi Lao động/Thiết bị/Kiểm soát trọng yếu/Đào tạo qua đường này. '
        + 'Sự cố/Stop Work không sửa/xoá để giữ dấu vết — dùng workflow sự cố/gỡ dừng riêng.' };
    var _g = assertActor(st, opts, (OPS_ROLES[collection] || {}).update, 'sửa bản ghi vận hành ' + collection); if (_g) return _g;
    var effRoleU = actorRoleOf(opts.actor || opts.actorRole || '') || st.currentRole;
    /* Chặn tự phong theo trường: EPC không tự xác nhận induction (A9) hay kéo
       dài hạn kiểm định thiết bị (B xác minh); đổi trạng thái CC = khôi phục,
       chỉ A1/A2/B-khu vực như rules.restoreCriticalControl. */
    if (effRoleU === 'EPC' && collection === 'workers'
        && (patch.inductionCompleted !== undefined || patch.inductionDate !== undefined || patch.date !== undefined
          || patch.insuranceCovered !== undefined || patch.healthExpiry !== undefined
          || patch.certExpiry !== undefined || patch.certNo !== undefined
          || patch.verificationStatus !== undefined))
      return { ok: false, blocked: true, code: 'ROLE_NOT_AUTHORIZED',
        error: 'EPC khai danh sách lao động nhưng không tự xác nhận induction/bảo hiểm/sức khỏe/chứng chỉ — A9 (induction/chứng chỉ/bảo hiểm) xác nhận mới tính đủ điều kiện.' };
    if (effRoleU === 'EPC' && collection === 'equipment'
        && (patch.inspectionExpiry !== undefined || patch.calibrationExpiry !== undefined
          || patch.status !== undefined || patch.inspectionVerificationStatus !== undefined
          || patch.claimedInspectionExpiry !== undefined || patch.inspectionVerifiedBy !== undefined))
      return { ok: false, blocked: true, code: 'ROLE_NOT_AUTHORIZED',
        error: 'EPC không tự sửa hạn/trạng thái kiểm định thiết bị — nộp chứng chỉ kiểm định, B-khu vực/A1/A2 xác minh kèm bằng chứng.' };
    if (collection === 'criticalControls' && patch.status !== undefined
        && ['A1','A2','B1','B2','B3'].indexOf(effRoleU) < 0)
      return { ok: false, blocked: true, code: 'ROLE_NOT_AUTHORIZED',
        error: 'Đổi trạng thái kiểm soát trọng yếu (khôi phục/mất hiệu lực) chỉ A1/A2/B-khu vực — vai ' + effRoleU + ' chỉ sửa thông tin mô tả.' };
    var spec = OPS[collection];
    var rec = (st[collection] || []).find(function (x) { return norm(x.id) === norm(id); });
    if (!rec) return { ok: false, error: 'Không tìm thấy ' + spec.label + ' ' + id };
    /* QA-N1: B sửa CC (mọi trường, gồm trạng thái) chỉ trong khu vực của
       mình; cũng không dời CC sang khu khác bằng patch.zone. A1/A2/A4 toàn
       dự án. A1 ghi-thay B vẫn bị scope theo vai ghi-thay. */
    if (collection === 'criticalControls') {
      var _zg = ccZoneGuard(effRoleU, rec.zone, 'sửa'); if (_zg) return _zg;
      if (patch.zone !== undefined) {
        var _zg2 = ccZoneGuard(effRoleU, patch.zone, 'dời sang khu vực khác'); if (_zg2) return _zg2;
      }
    }
    /* QA-N2: hạn kiểm định/hiệu chuẩn chỉ có hiệu lực khi vai CĐT có thẩm
       quyền (A1/A2/B) xác minh kèm bằng chứng; gỡ trạng thái chờ xác minh
       mà không xác minh cũng bị chặn. */
    /* Trường xác minh là trường hệ thống — không sửa trực tiếp để tự phong
       "verified"; chỉ đường xác minh kèm bằng chứng ở dưới mới ghi. */
    if ((collection === 'equipment' && (patch.inspectionVerificationStatus !== undefined
          || patch.inspectionVerifiedBy !== undefined || patch.inspectionVerifiedAt !== undefined
          || patch.inspectionEvidenceRef !== undefined))
        || (collection === 'trainingRecords' && (patch.verificationStatus !== undefined
          || patch.verifiedBy !== undefined || patch.verifiedAt !== undefined
          || patch.verificationEvidenceRef !== undefined))
        || (collection === 'workers' && patch.verificationStatus !== undefined))
      return { ok: false, blocked: true, code: 'ROLE_NOT_AUTHORIZED',
        error: 'Trường trạng thái xác minh do hệ thống ghi khi xác minh kèm bằng chứng — không sửa trực tiếp.' };
    var evRefU = evidenceRefOf(opts, patch);
    if (collection === 'equipment'
        && (patch.inspectionExpiry !== undefined || patch.calibrationExpiry !== undefined)) {
      if (['A1','A2','B1','B2','B3'].indexOf(effRoleU) < 0)
        return { ok: false, blocked: true, code: 'ROLE_NOT_AUTHORIZED',
          error: 'Xác minh hạn kiểm định/hiệu chuẩn chỉ A1/A2/B-khu vực — vai ' + effRoleU + ' không xác minh được.' };
      if (!evRefU)
        return { ok: false, blocked: true, code: 'EVIDENCE_REQUIRED',
          error: 'Xác minh hạn kiểm định/hiệu chuẩn phải kèm mã bằng chứng (evidenceRef — chứng chỉ/biên bản kiểm định).' };
    }
    if (collection === 'equipment' && rec.inspectionVerificationStatus === 'pending'
        && patch.status !== undefined && norm(patch.status) !== norm(rec.status)
        && patch.inspectionExpiry === undefined && patch.calibrationExpiry === undefined)
      return { ok: false, blocked: true, code: 'EVIDENCE_REQUIRED',
        error: 'Thiết bị đang chờ xác minh kiểm định — không đổi trạng thái thành đủ điều kiện mà chưa xác minh hạn kèm bằng chứng (evidenceRef).' };
    if (collection === 'trainingRecords'
        && ((patch.status !== undefined && /con hieu luc|^dat$/.test(norm(patch.status)))
          || patch.expiryDate !== undefined)) {
      if (!evRefU)
        return { ok: false, blocked: true, code: 'EVIDENCE_REQUIRED',
          error: 'Xác minh chứng chỉ đào tạo còn hiệu lực phải kèm mã bằng chứng (evidenceRef) — A9/A1/A2 xác minh.' };
    }
    if ((patch.code && norm(patch.code) !== norm(rec.id))
        || (patch.id && norm(patch.id) !== norm(rec.id)))
      return { ok: false, error: 'Không đổi mã bản ghi khi sửa (' + rec.id + ').' };
    var badDate = badDateField(patch, ['workDate', 'dueDate', 'expiryDate', 'inspectionExpiry',
      'calibrationExpiry', 'healthExpiry', 'certExpiry',
      'plannedDate', 'completedDate', 'date', 'inductionDate']);
    if (badDate) return badDate;
    var contract = patch.contractId ? find(st.contracts, patch.contractId) : null;
    if (patch.contractId && !contract)
      return { ok: false, error: 'Không tìm thấy hợp đồng ' + patch.contractId };
    var warning = '';
    var next = clone(rec);
    Object.keys(patch).forEach(function (k) {
      if (['id', 'code', 'history', 'createdAt'].indexOf(k) >= 0) return;
      if (patch[k] !== undefined) next[k] = patch[k];
    });
    if (collection === 'criticalControls') {
      if (patch.status !== undefined && patch.status !== null && String(patch.status).trim() !== '') {
        if (!isCcStatusInputAccepted(patch.status))
          return { ok: false, error: 'Trạng thái kiểm soát trọng yếu phải chọn theo danh mục chuẩn ('
            + CC_STATUSES.join(' · ') + '). Không nhận trạng thái tự do: "' + patch.status + '".' };
        next.status = canonicalCcStatus(patch.status);
      }
      /* Hết hiệu lực là trạng thái cuối (T-15): không kích hoạt lại bản ghi cũ —
         đăng ký CC thay thế Có hiệu lực cùng hợp đồng + khu vực, bản ghi cũ được
         đánh dấu đã thay thế và giữ lịch sử. */
      if (canonicalCcStatus(rec.status) === 'Hết hiệu lực' && next.status !== 'Hết hiệu lực')
        return { ok: false, error: 'CC ' + rec.id + ' đã Hết hiệu lực (trạng thái cuối) — không kích hoạt lại bản ghi cũ. '
          + 'Hãy đăng ký CC thay thế mã mới, trạng thái Có hiệu lực, cùng hợp đồng + khu vực; CC cũ sẽ được đánh dấu đã thay thế.' };
      if (patch.supersededBy !== undefined) {
        if (!patch.supersededBy) { next.supersededBy = ''; next.supersededAt = ''; }
        else {
          var repl = (st.criticalControls || []).find(function (x) {
            return norm(x.id) === norm(patch.supersededBy);
          });
          if (!repl || canonicalCcStatus(repl.status) !== 'Có hiệu lực'
              || repl.contractId !== next.contractId
              || statusKey(repl.zone || '') !== statusKey(next.zone || ''))
            return { ok: false, error: 'CC thay thế phải tồn tại, đang Có hiệu lực, cùng hợp đồng + khu vực với CC ' + rec.id + '.' };
          next.supersededBy = repl.id;
          next.supersededAt = new Date().toISOString();
        }
      }
      if (!String(next.name || next.title || '').trim())
        return { ok: false, error: 'Tên kiểm soát trọng yếu không được để trống.' };
    }
    if (collection === 'workers') {
      if (patch.status !== undefined && patch.status !== null && String(patch.status).trim() !== '') {
        var canonW = canonicalWorkerStatus(patch.status);
        if (!canonW)
          return { ok: false, error: 'Trạng thái lao động phải chọn theo danh mục chuẩn ('
            + WORKER_STATUSES.join(' · ') + '). Không nhận trạng thái tự do: "' + patch.status + '".' };
        next.status = canonW;
      }
      if (patch.inductionDate !== undefined || patch.date !== undefined
          || patch.inductionCompleted !== undefined) {
        var ind = deriveInduction({
          inductionDate: patch.inductionDate !== undefined ? patch.inductionDate
            : (patch.date !== undefined ? patch.date : rec.inductionDate),
          inductionCompleted: patch.inductionCompleted }, opts.now);
        next.inductionDate = ind.inductionDate;
        next.inductionCompleted = ind.inductionCompleted;
        warning = ind.warning;
      }
    }
    if (collection === 'equipment'
        && (patch.inspectionExpiry !== undefined || patch.calibrationExpiry !== undefined)) {
      next.inspectionVerificationStatus = 'verified';
      next.inspectionVerifiedBy = effRoleU;
      next.inspectionVerifiedAt = new Date().toISOString();
      next.inspectionEvidenceRef = evRefU;
      if (patch.status === undefined && norm(rec.status) === norm('Chờ xác minh kiểm định'))
        next.status = 'Đang sử dụng';
    }
    if (collection === 'trainingRecords'
        && ((patch.status !== undefined && /con hieu luc|^dat$/.test(norm(patch.status)))
          || patch.expiryDate !== undefined)) {
      if (patch.status === undefined) next.status = 'Còn hiệu lực';
      next.verificationStatus = 'verified';
      next.verifiedBy = effRoleU;
      next.verifiedAt = new Date().toISOString();
      next.verificationEvidenceRef = evRefU;
    }
    if (contract) { next.contractorId = contract.contractorId; next.contractor = contract.contractorId; }
    var changes = {};
    Object.keys(next).forEach(function (k) {
      if (k === 'history' || k === 'updatedAt') return;
      if (JSON.stringify(rec[k]) !== JSON.stringify(next[k]))
        changes[k] = { from: rec[k] === undefined ? null : rec[k], to: next[k] };
    });
    Object.keys(next).forEach(function (k) { rec[k] = next[k]; });
    rec.updatedAt = new Date().toISOString();
    opsHistory(rec, 'updated', opts.actor || st.currentRole, changes,
      opts.reason || 'Cập nhật bản ghi vận hành');
    log(st, 'ops-updated', spec.label + ' ' + rec.id + ' cập nhật: '
      + (Object.keys(changes).join(', ') || '(không đổi trường nào)')
      + (opts.reason ? ' — ' + opts.reason : ''));
    var validity = refreshAfterMutation(st, collection, rec, opts.now);
    return { ok: true, record: rec, updated: true, changes: changes, warning: warning,
      validityAlerts: validity.alerts };
  }
  function deleteOperational(st, collection, id, opts) {
    opts = opts || {};
    if (collection !== 'workers' && collection !== 'criticalControls')
      return { ok: false, error: 'Chỉ hỗ trợ xoá bản ghi Lao động/Kiểm soát trọng yếu qua đường này. '
        + 'Sự cố/Stop Work không xoá để giữ dấu vết.' };
    var _g = assertActor(st, opts, (OPS_ROLES[collection] || {}).remove, 'xoá bản ghi vận hành ' + collection); if (_g) return _g;
    if (opts.confirm !== true)
      return { ok: false, error: 'Xoá bản ghi cần xác nhận tường minh (confirm).' };
    if (!String(opts.reason || '').trim())
      return { ok: false, error: 'Xoá bản ghi cần ghi lý do (audit).' };
    var spec = OPS[collection];
    var idx = (st[collection] || []).findIndex(function (x) { return norm(x.id) === norm(id); });
    if (idx < 0) return { ok: false, error: 'Không tìm thấy ' + spec.label + ' ' + id };
    var rec = st[collection][idx];
    /* QA-N1: xoá là thao tác phá huỷ nhất — B chỉ xoá CC khu vực của mình. */
    if (collection === 'criticalControls') {
      var _zgd = ccZoneGuard(actorRoleOf(opts.actor || opts.actorRole || '') || st.currentRole,
        rec.zone, 'xoá'); if (_zgd) return _zgd;
    }
    var summary = { id: rec.id, collection: collection, contractId: rec.contractId || '',
      status: rec.status || '', name: rec.name || rec.title || '' };
    st[collection].splice(idx, 1);
    log(st, 'ops-deleted', spec.label + ' ' + rec.id + ' (' + (summary.name || '')
      + ', hợp đồng ' + summary.contractId + ', trạng thái ' + summary.status
      + ') đã xoá bởi ' + (opts.actor || st.currentRole) + ' — lý do: ' + opts.reason);
    var validityDel = refreshAfterMutation(st, collection, summary, opts.now);
    return { ok: true, deleted: summary, validityAlerts: validityDel.alerts };
  }
  /* Đăng ký CC thay thế Có hiệu lực cùng hợp đồng + khu vực: CC Hết/Mất hiệu lực
     cùng phạm vi được đánh dấu đã thay thế (giữ trạng thái + lịch sử, không xoá)
     và không còn chặn eligibility/authorize. */
  function supersedeBlockingCcs(st, newRec, opts) {
    opts = opts || {};
    if (canonicalCcStatus(newRec.status) !== 'Có hiệu lực') return [];
    var _typeOf = function (x) { return statusKey(x.ccType || x.type || x.controlType || x.name || x.title || ''); };
    var olds = blockingCriticalControls(st, (st.criticalControls || []).filter(function (x) {
      return norm(x.id) !== norm(newRec.id) && x.contractId === newRec.contractId
        && statusKey(x.zone || '') === statusKey(newRec.zone || '')
        && _typeOf(x) !== '' && _typeOf(x) === _typeOf(newRec);
    }));
    olds.forEach(function (old) {
      old.supersededBy = newRec.id;
      old.supersededAt = new Date().toISOString();
      opsHistory(old, 'superseded', opts.actor || st.currentRole,
        { supersededBy: { from: null, to: newRec.id } },
        'Đã thay thế bởi CC ' + newRec.id + ' Có hiệu lực cùng hợp đồng + khu vực');
      log(st, 'cc-superseded', 'CC ' + old.id + ' (' + old.status + ') đã thay thế bởi CC '
        + newRec.id + ' Có hiệu lực cùng phạm vi ' + newRec.contractId
        + (newRec.zone ? ' · ' + newRec.zone : '') + ' — không còn chặn, giữ lịch sử.');
    });
    return olds.map(function (x) { return x.id; });
  }
  function addOperational(st, collection, data, opts) {
    opts = opts || {}; data = data || {};
    var spec = OPS[collection];
    if (!spec) return { ok: false, error: 'Phân hệ không hợp lệ: ' + collection };
    var _g = assertActor(st, opts, (OPS_ROLES[collection] || {}).create, 'tạo bản ghi vận hành ' + collection); if (_g) return _g;
    var effRoleC = actorRoleOf(opts.actor || opts.actorRole || '') || st.currentRole;
    /* Chặn tự phong trạng thái kết luận khi tạo mới (AUD-E02): CC Có hiệu lực
       (thay thế CC chặn việc) chỉ vai khôi phục; NCR/CAPA đã đóng chỉ A1/A6
       xác minh; Stop Work đã gỡ chỉ A1; EPC không tự xác nhận induction. */
    if (collection === 'criticalControls' && canonicalCcStatus(data.status) === 'Có hiệu lực'
        && ['A1','A2','B1','B2','B3'].indexOf(effRoleC) < 0)
      return { ok: false, blocked: true, code: 'ROLE_NOT_AUTHORIZED',
        error: 'Đăng ký CC trạng thái Có hiệu lực chỉ A1/A2/B-khu vực (vai khôi phục/xác minh) — vai ' + effRoleC + ' đăng ký ở trạng thái Chưa xác minh chờ xác minh.' };
    /* QA-N1: B tạo CC (kể cả CC thay thế Có hiệu lực supersede CC chặn việc)
       chỉ trong khu vực của mình. */
    if (collection === 'criticalControls') {
      var _zgc = ccZoneGuard(effRoleC, data.zone, 'tạo'); if (_zgc) return _zgc;
    }
    if ((collection === 'ncrs' || collection === 'capas') && /da dong|^dong$/.test(norm(data.status || ''))
        && ['A1','A6'].indexOf(effRoleC) < 0)
      return { ok: false, blocked: true, code: 'ROLE_NOT_AUTHORIZED',
        error: 'Tạo NCR/CAPA ở trạng thái đã đóng chỉ A1/A6 (xác minh độc lập) — vai ' + effRoleC + ' tạo ở trạng thái mở.' };
    if (collection === 'swms' && /da phe duyet/.test(norm(data.status || ''))) {
      var swContract = data.contractId ? find(st.contracts, data.contractId) : null;
      if (swContract && swContract.mode !== 'Mode 2'
          && !(String(data.constructionLockBy || '').trim() && String(data.hsseLockBy || '').trim()
            && statusKey(data.constructionLockBy) !== statusKey(data.hsseLockBy)))
        return { ok: false, blocked: true, code: 'SWMS_TWO_LOCK_REQUIRED',
          error: 'SWMS gói quản lý trực tiếp ở trạng thái Đã phê duyệt phải đủ hai khóa Ban thi công (constructionLockBy) + Ban HSSE (hsseLockBy), hai khóa khác nhau.' };
    }
    if (collection === 'stopWorks' && data.status === 'Đã gỡ' && effRoleC !== 'A1')
      return { ok: false, blocked: true, code: 'ROLE_NOT_AUTHORIZED',
        error: 'Tạo Stop Work ở trạng thái Đã gỡ chỉ A1 — gỡ lệnh dừng đi qua workflow 4 bước, không tạo bản ghi đã gỡ sẵn.' };
    if (collection === 'workers' && effRoleC === 'EPC' && data.inductionCompleted === true)
      return { ok: false, blocked: true, code: 'ROLE_NOT_AUTHORIZED',
        error: 'EPC khai danh sách lao động nhưng không tự xác nhận induction — A9 xác nhận induction mới tính đủ điều kiện.' };
    var reasonsPtw = [];
    var bad = reqFields(data, spec.required); if (bad) return bad;
    var contract = data.contractId ? find(st.contracts, data.contractId) : null;
    if (data.contractId && !contract) return { ok: false, error: 'Không tìm thấy hợp đồng ' + data.contractId };
    var badOpsDate = badDateField(data, ['workDate', 'dueDate', 'expiryDate', 'inspectionExpiry',
      'calibrationExpiry', 'healthExpiry', 'certExpiry',
      'plannedDate', 'completedDate', 'date', 'inductionDate']);
    if (badOpsDate) return badOpsDate;
    if (collection === 'stopWorks' && data.status !== undefined && data.status !== null
        && String(data.status).trim() !== '' && STOP_WORK_STATUSES.indexOf(data.status) < 0)
      return { ok: false, error: 'Trạng thái Stop Work phải chọn theo danh mục chuẩn (' + STOP_WORK_STATUSES.join(' · ')
        + '). Không nhận trạng thái tự do: "' + data.status + '".' };
    /* J2: trạng thái CC theo whitelist chuẩn — biến thể ghi được chuẩn hoá,
       trạng thái tự do bị từ chối (không để CC chặn việc lọt qua cách ghi). */
    if (collection === 'criticalControls' && data.status !== undefined && data.status !== null
        && String(data.status).trim() !== '' && !isCcStatusInputAccepted(data.status))
      return { ok: false, error: 'Trạng thái kiểm soát trọng yếu phải chọn theo danh mục chuẩn ('
        + CC_STATUSES.join(' · ') + '). Không nhận trạng thái tự do: "' + data.status + '".' };
    if (collection === 'workHoursRecords') {
      var hrsIn = Number(data.hoursWorked);
      if (!isFinite(hrsIn) || hrsIn <= 0)
        return { ok: false, error: 'Số giờ công phải là số lớn hơn 0 (nhận: ' + data.hoursWorked + '). Giờ công âm/0 làm sai mẫu số TRIR/LTIR.' };
    }
    if (collection === 'ptw') {
      /* V7 P0-C: mọi đường ghi PTW qua cùng validation — checkbox
         swmsApproved tự khai không có giá trị; swmsApproved chỉ suy ra từ
         SWMS thật đã phê duyệt đúng hợp đồng/khu vực/còn hiệu lực, kèm mã
         bằng chứng PTW. Ghi nhận là mô phỏng (phân cấp PTW tập trung
         PENDING APPROVAL), không phát hành giấy phép thật. */
      var ev = gateEvaluation(st, data.contractId, 'G4', opts.now);
      if (!ev.ready) return { ok: false, blocked: true,
        error: 'Chặn cấp/ghi PTW: hợp đồng chưa đủ hồ sơ bắt buộc tới G4.',
        reasons: ev.blockers.map(function (b) { return b.reason; }) };
      var oblReasons = obligationGateReasons(st, 'PTW_ISSUE', data.contractId, opts.now,
        { workPlanId: data.workPlanId || null, workerIds: data.workerIds,
          equipmentIds: data.equipmentIds, zone: data.zone, swmsId: data.swmsId });
      if (oblReasons.length) return { ok: false, blocked: true,
        error: 'Chặn cấp/ghi PTW: còn nghĩa vụ chặn cổng PTW_ISSUE chưa xác minh.',
        reasons: oblReasons };
      if (contract.mode === 'Mode 2' && effRoleC !== 'EPC' && opts.recordOnly !== true)
        return { ok: false, blocked: true, error: 'Mode 2: EPC cấp PTW, chủ đầu tư không cấp thay EPC. Ghi nhận PTW do EPC cấp bằng tùy chọn "ghi nhận" (recordOnly).' };
      if (!String(data.zone || '').trim())
        return { ok: false, blocked: true, error: 'PTW bắt buộc khai khu vực (zone).' };
      if (contract.zone && statusKey(data.zone) !== statusKey(contract.zone)
          && !(zoneCodeOf(data.zone) && zoneCodeOf(data.zone) === zoneCodeOf(contract.zone)))
        return { ok: false, blocked: true, error: 'Khu vực PTW ' + data.zone + ' ngoài phạm vi hợp đồng '
          + contract.id + ' (' + contract.zone + ') — không ghi PTW ngoài phạm vi.' };
      var ptwSwms = (st.swms || []).find(function (x) { return x.id === data.swmsId; });
      if (!data.swmsId || !ptwSwms)
        return { ok: false, blocked: true, error: 'PTW bắt buộc gắn SWMS thật trong sổ đăng ký (swmsId) — checkbox "SWMS đã phê duyệt" không thay SWMS.' };
      if (ptwSwms.contractId !== data.contractId)
        return { ok: false, blocked: true, error: 'SWMS ' + ptwSwms.id + ' thuộc hợp đồng ' + ptwSwms.contractId
          + ', không dùng cho PTW của ' + data.contractId + '.' };
      if (!/da phe duyet/.test(norm(ptwSwms.status)))
        return { ok: false, blocked: true, error: 'SWMS ' + ptwSwms.id + ' đang "' + ptwSwms.status + '" — chưa phê duyệt, không ghi PTW.' };
      if (ptwSwms.zone && statusKey(ptwSwms.zone) !== statusKey(data.zone)
          && !(zoneCodeOf(ptwSwms.zone) && zoneCodeOf(ptwSwms.zone) === zoneCodeOf(data.zone)))
        return { ok: false, blocked: true, error: 'SWMS ' + ptwSwms.id + ' áp dụng khu vực ' + ptwSwms.zone
          + ', PTW khai khu vực ' + data.zone + ' — không khớp phạm vi.' };
      if (ptwSwms.expiryDate && isDateStr(ptwSwms.expiryDate) && ptwSwms.expiryDate < today(opts.now))
        return { ok: false, blocked: true, error: 'SWMS ' + ptwSwms.id + ' đã hết hiệu lực ' + ptwSwms.expiryDate + ' — không ghi PTW.' };
      if (contract.mode !== 'Mode 2'
          && !(String(ptwSwms.constructionLockBy || '').trim() && String(ptwSwms.hsseLockBy || '').trim()
            && statusKey(ptwSwms.constructionLockBy) !== statusKey(ptwSwms.hsseLockBy)))
        return { ok: false, blocked: true, error: 'SWMS gói quản lý trực tiếp chưa đủ hai khóa Ban thi công + Ban HSSE — không ghi PTW.' };
      if (!evidenceStructured(evidenceRefOf(opts, data)))
        return { ok: false, blocked: true, error: 'Ghi nhận PTW phải kèm mã bằng chứng PTW (evidenceRef — số/mã giấy phép gốc), không ghi PTW không bằng chứng.' };
      var ptwStatuses = ['Đã cấp (EPC)', 'Đã cấp', 'Đang thực hiện', 'Tạm dừng', 'Đã đóng', 'Hết hạn'];
      if (data.status && ptwStatuses.indexOf(data.status) < 0)
        return { ok: false, blocked: true, error: 'Trạng thái PTW phải theo danh mục chuẩn (' + ptwStatuses.join(' · ') + ').' };
      ['workerIds', 'equipmentIds'].forEach(function (k) {
        (Array.isArray(data[k]) ? data[k] : []).forEach(function (id) {
          var rec2 = (st[k === 'workerIds' ? 'workers' : 'equipment'] || []).find(function (x) { return x.id === id; });
          if (!rec2 || rec2.contractId !== data.contractId)
            reasonsPtw.push((k === 'workerIds' ? 'Lao động ' : 'Thiết bị ') + id + ' không thuộc hợp đồng ' + data.contractId + '.');
        });
      });
      if (reasonsPtw.length) return { ok: false, blocked: true, error: reasonsPtw.join(' '), reasons: reasonsPtw };
    }
    var rec = clone(data);
    /* Không nhận cờ xác minh tự khai khi tạo — hệ thống tự ghi theo đường
       xác minh kèm bằng chứng (QA-N2). */
    delete rec.inspectionVerificationStatus; delete rec.inspectionVerifiedBy;
    delete rec.inspectionVerifiedAt; delete rec.inspectionEvidenceRef;
    delete rec.verificationStatus; delete rec.verifiedBy; delete rec.verifiedAt;
    delete rec.verificationEvidenceRef;
    if (collection === 'criticalControls' && evidenceStructured(data.verificationEvidenceRef || data.evidenceRef || '')) {
      /* Mã bằng chứng xác minh CC được giữ khi có cấu trúc; vai tạo CC
         Có hiệu lực đã bị giới hạn A1/A2/B ở trên. */
      rec.verificationEvidenceRef = String(data.verificationEvidenceRef || data.evidenceRef).trim();
    }
    if (collection === 'swms') {
      /* Cờ approved suy ra từ trạng thái + hai khóa (gói trực tiếp), không
         nhận cờ tự khai — issuePTW/g4JobCheck đọc cùng một nguồn. */
      rec.approved = swmsApprovedOk(data)
        && (!contract || contract.mode === 'Mode 2' || swmsTwoLockOk(data));
    }
    if (collection === 'ptw') {
      rec.swmsApproved = true; /* suy ra từ SWMS thật đã kiểm ở trên */
      rec.evidenceRef = evidenceRefOf(opts, data);
      rec.simulation = true;
      rec.authorityStatus = PTW_AUTHORITY_PENDING;
      rec.recordedByRole = effRoleC;
    }
    var opsWarning = '';
    /* J1+K2: lao động ghi induction thật — ngày induction (ô UI 'Ngày induction'
       gửi inductionDate; dữ liệu cũ chỉ có date cũng nhận) + inductionCompleted
       boolean fail-closed: chỉ true kèm ngày không ở tương lai mới tính đã
       induction; ngày tương lai ghi nhận là ngày dự kiến, chưa tính. */
    if (collection === 'workers') {
      var ind0 = deriveInduction(data, opts.now);
      rec.inductionDate = ind0.inductionDate;
      rec.inductionCompleted = ind0.inductionCompleted;
      opsWarning = ind0.warning;
      var canonW0 = canonicalWorkerStatus(rec.status);
      if (canonW0) rec.status = canonW0;
      /* QA-N2 (lao động/chứng chỉ): EPC khai ngày induction/bảo hiểm/hạn sức
         khỏe/hạn chứng chỉ chỉ là khai báo chờ xác minh — không tự thành đủ
         điều kiện. Giá trị khai báo giữ ở claimed*, trường hiệu lực để trống/
         false tới khi A9 xác nhận qua đường sửa. */
      if (effRoleC === 'EPC') {
        var claimedW = false;
        if (rec.inductionDate) { rec.claimedInductionDate = rec.inductionDate; claimedW = true; }
        rec.inductionCompleted = false;
        if (rec.insuranceCovered !== undefined) {
          rec.claimedInsuranceCovered = rec.insuranceCovered === true;
          rec.insuranceCovered = false; claimedW = true;
        }
        if (rec.healthExpiry) { rec.claimedHealthExpiry = rec.healthExpiry; rec.healthExpiry = ''; claimedW = true; }
        if (rec.certExpiry) { rec.claimedCertExpiry = rec.certExpiry; rec.certExpiry = ''; claimedW = true; }
        if (rec.certNo) { rec.claimedCertNo = rec.certNo; rec.certNo = ''; claimedW = true; }
        if (claimedW) {
          rec.verificationStatus = 'pending';
          rec.declaredByRole = 'EPC';
          opsWarning = (opsWarning ? opsWarning + ' ' : '')
            + 'Khai báo lao động/chứng chỉ của EPC đang chờ A9 xác minh — chưa tính đủ điều kiện.';
        }
      }
    }
    /* QA-N2 (thiết bị): hạn kiểm định/hiệu chuẩn khai khi tạo chỉ có hiệu lực
       khi vai CĐT có thẩm quyền (A1/A2/B) kèm bằng chứng xác minh. EPC khai
       mới luôn ở trạng thái chờ xác minh; hạn khai báo giữ ở claimed*. */
    if (collection === 'equipment') {
      var evRefC = evidenceRefOf(opts, data);
      var verifierC = ['A1','A2','B1','B2','B3'].indexOf(effRoleC) >= 0;
      var claimedEq = !!(rec.inspectionExpiry || rec.calibrationExpiry);
      if (claimedEq && verifierC && evRefC) {
        rec.inspectionVerificationStatus = 'verified';
        rec.inspectionVerifiedBy = effRoleC;
        rec.inspectionVerifiedAt = new Date().toISOString();
        rec.inspectionEvidenceRef = evRefC;
      } else if (claimedEq || effRoleC === 'EPC') {
        if (rec.inspectionExpiry) { rec.claimedInspectionExpiry = rec.inspectionExpiry; rec.inspectionExpiry = ''; }
        if (rec.calibrationExpiry) { rec.claimedCalibrationExpiry = rec.calibrationExpiry; rec.calibrationExpiry = ''; }
        rec.inspectionVerificationStatus = 'pending';
        rec.declaredByRole = effRoleC;
        rec.status = 'Chờ xác minh kiểm định';
        opsWarning = (opsWarning ? opsWarning + ' ' : '')
          + 'Thiết bị chờ B-khu vực/A1/A2 xác minh kiểm định/hiệu chuẩn kèm bằng chứng — hạn khai báo chưa có hiệu lực, chưa đủ điều kiện.';
      }
      delete rec.evidenceRef; delete rec.evidence;
    }
    /* QA-N2 (đào tạo/chứng chỉ): EPC tạo hồ sơ đào tạo trạng thái Đạt/Còn
       hiệu lực + hạn tương lai không tự thành chứng chỉ còn hiệu lực; CĐT
       xác minh (A9/A1/A2) kèm bằng chứng mới có hiệu lực. */
    if (collection === 'trainingRecords') {
      var evRefT = evidenceRefOf(opts, data);
      var verifierT = ['A1','A2','A9'].indexOf(effRoleC) >= 0;
      var claimedTr = !!(rec.expiryDate || /con hieu luc|^dat$/.test(norm(rec.status || '')));
      if (claimedTr && verifierT && evRefT) {
        rec.verificationStatus = 'verified';
        rec.verifiedBy = effRoleC;
        rec.verifiedAt = new Date().toISOString();
        rec.verificationEvidenceRef = evRefT;
        if (!rec.status) rec.status = 'Còn hiệu lực';
      } else if (claimedTr || effRoleC === 'EPC') {
        if (rec.expiryDate) { rec.claimedExpiryDate = rec.expiryDate; rec.expiryDate = ''; }
        rec.verificationStatus = 'pending';
        rec.declaredByRole = effRoleC;
        rec.status = 'Chờ xác minh';
        opsWarning = (opsWarning ? opsWarning + ' ' : '')
          + 'Chứng chỉ đào tạo chờ A9/A1/A2 xác minh kèm bằng chứng — chưa tính còn hiệu lực.';
      }
      delete rec.evidenceRef; delete rec.evidence;
    }
    if (collection === 'criticalControls' && rec.status)
      rec.status = canonicalCcStatus(rec.status) || rec.status;
    /* U09: chuẩn hoá loại sự cố ngay khi ghi (biến thể FAT → 'FAT'). */
    if (collection === 'incidents')
      rec.type = canonicalIncidentType(data) || String(data.type || '').trim();
    rec.id = String(data.code || data.id || '').trim() || uid(spec.prefix);
    var existingOps = (st[collection] || []).find(function (x) { return norm(x.id) === norm(rec.id); });
    if (existingOps && (collection === 'workers' || collection === 'criticalControls' || collection === 'equipment')) {
      /* K1: ghi lại cùng mã lao động/CC = cập nhật bản ghi có audit (đường khôi
         phục sau induction bổ sung/khôi phục CC), không còn kẹt trùng mã. */
      var patchOps = clone(data); delete patchOps.code; delete patchOps.id;
      return updateOperational(st, collection, existingOps.id, patchOps,
        Object.assign({}, opts, { reason: opts.reason || 'Ghi lại cùng mã — cập nhật bản ghi' }));
    }
    if (existingOps)
      return { ok: false, error: 'Trùng mã ' + spec.label + ': ' + rec.id };
    if (contract && !rec.contractorId) rec.contractorId = contract.contractorId;
    if (contract && !rec.contractor) rec.contractor = contract.contractorId;
    if (!rec.status) rec.status = { workers: 'Đang huy động', trainingRecords: 'Còn hiệu lực', equipment: 'Đang sử dụng',
      criticalControls: 'Chưa xác minh', audits: 'Đã lên kế hoạch', inspections: 'Đã lên kế hoạch',
      verificationChecks: 'Chưa hoàn thành', swms: 'Dự thảo', ptw: 'Đã cấp (EPC)', incidents: 'Mở',
      ncrs: 'Mở', capas: 'Mở', stopWorks: 'Đang dừng', workHoursRecords: 'Đã ghi nhận',
      tasks: 'Mở', evaluations: 'Đã đánh giá' }[collection] || 'Mở';
    rec.createdAt = new Date().toISOString();
    if (!Array.isArray(st[collection])) st[collection] = [];
    st[collection].push(rec);
    if (collection === 'inspections') { // đồng bộ sang kiểm chứng để KPI/scorecard dùng chung một nguồn
      st.verificationChecks.push({ id: rec.id + '-VC', contractId: rec.contractId, contractorId: rec.contractorId,
        checkType: rec.checkType || 'Inspection', plannedDate: rec.plannedDate || rec.date || '',
        completedDate: rec.completedDate || '', status: rec.completedDate ? 'Đã hoàn thành' : 'Chưa hoàn thành',
        performedByRole: rec.performedByRole || st.currentRole, note: rec.note || rec.title || '' });
    }
    if (collection === 'workHoursRecords') {
      var hrs = Number(rec.hoursWorked) || 0;
      rec.hoursWorked = hrs; rec.samplingWeight = 1; rec.representedHours = hrs;
      var row = st.contractHoursYTD.find(function (x) { return x.contractId === rec.contractId; });
      if (!row) { row = { contractId: rec.contractId, contractorId: rec.contractorId, zone: rec.zone || '', headcountPeak: null, hoursWorkedYTD: 0, method: 'Nhập trực tiếp' }; st.contractHoursYTD.push(row); }
      row.hoursWorkedYTD += hrs;
    }
    if (collection === 'workers') generateWorkerRequirements(st, rec);
    if (collection === 'equipment') generateEquipmentRequirements(st, rec);
    log(st, 'ops-created', spec.label + ' ' + rec.id + (rec.contractId ? ' · ' + rec.contractId : ''));
    var superseded = collection === 'criticalControls' ? supersedeBlockingCcs(st, rec, opts) : [];
    if (superseded.length)
      opsWarning = (opsWarning ? opsWarning + ' ' : '')
        + 'CC cũ cùng phạm vi (' + superseded.join(', ') + ') đã được đánh dấu đã thay thế bởi '
        + rec.id + ' — không còn chặn, lịch sử được giữ nguyên.';
    var validityAdd = refreshAfterMutation(st, collection, rec, opts.now);
    return { ok: true, record: rec, superseded: superseded, warning: opsWarning,
      validityAlerts: validityAdd.alerts };
  }
  function addSimopsScenario(st, data) {
    var _g = assertActor(st, (typeof opts !== 'undefined' ? opts : (typeof data !== 'undefined' ? data : {})), ACTION_ROLES['simops.create'], 'tạo kịch bản SIMOPS'); if (_g) return _g;
    var s = { id: (data.code || '').trim() || uid('SIMOPS'), title: data.title || 'Kịch bản SIMOPS',
      zone: data.zone || '', contractIds: data.contractIds || [], conflict: data.conflict || '',
      control: data.control || '', status: data.status || 'Đang đánh giá', createdAt: new Date().toISOString() };
    st.simops.scenarios.push(s); log(st, 'simops-created', s.id + ' — ' + s.title);
    return { ok: true, scenario: s };
  }
  function evaluatePrequalification(st, contractId, verdict, opts) {
    opts = opts || {};
    var _gp = assertActor(st, opts, ['A1','A2','A6'], 'kết luận tiền kiểm'); if (_gp) return _gp;
    /* H2: API không nhận verdict tự do — chỉ whitelist chuẩn (UI select cũng cố định
       đúng danh mục này). Biến thể "Đủ điều kiện — tự phong"/"Pass"/"ĐẠT" bị từ chối,
       không ghi vào state. */
    if (PREQUAL_STATUSES.indexOf(verdict) < 0)
      return { ok: false, error: 'Kết luận tiền kiểm phải chọn theo danh mục chuẩn ('
        + PREQUAL_STATUSES.join(' · ') + '). Không nhận kết luận tự do: "'
        + String(verdict == null ? '' : verdict) + '".' };
    if (opts.score != null && opts.score !== '' && validPrequalScore(opts.score) === null)
      return { ok: false, error: 'Điểm tiền kiểm phải là số trong khoảng 0–100 (nhận: ' + opts.score + '). Không ghi điểm ngoài thang.' };
    if (opts.validUntil && !isDateStr(opts.validUntil))
      return { ok: false, error: 'Ngày hiệu lực tiền kiểm không tồn tại hoặc sai định dạng YYYY-MM-DD: ' + opts.validUntil };
    var pq = st.prequalifications.find(function (x) { return x.contractId === contractId; });
    if (!pq && (st.participations || []).some(function (x) { return x.id === contractId; }))
      return evaluateParticipationPrequalification(st, contractId, verdict, opts);
    if (!pq) return { ok: false, error: 'Không có bản tiền kiểm cho hợp đồng.' };
    var ev = gateEvaluation(st, contractId, 'G1', opts.now);
    if ((verdict === 'Đạt' || verdict === 'Đạt có điều kiện (HSEIP)') && !ev.ready)
      return { ok: false, blocked: true, error: 'Chưa thể kết luận tiền kiểm ' + verdict + ': hồ sơ G0–G1 bắt buộc chưa đạt.',
        reasons: ev.blockers.map(function (b) { return b.reason; }) };
    pq.status = verdict; pq.score = opts.score != null && opts.score !== '' ? validPrequalScore(opts.score) : pq.score;
    pq.validUntil = opts.validUntil || pq.validUntil;
    pq.criteriaNote = opts.note || pq.criteriaNote;
    pq.assessedBy = opts.actor || st.currentRole; pq.assessedDate = today(opts.now);
    log(st, 'prequalification', contractId + ' → ' + verdict);
    return { ok: true, prequalification: pq };
  }

  /* ============ CSV / XLS (SpreadsheetML) / XLSX ============ */
  function parseCSV(text) {
    text = String(text || '').replace(/^\ufeff/, '');
    var rows = [], row = [], cur = '', inQ = false;
    var delim = (text.split('\n')[0] || '').indexOf(';') > (text.split('\n')[0] || '').indexOf(',') && (text.split('\n')[0] || '').indexOf(';') >= 0 ? ';' : ',';
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (inQ) {
        if (ch === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else inQ = false; }
        else cur += ch;
      } else if (ch === '"') inQ = true;
      else if (ch === delim) { row.push(cur); cur = ''; }
      else if (ch === '\n' || ch === '\r') {
        if (ch === '\r' && text[i + 1] === '\n') i++;
        row.push(cur); cur = '';
        if (row.some(function (c) { return String(c).trim() !== ''; })) rows.push(row);
        row = [];
      } else cur += ch;
    }
    row.push(cur);
    if (row.some(function (c) { return String(c).trim() !== ''; })) rows.push(row);
    if (!rows.length) return { headers: [], rows: [] };
    var headers = rows[0].map(function (h) { return String(h).trim(); });
    return { headers: headers, rows: rows.slice(1).map(function (r) {
      var o = {}; headers.forEach(function (h, idx) { o[h] = r[idx] != null ? String(r[idx]).trim() : ''; }); return o;
    }) };
  }
  function csvCell(v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; }
  function toCSV(headers, rows) {
    return '\ufeff' + [headers].concat(rows).map(function (r) { return r.map(csvCell).join(','); }).join('\r\n') + '\r\n';
  }
  function xmlEsc(s) { return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function toXLS(sheets) { // SpreadsheetML .xls mở được trong Excel/LibreOffice, không thư viện ngoài
    var body = sheets.map(function (sh) {
      var rows = [sh.headers].concat(sh.rows).map(function (r, ri) {
        return '<Row>' + r.map(function (c) {
          var isNum = ri > 0 && c !== '' && c != null && !isNaN(Number(c)) && /^-?\d+(\.\d+)?$/.test(String(c));
          return '<Cell' + (ri === 0 ? ' ss:StyleID="hdr"' : '') + '><Data ss:Type="' + (isNum ? 'Number' : 'String') + '">' + xmlEsc(c) + '</Data></Cell>';
        }).join('') + '</Row>';
      }).join('');
      return '<Worksheet ss:Name="' + xmlEsc(String(sh.name || 'Sheet').slice(0, 31)) + '"><Table>' + rows + '</Table></Worksheet>';
    }).join('');
    return '<?xml version="1.0" encoding="UTF-8"?>\n<?mso-application progid="Excel.Sheet"?>\n'
      + '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">'
      + '<Styles><Style ss:ID="hdr"><Font ss:Bold="1" ss:Color="#FFFFFF"/><Interior ss:Color="#081622" ss:Pattern="Solid"/></Style></Styles>'
      + body + '</Workbook>';
  }
  function xmlUnesc(s) {
    return String(s || '').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"')
      .replace(/&apos;/g,"'").replace(/&#(\d+);/g, function (m, n) { return String.fromCharCode(+n); }).replace(/&amp;/g,'&');
  }
  function parseSharedStrings(xml) {
    var out = []; if (!xml) return out;
    var re = /<si>([\s\S]*?)<\/si>/g, m;
    while ((m = re.exec(xml))) {
      var parts = [], tre = /<t[^>]*>([\s\S]*?)<\/t>/g, tm;
      while ((tm = tre.exec(m[1]))) parts.push(xmlUnesc(tm[1]));
      out.push(parts.join(''));
    }
    return out;
  }
  function colIndex(ref) { var n = 0; for (var i = 0; i < ref.length; i++) { var c = ref.charCodeAt(i); if (c >= 65 && c <= 90) n = n * 26 + (c - 64); else break; } return n - 1; }
  function parseSheetXml(xml, shared) {
    var rows = []; if (!xml) return { headers: [], rows: [] };
    var rowRe = /<row[^>]*>([\s\S]*?)<\/row>/g, rm;
    while ((rm = rowRe.exec(xml))) {
      var cells = [], cellRe = /<c\s+([^>]*)>([\s\S]*?)<\/c>|<c\s+([^>]*)\/>/g, cm;
      while ((cm = cellRe.exec(rm[1]))) {
        var attrs = cm[1] || cm[3] || '', inner = cm[2] || '';
        var refM = /r="([A-Z]+)\d+"/.exec(attrs), typeM = /t="([^"]+)"/.exec(attrs);
        var idx = refM ? colIndex(refM[1]) : cells.length;
        var val = '';
        var vM = /<v>([\s\S]*?)<\/v>/.exec(inner);
        var isM = /<t[^>]*>([\s\S]*?)<\/t>/.exec(inner);
        if (typeM && typeM[1] === 's' && vM) val = shared[+vM[1]] || '';
        else if (isM) val = xmlUnesc(isM[1]);
        else if (vM) val = xmlUnesc(vM[1]);
        cells[idx] = val;
      }
      for (var i = 0; i < cells.length; i++) if (cells[i] === undefined) cells[i] = '';
      if (cells.some(function (c) { return String(c).trim() !== ''; })) rows.push(cells);
    }
    if (!rows.length) return { headers: [], rows: [] };
    var headers = rows[0].map(function (h) { return String(h).trim(); });
    return { headers: headers, rows: rows.slice(1).map(function (r) {
      var o = {}; headers.forEach(function (h, i) { o[h] = r[i] != null ? String(r[i]).trim() : ''; }); return o;
    }) };
  }
  /* Đọc .xlsx: ZIP + DecompressionStream('deflate-raw') + XML — không CDN/thư viện trả phí. */
  function parseXLSX(arrayBuffer) {
    var bytes = new Uint8Array(arrayBuffer);
    var view = new DataView(arrayBuffer);
    // Tìm End of Central Directory
    var eocd = -1;
    for (var i = bytes.length - 22; i >= 0 && i > bytes.length - 66000; i--) {
      if (view.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) return Promise.reject(new Error('File không phải .xlsx hợp lệ (không thấy cấu trúc ZIP).'));
    var count = view.getUint16(eocd + 10, true), cdOff = view.getUint32(eocd + 16, true);
    var entries = {}, p = cdOff;
    for (var n = 0; n < count; n++) {
      if (view.getUint32(p, true) !== 0x02014b50) break;
      var method = view.getUint16(p + 10, true);
      var compSize = view.getUint32(p + 20, true);
      var nameLen = view.getUint16(p + 28, true), extraLen = view.getUint16(p + 30, true), commentLen = view.getUint16(p + 32, true);
      var localOff = view.getUint32(p + 42, true);
      var name = new TextDecoder().decode(bytes.slice(p + 46, p + 46 + nameLen));
      entries[name] = { method: method, compSize: compSize, localOff: localOff };
      p += 46 + nameLen + extraLen + commentLen;
    }
    function readEntry(name) {
      var e = entries[name]; if (!e) return Promise.resolve(null);
      var lp = e.localOff;
      var lNameLen = view.getUint16(lp + 26, true), lExtraLen = view.getUint16(lp + 28, true);
      var start = lp + 30 + lNameLen + lExtraLen;
      var comp = bytes.slice(start, start + e.compSize);
      if (e.method === 0) return Promise.resolve(new TextDecoder().decode(comp));
      if (e.method !== 8) return Promise.reject(new Error('Phương thức nén ZIP không hỗ trợ: ' + e.method));
      if (typeof DecompressionStream === 'undefined')
        return Promise.reject(new Error('Trình duyệt không hỗ trợ DecompressionStream để đọc .xlsx — hãy dùng CSV hoặc trình duyệt mới hơn.'));
      var stream = new Blob([comp]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      return new Response(stream).text();
    }
    var sheetNames = Object.keys(entries).filter(function (k) { return /^xl\/worksheets\/sheet\d+\.xml$/.test(k); }).sort();
    if (!sheetNames.length) return Promise.reject(new Error('File .xlsx không có sheet dữ liệu.'));
    return Promise.all([readEntry('xl/sharedStrings.xml'), readEntry(sheetNames[0])]).then(function (parts) {
      return parseSheetXml(parts[1], parseSharedStrings(parts[0]));
    });
  }

  /* ============ NHẬP HÀNG LOẠT: xem trước → ánh xạ → lỗi/trùng → xác nhận mới ghi ============ */
  var IMPORT_SPECS = {
    contractors: { label: 'Nhà thầu', fields: ['code','name','type','taxCode','address','contactName','contactEmail','contactPhone'],
      required: ['name'], key: function (r) { return norm(r.code || r.taxCode || r.name); } },
    documents: { label: 'Hồ sơ đầu vào', fields: ['code','contractId','catalogueCode','title','receivedDate','dueDate','expiryDate','reviewer','fileName','comment'],
      required: ['contractId','catalogueCode'], key: function (r) { return norm(r.code || (r.contractId + '|' + r.catalogueCode)); } },
    workers: { label: 'Lao động', fields: ['code','contractId','name','role','workType','zone','batch','inductionDate','insuranceCovered','healthExpiry','certNo','certExpiry'],
      required: ['contractId'], key: function (r) { return norm(r.code || (r.contractId + '|' + r.name)); } },
    equipment: { label: 'Thiết bị', fields: ['code','contractId','name','type','serial','zone','batch','inspectionExpiry','operatorId'],
      required: ['contractId'], key: function (r) { return norm(r.code || (r.contractId + '|' + (r.serial || r.name))); } },
    workHours: { label: 'Giờ công', fields: ['contractId','workDate','hoursWorked','workerId'],
      required: ['contractId','hoursWorked'], key: function (r) { return norm(r.contractId + '|' + r.workDate + '|' + (r.workerId || '')); } }
  };
  /* Nhãn tiếng Việt cho từng trường nhập (M2 vòng sửa UX): người dùng Việt không phải đọc tên trường kỹ thuật. */
  var IMPORT_FIELD_LABELS = {
    contractors: { code: 'Mã nhà thầu', name: 'Tên nhà thầu', type: 'Loại nhà thầu', taxCode: 'Mã số thuế',
      address: 'Địa chỉ', contactName: 'Người liên hệ', contactEmail: 'Email liên hệ', contactPhone: 'Điện thoại liên hệ' },
    documents: { code: 'Mã hồ sơ', contractId: 'Mã hợp đồng', catalogueCode: 'Mã yêu cầu hồ sơ', title: 'Tên hồ sơ',
      receivedDate: 'Ngày nhận', dueDate: 'Hạn nộp', expiryDate: 'Ngày hết hạn', reviewer: 'Người kiểm tra',
      fileName: 'Tên file', comment: 'Ghi chú' },
    workers: { code: 'Mã lao động', contractId: 'Mã hợp đồng', name: 'Họ tên lao động', role: 'Chức danh',
      workType: 'Công việc', zone: 'Khu vực', batch: 'Đợt huy động', inductionDate: 'Ngày induction',
      insuranceCovered: 'Bảo hiểm bao phủ (Có/Không)', healthExpiry: 'Hết hạn khám sức khỏe',
      certNo: 'Số chứng chỉ', certExpiry: 'Hết hạn chứng chỉ' },
    equipment: { code: 'Mã thiết bị', contractId: 'Mã hợp đồng', name: 'Tên thiết bị', type: 'Loại thiết bị',
      serial: 'Serial/biển số', zone: 'Khu vực', batch: 'Đợt huy động',
      inspectionExpiry: 'Hết hạn kiểm định', operatorId: 'Mã người vận hành' },
    workHours: { contractId: 'Mã hợp đồng', workDate: 'Ngày làm việc', hoursWorked: 'Số giờ công', workerId: 'Mã lao động' }
  };
  function fieldLabel(kind, field) {
    return (IMPORT_FIELD_LABELS[kind] && IMPORT_FIELD_LABELS[kind][field]) || FIELD_LABELS_VI[field] || field;
  }
  /* Từ điển ánh xạ cột: tiếng Việt có dấu/không dấu + tiếng Anh. So khớp sau khi bỏ dấu,
     bỏ _/- và dấu câu (normHeader) nên "Mã nhà thầu", "Ma nha thau", "ma_nha_thau" đều khớp. */
  function normHeader(h) {
    return norm(h).replace(/[_-]+/g, ' ').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  }
  var FIELD_ALIASES = {
    code: ['code','ma','id','ma so'],
    name: ['name','ten','ten nha thau','ten phap nhan','contractor name','company name','ho ten','ho va ten','ten thiet bi','equipment name','ten lao dong',
      'ten lao dong','ten nhan su','worker name','employee name'],
    type: ['type','loai','loai nha thau','contractor type','hinh thuc','loai thiet bi','equipment type'],
    taxCode: ['taxcode','tax code','ma so thue','mst','ma so dang ky','so dang ky kinh doanh','registration no','registration number'],
    address: ['address','dia chi','dia chi tru so','tru so'],
    contactName: ['contactname','contact name','nguoi lien he','ten nguoi lien he','dau moi lien he'],
    contactEmail: ['contactemail','contact email','email','e mail','email lien he','thu dien tu','dia chi email','mail'],
    contactPhone: ['contactphone','contact phone','phone','dien thoai','sdt','so dien thoai','dien thoai lien he','mobile','telephone'],
    contractId: ['contractid','contract id','contract','ma hop dong','hop dong','so hop dong','contract code','contract no'],
    catalogueCode: ['cataloguecode','catalogue code','catalog code','ma yeu cau','ma yeu cau ho so','yeu cau',
      'requirement code','ma danh muc','ma ho so yeu cau','document requirement'],
    title: ['title','tieu de','ten ho so','ten tai lieu','document title','noi dung'],
    receivedDate: ['receiveddate','received date','ngay nhan','ngay tiep nhan','ngay nop','submission date'],
    dueDate: ['duedate','due date','han nop','ngay han nop','han','deadline','ngay den han'],
    expiryDate: ['expirydate','expiry date','expiration date','ngay het han','het han','han hieu luc','ngay het hieu luc','valid until'],
    reviewer: ['reviewer','nguoi kiem tra','nguoi xem xet','nguoi duyet','checked by'],
    fileName: ['filename','file name','ten file','ten tep','file','tep dinh kem','attachment'],
    comment: ['comment','ghi chu','nhan xet','mo ta','note','notes'],
    role: ['role','vi tri','chuc danh','cong viec','nghe','position','job title','chuc vu'],
    zone: ['zone','khu vuc','khu','area','location','dia diem'],
    inductionDate: ['inductiondate','induction date','ngay induction','ngay dao tao dau vao','ngay huan luyen','ngay vao lam'],
    workDate: ['workdate','work date','ngay','ngay lam viec','date','ngay cong','ngay cham cong'],
    hoursWorked: ['hoursworked','hours worked','gio cong','so gio','so gio cong','hours','tong gio','gio lam viec'],
    workerId: ['workerid','worker id','ma lao dong','ma nhan su','ma cong nhan','employee id'],
    workType: ['worktype','work type','cong viec','loai cong viec','pham vi cong viec'],
    batch: ['batch','dot huy dong','dot','mobilization batch','wave'],
    insuranceCovered: ['insurancecovered','bao hiem','bao hiem bao phu','co bao hiem','insurance'],
    healthExpiry: ['healthexpiry','het han kham suc khoe','han kham suc khoe','suc khoe den'],
    certNo: ['certno','so chung chi','chung chi so','certificate no'],
    certExpiry: ['certexpiry','het han chung chi','han chung chi'],
    serial: ['serial','so serial','bien so','so khung','serial number'],
    inspectionExpiry: ['inspectionexpiry','het han kiem dinh','han kiem dinh','kiem dinh den'],
    operatorId: ['operatorid','nguoi van hanh','ma nguoi van hanh','operator']
  };
  /* Alias riêng theo loại nhập cho trường "code" (mã nhà thầu ≠ mã hồ sơ ≠ mã lao động). */
  var CODE_ALIASES_BY_KIND = {
    contractors: ['ma nha thau','ma phap nhan','contractor code','contractor id','id nha thau','ma so nha thau'],
    documents: ['ma ho so','ma tai lieu','document code','document id','ma ban nop'],
    workers: ['ma lao dong','ma nhan su','ma cong nhan','worker code','employee code'],
    equipment: ['ma thiet bi','equipment code','equipment id','ma may'], 
    workHours: []
  };
  function aliasesFor(kind, field) {
    var list = [normHeader(field)].concat((FIELD_ALIASES[field] || []).map(normHeader));
    if (field === 'code') list = list.concat((CODE_ALIASES_BY_KIND[kind] || []).map(normHeader));
    return list;
  }
  function suggestMapping(kind, headers) {
    var spec = IMPORT_SPECS[kind]; var mapping = {}; var used = {};
    headers = headers || [];
    // Lượt 1: khớp chính xác tiêu đề đã chuẩn hoá (có/không dấu đều như nhau).
    spec.fields.forEach(function (f) {
      var aliases = aliasesFor(kind, f);
      var hit = headers.find(function (h) { return !used[h] && aliases.indexOf(normHeader(h)) >= 0; });
      if (hit) { mapping[f] = hit; used[hit] = true; }
    });
    // Lượt 2: tiêu đề dài chứa cụm alias đặc trưng (vd "Email lien he cua nha thau").
    // Chỉ dùng alias đủ dài/đặc trưng để tránh khớp nhầm "ma"/"ten"/"ngay".
    spec.fields.forEach(function (f) {
      if (mapping[f]) return;
      var aliases = aliasesFor(kind, f).filter(function (a) { return a.length >= 5; });
      var hit = headers.find(function (h) {
        if (used[h]) return false;
        var nh = ' ' + normHeader(h) + ' ';
        return aliases.some(function (a) { return nh.indexOf(' ' + a + ' ') >= 0; });
      });
      if (hit) { mapping[f] = hit; used[hit] = true; }
    });
    return mapping;
  }
  function planImport(st, kind, rows, mapping, headers) {
    var spec = IMPORT_SPECS[kind];
    if (!spec) return { ok: false, error: 'Loại nhập không hợp lệ: ' + kind };
    mapping = mapping || {};
    if (!headers || !headers.length) {
      headers = [];
      (rows || []).forEach(function (raw) { Object.keys(raw || {}).forEach(function (h) {
        if (headers.indexOf(h) < 0) headers.push(h); }); });
    }
    /* Cột nguồn có dữ liệu mà chưa ánh xạ: cảnh báo rõ, không kết luận "0 lỗi" im lặng (M2).
       Giao diện bắt xác nhận bỏ qua các cột này trước khi ghi. */
    var mappedHeaders = spec.fields.map(function (f) { return mapping[f]; }).filter(Boolean);
    var unmappedColumns = headers.filter(function (h) { return mappedHeaders.indexOf(h) < 0; }).map(function (h) {
      var n = (rows || []).filter(function (raw) { return String((raw || {})[h] || '').trim() !== ''; }).length;
      return { header: h, dataRows: n };
    }).filter(function (c) { return c.dataRows > 0; });
    var warnings = unmappedColumns.map(function (c) {
      return 'Cột "' + c.header + '" chưa được ánh xạ (' + c.dataRows + ' dòng có dữ liệu) — dữ liệu cột này sẽ KHÔNG được ghi.';
    });
    spec.fields.forEach(function (f) {
      if (!mapping[f] && spec.required.indexOf(f) >= 0)
        warnings.push('Trường bắt buộc "' + fieldLabel(kind, f) + '" chưa được ánh xạ cột — mọi dòng sẽ lỗi thiếu trường này.');
    });
    var seen = {}, seenTax = {}, planRows = [], errors = [], duplicates = [];
    rows.forEach(function (raw, idx) {
      var r = {};
      spec.fields.forEach(function (f) { r[f] = mapping[f] ? String(raw[mapping[f]] || '').trim() : ''; });
      var rowErrs = [];
      spec.required.forEach(function (f) { if (!r[f]) rowErrs.push('thiếu ' + fieldLabel(kind, f)); });
      /* File đã có cột mã (đã ánh xạ) mà ô mã trống = thiếu mã, báo lỗi từng dòng —
         không tự sinh mã âm thầm thay mã gốc của người dùng. */
      if (mapping.code && spec.fields.indexOf('code') >= 0 && !r.code
          && spec.required.indexOf('code') < 0)
        rowErrs.push('thiếu ' + fieldLabel(kind, 'code') + ' (cột mã đã ánh xạ nhưng ô trống)');
      if (r.contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.contactEmail))
        rowErrs.push(fieldLabel(kind, 'contactEmail') + ' không đúng định dạng email: ' + r.contactEmail);
      ['receivedDate','dueDate','expiryDate','workDate','inductionDate','healthExpiry','certExpiry','inspectionExpiry'].forEach(function (f) {
        if (r[f] && !isDateStr(r[f])) rowErrs.push(fieldLabel(kind, f) + ' không đúng định dạng YYYY-MM-DD: ' + r[f]);
      });
      if (kind === 'workHours' && r.hoursWorked && isNaN(Number(r.hoursWorked)))
        rowErrs.push(fieldLabel(kind, 'hoursWorked') + ' không phải số: ' + r.hoursWorked);
      else if (kind === 'workHours' && r.hoursWorked && Number(r.hoursWorked) <= 0)
        rowErrs.push(fieldLabel(kind, 'hoursWorked') + ' phải lớn hơn 0: ' + r.hoursWorked);
      if ((kind === 'documents' || kind === 'workers' || kind === 'workHours' || kind === 'equipment') && r.contractId && !find(st.contracts, r.contractId))
        rowErrs.push('không tìm thấy hợp đồng ' + r.contractId);
      if (kind === 'documents' && r.contractId && r.catalogueCode &&
          !st.requirements.some(function (x) { return x.contractId === r.contractId && norm(x.catalogueCode) === norm(r.catalogueCode); }))
        rowErrs.push('hợp đồng không có yêu cầu ' + r.catalogueCode + ' trong danh mục');
      var key = spec.key(r);
      var isDup = false;
      if (key && seen[key]) { isDup = true; duplicates.push({ row: idx + 2, key: key,
        reason: 'Trùng ' + fieldLabel(kind, 'code') + '/khoá trong file nhập' + (r.code ? ': ' + r.code : '') }); }
      if (kind === 'contractors' && r.taxCode) {
        if (seenTax[norm(r.taxCode)]) { isDup = true; duplicates.push({ row: idx + 2, key: r.taxCode, reason: 'Trùng mã số thuế trong file nhập: ' + r.taxCode }); }
        seenTax[norm(r.taxCode)] = true;
        if (st.contractors.some(function (c) { return c.taxCode && norm(c.taxCode) === norm(r.taxCode) && !c.archived; })) {
          isDup = true; duplicates.push({ row: idx + 2, key: r.taxCode, reason: 'Đã có pháp nhân cùng mã số thuế: ' + r.taxCode }); }
      }
      if (kind === 'contractors' && r.code && st.contractors.some(function (c) { return norm(c.id) === norm(r.code); })) { isDup = true; duplicates.push({ row: idx + 2, key: r.code, reason: 'Đã có pháp nhân cùng mã nhà thầu: ' + r.code }); }
      if (kind === 'documents' && r.code && st.documents.some(function (d) { return norm(d.id) === norm(r.code); })) { isDup = true; duplicates.push({ row: idx + 2, key: r.code, reason: 'Đã có hồ sơ cùng mã: ' + r.code }); }
      /* K1: import lao động cùng mã đã có = dòng CẬP NHẬT (bổ sung induction/
         đổi trạng thái) có audit khi ghi, không còn bị tính trùng bỏ qua. */
      var isUpdate = false;
      if (kind === 'workers' && r.code && st.workers.some(function (w) { return norm(w.id) === norm(r.code); })) {
        isUpdate = true;
        warnings.push('Dòng ' + (idx + 2) + ': lao động ' + r.code
          + ' đã có trong workspace — khi xác nhận ghi sẽ CẬP NHẬT bản ghi này (ghi audit), không tạo trùng.');
      }
      if (kind === 'workers' && r.inductionDate && isDateStr(r.inductionDate) && r.inductionDate > today())
        warnings.push('Dòng ' + (idx + 2) + ': ngày induction ' + r.inductionDate
          + ' ở tương lai — chưa tính đã induction, eligibility vẫn hạ cấp cho tới ngày đó.');
      seen[key] = true;
      if (rowErrs.length) errors.push({ row: idx + 2, errors: rowErrs, data: r });
      planRows.push({ row: idx + 2, data: r, errors: rowErrs, duplicate: isDup, update: !!isUpdate });
    });
    return { ok: true, kind: kind, rows: planRows, errors: errors, duplicates: duplicates,
      warnings: warnings, unmappedColumns: unmappedColumns,
      hasUnmappedData: unmappedColumns.length > 0,
      updateCount: planRows.filter(function (x) { return !x.errors.length && !x.duplicate && x.update; }).length,
      validCount: planRows.filter(function (x) { return !x.errors.length && !x.duplicate; }).length };
  }
  function commitImport(st, plan) {
    var _g = assertActor(st, (typeof opts !== 'undefined' ? opts : (typeof data !== 'undefined' ? data : {})), ACTION_ROLES['import.commit'], 'ghi dữ liệu nhập hàng loạt'); if (_g) return _g;
    if (!plan || !plan.ok) return { ok: false, error: 'Kế hoạch nhập không hợp lệ.' };
    var added = 0, updated = 0, skipped = 0, failures = [];
    plan.rows.forEach(function (pr) {
      if (pr.errors.length || pr.duplicate) { skipped++; return; }
      var r = pr.data, res;
      if (plan.kind === 'contractors') res = addContractor(st, r);
      else if (plan.kind === 'documents') {
        var req = st.requirements.find(function (x) { return x.contractId === r.contractId && norm(x.catalogueCode) === norm(r.catalogueCode); });
        res = submitDocument(st, { code: r.code, requirementId: req.id, title: r.title, receivedDate: r.receivedDate,
          dueDate: r.dueDate, expiryDate: r.expiryDate, reviewer: r.reviewer, fileName: r.fileName, comment: r.comment });
      }
      else if (plan.kind === 'workers') res = addOperational(st, 'workers', { code: r.code, contractId: r.contractId, name: r.name, role: r.role, workType: r.workType, zone: r.zone, mobilizationBatch: r.batch, inductionDate: r.inductionDate,
          insuranceCovered: /^(co|yes|true|1|x)$/i.test(norm(r.insuranceCovered || '')) ? true : (r.insuranceCovered ? false : undefined),
          healthExpiry: r.healthExpiry, certNo: r.certNo, certExpiry: r.certExpiry });
      else if (plan.kind === 'equipment') res = addOperational(st, 'equipment', { code: r.code, contractId: r.contractId, name: r.name, type: r.type, serial: r.serial, zone: r.zone, mobilizationBatch: r.batch, inspectionExpiry: r.inspectionExpiry, operatorId: r.operatorId });
      else if (plan.kind === 'workHours') res = addOperational(st, 'workHoursRecords', { contractId: r.contractId, workDate: r.workDate, hoursWorked: Number(r.hoursWorked), workerId: r.workerId });
      if (res && res.ok) { if (res.updated) updated++; else added++; }
      else { skipped++; failures.push({ row: pr.row, error: res ? res.error : 'lỗi không rõ' }); }
    });
    log(st, 'import-committed', plan.kind + ': thêm ' + added + ', cập nhật ' + updated + ', bỏ qua ' + skipped + ' (lỗi/trùng).');
    return { ok: true, added: added, updated: updated, skipped: skipped, failures: failures };
  }
  function importTemplate(kind) {
    var spec = IMPORT_SPECS[kind];
    var examples = { contractors: ['NT-001','Công ty TNHH Ví Dụ','Nhà thầu phụ','0100000000','Địa chỉ','Người liên hệ','email@example.com','0900000000'],
      documents: ['DOC-001','HD-001','HSSE-01','HSSE Plan bản nộp','2026-12-15','2026-12-20','2027-12-15','A6','hsse-plan.pdf',''],
      workers: ['LD-001','HD-001','Nguyễn Văn A','Thợ hàn','Hàn kết cấu','Z1','Đợt 1','2026-12-15','Có','2027-12-15','CC-HAN-001','2028-12-15'],
      equipment: ['TB-001','HD-001','Cần trục 50T','Cần trục','SN-12345','Z1','Đợt 1','2027-06-15','LD-001'],
      workHours: ['HD-001','2026-12-15','8','LD-001'] };
    return { headers: spec.fields, rows: [examples[kind] || []],
      note: 'Xóa dòng ví dụ trước khi nhập. Ngày định dạng YYYY-MM-DD. Không bịa nội dung trích xuất từ file.' };
  }

  /* ============ BÁO CÁO / ĐẦU RA ============ */
  function contractorName(st, id) { var c = find(st.contractors, id); return c ? c.name : (id || ''); }
  function reportData(st, kind, now) {
    var t = today(now);
    if (kind === 'contractors') return { name: 'Nha-thau-hop-dong', title: 'Danh sách nhà thầu / hợp đồng',
      headers: ['Mã pháp nhân','Tên pháp nhân','Loại','Mã số thuế','Trạng thái pháp nhân','Mã hợp đồng','Gói thầu','Khu vực','Mode','Phạm vi','Vòng đời','Stage-Gate','% hồ sơ bắt buộc đạt'],
      rows: st.contracts.map(function (c) { var ct = find(st.contractors, c.contractorId) || {}; var s = registerSummary(st, c.id, now);
        return [c.contractorId, ct.name || '', ct.type || '', ct.taxCode || '',
          ct.id ? effectiveContractorStatus(st, ct, now) : '', c.id, c.package || c.name || '', c.zone, c.mode, c.scope,
          effectiveLifecycleState(st, c, now), effectiveStageGateState(st, c, now),
          s.mandatoryPct === null ? 'N/A' : s.mandatoryPct + '%']; })
        .concat(st.contractors.filter(function (ct) { return !st.contracts.some(function (c) { return c.contractorId === ct.id; }); })
          .map(function (ct) { return [ct.id, ct.name, ct.type, ct.taxCode, effectiveContractorStatus(st, ct, now), '', '', '', '', '', '', 'Chưa có hợp đồng', 'N/A']; })) };
    if (kind === 'register') return { name: 'Danh-muc-ho-so', title: 'Danh mục hồ sơ yêu cầu theo hợp đồng',
      headers: ['Hợp đồng','Pháp nhân','Mã yêu cầu','Nhóm','Tên hồ sơ','Nguồn','Cổng','Mức bắt buộc','Người kiểm tra','Hạn nộp','Áp dụng','Trạng thái hiện tại','Phiên bản mới nhất','Ngày hết hạn'],
      rows: st.requirements.map(function (r0) { var r = effectiveRequirement(r0); var s = requirementStatus(st, r, now);
        return [r.contractId, contractorName(st, r.contractorId), r.catalogueCode, r.group, r.title, r.source, r.gate,
          OBLIGATION_LABEL[r.obligation], r.reviewer, r.dueDate || r.dueRule,
          r.enabled ? 'Có' : 'Không (đã tắt) — Lý do: ' + (r.disabledReason || r.enabledNote || '(chưa ghi)')
            + ' · Người xác nhận: ' + (r.disabledBy || '(chưa ghi)'), s.label,
          s.doc ? 'v' + s.doc.version + ' · ' + s.doc.id : '', s.doc ? s.doc.expiryDate : '']; }) };
    if (kind === 'gaps') return { name: 'Ho-so-thieu-loi-qua-han', title: 'Hồ sơ thiếu / lỗi / quá hạn / sắp hết hạn',
      headers: ['Hợp đồng','Pháp nhân','Mã yêu cầu','Tên hồ sơ','Mức bắt buộc','Cổng','Tình trạng','Hạn nộp','Hết hạn','Hành động tiếp theo'],
      rows: st.requirements.filter(function (r) { return r.enabled || isHardRequirement(r); })
        .map(function (r0) { var r = effectiveRequirement(r0); return { r: r, s: requirementStatus(st, r, now) }; })
        .filter(function (x) { return !x.s.satisfied || x.s.state === 'expiring'; })
        .map(function (x) { return [x.r.contractId, contractorName(st, x.r.contractorId), x.r.catalogueCode, x.r.title,
          OBLIGATION_LABEL[x.r.obligation], x.r.gate, x.s.label, x.r.dueDate || x.r.dueRule, x.s.doc ? x.s.doc.expiryDate : '',
          x.s.state === 'missing' || x.s.state === 'overdue' ? 'Yêu cầu nhà thầu nộp' :
          x.s.state === 'revision' || x.s.state === 'rejected' ? 'Nhà thầu bổ sung/sửa rồi nộp lại' :
          x.s.state === 'expired' || x.s.state === 'expiring' ? 'Tái đánh giá / nộp bản gia hạn' : 'Kiểm tra và kết luận đạt/không đạt']; }) };
    if (kind === 'prequal') return { name: 'Tien-kiem', title: 'Kết quả tiền kiểm',
      headers: ['Hợp đồng','Pháp nhân','Trạng thái tiền kiểm','Điểm','Hiệu lực đến','Người đánh giá','Ngày đánh giá','Ghi chú'],
      /* H2: báo cáo hiện trạng thái tiền kiểm HIỆU LỰC (whitelist + gate G1), không
         hiện biến thể tự phong trong state tiêm; điểm chỉ hiện khi kết luận không bị hạ. */
      rows: st.prequalifications.map(function (p) { var eff = effectivePrequalStatus(st, p, now);
        return [p.contractId, contractorName(st, p.contractorId), eff,
        (validPrequalScore(p.score) === null || eff !== p.status) ? 'N/A' : validPrequalScore(p.score),
        p.validUntil || '', p.assessedBy || '', p.assessedDate || '', p.criteriaNote || '']; }) };
    if (kind === 'readiness') return { name: 'Readiness', title: 'Báo cáo readiness theo hợp đồng',
      /* U16: cột huy động phân biệt Stage-Gate (hồ sơ G3) với Operating
         Eligibility — Stage-Gate sẵn sàng nhưng eligibility bị hạ cấp thì
         ghi rõ 'Chưa — …', không ghi 'Có' gây đọc nhầm là được phép làm việc. */
      headers: ['Hợp đồng','Pháp nhân','Mode','Đã nộp (bản hồ sơ)','Hồ sơ bắt buộc đạt','Sẵn sàng huy động (Stage-Gate + Operating Eligibility)','Sẵn sàng thực hiện','Quyền cấp PTW','Số chặn','Lý do chặn','Mục đã tắt không áp dụng (lý do + người xác nhận)','Operating Eligibility'],
      rows: st.contracts.map(function (c) { var d = readinessDistinction(st, c.id, now);
        var elig = d.operatingEligibility || {};
        var readyCell = !d.mobilizationReady ? 'Chưa'
          : d.eligibilityDowngraded
            ? 'Chưa — Stage-Gate ' + d.stageGateState + ' nhưng Operating Eligibility bị hạ cấp: ' + elig.status
            : d.stageGateState === 'Đạt có điều kiện'
              ? 'Có điều kiện — Stage-Gate Đạt có điều kiện (A1), chưa được phép làm việc đầy đủ'
              : 'Có';
        return [c.id, contractorName(st, c.contractorId), c.mode, d.submittedDocs, d.acceptedMandatory,
          readyCell, d.executionReady && !d.eligibilityDowngraded ? 'Có' : 'Chưa', d.ptwAuthority,
          d.blockers.length, d.blockers.map(function (b) { return b.reason; }).join(' | '),
          d.disabledRequirements.map(function (x) { return x.code + ' — ' + x.reason + ' (xác nhận: ' + x.confirmedBy + ')'; }).join(' | '),
          elig.status || '']; }) };
    if (kind === 'tasks') return { name: 'Nhiem-vu', title: 'Nhiệm vụ / người phụ trách',
      headers: ['Mã','Nhiệm vụ','Hợp đồng','Người phụ trách','Hạn','Trạng thái'],
      rows: st.tasks.map(function (x) { return [x.id, x.title, x.contractId || '', x.assignee || '', x.dueDate || '', x.status]; })
        .concat(st.requirements.filter(function (r) { return (r.enabled || isHardRequirement(r)) && !requirementStatus(st, effectiveRequirement(r), now).satisfied; })
          .map(function (r0) { var r = effectiveRequirement(r0);
            return [r.catalogueCode, 'Kiểm soát hồ sơ: ' + r.title, r.contractId, r.reviewer, r.dueDate || r.dueRule, requirementStatus(st, r, now).label]; })) };
    if (kind === 'scorecard') return { name: 'Scorecard', title: 'Báo cáo nhà thầu + Scorecard',
      headers: ['Hợp đồng','Pháp nhân','Performance Rating','Hạng','CC %','Assurance %','CoW %','NCR/CAPA %','Competency %','Giờ công','TRIR','Eligibility'],
      rows: st.contracts.map(function (c) { var sc = scorecard(st, c.id, now); var k = kpiSummary(st, now);
        function pct(g) { return g.pct === null ? 'N/A' : g.pct + '%'; }
        return [c.id, contractorName(st, c.contractorId), sc.performanceRating.score === null ? 'N/A — Chưa đủ dữ liệu' : sc.performanceRating.score,
          sc.performanceRating.grade, pct(sc.groups.cc), pct(sc.operationalKpi && sc.operationalKpi.assurance), pct(sc.groups.cow), pct(sc.groups.ncrcapa),
          pct(sc.groups.competency), sc.hours, sc.hours > 0 ? (k.trir == null ? 'N/A' : k.trir) : 'N/A — Chưa đủ dữ liệu',
          sc.operatingEligibility.status]; }) };
    if (kind === 'mobilization-gaps') {
      var rowsG = [];
      st.contracts.forEach(function (c) {
        mobilizationSummary(st, c.id, now).gaps.forEach(function (g) {
          rowsG.push([c.id, contractorName(st, c.contractorId), g.subject, g.code, g.title,
            OBLIGATION_LABEL[g.obligation] || g.obligation, g.mandatory ? 'Bắt buộc' : 'Đề xuất',
            g.state, g.label, 'Nhà thầu/EPC bổ sung — HSSE chủ đầu tư xác minh theo rủi ro']);
        });
      });
      return { name: 'Ho-so-huy-dong-can-bo-sung', title: 'Danh sách hồ sơ huy động cần bổ sung theo 4 cấp',
        headers: ['Hợp đồng','Pháp nhân','Đối tượng','Mã yêu cầu','Tên hồ sơ','Mức bắt buộc','Tính bắt buộc','Trạng thái','Chi tiết','Hành động'], rows: rowsG };
    }
    if (kind === 'worker-matrix') return { name: 'Ma-tran-nhan-su', title: 'Ma trận hồ sơ nhân sự',
      headers: ['Hợp đồng','Mã lao động','Họ tên','Chức danh','Công việc','Đợt','Induction','Bảo hiểm','Đủ điều kiện','Hồ sơ thiếu'],
      rows: (st.workers || []).map(function (w) { var comp = workerCompliance(st, w, now);
        return [w.contractId, w.id, w.name || '', w.role || '', w.workType || '', w.mobilizationBatch || w.batch || '',
          workerInducted(w, now) ? 'Đã induction' : 'Chưa induction', comp.insured ? 'Đã bao phủ' : 'Chưa đối chiếu',
          comp.eligible ? 'Đủ điều kiện' : 'Chưa đủ', comp.missing.map(function (m) { return m.code + ' ' + m.title; }).join(' | ')]; }) };
    if (kind === 'equipment-matrix') return { name: 'Ma-tran-thiet-bi', title: 'Ma trận hồ sơ thiết bị',
      headers: ['Hợp đồng','Mã thiết bị','Tên','Loại','Serial/biển số','Đợt','Hết hạn kiểm định','Người vận hành','Đủ điều kiện','Hồ sơ thiếu'],
      rows: (st.equipment || []).map(function (e) { var comp = equipmentCompliance(st, e, now);
        return [e.contractId, e.id, e.name || '', e.type || '', e.serial || '', e.mobilizationBatch || e.batch || '',
          e.inspectionExpiry || '', e.operatorId || '', comp.eligible ? 'Đủ điều kiện' : 'Chưa đủ',
          comp.missing.map(function (m) { return m.code + ' ' + m.title; }).join(' | ')]; }) };
    // head: tổng hợp Trưởng ban HSSE
    var k2 = kpiSummary(st, now);
    return { name: 'Tong-hop-Truong-ban-HSSE', title: 'Báo cáo tổng hợp Trưởng ban HSSE — ' + (st.project.name || 'Dự án chưa đặt tên') + ' (' + t + ')',
      headers: ['Chỉ số','Giá trị','Ghi chú'],
      rows: [['Dự án', st.project.name || '(chưa thiết lập)', st.project.phase || ''],
        ['Pháp nhân nhà thầu', k2.contractors, 'Không gồm đã lưu trữ'], ['Hợp đồng', k2.contracts, ''],
        ['Lao động đã nhập', k2.workers, ''], ['Giờ công đã nhập', k2.hours, k2.hours ? '' : 'Chưa nhập giờ công'],
        ['TRIR', k2.trirLabel, 'Mẫu số giờ công thật đã nhập'], ['PTW đang mở', k2.openPtw, ''],
        ['NCR đang mở', k2.openNcr, ''], ['Stop Work đang mở', k2.openStopWork, ''],
        ['Hồ sơ quá hạn', k2.overdueDocs, ''], ['Hồ sơ hết hiệu lực', k2.expiredDocs, ''],
        ['Kiểm chứng hoàn thành', k2.verificationLabel, '']]
        .concat(st.contracts.map(function (c) { var d = readinessDistinction(st, c.id, now);
          /* U16: head phân biệt Stage-Gate sẵn sàng vs eligibility bị hạ cấp. */
          var headCell = !d.mobilizationReady ? 'Chưa sẵn sàng (' + d.blockers.length + ' chặn)'
            : d.eligibilityDowngraded
              ? 'Stage-Gate ' + d.stageGateState + ' nhưng CHƯA được phép làm việc — Operating Eligibility: '
                + (d.operatingEligibility || {}).status
              : d.stageGateState === 'Đạt có điều kiện'
                ? 'Stage-Gate Đạt có điều kiện (A1) — chỉ huy động theo kế hoạch đóng điều kiện, chưa được phép làm việc đầy đủ'
                : 'Sẵn sàng huy động';
          return ['Hợp đồng ' + c.id, headCell,
            contractorName(st, c.contractorId) + ' · ' + c.mode + ' · hồ sơ bắt buộc ' + d.acceptedMandatory
            + ' · Operating Eligibility: ' + ((d.operatingEligibility || {}).status || '')]; })) };
  }
  var REPORT_KINDS = [['contractors','Danh sách nhà thầu/hợp đồng'],['register','Danh mục hồ sơ yêu cầu'],
    ['mobilization-gaps','Hồ sơ huy động cần bổ sung (4 cấp)'],['worker-matrix','Ma trận hồ sơ nhân sự'],
    ['equipment-matrix','Ma trận hồ sơ thiết bị'],
    ['gaps','Hồ sơ thiếu/lỗi/quá hạn/sắp hết hạn'],['prequal','Kết quả tiền kiểm'],['readiness','Báo cáo readiness'],
    ['tasks','Nhiệm vụ/người phụ trách'],['scorecard','Báo cáo nhà thầu + Scorecard'],['head','Tổng hợp Trưởng ban HSSE']];
  function exportReport(st, kind, format, now) {
    var r = reportData(st, kind, now);
    if (format === 'xls') return { filename: r.name + '.xls', mime: 'application/vnd.ms-excel', content: toXLS([{ name: r.name, headers: r.headers, rows: r.rows }]) };
    return { filename: r.name + '.csv', mime: 'text/csv;charset=utf-8', content: toCSV(r.headers, r.rows) };
  }

  /* ============ BACKUP / RESTORE / LEGACY ============ */
  /* F2: checksum BẮT BUỘC và băm TOÀN BỘ state + toàn bộ nội dung đính kèm
     (không chỉ id+độ dài). Backup cũ không checksum / checksum kiểu cũ bị từ chối
     rõ ràng — tạo backup mới từ dữ liệu gốc còn trên thiết bị; dữ liệu hiện tại
     không bị đụng khi restore bị từ chối. */
  function checksum(s) {
    var h1 = 0x811c9dc5, h2 = 5381;
    for (var i = 0; i < s.length; i++) {
      var ch = s.charCodeAt(i);
      h1 ^= ch; h1 = Math.imul(h1, 0x01000193);
      h2 = ((h2 << 5) + h2 + ch) | 0;
    }
    return 'v2-' + (h1 >>> 0).toString(16) + '-' + (h2 >>> 0).toString(16) + '-' + s.length.toString(16);
  }
  function backupChecksum(payload) {
    return checksum(JSON.stringify({ format: payload.format, version: payload.version,
      exportedAt: payload.exportedAt, state: payload.state,
      attachments: payload.attachments, counts: payload.counts }));
  }
  function makeBackup(st, attachments) {
    var payload = { format: 'ccc-workspace-backup', version: VERSION, exportedAt: new Date().toISOString(),
      state: clone(st), attachments: clone(attachments || []) };
    payload.counts = { contractors: st.contractors.length, contracts: st.contracts.length,
      documents: st.documents.length, attachments: payload.attachments.length };
    payload.checksum = backupChecksum(payload);
    return payload;
  }
  /* Mọi mảng lõi của workspace (theo emptyWorkspace) phải có mặt và là mảng;
     thiếu mảng (vd swms/ptw) là backup hỏng — chặn trước restore, không crash sau. */
  function workspaceArrayKeys() {
    var empty = emptyWorkspace('2026-01-01T00:00:00.000Z');
    return Object.keys(empty).filter(function (k) { return Array.isArray(empty[k]); });
  }
  function validateWorkspaceState(state) {
    if (!state || typeof state !== 'object' || Array.isArray(state))
      return { ok: false, error: 'Dữ liệu workspace không phải object.' };
    if (state.version !== VERSION)
      return { ok: false, error: 'Phiên bản dữ liệu không khớp ' + VERSION + ' (nhận: ' + (state.version || '(thiếu)') + ').' };
    var missing = workspaceArrayKeys().filter(function (k) { return !Array.isArray(state[k]); });
    if (missing.length)
      return { ok: false, error: 'Dữ liệu thiếu mảng lõi: ' + missing.join(', ') + '. Không nạp — dữ liệu hiện tại giữ nguyên.' };
    var objectKeys = ['meta', 'project', 'weights', 'workforceTotals', 'simops', 'emergencyReadiness', 'uiPrefs', 'simParams'];
    var badObj = objectKeys.filter(function (k) { return !state[k] || typeof state[k] !== 'object' || Array.isArray(state[k]); });
    if (badObj.length)
      return { ok: false, error: 'Dữ liệu thiếu khối lõi: ' + badObj.join(', ') + '. Không nạp — dữ liệu hiện tại giữ nguyên.' };
    if (!Array.isArray(state.simops.scenarios))
      return { ok: false, error: 'Dữ liệu thiếu simops.scenarios. Không nạp — dữ liệu hiện tại giữ nguyên.' };
    return { ok: true };
  }
  function validateBackup(obj) {
    if (!obj || typeof obj !== 'object') return { ok: false, error: 'File backup không phải object JSON. Dữ liệu hiện tại giữ nguyên.' };
    if (obj.format !== 'ccc-workspace-backup') return { ok: false, error: 'Không phải file backup workspace V6.1 (format=' + (obj.format || '(thiếu)') + '). Dữ liệu hiện tại giữ nguyên.' };
    if (!obj.state || obj.state.version !== VERSION) return { ok: false, error: 'Phiên bản dữ liệu trong backup không khớp ' + VERSION + '. Dữ liệu hiện tại giữ nguyên.' };
    var vs = validateWorkspaceState(obj.state);
    if (!vs.ok) return { ok: false, error: 'Backup hỏng: ' + vs.error };
    if (!Array.isArray(obj.attachments))
      return { ok: false, error: 'Backup thiếu danh sách đính kèm (attachments). Không khôi phục — dữ liệu hiện tại giữ nguyên.' };
    var badAtt = obj.attachments.some(function (a) {
      return !a || typeof a !== 'object' || !a.id || typeof a.dataBase64 !== 'string';
    });
    if (badAtt) return { ok: false, error: 'Backup có đính kèm hỏng (thiếu id/nội dung base64). Không khôi phục — dữ liệu hiện tại giữ nguyên.' };
    if (!obj.checksum || typeof obj.checksum !== 'string')
      return { ok: false, error: 'Backup thiếu checksum — bị từ chối (backup cũ trước vòng sửa toàn vẹn không còn được nạp). Hãy tạo backup mới từ dữ liệu gốc còn trên thiết bị. Dữ liệu hiện tại giữ nguyên.' };
    if (obj.checksum !== backupChecksum(obj))
      return { ok: false, error: 'Checksum backup không khớp — file có thể đã bị sửa/hỏng (kể cả sửa nội dung đính kèm). Không khôi phục — dữ liệu hiện tại giữ nguyên.' };
    var counts = { contractors: obj.state.contractors.length, contracts: obj.state.contracts.length,
      documents: obj.state.documents.length, attachments: obj.attachments.length };
    if (obj.counts && (obj.counts.contractors !== counts.contractors || obj.counts.contracts !== counts.contracts
        || obj.counts.documents !== counts.documents || obj.counts.attachments !== counts.attachments))
      return { ok: false, error: 'Số đếm trong backup không khớp dữ liệu. Không khôi phục — dữ liệu hiện tại giữ nguyên.' };
    return { ok: true, counts: counts };
  }
  /* ============ CHUẨN HOÁ MỌI ĐƯỜNG NẠP FILE (vòng sửa 2 — R06/R07) ============
     Mọi state từ bên ngoài (Import JSON thô ở header, restore backup kể cả backup
     chế tác checksum hợp lệ, state đọc lại từ bộ nhớ thiết bị) đi qua CÙNG chuẩn hoá:
     1) Dựng lại/đối chiếu 127 yêu cầu catalogue cho từng hợp đồng theo catalogue chuẩn:
        mục bị xoá được khôi phục, mục bị phân loại lại (hardGate/obligation/gate/title…)
        bị ghi đè về catalogue, mục khóa cứng/LAW đã tắt được bật lại. Chỉ giữ tuỳ chỉnh
        hợp lệ: tắt mục thường có lý do + người xác nhận, yêu cầu người dùng thêm
        (mã ngoài catalogue), hạn nộp người dùng đặt, hồ sơ/lịch sử đã có.
     2) Hạ trạng thái tự phong: status pháp nhân / stageGate / lifecycle / tiền kiểm /
        gate tính lại từ dữ liệu hồ sơ + gate thật (effective* ở trên).
     3) Hồ sơ "Đạt" không người kiểm tra, không hạn hiệu lực/xác nhận không thời hạn,
        hoặc ngày hết hạn không tồn tại bị hạ về "Đang xem xét" (đúng luật F4).
     Trả về danh sách sửa chữa (repairs) để ghi audit/báo người dùng; chạy lại trên
     state đã chuẩn hoá không sửa thêm (idempotent). */
  function validDisable(r) {
    return String(r.disabledReason || r.enabledNote || '').trim() !== ''
      && String(r.disabledBy || '').trim() !== '';
  }
  function normalizeWorkspaceState(st) {
    var repairs = [];
    if (!st || typeof st !== 'object') return { state: st, repairs: repairs };
    st.schemaRev = 2;
    /* QA red-team Phase 1.1: file nạp/restore chế tác mode/scale='fixture'
       tắt cổng nghĩa vụ + sync (v7-command coi là Present fixture). Dữ liệu
       nạp vào workspace thật luôn là workspace — ép về workspace, ghi repair. */
    if (st.mode && st.mode !== 'workspace') {
      repairs.push('File nạp khai mode="' + st.mode + '" — ép về workspace thật (không tắt cổng nghĩa vụ bằng nhãn fixture).');
      st.mode = 'workspace';
    }
    if (st.scale === 'fixture') {
      repairs.push('File nạp khai scale="fixture" — ép về workspace thật (không tắt cổng nghĩa vụ bằng nhãn fixture).');
      st.scale = 'workspace';
    }
    ['contractors','contracts','requirements','documents','gates','prequalifications',
     'executionAuthorizations','auditLog','stopWorks','participations','attachments',
     'obligationTasks'].forEach(function (k) {
      if (!Array.isArray(st[k])) st[k] = [];
    });
    // Pháp nhân/hợp đồng trùng mã trong file: giữ bản đầu, bỏ bản trùng.
    [['contractors', 'pháp nhân'], ['contracts', 'hợp đồng']].forEach(function (pair) {
      var seen = {}, kept = [];
      st[pair[0]].forEach(function (x) {
        var key = norm(x && x.id);
        if (!key || seen[key]) { repairs.push('Bỏ ' + pair[1] + ' trùng/thiếu mã trong file nạp: ' + (x && x.id)); return; }
        seen[key] = true; kept.push(x);
      });
      st[pair[0]] = kept;
    });
    var contractIds = {};
    st.contracts.forEach(function (c) { contractIds[c.id] = c; });

    /* --- 1) Dựng lại yêu cầu catalogue theo từng hợp đồng --- */
    var docReqIds = {};
    st.documents.forEach(function (d) { if (d && d.requirementId) docReqIds[d.requirementId] = true; });
    var rebuilt = [], usedReqIds = {}, remapReqId = {};
    st.contracts.forEach(function (contract) {
      var mine = st.requirements.filter(function (r) { return r && r.contractId === contract.id; });
      var byCode = {}, customs = [];
      mine.forEach(function (r) {
        if (catalogueEntry(r.catalogueCode)) {
          var prev = byCode[r.catalogueCode];
          if (!prev) byCode[r.catalogueCode] = r;
          else {
            // Trùng mã catalogue: giữ bản có hồ sơ trỏ tới, bản còn lại bỏ + trỏ hồ sơ sang bản giữ.
            var keep = docReqIds[prev.id] || !docReqIds[r.id] ? prev : r;
            var drop = keep === prev ? r : prev;
            byCode[r.catalogueCode] = keep;
            if (drop.id) remapReqId[drop.id] = keep.id;
            repairs.push('Hợp đồng ' + contract.id + ': bỏ yêu cầu catalogue trùng mã ' + r.catalogueCode + '.');
          }
        } else customs.push(r);
      });
      CATALOGUE.forEach(function (cat) {
        var r = byCode[cat.code];
        if (!r) {
          r = { id: uid('REQ'), contractId: contract.id, contractorId: contract.contractorId,
            catalogueCode: cat.code, enabled: true, enabledNote: '', dueDate: '', custom: false,
            history: [{ at: new Date().toISOString(), action: 'restored-from-catalogue',
              detail: 'Khôi phục từ catalogue chuẩn khi nạp file (mục bị thiếu/xoá trong dữ liệu nạp vào).' }] };
          repairs.push('Hợp đồng ' + contract.id + ': khôi phục yêu cầu catalogue bị thiếu ' + cat.code + '.');
        }
        var before = JSON.stringify([r.group, r.title, r.gate, r.obligation, r.hardGate, r.approvalStatus, r.rItem, r.custom]);
        var eff = effectiveRequirement(r);
        ['group','groupNo','groupVi','title','source','scope','gate','gateText','contractorTypes',
         'obligation','mandatoryCode','gateBlocking','reviewer','dueRule','approvalStatus',
         'rItem','hardGate','evidence'].forEach(function (k) { r[k] = eff[k]; });
        r.custom = false; r.contractorId = contract.contractorId;
        if (JSON.stringify([r.group, r.title, r.gate, r.obligation, r.hardGate, r.approvalStatus, r.rItem, r.custom]) !== before)
          repairs.push('Hợp đồng ' + contract.id + ': khôi phục thuộc tính catalogue cho ' + cat.code
            + ' (file nạp đã phân loại lại mục này).');
        if (!r.id || usedReqIds[r.id]) {
          var oldId = r.id; r.id = uid('REQ');
          if (oldId && !remapReqId[oldId]) remapReqId[oldId] = r.id;
          repairs.push('Hợp đồng ' + contract.id + ': cấp lại mã yêu cầu trùng/thiếu cho ' + cat.code + '.');
        }
        usedReqIds[r.id] = true;
        if (r.dueDate && !isDateStr(r.dueDate)) r.dueDate = '';
        if (isHardRequirement(r)) {
          if (r.enabled === false) {
            repairs.push('Hợp đồng ' + contract.id + ': bật lại mục khóa cứng/pháp luật đã tắt ' + cat.code + '.');
            r.history = Array.isArray(r.history) ? r.history : [];
            r.history.push({ at: new Date().toISOString(), action: 'enabled-by-normalize',
              detail: 'Mục khóa cứng/pháp luật không được tắt — bật lại khi nạp file.' });
          }
          r.enabled = true; r.disabledReason = ''; r.disabledBy = ''; r.disabledAt = '';
          if (r.enabledNote) r.enabledNote = '';
        } else if (r.enabled === false && !validDisable(r)) {
          r.enabled = true; r.disabledReason = ''; r.disabledBy = ''; r.disabledAt = ''; r.enabledNote = '';
          repairs.push('Hợp đồng ' + contract.id + ': bật lại mục thường đã tắt thiếu lý do/người xác nhận ' + cat.code + '.');
        } else if (r.enabled !== false) r.enabled = true;
        rebuilt.push(r);
      });
      customs.forEach(function (r) {
        // Yêu cầu người dùng thêm: giữ nguyên, chỉ chuẩn hoá trường an toàn.
        r.custom = true; r.contractorId = contract.contractorId;
        if (GATES.indexOf(r.gate) < 0) r.gate = 'G3';
        if (['law','contract','proposed'].indexOf(r.obligation) < 0) r.obligation = 'contract';
        r.hardGate = !!r.hardGate;
        if (!r.id || usedReqIds[r.id]) {
          var oldId2 = r.id; r.id = uid('REQ');
          if (oldId2 && !remapReqId[oldId2]) remapReqId[oldId2] = r.id;
        }
        usedReqIds[r.id] = true;
        if (r.dueDate && !isDateStr(r.dueDate)) r.dueDate = '';
        if (isHardRequirement(r) && r.enabled === false) {
          r.enabled = true; r.disabledReason = ''; r.disabledBy = ''; r.disabledAt = ''; r.enabledNote = '';
          repairs.push('Hợp đồng ' + contract.id + ': bật lại yêu cầu bổ sung khóa cứng/pháp luật đã tắt '
            + (r.catalogueCode || r.id) + '.');
        } else if (r.enabled === false && !validDisable(r)) {
          r.enabled = true; r.disabledReason = ''; r.disabledBy = ''; r.disabledAt = ''; r.enabledNote = '';
          repairs.push('Hợp đồng ' + contract.id + ': bật lại yêu cầu bổ sung đã tắt thiếu lý do/người xác nhận '
            + (r.catalogueCode || r.id) + '.');
        } else if (r.enabled !== false) r.enabled = true;
        rebuilt.push(r);
      });
    });
    rebuilt.forEach(function (r) {
      if (!r.subjectType) { r.subjectType = 'contract'; r.subjectId = r.contractId; }
    });
    var subjectReqs = st.requirements.filter(function (r) {
      return r && r.subjectType && r.subjectType !== 'contract';
    });
    var orphanReqs = st.requirements.filter(function (r) {
      return !r || (!contractIds[r.contractId] && (!r.subjectType || r.subjectType === 'contract'));
    });
    if (orphanReqs.length)
      repairs.push('Bỏ ' + orphanReqs.length + ' yêu cầu không thuộc hợp đồng nào trong file nạp.');
    st.requirements = rebuilt.concat(subjectReqs.filter(function (r) {
      return rebuilt.indexOf(r) < 0;
    }));
    st.documents.forEach(function (d) {
      if (d && remapReqId[d.requirementId]) d.requirementId = remapReqId[d.requirementId];
    });

    /* --- 2) Hồ sơ "Đạt" phải có người kiểm tra + hạn hiệu lực (luật F4) --- */
    st.documents.forEach(function (d) {
      if (!d || typeof d !== 'object') return;
      if (DOC_STATES.indexOf(d.status) < 0) {
        repairs.push('Hồ sơ ' + (d.id || '') + ': trạng thái lạ "' + d.status + '" hạ về "Đã nộp".');
        d.status = 'Đã nộp'; d.result = '';
      }
      if (d.status === 'Đạt') {
        var reviewerOk = String(d.reviewer || '').trim() !== '';
        var expiryOk = d.expiryDate ? isDateStr(d.expiryDate)
          : (d.noExpiryConfirmed === true && String(d.noExpiryConfirmedBy || '').trim() !== '');
        if (!reviewerOk || !expiryOk) {
          d.status = 'Đang xem xét'; d.result = '';
          d.history = Array.isArray(d.history) ? d.history : [];
          d.history.push({ at: new Date().toISOString(), action: 'accept-revoked-by-normalize',
            detail: 'Kết luận Đạt trong file nạp thiếu người kiểm tra/hạn hiệu lực hợp lệ — hạ về Đang xem xét khi nạp.' });
          repairs.push('Hồ sơ ' + (d.id || '') + ' (' + (d.catalogueCode || '') + '): hạ Đạt về Đang xem xét (thiếu người kiểm tra/hạn hiệu lực).');
        }
      }
    });

    /* --- 3) Tiền kiểm: whitelist chuẩn + tính lại từ gate G1 (H2) ---
       Ngoài whitelist ("Đạt có điều kiện" thiếu (HSEIP), "Đủ điều kiện", "ĐẠT",
       "Đạt ", "Pass"…) hạ về Chưa đánh giá; Đạt/Đạt có điều kiện (HSEIP) khi hồ sơ
       G0–G1 còn blocker cũng hạ; hiệu lực đã hết → Hết hạn. Bản tiền kiểm trùng
       hợp đồng / không thuộc hợp đồng nào bị bỏ (không hiện trong báo cáo). */
    var pqSeen = {}, pqKept = [];
    st.prequalifications.forEach(function (p) {
      if (!p || !contractIds[p.contractId] || pqSeen[p.contractId]) {
        repairs.push('Bỏ bản tiền kiểm trùng/không thuộc hợp đồng nào trong file nạp: '
          + (p && (p.id || p.contractId) || '(thiếu mã)'));
        return;
      }
      pqSeen[p.contractId] = true; pqKept.push(p);
    });
    st.prequalifications = pqKept;
    st.contracts.forEach(function (contract) {
      var pq = st.prequalifications.find(function (x) { return x.contractId === contract.id; });
      if (!pq) {
        st.prequalifications.push({ id: uid('PQ'), contractorId: contract.contractorId,
          contractId: contract.id, status: 'Chưa đánh giá', score: null, validUntil: '',
          criteriaNote: 'Chưa tiền kiểm — nhà thầu mới không tự đủ điều kiện.' });
        repairs.push('Hợp đồng ' + contract.id + ': khôi phục bản tiền kiểm bị thiếu (Chưa đánh giá).');
        return;
      }
      pq.contractorId = contract.contractorId;
      var effPq = effectivePrequalStatus(st, pq);
      if (pq.validUntil && !isDateStr(pq.validUntil)) {
        repairs.push('Hợp đồng ' + contract.id + ': bỏ ngày hiệu lực tiền kiểm không hợp lệ "' + pq.validUntil + '".');
        pq.validUntil = '';
      }
      if (effPq !== pq.status) {
        repairs.push('Hợp đồng ' + contract.id + ': hạ tiền kiểm "' + pq.status + '" về "'
          + effPq + '" (whitelist chuẩn / hồ sơ G0–G1 chưa đạt / hết hiệu lực).');
        pq.status = effPq;
        if (effPq === 'Chưa đánh giá') pq.score = null;
      }
    });

    /* --- 3b) I2/I3: Stop Work whitelist + điểm tiền kiểm 0–100 khi nạp file ---
       Trạng thái mở biến thể (không dấu/hoa/thường/thừa khoảng trắng) chuẩn hoá về
       trạng thái mở chuẩn; biến thể của "Đã gỡ" không nguyên văn hạ về "Chờ gỡ"
       (fail-closed — gỡ lệnh phải đúng thẩm quyền, không tự đóng qua file nạp);
       trạng thái lạ tính "Đang dừng". Điểm ngoài thang 0–100 bỏ về null. */
    st.stopWorks.forEach(function (sw) {
      if (!sw || typeof sw !== 'object') return;
      if (STOP_WORK_STATUSES.indexOf(sw.status) >= 0) return;
      var n = norm(sw.status).replace(/\s+/g, ' ');
      var canon = n === 'dang khac phuc' ? 'Đang khắc phục'
        : n === 'cho go' ? 'Chờ gỡ'
        : n === 'da go' ? 'Chờ gỡ' : 'Đang dừng';
      repairs.push('Stop Work ' + (sw.id || '') + ': chuẩn hoá trạng thái "' + (sw.status || '(thiếu)')
        + '" về "' + canon + '" (whitelist chuẩn, chưa "Đã gỡ" là đang mở).');
      sw.status = canon;
    });
    /* --- 3c) J1/J2/U09: induction fail-closed + CC whitelist + loại sự cố ---
       Lao động: chỉ inductionCompleted===true là đã induction; 'false'/0/null/
       thiếu → false (thiếu nhưng có ngày induction hợp lệ ghi kèm thì suy ra
       true từ bằng chứng ngày — dữ liệu UI cũ chỉ lưu date). CC: biến thể
       trạng thái chuẩn hoá về whitelist, trạng thái lạ → Chưa xác minh (không
       tự phong Có hiệu lực). Sự cố: biến thể FAT chuẩn hoá type='FAT'. */
    ['workers', 'criticalControls', 'incidents'].forEach(function (k) {
      if (!Array.isArray(st[k])) st[k] = [];
    });
    st.workers.forEach(function (w) {
      if (!w || typeof w !== 'object') return;
      if (!w.inductionDate && w.date && isDateStr(String(w.date).trim()))
        w.inductionDate = String(w.date).trim();
      if (typeof w.inductionDate === 'string') w.inductionDate = w.inductionDate.trim();
      var canonW = canonicalWorkerStatus(w.status);
      if (canonW && w.status !== canonW) {
        repairs.push('Lao động ' + (w.id || '') + ': chuẩn hoá trạng thái "' + w.status
          + '" về "' + canonW + '".');
        w.status = canonW;
      }
      /* K2: true kèm ngày induction hỏng/rác/tương lai → false (fail-closed);
         thiếu trường + ngày hợp lệ không tương lai mới suy ra true. */
      var indDate = inductionDateOf(w);
      var dateOk = !indDate || isPastOrTodayDate(indDate);
      var completed = (w.inductionCompleted === true && dateOk)
        || (w.inductionCompleted === undefined && !!indDate && isPastOrTodayDate(indDate));
      if (w.inductionCompleted !== completed) {
        repairs.push('Lao động ' + (w.id || '') + ': chuẩn hoá inductionCompleted "'
          + (w.inductionCompleted === undefined ? '(thiếu)' : w.inductionCompleted)
          + '" về ' + completed + ' (fail-closed — chỉ true kèm ngày induction hợp lệ, không ở tương lai, mới tính đã induction).');
        w.inductionCompleted = completed;
      }
    });
    st.criticalControls.forEach(function (cc) {
      if (!cc || typeof cc !== 'object') return;
      var canonCc = canonicalCcStatus(cc.status) || 'Chưa xác minh';
      if (cc.status !== canonCc) {
        repairs.push('Kiểm soát trọng yếu ' + (cc.id || '') + ': chuẩn hoá trạng thái "'
          + (cc.status || '(thiếu)') + '" về "' + canonCc + '" (whitelist CC).');
        cc.status = canonCc;
      }
    });
    /* QA vòng 1 (kiểm toán mảng tự phong): CC Có hiệu lực không mã bằng
       chứng xác minh có cấu trúc là trạng thái tự phong — hạ Chưa xác
       minh khi nạp file (EA/PTW vốn đã chặn CC thiếu bằng chứng). */
    st.criticalControls.forEach(function (cc) {
      if (!cc || typeof cc !== 'object') return;
      if (canonicalCcStatus(cc.status) === 'Có hiệu lực'
          && !evidenceStructured(cc.verificationEvidenceRef || cc.evidenceRef || cc.evidence || '')) {
        repairs.push('Kiểm soát trọng yếu ' + (cc.id || '')
          + ': hạ Có hiệu lực tự phong về Chưa xác minh (thiếu mã bằng chứng xác minh có cấu trúc).');
        cc.status = 'Chưa xác minh';
      }
    });
    /* K1: marker đã-thay-thế chỉ giữ khi CC thay thế thật, Có hiệu lực, cùng
       phạm vi; marker chế tác bị gỡ để CC Hết/Mất chặn lại (fail-closed). */
    st.criticalControls.forEach(function (cc) {
      if (!cc || typeof cc !== 'object' || !cc.supersededBy) return;
      if (!isCcSuperseded(st, cc)) {
        repairs.push('Kiểm soát trọng yếu ' + (cc.id || '') + ': gỡ dấu đã thay thế không hợp lệ ('
          + cc.supersededBy + ') — CC thay thế phải tồn tại, Có hiệu lực, cùng hợp đồng + khu vực.');
        cc.supersededBy = ''; cc.supersededAt = '';
      }
    });
    st.incidents.forEach(function (inc) {
      if (!inc || typeof inc !== 'object') return;
      var canonType = canonicalIncidentType(inc);
      if (canonType && inc.type !== canonType) {
        repairs.push('Sự cố ' + (inc.id || '') + ': chuẩn hoá loại "' + (inc.type || '(thiếu)')
          + '" về "' + canonType + '" (whitelist loại sự cố).');
        inc.type = canonType;
      }
    });
    st.prequalifications.forEach(function (pq) {
      if (!pq || pq.score == null) return;
      var v = validPrequalScore(pq.score);
      if (v !== pq.score) {
        repairs.push('Hợp đồng ' + pq.contractId + ': điểm tiền kiểm "' + pq.score
          + '" ngoài thang 0–100/không phải số — ' + (v === null ? 'bỏ điểm (hiển thị N/A).' : 'chuẩn hoá thành ' + v + '.'));
        pq.score = v;
      }
    });

    /* --- 4) Stage-Gate + vòng đời hợp đồng tính lại từ gate --- */
    st.contracts.forEach(function (c) {
      var canonLc = canonicalLifecycleState(c.lifecycleState);
      if (canonLc && c.lifecycleState !== canonLc) {
        repairs.push('Hợp đồng ' + c.id + ': chuẩn hoá vòng đời "' + c.lifecycleState
          + '" về "' + canonLc + '" (whitelist vòng đời).');
        c.lifecycleState = canonLc;
      }
      var stage = effectiveStageGateState(st, c);
      if (stage !== c.stageGateState) {
        repairs.push('Hợp đồng ' + c.id + ': hạ Stage-Gate "' + (c.stageGateState || '(thiếu)')
          + '" về "' + stage + '" theo hồ sơ/gate thật.');
        c.stageGateState = stage;
        if (stage === 'Chưa đủ điều kiện') {
          c.readinessConfirmedAt = null; c.readinessConfirmedBy = ''; c.conditionalPlan = '';
        }
      }
      var lifecycle = effectiveLifecycleState(st, c);
      if (lifecycle !== c.lifecycleState) {
        repairs.push('Hợp đồng ' + c.id + ': hạ vòng đời "' + (c.lifecycleState || '(thiếu)')
          + '" về "' + lifecycle + '" theo Stage-Gate thật.');
        c.lifecycleState = lifecycle;
      }
    });

    /* --- 5) Gate records G0–G7: khôi phục bản thiếu, hạ trạng thái tự phong --- */
    st.contracts.forEach(function (contract) {
      GATES.forEach(function (g) {
        var rec = st.gates.find(function (x) { return x.contractId === contract.id && x.gateCode === g; });
        if (!rec) {
          st.gates.push({ id: uid('GATE'), contractId: contract.id, contractorId: contract.contractorId,
            gateCode: g, type: GATE_NAMES[g], scope: contract.scope || '', version: 1,
            status: g === 'G3' ? contract.stageGateState : 'Chưa đủ điều kiện',
            validFrom: '', validUntil: '', reassessmentDue: '', history: [] });
          repairs.push('Hợp đồng ' + contract.id + ': khôi phục bản ghi cổng ' + g + ' bị thiếu.');
          return;
        }
        if (g === 'G3') {
          if (rec.status !== contract.stageGateState) {
            repairs.push('Hợp đồng ' + contract.id + ': đồng bộ trạng thái cổng G3 về "' + contract.stageGateState + '".');
            rec.status = contract.stageGateState;
          }
        } else if (g === 'G4') {
          var g4Status = gateEvaluation(st, contract.id, 'G4').blockers.length === 0
            ? 'Đủ điều kiện' : 'Chưa đủ điều kiện';
          if (rec.status !== g4Status) {
            repairs.push('Hợp đồng ' + contract.id + ': đồng bộ trạng thái cổng G4 về "'
              + g4Status + '" theo hồ sơ bắt buộc thật.');
            rec.status = g4Status;
          }
        } else if ((rec.status === 'Đủ điều kiện' || rec.status === 'Đạt có điều kiện')
            && gateEvaluation(st, contract.id, g).blockers.length > 0) {
          repairs.push('Hợp đồng ' + contract.id + ': hạ trạng thái cổng ' + g + ' về Chưa đủ điều kiện.');
          rec.status = 'Chưa đủ điều kiện';
        } else if (['Chưa đủ điều kiện','Đủ điều kiện','Đạt có điều kiện'].indexOf(rec.status) < 0) {
          rec.status = 'Chưa đủ điều kiện';
        }
      });
    });
    st.gates = st.gates.filter(function (g) { return g && contractIds[g.contractId]; });

    /* --- 6) Trạng thái pháp nhân tính lại --- */
    st.contractors.forEach(function (ct) {
      var status = effectiveContractorStatus(st, ct);
      if (status !== ct.status) {
        repairs.push('Pháp nhân ' + ct.id + ': hạ trạng thái "' + (ct.status || '(thiếu)')
          + '" về "' + status + '" theo hợp đồng/gate thật.');
        ct.status = status;
      }
      if (ct.archived === true) ct.status = 'Đã lưu trữ';
      else if (ct.status === 'Đã lưu trữ') ct.archived = true;
    });
    /* --- 7) QA Acceptance Gate vòng 1: kiểm toán mọi mảng trạng thái tự
       phong khi nạp file (restore/import/đọc lại bộ nhớ cùng một đường).
       Nguyên tắc: trạng thái kết luận chỉ giữ khi điều kiện thật kiểm
       chứng được ngay trong dữ liệu nạp; còn lại loại/hạ + ghi repair. --- */
    ['workPlans','swms','workers','equipment','criticalControls','delegations',
     'trainingRecords','obligationTasks'].forEach(function (k) {
      if (!Array.isArray(st[k])) st[k] = [];
    });
    /* 7a) SWMS: cờ approved/trạng thái Đã phê duyệt của gói trực tiếp phải
       đủ hai khóa thi công + HSSE khác nhau; cờ tự khai không đứng một mình. */
    st.swms.forEach(function (sw) {
      if (!sw || typeof sw !== 'object') return;
      var swContract = contractIds[sw.contractId];
      var direct = !swContract || swContract.mode !== 'Mode 2';
      if (swmsApprovedOk(sw) && direct && !swmsTwoLockOk(sw)) {
        repairs.push('SWMS ' + (sw.id || '') + ': hạ phê duyệt tự phong về Dự thảo '
          + '(gói quản lý trực tiếp chưa đủ hai khóa Ban thi công + Ban HSSE).');
        sw.status = 'Dự thảo'; sw.approved = false;
      } else {
        var approvedNow = swmsApprovedOk(sw) && (!direct || swmsTwoLockOk(sw));
        if (sw.approved !== approvedNow) {
          repairs.push('SWMS ' + (sw.id || '') + ': đồng bộ cờ approved=' + approvedNow
            + ' theo trạng thái phê duyệt + hai khóa thật.');
          sw.approved = approvedNow;
        }
      }
    });
    /* 7b) Nhiệm vụ nghĩa vụ: VERIFIED phải có bằng chứng có cấu trúc +
       người xác minh khác người nộp; SUBMITTED bằng chứng rác hạ OPEN.
       Phase 1.1-D: ref có cấu trúc chưa đủ — bản ghi bằng chứng phải tồn
       tại thật trong workspace và đúng phạm vi hợp đồng của nhiệm vụ
       (ref bịa BB-FAKE-001 + người xác minh khác người nộp vẫn là tự phong). */
    var evidenceRecordById = {};
    ['documents','attachments','inspections','verificationChecks','audits','ncrs',
     'capas','swms','ptw','criticalControls','trainingRecords','incidents',
     'stopWorks','workPlans','executionAuthorizations','requirements'].forEach(function (col) {
      (st[col] || []).forEach(function (r) {
        if (r && r.id && !evidenceRecordById[r.id]) evidenceRecordById[r.id] = r;
      });
    });
    /* Phase 1.2 P0-1: rà soát Evidence Scope khi load/restore — bản ghi
       auto-verify thiếu căn cứ đối tượng/thời kỳ/khu vực bị hạ + audit. */
    var v7Repair = (typeof window !== 'undefined' && window.CCC && window.CCC.V7Command) || null;
    if (v7Repair && v7Repair.repairEvidenceScope) {
      try { v7Repair.repairEvidenceScope(st, { repairs: repairs }); } catch (e) { /* fallback dưới */ }
    }
    st.obligationTasks.forEach(function (t) {
      if (!t || typeof t !== 'object') return;
      if (['OPEN','SUBMITTED','VERIFIED','REJECTED'].indexOf(t.state) < 0) {
        repairs.push('Nhiệm vụ nghĩa vụ ' + (t.id || '') + ': trạng thái lạ "'
          + (t.state || '(thiếu)') + '" hạ về OPEN.');
        t.state = 'OPEN';
      }
      var evRef = t.evidence && t.evidence.ref;
      var evRecord = t.evidence && evidenceRecordById[t.evidence.recordId || evRef];
      var evCovered = !!evRecord && (evRecord.subjectId === t.subjectId
        || (evRecord.coveredSubjectIds || evRecord.subjectIds || []).indexOf(t.subjectId) >= 0
        || evRecord.workerId === t.subjectId || evRecord.equipmentId === t.subjectId
        || evRecord.workPlanId === t.subjectId);
      var evScopeOk = !!evRecord && (['worker','equipment','workPackage'].indexOf(t.subjectType) < 0
        || evCovered);
      var evReal = !!evRecord && evScopeOk && (!t.contractId || !evRecord.contractId
        || evRecord.contractId === t.contractId);
      if (t.state === 'VERIFIED' && (!evidenceStructured(evRef || '') || !evReal
          || !t.verifiedBy || (t.evidence && t.evidence.submittedBy === t.verifiedBy))) {
        repairs.push('Nhiệm vụ nghĩa vụ ' + (t.id || '') + ': hạ VERIFIED tự phong về OPEN '
          + '(bằng chứng thiếu/không có cấu trúc/không có bản ghi thật đúng phạm vi '
          + 'hoặc người xác minh trùng người nộp).');
        t.state = 'OPEN'; t.verifiedBy = ''; t.verifiedAt = ''; t.verificationAuthority = '';
      } else if (t.state === 'SUBMITTED' && (!evidenceStructured(evRef || '') || !evReal)) {
        repairs.push('Nhiệm vụ nghĩa vụ ' + (t.id || '') + ': hạ SUBMITTED về OPEN '
          + '(mã bằng chứng không có cấu trúc hoặc không có bản ghi thật đúng phạm vi).');
        t.state = 'OPEN'; t.evidence = null;
      }
    });
    /* 7c) Ủy quyền + cờ xác minh đào tạo/thiết bị tự phong không bằng chứng. */
    st.delegations.forEach(function (d) {
      if (!d || typeof d !== 'object') return;
      if (norm(d.status) === 'co hieu luc'
          && !evidenceStructured(d.evidenceRef || d.documentRef || d.delegationRef || '')) {
        repairs.push('Ủy quyền ' + (d.id || '') + ': hạ Có hiệu lực tự phong về Chờ xác minh '
          + '(thiếu mã văn bản ủy quyền có cấu trúc).');
        d.status = 'Chờ xác minh';
      }
    });
    st.trainingRecords.forEach(function (t) {
      if (!t || typeof t !== 'object') return;
      if (t.verificationStatus === 'verified'
          && (!evidenceStructured(t.verificationEvidenceRef || '') || !t.verifiedBy)) {
        repairs.push('Hồ sơ đào tạo ' + (t.id || '') + ': hạ verified tự phong về chờ xác minh '
          + '(thiếu mã bằng chứng/người xác minh).');
        if (t.expiryDate) { t.claimedExpiryDate = t.expiryDate; t.expiryDate = ''; }
        t.verificationStatus = 'pending'; t.status = 'Chờ xác minh';
      }
    });
    st.equipment.forEach(function (eq) {
      if (!eq || typeof eq !== 'object') return;
      if (eq.inspectionVerificationStatus === 'verified'
          && (!evidenceStructured(eq.inspectionEvidenceRef || '') || !eq.inspectionVerifiedBy)) {
        repairs.push('Thiết bị ' + (eq.id || '') + ': hạ verified kiểm định tự phong về chờ xác minh '
          + '(thiếu mã bằng chứng/người xác minh).');
        if (eq.inspectionExpiry) { eq.claimedInspectionExpiry = eq.inspectionExpiry; eq.inspectionExpiry = ''; }
        if (eq.calibrationExpiry) { eq.claimedCalibrationExpiry = eq.calibrationExpiry; eq.calibrationExpiry = ''; }
        eq.inspectionVerificationStatus = 'pending'; eq.status = 'Chờ xác minh kiểm định';
      }
    });
    /* 7d) PTW nạp từ file (lỗ 2): authorityStatus ghi đè về PENDING
       APPROVAL/mô phỏng bất kể giá trị tự phong (kể cả "CHÍNH THỨC"),
       simulation luôn true; swmsApproved chỉ giữ khi SWMS thật đúng hợp
       đồng/khu vực/đã phê duyệt (+ hai khóa gói trực tiếp); PTW đang
       cấp/thực hiện mà SWMS/bằng chứng không thật thì hạ trạng thái. */
    ['ptw', 'ptwClosed'].forEach(function (k) {
      if (!Array.isArray(st[k])) st[k] = [];
      st[k].forEach(function (pt) {
        if (!pt || typeof pt !== 'object') return;
        var sw = (st.swms || []).find(function (x) { return x.id === pt.swmsId; });
        var ptContract = contractIds[pt.contractId];
        var zoneOk = !sw || !sw.zone || !pt.zone || statusKey(sw.zone) === statusKey(pt.zone)
          || (zoneCodeOf(sw.zone) && zoneCodeOf(sw.zone) === zoneCodeOf(pt.zone));
        var valid = !!sw && sw.contractId === pt.contractId && swmsApprovedOk(sw) && zoneOk
          && (!ptContract || ptContract.mode === 'Mode 2' || swmsTwoLockOk(sw));
        if (pt.swmsApproved === true && !valid) {
          pt.swmsApproved = false;
          repairs.push('PTW ' + (pt.id || '') + ': hạ swmsApproved tự phong khi nạp file (không có SWMS thật đúng hợp đồng/khu vực/đã phê duyệt/hai khóa).');
        }
        var evidenceOkPtw = evidenceStructured(pt.evidenceRef || '')
          || (evidenceStructured(pt.jsaEvidenceRef || '')
            && evidenceStructured(pt.crewEvidenceRef || '')
            && evidenceStructured(pt.equipmentEvidenceRef || ''));
        if (/da cap|dang thuc hien/.test(norm(pt.status || '')) && (!valid || !evidenceOkPtw || !ptContract)) {
          repairs.push('PTW ' + (pt.id || '') + ': hạ trạng thái "' + pt.status
            + '" tự phong về Chưa xác minh khi nạp file (SWMS/bằng chứng/hợp đồng không kiểm chứng được).');
          pt.status = 'Chưa xác minh — chờ kiểm chứng khi nạp file';
          pt.swmsApproved = false;
        }
        if (pt.simulation !== true) {
          repairs.push('PTW ' + (pt.id || '') + ': đặt simulation=true khi nạp file (PTW workspace chỉ mô phỏng/ghi nhận).');
          pt.simulation = true;
        }
        var authOk = /^PENDING APPROVAL/.test(String(pt.authorityStatus || ''))
          && /không phải giấy phép thật/.test(String(pt.authorityStatus || ''));
        if (!authOk) {
          repairs.push('PTW ' + (pt.id || '') + ': ghi đè authorityStatus "'
            + (pt.authorityStatus || '(thiếu)') + '" về PENDING APPROVAL/mô phỏng khi nạp file.');
          pt.authorityStatus = PTW_AUTHORITY_PENDING;
        }
      });
    });
    /* 7e) EA + kế hoạch công việc (lỗ 1): EA chỉ giữ khi kế hoạch/hợp
       đồng thật, đúng phạm vi, người cấp đúng thẩm quyền và điều kiện
       cấp tại thời điểm issuedAt kiểm chứng lại được bằng chính
       authorizeExecution trên bản sao (tổ đội/giám sát năng lực/thiết
       bị/CC bằng chứng/SWMS hai khóa/gate G4/nghĩa vụ WORK_START).
       Suy giảm SAU khi cấp (Stop Work mở, CC đổi trạng thái) không xóa
       EA lịch sử — các cổng eligibility/Stop Work xử lý hiện trạng.
       EA ma/thiếu điều kiện bị loại + repair; kế hoạch tự phong trạng
       thái đã cho phép mà không có EA hợp lệ bị hạ về Đã lên kế hoạch. */
    var validEaByWp = {}, seenEaId = {};
    st.executionAuthorizations = st.executionAuthorizations.filter(function (ea) {
      function dropEa(why) {
        repairs.push('EA ' + ((ea && ea.id) || '(thiếu mã)') + ': loại khi nạp file — ' + why + '.');
        return false;
      }
      if (!ea || typeof ea !== 'object' || !ea.id) return dropEa('bản ghi EA hỏng/thiếu mã');
      if (seenEaId[ea.id]) return dropEa('trùng mã EA');
      seenEaId[ea.id] = true;
      var wp = (st.workPlans || []).find(function (w) { return w.id === ea.workPlanId; });
      if (!wp) return dropEa('kế hoạch công việc ' + (ea.workPlanId || '(thiếu)') + ' không tồn tại (EA ma)');
      if (validEaByWp[wp.id]) return dropEa('kế hoạch ' + wp.id + ' đã có EA hợp lệ khác');
      if (ea.contractId !== wp.contractId || !contractIds[ea.contractId])
        return dropEa('hợp đồng EA (' + (ea.contractId || '(thiếu)') + ') không khớp kế hoạch/hợp đồng thật');
      if (ea.status !== 'Đã cho phép bắt đầu')
        return dropEa('trạng thái EA "' + (ea.status || '(thiếu)') + '" không phải trạng thái cấp chuẩn');
      if (ea.gateCode && ea.gateCode !== 'G4') return dropEa('gateCode EA không phải G4');
      if (ea.scope && wp.scope && ea.scope !== wp.scope)
        return dropEa('phạm vi EA không khớp phạm vi kế hoạch công việc');
      if (['A1','A2','A4'].indexOf(ea.issuedBy) < 0)
        return dropEa('người cấp EA "' + (ea.issuedBy || '(thiếu)') + '" ngoài thẩm quyền A1/A2/A4');
      var issuedMs = ea.issuedAt ? new Date(ea.issuedAt).getTime() : NaN;
      if (isNaN(issuedMs) || issuedMs > Date.now() + 5 * 60000)
        return dropEa('thời điểm cấp EA không hợp lệ/ở tương lai');
      var cloneSt = clone(st);
      var cloneWp = cloneSt.workPlans.find(function (w) { return w.id === wp.id; });
      cloneWp.status = 'Đã lên kế hoạch'; cloneWp.executionAuthorizationId = '';
      cloneSt.executionAuthorizations = [];
      cloneSt.currentRole = ea.issuedBy;
      cloneSt.stopWorks = []; /* Stop Work mở sau khi cấp không xóa EA lịch sử */
      var cloneContract = cloneSt.contracts.find(function (c) { return c.id === wp.contractId; });
      if (cloneContract) {
        if (cloneContract.lifecycleState === 'Đang thi công') cloneContract.lifecycleState = 'Đang huy động';
        cloneContract.incidentHold = null;
      }
      cloneSt.criticalControls.forEach(function (cc) {
        if (cc.contractId === wp.contractId
            && evidenceStructured(cc.verificationEvidenceRef || cc.evidenceRef || cc.evidence || ''))
          cc.status = 'Có hiệu lực'; /* suy giảm sau cấp xử lý ở cổng hiện trạng */
      });
      var reval = authorizeExecution(cloneSt, wp.id, { actor: ea.issuedBy, now: ea.issuedAt });
      if (!reval.ok)
        return dropEa('điều kiện cấp không kiểm chứng được tại thời điểm cấp: '
          + (reval.reasons || [reval.error || '']).slice(0, 3).join('; '));
      validEaByWp[wp.id] = ea;
      return true;
    });
    st.workPlans.forEach(function (wp) {
      if (!wp || typeof wp !== 'object') return;
      var ea = validEaByWp[wp.id];
      if (ea) {
        if (wp.executionAuthorizationId !== ea.id
            || !/da cho phep bat dau|dang thuc hien/.test(norm(wp.status || ''))) {
          repairs.push('Kế hoạch ' + wp.id + ': đồng bộ trạng thái Đã cho phép bắt đầu theo EA hợp lệ ' + ea.id + '.');
          wp.executionAuthorizationId = ea.id; wp.status = 'Đã cho phép bắt đầu';
        }
      } else if (wp.executionAuthorizationId
          || /da cho phep bat dau|dang thuc hien/.test(norm(wp.status || ''))) {
        repairs.push('Kế hoạch ' + wp.id + ': hạ trạng thái "' + (wp.status || '')
          + '" tự phong về Đã lên kế hoạch (không có EA hợp lệ).');
        wp.executionAuthorizationId = ''; wp.status = 'Đã lên kế hoạch';
      }
    });
    /* Phase 1.2 P0-2: tính lại hiệu lực hiện tại EA/PTW sau chuẩn hoá —
       quyết định lịch sử giữ nguyên, mất điều kiện thì currentValidity
       false + cảnh báo P1 (không tự đình chỉ chính thức). */
    try { refreshOperationalEligibility(st, {}); } catch (e) { /* không chặn nạp file */ }
    return { state: st, repairs: repairs };
  }
  function restoreBackup(obj) {
    var v = validateBackup(obj);
    if (!v.ok) return v;
    var st = clone(obj.state);
    /* Chuẩn hoá như mọi đường nạp file: dựng lại catalogue 127 mục + hạ trạng thái
       tự phong — backup chế tác checksum hợp lệ cũng không qua được gate (R07). */
    var normRes = normalizeWorkspaceState(st);
    log(st, 'workspace-restored', 'Khôi phục từ backup ' + (obj.exportedAt || '') + ' (' + v.counts.contractors + ' nhà thầu, ' + v.counts.contracts + ' hợp đồng, ' + v.counts.attachments + ' đính kèm).'
      + (normRes.repairs.length ? ' Chuẩn hoá khi nạp sửa ' + normRes.repairs.length + ' mục: '
        + normRes.repairs.slice(0, 10).join(' | ') + (normRes.repairs.length > 10 ? ' | …' : '') : ''));
    return { ok: true, state: st, attachments: clone(obj.attachments), counts: v.counts, repairs: normRes.repairs };
  }
  function detectLegacy(raw) {
    if (!raw) return null;
    try {
      var o = JSON.parse(raw);
      if (o && o.version === 'ccc-demo-v1') return { version: o.version,
        contractors: (o.contractors || []).length, contracts: (o.contracts || []).length,
        workers: (o.workers || []).length, snapshotDatetime: o.snapshotDatetime || '' };
    } catch (e) { return { corrupt: true }; }
    return null;
  }
  function searchWorkspace(st, q) {
    var nq = norm(q); if (!nq) return [];
    var out = [];
    st.contractors.forEach(function (c) { if (norm(c.id + ' ' + c.name).indexOf(nq) >= 0) out.push({ type: 'Nhà thầu', id: c.id, label: c.id + ' — ' + c.name, route: 'ws-contractors' }); });
    st.contracts.forEach(function (c) { if (norm(c.id + ' ' + (c.package || '') + ' ' + c.scope).indexOf(nq) >= 0) out.push({ type: 'Hợp đồng', id: c.id, label: c.id + ' — ' + contractorName(st, c.contractorId), route: 'ws-register' }); });
    st.documents.forEach(function (d) { if (norm(d.id + ' ' + d.title + ' ' + d.catalogueCode).indexOf(nq) >= 0) out.push({ type: 'Hồ sơ', id: d.id, label: d.id + ' — ' + d.title + ' (' + d.status + ')', route: 'ws-register' }); });
    st.requirements.forEach(function (r) { if (norm(r.catalogueCode + ' ' + r.title).indexOf(nq) >= 0) out.push({ type: 'Yêu cầu hồ sơ', id: r.id, label: r.catalogueCode + ' — ' + r.title + ' · ' + r.contractId, route: 'ws-register' }); });
    return out.slice(0, 100);
  }

  /* ============ TIỀN KIỂM TRƯỚC HỢP ĐỒNG + HUY ĐỘNG BỐN CẤP ============
     Subject của yêu cầu hồ sơ: contract | participation | worker | equipment | work.
     Một yêu cầu phát sinh cho nhiều đối tượng; bằng chứng bao phủ nhiều đối tượng
     chỉ khi phạm vi bao phủ được xác minh (coveredSubjectIds trên hồ sơ). */
  function addParticipation(st, data) {
    var _g = assertActor(st, data || {}, ACTION_ROLES['participation.create'], 'đăng ký nhà thầu dự thầu'); if (_g) return _g;
    data = data || {};
    var pkg = find(st.packages, data.packageId);
    if (!pkg) return { ok: false, error: 'Không tìm thấy gói thầu ' + data.packageId + ' — tạo gói thầu trước.' };
    var contractor = find(st.contractors, data.contractorId);
    if (!contractor) return { ok: false, error: 'Không tìm thấy pháp nhân ' + data.contractorId };
    if (contractor.archived) return { ok: false, error: 'Pháp nhân đã lưu trữ.' };
    if ((st.participations || []).some(function (x) {
      return x.packageId === pkg.id && x.contractorId === contractor.id && x.status !== 'Đã rút';
    })) return { ok: false, error: contractor.id + ' đã dự thầu gói ' + pkg.id + ' (trùng tham dự).' };
    if (!Array.isArray(st.participations)) st.participations = [];
    var profile = normalizeProfile(data.profile || pkg.profile || {});
    var part = { id: (data.code || '').trim() || uid('PART'), packageId: pkg.id,
      contractorId: contractor.id, status: 'Đang dự thầu — tiền kiểm', profile: profile,
      applicableCodes: applicableCatalogue(profile, 'G2').map(function (c) { return c.code; }),
      awardAssessment: null, contractId: '', createdAt: new Date().toISOString(), history: [] };
    st.participations.push(part);
    ['G0','G1','G2'].forEach(function (g) {
      st.gates.push({ id: uid('GATE'), contractId: '', participationId: part.id, packageId: pkg.id,
        contractorId: contractor.id, gateCode: g, type: GATE_NAMES[g], scope: pkg.scope || '',
        version: 1, status: 'Chưa đủ điều kiện', validFrom: '', validUntil: '', reassessmentDue: '', history: [] });
    });
    var reqs = instantiateCatalogueFor(st,
      { subjectType: 'participation', subjectId: part.id, packageId: pkg.id,
        participationId: part.id, contractorId: contractor.id }, profile, 'G2');
    st.prequalifications.push({ id: uid('PQ'), contractorId: contractor.id, contractId: '',
      participationId: part.id, packageId: pkg.id, status: 'Chưa đánh giá', score: null,
      validUntil: '', criteriaNote: 'Tiền kiểm trước hợp đồng — chưa đánh giá.' });
    log(st, 'participation-created', contractor.id + ' dự thầu gói ' + pkg.id + ' — '
      + reqs.length + ' yêu cầu hồ sơ G0–G2 theo phạm vi đã khai.');
    return { ok: true, participation: part, requirements: reqs.length,
      nextSteps: ['Nộp hồ sơ năng lực G0–G1', 'Đánh giá tiền kiểm', 'Đánh giá trao thầu G2', 'Trao thầu → tạo hợp đồng, hồ sơ đã xác minh chuyển sang hợp đồng'] };
  }
  function subjectGateEvaluation(st, subjectType, subjectId, gate, now) {
    gate = gate || 'G1';
    if (GATES.indexOf(gate) < 0)
      return { ready: false, blockers: [{ code: '—', reason: 'Cổng không hợp lệ: ' + gate }], warnings: [], satisfied: [] };
    var gi = GATES.indexOf(gate), blockers = [], warnings = [], satisfied = [];
    subjectRequirements(st, subjectType, subjectId).forEach(function (r0) {
      var r = effectiveRequirement(r0);
      if (!r.enabled && !isHardRequirement(r)) return;
      if (GATES.indexOf(r.gate) > gi) return;
      var s = requirementStatus(st, r, now);
      var item = { requirementId: r.id, code: r.catalogueCode, title: r.title, gate: r.gate,
        obligation: r.obligation, hardGate: !!r.hardGate, state: s.state, label: s.label,
        reason: r.catalogueCode + ' · ' + r.title + ' — ' + s.label };
      if (s.satisfied) satisfied.push(item);
      else if (r.obligation === 'proposed') warnings.push(item);
      else blockers.push(item);
    });
    return { subjectType: subjectType, subjectId: subjectId, gate: gate,
      blockers: blockers, warnings: warnings, satisfied: satisfied, ready: blockers.length === 0 };
  }
  function evaluateParticipationPrequalification(st, participationId, verdict, opts) {
    opts = opts || {};
    var _g = assertActor(st, opts, ['A1','A2','A6'], 'kết luận tiền kiểm'); if (_g) return _g;
    if (PREQUAL_STATUSES.indexOf(verdict) < 0)
      return { ok: false, error: 'Kết luận tiền kiểm phải theo danh mục chuẩn (' + PREQUAL_STATUSES.join(' · ') + ').' };
    var part = find(st.participations || [], participationId);
    if (!part) return { ok: false, error: 'Không tìm thấy tham dự thầu ' + participationId };
    var pq = st.prequalifications.find(function (x) { return x.participationId === part.id; });
    if (!pq) return { ok: false, error: 'Không có bản tiền kiểm cho tham dự ' + part.id };
    if (opts.score != null && opts.score !== '' && validPrequalScore(opts.score) === null)
      return { ok: false, error: 'Điểm tiền kiểm phải là số 0–100.' };
    var ev = subjectGateEvaluation(st, 'participation', part.id, 'G1', opts.now);
    if ((verdict === 'Đạt' || verdict === 'Đạt có điều kiện (HSEIP)') && !ev.ready)
      return { ok: false, blocked: true, error: 'Chưa thể kết luận tiền kiểm ' + verdict + ': hồ sơ G0–G1 bắt buộc chưa đạt.',
        reasons: ev.blockers.map(function (b) { return b.reason; }) };
    pq.status = verdict;
    pq.score = opts.score != null && opts.score !== '' ? validPrequalScore(opts.score) : pq.score;
    pq.validUntil = opts.validUntil || pq.validUntil;
    pq.assessedBy = st.currentRole; pq.assessedDate = today(opts.now);
    pq.criteriaNote = opts.note || pq.criteriaNote;
    log(st, 'prequalification', 'Tham dự ' + part.id + ' (' + part.contractorId + ') → ' + verdict);
    return { ok: true, prequalification: pq, evaluation: ev };
  }
  function awardParticipation(st, participationId, data) {
    data = data || {};
    var _g = assertActor(st, data, ['A1','A2','contract-authority','GĐDA'], 'trao thầu'); if (_g) return _g;
    var part = find(st.participations || [], participationId);
    if (!part) return { ok: false, error: 'Không tìm thấy tham dự thầu ' + participationId };
    if (part.contractId) return { ok: false, error: 'Tham dự ' + part.id + ' đã trao thầu thành hợp đồng ' + part.contractId + '.' };
    var pq = st.prequalifications.find(function (x) { return x.participationId === part.id; });
    var pqStatus = pq ? pq.status : 'Chưa đánh giá';
    if (pqStatus !== 'Đạt' && pqStatus !== 'Đạt có điều kiện (HSEIP)' && data.overrideAward !== true)
      return { ok: false, blocked: true, error: 'Chưa thể trao thầu: tiền kiểm đang "' + pqStatus
        + '". Hoàn thành tiền kiểm Đạt/Đạt có điều kiện (HSEIP) trước, hoặc ghi quyết định trao thầu ngoại lệ có thẩm quyền.' };
    var pkg = find(st.packages, part.packageId) || {};
    var res = addContract(st, Object.assign({}, data, {
      contractorId: part.contractorId, packageId: part.packageId,
      profile: data.profile || part.profile, zone: data.zone || pkg.zone,
      mode: data.mode || pkg.mode, scope: data.scope || pkg.scope,
      name: data.name || pkg.name, plannedWorkers: data.plannedWorkers || pkg.plannedWorkers,
      plannedEquipment: data.plannedEquipment || pkg.plannedEquipment }));
    if (!res.ok) return res;
    var contract = res.contract;
    /* Chuyển hồ sơ/kết quả đã xác minh sang hợp đồng: giữ nguyên ID requirement/
       document/version/history/attachment; requirement participation đổi subject
       sang contract, bản catalogue trùng ở hợp đồng bị gỡ để không nhân đôi. */
    var transferred = 0;
    subjectRequirements(st, 'participation', part.id).slice().forEach(function (r) {
      var dup = st.requirements.find(function (x) {
        return x.contractId === contract.id && x.subjectType === 'contract'
          && x.catalogueCode === r.catalogueCode && x.id !== r.id;
      });
      if (dup) {
        st.requirements.splice(st.requirements.indexOf(dup), 1);
        st.documents.forEach(function (d) { if (d.requirementId === dup.id) d.requirementId = r.id; });
      }
      r.subjectType = 'contract'; r.subjectId = contract.id; r.contractId = contract.id;
      r.history = r.history || [];
      r.history.push({ at: new Date().toISOString(), action: 'transferred-on-award',
        detail: 'Chuyển từ tham dự ' + part.id + ' sang hợp đồng ' + contract.id + ' khi trao thầu — giữ nguyên lịch sử/phiên bản.' });
      st.documents.forEach(function (d) {
        if (d.requirementId === r.id) { d.contractId = contract.id; d.subjectType = 'contract'; d.subjectId = contract.id; }
      });
      transferred++;
    });
    if (pq) { pq.contractId = contract.id; }
    var pqDup = st.prequalifications.find(function (x) {
      return x.contractId === contract.id && x !== pq && !x.participationId;
    });
    if (pqDup && pq) st.prequalifications.splice(st.prequalifications.indexOf(pqDup), 1);
    part.status = 'Đã trao thầu'; part.contractId = contract.id;
    part.awardAssessment = { by: st.currentRole, at: new Date().toISOString(),
      prequalStatus: pqStatus, note: data.awardNote || '' };
    part.history.push({ at: part.awardAssessment.at, action: 'awarded', detail: 'Hợp đồng ' + contract.id });
    if (pkg.id) { var p2 = find(st.packages, pkg.id); if (p2) p2.status = 'Đã trao thầu'; }
    log(st, 'participation-awarded', part.id + ' → hợp đồng ' + contract.id + ' (' + transferred
      + ' yêu cầu hồ sơ tiền kiểm chuyển sang, giữ nguyên lịch sử).');
    return { ok: true, contract: contract, participation: part, transferredRequirements: transferred };
  }

  /* ===== Checklist bốn cấp: lao động / thiết bị / công việc =====
     obligation: law | contract | project. LAW ghi nguồn cần xác minh hiệu lực;
     không khẳng định điều khoản chưa kiểm chứng. */
  var WORKER_BASE_ITEMS = [
    ['MOB-W-ID','Thẻ ID / kiểm soát ra vào','contract',true,'G3','Thẻ đã cấp, đúng người'],
    ['MOB-W-IND','Induction dự án + Life-Saving Rules','contract',true,'G3','Chứng nhận induction còn hiệu lực'],
    ['MOB-W-ATVSLD','Huấn luyện ATVSLĐ theo nhóm đối tượng (NĐ 44 — xác minh nhóm/hiệu lực)','law',true,'G3','Chứng nhận huấn luyện, số hiệu, hết hạn'],
    ['MOB-W-HEALTH','Khám sức khỏe / xác nhận đủ sức khỏe làm việc','law',true,'G3','Giấy khám sức khỏe còn hiệu lực, kết luận phù hợp'],
    ['MOB-W-INS','Bảo hiểm tai nạn lao động + bảo hiểm người lao động thi công (theo nghĩa vụ áp dụng — xác minh)','contract',true,'G3','Danh sách bảo hiểm có tên người, thời hạn bao phủ'],
    ['MOB-W-PPE','Cấp phát PPE theo công việc','contract',true,'G3','Biên bản cấp phát PPE'],
    ['MOB-W-LABOR','Quan hệ lao động / BHXH (xác nhận tổng hợp)','law',false,'G3','Xác nhận của nhà thầu, không lưu giấy tờ gốc mặc định']
  ];
  var WORKER_ROLE_ITEMS = [
    [/han|weld/, [['MOB-W-WELD','Chứng chỉ nghề hàn + phạm vi quy trình hàn','law',true,'G4','Chứng chỉ hàn, phạm vi, hết hạn']]],
    [/dien|electric/, [['MOB-W-ELEC','Chứng chỉ an toàn điện / bậc thợ điện','law',true,'G4','Chứng chỉ điện, bậc, hết hạn']]],
    [/nang|crane|rigg|lifting/, [['MOB-W-RIG','Chứng chỉ nâng hạ / tín hiệu viên / móc cáp','law',true,'G4','Chứng chỉ nâng hạ còn hiệu lực']]],
    [/lai|driver|xe|may xuc|may dao|operator|van hanh/, [['MOB-W-DRIVE','Giấy phép lái xe / chứng chỉ vận hành máy','law',true,'G4','GPLX/chứng chỉ vận hành đúng hạng, hết hạn']]],
    [/cao|height|scaffold|gian giao/, [['MOB-W-HEIGHT','Đào tạo làm việc trên cao + sức khỏe phù hợp','contract',true,'G4','Chứng nhận đào tạo trên cao + khám phù hợp']]],
    [/kin|confined/, [['MOB-W-CS','Đào tạo không gian hạn chế + vai trò entrant/attendant','contract',true,'G4','Chứng nhận không gian hạn chế']]],
    [/hse|an toan|safety/, [['MOB-W-HSE','Chứng chỉ chuyên môn HSE theo vị trí','contract',true,'G3','Chứng chỉ HSE/CV nhân sự chủ chốt']]],
    [/y te|so cuu|medic|first aid/, [['MOB-W-FA','Chứng nhận sơ cấp cứu','contract',true,'G3','Chứng nhận sơ cứu còn hiệu lực']]],
    [/pccc|ung cuu|fire|rescue/, [['MOB-W-FIRE','Huấn luyện PCCC/ứng cứu theo diện áp dụng','contract',true,'G3','Chứng nhận huấn luyện PCCC/ứng cứu']]],
    [/an ninh|security|bao ve/, [['MOB-W-SEC','Hồ sơ an ninh / chứng chỉ nghiệp vụ bảo vệ (nếu áp dụng)','contract',false,'G3','Hồ sơ an ninh theo yêu cầu dự án']]],
    [/giam sat|supervisor|quan ly|manager/, [['MOB-W-SUP','Quyết định bổ nhiệm + CV giám sát/quản lý','contract',true,'G3','Quyết định bổ nhiệm, CV, kinh nghiệm']]]
  ];
  var EQUIPMENT_BASE_ITEMS = [
    ['MOB-E-REG','Đăng ký thiết bị + hồ sơ nguồn gốc','contract',true,'G3','Danh mục thiết bị, serial/biển số'],
    ['MOB-E-INSP','Kiểm tra nội bộ trước huy động + pre-start check','contract',true,'G3','Biên bản kiểm tra đạt'],
    ['MOB-E-MAINT','Hồ sơ bảo trì/bảo dưỡng','contract',false,'G3','Sổ bảo trì cập nhật'],
    ['MOB-E-INS','Bảo hiểm thiết bị/xe cơ giới (nếu áp dụng)','contract',false,'G3','Giấy chứng nhận bảo hiểm còn hiệu lực']
  ];
  var EQUIPMENT_TYPE_ITEMS = [
    [/can truc|crane|nang/, [['MOB-E-LIFT','Kiểm định thiết bị nâng (pháp định)','law',true,'G3','Giấy chứng nhận kiểm định, hết hạn'],
      ['MOB-E-RIGGEAR','Kiểm tra cáp/dây/chằng buộc nâng','contract',true,'G4','Thẻ kiểm tra phụ kiện nâng']]],
    [/xe nang|forklift/, [['MOB-E-FORK','Kiểm định xe nâng (pháp định nếu thuộc diện)','law',true,'G3','Chứng nhận kiểm định xe nâng']]],
    [/ap luc|pressure|binh/, [['MOB-E-PRESS','Kiểm định thiết bị áp lực (pháp định)','law',true,'G3','Chứng nhận kiểm định áp lực']]],
    [/gian giao|scaffold/, [['MOB-E-SCAF','Nghiệm thu giàn giáo + thẻ Scafftag','contract',true,'G4','Biên bản nghiệm thu, thẻ còn hiệu lực']]],
    [/do khi|gas|hieu chuan|calibrat/, [['MOB-E-CAL','Hiệu chuẩn thiết bị đo','contract',true,'G4','Chứng nhận hiệu chuẩn, hết hạn']]],
    [/xe|truck|may xuc|may dao|generator|may phat/, [['MOB-E-VEH','Đăng kiểm/bảo hiểm phương tiện (nếu áp dụng)','law',true,'G3','Đăng kiểm + bảo hiểm TNDS còn hiệu lực']]],
    [/dien|electric|han|weld/, [['MOB-E-ELEC','Kiểm tra an toàn điện thiết bị','contract',true,'G4','Biên bản kiểm tra điện, thẻ kiểm tra']]],
    [/sling|shackle|phu kien nang|day cap|moc cau/, [['MOB-E-ACC','Kiểm tra phụ kiện nâng + tải trọng cho phép','contract',true,'G4','Thẻ kiểm tra phụ kiện, WLL']]],
    [/may mai|dung cu dien|cartridge/, [['MOB-E-TOOL','Kiểm tra dụng cụ điện cầm tay + bảo vệ','contract',true,'G4','Thẻ kiểm tra dụng cụ']]],
    [/tau|thuyen|watercraft|phuong tien thuy/, [['MOB-E-BOAT','Đăng kiểm phương tiện thủy + trang bị cứu sinh','law',true,'G3','Đăng kiểm còn hiệu lực, danh mục cứu sinh']]]
  ];
  function templateItems(base, roleMap, keyText) {
    var items = base.slice();
    var n = norm(keyText || '');
    roleMap.forEach(function (pair) { if (pair[0].test(n)) items = items.concat(pair[1]); });
    var seen = {};
    return items.filter(function (it) { if (seen[it[0]]) return false; seen[it[0]] = true; return true; });
  }
  function generateSubjectChecklist(st, subjectType, subject, items) {
    /* Sinh yêu cầu huy động là ghi dữ liệu: GUEST/SEC/GĐDA/contract-authority
       không sinh được (đường nội bộ từ addOperational đã qua OPS_ROLES). */
    if (['GUEST','SEC','GĐDA','contract-authority'].indexOf(st.currentRole) >= 0) return [];
    var created = [];
    var subjectReqs = subjectRequirements(st, subjectType, subject.id);
    items.forEach(function (it) {
      var exists = subjectReqs.some(function (r) { return r.catalogueCode === it[0]; });
      if (exists) return;
      var r = { id: uid('REQ'), contractId: subject.contractId || '', contractorId: subject.contractorId || '',
        subjectType: subjectType, subjectId: subject.id, catalogueCode: it[0],
        group: subjectType === 'worker' ? 'workforce' : subjectType === 'equipment' ? 'equipment' : 'method',
        title: it[1], source: it[2] === 'law'
          ? 'Pháp luật VN hiện hành — xác minh văn bản/hiệu lực/đối tượng áp dụng trước khi áp dụng'
          : 'Nghĩa vụ hợp đồng/quy trình dự án — đối chiếu điều khoản đã ký',
        scope: subjectType + ' ' + subject.id, gate: it[4], contractorTypes: 'conditional',
        obligation: it[2] === 'project' ? 'proposed' : it[2], reviewer: subjectType === 'worker' ? 'A9' : 'B-khu vực',
        checkerRoles: subjectType === 'worker' ? ['A9','A8'] : subjectType === 'equipment' ? ['B1','B2','B3'] : ['A6','A4','B1','B2','B3'],
        dueRule: 'Trước huy động/công việc', approvalStatus: it[2] === 'law'
          ? 'Bắt buộc theo pháp luật — xác minh văn bản/hiệu lực trước khi áp dụng'
          : 'Bắt buộc theo hợp đồng/quy trình dự án — đối chiếu điều khoản đã ký',
        rItem: '', hardGate: !!it[3], enabled: true, enabledNote: '', dueDate: '', custom: true,
        mandatory: !!it[3], evidence: it[5] || '',
        history: [{ at: new Date().toISOString(), action: 'generated-mobilization',
          detail: 'Tự sinh theo chức danh/loại thiết bị/công việc.' }] };
      st.requirements.push(r); created.push(r);
    });
    return created;
  }
  function generateWorkerRequirements(st, worker) {
    return generateSubjectChecklist(st, 'worker', worker,
      templateItems(WORKER_BASE_ITEMS, WORKER_ROLE_ITEMS,
        [worker.role, worker.workType, worker.position].join(' ')));
  }
  function generateEquipmentRequirements(st, equipment) {
    return generateSubjectChecklist(st, 'equipment', equipment,
      templateItems(EQUIPMENT_BASE_ITEMS, EQUIPMENT_TYPE_ITEMS,
        [equipment.type, equipment.equipmentType, equipment.name].join(' ')));
  }
  function generateWorkRequirements(st, workPlan) {
    return generateSubjectChecklist(st, 'work', workPlan, [
      ['MOB-J-SWMS','SWMS đã phê duyệt cho công việc','contract',true,'G4','SWMS đúng phạm vi/khu vực'],
      ['MOB-J-JSA','JSA đã rà soát cho công việc','contract',true,'G4','JSA có chữ ký rà soát'],
      ['MOB-J-CREW','Danh sách tổ đội + người giám sát công việc','contract',true,'G4','Danh sách tổ đội đủ điều kiện'],
      ['MOB-J-CC','Kiểm soát trọng yếu của công việc đã xác minh','contract',true,'G4','Bằng chứng xác minh CC']
    ]);
  }
  function subjectCompliance(st, subjectType, subject, now) {
    var reqs = subjectRequirements(st, subjectType, subject.id)
      .filter(function (r) { return r.enabled || isHardRequirement(r); });
    var items = reqs.map(function (r0) {
      var r = effectiveRequirement(r0); var s = requirementStatus(st, r, now);
      return { requirementId: r.id, code: r.catalogueCode, title: r.title,
        obligation: r.obligation, mandatory: r.mandatory !== false && r.obligation !== 'proposed',
        state: s.state, label: s.label, satisfied: !!s.satisfied, doc: s.doc };
    });
    var missing = items.filter(function (i) { return i.mandatory && !i.satisfied; });
    return { subjectType: subjectType, subjectId: subject.id, items: items,
      missing: missing, eligible: missing.length === 0 && items.length > 0,
      hasChecklist: items.length > 0 };
  }
  function workerCompliance(st, worker, now) {
    var base = subjectCompliance(st, 'worker', worker, now);
    var contract = find(st.contracts, worker.contractId);
    var insured = worker.insuranceCovered === true
      || (contract && (contract.insuranceCoveredWorkerIds || []).indexOf(worker.id) >= 0);
    var extra = [];
    if (!workerInducted(worker, now))
      extra.push({ code: 'MOB-W-IND-DATA', title: 'Induction (dữ liệu lao động)', mandatory: true,
        state: 'missing', label: 'Chưa xác nhận induction', satisfied: false });
    if (!insured)
      extra.push({ code: 'MOB-W-INS-DATA', title: 'Bảo hiểm bao phủ người lao động', mandatory: true,
        state: 'missing', label: 'Chưa đối chiếu được bảo hiểm bao phủ người này', satisfied: false });
    if (worker.healthExpiry && worker.healthExpiry < today(now))
      extra.push({ code: 'MOB-W-HEALTH-DATA', title: 'Sức khỏe làm việc', mandatory: true,
        state: 'expired', label: 'Khám sức khỏe hết hạn ' + worker.healthExpiry, satisfied: false });
    if (worker.certExpiry && worker.certExpiry < today(now))
      extra.push({ code: 'MOB-W-CERT-DATA', title: 'Chứng chỉ nghề', mandatory: true,
        state: 'expired', label: 'Chứng chỉ hết hạn ' + worker.certExpiry, satisfied: false });
    var seenCodes = {};
    base.items.forEach(function (i) { seenCodes[i.code] = i.satisfied; });
    extra = extra.filter(function (e) {
      var map = { 'MOB-W-IND-DATA': 'MOB-W-IND', 'MOB-W-INS-DATA': 'MOB-W-INS',
        'MOB-W-HEALTH-DATA': 'MOB-W-HEALTH' };
      /* Không liệt kê trùng: yêu cầu tương ứng đã nằm trong checklist thì
         mục dữ liệu suy ra chỉ bổ sung khi yêu cầu đó đã đạt mà dữ liệu gốc
         vẫn thiếu (hai nguồn lệch nhau cần xử lý). */
      return !(map[e.code] in seenCodes) || seenCodes[map[e.code]];
    });
    base.items = base.items.concat(extra);
    base.missing = base.items.filter(function (i) { return i.mandatory && !i.satisfied; });
    base.eligible = base.hasChecklist && base.missing.length === 0 && isWorkerActive(worker);
    base.insured = insured;
    return base;
  }
  function equipmentCompliance(st, equipment, now) {
    var base = subjectCompliance(st, 'equipment', equipment, now);
    /* QA-N2: hạn kiểm định/hiệu chuẩn EPC tự khai khi tạo chỉ là khai báo chờ
       xác minh — chưa xác minh kèm bằng chứng thì thiết bị chưa đủ điều kiện
       dù checklist hồ sơ đã đạt. */
    if (equipment.inspectionVerificationStatus === 'pending') {
      base.items.push({ code: 'MOB-E-INSP-PENDING', title: 'Xác minh kiểm định/hiệu chuẩn thiết bị',
        mandatory: true, state: 'pending-verification',
        label: 'Chờ B-khu vực/A1/A2 xác minh kiểm định kèm bằng chứng'
          + (equipment.claimedInspectionExpiry
            ? ' (hạn khai báo ' + equipment.claimedInspectionExpiry + ' chưa có hiệu lực)' : ''),
        satisfied: false });
      base.missing = base.items.filter(function (i) { return i.mandatory && !i.satisfied; });
    }
    /* Phase 1.2: hạn kiểm định trên bản ghi thiết bị đã qua thì không
       đạt dù checklist hồ sơ còn Đạt — ngày kiểm định là điều kiện
       hiệu lực hiện tại, không chỉ là hồ sơ lịch sử. */
    if (equipment.inspectionExpiry && equipment.inspectionExpiry < today(now)
        && !base.items.some(function (i) {
          return /kiem dinh/i.test(norm(i.title)) && !i.satisfied; })) {
      base.items.push({ code: 'MOB-E-INSP-DATA', title: 'Kiểm định thiết bị', mandatory: true,
        state: 'expired', label: 'Hết hạn kiểm định ' + equipment.inspectionExpiry, satisfied: false });
      base.missing = base.items.filter(function (i) { return i.mandatory && !i.satisfied; });
    }
    base.eligible = base.hasChecklist && base.missing.length === 0;
    return base;
  }
  function confirmMobilizationScope(st, contractId, data) {
    data = data || {};
    var _g = assertActor(st, data, ['A1','A2','A6','A10'], 'xác nhận phạm vi huy động'); if (_g) return _g;
    var c = find(st.contracts, contractId);
    if (!c) return { ok: false, error: 'Không tìm thấy hợp đồng ' + contractId };
    if (data.scope !== undefined) c.scopeConfirmed = data.scope === true;
    if (data.workforce !== undefined) c.workforceListConfirmed = data.workforce === true;
    if (data.equipment !== undefined) c.equipmentListConfirmed = data.equipment === true;
    c.mobilizationScopeConfirmedBy = st.currentRole;
    c.mobilizationScopeConfirmedAt = new Date().toISOString();
    log(st, 'mobilization-scope', contractId + ': phạm vi=' + !!c.scopeConfirmed
      + ' nhân sự=' + !!c.workforceListConfirmed + ' thiết bị=' + !!c.equipmentListConfirmed);
    return { ok: true, contract: c };
  }
  function mobilizationSummary(st, contractId, now) {
    var c = find(st.contracts, contractId);
    var counts = { applicable: 0, submitted: 0, verified: 0, missing: 0, rejected: 0,
      notYetEffective: 0, expired: 0, expiring: 0 };
    var gaps = [];
    function tally(items, subjectLabel) {
      items.forEach(function (i) {
        counts.applicable++;
        if (i.satisfied) counts.verified++;
        else if (i.state === 'missing' || i.state === 'overdue') counts.missing++;
        else if (i.state === 'rejected' || i.state === 'revision' || i.state === 'invalid-acceptance') counts.rejected++;
        else if (i.state === 'not-yet-effective') counts.notYetEffective++;
        else if (i.state === 'expired') counts.expired++;
        else counts.submitted++;
        if (i.state === 'expiring') counts.expiring++;
        if (!i.satisfied) gaps.push({ subject: subjectLabel, code: i.code, title: i.title,
          obligation: i.obligation, state: i.state, label: i.label, mandatory: i.mandatory });
      });
    }
    contractRequirements(st, contractId).filter(function (r) { return r.enabled || isHardRequirement(r); })
      .forEach(function (r0) {
        var r = effectiveRequirement(r0); var s = requirementStatus(st, r, now);
        tally([{ code: r.catalogueCode, title: r.title, obligation: r.obligation,
          mandatory: r.obligation !== 'proposed', state: s.state, label: s.label, satisfied: !!s.satisfied }],
          'Hợp đồng ' + contractId);
      });
    var workers = (st.workers || []).filter(function (w) { return w.contractId === contractId && isWorkerActive(w); });
    var equipment = (st.equipment || []).filter(function (e) { return e.contractId === contractId; });
    var workerRows = workers.map(function (w) {
      var comp = workerCompliance(st, w, now); tally(comp.items, 'Lao động ' + w.id);
      return { worker: w, compliance: comp };
    });
    var equipmentRows = equipment.map(function (e) {
      var comp = equipmentCompliance(st, e, now); tally(comp.items, 'Thiết bị ' + e.id);
      return { equipment: e, compliance: comp };
    });
    function byBatch(rows, keyFn, eligFn) {
      var out = {};
      rows.forEach(function (r) {
        var b = keyFn(r) || 'Đợt 1';
        out[b] = out[b] || { batch: b, eligible: 0, total: 0 };
        out[b].total++; if (eligFn(r)) out[b].eligible++;
      });
      return Object.keys(out).map(function (k) { return out[k]; });
    }
    var scopeConfirmed = !!(c && c.scopeConfirmed && c.workforceListConfirmed && c.equipmentListConfirmed);
    var mandatoryGaps = gaps.filter(function (g) { return g.mandatory; });
    return { contractId: contractId, counts: counts, gaps: gaps, mandatoryGaps: mandatoryGaps,
      workers: { eligible: workerRows.filter(function (r) { return r.compliance.eligible; }).length,
        total: workers.length, planned: c ? (c.plannedWorkers || 0) : 0,
        byBatch: byBatch(workerRows, function (r) { return r.worker.mobilizationBatch || r.worker.batch; },
          function (r) { return r.compliance.eligible; }), rows: workerRows },
      equipment: { eligible: equipmentRows.filter(function (r) { return r.compliance.eligible; }).length,
        total: equipment.length, planned: c ? (c.plannedEquipment || 0) : 0,
        byBatch: byBatch(equipmentRows, function (r) { return r.equipment.mobilizationBatch || r.equipment.batch; },
          function (r) { return r.compliance.eligible; }), rows: equipmentRows },
      scopeConfirmed: scopeConfirmed,
      scopeNote: scopeConfirmed ? 'Đã xác nhận phạm vi + danh sách nhân sự/thiết bị áp dụng.'
        : 'Chưa xác nhận đủ phạm vi/danh sách nhân sự/danh sách thiết bị áp dụng — không kết luận đủ hồ sơ.',
      ready: scopeConfirmed && mandatoryGaps.length === 0
        && workerRows.every(function (r) { return r.compliance.eligible; })
        && equipmentRows.every(function (r) { return r.compliance.eligible; }) };
  }

  /* ===== Checklist kiểm tra tài liệu + đính kèm toàn vẹn ===== */
  var CHECKLIST_BY_GROUP = {
    legal: ['Đúng pháp nhân/tên gọi', 'Còn hiệu lực', 'Bản sao/chứng thực hợp lệ'],
    prequal: ['Đủ nội dung theo mẫu', 'Số liệu có bằng chứng', 'Cam kết lãnh đạo ký'],
    contract: ['Đã ký/đóng dấu', 'Đủ phụ lục HSSE', 'Đúng phạm vi hợp đồng'],
    'hsse-system': ['Đúng phạm vi dự án', 'Đã phê duyệt', 'Phân công trách nhiệm rõ'],
    'key-personnel': ['CV/chứng chỉ khớp vị trí', 'Quyết định bổ nhiệm', 'Tỉ lệ nhân sự HSE đạt'],
    workforce: ['Danh sách khớp đợt huy động', 'Đủ thông tin từng người', 'Không trùng lặp'],
    training: ['Đúng đối tượng/nhóm', 'Còn hiệu lực', 'Đơn vị đào tạo hợp lệ'],
    health: ['Kết luận đủ sức khỏe', 'Còn hiệu lực', 'Phù hợp công việc đặc thù'],
    equipment: ['Đúng serial/biển số', 'Kiểm định còn hiệu lực', 'Biên bản kiểm tra đạt'],
    method: ['Đúng phạm vi/khu vực', 'Đã phê duyệt theo Mode', 'Biện pháp kiểm soát đủ'],
    insurance: ['Bao phủ đúng đối tượng', 'Thời hạn bao phủ đủ', 'Hạn mức theo hợp đồng'],
    emergency: ['Sơ đồ liên lạc 24/7', 'Nguồn lực đã kiểm tra', 'Diễn tập theo kế hoạch'],
    environment: ['Đúng phạm vi phát sinh', 'Giấy phép/xác nhận áp dụng', 'Biện pháp kiểm soát đủ'],
    readiness: ['Finding nghiêm trọng đã đóng', 'Bridging đã ký', 'Điều kiện huy động rõ']
  };
  function checklistTemplateFor(req) {
    var items = CHECKLIST_BY_GROUP[req && req.group] || ['Đúng đối tượng/phạm vi', 'Còn hiệu lực', 'Đủ bằng chứng'];
    return items.map(function (c) { return { criterion: c, mandatory: true, result: '', comment: '' }; });
  }
  function setDocChecklist(st, docId, items, opts) {
    opts = opts || {};
    var doc = find(st.documents, docId);
    var reqCk = doc && find(st.requirements, doc.requirementId);
    var _g = assertActor(st, opts, checkerRolesFor(reqCk || { catalogueCode: doc && doc.catalogueCode }),
      'ghi checklist kiểm tra hồ sơ'); if (_g) return _g;
    if (!doc) return { ok: false, error: 'Không tìm thấy hồ sơ ' + docId };
    if (!Array.isArray(items) || !items.length)
      return { ok: false, error: 'Checklist phải có ít nhất một tiêu chí.' };
    var bad = items.filter(function (i) {
      return !String(i.criterion || '').trim()
        || ['Đạt','Không đạt','Không áp dụng',''].indexOf(i.result || '') < 0;
    });
    if (bad.length) return { ok: false, error: 'Tiêu chí checklist không hợp lệ (kết quả: Đạt/Không đạt/Không áp dụng).' };
    doc.checklist = items.map(function (i) {
      return { criterion: String(i.criterion).trim(), mandatory: i.mandatory !== false,
        result: i.result || '', comment: i.comment || '', reviewer: st.currentRole,
        at: new Date().toISOString() };
    });
    doc.history = doc.history || [];
    doc.history.push({ at: new Date().toISOString(), action: 'checklist',
      detail: doc.checklist.filter(function (i) { return i.result === 'Đạt'; }).length
        + '/' + doc.checklist.length + ' tiêu chí Đạt · Người kiểm tra: ' + st.currentRole });
    log(st, 'document-checklist', doc.id + ' checklist cập nhật bởi ' + st.currentRole);
    var validityDoc = refreshAfterMutation(st, 'documents', doc, (typeof opts !== 'undefined' && opts && opts.now) || (typeof data !== 'undefined' && data && data.now));
    return { ok: true, document: doc, validityAlerts: validityDoc.alerts };
  }
  function registerAttachment(st, meta, opts) {
    opts = opts || {};
    var _g = assertActor(st, opts, ACTION_ROLES['attachment.register'], 'đính kèm file bằng chứng'); if (_g) return _g;
    meta = meta || {};
    if (!meta.id || !meta.name) return { ok: false, error: 'Đính kèm phải có mã và tên file.' };
    if (!/^[0-9a-f]{64}$/i.test(String(meta.sha256 || '')))
      return { ok: false, error: 'Đính kèm phải có SHA-256 hợp lệ (64 ký tự hex) để kiểm tra toàn vẹn.' };
    if (!Array.isArray(st.attachments)) st.attachments = [];
    var rec = { id: meta.id, docId: meta.docId || '', name: meta.name,
      size: Number(meta.size) || 0, type: meta.type || 'application/octet-stream',
      sha256: String(meta.sha256).toLowerCase(), version: meta.version || 1,
      uploadedBy: st.currentRole, uploadedAt: new Date().toISOString(), storage: 'indexeddb' };
    var idx = st.attachments.findIndex(function (a) { return a.id === rec.id; });
    if (idx >= 0) st.attachments[idx] = rec; else st.attachments.push(rec);
    if (rec.docId) {
      var doc = find(st.documents, rec.docId);
      if (doc) {
        doc.attachmentIds = Array.isArray(doc.attachmentIds) ? doc.attachmentIds : [];
        if (doc.attachmentIds.indexOf(rec.id) < 0) doc.attachmentIds.push(rec.id);
      }
    }
    log(st, 'attachment-registered', rec.id + ' · ' + rec.name + ' · SHA-256 ' + rec.sha256.slice(0, 12) + '…');
    return { ok: true, attachment: rec };
  }
  function verifyAttachments(st, blobs) {
    var byId = {};
    (blobs || []).forEach(function (b) { if (b && b.id) byId[b.id] = b; });
    var missing = [], mismatch = [], ok = [];
    (st.attachments || []).forEach(function (a) {
      var b = byId[a.id];
      if (!b) { missing.push(a.id); return; }
      if (a.sha256 && b.sha256 && String(b.sha256).toLowerCase() !== String(a.sha256).toLowerCase())
        mismatch.push(a.id);
      else if (a.size && b.size && Number(b.size) !== Number(a.size)) mismatch.push(a.id);
      else ok.push(a.id);
    });
    var docMissing = [];
    (st.documents || []).forEach(function (d) {
      (d.attachmentIds || []).forEach(function (aid) {
        if (!(st.attachments || []).some(function (a) { return a.id === aid; }))
          docMissing.push(d.id + ':' + aid);
      });
    });
    return { ok: missing.length === 0 && mismatch.length === 0 && docMissing.length === 0,
      verified: ok, missing: missing, mismatch: mismatch, docMissing: docMissing };
  }
  function decideSuspension(st, contractId, data) {
    data = data || {};
    var _g = assertActor(st, data, ['A1','GĐDA','contract-authority'], 'quyết định đình chỉ'); if (_g) return _g;
    var c = find(st.contracts, contractId);
    if (!c) return { ok: false, error: 'Không tìm thấy hợp đồng ' + contractId };
    if (!String(data.reason || '').trim()) return { ok: false, error: 'Quyết định đình chỉ phải ghi lý do.' };
    c.suspensionDecision = { by: st.currentRole, at: new Date().toISOString(),
      scope: data.scope || 'full-suspension', reason: data.reason,
      until: data.until || '', releasedAt: '', releasedBy: '' };
    if (c.suspensionDecision.scope === 'full-suspension') {
      c.lifecycleStateBeforeSuspension = c.lifecycleState;
      c.lifecycleState = 'Tạm đình chỉ';
    }
    log(st, 'suspension-decided', contractId + ' đình chỉ phạm vi ' + c.suspensionDecision.scope
      + ' bởi ' + st.currentRole + ' — ' + data.reason);
    return { ok: true, contract: c };
  }
  function releaseSuspension(st, contractId, data) {
    data = data || {};
    var _g = assertActor(st, data, ['A1','GĐDA','contract-authority'], 'gỡ đình chỉ'); if (_g) return _g;
    var c = find(st.contracts, contractId);
    if (!c) return { ok: false, error: 'Không tìm thấy hợp đồng ' + contractId };
    if (!String(data.evidence || data.reason || '').trim())
      return { ok: false, error: 'Gỡ đình chỉ phải ghi bằng chứng/lý do đã xác minh.' };
    if (c.suspensionDecision) {
      c.suspensionDecision.releasedAt = new Date().toISOString();
      c.suspensionDecision.releasedBy = st.currentRole;
      c.suspensionDecision.releaseEvidence = data.evidence || data.reason;
    }
    c.incidentHold = null;
    if (c.lifecycleState === 'Tạm đình chỉ')
      c.lifecycleState = c.lifecycleStateBeforeSuspension || 'Đang thi công';
    log(st, 'suspension-released', contractId + ' gỡ đình chỉ bởi ' + st.currentRole);
    return { ok: true, contract: c };
  }


  /* ===== AUD-E15: hàng đợi "Việc của tôi" lọc theo vai (tầng dữ liệu) =====
     Trả 3 nhóm: decide (vai này quyết/kết luận được), waiting (việc của vai
     này đang chờ phía khác — vd EPC chờ checker, checker chờ EPC bổ sung),
     monitor (ngoài thẩm quyền, chỉ thông tin). View (views.js renderMyWork,
     nhóm UX) cần nối hàm này thay danh sách giống hệt mọi vai hiện tại. */
  function myWorkQueue(st, role, now) {
    role = role || (st && st.currentRole) || 'A1';
    var decide = [], waiting = [], monitor = [];
    function push(bucket, kind, id, title, contractId, severity, action, roles, dueDate) {
      bucket.push({ kind: kind, id: id, title: title, contractId: contractId || '',
        severity: severity, action: action, roles: roles, dueDate: dueDate || '' });
    }
    function bucketFor(roles) { return roles.indexOf(role) >= 0 ? decide : monitor; }
    (st.stopWorks || []).filter(isStopWorkOpen).forEach(function (sw) {
      push(bucketFor(['A1']), 'stop-work', sw.id,
        'Stop Work đang dừng: ' + (sw.reason || sw.id), sw.contractId, 'red',
        role === 'A1' ? 'Quyết định gỡ (workflow 4 bước)' : 'Theo dõi — chỉ A1 gỡ lệnh dừng', ['A1']);
      if (['B1','B2','B3','A2'].indexOf(role) >= 0)
        push(waiting, 'stop-work-safe-state', sw.id,
          'Xác nhận trạng thái an toàn bước 1: ' + sw.id, sw.contractId, 'red',
          'Xác nhận khu vực an toàn', ['A1','A2','B1','B2','B3']);
    });
    blockingCriticalControls(st, st.criticalControls || []).forEach(function (cc) {
      /* QA-N1: B chỉ quyết CC khu vực của mình; CC khu khác ở nhóm theo dõi. */
      var ccRoles = ['A1','A2'].concat(Object.keys(B_ZONE_RESPONSIBILITY).filter(function (b) {
        return B_ZONE_RESPONSIBILITY[b] === zoneCodeOf(cc.zone);
      }));
      push(bucketFor(ccRoles), 'critical-control', cc.id,
        'Kiểm soát trọng yếu ' + cc.status + ': ' + (cc.name || cc.id), cc.contractId, 'red',
        'Xác minh/khôi phục CC', ccRoles);
    });
    (st.ncrs || []).filter(function (n) { return !/da dong|^dong$/.test(norm(n.status || '')); })
      .forEach(function (n) {
        var major = norm(n.level || '') === 'major';
        var roles = major ? ['A1'] : ['A1','A6'];
        push(bucketFor(roles), 'ncr', n.id,
          'NCR ' + (major ? 'Major ' : '') + 'đang mở: ' + (n.title || n.id), n.contractId,
          major ? 'red' : 'yellow', 'Đóng NCR sau xác minh CAPA', roles, n.dueDate);
        if (role === 'EPC')
          push(waiting, 'ncr-capa', n.id, 'Khắc phục CAPA cho NCR: ' + (n.title || n.id),
            n.contractId, major ? 'red' : 'yellow', 'Hoàn thành CAPA (EPC)', ['EPC'], n.dueDate);
      });
    (st.capas || []).filter(function (c) { return norm(c.status || '') === 'cho xac minh hieu qua'; })
      .forEach(function (c) {
        push(bucketFor(['A1','A6']), 'capa-verify', c.id,
          'CAPA chờ xác minh hiệu quả: ' + (c.title || c.id), c.contractId, 'yellow',
          'Xác minh hiệu quả CAPA', ['A1','A6'], c.dueDate);
      });
    (st.documents || []).filter(function (d) {
      return ['Đã nộp','Đang xem xét','Nộp lại'].indexOf(d.status) >= 0;
    }).forEach(function (d) {
      var req = find(st.requirements, d.requirementId);
      var roles = checkerRolesFor(req || { catalogueCode: d.catalogueCode });
      push(bucketFor(roles), 'document-review', d.id,
        'Hồ sơ chờ kiểm tra ' + (d.catalogueCode || '') + ': ' + (d.title || d.id),
        d.contractId, 'yellow', 'Kiểm tra/kết luận hồ sơ', roles, d.dueDate);
      if (role === 'EPC')
        push(waiting, 'document-awaiting-check', d.id,
          'Hồ sơ đã nộp chờ CĐT kết luận: ' + (d.catalogueCode || d.id), d.contractId,
          'yellow', 'Chờ checker phía CĐT (' + roles.join('/') + ')', roles, d.dueDate);
    });
    (st.documents || []).filter(function (d) { return d.status === 'Yêu cầu bổ sung/sửa đổi'; })
      .forEach(function (d) {
        if (role === 'EPC')
          push(decide, 'document-revision', d.id,
            'Hồ sơ bị yêu cầu bổ sung: ' + (d.catalogueCode || d.id), d.contractId, 'red',
            'Bổ sung/nộp lại hồ sơ', ['EPC'], d.dueDate);
        else {
          var req2 = find(st.requirements, d.requirementId);
          var roles2 = checkerRolesFor(req2 || { catalogueCode: d.catalogueCode });
          push(roles2.indexOf(role) >= 0 ? waiting : monitor, 'document-revision', d.id,
            'Chờ EPC bổ sung hồ sơ: ' + (d.catalogueCode || d.id), d.contractId, 'yellow',
            'Chờ nhà thầu nộp lại', roles2, d.dueDate);
        }
      });
    if (role === 'GĐDA' || role === 'contract-authority') {
      (st.doNotUseProposals || []).filter(function (x) {
        return norm(x.status || '') === 'cho quyet dinh';
      }).forEach(function (x) {
        push(decide, 'do-not-use', x.id, 'Đề xuất Do Not Use chờ quyết: ' + x.contractorId,
          '', 'red', 'Quyết định Do Not Use', ['GĐDA','contract-authority']);
      });
    }
    var sevRank = { red: 0, yellow: 1, green: 2 };
    [decide, waiting, monitor].forEach(function (arr) {
      arr.sort(function (a, b) {
        return (sevRank[a.severity] - sevRank[b.severity])
          || String(a.dueDate || '9999').localeCompare(String(b.dueDate || '9999'));
      });
    });
    return { role: role, decide: decide, waiting: waiting, monitor: monitor,
      note: 'Lọc theo thẩm quyền vai mô phỏng (single-user) — việc ngoài thẩm quyền chỉ ở nhóm theo dõi.' };
  }

  var api = { VERSION: VERSION, GROUPS: GROUPS, CATALOGUE: CATALOGUE, OBLIGATION_LABEL: OBLIGATION_LABEL,
    GATES: GATES, GATE_NAMES: GATE_NAMES, DOC_STATES: DOC_STATES, OPS: OPS, IMPORT_SPECS: IMPORT_SPECS,
    REPORT_KINDS: REPORT_KINDS, uid: uid, clone: clone, norm: norm, today: today, emptyWorkspace: emptyWorkspace,
    log: log, find: find, addContractor: addContractor, updateContractor: updateContractor,
    archiveContractor: archiveContractor, searchContractors: searchContractors, addPackage: addPackage,
    addContract: addContract, addAddendum: addAddendum, addRelationship: addRelationship,
    subcontractorTree: subcontractorTree, setRequirementEnabled: setRequirementEnabled,
    addCustomRequirement: addCustomRequirement, submitDocument: submitDocument,
    transitionDocument: transitionDocument, requirementStatus: requirementStatus,
    contractRequirements: contractRequirements, registerSummary: registerSummary,
    gateEvaluation: gateEvaluation, confirmReadiness: confirmReadiness,
    readinessDistinction: readinessDistinction, createWorkPlan: createWorkPlan,
    authorizeExecution: authorizeExecution,
    validateWorkAuthorization: validateWorkAuthorization,
    validationDataHash: validationDataHash,
    refreshOperationalEligibility: refreshOperationalEligibility,
    resumeWorkAuthorization: resumeWorkAuthorization, totalHours: totalHours, kpiSummary: kpiSummary,
    scorecard: scorecard, addOperational: addOperational, updateOperational: updateOperational,
    deleteOperational: deleteOperational, addSimopsScenario: addSimopsScenario,
    evaluatePrequalification: evaluatePrequalification, parseCSV: parseCSV, toCSV: toCSV, toXLS: toXLS,
    parseSharedStrings: parseSharedStrings, parseSheetXml: parseSheetXml, parseXLSX: parseXLSX,
    suggestMapping: suggestMapping, planImport: planImport, fieldLabel: fieldLabel,
    IMPORT_FIELD_LABELS: IMPORT_FIELD_LABELS, normHeader: normHeader, commitImport: commitImport,
    importTemplate: importTemplate, reportData: reportData, exportReport: exportReport,
    CONTRACTOR_STATUSES: CONTRACTOR_STATUSES, isHardRequirement: isHardRequirement,
    disabledRequirements: disabledRequirements, isDateStr: isDateStr,
    makeBackup: makeBackup, validateBackup: validateBackup, restoreBackup: restoreBackup,
    validateWorkspaceState: validateWorkspaceState, normalizeWorkspaceState: normalizeWorkspaceState,
    catalogueEntry: catalogueEntry, effectiveRequirement: effectiveRequirement,
    effectiveStageGateState: effectiveStageGateState, effectiveLifecycleState: effectiveLifecycleState,
    effectiveContractorStatus: effectiveContractorStatus,
    PREQUAL_STATUSES: PREQUAL_STATUSES, effectivePrequalStatus: effectivePrequalStatus,
    STOP_WORK_STATUSES: STOP_WORK_STATUSES, isStopWorkOpen: isStopWorkOpen,
    CC_STATUSES: CC_STATUSES, canonicalCcStatus: canonicalCcStatus, isCcBlocking: isCcBlocking,
    isCcStatusInputAccepted: isCcStatusInputAccepted, isCcSuperseded: isCcSuperseded,
    blockingCriticalControls: blockingCriticalControls,
    workerInducted: workerInducted, WORKER_STATUSES: WORKER_STATUSES,
    canonicalWorkerStatus: canonicalWorkerStatus, isWorkerActive: isWorkerActive,
    inductionDateOf: inductionDateOf, INCIDENT_TYPES: INCIDENT_TYPES,
    canonicalIncidentType: canonicalIncidentType, isFatIncident: isFatIncident,
    LIFECYCLE_STATES: LIFECYCLE_STATES, canonicalLifecycleState: canonicalLifecycleState,
    operatingEligibility: operatingEligibility, validPrequalScore: validPrequalScore,
    detectLegacy: detectLegacy, searchWorkspace: searchWorkspace, contractorName: contractorName,
    assertActor: assertActor, actorRoleOf: actorRoleOf, docEffectiveState: docEffectiveState,
    ACTION_ROLES: ACTION_ROLES, OPS_ROLES: OPS_ROLES, CHECKER_ROLES: CHECKER_ROLES,
    GOVERNANCE_V7: GOVERNANCE_V7, evidenceStructured: evidenceStructured,
    PTW_AUTHORITY_PENDING: PTW_AUTHORITY_PENDING,
    obligationGateBlockers: obligationGateBlockers, obligationGateReasons: obligationGateReasons,
    supervisorCompetence: supervisorCompetence, swmsTwoLockOk: swmsTwoLockOk, swmsApprovedOk: swmsApprovedOk,
    B_ZONE_RESPONSIBILITY: B_ZONE_RESPONSIBILITY, zoneCodeOf: zoneCodeOf, ccZoneGuard: ccZoneGuard,
    EXTERNAL_CONFIRMATION: EXTERNAL_CONFIRMATION, ADMIN_ONLY_CODES: ADMIN_ONLY_CODES,
    checkerRolesFor: checkerRolesFor, externalConfirmationFor: externalConfirmationFor,
    myWorkQueue: myWorkQueue,
    ccWorkBlockers: ccWorkBlockers, normalizeProfile: normalizeProfile,
    catalogueApplicable: catalogueApplicable, applicableCatalogue: applicableCatalogue,
    addParticipation: addParticipation, subjectGateEvaluation: subjectGateEvaluation,
    evaluateParticipationPrequalification: evaluateParticipationPrequalification,
    awardParticipation: awardParticipation, subjectRequirements: subjectRequirements,
    generateWorkerRequirements: generateWorkerRequirements,
    generateEquipmentRequirements: generateEquipmentRequirements,
    generateWorkRequirements: generateWorkRequirements,
    workerCompliance: workerCompliance, equipmentCompliance: equipmentCompliance,
    subjectCompliance: subjectCompliance, mobilizationSummary: mobilizationSummary,
    confirmMobilizationScope: confirmMobilizationScope,
    checklistTemplateFor: checklistTemplateFor, setDocChecklist: setDocChecklist,
    registerAttachment: registerAttachment, verifyAttachments: verifyAttachments,
    decideSuspension: decideSuspension, releaseSuspension: releaseSuspension };
  if (typeof window !== 'undefined') { window.CCC = window.CCC || {}; window.CCC.WsCore = api; }
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
