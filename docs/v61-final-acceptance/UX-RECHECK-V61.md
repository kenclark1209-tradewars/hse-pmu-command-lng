# UX RECHECK V6.1 — Kiểm lại độc lập sau vòng sửa (HSE PMU COMMAND LNG)

Reviewer UX độc lập, không sửa code sản phẩm, không merge/deploy/đẩy git.
Bản làm việc: `repo/` (app chính `index.html`; CCC `apps/contractor-command-center/`).
Phương pháp: headless Chromium (playwright chromium-1255) qua CDP, HTTP server cục bộ,
profile trống mở lần đầu thật; thao tác thật qua UI (không gọi API nội bộ để tạo dữ liệu):
tạo nhà thầu NT-RC01 → hợp đồng HD-RC01 → register 127 yêu cầu → import CSV đối kháng →
vận hành theo loại → Focus Reading → tìm kiếm/yêu thích/tiếp tục.
Khổ máy đo thật: 1440×900, 1024×768, 768×1024, 390×844, cả app chính lẫn CCC.
Ảnh bằng chứng: `shots-ux-recheck/` (50 ảnh, `probe-recheck-log.json`, `probe-recheck2-log.json`);
script: `ux-recheck-probe.js`, `ux-recheck-probe2.js` (ngoài repo).

## Verdict

**ĐẠT chuẩn sử dụng thật hằng ngày trên PC + iPad (ngang và dọc), dùng được trên mobile.**
Cả 4 MAJOR vòng 1 đã sửa thật, kiểm chứng bằng thao tác đối kháng chứ không chỉ đọc tuyên bố;
không phát hiện BLOCKER hay MAJOR mới, không hồi quy nghiệp vụ lộ ra ở bề mặt UX.
Còn lại toàn MINOR (mục "Lỗi mới / còn tồn" cuối báo cáo), trong đó đáng sửa nhất là
badge header CCC đè mất chữ tiêu đề ở 1440 và logo CCC quá nhỏ ở 768/390.
Điều kiện giữ nguyên như vòng 1: iPad/iPhone/Safari thật + cảm ứng thật chưa chạy (NOT RUN).

---

## M1. Register gọn — ĐẠT

Ảnh: `25/26/27-ccc-1440-register-*.png`, `47-ccc-*-register-default.png`.
Số đo độc lập (mặc định, lọc "Đang chặn gate G3 (68)", 25 dòng):
- 1440: chiều cao trang **3.594px** (khớp tuyên bố 39.123 → 3.594), dòng đầu 78px
  (5 dòng đầu 78/78/78/78/99), bảng scrollWidth = clientWidth = 1.103 (không cuộn ngang
  trong khung), nút "Nộp/kiểm tra" mép phải 1.300 < 1.440 — luôn trong khung.
- 1024: 4.899px, view bắt đầu 156px, nút hành động trong khung (mép phải 924/1.024),
  bảng 947 = 947. 768: 8.160px, view 183px, nút mép phải 650/768, bảng 714 = 714.
  390: 10.267px, view 198px, nút mép phải 284/390, bảng 336 = 336.
  (768/390 cao hơn số builder công bố 7.856/9.773 một phần vì phiên đo giữ form nộp hồ sơ
  đã chọn từ bước trước; vẫn giảm ~4–5 lần so với 40.466/41.316 vòng 1, không tràn ngang.)
- Mặc định lọc "Đang chặn gate G3 (68)" thật, kể cả sau khi đổi lọc rồi quay lại màn
  (tự về mặc định chặn gate). Mọi lựa chọn lọc có đếm: Chưa đạt — mọi cổng (127),
  Chưa nộp/quá hạn (127), Đã đạt (0), Tất cả (127); dropdown nhóm đếm đủ 14 nhóm
  (8/10/9/10/8/8/10/7/12/9/6/9/11/10 = 127).
- "Hiển thị thêm (còn 43 mục)" hoạt động: 25 → 51 dòng (25+26), có gợi ý lọc/tìm để thu hẹp.
- Chi tiết expander chứa đủ Nguồn/Phạm vi/Người kiểm tra/Hiệu lực/Trạng thái phê duyệt/
  Bằng chứng chấp nhận + bật/tắt áp dụng (ảnh 27) — thông tin cũ không mất, chỉ gấp lại.
- Dòng gọn đọc tốt: Mã (+ nhãn Khóa cứng R12/R13) · Tên + nhóm · Cổng·Mức · Trạng thái ·
  Nộp/kiểm tra + Chi tiết (ảnh 26). Không còn cột hành động bị xén ở bất kỳ khổ nào.
Nhận xét phụ: ở 390, panel lọc + khối readiness đẩy dòng hồ sơ đầu tiên xuống khá sâu
(ảnh 47: màn đầu chỉ thấy lọc + tiến độ) — chấp nhận được vì đó là thông tin quyết định,
nhưng là lý do trang mobile vẫn ~10.000px (xem MINOR N7).

## M2. Import CSV tiếng Việt — ĐẠT (kiểm đối kháng vượt kịch bản vòng 1)

Ảnh: `30→35-ccc-1440-import-*.png`. Tôi dán CSV 5 dòng khó hơn vòng 1:
`Ma nha thau,Ten nha thau,Email lien he,Cot la` gồm 1 dòng hợp lệ, 1 dòng thiếu mã,
1 dòng trùng mã trong file, 1 dòng trùng mã đã có trong hệ thống (NT-RC01),
1 dòng email sai định dạng. Kết quả thật:
- Ánh xạ tự động đúng cả 3 cột không dấu (code/name/contactEmail), nhãn tiếng Việt kèm
  tên trường "Mã nhà thầu (code)… Email liên hệ (contactEmail)" (ảnh 31).
- Kết luận trung thực: **"Dòng hợp lệ: 1 · Dòng lỗi: 2 · Trùng: 2 · Cảnh báo cột: 1"**
  (thay vì "3 hợp lệ, 0 lỗi, 0 trùng" vòng 1); lỗi/trùng nêu từng dòng: thiếu Mã nhà thầu,
  trùng trong file, trùng hệ thống, email sai định dạng.
- Cột lạ `Cot la` cảnh báo vàng "sẽ KHÔNG được ghi" + checkbox
  "Tôi đã kiểm tra ánh xạ và đồng ý bỏ qua dữ liệu ở các cột chưa ánh xạ nêu trên."
  **Bấm "Xác nhận ghi" khi chưa tick: bị chặn thật** — "Chưa ghi: còn cột có dữ liệu
  chưa được ánh xạ (Cot la)…" (ảnh 32), không ghi lén. Tick xong ghi: "thêm 1, bỏ qua
  4 dòng lỗi/trùng"; kiểm chứng danh sách nhà thầu sau ghi: NT-RC1 có đúng 1 bản,
  dòng thiếu mã và dòng email sai không vào hệ thống, NT-RC01 không bị nhân đôi.
- Nội dung ô dán CSV được giữ nguyên sau xem trước (sửa 1 ký tự không phải dán lại).
- Tiêu đề có dấu đầy đủ (`Mã nhà thầu,Tên nhà thầu,Mã số thuế,Email liên hệ,
  Người liên hệ,Số điện thoại`) ánh xạ đúng 6/6 cột, 1 hợp lệ · 0 lỗi · 0 trùng (ảnh 35).
Không còn đường mất mã/email âm thầm trong các kịch bản đã thử.

## M3. CCC ≤1024 menu drawer — ĐẠT

Ảnh: `40/41-ccc-*-register/drawer-open.png`, `42-ccc-390-home.png`, `47-ccc-*-register-default.png`.
- Nội dung bắt đầu: 1024 → 156px, **768 → 183px** (khớp tuyên bố), 390 → 198px
  (mục tiêu vòng 1: trong 200px đầu — đạt cả hai khổ). Không còn lưới menu 13 mục
  chiếm nửa màn hình; thanh "☰ Menu + Hồ sơ đầu vào" (tên màn hiện tại) rõ ràng.
- Drawer: đóng mặc định (sidebar right = −16), bấm Menu (cao 44px) trượt mở 0→330,
  đóng bằng nút ✕ "Đóng menu", và chọn mục trong drawer thì điều hướng + tự đóng
  (kiểm thật ở cả 1024/768/390). Một ngữ cảnh cuộn dọc, không tràn ngang khổ nào.
- Mục menu trong drawer cao tối thiểu đo được 44px (builder tuyên bố ≥48px — thực tế
  44px, vẫn đạt chuẩn chạm 44px; ghi nhận chênh lệch tuyên bố, không phải lỗi dùng).
Nhận xét phụ: drawer rộng 330px trên màn 390 (85% bề rộng) — che gần hết nội dung
khi mở, nhưng có nút đóng rõ và tự đóng khi chọn mục nên không kẹt (ảnh 41-390).

## M4. Form Vận hành theo loại bản ghi — ĐẠT

Ảnh: `36→39-ccc-1440-ops-*.png`. Kiểm thật 6/16 loại (mặc định Lao động, NCR, PTW,
Giờ công, Thiết bị, Stop Work):
- Trường đổi theo phân hệ ngay khi chọn: NCR chỉ còn Mã/Tiêu đề/Hạn khắc phục/Người phụ
  trách/Mô tả-phân loại — **không còn "Số giờ", không checkbox SWMS** (kiểm bằng phần tử
  checkbox thật: NCR/Giờ công/Stop Work = 0 checkbox; chỉ PTW có đúng 1 checkbox
  "SWMS đã phê duyệt (chỉ tick khi có bằng chứng EPC)"; "Số giờ công *" chỉ xuất hiện
  ở Giờ công; "Ngày hết hạn kiểm định" chỉ ở Thiết bị/PTW).
- Trạng thái là select theo workflow từng loại, không còn text tự do: NCR
  (Mở/Đang khắc phục/Chờ xác minh/Đã đóng/Quá hạn), PTW (Đã cấp (EPC)/Đang thực hiện/
  Tạm dừng/Đã đóng/Hết hạn), Giờ công (Đã ghi nhận/Đã xác nhận/Cần sửa),
  Thiết bị (Đang sử dụng/Sẵn sàng/Đang bảo trì/Ngừng sử dụng/Hết hạn kiểm định),
  Stop Work (Đang dừng/Đang khắc phục/Chờ gỡ/Đã gỡ), Lao động (Đang huy động/…/Ngừng việc).
- Ngày dùng input type=date (2–3 ô tùy loại), nhãn tiếng Việt theo loại
  ("Hạn khắc phục", "Ngày cấp PTW", "Ngày induction"…), nút tạo đổi tên theo loại
  ("Tạo bản ghi NCR"). Form chính 7–11 trường tùy loại, không còn form khổng lồ dùng chung.
Nhận xét phụ: dưới form chính vẫn có khối "Tiền kiểm · SIMOPS" 6 trường hiện ở mọi loại —
đó là khối chức năng riêng có tiêu đề rõ, không lẫn vào form bản ghi; chấp nhận được.

## MINOR vòng 1 — đối chiếu từng mục

1. **Header/Reset — ĐẠT.** Header CCC 1 hàng ở 1440 (cao 81px), không còn nút
   "Reset workspace…" ở header bất kỳ màn/khổ nào đã đo; Export/Import đã thành
   Backup/Khôi phục. Reset thật nằm ở màn Dữ liệu & Backup kèm mô tả xóa toàn bộ
   (ảnh 44). Còn tồn nhỏ: badge đè tiêu đề (MINOR mới N1).
2. **Màn trống — ĐẠT.** Thứ tự đo bằng vị trí text: Hành động tiếp theo (411) →
   Thiết lập dự án (875) → KPI (1.319); màn đầu thấy cảnh báo IndexedDB + 5 bước
   hành động có link, không còn tường số 0 (ảnh 20).
3. **Wizard tự cuộn — ĐẠT.** Sau đăng ký nhà thầu scrollY = 761 (tới Passport/Bước 2),
   sau tạo hợp đồng scrollY = 782; banner mỗi bước nói rõ bước tiếp theo và trạng thái
   trung thực ("Đã đăng ký NT-RC01 — chưa đủ điều kiện", "Đã tạo hợp đồng HD-RC01 +
   127 yêu cầu hồ sơ"). Form gọn: nhà thầu 8 trường (1 bắt buộc), hợp đồng 4 trường.
4. **Banner flash dính màn — ĐẠT.** Sau import, chuyển sang Register không còn
   "Đã kiểm tra… chưa ghi dữ liệu" (kiểm bằng text: không có).
5. **Nút readiness — ĐẠT.** Nút đổi màu trung tính (không còn teal primary), nhãn
   "Xác nhận sẵn sàng huy động (G3) — còn 68 hồ sơ chặn"; khối lý do thành danh sách
   gạch đầu dòng 5 mục + "…và 63 mục nữa (danh sách dưới đang lọc Đang chặn gate G3)"
   (ảnh 25/40-768), nêu mục khóa cứng R1/R3/R6/R7/R12. Bấm nút vẫn giải thích được.
6. **Validation tiếng Việt — ĐẠT.** Submit trống: "Thiếu trường bắt buộc: Tên pháp nhân".
7. **EN — ĐẠT phần chú thích, còn tồn dịch.** Chú thích nay đúng:
   "Navigation in English; workspace content remains in Vietnamese", không còn
   "simulated records" (ảnh 43). Thân workspace vẫn tiếng Việt và badge header vẫn
   tiếng Việt ngay cả ở EN — đã ghi chú trung thực nên không gây hiểu nhầm, nhưng
   nhà tuyển dụng nước ngoài vẫn thấy nửa Anh nửa Việt (MINOR tồn N5).
8. **Chữ nhỏ/cỡ chạm — ĐẠT ở CCC, CHƯA ở app chính.** CCC min font = 12px ở cả
   1440/1024/768/390; nút Menu 44px, mục drawer ≥44px. App chính min font vẫn 9,5px
   (1440/1024/768) và 10px (390) — nhãn phụ/eyebrow, thân bài đọc tốt; nút
   "Đọc tập trung" cao 37px, dưới chuẩn chạm 44px (MINOR tồn N2).
9. **Tiếp tục/Yêu thích + Focus Reading — ĐẠT.** Vào "Vai trò chủ đầu tư" rồi về
   trang chủ: "Tiếp tục đúng hồ sơ/mục đang xem: Vai trò chủ đầu tư" hiện dưới
   "Việc của bạn hôm nay"; bấm "☆ Yêu thích trang này" → "Yêu thích: Tổng quan ·
   ★ Đã yêu thích trang này" (ảnh 11/50). **Focus Reading có thật và ăn thật:**
   nút nhãn chữ "Đọc tập trung" trên topbar (ảnh 01); bấm mở thanh Đọc tập trung —
   Mục lục 14 mục bấm nhảy đúng vị trí (scrollY 0 → 1.237), Tìm trong tài liệu
   highlight + "1 vị trí khớp" và cuộn tới (ảnh 09), Cỡ chữ A+ hai lần: thân bài
   17px → 19px đo trên phần tử thật, hiển thị "19px" khớp; sidebar ẩn khi đọc,
   "Thoát đọc tập trung" khôi phục nguyên trạng (ảnh 07/08/09).
10. **CCC theme sáng — CHƯA (đã biết, ngoài phạm vi vòng sửa).** CCC vẫn chỉ navy tối;
    app chính sáng/tối đều sạch (ảnh 01/06). Ghi nhận là thiếu cho dùng ngoài nắng,
    không phải hồi quy.

## Luồng người dùng thật từ hệ thống trống

Ảnh: `20→24, 45-ccc-1440-*.png`. Mở lần đầu: trống thật, cảnh báo dữ liệu trên thiết bị
rõ và đúng chỗ, "Hành động tiếp theo" 5 bước có link đứng đầu — người lần đầu biết ngay
làm gì trước. Đăng ký nhà thầu (8 trường, 1 bắt buộc) → banner + tự cuộn tới Passport →
tạo hợp đồng (4 trường) → sinh 127 yêu cầu/14 nhóm → register mặc định chỉ phô 68 hồ sơ
đang chặn gate kèm "Hoàn thiện hồ sơ bắt buộc: 0/121 (0%) · Chặn G3: 68 · Cảnh báo
PROPOSED/PENDING (không chặn cứng): 39" và danh sách 5 lý do chặn đầu tiên — hành động
tiếp theo rõ, con số hành động được. Bấm "Nộp/kiểm tra" một hồ sơ: form nộp 8 trường
(Mã/Tên bản nộp/Ngày nhận/Hạn nộp/Hiệu lực/Hết hạn/Người kiểm tra/File đính kèm) kèm
câu chốt "Tải file ≠ đã kiểm tra; chỉ người kiểm tra kết luận Đạt mới tính đạt"
(ảnh 46). Thuật ngữ nhất quán: "Đã nộp ≠ đạt ≠ sẵn sàng huy động G3 ≠ sẵn sàng thực hiện
G4 ≠ quyền PTW của EPC" ở đầu register. Không form khổng lồ, không bảng quá nhiều cột
ở bất kỳ màn nào trong luồng chính.
Điểm trừ nhỏ: "Hành động tiếp theo" là checklist tĩnh — sau khi đã có 2 nhà thầu +
1 hợp đồng, trang chủ vẫn liệt kê bước 1 "Đăng ký nhà thầu →…" như chưa làm, không
đánh dấu đã xong/không chỉ bước kế tiếp theo trạng thái thật (ảnh 45; MINOR N3).
Tiến độ % hoàn thiện chỉ thấy trong register từng hợp đồng, trang chủ không có
% theo nhà thầu — người dùng phải vào register mới biết còn thiếu bao nhiêu.

## Trang chủ + logo nhận diện

- **Thứ tự đúng chỉ đạo chủ dự án** (đo vị trí text): hero "HSE Manager phía chủ đầu tư"
  (31) → "Phạm vi hệ thống quản trị" 9 thẻ 35/59/12/59/44/132/7/7/100 (404) →
  "Việc của bạn hôm nay" (618) (ảnh 01/02/03). Sidebar 5 không gian, chỉ nhóm đang mở
  phô 3 mục con, tổng 8 link hiển thị — không phô 16 mục.
- **Tìm kiếm toàn cục:** gõ "PTW" ra 23 kết quả có nhãn loại + dropdown "Lọc loại"
  10 loại; lọc "Màn hình" cho 0 kết quả kèm hướng dẫn thử từ khóa ngắn hơn (ảnh 04/05)
  — lọc ăn thật.
- **Logo app chính — ĐẠT:** PC 1440 + iPad ngang 1024: 80×96px ở sidebar, rõ mặt,
  không méo, không mảng trắng, cạnh "HSE PMU COMMAND CENTER" + pill
  "CREATED BY: NGUYỄN THẮNG" (ảnh 01); theme sáng cũng sạch, khiên navy/vàng tự nổi
  trên nền trắng (ảnh 06). iPad dọc 768: 68×82px căn giữa rail (ảnh 49-768).
  Mobile 390: 66×79px trong dải "CREATED BY / NGUYỄN THẮNG" ở hero (ảnh 12-390),
  mở Menu có 64×77px trong sidebar trượt (ảnh 13). Kích thước vừa nhận diện,
  không lấn nội dung ở khổ nào.
- **Logo CCC — ĐẠT ở PC, nhỏ ở iPad/mobile:** header 1440/1024 logo 53×64px, nhận diện
  được khiên + mặt ở mức nhỏ (ảnh 20); 768 còn 36×43px, 390 còn 32×39px — ở hai khổ
  này mặt gần như không nhận ra, chỉ còn hình khiên + chữ HSE (ảnh 40-768/47-390).
  Builder tuyên bố mobile 40×48px, đo thật 32×39px (MINOR N1).

## Responsive / điều hướng / lỗi bề mặt

- **Không tràn ngang** ở 390/768/1024/1440, cả app chính lẫn CCC, mọi màn đã đo
  (scrollWidth = clientWidth; bảng register không cuộn ngang trong khung ở cả 4 khổ).
- CCC một ngữ cảnh điều hướng/cuộn trên PC (sidebar cố định) và iPad/mobile (drawer);
  không cuộn lồng toàn trang, không modal kẹt, không nút chết gặp trong luồng đã bấm
  (Menu/✕ drawer, Lọc, Hiển thị thêm, Chi tiết, Nộp/kiểm tra, readiness, import
  xem trước/xác nhận, ops đổi loại, Focus mục lục/tìm/cỡ chữ/thoát, theme, tìm kiếm,
  yêu thích — tất cả phản hồi thật).
- App chính 390: bottom-nav 5 mục + Menu, hero/9 thẻ xếp dọc đọc tốt (ảnh 12-390/13).

## Lỗi mới / còn tồn (toàn MINOR — không BLOCKER, không MAJOR)

- **N1 (MINOR, đáng sửa nhất): header CCC chật.** Ở 1440 badge vàng
  "KHÔNG GIAN LÀM VIỆC CÁ NHÂN — DỮ LIỆU TRÊN THIẾT BỊ" đè lên tiêu đề 49px
  (đo: tiêu đề kết thúc x=480, badge bắt đầu x=430) — chữ "Contractor Command Center —
  LNG Nghi Sơn" bị cắt thành "…LNG Ng" trên mọi màn CCC PC (ảnh 20/25/31/37).
  Ở 768/390 ô chọn vai trò bị cắt ("A1 — Trưởng ban HSS") và logo CCC chỉ 36×43/32×39px,
  mặt không nhận diện được. Đề xuất: rút ngắn badge ở ≤1440 hoặc cho tiêu đề xuống
  2 dòng/thu nhỏ; nâng logo CCC ≤768 lên ~44×53px.
- **N2 (MINOR): app chính chữ phụ 9,5px + nút Đọc tập trung 37px** (MINOR 8 vòng 1
  mới sửa ở CCC). Nâng sàn nhãn phụ app chính lên 11px, padding nút topbar lên ≥44px
  khi dùng iPad.
- **N3 (MINOR): "Hành động tiếp theo" tĩnh, không theo trạng thái.** Sau khi hoàn thành
  bước 1–2 checklist vẫn trình bày như chưa làm; trang chủ không có % hoàn thiện theo
  nhà thầu/hợp đồng. Đề xuất: đánh dấu ✓ bước đã xong + đưa bước kế tiếp thật lên đầu,
  thêm dòng "HD-…: 0/121 hồ sơ bắt buộc đạt · chặn G3: 68" ngay trang chủ.
- **N4 (MINOR): loại nhà thầu mặc định "Nhà thầu phụ".** Form đăng ký mở sẵn loại
  "Nhà thầu phụ" thay vì "EPC (nhà thầu chính)" — đăng ký EPC mà không để ý sẽ phân
  loại sai âm thầm. Đề xuất: mặc định để trống bắt chọn, hoặc mặc định EPC.
- **N5 (MINOR tồn): EN nửa Anh nửa Việt + CCC chưa có theme sáng** (MINOR 7/10 vòng 1;
  chú thích đã trung thực). Cân nhắc ẩn nút EN trong CCC tới khi dịch thân workspace,
  và theme sáng CCC cho hiện trường nắng.
- **N6 (MINOR): form nộp hồ sơ nằm cuối trang register.** Bấm "Nộp/kiểm tra" cuộn tới
  form ở đáy (scrollY ~3.014 ở 1440) — mất ngữ cảnh dòng vừa chọn, nộp xong phải cuộn
  ngược lên tìm dòng tiếp theo. Đề xuất: panel trượt/modal tại chỗ hoặc nút
  "Quay lại danh sách" sau khi nộp. (Chưa kiểm nút quay lại sau khi nộp thật một bản.)
- **N7 (MINOR): register mobile vẫn dài ~10.267px** (25 thẻ + panel lọc/readiness chiếm
  màn đầu). Giảm thêm bằng cách gấp khối readiness thành tóm tắt 1 dòng ở ≤820px,
  hoặc hiển thị 15 dòng đầu trên mobile.

## NOT RUN / giới hạn lượt kiểm lại

- iPad/iPhone thật, cảm ứng thật, Safari: chưa chạy (Chromium giả lập khổ máy).
- Nộp thật một bản hồ sơ + đính kèm file, backup/restore, xuất báo cáo, tải mẫu
  CSV/Excel: ngoài phạm vi UX lượt này (đã có E2E của builder); chỉ kiểm bề mặt form.
- Present Mode: không kiểm lại lượt này (vòng 1 đã đạt, vòng sửa không đụng Present
  theo BUILD-LOG; nút Trình diễn vẫn hiện ở header mọi khổ).

## Kết luận gửi coordinator

4/4 MAJOR vòng 1 ĐẠT, MINOR vòng 1 xử lý 7/10 trọn vẹn (1,2,3,4,5,6,9), 2 mục đạt
một phần có ghi chú trung thực (7,8), 1 mục chưa làm đã biết trước (10). Không BLOCKER,
không MAJOR mới, không hồi quy. **UX đủ chuẩn dùng thật hằng ngày trên PC + iPad**;
7 MINOR còn lại (N1–N7) sửa lúc nào cũng được, không chặn việc anh nhập dữ liệu thật,
trừ khi anh muốn logo/header CCC đẹp ngay ở lần trình diễn đầu tiên thì sửa N1 trước.
