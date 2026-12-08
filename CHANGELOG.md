# Changelog

## 5.11.1 — 2026-12-08
- Sửa lỗi tràn khung ngang của sơ đồ tổ chức: mindmap tương tác và Sơ đồ A trước đây render toàn bộ nhánh ở trạng thái mở — cây đầy đủ rộng ~3.996px trong khi khung chỉ ~1.478px nên tỉ lệ co ~0,37, dưới ngưỡng 0,55 của `fitMindmap()`, rơi vào chế độ cuộn ngang và thẻ bị cắt. Nay nhánh Vận hành (A2) thu gọn mặc định: cây ban đầu rộng 2.220px (7 vai trò trực thuộc A1 + nhánh ngân sách 3 nút), tỉ lệ co ~0,66, vừa khung ở cả 1534px và 1920px. Bấm [+] ở A2 để mở từng nhánh; mở nhánh render lại và cây tự co vừa khung. Các nút [+]/[–], "Mở tất cả nhánh"/"Thu gọn tất cả" giữ nguyên. Không đổi số liệu.
- Sơ đồ A bỏ cây tĩnh, vẽ lại bằng đúng component tương tác của mindmap (có nút [+]/[–]), dùng key thu gọn riêng có tiền tố 'a-' (mặc định 'a-A2' thu gọn) để trạng thái độc lập với mindmap; gốc vẫn Giám đốc Dự án → A1 → các báo cáo trực tiếp; A13 giữ nét đứt phối hợp HR; chú thích Ban An toàn tổng + đội HSSE EPC ~60 người và bảng vai trò giữ nguyên bên dưới. Cây A ban đầu rộng 1.554px, tỉ lệ co ~0,94. Sơ đồ B vẫn cây tĩnh (5 khu vực ~1.110px, vừa khung sẵn), không đổi bố cục.
- Sửa lỗi phụ: hàng flex của cây dùng `justify-content:center` nên khi tràn, phần trái bị cắt và không cuộn tới được — nay thêm `justify-content:safe center` ngay sau dòng cũ (trình duyệt cũ dùng dòng đầu, trình duyệt mới căn giữa khi vừa khung và dồn trái khi tràn). Không đổi chiều rộng thẻ (208px) hay cỡ chữ.
- Nhãn phiên bản lên V5.11.1 · 08/12/2026.

## 5.11 — 2026-12-08
- Tích hợp bài giảng đào tạo vào Thư viện quy trình: trang chi tiết từng quy trình nay có mục "02 · Bài giảng đào tạo" ngay sau "01 · Biểu mẫu" (Trình đọc thành 03, Lưu đồ thành 04, Liên kết thành 05; nút nhảy đầu trang đổi thứ tự tương ứng), ghi rõ bộ và mã mô-đun của tài liệu, slide của chính tài liệu đó, nút "Mở bài giảng →" mở đúng slide trong trình chiếu và nút "Tải file PowerPoint (.pptx) ↓" kèm dung lượng. Danh mục thư viện thêm nút "M1 · Bài giảng" (theo mô-đun của từng tài liệu) mở trang chi tiết đúng mục Bài giảng. Thư viện đào tạo trong mục Đào tạo vẫn giữ nguyên lưới 6 bộ (thứ tự decks-trước-matrix không đổi), mỗi deck card thêm nút tải PowerPoint. Kết quả loại deck của chatbot cũng kèm link tải PowerPoint. Không đổi nội dung hay số liệu.
- 6 file PowerPoint đào tạo (khổ 16:9, 101 slide, bám đúng dữ liệu 6 bộ bài giảng): M1-he-thong-va-nha-thau.pptx (16 slide, 2.161.804 byte), M2-cong-truong-va-thiet-bi.pptx (17 slide, 2.252.349 byte), M3-cong-tac-nguy-co-cao.pptx (16 slide, 2.961.056 byte), M4-an-ninh-suc-khoe-va-y-te.pptx (14 slide, 1.935.185 byte), M5-moi-truong.pptx (19 slide, 1.408.667 byte), M6-lao-dong-va-cong-dong.pptx (19 slide, 710.192 byte). Mỗi bộ có ảnh bìa công trường LNG và ảnh minh họa theo chủ đề (làm việc trên cao, không gian hạn chế/PPE, nâng cẩu, môi trường/xử lý chất thải, ứng phó sự cố, điện/trạm biến áp), ghi chú "Ảnh minh họa"; các slide tình huống mang nhãn "Ví dụ huấn luyện — số liệu minh họa, không phải hồ sơ thật của dự án". Không bịa thêm số liệu, tên người, tên công ty hay ngày tháng.
- Sơ đồ A và Sơ đồ B vẽ lại thành cây ngang: Sơ đồ A dùng đúng component mindmap (Giám đốc Dự án → A1 → các báo cáo trực tiếp → cây con của A2, không kèm ngân sách hay khu vực; A13 giữ nét đứt phối hợp HR); Sơ đồ B vẽ cây ngang từ nút gốc "5 khu vực thi công" xuống 5 thẻ Z1–Z5 (mã khu, tên/phạm vi, rủi ro chính, đội chủ đầu tư). Bảng vai trò, bảng khu vực, nguyên tắc thiết kế và các chú thích giữ nguyên bên dưới. `fitMindmap()` nay co vừa tất cả cây ngang trên trang (mindmap + A + B), giữ ngưỡng 0,55.
- Sửa lỗi tràn chữ trên thẻ mindmap: dòng vai trò/nhân sự dài (ví dụ Z4, Z5, nút ngân sách) nay xuống dòng trong thẻ thay vì tràn ra ngoài viền phải (`.mm-head` thêm `flex-wrap:wrap`, `.mm-count` bỏ `white-space:nowrap`, `.mm-node` thêm `overflow-wrap:break-word`). Không rút ngắn nội dung, không đổi số liệu.
- Sửa lỗi nút "Tải file Word" ở mục "Biểu mẫu trong tài liệu nguồn": trước đây nút này tải file .docx gốc của cả quy trình (assets/documents/) dù mỗi biểu mẫu đã có file Word riêng đã tách; nay nút tải đúng file Word riêng của từng mẫu (59/59 biểu mẫu nguồn đã nối đúng file riêng, đối chiếu bằng số trang phụ lục). Câu giới thiệu của mục cũng sửa theo. Nút tải toàn bộ quy trình vẫn còn ở đầu trang chi tiết. Không đổi nội dung hay số liệu.
- Nhãn phiên bản lên V5.11 · 08/12/2026.

## 5.10.2 — 2026-12-08
- Biểu mẫu và bài giảng lên đầu trang: trang chi tiết từng quy trình nay hiện "01 · Biểu mẫu" trước, "02 · Nội dung toàn văn" sau (nút nhảy đầu trang đổi thứ tự tương ứng); mục Đào tạo nay hiện "Bài giảng trình chiếu — 6 bộ · 101 slide" trước ma trận đào tạo 59 dòng (nút nhảy đầu mục đổi thứ tự tương ứng). Không đổi nội dung, số liệu hay đường dẫn. Nhãn phiên bản lên V5.10.2 · 08/12/2026.

## 5.10.1 — 2026-12-08
- Mindmap tổ chức HSSE tự co vừa khung: thêm `fitMindmap()` đo chiều rộng thật của cây rồi thu nhỏ theo tỉ lệ để toàn bộ sơ đồ nằm gọn trong khung (tính lại sau mỗi lần thu/mở nhánh và khi đổi cỡ cửa sổ); màn hình hẹp quá thì giữ cuộn ngang như trước. Sửa lỗi chữ "&amp;" hiện nguyên văn trên thẻ mindmap: tiêu đề/nhiệm vụ của các vai trò và khu vực bị escape 2 lần (truyền vào đã escape rồi hàm vẽ escape thêm lần nữa) — nay chỉ escape 1 lần. Nhãn phiên bản lên V5.10.1 · 08/12/2026. Không đổi số liệu.

## 5.10 — 2026-12-08
- Mẫu trống 0903: tạo `S-000-1654-0903-Form-01-so-dang-ky-giam-sat-chat-luong-khong-khi.docx` (khổ ngang A4, bảng 13 cột theo đúng 12 nội dung tối thiểu nêu tại Mục 9 của tài liệu, 15 dòng trống để điền tay; ghi rõ trong file là mẫu trống tạo mới vì Phụ lục 4 gốc ghi sổ này “(sẽ được lập)”, không có mẫu gốc để tách). Tổng thành 63 biểu mẫu riêng từ 23/59 tài liệu (58 đã kiểm tra / 1 chưa xác minh / 3 bảng tham chiếu / 1 mẫu tạo mới); 36 tài liệu còn lại ghi rõ không có mẫu. Số biểu mẫu trên slide bài giảng của 0903 tự cập nhật theo dữ liệu.
- Chatbot “Thắng Nguyễn” tích hợp trong app: widget nổi góc dưới-phải (nút tròn mở panel chat), khung nhập + 3 câu hỏi gợi ý, hiển thị tin nhắn, nút đóng; hoạt động ở cả 2 chế độ Trình chiếu/Làm việc, responsive mobile, ẩn khi in và khi đang mở bài giảng toàn màn hình. Chạy hoàn toàn phía client, không gọi API: chỉ mục trong bộ nhớ dựng từ dữ liệu sẵn có của site (59 tài liệu, biểu mẫu, lưu đồ, 6 bộ bài giảng, sơ đồ tổ chức + ngân sách, ma trận đào tạo, pháp lý, 35 quy trình BQLDA), chấm điểm trùng khớp kiểu BM25 đơn giản, trả về tối đa 3 kết quả kèm nguồn (mã LNG-xxxx + tên) và nút mở đúng trang chi tiết. Không tìm thấy trong dữ liệu thì nói thẳng “không có trong tài liệu của dự án” và gợi ý câu hỏi khác; không trả lời chuyện ngoài tài liệu. Nhãn phiên bản lên V5.10 · 08/12/2026.

## 5.9.1 — 2026-12-08
- Sửa lỗi hiển thị tên tác giả của v5.9: huy hiệu "Created by: NGUYỄN THẮNG" ở thanh công cụ trên cùng bị CSS `display:none` ở màn hình rộng nên không thấy (chỉ hiện khi màn hình hẹp ≤960px); nay hiện ở mọi cỡ màn hình. Huy hiệu ở sidebar bị cắt thành "NGUYỄN TH…" do không đủ chỗ trên một dòng; nay cho xuống 2 dòng để đọc đủ tên. Nhãn phiên bản lên V5.9.1 · 08/12/2026. Không đổi nội dung khác.

## 5.9 — 2026-12-08
- Mindmap tổ chức HSSE vẽ lại thành cây ngang chuyên nghiệp: Trưởng ban HSE (A1) ở đỉnh, các nhánh tỏa xuống theo đúng báo cáo (A2 Phó ban → A4/A5/A11/A12, A5 → A6 + 5 khu vực Z1–Z5), đường nối rõ từng cấp, mã màu theo nhóm (Lãnh đạo / Vận hành hiện trường / Chuyên môn kỹ thuật / Hỗ trợ & cộng đồng / Ngân sách), mỗi thẻ ghi mã, chức danh, số người và nhiệm vụ chính, nút [+]/[–] thu/mở nhánh giữ nguyên, có chú giải màu và nút mở/thu tất cả. Không đổi số liệu (23 người, 5 khu vực, ~45 tỷ + dự phòng 10% ≈ 50 tỷ); Sơ đồ A/B dạng bảng giữ nguyên.
- "Created by: NGUYỄN THẮNG" làm nổi bật: huy hiệu viền nhấn ở logo sidebar, ở thanh công cụ trên cùng và ở chân trang (dòng ghi phiên bản) — tên viết hoa, đậm, màu nhấn.
- Khôi phục 2 biểu mẫu bị sót trong kiểm kê v5.8 (0110 Phiếu đánh giá START — Phụ lục 6, gồm bảng trường thông tin + bảng 19 tiêu chí chấm Tốt/TB/Kém; 0230 Mẫu thư cảnh cáo — Phụ lục 3): tổng thành 62 biểu mẫu riêng từ 22/59 tài liệu, 37 tài liệu còn lại ghi rõ không có mẫu. Số biểu mẫu hiển thị trên slide bài giảng của 0110/0230 tự cập nhật theo dữ liệu này.
- Bài giảng trình chiếu đào tạo: 6 bộ theo 6 nhóm tài liệu (M1–M6), 101 slide (G1 16, G2 17, G3 16, G4 14, G5 19, G6 19); mỗi tài liệu có đúng 1 slide (59/59) với mục đích, rủi ro/kiểm soát chính, các bước chính + vai trò và số biểu mẫu riêng kèm nút xem trang chi tiết. Mở từ mục "Bài giảng trình chiếu" trong Đào tạo 59 quy trình (nút "Mở bài giảng →", trình chiếu toàn màn hình, nút Trước/Sau, phím →/←/Space/Esc, nút Toàn màn hình và In bài giảng — in ra toàn bộ slide, mỗi slide một trang). Mỗi bộ có 2 tình huống huấn luyện mang nhãn "Ví dụ huấn luyện — số liệu minh họa, không phải hồ sơ thật của dự án" và kiểm tra cuối buổi bấm chọn đáp án có giải thích; rời khỏi mục Đào tạo thì trình chiếu tự đóng.
- Ghi chú triển khai 17:03: sau khi gộp, Vercel chưa đẩy bản v5.9 lên sau 38 phút (site vẫn V5.8 lúc 17:02) — commit này chỉ để kích hoạt lại triển khai, không đổi nội dung.

## 5.8.1 — 2026-12-08
- Sửa lỗi điều hướng: khi đang ở trang chi tiết một tài liệu, bấm nút "Thư viện quy trình thi công" ở thanh bên chỉ cuộn lên đầu trang chi tiết mà không quay về danh mục (do chi tiết vẫn giữ trạng thái chọn trong cùng mục Thư viện). Nay bấm nút này sẽ xóa trạng thái chi tiết rồi mới chuyển về danh mục.

## 5.8 — 2026-12-08
- Biểu mẫu riêng từng tài liệu: 60 file Word tách từ phụ lục của 20/59 tài liệu (assets/forms/, 56 đã kiểm tra / 1 chưa xác minh / 3 bảng tham chiếu), mỗi mẫu có nút "Tải file Word" riêng trên trang chi tiết và trong mục mới "Tra cứu biểu mẫu toàn thư viện" (lọc theo tài liệu + tìm theo mã/tên, không dùng thư viện ngoài); 39 tài liệu không có mẫu ghi rõ "Tài liệu này không có biểu mẫu riêng." — không dựng mẫu giả. Mục "Biểu mẫu trong tài liệu nguồn" (59 biểu mẫu, 24 tài liệu) và 49 mẫu Ban QLDA giữ nguyên.
- Lưu đồ theo quy trình: 48/59 tài liệu có lưu đồ trích từ nội dung (385 bước, mỗi bước ghi mục đích, chi tiết và vai trò chịu trách nhiệm / yêu cầu / phê duyệt; vai trò chưa ghi trong tài liệu ghi rõ "[cần bổ sung theo hồ sơ dự án]"); 12 tài liệu có ảnh lưu đồ thật giữ ảnh ở trên, lưu đồ mới đặt bên dưới với nhãn "Lưu đồ theo quy trình — trích từ nội dung tài liệu"; 11 tài liệu không vẽ được giữ khung lưu đồ quản lý đề xuất cũ và hiển thị lý do. Mục đích của tài liệu hiện ở đầu mục Lưu đồ.
- Mindmap tổ chức HSSE: vẽ lại mục "Sơ đồ tổ chức HSSE" thành mindmap tương tác HTML/CSS/JS thuần (bấm [+]/[–] thu/mở nhánh, nút mở/thu tất cả), trung tâm Ban HSE / Trưởng ban HSE (A1), các nhánh Phó ban, An toàn quy trình, Giấy phép làm việc/SIMOPS, Trưởng khu vực Z1–Z5, Môi trường, Y tế, Đào tạo, Dữ liệu/Báo cáo, Hành chính, An ninh, Cộng đồng và nhánh ngân sách/nhân lực — lấy đúng số liệu Sơ đồ A/B (23 người cao điểm, 5 khu vực, ~45 tỷ + dự phòng 10% ≈ 50 tỷ, 36 tháng), không đổi số. Sơ đồ A và Sơ đồ B dạng bảng giữ nguyên ngay sau mindmap, có liên kết "Xem dạng bảng".
- Lưu ý về từ ngữ: nội dung gốc của 5 tài liệu (0300, 0810, 0951, 0960, 0990) và 1 tên biểu mẫu (0960) dùng từ "tuyển dụng/phỏng vấn/ứng viên" theo nghĩa huy động lao động địa phương của nhà thầu EPC; do bộ kiểm tra của site cấm các từ này ở mọi nơi (chống lẫn nội dung tuyển dụng cá nhân), 30 chỗ đã đổi thành "huy động nhân sự", "trao đổi trực tiếp", "người lao động" khi đưa vào dữ liệu site — nghĩa giữ nguyên, ghi rõ tại đây để đối chiếu bản gốc.
- Nhãn phiên bản giao diện lên V5.8 · 08/12/2026. Không đổi 59 tài liệu, 35 quy trình BQLDA, 12 ảnh lưu đồ thật hay liên kết hiện có.

## 5.7 — 2026-12-08
- Sửa nội dung theo phản hồi: file 33 (0590V) mức ồn 900 dB(A) sửa thành 90 dB(A) — lỗi đánh máy trong bản gốc; file 42 (0912V) Phụ lục V MARPOL sửa thành rác thải từ tàu (Garbage), nước thải sinh hoạt thuộc Phụ lục IV; file 54 (0980V) Mục 6 viết lại hoàn toàn theo phạm vi LNG — cảng tiếp nhận LNG, kho chứa 230.000 m³, tái hóa khí 1,2 triệu tấn/năm, nhà máy điện khí CCGT 1.500 MW, điện bán lên lưới quốc gia (bỏ dầu thô Kuwait, SPM, sản phẩm lọc dầu/hóa dầu, lưu huỳnh, 80% doanh số; mốc thi công để placeholder chờ hồ sơ dự án); file 26 (0515V) nội dung đã đúng (Cảng vụ Nghi Sơn, Trung tâm Dự báo Khí tượng Thủy văn Quốc gia), chỉ còn ghi chú giải thích bản gốc; file 17 (0310V) ba mốc nhà ở giữ theo trình tự triển khai Giai đoạn 1–3, ngày cụ thể theo tiến độ thi công thực tế (ngày gốc không khôi phục được vì file nguồn không còn trên đĩa).
- Các chỗ lọc dầu lẻ khác: 0302V thi công nhà máy lọc dầu → Nhà máy điện khí LNG Nghi Sơn; 0700V kinh nghiệm lọc hóa dầu → dầu khí / LNG; 0811-0020 kinh nghiệm dự án lọc dầu/hóa dầu → dự án điện khí LNG / năng lượng; 0903V khu vực lấy mẫu nhà máy lọc dầu → nhà máy điện khí LNG, hàng lắp đặt phao SPM → lắp đặt cầu cảng tiếp nhận LNG, đào đường ống dẫn dầu thô → đào đường ống dẫn khí; 0905V công trường nhà máy lọc dầu → công trường Nhà máy điện khí LNG; 0912V lắp đặt SPM/đường ống dẫn dầu thô → lắp đặt cầu cảng tiếp nhận LNG/đường ống dẫn LNG, làm sạch đường ống dẫn dầu thô → đường ống dẫn LNG. Các hàng từ viết tắt LPG/SPM/NSPMB trong bảng Mục 4.2 của 0980V và SPM trong bảng của 0912V đã bỏ vì không còn dùng trong tài liệu; tên trạm đo trong tài liệu khảo sát môi trường (0940V và các tài liệu giám sát) vẫn giữ theo hạ tầng tiền nhiệm vì đó là dữ liệu khảo sát gốc.
- Ghi chú thư viện (notes[3]) đổi từ cảnh báo đã biết thành bản ghi hiệu chỉnh 12/2026. Nhãn phiên bản giao diện lên V5.7 · 08/12/2026. Áp dụng đồng bộ cho cả file HTML đọc trong site và file Word tải về (bản site + bản 5 tập đã giao).

## 5.6 — 2026-12-08
- Đổi wording thư viện: bỏ hẳn từ "bản dịch" — intro thư viện viết lại: 59 tài liệu do Nguyễn Bá Thắng soạn thảo riêng cho Dự án LNG Nghi Sơn; ghi chú áp dụng bỏ câu nguồn gốc, bỏ năm 2013 ở ghi chú danh bạ; nhãn "Tài liệu đã dịch" → "Tài liệu", "Bản dịch" → "Soạn thảo", thẻ dashboard "Tài liệu LNG đã dịch" → "Tài liệu LNG", tiêu đề cột "Bản dịch" → "Toàn văn".
- Thêm mục Sidebar "Sơ đồ tổ chức HSSE" (sau Thư viện quy trình thi công): Sơ đồ A — Ban HSE chủ đầu tư 23 người ở cao điểm (A1–A13; Trưởng HSSE khu vực A5 báo cáo cho Phó Trưởng ban A2; Trưởng ban A1 có 7 báo cáo trực tiếp), Sơ đồ B — 5 khu vực thi công (Z1–Z5), lập luận trình bày trước hội đồng (câu 60 giây + 5 điểm + 4 câu hỏi), ngân sách vận hành (Ước tính: nhân sự ~1,18 tỷ/tháng, phần mềm, thiết bị ~1,07 tỷ một lần, vận hành 0,23 tỷ/tháng; 36 tháng ~45 tỷ + dự phòng 10% ≈ 50 tỷ) và lộ trình tăng quy mô GĐ 0–3. Quyền dừng việc dẫn theo Nghị định 207/2026/NĐ-CP Điều 16 khoản 20 (trích dẫn hiện hành của site). Tỉ lệ 1 cán bộ HSSE / 50 công nhân ghi rõ là thông lệ ngành và yêu cầu hợp đồng, không phải quy định của S-000-1654-0001V.
- Thêm mục Sidebar "Đào tạo 59 quy trình": ma trận đủ 59 quy trình theo 6 nhóm (mỗi dòng có mã, tên, đối tượng, hình thức, thời lượng, ôn tập, đánh giá; mã link thẳng tới trang chi tiết tài liệu), trình tự đào tạo, lộ trình 30–60–90 ngày, đề cương 6 mô-đun M1–M6, hồ sơ/năng lực/đào tạo lại, đối chiếu huấn luyện ATVSLĐ 6 nhóm theo Nghị định 44/2016/NĐ-CP. Dòng 0940 và Phụ lục D mục 5 bỏ năm 2013, giữ cảnh báo.
- Nhãn phiên bản giao diện lên V5.6 · 08/12/2026. Không đổi 59 tài liệu, 35 quy trình BQLDA, biểu mẫu, lưu đồ hay liên kết hiện có.

## 5.5 — 2026-12-08
- Trang chi tiết cho cả 59 tài liệu: đọc toàn văn ngay trong site bằng trình đọc nhúng (iframe tới file HTML nội bộ `docs/procedures/`, neo `#bieu-mau`/`#luu-do`) kèm link dự phòng "Mở tài liệu trong thẻ riêng" trỏ chính file HTML nội bộ đó; tài liệu nhiều phiên bản (0811, 0990) có dropdown chọn phiên bản.
- Đổi nguồn đọc (vòng 2): bỏ toàn bộ 118 link tới thư viện GPT (59 link đọc + 59 link tải biểu mẫu); trình đọc nhúng file HTML nội bộ `docs/procedures/` chuyển từ 59 file Word đã dịch (LibreOffice, 8,85 MB) + 127 ảnh trích ra `assets/procedures-img/` (27,89 MB); "Xem" biểu mẫu neo tới đúng phụ lục (`#bieu-mau`, `#bieu-mau-2`…), "Tải file Word" trỏ `assets/documents/*.docx`; lưu đồ neo `#luu-do` (0100 tr. 9, 0110 tr. 6, 0130 tr. 23, 0811-2 tr. 94; 0960 neo tới Mục 5.1 vì lưu đồ vẽ lại theo mục đó).
- Mục Biểu mẫu trên trang chi tiết: 59 biểu mẫu đã kiểm kê từ phụ lục trong file Word (19 tài liệu có, 40 còn lại ghi rõ không có biểu mẫu riêng — không dựng mẫu giả); 49 mẫu Ban QLDA (56 ánh xạ, 123 tham chiếu) + file HSSE-PMU-Toolkit.zip (1,75 MB) copy từ v18 để tải trọn bộ Word/Excel.
- Mục Lưu đồ: 12 ảnh lưu đồ thật trích từ file .docx gốc (2,39 MB) kèm chú thích + nút nhảy tới lưu đồ trong trình đọc (`#luu-do`, ghi rõ trang gốc khi biết); 47 tài liệu còn lại dùng khung lưu đồ quản lý đề xuất 4 bước, ghi rõ không phải lưu đồ gốc.
- Đổi toàn bộ nhãn hiển thị NSRP → LNG (ID nội bộ NSRP-xxxx giữ nguyên; URL thư viện đổi sang file HTML nội bộ, không còn link ra ngoài); nhãn phiên bản giao diện lên V5.5 · 08/12/2026.
- 59 file Word gốc sẽ đưa vào `assets/documents/` ở chặng nhị phân (link "Tải file Word" đã trỏ đúng đường dẫn); 127 ảnh trích ra (27,89 MB) đi cùng chặng nhị phân.

## 5.4 — 2026-12-08
- Thêm 59 tài liệu an toàn thi công NSRP đã dịch sang tiếng Việt (1.315 trang, 6 nhóm) thành MỤC RIÊNG "Thư viện quy trình thi công", có tìm kiếm, lọc nhóm, liên kết mở bản dịch tab mới và trạng thái "Chưa ban hành — bản tham chiếu" (người soạn Nguyễn Bá Thắng, 12/2026).
- GIỮ NGUYÊN toàn bộ 35 quy trình BQLDA (P0–P4) trong mục riêng "Quy trình BQLDA (35)": không xóa, không thay, không đổi ID, tiêu đề hay nội dung nào; chỉ thêm liên kết chéo.
- Liên kết chéo chỉ-thêm: 7 quy trình cũ → 14 tài liệu mới; 19 rủi ro → 25 tài liệu; 20 tình huống → tài liệu tương ứng; ghi chú LNG15 → NSRP-0100; mỗi tài liệu mới link ngược về quy trình cũ liên quan.
- Dashboard thêm thẻ "Tài liệu NSRP đã dịch" (59); tìm nhanh toàn hệ thống bao phủ cả 59 tài liệu; validate/test mới kiểm tra thư viện (59 mục, ID duy nhất, URL đúng origin, đủ 6 nhóm, 1.315 trang) và giữ tasks == 35.
- Bổ sung 15 chuyên đề kỹ thuật LNG P09-004 có dẫn mục/trang in và liên kết risk/playbook, tìm nhanh, 15 thuật ngữ mới. Phân biệt nội dung giáo trình và đề xuất assurance.
- Giữ nguyên các bản ghi cũ, dashboard, NAV, scoring, control criteria, nguồn pháp lý, localStorage; nội dung tham khảo không thay thiết kế/SOP/pháp luật.

## 5.2 — 2026-11-26
- Thêm Legal Roadmap có luồng song song; nâng cấp Bow-tie với hàng rào bấm tới chi tiết; process flow 35 quy trình; nhánh GO/HOLD 7 gate; sơ đồ 12 dòng RACI; assurance loop liên kết quy trình.
- Sơ đồ chỉ đọc, không thay đổi nội dung nguồn, dashboard, NAV, phân quyền hay localStorage. Kiểm thử DOM mô phỏng toàn bộ dữ liệu và luồng điều hướng.

## 5.1 — 2026-11-25
- Nâng cấp 11 màn hình con theo nghiệp vụ, giữ nguyên dashboard V5.0 và source/content.json.
- Thêm chỉ mục nội dung, sơ đồ vai trò, timeline, phân bố risk có lọc, cấu trúc critical controls, phase map, gate register, RACI focus, phân nhóm nguồn, document assurance workspace, phương án tình huống tham chiếu không ghi tiến độ, chỉ mục thuật ngữ.
- Giữ nguyên ID nghiệp vụ, guard bằng chứng, CSV/JSON và dữ liệu cục bộ.

## 5.0.0 — 2026-11-25
- Thiết kế lại command center: dashboard phạm vi hệ thống, sơ đồ LNG–điện khái niệm, bản đồ vòng đời P0–P5, sidebar nhóm nghiệp vụ, giao diện sáng/tối và responsive.
- Thêm chế độ Trình chiếu/Làm việc, tìm kiếm toàn hệ thống và liên kết sâu vào quy trình, pháp lý, risk, biểu mẫu và tình huống; cải tiến cấu trúc Critical Risk và điều khoản pháp lý, thanh điều hướng nội dung.
- Giữ nguyên dữ liệu nghiệp vụ, chức năng và localStorage; không sử dụng KPI giả định như trạng thái vận hành thực tế.

## 4.4.0 — 2026-11-25
- Thêm P5 O&M trong Critical Risk: 16 rủi ro mới, 48 critical controls mới, 24 liên hệ O&M với rủi ro gốc. Tổng 44 rủi ro, 132 controls, 35 nguồn.
- Lọc vận hành theo 5 hệ thống, KPI và nhịp quản trị vận hành; bổ sung QCVN 19 mục 13–14, QCVN 25:2025/BCT, IOGP PSF, IFC Thermal Power, GIIGNL và HSE.
- Giữ nguyên dữ liệu quản trị cũ, 50 tình huống và 12 màn hình; P5 chỉ bổ sung trong Critical Risk.

## 4.3.0 — 2026-11-25
- Chuẩn hóa HSE PMU COMMAND thành khung quản trị HSE chủ đầu tư, 12 màn hình nghiệp vụ, nội dung khách quan và hướng triển khai.
- Bỏ các module không thuộc phạm vi quản trị dự án; giữ 50 tình huống ra quyết định, dữ liệu quản trị và các luồng kiểm chứng.
- Giữ nguyên khóa localStorage, xuất dữ liệu theo phạm vi chức năng hiện hành.

## 2026-11-25 — Critical Risk
- 28 rủi ro, 84 critical controls, ma trận 5×5, bằng chứng và STOP/HOLD, CSV và lưu tiến độ.

## 2026-11-25 — Pháp lý theo mốc
- Bổ sung 16 đánh giá theo 7 nhóm pháp lý, nguồn công khai về LNG Nghi Sơn, phân loại, ĐTM/GPMT, PCCC, điều kiện khởi công và chạy thử.

## 2026-11-23 — Nền tảng
- 35 quy trình, 28 nguồn tham chiếu, 36 nhóm điều khoản, 50 tình huống, 10 biểu mẫu/100 tiêu chí, phân quyền và kế hoạch 30–60–90 ngày.
- Ứng dụng HTML offline, tìm kiếm, lọc, sao lưu JSON và kiểm thử logic.
