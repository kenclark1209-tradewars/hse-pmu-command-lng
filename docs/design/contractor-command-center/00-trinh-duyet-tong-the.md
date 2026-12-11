# TRÌNH DUYỆT TỔNG THỂ — CONTRACTOR COMMAND CENTER (LNG NGHI SƠN)
**Ngày:** 11/12/2026 · **Trạng thái:** Thiết kế xong, chờ anh duyệt tổng thể trước khi code
**Thư mục:** `~/workspace/.scratch-hse-cmd/contractor-command-center/`
**Lưu ý:** Toàn bộ số liệu trong thiết kế là **GIẢ ĐỊNH** (45 nhà thầu, 3.000 lao động, 5 khu vực, 12 nhân sự HSSE V4-A) — chưa phải dữ liệu thật. Chưa tuyên bố công cụ đạt yêu cầu vận hành.

## 1. 12 sản phẩm thiết kế đã hoàn thành

| # | Sản phẩm | File | Quy mô |
|---|---|---|---|
| 1 | Business Requirement Specification (BRS) | 01-brs.md | 550 dòng |
| 2 | Functional Requirement Specification (FRS) | 02-frs.md | 411 dòng, 93 FR + 50 PF + 9 NFR |
| 3 | Danh mục đầu việc + ma trận chức năng | 03-dau-viec-ma-tran-chuc-nang.md | 340 dòng, 70 đầu việc |
| 4 | Sơ đồ kiến trúc hệ thống | 04-kien-truc-he-thong.html | xem trên trình duyệt |
| 5 | Database Schema + ERD | 05-database-schema-erd.html | ERD 31 thực thể |
| 6 | Workflow + State Machine | 06-workflow-state-machine.md | 554 dòng, 11 workflow |
| 7 | RACI + Role Permission Matrix | 07-raci-role-permission-matrix.md | 395 dòng, 74 hàng RACI |
| 8 | Wireframe toàn bộ màn hình | 08-wireframes.html | 14 màn hình desktop + mobile 390px |
| 9 | Quy tắc KPI, scorecard, cảnh báo | 09-kpi-scorecard-canh-bao.md | 485 dòng |
| 10 | Kịch bản dữ liệu giả lập | 10-kich-ban-du-lieu-gia-lap.md + 10-mock-data.json | 45 nhà thầu, 3.000 lao động |
| 11 | Bộ test nghiệp vụ end-to-end | 11-test-nghiep-vu-e2e.md | 405 dòng, 35 ca |
| 12 | Phân tích workload trước/sau công cụ | 12-phan-tich-workload.md | 471 dòng |

Đã đối chiếu chéo toàn bộ và sửa 4 mâu thuẫn phát hiện được (điểm scorecard EPC-02 88 → 84,95 có audit trail; NTP-27 tiền kiểm hết hạn → vòng đời "Tạm đình chỉ"; chuẩn hóa từ vựng trạng thái sự cố và kiểm soát trọng yếu). Đệ đã tự kiểm chứng lại: đủ 12 file, số liệu mock khớp nhau (tổng lao động đỉnh đúng 3.000, EPC-02 hạng C khóa cứng G-1), wireframe hiển thị tốt trên desktop.

## 2. Quyết định thiết kế chính

- **Database động ngay từ MVP** (đảo ngược gợi ý static-first của GĐ0): Stage-Gate khóa cứng, cảnh báo hết hạn và leo thang tự động không làm được trên file tĩnh.
- **Kiến trúc phương án A — Vercel + serverless + Postgres quản lý (Supabase/Neon) + object storage:** khớp hạ tầng hiện có, tách Demo/Ops bằng 2 project, không thêm gánh vận hành máy chủ cho Ban. Chi phí chỉ nêu bậc (Thấp–Trung bình), con số thật chưa có — cần anh quyết (Q4).
- **Mọi ngưỡng là tham số có trạng thái phê duyệt**, không hard-code số chưa duyệt.
- **Chặn cứng G-1/G-2/G-3:** bất kỳ kiểm soát trọng yếu nào mất hiệu lực → scorecard khóa tối đa hạng C + cờ đỏ bất kể điểm; có tử vong → D; đình chỉ → C.
- **Audit trail append-only** — không ai (kể cả A1) sửa/xóa. Phân quyền ở tầng dữ liệu (Row-Level Security), không chỉ ở giao diện. Offline local-first cho hiện trường.
- **Tích hợp V6.0:** Contractor Command Center nằm trong không gian "Điều hành dự án" (khớp INT-05 trong file 04).

## 3. Ba kết luận thẳng thắn anh cần biết trước khi duyệt

1. **Nhóm hiện trường B1/B2/B3 vẫn quá tải sau công cụ: ~99% → ~94%.** Công cụ chỉ cắt được 5 giờ giấy tờ/tuần; 74,25 giờ kiểm chứng/tuần tra thực địa phần mềm không cắt được. Stress test (1 người nghỉ: ~141%; 1 nghỉ + 1 xử sự cố: ~282%) chưa có lời giải — cần anh quyết biện pháp (thêm người, giảm phạm vi kiểm chứng, hay chấp nhận rủi ro có ghi nhận).
2. **A10 chỉ hết quá tải nếu dữ liệu EPC tốt.** Ở tỉ lệ lỗi ~37% thì A10 quá tải trở lại; portal phải đạt ≥~21% giao dịch làm đúng ở tuần cao điểm. Cần cam kết chất lượng dữ liệu EPC.
3. **Ứng cứu khẩn cấp KHÔNG có phân hệ riêng** trong thiết kế này (nội dung rải vào PH8/PH9/PH10) — anh quyết có tách ra không.

## 4. Quyết định cần anh chốt (đầy đủ trong các file, tóm tắt nhóm)

**Nhóm GĐ0 (Q1–Q8):** Q1 Mode theo từng gói thầu · Q2 tiêu chí/thang/ngưỡng tiền kiểm · Q3 ai bấm "cho phép làm việc", ai đóng NCR, ai quyết ngoại lệ Do Not Use, ai duyệt SWMS cuối · Q4 phương án backend + chi phí thật · Q5 thứ tự làm 7 tài liệu thiếu (0200V PTW, 0002V audit trước) · Q6 trọng số/ngưỡng scorecard, phân cấp NCR, tần suất audit · Q7 Life-Saving Rules · Q8 ngôn ngữ công cụ.

**Nhóm phát sinh (Q9–Q14):** Q9 V4A vs V4B · Q10 BQLDA có cam kết bố trí SEC trước T1 không + ngân sách SEC nằm ở đâu · Q11 một người duyệt SWMS duy nhất là ai · Q12 mốc 24h trong 0250 §10 là gì (mâu thuẫn với 4h/5d/20d/60d của 0120 §6) · Q13 ranh giới can thiệp của chủ đầu tư khi EPC vi phạm với nhà thầu phụ · Q14 phương án dự phòng nếu A10 vẫn quá tải.

**Nhóm kiến trúc/dữ liệu (Q-KT1–Q-KT7):** mục tiêu RPO ≤24h / RTO ≤4h / khả dụng 99% · kênh thông báo + quy tắc gộp · quy tắc xung đột đồng bộ offline · có nghiên cứu mua SaaS HSE có sẵn trước khi chốt Q4 không · 5 thực thể PROPOSED (Complaint, Delegation, Notification, DuplicateCase, KpiSnapshot) có giữ không · lưu hash số ID thay vì số thật · tiền kiểm hết hạn khi đang thi công thì chặn hay chỉ cảnh báo.

**Khác:** công thức nội suy chi tiết từng thành phần scorecard chưa xác nhận; 8 mâu thuẫn nguồn M1–M8 (phần lớn đã gom vào Q3/Q5/Q11/Q12).

## 5. Bước tiếp theo sau khi anh duyệt

Chốt các quyết định mục 4, rồi mới triển khai code theo lộ trình GĐ0–GĐ3 trong file 04 (MVP database động + Contractor Portal trước).
