# Pháp lý & Quy chuẩn — phương án C: bấm hiện nội dung điều khoản HSE (14/12/2026)

Nhánh: `feature/legal-clauses-viewer` từ main `a2a46799`. Chưa merge — chờ nghiệm thu trực quan.

## Bố cục
- Danh sách 35 văn bản gọn bên trái: mã + tiêu đề + chip lĩnh vực / số điều khoản / trạng thái kiểm chứng.
- Bấm văn bản mở panel phải: thông tin gọn, banner trạng thái, cảnh báo hiệu lực/sửa đổi, ghi chú áp dụng thu gọn, link nguồn chính thức, ô tìm trong văn bản, danh sách điều khoản HSE hàng gọn.
- Bấm từng điều mở accordion tại chỗ: nguyên văn đầy đủ (hoặc trích ngắn/tóm tắt với B; C không hiện nguyên văn suy đoán) + loại trích dẫn + lý do liên quan HSE + quy trình LNG liên quan (bấm mở quy trình) + link nguồn chính thức.
- Tìm kiếm bỏ dấu khớp văn bản và điều khoản (ref/tiêu đề/lý do), highlight từ khoá; lọc lĩnh vực (gộp PCCC & CNCH vào PCCC) / loại / trạng thái kiểm chứng không xoá lọc khác.
- Responsive: PC/iPad ngang 2 cột, iPad dọc/mobile xếp chồng, hàng chạm ≥56px (60px mobile), nút quay lại danh sách trên màn hẹp.

## Dữ liệu
- Nguồn: `legal-hse-clauses.json` (35 nguồn, 84 mục điều/khoản) do lượt trích điều khoản bàn giao 14/12/2026.
- Index nhẹ trong `source/content.json` → `legalLibrary` (tier, trạng thái, cảnh báo sửa đổi, nguồn đối chiếu, ref/tiêu đề/lý do từng điều) để danh sách + tìm kiếm chạy ngay, `index.html` không phình vì nguyên văn.
- Nguyên văn tải lười theo văn bản: `assets/data/legal/<sourceId>.json` (35 file). Mở file ngoại tuyến (`file://`) hoặc tải lỗi: panel báo trung thực "Chưa tải được nội dung điều khoản", vẫn xem danh sách điều/lý do/link chính thức.
- Trạng thái: A đã đối chiếu nguyên văn 12 văn bản/44 mục · A-partial nguyên văn một phần 9/26 · B trích ngắn/tóm tắt chưa kiểm chứng nguyên văn chi tiết 12/12 · C chưa kiểm chứng — cần đối chiếu bản chính thức 2/2 (NFPA 59A:2026, GIIGNL Rollover — không hiển thị nguyên văn bịa, validator chốt `verbatim` rỗng cho C).
- `legalClauses` 36 nhóm viện dẫn hiện có và `ownerFocus.legalGates` giữ nguyên, không trộn hai hệ.

## Kiểm thử
- `node source/test_app.js`: PASS (thêm block legal option C: 35 hàng, 84 mục, tier A12/A-partial9/B12/C2, tìm bỏ dấu, lọc giữ nhau, trạng thái C trung thực).
- `node source/test_orgchart.js`, `node source/test_workflow_forms.js`: PASS.
- CCC smoke `apps/contractor-command-center/tests/smoke.js`: PASS 39/39.
- `python3 source/validate_content.py`: block legal mới PASS; validator vẫn dừng ở assert cũ dòng ~292 (`V5.14.1-pilot · 09/12/2026` không còn trong template) — lỗi có sẵn trên main `a2a46799`, không thuộc đợt này.
- Render + bấm thật 4 cỡ 1440/1180/820/390 (Chromium headless, http local): 35 hàng, mở ND207 Điều 4 khoản 3 hiện nguyên văn, NFPA 59A hiện trạng thái C không nguyên văn, tìm "phong chay" còn 3 văn bản, thêm lọc C còn 1 và giữ từ khoá, tìm trong văn bản "nghiem thu" còn 1/11 điều; không tràn ngang.

## Giới hạn
- Tìm kiếm toàn cục khớp ref/tiêu đề/lý do điều khoản; nguyên văn chỉ tìm được trong văn bản đang mở (sau khi file lười tải xong) — đánh đổi để `index.html` không phình.
- Nguyên văn A/A-partial là trích điều/khoản HSE chọn lọc (một số mục "[trích đủ ý]"), không phải toàn văn; viện dẫn chính thức vẫn phải đối chiếu bản hợp nhất/sửa đổi mới nhất.
- B/C và cảnh báo sửa đổi hiển thị đúng mức kiểm chứng của dữ liệu đầu vào; nâng cấp trạng thái cần đối chiếu bản chính thức, không tự nâng.
