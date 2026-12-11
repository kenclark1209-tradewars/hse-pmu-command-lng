# BACKLOG — Contractor Command Center DEMO

Các mục **dời lại sau khi anh nhận việc** (không thuộc phạm vi Single-User
Interactive Demo). Mỗi mục ghi rõ: chặn tính năng nào + điều kiện mở lại.
Demo hiện tại: vanilla JS, không đăng nhập, không chi phí, chỉ dữ liệu giả lập.

## 1. Hạ tầng & tài khoản thật (không làm trong demo)

| # | Mục | Chặn tính năng nào | Điều kiện mở lại |
|---|---|---|---|
| B-01 | Auth thật (đăng nhập, phân quyền theo tài khoản) | Phân quyền thật; hiện vai trò chỉ là mô phỏng (`state.currentRole`, đổi ở thanh trên cùng, không xác thực ai) | Anh nhận việc + có danh sách người dùng thật + quyết định IdP (VD: tài khoản công ty / SSO) |
| B-02 | RLS / Supabase (database + row-level security) | Lưu trữ bền vững nhiều người dùng, chia sẻ dữ liệu giữa các máy; hiện chỉ localStorage 1 máy (`ccc-demo-v1`) | Có dự án Supabase + ngân sách (dù miễn phí cũng cần tài khoản + quyết định chủ sở hữu dữ liệu) |
| B-03 | Contractor Portal có tài khoản | EPC tự nhập dữ liệu gốc (cơ chế (a) file 12); hiện EPC “nhập” chỉ là giả định trong seed | Có B-01 + B-02 + quyết định onboarding 45 nhà thầu |
| B-04 | Email notification thật | Nhắc quá hạn (PTW/NCR/chứng chỉ), leo thang NCR Major, thông báo ủy quyền; hiện chỉ hiển thị cảnh báo trên dashboard | Có B-02 + dịch vụ gửi mail + danh sách nhận theo vai trò |
| B-05 | Multi-user (nhiều người cùng làm việc) | 12 người Ban HSSE cùng thao tác, khóa/xung đột, audit log theo người thật; hiện 1 người dùng, 1 trình duyệt | Có B-01 + B-02 + quy tắc khóa bản ghi |
| B-06 | Tích hợp hệ thống ngoài | Đồng bộ nhân sự/thiết bị/chứng chỉ từ hệ thống EPC hoặc HR; hiện nhập tay qua form mô phỏng | Có API + thỏa thuận dữ liệu với từng EPC |
| B-07 | Hạ tầng trả phí (hosting, domain, backup) | Chạy demo ngoài máy cá nhân, uptime, sao lưu; hiện mở file local hoặc `python3 -m http.server` | Anh quyết ngân sách + chủ sở hữu vận hành |

## 2. Các phần RR còn lại ngoài phạm vi demo

| # | Mục | Chặn tính năng nào | Điều kiện mở lại |
|---|---|---|---|
| B-10 | RR-02 Access Control thật | Kiểm soát ai được xem/sửa từng nhóm dữ liệu theo tài khoản; hiện mọi vai trò mô phỏng đều xem được mọi thứ (chỉ chặn hành động gỡ Stop Work / đề xuất Do Not Use theo `currentRole`) | Có B-01; thiết kế lại theo Decision Register sau khi có org chart V4 chốt |
| B-11 | RR-03/RR-04 phần còn lại | (Đã có trong demo: gỡ Stop Work 4 bước, khôi phục CC, tần suất xác minh theo loại.) Phần chưa có: phê duyệt điện tử có chữ ký, lưu bằng chứng đính kèm file thật | Có B-02 + kho lưu file |
| B-12 | RR-05 / RR-06 đo lường vận hành | (Đã có: adoption p = 18/20 = 0,90 tính từ `portalSubmissions`.) Chưa có: đo adoption thật theo tuần, cảnh báo khi p < ngưỡng | Có B-03 (portal thật mới có giao dịch thật để đo) |

## 3. Điểm mở trong demo (đã ghi chú trong UI, chưa bịa số)

| # | Điểm mở | Hiện trạng trong demo | Điều kiện mở lại |
|---|---|---|---|
| O-01 | Xu hướng theo tháng (trend TRIR/NCR/PTW) | **ĐÃ LÀM (FINAL MASTER TASK):** `KPI.monthlyTrends` tính chỉ từ bản ghi có ngày thật (2026-10/11/12) + ghi rõ phạm vi, không bịa kỳ. | Dữ liệu theo kỳ đầy đủ hơn khi vận hành thật |
| O-02 | Ma trận SIMOPS đầy đủ | **ĐÃ LÀM:** `state.simops` (ca, 4 quy tắc xung đột, 3 tình huống đại diện có thao tác xử lý) + `KPI.simopsConflicts` tính cặp xung đột từ PTW đang mở. | Ma trận tương tác chi tiết theo loại việc khi có dữ liệu thật |
| O-03 | `state.emergencyReadiness` | **ĐÃ LÀM:** seed có đội PCCC/cứu hộ/y tế, thiết bị, bao phủ 5 khu vực × 2 ca, diễn tập, 3 điểm thiếu hụt có hành động khắc phục (A8/A1). | Dữ liệu ứng cứu thật khi nhận việc |
| O-04 | Ngưỡng workload chưa chốt | Năng lực 32h/tuần/người + ngưỡng 75/90/100% là **ASSUMPTION** kế thừa v4-review (file 12 §1.2); A6 baseline 24h/27h — **3h chênh chưa giải trình** (X6: báo cáo cả hai); mức giảm sau công cụ là ASSUMPTION, đo lại sau 3 tháng | Đo thực tế sau 3 tháng vận hành theo ngưỡng v4-review §10.2; v4-review đính chính 3h chênh của A6 |
| O-05 | Hợp đồng “CHỜ TÍNH LẠI” | **ĐÃ LÀM MỘT PHẦN:** bổ sung dữ liệu giả lập nhất quán cho EPC-01/EPC-03/EPC-04/NTP-02 → 5 hợp đồng có hạng (A×2, B, C, D), 41 còn lại Insufficient Data (không sinh điểm giả). | Dữ liệu giao dịch đầy đủ cho 41 hợp đồng còn lại |
| O-06 | Hạng ở bảng Nhà thầu | Lấy trực tiếp từ `KPI.scorecard` theo band V1.1 (A ≥90 · B ≥75 · C ≥60 · D <60); hợp đồng chưa đủ dữ liệu hiển thị “—” (không bịa hạng) | Cùng O-05 |
| O-07 | Ngôn ngữ EN | **ĐÃ MỞ RỘNG:** EN cho chrome/nav/nút chính + toàn bộ 7 bước trình diễn (tiêu đề, lời thuyết trình, câu hỏi phản biện + gợi ý trả lời). Nội dung bản ghi giả lập giữ tiếng Việt (ghi rõ phạm vi trong BUILD-LOG). | Dịch nội dung bản ghi khi có yêu cầu trình diễn EN toàn phần |
| O-08 | Dữ liệu đủ quy mô | **ĐÃ LÀM:** nút chuyển fixture ↔ đủ quy mô (3.000 lao động) trong view Đánh giá; KPI tính lại ngay (smoke S24 kiểm chứng workers=3000, TRIR giữ 0,25). | — |

## 4. Đã xong trong demo (không backlog)

- Scorecard 4 đầu ra độc lập + band V1.1 (KPI.scorecard) — 68/68 test.
- Stop Work 4 bước, khôi phục CC, tần suất xác minh theo loại, Do Not Use 3 mức, RR-01 WorkPlan/EA (Rules).
- 6 route nghiệp vụ + Interview Presentation Mode 7 bước (`js/present.js`).
- Export JSON sạch (không còn `state.lang` trong state; ngôn ngữ chỉ giữ trong `CCC.I18N`).
