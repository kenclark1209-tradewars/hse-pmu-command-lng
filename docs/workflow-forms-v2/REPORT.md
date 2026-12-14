# Workflow + biểu mẫu v2 — báo cáo builder (14/12/2026)

Nhánh `feature/workflow-forms-v2` từ main `087d4a44`. Chưa merge, chưa deploy —
chờ Owner nghiệm thu trực quan.

## Chẩn đoán bản trước (đã kiểm chứng bằng click chuột/tay thật, headless Chromium)

1. **Bấm vào bước không mở panel chi tiết.** `wfBind()` gọi
   `vp.setPointerCapture()` ngay khi `pointerdown` trên viewport; capture làm
   sự kiện `click` bị retarget về viewport nên handler không thấy nút bước.
   Click chuột thật: drawer KHÔNG mở; click bằng JS (`.click()`): mở — đó là
   lý do test tự động cũ (giả lập click) vẫn xanh trong khi người dùng bấm
   không ăn.
2. **Tab "Lưu đồ"/"Biểu mẫu" vẫn thu gọn nội dung** (`mod-nsrp-flow`,
   `mod-nsrp-forms` mặc định `false`), phải bấm "Mở +" thêm lần nữa.
3. Sơ đồ chưa "nhìn là hiểu": không có điểm Bắt đầu/Kết thúc, nút nhỏ chữ
   14,5px căn giữa trong khung trống lớn, bước chưa ghi vai trò thì im lặng
   bỏ chip, không có gợi ý bấm rõ ràng, nhánh khắc phục không vẽ đường quay lại.
4. "Xem biểu mẫu" chỉ hiện metadata + nút tải Word, không có nội dung biểu mẫu.

## Đã sửa

### Workflow (55 tài liệu, 428 bước, 24 quyết định, 48 nhánh)

- Chỉ `setPointerCapture` khi đã kéo quá ngưỡng 5px hoặc pinch — bấm thường
  mở panel; kéo/pinch/zoom/fit giữ nguyên (bỏ dblclick-zoom để tránh xung đột
  với bấm mở chi tiết).
- Bấm tab tự mở mục tương ứng.
- Thêm nút **BẮT ĐẦU / KẾT THÚC**, dải "đọc nhanh" (số bước, số điểm quyết
  định, vai trò chịu trách nhiệm + số bước chưa ghi vai trò), banner gợi ý
  "Bấm vào một bước bất kỳ…", chú giải ký hiệu đầy đủ.
- Nút bước lớn hơn, chữ 16,5px căn trái, số bước nổi bật, chip
  "Chịu trách nhiệm: …" hoặc chip đứt nét "Vai trò: tài liệu chưa ghi — cần
  bổ sung" (130/428 bước; không bịa vai trò, không swimlane vì vai trò là
  văn bản tự do, nhiều giá trị khác nhau — swimlane sẽ vỡ sơ đồ).
- Thoi quyết định lớn hơn; nhánh "✓ ĐI TIẾP" / "↩ DỪNG / KHẮC PHỤC — QUAY LẠI"
  kèm đường đứt đỏ vòng về điểm quyết định.
- Panel chi tiết đầy đủ: toàn văn bước, các nhánh, đủ 3 vai trò (thiếu ghi
  "cần bổ sung theo hồ sơ dự án"), đầu vào/đầu ra theo trình tự (bước
  trước/sau, bấm chuyển được), biểu mẫu của tài liệu (bấm xem ngay), nút đóng
  cố định, bước đang xem nổi bật trên sơ đồ ("● Đang xem").
- Giữ mục toàn văn dạng chữ, ảnh lưu đồ gốc 12 tài liệu, lý do 4 tài liệu
  không lưu đồ. `content.json` không sửa.

### Biểu mẫu đúng định dạng (63 mẫu Word, 23 tài liệu)

- `source/convert_forms.py` chuyển đổi trung thực `.docx` → HTML (đoạn văn,
  kiểu/căn lề/đậm/nghiêng/cỡ chữ/màu, bảng theo lưới cột gốc, gridSpan/vMerge,
  shading ô, ảnh nhúng, footer) vào `assets/forms-html/<tên>.html` +
  `manifest.json`. Ảnh chụp mẫu >60KB được nén JPEG tối đa 1600px (nội dung
  giữ nguyên) để tải lười nhẹ.
- Modal "Xem biểu mẫu" tải lười fragment khi bấm (trạng thái đang tải/lỗi rõ
  ràng, lỗi thì giữ nút tải Word), hiển thị dạng tờ giấy trắng chữ đen cuộn
  được, bảng rộng cuộn ngang trong khung. Giữ tìm kiếm/lọc, Mẫu trước/sau,
  nút tải Word (nhãn theo trạng thái ok/created/unverified/reference),
  metadata.
- Đối chiếu tự động: 63/63 mẫu, 188 bảng, 1.718 hàng, 6.881 ô, 34 ảnh,
  **0 ký tự thiếu** so với toàn văn `.docx` gốc (chuẩn hoá khoảng trắng).

## Kiểm chứng

- `source/test_workflow_forms.js` (mở rộng): 55 sơ đồ / 428 nút / 24 thoi /
  48 nhánh, drawer + bản chữ giữ đủ chữ 428 bước, 4 lý do không lưu đồ,
  63/63 biểu mẫu tải lười đúng URL forms-html.
- Quét render 59 tài liệu × 1440/1180/820/390: nút/thoi/nhánh/terminal khớp
  dữ liệu, 0 cắt chữ, 0 tràn ngang, 0 lỗi JS. Click chuột/tay thật vào bước
  thường + điểm quyết định mở panel ở cả 4 cỡ.
- Mở đủ 63 biểu mẫu trong modal ở 1440 + 390: 63/63 hiện đúng định dạng,
  tổng 188 bảng khớp manifest, 0 tràn ngang, 0 lỗi JS.
- Regression: `test_app.js` PASS, `test_orgchart.js` PASS, CCC workspace
  99/99, mobilization 41/41, authority 61/61, smoke PASS, KPI 212/212.
- Ảnh before/after: `hse-workflow-forms-v2-screenshots-2026-12-14.zip`
  (gửi kèm ngoài repo).

## Giới hạn còn lại

- Bản xem biểu mẫu là HTML chuyển đổi từ Word: bố cục bảng/chữ trung thực,
  nhưng không phải bản in PDF từng trang; điền/in chính thức dùng file Word.
- Mở `index.html` ngoại tuyến bằng `file://` thì fetch biểu mẫu bị trình
  duyệt chặn — modal báo lỗi rõ và giữ nút tải Word (trên web chạy bình thường).
- Đầu vào/đầu ra của bước là bước trước/sau theo trình tự tài liệu ghi; tài
  liệu không gắn biểu mẫu riêng cho từng bước nên panel liệt kê biểu mẫu của
  cả tài liệu và ghi rõ điều đó.
- Chưa kiểm chứng trên iPad/iPhone thật (chỉ emulator Chromium 1180/820/390).
