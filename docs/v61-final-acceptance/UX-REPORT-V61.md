# UX REPORT V6.1 — Nghiệm thu độc lập (HSE PMU COMMAND LNG)

Reviewer độc lập, không sửa code sản phẩm. Kiểm chứng bằng mắt trên headless Chromium
(playwright chromium-1255), HTTP server cục bộ phục vụ `repo/`, profile trình duyệt trống
(mở lần đầu thật). Hai vai: (a) anh Thắng lần đầu tự nhập nhà thầu thật
(NT-UX01 → gói GT-01 → hợp đồng HD-UX01 → register 127 yêu cầu), (b) nhà tuyển dụng xem
trang chủ + Present Mode. Khổ máy đã xem thật: 1440×900, 1024×768 (iPad ngang),
768×1024 (iPad dọc), 390×844 (mobile). Ảnh bằng chứng: `shots-ux/` (probe-log.json,
probe2-log.json chứa số đo). Script probe: `ux-probe.js`, `ux-probe2.js` (ngoài repo).

## Kết luận trước

**Chưa đạt chuẩn sử dụng thật hằng ngày — đạt có điều kiện trên PC, chưa đạt trên iPad dọc.**
Luồng nghiệp vụ chạy hết và trung thực (trống thật, chặn thật, Present cô lập thật), nhưng
3 lỗi MAJOR làm việc nhập/xử lý hồ sơ thật mỗi ngày thành cực hình hoặc rủi ro mất dữ liệu
âm thầm: (1) bảng Document Register 127 dòng cao **39.123px ở 1440** (~43 màn hình cuộn),
mỗi dòng ~374px, cột hành động nằm ngoài khung phải cuộn ngang; (2) import CSV tiêu đề
tiếng Việt không dấu **không ánh xạ được cột mã/email mà vẫn báo "3 dòng hợp lệ, 0 lỗi,
0 trùng"** — ghi vào là mất mã nhà thầu âm thầm; (3) iPad dọc 768 và mobile 390: menu
13 mục chiếm nửa màn hình đầu tiên của **mọi** màn CCC, không thu gọn được.
Sửa 3 MAJOR này (đều là sửa giao diện, không đụng nghiệp vụ) thì đạt chuẩn PC + iPad.

Không có BLOCKER chức năng: không mất dữ liệu, không kẹt luồng, Present thoát ra dữ liệu
thật nguyên vẹn (kiểm chứng: 1 nhà thầu NT-UX01 trước/sau Present, badge trở lại
"KHÔNG GIAN LÀM VIỆC CÁ NHÂN — DỮ LIỆU TRÊN THIẾT BỊ", ảnh 29).

---

## MAJOR

### M1. Bảng hồ sơ đầu vào: 127 dòng × ~374px, cột hành động ngoài khung (1440/1024/768/390)
Ảnh: `19-ccc-1440-register-table.png`, `30/31/32-ccc-*-register*.png`.
Số đo: chiều cao trang register 39.123px (1440), 39.431px (1024), 40.466px (768),
41.316px (390); 296 control hiển thị cùng lúc; bảng 9 cột, vùng cuộn ngang
scrollWidth 1.249 > clientWidth 1.103 ngay ở 1440 — cột "Áp dụng" và nút "Nộp/kiểm tra"
bị cắt ở mép phải (ảnh 19 thấy rõ nút bị xén). Nguyên nhân: mỗi dòng nhồi toàn văn
"Nguồn… Phạm vi… Hiệu lực/hạn…" dưới tên hồ sơ. Người dùng thật phải xử lý từng hồ sơ
trong danh sách này mỗi ngày — hiện tại tìm 1 hồ sơ giữa 43 màn hình cuộn, rồi cuộn
ngang mới bấm được nút của chính dòng đó. Lọc theo nhóm/trạng thái có sẵn nhưng mặc định
"Tất cả 14 nhóm / 127 hiển thị" là mặc định tệ nhất.
Đề xuất sửa cụ thể:
- Dòng gọn 1–2 dòng: Mã · Tên hồ sơ · Cổng · Mức bắt buộc · Trạng thái · nút Nộp/kiểm tra
  (ghim cột hành động bên phải, luôn nhìn thấy). Nguồn/Phạm vi/Hiệu lực/Người kiểm tra/
  Trạng thái phê duyệt đưa vào panel chi tiết khi bấm vào dòng (hoặc nút "Chi tiết").
- Mặc định lọc "Đang chặn gate" hoặc nhóm đầu tiên thay vì 127 dòng; thêm đếm theo nhóm
  trên dropdown. Phân trang hoặc "hiển thị 25 dòng" cũng được, nhưng gọn dòng là chính.
- Mục tiêu đo được: chiều cao trang mặc định < 6.000px ở 1440; nút hành động không cần
  cuộn ngang ở ≥1024.

### M2. Import: cột không ánh xạ được vẫn báo "hợp lệ" — mất mã/email âm thầm (1440)
Ảnh: `20-ccc-1440-import.png`, `21-ccc-1440-import-preview.png`.
Thử thật bằng CSV dán tay, tiêu đề kiểu Excel Việt Nam không dấu
`Ma nha thau,Ten nha thau,Email lien he,Cot la`, 3 dòng gồm 1 dòng thiếu mã và
2 dòng trùng mã NT-UX1. Kết quả: chỉ `name` tự ánh xạ; `code` và `contactEmail`
"— không ánh xạ —", nhưng hệ thống kết luận **"Dòng hợp lệ: 3 · Dòng lỗi: 0 · Trùng: 0"**
và mời "Xác nhận ghi 3 dòng hợp lệ". Người dùng bấm ghi là 3 nhà thầu vào hệ thống
không mã gốc, không email, trùng lặp không bị phát hiện — đúng loại lỗi dữ liệu mà
workspace này sinh ra để ngăn. Thêm: nhãn ánh xạ là tên trường tiếng Anh
(code/name/taxCode/contactEmail) trong khi người dùng Việt; ô dán CSV bị xóa trắng sau
khi xem trước (muốn sửa 1 ký tự phải dán lại từ đầu — ảnh 21).
Điểm đạt của màn này: có Tải mẫu CSV + Tải mẫu Excel (.xls), quy trình
xem trước → ánh xạ → kiểm tra → chỉ ghi khi xác nhận ghi rõ trên đầu trang, bảng xem
trước từng dòng có cột Kết quả.
Đề xuất sửa cụ thể:
- Nhận diện tiêu đề tiếng Việt có/không dấu (ma nha thau/mã nhà thầu → code,
  email → contactEmail, ma so thue/mst → taxCode, nguoi lien he, dien thoai/sdt…).
- Cảnh báo vàng rõ ràng khi cột quan trọng (code, taxCode, contactEmail) chưa ánh xạ mà
  file có cột thừa chưa dùng: "2 cột trong file chưa được ánh xạ: Ma nha thau, Email
  lien he — dữ liệu các cột này sẽ KHÔNG được ghi." Không cho kết luận "0 lỗi" im lặng.
- Nhãn ánh xạ tiếng Việt kèm tên trường: "Mã nhà thầu (code)".
- Giữ nguyên nội dung ô dán sau xem trước.

### M3. CCC iPad dọc 768 + mobile 390: menu 13 mục chiếm nửa màn hình mọi trang
Ảnh: `31-ccc-768-register.png`, `32-ccc-390-register.png`, `33-ccc-390-home.png`.
Ở 768 dọc, header + lưới menu 2 cột (7 mục workspace + 6 nhóm nghiệp vụ) chiếm ~55%
chiều cao màn hình đầu tiên; nội dung bắt đầu ở nửa dưới. Ở 390 còn tệ hơn. Không có
nút thu gọn/hamburger/bottom-nav như app chính (app chính 390 làm tốt: Menu + thanh
dưới 5 mục, ảnh `08-main-390.png`). CCC là công cụ anh sẽ cầm iPad đi hiện trường —
mỗi lần chuyển màn lại cuộn qua 13 mục menu là không đạt.
Đề xuất: ≤820px thu menu thành thanh trên gọn (tên màn hiện tại + nút Menu mở drawer)
hoặc bottom-nav 5 mục chính của workspace + "Thêm". Mục tiêu: nội dung bắt đầu trong
200px đầu ở 768/390.

### M4. Màn Vận hành: một form khổng lồ dùng chung cho ~15 loại bản ghi (1440)
Ảnh: `23-ccc-1440-ops.png`. Một form 13 trường (Phân hệ, Hợp đồng, Mã, Tên, Trạng thái,
Khu vực, Ngày/hạn, Ngày hết hạn/kiểm định, Người phụ trách, Số giờ, Ghi chú, checkbox
SWMS) phục vụ mọi thứ từ lao động, thiết bị, PTW, NCR, Stop Work tới giờ công. Trường
không liên quan vẫn hiện (nhập NCR vẫn thấy "Số giờ (giờ công)" và checkbox SWMS);
"Trạng thái" là ô text tự do cho mọi loại — gõ sai một chữ là dữ liệu lệch chuẩn mà
không ai biết. Đây là màn nhập liệu hằng ngày nhất sau register.
Đề xuất: đổi trường theo Phân hệ đã chọn (ẩn trường không liên quan), Trạng thái thành
dropdown theo từng loại, ngày dùng input type=date. Tối thiểu: ẩn Số giờ khi không phải
giờ công, ẩn SWMS khi không phải PTW (hiện checkbox luôn hiện, chỉ ghi chú chữ nhỏ).

---

## MINOR

1. **Header CCC tràn 2 hàng ở 1440, nút "Reset workspace…" đỏ đứng một mình hàng dưới**
   mọi màn (ảnh 10, 13, 18, 20). Nút phá hủy dữ liệu là thứ nổi bật nhất sau badge;
   Export/Import ở header cũng dễ nhầm với "Nhập hàng loạt"/"Báo cáo" trong menu
   (Import header là gì không ghi rõ). Đề xuất: Reset chuyển vào màn Dữ liệu & Backup;
   header chỉ giữ badge + VI/EN + vai trò + Trình diễn; Export/Import đổi tên rõ
   ("Backup"/"Khôi phục") hoặc bỏ khỏi header.
2. **Màn trống đầu tiên: 8 thẻ KPI số 0/N/A đứng trước form thiết lập**, "Hành động
   tiếp theo" (danh sách 5 bước rất tốt, ảnh 11) nằm dưới fold. Người mở lần đầu thấy
   một bức tường số 0 trước khi thấy phải làm gì. Đề xuất: khi workspace trống, đưa
   khối Hành động tiếp theo + Thiết lập dự án lên trên KPI, hoặc thu KPI thành 1 dòng.
   Cảnh báo dữ liệu thiết bị/bảo mật thì đạt: banner vàng rõ, đúng chỗ, không dọa quá
   (ảnh 10). Nhãn DEMO ở chế độ làm việc: không còn gây hiểu nhầm — badge ghi
   "KHÔNG GIAN LÀM VIỆC CÁ NHÂN — DỮ LIỆU TRÊN THIẾT BỊ", dòng phụ "DEMO chỉ còn ở
   Present Mode". Chỉ còn chữ DEMO trong nội dung catalogue ("DEMO PARAMETER",
   4–5 lần ở register) — đúng ngữ cảnh kỹ thuật, chấp nhận được.
3. **Wizard không tự cuộn tới bước tiếp theo.** Đăng ký xong nhà thầu, banner báo
   "Bước tiếp theo: Tạo gói thầu/hợp đồng…" nhưng form Bước 1 vẫn chiếm đầu trang,
   Passport/Bước 2 nằm dưới danh sách — phải tự cuộn tìm (ảnh 15). Đề xuất:
   scrollIntoView tới khối Passport sau khi đăng ký/tạo hợp đồng. Số thao tác toàn
   luồng thì gọn: thiết lập dự án 3 trường + 1 bấm; nhà thầu 8 trường (1 bắt buộc) +
   1 bấm; gói thầu 2 trường; hợp đồng 4 trường + 1 bấm sinh 127 yêu cầu. Form không
   khổng lồ. Thuật ngữ nhất quán và đúng chuẩn đã chốt: đầu register ghi
   "Đã nộp ≠ đạt ≠ sẵn sàng huy động G3 ≠ sẵn sàng thực hiện G4 ≠ quyền PTW của EPC"
   (ảnh 18); ops ghi "PTW Mode 2 do EPC cấp" + checkbox SWMS "chỉ tick khi có bằng
   chứng EPC" (ảnh 23). Không thấy chỗ nào lẫn đã nộp/đạt/huy động/thực hiện.
4. **Banner thông báo cũ dính sang màn khác.** "Đã kiểm tra 3 dòng — chưa ghi dữ liệu"
   của màn Import vẫn hiện trên Register, Ops, Reports, Data sau khi chuyển màn
   (ảnh 23, 30, 31) — người dùng tưởng màn hiện tại vừa kiểm tra gì đó. Đề xuất: xóa
   flash message khi đổi route.
5. **Nút "Xác nhận sẵn sàng huy động (G3)" trông bấm được (teal, không disabled) khi
   đang bị chặn 68 hồ sơ** (ảnh 18). Bấm vào thì giải thích rất tốt (68 hồ sơ, mục
   khóa cứng R1/R3/R6/R7/R12, lý do từng mã — probe2-log) nên chỉ là lỗi affordance:
   nên để trạng thái disabled kèm dòng "còn 68 hồ sơ bắt buộc chưa đạt" ngay cạnh nút,
   hoặc giữ bấm được nhưng đổi màu trung tính. Tương tự khối lý do chặn là một đoạn
   văn dài đặc chữ nối bằng dấu | — nên thành danh sách gạch đầu dòng, tối đa 5 mục
   + "và 63 mục nữa (lọc Đang chặn gate)" như hiện tại đã có phần đuôi.
6. **Validation nói tiếng Anh kỹ thuật:** submit trống báo "Thiếu trường bắt buộc:
   name" (probe-log emptySubmitText) thay vì "Tên pháp nhân". Sửa map tên trường.
7. **EN chỉ dịch khung, thân workspace vẫn tiếng Việt** (ảnh 44): bấm EN, header/nav
   Anh nhưng register vẫn "Hồ sơ đầu vào… Chưa thể xác nhận…". Có dòng chú thích
   "Main screens in English; simulated records remain in Vietnamese" — nhưng đây là
   dữ liệu thật của người dùng, không phải simulated records; chú thích gây hiểu nhầm
   ngược. Nếu chưa dịch thân ws-views thì sửa chú thích thành "Workspace content
   remains in Vietnamese" và cân nhắc ẩn nút EN trong CCC cho tới khi dịch xong —
   nhà tuyển dụng nước ngoài bấm EN rồi thấy nửa Anh nửa Việt trông dở hơn để VI hẳn.
8. **Chữ nhỏ:** min font đo được 9.5px (app chính 768), 10px (1440/390), 11–11.5px
   (CCC) — nhãn phụ/eyebrow. Thân bài đọc tốt, không bị thu nhỏ nhồi nội dung; nhưng
   nhãn 9.5–10px trên iPad là dưới ngưỡng đọc thoải mái. Nâng sàn nhãn phụ lên 11px.
   Cỡ chạm: đa số đạt; vài nút 33–35px cao (VI/EN, Nhập hàng loạt CSV/Excel, role
   select 30px) — dưới chuẩn 44px cho iPad, nên nâng padding.
9. **App chính: "Tiếp tục/Yêu thích" nằm dưới khối Việc của bạn** (ảnh 41) — đúng
   vị trí phụ, hoạt động thật: vào "Vai trò chủ đầu tư" rồi về trang chủ hiện
   "Tiếp tục đúng hồ sơ/mục đang xem: Vai trò chủ đầu tư"; bấm Yêu thích hiện danh
   sách "Yêu thích: Tổng quan". Lần đầu mở (chưa có lịch sử) không hiện Tiếp tục —
   đúng. **Focus Reading:** không có nút/chế độ mang tên Focus; chỉ có icon
   "Toàn màn hình" (title, không nhãn chữ) cạnh nút theme. Nếu Focus Reading là tính
   năng đã hứa ở V6.0 thì ở bản này không tìm thấy bằng mắt — cần builder xác nhận
   nó là nút toàn màn hình hay đã bị mất. (Headless không vào fullscreen thật được,
   phần này NOT RUN trên máy thật.)
10. **CCC không có theme sáng** (chỉ navy tối), trong khi app chính sáng/tối đều đẹp
    (ảnh 05 theme sáng: blueprint giữ nguyên, thẻ 9 mục đọc rõ). Nếu CCC dùng ngoài
    nắng hiện trường, theme sáng là nhu cầu thật; ghi nhận là thiếu, không phải lỗi
    hồi quy.

## Điểm đã đạt (kèm màn hình/khổ máy đã xem thật)

- **Trang chủ đúng chỉ đạo 16:38** (1440, ảnh 01→02/03): hero "HSE Manager phía chủ
  đầu tư" → "Phạm vi hệ thống quản trị" đủ 9 thẻ (35/59/12/59/44/132/7/7/100) →
  "Việc của bạn hôm nay" (4 persona + 4 nhóm nhiệm vụ) nằm dưới. Thứ tự đo bằng vị trí
  text: hero < Phạm vi < Việc của bạn. Sidebar 5 không gian, chỉ nhóm đang mở phô
  3 mục con, tổng 8 link hiển thị — không phô 16 mục (ảnh 01).
- **Tìm kiếm toàn cục** (1440, ảnh 04): gõ "PTW" ra 23 kết quả có nhãn loại
  (Quy trình/Tình huống/Thuật ngữ), có dropdown "Lọc loại". Đạt yêu cầu lọc loại.
- **Mở lần đầu trống thật, trung thực** (1440, ảnh 10): 0 nhà thầu, KPI N/A ghi
  "Chưa đủ dữ liệu — không hiển thị 0 giả", cảnh báo IndexedDB/mất dữ liệu/không nhập
  hồ sơ mật rõ ràng, không dữ liệu giả nào đội lốt thật.
- **Wizard đăng ký → hợp đồng → 127 yêu cầu/14 nhóm** chạy một mạch (ảnh 13→15→17→18):
  banner mỗi bước nói rõ bước tiếp theo; % hoàn thiện "0/121 (0%) · Chặn G3: 68 ·
  Cảnh báo PROPOSED/PENDING (không chặn cứng): 39" — con số hành động được, không
  trang trí. Chặn readiness là chặn thật kèm lý do từng mã hồ sơ.
- **Present Mode trình diễn được, cô lập thật** (1440, ảnh 27/28): nhãn
  "CHẾ ĐỘ TRÌNH DIỄN PHỎNG VẤN · DEMO — DỮ LIỆU GIẢ ĐỊNH" rõ ngay dòng đầu, 7 bước có
  thanh tiến trình + "Nói gì (~20–30 giây)", thoát ra dữ liệu thật nguyên vẹn
  (NT-UX01 còn nguyên, badge trở lại workspace). Nhà tuyển dụng không thể nhầm demo
  với thật ở bất kỳ phía nào.
- **Không tràn ngang ở mọi khổ đã đo** (1440/1024/768/390, cả app chính lẫn CCC):
  scrollWidth = clientWidth mọi màn; bảng register cuộn ngang trong khung riêng
  (một ngữ cảnh cuộn dọc chính, không cuộn lồng toàn trang). App chính 390 có
  bottom-nav 5 mục + Menu, hero/9 thẻ xếp dọc đọc tốt (ảnh 08). 1024 CCC dùng được
  như PC thu nhỏ (ảnh 30).
- **Nhận diện giữ nguyên:** navy/blueprint, "CREATED BY: NGUYỄN THẮNG" ở sidebar app
  chính + footer V6.1, "Created by Nguyễn Bá Thắng" ở header CCC và footer Present.
  Theme sáng app chính không vỡ bố cục (ảnh 05).

## NOT RUN / giới hạn của lượt nghiệm thu này

- iPad/iPhone thật, cảm ứng thật, Safari: chưa chạy (chỉ Chromium giả lập khổ máy).
- Tải mẫu CSV/Excel: nút có mặt và đúng nhãn (ảnh 20); nội dung file tải xuống chưa
  mở kiểm chứng trong lượt này (builder đã có E2E .xlsx thật theo BUILD-LOG).
- Fullscreen/Focus Reading trên máy thật: NOT RUN (headless).
- Đính kèm file, backup/restore, xuất báo cáo: ngoài phạm vi UX lượt này, đã có
  E2E của builder; chỉ xem bề mặt màn Báo cáo/Dữ liệu (ảnh 24/25) — bố cục ổn,
  không lỗi thị giác lộ ra.

## Thứ tự sửa đề xuất (trước khi anh nhập dữ liệu thật hằng ngày)

1. M2 import (rủi ro dữ liệu âm thầm) → 2. M1 gọn dòng register + ghim cột hành động
→ 3. M3 thu gọn menu ≤820px → 4. M4 form Vận hành theo loại bản ghi → MINOR 1, 4, 6
(sửa nhanh). Sau đó nghiệm thu lại đúng 3 màn: register 1440/768, import CSV tiếng
Việt, CCC 768 dọc.
