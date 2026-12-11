# DECISION REGISTER — CONTRACTOR COMMAND CENTER (LNG NGHI SƠN)
**Ngày:** 11/12/2026 · **Trạng thái hồ sơ:** DESIGN REVIEW PENDING · **Trạng thái mọi quyết định trong file này:** CHỜ CHỐT — không quyết định nào được coi là đã duyệt
**Phiếu quyết định đầy đủ (để anh ghi lựa chọn):** `00-phieu-quyet-dinh.md` trong cùng thư mục — Register này là bản đăng ký đối chiếu, không thay thế phiếu. Cả hai file cùng được đưa lên nhánh review `design/contractor-command-center-v1` (thư mục `docs/design/contractor-command-center/`) cùng bộ hồ sơ thiết kế, Draft PR, không merge.

## 0. Phạm vi, quy ước và lưu ý đọc

- **Phạm vi:** toàn bộ quyết định còn mở của bộ hồ sơ thiết kế Contractor Command Center — 12 sản phẩm (BRS, FRS, đầu việc, kiến trúc, database/ERD, workflow, RACI, wireframe, KPI/scorecard, dữ liệu giả lập, test E2E, phân tích workload), trình duyệt tổng thể ngày 11/12/2026.
- **Tổng số quyết định: 32** — Q1–Q14 (14) · Q-KT1–Q-KT7 (7) · (a)–(e) (5) · X1–X6 (6). Nhóm chặn: **A: 7** (chặn code MVP) · **B: 21** (đổi được bằng tham số, không chặn MVP) · **C: 4** (quyết khi có dữ liệu thật / khi dự án chạy).
- **Toàn bộ số liệu trong thiết kế là GIẢ ĐỊNH** (45 nhà thầu, 3.000 lao động, 5 khu vực, 12 nhân sự HSSE V4-A, 36 tháng GĐ1–GĐ3) — chưa phải dữ liệu thật. Mọi ngưỡng chưa duyệt đều là tham số PROPOSED, không được dùng làm căn cứ chặn/phạt cho tới khi phê duyệt.
- **Quy ước nguồn:** "nghiên cứu" = `quan-ly-nha-thau-nghien-cuu.md` (GĐ0, 11/12/2026); "BRS" = `01-brs.md`; "FRS" = `02-frs.md`; "file 03" = `03-dau-viec-ma-tran-chuc-nang.md`; "file 04" = `04-kien-truc-he-thong.html`; "file 05" = `05-database-schema-erd.html`; "file 06" = `06-workflow-state-machine.md`; "file 09" = `09-kpi-scorecard-canh-bao.md`; "file 12" = `12-phan-tich-workload.md`; "phiếu" = `00-phieu-quyet-dinh.md`.
- **"CHƯA CÓ ĐỀ XUẤT"** nghĩa là trong các file thiết kế/nghiên cứu chưa có gợi ý sẵn cho quyết định đó — Register này chỉ liệt kê trung lập các lựa chọn, không tự bịa gợi ý. Có **7 quyết định/mục CHƯA CÓ ĐỀ XUẤT: Q11, X1, X2, X3, X4, X5 và M7** (M7 là mục con trong (e), không phải quyết định độc lập). Riêng (b) chỉ có khung dự thảo, công thức chi tiết chưa có đề xuất — xem mục (b).
- **Nhóm chặn:** A = phải chốt trước khi bắt đầu code MVP; B = chốt trong quá trình làm (đổi bằng tham số, không chặn MVP); C = chốt khi có dữ liệu thật / khi dự án chạy.
- **Chênh lệch giữa phiếu và file thiết kế** được ghi rõ trong từng mục liên quan và tổng hợp ở mục 4 cuối file — Register không tự chọn một bên khi hai nguồn khác nhau.

## Bảng tổng hợp 32 quyết định

| Mã | Nhóm | Phương án đề xuất (tóm tắt) | Trạng thái |
|---|---|---|---|
| Q1 | A | (2) Mode 2 cho EPC + Mode 1 cho bảo trì nhỏ + Mode 3 chỉ mua hàng | CHỜ CHỐT |
| Q3 | A | (1) P-A: A2 thường, A1 có điều kiện + Do Not Use, A4 đóng NCR | CHỜ CHỐT |
| Q4 | A | (1) Database động ngay từ MVP, phương án A (Vercel + serverless + Postgres quản lý) | CHỜ CHỐT |
| Q9 | A | (1) V4A (12 người, A4 chuyên trách, SEC từ T1) | CHỜ CHỐT |
| Q-KT4 | A | (1) Không nghiên cứu SaaS thêm, chốt tự xây | CHỜ CHỐT |
| Q-KT6 | A | (1) Chỉ lưu hash số CMND/hộ chiếu + log truy cập | CHỜ CHỐT |
| (d) | A | (1) Portal bắt buộc + leo thang khi hồ sơ lỗi >30% trong 2 tuần liên tiếp | CHỜ CHỐT |
| Q2 | B | (3) Mẫu 423-01 làm dự thảo, đối chiếu bản chính thức rồi chỉnh | CHỜ CHỐT |
| Q5 | B | (1) 0200V + 0002V trước, rồi NCR/CAPA, bridging, đánh giá cuối + rút quân | CHỜ CHỐT |
| Q6 | B | (1) Kiểm tra mẫu hằng tháng + audit độc lập hằng quý; NCR major/minor/observation; TRIR 0,18; KPI dẫn đầu 90% | CHỜ CHỐT |
| Q7 | B | (1) Xây bộ 10–12 Life-Saving Rules | CHỜ CHỐT |
| Q8 | B | (1) Song ngữ Việt–Anh (trường dữ liệu chính) | CHỜ CHỐT |
| Q10 | B | (1) BQLDA cam kết bằng văn bản, ngân sách SEC trong ngân sách HSE | CHỜ CHỐT |
| Q11 | B | **CHƯA CÓ ĐỀ XUẤT** (chọn P-1 / P-2 / P-3) | CHỜ CHỐT |
| Q12 | B | (3) Lấy NSRP-0120 (4h/5d/20d/60d) làm chuẩn duy nhất | CHỜ CHỐT |
| Q13 | B | (1) Ghi rõ bằng văn bản trong hợp đồng EPC + NCR/CAPA | CHỜ CHỐT |
| Q14 | B | (1) A10 >100% sau 3 tháng → DCC BQLDA + A9; kéo dài >1 tháng → thuê ngoài | CHỜ CHỐT |
| Q-KT1 | B | (1) RPO ≤24h / RTO ≤4h / khả dụng 99% | CHỜ CHỐT |
| Q-KT2 | B | (1) Trong app + email; gộp ngày việc thường, báo ngay việc khẩn | CHỜ CHỐT |
| Q-KT3 | B | (1) Duyệt toàn bộ gói (quy tắc xung đột offline + cả 5 thực thể PROPOSED) | CHỜ CHỐT |
| Q-KT5 | B | (1) Giữ "Suy giảm" riêng + giữ các trạng thái PROPOSED | CHỜ CHỐT |
| Q-KT7 | B | (1) Chặn huy động mới + chặn mời thầu tiếp, không dừng thi công | CHỜ CHỐT |
| (a) | B | (1) Giữ nguyên ứng cứu rải vào PH8/PH9/PH10 | CHỜ CHỐT |
| (b) | B | (1) Nội suy tuyến tính theo mốc ví dụ file 09 §3.3 — CHỈ LÀ KHUNG DỰ THẢO | CHỜ CHỐT |
| (e) | B | (1) Cập nhật toàn bộ viện dẫn theo văn bản hiện hành (trừ M7: CHƯA CÓ ĐỀ XUẤT) | CHỜ CHỐT |
| X1 | B | **CHƯA CÓ ĐỀ XUẤT** | CHỜ CHỐT |
| X2 | B | **CHƯA CÓ ĐỀ XUẤT** | CHỜ CHỐT |
| X3 | B | **CHƯA CÓ ĐỀ XUẤT** | CHỜ CHỐT |
| (c) | C | (1) Khung tư vấn giám sát dự phòng ký sẵn | CHỜ CHỐT |
| X4 | C | **CHƯA CÓ ĐỀ XUẤT** | CHỜ CHỐT |
| X5 | C | **CHƯA CÓ ĐỀ XUẤT** | CHỜ CHỐT |
| X6 | C | (1) Giữ 27 giờ làm baseline A6 | CHỜ CHỐT |

---

# NHÓM A — QUYẾT NGAY ĐỂ BẮT ĐẦU CODE MVP (CHẶN GĐ0)

## Q1 — Mode (1/2/3) cho từng gói thầu, hay mặc định Mode 2 cho tất cả?
- **Câu hỏi:** Áp dụng Contract Mode nào cho từng gói thầu?
- **Phương án đề xuất + lý do:** Lựa chọn (2) — Mode 2 cho EPC thi công trên công trường chủ đầu tư; xem xét Mode 1 cho gói bảo trì/sửa đổi nhỏ trong khu vực vận hành; Mode 3 chỉ cho mua hàng/hàng hoá, không áp cho thi công (theo IOGP 423 §2.3). Mode quyết định HSE-MS của bên nào điều hành, ai verification, ai monitoring. *Nguồn: nghiên cứu §6.5 Q1; BRS §10 Q1; file 06 §1.3 Q1.*
- **Phương án thay thế:** (1) Mặc định Mode 2 cho tất cả; (3) Quyết Mode riêng từng gói thầu bằng văn bản, không có mặc định chung.
- **Ưu điểm / Nhược điểm:** (2) đúng Mode theo rủi ro từng gói, nhưng phải phân loại từng gói trước; (1) đơn giản nhất nhưng sai Mode cho gói bảo trì/mua hàng; (3) linh hoạt nhất nhưng phải quyết từng gói trước khi thiết kế phân quyền của gói đó.
- **Tác động nếu lựa chọn sai:** HSE-MS của bên sai điều hành công việc; verification/monitoring giao nhầm bên; phân hệ 2, 3, 4 thiết kế sai theo Mode. Lưu ý: BRS M10 (một tổng thầu chính duy nhất hay nhiều gói thầu) cũng chưa xác nhận — xem cùng Q1.
- **Trạng thái:** CHỜ CHỐT · **Nhóm chặn:** A (không thiết kế được phân quyền và Stage-Gate theo Mode; mọi yêu cầu phân quyền trong FRS phải ghi hai phương án).

## Q3 — Ai quyết cái gì (RACI vận hành công cụ)?
- **Câu hỏi:** Ai bấm "cho phép làm việc", ai quyết ngoại lệ Do Not Use, ai đóng NCR major, ai phê duyệt SWMS cuối cùng?
- **Phương án đề xuất + lý do:** Lựa chọn (1) — phương án P-A: A1 quyết ngoại lệ Do Not Use + cho phép làm việc khi có điều kiện; A2 quyết cho phép làm việc thông thường; A4 vận hành PTW/SIMOPS + đóng NCR sau xác minh (NCR Major cần A6 rà soát + A1 được báo trước khi đóng; A4 không đóng NCR do chính mình phát hiện nếu không có người thứ hai xác minh); A6 quản tiền kiểm + audit + thẻ điểm. *Nguồn: nghiên cứu §6.5 Q3; BRS §10 Q3; file 06 §3.2, §3.3; file 07 RACI.*
- **Phương án thay thế:** (2) P-B: A1 quyết mọi trường hợp cho phép làm việc; (3) P-C: A4 bấm "cho phép làm việc". Ngoài ra file 06 §3.3 ghi chú: nếu chốt khác thì A6 đóng NCR cũng là phương án đã nêu (chỉ đổi actor ở chuyển 3.4/3.5, không đổi trạng thái hay bằng chứng); file 04 §9 giữ tham số `NCR_CLOSER` cho tới khi chốt.
- **Ưu điểm / Nhược điểm:** P-A phân tải hợp lý, A1 chỉ giữ các quyết định có điều kiện/ngoại lệ; P-B chặt nhất nhưng A1 thành nút thắt, chậm khi A1 vắng (chỉ backup bằng ủy quyền văn bản từng đợt theo file 07 §4); P-C sai nguyên tắc (A4 là điều phối/kiểm chứng, không phải người chịu trách nhiệm cuối về readiness; A4 đã 92% tải).
- **Tác động nếu lựa chọn sai:** Chọn P-B thì A1 quá tải, phê duyệt chậm; chọn P-C thì phá nguyên tắc phân quyền Mode 2. Ngoại lệ Do Not Use có cần Giám đốc Dự án đồng phê duyệt cho EPC tổng thầu không vẫn chưa rõ (FRS FR-11.3: TO BE CONFIRMED) — chốt kèm trong Q3.
- **Trạng thái:** CHỜ CHỐT · **Nhóm chặn:** A (không phân quyền được trong hệ thống; tham số `GATE_APPROVER` / `DNU_APPROVER` chưa có giá trị thì không code được module phê duyệt).

## Q4 — Nơi lưu dữ liệu động của công cụ (kiến trúc backend)?
- **Câu hỏi:** Dữ liệu động (danh sách nhà thầu, trạng thái, KPI theo thời gian) lưu ở đâu?
- **Phương án đề xuất + lý do:** Lựa chọn (1) — database động ngay từ MVP, phương án A: Vercel + serverless + Postgres quản lý (Supabase/Neon) + object storage. Lý do: Stage-Gate khóa cứng, cảnh báo hết hạn, leo thang tự động đều cần dữ liệu động theo thời gian thực; nhập một lần dùng nhiều nơi không làm được trên file tĩnh; dữ liệu tĩnh chỉ phù hợp cho nội dung tham chiếu (59 quy trình), không phù hợp cho trạng thái vận hành. Phương án A khớp hạ tầng hiện có, tách Demo/Ops bằng 2 project, không thêm gánh vận hành máy chủ cho Ban vốn đã 97–99% tải. *Nguồn: BRS §10 Q4; file 04 §5 (khuyến nghị phương án A); nghiên cứu §6.5 Q4 — lưu ý gợi ý GĐ0 gốc là lựa chọn (3) dưới đây, BRS đã đảo ngược.*
- **Phương án thay thế:** (2) Phương án B: dồn hệ thống lên 1 máy chủ thuê riêng (VPS) + 1 người vận hành — chỉ làm dự phòng, kèm điều kiện thuê ngoài vận hành + sao lưu ngoài máy; (3) Bắt đầu bằng dữ liệu tĩnh trong `content.json` rồi chuyển sang database/API khi dữ liệu lớn lên (gợi ý GĐ0 gốc); (4) Mua SaaS HSE có sẵn thay vì tự xây backend (xem Q-KT4).
- **Ưu điểm / Nhược điểm:** (1) vận hành thấp, sao lưu/bảo mật do nhà cung cấp lo, mở rộng bằng cấu hình; rủi ro lớn nhất là phụ thuộc nhà cung cấp mức vừa và chi phí tăng nếu ảnh/bằng chứng phình to. (2) chi phí cố định thấp, dễ dự toán, nhưng vận hành cao, bảo mật phụ thuộc tay nghề người dựng máy, một điểm hỏng duy nhất (máy) + một người vận hành duy nhất. (3) khởi đầu rẻ, không cần hạ tầng mới, nhưng không làm được Stage-Gate khóa cứng/dashboard thời gian thực/cảnh báo tự động. (4) chưa được nghiên cứu — xem Q-KT4.
- **Tác động nếu lựa chọn sai:** Chọn (3) thì phân hệ 4 (Stage-Gate khóa cứng), phân hệ 1 (dashboard thời gian thực), cảnh báo/leo thang tự động đều không làm được — công cụ còn lại chỉ là danh sách tra cứu, mục tiêu O2/O3 (BRS §2.1) không đạt; chọn (2) thì cả hệ thống phụ thuộc 1 máy + 1 người. Chi phí thật chưa có trong file nào — chỉ nêu bậc Thấp–Trung bình cho phương án A, con số thật là TO BE CONFIRMED sau khi chọn gói dịch vụ.
- **Trạng thái:** CHỜ CHỐT · **Nhóm chặn:** A (toàn bộ kiến trúc GĐ0–GĐ3 (file 04) không bắt đầu được; hệ thống kiểm soát ra vào có nối được với portal không — file 12 G9, SEC tiết kiệm 1,5 giờ — cũng phụ thuộc quyết định này).

## Q9 — Chọn V4A hay V4B cho biên chế Ban HSSE?
- **Câu hỏi:** Tổ chức Ban HSSE theo Phương án V4A (12 người) hay V4B?
- **Phương án đề xuất + lý do:** Lựa chọn (1) — V4A: A4 chuyên trách Control of Work, SEC ngoài biên chế từ T1, A2 ở 89% tải thay vì 102% ở V4B (lý do v4-review §5.4). *Nguồn: BRS §10 Q9; v4-review §13.1.*
- **Phương án thay thế:** (2) V4B — A4 gộp vào Phó ban + tư vấn bán thời gian, an ninh trong biên chế 12.
- **Ưu điểm / Nhược điểm:** V4A có người chuyên trách Control of Work và an ninh có chủ từ T1, A2 còn đệm; V4B tiết kiệm biên chế trên giấy nhưng A2 lên 102% tải, không chấp nhận được làm trạng thái ổn định (file 12 §6.2).
- **Tác động nếu lựa chọn sai:** Chọn V4B thì A4 không còn, A2 kiêm Control of Work + tư vấn 3 ngày/tuần — toàn bộ FRS phân hệ 5 phải viết lại; ngân sách và RACI đổi theo.
- **Trạng thái:** CHỜ CHỐT · **Nhóm chặn:** A (vai trò A4/SEC trong phân quyền — FRS §3.2 — chưa chốt; ma trận RACI và backup chưa đóng được).

## Q-KT4 — Có nghiên cứu phương án mua SaaS HSE có sẵn trước khi chốt Q4 không?
- **Câu hỏi:** Có cần nghiên cứu thêm phương án mua SaaS HSE có sẵn (thay vì tự xây lớp backend) trước khi chốt Q4 không?
- **Phương án đề xuất + lý do:** Lựa chọn (1) — không nghiên cứu thêm; chỉ nghiên cứu thêm nếu anh yêu cầu. Theo quy trình chuẩn, phải đối chiếu 2–3 nhà cung cấp đầu ngành trước khi đề xuất mua sẵn; tài liệu kiến trúc chưa nghiên cứu hướng đó nên không đề xuất mua sẵn. *Nguồn: file 04 Q-KT4.*
- **Phương án thay thế:** (2) Có — nghiên cứu 2–3 nhà cung cấp SaaS đầu ngành rồi mới chốt Q4; (3) Song song — vừa chuẩn bị tự xây vừa đối chiếu SaaS, chốt sau.
- **Ưu điểm / Nhược điểm:** (1) nhanh nhất, không lùi lộ trình, nhưng không có đối chiếu thị trường; (2)/(3) có cơ sở so sánh (chi phí thuê bao, mức khớp yêu cầu 12 phân hệ, khả năng xuất dữ liệu khi dừng thuê bao) nhưng Q4 lùi lại.
- **Tác động nếu lựa chọn sai:** Chọn (2)/(3) mà không tính tới thì Q4 lùi cho tới khi có kết quả đối chiếu SaaS; ngược lại, bỏ qua SaaS mà SaaS thật ra rẻ/khớp hơn thì tự xây tốn kém hơn — rủi ro này chưa được đo vì chưa nghiên cứu.
- **Trạng thái:** CHỜ CHỐT · **Nhóm chặn:** A (Q4 không chốt được nếu anh chọn nghiên cứu SaaS trước; toàn bộ lộ trình GĐ0–GĐ3 lùi theo).

## Q-KT6 — Lưu số CMND/hộ chiếu lao động dạng hash (RC-15)?
- **Câu hỏi:** Có chấp nhận không lưu số CMND/hộ chiếu gốc dạng text thường, chỉ lưu dạng hash không? Ai được xem số gốc khi cần đối chiếu?
- **Phương án đề xuất + lý do:** Lựa chọn (1) — chấp nhận hash + log truy cập; số gốc chỉ A10/HR xem khi cần đối chiếu có ghi chú. Giảm rủi ro rò rỉ dữ liệu cá nhân của 3.000 lao động. *Nguồn: file 05 Q-KT6, ràng buộc RC-15 (`Worker.national_id_hash`); file 05 §6 ghi chú bảo mật. Lưu ý: quyết định này chỉ có trong file 05, không có trong bảng Q-KT của file 04.*
- **Phương án thay thế:** (2) Lưu số gốc dạng text thường trong database (kèm mã hóa cột); (3) Không lưu số giấy tờ trong hệ thống, chỉ lưu "đã xác minh" + nơi lưu hồ sơ gốc.
- **Ưu điểm / Nhược điểm:** (1) rủi ro lộ dữ liệu thấp nhất, vẫn đối chiếu trùng lặp được bằng hash (quy tắc D-1); (2) tiện tra cứu trực tiếp nhưng phải thêm mã hóa cột + kiểm soát truy cập chặt hơn, rủi ro lộ cao hơn; (3) an toàn nhất về dữ liệu nhưng hệ thống không đối chiếu được trùng lặp lao động giữa các nhà thầu bằng số giấy tờ.
- **Tác động nếu lựa chọn sai:** Kiểu lưu trữ trường giấy tờ của thực thể Worker chưa đóng được; module đăng ký lao động (phân hệ 9) và quy tắc chống trùng lặp D-1…D-4 chưa code được đúng.
- **Trạng thái:** CHỜ CHỐT · **Nhóm chặn:** A.

## (d) — Cam kết chất lượng dữ liệu EPC + tỉ lệ dùng portal?
- **Câu hỏi:** Có đưa "dùng portal" thành điều khoản hợp đồng bắt buộc và đặt ngưỡng chất lượng dữ liệu EPC không?
- **Phương án đề xuất + lý do:** Lựa chọn (1) — bắt buộc: hồ sơ chỉ được tính là đã nộp khi nộp qua portal (khóa cứng như module M3 Readiness) + leo thang khi tỉ lệ hồ sơ phải xử lý lại vượt 30% trong 2 tuần liên tiếp (A6 leo thang: đào tạo lại, cảnh báo, xử lý không tuân thủ theo NSRP-0230). Số liệu: ở 100 giao dịch/tuần chỉ cần tỉ lệ hồ sơ lỗi ~37% là A10 lại quá tải ngay cả sau công cụ; để A10 chịu được 100 giao dịch/tuần cần ≥~21% giao dịch qua portal đúng chuẩn ở tuần cao điểm. Nếu để tự nguyện thì không có gì bảo đảm đạt 21% vào đúng tuần cao điểm, toàn bộ lợi ích của công cụ đối với A10 trở thành may rủi. *Nguồn: file 12 §6.2 (3), §7.1, §7.2; phiếu mục (d).*
- **Phương án thay thế:** (2) Tự nguyện — khuyến khích dùng portal, không bắt buộc; (3) Bắt buộc với EPC, tự nguyện với nhà thầu phụ.
- **Ưu điểm / Nhược điểm:** (1) bảo đảm ngưỡng 21% và khóa cứng chất lượng đầu vào, nhưng cần đưa vào hợp đồng và thực thi chế tài; (2) dễ chấp nhận với nhà thầu nhưng không bảo đảm ngưỡng; (3) dung hòa nhưng dữ liệu nhà thầu phụ vẫn phải nhập tay qua EPC.
- **Tác động nếu lựa chọn sai:** Chọn (2) thì A10 có thể quá tải trở lại ở tuần cao điểm dù đã có công cụ; chọn (3) thì dữ liệu nhà thầu phụ vẫn phải nhập tay qua EPC.
- **Trạng thái:** CHỜ CHỐT · **Nhóm chặn:** A (hành vi khóa cứng của Portal — từ chối hồ sơ ngoài portal — chưa code được ở GĐ1; lợi ích giảm tải cho A10 (97% → 55%) chưa có cơ sở cam kết).

---

# NHÓM B — QUYẾT TRONG QUÁ TRÌNH LÀM (ĐỔI BẰNG THAM SỐ, KHÔNG CHẶN MVP)

## Q2 — Bộ tiêu chí tiền kiểm + thang điểm + ngưỡng đạt/không đạt/đạt có điều kiện?
- **Câu hỏi:** Dùng bộ tiêu chí, thang điểm và ngưỡng nào để chấm tiền kiểm HSE và thẻ điểm nhà thầu (kể cả ngưỡng Do Not Use cho phân hệ 11)?
- **Phương án đề xuất + lý do:** Lựa chọn (3) — dùng mẫu 423-01 làm dự thảo, đối chiếu bản chính thức rồi chỉnh. Mẫu 423-01: 10 yếu tố IOGP 510, thang A–D 10/6/3/0, trọng số Cao nhân đôi; ngưỡng: điểm 0 ở bất kỳ mục nào = không đạt; "đạt có điều kiện" kèm HSEIP có deadline (học Shell/TotalEnergies). Trọng số 5 thành phần scorecard (Lagging 25 / Leading 25 / Assurance 20 / Compliance 15 / Training 15) và công thức nội suy chi tiết chốt cùng Q2 (xem mục (b)). *Nguồn: nghiên cứu §6.5 Q2; BRS §10 Q2; file 06 §3.1, §3.6; file 09 §3.*
- **Phương án thay thế:** (1) Dùng mẫu 423-01 nguyên mẫu; (2) Tự xây thang điểm riêng của dự án.
- **Ưu điểm / Nhược điểm:** (3) có sẵn khung chuẩn ngành nhưng vẫn kiểm chứng trước khi dùng; (1) nhanh nhưng rủi ro dùng sai mẫu vì mẫu 423-01 trong các file là nguồn thứ cấp, CHƯA đối chiếu bản chính thức từ iogp.org (BRS R-05); (2) khớp đúng nhu cầu dự án nhưng phải xây và thử nghiệm thang điểm mới trước khi dùng thật.
- **Tác động nếu lựa chọn sai:** Chọn (1) mà không đối chiếu bản chính thức thì có rủi ro dùng sai mẫu; chọn (2) thì phải xây và thử nghiệm thang điểm mới trước khi dùng thật.
- **Trạng thái:** CHỜ CHỐT · **Nhóm chặn:** B (không chặn code MVP — dùng mẫu 423-01 làm giá trị tham số dự thảo; chặn đưa phân hệ 3 và 11 vào vận hành thật và chặn chấm điểm nhà thầu thật).

## Q5 — Có xây mới các quy trình đang thiếu không, và theo thứ tự nào?
- **Câu hỏi:** Xây mới các quy trình đang thiếu theo thứ tự nào (0200V PTW, 0002V Audit & Inspection, NCR/CAPA, bridging document, đánh giá cuối hợp đồng, rút quân)?
- **Phương án đề xuất + lý do:** Lựa chọn (1) — thứ tự: (1) 0200V PTW + (2) 0002V Audit & Inspection, (3) NCR/CAPA, (4) bridging document, (5) đánh giá cuối hợp đồng + rút quân. 0200V và 0002V trước vì phân hệ 5/7 cần ngay khi thi công bắt đầu; NCR/CAPA thứ ba; bridging thứ tư; đánh giá cuối + rút quân cuối vì cần muộn hơn, khi gần hết hợp đồng. *Nguồn: nghiên cứu §6.5 Q5; BRS §10 Q5; file 06 §3.10, §3.11.*
- **Phương án thay thế:** (2) Chỉ xây 0200V + 0002V trước, các quy trình còn lại quyết sau; (3) Không xây mới — dùng quy trình của EPC đã phê duyệt thay thế; (4) Mở rộng danh sách: thêm 0003V (môi trường), 0105V (an toàn hành vi), 0220V (khen thưởng), 0500V (đào), 0820V (hút thuốc/ma túy/rượu) vào thứ tự xây mới.
- **Ưu điểm / Nhược điểm:** (1) đúng thứ tự cần dùng, nhưng khối lượng xây quy trình lớn; (2) nhẹ trước mắt, nhưng các phân hệ sau vẫn thiếu căn cứ; (3) không tốn công xây, nhưng phụ thuộc hoàn toàn vào chất lượng quy trình EPC; (4) đầy đủ nhất nhưng khối lượng tăng thêm 5 tài liệu.
- **Tác động nếu lựa chọn sai:** Chọn (3) thì phân hệ 5/7/8/12 mãi chỉ ở mức theo dõi chỉ số, không kiểm chứng chi tiết được; chọn (4) thì khối lượng xây quy trình tăng thêm 5 tài liệu.
- **Trạng thái:** CHỜ CHỐT · **Nhóm chặn:** B (không chặn code MVP — FRS ghi rõ mức hoàn thiện tối đa khi chưa có quy trình: chỉ theo dõi chỉ số; chặn hoàn thiện phân hệ 5 (PTW chi tiết), 7 (kế hoạch audit), 8 (NCR/CAPA), 12 (đánh giá cuối + rút quân)).

## Q6 — Ngưỡng KPI + tần suất audit + phân cấp NCR?
- **Câu hỏi:** Chốt ngưỡng KPI, tần suất audit EPC và phân cấp NCR nào?
- **Phương án đề xuất + lý do:** Lựa chọn (1) — kiểm tra theo mẫu hằng tháng + audit độc lập hằng quý; phân cấp NCR major/minor/observation theo mức rủi ro; mục tiêu TRIR 0,18 giữ nguyên; KPI dẫn đầu ngưỡng 90% hoàn thành đúng hạn. *Nguồn: nghiên cứu §6.5 Q6; BRS §10 Q6; file 06 §3.3, §3.10; file 09.*
- **Phương án thay thế:** (2) Tần suất audit khác (ví dụ: hằng tháng cả kiểm tra lẫn audit độc lập, hoặc 6 tháng/lần); (3) Ngưỡng KPI khác (ví dụ: TRIR mục tiêu khác 0,18, KPI dẫn đầu 80% hoặc 95%).
- **Ưu điểm / Nhược điểm:** (1) cân bằng giữa phát hiện sớm và tải của Ban; (2) audit dày thì phát hiện sớm nhưng Ban không đủ người, audit thưa thì phát hiện muộn; (3) ngưỡng chặt thì báo động nhiều, ngưỡng lỏng thì bỏ sót. Lưu ý: IOGP 423 không quy định tần suất audit bằng số — tần suất này là quyết định dự án, không phải yêu cầu IOGP; mục tiêu TRIR <0,18 là PROPOSED, chưa có chuẩn ngành đối chiếu. Khoảng nhắc trước hạn theo từng loại yêu cầu cũng chốt kèm trong Q6 (FRS PF-05.3: chưa đặt, TO BE CONFIRMED).
- **Tác động nếu lựa chọn sai:** Không có số thì dashboard chỉ hiển thị số thô, không biết đỏ hay xanh; thẻ điểm không chấm được; audit quá thưa thì phát hiện muộn, quá dày thì Ban không đủ người.
- **⚠️ CHÊNH LỆCH NGUỒN — GHI RÕ, KHÔNG CHỌN MỘT BÊN:** BRS §10 Q6 ghi "audit độc lập hằng quý", nhưng file 06 §1.3 Q6 ghi "audit EPC hằng tháng (kiểm tra theo mẫu) + audit độc lập hằng năm (ASSUMPTION, tài liệu nền)". Phiếu quyết định theo BRS (hằng quý). Register ghi cả hai — cần anh chốt tần suất audit độc lập là hằng quý hay hằng năm.
- **Trạng thái:** CHỜ CHỐT · **Nhóm chặn:** B (không chặn code MVP — mọi ngưỡng là tham số; chặn hiển thị cảnh báo đỏ/xanh đúng nghĩa và chặn chấm thẻ điểm).

## Q7 — Bộ quy tắc sinh mạng tối thiểu (Life-Saving Rules): có làm không, gồm những quy tắc nào?
- **Câu hỏi:** Có xây bộ quy tắc sinh mạng tối thiểu không, gồm những quy tắc nào?
- **Phương án đề xuất + lý do:** Lựa chọn (1) — xây bộ 10–12 quy tắc ngắn, dễ nhớ, dựa trên 23 lỗi nghiêm trọng của NSRP-0230 Phụ lục 1 + 12 Life-Saving Rules của Shell/IOGP (làm việc trên cao, nâng hạ, không gian hạn chế, công việc nóng, điện, cô lập năng lượng, đào sâu, lái xe…), dịch ra tiếng Việt, huấn luyện mọi nhà thầu, hậu quả vi phạm rõ ràng (loại khỏi công trường). *Nguồn: nghiên cứu §6.5 Q7; BRS §10 Q7.*
- **Phương án thay thế:** (2) Không xây — chỉ dùng HSE plan dài + danh mục kỷ luật 0230; (3) Dùng nguyên bộ 12 Life-Saving Rules của Shell/IOGP (dịch ra tiếng Việt) không chỉnh.
- **Ưu điểm / Nhược điểm:** (1) ngắn, dễ nhớ, dễ kiểm chứng nhanh tại hiện trường; (2) không tốn công xây nhưng chỉ còn tài liệu dài, khó nhớ, khó thực thi; (3) có sẵn, chuẩn ngành, nhưng chưa chắc khớp đủ 23 lỗi nghiêm trọng của dự án.
- **Tác động nếu lựa chọn sai:** Chọn (2) thì phân hệ 6 thiếu bộ quy tắc ngắn để huấn luyện và kiểm chứng nhanh — chỉ còn HSE plan dài và danh mục kỷ luật dài, khó nhớ, khó thực thi tại hiện trường.
- **Trạng thái:** CHỜ CHỐT · **Nhóm chặn:** B (không chặn code MVP — phân hệ 6 xây khung trước; chặn nội dung huấn luyện bắt buộc cho mọi nhà thầu và chặn kiểm chứng nhanh tại hiện trường).

## Q8 — Ngôn ngữ của công cụ?
- **Câu hỏi:** Công cụ dùng tiếng Việt, tiếng Anh, hay song ngữ?
- **Phương án đề xuất + lý do:** Lựa chọn (1) — song ngữ Việt–Anh cho các trường dữ liệu chính (tên nhà thầu, trạng thái, KPI); nội dung quy trình giữ tiếng Việt như 59 tài liệu hiện tại. EPC quốc tế và nhà thầu phụ Việt Nam dùng hai ngôn ngữ khác nhau. *Nguồn: nghiên cứu §6.5 Q8; BRS §10 Q8, BR-14.*
- **Phương án thay thế:** (2) Chỉ tiếng Việt; (3) Chỉ tiếng Anh.
- **Ưu điểm / Nhược điểm:** (1) cả hai nhóm dùng được, nhưng tốn công xây trường song ngữ; (2) EPC quốc tế khó dùng; (3) nhà thầu phụ Việt Nam khó dùng.
- **Tác động nếu lựa chọn sai:** Chọn (2) thì EPC quốc tế khó dùng; chọn (3) thì nhà thầu phụ Việt Nam khó dùng; nhập liệu lệch nhau, đối chiếu khó. Lưu ý: nếu code MVP chỉ tiếng Việt rồi sau này mới thêm song ngữ thì phải làm lại nhiều — nên chốt trong quá trình làm, trước khi khóa giao diện.
- **Trạng thái:** CHỜ CHỐT · **Nhóm chặn:** B (không chặn code MVP — thiết kế mặc định xây trường song ngữ; chặn khóa giao diện và chặn nhập liệu thống nhất giữa EPC và nhà thầu phụ).

## Q10 — BQLDA có cam kết bố trí Security Coordinator trước T1 không? Ngân sách SEC hạch toán vào đâu?
- **Câu hỏi:** BQLDA có cam kết bố trí Security Coordinator (SEC) trước T1 không, và ngân sách SEC hạch toán vào ngân sách HSE hay ngân sách BQLDA chung?
- **Phương án đề xuất + lý do:** Lựa chọn (1) — BQLDA cam kết bằng văn bản, ngân sách SEC trong ngân sách HSE; ghi vào quyết định phê duyệt định biên, không để miệng. Con số 55 tr/tháng × 36 tháng = 1.980 triệu đã đưa vào tổng V4A để không che giấu. *Nguồn: BRS §10 Q10; v4-review §13.2–13.3.*
- **Phương án thay thế:** (2) BQLDA cam kết bằng văn bản, ngân sách SEC trong ngân sách BQLDA chung (trừ khỏi tổng HSE); (3) Chưa cam kết — SEC do Ban HSSE kiêm nhiệm tạm thời.
- **Ưu điểm / Nhược điểm:** (1) ngân sách minh bạch trong tổng V4A, an ninh có chủ từ T1; (2) tổng ngân sách HSE giảm 1,98 tỷ nhưng phải rõ ai chi; (3) không cần quyết ngay nhưng an ninh không có người quản trị.
- **Tác động nếu lựa chọn sai:** Chọn (3) thì an ninh không có người quản trị, phân hệ 10 (mảng an ninh) không có người vận hành.
- **Trạng thái:** CHỜ CHỐT · **Nhóm chặn:** B (không chặn code MVP — vai trò SEC đã có trong RACI; chặn vận hành phân hệ 10 mảng an ninh và chặn ngân sách HSE chốt cuối).

## Q11 — Đầu mối phê duyệt SWMS duy nhất là ai? — ⚠️ CHƯA CÓ ĐỀ XUẤT
- **Câu hỏi:** Đầu mối phê duyệt SWMS duy nhất là ai (mâu thuẫn M2: NSRP-0250 §8.3 nói nộp cho Area Construction Manager; NSRP-0004 §7 nói Chủ đầu tư (IPMT) phê duyệt)?
- **Phương án đề xuất + lý do:** **CHƯA CÓ ĐỀ XUẤT** — các file chỉ nêu 3 phương án và yêu cầu thống nhất một đầu mối bằng văn bản trước khi xây luồng phê duyệt SWMS, không chọn bên nào. *Nguồn: BRS §10 Q11; file 06 §3.7; nghiên cứu §5.3 M2.*
- **Phương án thay thế (trung lập, chưa xếp thứ tự ưu tiên):** (1) P-1 — Area Construction Manager (BQLDA) phê duyệt; (2) P-2 — IPMT phê duyệt (đại diện chủ đầu tư); (3) P-3 — Cả hai tuần tự (Area CM rà soát kỹ thuật → IPMT phê duyệt cuối; tham số `SWMS_APPROVER`).
- **Ưu điểm / Nhược điểm (theo phiếu, chưa có bên được ưu tiên):** P-1 nhanh về mặt thi công nhưng IPMT (đầu mối HSE của chủ đầu tư) không giữ quyền phê duyệt cuối; P-2 thì chủ đầu tư giữ quyền cuối nhưng chậm hơn nếu IPMT quá tải; P-3 chặt nhất nhưng chậm nhất và chi tiết phân vai chưa viết trong file 06.
- **Tác động nếu lựa chọn sai:** Hồ sơ SWMS có nguy cơ kẹt giữa hai đầu mối; hoặc chủ đầu tư mất quyền phê duyệt cuối, hoặc quy trình chậm vì qua hai cửa.
- **Trạng thái:** CHỜ CHỐT · **Nhóm chặn:** B (không chặn code MVP — thiết kế chạy được với cả ba phương án bằng tham số `SWMS_APPROVER`; tới khi chốt, app hiển thị cờ "đầu mối phê duyệt SWMS — TO BE CONFIRMED" trên mọi màn hình SWMS; chặn phê duyệt SWMS thật).

## Q12 — Mốc thời gian sự cố 24h của NSRP-0250 §10 là mẫu nào?
- **Câu hỏi:** Mốc 24h trong NSRP-0250 §10 ("mẫu báo cáo điều tra trong vòng 24h") là mẫu nào — thông báo ban đầu hay báo cáo điều tra?
- **Phương án đề xuất + lý do:** Lựa chọn (3) — bỏ mốc 24h, lấy NSRP-0120 §6 làm chuẩn duy nhất (thông báo ban đầu 4h / tạm thời 5 ngày / cuối cùng 20 ngày / khắc phục 60 ngày), vì đó là quy trình chuyên đề về báo cáo/điều tra sự cố. Tài liệu nền nhóm 6 ghi "báo cáo sơ bộ 24h, điều tra chính thức 7–14 ngày" cũng không khớp 0120. *Nguồn: BRS §10 Q12; nghiên cứu §5.3 M1; file 03 nhóm 6.*
- **Phương án thay thế:** (1) 24h là mẫu báo cáo điều tra (giữ nguyên 0250 §10, mốc 0120 vẫn áp dụng song song); (2) 24h là thông báo ban đầu (thay mốc 4h của 0120 cho một số loại sự cố).
- **Ưu điểm / Nhược điểm:** (3) một mốc duy nhất, hệ thống nhắc/leo thang không mâu thuẫn, nhưng phải xác nhận 0250 §10 không còn hiệu lực áp dụng; (1) giữ cả hai văn bản nhưng hệ thống phải nhắc hai bộ mốc song song; (2) đơn giản cho một số loại sự cố nhưng phá chuẩn 4h của 0120.
- **Tác động nếu lựa chọn sai:** Hệ thống nhắc sai mốc — hoặc nhắc thừa (gây ồn) hoặc nhắc thiếu (quá hạn mới biết).
- **Trạng thái:** CHỜ CHỐT · **Nhóm chặn:** B (không chặn code MVP — mốc là tham số nhắc/leo thang; chặn vận hành hệ thống nhắc sự cố đúng hạn và chặn báo cáo cho bên cho vay đúng mốc).

## Q13 — Ranh giới can thiệp của chủ đầu tư khi vi phạm liên quan nhà thầu phụ của EPC?
- **Câu hỏi:** Chủ đầu tư can thiệp tới mức nào khi vi phạm liên quan tới nhà thầu phụ của EPC (NSRP-0230 §6: khi bất đồng về sa thải, Giám đốc dự án của nhà thầu quyết định cuối cùng)?
- **Phương án đề xuất + lý do:** Lựa chọn (1) — ghi rõ bằng văn bản trong hợp đồng EPC + quy trình NCR/CAPA (khi xây): chủ đầu tư can thiệp tới mức nào, khi nào chuyển cho Giám đốc dự án của nhà thầu quyết cuối cùng (NSRP-0230 §6). *Nguồn: BRS §10 Q13; nghiên cứu §5.3 M8/M10, §6.6.*
- **Phương án thay thế:** (2) Chủ đầu tư chỉ giám sát, mọi quyết định kỷ luật thuộc về EPC; (3) Chủ đầu tư quyết cuối cùng với mọi vi phạm nghiêm trọng, kể cả nhà thầu phụ.
- **Ưu điểm / Nhược điểm:** (1) ranh giới rõ bằng văn bản, giữ được Mode 2; (2) đơn giản nhưng chủ đầu tư buông — mất kiểm soát với nhà thầu phụ; (3) kiểm soát chặt nhất nhưng can thiệp quá sâu, trái Mode 2 (EPC execution).
- **Tác động nếu lựa chọn sai:** Chọn (2) thì chủ đầu tư buông — mất kiểm soát với nhà thầu phụ; chọn (3) thì chủ đầu tư can thiệp quá sâu, trái Mode 2.
- **Trạng thái:** CHỜ CHỐT · **Nhóm chặn:** B (không chặn code MVP; chặn xử lý vi phạm nhà thầu phụ không bị kẹt giữa hai bên khi vận hành thật).

## Q14 — Phương án dự phòng khi A10 quá tải kéo dài?
- **Câu hỏi:** Làm gì khi A10 (Hồ sơ & Dữ liệu) quá tải kéo dài?
- **Phương án đề xuất + lý do:** Lựa chọn (1) — nếu A10 >100% liên tục sau 3 tháng vận hành → DCC BQLDA hỗ trợ + A9 hỗ trợ; nếu kéo dài thêm >1 tháng → thuê dịch vụ dữ liệu ngoài (vượt trần 12 người — cần anh quyết riêng khi tới lúc đó). *Nguồn: BRS §10 Q14; v4-review §2.6.*
- **Phương án thay thế:** (2) Thuê dịch vụ dữ liệu ngoài ngay từ đầu (không chờ quá tải); (3) Không có phương án dự phòng — xử lý khi xảy ra.
- **Ưu điểm / Nhược điểm:** (1) có sẵn bậc thang ứng phó, chỉ tốn thêm khi thật sự cần; (2) an toàn ngay từ đầu nhưng tốn chi phí ngay cả khi không quá tải; (3) không tốn gì trước, nhưng khi gãy thì không có gì sẵn.
- **Tác động nếu lựa chọn sai:** Chọn (3) thì A10 gãy (128% ở 100 giao dịch/tuần) mà không có phương án đã chuẩn bị trước → hồ sơ tồn đọng, dashboard sai, báo cáo trễ. Ngưỡng kích hoạt dự phòng là tham số `NGƯỠNG_GIAO_DỊCH_MDR_TUẦN`: ≤60 giao dịch/tuần ổn định, kích hoạt khi >100/tuần trong 2 tuần liên tiếp.
- **Trạng thái:** CHỜ CHỐT · **Nhóm chặn:** B (không chặn code MVP; chặn khả năng ứng phó khi A10 quá tải trong vận hành).

## Q-KT1 — Chốt mục tiêu RPO ≤24h / RTO ≤4h / khả dụng 99%?
- **Câu hỏi:** Có chốt các mục tiêu vận hành RPO ≤24 giờ / RTO ≤4 giờ / khả dụng 99% không, hay đặt mục tiêu khác?
- **Phương án đề xuất + lý do:** Lựa chọn (1) — chốt RPO ≤24h / RTO ≤4h / khả dụng 99% (99% ≈ ~7 giờ ngừng/tháng; không cam kết 99,9% vì quy mô và ngân sách chưa cho phép đặt mục tiêu đó). Cam kết thật phụ thuộc gói dịch vụ đã chọn sau Q4. Thời gian khôi phục sao lưu (FRS NFR-07) chốt kèm trong mục này. *Nguồn: file 04 §7.3, Q-KT1.*
- **Phương án thay thế:** (2) Mục tiêu thấp hơn (ví dụ: RPO ≤48h / RTO ≤8h / khả dụng 95%); (3) Mục tiêu cao hơn (ví dụ: RPO ≤4h / RTO ≤1h / khả dụng 99,9%).
- **Ưu điểm / Nhược điểm:** (1) cân bằng chi phí và mất mát dữ liệu; (2) chi phí thấp hơn nhưng mất dữ liệu nhiều hơn khi sự cố; (3) an toàn nhất nhưng chi phí hạ tầng tăng mạnh.
- **Tác động nếu lựa chọn sai:** Chọn (2) thì mất dữ liệu nhiều hơn khi sự cố; chọn (3) thì chi phí hạ tầng tăng mạnh mà ngân sách chưa cho phép.
- **Trạng thái:** CHỜ CHỐT · **Nhóm chặn:** B (không chặn code MVP — mục tiêu là tham số vận hành; chặn chọn gói dịch vụ sau Q4 và chặn cam kết SLA với Ban).

## Q-KT2 — Kênh thông báo + quy tắc gộp thông báo?
- **Câu hỏi:** Thông báo gửi qua kênh nào (email / tin nhắn trong app / cả hai) và gộp theo quy tắc nào?
- **Phương án đề xuất + lý do:** Lựa chọn (1) — trong app + email; gộp theo ngày cho việc không khẩn cấp, báo ngay cho sự cố cấp 2–3, kiểm soát trọng yếu mất hiệu lực, dừng việc. Kênh cụ thể không hard-code vào quy tắc nghiệp vụ (file 09 §4). *Nguồn: file 04 Q-KT2.*
- **Phương án thay thế:** (2) Chỉ trong app; (3) Chỉ email.
- **Ưu điểm / Nhược điểm:** (1) đủ hai kênh, việc khẩn không bị chìm trong gộp ngày; (2) gọn một kênh nhưng người không mở app sẽ bỏ lỡ việc khẩn; (3) tới được hộp thư nhưng mất kênh nhắc trong lúc làm việc trên hệ thống.
- **Tác động nếu lựa chọn sai:** Chọn (2) thì người không mở app sẽ bỏ lỡ việc khẩn; chọn (3) thì mất kênh nhắc trong lúc làm việc trên hệ thống.
- **Trạng thái:** CHỜ CHỐT · **Nhóm chặn:** B (không chặn code MVP — kênh là tham số cấu hình; chặn vận hành thông báo/leo thang đúng người đúng lúc).

## Q-KT3 — Quy tắc giải quyết xung đột đồng bộ offline + 5 thực thể PROPOSED?
- **Câu hỏi:** Duyệt quy tắc giải quyết xung đột khi đồng bộ offline (file 04 §3.4) và bổ sung 5 thực thể PROPOSED (Complaint, Delegation, Notification, DuplicateCase, KpiSnapshot) không?
- **Phương án đề xuất + lý do:** Lựa chọn (1) — duyệt toàn bộ gói đề xuất. Quy tắc xung đột: (a) bản ghi kiểm tra/NCR/sự cố mới chỉ append, trùng mã thì giữ bản đầu; (b) cập nhật trạng thái cùng một bản ghi thì không ghi đè tự động — server giữ cả hai phiên bản, đánh dấu "xung đột", A10/A6 phân xử bằng tay, ghi vào AuditTrailEntry; (c) tham số/ngưỡng không được đổi offline; (d) lệnh dừng việc tạo offline có hiệu lực ngay tại hiện trường, lệnh gỡ dừng chỉ tạo online bởi A1/A2. 5 thực thể: Complaint (KPI-L6 khiếu nại — file 09 §1), Delegation (ủy quyền — FRS PF-02.5/PF-02.6, file 07 §4.2), Notification (lịch sử thông báo — file 09 §4), DuplicateCase (vụ trùng lặp — file 09 §6), KpiSnapshot (tính lại được KPI — file 09 §7.2). Nếu anh không duyệt thực thể nào thì bỏ thực thể đó khỏi schema, không ảnh hưởng 26 thực thể chuẩn. *Nguồn: file 04 §3.4, Q-KT3; file 05 §1, §1.1.*
- **Phương án thay thế:** (2) Duyệt quy tắc xung đột, chỉ bổ sung một phần thực thể (ghi rõ thực thể nào); (3) Không duyệt gói này — offline chỉ xem, không ghi nhận.
- **Ưu điểm / Nhược điểm:** (1) hiện trường mất mạng vẫn ghi nhận được đầy đủ và đồng bộ an toàn; (2) nhẹ schema hơn nhưng KPI-L6, ủy quyền, lịch sử thông báo, vụ trùng lặp hoặc tính lại KPI sẽ không có nơi lưu có cấu trúc; (3) đơn giản nhất nhưng hiện trường mất mạng không ghi nhận được gì.
- **Tác động nếu lựa chọn sai:** Chọn (3) thì hiện trường mất mạng không ghi nhận được gì; chọn (2) thì một phần tính năng không có nơi lưu.
- **Lưu ý tách nhóm:** trạng thái "Suy giảm" (M4) và quy tắc tiền kiểm hết hạn (M5) nằm trong gói Q-KT3 của file 04 nhưng được tách ra quyết riêng ở Q-KT5 và Q-KT7.
- **Trạng thái:** CHỜ CHỐT · **Nhóm chặn:** B (không chặn code MVP — bắt đầu với 26 thực thể chuẩn, thực thể PROPOSED thêm sau được; chặn module offline và chặn các tính năng dùng 5 thực thể trên).

## Q-KT5 — Trạng thái "Suy giảm" của kiểm soát trọng yếu + trạng thái PROPOSED của các thực thể khác?
- **Câu hỏi:** Giữ trạng thái CriticalControl "Suy giảm" làm trạng thái riêng hay gộp vào "Hiệu lực" kèm cờ theo dõi? Và có chốt các trạng thái PROPOSED của SIMOPSMeeting, InterfaceItem, Audit, TrainingRecord, Equipment, Demobilization, User (file 06 không định nghĩa) không?
- **Phương án đề xuất + lý do:** Lựa chọn (1) — giữ "Suy giảm" làm trạng thái riêng + giữ các trạng thái PROPOSED trong file 05 §2; chốt cùng Q2/Q6 khi duyệt workflow. "Suy giảm" là cảnh báo sớm trước khi mất hiệu lực (ví dụ CC-10 suy giảm cần theo dõi). *Nguồn: file 05 Q-KT5; file 04 §8 M4.*
- **Phương án thay thế:** (2) Gộp "Suy giảm" vào "Hiệu lực" kèm cờ theo dõi, giữ các trạng thái PROPOSED còn lại; (3) Bỏ trạng thái "Suy giảm" và bỏ các trạng thái PROPOSED (chỉ dùng trạng thái file 06 đã định nghĩa).
- **Ưu điểm / Nhược điểm:** (1) giữ được tín hiệu cảnh báo sớm riêng biệt; (2) gọn từ vựng hơn nhưng kiểm soát suy giảm chỉ hiện như "hiệu lực" kèm cờ, dễ bị bỏ qua; (3) từ vựng tối giản nhưng các thực thể trên không có trạng thái đầy đủ để vận hành.
- **Tác động nếu lựa chọn sai:** Chọn (2) thì mất tín hiệu cảnh báo sớm riêng biệt; chọn (3) thì các thực thể trên không có trạng thái đầy đủ để vận hành.
- **Trạng thái:** CHỜ CHỐT · **Nhóm chặn:** B (không chặn code MVP — trạng thái là tham số từ vựng; chặn vận hành phân hệ 6 — theo dõi hiệu lực kiểm soát trọng yếu — đúng nghĩa).

## Q-KT7 — Quy tắc tiền kiểm hết hạn khi đang thi công (M5): chặn hay chỉ cảnh báo?
- **Câu hỏi:** Nhà thầu đang thi công mà kết quả tiền kiểm hết hiệu lực (24 tháng — PROPOSED, file 06 §1.1) thì xử lý thế nào — chặn huy động mới + chặn mời thầu tiếp, hay chỉ cảnh báo?
- **Phương án đề xuất + lý do:** Lựa chọn (1) — chặn huy động mới + chặn mời thầu tiếp; không tự động dừng thi công (vì tiền kiểm hết hạn không đồng nghĩa mất năng lực ngay). Ví dụ mẫu: NTP-27 tiền kiểm "Hết hạn" nhưng vòng đời "Đang thi công" → phải chuyển sang "Tạm đình chỉ" + cờ đỏ. *Nguồn: file 05 Q-KT7; file 04 §8 M5; file 06 §3.1 chuyển 1.8. Lưu ý: file 04 §8 M5 ghi quy tắc này "thuộc Q2"; phiếu và file 05 đặt nó thành Q-KT7 riêng — Register ghi cả hai, không chọn một bên.*
- **Phương án thay thế:** (2) Chỉ cảnh báo (cờ đỏ trên Passport + Stage-Gate), không chặn gì; (3) Chặn hẳn — dừng thi công cho tới khi đánh giá lại.
- **Ưu điểm / Nhược điểm:** (1) chặn được rủi ro lan rộng mà không dừng công việc đang làm tốt; (2) nhẹ nhàng nhất nhưng nhà thầu hết hạn tiền kiểm vẫn được huy động thêm người và mời thầu tiếp; (3) an toàn nhất về giấy tờ nhưng dừng cả công việc đang làm tốt chỉ vì giấy tiền kiểm hết hạn.
- **Tác động nếu lựa chọn sai:** Chọn (2) thì nhà thầu hết hạn tiền kiểm vẫn được huy động thêm người và mời thầu tiếp; chọn (3) thì dừng cả công việc đang làm tốt chỉ vì giấy tiền kiểm hết hạn.
- **Trạng thái:** CHỜ CHỐT · **Nhóm chặn:** B (không chặn code MVP — quy tắc là tham số; chặn xử lý trường hợp NTP-27 khi vận hành thật).

## (a) — Ứng cứu khẩn cấp: tách thành phân hệ riêng hay giữ nguyên như thiết kế?
- **Câu hỏi:** Ứng cứu khẩn cấp có tách thành phân hệ riêng (phân hệ 13) không, hay giữ nguyên như thiết kế (rải vào 3 phân hệ)?
- **Phương án đề xuất + lý do:** Lựa chọn (1) — giữ nguyên như thiết kế: 7.1 kế hoạch ứng phó khẩn cấp + ứng phó tràn đổ → PH10 (Document Control, Legal & Compliance); 7.2 diễn tập theo quý → PH9 (Training, Competency, Manpower & Equipment); 7.3 đội PCCC cơ sở → PH9; 7.4 phối hợp cơ quan chức năng khi có sự cố → PH8 (Incident, NCR, CAPA & Stop Work). Nội dung ứng cứu đã có chủ sở hữu rõ ràng ở từng phân hệ (A8 sở hữu kế hoạch và diễn tập, A1/A2 phối hợp cơ quan chức năng). *Nguồn: file 03 nhóm 7 (7.1–7.4); 00-trinh-duyet-tong-the.md §3.3.*
- **Phương án thay thế:** (2) Tách thành phân hệ riêng "Ứng cứu khẩn cấp"; (3) Giữ nguyên bây giờ, tách sau khi vận hành.
- **Ưu điểm / Nhược điểm:** (1) không đổi cấu trúc 12 phân hệ, mỗi nội dung đã có chủ; (2) ứng cứu tập trung một chỗ, dễ tìm, nhưng thêm 1 phân hệ (12 → 13), nội dung 7.1–7.4 phải chuyển khỏi PH8/PH9/PH10 và viết lại FRS/RACI/ERD liên quan; (3) linh hoạt nhưng phải làm lại điều hướng sau này.
- **Tác động nếu lựa chọn sai:** Chọn (2) thì thêm 1 phân hệ, nội dung 7.1–7.4 phải chuyển khỏi PH8/PH9/PH10 và viết lại FRS/RACI/ERD liên quan.
- **Trạng thái:** CHỜ CHỐT · **Nhóm chặn:** B (không chặn code MVP — nội dung đã có chủ ở 3 phân hệ; chặn khóa cấu trúc 12 phân hệ và chặn giao diện điều hướng cuối).

## (b) — Công thức nội suy chi tiết từng thành phần scorecard?
- **Câu hỏi:** Chấm điểm từng thành phần scorecard (Lagging, Leading, Assurance, Compliance, Training) bằng công thức nội suy nào?
- **Phương án đề xuất + lý do:** Lựa chọn (1) làm **khung dự thảo** — nội suy tuyến tính theo mốc ví dụ trong file 09 §3.3, áp cho cả 5 thành phần. Ví dụ thành phần Lagging: TRIR = 0 → 100 điểm; TRIR = ngưỡng mục tiêu → 70 điểm; TRIR = 2 × ngưỡng → 40 điểm; TRIR ≥ 3 × ngưỡng → 0 điểm. **⚠️ Lưu ý: đây chỉ là ví dụ dự thảo trong file 09 §3.3 — công thức nội suy chi tiết từng thành phần là TO BE CONFIRMED, chưa chốt.** Khung đã chốt: 5 thành phần + trọng số (25/25/20/15/15) + quy tắc chặn G-1/G-2/G-3. *Nguồn: file 09 §3.2–§3.3; 00-trinh-duyet-tong-the.md §4(b).*
- **Phương án thay thế:** (2) Bậc thang (band điểm) thay vì nội suy liên tục; (3) Chốt cùng Q2 sau khi có trọng số.
- **Ưu điểm / Nhược điểm:** (1) điểm trơn, nhạy với thay đổi nhỏ của KPI; (2) hạng nhảy bậc thay vì trơn — dễ hiểu hơn nhưng kém nhạy với thay đổi nhỏ; (3) lùi quyết định tới khi Q2 chốt, tránh chốt công thức trên trọng số chưa chốt.
- **Tác động nếu lựa chọn sai:** Công thức sai thì hạng của mọi nhà thầu sai theo; chọn (2) thì hạng nhảy bậc, kém nhạy; chọn (3) thì công thức lùi tới khi Q2 chốt.
- **Trạng thái:** CHỜ CHỐT · **Nhóm chặn:** B (không chặn code MVP — công thức là tham số; chặn chấm điểm và xếp hạng nhà thầu thật).

## (e) — Xử lý 8 mâu thuẫn nguồn M1–M8?
- **Câu hỏi:** Xử lý 8 mâu thuẫn/lỗi thời trong nguồn (M1–M8) thế nào trước khi dùng làm căn cứ vận hành?
- **Phương án đề xuất + lý do:** Lựa chọn (1) — cập nhật toàn bộ viện dẫn pháp luật theo văn bản hiện hành trước khi dùng làm căn cứ; các mâu thuẫn nội dung thống nhất theo quyết định riêng (M1 mốc 24h → Q12; M2 đầu mối SWMS → Q11; M8 mục tiêu TRIR <0,18 không có chuẩn ngành đối chiếu → Q6, giữ làm mục tiêu dự án, không trình bày như chuẩn ngành; M10 ranh giới can thiệp với nhà thầu phụ → Q13). Cụ thể: M3 Thông tư 37/2005 trong NSRP-0210 → Nghị định 44/2016 + Nghị định 140/2018 (thẻ an toàn lao động hiệu lực 2 năm, không phải 5 năm); M4 Bộ luật Lao động 2012 trong NSRP-0990 → Bộ luật Lao động 2019 (đặc biệt 0990-4 về bồi thường); M5 IFC Performance Standards 2006 trong NSRP-0980 → IFC PS 2012 + pháp luật Việt Nam hiện hành; M6 TTLT 12/2012 trong NSRP-0120 → kiểm tra hiệu lực hiện hành. *Nguồn: nghiên cứu §5.3 M1–M8; FRS FR-10.3.*
- **Phương án thay thế:** (2) Giữ nguyên viện dẫn cũ, chỉ ghi chú TO BE CONFIRMED và không dùng làm căn cứ chặn/phạt; (3) Cập nhật từng mục khi chạm tới trong quá trình làm, không cập nhật một lượt.
- **Ưu điểm / Nhược điểm:** (1) căn cứ pháp lý sạch ngay từ đầu, nhưng tốn công rà soát một lượt; (2) không tốn công trước, nhưng công cụ thiếu căn cứ pháp lý ở nhiều chỗ; (3) linh hoạt nhưng có nguy cơ dùng nhầm viện dẫn cũ trước khi kịp cập nhật.
- **Tác động nếu lựa chọn sai:** Chọn (2) thì mọi viện dẫn TO BE CONFIRMED không được dùng làm căn cứ chặn/phạt nhà thầu (FRS FR-10.3) — công cụ thiếu căn cứ pháp lý ở nhiều chỗ; chọn (3) thì có nguy cơ dùng nhầm viện dẫn cũ trước khi kịp cập nhật.
- **⚠️ M7 — CHƯA CÓ ĐỀ XUẤT (mục con trong (e)):** M7 — yêu cầu tiếng Anh với HSE nhà thầu phụ (NSRP-0250 §5.6: giám sát viên/cán bộ HSE nhà thầu phụ phải thông thạo tiếng Anh nói và viết) — **chưa có gợi ý** về mức áp dụng thực tế với nhà thầu phụ Việt Nam. Các lựa chọn trung lập: (i) áp nguyên văn 0250 §5.6 cho mọi nhà thầu phụ; (ii) chỉ áp cho nhà thầu phụ làm việc trực tiếp với EPC quốc tế; (iii) nới mức (tiếng Anh giao tiếp công việc, có phiên dịch hỗ trợ). Không tự chọn một bên.
- **Lưu ý đánh số:** BRS §9.3 liệt kê M1–M10 (thêm M9 cảng ISPS → xem X4; M10 một tổng thầu chính duy nhất → xem Q1/Q13 theo ngữ cảnh), trong khi phiếu (e) gọi là "8 mâu thuẫn M1–M8" và viện tới M10 — Register giữ nguyên cách gọi của phiếu và ghi rõ chênh lệch này.
- **Trạng thái:** CHỜ CHỐT · **Nhóm chặn:** B (không chặn code MVP — Requirement Register ghi trạng thái TO BE CONFIRMED từng viện dẫn; chặn dùng các viện dẫn này làm căn cứ chặn/phạt chính thức).

## X1 — Nhà thầu phụ xem dữ liệu qua EPC hay có tài khoản portal riêng? — ⚠️ CHƯA CÓ ĐỀ XUẤT
- **Câu hỏi:** Nhà thầu phụ xem dữ liệu của mình qua EPC hay được cấp tài khoản portal riêng?
- **Phương án đề xuất + lý do:** **CHƯA CÓ ĐỀ XUẤT** — FRS chỉ nêu "nhà thầu phụ chỉ thấy dữ liệu của mình qua EPC (trừ khi hợp đồng quy định khác — TO BE CONFIRMED)", không gợi ý phương án nào. *Nguồn: FRS PF-02.2 (đã đối chiếu nguyên văn).*
- **Phương án thay thế (trung lập, chưa xếp thứ tự ưu tiên):** (1) Chỉ xem qua EPC (nhà thầu phụ không có tài khoản riêng); (2) Cấp tài khoản portal riêng cho nhà thầu phụ, chỉ thấy dữ liệu của mình; (3) Theo từng hợp đồng quy định.
- **Ưu điểm / Nhược điểm (trung lập):** (1) ít tài khoản, ít gánh quản trị, nhưng nhà thầu phụ phụ thuộc hoàn toàn vào EPC để thấy dữ liệu của mình; (2) nhà thầu phụ tự thấy dữ liệu của mình, nhưng tăng số tài khoản và gánh quản trị truy cập; (3) linh hoạt theo hợp đồng nhưng phân quyền không thống nhất giữa các gói.
- **Tác động nếu lựa chọn sai:** Phân quyền portal thiết kế sai hướng — hoặc nhà thầu phụ không thấy được dữ liệu của mình, hoặc hệ thống phải quản trị lượng tài khoản lớn không lường trước.
- **Trạng thái:** CHỜ CHỐT · **Nhóm chặn:** B (không chặn code MVP — phân quyền là tham số; chặn thiết kế luồng đăng nhập và phân quyền chi tiết của Contractor Portal).

## X2 — PSSR chưa đạt thì có cho khởi động không? — ⚠️ CHƯA CÓ ĐỀ XUẤT
- **Câu hỏi:** Gói thầu PSSR chưa đạt thì hệ thống có cho khởi động không?
- **Phương án đề xuất + lý do:** **CHƯA CÓ ĐỀ XUẤT** — FRS chỉ nêu "không cho khởi động khi PSSR chưa đạt — theo quyết định dự án, TO BE CONFIRMED", không gợi ý phương án nào. *Nguồn: FRS FR-6.5 (đã đối chiếu nguyên văn); GĐ3 PSSR cao điểm.*
- **Phương án thay thế (trung lập, chưa xếp thứ tự ưu tiên):** (1) Chặn cứng — không cho khởi động khi PSSR chưa đạt; (2) Cảnh báo + cần A1 phê duyệt bằng văn bản mới được khởi động; (3) Chỉ theo dõi, không chặn.
- **Ưu điểm / Nhược điểm (trung lập):** (1) an toàn nhất nhưng có thể chậm tiến độ khởi động; (2) cân bằng an toàn và tiến độ nhưng phụ thuộc A1 phê duyệt kịp; (3) không ảnh hưởng tiến độ nhưng PSSR mất tác dụng chặn.
- **Tác động nếu lựa chọn sai:** Chọn (1) thì an toàn nhất nhưng có thể chậm tiến độ khởi động; chọn (3) thì PSSR mất tác dụng chặn.
- **Trạng thái:** CHỜ CHỐT · **Nhóm chặn:** B (không chặn code MVP — quy tắc là tham số, GĐ3 mới dùng tới; chặn vận hành PSSR ở giai đoạn chạy thử/vận hành).

## X3 — Thiết bị chưa đăng ký hoặc quá hạn kiểm tra thì chặn ở mức nào? — ⚠️ CHƯA CÓ ĐỀ XUẤT
- **Câu hỏi:** Thiết bị chưa đăng ký hoặc quá hạn kiểm tra thì chặn sử dụng ở mức nào?
- **Phương án đề xuất + lý do:** **CHƯA CÓ ĐỀ XUẤT** — FRS chỉ nêu "thiết bị chưa đăng ký hoặc quá hạn kiểm tra thì báo và không được dùng (theo quyết định dự án — TO BE CONFIRMED mức chặn)", không gợi ý mức chặn nào. *Nguồn: FRS FR-9.8 (đã đối chiếu nguyên văn); NSRP-0250 §13.*
- **Phương án thay thế (trung lập, chưa xếp thứ tự ưu tiên):** (1) Chặn cứng — thiết bị quá hạn kiểm tra không được dùng; (2) Cảnh báo + cần giám sát phê duyệt mới được dùng; (3) Chỉ báo đỏ trong sổ đăng ký, không chặn.
- **Ưu điểm / Nhược điểm (trung lập):** (1) an toàn nhất nhưng có thể thiếu thiết bị thi công; (2) cân bằng nhưng phụ thuộc người phê duyệt; (3) không ảnh hưởng thi công nhưng thiết bị quá hạn vẫn vào công trường.
- **Tác động nếu lựa chọn sai:** Chọn (1) thì an toàn nhất nhưng có thể thiếu thiết bị thi công; chọn (3) thì thiết bị quá hạn vẫn vào công trường.
- **Trạng thái:** CHỜ CHỐT · **Nhóm chặn:** B (không chặn code MVP — mức chặn là tham số; chặn vận hành sổ đăng ký thiết bị đúng nghĩa).

---

# NHÓM C — QUYẾT KHI CÓ DỮ LIỆU THẬT / KHI DỰ ÁN CHẠY (CHƯA CẦN QUYẾT BÂY GIỜ)

## (c) — Biện pháp cho nhóm hiện trường B1/B2/B3 vẫn ~94% sau công cụ?
- **Câu hỏi:** Dùng biện pháp nào cho nhóm hiện trường B1/B2/B3 vẫn quá tải sau công cụ (95,25 → 90,25 giờ/tuần trên năng lực 96 giờ, ~99% → ~94%; stress test 1 người nghỉ 148,8% → 141,0%; 1 nghỉ + 1 xử sự cố 297,7% → 282,0%)?
- **Phương án đề xuất + lý do:** Lựa chọn (1) — khung tư vấn giám sát dự phòng ký sẵn (ngân sách 300 triệu — ASSUMPTION; kích hoạt khi vị trí trống >2 tuần hoặc nhu cầu kiểm chứng >96 giờ/tuần trong 2 tuần liên tiếp). Đây là biện pháp duy nhất tạo thêm **người** thật; công cụ chỉ báo xung đột sớm hơn (interface register gắn cờ trùng lịch), không tạo thêm người chứng kiến. Cần quyết riêng kèm theo: khung ký với ai, giá kích hoạt thực tế (300 triệu là ASSUMPTION), điều kiện đào tạo chéo B1↔B2 (LNG ↔ điện cao thế) từ GĐ1 để backup nội bộ vận hành được (B2 chỉ thay được B1 nếu đã đào tạo chéo). **Không dùng công cụ làm biện pháp** — không trình bày "đã có Contractor Command Center" như câu trả lời cho thiếu người hiện trường trong bất kỳ hồ sơ trình lãnh đạo nào. *Nguồn: file 12 §6.2; v4-review §3.3, §7.1, §8.2, §10.2.*
- **Phương án thay thế:** (2) Giảm phạm vi kiểm chứng (tập trung việc rủi ro cao, giảm tần suất tuần tra thường xuyên); (3) Chấp nhận rủi ro có ghi nhận (vận hành ở ~94–96%, ghi rõ vào hồ sơ trình lãnh đạo); (4) Kết hợp (1) + (2).
- **Ưu điểm / Nhược điểm:** (1) tạo thêm người thật, nhưng tốn ngân sách khung và phụ thuộc tư vấn ngoài; (2) giảm được tải nhưng tăng rủi ro bỏ sót kiểm chứng; (3) không tốn thêm gì nhưng vận hành sát trần, mọi phát sinh phải lấy từ nguồn khác; (4) vừa có người dự phòng vừa giảm tải, nhưng vừa tốn ngân sách vừa tăng rủi ro bỏ sót.
- **Tác động nếu lựa chọn sai:** Chọn (2) thì giảm được tải nhưng tăng rủi ro bỏ sót kiểm chứng; chọn (3) thì vận hành sát trần, mọi phát sinh phải lấy từ nguồn khác.
- **Trạng thái:** CHỜ CHỐT · **Nhóm chặn:** C (không chặn code MVP và không chặn vận hành thường ngày; chặn cam kết với lãnh đạo rằng quá tải hiện trường đã có lời giải — và cần chốt trước GĐ2 cao điểm, khi nhu cầu kiểm chứng chạm trần).

## X4 — Cảng LNG có thuộc phạm vi ISPS không? — ⚠️ CHƯA CÓ ĐỀ XUẤT
- **Câu hỏi:** Cảng LNG có thuộc phạm vi Bộ luật Quốc tế về an ninh tàu và cơ sở cảng (ISPS) không?
- **Phương án đề xuất + lý do:** **CHƯA CÓ ĐỀ XUẤT** — các file chỉ ghi TO BE CONFIRMED, cần xác nhận với cảng vụ. *Nguồn: BRS M9; FRS FR-10.5; file 03 đầu việc 11.2.*
- **Phương án thay thế (trung lập, chưa xếp thứ tự ưu tiên):** (1) Thuộc ISPS — giữ nội dung an ninh cảng / giao diện ISPS (đầu việc 11.2); (2) Không thuộc — bỏ đầu việc 11.2 khỏi thiết kế; (3) Xác nhận với cảng vụ / cơ quan chức năng trước rồi quyết.
- **Ưu điểm / Nhược điểm (trung lập):** (1) đủ nghĩa vụ an ninh cảng nếu thuộc, nhưng thêm nội dung không cần thiết nếu không thuộc; (2) gọn thiết kế nếu không thuộc, nhưng thiếu nghĩa vụ an ninh cảng khi vận hành nếu thuộc; (3) chắc chắn nhất nhưng phải chờ xác nhận ngoài.
- **Tác động nếu lựa chọn sai:** Chọn (1) sai thì thêm nội dung an ninh cảng không cần thiết; chọn (2) sai thì thiếu nghĩa vụ an ninh cảng khi vận hành.
- **Trạng thái:** CHỜ CHỐT · **Nhóm chặn:** C (không chặn gì ở MVP — đầu việc 11.2 ghi TO BE CONFIRMED, chưa xây nội dung; chặn hoàn thiện phân hệ 10 mảng an ninh cảng khi dự án chạy).

## X5 — Đội PCCC cơ sở: đội kiêm nhiệm 25 người hay đội chuyên ngành? — ⚠️ CHƯA CÓ ĐỀ XUẤT
- **Câu hỏi:** Đội PCCC cơ sở duy trì theo diện nào — đội kiêm nhiệm tối thiểu 25 thành viên hay đội chuyên ngành?
- **Phương án đề xuất + lý do:** **CHƯA CÓ ĐỀ XUẤT** — file chỉ ghi TO BE CONFIRMED diện đội chuyên ngành, chưa có gợi ý chọn diện nào. *Nguồn: file 03 đầu việc 7.3.*
- **Phương án thay thế (trung lập, chưa xếp thứ tự ưu tiên):** (1) Đội cơ sở 25 thành viên kiêm nhiệm (Nghị định 105/2025 Điều 20); (2) Đội chuyên ngành (cần xác nhận diện áp dụng); (3) Xác nhận với cơ quan PCCC trước rồi quyết.
- **Ưu điểm / Nhược điểm (trung lập):** (1) theo quy định diện cơ sở, chi phí thấp hơn, nhưng có thể không đủ lực lượng chữa cháy chuyên ngành cho kho LNG; (2) đủ lực lượng chuyên ngành nhưng chi phí nhân sự và huấn luyện cao hơn; (3) chắc chắn nhất nhưng phải chờ xác nhận ngoài.
- **Tác động nếu lựa chọn sai:** Chọn (1) sai diện thì không đủ lực lượng chữa cháy chuyên ngành cho kho LNG; chọn (2) thì chi phí nhân sự và huấn luyện cao hơn.
- **Trạng thái:** CHỜ CHỐT · **Nhóm chặn:** C (không chặn gì ở MVP; chặn bố trí lực lượng PCCC và thỏa thuận chuyển viện khi dự án chạy).

## X6 — Tổng baseline A6: giữ 27 giờ hay sửa thành 24 giờ?
- **Câu hỏi:** Tổng giờ baseline của A6 lấy 27 giờ (theo v4-review) hay 24 giờ (cộng các dòng liệt kê chỉ được 24 giờ — chênh 3 giờ chưa giải thích được)?
- **Phương án đề xuất + lý do:** Lựa chọn (1) — giữ 27 giờ làm baseline; 3 giờ chênh được mang nguyên sang bảng sau công cụ, không giảm. Đây là điểm kiểm chứng số liệu, không phải quyết định thiết kế. *Nguồn: file 12 G10.*
- **Phương án thay thế:** (2) Sửa thành 24 giờ (A6 sau công cụ còn 19 giờ → 59%).
- **Ưu điểm / Nhược điểm:** (1) thận trọng, không tự ý sửa số liệu gốc khi chưa rõ nguyên nhân chênh; (2) khớp số học các dòng liệt kê, nhưng tự ý sửa tổng của v4-review khi chưa xác minh.
- **Tác động nếu lựa chọn sai:** Chọn (2) thì A6 sau công cụ còn 19 giờ (59%) thay vì 22 giờ (69%) — kết luận "A6 hết quá tải" vẫn đúng, chỉ khác mức dư.
- **Trạng thái:** CHỜ CHỐT · **Nhóm chặn:** C (không chặn gì; chỉ cần xác minh lại với v4-review khi có số liệu thật).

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

## 5. Nguồn đối chiếu (đã đọc để lập Register này)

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
- **Quy tắc cập nhật:** khi anh chốt một quyết định (ghi vào cột "Anh chốt" của phiếu), cập nhật đồng thời trạng thái trong Register này (CHỜ CHỐT → ĐÃ CHỐT + ngày + người chốt + lựa chọn đã chốt) và ghi lại vào lịch sử thay đổi ở mục này. Không xóa các phương án không được chọn — giữ lại để truy vết.
