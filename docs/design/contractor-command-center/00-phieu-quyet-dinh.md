# PHIẾU QUYẾT ĐỊNH — CONTRACTOR COMMAND CENTER (LNG NGHI SƠN)
**Ngày:** 11/12/2026 · **Trạng thái:** ĐÃ CHỐT THEO OWNER DECISION V1.1 (11/12/2026) · **Thiết kế tổng thể:** đã duyệt 11/12/2026 (12 sản phẩm) · Hồ sơ ở trạng thái READY FOR DESIGN RE-REVIEW (chờ re-review thiết kế, chưa phê duyệt code/production)
**Cách dùng (V1.1):** 32 quyết định dưới đây đã có giá trị thật theo OWNER DECISION V1.1 (11/12/2026) — mỗi mục có dòng "Anh chốt (OWNER DECISION V1.1)" ghi lựa chọn V1.1 + trạng thái (DESIGN ACCEPTED / DEMO PARAMETER / PENDING PROJECT APPROVAL / VERIFIED REQUIREMENT), và cột "Anh chốt" trong bảng tổng hợp cuối file ghi lựa chọn đó. Các điểm còn mở thật (xác nhận dự án, SLA vận hành thật, ngưỡng K-3…) ghi rõ trong từng mục. Nhóm A phải chốt trước khi bắt đầu code MVP; nhóm B chốt trong quá trình làm (đổi bằng tham số, không chặn MVP); nhóm C chốt khi có dữ liệu thật / khi dự án chạy.
**Quy ước:** mọi gợi ý mặc định đều có nguồn file + mục kèm theo. Chỗ nào ghi **CHƯA CÓ GỢI Ý** là trong các file thiết kế/nghiên cứu chưa có gợi ý sẵn — đệ không tự bịa.

## NHÓM A — QUYẾT NGAY ĐỂ BẮT ĐẦU CODE MVP (CHẶN GĐ0)

### Q1 — Mode (1/2/3) cho từng gói thầu, hay mặc định Mode 2 cho tất cả? [Nhóm A]
1. **Câu hỏi:** Áp dụng Contract Mode nào cho từng gói thầu?
2. **Lựa chọn:** (1) Mặc định Mode 2 cho tất cả; (2) Mode 2 cho EPC thi công + Mode 1 cho gói bảo trì/sửa đổi nhỏ trong khu vực vận hành + Mode 3 chỉ cho mua hàng; (3) Quyết Mode riêng từng gói thầu bằng văn bản, không có mặc định chung.
3. **Gợi ý mặc định + lý do:** Lựa chọn (2) — Mode 2 cho EPC thi công trên công trường chủ đầu tư; xem xét Mode 1 cho gói bảo trì/sửa đổi nhỏ trong khu vực vận hành; Mode 3 chỉ cho mua hàng/hàng hoá, không áp cho thi công (theo IOGP 423 §2.3). Mode quyết định HSE-MS của bên nào điều hành, ai verification, ai monitoring. (Nguồn: nghiên cứu §6.5 Q1; 01-brs.md §10 Q1; 06-workflow-state-machine.md §1.4.)
4. **Hệ quả nếu chọn khác gợi ý:** Chọn (1) đơn giản hơn nhưng sai Mode cho gói bảo trì/mua hàng; chọn (3) linh hoạt nhất nhưng phải quyết từng gói trước khi thiết kế phân quyền của gói đó.
5. **Chặn việc gì nếu chưa quyết:** Không thiết kế được phân quyền và Stage-Gate theo Mode (phân hệ 2, 3, 4 thiết kế khác nhau theo Mode); mọi yêu cầu phân quyền trong FRS phải ghi hai phương án. Lưu ý: BRS M10 (một tổng thầu chính duy nhất hay nhiều gói thầu) cũng chưa xác nhận — xem cùng Q1.
6. **Anh chốt (OWNER DECISION V1.1, 11/12/2026):** (2) điều chỉnh — Mode 2 mặc định cho EPC thi công; Mode 1 khi áp dụng HSE-MS của chủ đầu tư/vận hành; Mode 3 chỉ khi đủ điều kiện Mode 3; quyết Mode riêng từng hợp đồng; nhiều Mode theo địa điểm/phạm vi trong cùng một hợp đồng. Trạng thái: DESIGN ACCEPTED.

### Q3 — Ai quyết cái gì (RACI vận hành công cụ)? [Nhóm A]
1. **Câu hỏi:** Ai bấm "cho phép làm việc", ai quyết ngoại lệ Do Not Use, ai đóng NCR major, ai phê duyệt SWMS cuối cùng?
2. **Lựa chọn:** (1) Phương án P-A: A2 cho phép làm việc thông thường, A1 cho phép khi có điều kiện, A1 quyết ngoại lệ Do Not Use, A4 đóng NCR; (2) Phương án P-B: A1 quyết mọi trường hợp cho phép làm việc; (3) Phương án P-C: A4 bấm "cho phép làm việc".
3. **Gợi ý mặc định + lý do:** Lựa chọn (1) P-A — A1 quyết ngoại lệ Do Not Use + cho phép làm việc khi có điều kiện; A2 quyết cho phép làm việc thông thường; A4 vận hành PTW/SIMOPS; A6 quản tiền kiểm + audit + thẻ điểm + quản NCR/CAPA (xem dòng Anh chốt V1.1 — NCR_CLOSER). P-B chặt nhất nhưng A1 thành nút thắt; P-C sai nguyên tắc (A4 là điều phối/kiểm chứng, không phải người chịu trách nhiệm cuối về readiness; A4 đã 92% tải). (Nguồn: nghiên cứu §6.5 Q3; 01-brs.md §10 Q3; 06-workflow-state-machine.md §3.2, §3.3; 07-raci-role-permission-matrix.md.)
4. **Hệ quả nếu chọn khác gợi ý:** Chọn P-B thì A1 quá tải, chậm khi A1 vắng (chỉ backup bằng ủy quyền văn bản từng đợt theo file 07 §4); chọn P-C thì phá nguyên tắc phân quyền Mode 2. Ngoại lệ Do Not Use: A6 đánh giá, A1 cho ý kiến HSE, cấp có thẩm quyền hợp đồng/GĐDA quyết (Q3 đã chốt).
5. **Chặn việc gì nếu chưa quyết:** Không phân quyền được trong hệ thống; mọi phê duyệt đều phải hỏi lại bằng miệng — đúng cái công cụ sinh ra để bỏ. Tham số `GATE_APPROVER` (P-A sửa đổi) và `NCR_CLOSER` (`A6_thuong_A1_Major`) đã có giá trị thật (file 07 §0.4.1).
6. **Anh chốt (OWNER DECISION V1.1, 11/12/2026):** P-A sửa đổi — A2 thường; A1 chỉ cho phép có điều kiện với mục không trọng yếu, khắc phục được sau; EPC thực thi/giám sát/cấp PTW ở Mode 2; A4 điều phối CoW/PTW assurance/SIMOPS/giao diện, không thay EPC; A6 quản NCR/CAPA, đóng NCR thường sau xác minh độc lập; NCR Major: A6 rà soát + chuyên gia/trưởng khu vực xác minh, A1 hoặc người được ủy quyền phê duyệt đóng; Do Not Use/ngoại lệ: A6 đánh giá, A1 cho ý kiến HSE, cấp có thẩm quyền hợp đồng/GĐDA quyết, có tham vấn hợp đồng + pháp lý; ai cũng được dừng việc không an toàn; lệnh dừng của chủ đầu tư chỉ người có thẩm quyền gỡ sau xác minh đầy đủ; EPC không bao giờ tự gỡ lệnh dừng của chủ đầu tư. Trạng thái: DESIGN ACCEPTED.

### Q4 — Nơi lưu dữ liệu động của công cụ (kiến trúc backend)? [Nhóm A]
1. **Câu hỏi:** Dữ liệu động (danh sách nhà thầu, trạng thái, KPI theo thời gian) lưu ở đâu?
2. **Lựa chọn:** (1) Database động ngay từ MVP — phương án A: Vercel + serverless + Postgres quản lý (Supabase/Neon) + object storage; (2) Phương án B: dồn hệ thống lên 1 máy + 1 người vận hành (chỉ làm dự phòng, kèm điều kiện thuê ngoài vận hành + sao lưu ngoài máy); (3) Bắt đầu bằng dữ liệu tĩnh trong `content.json` rồi chuyển sang database/API khi dữ liệu lớn lên; (4) Mua SaaS HSE có sẵn thay vì tự xây backend (xem Q-KT4).
3. **Gợi ý mặc định + lý do:** Lựa chọn (1) (Q4 đã chốt) — Vercel + PostgreSQL, ưu tiên Supabase; database động ngay từ MVP (đảo ngược gợi ý GĐ0); demo và vận hành tách biệt hoàn toàn. Lý do: Stage-Gate khóa cứng, cảnh báo hết hạn, leo thang tự động đều cần dữ liệu động theo thời gian thực; nhập một lần dùng nhiều nơi không làm được trên file tĩnh; dữ liệu tĩnh chỉ phù hợp cho nội dung tham chiếu (59 quy trình), không phù hợp cho trạng thái vận hành. Phương án A khớp hạ tầng hiện có, tách Demo/Ops bằng 2 project, không thêm gánh vận hành máy chủ cho Ban vốn đã 97–99% tải. (Nguồn: 01-brs.md §10 Q4; 04-kien-truc-he-thong.html §7, phương án A; nghiên cứu §6.5 Q4 — gợi ý GĐ0 gốc là lựa chọn (3).)
4. **Hệ quả nếu chọn khác gợi ý:** Chọn (3) thì phân hệ 4 (Stage-Gate khóa cứng), phân hệ 1 (dashboard thời gian thực), cảnh báo/leo thang tự động đều không làm được — công cụ còn lại chỉ là danh sách tra cứu, mục tiêu O2/O3 không đạt; chọn (2) thì cả hệ thống phụ thuộc 1 máy + 1 người; chọn (4) thì phải nghiên cứu SaaS trước (Q-KT4). Chi phí thật chưa có trong file nào — chỉ nêu bậc Thấp–Trung bình cho phương án A, con số thật là TO BE CONFIRMED sau khi chọn gói dịch vụ.
5. **Chặn việc gì nếu chưa quyết:** Toàn bộ kiến trúc GĐ0–GĐ3 (file 04) không bắt đầu được; hệ thống kiểm soát ra vào có nối được với portal không (file 12 G9, SEC tiết kiệm 1,5 giờ) cũng phụ thuộc quyết định này.
6. **Anh chốt (OWNER DECISION V1.1, 11/12/2026):** (1) Vercel + PostgreSQL, ưu tiên Supabase; database động từ MVP; demo và vận hành tách biệt hoàn toàn. Trạng thái: DESIGN ACCEPTED.

### Q9 — Chọn V4A hay V4B cho biên chế Ban HSSE? [Nhóm A]
1. **Câu hỏi:** Tổ chức Ban HSSE theo Phương án V4A (12 người) hay V4B?
2. **Lựa chọn:** (1) V4A — 12 người, A4 chuyên trách Control of Work, SEC ngoài biên chế từ T1; (2) V4B — A4 gộp vào Phó ban + tư vấn bán thời gian, an ninh trong biên chế 12.
3. **Gợi ý mặc định + lý do:** Lựa chọn (1) V4A — A4 chuyên trách + SEC từ T1 + A2 ở 89% tải thay vì 102% ở V4B (lý do v4-review §5.4). (Nguồn: 01-brs.md §10 Q9; v4-review §13.1.)
4. **Hệ quả nếu chọn khác gợi ý:** Chọn V4B thì A4 không còn, A2 kiêm Control of Work + tư vấn 3 ngày/tuần — toàn bộ FRS phân hệ 5 phải viết lại; ngân sách và RACI đổi theo.
5. **Chặn việc gì nếu chưa quyết:** Vai trò A4/SEC trong phân quyền (FRS §3.2) chưa chốt; ma trận RACI và backup chưa đóng được.
6. **Anh chốt (OWNER DECISION V1.1, 11/12/2026):** (1) V4A làm baseline — 12 người HSSE; SEC ngoài biên chế, BQLDA CHƯA cam kết bố trí (xem Q10). Trạng thái: DESIGN ACCEPTED + PENDING PROJECT APPROVAL (SEC).

### Q-KT4 — Có nghiên cứu phương án mua SaaS HSE có sẵn trước khi chốt Q4 không? [Nhóm A]
1. **Câu hỏi:** Có cần nghiên cứu thêm phương án mua SaaS HSE có sẵn (thay vì tự xây lớp backend) trước khi chốt Q4 không?
2. **Lựa chọn:** (1) Không — chốt tự xây theo phương án A (Q4); (2) Có — nghiên cứu 2–3 nhà cung cấp SaaS đầu ngành rồi mới chốt Q4; (3) Song song — vừa chuẩn bị tự xây vừa đối chiếu SaaS, chốt sau.
3. **Gợi ý mặc định + lý do:** Lựa chọn (1) — chỉ nghiên cứu thêm nếu anh yêu cầu. Theo quy trình chuẩn, phải đối chiếu 2–3 nhà cung cấp đầu ngành trước khi đề xuất mua sẵn; tài liệu kiến trúc chưa nghiên cứu hướng đó nên không đề xuất mua sẵn. (Nguồn: 04-kien-truc-he-thong.html Q-KT4.)
4. **Hệ quả nếu chọn khác gợi ý:** Chọn (2) hoặc (3) thì Q4 lùi lại cho tới khi có kết quả đối chiếu SaaS (chi phí thuê bao, mức khớp yêu cầu 12 phân hệ, khả năng xuất dữ liệu khi dừng thuê bao).
5. **Chặn việc gì nếu chưa quyết:** Q4 không chốt được nếu anh chọn nghiên cứu SaaS trước; toàn bộ lộ trình GĐ0–GĐ3 lùi theo.
6. **Anh chốt (OWNER DECISION V1.1, 11/12/2026):** (1) Giữ tự xây, không mở vòng nghiên cứu SaaS mới. Trạng thái: DESIGN ACCEPTED.

### Q-KT6 — Lưu số CMND/hộ chiếu lao động dạng HMAC (RC-15)? [Nhóm A]
1. **Câu hỏi:** Có chấp nhận không lưu số CMND/hộ chiếu gốc dạng text thường, chỉ lưu dạng HMAC có khóa bí mật ở backend không?
2. **Lựa chọn:** (1) Chỉ lưu hash + log truy cập; số gốc chỉ A10/HR xem khi cần đối chiếu có ghi chú; (2) Lưu số gốc dạng text thường trong database (kèm mã hóa cột); (3) Không lưu số giấy tờ trong hệ thống, chỉ lưu "đã xác minh" + nơi lưu hồ sơ gốc.
3. **Gợi ý mặc định + lý do:** Phương án mới (Q-KT6) — không lưu số gốc dạng text thường; dùng mã Worker nội bộ; chỉ lưu HMAC có khóa bí mật ở backend trong trường Worker.national_id_hmac khi cần đối chiếu trùng lặp (D-1); HMAC không phải dữ liệu ẩn danh. Giảm rủi ro rò rỉ dữ liệu cá nhân của 3.000 lao động. (Nguồn: 05-database-schema-erd.html Q-KT6, ràng buộc RC-15.)
4. **Hệ quả nếu chọn khác gợi ý:** Chọn (2) thì phải thêm mã hóa cột + kiểm soát truy cập chặt hơn, rủi ro lộ dữ liệu cao hơn; chọn (3) thì hệ thống không đối chiếu được trùng lặp lao động giữa các nhà thầu bằng số giấy tờ.
5. **Chặn việc gì nếu chưa quyết:** Kiểu lưu trữ trường giấy tờ của thực thể Worker chưa đóng được; module đăng ký lao động (phân hệ 9) và quy tắc chống trùng lặp D-1…D-4 chưa code được đúng.
6. **Anh chốt (OWNER DECISION V1.1, 11/12/2026):** Phương án mới — không lưu số giấy tờ gốc dạng text thường; dùng mã Worker nội bộ; chỉ lưu HMAC có khóa bí mật ở backend trong trường Worker.national_id_hmac khi cần đối chiếu trùng lặp (D-1); HMAC không phải dữ liệu ẩn danh (giả danh, vẫn là dữ liệu cá nhân); AI không được nhận HMAC/ngày sinh/số giấy tờ. Trạng thái: DESIGN ACCEPTED (thiết kế MVP) + PENDING PROJECT APPROVAL (dùng dữ liệu cá nhân thật trong vận hành chính thức).

### (d) — Cam kết chất lượng dữ liệu EPC + tỉ lệ dùng portal? [Nhóm A]
1. **Câu hỏi:** Có đưa "dùng portal" thành điều khoản hợp đồng bắt buộc và đặt ngưỡng chất lượng dữ liệu EPC không?
2. **Lựa chọn:** (1) Bắt buộc — hồ sơ chỉ được tính là đã nộp khi nộp qua portal (khóa cứng như module M3 Readiness) + leo thang khi tỉ lệ hồ sơ phải xử lý lại vượt 30% trong 2 tuần liên tiếp (A6 leo thang: đào tạo lại, cảnh báo, xử lý không tuân thủ theo NSRP-0230); (2) Tự nguyện — khuyến khích dùng portal, không bắt buộc; (3) Bắt buộc với EPC, tự nguyện với nhà thầu phụ.
3. **Gợi ý mặc định + lý do:** Lựa chọn (1) — bắt buộc. Số liệu: ở 100 giao dịch/tuần chỉ cần tỉ lệ hồ sơ lỗi ~37% là A10 lại quá tải ngay cả sau công cụ; mô hình hòa vốn 21% đã bỏ ở V1.1; mục tiêu demo: 90% giao dịch qua portal / 90% đúng ngay lần đầu (DEMO PARAMETER). Nếu để tự nguyện thì không có gì bảo đảm đạt 21% vào đúng tuần cao điểm, toàn bộ lợi ích của công cụ đối với A10 trở thành may rủi. (Nguồn: 12-phan-tich-workload.md §6.2 (3), §7.1, §7.2, dòng 451.)
4. **Hệ quả nếu chọn khác gợi ý:** Chọn (2) thì A10 có thể quá tải trở lại ở tuần cao điểm dù đã có công cụ; chọn (3) thì dữ liệu nhà thầu phụ vẫn phải nhập tay qua EPC.
5. **Chặn việc gì nếu chưa quyết:** Hành vi khóa cứng của Portal (từ chối hồ sơ ngoài portal) chưa code được ở GĐ1; lợi ích giảm tải cho A10 (97% → 55%) chưa có cơ sở cam kết.
6. **Anh chốt (OWNER DECISION V1.1, 11/12/2026):** (1) Portal là kênh chính thức của EPC, có phương án dự phòng; mục tiêu demo 90% giao dịch qua portal / 90% đúng ngay lần đầu (DEMO PARAMETER); mô hình hòa vốn 21% đã bỏ. Trạng thái: DESIGN ACCEPTED + DEMO PARAMETER (90%/90%) + PENDING PROJECT APPROVAL (điều khoản hợp đồng EPC).

## NHÓM B — QUYẾT TRONG QUÁ TRÌNH LÀM (ĐỔI BẰNG THAM SỐ, KHÔNG CHẶN MVP)

### Q2 — Bộ tiêu chí tiền kiểm + thang điểm + ngưỡng đạt/không đạt/đạt có điều kiện? [Nhóm B]
1. **Câu hỏi:** Dùng bộ tiêu chí, thang điểm và ngưỡng nào để chấm tiền kiểm HSE và thẻ điểm nhà thầu (kể cả ngưỡng Do Not Use cho phân hệ 11)?
2. **Lựa chọn:** (1) Mẫu 423-01 (10 yếu tố IOGP 510, thang A–D 10/6/3/0, trọng số Cao nhân đôi); (2) Tự xây thang điểm riêng của dự án; (3) Dùng 423-01 làm dự thảo, đối chiếu bản chính thức rồi chỉnh.
3. **Gợi ý mặc định + lý do:** Lựa chọn (3) — dùng mẫu 423-01 làm dự thảo sau khi đối chiếu bản chính thức; ngưỡng: điểm 0 ở bất kỳ mục nào = không đạt; "đạt có điều kiện" kèm HSEIP có deadline (học Shell/TotalEnergies). Lưu ý: mẫu 423-01 trong các file là nguồn thứ cấp, CHƯA đối chiếu bản chính thức. Trọng số 5 thành phần scorecard (30/25/15/15/15 — DEMO PARAMETER) và band điểm minh bạch chốt cùng Q2 (xem mục (b)). (Nguồn: nghiên cứu §6.5 Q2; 01-brs.md §10 Q2; 06-workflow-state-machine.md §3.1, §3.6; 09-kpi-scorecard-canh-bao.md §3.)
4. **Hệ quả nếu chọn khác gợi ý:** Chọn (2) thì phải xây và thử nghiệm thang điểm mới trước khi dùng thật; chọn (1) mà không đối chiếu bản chính thức thì có rủi ro dùng sai mẫu.
5. **Chặn việc gì nếu chưa quyết:** Không chặn code MVP (dùng mẫu 423-01 làm giá trị tham số dự thảo); chặn đưa phân hệ 3 và 11 vào vận hành thật và chặn chấm điểm nhà thầu thật.
6. **Anh chốt (OWNER DECISION V1.1, 11/12/2026):** (3) điều chỉnh — tách thành 5 thành phần (Capability Assessment / Performance Rating / Critical Control Status / Operating Eligibility / Contractual Status); không loại tự động, không khóa hạng; mẫu 423-01 làm dự thảo, đối chiếu bản chính thức. Trạng thái: DESIGN ACCEPTED + PENDING PROJECT APPROVAL (tiêu chí bắt buộc/đối chiếu 423-01).

### Q5 — Có xây mới các quy trình đang thiếu không, và theo thứ tự nào? [Nhóm B]
1. **Câu hỏi:** Xây mới các quy trình đang thiếu theo thứ tự nào (0200V PTW, 0002V Audit & Inspection, NCR/CAPA, bridging document, đánh giá cuối hợp đồng, rút quân)?
2. **Lựa chọn:** (1) Thứ tự đề xuất: (1) 0200V PTW + (2) 0002V Audit & Inspection, (3) NCR/CAPA, (4) bridging document, (5) đánh giá cuối hợp đồng + rút quân; (2) Chỉ xây 0200V + 0002V trước, các quy trình còn lại quyết sau; (3) Không xây mới — dùng quy trình của EPC đã phê duyệt thay thế; (4) Mở rộng danh sách: thêm 0003V (môi trường), 0105V (an toàn hành vi), 0220V (khen thưởng), 0500V (đào), 0820V (hút thuốc/ma túy/rượu) vào thứ tự xây mới.
3. **Gợi ý mặc định + lý do:** Lựa chọn (1) — 0200V và 0002V trước vì phân hệ 5/7 cần ngay khi thi công bắt đầu; NCR/CAPA thứ ba; bridging thứ tư; đánh giá cuối + rút quân cuối vì cần muộn hơn, khi gần hết hợp đồng. (Nguồn: nghiên cứu §6.5 Q5; 01-brs.md §10 Q5; 06-workflow-state-machine.md §3.10, §3.11.)
4. **Hệ quả nếu chọn khác gợi ý:** Chọn (3) thì phân hệ 5/7/8/12 mãi chỉ ở mức theo dõi chỉ số, không kiểm chứng chi tiết được; chọn (4) thì khối lượng xây quy trình tăng thêm 5 tài liệu.
5. **Chặn việc gì nếu chưa quyết:** Không chặn code MVP (FRS ghi rõ mức hoàn thiện tối đa khi chưa có quy trình: chỉ theo dõi chỉ số); chặn hoàn thiện phân hệ 5 (PTW chi tiết), 7 (kế hoạch audit), 8 (NCR/CAPA), 12 (đánh giá cuối + rút quân).
6. **Anh chốt (OWNER DECISION V1.1, 11/12/2026):** Mở rộng + sắp xếp lại — P0 (10 quy trình) trước khi nghiệp vụ tương ứng đi vào vận hành; P1 (7 quy trình) trước giai đoạn liên quan. 0200V và 0002V thuộc P0. Trạng thái: DESIGN ACCEPTED + PENDING PROJECT APPROVAL (từng quy trình trước khi dùng).

### Q6 — Ngưỡng KPI + tần suất audit + phân cấp NCR? [Nhóm B]
1. **Câu hỏi:** Chốt ngưỡng KPI, tần suất audit EPC và phân cấp NCR nào?
2. **Lựa chọn:** (1) Theo đề xuất: kiểm tra theo mẫu hằng tháng + audit (độc lập) hằng quý; phân cấp NCR major/minor/observation theo mức rủi ro; mục tiêu TRIR 0,18 giữ nguyên; KPI dẫn đầu ngưỡng 90% hoàn thành đúng hạn; (2) Tần suất audit khác (ví dụ: hằng tháng cả kiểm tra lẫn audit độc lập, hoặc 6 tháng/lần); (3) Ngưỡng KPI khác (ví dụ: TRIR mục tiêu khác 0,18, KPI dẫn đầu 80% hoặc 95%).
3. **Gợi ý mặc định + lý do:** Lựa chọn (1). Lưu ý: IOGP 423 không quy định tần suất audit bằng số — tần suất này là quyết định dự án, không phải yêu cầu IOGP; TRIR 0,18 chỉ là tham chiếu lịch sử, không phải chuẩn ngành hay điều kiện loại (Q6 đã chốt). Khoảng nhắc trước hạn theo từng loại yêu cầu cũng chốt kèm trong Q6 (02-frs.md PF-05.3: chưa đặt, TO BE CONFIRMED). (Nguồn: nghiên cứu §6.5 Q6; 01-brs.md §10 Q6; 06-workflow-state-machine.md §3.3, §3.10; 09-kpi-scorecard-canh-bao.md.)
4. **Hệ quả nếu chọn khác gợi ý:** Không có số thì dashboard chỉ hiển thị số thô, không biết đỏ hay xanh; thẻ điểm không chấm được; audit quá thưa thì phát hiện muộn, quá dày thì Ban không đủ người.
5. **Chặn việc gì nếu chưa quyết:** Không chặn code MVP (mọi ngưỡng là tham số); chặn hiển thị cảnh báo đỏ/xanh đúng nghĩa và chặn chấm thẻ điểm.
6. **Anh chốt (OWNER DECISION V1.1, 11/12/2026):** Soát xét theo rủi ro; TRIR 0,18 chỉ là tham chiếu lịch sử, không phải chuẩn ngành hay điều kiện loại; KPI hành chính mục tiêu demo 90–95%; kiểm soát trọng yếu phải 100%. Trạng thái: DESIGN ACCEPTED + DEMO PARAMETER (90–95%; TRIR tham chiếu).

### Q7 — Bộ quy tắc sinh mạng tối thiểu (Life-Saving Rules): có làm không, gồm những quy tắc nào? [Nhóm B]
1. **Câu hỏi:** Có xây bộ quy tắc sinh mạng tối thiểu không, gồm những quy tắc nào?
2. **Lựa chọn:** (1) Xây bộ 10–12 quy tắc ngắn theo đề xuất; (2) Không xây — chỉ dùng HSE plan dài + danh mục kỷ luật 0230; (3) Dùng nguyên bộ 12 Life-Saving Rules của Shell/IOGP (dịch ra tiếng Việt) không chỉnh.
3. **Gợi ý mặc định + lý do:** Lựa chọn (1) — bộ Life-Saving Rules của dự án (Q7 đã chốt): 10–12 quy tắc ngắn, dễ nhớ, dựa trên 23 lỗi nghiêm trọng của NSRP-0230 Phụ lục 1 + 12 Life-Saving Rules của Shell/IOGP (làm việc trên cao, nâng hạ, không gian hạn chế, công việc nóng, điện, cô lập năng lượng, đào sâu, lái xe…), dịch ra tiếng Việt, huấn luyện mọi nhà thầu, hậu quả vi phạm rõ ràng (loại khỏi công trường). (Nguồn: nghiên cứu §6.5 Q7; 01-brs.md §10 Q7.)
4. **Hệ quả nếu chọn khác gợi ý:** Chọn (2) thì phân hệ 6 thiếu bộ quy tắc ngắn để huấn luyện và kiểm chứng nhanh — chỉ còn HSE plan dài và danh mục kỷ luật dài, khó nhớ, khó thực thi tại hiện trường.
5. **Chặn việc gì nếu chưa quyết:** Không chặn code MVP (phân hệ 6 xây khung trước); chặn nội dung huấn luyện bắt buộc cho mọi nhà thầu và chặn kiểm chứng nhanh tại hiện trường.
6. **Anh chốt (OWNER DECISION V1.1, 11/12/2026):** (1) Bộ Life-Saving Rules của dự án. Trạng thái: DESIGN ACCEPTED.

### Q8 — Ngôn ngữ của công cụ? [Nhóm B]
1. **Câu hỏi:** Công cụ dùng tiếng Việt, tiếng Anh, hay song ngữ?
2. **Lựa chọn:** (1) Song ngữ Việt–Anh cho các trường dữ liệu chính; (2) Chỉ tiếng Việt; (3) Chỉ tiếng Anh.
3. **Gợi ý mặc định + lý do:** Lựa chọn (1) mở rộng (Q8 đã chốt) — i18n từ MVP, tiếng Việt mặc định, toggle VI/EN cho toàn bộ giao diện vận hành chính; không hiển thị song ngữ trên mọi nút/bảng; nội dung quy trình giữ tiếng Việt như 59 tài liệu hiện tại. EPC quốc tế và nhà thầu phụ Việt Nam dùng hai ngôn ngữ khác nhau. (Nguồn: nghiên cứu §6.5 Q8; 01-brs.md §10 Q8, BR-14.)
4. **Hệ quả nếu chọn khác gợi ý:** Chọn (2) thì EPC quốc tế khó dùng; chọn (3) thì nhà thầu phụ Việt Nam khó dùng. Lưu ý: nếu code MVP chỉ tiếng Việt rồi sau này mới thêm song ngữ thì phải làm lại nhiều — nên chốt trong quá trình làm, trước khi khóa giao diện.
5. **Chặn việc gì nếu chưa quyết:** Không chặn code MVP (thiết kế mặc định xây trường song ngữ); chặn khóa giao diện và chặn nhập liệu thống nhất giữa EPC và nhà thầu phụ.
6. **Anh chốt (OWNER DECISION V1.1, 11/12/2026):** (1) mở rộng — i18n từ MVP, tiếng Việt mặc định, toggle VI/EN cho toàn bộ giao diện vận hành chính; không hiển thị song ngữ trên mọi nút/bảng. Trạng thái: DESIGN ACCEPTED.

### Q10 — BQLDA có cam kết bố trí Security Coordinator trước T1 không? Ngân sách SEC hạch toán vào đâu? [Nhóm B]
1. **Câu hỏi:** BQLDA có cam kết bố trí Security Coordinator (SEC) trước T1 không, và ngân sách SEC hạch toán vào ngân sách HSE hay ngân sách BQLDA chung?
2. **Lựa chọn:** (1) BQLDA cam kết bằng văn bản, ngân sách SEC trong ngân sách HSE (55 tr/tháng × 36 tháng = 1.980 triệu đã đưa vào tổng V4A); (2) BQLDA cam kết bằng văn bản, ngân sách SEC trong ngân sách BQLDA chung (trừ khỏi tổng HSE); (3) Chưa cam kết — SEC do Ban HSSE kiêm nhiệm tạm thời.
3. **Gợi ý mặc định + lý do:** Lựa chọn (1) — ghi vào quyết định phê duyệt định biên, không để miệng; con số 55 tr/tháng là giả định ngân sách (× 36 tháng = 1.980 triệu trong tổng V4A); BQLDA CHƯA cam kết bố trí SEC (PENDING PROJECT APPROVAL — Q10). (Nguồn: 01-brs.md §10 Q10; v4-review §13.2–13.3.)
4. **Hệ quả nếu chọn khác gợi ý:** Chọn (2) thì tổng ngân sách HSE giảm 1,98 tỷ nhưng phải rõ ai chi; chọn (3) thì an ninh không có người quản trị, phân hệ 10 (mảng an ninh) không có người vận hành.
5. **Chặn việc gì nếu chưa quyết:** Không chặn code MVP (vai trò SEC đã có trong RACI); chặn vận hành phân hệ 10 mảng an ninh và chặn ngân sách HSE chốt cuối.
6. **Anh chốt (OWNER DECISION V1.1, 11/12/2026):** (1) làm giả định ngân sách — SEC ngoài biên chế 12 người, 55 tr/tháng là giả định, BQLDA CHƯA cam kết bố trí SEC. Trạng thái: DEMO PARAMETER (giả định ngân sách) + PENDING PROJECT APPROVAL (cam kết bố trí SEC).

### Q11 — Đầu mối phê duyệt SWMS duy nhất là ai? [Nhóm B]
1. **Câu hỏi:** Đầu mối phê duyệt SWMS duy nhất là ai (mâu thuẫn M2: 0250 §8.3 nói nộp cho Area Construction Manager; 0004 §7 nói Chủ đầu tư (IPMT) phê duyệt)?
2. **Lựa chọn:** (1) P-1 — Area Construction Manager (BQLDA) phê duyệt; (2) P-2 — IPMT phê duyệt (đại diện chủ đầu tư); (3) P-3 — Cả hai tuần tự (Area CM rà soát kỹ thuật → IPMT phê duyệt cuối; tham số `Ca_hai_tuan_tu`).
3. **Gợi ý mặc định + lý do:** Phương án mới (Q11 đã chốt) — ở Mode 2 EPC phê duyệt SWMS của mình; chủ đầu tư kiểm tra tuân thủ hợp đồng + tính đầy đủ kiểm soát trọng yếu; công việc đặc biệt có thể yêu cầu Owner hold point / HSE concurrence. (Nguồn: 01-brs.md §10 Q11; 06-workflow-state-machine.md §3.7; nghiên cứu §5.3 M2.)
4. **Hệ quả nếu chọn khác gợi ý:** P-1 nhanh về mặt thi công nhưng IPMT (đầu mối HSE của chủ đầu tư) không giữ quyền phê duyệt cuối; P-2 thì chủ đầu tư giữ quyền cuối nhưng chậm hơn nếu IPMT quá tải; P-3 chặt nhất nhưng chậm nhất và chi tiết phân vai chưa viết trong file 06.
5. **Chặn việc gì nếu chưa quyết:** Không chặn code MVP (thiết kế chạy được với cả ba phương án bằng tham số `SWMS_APPROVER`; tới khi chốt, app hiển thị cờ "đầu mối phê duyệt SWMS — TO BE CONFIRMED" trên mọi màn hình SWMS); chặn phê duyệt SWMS thật — hồ sơ có nguy cơ kẹt giữa hai đầu mối.
6. **Anh chốt (OWNER DECISION V1.1, 11/12/2026):** Phương án mới thay P-1/P-2/P-3 — ở Mode 2 EPC phê duyệt SWMS của mình; chủ đầu tư kiểm tra tuân thủ hợp đồng + tính đầy đủ kiểm soát trọng yếu; công việc đặc biệt có thể yêu cầu Owner hold point / HSE concurrence. Trạng thái: DESIGN ACCEPTED.

### Q12 — Mốc thời gian sự cố 24h của NSRP-0250 §10 là mẫu nào? [Nhóm B]
1. **Câu hỏi:** Mốc 24h trong NSRP-0250 §10 ("mẫu báo cáo điều tra trong vòng 24h") là mẫu nào — thông báo ban đầu hay báo cáo điều tra?
2. **Lựa chọn:** (1) 24h là mẫu báo cáo điều tra (giữ nguyên 0250 §10, mốc 0120 vẫn áp dụng song song); (2) 24h là thông báo ban đầu (thay mốc 4h của 0120 cho một số loại sự cố); (3) Bỏ mốc 24h, lấy NSRP-0120 §6 làm chuẩn duy nhất (thông báo ban đầu 4h / tạm thời 5 ngày / cuối cùng 20 ngày / khắc phục 60 ngày).
3. **Gợi ý mặc định + lý do:** Lựa chọn (3) + phân tầng (Q12 đã chốt) — thông báo ngay; thông báo ban đầu bằng văn bản 4h cho sự cố lớn/tiềm năng cao (DEMO PARAMETER); báo cáo sơ bộ 24h nếu quy trình dự án yêu cầu; 5d/20d/60d theo NSRP-0120 — TO BE CONFIRMED trước khi vận hành. Tài liệu nền nhóm 6 ghi "báo cáo sơ bộ 24h, điều tra chính thức 7–14 ngày" cũng không khớp 0120. (Nguồn: 01-brs.md §10 Q12; nghiên cứu §5.3 M1; 03-dau-viec-ma-tran-chuc-nang.md nhóm 6.)
4. **Hệ quả nếu chọn khác gợi ý:** Chọn (1) hoặc (2) mà không thống nhất thì hệ thống nhắc sai mốc — hoặc nhắc thừa (gây ồn) hoặc nhắc thiếu (quá hạn mới biết).
5. **Chặn việc gì nếu chưa quyết:** Không chặn code MVP (mốc là tham số nhắc/leo thang); chặn vận hành hệ thống nhắc sự cố đúng hạn và chặn báo cáo cho bên cho vay đúng mốc.
6. **Anh chốt (OWNER DECISION V1.1, 11/12/2026):** (3) + phân tầng — thông báo ngay; thông báo ban đầu bằng văn bản 4h cho sự cố lớn/tiềm năng cao (DEMO PARAMETER); báo cáo sơ bộ 24h nếu quy trình dự án yêu cầu; 5d/20d/60d theo NSRP-0120 — TO BE CONFIRMED trước khi vận hành. Trạng thái: DESIGN ACCEPTED + DEMO PARAMETER (4h) + VERIFIED REQUIREMENT (0120) + PENDING PROJECT APPROVAL (xác nhận 0120).

### Q13 — Ranh giới can thiệp của chủ đầu tư khi vi phạm liên quan nhà thầu phụ của EPC? [Nhóm B]
1. **Câu hỏi:** Chủ đầu tư can thiệp tới mức nào khi vi phạm liên quan tới nhà thầu phụ của EPC (mâu thuẫn M10: 0230 §6 nói khi bất đồng về sa thải, Giám đốc dự án của nhà thầu quyết định cuối cùng)?
2. **Lựa chọn:** (1) Ghi rõ bằng văn bản trong hợp đồng EPC + quy trình NCR/CAPA: chủ đầu tư can thiệp tới mức nào, khi nào chuyển cho Giám đốc dự án của nhà thầu quyết cuối cùng; (2) Chủ đầu tư chỉ giám sát, mọi quyết định kỷ luật thuộc về EPC; (3) Chủ đầu tư quyết cuối cùng với mọi vi phạm nghiêm trọng, kể cả nhà thầu phụ.
3. **Gợi ý mặc định + lý do:** Lựa chọn (1) — ghi rõ bằng văn bản trong hợp đồng EPC + quy trình NCR/CAPA (khi xây): chủ đầu tư can thiệp tới mức nào, khi nào chuyển cho Giám đốc dự án của nhà thầu quyết cuối cùng (NSRP-0230 §6). (Nguồn: 01-brs.md §10 Q13; nghiên cứu §5.3 M10, §6.6.)
4. **Hệ quả nếu chọn khác gợi ý:** Chọn (2) thì chủ đầu tư buông — mất kiểm soát với nhà thầu phụ; chọn (3) thì chủ đầu tư can thiệp quá sâu, trái Mode 2 (EPC execution).
5. **Chặn việc gì nếu chưa quyết:** Không chặn code MVP; chặn xử lý vi phạm nhà thầu phụ không bị kẹt giữa hai bên khi vận hành thật.
6. **Anh chốt (OWNER DECISION V1.1, 11/12/2026):** (1) Chủ đầu tư xác minh/yêu cầu khắc phục/dừng việc không an toàn/áp dụng chế tài hợp đồng; EPC quản nhà thầu phụ; kỷ luật lao động thuộc về người sử dụng lao động. Trạng thái: DESIGN ACCEPTED.

### Q14 — Phương án dự phòng khi A10 quá tải kéo dài? [Nhóm B]
1. **Câu hỏi:** Làm gì khi A10 (Hồ sơ & Dữ liệu) quá tải kéo dài?
2. **Lựa chọn:** (1) Theo đề xuất: A10 >100% liên tục sau 3 tháng vận hành → DCC BQLDA hỗ trợ + A9 hỗ trợ; kéo dài thêm >1 tháng → thuê dịch vụ dữ liệu ngoài; (2) Thuê dịch vụ dữ liệu ngoài ngay từ đầu (không chờ quá tải); (3) Không có phương án dự phòng — xử lý khi xảy ra.
3. **Gợi ý mặc định + lý do:** Lựa chọn (1) — nếu A10 >100% liên tục sau 3 tháng vận hành thì DCC BQLDA hỗ trợ + A9 hỗ trợ; nếu kéo dài >1 tháng thì thuê dịch vụ dữ liệu ngoài (vượt trần 12 người — cần anh quyết riêng khi tới lúc đó). (Nguồn: 01-brs.md §10 Q14; v4-review §2.6.)
4. **Hệ quả nếu chọn khác gợi ý:** Chọn (3) thì A10 gãy (128% ở 100 giao dịch/tuần) mà không có phương án đã chuẩn bị trước → hồ sơ tồn đọng, dashboard sai, báo cáo trễ.
5. **Chặn việc gì nếu chưa quyết:** Không chặn code MVP; chặn khả năng ứng phó khi A10 quá tải trong vận hành (ngưỡng kích hoạt dự phòng là tham số `NGƯỠNG_GIAO_DỊCH_MDR_TUẦN`: ≤60 giao dịch/tuần ổn định, kích hoạt khi >100/tuần trong 2 tuần liên tiếp).
6. **Anh chốt (OWNER DECISION V1.1, 11/12/2026):** (1) với trigger sớm hơn — cảnh báo ở 85–90% công suất dự báo; DCC BQLDA hỗ trợ ưu tiên; 3 tháng là mốc đánh giá lại. Trạng thái: DESIGN ACCEPTED.

### Q-KT1 — Chốt mục tiêu RPO ≤24h / RTO ≤4h / khả dụng 99%? [Nhóm B]
1. **Câu hỏi:** Có chốt các mục tiêu vận hành RPO ≤24 giờ / RTO ≤4 giờ / khả dụng 99% không, hay đặt mục tiêu khác?
2. **Lựa chọn:** (1) Chốt RPO ≤24h / RTO ≤4h / khả dụng 99%; (2) Mục tiêu thấp hơn (ví dụ: RPO ≤48h / RTO ≤8h / khả dụng 95%); (3) Mục tiêu cao hơn (ví dụ: RPO ≤4h / RTO ≤1h / khả dụng 99,9%).
3. **Gợi ý mặc định + lý do:** Demo: RPO ≤24h / RTO ≤4h / khả dụng 99% (DEMO PARAMETER); SLA khắt khe hơn cho vận hành thật sẽ đánh giá riêng. Cam kết thật phụ thuộc gói dịch vụ đã chọn sau Q4. Thời gian khôi phục sao lưu (02-frs.md NFR-07) chốt kèm trong mục này. (Nguồn: 04-kien-truc-he-thong.html Q-KT1.)
4. **Hệ quả nếu chọn khác gợi ý:** Chọn (2) thì chi phí thấp hơn nhưng mất dữ liệu nhiều hơn khi sự cố; chọn (3) thì chi phí hạ tầng tăng mạnh.
5. **Chặn việc gì nếu chưa quyết:** Không chặn code MVP (mục tiêu là tham số vận hành); chặn chọn gói dịch vụ sau Q4 và chặn cam kết SLA với Ban.
6. **Anh chốt (OWNER DECISION V1.1, 11/12/2026):** (1) theo tầng — demo RPO ≤24h / RTO ≤4h / khả dụng 99% (DEMO PARAMETER); SLA khắt khe hơn cho vận hành thật sẽ đánh giá riêng. Trạng thái: DEMO PARAMETER (baseline demo) + PENDING PROJECT APPROVAL (SLA thật).

### Q-KT2 — Kênh thông báo + quy tắc gộp thông báo? [Nhóm B]
1. **Câu hỏi:** Thông báo gửi qua kênh nào (email / tin nhắn trong app / cả hai) và gộp theo quy tắc nào?
2. **Lựa chọn:** (1) Trong app + email; gộp theo ngày cho việc không khẩn cấp, báo ngay cho sự cố cấp 2–3, kiểm soát trọng yếu mất hiệu lực, dừng việc; (2) Chỉ trong app; (3) Chỉ email.
3. **Gợi ý mặc định + lý do:** Lựa chọn (1) — trong app + email; gộp theo ngày cho việc không khẩn cấp, báo ngay cho sự cố cấp 2–3, kiểm soát trọng yếu mất hiệu lực, dừng việc. Kênh cụ thể không hard-code vào quy tắc nghiệp vụ (09-kpi-scorecard-canh-bao.md §4). (Nguồn: 04-kien-truc-he-thong.html Q-KT2.)
4. **Hệ quả nếu chọn khác gợi ý:** Chọn (2) thì người không mở app sẽ bỏ lỡ việc khẩn; chọn (3) thì mất kênh nhắc trong lúc làm việc trên hệ thống.
5. **Chặn việc gì nếu chưa quyết:** Không chặn code MVP (kênh là tham số cấu hình); chặn vận hành thông báo/leo thang đúng người đúng lúc.
6. **Anh chốt (OWNER DECISION V1.1, 11/12/2026):** (1) mở rộng — trong app + email; digest hằng ngày cho việc thường; báo ngay + xác nhận đã đọc + leo thang cho việc khẩn; kênh độc lập tại hiện trường theo ERP; retry/chống trùng lặp. Trạng thái: DESIGN ACCEPTED.

### Q-KT3 — Quy tắc giải quyết xung đột đồng bộ offline + 5 thực thể PROPOSED? [Nhóm B]
1. **Câu hỏi:** Duyệt quy tắc giải quyết xung đột khi đồng bộ offline (file 04 §3.4) và bổ sung 5 thực thể PROPOSED (Complaint, Delegation, Notification, DuplicateCase, KpiSnapshot) không?
2. **Lựa chọn:** (1) Duyệt toàn bộ gói đề xuất (quy tắc xung đột + cả 5 thực thể); (2) Duyệt quy tắc xung đột, chỉ bổ sung một phần thực thể (ghi rõ thực thể nào); (3) Không duyệt gói này — offline chỉ xem, không ghi nhận.
3. **Gợi ý mặc định + lý do:** Lựa chọn (1) — giữ các đề xuất trong file 04 §3.4 và file 05 §1. Quy tắc xung đột: (a) bản ghi kiểm tra/NCR/sự cố mới chỉ append, trùng mã thì giữ bản đầu; (b) cập nhật trạng thái cùng một bản ghi thì không ghi đè tự động — server giữ cả hai phiên bản, đánh dấu "xung đột", A10/A6 phân xử bằng tay, ghi vào AuditTrailEntry; (c) tham số/ngưỡng không được đổi offline; (d) lệnh dừng việc tạo offline có hiệu lực ngay tại hiện trường, lệnh gỡ dừng chỉ tạo online bởi A1/A2. Thực thể: Complaint (KPI-L6 khiếu nại), Delegation (ủy quyền), Notification (lịch sử thông báo), DuplicateCase (vụ trùng lặp), KpiSnapshot (tính lại được KPI). Nếu anh không duyệt thực thể nào thì bỏ thực thể đó khỏi schema, không ảnh hưởng 26 thực thể chuẩn. (Nguồn: 04-kien-truc-he-thong.html §3.4, Q-KT3; 05-database-schema-erd.html §1, §1.1.)
4. **Hệ quả nếu chọn khác gợi ý:** Chọn (2) thì KPI-L6, ủy quyền, lịch sử thông báo, vụ trùng lặp hoặc tính lại KPI sẽ không có nơi lưu có cấu trúc; chọn (3) thì hiện trường mất mạng không ghi nhận được gì.
5. **Chặn việc gì nếu chưa quyết:** Không chặn code MVP (bắt đầu với 26 thực thể chuẩn; thực thể PROPOSED thêm sau được); chặn module offline và chặn các tính năng dùng 5 thực thể trên. Lưu ý: trạng thái "Suy giảm" (M4) và quy tắc tiền kiểm hết hạn (M5) nằm trong gói Q-KT3 nhưng được tách ra quyết riêng ở Q-KT5 và Q-KT7.
6. **Anh chốt (OWNER DECISION V1.1, 11/12/2026):** (1) Phê duyệt Complaint, Delegation, Notification, DuplicateCase, KpiSnapshot; bản ghi offline giữ mọi phiên bản xung đột, không tự ghi đè phê duyệt/trạng thái an toàn; lệnh dừng việc tại hiện trường có hiệu lực ngay. Trạng thái: DESIGN ACCEPTED.

### Q-KT5 — Trạng thái "Suy giảm" của kiểm soát trọng yếu + trạng thái PROPOSED của các thực thể khác? [Nhóm B]
1. **Câu hỏi:** Giữ trạng thái CriticalControl "Suy giảm" làm trạng thái riêng hay gộp vào "Hiệu lực" kèm cờ theo dõi? Và có chốt các trạng thái PROPOSED của SIMOPSMeeting, InterfaceItem, Audit, TrainingRecord, Equipment, Demobilization, User (file 06 không định nghĩa) không?
2. **Lựa chọn:** (1) Giữ "Suy giảm" làm trạng thái riêng + giữ các trạng thái PROPOSED trong file 05 §2; (2) Gộp "Suy giảm" vào "Hiệu lực" kèm cờ theo dõi, giữ các trạng thái PROPOSED còn lại; (3) Bỏ trạng thái "Suy giảm" và bỏ các trạng thái PROPOSED (chỉ dùng trạng thái file 06 đã định nghĩa).
3. **Gợi ý mặc định + lý do:** Lựa chọn (1) — giữ các trạng thái PROPOSED trong file 05 §2; chốt cùng Q2/Q6 khi duyệt workflow. 6 trạng thái CC đã chốt (Q-KT5): Chưa xác minh / Có hiệu lực / Suy giảm / Mất hiệu lực / Chờ xác minh lại / Hết hiệu lực (ví dụ CC-03 suy giảm, CC-07 + CC-10 mất hiệu lực). (Nguồn: 05-database-schema-erd.html Q-KT5; 04-kien-truc-he-thong.html §9 M4.)
4. **Hệ quả nếu chọn khác gợi ý:** Chọn (2) thì mất tín hiệu cảnh báo sớm riêng biệt — kiểm soát suy giảm chỉ hiện như "hiệu lực" kèm cờ, dễ bị bỏ qua; chọn (3) thì các thực thể trên không có trạng thái đầy đủ để vận hành.
5. **Chặn việc gì nếu chưa quyết:** Không chặn code MVP (trạng thái là tham số từ vựng); chặn vận hành phân hệ 6 (theo dõi hiệu lực kiểm soát trọng yếu) đúng nghĩa.
6. **Anh chốt (OWNER DECISION V1.1, 11/12/2026):** (1) 6 trạng thái CC: Chưa xác minh / Có hiệu lực / Suy giảm / Mất hiệu lực / Chờ xác minh lại / Hết hiệu lực. Trạng thái: DESIGN ACCEPTED.

### Q-KT7 — Quy tắc tiền kiểm hết hạn khi đang thi công (M5): chặn hay chỉ cảnh báo? [Nhóm B]
1. **Câu hỏi:** Nhà thầu đang thi công mà kết quả tiền kiểm hết hiệu lực (24 tháng — PROPOSED, file 06 §1.1) thì xử lý thế nào — chặn huy động mới + chặn mời thầu tiếp, hay chỉ cảnh báo?
2. **Lựa chọn:** (1) Chặn huy động mới + chặn mời thầu tiếp; không tự động dừng thi công; (2) Chỉ cảnh báo (cờ đỏ trên Passport + Stage-Gate), không chặn gì; (3) Chặn hẳn — dừng thi công cho tới khi đánh giá lại.
3. **Gợi ý mặc định + lý do:** Lựa chọn (1) — chặn huy động mới + chặn mời thầu tiếp; không tự động dừng thi công (vì tiền kiểm hết hạn không đồng nghĩa mất năng lực ngay). Ví dụ mẫu: NTP-27 tiền kiểm "Hết hạn" nhưng hợp đồng vẫn "Đang thi công" (Q-KT7: không tự động đình chỉ) + cờ đỏ; chặn mời thầu mới/huy động mới cho tới khi đánh giá lại. (Nguồn: 05-database-schema-erd.html Q-KT7; 04-kien-truc-he-thong.html §9 M5; 06-workflow-state-machine.md §3.1 chuyển 1.8.)
4. **Hệ quả nếu chọn khác gợi ý:** Chọn (2) thì nhà thầu hết hạn tiền kiểm vẫn được huy động thêm người và mời thầu tiếp; chọn (3) thì dừng cả công việc đang làm tốt chỉ vì giấy tiền kiểm hết hạn.
5. **Chặn việc gì nếu chưa quyết:** Không chặn code MVP (quy tắc là tham số); chặn xử lý trường hợp NTP-27 khi vận hành thật.
6. **Anh chốt (OWNER DECISION V1.1, 11/12/2026):** (1) Tiền kiểm hết hạn → chặn mời thầu mới/huy động mới, yêu cầu đánh giá lại; KHÔNG tự động đình chỉ thi công đang diễn ra; tách ba trường Prequalification Status / Contract Lifecycle / Operating Eligibility. Trạng thái: DESIGN ACCEPTED.

### (a) — Ứng cứu khẩn cấp: tách thành phân hệ riêng hay giữ nguyên như thiết kế? [Nhóm B]
1. **Câu hỏi:** Ứng cứu khẩn cấp có tách thành phân hệ riêng (phân hệ 13) không, hay giữ nguyên như thiết kế (rải vào 3 phân hệ)?
2. **Lựa chọn:** (1) Giữ nguyên như thiết kế: 7.1 kế hoạch ứng phó khẩn cấp + ứng phó tràn đổ → PH10 (Document Control, Legal & Compliance); 7.2 diễn tập theo quý → PH9 (Training, Competency, Manpower & Equipment); 7.3 đội PCCC cơ sở → PH9; 7.4 phối hợp cơ quan chức năng khi có sự cố → PH8 (Incident, NCR, CAPA & Stop Work); (2) Tách thành phân hệ riêng "Ứng cứu khẩn cấp"; (3) Giữ nguyên bây giờ, tách sau khi vận hành.
3. **Gợi ý mặc định + lý do:** Phương án (2) điều chỉnh (đã chốt) — workspace riêng Emergency Readiness Workspace cho A8, dữ liệu chung, không trùng lặp (file 08 màn hình 15). Nội dung ứng cứu đã có chủ sở hữu rõ ràng ở từng phân hệ (A8 sở hữu kế hoạch và diễn tập, A1/A2 phối hợp cơ quan chức năng). (Nguồn: 03-dau-viec-ma-tran-chuc-nang.md nhóm 7 (7.1–7.4); 00-trinh-duyet-tong-the.md mục 4(a).)
4. **Hệ quả nếu chọn khác gợi ý:** Chọn (2) thì thêm 1 phân hệ (12 → 13), nội dung 7.1–7.4 phải chuyển khỏi PH8/PH9/PH10 và viết lại FRS/RACI/ERD liên quan.
5. **Chặn việc gì nếu chưa quyết:** Không chặn code MVP (nội dung đã có chủ ở 3 phân hệ); chặn khóa cấu trúc 12 phân hệ và chặn giao diện điều hướng cuối.
6. **Anh chốt (OWNER DECISION V1.1, 11/12/2026):** (2) Workspace riêng Emergency Readiness Workspace cho A8, dữ liệu chung, không trùng lặp (file 08 màn hình 15). Trạng thái: DESIGN ACCEPTED.

### (b) — Công thức nội suy chi tiết từng thành phần scorecard? [Nhóm B]
1. **Câu hỏi:** Chấm điểm từng thành phần scorecard (Lagging, Leading, Assurance, Compliance, Training) bằng công thức nội suy nào?
2. **Lựa chọn:** (1) Nội suy tuyến tính theo mốc ví dụ trong file 09 §3.3 (áp cho cả 5 thành phần); (2) Bậc thang (band điểm) thay vì nội suy liên tục; (3) Chốt cùng Q2 sau khi có trọng số.
3. **Gợi ý mặc định + lý do:** Lựa chọn (1) làm khung dự thảo — ví dụ thành phần Lagging: TRIR = 0 → 100 điểm; TRIR = ngưỡng mục tiêu → 70 điểm; TRIR = 2 × ngưỡng → 40 điểm; TRIR ≥ 3 × ngưỡng → 0 điểm. **Lưu ý: đây chỉ là ví dụ dự thảo trong file 09 §3.3 — công thức nội suy chi tiết từng thành phần là TO BE CONFIRMED, chưa chốt.** Khung V1.1: 5 thành phần tách biệt (Capability Assessment / Performance Rating / Critical Control Status / Operating Eligibility / Contractual Status) + trọng số demo 30/25/15/15/15 + band điểm minh bạch; G-1/G-2/G-3 đã xóa ở V1.1; không 100 điểm khi thiếu dữ liệu (N/A). (Nguồn: 09-kpi-scorecard-canh-bao.md §3.3; 00-trinh-duyet-tong-the.md mục 4(b).)
4. **Hệ quả nếu chọn khác gợi ý:** Chọn (2) thì hạng nhà thầu nhảy bậc thay vì trơn — dễ hiểu hơn nhưng kém nhạy với thay đổi nhỏ; chọn (3) thì công thức lùi tới khi Q2 chốt.
5. **Chặn việc gì nếu chưa quyết:** Không chặn code MVP (công thức là tham số); chặn chấm điểm và xếp hạng nhà thầu thật.
6. **Anh chốt (OWNER DECISION V1.1, 11/12/2026):** (2) Band điểm minh bạch thay nội suy liên tục; trọng số 30/25/15/15/15 (DEMO PARAMETER); không 100 điểm khi thiếu dữ liệu (N/A). Trạng thái: DESIGN ACCEPTED + DEMO PARAMETER (trọng số demo) + PENDING PROJECT APPROVAL (xác nhận trước khi dùng thật).

### (e) — Xử lý 8 mâu thuẫn nguồn M1–M8? [Nhóm B]
1. **Câu hỏi:** Xử lý 8 mâu thuẫn/lỗi thời trong nguồn (M1–M8) thế nào trước khi dùng làm căn cứ vận hành?
2. **Lựa chọn:** (1) Cập nhật toàn bộ viện dẫn pháp luật theo văn bản hiện hành trước khi dùng làm căn cứ; các mâu thuẫn nội dung thống nhất theo quyết định riêng (M1→Q12, M2→Q11, M8→Q6, M10→Q13); (2) Giữ nguyên viện dẫn cũ, chỉ ghi chú TO BE CONFIRMED và không dùng làm căn cứ chặn/phạt; (3) Cập nhật từng mục khi chạm tới trong quá trình làm, không cập nhật một lượt.
3. **Gợi ý mặc định + lý do:** Lựa chọn (1) — cập nhật theo văn bản hiện hành: M3 Thông tư 37/2005 trong 0210 → Nghị định 44/2016 + Nghị định 140/2018 (thẻ an toàn lao động hiệu lực 2 năm, không phải 5 năm); M4 Bộ luật Lao động 2012 trong 0990 → Bộ luật Lao động 2019 (đặc biệt 0990-4 về bồi thường); M5 IFC Performance Standards 2006 trong 0980 → IFC PS 2012 + pháp luật Việt Nam hiện hành; M6 TTLT 12/2012 trong 0120 → kiểm tra hiệu lực hiện hành. M1 (mốc 24h) quyết ở Q12; M2 (đầu mối SWMS) quyết ở Q11; M8 (mục tiêu TRIR <0,18 không có chuẩn ngành đối chiếu) quyết ở Q6 — giữ làm mục tiêu dự án, không trình bày như chuẩn ngành. Riêng M7 đã chốt: yêu cầu tiếng Anh theo từng vị trí/nhiệm vụ/giao diện/rủi ro, không áp mặc định cho mọi HSE nhà thầu phụ. (Nguồn: nghiên cứu §5.3 M1–M8; 02-frs.md FR-10.3.)
4. **Hệ quả nếu chọn khác gợi ý:** Chọn (2) thì mọi viện dẫn TO BE CONFIRMED không được dùng làm căn cứ chặn/phạt nhà thầu (02-frs.md FR-10.3) — công cụ thiếu căn cứ pháp lý ở nhiều chỗ; chọn (3) thì có nguy cơ dùng nhầm viện dẫn cũ trước khi kịp cập nhật.
5. **Chặn việc gì nếu chưa quyết:** Không chặn code MVP (Requirement Register ghi trạng thái TO BE CONFIRMED từng viện dẫn); chặn dùng các viện dẫn này làm căn cứ chặn/phạt chính thức.
6. **Anh chốt (OWNER DECISION V1.1, 11/12/2026):** (1) Rà soát M1–M10; cập nhật viện dẫn theo văn bản hiện hành; M7: yêu cầu tiếng Anh theo từng vị trí/nhiệm vụ/giao diện/rủi ro, không áp mặc định cho mọi HSE nhà thầu phụ. Trạng thái: DESIGN ACCEPTED + VERIFIED REQUIREMENT (kiểm chứng văn bản) + PENDING PROJECT APPROVAL (không chế tài trên viện dẫn chưa kiểm chứng).

### X1 — Nhà thầu phụ xem dữ liệu qua EPC hay có tài khoản portal riêng? [Nhóm B]
1. **Câu hỏi:** Nhà thầu phụ xem dữ liệu của mình qua EPC hay được cấp tài khoản portal riêng?
2. **Lựa chọn:** (1) Chỉ xem qua EPC (nhà thầu phụ không có tài khoản riêng); (2) Cấp tài khoản portal riêng cho nhà thầu phụ, chỉ thấy dữ liệu của mình; (3) Theo từng hợp đồng quy định.
3. **Gợi ý mặc định + lý do:** **CHƯA CÓ GỢI Ý** — file FRS chỉ nêu "nhà thầu phụ chỉ thấy dữ liệu của mình qua EPC (trừ khi hợp đồng quy định khác — TO BE CONFIRMED)", không gợi ý phương án nào. (Trong các file thiết kế cũ chưa có gợi ý sẵn — owner đã quyết trực tiếp, xem dòng Anh chốt V1.1 dưới đây.) (Nguồn: 02-frs.md PF-02.2.)
4. **Hệ quả nếu chọn khác gợi ý:** Chọn (2) thì tăng số tài khoản và gánh quản trị truy cập; chọn (1) thì nhà thầu phụ phụ thuộc hoàn toàn vào EPC để thấy dữ liệu của mình.
5. **Chặn việc gì nếu chưa quyết:** Không chặn code MVP (phân quyền là tham số); chặn thiết kế luồng đăng nhập và phân quyền chi tiết của Contractor Portal.
6. **Anh chốt (OWNER DECISION V1.1, 11/12/2026):** (2) Cấp tài khoản nhà thầu phụ riêng theo nhu cầu/phạm vi. Trạng thái: DESIGN ACCEPTED.

### X2 — PSSR chưa đạt thì có cho khởi động không? [Nhóm B]
1. **Câu hỏi:** Gói thầu PSSR chưa đạt thì hệ thống có cho khởi động không?
2. **Lựa chọn:** (1) Chặn cứng — không cho khởi động khi PSSR chưa đạt; (2) Cảnh báo + cần A1 phê duyệt bằng văn bản mới được khởi động; (3) Chỉ theo dõi, không chặn.
3. **Gợi ý mặc định + lý do:** **CHƯA CÓ GỢI Ý** — file FRS chỉ nêu "không cho khởi động khi PSSR chưa đạt — theo quyết định dự án, TO BE CONFIRMED", không gợi ý phương án nào. (Trong các file thiết kế cũ chưa có gợi ý sẵn — owner đã quyết trực tiếp, xem dòng Anh chốt V1.1 dưới đây.) (Nguồn: 02-frs.md FR-6.5; GĐ3 PSSR cao điểm.)
4. **Hệ quả nếu chọn khác gợi ý:** Chọn (1) thì an toàn nhất nhưng có thể chậm tiến độ khởi động; chọn (3) thì PSSR mất tác dụng chặn.
5. **Chặn việc gì nếu chưa quyết:** Không chặn code MVP (quy tắc là tham số, GĐ3 mới dùng tới); chặn vận hành PSSR ở giai đoạn chạy thử/vận hành.
6. **Anh chốt (OWNER DECISION V1.1, 11/12/2026):** (1) Chặn cứng PSSR — không cho khởi động khi PSSR chưa đạt, không ngoại lệ với phát hiện trọng yếu. Trạng thái: DESIGN ACCEPTED.

### X3 — Thiết bị chưa đăng ký hoặc quá hạn kiểm tra thì chặn ở mức nào? [Nhóm B]
1. **Câu hỏi:** Thiết bị chưa đăng ký hoặc quá hạn kiểm tra thì chặn sử dụng ở mức nào?
2. **Lựa chọn:** (1) Chặn cứng — thiết bị quá hạn kiểm tra không được dùng; (2) Cảnh báo + cần giám sát phê duyệt mới được dùng; (3) Chỉ báo đỏ trong sổ đăng ký, không chặn.
3. **Gợi ý mặc định + lý do:** **CHƯA CÓ GỢI Ý** — file FRS chỉ nêu "thiết bị chưa đăng ký hoặc quá hạn kiểm tra thì báo và không được dùng (theo quyết định dự án — TO BE CONFIRMED mức chặn)", không gợi ý mức chặn nào. (Trong các file thiết kế cũ chưa có gợi ý sẵn — owner đã quyết trực tiếp, xem dòng Anh chốt V1.1 dưới đây.) (Nguồn: 02-frs.md FR-9.8; NSRP-0250 §13.)
4. **Hệ quả nếu chọn khác gợi ý:** Chọn (1) thì an toàn nhất nhưng có thể thiếu thiết bị thi công; chọn (3) thì thiết bị quá hạn vẫn vào công trường.
5. **Chặn việc gì nếu chưa quyết:** Không chặn code MVP (mức chặn là tham số); chặn vận hành sổ đăng ký thiết bị đúng nghĩa.
6. **Anh chốt (OWNER DECISION V1.1, 11/12/2026):** (1) Chặn cứng thiết bị — thiết bị quá hạn kiểm tra bắt buộc không được dùng; giám sát không được ngoại lệ kiểm tra bắt buộc. Trạng thái: DESIGN ACCEPTED.

## NHÓM C — QUYẾT KHI CÓ DỮ LIỆU THẬT / KHI DỰ ÁN CHẠY (CHƯA CẦN QUYẾT BÂY GIỜ)

### (c) — Biện pháp cho nhóm hiện trường B1/B2/B3 vẫn ~94% sau công cụ? [Nhóm C]
1. **Câu hỏi:** Dùng biện pháp nào cho nhóm hiện trường B1/B2/B3 vẫn quá tải sau công cụ (95,25 → 90,25 giờ/tuần trên năng lực 96 giờ, ~99% → ~94%; stress test 1 người nghỉ 148,8% → 141,0%, 1 nghỉ + 1 xử sự cố 297,7% → 282,0%)?
2. **Lựa chọn:** (1) Khung tư vấn giám sát dự phòng ký sẵn (ngân sách 300 triệu KHÔNG được phê duyệt — PENDING PROJECT APPROVAL; kích hoạt khi dự báo thiếu người); (2) Giảm phạm vi kiểm chứng (tập trung việc rủi ro cao, giảm tần suất tuần tra thường xuyên); (3) Chấp nhận rủi ro có ghi nhận (vận hành ở ~94–96%, ghi rõ vào hồ sơ trình lãnh đạo); (4) Kết hợp (1) + (2).
3. **Gợi ý mặc định + lý do:** Lựa chọn (1) — khung tư vấn giám sát dự phòng ký sẵn. Đây là biện pháp duy nhất tạo thêm **người** thật; công cụ chỉ báo xung đột sớm hơn (interface register gắn cờ trùng lịch), không tạo thêm người chứng kiến. Cần quyết riêng kèm theo: khung ký với ai, giá kích hoạt thực tế (300 triệu là ASSUMPTION), điều kiện đào tạo chéo B1↔B2 (LNG ↔ điện cao thế) từ GĐ1 để backup nội bộ vận hành được (B2 chỉ thay được B1 nếu đã đào tạo chéo). **Không dùng công cụ làm biện pháp** — không trình bày "đã có Contractor Command Center" như câu trả lời cho thiếu người hiện trường trong bất kỳ hồ sơ trình lãnh đạo nào. (Nguồn: 12-phan-tich-workload.md §6.2; v4-review §3.3, §7.1, §8.2, §10.2.)
4. **Hệ quả nếu chọn khác gợi ý:** Chọn (2) thì giảm được tải nhưng tăng rủi ro bỏ sót kiểm chứng; chọn (3) thì vận hành sát trần, mọi phát sinh phải lấy từ nguồn khác.
5. **Chặn việc gì nếu chưa quyết:** Không chặn code MVP và không chặn vận hành thường ngày; chặn cam kết với lãnh đạo rằng quá tải hiện trường đã có lời giải — và cần chốt trước GĐ2 cao điểm (khi nhu cầu kiểm chứng chạm trần).
6. **Anh chốt (OWNER DECISION V1.1, 11/12/2026):** (4) với giới hạn — tư vấn dự phòng + đào tạo chéo + lên lịch theo rủi ro + cắt kiểm tra trùng lặp; kích hoạt khi dự báo thiếu người; ngân sách 300 triệu KHÔNG được phê duyệt. Trạng thái: DESIGN ACCEPTED + PENDING PROJECT APPROVAL (ngân sách 300 triệu).

### X4 — Cảng LNG có thuộc phạm vi ISPS không? [Nhóm C]
1. **Câu hỏi:** Cảng LNG có thuộc phạm vi Bộ luật Quốc tế về an ninh tàu và cơ sở cảng (ISPS) không?
2. **Lựa chọn:** (1) Thuộc ISPS — giữ nội dung an ninh cảng / giao diện ISPS (đầu việc 11.2); (2) Không thuộc — bỏ đầu việc 11.2 khỏi thiết kế; (3) Xác nhận với cảng vụ / cơ quan chức năng trước rồi quyết.
3. **Gợi ý mặc định + lý do:** **CHƯA CÓ GỢI Ý** — các file chỉ ghi TO BE CONFIRMED, cần xác nhận với cảng vụ. (Trong các file thiết kế cũ chưa có gợi ý sẵn — owner đã quyết trực tiếp, xem dòng Anh chốt V1.1 dưới đây.) (Nguồn: 01-brs.md M9; 02-frs.md FR-10.5; 03-dau-viec-ma-tran-chuc-nang.md đầu việc 11.2.)
4. **Hệ quả nếu chọn khác gợi ý:** Chọn (1) sai thì thêm nội dung an ninh cảng không cần thiết; chọn (2) sai thì thiếu nghĩa vụ an ninh cảng khi vận hành.
5. **Chặn việc gì nếu chưa quyết:** Không chặn gì ở MVP (đầu việc 11.2 ghi TO BE CONFIRMED, chưa xây nội dung); chặn hoàn thiện phân hệ 10 mảng an ninh cảng khi dự án chạy.
6. **Anh chốt (OWNER DECISION V1.1, 11/12/2026):** (3) Giữ sẵn cấu trúc ISPS-ready, xác nhận phạm vi với cảng vụ trước. Trạng thái: PENDING PROJECT APPROVAL (xác nhận ISPS) + DESIGN ACCEPTED (giữ sẵn cấu trúc).

### X5 — Đội PCCC cơ sở: đội kiêm nhiệm 25 người hay đội chuyên ngành? [Nhóm C]
1. **Câu hỏi:** Đội PCCC cơ sở duy trì theo diện nào — đội kiêm nhiệm tối thiểu 25 thành viên hay đội chuyên ngành?
2. **Lựa chọn:** (1) Đội cơ sở 25 thành viên kiêm nhiệm (Nghị định 105/2025 Điều 20); (2) Đội chuyên ngành (cần xác nhận diện áp dụng); (3) Xác nhận với cơ quan PCCC trước rồi quyết.
3. **Gợi ý mặc định + lý do:** **CHƯA CÓ GỢI Ý** — file chỉ ghi TO BE CONFIRMED diện đội chuyên ngành, chưa có gợi ý chọn diện nào. (Trong các file thiết kế cũ chưa có gợi ý sẵn — owner đã quyết trực tiếp, xem dòng Anh chốt V1.1 dưới đây.) (Nguồn: 03-dau-viec-ma-tran-chuc-nang.md đầu việc 7.3.)
4. **Hệ quả nếu chọn khác gợi ý:** Chọn (1) sai diện thì không đủ lực lượng chữa cháy chuyên ngành cho kho LNG; chọn (2) thì chi phí nhân sự và huấn luyện cao hơn.
5. **Chặn việc gì nếu chưa quyết:** Không chặn gì ở MVP; chặn bố trí lực lượng PCCC và thỏa thuận chuyển viện khi dự án chạy.
6. **Anh chốt (OWNER DECISION V1.1, 11/12/2026):** (3) Xác định diện đội theo luật/loại công trình/giai đoạn/kế hoạch PCCC/ý kiến cơ quan chức năng; hệ thống hỗ trợ cả hai diện + EPC + thuê ngoài. Trạng thái: PENDING PROJECT APPROVAL (xác định diện đội) + DESIGN ACCEPTED (hỗ trợ đa diện).

### X6 — Tổng baseline A6: giữ 27 giờ hay sửa thành 24 giờ? [Nhóm C]
1. **Câu hỏi:** Tổng giờ baseline của A6 lấy 27 giờ (theo v4-review) hay 24 giờ (cộng các dòng liệt kê chỉ được 24 giờ — chênh 3 giờ chưa giải thích được)?
2. **Lựa chọn:** (1) Giữ 27 giờ làm baseline; (2) Sửa thành 24 giờ (A6 sau công cụ còn 19 giờ → 59%).
3. **Gợi ý mặc định + lý do:** Báo cáo cả hai baseline 24h và 27h (X6 đã chốt): 24h = công việc đã liệt kê, 3h chưa giải thích trình bày riêng là dự phòng/chưa phân bổ; 27h = baseline kiểm thử ứng suất thận trọng. (Nguồn: 12-phan-tich-workload.md G10.)
4. **Hệ quả nếu chọn khác gợi ý:** Chọn (2) thì A6 sau công cụ còn 19 giờ (59%) thay vì 22 giờ (69%) — kết luận "A6 hết quá tải" vẫn đúng, chỉ khác mức dư.
5. **Chặn việc gì nếu chưa quyết:** Không chặn gì; chỉ cần xác minh lại với v4-review khi có số liệu thật.
6. **Anh chốt (OWNER DECISION V1.1, 11/12/2026):** Báo cáo cả hai baseline 24h và 27h: 24h = công việc đã liệt kê, 3h chưa giải thích trình bày riêng là dự phòng/chưa phân bổ; 27h = baseline kiểm thử ứng suất thận trọng. Trạng thái: DESIGN ACCEPTED.

---

## BẢNG TỔNG HỢP — ANH GHI LỰA CHỌN VÀO CỘT "ANH CHỐT"

| Mã | Nhóm | Gợi ý mặc định | Anh chốt |
|---|---|---|---|
| Q1 | A | (2) Mode 2 EPC + Mode 1 bảo trì nhỏ + Mode 3 mua hàng | (2) điều chỉnh — Mode 2 mặc định; Mode 1 khi HSE-MS chủ đầu tư; Mode 3 khi đủ điều kiện; nhiều Mode trong một hợp đồng · DESIGN ACCEPTED |
| Q3 | A | (1) P-A: A2 thường, A1 có điều kiện + Do Not Use | P-A sửa đổi — A2 thường; A1 có điều kiện (mục không trọng yếu); NCR_CLOSER A6_thuong_A1_Major; Do Not Use do cấp thẩm quyền hợp đồng/GĐDA quyết · DESIGN ACCEPTED |
| Q4 | A | (1) Database động ngay từ MVP, phương án A | (1) Vercel + PostgreSQL, ưu tiên Supabase; demo/ops tách biệt · DESIGN ACCEPTED |
| Q9 | A | (1) V4A | (1) V4A baseline 12 người; SEC ngoài biên chế, BQLDA chưa cam kết · DESIGN ACCEPTED + PENDING PROJECT APPROVAL (SEC) |
| Q-KT4 | A | (1) Không nghiên cứu SaaS thêm | (1) Giữ tự xây, không nghiên cứu SaaS thêm · DESIGN ACCEPTED |
| Q-KT6 | A | (1) Chỉ lưu hash + log truy cập | Phương án mới — HMAC có khóa bí mật ở backend (Worker.national_id_hmac); không lưu số gốc · DESIGN ACCEPTED + PENDING PROJECT APPROVAL (dữ liệu thật) |
| (d) | A | (1) Portal bắt buộc + leo thang khi lỗi >30%/2 tuần | (1) Portal là kênh chính thức EPC; demo 90% qua portal / 90% đúng ngay lần đầu; bỏ mô hình 21% · DESIGN ACCEPTED + DEMO PARAMETER + PENDING PROJECT APPROVAL (điều khoản EPC) |
| Q2 | B | (3) Mẫu 423-01 làm dự thảo, đối chiếu bản chính thức | (3) điều chỉnh — 5 thành phần tách biệt; không loại tự động, không khóa hạng · DESIGN ACCEPTED + PENDING PROJECT APPROVAL (tiêu chí bắt buộc/423-01) |
| Q5 | B | (1) 0200V + 0002V trước, rồi NCR/CAPA, bridging, đánh giá cuối + rút quân | P0 (10 quy trình) trước khi nghiệp vụ tương ứng vận hành; P1 (7 quy trình) trước giai đoạn liên quan · DESIGN ACCEPTED + PENDING PROJECT APPROVAL (từng quy trình) |
| Q6 | B | (1) Kiểm tra hằng tháng + audit hằng quý; NCR major/minor/observation; TRIR 0,18; KPI dẫn đầu 90% | Soát xét theo rủi ro; TRIR 0,18 chỉ là tham chiếu lịch sử; KPI hành chính demo 90–95%; CC phải 100% · DESIGN ACCEPTED + DEMO PARAMETER |
| Q7 | B | (1) Xây bộ 10–12 Life-Saving Rules | (1) Bộ Life-Saving Rules của dự án · DESIGN ACCEPTED |
| Q8 | B | (1) Song ngữ Việt–Anh (trường dữ liệu chính) | (1) mở rộng — i18n từ MVP, tiếng Việt mặc định, toggle VI/EN toàn giao diện vận hành chính · DESIGN ACCEPTED |
| Q10 | B | (1) BQLDA cam kết bằng văn bản, ngân sách SEC trong ngân sách HSE | (1) giả định ngân sách — SEC 55 tr/tháng là giả định, BQLDA chưa cam kết · DEMO PARAMETER + PENDING PROJECT APPROVAL (cam kết SEC) |
| Q11 | B | CHƯA CÓ GỢI Ý (chọn P-1 / P-2 / P-3) | Phương án mới — Mode 2 EPC phê duyệt SWMS; chủ đầu tư kiểm tra tuân thủ + kiểm soát trọng yếu · DESIGN ACCEPTED |
| Q12 | B | (3) Lấy 0120 (4h/5d/20d/60d) làm chuẩn duy nhất | (3) + phân tầng — báo ngay; 4h văn bản ban đầu (sự cố lớn); 24h sơ bộ nếu quy trình yêu cầu; 5d/20d/60d theo 0120 · DESIGN ACCEPTED + DEMO PARAMETER (4h) + VERIFIED REQUIREMENT (0120) + PENDING PROJECT APPROVAL (xác nhận 0120) |
| Q13 | B | (1) Ghi rõ bằng văn bản trong hợp đồng EPC + NCR/CAPA | (1) Chủ đầu tư xác minh/yêu cầu khắc phục/dừng việc/chế tài hợp đồng; EPC quản thầu phụ; kỷ luật thuộc người sử dụng lao động · DESIGN ACCEPTED |
| Q14 | B | (1) A10 >100% sau 3 tháng → DCC BQLDA + A9; kéo dài >1 tháng → thuê ngoài | (1) trigger sớm — cảnh báo ở 85–90% công suất dự báo; DCC BQLDA hỗ trợ ưu tiên · DESIGN ACCEPTED |
| Q-KT1 | B | (1) RPO ≤24h / RTO ≤4h / khả dụng 99% | (1) theo tầng — demo RPO ≤24h / RTO ≤4h / 99%; SLA thật đánh giá riêng · DEMO PARAMETER + PENDING PROJECT APPROVAL (SLA thật) |
| Q-KT2 | B | (1) Trong app + email; gộp ngày việc thường, báo ngay việc khẩn | (1) mở rộng — trong app + email; digest ngày việc thường; báo ngay + xác nhận + leo thang việc khẩn · DESIGN ACCEPTED |
| Q-KT3 | B | (1) Duyệt toàn bộ gói (quy tắc xung đột + cả 5 thực thể) | (1) Duyệt toàn bộ gói (quy tắc xung đột + 5 thực thể) · DESIGN ACCEPTED |
| Q-KT5 | B | (1) Giữ "Suy giảm" riêng + giữ trạng thái PROPOSED | (1) 6 trạng thái CC · DESIGN ACCEPTED |
| Q-KT7 | B | (1) Chặn huy động mới + chặn mời thầu tiếp, không dừng thi công | (1) Chặn huy động mới + chặn mời thầu tiếp, không dừng thi công; tách 3 trường · DESIGN ACCEPTED |
| (a) | B | (1) Giữ nguyên ứng cứu rải vào PH8/PH9/PH10 | (2) ERW riêng cho A8, dữ liệu chung, không trùng lặp · DESIGN ACCEPTED |
| (b) | B | (1) Nội suy tuyến tính theo mốc ví dụ file 09 §3.3 (dự thảo) | (2) Band điểm minh bạch; trọng số 30/25/15/15/15; không 100 điểm khi thiếu dữ liệu · DESIGN ACCEPTED + DEMO PARAMETER + PENDING PROJECT APPROVAL (xác nhận trước khi dùng thật) |
| (e) | B | (1) Cập nhật toàn bộ viện dẫn theo văn bản hiện hành | (1) Cập nhật viện dẫn theo văn bản hiện hành; M7: tiếng Anh theo vị trí/nhiệm vụ/giao diện/rủi ro · DESIGN ACCEPTED + VERIFIED REQUIREMENT + PENDING PROJECT APPROVAL (không chế tài trên viện dẫn chưa kiểm chứng) |
| X1 | B | CHƯA CÓ GỢI Ý | (2) Tài khoản thầu phụ riêng theo nhu cầu/phạm vi · DESIGN ACCEPTED |
| X2 | B | CHƯA CÓ GỢI Ý | (1) Chặn cứng PSSR, không ngoại lệ với phát hiện trọng yếu · DESIGN ACCEPTED |
| X3 | B | CHƯA CÓ GỢI Ý | (1) Chặn cứng thiết bị quá hạn kiểm tra bắt buộc · DESIGN ACCEPTED |
| (c) | C | (1) Khung tư vấn giám sát dự phòng ký sẵn | (4) với giới hạn — tư vấn dự phòng + đào tạo chéo + lịch theo rủi ro + cắt kiểm tra trùng lặp; 300 triệu KHÔNG duyệt · DESIGN ACCEPTED + PENDING PROJECT APPROVAL (ngân sách 300 triệu) |
| X4 | C | CHƯA CÓ GỢI Ý | (3) Giữ sẵn cấu trúc ISPS-ready, xác nhận với cảng vụ trước · PENDING PROJECT APPROVAL (xác nhận ISPS) + DESIGN ACCEPTED (giữ sẵn cấu trúc) |
| X5 | C | CHƯA CÓ GỢI Ý | (3) Xác định diện đội theo luật/loại công trình/giai đoạn/kế hoạch PCCC/ý kiến cơ quan chức năng · PENDING PROJECT APPROVAL (diện đội) + DESIGN ACCEPTED (hỗ trợ đa diện) |
| X6 | C | (1) Giữ 27 giờ làm baseline A6 | Báo cáo cả 24h và 27h (24h = công việc đã liệt kê, 3h chưa giải thích riêng; 27h = baseline ứng suất) · DESIGN ACCEPTED |

**Tổng: 32 quyết định — Nhóm A: 7 · Nhóm B: 21 · Nhóm C: 4 — tất cả đã có giá trị thật theo OWNER DECISION V1.1 (11/12/2026). Không còn quyết định nào CHỜ ANH CHỐT.** Điểm còn mở thật: xác nhận dự án (SEC/Q10, ISPS/X4, diện đội PCCC/X5, SLA thật/Q-KT1, 300 triệu/(c), 0120/Q12, 423-01/Q2, tiêu chí bắt buộc/Q2, P0 từng quy trình/Q5, dữ liệu cá nhân thật/Q-KT6, điều khoản EPC/(d), trọng số demo/(b), viện dẫn chưa kiểm chứng/(e)) — xem từng mục.

**Nguồn đối chiếu:** 00-trinh-duyet-tong-the.md (Q1–Q14 đủ 14, Q-KT1–Q-KT7 đủ 7, mục a–f); quan-ly-nha-thau-nghien-cuu.md §6.5 (Q1–Q8 gốc) và §5.3 (M1–M8); 01-brs.md §10; 02-frs.md (PF-02.2, PF-05.3, FR-6.5, FR-9.8, FR-10.3, FR-10.5, FR-11.3, NFR-07); 03-dau-viec-ma-tran-chuc-nang.md (nhóm 7, đầu việc 11.2, 7.3); 04-kien-truc-he-thong.html (§3.4, §7.3, §9 M4/M5, Q-KT1–Q-KT4); 05-database-schema-erd.html (§1, §1.1, Q-KT5–Q-KT7, RC-15); 06-workflow-state-machine.md (§1.4, §3.1–§3.3, §3.7, §3.10–§3.11); 07-raci-role-permission-matrix.md (§4); 09-kpi-scorecard-canh-bao.md (§3.3, §4); 12-phan-tich-workload.md (§6.2, §7.1–§7.2, G9–G10).
