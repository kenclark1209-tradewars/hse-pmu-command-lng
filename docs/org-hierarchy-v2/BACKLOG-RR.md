# BACKLOG-RR — Phát hiện nghiệp vụ còn tồn (org-hierarchy v2, 12/12/2026)

> Phạm vi: liệt kê tồn đọng từ `docs/enterprise-refinement/` (AUDIT + ACCEPTANCE)
> và RR-01..RR-03 tìm được trong repo. **Tài liệu này không tuyên bố đã sửa**
> bất kỳ mục nào dưới đây, trừ phần nhãn vai E05 ghi rõ ở mục 3.
> Trạng thái nền lấy từ ACCEPTANCE-enterprise-refinement.md (nghiệm thu 75,5/100):
> đã sửa 7 (E01, E02, E03, E04, E06, E15, E16 — gồm cả 3 Critical),
> chưa sửa/một phần 28, đề xuất chờ duyệt 1 (E14).

## 1. RR-01 .. RR-03 — nội dung xác định được từ repo

| Mã | Nội dung (căn cứ trong repo) | Phần đã có | Phần còn tồn — cần Owner/parent quyết |
|---|---|---|---|
| RR-01 | WorkPlan tách khỏi Execution Authorization; gate G0–G7 độc lập theo từng hợp đồng, lập kế hoạch được ngay, chỉ cho phép bắt đầu khi gate đạt (`apps/contractor-command-center/js/rules.js` mục RR-01, README CCC, test-kpi-rules) | Rules + test trong mô phỏng | Chưa có phê duyệt điện tử có chữ ký và lưu bằng chứng đính kèm file thật (BACKLOG CCC B-11 ghi cho RR-03/RR-04; cùng hạ tầng B-02 + kho lưu file). Gate trên dữ liệu thật chưa vận hành. |
| RR-02 | Access Control thật: kiểm soát ai được xem/sửa từng nhóm dữ liệu theo tài khoản (BACKLOG CCC B-10) | Chỉ mô phỏng vai `currentRole`, chặn một số hành động (gỡ Stop Work, đề xuất Do Not Use) | **Chưa làm.** Mọi vai mô phỏng vẫn xem được mọi thứ; chưa có tài khoản/phân quyền backend. Điều kiện tiên quyết B-01 và "Decision Register sau khi có org chart V4 chốt" — sơ đồ PA1 nay đã chốt tuyến báo cáo, nhưng quyết định phân quyền theo tài khoản vẫn cần Owner phê duyệt riêng. Không tự cấp quyền theo cấp bậc trong sơ đồ. |
| RR-03 | Gỡ Stop Work 4 bước: chỉ A1 hoặc A2 có ủy quyền văn bản còn hiệu lực, sau xác minh kiểm soát trọng yếu; B1/B2/B3 không gỡ kể cả ca đêm, không "gỡ tạm" (`js/rules.js` mục RR-03; AUDIT P-ORG-4) | Rules + test mô phỏng; Authority Matrix app chính phản ánh đúng | Chưa có: phê duyệt điện tử có chữ ký, bằng chứng file thật (B-11); đường "đề nghị gỡ + bằng chứng" chính thức cho B1–B3 (AUDIT mục HSE Supervisor); phụ lục ủy quyền ca đêm trình Owner (P-ORG-4: A2 thường trực gỡ theo điều kiện + báo A1 trong X giờ — X chưa chốt). |

Lưu ý: RR-04/RR-05/RR-06 cũng xuất hiện trong repo (tần suất xác minh CC,
đo adoption portal) nhưng ngoài phạm vi RR-01..RR-03 của nhiệm vụ này.

## 2. Phát hiện nghiêm trọng còn tồn từ enterprise-refinement

### High — chưa sửa / một phần (theo ACCEPTANCE)

- **QA-N1 (High, red-team):** B3 (khu Biển Z1) xoá được Critical Control của
  khu Z2 — `deleteOperational`/`updateOperational` CC chưa kiểm tra khu vực
  của B1/B2/B3, trong khi khôi phục CC có chặn ngoài khu vực. Cần scope khu
  vực cho B ở xoá/sửa CC (cân nhắc lao động/thiết bị). Liên quan trực tiếp
  phạm vi B1=Z2/B2=Z3/B3=Z1 của sơ đồ PA1.
- **QA-N2 (High, red-team):** EPC tạo thiết bị tự khai `inspectionExpiry`
  tương lai; tạo trainingRecord "Đạt", khai giờ công lớn — đường tạo chưa qua
  xác minh của B như đường sửa.
- **AUD-E07:** IA hai lớp trong CCC + 3 dashboard chồng nhau.
- **AUD-E08:** 6/20 màn hình chưa có màn vận hành: PSSR, Emergency, Security,
  Inspection & Audit (kế hoạch), Training & Competency (ma trận năng lực),
  Legal Compliance register — cần Owner duyệt phạm vi trước khi làm.
- **AUD-E09:** Catalogue cuối vòng đời mỏng: G6 = 2 mục, G7 = 0/127; PSSR/
  first-gas không có mục catalogue.
- **AUD-E10:** Vai nhà thầu gộp: EPC một vai ba mũ (PTW Coordinator + khắc
  phục CAPA + nộp hồ sơ); chưa có Contractor HSE Manager / Document
  Controller / HSE Engineer / HSE Supervisor riêng.
- **AUD-E11 (một phần):** SEC có vai + checker mục an ninh + khởi tạo Stop
  Work, nhưng chưa có workflow an ninh (cấp/thu hồi thẻ, sự cố an ninh,
  tuần tra) — dù sơ đồ PA1 giao SEC quản trị an ninh báo cáo A1.
- **AUD-E12 (một phần) / QA-N3:** A1 khai actor thay vai khác được (có audit
  ghi-thay, ngoại lệ chưa bỏ) — phân tách nộp/kết luận bị vòng qua ở vai A1.
- **AUD-E13:** `/api/chat` không xác thực: rate-limit theo sessionId client
  tự gửi, không kiểm Origin, ngữ cảnh RAG do client cung cấp.
- **AUD-E14 (đề xuất chờ duyệt):** Backup checksum chống hỏng file, chưa mã
  hoá/ký — cần quyết định khi dùng dữ liệu thật.

### Medium/Low — chưa sửa hoặc một phần (tóm tắt, chi tiết trong ACCEPTANCE)

E17 CCC lệch design system (một phần) · E18 màu nhấn (một phần) · E19 iframe
không deep-link bản ghi, 2 thanh header (một phần) · E20 EN chỉ dịch điều
hướng · E21 accessibility mỏng (một phần) · E22 bảng rộng trên mobile (một
phần) · E23 catalogue dự phòng LEG/PQ còn trong ws-core · E24 trọng lượng
tải (index ~4,8MB, seed demo shipped kèm) · E25 sự cố chưa có workflow điều
tra · E26 Inspection/Audit chưa khép vòng finding→NCR · E27 đào tạo hai
nghĩa chưa nối ma trận năng lực · E28 pháp lý chưa là register nghĩa vụ ·
E29 trọng số scorecard chưa quản trị phiên bản phê duyệt · E30 audit log
chưa chống sửa · E31 nhắc việc/escalation theo thời gian (một phần) · E32
tìm kiếm hai hệ · E33 thuật ngữ HSSE/HSE lẫn lộn · E34 icon hai hệ · E35
xuất Excel .xls SpreadsheetML · E36 múi giờ +07:00 neo cứng.

Giới hạn kiểm chứng còn nguyên: thiết bị thật (iPad/iPhone/Excel thật),
chatbot production bằng câu hỏi thật — NOT RUN. Vai trò là mô phỏng
single-user, không phải phân quyền backend thật (xem RR-02).

## 3. Đồng bộ quản trị trong nhiệm vụ org-hierarchy v2 — phần đã xử lý và phần chờ Owner

Đã xử lý ở mức **nhãn hiển thị** (không đổi mã vai, không đổi thẩm quyền
trong rules/ws-core, không tự cấp quyền theo cấp bậc):

- **AUD-E05 (phần nhãn):** CCC (role selector, toast đổi vai, HSSE_TEMPLATE
  trong ws-core) đã đồng bộ một danh mục chức danh chuẩn PA1 theo
  `content.json orgChart.chartA1.roles`: A3 "Quản lý xây dựng" → **Kỹ sư An
  toàn quy trình** (chức năng CCC của A3 vốn là checker an toàn quy trình/
  PSSR/MOC), A8 "Ứng cứu khẩn cấp" → **Chuyên viên SKNN & Y tế** (ứng cứu là
  một phần nhiệm vụ trong duty PA1), B1/B2/B3 "Trưởng khu vực 1/2/3" (sai
  ánh xạ khu) → **Trưởng khu LNG — Z2 / Trưởng khu Nhà máy điện — Z3 /
  Trưởng khu Biển — Z1**. Các vai còn lại cũng đưa về đúng chức danh PA1.

**Cần Owner phê duyệt** (không âm thầm đổi ý nghĩa vai trò):

1. **Phạm vi phụ Z4/Z5 của B1–B3:** dropdown CCC cũ ghi B1 (Z2/Z4), B2
   (Z3/Z4), B3 (Z1/Z5); views CCC ghi Z4 = B1/B2, Z5 = B3; duty PA1 ghi B3
   "+ Z4 khi biển nghỉ đợt". Nhãn chuẩn mới chỉ ghi khu chính Z2/Z3/Z1;
   quy tắc khu vực trong code (`B_ZONE_RESPONSIBILITY` B1=Z2, B2=Z3, B3=Z1)
   không đổi. Owner cần chốt: Z4/Z5 thuộc ai, trong điều kiện nào, và có
   ghi vào duty/phạm vi chính thức của B1–B3 hay không.
2. **JD/KPI/thẩm quyền riêng từng vị trí** ngoài Authority Matrix hiện hành:
   panel sơ đồ ghi "chưa có dữ liệu — chờ Owner duyệt" cho các mục thiếu
   (KPI riêng, phối hợp, công việc theo giai đoạn). Không bịa JD/KPI.
3. **RR-02 phân quyền theo tài khoản** và **phụ lục ủy quyền ca đêm RR-03**
   (mục 1) — quyết định quản trị, không suy ra từ sơ đồ tổ chức.
