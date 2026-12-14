# Phương án C biểu mẫu + tối ưu chữ dày — báo cáo tích hợp (14/12/2026)

Anh Thắng chọn 13:31 ngày 14/12/2026: "Chọn phương án C danh sách trái xem trước phải"
(mockup `hse-mockup-chu-day-2026-12-14.html`). Nhánh `feature/forms-option-c-density`
từ main `66182593`. **Chưa merge, chưa deploy — chờ anh nghiệm thu trực quan.**
Chỉ sửa `source/template.html` (+ test), build lại `index.html`; `content.json` không đổi.

## 01 · Biểu mẫu — phương án C

- Gộp hai danh sách trùng ("Biểu mẫu trong tài liệu nguồn" + "Biểu mẫu riêng tách
  từ tài liệu", trùng 59/63 mẫu) thành **một danh sách duy nhất bên trái**: tên +
  chip phụ lục/trang + chip trạng thái. Đủ 63 mẫu / 23 tài liệu, mỗi mẫu đúng một lần.
- **Panel xem trước bên phải** hiển thị biểu mẫu đúng định dạng HTML đã chuyển đổi
  (`assets/forms-html/`, tái dùng fetch/cache của modal v2) ngay khi chọn mẫu;
  mặc định chọn mẫu đầu tiên nên panel không trống (PC/iPad ngang).
- Nút trong panel: **Xem toàn màn hình** (modal cũ, giữ nguyên metadata/tải bản gốc),
  **Tải Word từng mẫu** (nhãn theo trạng thái: bản gốc / mẫu tạo mới / chưa xác minh /
  bảng tham chiếu), **Xem trong quy trình** (neo phụ lục trong trình đọc, khi có).
- **Tải tất cả (Word)** tải lần lượt từng file .docx của tài liệu; **tìm kiếm**
  trong mục khi tài liệu có >4 mẫu (vd 12 mẫu của Kế hoạch quản lý sự cố).
- Trạng thái **"Chưa xác minh ô ký"** hiện rõ ở cả danh sách lẫn panel (kèm ghi chú
  đối chiếu PDF gốc trang 31 cho Form-04 của An toàn vận chuyển).
- Mẫu Ban QLDA thu gọn **một dải** (mã · tên + nút tải trọn bộ); ba đoạn giải thích
  dài + nút "Mở panel biểu mẫu trong trình đọc" chuyển vào mục gập
  **"Ghi chú về biểu mẫu"** — không mất nội dung/chức năng. Tên/trang của mẫu trong
  tài liệu nguồn hiện ở dòng meta của panel ("Trong tài liệu: … · Trang …").
- PC 1440 / iPad ngang 1180: hai cột (danh sách 300–400px + xem trước).
  iPad dọc 820 / điện thoại 390: xếp chồng danh sách trên (cuộn riêng, tối đa 46vh),
  xem trước dưới; bấm mẫu tự cuộn tới panel. Chữ không thu nhỏ, vùng chạm ≥56px.

## Tối ưu chữ dày (nguyên tắc hàng gọn + ghi chú gập, không mất nội dung)

- **03 · Nội dung toàn văn:** hướng dẫn trình đọc dài → mục gập "Hướng dẫn trình đọc";
  bỏ hai nút xem trùng ("Xem toàn văn" / "Xem biểu mẫu trong trình đọc" — biểu mẫu đã
  ở mục 01); khi đang mở tại phụ lục vẫn có chip + nút quay lại toàn văn. Giữ chọn
  phiên bản, "Mở riêng", iframe, dòng dự phòng.
- **04 · Lưu đồ:** mục đích dài thu 2 dòng + gập xem đầy đủ; banner gợi ý rút ngắn;
  chú giải màu + hướng dẫn thao tác vào mục gập; ghi chú ảnh lưu đồ gốc và ghi chú
  lưu đồ trích vào mục gập. Giữ nguyên workflow bấm bước mở panel chi tiết, zoom/pan/
  pinch, thẻ tổng quan (gọn hơn), toàn văn bước dạng chữ (đã gập từ trước).
- **02 · Bài giảng đào tạo:** meta thành chip gọn (slide/đối tượng/thời lượng/hình
  thức/ôn tập), ghi chú vào mục gập; thẻ bài giảng ở trang đào tạo: chip
  "8 slide · thời lượng", đối tượng chuyển vào "Xem thêm" cùng hình thức/kiểm tra/ôn tập.
- **05 · Liên kết:** năm nhóm thành hàng gọn nhãn trái + chip nút phải; nhóm trống
  một dòng ngắn thay đoạn dài. Giữ đủ nút quy trình BQLDA/rủi ro/tình huống/LNG/
  biểu mẫu & tài liệu nguồn.
- **Tra cứu thư viện 59 tài liệu:** giới thiệu + ghi chú áp dụng vào mục gập; bảng
  bỏ cột "Toàn văn"/"Quy trình BQLDA liên quan" riêng — chip quy trình liên quan nằm
  dưới tên, nút Xem/Đọc HTML/Bài giảng cùng một hàng gọn; ghi chú tài liệu cắt 1 dòng
  (xem đầy đủ khi rê chuột). Tra cứu biểu mẫu 63: đoạn giới thiệu vào mục gập, hàng
  gọn, giữ tìm kiếm/lọc theo tài liệu, Xem/Tải từng mẫu.
- Giữ nguyên hero/màu thẻ/logo/chuỗi LNG/sơ đồ tổ chức zoom/CCC.

## Đo chiều cao mục (px, headless Chromium, cùng cảnh before/after)

| Mục | PC 1440 before → after | iPad dọc 820 before → after |
|---|---|---|
| 01 Biểu mẫu 4 mẫu (0300) | 1092 → 1114 (thêm xem trước) | 1157 → 1535 (xếp chồng + xem trước) |
| 01 Biểu mẫu 12 mẫu (0120) | 2321 → 1139 (−51%) | 2429 → 1798 (−26%) |
| 03 Toàn văn | 860 → 810 | 1105 → 1001 |
| 04 Lưu đồ | 1249 → 1178 | 1536 → 1392 |
| 02 Bài giảng | 344 → 286 | 344 → 286 |
| 05 Liên kết | 456 → 322 | 456 → 467 (nhãn xếp trên chip) |
| Tra cứu 59 tài liệu | 6971 → 5519 (−21%) | 8621 → 7852 |
| Tra cứu 63 biểu mẫu | 7218 → 6419 | 7485 → 6419 |

## Kiểm chứng

- `source/test_app.js` PASS; `source/test_orgchart.js` PASS;
  `source/test_workflow_forms.js` PASS (thêm assert phương án C: 23 tài liệu mỗi mẫu
  đúng một lần trong danh sách, không còn hai danh sách trùng, mặc định mẫu đầu,
  chọn mẫu đổi panel, tìm kiếm trong mục, "Chưa xác minh ô ký", dải Ban QLDA).
- Regression CCC: workspace 99/99, KPI 212/212, mobilization 41/41, authority 61/61,
  smoke 39/39 PASS.
- Quét render 59 tài liệu × 4 khổ (1440/1180/820/390) = 236 tổ hợp: số mẫu trong
  danh sách khớp dữ liệu, có panel xem trước, không còn danh sách trùng, không tràn
  ngang, 0 lỗi JS.
- Bấm chuột thật chọn Form-04 (An toàn vận chuyển) ở PC: panel đổi từ mẫu phê duyệt
  lái xe sang "Yêu cầu chở hàng + xác nhận của lái xe", hiện đúng định dạng + ghi chú
  chưa xác minh ô ký. Chạm thật ở mobile 390: chọn đúng mẫu, panel hiện đúng.
- Ảnh before/after: `hse-forms-option-c-screenshots-2026-12-14.zip`
  (32 cảnh × 2 + 2 ảnh chọn Form-04).

## Giới hạn / NOT RUN

- Chưa kiểm trên iPad/iPhone thật (headless giả lập 1180/820/390).
- "Tải tất cả" tải lần lượt nhiều file .docx — trình duyệt có thể hỏi cho phép tải
  nhiều file; chưa kiểm trên trình duyệt thật của anh.
- Panel xem trước cần mạng/hosted để fetch `assets/forms-html/`; mở file:// ngoại
  tuyến hiện thông báo lỗi trung thực + vẫn tải Word được (như modal v2).
- Chưa merge main, chưa deploy. Dừng chờ anh nghiệm thu trực quan.

## Sửa 3 lỗi QA độc lập (14/12/2026, sau HEAD d4734604)

1. **Rò từ khóa tìm kiếm chéo tài liệu:** `nsrpFormsHtml` reset `ui.formQuery`
   khi tài liệu chi tiết thay đổi (`ui.formQueryDoc`); thêm phòng thủ: ô tìm
   kiếm hiện cả khi tài liệu ≤4 mẫu mà đang có từ khóa, không bao giờ kẹt
   danh sách 0 mẫu không có ô để xóa.
2. **"Xem trong quy trình →" không thấy gì:** helper `openNsrpReader(anchor)`
   chuyển tab Toàn văn (`v6tab='full'`), mở mục trình đọc, cuộn tới đúng
   section `mod-nsrp-reader` (trước đây cuộn tới `#nsrp-reader` không tồn
   tại), neo phụ lục đúng mẫu; cuộn lại sau khi iframe load (iframe tự cuộn
   trang cha che tiêu đề mục). Áp cho cả nút panel, nút trong gập "Mở panel
   biểu mẫu trong trình đọc", nút ở mục Lưu đồ, nút "Xem toàn văn" và nút
   "Mở phụ lục trong trình đọc" trong modal (trước đây `goto()` xóa tab vừa đặt).
3. **Panel bị header dính che (iPad dọc/mobile):** `.fx-preview`
   `scroll-margin-top:128px` (≤760px: `160px`, khớp đáy header dính đo thật
   113px/145px); chọn mẫu cuộn lại nếu render tải biểu mẫu hủy cuộn mượt.

Kiểm chứng: tái hiện lỗi 1 trước sửa (0 mẫu, không ô tìm); sau sửa 3 kịch bản
bấm/gõ/chạm thật headless đều ĐẠT (chuyển 0120→0300 đủ 4 mẫu; Form-04 mở tab
Toàn văn tại Phụ lục 6 `#bieu-mau-6`, mục ở top=128px; nút gập `#bieu-mau-2`,
nút lưu đồ `#luu-do`; iPad dọc panel top=120px dưới đáy header 113px, mobile
top=155px dưới 145px; 0 lỗi JS). `test_app`/`test_orgchart`/
`test_workflow_forms` (thêm assert hồi quy 3 lỗi) PASS; regression CCC:
workspace 99/99, KPI 212/212, mobilization 41/41, authority 61/61 PASS;
smoke 38/39 — S21 IndexedDB "database connection is closing" trong CCC
store.js, chạy CCC độc lập, không liên quan thay đổi này (lặp lại 2 lần).
Ảnh sau sửa: `hse-forms-option-c-qafix-screenshots-2026-12-14.zip`.
Chưa merge, chưa deploy — chờ anh nghiệm thu.
