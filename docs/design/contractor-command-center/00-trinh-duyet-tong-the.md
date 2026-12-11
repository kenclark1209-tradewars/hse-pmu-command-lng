# TRÌNH DUYỆT TỔNG THỂ — CONTRACTOR COMMAND CENTER (LNG NGHI SƠN)
**Ngày:** 11/12/2026 · **Phiên bản:** V1.1 · **Trạng thái:** READY FOR DESIGN RE-REVIEW — verdict Independent Design Review REVISE BEFORE IMPLEMENTATION (11/12/2026); 32 giá trị OWNER DECISION V1.1 đã có (xem §6); **không tuyên bố PRODUCTION READY / OPERATIONALLY APPROVED**
**Thư mục:** `~/workspace/.scratch-hse-cmd/contractor-command-center/`
**Lưu ý:** Toàn bộ số liệu trong thiết kế là **GIẢ ĐỊNH** (45 nhà thầu, 3.000 lao động, 5 khu vực, 12 nhân sự HSSE V4-A) — chưa phải dữ liệu thật. Chưa tuyên bố công cụ đạt yêu cầu vận hành.

## 1. Tóm tắt trình duyệt (V1.1 hiện hành — 11/12/2026)

| # | Sản phẩm | File | Quy mô |
|---|---|---|---|
| 1 | Business Requirement Specification (BRS) | 01-brs.md | 581 dòng |
| 2 | Functional Requirement Specification (FRS) | 02-frs.md | 429 dòng, 93 FR + 50 PF + 9 NFR |
| 3 | Danh mục đầu việc + ma trận chức năng | 03-dau-viec-ma-tran-chuc-nang.md | 371 dòng, 74 đầu việc |
| 4 | Sơ đồ kiến trúc hệ thống | 04-kien-truc-he-thong.html | xem trên trình duyệt |
| 5 | Database Schema + ERD | 05-database-schema-erd.html | ERD 43 thực thể |
| 6 | Workflow + State Machine | 06-workflow-state-machine.md | 634 dòng, 11 workflow, vòng đời G0–G7 theo từng hợp đồng |
| 7 | RACI + Role Permission Matrix | 07-raci-role-permission-matrix.md | 487 dòng, 74 hàng RACI |
| 8 | Wireframe toàn bộ màn hình | 08-wireframes.html | 15 màn hình (6 nhóm) |
| 9 | Quy tắc KPI, scorecard, cảnh báo | 09-kpi-scorecard-canh-bao.md | 615 dòng |
| 10 | Kịch bản dữ liệu giả lập | 10-kich-ban-du-lieu-gia-lap.md + 10-mock-data.json + 10-mock-transactions.json | 45 nhà thầu, 3.000 lao động, PTW 85 mở / 7 quá hạn |
| 11 | Bộ test nghiệp vụ end-to-end | 11-test-nghiep-vu-e2e.md | 892 dòng, 83 ca |
| 12 | Phân tích workload trước/sau công cụ | 12-phan-tich-workload.md | 618 dòng |

Đã đối chiếu chéo toàn bộ theo V1.1: **EPC-02 Performance Rating C 62,5 theo band** (nhóm 0/100/75/75/100 — không khóa hạng, cơ chế G-1/G-2/G-3 đã xóa); **NTP-27 Đang thi công** (tiền kiểm Hết hạn, chặn thầu mới/huy động mới, không đình chỉ thi công — Q-KT7); **CC-10 Mất hiệu lực + CC-07 Mất hiệu lực + CC-03 Suy giảm**; 43 thực thể, vòng đời G0–G7, 15 màn hình, 83 test case; **RTM 37 khoảng trống đã xử lý** (22 đóng, 1 không còn áp dụng, 1 MUST-FIX-BEFORE-MVP đã đóng ở vòng chốt V1.1 — watermark DEMO S-05, 11 FIX-IN-PHASE, 2 DEFERRED). Số liệu mock khớp nhau (tổng lao động đỉnh đúng 3.000; PTW quá hạn 7: EPC-01: 1, EPC-02: 3, EPC-03: 2, NTP-02: 1 — PTW quá hạn thứ 7 là PTW-TX-017 của EPC-02; PTW-1049 đã sửa sang Đang thực hiện). Trạng thái: **READY FOR DESIGN RE-REVIEW**.

*(Lịch sử v1 — đã bị V1.1 thay thế: EPC-02 từng ghi hạng C khóa cứng G-1; NTP-27 từng ghi "Tạm đình chỉ"; điểm scorecard EPC-02 từng ghi 88 → 84,95.)*

## 2. Quyết định thiết kế chính

- **Database động ngay từ MVP** (đảo ngược gợi ý static-first của GĐ0): Stage-Gate khóa cứng, cảnh báo hết hạn và leo thang tự động không làm được trên file tĩnh.
- **Kiến trúc phương án A — Vercel + serverless + Postgres quản lý (Supabase/Neon) + object storage:** khớp hạ tầng hiện có, tách Demo/Ops bằng 2 project, không thêm gánh vận hành máy chủ cho Ban. Chi phí chỉ nêu bậc (Thấp–Trung bình), con số thật chưa có — cần anh quyết (Q4).
- **Mọi ngưỡng là tham số có trạng thái phê duyệt**, không hard-code số chưa duyệt.
- **Không khóa hạng tự động (cơ chế G-1/G-2/G-3 đã xóa ở V1.1):** kiểm soát trọng yếu mất hiệu lực → xử lý an toàn ngay tại phạm vi bị ảnh hưởng (dừng việc theo phạm vi, Operating Eligibility Tạm dừng có điều kiện), độc lập với điểm hiệu quả; Performance Rating chấm theo band điểm, không khóa hạng (EPC-02 hạng C 62,5). *(v1 — cơ chế khóa cứng G-1/G-2/G-3 đã bị thay thế trong V1.1 theo OWNER DECISION V1.1 Q2/(b); chi tiết xem §6 và file 09 V1.1.)*
- **Audit trail append-only** — không ai (kể cả A1) sửa/xóa. Phân quyền ở tầng dữ liệu (Row-Level Security), không chỉ ở giao diện. Offline local-first cho hiện trường.
- **Tích hợp V6.0:** Contractor Command Center nằm trong không gian "Điều hành dự án" (khớp INT-05 trong file 04).

## 3. Ba kết luận thẳng thắn anh cần biết trước khi duyệt

1. **Nhóm hiện trường B1/B2/B3 vẫn quá tải sau công cụ: ~99% → ~94%.** Công cụ chỉ cắt được 5 giờ giấy tờ/tuần; 74,25 giờ kiểm chứng/tuần tra thực địa phần mềm không cắt được. Stress test (1 người nghỉ: ~141%; 1 nghỉ + 1 xử sự cố: ~282%) chưa có lời giải — cần anh quyết biện pháp (thêm người, giảm phạm vi kiểm chứng, hay chấp nhận rủi ro có ghi nhận).
2. **A10 chỉ hết quá tải nếu dữ liệu EPC tốt.** Ở tỉ lệ lỗi ~37% thì A10 quá tải trở lại; portal mục tiêu demo 90%/90% (mô hình hòa vốn 21% của v1 đã bỏ ở V1.1 — xem §6). Cần cam kết chất lượng dữ liệu EPC.
3. **Ứng cứu khẩn cấp có phân hệ riêng ở V1.1: Emergency Readiness Workspace (màn hình 15, cho A8)** — thay nội dung rải PH8/PH9/PH10 của v1 (xem §6).

## 4. Quyết định cần anh chốt (đầy đủ trong các file, tóm tắt nhóm)

> Ghi chú V1.1: mục 4 dưới đây là danh sách **v1** (trình duyệt tổng thể lần đầu). Toàn bộ 32 quyết định đã có giá trị **OWNER DECISION V1.1** do anh gửi 11/12/2026 — xem `decision-register.md` (bảng tổng hợp V1.1 + khối V1.1 từng mục) và `owner-decision-v1.1-source.md` (bản gốc). Phiếu `00-phieu-quyet-dinh.md` đã cập nhật theo giá trị V1.1 ở wave 2 (đủ 32 quyết định có giá trị thật).

**Nhóm GĐ0 (Q1–Q8):** Q1 Mode theo từng gói thầu · Q2 tiêu chí/thang/ngưỡng tiền kiểm · Q3 ai bấm "cho phép làm việc", ai đóng NCR, ai quyết ngoại lệ Do Not Use, ai duyệt SWMS cuối · Q4 phương án backend + chi phí thật · Q5 thứ tự làm 7 tài liệu thiếu (0200V PTW, 0002V audit trước) · Q6 trọng số/ngưỡng scorecard, phân cấp NCR, tần suất audit · Q7 Life-Saving Rules · Q8 ngôn ngữ công cụ.

**Nhóm phát sinh (Q9–Q14):** Q9 V4A vs V4B · Q10 BQLDA có cam kết bố trí SEC trước T1 không + ngân sách SEC nằm ở đâu · Q11 một người duyệt SWMS duy nhất là ai · Q12 mốc 24h trong 0250 §10 là gì (mâu thuẫn với 4h/5d/20d/60d của 0120 §6) · Q13 ranh giới can thiệp của chủ đầu tư khi EPC vi phạm với nhà thầu phụ · Q14 phương án dự phòng nếu A10 vẫn quá tải.

**Nhóm kiến trúc/dữ liệu (Q-KT1–Q-KT7):** mục tiêu RPO ≤24h / RTO ≤4h / khả dụng 99% · kênh thông báo + quy tắc gộp · quy tắc xung đột đồng bộ offline · có nghiên cứu mua SaaS HSE có sẵn trước khi chốt Q4 không · 5 thực thể PROPOSED (Complaint, Delegation, Notification, DuplicateCase, KpiSnapshot) có giữ không · lưu hash số ID thay vì số thật · tiền kiểm hết hạn khi đang thi công thì chặn hay chỉ cảnh báo.

**Khác:** công thức nội suy chi tiết từng thành phần scorecard chưa xác nhận; 8 mâu thuẫn nguồn M1–M8 (phần lớn đã gom vào Q3/Q5/Q11/Q12).

## 5. Bước tiếp theo sau khi anh duyệt

32 quyết định mục 4 đã có giá trị OWNER DECISION V1.1 (xem `decision-register.md`); sau khi thiết kế được duyệt lại (READY FOR DESIGN RE-REVIEW), triển khai code theo lộ trình GĐ0–GĐ3 trong file 04 (MVP database động + Contractor Portal trước).

## 6. Ghi chú V1.1 (11/12/2026) — verdict REVISE BEFORE IMPLEMENTATION

- **Verdict Independent Design Review (11/12/2026): REVISE BEFORE IMPLEMENTATION.** Hồ sơ V1.0 đã sửa lên V1.1; trạng thái nộp lại: **READY FOR DESIGN RE-REVIEW**. Không tuyên bố PRODUCTION READY, không tuyên bố OPERATIONALLY APPROVED.
- **32 giá trị OWNER DECISION V1.1 đã có** (anh gửi 11/12/2026, file `owner-decision-v1.1-source.md`): 4 trạng thái DESIGN ACCEPTED / DEMO PARAMETER / PENDING PROJECT APPROVAL / VERIFIED REQUIREMENT. 7 quyết định/mục từng CHƯA CÓ ĐỀ XUẤT ở v1 (Q11, X1, X2, X3, X4, X5, M7) nay đã có lựa chọn.
- **Các nhóm thay đổi chính so với v1** (chi tiết đầy đủ trong `decision-register.md`, mục Mặc định cũ bị thay thế — 21 hàng):
  - **Thẩm quyền (Q3, Q11):** P-A cũ bị thay bằng P-A sửa đổi — A6 đóng NCR thường, A1/người ủy quyền phê duyệt đóng NCR Major, Do Not Use do cấp có thẩm quyền hợp đồng/GĐDA quyết; EPC phê duyệt SWMS trong Mode 2 (thay P-1/P-2/P-3); một Authority Matrix chung cho API/workflow/RACI/UI/test.
  - **Scorecard (Q2, (b), Q6):** tách 5 thành phần (Capability Assessment / Performance Rating / Critical Control Status / Operating Eligibility / Contractual Status); bỏ loại/khóa hạng tự động; band điểm thay nội suy tuyến tính, trọng số mới **30/25/15/15/15** (thay 25/25/20/15/15); audit theo rủi ro, không quy định cứng tần suất; TRIR 0,18 chỉ là tham số tham chiếu lịch sử.
  - **Cơ chế G-1/G-2/G-3 bị thay thế:** không tự động khóa hạng C/D; xử lý an toàn ngay tại phạm vi bị ảnh hưởng, độc lập với điểm hiệu quả. Ví dụ EPC-02 hạng C theo G-1 và NTP-27 "Tạm đình chỉ" ở §1 bản v1 đã được viết lại theo V1.1 ở vòng chốt 11/12/2026 (§1 hiện hành: EPC-02 hạng C 62,5 theo band, không khóa hạng; NTP-27 Đang thi công theo Q-KT7).
  - **Quy trình (Q5):** thứ tự cũ bị thay bằng P0 (10 quy trình) / P1 (7 quy trình) theo rủi ro/vòng đời.
  - **Ứng cứu (a):** rải PH8/PH9/PH10 bị thay bằng Emergency Readiness Workspace riêng cho A8 (dùng chung dữ liệu, không nhân bản).
  - **Dữ liệu cá nhân (Q-KT6):** hash thường bị thay bằng Worker ID nội bộ + HMAC có khóa bí mật; không coi hash/HMAC là ẩn danh.
  - **Kiến trúc (Q4):** owner xác nhận database động ngay từ MVP, Vercel + PostgreSQL (ưu tiên Supabase), Demo/Ops tách riêng.
  - **Vận hành (Q14, (c), (d), Q-KT1, Q-KT2, Q-KT3, Q-KT5, Q-KT7, Q12):** kích hoạt dự phòng theo dự báo (85–90%) thay vì chờ 3 tháng; biện pháp (c) thành kết hợp (4), ngân sách 300 triệu **chưa phê duyệt**; portal mục tiêu demo 90%/90%, bỏ mô hình hòa vốn 21%; RPO/RTO phân tầng demo/thật; thông báo thêm xác nhận tiếp nhận + kênh hiện trường độc lập; offline giữ đủ phiên bản xung đột; Critical Control 6 trạng thái; tiền kiểm hết hạn tách 3 trạng thái vòng đời.
  - **X6:** báo cáo cả hai kịch bản 24 và 27 giờ (24h = tổng đầu việc liệt kê; 3h chưa giải trình thể hiện riêng; 27h = baseline bảo thủ cho stress test).
- **Còn chờ:** không còn phiếu/quyết định nào chờ giá trị owner; các file thiết kế đã cập nhật theo OWNER DECISION V1.1 trong wave 2 (file 01/02/05/06/07/09/10) và wave 3 (RTM + file 11) + vòng chốt V1.1 (11/12/2026 — PTW-1049, `gateApproverParam`, `consequence` CC-07, từ vựng stage-gate NTP-27, watermark DEMO S-05, marker giá PENDING PROJECT APPROVAL ở file 12, tham chiếu phiếu cũ trong decision-register/00-trinh-duyet/README); REVIEW-RESPONSE.md đối chiếu từng phát hiện review do coordinator viết sau vòng chốt. Các phần ghi PENDING PROJECT APPROVAL (SEC, ngân sách 300 triệu, ISPS, diện đội PCCC, SLA thật, xác nhận 0120, điều khoản portal EPC…) chưa được dùng làm căn cứ chặn/phạt/vận hành thật.
