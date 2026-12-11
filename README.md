# HSE PMU COMMAND · LNG — Khung quản trị HSE chủ đầu tư

Ứng dụng tham chiếu và quản trị HSE phía Ban Quản lý dự án LNG, xây dựng theo vòng đời dự án và dữ liệu công khai về LNG Nghi Sơn. **Phiên bản giao diện V6.1 · 11/12/2026**.

Đây là khung quản trị đề xuất độc lập, chưa phải hệ thống, quy trình hoặc hồ sơ đã được Trung Nam hay chủ đầu tư phê duyệt. Cần đối chiếu hồ sơ dự án, luật hiện hành, thiết kế, hợp đồng và phân quyền trước khi áp dụng. Không nhập dữ liệu mật vào bản công khai.

## UX V6.0 — 5 không gian làm việc (11/12/2026)
- Điều hướng 5 không gian: Tổng quan · Điều hành dự án (gồm Contractor Command Center) · Hệ thống quản trị · Thư viện · Đào tạo; giữ nguyên 16 màn hình/ID/nội dung.
- Trang chủ theo 4 persona + 4 nhóm việc, yêu thích/gần đây/tiếp tục công việc; deep-link `#/view`.
- Tab cho chi tiết quy trình (Tổng quan/Lưu đồ/Toàn văn/Biểu mẫu/Đào tạo/Liên quan), sơ đồ tổ chức, Learning Center và thư viện; nút Trợ lý AI nằm trên topbar, không che nội dung; mobile có thanh điều hướng 5 nhóm.
- Định biên chính nhất quán Phương án 1 — 12 người; Phương án 2 (23 người) giữ làm phương án thay thế.

## V6.1 — Personal Workspace nhập liệu thật (11/12/2026)
- Contractor Command Center chuyển từ dữ liệu giả lập sang không gian làm việc cá nhân: khởi tạo trống (0 nhà thầu/hợp đồng/lao động/hồ sơ), KPI thiếu dữ liệu hiện N/A, người dùng tự thiết lập dự án/khu vực/giai đoạn/định biên; dữ liệu giả lập chỉ còn trong fixture kiểm thử và Interview Presentation Mode riêng, không trộn vào hồ sơ làm việc.
- Đăng ký pháp nhân/gói thầu/hợp đồng + phụ lục/Mode/nghĩa vụ HSSE/đại diện/cây nhà thầu phụ; một pháp nhân nhiều hợp đồng độc lập.
- Contractor Document Register 127 yêu cầu/14 nhóm (LAW 18 · CONTRACT 103 · PROPOSED 6) liên kết Stage-Gate G0–G7; workflow hồ sơ Chưa nộp → Đã nộp → Đang xem xét → Bổ sung → Nộp lại → Đạt/Không đạt → Hết hiệu lực, giữ phiên bản; nhập Excel/CSV có xem trước/ánh xạ/lỗi từng dòng, đính kèm IndexedDB.
- Một nguồn dữ liệu Contractor → Contract → Requirement → Document → Review → Gate → Work Package → Execution Authorization → Field Assurance → Scorecard; readiness/G4/authorize bị chặn khi thiếu điều kiện bắt buộc; eligibility một nguồn sự thật mọi bề mặt.
- 8 báo cáo CSV/Excel + bản in; backup/restore có checksum gồm dữ liệu + lịch sử + đính kèm. Dữ liệu lưu trên thiết bị — không nhập hồ sơ mật/dữ liệu dự án thật lên bản công khai chưa phê duyệt bảo mật.
- UX: sidebar 5 không gian theo ngữ cảnh, trang chủ hero → Phạm vi hệ thống → Việc của bạn hôm nay, logo nhận diện tác giả, tìm kiếm toàn cục lọc loại, Focus Reading, yêu thích/gần đây/tiếp tục đúng vị trí.
- Nghiệm thu độc lập từ hệ thống trống: QA 190 PASS/1 MINOR (tài nguyên ngoài app chính), UX đạt PC/iPad; PERSONAL WORKSPACE READY (single-user, không phải production/multi-user).

## Biểu mẫu riêng, lưu đồ theo quy trình & mindmap tổ chức V5.8

- Biểu mẫu riêng từng tài liệu: 63 file Word của 23/59 tài liệu (assets/forms/ — 62 tách từ phụ lục: 58 đã kiểm tra, 1 chưa xác minh, 3 bảng tham chiếu; 2 mẫu 0110/0230 khôi phục sau rà soát 08/12; + 1 mẫu trống 0903 tạo mới từ nội dung tối thiểu trong tài liệu), tải được từ trang chi tiết từng tài liệu và từ mục mới "Tra cứu biểu mẫu toàn thư viện" (lọc theo tài liệu, tìm theo mã/tên). 36 tài liệu không có mẫu ghi rõ không có biểu mẫu riêng.
- Lưu đồ theo quy trình: 48/59 tài liệu có lưu đồ trích từ nội dung (385 bước, ghi rõ vai trò chịu trách nhiệm / yêu cầu / phê duyệt từng bước); 12 tài liệu có ảnh lưu đồ thật giữ ảnh ở trên, lưu đồ mới ở dưới; 11 tài liệu không vẽ được giữ khung cũ kèm lý do.
- Mindmap tổ chức HSSE: sơ đồ tương tác thu/mở nhánh (Ban HSE trung tâm; các nhánh Phó ban, An toàn quy trình, Giấy phép/SIMOPS, Trưởng khu vực Z1–Z5, Môi trường, Y tế, Đào tạo, Dữ liệu/Báo cáo, Hành chính, An ninh, Cộng đồng, ngân sách/nhân lực) với đúng số liệu cũ (23 người, 5 khu vực, ~45 tỷ + dự phòng 10% ≈ 50 tỷ); Sơ đồ A/B dạng bảng giữ nguyên ngay sau mindmap.

## Sửa nội dung lọc dầu → LNG và lỗi số liệu V5.7

- File 33 (0590V): 900 dB(A) sửa thành 90 dB(A) — lỗi đánh máy trong bản gốc. File 42 (0912V): Phụ lục V MARPOL sửa thành rác thải từ tàu (nước thải sinh hoạt thuộc Phụ lục IV). File 54 (0980V): Mục 6 viết lại theo phạm vi LNG — cảng tiếp nhận LNG, kho chứa 230.000 m³, tái hóa khí 1,2 triệu tấn/năm, nhà máy điện khí CCGT 1.500 MW, điện bán lên lưới quốc gia. File 17 (0310V): ba mốc nhà ở giữ theo trình tự triển khai Giai đoạn 1–3. Các chỗ lọc dầu lẻ khác ở 0302V, 0700V, 0811-0020, 0903V, 0905V, 0912V cũng đã đổi sang LNG. Tên trạm đo trong tài liệu khảo sát môi trường vẫn giữ theo hạ tầng tiền nhiệm vì đó là dữ liệu khảo sát gốc.

## Sơ đồ tổ chức HSSE & đào tạo 59 quy trình V5.7

- Mục Sidebar mới "Sơ đồ tổ chức HSSE": Sơ đồ A — Ban HSE chủ đầu tư tại công trường (23 người ở cao điểm, Trưởng HSSE khu vực báo cáo cho Phó Trưởng ban); Sơ đồ B — HSSE theo 5 khu vực thi công; lập luận trình bày trước hội đồng (câu trả lời 60 giây + 5 điểm + câu hỏi có thể gặp); ngân sách vận hành bộ máy (Ước tính, 36 tháng ~45 tỷ + dự phòng 10% ≈ 50 tỷ, khoảng 0,08% tổng mức đầu tư); lộ trình tăng quy mô GĐ 0–3. Quyền dừng việc của chủ đầu tư dẫn theo Nghị định 207/2026/NĐ-CP Điều 16 khoản 20.
- Mục Sidebar mới "Đào tạo 59 quy trình": ma trận đào tạo đủ 59 quy trình theo 6 nhóm (đối tượng, hình thức, thời lượng, ôn tập, đánh giá — ngưỡng đạt kiểm tra viết ≥ 80%), trình tự đào tạo, lộ trình 30–60–90 ngày, đề cương 6 mô-đun M1–M6, hồ sơ/năng lực/đào tạo lại và đối chiếu huấn luyện ATVSLĐ 6 nhóm theo Nghị định 44/2016/NĐ-CP.
- Bài giảng trình chiếu đào tạo (V5.9): 6 bộ theo 6 nhóm tài liệu (M1–M6), 101 slide, mỗi tài liệu đúng 1 slide (59/59) với mục đích, rủi ro/kiểm soát chính, các bước chính + vai trò và số biểu mẫu riêng; mở toàn màn hình từ mục "Bài giảng trình chiếu" trong Đào tạo, có tình huống huấn luyện mang nhãn ví dụ minh họa và kiểm tra cuối buổi bấm chọn đáp án.
- Đổi wording thư viện: bỏ hẳn từ "bản dịch" — 59 tài liệu là tài liệu do Nguyễn Bá Thắng soạn thảo riêng cho Dự án LNG Nghi Sơn; nhãn "Tài liệu đã dịch"/"Bản dịch" đổi thành "Tài liệu"/"Soạn thảo"; tiêu đề cột "Bản dịch" đổi thành "Toàn văn". Nội dung 59 tài liệu, 35 quy trình BQLDA, biểu mẫu, lưu đồ và liên kết không đổi.

## Trang chi tiết tài liệu thi công LNG V5.5

Mỗi tài liệu trong 59 tài liệu có trang chi tiết riêng: đọc toàn văn ngay trong site bằng trình đọc nhúng (iframe tới file HTML nội bộ `docs/procedures/S-000-1654-xxxx.html` chuyển từ tài liệu Word bằng LibreOffice, neo `#bieu-mau` tới phụ lục biểu mẫu và `#luu-do` tới lưu đồ; kèm link dự phòng "Mở tài liệu trong thẻ riêng" trỏ chính file HTML nội bộ đó), mục Biểu mẫu (59 biểu mẫu đã kiểm kê từ phụ lục trong file Word — "Xem" nhảy tới đúng phụ lục trong trình đọc, "Tải file Word" tải file .docx gốc tại `assets/documents/` + 49 mẫu Ban QLDA và file HSSE-PMU-Toolkit.zip), mục Lưu đồ (12 ảnh lưu đồ thật trích từ file gốc; 47 tài liệu còn lại dùng khung lưu đồ quản lý đề xuất, ghi rõ không phải lưu đồ gốc) và mục Liên kết (quy trình BQLDA, rủi ro, tình huống, ghi chú kỹ thuật LNG, biểu mẫu, tài liệu nguồn). Nhãn hiển thị dùng LNG (ID nội bộ giữ nguyên; không còn link ra thư viện ngoài). 127 ảnh trích từ Word nằm tại `assets/procedures-img/`; 59 file Word gốc sẽ vào `assets/documents/` ở chặng nhị phân (link tải đã trỏ đúng đường dẫn).

## Thư viện quy trình thi công LNG V5.4

59 tài liệu an toàn thi công, sức khỏe, môi trường và xã hội do Nguyễn Bá Thắng soạn thảo riêng cho Dự án LNG Nghi Sơn (1.315 trang, 6 nhóm), nằm ở mục riêng "Thư viện quy trình thi công" — có tìm kiếm, lọc 6 nhóm, đọc toàn văn ngay trong site. Trạng thái: bản tham chiếu "Chưa ban hành", người soạn Nguyễn Bá Thắng, 12/2026; văn bản pháp luật gốc đã cũ cần đối chiếu văn bản hiện hành. **35 quy trình BQLDA giữ nguyên toàn bộ trong mục riêng "Quy trình BQLDA (35)"** — không xóa, không thay, không đổi ID hay nội dung; chỉ thêm liên kết chéo hai chiều giữa quy trình cũ, rủi ro, tình huống và tài liệu mới.

## Kiến thức kỹ thuật LNG V5.3

15 chuyên đề chọn lọc từ *Liquefied Natural Gas Safety* (P09-004, Steven Vitale, 2025, CED Engineering), dẫn đúng mục/trang in, có câu hỏi assurance, bằng chứng và giới hạn áp dụng. Mở tại Critical Risk, Quy trình công việc, Pháp lý & quy chuẩn (khối tài liệu đào tạo riêng), hoặc Tìm nhanh. Thêm 15 thuật ngữ (tổng 45). Giữ nguyên dashboard, 12 màn hình, 44 rủi ro/132 controls, 35 quy trình, 35 nguồn cốt lõi, pháp lý, tình huống và localStorage. Không áp dụng thông số mẫu hoặc luật Hoa Kỳ thay luật, thiết kế, SOP Việt Nam. Không sao chép PDF hoặc hình ảnh.

## Giao diện V5.2

Bổ sung lớp trực quan tương tác trong các module hiện có: bản đồ 7 nhóm nghĩa vụ (có luồng song song, không mặc định trình tự cấp phép); Bow-tie theo 44 rủi ro với 132 liên kết hàng rào; sơ đồ đầu vào–thực hiện–đầu ra–kiểm chứng/escalation cho 35 quy trình; nhánh GO/HOLD cho 7 gate; sơ đồ phân vai theo 12 dòng RACI và vòng lặp assurance liên kết playbook. Các sơ đồ chỉ đọc dữ liệu, không thay đổi trạng thái hoặc cấp phép. Giữ nguyên dashboard, 12 màn hình, nội dung nguồn và dữ liệu lưu cục bộ.

## Giao diện V5.1

Nâng cấp 11 màn hình nghiệp vụ theo đặc thù từng module: sơ đồ vai trò, timeline, stage gate, RACI focus, phân bố Critical Risk, thư viện phân loại, document assurance master/detail, phương án tình huống tham chiếu không ghi tiến độ và chỉ mục A–Z. Giữ nguyên dashboard V5.0, 12 màn hình, dữ liệu nguồn và khóa localStorage. Số liệu là phạm vi thư viện, không phải trạng thái dự án.

## Giao diện nền V5.0

Mặc định mở chế độ Trình chiếu với dashboard phạm vi hệ thống, sơ đồ khái niệm LNG–điện, vòng đời P0–P5 và nhóm điều hướng nghiệp vụ. Chuyển nút Trình chiếu/Làm việc để mở phần nhập dữ liệu, ghi chú, checklist và theo dõi tiến độ; không xóa dữ liệu hiện có. Tìm nhanh toàn hệ thống qua nút tìm kiếm hoặc phím `/`, Esc để đóng. Có giao diện sáng/tối, toàn màn hình khi trình duyệt hỗ trợ. Số liệu dashboard là số lượng nội dung tham chiếu, không phải dữ liệu thực tế hoặc mức tuân thủ dự án. Sơ đồ chuỗi LNG chỉ là sơ đồ khái niệm.

## Chức năng

- Tổng quan và bản đồ vòng đời P0–P4.
- Vai trò chủ đầu tư: 11 tình huống phân quyền, 7 nội dung thống nhất với Project Director, 4 hồ sơ tham chiếu công khai.
- Kế hoạch triển khai 30–60–90 ngày: đầu vào, hành động, đầu ra và nhịp quản trị.
- Pháp lý theo mốc: 7 nhóm, 16 đánh giá có điều kiện, 36 lượt viện dẫn; phân loại dự án, ĐTM/GPMT, PCCC, xây dựng, LNG, EPC, chạy thử. Kiểm tra lại hiệu lực tại thời điểm thực hiện thủ tục.
- Critical Risk: 44 rủi ro và 132 hàng rào đề xuất, đánh giá tham chiếu 5×5, tiêu chuẩn hiệu suất, control owner, kiểm chứng, STOP/HOLD, điều kiện xem xét tiếp tục và xuất CSV. Điểm giả định không phải kết quả QRA hay chấp thuận hoạt động.
- P5 trong Critical Risk: 16 rủi ro vận hành chuyên sâu (48 controls mới), 24 rủi ro gốc có lưu ý O&M, lọc 5 hệ thống, 40 rủi ro liên quan O&M, KPI và nhịp quản trị ca/ngày/tuần/restart. Không thay đổi P0–P4 của các quy trình BQLDA; cần xác minh cấu hình và thẩm quyền O&M.
- 35 quy trình BQLDA giữ nguyên, 36 nhóm viện dẫn điều khoản, 35 nguồn tham chiếu, 7 mốc quyết định, 12 dòng RACI.
- Thư viện quy trình thi công LNG: 59 tài liệu (1.315 trang, 6 nhóm), mục riêng, trang chi tiết có trình đọc nhúng + biểu mẫu + lưu đồ, liên kết chéo hai chiều với quy trình BQLDA, rủi ro và tình huống.
- Sơ đồ tổ chức HSSE (23 người, 5 khu vực) + ngân sách vận hành (Ước tính ~50 tỷ/36 tháng) và đào tạo 59 quy trình (ma trận, lộ trình 30–60–90 ngày, 6 mô-đun M1–M6, đối chiếu NĐ 44/2016).
- 10 biểu mẫu CSV và 100 tiêu chí kiểm chứng, yêu cầu bằng chứng khi đánh dấu đạt.
- 50 tình huống quản trị xuyên suốt 5 giai đoạn, hướng xử lý, bằng chứng, escalation và sai lầm cần tránh.
- Thuật ngữ HSE/LNG, sao lưu và khôi phục JSON.

## Sử dụng

Mở `index.html` bằng trình duyệt để chạy offline. Bản trực tuyến: https://kenclark1209-tradewars.github.io/hse-pmu-command-lng/ nếu GitHub Pages đã triển khai nhánh main.

Dữ liệu quản trị lưu cục bộ trong trình duyệt, cùng khóa localStorage phiên bản trước. Xuất JSON để sao lưu. Nhập dữ liệu sẽ thay thế dữ liệu quản trị hiện tại; chỉ nhập dữ liệu tin cậy. Không coi trạng thái tự đánh dấu trong app là xác nhận pháp lý, phê duyệt thiết kế hoặc cấp phép công việc.

## Mã nguồn

- `source/content.json`: dữ liệu nghiệp vụ.
- `source/template.html`: giao diện, CSS và JavaScript.
- `source/build.py`: đóng gói HTML độc lập.
- `source/validate_content.py`: kiểm tra cấu trúc và liên kết dữ liệu.
- `source/test_app.js`: smoke test logic và DOM mô phỏng.

```bash
python source/validate_content.py
python source/build.py
node source/test_app.js
```

Kiểm thử logic không thay thế kiểm thử trình duyệt, kiểm chứng nguồn pháp lý hay thẩm định chuyên môn. Repository công khai: không đưa hồ sơ nội bộ, dữ liệu cá nhân hoặc hồ sơ dự án mật vào đây.
