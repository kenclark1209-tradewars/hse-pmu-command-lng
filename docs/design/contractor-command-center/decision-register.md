# DECISION REGISTER — CONTRACTOR COMMAND CENTER (LNG NGHI SƠN) — PHIÊN BẢN V1.1
**Ngày:** 11/12/2026 · **Phiên bản:** V1.1 · **Verdict Independent Design Review (11/12/2026):** REVISE BEFORE IMPLEMENTATION — hồ sơ V1.0 đã sửa lên V1.1 theo verdict
**Trạng thái hồ sơ khi nộp lại:** READY FOR DESIGN RE-REVIEW — **KHÔNG tuyên bố PRODUCTION READY, KHÔNG tuyên bố OPERATIONALLY APPROVED, CHƯA phê duyệt viết code, CHƯA phê duyệt triển khai production**
**Nguồn giá trị quyết định V1.1:** `owner-decision-v1.1-source.md` trong cùng thư mục — toàn bộ 32 giá trị OWNER DECISION V1.1 do anh Nguyễn Bá Thắng gửi ngày 11/12/2026, theo 4 trạng thái: DESIGN ACCEPTED / DEMO PARAMETER / PENDING PROJECT APPROVAL / VERIFIED REQUIREMENT. Register này ghi nguyên văn các giá trị đó; không tự bịa thêm giá trị nào.
**Phiếu quyết định:** `00-phieu-quyet-dinh.md` trong cùng thư mục ĐÃ CẬP NHẬT theo OWNER DECISION V1.1 (11/12/2026, wave 2 — đủ 32 dòng "Anh chốt (OWNER DECISION V1.1)"). Register này là bản đăng ký đối chiếu, không thay thế phiếu. Cả hai file cùng được đưa lên nhánh review `design/contractor-command-center-v1` (thư mục `docs/design/contractor-command-center/`) cùng bộ hồ sơ thiết kế, Draft PR, không merge.

## 0. Phạm vi, quy ước và lưu ý đọc

- **Phạm vi:** toàn bộ quyết định còn mở của bộ hồ sơ thiết kế Contractor Command Center — 12 sản phẩm (BRS, FRS, đầu việc, kiến trúc, database/ERD, workflow, RACI, wireframe, KPI/scorecard, dữ liệu giả lập, test E2E, phân tích workload), trình duyệt tổng thể ngày 11/12/2026.
- **Tổng số quyết định: 32** — Q1–Q14 (14) · Q-KT1–Q-KT7 (7) · (a)–(e) (5) · X1–X6 (6). Nhóm chặn: **A: 7** (chặn code MVP) · **B: 21** (đổi được bằng tham số, không chặn MVP) · **C: 4** (quyết khi có dữ liệu thật / khi dự án chạy). Phân loại V1.1 (xem mục Phân loại A/B): loại **A (chỉ tham số MVP/giả lập): 16** · loại **B (chỉ chờ phê duyệt chính thức): 2** · loại **AB (cả hai): 14**.
- **Toàn bộ số liệu trong thiết kế là GIẢ ĐỊNH** (45 nhà thầu, 3.000 lao động, 5 khu vực, 12 nhân sự HSSE V4-A, 36 tháng GĐ1–GĐ3) — chưa phải dữ liệu thật. Mọi ngưỡng chưa duyệt đều là tham số PROPOSED, không được dùng làm căn cứ chặn/phạt cho tới khi phê duyệt.
- **Quy ước nguồn:** "nghiên cứu" = `quan-ly-nha-thau-nghien-cuu.md` (GĐ0, 11/12/2026); "BRS" = `01-brs.md`; "FRS" = `02-frs.md`; "file 03" = `03-dau-viec-ma-tran-chuc-nang.md`; "file 04" = `04-kien-truc-he-thong.html`; "file 05" = `05-database-schema-erd.html`; "file 06" = `06-workflow-state-machine.md`; "file 09" = `09-kpi-scorecard-canh-bao.md`; "file 12" = `12-phan-tich-workload.md`; "phiếu" = `00-phieu-quyet-dinh.md`.
- **"CHƯA CÓ ĐỀ XUẤT" — ĐÃ HẾT HIỆU LỰC Ở V1.1:** ở v1 có **7 quyết định/mục CHƯA CÓ ĐỀ XUẤT: Q11, X1, X2, X3, X4, X5 và M7** (M7 là mục con trong (e), không phải quyết định độc lập). Ở V1.1 cả 7 đã có lựa chọn của chủ sở hữu (xem khối V1.1 từng mục) — **không còn mục nào CHƯA CÓ ĐỀ XUẤT**. Các dòng "CHƯA CÓ ĐỀ XUẤT" còn lại trong thân các mục là ghi nhận lịch sử v1; giá trị hiện hành nằm trong khối V1.1 của từng mục.
- **Nhóm chặn:** A = phải chốt trước khi bắt đầu code MVP; B = chốt trong quá trình làm (đổi bằng tham số, không chặn MVP); C = chốt khi có dữ liệu thật / khi dự án chạy.
- **Chênh lệch giữa phiếu và file thiết kế** được ghi rõ trong từng mục liên quan và tổng hợp ở mục 4 cuối file — Register không tự chọn một bên khi hai nguồn khác nhau. Các chênh lệch D-1…D-8 của v1 đã được OWNER DECISION V1.1 giải quyết hoặc thay thế — xem hàng D-9 mới ở mục 4.
- **Quy ước đọc V1.1:** mỗi mục có hai lớp — "Phương án đề xuất + lý do" là **đề xuất v1 (lịch sử)**; khối **"V1.1 — Quyết định của chủ sở hữu (11/12/2026)"** là **giá trị hiện hành**. Khi cũ–mới mâu thuẫn, **chỉ áp dụng mới, không áp dụng đồng thời cả hai** (theo OWNER DECISION V1.1 §IV.5).
- **§0.4 — Phạm vi file này (V1.1):** Register V1.1 ghi đủ 32 giá trị owner + trạng thái + phạm vi phê duyệt + điều kiện trước vận hành + file bị ảnh hưởng. Register **không** sửa 12 sản phẩm thiết kế, không sửa phiếu quyết định, không tạo REVIEW-RESPONSE.md — các việc đó thuộc phạm vi worker khác trong vòng sửa V1.1.

## Bảng tổng hợp 32 quyết định

| Mã | Nhóm | Loại | Lựa chọn cũ (v1) | Lựa chọn V1.1 (owner 11/12/2026) | Trạng thái V1.1 |
|---|---|---|---|---|---|
| Q1 | A | AB | (2) Mode 2 EPC + Mode 1 bảo trì nhỏ + Mode 3 mua hàng | (2) có điều chỉnh — Mode 2 mặc định EPC; Mode 1 khi chịu HSE-MS CĐT/vận hành; Mode 3 chỉ khi đủ điều kiện; quyết Mode riêng từng hợp đồng; đa Mode trong một hợp đồng | DESIGN ACCEPTED |
| Q3 | A | AB | (1) P-A: A2 thường, A1 có điều kiện + Do Not Use, A4 đóng NCR | P-A SỬA ĐỔI (thay P-A cũ) — A6 đóng NCR thường; NCR Major: A1/người ủy quyền phê duyệt đóng; Do Not Use: cấp có thẩm quyền hợp đồng/GĐDA quyết; EPC cấp PTW (Mode 2); Authority Matrix chung | DESIGN ACCEPTED |
| Q4 | A | A | (1) Database động ngay từ MVP, phương án A | (1) — DB động ngay từ MVP; Vercel + PostgreSQL, ưu tiên Supabase; Demo/Ops tách riêng | DESIGN ACCEPTED |
| Q9 | A | AB | (1) V4A | V4A làm baseline thiết kế; SEC ngoài biên chế, cần BQLDA xác nhận | DESIGN ACCEPTED + PENDING PROJECT APPROVAL (SEC) |
| Q-KT4 | A | A | (1) Không nghiên cứu SaaS thêm | (1) — tự phát triển tiếp, không vòng SaaS mới | DESIGN ACCEPTED |
| Q-KT6 | A | AB | (1) Chỉ lưu hash + log truy cập | Phương án MỚI — không lưu số gốc mặc định; Worker ID nội bộ; HMAC có khóa bí mật nếu cần chống trùng | DESIGN ACCEPTED + PENDING PROJECT APPROVAL (chính sách dữ liệu) |
| (d) | A | AB | (1) Portal bắt buộc + leo thang khi lỗi >30%/2 tuần | (1) có cơ chế dự phòng — portal là kênh chính thức đề xuất đưa vào hợp đồng EPC; mục tiêu demo 90%/90%; bỏ mô hình hòa vốn 21% | DESIGN ACCEPTED + DEMO PARAMETER (90%/90%) + PENDING PROJECT APPROVAL (điều khoản hợp đồng EPC) |
| Q2 | B | AB | (3) Mẫu 423-01 làm dự thảo, đối chiếu bản chính thức | (3) có điều chỉnh — tách 5 thành phần (Capability Assessment / Performance Rating / Critical Control Status / Operating Eligibility / Contractual Status); không loại/khóa hạng tự động | DESIGN ACCEPTED + PENDING PROJECT APPROVAL (tiêu chí bắt buộc/đối chiếu 423-01) |
| Q5 | B | AB | (1) 0200V + 0002V trước, rồi NCR/CAPA, bridging, đánh giá cuối + rút quân | Mở rộng + đổi thứ tự — P0 (10 quy trình) trước khi dùng nghiệp vụ tương ứng; P1 (7 quy trình) trước giai đoạn liên quan | DESIGN ACCEPTED + PENDING PROJECT APPROVAL (từng quy trình trước khi dùng) |
| Q6 | B | AB | (1) Kiểm tra hằng tháng + audit hằng quý; NCR major/minor/observation; TRIR 0,18; KPI dẫn đầu 90% | Sửa đổi theo rủi ro — không quy định cứng tần suất audit; TRIR 0,18 chỉ là tham số tham chiếu lịch sử; KPI hành chính mục tiêu demo 90–95%; kiểm soát trọng yếu phải đủ 100% | DESIGN ACCEPTED + DEMO PARAMETER (90–95%; TRIR tham chiếu) |
| Q7 | B | A | (1) Xây bộ 10–12 Life-Saving Rules | (1) — bộ quy tắc cấp dự án; ưu tiên 10 nhóm rủi ro; phân biệt với Critical Control/kỷ luật; không sa thải tự động | DESIGN ACCEPTED |
| Q8 | B | A | (1) Song ngữ Việt–Anh (trường dữ liệu chính) | (1) mở rộng — i18n ngay từ MVP; VI mặc định; chuyển VI/EN toàn giao diện vận hành chính; không hiển thị song ngữ mọi nút/bảng | DESIGN ACCEPTED |
| Q10 | B | AB | (1) BQLDA cam kết bằng văn bản, ngân sách SEC trong ngân sách HSE | (1) làm giả định ngân sách — SEC ngoài 12, 55 tr/tháng là giả định; BQLDA CHƯA cam kết bố trí SEC | DEMO PARAMETER (giả định ngân sách) + PENDING PROJECT APPROVAL (cam kết bố trí SEC) |
| Q11 | B | A | **CHƯA CÓ ĐỀ XUẤT** (chọn P-1 / P-2 / P-3) | Phương án MỚI (thay P-1/P-2/P-3) — EPC phê duyệt SWMS trong Mode 2; CĐT kiểm tra tuân thủ + kiểm soát trọng yếu; Owner hold point/HSE concurrence cho việc đặc biệt | DESIGN ACCEPTED |
| Q12 | B | AB | (3) Lấy NSRP-0120 (4h/5d/20d/60d) làm chuẩn duy nhất | (3) + phân tầng — 4h thông báo ban đầu (sự cố lớn/tiềm năng cao, tham số demo); 24h báo cáo sơ bộ nếu quy trình yêu cầu; 5d/20d/60d tham chiếu 0120 | DESIGN ACCEPTED + DEMO PARAMETER (4h) + VERIFIED REQUIREMENT (0120) + PENDING PROJECT APPROVAL (xác nhận 0120) |
| Q13 | B | A | (1) Ghi rõ bằng văn bản trong hợp đồng EPC + NCR/CAPA | (1) — CĐT kiểm chứng/yêu cầu khắc phục/dừng việc không an toàn/chế tài theo hợp đồng; EPC quản lý thầu phụ; kỷ luật lao động thuộc người sử dụng lao động | DESIGN ACCEPTED |
| Q14 | B | A | (1) A10 >100% sau 3 tháng → DCC BQLDA + A9; kéo dài >1 tháng → thuê ngoài | (1) kích hoạt sớm hơn — cảnh báo khi dự báo vượt 85–90%; DCC BQLDA ưu tiên; 3 tháng là mốc đánh giá lại | DESIGN ACCEPTED |
| Q-KT1 | B | AB | (1) RPO ≤24h / RTO ≤4h / khả dụng 99% | Phân tầng — demo: RPO ≤24h / RTO ≤4h / 99%; vận hành thật đánh giá chặt hơn cho dữ liệu quyết định/Stop Work/bằng chứng | DEMO PARAMETER (baseline demo) + PENDING PROJECT APPROVAL (SLA thật) |
| Q-KT2 | B | A | (1) Trong app + email; gộp ngày việc thường, báo ngay việc khẩn | (1) mở rộng — trong app + email; gộp ngày việc thường; khẩn gửi ngay + xác nhận tiếp nhận + leo thang; kênh hiện trường độc lập theo ERP; retry/chống trùng | DESIGN ACCEPTED |
| Q-KT3 | B | A | (1) Duyệt toàn bộ gói (quy tắc xung đột offline + cả 5 thực thể PROPOSED) | (1) sửa quy tắc xung đột — duyệt 5 thực thể; mã giao dịch duy nhất + phiên bản dữ liệu; giữ đủ phiên bản xung đột; dừng việc tại hiện trường hiệu lực ngay | DESIGN ACCEPTED |
| Q-KT5 | B | A | (1) Giữ "Suy giảm" riêng + giữ các trạng thái PROPOSED | (1) mở rộng — 6 trạng thái: Chưa xác minh / Có hiệu lực / Suy giảm / Mất hiệu lực / Chờ xác minh lại / Hết hiệu lực | DESIGN ACCEPTED |
| Q-KT7 | B | A | (1) Chặn huy động mới + chặn mời thầu tiếp, không dừng thi công | (1) sửa trạng thái vòng đời — tách Prequalification Status / Contract Lifecycle / Operating Eligibility; sửa ví dụ NTP-27 | DESIGN ACCEPTED |
| (a) | B | A | (1) Giữ nguyên ứng cứu rải vào PH8/PH9/PH10 | (2) — Emergency Readiness Workspace riêng cho A8, dùng chung dữ liệu, không nhân bản | DESIGN ACCEPTED |
| (b) | B | AB | (1) Nội suy tuyến tính theo mốc ví dụ file 09 §3.3 — CHỈ LÀ KHUNG DỰ THẢO | (2) band điểm minh bạch — trọng số mới 30/25/15/15/15; không cho 100 điểm khi không có dữ liệu (N/A) | DESIGN ACCEPTED + DEMO PARAMETER (trọng số demo) + PENDING PROJECT APPROVAL (xác nhận trước khi dùng thật) |
| (e) | B | AB | (1) Cập nhật toàn bộ viện dẫn theo văn bản hiện hành (trừ M7: CHƯA CÓ ĐỀ XUẤT) | (1) — rà soát M1–M10 + mâu thuẫn mới; M7: yêu cầu tiếng Anh theo vị trí/nhiệm vụ/giao diện/rủi ro | DESIGN ACCEPTED + VERIFIED REQUIREMENT (kiểm chứng văn bản) + PENDING PROJECT APPROVAL (không chế tài trên viện dẫn chưa kiểm chứng) |
| X1 | B | A | **CHƯA CÓ ĐỀ XUẤT** | (2) — tài khoản riêng theo nhu cầu/phạm vi hợp đồng | DESIGN ACCEPTED |
| X2 | B | A | **CHƯA CÓ ĐỀ XUẤT** | (1) — chặn cứng PSSR; không nút override cho tồn tại trọng yếu | DESIGN ACCEPTED |
| X3 | B | A | **CHƯA CÓ ĐỀ XUẤT** | (1) — chặn cứng thiết bị; không cho giám sát tự override kiểm định bắt buộc | DESIGN ACCEPTED |
| (c) | C | AB | (1) Khung tư vấn giám sát dự phòng ký sẵn | (4) có giới hạn — khung dự phòng + đào tạo chéo + điều phối theo rủi ro + giảm kiểm tra trùng lặp; kích hoạt khi dự báo thiếu người; 300 triệu CHƯA phê duyệt | DESIGN ACCEPTED + PENDING PROJECT APPROVAL (ngân sách 300 triệu) |
| X4 | C | B | **CHƯA CÓ ĐỀ XUẤT** | (3) — giữ sẵn cấu trúc an ninh cảng + tích hợp ISPS; xác nhận phạm vi với cảng vụ trước khi phê duyệt yêu cầu vận hành | PENDING PROJECT APPROVAL (xác nhận ISPS) + DESIGN ACCEPTED (giữ sẵn cấu trúc) |
| X5 | C | B | **CHƯA CÓ ĐỀ XUẤT** | (3) — xác định diện đội theo pháp luật/loại công trình/giai đoạn/phương án PCCC/ý kiến cơ quan; hệ thống hỗ trợ cả hai diện + EPC + thuê ngoài | PENDING PROJECT APPROVAL (xác định diện đội) + DESIGN ACCEPTED (hỗ trợ đa diện) |
| X6 | C | A | (1) Giữ 27 giờ làm baseline A6 | Đối chiếu minh bạch — báo cáo cả hai kịch bản 24 và 27 giờ; 24h = tổng đầu việc liệt kê; 3h chưa giải trình thể hiện riêng; 27h = baseline bảo thủ cho stress test | DESIGN ACCEPTED |

---

## PHÂN LOẠI A/B (V1.1) — QUYẾT ĐỊNH MVP GIẢ LẬP vs YÊU CẦU PHÊ DUYỆT CHÍNH THỨC

Hai loại này khác nhau, không lẫn — theo 4 trạng thái của OWNER DECISION V1.1 (§0):

- **Loại A — Quyết định phát triển MVP giả lập:** giá trị chỉ áp dụng cho dữ liệu/thiết kế giả lập (tham số demo, cấu trúc hệ thống, quy tắc vận hành trong MVP). Tương ứng chủ yếu với trạng thái **DEMO PARAMETER** và các quyết định **DESIGN ACCEPTED** thuần thiết kế. Không cần thêm phê duyệt chính thức nào để đưa vào MVP.
- **Loại B — Yêu cầu được dự án phê duyệt áp dụng chính thức:** giá trị (hoặc phần áp dụng thật của nó) cần cấp có thẩm quyền của dự án phê duyệt/xác nhận trước khi vận hành thật. Tương ứng với trạng thái **PENDING PROJECT APPROVAL** (và **VERIFIED REQUIREMENT** — yêu cầu có căn cứ đã kiểm chứng, không mặc nhiên đồng nghĩa đã được phê duyệt áp dụng cho dự án).
- **Loại AB — Cả hai:** một phần giá trị là tham số MVP, phần còn lại (áp dụng thật) chờ phê duyệt chính thức. Hai phần phải được theo dõi riêng: phần A dùng được ngay trong MVP; phần B chưa được dùng làm căn cứ chặn/phạt/vận hành thật cho tới khi phê duyệt.

| Mã | Trạng thái V1.1 | Loại | Vì sao xếp loại đó |
|---|---|---|---|
| Q1 | DESIGN ACCEPTED | AB | Khung Mode + đa Mode là thiết kế; quyết Mode riêng từng hợp đồng là quy trình dự án |
| Q2 | DESIGN ACCEPTED + PENDING PROJECT APPROVAL | AB | Khung 5 thành phần là thiết kế; tiêu chí bắt buộc/điều kiện loại trừ cần phê duyệt; đối chiếu 423-01 chính thức |
| Q3 | DESIGN ACCEPTED | AB | Authority Matrix là thiết kế; Do Not Use do cấp có thẩm quyền hợp đồng/GĐDA quyết (tham vấn hợp đồng + pháp lý) |
| Q4 | DESIGN ACCEPTED | A | Kiến trúc là baseline thiết kế; production/dữ liệu thật/dịch vụ trả phí chưa duyệt và không thuộc quyết định này |
| Q5 | DESIGN ACCEPTED + PENDING PROJECT APPROVAL | AB | Thứ tự P0/P1 là thiết kế; từng quy trình mới cần phê duyệt trước khi dùng |
| Q6 | DESIGN ACCEPTED + DEMO PARAMETER | AB | Cách tiếp cận theo rủi ro là thiết kế; mục tiêu demo 90–95% và TRIR 0,18 tham chiếu là tham số |
| Q7 | DESIGN ACCEPTED | A | Nội dung bộ quy tắc là thiết kế; không có cửa phê duyệt riêng nào được nêu |
| Q8 | DESIGN ACCEPTED | A | i18n là quyết định thiết kế |
| Q9 | DESIGN ACCEPTED + PENDING PROJECT APPROVAL | AB | V4A là baseline thiết kế; SEC cần BQLDA xác nhận |
| Q10 | DEMO PARAMETER + PENDING PROJECT APPROVAL | AB | 55 tr/tháng là giả định ngân sách (tham số); cam kết bố trí SEC cần xác nhận |
| Q11 | DESIGN ACCEPTED | A | Luồng SWMS + Authority Matrix là thiết kế; thẩm quyền theo Mode/hợp đồng |
| Q12 | DESIGN ACCEPTED + DEMO PARAMETER + VERIFIED REQUIREMENT + PENDING PROJECT APPROVAL | AB | Phân tầng mốc là thiết kế; mốc 4h là tham số demo; 5d/20d/60d tham chiếu 0120 (đã kiểm chứng nguồn); xác nhận 0120 + nghĩa vụ pháp luật/bên cho vay cần xác định riêng trước vận hành |
| Q13 | DESIGN ACCEPTED | A | Ranh giới can thiệp là quy tắc thiết kế; áp dụng theo hợp đồng/pháp luật |
| Q14 | DESIGN ACCEPTED | A | Ngưỡng cảnh báo/kích hoạt là thiết kế; thuê ngoài chỉ là phương án chuẩn bị |
| Q-KT1 | DEMO PARAMETER + PENDING PROJECT APPROVAL | AB | Baseline demo là tham số; SLA thật cần đánh giá/phê duyệt riêng |
| Q-KT2 | DESIGN ACCEPTED | A | Kênh/quy tắc thông báo là cấu hình thiết kế |
| Q-KT3 | DESIGN ACCEPTED | A | 5 thực thể + quy tắc xung đột là thiết kế hệ thống |
| Q-KT4 | DESIGN ACCEPTED | A | Hướng tự phát triển là quyết định quy trình thiết kế |
| Q-KT5 | DESIGN ACCEPTED | A | State machine 6 trạng thái là thiết kế |
| Q-KT6 | DESIGN ACCEPTED + PENDING PROJECT APPROVAL | AB | HMAC + Worker ID là thiết kế; chính sách dữ liệu theo pháp luật cần có trước khi dùng thật |
| Q-KT7 | DESIGN ACCEPTED | A | Quy tắc + tách 3 trạng thái là thiết kế; sửa NTP-27 trong mock/test |
| (a) | DESIGN ACCEPTED | A | Emergency Readiness Workspace là thiết kế |
| (b) | DESIGN ACCEPTED + DEMO PARAMETER + PENDING PROJECT APPROVAL | AB | Band + trọng số demo là tham số; xác nhận công thức/ngưỡng trước khi dùng thật |
| (c) | DESIGN ACCEPTED + PENDING PROJECT APPROVAL | AB | Biện pháp kết hợp là thiết kế; ngân sách 300 triệu chưa phê duyệt |
| (d) | DESIGN ACCEPTED + DEMO PARAMETER + PENDING PROJECT APPROVAL | AB | Hành vi portal + mục tiêu demo 90%/90% là thiết kế/tham số; điều khoản hợp đồng EPC cần phê duyệt |
| (e) | DESIGN ACCEPTED + VERIFIED REQUIREMENT + PENDING PROJECT APPROVAL | AB | Phương pháp rà soát là thiết kế; viện dẫn phải kiểm chứng, không chế tài trên viện dẫn chưa kiểm chứng |
| X1 | DESIGN ACCEPTED | A | Mô hình tài khoản là thiết kế |
| X2 | DESIGN ACCEPTED | A | Quy tắc chặn PSSR là thiết kế |
| X3 | DESIGN ACCEPTED | A | Quy tắc chặn thiết bị là thiết kế |
| (c) | DESIGN ACCEPTED + PENDING PROJECT APPROVAL | AB | Biện pháp kết hợp là thiết kế; ngân sách 300 triệu chưa phê duyệt |
| X4 | PENDING PROJECT APPROVAL + DESIGN ACCEPTED | B | Chỉ giữ sẵn cấu trúc (thiết kế tối thiểu); quyết định thật là xác nhận phạm vi ISPS với cơ quan có thẩm quyền |
| X5 | PENDING PROJECT APPROVAL + DESIGN ACCEPTED | B | Quyết định thật là xác định diện đội theo pháp luật/cơ quan; thiết kế chỉ hỗ trợ đa diện |
| X6 | DESIGN ACCEPTED | A | Cách báo cáo cả hai kịch bản là quy ước thiết kế/phân tích |

**Tổng cộng: A: 16 · B: 2 · AB: 14 = 32.** Không quyết định nào bị ghi là đã phê duyệt áp dụng chính thức cho vận hành (không có PRODUCTION READY, không có OPERATIONALLY APPROVED). Mọi phần ghi PENDING PROJECT APPROVAL đều chưa được dùng làm căn cứ chặn/phạt/vận hành thật.

## MẶC ĐỊNH CŨ ĐÃ BỊ THAY THẾ TRONG V1.1

Bảng này ghi rõ mặc định cũ nào đã bị thay thế bởi giá trị OWNER DECISION V1.1 — **không giữ mặc định cũ như thể vẫn còn hiệu lực**. Khi cũ–mới mâu thuẫn, chỉ áp dụng mới (OWNER DECISION V1.1 §IV.5).

| # | Quyết định | Mặc định cũ | Thay thế bởi (V1.1) | Căn cứ |
|---|---|---|---|---|
| 1 | Q4 | GĐ0: bắt đầu bằng dữ liệu tĩnh trong `content.json`, chuyển sang database/API khi dữ liệu lớn lên | Database động ngay từ MVP; Vercel + PostgreSQL, ưu tiên Supabase; Demo/Ops tách riêng database/storage/credentials/quyền | Nghiên cứu §6.5 Q4 → BRS §10 Q4 (đảo ngược từ v1) → OWNER DECISION V1.1 Q4 xác nhận (1) |
| 2 | Q3 | P-A cũ: A4 vận hành PTW/SIMOPS + đóng NCR; A1 quyết ngoại lệ Do Not Use | P-A SỬA ĐỔI: EPC cấp PTW (Mode 2); A4 điều phối/assurance; A6 đóng NCR thường; NCR Major: A1/người ủy quyền phê duyệt đóng; Do Not Use: cấp có thẩm quyền hợp đồng/GĐDA quyết, A1 chỉ đưa ý kiến HSE; một Authority Matrix chung cho API/workflow/RACI/UI/test | OWNER DECISION V1.1 Q3 |
| 3 | Q11 | P-1 / P-2 / P-3 (Area CM / IPMT / cả hai tuần tự) | Phương án MỚI: EPC phê duyệt SWMS trong Mode 2; CĐT kiểm tra tuân thủ hợp đồng + kiểm soát trọng yếu; Owner hold point/HSE concurrence cho việc đặc biệt | OWNER DECISION V1.1 Q11 |
| 4 | Q-KT6 | Chỉ lưu hash thường + log truy cập | Không lưu số gốc mặc định; Worker ID nội bộ; HMAC có khóa bí mật nếu cần chống trùng; hash/HMAC không phải dữ liệu đã ẩn danh | OWNER DECISION V1.1 Q-KT6 |
| 5 | Q2 | Điểm 0 ở bất kỳ mục nào = không đạt (loại nhà thầu) | Điều kiện loại trừ chỉ với tiêu chí bắt buộc đã được phê duyệt; không mặc định điểm 0 loại nhà thầu | OWNER DECISION V1.1 Q2 |
| 6 | Q2 / (b) + file 09 §3.3 | Chặn cứng G-1/G-2/G-3: khóa hạng tối đa C (kiểm soát trọng yếu mất hiệu lực / đình chỉ), D (tử vong) theo điểm | Không tự động khóa hạng C/D; xử lý an toàn ngay tại phạm vi bị ảnh hưởng, độc lập với điểm hiệu quả; không dùng điểm số để hợp thức hóa tiếp tục thi công khi mất kiểm soát trọng yếu | OWNER DECISION V1.1 Q2 + (b). Chi tiết cơ chế mới thuộc file 09 V1.1 (worker khác phụ trách); các tham chiếu G-1/G-2/G-3 trong Register này giữ nguyên văn v1 và đánh dấu CẦN ĐỐI CHIẾU LẠI trong phụ lục §7 |
| 7 | (b) | Nội suy tuyến tính + trọng số 25/25/20/15/15 (Lagging/Leading/Assurance/Compliance/Training) | Band điểm minh bạch + trọng số 30/25/15/15/15 (Critical Control 30; Verification/Monitoring/Assurance 25; Control of Work & SIMOPS 15; NCR/CAPA 15; Competency/Training/Compliance 15); không cho 100 điểm khi không có dữ liệu (N/A) | OWNER DECISION V1.1 (b) |
| 8 | Q5 | Thứ tự: 0200V + 0002V → NCR/CAPA → bridging → đánh giá cuối + rút quân | P0 (10 quy trình) trước khi dùng nghiệp vụ tương ứng; P1 (7 quy trình) trước giai đoạn liên quan; thêm MoC + Emergency Response vào P0 | OWNER DECISION V1.1 Q5 |
| 9 | Q6 | Kiểm tra mẫu hằng tháng + audit độc lập hằng quý; TRIR 0,18 làm mục tiêu; KPI dẫn đầu 90% | Audit theo rủi ro, không quy định cứng tần suất; TRIR 0,18 chỉ là tham số tham chiếu lịch sử; KPI hành chính mục tiêu demo 90–95%; kiểm soát trọng yếu phải đủ 100% | OWNER DECISION V1.1 Q6. Đồng thời giải quyết chênh lệch D-1 (hằng quý vs hằng năm không còn áp dụng) |
| 10 | Q-KT7 + NTP-27 | NTP-27 tiền kiểm "Hết hạn" → vòng đời "Tạm đình chỉ" (v1) | Tách 3 trạng thái: Prequalification Status / Contract Lifecycle / Operating Eligibility; sửa ví dụ NTP-27 trong mock + test để không mâu thuẫn | OWNER DECISION V1.1 Q-KT7 |
| 11 | (a) | Ứng cứu rải vào PH8/PH9/PH10 (giữ nguyên 12 phân hệ) | Emergency Readiness Workspace riêng cho A8, dùng chung dữ liệu, không nhân bản | OWNER DECISION V1.1 (a) |
| 12 | (c) | Khung tư vấn dự phòng ký sẵn, kích hoạt khi vị trí trống >2 tuần | Kết hợp (4): khung dự phòng + đào tạo chéo + điều phối theo rủi ro + giảm kiểm tra trùng lặp; kích hoạt khi dự báo thiếu người; ngân sách 300 triệu CHƯA phê duyệt | OWNER DECISION V1.1 (c) |
| 13 | (d) | Mô hình adoption: A10 chịu được 100 giao dịch/tuần cần ≥~21% giao dịch qua portal đúng chuẩn (ngưỡng hòa vốn workload) | Mô hình kết hợp khối lượng/tỷ lệ sử dụng/tỷ lệ lỗi/thời gian xử lý lại; không dùng ngưỡng hòa vốn workload làm mục tiêu chất lượng; mục tiêu demo 90% giao dịch qua portal + 90% hồ sơ đạt ngay lần đầu | OWNER DECISION V1.1 (d) |
| 14 | Q14 | Kích hoạt dự phòng sau khi A10 >100% liên tục 3 tháng | Cảnh báo khi dự báo vượt 85–90% năng lực; kích hoạt khi dự báo vượt năng lực/tồn đọng/chất lượng giảm; 3 tháng chỉ là mốc đánh giá lại | OWNER DECISION V1.1 Q14 |
| 15 | Q-KT3 | Quy tắc xung đột v1: trùng mã giữ bản đầu; cập nhật trạng thái cùng bản ghi → giữ cả hai, đánh dấu "xung đột" | Mỗi giao dịch mã duy nhất + phiên bản dữ liệu; không loại bỏ bản ghi khác nội dung chỉ vì trùng mã; giữ đủ phiên bản xung đột; không ghi đè phê duyệt/trạng thái an toàn; không phê duyệt huy động/gỡ dừng/đổi ngưỡng trên dữ liệu offline chưa xác nhận | OWNER DECISION V1.1 Q-KT3 |
| 16 | Q10 | (1) BQLDA cam kết bằng văn bản, ngân sách SEC trong ngân sách HSE | (1) làm giả định ngân sách: 55 tr/tháng là giả định (không phải lương/chi phí duyệt); chi phí SEC thể hiện trong tổng HSSE dù hạch toán HSE hay BQLDA; BQLDA CHƯA cam kết bố trí SEC | OWNER DECISION V1.1 Q10 |
| 17 | Q12 | Bỏ mốc 24h, lấy NSRP-0120 làm chuẩn duy nhất | (3) + phân tầng: 4h thông báo ban đầu (sự cố lớn/tiềm năng cao); 24h báo cáo sơ bộ nếu quy trình yêu cầu; 5d/20d/60d tham chiếu 0120 | OWNER DECISION V1.1 Q12 |
| 18 | X6 | Giữ 27 giờ làm baseline A6 | Báo cáo cả hai kịch bản 24 và 27 giờ; 24h = tổng đầu việc liệt kê; 3h chưa giải trình thể hiện riêng; 27h = baseline bảo thủ cho stress test | OWNER DECISION V1.1 X6 |
| 19 | Q-KT1 | Chốt RPO ≤24h / RTO ≤4h / 99% | Phân tầng: baseline demo giữ nguyên; vận hành thật đánh giá chặt hơn cho dữ liệu quyết định/Stop Work/bằng chứng trước khi chọn SLA | OWNER DECISION V1.1 Q-KT1 |
| 20 | (e) / M7 | M7 CHƯA CÓ ĐỀ XUẤT — yêu cầu tiếng Anh với HSE nhà thầu phụ (0250 §5.6) | Xác định yêu cầu tiếng Anh theo vị trí/nhiệm vụ/giao diện phối hợp/rủi ro giao tiếp; không mặc định mọi HSE Officer thầu phụ phải thông thạo tiếng Anh | OWNER DECISION V1.1 (e)/M7 |
| 21 | Q-KT5 | "Suy giảm" riêng + trạng thái PROPOSED chưa liệt kê đầy đủ | 6 trạng thái đầy đủ: Chưa xác minh / Có hiệu lực / Suy giảm / Mất hiệu lực / Chờ xác minh lại / Hết hiệu lực; "Suy giảm" chỉ khi tiêu chí tối thiểu + bằng chứng | OWNER DECISION V1.1 Q-KT5 |

---

# NHÓM A — QUYẾT NGAY ĐỂ BẮT ĐẦU CODE MVP (CHẶN GĐ0)

## Q1 — Mode (1/2/3) cho từng gói thầu, hay mặc định Mode 2 cho tất cả?
- **Câu hỏi:** Áp dụng Contract Mode nào cho từng gói thầu?
- **Phương án đề xuất + lý do:** Lựa chọn (2) — Mode 2 cho EPC thi công trên công trường chủ đầu tư; xem xét Mode 1 cho gói bảo trì/sửa đổi nhỏ trong khu vực vận hành; Mode 3 chỉ cho mua hàng/hàng hoá, không áp cho thi công (theo IOGP 423 §2.3). Mode quyết định HSE-MS của bên nào điều hành, ai verification, ai monitoring. *Nguồn: nghiên cứu §6.5 Q1; BRS §10 Q1; file 06 §1.3 Q1.*
- **Phương án thay thế:** (1) Mặc định Mode 2 cho tất cả; (3) Quyết Mode riêng từng gói thầu bằng văn bản, không có mặc định chung.
- **Ưu điểm / Nhược điểm:** (2) đúng Mode theo rủi ro từng gói, nhưng phải phân loại từng gói trước; (1) đơn giản nhất nhưng sai Mode cho gói bảo trì/mua hàng; (3) linh hoạt nhất nhưng phải quyết từng gói trước khi thiết kế phân quyền của gói đó.
- **Tác động nếu lựa chọn sai:** HSE-MS của bên sai điều hành công việc; verification/monitoring giao nhầm bên; phân hệ 2, 3, 4 thiết kế sai theo Mode. Lưu ý: BRS M10 (một tổng thầu chính duy nhất hay nhiều gói thầu) cũng chưa xác nhận — xem cùng Q1.
- **V1.1 — Quyết định của chủ sở hữu (11/12/2026):**
  - **Lựa chọn cũ (v1):** (2) Mode 2 cho EPC + Mode 1 cho bảo trì nhỏ + Mode 3 chỉ mua hàng.
  - **Lựa chọn V1.1:** (2) có điều chỉnh — Mode 2 là mặc định đề xuất cho EPC thi công; Mode 1 khi công việc chịu sự điều hành trực tiếp theo HSE-MS của chủ đầu tư/đơn vị vận hành; Mode 3 chỉ xem xét với phạm vi phù hợp điều kiện đánh giá Mode 3, không mặc định cho mọi mua hàng; mỗi hợp đồng phải có quyết định Mode riêng (căn cứ đánh giá rủi ro, năng lực nhà thầu, quyền kiểm soát công việc); hỗ trợ nhiều Mode theo địa điểm/phạm vi trong cùng một hợp đồng; không hard-code giả định một hay nhiều tổng thầu EPC.
  - **Căn cứ thay đổi:** Owner làm rõ Mode 3 không mặc định cho mua hàng, yêu cầu quyết Mode riêng từng hợp đồng và đa Mode trong một hợp đồng.
  - **Trạng thái V1.1:** DESIGN ACCEPTED.
  - **Phạm vi phê duyệt thiết kế:** Khung Mode + nguyên tắc quyết Mode từng hợp đồng + đa Mode — làm baseline thiết kế MVP; không phải phê duyệt Mode của bất kỳ hợp đồng cụ thể nào.
  - **Điều kiện cần xác nhận trước vận hành:** Quyết định Mode riêng từng hợp đồng (đánh giá rủi ro/năng lực/quyền kiểm soát) trước khi áp dụng.
  - **File / workflow / ERD / quyền / test bị ảnh hưởng:** 01-brs §10 + §9.3 (M10) + §7.3; 02-frs §8 + §4.2; 04 §9; 06 §1.3 + §4.4 + tiêu đề Mode 2 mặc định; 07 §5; 10-mock (trường Mode từng gói thầu); RTM §1.
- **Trạng thái V1.1:** DESIGN ACCEPTED. · **Nhóm chặn:** A (không thiết kế được phân quyền và Stage-Gate theo Mode; mọi yêu cầu phân quyền trong FRS phải ghi hai phương án).

## Q3 — Ai quyết cái gì (RACI vận hành công cụ)?
- **Câu hỏi:** Ai bấm "cho phép làm việc", ai quyết ngoại lệ Do Not Use, ai đóng NCR major, ai phê duyệt SWMS cuối cùng?
- **Phương án đề xuất + lý do:** Lựa chọn (1) — phương án P-A: A1 quyết ngoại lệ Do Not Use + cho phép làm việc khi có điều kiện; A2 quyết cho phép làm việc thông thường; A4 vận hành PTW/SIMOPS + đóng NCR sau xác minh (NCR Major cần A6 rà soát + A1 được báo trước khi đóng; A4 không đóng NCR do chính mình phát hiện nếu không có người thứ hai xác minh); A6 quản tiền kiểm + audit + thẻ điểm. *Nguồn: nghiên cứu §6.5 Q3; BRS §10 Q3; file 06 §3.2, §3.3; file 07 RACI.*
- **Phương án thay thế:** (2) P-B: A1 quyết mọi trường hợp cho phép làm việc; (3) P-C: A4 bấm "cho phép làm việc". Ngoài ra file 06 §3.3 ghi chú: nếu chốt khác thì A6 đóng NCR cũng là phương án đã nêu (chỉ đổi actor ở chuyển 3.4/3.5, không đổi trạng thái hay bằng chứng); file 04 §9 giữ tham số `NCR_CLOSER` cho tới khi chốt.
- **Ưu điểm / Nhược điểm:** P-A phân tải hợp lý, A1 chỉ giữ các quyết định có điều kiện/ngoại lệ; P-B chặt nhất nhưng A1 thành nút thắt, chậm khi A1 vắng (chỉ backup bằng ủy quyền văn bản từng đợt theo file 07 §4); P-C sai nguyên tắc (A4 là điều phối/kiểm chứng, không phải người chịu trách nhiệm cuối về readiness; A4 đã 92% tải).
- **Tác động nếu lựa chọn sai:** Chọn P-B thì A1 quá tải, phê duyệt chậm; chọn P-C thì phá nguyên tắc phân quyền Mode 2. Ngoại lệ Do Not Use có cần Giám đốc Dự án đồng phê duyệt cho EPC tổng thầu không vẫn chưa rõ (FRS FR-11.3: TO BE CONFIRMED) — chốt kèm trong Q3.
- **V1.1 — Quyết định của chủ sở hữu (11/12/2026):**
  - **Lựa chọn cũ (v1):** (1) P-A — A2 thường, A1 có điều kiện + Do Not Use, A4 đóng NCR.
  - **Lựa chọn V1.1:** P-A SỬA ĐỔI, thay thế P-A cũ — A2 xác nhận HSE readiness thông thường trong phạm vi ủy quyền; A1 quyết readiness có điều kiện chỉ với tồn tại không trọng yếu được xử lý sau; EPC chịu trách nhiệm thực thi/giám sát/cấp PTW theo hệ thống áp dụng trong Mode 2; A4 điều phối Control of Work, PTW assurance, SIMOPS, giao diện, không làm thay EPC; A6 quản NCR/CAPA, phân cấp, quyết đóng NCR thông thường sau xác minh độc lập phù hợp; NCR Major: A6 rà soát, chuyên gia/trưởng khu có năng lực xác minh, A1 hoặc người được ủy quyền hợp lệ phê duyệt đóng; Do Not Use/ngoại lệ: A6 đánh giá, A1 đưa ý kiến HSE, cấp có thẩm quyền hợp đồng/GĐDA quyết (tham vấn hợp đồng + pháp lý); mọi người có quyền dừng việc không an toàn; lệnh dừng của CĐT chỉ gỡ bởi người có thẩm quyền sau xác minh đủ điều kiện khôi phục, EPC không tự gỡ; tách rõ HSE readiness / quyền cấp PTW / quyền cho phép bắt đầu / quyền gỡ Stop Work / quyền đình chỉ hợp đồng; một Authority Matrix có phiên bản dùng chung cho API, workflow, RACI, UI, test; không ngoại lệ với yêu cầu pháp luật/kiểm soát an toàn bắt buộc.
  - **Căn cứ thay đổi:** Owner tách rõ 5 quyền và chuyển quyền đóng NCR thường sang A6, quyền quyết Do Not Use sang cấp có thẩm quyền hợp đồng/GĐDA; EPC cấp PTW trong Mode 2 (khác P-A cũ: A4 vận hành PTW). Đồng thời giải quyết chênh lệch D-6 (người đóng NCR).
  - **Trạng thái V1.1:** DESIGN ACCEPTED.
  - **Phạm vi phê duyệt thiết kế:** P-A sửa đổi + Authority Matrix làm baseline thiết kế MVP.
  - **Điều kiện cần xác nhận trước vận hành:** Ủy quyền phải hợp lệ (A2 trong phạm vi ủy quyền; A1/người ủy quyền phê duyệt đóng NCR Major); quyết Do Not Use cần tham vấn hợp đồng + pháp lý.
  - **File / workflow / ERD / quyền / test bị ảnh hưởng:** 01-brs §10; 02-frs §8; 04 §9; 05 §8; 06 §3.2 + §3.3 + §3.6.2 + §1.3; 07 §5 + toàn bộ ma trận RACI + Authority Matrix mới; 08 màn hình "Quyết định đang chờ"; 11 §9; RTM §5.
- **Trạng thái V1.1:** DESIGN ACCEPTED. · **Nhóm chặn:** A (không phân quyền được trong hệ thống; tham số `GATE_APPROVER` / `DNU_APPROVER` chưa có giá trị thì không code được module phê duyệt).

## Q4 — Nơi lưu dữ liệu động của công cụ (kiến trúc backend)?
- **Câu hỏi:** Dữ liệu động (danh sách nhà thầu, trạng thái, KPI theo thời gian) lưu ở đâu?
- **Phương án đề xuất + lý do:** Lựa chọn (1) — database động ngay từ MVP, phương án A: Vercel + serverless + Postgres quản lý (Supabase/Neon) + object storage. Lý do: Stage-Gate khóa cứng, cảnh báo hết hạn, leo thang tự động đều cần dữ liệu động theo thời gian thực; nhập một lần dùng nhiều nơi không làm được trên file tĩnh; dữ liệu tĩnh chỉ phù hợp cho nội dung tham chiếu (59 quy trình), không phù hợp cho trạng thái vận hành. Phương án A khớp hạ tầng hiện có, tách Demo/Ops bằng 2 project, không thêm gánh vận hành máy chủ cho Ban vốn đã 97–99% tải. *Nguồn: BRS §10 Q4; file 04 §5 (khuyến nghị phương án A); nghiên cứu §6.5 Q4 — lưu ý gợi ý GĐ0 gốc là lựa chọn (3) dưới đây, BRS đã đảo ngược.*
- **Phương án thay thế:** (2) Phương án B: dồn hệ thống lên 1 máy chủ thuê riêng (VPS) + 1 người vận hành — chỉ làm dự phòng, kèm điều kiện thuê ngoài vận hành + sao lưu ngoài máy; (3) Bắt đầu bằng dữ liệu tĩnh trong `content.json` rồi chuyển sang database/API khi dữ liệu lớn lên (gợi ý GĐ0 gốc); (4) Mua SaaS HSE có sẵn thay vì tự xây backend (xem Q-KT4).
- **Ưu điểm / Nhược điểm:** (1) vận hành thấp, sao lưu/bảo mật do nhà cung cấp lo, mở rộng bằng cấu hình; rủi ro lớn nhất là phụ thuộc nhà cung cấp mức vừa và chi phí tăng nếu ảnh/bằng chứng phình to. (2) chi phí cố định thấp, dễ dự toán, nhưng vận hành cao, bảo mật phụ thuộc tay nghề người dựng máy, một điểm hỏng duy nhất (máy) + một người vận hành duy nhất. (3) khởi đầu rẻ, không cần hạ tầng mới, nhưng không làm được Stage-Gate khóa cứng/dashboard thời gian thực/cảnh báo tự động. (4) chưa được nghiên cứu — xem Q-KT4.
- **Tác động nếu lựa chọn sai:** Chọn (3) thì phân hệ 4 (Stage-Gate khóa cứng), phân hệ 1 (dashboard thời gian thực), cảnh báo/leo thang tự động đều không làm được — công cụ còn lại chỉ là danh sách tra cứu, mục tiêu O2/O3 (BRS §2.1) không đạt; chọn (2) thì cả hệ thống phụ thuộc 1 máy + 1 người. Chi phí thật chưa có trong file nào — chỉ nêu bậc Thấp–Trung bình cho phương án A, con số thật là TO BE CONFIRMED sau khi chọn gói dịch vụ.
- **V1.1 — Quyết định của chủ sở hữu (11/12/2026):**
  - **Lựa chọn cũ (v1):** (1) Database động ngay từ MVP, phương án A (Vercel + serverless + Postgres quản lý).
  - **Lựa chọn V1.1:** (1) — Vercel cho frontend/API phù hợp; PostgreSQL quản lý, ưu tiên đánh giá Supabase (Auth, RLS, Object Storage tích hợp); database động ngay từ MVP; Demo và Operations tách riêng database/storage/credentials/quyền truy cập; hỗ trợ mobile/iPad, offline capture, đồng bộ có kiểm soát; cơ chế xuất dữ liệu/sao lưu/khôi phục; không tạo dịch vụ trả phí, không đưa dữ liệu thật lên hệ thống, không triển khai production khi chưa được duyệt.
  - **Căn cứ thay đổi:** Owner xác nhận phương án A, ưu tiên Supabase, tách Demo/Ops. Đồng thời giải quyết chênh lệch D-5 (tĩnh trước hay động ngay): owner xác nhận động ngay.
  - **Trạng thái V1.1:** DESIGN ACCEPTED.
  - **Phạm vi phê duyệt thiết kế:** Kiến trúc backend làm baseline thiết kế MVP.
  - **Điều kiện cần xác nhận trước vận hành:** Không production/không dữ liệu thật/không dịch vụ trả phí khi chưa được duyệt riêng.
  - **File / workflow / ERD / quyền / test bị ảnh hưởng:** 01-brs §10; 02-frs §3.1 PF-01 + §8; 04 §5 + §6 + §9; 05 §4; 12 §9.1/§9.2.
- **Trạng thái V1.1:** DESIGN ACCEPTED. · **Nhóm chặn:** A (toàn bộ kiến trúc GĐ0–GĐ3 (file 04) không bắt đầu được; hệ thống kiểm soát ra vào có nối được với portal không — file 12 G9, SEC tiết kiệm 1,5 giờ — cũng phụ thuộc quyết định này).

## Q9 — Chọn V4A hay V4B cho biên chế Ban HSSE?
- **Câu hỏi:** Tổ chức Ban HSSE theo Phương án V4A (12 người) hay V4B?
- **Phương án đề xuất + lý do:** Lựa chọn (1) — V4A: A4 chuyên trách Control of Work, SEC ngoài biên chế từ T1, A2 ở 89% tải thay vì 102% ở V4B (lý do v4-review §5.4). *Nguồn: BRS §10 Q9; v4-review §13.1.*
- **Phương án thay thế:** (2) V4B — A4 gộp vào Phó ban + tư vấn bán thời gian, an ninh trong biên chế 12.
- **Ưu điểm / Nhược điểm:** V4A có người chuyên trách Control of Work và an ninh có chủ từ T1, A2 còn đệm; V4B tiết kiệm biên chế trên giấy nhưng A2 lên 102% tải, không chấp nhận được làm trạng thái ổn định (file 12 §6.2).
- **Tác động nếu lựa chọn sai:** Chọn V4B thì A4 không còn, A2 kiêm Control of Work + tư vấn 3 ngày/tuần — toàn bộ FRS phân hệ 5 phải viết lại; ngân sách và RACI đổi theo.
- **V1.1 — Quyết định của chủ sở hữu (11/12/2026):**
  - **Lựa chọn cũ (v1):** (1) V4A.
  - **Lựa chọn V1.1:** V4A làm baseline thiết kế — 12 nhân sự; giữ A4 chuyên trách Control of Work & Interface, A6 System & Assurance Lead, A9 đào tạo/năng lực, A10 hồ sơ/dữ liệu; SEC ngoài biên chế 12 người, là điều kiện nguồn lực cần BQLDA xác nhận; hệ thống phải hỗ trợ thay đổi tổ chức/kiêm nhiệm/ủy quyền/backup/phạm vi mà không viết lại toàn bộ phần mềm.
  - **Căn cứ thay đổi:** Owner chốt V4A làm baseline, giữ nguyên 5 vai trò chuyên trách.
  - **Trạng thái V1.1:** DESIGN ACCEPTED + PENDING PROJECT APPROVAL (điều kiện SEC).
  - **Phạm vi phê duyệt thiết kế:** V4A làm baseline thiết kế MVP.
  - **Điều kiện cần xác nhận trước vận hành:** BQLDA xác nhận nguồn lực SEC trước vận hành.
  - **File / workflow / ERD / quyền / test bị ảnh hưởng:** 01-brs §10 + §1.2 + §9.1; 02-frs §8; 07 §4.1/§4.3 + §5; 12 §2.1/§2.2/§4.2/§6.2/§8.
- **Trạng thái V1.1:** DESIGN ACCEPTED + PENDING PROJECT APPROVAL (điều kiện SEC). · **Nhóm chặn:** A (vai trò A4/SEC trong phân quyền — FRS §3.2 — chưa chốt; ma trận RACI và backup chưa đóng được).

## Q-KT4 — Có nghiên cứu phương án mua SaaS HSE có sẵn trước khi chốt Q4 không?
- **Câu hỏi:** Có cần nghiên cứu thêm phương án mua SaaS HSE có sẵn (thay vì tự xây lớp backend) trước khi chốt Q4 không?
- **Phương án đề xuất + lý do:** Lựa chọn (1) — không nghiên cứu thêm; chỉ nghiên cứu thêm nếu anh yêu cầu. Theo quy trình chuẩn, phải đối chiếu 2–3 nhà cung cấp đầu ngành trước khi đề xuất mua sẵn; tài liệu kiến trúc chưa nghiên cứu hướng đó nên không đề xuất mua sẵn. *Nguồn: file 04 Q-KT4.*
- **Phương án thay thế:** (2) Có — nghiên cứu 2–3 nhà cung cấp SaaS đầu ngành rồi mới chốt Q4; (3) Song song — vừa chuẩn bị tự xây vừa đối chiếu SaaS, chốt sau.
- **Ưu điểm / Nhược điểm:** (1) nhanh nhất, không lùi lộ trình, nhưng không có đối chiếu thị trường; (2)/(3) có cơ sở so sánh (chi phí thuê bao, mức khớp yêu cầu 12 phân hệ, khả năng xuất dữ liệu khi dừng thuê bao) nhưng Q4 lùi lại.
- **Tác động nếu lựa chọn sai:** Chọn (2)/(3) mà không tính tới thì Q4 lùi cho tới khi có kết quả đối chiếu SaaS; ngược lại, bỏ qua SaaS mà SaaS thật ra rẻ/khớp hơn thì tự xây tốn kém hơn — rủi ro này chưa được đo vì chưa nghiên cứu.
- **V1.1 — Quyết định của chủ sở hữu (11/12/2026):**
  - **Lựa chọn cũ (v1):** (1) Không nghiên cứu SaaS thêm.
  - **Lựa chọn V1.1:** (1) — tiếp tục tự phát triển MVP theo kiến trúc đã chọn; không mở thêm vòng nghiên cứu SaaS làm chậm tiến độ; có thể đánh giá SaaS trước khi quyết định đầu tư production, nhưng không phải điều kiện chặn thiết kế/MVP.
  - **Căn cứ thay đổi:** Owner không muốn vòng SaaS làm chậm tiến độ.
  - **Trạng thái V1.1:** DESIGN ACCEPTED.
  - **Phạm vi phê duyệt thiết kế:** Hướng tự phát triển làm baseline thiết kế MVP.
  - **Điều kiện cần xác nhận trước vận hành:** Đánh giá SaaS (nếu có) chỉ trước quyết định đầu tư production, không chặn MVP.
  - **File / workflow / ERD / quyền / test bị ảnh hưởng:** 04 §9 (liên đới Q4: 01-brs §10; 02-frs §3.1; 04 §5 + §6).
- **Trạng thái V1.1:** DESIGN ACCEPTED. · **Nhóm chặn:** A (Q4 không chốt được nếu anh chọn nghiên cứu SaaS trước; toàn bộ lộ trình GĐ0–GĐ3 lùi theo).

## Q-KT6 — Lưu số CMND/hộ chiếu lao động dạng hash (RC-15)?
- **Câu hỏi:** Có chấp nhận không lưu số CMND/hộ chiếu gốc dạng text thường, chỉ lưu dạng hash không? Ai được xem số gốc khi cần đối chiếu?
- **Phương án đề xuất + lý do:** Lựa chọn (1) — chấp nhận hash + log truy cập; số gốc chỉ A10/HR xem khi cần đối chiếu có ghi chú. Giảm rủi ro rò rỉ dữ liệu cá nhân của 3.000 lao động. *Nguồn: file 05 Q-KT6, ràng buộc RC-15 (`Worker.national_id_hash`); file 05 §6 ghi chú bảo mật. Lưu ý: quyết định này chỉ có trong file 05, không có trong bảng Q-KT của file 04.*
- **Phương án thay thế:** (2) Lưu số gốc dạng text thường trong database (kèm mã hóa cột); (3) Không lưu số giấy tờ trong hệ thống, chỉ lưu "đã xác minh" + nơi lưu hồ sơ gốc.
- **Ưu điểm / Nhược điểm:** (1) rủi ro lộ dữ liệu thấp nhất, vẫn đối chiếu trùng lặp được bằng hash (quy tắc D-1); (2) tiện tra cứu trực tiếp nhưng phải thêm mã hóa cột + kiểm soát truy cập chặt hơn, rủi ro lộ cao hơn; (3) an toàn nhất về dữ liệu nhưng hệ thống không đối chiếu được trùng lặp lao động giữa các nhà thầu bằng số giấy tờ.
- **Tác động nếu lựa chọn sai:** Kiểu lưu trữ trường giấy tờ của thực thể Worker chưa đóng được; module đăng ký lao động (phân hệ 9) và quy tắc chống trùng lặp D-1…D-4 chưa code được đúng.
- **V1.1 — Quyết định của chủ sở hữu (11/12/2026):**
  - **Lựa chọn cũ (v1):** (1) Chỉ lưu hash + log truy cập.
  - **Lựa chọn V1.1:** Phương án MỚI, thay thế (1) — không lưu số CCCD/hộ chiếu gốc trong Contractor Command Center theo mặc định; dùng Worker ID nội bộ; nếu cần chống trùng theo giấy tờ, dùng định danh dẫn xuất có khóa bí mật như HMAC ở backend, không dùng hash thông thường đơn thuần; không coi hash/HMAC là dữ liệu đã ẩn danh; nếu cần đối chiếu giấy tờ gốc, truy cập hệ thống hồ sơ được phép lưu trữ theo thẩm quyền + audit log; không đưa dữ liệu cá nhân vào demo/chatbot AI/log không cần thiết; thiết kế chính sách lưu giữ/truy cập/chỉnh sửa/xử lý dữ liệu theo pháp luật hiện hành trước khi dùng thật.
  - **Căn cứ thay đổi:** Owner yêu cầu tối thiểu hóa dữ liệu + định danh giả danh có khóa (HMAC), thay hash thường.
  - **Trạng thái V1.1:** DESIGN ACCEPTED + PENDING PROJECT APPROVAL (chính sách dữ liệu theo pháp luật trước khi dùng thật).
  - **Phạm vi phê duyệt thiết kế:** Cơ chế HMAC + Worker ID làm baseline thiết kế MVP.
  - **Điều kiện cần xác nhận trước vận hành:** Chính sách lưu giữ/truy cập/chỉnh sửa/xử lý theo pháp luật hiện hành phải được thiết kế trước khi dùng thật.
  - **File / workflow / ERD / quyền / test bị ảnh hưởng:** 05 §1 (Worker — thay `national_id_hash` bằng Worker ID + HMAC) + §5 ERD + §8 (RC-15).
- **Trạng thái V1.1:** DESIGN ACCEPTED + PENDING PROJECT APPROVAL (chính sách dữ liệu theo pháp luật trước khi dùng thật). · **Nhóm chặn:** A.

## (d) — Cam kết chất lượng dữ liệu EPC + tỉ lệ dùng portal?
- **Câu hỏi:** Có đưa "dùng portal" thành điều khoản hợp đồng bắt buộc và đặt ngưỡng chất lượng dữ liệu EPC không?
- **Phương án đề xuất + lý do:** Lựa chọn (1) — bắt buộc: hồ sơ chỉ được tính là đã nộp khi nộp qua portal (khóa cứng như module M3 Readiness) + leo thang khi tỉ lệ hồ sơ phải xử lý lại vượt 30% trong 2 tuần liên tiếp (A6 leo thang: đào tạo lại, cảnh báo, xử lý không tuân thủ theo NSRP-0230). Số liệu: ở 100 giao dịch/tuần chỉ cần tỉ lệ hồ sơ lỗi ~37% là A10 lại quá tải ngay cả sau công cụ; để A10 chịu được 100 giao dịch/tuần cần ≥~21% giao dịch qua portal đúng chuẩn ở tuần cao điểm. Nếu để tự nguyện thì không có gì bảo đảm đạt 21% vào đúng tuần cao điểm, toàn bộ lợi ích của công cụ đối với A10 trở thành may rủi. *Nguồn: file 12 §6.2 (3), §7.1, §7.2; phiếu mục (d).*
- **Phương án thay thế:** (2) Tự nguyện — khuyến khích dùng portal, không bắt buộc; (3) Bắt buộc với EPC, tự nguyện với nhà thầu phụ.
- **Ưu điểm / Nhược điểm:** (1) bảo đảm ngưỡng 21% và khóa cứng chất lượng đầu vào, nhưng cần đưa vào hợp đồng và thực thi chế tài; (2) dễ chấp nhận với nhà thầu nhưng không bảo đảm ngưỡng; (3) dung hòa nhưng dữ liệu nhà thầu phụ vẫn phải nhập tay qua EPC.
- **Tác động nếu lựa chọn sai:** Chọn (2) thì A10 có thể quá tải trở lại ở tuần cao điểm dù đã có công cụ; chọn (3) thì dữ liệu nhà thầu phụ vẫn phải nhập tay qua EPC.
- **V1.1 — Quyết định của chủ sở hữu (11/12/2026):**
  - **Lựa chọn cũ (v1):** (1) Portal bắt buộc + leo thang khi hồ sơ lỗi >30% trong 2 tuần liên tiếp.
  - **Lựa chọn V1.1:** (1) có cơ chế dự phòng — portal là kênh quản lý hồ sơ chính thức đề xuất đưa vào hợp đồng EPC; EPC chịu trách nhiệm chất lượng/tính đầy đủ dữ liệu; hỗ trợ nhập Excel hàng loạt, kiểm tra lỗi trước khi gửi, tự phát hiện trùng lặp; không chuyển công việc nhập liệu của EPC sang A10; có quy trình tiếp nhận dự phòng khi mất mạng/hệ thống gặp sự cố; không trì hoãn báo cáo sự cố/dừng việc vì chưa nhập được portal; mục tiêu demo: tối thiểu 90% giao dịch qua portal và tối thiểu 90% hồ sơ đạt ngay lần đầu (mục tiêu đề xuất, chưa phải cam kết hợp đồng); sửa mô hình adoption 21% thành mô hình kết hợp khối lượng/tỷ lệ sử dụng/tỷ lệ lỗi/thời gian xử lý lại; không dùng ngưỡng hòa vốn workload làm mục tiêu chất lượng.
  - **Căn cứ thay đổi:** Owner giữ portal bắt buộc nhưng bổ sung dự phòng + mục tiêu demo 90%/90% và bỏ mô hình hòa vốn 21%.
  - **Trạng thái V1.1:** DESIGN ACCEPTED + DEMO PARAMETER (90%/90%) + PENDING PROJECT APPROVAL (đưa điều khoản portal vào hợp đồng EPC).
  - **Phạm vi phê duyệt thiết kế:** Hành vi portal + mục tiêu demo làm baseline thiết kế MVP.
  - **Điều kiện cần xác nhận trước vận hành:** Điều khoản portal phải được đưa vào hợp đồng EPC; mục tiêu 90%/90% là đề xuất, chưa phải cam kết hợp đồng.
  - **File / workflow / ERD / quyền / test bị ảnh hưởng:** 12 §0/§5.1/§6.2/§7.1/§7.2/§9.1/§9.2 (mô hình adoption + ngưỡng 21%/37%/30% cần sửa theo mô hình kết hợp).
- **Trạng thái V1.1:** DESIGN ACCEPTED + DEMO PARAMETER (90%/90%) + PENDING PROJECT APPROVAL (đưa điều khoản portal vào hợp đồng EPC). · **Nhóm chặn:** A (hành vi khóa cứng của Portal — từ chối hồ sơ ngoài portal — chưa code được ở GĐ1; lợi ích giảm tải cho A10 (97% → 55%) chưa có cơ sở cam kết).

---

# NHÓM B — QUYẾT TRONG QUÁ TRÌNH LÀM (ĐỔI BẰNG THAM SỐ, KHÔNG CHẶN MVP)

## Q2 — Bộ tiêu chí tiền kiểm + thang điểm + ngưỡng đạt/không đạt/đạt có điều kiện?
- **Câu hỏi:** Dùng bộ tiêu chí, thang điểm và ngưỡng nào để chấm tiền kiểm HSE và thẻ điểm nhà thầu (kể cả ngưỡng Do Not Use cho phân hệ 11)?
- **Phương án đề xuất + lý do:** Lựa chọn (3) — dùng mẫu 423-01 làm dự thảo, đối chiếu bản chính thức rồi chỉnh. Mẫu 423-01: 10 yếu tố IOGP 510, thang A–D 10/6/3/0, trọng số Cao nhân đôi; ngưỡng: điểm 0 ở bất kỳ mục nào = không đạt; "đạt có điều kiện" kèm HSEIP có deadline (học Shell/TotalEnergies). Trọng số 5 thành phần scorecard (Lagging 25 / Leading 25 / Assurance 20 / Compliance 15 / Training 15) và công thức nội suy chi tiết chốt cùng Q2 (xem mục (b)). *Nguồn: nghiên cứu §6.5 Q2; BRS §10 Q2; file 06 §3.1, §3.6; file 09 §3.*
- **Phương án thay thế:** (1) Dùng mẫu 423-01 nguyên mẫu; (2) Tự xây thang điểm riêng của dự án.
- **Ưu điểm / Nhược điểm:** (3) có sẵn khung chuẩn ngành nhưng vẫn kiểm chứng trước khi dùng; (1) nhanh nhưng rủi ro dùng sai mẫu vì mẫu 423-01 trong các file là nguồn thứ cấp, CHƯA đối chiếu bản chính thức từ iogp.org (BRS R-05); (2) khớp đúng nhu cầu dự án nhưng phải xây và thử nghiệm thang điểm mới trước khi dùng thật.
- **Tác động nếu lựa chọn sai:** Chọn (1) mà không đối chiếu bản chính thức thì có rủi ro dùng sai mẫu; chọn (2) thì phải xây và thử nghiệm thang điểm mới trước khi dùng thật.
- **V1.1 — Quyết định của chủ sở hữu (11/12/2026):**
  - **Lựa chọn cũ (v1):** (3) Mẫu 423-01 làm dự thảo, đối chiếu bản chính thức rồi chỉnh.
  - **Lựa chọn V1.1:** (3) có điều chỉnh — tham khảo IOGP 423-01, đối chiếu tài liệu chính thức trước khi dùng như yêu cầu được xác nhận; tách thành 5 thành phần: (1) Capability Assessment — năng lực trước trao thầu; (2) Performance Rating — hiệu quả thực hiện hợp đồng; (3) Critical Control Status — tình trạng kiểm soát trọng yếu; (4) Operating Eligibility — điều kiện được hoạt động; (5) Contractual Status — trạng thái và chế tài hợp đồng; điều kiện loại trừ chỉ áp dụng với tiêu chí bắt buộc đã được phê duyệt, không mặc định điểm 0 ở tiêu chí thông thường nào cũng loại nhà thầu; không tự động khóa hạng C/D chỉ vì một trạng thái Stop Work hoặc mất hiệu lực kiểm soát — xử lý an toàn ngay tại phạm vi bị ảnh hưởng, độc lập với điểm hiệu quả.
  - **Căn cứ thay đổi:** Owner tách tiền kiểm khỏi xếp hạng/chế tài và bỏ quy tắc loại/khóa hạng tự động.
  - **Trạng thái V1.1:** DESIGN ACCEPTED + PENDING PROJECT APPROVAL (tiêu chí bắt buộc/điều kiện loại trừ phải được phê duyệt; đối chiếu 423-01 chính thức).
  - **Phạm vi phê duyệt thiết kế:** Khung 5 thành phần làm baseline thiết kế MVP.
  - **Điều kiện cần xác nhận trước vận hành:** Đối chiếu 423-01 chính thức trước khi dùng như yêu cầu xác nhận; tiêu chí bắt buộc/điều kiện loại trừ phải được phê duyệt.
  - **File / workflow / ERD / quyền / test bị ảnh hưởng:** 01-brs §10 + Phụ lục B; 02-frs §4.3 + §8; 04 §9; 05 §8; 06 §3.1 + §1.3; 07 §5; 08 màn hình 3 (bảng 423-01); 09 §3.2; 10 KB-01; 11 TC-1.1 + §9.
- **Trạng thái V1.1:** DESIGN ACCEPTED + PENDING PROJECT APPROVAL (tiêu chí bắt buộc/điều kiện loại trừ phải được phê duyệt; đối chiếu 423-01 chính thức). · **Nhóm chặn:** B (không chặn code MVP — dùng mẫu 423-01 làm giá trị tham số dự thảo; chặn đưa phân hệ 3 và 11 vào vận hành thật và chặn chấm điểm nhà thầu thật).

## Q5 — Có xây mới các quy trình đang thiếu không, và theo thứ tự nào?
- **Câu hỏi:** Xây mới các quy trình đang thiếu theo thứ tự nào (0200V PTW, 0002V Audit & Inspection, NCR/CAPA, bridging document, đánh giá cuối hợp đồng, rút quân)?
- **Phương án đề xuất + lý do:** Lựa chọn (1) — thứ tự: (1) 0200V PTW + (2) 0002V Audit & Inspection, (3) NCR/CAPA, (4) bridging document, (5) đánh giá cuối hợp đồng + rút quân. 0200V và 0002V trước vì phân hệ 5/7 cần ngay khi thi công bắt đầu; NCR/CAPA thứ ba; bridging thứ tư; đánh giá cuối + rút quân cuối vì cần muộn hơn, khi gần hết hợp đồng. *Nguồn: nghiên cứu §6.5 Q5; BRS §10 Q5; file 06 §3.10, §3.11.*
- **Phương án thay thế:** (2) Chỉ xây 0200V + 0002V trước, các quy trình còn lại quyết sau; (3) Không xây mới — dùng quy trình của EPC đã phê duyệt thay thế; (4) Mở rộng danh sách: thêm 0003V (môi trường), 0105V (an toàn hành vi), 0220V (khen thưởng), 0500V (đào), 0820V (hút thuốc/ma túy/rượu) vào thứ tự xây mới.
- **Ưu điểm / Nhược điểm:** (1) đúng thứ tự cần dùng, nhưng khối lượng xây quy trình lớn; (2) nhẹ trước mắt, nhưng các phân hệ sau vẫn thiếu căn cứ; (3) không tốn công xây, nhưng phụ thuộc hoàn toàn vào chất lượng quy trình EPC; (4) đầy đủ nhất nhưng khối lượng tăng thêm 5 tài liệu.
- **Tác động nếu lựa chọn sai:** Chọn (3) thì phân hệ 5/7/8/12 mãi chỉ ở mức theo dõi chỉ số, không kiểm chứng chi tiết được; chọn (4) thì khối lượng xây quy trình tăng thêm 5 tài liệu.
- **V1.1 — Quyết định của chủ sở hữu (11/12/2026):**
  - **Lựa chọn cũ (v1):** (1) 0200V + 0002V trước, rồi NCR/CAPA, bridging, đánh giá cuối + rút quân.
  - **Lựa chọn V1.1:** Phương án mở rộng + đổi thứ tự ưu tiên — P0 (trước khi đưa nghiệp vụ tương ứng vào sử dụng): Contractor HSE Management; Prequalification & Contractual HSE Requirements; HSE Bridging & Interface Management; Mobilization & Readiness Stage-Gate; Control of Work, PTW & SIMOPS; Critical Control Management; Audit, Inspection & Assurance; NCR/CAPA & Stop Work; Management of Change; Emergency Response & Readiness. P1 (hoàn thiện trước giai đoạn liên quan): Environmental Management; Behavioral Safety; Recognition; Excavation; Alcohol/Drug/Smoking; Demobilization; Final Contractor Evaluation & Close-out. Thứ tự ưu tiên theo rủi ro/vòng đời, không sao chép máy móc thứ tự mã NSRP; quy trình mới phải ghi là dự thảo của LNG Nghi Sơn, không tuyên bố là bản gốc NSRP nếu không có tài liệu gốc.
  - **Căn cứ thay đổi:** Owner sắp lại theo rủi ro/vòng đời (P0/P1), mở rộng thêm MoC + Emergency Response vào P0.
  - **Trạng thái V1.1:** DESIGN ACCEPTED + PENDING PROJECT APPROVAL (từng quy trình mới phải được phê duyệt trước khi đưa nghiệp vụ tương ứng vào sử dụng).
  - **Phạm vi phê duyệt thiết kế:** Thứ tự P0/P1 làm baseline thiết kế MVP.
  - **Điều kiện cần xác nhận trước vận hành:** Quy trình mới ghi rõ là dự thảo LNG Nghi Sơn; phê duyệt từng quy trình trước khi dùng.
  - **File / workflow / ERD / quyền / test bị ảnh hưởng:** 01-brs §10 + §9.2; 02-frs §8; 03 §15; 04 §6 + §9; 06 §3.7.1/§3.9/§3.10 + §1.3; 07 §5; 09 R-02/R-04.
- **Trạng thái V1.1:** DESIGN ACCEPTED + PENDING PROJECT APPROVAL (từng quy trình mới phải được phê duyệt trước khi đưa nghiệp vụ tương ứng vào sử dụng). · **Nhóm chặn:** B (không chặn code MVP — FRS ghi rõ mức hoàn thiện tối đa khi chưa có quy trình: chỉ theo dõi chỉ số; chặn hoàn thiện phân hệ 5 (PTW chi tiết), 7 (kế hoạch audit), 8 (NCR/CAPA), 12 (đánh giá cuối + rút quân)).

## Q6 — Ngưỡng KPI + tần suất audit + phân cấp NCR?
- **Câu hỏi:** Chốt ngưỡng KPI, tần suất audit EPC và phân cấp NCR nào?
- **Phương án đề xuất + lý do:** Lựa chọn (1) — kiểm tra theo mẫu hằng tháng + audit độc lập hằng quý; phân cấp NCR major/minor/observation theo mức rủi ro; mục tiêu TRIR 0,18 giữ nguyên; KPI dẫn đầu ngưỡng 90% hoàn thành đúng hạn. *Nguồn: nghiên cứu §6.5 Q6; BRS §10 Q6; file 06 §3.3, §3.10; file 09.*
- **Phương án thay thế:** (2) Tần suất audit khác (ví dụ: hằng tháng cả kiểm tra lẫn audit độc lập, hoặc 6 tháng/lần); (3) Ngưỡng KPI khác (ví dụ: TRIR mục tiêu khác 0,18, KPI dẫn đầu 80% hoặc 95%).
- **Ưu điểm / Nhược điểm:** (1) cân bằng giữa phát hiện sớm và tải của Ban; (2) audit dày thì phát hiện sớm nhưng Ban không đủ người, audit thưa thì phát hiện muộn; (3) ngưỡng chặt thì báo động nhiều, ngưỡng lỏng thì bỏ sót. Lưu ý: IOGP 423 không quy định tần suất audit bằng số — tần suất này là quyết định dự án, không phải yêu cầu IOGP; mục tiêu TRIR <0,18 là PROPOSED, chưa có chuẩn ngành đối chiếu. Khoảng nhắc trước hạn theo từng loại yêu cầu cũng chốt kèm trong Q6 (FRS PF-05.3: chưa đặt, TO BE CONFIRMED).
- **Tác động nếu lựa chọn sai:** Không có số thì dashboard chỉ hiển thị số thô, không biết đỏ hay xanh; thẻ điểm không chấm được; audit quá thưa thì phát hiện muộn, quá dày thì Ban không đủ người.
- **⚠️ CHÊNH LỆCH NGUỒN — GHI RÕ, KHÔNG CHỌN MỘT BÊN:** BRS §10 Q6 ghi "audit độc lập hằng quý", nhưng file 06 §1.3 Q6 ghi "audit EPC hằng tháng (kiểm tra theo mẫu) + audit độc lập hằng năm (ASSUMPTION, tài liệu nền)". Phiếu quyết định theo BRS (hằng quý). Register ghi cả hai — cần anh chốt tần suất audit độc lập là hằng quý hay hằng năm.
- **V1.1 — Quyết định của chủ sở hữu (11/12/2026):**
  - **Lựa chọn cũ (v1):** (1) Kiểm tra hằng tháng + audit độc lập hằng quý; NCR major/minor/observation; TRIR 0,18; KPI dẫn đầu 90%.
  - **Lựa chọn V1.1:** Sửa đổi theo rủi ro — EPC verification theo kế hoạch công việc/rủi ro; CĐT monitoring theo mẫu, ưu tiên công việc và kiểm soát trọng yếu; họp đánh giá hiệu quả nhà thầu hằng tháng là baseline đề xuất; audit định kỳ/đột xuất dựa trên rủi ro/năng lực/lịch sử không tuân thủ/thay đổi phạm vi; phân loại NCR Major/Minor/Observation; nguy hiểm trực tiếp xử lý bằng Stop Work, không chờ phân loại NCR; TRIR 0,18 chỉ giữ làm tham số tham chiếu lịch sử, không phải chuẩn ngành hoặc điều kiện loại nhà thầu; KPI hành chính thông thường có thể dùng mục tiêu demo 90–95%; kiểm soát trọng yếu bắt buộc đáp ứng đầy đủ, không áp ngưỡng trung bình 90%; không quy định cứng tần suất audit cho mọi nhà thầu.
  - **Căn cứ thay đổi:** Owner chuyển sang audit theo rủi ro, hạ TRIR 0,18 xuống tham số tham chiếu. Đồng thời giải quyết chênh lệch D-1 (hằng quý vs hằng năm không còn áp dụng).
  - **Trạng thái V1.1:** DESIGN ACCEPTED + DEMO PARAMETER (mục tiêu demo 90–95% cho KPI hành chính; TRIR 0,18 tham chiếu lịch sử).
  - **Phạm vi phê duyệt thiết kế:** Cách tiếp cận theo rủi ro làm baseline thiết kế MVP.
  - **Điều kiện cần xác nhận trước vận hành:** Không quy định cứng tần suất audit; họp đánh giá hằng tháng là baseline đề xuất.
  - **File / workflow / ERD / quyền / test bị ảnh hưởng:** 01-brs §10 + Phụ lục B; 02-frs §3.5/§4.7/§4.8 + §8; 03 §12/§15; 04 §9; 05 §8; 06 §3.3/§3.9 + §1.3; 07 §5; 09 §3.2 + §8 + R-03; 10 KB KPI; 11 TC-7.x.
- **Trạng thái V1.1:** DESIGN ACCEPTED + DEMO PARAMETER (mục tiêu demo 90–95% cho KPI hành chính; TRIR 0,18 tham chiếu lịch sử). · **Nhóm chặn:** B (không chặn code MVP — mọi ngưỡng là tham số; chặn hiển thị cảnh báo đỏ/xanh đúng nghĩa và chặn chấm thẻ điểm).

## Q7 — Bộ quy tắc sinh mạng tối thiểu (Life-Saving Rules): có làm không, gồm những quy tắc nào?
- **Câu hỏi:** Có xây bộ quy tắc sinh mạng tối thiểu không, gồm những quy tắc nào?
- **Phương án đề xuất + lý do:** Lựa chọn (1) — xây bộ 10–12 quy tắc ngắn, dễ nhớ, dựa trên 23 lỗi nghiêm trọng của NSRP-0230 Phụ lục 1 + 12 Life-Saving Rules của Shell/IOGP (làm việc trên cao, nâng hạ, không gian hạn chế, công việc nóng, điện, cô lập năng lượng, đào sâu, lái xe…), dịch ra tiếng Việt, huấn luyện mọi nhà thầu, hậu quả vi phạm rõ ràng (loại khỏi công trường). *Nguồn: nghiên cứu §6.5 Q7; BRS §10 Q7.*
- **Phương án thay thế:** (2) Không xây — chỉ dùng HSE plan dài + danh mục kỷ luật 0230; (3) Dùng nguyên bộ 12 Life-Saving Rules của Shell/IOGP (dịch ra tiếng Việt) không chỉnh.
- **Ưu điểm / Nhược điểm:** (1) ngắn, dễ nhớ, dễ kiểm chứng nhanh tại hiện trường; (2) không tốn công xây nhưng chỉ còn tài liệu dài, khó nhớ, khó thực thi; (3) có sẵn, chuẩn ngành, nhưng chưa chắc khớp đủ 23 lỗi nghiêm trọng của dự án.
- **Tác động nếu lựa chọn sai:** Chọn (2) thì phân hệ 6 thiếu bộ quy tắc ngắn để huấn luyện và kiểm chứng nhanh — chỉ còn HSE plan dài và danh mục kỷ luật dài, khó nhớ, khó thực thi tại hiện trường.
- **V1.1 — Quyết định của chủ sở hữu (11/12/2026):**
  - **Lựa chọn cũ (v1):** (1) Xây bộ 10–12 Life-Saving Rules.
  - **Lựa chọn V1.1:** (1) — xây bộ quy tắc sinh mạng cấp dự án, ngắn, dễ hiểu, phù hợp đánh giá rủi ro LNG Nghi Sơn; ưu tiên: làm việc trên cao, nâng hạ, không gian hạn chế, công việc nóng, điện, cô lập năng lượng, đào đất, giao thông, vùng nguy hiểm, công việc trên mặt nước; phân biệt Life-Saving Rules với Critical Control và chế độ kỷ luật; vi phạm xử lý theo mức độ rủi ro, điều tra công bằng và thẩm quyền, không tự động sa thải chỉ dựa trên lựa chọn của phần mềm.
  - **Căn cứ thay đổi:** Owner chốt danh mục 10 nhóm rủi ro ưu tiên + tách khỏi kỷ luật.
  - **Trạng thái V1.1:** DESIGN ACCEPTED.
  - **Phạm vi phê duyệt thiết kế:** Bộ quy tắc cấp dự án làm baseline thiết kế MVP.
  - **Điều kiện cần xác nhận trước vận hành:** Vi phạm không tự động sa thải qua phần mềm; xử lý theo rủi ro/điều tra công bằng/thẩm quyền.
  - **File / workflow / ERD / quyền / test bị ảnh hưởng:** 01-brs §10; 02-frs §4.6 + §8; 03 §13 + §15; 04 §9; 05 §8; 08 màn hình 6.
- **Trạng thái V1.1:** DESIGN ACCEPTED. · **Nhóm chặn:** B (không chặn code MVP — phân hệ 6 xây khung trước; chặn nội dung huấn luyện bắt buộc cho mọi nhà thầu và chặn kiểm chứng nhanh tại hiện trường).

## Q8 — Ngôn ngữ của công cụ?
- **Câu hỏi:** Công cụ dùng tiếng Việt, tiếng Anh, hay song ngữ?
- **Phương án đề xuất + lý do:** Lựa chọn (1) — song ngữ Việt–Anh cho các trường dữ liệu chính (tên nhà thầu, trạng thái, KPI); nội dung quy trình giữ tiếng Việt như 59 tài liệu hiện tại. EPC quốc tế và nhà thầu phụ Việt Nam dùng hai ngôn ngữ khác nhau. *Nguồn: nghiên cứu §6.5 Q8; BRS §10 Q8, BR-14.*
- **Phương án thay thế:** (2) Chỉ tiếng Việt; (3) Chỉ tiếng Anh.
- **Ưu điểm / Nhược điểm:** (1) cả hai nhóm dùng được, nhưng tốn công xây trường song ngữ; (2) EPC quốc tế khó dùng; (3) nhà thầu phụ Việt Nam khó dùng.
- **Tác động nếu lựa chọn sai:** Chọn (2) thì EPC quốc tế khó dùng; chọn (3) thì nhà thầu phụ Việt Nam khó dùng; nhập liệu lệch nhau, đối chiếu khó. Lưu ý: nếu code MVP chỉ tiếng Việt rồi sau này mới thêm song ngữ thì phải làm lại nhiều — nên chốt trong quá trình làm, trước khi khóa giao diện.
- **V1.1 — Quyết định của chủ sở hữu (11/12/2026):**
  - **Lựa chọn cũ (v1):** (1) Song ngữ Việt–Anh (trường dữ liệu chính).
  - **Lựa chọn V1.1:** (1) mở rộng — thiết kế i18n ngay từ MVP; tiếng Việt mặc định; chuyển đổi VI/EN cho toàn bộ giao diện vận hành chính; không hiển thị hai ngôn ngữ đồng thời trên mọi nút/bảng; bảo toàn tài liệu tiếng Việt và tiếng Anh hiện có; thuật ngữ chuyên ngành dùng bộ từ điển thống nhất.
  - **Căn cứ thay đổi:** Owner mở rộng song ngữ từ "trường chính" lên toàn giao diện vận hành chính + i18n từ MVP.
  - **Trạng thái V1.1:** DESIGN ACCEPTED.
  - **Phạm vi phê duyệt thiết kế:** i18n làm baseline thiết kế MVP.
  - **Điều kiện cần xác nhận trước vận hành:** Bộ từ điển thuật ngữ thống nhất.
  - **File / workflow / ERD / quyền / test bị ảnh hưởng:** 01-brs §10 + §7.10; 02-frs §3.3/§5 + §8; 04 §9; 05 §1; RTM §3/§4.
- **Trạng thái V1.1:** DESIGN ACCEPTED. · **Nhóm chặn:** B (không chặn code MVP — thiết kế mặc định xây trường song ngữ; chặn khóa giao diện và chặn nhập liệu thống nhất giữa EPC và nhà thầu phụ).

## Q10 — BQLDA có cam kết bố trí Security Coordinator trước T1 không? Ngân sách SEC hạch toán vào đâu?
- **Câu hỏi:** BQLDA có cam kết bố trí Security Coordinator (SEC) trước T1 không, và ngân sách SEC hạch toán vào ngân sách HSE hay ngân sách BQLDA chung?
- **Phương án đề xuất + lý do:** Lựa chọn (1) — BQLDA cam kết bằng văn bản, ngân sách SEC trong ngân sách HSE; ghi vào quyết định phê duyệt định biên, không để miệng. Con số 55 tr/tháng × 36 tháng = 1.980 triệu đã đưa vào tổng V4A để không che giấu. *Nguồn: BRS §10 Q10; v4-review §13.2–13.3.*
- **Phương án thay thế:** (2) BQLDA cam kết bằng văn bản, ngân sách SEC trong ngân sách BQLDA chung (trừ khỏi tổng HSE); (3) Chưa cam kết — SEC do Ban HSSE kiêm nhiệm tạm thời.
- **Ưu điểm / Nhược điểm:** (1) ngân sách minh bạch trong tổng V4A, an ninh có chủ từ T1; (2) tổng ngân sách HSE giảm 1,98 tỷ nhưng phải rõ ai chi; (3) không cần quyết ngay nhưng an ninh không có người quản trị.
- **Tác động nếu lựa chọn sai:** Chọn (3) thì an ninh không có người quản trị, phân hệ 10 (mảng an ninh) không có người vận hành.
- **V1.1 — Quyết định của chủ sở hữu (11/12/2026):**
  - **Lựa chọn cũ (v1):** (1) BQLDA cam kết bằng văn bản, ngân sách SEC trong ngân sách HSE.
  - **Lựa chọn V1.1:** (1) làm giả định ngân sách — SEC ngoài 12 người, đề xuất bố trí trước giai đoạn huy động liên quan; phải thể hiện chi phí SEC trong tổng chi phí nguồn lực HSSE dù sau này hạch toán ở ngân sách HSE hay BQLDA; mức 55 triệu/tháng là giả định ngân sách, không phải mức lương/chi phí được phê duyệt; không coi BQLDA đã cam kết bố trí SEC — đây là điều kiện phải xác nhận trước vận hành.
  - **Căn cứ thay đổi:** Owner hạ "cam kết bằng văn bản" xuống "điều kiện phải xác nhận", giữ 55 tr/tháng chỉ là giả định.
  - **Trạng thái V1.1:** DEMO PARAMETER (giả định ngân sách 55 tr/tháng) + PENDING PROJECT APPROVAL (cam kết bố trí SEC + hạch toán ngân sách).
  - **Phạm vi phê duyệt thiết kế:** Giả định SEC làm baseline thiết kế MVP.
  - **Điều kiện cần xác nhận trước vận hành:** BQLDA xác nhận bố trí SEC trước giai đoạn huy động liên quan; hạch toán ngân sách chưa chốt.
  - **File / workflow / ERD / quyền / test bị ảnh hưởng:** 01-brs §10 + §5; 06 §0.3; 07 §0.2/§4.1 + §5; 10 §3; 12 §2.1/§4.11/§8.
- **Trạng thái V1.1:** DEMO PARAMETER (giả định ngân sách 55 tr/tháng) + PENDING PROJECT APPROVAL (cam kết bố trí SEC + hạch toán ngân sách). · **Nhóm chặn:** B (không chặn code MVP — vai trò SEC đã có trong RACI; chặn vận hành phân hệ 10 mảng an ninh và chặn ngân sách HSE chốt cuối).

## Q11 — Đầu mối phê duyệt SWMS duy nhất là ai?
- **Câu hỏi:** Đầu mối phê duyệt SWMS duy nhất là ai (mâu thuẫn M2: NSRP-0250 §8.3 nói nộp cho Area Construction Manager; NSRP-0004 §7 nói Chủ đầu tư (IPMT) phê duyệt)?
- **Phương án đề xuất + lý do:** **CHƯA CÓ ĐỀ XUẤT** — các file chỉ nêu 3 phương án và yêu cầu thống nhất một đầu mối bằng văn bản trước khi xây luồng phê duyệt SWMS, không chọn bên nào. *Nguồn: BRS §10 Q11; file 06 §3.7; nghiên cứu §5.3 M2.*
- **Phương án thay thế (trung lập, chưa xếp thứ tự ưu tiên):** (1) P-1 — Area Construction Manager (BQLDA) phê duyệt; (2) P-2 — IPMT phê duyệt (đại diện chủ đầu tư); (3) P-3 — Cả hai tuần tự (Area CM rà soát kỹ thuật → IPMT phê duyệt cuối; tham số `SWMS_APPROVER`).
- **Ưu điểm / Nhược điểm (theo phiếu, chưa có bên được ưu tiên):** P-1 nhanh về mặt thi công nhưng IPMT (đầu mối HSE của chủ đầu tư) không giữ quyền phê duyệt cuối; P-2 thì chủ đầu tư giữ quyền cuối nhưng chậm hơn nếu IPMT quá tải; P-3 chặt nhất nhưng chậm nhất và chi tiết phân vai chưa viết trong file 06.
- **Tác động nếu lựa chọn sai:** Hồ sơ SWMS có nguy cơ kẹt giữa hai đầu mối; hoặc chủ đầu tư mất quyền phê duyệt cuối, hoặc quy trình chậm vì qua hai cửa.
- **V1.1 — Quyết định của chủ sở hữu (11/12/2026):**
  - **Lựa chọn cũ (v1):** CHƯA CÓ ĐỀ XUẤT (chọn P-1 / P-2 / P-3).
  - **Lựa chọn V1.1:** Phương án MỚI, thay cho P-1/P-2/P-3 — trong Mode 2: EPC soạn, rà soát kỹ thuật, đánh giá rủi ro và phê duyệt SWMS thuộc phạm vi điều hành của EPC; CĐT kiểm tra tuân thủ yêu cầu hợp đồng + tính đầy đủ của các kiểm soát trọng yếu theo rủi ro; công việc đặc biệt có thể yêu cầu Owner hold point hoặc HSE concurrence theo hợp đồng; bộ phận kỹ thuật/thi công CĐT rà soát nội dung kỹ thuật khi thuộc phạm vi trách nhiệm; Ban HSSE không thay thế người có thẩm quyền phê duyệt kỹ thuật của EPC; Mode 1 hoặc trường hợp có quy định hợp đồng khác áp dụng Authority Matrix tương ứng; không thiết kế CĐT phê duyệt mọi SWMS của hàng chục nhà thầu theo mặc định.
  - **Căn cứ thay đổi:** Owner đảo ngược giả định CĐT phê duyệt SWMS — EPC phê duyệt trong Mode 2 (lần đầu có lựa chọn cho Q11).
  - **Trạng thái V1.1:** DESIGN ACCEPTED.
  - **Phạm vi phê duyệt thiết kế:** Luồng SWMS mới + Authority Matrix theo Mode làm baseline thiết kế MVP.
  - **Điều kiện cần xác nhận trước vận hành:** Owner hold point/HSE concurrence theo hợp đồng cho công việc đặc biệt.
  - **File / workflow / ERD / quyền / test bị ảnh hưởng:** 01-brs §10; 02-frs §4.4 + §8; 04 §3.1 + §9; 05 §8; 06 §3.7/§3.7.2 (tham số `SWMS_APPROVER` cần sửa theo phương án mới); 07 §5; RTM §5.
- **Trạng thái V1.1:** DESIGN ACCEPTED. · **Nhóm chặn:** B (không chặn code MVP — thiết kế chạy được với cả ba phương án bằng tham số `SWMS_APPROVER`; tới khi chốt, app hiển thị cờ "đầu mối phê duyệt SWMS — TO BE CONFIRMED" trên mọi màn hình SWMS; chặn phê duyệt SWMS thật).

## Q12 — Mốc thời gian sự cố 24h của NSRP-0250 §10 là mẫu nào?
- **Câu hỏi:** Mốc 24h trong NSRP-0250 §10 ("mẫu báo cáo điều tra trong vòng 24h") là mẫu nào — thông báo ban đầu hay báo cáo điều tra?
- **Phương án đề xuất + lý do:** Lựa chọn (3) — bỏ mốc 24h, lấy NSRP-0120 §6 làm chuẩn duy nhất (thông báo ban đầu 4h / tạm thời 5 ngày / cuối cùng 20 ngày / khắc phục 60 ngày), vì đó là quy trình chuyên đề về báo cáo/điều tra sự cố. Tài liệu nền nhóm 6 ghi "báo cáo sơ bộ 24h, điều tra chính thức 7–14 ngày" cũng không khớp 0120. *Nguồn: BRS §10 Q12; nghiên cứu §5.3 M1; file 03 nhóm 6.*
- **Phương án thay thế:** (1) 24h là mẫu báo cáo điều tra (giữ nguyên 0250 §10, mốc 0120 vẫn áp dụng song song); (2) 24h là thông báo ban đầu (thay mốc 4h của 0120 cho một số loại sự cố).
- **Ưu điểm / Nhược điểm:** (3) một mốc duy nhất, hệ thống nhắc/leo thang không mâu thuẫn, nhưng phải xác nhận 0250 §10 không còn hiệu lực áp dụng; (1) giữ cả hai văn bản nhưng hệ thống phải nhắc hai bộ mốc song song; (2) đơn giản cho một số loại sự cố nhưng phá chuẩn 4h của 0120.
- **Tác động nếu lựa chọn sai:** Hệ thống nhắc sai mốc — hoặc nhắc thừa (gây ồn) hoặc nhắc thiếu (quá hạn mới biết).
- **V1.1 — Quyết định của chủ sở hữu (11/12/2026):**
  - **Lựa chọn cũ (v1):** (3) Lấy NSRP-0120 (4h/5d/20d/60d) làm chuẩn duy nhất.
  - **Lựa chọn V1.1:** (3) bổ sung phân tầng — thông báo ngay khi xảy ra sự cố theo kênh khẩn cấp phù hợp; mốc 4 giờ cho thông báo ban đầu bằng văn bản với sự cố lớn/tiềm năng cao (tham số demo); mốc 24 giờ có thể dùng cho báo cáo sơ bộ nếu quy trình dự án yêu cầu; báo cáo tạm thời 5 ngày, cuối cùng 20 ngày, tiến độ hành động 60 ngày — tham chiếu NSRP-0120, cần xác nhận trước vận hành; không hiểu 60 ngày là thời hạn chung được phép duy trì nguy hiểm/trì hoãn hành động khắc phục; nghĩa vụ khai báo pháp luật và bên cho vay xác định riêng theo đối tượng/loại sự cố; không dùng mốc nội bộ thay thời hạn luật định.
  - **Căn cứ thay đổi:** Owner giữ 0120 làm chuẩn nhưng phân tầng + khôi phục mốc 24h cho báo cáo sơ bộ.
  - **Trạng thái V1.1:** DESIGN ACCEPTED + DEMO PARAMETER (mốc 4h) + VERIFIED REQUIREMENT (5d/20d/60d tham chiếu NSRP-0120) + PENDING PROJECT APPROVAL (xác nhận 0120 trước vận hành; nghĩa vụ pháp luật/bên cho vay xác định riêng).
  - **Phạm vi phê duyệt thiết kế:** Phân tầng mốc làm baseline thiết kế MVP.
  - **Điều kiện cần xác nhận trước vận hành:** Xác nhận mốc 0120 trước vận hành; nghĩa vụ pháp luật/bên cho vay xác định riêng.
  - **File / workflow / ERD / quyền / test bị ảnh hưởng:** 01-brs §10 + §9.3 (M1); 02-frs §3.5/§4.8 + §8; 03 §6 + §16; 04 §3.3 + §9; 05 §8; 06 §4.5; 08 màn hình "Mốc thời gian sự cố"; 09 R-03; 10 KB sự cố; 11 TC sự cố.
- **Trạng thái V1.1:** DESIGN ACCEPTED + DEMO PARAMETER (mốc 4h) + VERIFIED REQUIREMENT (5d/20d/60d tham chiếu NSRP-0120) + PENDING PROJECT APPROVAL (xác nhận 0120 trước vận hành; nghĩa vụ pháp luật/bên cho vay xác định riêng). · **Nhóm chặn:** B (không chặn code MVP — mốc là tham số nhắc/leo thang; chặn vận hành hệ thống nhắc sự cố đúng hạn và chặn báo cáo cho bên cho vay đúng mốc).

## Q13 — Ranh giới can thiệp của chủ đầu tư khi vi phạm liên quan nhà thầu phụ của EPC?
- **Câu hỏi:** Chủ đầu tư can thiệp tới mức nào khi vi phạm liên quan tới nhà thầu phụ của EPC (NSRP-0230 §6: khi bất đồng về sa thải, Giám đốc dự án của nhà thầu quyết định cuối cùng)?
- **Phương án đề xuất + lý do:** Lựa chọn (1) — ghi rõ bằng văn bản trong hợp đồng EPC + quy trình NCR/CAPA (khi xây): chủ đầu tư can thiệp tới mức nào, khi nào chuyển cho Giám đốc dự án của nhà thầu quyết cuối cùng (NSRP-0230 §6). *Nguồn: BRS §10 Q13; nghiên cứu §5.3 M8/M10, §6.6.*
- **Phương án thay thế:** (2) Chủ đầu tư chỉ giám sát, mọi quyết định kỷ luật thuộc về EPC; (3) Chủ đầu tư quyết cuối cùng với mọi vi phạm nghiêm trọng, kể cả nhà thầu phụ.
- **Ưu điểm / Nhược điểm:** (1) ranh giới rõ bằng văn bản, giữ được Mode 2; (2) đơn giản nhưng chủ đầu tư buông — mất kiểm soát với nhà thầu phụ; (3) kiểm soát chặt nhất nhưng can thiệp quá sâu, trái Mode 2 (EPC execution).
- **Tác động nếu lựa chọn sai:** Chọn (2) thì chủ đầu tư buông — mất kiểm soát với nhà thầu phụ; chọn (3) thì chủ đầu tư can thiệp quá sâu, trái Mode 2.
- **V1.1 — Quyết định của chủ sở hữu (11/12/2026):**
  - **Lựa chọn cũ (v1):** (1) Ghi rõ bằng văn bản trong hợp đồng EPC + NCR/CAPA.
  - **Lựa chọn V1.1:** (1) — CĐT có quyền kiểm chứng, yêu cầu khắc phục, dừng việc không an toàn, yêu cầu áp dụng biện pháp kiểm soát ra vào hoặc chế tài theo hợp đồng; EPC chịu trách nhiệm quản lý nhà thầu phụ và thực hiện nghĩa vụ hợp đồng; người sử dụng lao động chịu trách nhiệm kỷ luật lao động đúng pháp luật; tách biệt vi phạm cá nhân / NCR hệ thống / sự cố / chế tài hợp đồng; không trao quyền sa thải lao động của nhà thầu cho Ban HSSE thông qua phần mềm.
  - **Căn cứ thay đổi:** Owner làm rõ CĐT không sa thải lao động nhà thầu qua phần mềm.
  - **Trạng thái V1.1:** DESIGN ACCEPTED.
  - **Phạm vi phê duyệt thiết kế:** Ranh giới can thiệp làm baseline thiết kế MVP.
  - **Điều kiện cần xác nhận trước vận hành:** Chế tài theo hợp đồng; kỷ luật lao động theo pháp luật, thuộc người sử dụng lao động.
  - **File / workflow / ERD / quyền / test bị ảnh hưởng:** 01-brs §10; 02-frs §4.8 (FR-8.6); 05 §1; 07 §1.6.3; 08 màn hình 8; 10 §1 Căn cứ.
- **Trạng thái V1.1:** DESIGN ACCEPTED. · **Nhóm chặn:** B (không chặn code MVP; chặn xử lý vi phạm nhà thầu phụ không bị kẹt giữa hai bên khi vận hành thật).

## Q14 — Phương án dự phòng khi A10 quá tải kéo dài?
- **Câu hỏi:** Làm gì khi A10 (Hồ sơ & Dữ liệu) quá tải kéo dài?
- **Phương án đề xuất + lý do:** Lựa chọn (1) — nếu A10 >100% liên tục sau 3 tháng vận hành → DCC BQLDA hỗ trợ + A9 hỗ trợ; nếu kéo dài thêm >1 tháng → thuê dịch vụ dữ liệu ngoài (vượt trần 12 người — cần anh quyết riêng khi tới lúc đó). *Nguồn: BRS §10 Q14; v4-review §2.6.*
- **Phương án thay thế:** (2) Thuê dịch vụ dữ liệu ngoài ngay từ đầu (không chờ quá tải); (3) Không có phương án dự phòng — xử lý khi xảy ra.
- **Ưu điểm / Nhược điểm:** (1) có sẵn bậc thang ứng phó, chỉ tốn thêm khi thật sự cần; (2) an toàn ngay từ đầu nhưng tốn chi phí ngay cả khi không quá tải; (3) không tốn gì trước, nhưng khi gãy thì không có gì sẵn.
- **Tác động nếu lựa chọn sai:** Chọn (3) thì A10 gãy (128% ở 100 giao dịch/tuần) mà không có phương án đã chuẩn bị trước → hồ sơ tồn đọng, dashboard sai, báo cáo trễ. Ngưỡng kích hoạt dự phòng là tham số `NGƯỠNG_GIAO_DỊCH_MDR_TUẦN`: ≤60 giao dịch/tuần ổn định, kích hoạt khi >100/tuần trong 2 tuần liên tiếp.
- **V1.1 — Quyết định của chủ sở hữu (11/12/2026):**
  - **Lựa chọn cũ (v1):** (1) A10 >100% sau 3 tháng → DCC BQLDA + A9; kéo dài >1 tháng → thuê ngoài.
  - **Lựa chọn V1.1:** (1) kích hoạt sớm hơn — DCC BQLDA là nguồn hỗ trợ ưu tiên; A9 chỉ hỗ trợ công việc phù hợp khi năng lực/workload cho phép; tự động phân loại hồ sơ, kiểm tra lỗi, nhắc hạn, trả hồ sơ sai về EPC; cảnh báo khi workload dự kiến vượt 85–90% năng lực kế hoạch; kích hoạt hỗ trợ khi dự báo vượt năng lực, hồ sơ tồn đọng ảnh hưởng mốc quan trọng hoặc chất lượng dữ liệu giảm đáng kể; chuẩn bị phương án thuê ngoài xử lý dữ liệu nếu quá tải kéo dài; không đợi đủ 3 tháng mới xử lý quá tải — 3 tháng là mốc đánh giá lại hiệu quả/định mức thời gian.
  - **Căn cứ thay đổi:** Owner chuyển từ kích hoạt sau 3 tháng sang kích hoạt theo dự báo (85–90%).
  - **Trạng thái V1.1:** DESIGN ACCEPTED.
  - **Phạm vi phê duyệt thiết kế:** Ngưỡng cảnh báo/kích hoạt + cơ chế tự động làm baseline thiết kế MVP.
  - **Điều kiện cần xác nhận trước vận hành:** Phương án thuê ngoài chỉ là phương án chuẩn bị, chưa phải chi phí được duyệt.
  - **File / workflow / ERD / quyền / test bị ảnh hưởng:** 01-brs §10 + §8 + Phụ lục B; 04 §9; 07 §4.1; 09 R-05; 11 TC-11.2; 12 §5.1/§6.2/§9.2.
- **Trạng thái V1.1:** DESIGN ACCEPTED. · **Nhóm chặn:** B (không chặn code MVP; chặn khả năng ứng phó khi A10 quá tải trong vận hành).

## Q-KT1 — Chốt mục tiêu RPO ≤24h / RTO ≤4h / khả dụng 99%?
- **Câu hỏi:** Có chốt các mục tiêu vận hành RPO ≤24 giờ / RTO ≤4 giờ / khả dụng 99% không, hay đặt mục tiêu khác?
- **Phương án đề xuất + lý do:** Lựa chọn (1) — chốt RPO ≤24h / RTO ≤4h / khả dụng 99% (99% ≈ ~7 giờ ngừng/tháng; không cam kết 99,9% vì quy mô và ngân sách chưa cho phép đặt mục tiêu đó). Cam kết thật phụ thuộc gói dịch vụ đã chọn sau Q4. Thời gian khôi phục sao lưu (FRS NFR-07) chốt kèm trong mục này. *Nguồn: file 04 §7.3, Q-KT1.*
- **Phương án thay thế:** (2) Mục tiêu thấp hơn (ví dụ: RPO ≤48h / RTO ≤8h / khả dụng 95%); (3) Mục tiêu cao hơn (ví dụ: RPO ≤4h / RTO ≤1h / khả dụng 99,9%).
- **Ưu điểm / Nhược điểm:** (1) cân bằng chi phí và mất mát dữ liệu; (2) chi phí thấp hơn nhưng mất dữ liệu nhiều hơn khi sự cố; (3) an toàn nhất nhưng chi phí hạ tầng tăng mạnh.
- **Tác động nếu lựa chọn sai:** Chọn (2) thì mất dữ liệu nhiều hơn khi sự cố; chọn (3) thì chi phí hạ tầng tăng mạnh mà ngân sách chưa cho phép.
- **V1.1 — Quyết định của chủ sở hữu (11/12/2026):**
  - **Lựa chọn cũ (v1):** (1) RPO ≤24h / RTO ≤4h / khả dụng 99%.
  - **Lựa chọn V1.1:** Phân tầng — baseline demo: RPO ≤24h, RTO ≤4h, khả dụng mục tiêu 99%; với vận hành thật, đánh giá yêu cầu chặt hơn cho dữ liệu quyết định, Stop Work, hồ sơ bằng chứng và nghiệp vụ trọng yếu trước khi chọn SLA dịch vụ; phải có phương án vận hành khi hệ thống ngừng hoạt động; không dùng Contractor Command Center như hệ thống bảo vệ an toàn vật lý duy nhất; không tự mở khóa công việc khi hệ thống không kiểm tra được trạng thái.
  - **Căn cứ thay đổi:** Owner giữ baseline demo nhưng yêu cầu SLA thật chặt hơn cho dữ liệu trọng yếu.
  - **Trạng thái V1.1:** DEMO PARAMETER (baseline demo) + PENDING PROJECT APPROVAL (SLA vận hành thật).
  - **Phạm vi phê duyệt thiết kế:** Baseline demo làm baseline thiết kế MVP.
  - **Điều kiện cần xác nhận trước vận hành:** Đánh giá yêu cầu chặt hơn + phương án vận hành khi hệ thống ngừng trước khi chọn SLA thật.
  - **File / workflow / ERD / quyền / test bị ảnh hưởng:** 02-frs §5 (NFR-07); 04 §7.3 + §9.
- **Trạng thái V1.1:** DEMO PARAMETER (baseline demo) + PENDING PROJECT APPROVAL (SLA vận hành thật). · **Nhóm chặn:** B (không chặn code MVP — mục tiêu là tham số vận hành; chặn chọn gói dịch vụ sau Q4 và chặn cam kết SLA với Ban).

## Q-KT2 — Kênh thông báo + quy tắc gộp thông báo?
- **Câu hỏi:** Thông báo gửi qua kênh nào (email / tin nhắn trong app / cả hai) và gộp theo quy tắc nào?
- **Phương án đề xuất + lý do:** Lựa chọn (1) — trong app + email; gộp theo ngày cho việc không khẩn cấp, báo ngay cho sự cố cấp 2–3, kiểm soát trọng yếu mất hiệu lực, dừng việc. Kênh cụ thể không hard-code vào quy tắc nghiệp vụ (file 09 §4). *Nguồn: file 04 Q-KT2.*
- **Phương án thay thế:** (2) Chỉ trong app; (3) Chỉ email.
- **Ưu điểm / Nhược điểm:** (1) đủ hai kênh, việc khẩn không bị chìm trong gộp ngày; (2) gọn một kênh nhưng người không mở app sẽ bỏ lỡ việc khẩn; (3) tới được hộp thư nhưng mất kênh nhắc trong lúc làm việc trên hệ thống.
- **Tác động nếu lựa chọn sai:** Chọn (2) thì người không mở app sẽ bỏ lỡ việc khẩn; chọn (3) thì mất kênh nhắc trong lúc làm việc trên hệ thống.
- **V1.1 — Quyết định của chủ sở hữu (11/12/2026):**
  - **Lựa chọn cũ (v1):** (1) Trong app + email; gộp ngày việc thường, báo ngay việc khẩn.
  - **Lựa chọn V1.1:** (1) mở rộng — trong app và email; thông báo thường gộp theo ngày; việc khẩn cấp gửi ngay, có xác nhận đã tiếp nhận + cơ chế leo thang; Stop Work, sự cố nghiêm trọng, tình huống khẩn cấp phải có kênh liên lạc hiện trường độc lập (điện thoại/bộ đàm theo ERP); có retry, chống gửi trùng, cảnh báo lỗi gửi; thông báo tự động không thay thế trách nhiệm liên lạc trực tiếp trong tình huống khẩn cấp.
  - **Căn cứ thay đổi:** Owner bổ sung xác nhận tiếp nhận/leo thang/retry/chống trùng + kênh hiện trường độc lập.
  - **Trạng thái V1.1:** DESIGN ACCEPTED.
  - **Phạm vi phê duyệt thiết kế:** Kênh + quy tắc gộp làm baseline thiết kế MVP.
  - **Điều kiện cần xác nhận trước vận hành:** Kênh hiện trường độc lập theo ERP cho Stop Work/sự cố nghiêm trọng/khẩn cấp.
  - **File / workflow / ERD / quyền / test bị ảnh hưởng:** 02-frs §3.5 (PF-05.5); 04 §9; 05 §1 (Notification); 09 §4; RTM §2.1.
- **Trạng thái V1.1:** DESIGN ACCEPTED. · **Nhóm chặn:** B (không chặn code MVP — kênh là tham số cấu hình; chặn vận hành thông báo/leo thang đúng người đúng lúc).

## Q-KT3 — Quy tắc giải quyết xung đột đồng bộ offline + 5 thực thể PROPOSED?
- **Câu hỏi:** Duyệt quy tắc giải quyết xung đột khi đồng bộ offline (file 04 §3.4) và bổ sung 5 thực thể PROPOSED (Complaint, Delegation, Notification, DuplicateCase, KpiSnapshot) không?
- **Phương án đề xuất + lý do:** Lựa chọn (1) — duyệt toàn bộ gói đề xuất. Quy tắc xung đột: (a) bản ghi kiểm tra/NCR/sự cố mới chỉ append, trùng mã thì giữ bản đầu; (b) cập nhật trạng thái cùng một bản ghi thì không ghi đè tự động — server giữ cả hai phiên bản, đánh dấu "xung đột", A10/A6 phân xử bằng tay, ghi vào AuditTrailEntry; (c) tham số/ngưỡng không được đổi offline; (d) lệnh dừng việc tạo offline có hiệu lực ngay tại hiện trường, lệnh gỡ dừng chỉ tạo online bởi A1/A2. 5 thực thể: Complaint (KPI-L6 khiếu nại — file 09 §1), Delegation (ủy quyền — FRS PF-02.5/PF-02.6, file 07 §4.2), Notification (lịch sử thông báo — file 09 §4), DuplicateCase (vụ trùng lặp — file 09 §6), KpiSnapshot (tính lại được KPI — file 09 §7.2). Nếu anh không duyệt thực thể nào thì bỏ thực thể đó khỏi schema, không ảnh hưởng 26 thực thể chuẩn. *Nguồn: file 04 §3.4, Q-KT3; file 05 §1, §1.1.*
- **Phương án thay thế:** (2) Duyệt quy tắc xung đột, chỉ bổ sung một phần thực thể (ghi rõ thực thể nào); (3) Không duyệt gói này — offline chỉ xem, không ghi nhận.
- **Ưu điểm / Nhược điểm:** (1) hiện trường mất mạng vẫn ghi nhận được đầy đủ và đồng bộ an toàn; (2) nhẹ schema hơn nhưng KPI-L6, ủy quyền, lịch sử thông báo, vụ trùng lặp hoặc tính lại KPI sẽ không có nơi lưu có cấu trúc; (3) đơn giản nhất nhưng hiện trường mất mạng không ghi nhận được gì.
- **Tác động nếu lựa chọn sai:** Chọn (3) thì hiện trường mất mạng không ghi nhận được gì; chọn (2) thì một phần tính năng không có nơi lưu.
- **Lưu ý tách nhóm:** trạng thái "Suy giảm" (M4) và quy tắc tiền kiểm hết hạn (M5) nằm trong gói Q-KT3 của file 04 nhưng được tách ra quyết riêng ở Q-KT5 và Q-KT7.
- **V1.1 — Quyết định của chủ sở hữu (11/12/2026):**
  - **Lựa chọn cũ (v1):** (1) Duyệt toàn bộ gói (quy tắc xung đột offline + cả 5 thực thể PROPOSED).
  - **Lựa chọn V1.1:** (1) sửa quy tắc xung đột — duyệt Complaint, Delegation, Notification, DuplicateCase, KpiSnapshot; bổ sung các cấu trúc dữ liệu được yêu cầu trong P0-02 của Independent Design Review; offline: cho phép ghi nhận hiện trường/ảnh/bằng chứng khi mất mạng; mỗi giao dịch có mã duy nhất + phiên bản dữ liệu; không loại bỏ bản ghi khác nội dung chỉ vì trùng mã; giữ đầy đủ các phiên bản xung đột để người có thẩm quyền phân xử; không tự ghi đè quyết định phê duyệt/trạng thái an toàn; không phê duyệt huy động, gỡ dừng việc hay thay đổi ngưỡng kiểm soát trên dữ liệu offline chưa xác nhận; dừng việc tại hiện trường có hiệu lực ngay, không cần đợi đồng bộ.
  - **Căn cứ thay đổi:** Owner sửa quy tắc xung đột (giữ đủ phiên bản, mã duy nhất + version) + bổ sung cấu trúc P0-02.
  - **Trạng thái V1.1:** DESIGN ACCEPTED.
  - **Phạm vi phê duyệt thiết kế:** 5 thực thể + quy tắc xung đột sửa đổi làm baseline thiết kế MVP.
  - **Điều kiện cần xác nhận trước vận hành:** Không phê duyệt huy động/gỡ dừng/đổi ngưỡng trên dữ liệu offline chưa xác nhận.
  - **File / workflow / ERD / quyền / test bị ảnh hưởng:** 04 §3.4 + §9; 05 §1/§1.1 + §4 + §5 + §8; 09 §2 (KPI-L6 Complaint); 10 bảng D (D-4); RTM §4.2.
- **Trạng thái V1.1:** DESIGN ACCEPTED. · **Nhóm chặn:** B (không chặn code MVP — bắt đầu với 26 thực thể chuẩn, thực thể PROPOSED thêm sau được; chặn module offline và chặn các tính năng dùng 5 thực thể trên).

## Q-KT5 — Trạng thái "Suy giảm" của kiểm soát trọng yếu + trạng thái PROPOSED của các thực thể khác?
- **Câu hỏi:** Giữ trạng thái CriticalControl "Suy giảm" làm trạng thái riêng hay gộp vào "Hiệu lực" kèm cờ theo dõi? Và có chốt các trạng thái PROPOSED của SIMOPSMeeting, InterfaceItem, Audit, TrainingRecord, Equipment, Demobilization, User (file 06 không định nghĩa) không?
- **Phương án đề xuất + lý do:** Lựa chọn (1) — giữ "Suy giảm" làm trạng thái riêng + giữ các trạng thái PROPOSED trong file 05 §2; chốt cùng Q2/Q6 khi duyệt workflow. "Suy giảm" là cảnh báo sớm trước khi mất hiệu lực (ví dụ CC-10 suy giảm cần theo dõi). *Nguồn: file 05 Q-KT5; file 04 §8 M4.*
- **Phương án thay thế:** (2) Gộp "Suy giảm" vào "Hiệu lực" kèm cờ theo dõi, giữ các trạng thái PROPOSED còn lại; (3) Bỏ trạng thái "Suy giảm" và bỏ các trạng thái PROPOSED (chỉ dùng trạng thái file 06 đã định nghĩa).
- **Ưu điểm / Nhược điểm:** (1) giữ được tín hiệu cảnh báo sớm riêng biệt; (2) gọn từ vựng hơn nhưng kiểm soát suy giảm chỉ hiện như "hiệu lực" kèm cờ, dễ bị bỏ qua; (3) từ vựng tối giản nhưng các thực thể trên không có trạng thái đầy đủ để vận hành.
- **Tác động nếu lựa chọn sai:** Chọn (2) thì mất tín hiệu cảnh báo sớm riêng biệt; chọn (3) thì các thực thể trên không có trạng thái đầy đủ để vận hành.
- **V1.1 — Quyết định của chủ sở hữu (11/12/2026):**
  - **Lựa chọn cũ (v1):** (1) Giữ "Suy giảm" riêng + giữ các trạng thái PROPOSED.
  - **Lựa chọn V1.1:** (1) mở rộng state machine — các trạng thái: Chưa xác minh / Có hiệu lực / Suy giảm / Mất hiệu lực / Chờ xác minh lại / Hết hiệu lực; "Suy giảm" chỉ áp dụng khi tiêu chí hiệu lực tối thiểu vẫn được đáp ứng và có bằng chứng; nếu không đáp ứng tiêu chí bắt buộc → chuyển Mất hiệu lực + kiểm soát/dừng phạm vi công việc bị ảnh hưởng; bổ sung thời hạn kiểm chứng, người xác minh, lịch sử từng lần kiểm chứng.
  - **Căn cứ thay đổi:** Owner chốt 6 trạng thái + điều kiện áp dụng "Suy giảm".
  - **Trạng thái V1.1:** DESIGN ACCEPTED.
  - **Phạm vi phê duyệt thiết kế:** State machine 6 trạng thái làm baseline thiết kế MVP.
  - **Điều kiện cần xác nhận trước vận hành:** "Suy giảm" cần tiêu chí tối thiểu + bằng chứng; không đáp ứng tiêu chí bắt buộc → Mất hiệu lực.
  - **File / workflow / ERD / quyền / test bị ảnh hưởng:** 04 §8 (M4) + §9; 05 §8; 06 §0.4; 08 màn hình 6; 10 §5.
- **Trạng thái V1.1:** DESIGN ACCEPTED. · **Nhóm chặn:** B (không chặn code MVP — trạng thái là tham số từ vựng; chặn vận hành phân hệ 6 — theo dõi hiệu lực kiểm soát trọng yếu — đúng nghĩa).

## Q-KT7 — Quy tắc tiền kiểm hết hạn khi đang thi công (M5): chặn hay chỉ cảnh báo?
- **Câu hỏi:** Nhà thầu đang thi công mà kết quả tiền kiểm hết hiệu lực (24 tháng — PROPOSED, file 06 §1.1) thì xử lý thế nào — chặn huy động mới + chặn mời thầu tiếp, hay chỉ cảnh báo?
- **Phương án đề xuất + lý do:** Lựa chọn (1) — chặn huy động mới + chặn mời thầu tiếp; không tự động dừng thi công (vì tiền kiểm hết hạn không đồng nghĩa mất năng lực ngay). Ví dụ mẫu: NTP-27 tiền kiểm "Hết hạn" nhưng vòng đời "Đang thi công" → phải chuyển sang "Tạm đình chỉ" + cờ đỏ. *Nguồn: file 05 Q-KT7; file 04 §8 M5; file 06 §3.1 chuyển 1.8. Lưu ý: file 04 §8 M5 ghi quy tắc này "thuộc Q2"; phiếu và file 05 đặt nó thành Q-KT7 riêng — Register ghi cả hai, không chọn một bên.*
- **Phương án thay thế:** (2) Chỉ cảnh báo (cờ đỏ trên Passport + Stage-Gate), không chặn gì; (3) Chặn hẳn — dừng thi công cho tới khi đánh giá lại.
- **Ưu điểm / Nhược điểm:** (1) chặn được rủi ro lan rộng mà không dừng công việc đang làm tốt; (2) nhẹ nhàng nhất nhưng nhà thầu hết hạn tiền kiểm vẫn được huy động thêm người và mời thầu tiếp; (3) an toàn nhất về giấy tờ nhưng dừng cả công việc đang làm tốt chỉ vì giấy tiền kiểm hết hạn.
- **Tác động nếu lựa chọn sai:** Chọn (2) thì nhà thầu hết hạn tiền kiểm vẫn được huy động thêm người và mời thầu tiếp; chọn (3) thì dừng cả công việc đang làm tốt chỉ vì giấy tiền kiểm hết hạn.
- **V1.1 — Quyết định của chủ sở hữu (11/12/2026):**
  - **Lựa chọn cũ (v1):** (1) Chặn huy động mới + chặn mời thầu tiếp, không dừng thi công.
  - **Lựa chọn V1.1:** (1) sửa trạng thái vòng đời — chặn mời thầu mới + huy động mới thuộc phạm vi bị ảnh hưởng; yêu cầu tái đánh giá năng lực; không tự động đình chỉ toàn bộ hoạt động đang thi công chỉ vì hết hạn hành chính; đánh giá ngay tác động thực tế đến điều kiện an toàn; nếu phát hiện mất năng lực/điều kiện bắt buộc → hạn chế/dừng đúng phạm vi; tách Prequalification Status / Contract Lifecycle / Operating Eligibility; sửa lại ví dụ NTP-27 trong mock data và test để không mâu thuẫn giữa hết hạn tiền kiểm và đình chỉ thi công.
  - **Căn cứ thay đổi:** Owner tách 3 trạng thái vòng đời và yêu cầu sửa NTP-27. Đồng thời giải quyết chênh lệch D-4 (Q-KT7 riêng, không thuộc Q2).
  - **Trạng thái V1.1:** DESIGN ACCEPTED.
  - **Phạm vi phê duyệt thiết kế:** Quy tắc tiền kiểm hết hạn + tách 3 trạng thái làm baseline thiết kế MVP.
  - **Điều kiện cần xác nhận trước vận hành:** Đánh giá ngay tác động an toàn thực tế khi hết hạn; hạn chế/dừng đúng phạm vi nếu mất năng lực.
  - **File / workflow / ERD / quyền / test bị ảnh hưởng:** 04 §8 (M5) + §9; 05 §8; 06 §1.1 + §3.1; 08 màn hình Passport/Stage-Gate (NTP-27); 10 KB NTP-27; 11 TC-1.4.
- **Trạng thái V1.1:** DESIGN ACCEPTED. · **Nhóm chặn:** B (không chặn code MVP — quy tắc là tham số; chặn xử lý trường hợp NTP-27 khi vận hành thật).

## (a) — Ứng cứu khẩn cấp: tách thành phân hệ riêng hay giữ nguyên như thiết kế?
- **Câu hỏi:** Ứng cứu khẩn cấp có tách thành phân hệ riêng (phân hệ 13) không, hay giữ nguyên như thiết kế (rải vào 3 phân hệ)?
- **Phương án đề xuất + lý do:** Lựa chọn (1) — giữ nguyên như thiết kế: 7.1 kế hoạch ứng phó khẩn cấp + ứng phó tràn đổ → PH10 (Document Control, Legal & Compliance); 7.2 diễn tập theo quý → PH9 (Training, Competency, Manpower & Equipment); 7.3 đội PCCC cơ sở → PH9; 7.4 phối hợp cơ quan chức năng khi có sự cố → PH8 (Incident, NCR, CAPA & Stop Work). Nội dung ứng cứu đã có chủ sở hữu rõ ràng ở từng phân hệ (A8 sở hữu kế hoạch và diễn tập, A1/A2 phối hợp cơ quan chức năng). *Nguồn: file 03 nhóm 7 (7.1–7.4); 00-trinh-duyet-tong-the.md §3.3.*
- **Phương án thay thế:** (2) Tách thành phân hệ riêng "Ứng cứu khẩn cấp"; (3) Giữ nguyên bây giờ, tách sau khi vận hành.
- **Ưu điểm / Nhược điểm:** (1) không đổi cấu trúc 12 phân hệ, mỗi nội dung đã có chủ; (2) ứng cứu tập trung một chỗ, dễ tìm, nhưng thêm 1 phân hệ (12 → 13), nội dung 7.1–7.4 phải chuyển khỏi PH8/PH9/PH10 và viết lại FRS/RACI/ERD liên quan; (3) linh hoạt nhưng phải làm lại điều hướng sau này.
- **Tác động nếu lựa chọn sai:** Chọn (2) thì thêm 1 phân hệ, nội dung 7.1–7.4 phải chuyển khỏi PH8/PH9/PH10 và viết lại FRS/RACI/ERD liên quan.
- **V1.1 — Quyết định của chủ sở hữu (11/12/2026):**
  - **Lựa chọn cũ (v1):** (1) Giữ nguyên ứng cứu rải vào PH8/PH9/PH10.
  - **Lựa chọn V1.1:** (2) theo hướng workspace dùng chung dữ liệu — tạo Emergency Readiness Workspace riêng cho A8, không nhân bản dữ liệu từ các phân hệ khác; bao gồm: Emergency Response Plan; lực lượng ứng cứu/năng lực theo ca; PCCC, cứu hộ, cứu nạn, y tế, chuyển viện; cứu hộ trên cao/không gian hạn chế/trên mặt nước; thiết bị ứng cứu + tình trạng sẵn sàng; diễn tập/kết quả đánh giá/CAPA; liên lạc khẩn cấp + giao diện phối hợp các EPC; emergency readiness theo khu vực/loại công việc; liên kết với Stage-Gate, Critical Control, Training, Equipment, Incident; nếu công việc thiếu nguồn lực ứng cứu bắt buộc → không cho xác nhận sẵn sàng đối với phạm vi đó.
  - **Căn cứ thay đổi:** Owner chọn tách workspace riêng (không nhân bản dữ liệu) thay vì giữ rải 3 phân hệ.
  - **Trạng thái V1.1:** DESIGN ACCEPTED.
  - **Phạm vi phê duyệt thiết kế:** Emergency Readiness Workspace làm baseline thiết kế MVP (cấu trúc chuyển từ 12 phân hệ → 12 phân hệ + 1 workspace).
  - **Điều kiện cần xác nhận trước vận hành:** Không xác nhận sẵn sàng khi thiếu nguồn lực ứng cứu bắt buộc.
  - **File / workflow / ERD / quyền / test bị ảnh hưởng:** 02-frs §4.7/§4.8/§4.9/§4.10; 03 §7 + §14.1; 04 §9; 07 §1.7; 10 §3; 00-trinh-duyet §3.3.
- **Trạng thái V1.1:** DESIGN ACCEPTED. · **Nhóm chặn:** B (không chặn code MVP — nội dung đã có chủ ở 3 phân hệ; chặn khóa cấu trúc 12 phân hệ và chặn giao diện điều hướng cuối).

## (b) — Công thức nội suy chi tiết từng thành phần scorecard?
- **Câu hỏi:** Chấm điểm từng thành phần scorecard (Lagging, Leading, Assurance, Compliance, Training) bằng công thức nội suy nào?
- **Phương án đề xuất + lý do:** Lựa chọn (1) làm **khung dự thảo** — nội suy tuyến tính theo mốc ví dụ trong file 09 §3.3, áp cho cả 5 thành phần. Ví dụ thành phần Lagging: TRIR = 0 → 100 điểm; TRIR = ngưỡng mục tiêu → 70 điểm; TRIR = 2 × ngưỡng → 40 điểm; TRIR ≥ 3 × ngưỡng → 0 điểm. **⚠️ Lưu ý: đây chỉ là ví dụ dự thảo trong file 09 §3.3 — công thức nội suy chi tiết từng thành phần là TO BE CONFIRMED, chưa chốt.** Khung đã chốt: 5 thành phần + trọng số (25/25/20/15/15) + quy tắc chặn G-1/G-2/G-3. *Nguồn: file 09 §3.2–§3.3; 00-trinh-duyet-tong-the.md §4(b).*
- **Phương án thay thế:** (2) Bậc thang (band điểm) thay vì nội suy liên tục; (3) Chốt cùng Q2 sau khi có trọng số.
- **Ưu điểm / Nhược điểm:** (1) điểm trơn, nhạy với thay đổi nhỏ của KPI; (2) hạng nhảy bậc thay vì trơn — dễ hiểu hơn nhưng kém nhạy với thay đổi nhỏ; (3) lùi quyết định tới khi Q2 chốt, tránh chốt công thức trên trọng số chưa chốt.
- **Tác động nếu lựa chọn sai:** Công thức sai thì hạng của mọi nhà thầu sai theo; chọn (2) thì hạng nhảy bậc, kém nhạy; chọn (3) thì công thức lùi tới khi Q2 chốt.
- **V1.1 — Quyết định của chủ sở hữu (11/12/2026):**
  - **Lựa chọn cũ (v1):** (1) Nội suy tuyến tính theo mốc ví dụ file 09 §3.3 — CHỈ LÀ KHUNG DỰ THẢO.
  - **Lựa chọn V1.1:** (2) band điểm minh bạch cho MVP — trọng số demo mới: Critical Control Performance 30%; Verification, Monitoring & Assurance 25%; Control of Work & SIMOPS 15%; NCR/CAPA & Corrective Action Effectiveness 15%; Competency, Training & Contractual Compliance 15% (tổng 100%); các nhóm phải có định nghĩa, tử số, mẫu số, nguồn dữ liệu, quy tắc loại trừ, bằng chứng; không tự cho 100 điểm khi không có dữ liệu/không có hoạt động được kiểm chứng — hiển thị N/A hoặc insufficient data; TRIR/LTIR và sự cố nghiêm trọng hiển thị riêng kèm giờ công/kỳ đánh giá/chất lượng dữ liệu; không dùng điểm số để hợp thức hóa tiếp tục thi công khi mất kiểm soát trọng yếu; công thức và ngưỡng xếp hạng phải có phiên bản, kiểm thử biên, được xác nhận trước khi dùng thật.
  - **Căn cứ thay đổi:** Owner thay nội suy tuyến tính bằng band điểm + trọng số mới 30/25/15/15/15 (thay 25/25/20/15/15). Đồng thời giải quyết chênh lệch D-8 ((b) là khung dự thảo → nay đã có lựa chọn).
  - **Trạng thái V1.1:** DESIGN ACCEPTED + DEMO PARAMETER (trọng số demo) + PENDING PROJECT APPROVAL (xác nhận công thức/ngưỡng trước khi dùng thật).
  - **Phạm vi phê duyệt thiết kế:** Band điểm + trọng số demo làm baseline thiết kế MVP.
  - **Điều kiện cần xác nhận trước vận hành:** Công thức/ngưỡng xếp hạng có phiên bản + kiểm thử biên + xác nhận trước khi dùng thật.
  - **File / workflow / ERD / quyền / test bị ảnh hưởng:** 09 §3.2 + §3.3 + §8; 04 §9; 05 §5; 08 màn hình 11 (G-1/G-2/G-3 — xem ghi chú thay thế ở mục Mặc định cũ, hàng 6); 10 §5 + KB-07; 11 TC-7.1/TC-7.4; RTM §4.1.
- **Trạng thái V1.1:** DESIGN ACCEPTED + DEMO PARAMETER (trọng số demo) + PENDING PROJECT APPROVAL (xác nhận công thức/ngưỡng trước khi dùng thật). · **Nhóm chặn:** B (không chặn code MVP — công thức là tham số; chặn chấm điểm và xếp hạng nhà thầu thật).

## (e) — Xử lý 8 mâu thuẫn nguồn M1–M8?
- **Câu hỏi:** Xử lý 8 mâu thuẫn/lỗi thời trong nguồn (M1–M8) thế nào trước khi dùng làm căn cứ vận hành?
- **Phương án đề xuất + lý do:** Lựa chọn (1) — cập nhật toàn bộ viện dẫn pháp luật theo văn bản hiện hành trước khi dùng làm căn cứ; các mâu thuẫn nội dung thống nhất theo quyết định riêng (M1 mốc 24h → Q12; M2 đầu mối SWMS → Q11; M8 mục tiêu TRIR <0,18 không có chuẩn ngành đối chiếu → Q6, giữ làm mục tiêu dự án, không trình bày như chuẩn ngành; M10 ranh giới can thiệp với nhà thầu phụ → Q13). Cụ thể: M3 Thông tư 37/2005 trong NSRP-0210 → Nghị định 44/2016 + Nghị định 140/2018 (thẻ an toàn lao động hiệu lực 2 năm, không phải 5 năm); M4 Bộ luật Lao động 2012 trong NSRP-0990 → Bộ luật Lao động 2019 (đặc biệt 0990-4 về bồi thường); M5 IFC Performance Standards 2006 trong NSRP-0980 → IFC PS 2012 + pháp luật Việt Nam hiện hành; M6 TTLT 12/2012 trong NSRP-0120 → kiểm tra hiệu lực hiện hành. *Nguồn: nghiên cứu §5.3 M1–M8; FRS FR-10.3.*
- **Phương án thay thế:** (2) Giữ nguyên viện dẫn cũ, chỉ ghi chú TO BE CONFIRMED và không dùng làm căn cứ chặn/phạt; (3) Cập nhật từng mục khi chạm tới trong quá trình làm, không cập nhật một lượt.
- **Ưu điểm / Nhược điểm:** (1) căn cứ pháp lý sạch ngay từ đầu, nhưng tốn công rà soát một lượt; (2) không tốn công trước, nhưng công cụ thiếu căn cứ pháp lý ở nhiều chỗ; (3) linh hoạt nhưng có nguy cơ dùng nhầm viện dẫn cũ trước khi kịp cập nhật.
- **Tác động nếu lựa chọn sai:** Chọn (2) thì mọi viện dẫn TO BE CONFIRMED không được dùng làm căn cứ chặn/phạt nhà thầu (FRS FR-10.3) — công cụ thiếu căn cứ pháp lý ở nhiều chỗ; chọn (3) thì có nguy cơ dùng nhầm viện dẫn cũ trước khi kịp cập nhật.
- **⚠️ M7 — CHƯA CÓ ĐỀ XUẤT (mục con trong (e)):** M7 — yêu cầu tiếng Anh với HSE nhà thầu phụ (NSRP-0250 §5.6: giám sát viên/cán bộ HSE nhà thầu phụ phải thông thạo tiếng Anh nói và viết) — **chưa có gợi ý** về mức áp dụng thực tế với nhà thầu phụ Việt Nam. Các lựa chọn trung lập: (i) áp nguyên văn 0250 §5.6 cho mọi nhà thầu phụ; (ii) chỉ áp cho nhà thầu phụ làm việc trực tiếp với EPC quốc tế; (iii) nới mức (tiếng Anh giao tiếp công việc, có phiên dịch hỗ trợ). Không tự chọn một bên.
- **Lưu ý đánh số:** BRS §9.3 liệt kê M1–M10 (thêm M9 cảng ISPS → xem X4; M10 một tổng thầu chính duy nhất → xem Q1/Q13 theo ngữ cảnh), trong khi phiếu (e) gọi là "8 mâu thuẫn M1–M8" và viện tới M10 — Register giữ nguyên cách gọi của phiếu và ghi rõ chênh lệch này.
- **V1.1 — Quyết định của chủ sở hữu (11/12/2026):**
  - **Lựa chọn cũ (v1):** (1) Cập nhật toàn bộ viện dẫn theo văn bản hiện hành (trừ M7: CHƯA CÓ ĐỀ XUẤT).
  - **Lựa chọn V1.1:** (1) — rà soát toàn bộ M1–M10 + các mâu thuẫn phát hiện thêm; kiểm chứng văn bản pháp luật hiện hành; ghi rõ ngày kiểm chứng, nguồn gốc, phạm vi áp dụng, tình trạng hiệu lực; phân biệt pháp luật / tiêu chuẩn / hướng dẫn ngành / quy trình tham khảo / nghĩa vụ hợp đồng; không áp dụng chế tài dựa trên viện dẫn chưa kiểm chứng; riêng M7 (năng lực tiếng Anh): xác định yêu cầu theo vị trí, nhiệm vụ, giao diện phối hợp, rủi ro giao tiếp — không mặc định mọi HSE Officer nhà thầu phụ phải thông thạo tiếng Anh như tài liệu cũ.
  - **Căn cứ thay đổi:** Owner mở rộng rà soát lên M1–M10 + quyết M7 theo vị trí/nhiệm vụ/rủi ro (lần đầu có lựa chọn cho M7). Đồng thời giải quyết chênh lệch D-7 (đánh số M1–M10).
  - **Trạng thái V1.1:** DESIGN ACCEPTED + VERIFIED REQUIREMENT (văn bản pháp luật phải kiểm chứng, ghi ngày/nguồn/phạm vi/hiệu lực) + PENDING PROJECT APPROVAL (không chế tài trên viện dẫn chưa kiểm chứng).
  - **Phạm vi phê duyệt thiết kế:** Phương pháp rà soát M1–M10 làm baseline thiết kế MVP.
  - **Điều kiện cần xác nhận trước vận hành:** Không áp dụng chế tài dựa trên viện dẫn chưa kiểm chứng.
  - **File / workflow / ERD / quyền / test bị ảnh hưởng:** 01-brs §9.3 + §10; 02-frs §4.10 (FR-10.3) + §3.5; 03 Quy ước; 04 §8 + §9; 05 §7 + §8; 06 §3.2; 08 màn hình 10; 09 §1; 12 §3/§7.2; RTM §5.
- **Trạng thái V1.1:** DESIGN ACCEPTED + VERIFIED REQUIREMENT (văn bản pháp luật phải kiểm chứng, ghi ngày/nguồn/phạm vi/hiệu lực) + PENDING PROJECT APPROVAL (không chế tài trên viện dẫn chưa kiểm chứng). · **Nhóm chặn:** B (không chặn code MVP — Requirement Register ghi trạng thái TO BE CONFIRMED từng viện dẫn; chặn dùng các viện dẫn này làm căn cứ chặn/phạt chính thức).

## X1 — Nhà thầu phụ xem dữ liệu qua EPC hay có tài khoản portal riêng?
- **Câu hỏi:** Nhà thầu phụ xem dữ liệu của mình qua EPC hay được cấp tài khoản portal riêng?
- **Phương án đề xuất + lý do:** **CHƯA CÓ ĐỀ XUẤT** — FRS chỉ nêu "nhà thầu phụ chỉ thấy dữ liệu của mình qua EPC (trừ khi hợp đồng quy định khác — TO BE CONFIRMED)", không gợi ý phương án nào. *Nguồn: FRS PF-02.2 (đã đối chiếu nguyên văn).*
- **Phương án thay thế (trung lập, chưa xếp thứ tự ưu tiên):** (1) Chỉ xem qua EPC (nhà thầu phụ không có tài khoản riêng); (2) Cấp tài khoản portal riêng cho nhà thầu phụ, chỉ thấy dữ liệu của mình; (3) Theo từng hợp đồng quy định.
- **Ưu điểm / Nhược điểm (trung lập):** (1) ít tài khoản, ít gánh quản trị, nhưng nhà thầu phụ phụ thuộc hoàn toàn vào EPC để thấy dữ liệu của mình; (2) nhà thầu phụ tự thấy dữ liệu của mình, nhưng tăng số tài khoản và gánh quản trị truy cập; (3) linh hoạt theo hợp đồng nhưng phân quyền không thống nhất giữa các gói.
- **Tác động nếu lựa chọn sai:** Phân quyền portal thiết kế sai hướng — hoặc nhà thầu phụ không thấy được dữ liệu của mình, hoặc hệ thống phải quản trị lượng tài khoản lớn không lường trước.
- **V1.1 — Quyết định của chủ sở hữu (11/12/2026):**
  - **Lựa chọn cũ (v1):** CHƯA CÓ ĐỀ XUẤT.
  - **Lựa chọn V1.1:** (2) — cấp tài khoản riêng theo nhu cầu và phạm vi hợp đồng; nhà thầu phụ chỉ thấy dữ liệu được phép truy cập của mình; EPC quản lý các hợp đồng và nhà thầu phụ thuộc phạm vi trách nhiệm; một pháp nhân có thể tham gia nhiều hợp đồng; EPC không bị mất trách nhiệm quản lý chỉ vì nhà thầu phụ có tài khoản riêng; CĐT kiểm chứng và quản trị quyền theo Authority Matrix.
  - **Căn cứ thay đổi:** Owner chọn cấp tài khoản riêng (lần đầu có lựa chọn cho X1).
  - **Trạng thái V1.1:** DESIGN ACCEPTED.
  - **Phạm vi phê duyệt thiết kế:** Mô hình tài khoản nhà thầu phụ làm baseline thiết kế MVP.
  - **Điều kiện cần xác nhận trước vận hành:** Quyền theo Authority Matrix; EPC vẫn chịu trách nhiệm quản lý.
  - **File / workflow / ERD / quyền / test bị ảnh hưởng:** 01-brs §3.2 + PH5; 02-frs §3.2 + §4.5; 04 §2; 05 §1; 08 màn hình 5; RTM §1.
- **Trạng thái V1.1:** DESIGN ACCEPTED. · **Nhóm chặn:** B (không chặn code MVP — phân quyền là tham số; chặn thiết kế luồng đăng nhập và phân quyền chi tiết của Contractor Portal).

## X2 — PSSR chưa đạt thì có cho khởi động không?
- **Câu hỏi:** Gói thầu PSSR chưa đạt thì hệ thống có cho khởi động không?
- **Phương án đề xuất + lý do:** **CHƯA CÓ ĐỀ XUẤT** — FRS chỉ nêu "không cho khởi động khi PSSR chưa đạt — theo quyết định dự án, TO BE CONFIRMED", không gợi ý phương án nào. *Nguồn: FRS FR-6.5 (đã đối chiếu nguyên văn); GĐ3 PSSR cao điểm.*
- **Phương án thay thế (trung lập, chưa xếp thứ tự ưu tiên):** (1) Chặn cứng — không cho khởi động khi PSSR chưa đạt; (2) Cảnh báo + cần A1 phê duyệt bằng văn bản mới được khởi động; (3) Chỉ theo dõi, không chặn.
- **Ưu điểm / Nhược điểm (trung lập):** (1) an toàn nhất nhưng có thể chậm tiến độ khởi động; (2) cân bằng an toàn và tiến độ nhưng phụ thuộc A1 phê duyệt kịp; (3) không ảnh hưởng tiến độ nhưng PSSR mất tác dụng chặn.
- **Tác động nếu lựa chọn sai:** Chọn (1) thì an toàn nhất nhưng có thể chậm tiến độ khởi động; chọn (3) thì PSSR mất tác dụng chặn.
- **V1.1 — Quyết định của chủ sở hữu (11/12/2026):**
  - **Lựa chọn cũ (v1):** CHƯA CÓ ĐỀ XUẤT.
  - **Lựa chọn V1.1:** (1) — không xác nhận Ready for Startup khi PSSR chưa đáp ứng các điều kiện an toàn/pháp lý/kỹ thuật bắt buộc; tồn tại không trọng yếu chỉ được chuyển sang punch list nếu có phân loại, biện pháp quản lý, thời hạn, phê duyệt hợp lệ; không cho A1 hoặc bất kỳ cá nhân nào dùng nút override để bỏ qua tồn tại trọng yếu; thẩm quyền khởi động thuộc cấp quản lý commissioning/operations/dự án được giao quyền; Ban HSSE thực hiện assurance và xác nhận phần trách nhiệm của mình.
  - **Căn cứ thay đổi:** Owner chọn chặn cứng PSSR (lần đầu có lựa chọn cho X2).
  - **Trạng thái V1.1:** DESIGN ACCEPTED.
  - **Phạm vi phê duyệt thiết kế:** Quy tắc chặn PSSR làm baseline thiết kế MVP.
  - **Điều kiện cần xác nhận trước vận hành:** Không nút override cho tồn tại trọng yếu; tồn tại không trọng yếu cần phân loại/biện pháp/thời hạn/phê duyệt.
  - **File / workflow / ERD / quyền / test bị ảnh hưởng:** 01-brs §3.2; 02-frs §4.6 (FR-6.5); 03 §5 (đầu việc 5.2 PSSR); 04 §2; 06 §0.3 (A3); 08 màn hình 6.
- **Trạng thái V1.1:** DESIGN ACCEPTED. · **Nhóm chặn:** B (không chặn code MVP — quy tắc là tham số, GĐ3 mới dùng tới; chặn vận hành PSSR ở giai đoạn chạy thử/vận hành).

## X3 — Thiết bị chưa đăng ký hoặc quá hạn kiểm tra thì chặn ở mức nào?
- **Câu hỏi:** Thiết bị chưa đăng ký hoặc quá hạn kiểm tra thì chặn sử dụng ở mức nào?
- **Phương án đề xuất + lý do:** **CHƯA CÓ ĐỀ XUẤT** — FRS chỉ nêu "thiết bị chưa đăng ký hoặc quá hạn kiểm tra thì báo và không được dùng (theo quyết định dự án — TO BE CONFIRMED mức chặn)", không gợi ý mức chặn nào. *Nguồn: FRS FR-9.8 (đã đối chiếu nguyên văn); NSRP-0250 §13.*
- **Phương án thay thế (trung lập, chưa xếp thứ tự ưu tiên):** (1) Chặn cứng — thiết bị quá hạn kiểm tra không được dùng; (2) Cảnh báo + cần giám sát phê duyệt mới được dùng; (3) Chỉ báo đỏ trong sổ đăng ký, không chặn.
- **Ưu điểm / Nhược điểm (trung lập):** (1) an toàn nhất nhưng có thể thiếu thiết bị thi công; (2) cân bằng nhưng phụ thuộc người phê duyệt; (3) không ảnh hưởng thi công nhưng thiết bị quá hạn vẫn vào công trường.
- **Tác động nếu lựa chọn sai:** Chọn (1) thì an toàn nhất nhưng có thể thiếu thiết bị thi công; chọn (3) thì thiết bị quá hạn vẫn vào công trường.
- **V1.1 — Quyết định của chủ sở hữu (11/12/2026):**
  - **Lựa chọn cũ (v1):** CHƯA CÓ ĐỀ XUẤT.
  - **Lựa chọn V1.1:** (1) — không cho xác nhận thiết bị đủ điều kiện sử dụng khi thiếu đăng ký/kiểm định/kiểm tra/chứng nhận bắt buộc theo loại thiết bị và công việc; khóa đúng thiết bị và phạm vi sử dụng; cảnh báo trước hạn; hỗ trợ tái kiểm tra/cập nhật chứng chỉ/thay thế thiết bị; không cho phép người giám sát tự override yêu cầu kiểm định bắt buộc; khóa trên phần mềm phải đi kèm biện pháp kiểm soát thực địa của EPC.
  - **Căn cứ thay đổi:** Owner chọn chặn cứng thiết bị (lần đầu có lựa chọn cho X3).
  - **Trạng thái V1.1:** DESIGN ACCEPTED.
  - **Phạm vi phê duyệt thiết kế:** Quy tắc chặn thiết bị làm baseline thiết kế MVP.
  - **Điều kiện cần xác nhận trước vận hành:** Khóa phần mềm đi kèm kiểm soát thực địa của EPC.
  - **File / workflow / ERD / quyền / test bị ảnh hưởng:** 01-brs §3.2; 02-frs §4.9 (FR-9.8).
- **Trạng thái V1.1:** DESIGN ACCEPTED. · **Nhóm chặn:** B (không chặn code MVP — mức chặn là tham số; chặn vận hành sổ đăng ký thiết bị đúng nghĩa).

---

# NHÓM C — QUYẾT KHI CÓ DỮ LIỆU THẬT / KHI DỰ ÁN CHẠY (CHƯA CẦN QUYẾT BÂY GIỜ)

## (c) — Biện pháp cho nhóm hiện trường B1/B2/B3 vẫn ~94% sau công cụ?
- **Câu hỏi:** Dùng biện pháp nào cho nhóm hiện trường B1/B2/B3 vẫn quá tải sau công cụ (95,25 → 90,25 giờ/tuần trên năng lực 96 giờ, ~99% → ~94%; stress test 1 người nghỉ 148,8% → 141,0%; 1 nghỉ + 1 xử sự cố 297,7% → 282,0%)?
- **Phương án đề xuất + lý do:** Lựa chọn (1) — khung tư vấn giám sát dự phòng ký sẵn (ngân sách 300 triệu — ASSUMPTION; kích hoạt khi vị trí trống >2 tuần hoặc nhu cầu kiểm chứng >96 giờ/tuần trong 2 tuần liên tiếp). Đây là biện pháp duy nhất tạo thêm **người** thật; công cụ chỉ báo xung đột sớm hơn (interface register gắn cờ trùng lịch), không tạo thêm người chứng kiến. Cần quyết riêng kèm theo: khung ký với ai, giá kích hoạt thực tế (300 triệu là ASSUMPTION), điều kiện đào tạo chéo B1↔B2 (LNG ↔ điện cao thế) từ GĐ1 để backup nội bộ vận hành được (B2 chỉ thay được B1 nếu đã đào tạo chéo). **Không dùng công cụ làm biện pháp** — không trình bày "đã có Contractor Command Center" như câu trả lời cho thiếu người hiện trường trong bất kỳ hồ sơ trình lãnh đạo nào. *Nguồn: file 12 §6.2; v4-review §3.3, §7.1, §8.2, §10.2.*
- **Phương án thay thế:** (2) Giảm phạm vi kiểm chứng (tập trung việc rủi ro cao, giảm tần suất tuần tra thường xuyên); (3) Chấp nhận rủi ro có ghi nhận (vận hành ở ~94–96%, ghi rõ vào hồ sơ trình lãnh đạo); (4) Kết hợp (1) + (2).
- **Ưu điểm / Nhược điểm:** (1) tạo thêm người thật, nhưng tốn ngân sách khung và phụ thuộc tư vấn ngoài; (2) giảm được tải nhưng tăng rủi ro bỏ sót kiểm chứng; (3) không tốn thêm gì nhưng vận hành sát trần, mọi phát sinh phải lấy từ nguồn khác; (4) vừa có người dự phòng vừa giảm tải, nhưng vừa tốn ngân sách vừa tăng rủi ro bỏ sót.
- **Tác động nếu lựa chọn sai:** Chọn (2) thì giảm được tải nhưng tăng rủi ro bỏ sót kiểm chứng; chọn (3) thì vận hành sát trần, mọi phát sinh phải lấy từ nguồn khác.
- **V1.1 — Quyết định của chủ sở hữu (11/12/2026):**
  - **Lựa chọn cũ (v1):** (1) Khung tư vấn giám sát dự phòng ký sẵn.
  - **Lựa chọn V1.1:** (4) có giới hạn — kết hợp: chuẩn bị khung tư vấn/giám sát chuyên môn dự phòng; đào tạo chéo theo năng lực thực tế; điều phối lịch kiểm chứng và SIMOPS theo rủi ro; giảm kiểm tra trùng lặp/không cần thiết, không cắt giảm kiểm chứng bắt buộc; kích hoạt dự phòng ngay khi dự báo thiếu người cho công việc trọng yếu, không đợi thiếu người kéo dài hai tuần; theo mô hình 90,25 giờ nhu cầu: 3 người năng lực 96 giờ/tuần; 1 người nghỉ thiếu 26,25 giờ/tuần; 1 nghỉ + 1 xử sự cố cả tuần thiếu 58,25 giờ/tuần (stress test giả định, không phải lịch làm việc thực tế); ngân sách 300 triệu cho nguồn lực dự phòng CHƯA được phê duyệt; nếu không bố trí đủ người có năng lực cho kiểm chứng bắt buộc → điều chỉnh kế hoạch công việc liên quan.
  - **Căn cứ thay đổi:** Owner chọn kết hợp (4) thay vì chỉ khung dự phòng, kích hoạt theo dự báo.
  - **Trạng thái V1.1:** DESIGN ACCEPTED + PENDING PROJECT APPROVAL (ngân sách 300 triệu chưa được phê duyệt).
  - **Phạm vi phê duyệt thiết kế:** Biện pháp kết hợp làm baseline thiết kế MVP (cảnh báo/dời việc).
  - **Điều kiện cần xác nhận trước vận hành:** Ngân sách 300 triệu chưa phê duyệt; điều chỉnh kế hoạch công việc nếu không đủ người kiểm chứng bắt buộc.
  - **File / workflow / ERD / quyền / test bị ảnh hưởng:** 07 §4.2; 09 R-05; 11 TC-11.3; 12 §5.2/§6.2/§6.3/§9.2.
- **Trạng thái V1.1:** DESIGN ACCEPTED + PENDING PROJECT APPROVAL (ngân sách 300 triệu chưa được phê duyệt). · **Nhóm chặn:** C (không chặn code MVP và không chặn vận hành thường ngày; chặn cam kết với lãnh đạo rằng quá tải hiện trường đã có lời giải — và cần chốt trước GĐ2 cao điểm, khi nhu cầu kiểm chứng chạm trần).

## X4 — Cảng LNG có thuộc phạm vi ISPS không?
- **Câu hỏi:** Cảng LNG có thuộc phạm vi Bộ luật Quốc tế về an ninh tàu và cơ sở cảng (ISPS) không?
- **Phương án đề xuất + lý do:** **CHƯA CÓ ĐỀ XUẤT** — các file chỉ ghi TO BE CONFIRMED, cần xác nhận với cảng vụ. *Nguồn: BRS M9; FRS FR-10.5; file 03 đầu việc 11.2.*
- **Phương án thay thế (trung lập, chưa xếp thứ tự ưu tiên):** (1) Thuộc ISPS — giữ nội dung an ninh cảng / giao diện ISPS (đầu việc 11.2); (2) Không thuộc — bỏ đầu việc 11.2 khỏi thiết kế; (3) Xác nhận với cảng vụ / cơ quan chức năng trước rồi quyết.
- **Ưu điểm / Nhược điểm (trung lập):** (1) đủ nghĩa vụ an ninh cảng nếu thuộc, nhưng thêm nội dung không cần thiết nếu không thuộc; (2) gọn thiết kế nếu không thuộc, nhưng thiếu nghĩa vụ an ninh cảng khi vận hành nếu thuộc; (3) chắc chắn nhất nhưng phải chờ xác nhận ngoài.
- **Tác động nếu lựa chọn sai:** Chọn (1) sai thì thêm nội dung an ninh cảng không cần thiết; chọn (2) sai thì thiếu nghĩa vụ an ninh cảng khi vận hành.
- **V1.1 — Quyết định của chủ sở hữu (11/12/2026):**
  - **Lựa chọn cũ (v1):** CHƯA CÓ ĐỀ XUẤT.
  - **Lựa chọn V1.1:** (3) — giữ sẵn cấu trúc quản lý an ninh cảng và khả năng tích hợp ISPS; xác nhận phạm vi áp dụng với đơn vị quản lý cảng/cơ quan có thẩm quyền trước khi phê duyệt yêu cầu vận hành; không tự kết luận cảng LNG thuộc hoặc không thuộc ISPS khi chưa có thông tin pháp lý và phương án vận hành xác nhận.
  - **Căn cứ thay đổi:** Owner chọn xác nhận với cảng vụ trước (lần đầu có lựa chọn cho X4).
  - **Trạng thái V1.1:** PENDING PROJECT APPROVAL (xác nhận phạm vi ISPS) + DESIGN ACCEPTED (giữ sẵn cấu trúc + khả năng tích hợp).
  - **Phạm vi phê duyệt thiết kế:** Giữ sẵn cấu trúc an ninh cảng làm baseline thiết kế MVP.
  - **Điều kiện cần xác nhận trước vận hành:** Xác nhận phạm vi với đơn vị quản lý cảng/cơ quan có thẩm quyền trước khi phê duyệt yêu cầu vận hành.
  - **File / workflow / ERD / quyền / test bị ảnh hưởng:** 01-brs §3.2 + §5 + §7.10 + §9.3 (M9); 02-frs §4.10 (FR-10.5); 03 §11 (11.2); 04 §2; 08 màn hình 10; RTM §2.1.
- **Trạng thái V1.1:** PENDING PROJECT APPROVAL (xác nhận phạm vi ISPS) + DESIGN ACCEPTED (giữ sẵn cấu trúc + khả năng tích hợp). · **Nhóm chặn:** C (không chặn gì ở MVP — đầu việc 11.2 ghi TO BE CONFIRMED, chưa xây nội dung; chặn hoàn thiện phân hệ 10 mảng an ninh cảng khi dự án chạy).

## X5 — Đội PCCC cơ sở: đội kiêm nhiệm 25 người hay đội chuyên ngành?
- **Câu hỏi:** Đội PCCC cơ sở duy trì theo diện nào — đội kiêm nhiệm tối thiểu 25 thành viên hay đội chuyên ngành?
- **Phương án đề xuất + lý do:** **CHƯA CÓ ĐỀ XUẤT** — file chỉ ghi TO BE CONFIRMED diện đội chuyên ngành, chưa có gợi ý chọn diện nào. *Nguồn: file 03 đầu việc 7.3.*
- **Phương án thay thế (trung lập, chưa xếp thứ tự ưu tiên):** (1) Đội cơ sở 25 thành viên kiêm nhiệm (Nghị định 105/2025 Điều 20); (2) Đội chuyên ngành (cần xác nhận diện áp dụng); (3) Xác nhận với cơ quan PCCC trước rồi quyết.
- **Ưu điểm / Nhược điểm (trung lập):** (1) theo quy định diện cơ sở, chi phí thấp hơn, nhưng có thể không đủ lực lượng chữa cháy chuyên ngành cho kho LNG; (2) đủ lực lượng chuyên ngành nhưng chi phí nhân sự và huấn luyện cao hơn; (3) chắc chắn nhất nhưng phải chờ xác nhận ngoài.
- **Tác động nếu lựa chọn sai:** Chọn (1) sai diện thì không đủ lực lượng chữa cháy chuyên ngành cho kho LNG; chọn (2) thì chi phí nhân sự và huấn luyện cao hơn.
- **V1.1 — Quyết định của chủ sở hữu (11/12/2026):**
  - **Lựa chọn cũ (v1):** CHƯA CÓ ĐỀ XUẤT.
  - **Lựa chọn V1.1:** (3) — xác định yêu cầu lực lượng PCCC cơ sở/chuyên ngành theo pháp luật hiện hành, loại công trình, giai đoạn thi công, phương án PCCC, ý kiến cơ quan có thẩm quyền; thiết kế hệ thống hỗ trợ cả đội cơ sở, đội chuyên ngành, nguồn lực EPC, nguồn lực thuê ngoài; không cố định 25 thành viên hoặc một cơ cấu lực lượng chưa được xác nhận; việc xác định nguồn lực ứng cứu phải hoàn thành trước giai đoạn có rủi ro liên quan.
  - **Căn cứ thay đổi:** Owner chọn xác định theo pháp luật/cơ quan có thẩm quyền (lần đầu có lựa chọn cho X5).
  - **Trạng thái V1.1:** PENDING PROJECT APPROVAL (xác định diện đội) + DESIGN ACCEPTED (hệ thống hỗ trợ cả hai diện + EPC + thuê ngoài).
  - **Phạm vi phê duyệt thiết kế:** Hệ thống hỗ trợ đa diện đội làm baseline thiết kế MVP.
  - **Điều kiện cần xác nhận trước vận hành:** Xác định nguồn lực ứng cứu trước giai đoạn có rủi ro liên quan.
  - **File / workflow / ERD / quyền / test bị ảnh hưởng:** 01-brs §3.2 + PH10; 02-frs §4.10; 03 §7 (7.3); 04 §2.
- **Trạng thái V1.1:** PENDING PROJECT APPROVAL (xác định diện đội) + DESIGN ACCEPTED (hệ thống hỗ trợ cả hai diện + EPC + thuê ngoài). · **Nhóm chặn:** C (không chặn gì ở MVP; chặn bố trí lực lượng PCCC và thỏa thuận chuyển viện khi dự án chạy).

## X6 — Tổng baseline A6: giữ 27 giờ hay sửa thành 24 giờ?
- **Câu hỏi:** Tổng giờ baseline của A6 lấy 27 giờ (theo v4-review) hay 24 giờ (cộng các dòng liệt kê chỉ được 24 giờ — chênh 3 giờ chưa giải thích được)?
- **Phương án đề xuất + lý do:** Lựa chọn (1) — giữ 27 giờ làm baseline; 3 giờ chênh được mang nguyên sang bảng sau công cụ, không giảm. Đây là điểm kiểm chứng số liệu, không phải quyết định thiết kế. *Nguồn: file 12 G10.*
- **Phương án thay thế:** (2) Sửa thành 24 giờ (A6 sau công cụ còn 19 giờ → 59%).
- **Ưu điểm / Nhược điểm:** (1) thận trọng, không tự ý sửa số liệu gốc khi chưa rõ nguyên nhân chênh; (2) khớp số học các dòng liệt kê, nhưng tự ý sửa tổng của v4-review khi chưa xác minh.
- **Tác động nếu lựa chọn sai:** Chọn (2) thì A6 sau công cụ còn 19 giờ (59%) thay vì 22 giờ (69%) — kết luận "A6 hết quá tải" vẫn đúng, chỉ khác mức dư.
- **V1.1 — Quyết định của chủ sở hữu (11/12/2026):**
  - **Lựa chọn cũ (v1):** (1) Giữ 27 giờ làm baseline A6.
  - **Lựa chọn V1.1:** Đối chiếu minh bạch — 24 giờ là tổng các đầu việc đã liệt kê; 3 giờ chưa giải trình thể hiện riêng dưới dạng dự phòng/giờ chưa phân bổ; 27 giờ là baseline bảo thủ dùng để stress test, không phải tổng giờ đã được xác minh; báo cáo cả hai kịch bản 24 và 27 giờ; không tạo đầu việc giả để làm khớp số học.
  - **Căn cứ thay đổi:** Owner yêu cầu đối chiếu minh bạch thay vì chọn một con số.
  - **Trạng thái V1.1:** DESIGN ACCEPTED.
  - **Phạm vi phê duyệt thiết kế:** Cách báo cáo cả hai kịch bản làm baseline thiết kế MVP.
  - **Điều kiện cần xác nhận trước vận hành:** Không tạo đầu việc giả để khớp số học; 27 giờ không phải tổng đã xác minh.
  - **File / workflow / ERD / quyền / test bị ảnh hưởng:** 01-brs §3.2 + PH4/PH9 + §7.10 + Phụ lục A; 02-frs §4.4 + §7; 03 §13 + §15; 04 §2 + §9; 05 §1; 08 màn hình 9; 12 §9.1/§9.2.
- **Trạng thái V1.1:** DESIGN ACCEPTED. · **Nhóm chặn:** C (không chặn gì; chỉ cần xác minh lại với v4-review khi có số liệu thật).

---

## 4. Chênh lệch đã phát hiện giữa phiếu quyết định và file thiết kế (ghi rõ, không tự chọn một bên)

| # | Vấn đề | Phiếu (00-phieu-quyet-dinh.md) | File thiết kế | Cách Register xử lý |
|---|---|---|---|---|
| D-1 | Tần suất audit độc lập (Q6) | Hằng quý (theo BRS §10 Q6) | BRS §10 Q6: hằng quý; file 06 §1.3 Q6: hằng năm (ASSUMPTION, tài liệu nền) | Ghi cả hai trong mục Q6, chờ anh chốt hằng quý hay hằng năm |
| D-2 | Gộp/tách Q-KT3, Q-KT5, Q-KT7 | Tách thành 3 quyết định riêng (Q-KT3 offline + 5 thực thể; Q-KT5 "Suy giảm" + trạng thái PROPOSED; Q-KT7 tiền kiểm hết hạn) | File 04 gộp cả ba vào một hàng Q-KT3; file 05 tách riêng Q-KT5/Q-KT6/Q-KT7 | Register theo cách tách của phiếu + file 05; ghi chú tách nhóm trong Q-KT3 |
| D-3 | Q-KT6 (hash số ID) | Có trong phiếu, nhóm A, nguồn file 05 RC-15 | Chỉ có trong file 05 (RC-15, Q-KT6); không có trong bảng Q-KT của file 04 | Register lấy theo file 05 + phiếu, ghi rõ nguồn duy nhất là file 05 |
| D-4 | Quy tắc tiền kiểm hết hạn thuộc quyết định nào (Q-KT7) | Q-KT7 riêng | File 04 §8 M5 ghi "thuộc Q2"; file 05 đặt thành Q-KT7 riêng | Ghi cả hai quy chiếu trong mục Q-KT7 |
| D-5 | Gợi ý gốc Q4 (tĩnh trước hay động ngay) | Liệt kê cả hai: (1) động ngay từ MVP (BRS) và (3) tĩnh trước rồi chuyển (GĐ0 gốc) | Nghiên cứu §6.5 Q4: tĩnh trước; BRS §10 Q4: đảo ngược thành động ngay từ MVP | Giữ cả hai làm lựa chọn, ghi rõ nguồn từng lựa chọn |
| D-6 | Người đóng NCR (Q3) | P-A: A4 đóng NCR (Major cần A6 rà soát + A1 được báo) | File 06 §3.3: A4 đóng (đề xuất), ghi chú "nếu chốt khác (ví dụ A6 đóng NCR), chỉ đổi actor"; file 04 §9: giữ tham số `NCR_CLOSER` | Register giữ P-A làm đề xuất, liệt kê phương án A6 đóng NCR trong mục thay thế |
| D-7 | Đánh số mâu thuẫn nguồn trong (e) | "8 mâu thuẫn M1–M8" nhưng viện tới M10 (→ Q13) | BRS §9.3 liệt kê M1–M10 (M9 ISPS → X4; M10 một tổng thầu chính duy nhất → Q1) | Ghi rõ chênh lệch đánh số trong mục (e), giữ nguyên cách gọi của phiếu |
| D-8 | (b): công thức nội suy là đề xuất hay ví dụ | Lựa chọn (1) là khung dự thảo theo mốc ví dụ file 09 §3.3; công thức chi tiết TO BE CONFIRMED | File 09 §3.2–§3.3: khung + trọng số đã chốt, công thức nội suy chi tiết từng thành phần TO BE CONFIRMED | Register ghi (b) là "chỉ có khung dự thảo", không tính vào 7 mục CHƯA CÓ ĐỀ XUẤT |
| D-9 | V1.1 — các chênh lệch D-1…D-8 đã được OWNER DECISION V1.1 giải quyết/thay thế | D-1 (tần suất audit hằng quý vs hằng năm): owner không quy định cứng tần suất, audit theo rủi ro — mâu thuẫn không còn áp dụng. D-2 (gộp/tách Q-KT3/Q-KT5/Q-KT7): owner giữ tách riêng 3 quyết định. D-3 (Q-KT6 chỉ trong file 05): giá trị V1.1 (HMAC + Worker ID) đã ghi trong Register. D-4 (tiền kiểm hết hạn thuộc Q2 hay Q-KT7): Q-KT7 riêng + tách 3 trạng thái vòng đời. D-5 (Q4 tĩnh hay động): owner xác nhận (1) động ngay từ MVP. D-6 (người đóng NCR): P-A sửa đổi — A6 đóng NCR thường, A1/người ủy quyền phê duyệt đóng NCR Major. D-7 (đánh số M1–M10): owner rà soát toàn bộ M1–M10. D-8 ((b) đề xuất hay ví dụ): owner chọn (2) band điểm + trọng số 30/25/15/15/15 | Các hàng D-1…D-8 giữ nguyên làm lịch sử v1; giá trị hiện hành xem khối V1.1 từng mục + mục Mặc định cũ bị thay thế |

## 5. Nguồn đối chiếu (đã đọc để lập Register này)

- `owner-decision-v1.1-source.md` (11/12/2026) — **NGUỒN CHÍNH CỦA V1.1**: toàn bộ 32 giá trị OWNER DECISION V1.1 do anh Nguyễn Bá Thắng gửi, kèm 4 trạng thái phê duyệt (DESIGN ACCEPTED / DEMO PARAMETER / PENDING PROJECT APPROVAL / VERIFIED REQUIREMENT) và §IV yêu cầu cập nhật hồ sơ. Mọi khối V1.1 trong Register này đều chép từ file này.

- `00-trinh-duyet-tong-the.md` (§3 kết luận thẳng, §4 Q1–Q14, Q-KT1–Q-KT7, mục (a)–(e)) · `00-phieu-quyet-dinh.md` (32 quyết định, bảng tổng hợp nhóm A 7 / B 21 / C 4).
- `quan-ly-nha-thau-nghien-cuu.md` §6.5 (Q1–Q8 gốc kèm gợi ý) và §5.3 (M1–M8).
- `01-brs.md` §10 (Q1–Q14 kèm gợi ý + hệ quả), §9.3 (M1–M10), Phụ lục B (tham số chưa phê duyệt).
- `02-frs.md` (PF-02.2, PF-05.3, FR-6.5, FR-9.8, FR-10.3, FR-10.5, FR-11.3, NFR-07 — đã đối chiếu nguyên văn cho X1–X3, (e), Q3, Q-KT1).
- `03-dau-viec-ma-tran-chuc-nang.md` (nhóm 7: 7.1–7.4; đầu việc 11.2; đầu việc 7.3).
- `04-kien-truc-he-thong.html` (§3.4 offline, §5 phương án A/B, §7.3 RPO/RTO/khả dụng, §8 M4/M5, §9 Q-KT1–Q-KT4).
- `05-database-schema-erd.html` (§1, §1.1: 5 thực thể PROPOSED; Q-KT5–Q-KT7; RC-15).
- `06-workflow-state-machine.md` (§1.1 Parameter Register, §1.3, §3.1–§3.3, §3.7, §3.10–§3.11).
- `09-kpi-scorecard-canh-bao.md` (§3.2–§3.4 scorecard + G-1/G-2/G-3 + Do Not Use, §4 cảnh báo R-01…R-05, §8 K-1…K-7).
- `12-phan-tich-workload.md` (§6.2 biện pháp, §7.1–§7.2 độ nhạy, §9.2 điểm cần quyết, G9–G10).

## 6. Ghi chú phiên bản

- **v1 — 11/12/2026:** lập lần đầu, đối chiếu phiếu `00-phieu-quyet-dinh.md` (32 quyết định) với toàn bộ file thiết kế/nghiên cứu nêu ở mục 5. Mọi quyết định CHỜ CHỐT. File này không sửa bất kỳ file thiết kế nào và không đẩy git — chỉ nộp kèm bộ hồ sơ lên nhánh review.
- **v1.1 — 11/12/2026:** cập nhật theo verdict Independent Design Review (REVISE BEFORE IMPLEMENTATION) và OWNER DECISION V1.1 (`owner-decision-v1.1-source.md`, anh gửi 11/12/2026). Thêm: bảng tổng hợp V1.1 (lựa chọn cũ / lựa chọn V1.1 / trạng thái / loại A/B); mục Phân loại A/B; mục Mặc định cũ đã bị thay thế (21 hàng); khối V1.1 trong từng mục (lựa chọn cũ, lựa chọn V1.1, căn cứ, trạng thái, phạm vi phê duyệt, điều kiện trước vận hành, file bị ảnh hưởng); hàng D-9 (D-1…D-8 đã được owner giải quyết); phụ lục §7 (vị trí chờ cập nhật theo giá trị V1.1). 7 mục từng CHƯA CÓ ĐỀ XUẤT nay đã có lựa chọn. Trạng thái nộp lại: READY FOR DESIGN RE-REVIEW; không tuyên bố PRODUCTION READY / OPERATIONALLY APPROVED. Quy tắc cập nhật giữ nguyên: khi giá trị owner thay đổi, cập nhật đồng thời Register + phiếu, không xóa phương án không được chọn.
- **Quy tắc cập nhật (V1.1):** khi giá trị owner thay đổi (ghi vào phiếu), cập nhật đồng thời trạng thái trong Register này (theo 4 trạng thái V1.1: DESIGN ACCEPTED / DEMO PARAMETER / PENDING PROJECT APPROVAL / VERIFIED REQUIREMENT) và ghi lại vào lịch sử thay đổi ở mục này. Không xóa các phương án không được chọn — giữ lại để truy vết.

---

## 7. PHỤ LỤC — VỊ TRÍ TRONG TÀI LIỆU THIẾT KẾ (BẢN KIỂM KÊ TRƯỚC WAVE 2/3)

> **Ghi chú V1.1 (11/12/2026): phụ lục này là bản kiểm kê vị trí trước wave 2/3; các vị trí đã được cập nhật theo OWNER DECISION V1.1 trong wave 2 (file 01/02/05/06/07/09/10) và wave 3 (RTM + file 11); các mục còn mở được phân loại lại trong RTM V1.1 §4 (11 FIX-IN-PHASE, 2 DEFERRED, 1 MUST-FIX-BEFORE-MVP đã đóng). Không dùng phụ lục này làm danh sách việc còn lại.**

> Cách đọc: với mỗi quyết định trong 32, liệt kê **file + mục cụ thể** trong bộ thiết kế có thể bị ảnh hưởng khi giá trị owner V1.1 được đưa vào vòng cập nhật sau (các worker khác phụ trách 12 sản phẩm). Danh sách này được kiểm chứng bằng cách grep các file thiết kế lấy các điểm đã ghi mã quyết định / tham số / CHỜ CHỐT / PROPOSED / TO BE CONFIRMED (ngày 11/12/2026, trên bản v1 — các file V1.1 đang được sửa song song có thể đã đổi số dòng; đối chiếu theo tên mục, không theo số dòng).
>
> Quy ước: "01-brs" = `01-brs.md`; "02-frs" = `02-frs.md`; "03" = `03-dau-viec-ma-tran-chuc-nang.md`; "04" = `04-kien-truc-he-thong.html`; "05" = `05-database-schema-erd.html`; "06" = `06-workflow-state-machine.md`; "07" = `07-raci-role-permission-matrix.md`; "08" = `08-wireframes.html`; "09" = `09-kpi-scorecard-canh-bao.md`; "10" = `10-kich-ban-du-lieu-gia-lap.md` (+ `10-mock-data.json`); "11" = `11-test-nghiep-vu-e2e.md`; "12" = `12-phan-tich-workload.md`; "RTM" = `requirements-traceability-matrix.md`.
>
> **Tổng cộng: 268 vị trí (cặp file–mục)** trong 13 file. Vị trí đánh dấu ⚠️ CẦN ĐỐI CHIẾU LẠI là nơi văn bản v1 mâu thuẫn trực tiếp với giá trị V1.1 và bắt buộc phải sửa, không được giữ nguyên.

### Nhóm A

- **Q1** (12 vị trí): 01-brs §10 Q1 · 01-brs §9.3 (M10) · 01-brs §7.3 Stage-Gate · 02-frs §8 · 02-frs §4.2 (PH2) · 04 §9 · 06 §1.3 · 06 §4.4 · 06 tiêu đề "Mode 2 mặc định" ⚠️ (đổi thành "Mode theo hợp đồng") · 07 §5 · 10-mock (trường Mode từng gói thầu) · RTM §1.
- **Q3** (13 vị trí): 01-brs §10 Q3 · 02-frs §8 · 04 §9 · 05 §8 · 06 §3.2 (Stage-Gate) · 06 §3.3 (NCR/CAPA) · 06 §3.6.2 (Do Not Use) · 06 §1.3 · 07 §5 · 07 toàn bộ ma trận RACI + Authority Matrix mới (chưa có — cần tạo) · 08 màn hình "Quyết định đang chờ (A1/A2)" · 11 §9 · RTM §5.
- **Q4** (8 vị trí): 01-brs §10 Q4 · 02-frs §3.1 (PF-01) · 02-frs §8 · 04 §5 (phương án backend) · 04 §6 (lộ trình) · 04 §9 · 05 §4 (tĩnh vs động) · 12 §9.1/§9.2.
- **Q9** (7 vị trí): 01-brs §10 Q9 · 01-brs §1.2 (Ban 12 người) · 01-brs §9.1 (giả định) · 02-frs §8 · 07 §4.1/§4.3 (backup) · 07 §5 · 12 §2.1/§2.2/§4.2/§6.2/§8 (V4A).
- **Q-KT4** (2 vị trí + liên đới Q4): 04 §9 · liên đới Q4: 01-brs §10; 02-frs §3.1; 04 §5 + §6.
- **Q-KT6** (3 vị trí): 05 §1 (Worker — `national_id_hash`) ⚠️ (thay bằng Worker ID + HMAC) · 05 §5 ERD · 05 §8 (RC-15).
- **(d)** (7 vị trí): 12 §0 (Kết luận tổng) · 12 §5.1 (S1) · 12 §6.2 · 12 §7.1 (nhạy chất lượng dữ liệu EPC) · 12 §7.2 (nhạy tỉ lệ portal) · 12 §9.1 (giả định) · 12 §9.2 (điểm cần quyết) — toàn bộ mô hình adoption 21%/37%/30% ⚠️ (thay bằng mô hình kết hợp + mục tiêu demo 90%/90%).

### Nhóm B

- **Q2** (13 vị trí): 01-brs §10 Q2 · 01-brs Phụ lục B (tham số) · 02-frs §4.3 (PH3) · 02-frs §8 · 04 §9 · 05 §8 · 06 §3.1 (tiền kiểm) · 06 §1.3 · 07 §5 · 08 màn hình 3 "Bảng chấm điểm 423-01 — dự thảo (PROPOSED, chờ Q2)" · 09 §3.2 (thành phần/trọng số) · 10 KB-01 (NTP-38) · 11 TC-1.1 + §9.
- **Q5** (12 vị trí): 01-brs §10 Q5 · 01-brs §9.2 (7 tài liệu thiếu) · 02-frs §8 · 03 §15 (khoảng trống G1–G12) · 04 §6 (lộ trình) · 04 §9 · 06 §3.7.1 (SWMS) · 06 §3.9 (audit) · 06 §3.10 (PTW) · 06 §1.3 · 07 §5 · 09 R-02/R-04.
- **Q6** (16 vị trí): 01-brs §10 Q6 · 01-brs Phụ lục B · 02-frs §3.5 (PF-05) · 02-frs §4.7 (PH7) · 02-frs §4.8 (PH8) · 02-frs §8 · 03 §12/§15 · 04 §9 · 05 §8 · 06 §3.3 (NCR) · 06 §3.9 (audit 3 lớp) · 06 §1.3 · 07 §5 · 09 §3.2 + §8 (K-1…K-7) + R-03 · 10 KB KPI · 11 TC-7.x.
- **Q7** (8 vị trí): 01-brs §10 Q7 · 02-frs §4.6 (PH6) · 02-frs §8 · 03 §13 (N-01…N-14) · 03 §15 · 04 §9 · 05 §8 · 08 màn hình 6 (Critical Risk).
- **Q8** (8 vị trí): 01-brs §10 Q8 · 01-brs §7.10 · 02-frs §3.3 (PF-03) · 02-frs §5 (NFR) · 02-frs §8 · 04 §9 · 05 §1 · RTM §3/§4.
- **Q10** (7 vị trí): 01-brs §10 Q10 · 01-brs §5 (vai trò) · 06 §0.3 (actor SEC) · 07 §0.2/§4.1 · 07 §5 · 10 §3 (Ban HSSE 12 người) · 12 §2.1/§4.11/§8.
- **Q11** (9 vị trí): 01-brs §10 Q11 · 02-frs §4.4 (PH4) · 02-frs §8 · 04 §3.1 (luồng 1 SWMS) · 04 §9 · 05 §8 · 06 §3.7/§3.7.2 (SWMS — tham số `SWMS_APPROVER`) ⚠️ (P-1/P-2/P-3 bị thay thế) · 07 §5 · RTM §5.
- **Q12** (15 vị trí): 01-brs §10 Q12 · 01-brs §9.3 (M1) · 02-frs §3.5 (PF-05) · 02-frs §4.8 (PH8) · 02-frs §8 · 03 §6 (nhóm 6) · 03 §16 · 04 §3.3 (luồng 3 sự cố 4h) · 04 §9 · 05 §8 · 06 §4.5 · 08 màn hình "Mốc thời gian sự cố — NSRP-0120 §6" · 09 R-03 · 10 KB sự cố · 11 TC sự cố.
- **Q13** (6 vị trí): 01-brs §10 Q13 · 02-frs §4.8 (FR-8.6) · 05 §1 · 07 §1.6.3 · 08 màn hình 8 (thang kỷ luật/0230 §6) · 10 §1 (Căn cứ).
- **Q14** (8 vị trí): 01-brs §10 Q14 · 01-brs §8 (AC) · 01-brs Phụ lục B · 04 §9 · 07 §4.1 (backup) · 09 R-05 (quá tải nhân sự) · 11 TC-11.2 · 12 §5.1/§6.2/§9.2.
- **Q-KT1** (3 vị trí): 02-frs §5 (NFR-07) · 04 §7.3 (khả dụng & phục hồi) · 04 §9.
- **Q-KT2** (5 vị trí): 02-frs §3.5 (PF-05.5) · 04 §9 · 05 §1 (Notification) · 09 §4 (thông báo) · RTM §2.1.
- **Q-KT3** (9 vị trí): 04 §3.4 (offline) · 04 §9 · 05 §1/§1.1 (5 thực thể PROPOSED) · 05 §4 · 05 §5 ERD · 05 §8 · 09 §2 (KPI-L6 Complaint) · 10 bảng D (D-4) · RTM §4.2.
- **Q-KT5** (6 vị trí): 04 §8 (M4) · 04 §9 · 05 §8 · 06 §0.4 (từ vựng trạng thái) · 08 màn hình 6 · 10 §5 (CriticalControl).
- **Q-KT7** (8 vị trí): 04 §8 (M5) · 04 §9 · 05 §8 · 06 §1.1 (Parameter Register — `TIMEOUT_PREQUAL_VALIDITY`) · 06 §3.1 (chuyển 1.8) · 08 màn hình Passport/Stage-Gate (NTP-27) ⚠️ · 10 KB NTP-27 ⚠️ · 11 TC-1.4 (NTP-27) ⚠️ — NTP-27 phải sửa để không mâu thuẫn giữa hết hạn tiền kiểm và đình chỉ thi công.
- **(a)** (10 vị trí): 02-frs §4.7 (PH7) · 02-frs §4.8 (PH8) · 02-frs §4.9 (PH9) · 02-frs §4.10 (PH10) · 03 §7 (nhóm 7: 7.1–7.4) · 03 §14.1 (ma trận) · 04 §9 · 07 §1.7 · 10 §3 · 00-trinh-duyet §3.3.
- **(b)** (9 vị trí): 09 §3.2 (thành phần/trọng số) ⚠️ · 09 §3.3 (quy tắc chặn G-1/G-2/G-3) ⚠️ CẦN ĐỐI CHIẾU LẠI — cơ chế khóa hạng tự động đã bị thay thế (xem mục Mặc định cũ, hàng 6) · 09 §8 (K-4) · 04 §9 · 05 §5 (KpiSnapshot) · 08 màn hình 11 (G-1/G-2/G-3) ⚠️ · 10 §5 + KB-07 · 11 TC-7.1/TC-7.4 ⚠️ · RTM §4.1.
- **(e)** (14 vị trí): 01-brs §9.3 (M1–M10) · 01-brs §10 · 02-frs §4.10 (FR-10.3) · 02-frs §3.5 · 03 Quy ước · 04 §8 (M1–M8) · 04 §9 · 05 §7 · 05 §8 · 06 §3.2 · 08 màn hình 10 (pháp lý) · 09 §1 (tham số) · 12 §3/§7.2 · RTM §5.
- **X1** (8 vị trí): 01-brs §3.2 · 01-brs PH5 · 02-frs §3.2 (PF-02) · 02-frs §4.5 (PH5) · 04 §2 · 05 §1 · 08 màn hình 5 · RTM §1.
- **X2** (6 vị trí): 01-brs §3.2 · 02-frs §4.6 (FR-6.5) · 03 §5 (đầu việc 5.2 PSSR) · 04 §2 · 06 §0.3 (A3) · 08 màn hình 6.
- **X3** (2 vị trí): 01-brs §3.2 · 02-frs §4.9 (FR-9.8). (Chỉ 2 vị trí ghi rõ; mức chặn là tham số trong FRS FR-9.8.)

### Nhóm C

- **(c)** (7 vị trí): 07 §4.2 (kích hoạt backup) · 09 R-05 · 11 TC-11.3 · 12 §5.2 (S2) · 12 §6.2 · 12 §6.3 · 12 §9.2.
- **X4** (9 vị trí): 01-brs §3.2 · 01-brs §5 · 01-brs §7.10 · 01-brs §9.3 (M9) · 02-frs §4.10 (FR-10.5) · 03 §11 (11.2) · 04 §2 · 08 màn hình 10 · RTM §2.1.
- **X5** (5 vị trí): 01-brs §3.2 · 01-brs PH10 · 02-frs §4.10 · 03 §7 (7.3) · 04 §2.
- **X6** (13 vị trí): 01-brs §3.2 · 01-brs PH4/PH9 · 01-brs §7.10 · 01-brs Phụ lục A · 02-frs §4.4 · 02-frs §7 · 03 §13 · 03 §15 · 04 §2 · 04 §9 · 05 §1 · 08 màn hình 9 · 12 §9.1/§9.2.

### Ghi chú kiểm chứng

- Grep ngày 11/12/2026 trên bản v1: `TO BE CONFIRMED` xuất hiện 25 lần (01-brs), 11 (02-frs), 6 (03), 5 (06), 4 (07), 5 (09), 3 (12), 5 (RTM), 15 (04), 5 (05), 5 (08); `PROPOSED` xuất hiện 28 (01-brs), 16 (02-frs), 18 (03), 54 (06), 7 (07), 53 (09), 6 (10), 3 (11), 33 (04), 202 (05), 42 (08). Các vị trí trong phụ lục này là tập con gắn trực tiếp với từng quyết định (mã quyết định / tham số / thực thể / quy tắc), không phải toàn bộ số lần xuất hiện của các từ khóa trên.
- Hai điểm v1 còn mâu thuẫn trực tiếp với V1.1 và bắt buộc phải sửa trong vòng cập nhật sau (không được giữ nguyên): (1) cơ chế G-1/G-2/G-3 trong file 09 §3.3 + file 08 màn hình 11 + file 11 TC-7.1/TC-7.4; (2) ví dụ NTP-27 "Tạm đình chỉ" trong file 10 + file 11 TC-1.4 + file 08 màn hình Passport/Stage-Gate.
- Phiếu quyết định `00-phieu-quyet-dinh.md` đã cập nhật theo OWNER DECISION V1.1 ở wave 2 (đủ 32 quyết định có giá trị thật); hai điểm v1 (1) và (2) ở trên đã sửa trong wave 2/3 + vòng chốt V1.1 (file 09 §3.3, file 08 màn hình 11, file 11 TC-7.1/TC-7.4, file 10 + file 11 TC-1.4).
