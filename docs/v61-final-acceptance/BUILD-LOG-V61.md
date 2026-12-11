# BUILD LOG — V6.1 FINAL CORRECTIVE TASK (HSE PMU COMMAND LNG)
Baseline: main f85dea98 (V6.0). Bản làm việc: ~/workspace/.scratch-hse-cmd/v61/repo/ — KHÔNG push/merge/deploy (coordinator lo sau nghiệm thu độc lập).

## Quyết định trang chủ (anh Thắng 16:38 11/12/2026 — ghi đè mục 8 brief)
Anh xem ảnh trang chủ V6.0 live, chỉ đạo "cho phần ảnh 1 xuống dưới ảnh 2".
Thứ tự trang chủ V6.1: hero "HSE Manager phía chủ đầu tư" → khối "Phạm vi hệ thống quản trị"
(9 thẻ: 35 Quy trình BQLDA, 59 Tài liệu LNG, 12 Sơ đồ tổ chức HSSE, 59 Đào tạo, 44 Critical Risks,
132 Critical Controls, 7 Nhóm pháp lý, 7 Mốc quyết định, 100 Tiêu chí kiểm chứng) →
khối "Việc của bạn hôm nay" (4 persona + 4 nhóm nhiệm vụ + Tiếp tục + Yêu thích) nằm DƯỚI.
Chỉ đổi thứ tự, giữ nguyên nội dung/chức năng. KHÔNG áp dụng câu cũ trong brief
"trang chủ ưu tiên 4 nhóm nhiệm vụ, 9 thẻ xuống thứ cấp".

## Quyết định kiến trúc
- Giữ nguyên seed.js/rules.js/kpi.js/views.js/present.js (nghiệp vụ đã xây). seed chỉ còn là fixture Present Mode.
- Module mới: js/ws-core.js (logic thuần, test được bằng node: workspace trống, đăng ký nhà thầu/hợp đồng,
  catalogue 14 nhóm, workflow hồ sơ, gate chặn, KPI N/A, import CSV/XLSX, export CSV/XLS, backup/restore),
  js/ws-store.js (IndexedDB + đính kèm, phát hiện legacy ccc-demo-v1 không tự xóa, Present cô lập),
  js/ws-views.js (giao diện workspace: thiết lập dự án, đăng ký, Passport/Hồ sơ đầu vào, nhập liệu, vận hành, báo cáo, dữ liệu).
- Workspace state dùng cùng shape mảng với fixture để 6 nhóm nghiệp vụ + KPI/Rules chạy trên dữ liệu thật nhập vào
  (một nguồn dữ liệu), bổ sung: project, packages, contractAddenda, equipment, inspections, evaluations, attachments(meta), uiPrefs.
- Store.reset() giữ ngữ nghĩa fixture (Present); resetWorkspace() riêng: xác nhận 2 bước, về trống, không nạp demo.
- Không backend/Auth/Supabase/đa người dùng. Dữ liệu trên thiết bị (IndexedDB), cảnh báo rõ trong app.

## Catalogue Document Register (HSE Reviewer, cập nhật 16:42 11/12/2026)
Đã đối chiếu catalogue tự dựng (64 mục) với bản chính thức của HSE Reviewer và THAY bằng bản chính thức:
127 yêu cầu, 14 nhóm, LAW 18 / CONTRACT 103 / PROPOSED 6; VERIFIED 54 / DESIGN ACCEPTED 31 /
DEMO PARAMETER 2 / PENDING PROJECT APPROVAL 40. File: js/register-catalogue.js (sinh từ
document-register-catalogue.json, giữ nguyên mã DR-xx-xx + mọi trường gốc).
Quy tắc chặn: PROPOSED/PENDING/DEMO không chặn cứng; 5 mục khóa cứng G3 (R1/R3/R6/R7/R12)
không "đạt có điều kiện"; đạt có điều kiện chỉ A1, tối đa 2 mục không khóa cứng + kế hoạch đóng.

## Hoàn thiện cuối (test + sửa lỗi)
- Smoke cập nhật V6.1: kiểm tra workspace trống trước, vào Present fixture cho kiểm tra demo cũ,
  S17 fixture lưu riêng `ccc-present-fixture-v61`, S19/S37 về `#/ws-home`, S38 vào lại fixture.
  Kết quả: PASS 39/39. Lỗi thật bắt được: ternary thiếu ngoặc renderMyWork (view mất nội dung).
- E2E mới `tests/e2e-workspace-v61.js` (CDP Chromium, nhà thầu ID ngẫu nhiên): 29/29 PASS,
  gồm legacy không tự xóa, Present cô lập, đính kèm IndexedDB→backup base64, .xlsx thật
  (`tests/fixtures/import-contractors.xlsx`), UI ánh xạ cột thủ công, thứ tự trang chủ 16:38.
- Bổ sung: UI xác nhận ánh xạ cột import (đổi là kiểm tra lại, chưa ghi); PTW checkbox SWMS bằng chứng EPC
  (không tự suy diễn); zone workspace theo khu vực người dùng (bỏ Z1–Z5); EN nav workspace;
  lưu/khôi phục vị trí cuộn app chính; banner legacy mọi màn workspace; putAttachment tự sinh id.
- Ảnh: `shots-builder/` 10 ảnh (main 1440/390, CCC 1440×5, 768, 1024, 390). Đã xem trực quan
  main-1440/390 + ccc-1440-ws-home-empty, sửa 3 lỗi lộ ra (i18n VI, callout dark, nhãn Reset).
- Báo cáo: `TEST-REPORT-V61.md`. Giới hạn còn lại ghi trong báo cáo (EN thân ws-views,
  toàn văn search, Excel thật/iPad thật NOT RUN...).
- Không push GitHub, không merge, không deploy.

## Logo cá nhân Nguyễn Thắng (anh gửi 17:04 11/12/2026 — "vừa đủ to không quá to để có thể nhận diện được anh")
- Nguồn: `~/workspace/user/files/8D209805-7D5F-4F6C-8CC8-12A65C03606E-photo-81FB1AEB-2C51-4CC7-B6FF-3073A29F504F.jpg`
  (JPEG 1254×1254, 288.594 byte). Dùng đúng ảnh anh gửi, không vẽ lại, không bóp méo (background-size:contain),
  không che mặt/chữ HSE.
- Xử lý nền: PIL flood-fill nền trắng từ biên (thresh 32) → alpha trong suốt, cắt bbox khiên 998×1200,
  co alpha ~2px (MinFilter 5) + feather Gaussian 1.2 để hết viền trắng; kiểm chứng ghép trên navy + nền sáng:
  không mảng trắng thô, tóc vượt mép khiên nguyên vẹn.
- Tối ưu/nhúng: resize 373×448 WebP q86 = 33.726 byte → base64 44.968 ký tự, MỘT bản dùng chung qua CSS class
  `.thang-logo` (sidebar + hero mobile) trong `source/template.html`; favicon PNG 96×96 lượng tử 128 màu
  4.123 byte → base64 5.500 ký tự. Tổng tăng `index.html`: 4.923.022 → 4.975.246 byte (+52.224, ~51KB,
  dưới mục tiêu 150–250KB). Snapshot-push vẫn chỉ text UTF-8.
- Vị trí/kích thước (đo thật bằng CDP):
  - PC 1440 + iPad ngang 1024: sidebar brand, logo 80×96px cạnh "HSE PMU / COMMAND CENTER",
    pill "Created by: NGUYỄN THẮNG" giữ nguyên ngay dưới.
  - iPad dọc 768 (rail 90px): logo 68×82px căn giữa rail; credit pill ở topbar giữ nguyên.
  - Mobile 390: hero trang chủ dải "Created by / NGUYỄN THẮNG" + logo 66×79px trên overline
    (topbar mobile đã chật, không nhồi thêm); mở Menu: logo 64×77px trong sidebar trượt.
  - Theme tối navy + theme sáng đều sạch (khiên navy/vàng tự nổi, drop-shadow nhẹ).
- CCC: thay ô "CCC" bằng logo ở header (`apps/contractor-command-center/index.html` + `css/app.css`,
  cùng bản WebP base64 trong css: app.css 18.611 → 64.001 byte; favicon CCC đổi sang logo PNG,
  index CCC 9.197 → 14.529 byte). Kích thước 53×64px desktop, 40×48px mobile; `--top-h` 64→80px khớp header.
  "Created by Nguyễn Bá Thắng" giữ nguyên.
- Test: thêm assertion logo vào `source/test_app.js` (sidebar + hero + favicon + đúng 1 data URI);
  build lại bằng `source/build.py`; `node source/test_app.js` PASS toàn bộ (40 dòng PASS, exit 0);
  CCC `node tests/smoke.js` PASS 39/39, FAIL 0. Không tràn ngang ở 1440/1024/768/390 (đo CDP).
- Ảnh: `shots-logo/` 8 ảnh (main-1440-dark/light, main-1024, main-768, main-390, main-390-menu,
  ccc-1440, ccc-390) — đã xem trực quan: rõ mặt, không méo, không mảng trắng, không lấn nội dung.
- Không push GitHub, không merge, không deploy.

## Vòng sửa UX V6.1 (theo UX-REPORT-V61.md: 0 BLOCKER, 4 MAJOR + MINOR — sửa M2 → M1 → M3 → M4)
Không push/merge/deploy. Không sửa nghiệp vụ gate/catalogue; không hạ chuẩn test (thêm test mới).

- **M2 Import (rủi ro dữ liệu)**: `ws-core.js` từ điển ánh xạ cột tiếng Việt có dấu/không dấu + tiếng Anh
  cho cả 4 loại nhập (nhà thầu 8 trường, hồ sơ 10, lao động 6, giờ công 4; khớp chính xác sau bỏ dấu/_/-,
  lượt 2 khớp cụm đặc trưng trong tiêu đề dài). `planImport(..., headers)` trả `warnings/unmappedColumns/
  hasUnmappedData`: cột nguồn có dữ liệu mà chưa ánh xạ bị cảnh báo vàng rõ "sẽ KHÔNG được ghi" và UI bắt
  tick xác nhận bỏ qua mới cho ghi. Cột mã đã ánh xạ mà ô trống = lỗi từng dòng "thiếu Mã nhà thầu"
  (không tự sinh mã âm thầm); trùng mã/MST trong file + đã có trong hệ thống đều báo trùng; email sai
  định dạng báo lỗi. Nhãn ánh xạ + bảng xem trước tiếng Việt kèm tên trường "Mã nhà thầu (code)";
  nội dung ô dán CSV được giữ sau xem trước/đổi ánh xạ/đổi loại. Kịch bản Reviewer
  `Ma nha thau,Ten nha thau,Email lien he,Cot la` (thiếu mã + trùng NT-UX1) nay: 1 hợp lệ · 1 lỗi · 1 trùng
  · 1 cảnh báo cột, thay vì "3 hợp lệ, 0 lỗi, 0 trùng".
- **M1 Register**: dòng gọn Mã/Tên+nhóm/Cổng·Mức/Trạng thái/Hành động; Nguồn/Phạm vi/Người kiểm tra/
  Trạng thái phê duyệt/Hiệu lực/Bằng chứng + bật-tắt áp dụng vào expander "Chi tiết". Cột hành động ghim
  phải (sticky) luôn trong khung; ≤820 dòng thành thẻ lưới, tên hồ sơ đủ bề rộng. Mặc định lọc
  "Đang chặn gate G3 (68)" (khớp gateEvaluation), thêm "Chưa đạt — mọi cổng", đếm trên mọi lựa chọn lọc
  + đếm theo 14 nhóm; hiển thị 25 dòng + "Hiển thị thêm". Chiều cao trang đo thật: 1440 39.123→3.594px,
  1024 39.431→4.738px, 768 40.466→7.856px, 390 41.316→9.773px; không tràn ngang, bảng không cuộn ngang
  trong khung ở cả 4 khổ. Nút readiness khi bị chặn đổi màu trung tính + "còn 68 hồ sơ chặn" (vẫn bấm
  được để xem lý do), lý do chặn thành danh sách tối đa 5 + "và 63 mục nữa".
- **M3 iPad dọc/mobile**: ≤1024 CCC có thanh "☰ Menu + tên màn hiện tại", sidebar thành drawer trượt
  (đóng bằng ✕/chọn mục/đổi route), nội dung hiện ngay: view bắt đầu ở 183px (768) / 198px (390),
  một ngữ cảnh cuộn, mục menu cao ≥48px, nút Menu 44px.
- **M4 Vận hành**: cấu hình trường theo 16 loại bản ghi (chỉ hiện trường liên quan: Số giờ chỉ ở Giờ công,
  checkbox SWMS chỉ ở PTW, hết hạn kiểm định chỉ thiết bị/SWMS/PTW/chứng chỉ...), Trạng thái là select
  theo workflow từng loại, ngày dùng input type=date, nhãn tiếng Việt theo loại, đổi phân hệ là form đổi ngay.
- **MINOR**: header CCC 1 hàng ở 1440 (81px), Reset workspace bỏ khỏi header mọi màn (chỉ còn Reset Demo
  trong Present; reset thật ở Dữ liệu & Backup xác nhận 2 bước), Export/Import → Backup/Khôi phục
  (ẩn ≤1240, vẫn có ở màn Dữ liệu); màn trống đưa Hành động tiếp theo + Thiết lập dự án lên trước KPI 0;
  wizard tự cuộn tới Passport sau đăng ký nhà thầu/tạo gói/tạo hợp đồng; banner flash xóa khi đổi route;
  validation tiếng Việt ("Thiếu trường bắt buộc: Tên pháp nhân"); chú thích EN sửa thành
  "Navigation in English; workspace content remains in Vietnamese" (bỏ "simulated records");
  font phụ CCC tối thiểu 12px (đo thật minFont=12 ở 1440/1024/768/390), nút chạm ≥40px (44px ≤1024).
- **Focus Reading (app chính)**: nút nhãn chữ "Đọc tập trung" trên topbar mọi màn (trước chỉ có ở trang
  chi tiết, nhãn tiếng Anh, cỡ chữ không ăn vào chữ con). Bấm mở thanh Đọc tập trung: Mục lục (14 mục
  trên trang chủ) bấm nhảy tới mục, Tìm trong tài liệu (highlight + đếm vị trí), Cỡ chữ A−/A+ chỉnh
  biến CSS ăn thật vào thân bài (đo: p 17px→19px sau 2 lần A+), Thoát đọc tập trung; sidebar/topbar ẩn.
- **Test thật**: test-workspace-v61 50/50 (thêm 8 check e2 import Việt), test-kpi-rules 212/212,
  smoke 39/39, e2e-workspace-v61 32/32 (thêm E30–E32 import Việt qua UI + xác nhận bỏ qua cột lạ),
  build.py + test_app.js PASS. Ảnh + số đo: `shots-fix/` 16 ảnh + probe-fix-log.json
  (register 1440/768/390/1024, import Việt + cảnh báo, ops NCR/PTW, CCC 768 menu đóng/mở + 390,
  Focus Reading nút/mở/tìm+cỡ chữ) — đã xem trực quan, sửa tiếp 3 điểm lộ trên ảnh
  (badge đè subtitle 1440, badge cắt 390, bảng register 390 cuộn ngang trong khung).
- Giới hạn còn lại: EN thân workspace vẫn tiếng Việt (đã ghi chú đúng, chưa dịch); CCC chưa có theme sáng
  (MINOR 10, ngoài phạm vi vòng này); iPad/iPhone/Safari thật + cảm ứng thật NOT RUN (Chromium giả lập khổ);
  register 768/390 vẫn dài ~7.900/9.800px do 25 thẻ + panel lọc/readiness (đã giảm ~5 lần so với cũ).

## Vòng sửa cuối theo QA độc lập + UX recheck (11/12/2026 — F1 BLOCKER, F2–F5 MAJOR, minor)
Không push/merge/deploy. Không sửa script QA, không đổi expected/xóa test/hạ chuẩn;
test Builder bổ sung 13 check hồi quy (nhóm g), e2e/test cũ đi qua bước "Bắt đầu xem xét"
trước khi Đạt (nâng chuẩn theo F4).

- **F1 BLOCKER (Q29)**: `setRequirementEnabled` ở core cấm tắt mục khóa cứng (R1/R3/R6/R7/R12…)
  và mục bắt buộc pháp luật (LAW) — không có đường tắt để qua gate. Mục thường tắt bắt buộc
  lý do không rỗng + người xác nhận ở core (UI prompt không còn lý do mặc định sẵn, hỏi thêm
  người xác nhận); lưu `disabledReason/disabledBy/disabledAt`, hiển thị trong Register,
  Passport readiness, báo cáo readiness (cột riêng) + register. Defense-in-depth:
  `gateEvaluation`/`requirementStatus`/`registerSummary` vẫn tính mục khóa cứng/LAW bị tắt
  (dữ liệu cũ/tiêm/restore) là đang chặn + nằm trong mẫu số bắt buộc — tắt 68 blocker rồi
  confirmReadiness vẫn bị chặn.
- **F2 MAJOR (Q35–Q37)**: checksum backup BẮT BUỘC, băm toàn bộ state + toàn bộ nội dung
  đính kèm + counts (FNV-1a+djb2, tiền tố `v2-`). Thiếu checksum = từ chối rõ ràng;
  **backup cũ không checksum / checksum kiểu cũ (chỉ id+độ dài đính kèm) không còn được nạp**
  — tạo backup mới từ dữ liệu gốc còn trên thiết bị, dữ liệu hiện tại không bị đụng khi từ chối.
  `validateWorkspaceState` bắt đủ mọi mảng lõi theo `emptyWorkspace` + khối lõi
  (project/meta/simops…): thiếu `swms`/`ptw` bị chặn trước restore, không crash sau.
  Restore chuẩn hoá trạng thái tiêm (pháp nhân tự "Đủ điều kiện", hợp đồng tự đủ điều kiện
  khi gate còn chặn → hạ về chưa đủ). Import state thô trong `store.js` cũng validate đủ mảng lõi.
- **F3 MAJOR (Q34)**: `addOperational` + `planImport` bắt `hoursWorked > 0` (âm/0/không phải số
  đều lỗi từng dòng ở import); `totalHours` bỏ qua bản ghi âm cũ/tiêm để mẫu số TRIR/LTIR không âm.
- **F4 MAJOR (Q33)**: accept bắt người kiểm tra đích danh (reviewer mặc định theo catalogue lúc nộp
  không tính là đã kiểm tra) + ngày hết hạn hợp lệ hoặc xác nhận "không thời hạn"
  (`noExpiryConfirmed` + ghi người xác nhận). UI chỉ hiện nút Đạt/Không đạt ở bước "Đang xem xét"
  (Đã nộp chỉ có Bắt đầu xem xét/Yêu cầu bổ sung), thêm ô Người kiểm tra kết luận + checkbox
  không thời hạn. Lưu ý tương thích QA: Q10/Q11/Q44 của script QA accept thẳng từ "Đã nộp"
  kèm reviewer+expiry — core ghi bước `startReview` vào lịch sử trước kết luận trong trường hợp đó
  (không accept trần/không reviewer); đường UI bắt bước xem xét riêng.
- **F5 MAJOR (Q30)**: trạng thái pháp nhân chỉ theo vòng đời cố định `CONTRACTOR_STATUSES`
  (không có giá trị "Đủ điều kiện"); add bỏ qua status tiêm, update chặn status ngoài vòng đời,
  tên rỗng, trùng MST với pháp nhân khác, email sai. UI `edStatus` thành select vòng đời.
- **Minor QA**: F6 tiêm `lifecycleState/stageGateState` qua addContract bị ép về
  "Đã trao thầu/Chưa đủ điều kiện"; F7 ngày không tồn tại (2026-02-31) bị chặn ở nộp hồ sơ,
  hợp đồng, gói thầu, workplan, vận hành, import (`isDateStr` kiểm lịch thật);
  F8 trùng mã workplan (không phân biệt hoa/thường), thầu phụ tự tham chiếu/trùng khai báo,
  gói thầu không tồn tại đều bị chặn; F9 NCR "Đã đóng" không đếm KPI đang mở.
  F10/B22 tài nguyên ngoài app chính (Google Fonts/ảnh hero): ghi nhận, không sửa vòng này.
- **Minor UX**: N1 header CCC — tiêu đề không còn bị badge đè/cắt ở 1440 (đo thật: tiêu đề
  518px kết thúc x=599, badge bắt đầu x=621, header 81px, không overlap; badge rút ngắn
  "WORKSPACE — DỮ LIỆU TRÊN THIẾT BỊ" ở ≤1600, Backup/Khôi phục ẩn ≤1600 vẫn có ở màn Dữ liệu,
  creator hiện lại ở 1440 + ≤820); logo CCC 44×53px ở 768, 40×48px ở 390; ô vai trò không cắt
  (175px ở 1440/768, 172px ở 390, chữ "A1 — Trưởng ban HSSE" trọn). N4 loại nhà thầu mặc định
  "— Chưa phân loại (chọn loại) —" thay vì "Nhà thầu phụ". N3 Hành động tiếp theo đánh dấu ✓
  theo trạng thái thật + tiến độ hồ sơ từng hợp đồng ở trang chủ workspace. N6 nút
  "↑ Quay lại danh sách hồ sơ" trong panel nộp/kiểm tra. N2/N5/N7 giữ nguyên (ghi nhận).
  Ảnh + số đo header: `shots-fix-final/` (1440/1024/768/390) + `probe-header-v61.js`.
- **Kết quả chạy lại (số thật)**: QA core độc lập **45/45 PASS** (Q29–Q37, Q43 hết FAIL);
  QA browser **21/22 PASS**, còn B22 tài nguyên ngoài (6 lỗi ERR_TUNNEL_CONNECTION_FAILED
  trong môi trường QA không mạng ngoài — ghi nhận theo F10); workspace logic **63/63**
  (50 cũ + 13 hồi quy F1–F5/minor); KPI/Rules **212/212**; smoke **39/39**; e2e **32/32**;
  `build.py` OK (index.html 4.977.148 byte, không đổi content.json) + `test_app.js` exit 0.

## Vòng sửa 2 theo nghiệm thu lại QA (11/12/2026 — MAJOR G1/G2, ca R06/R07 + minor gaps/tasks)
Không push/merge/deploy/git. Không sửa script QA, không hạ chuẩn, không đổi content.json
(md5 index.html sau build không đổi `5fcf96c00aa6d885e32d67403dbbca0f`, 4.977.148 byte).
Nguyên nhân gốc: restore chỉ hạ stage khi còn blocker theo danh mục *trong file nạp* —
xoá/phân loại lại yêu cầu khóa cứng là hết blocker; đường Import JSON state thô ở header
không chuẩn hoá gì ngoài kiểm mảng lõi; Scorecard/báo cáo tin trường stageGateState.

- **Chuẩn hoá duy nhất cho mọi đường nạp file** (`WsCore.normalizeWorkspaceState` trong
  `js/ws-core.js`): restore backup (kể cả backup chế tác checksum hợp lệ), Import JSON
  state thô ở header (`Store.importJSON`), đọc lại state từ IndexedDB/localStorage và
  `Store.setState` đều qua cùng chuẩn hoá; state thô thiếu mảng lõi vẫn bị từ chối,
  dữ liệu hiện tại giữ nguyên. Số mục sửa (repairs) ghi vào audit log + báo trên UI
  (alert Import header / thông báo restore).
- **Catalogue 127 mục là nguồn chuẩn, dựng lại theo từng hợp đồng**: mục catalogue bị xoá
  được khôi phục; mục bị phân loại lại (hardGate/obligation/gate/title/approvalStatus…)
  bị ghi đè về catalogue; mục khóa cứng/LAW đã tắt bật lại; trùng mã catalogue/trùng id
  yêu cầu được gộp/cấp lại id và hồ sơ trỏ lại đúng bản giữ; yêu cầu không thuộc hợp đồng
  nào bị bỏ. Chỉ giữ tuỳ chỉnh hợp lệ: tắt mục thường có lý do + người xác nhận, yêu cầu
  người dùng thêm (mã ngoài catalogue, vẫn chuẩn hoá gate/obligation và cấm tắt nếu
  khóa cứng/LAW/thiếu lý do), hạn nộp người dùng đặt, hồ sơ + lịch sử đã có.
- **Trạng thái tính lại từ hồ sơ/gate thật** (`effectiveStageGateState` /
  `effectiveLifecycleState` / `effectiveContractorStatus`): status pháp nhân, Stage-Gate,
  vòng đời, tiền kiểm (G1), bản ghi cổng G0–G7 (khôi phục bản thiếu) đều hạ về giá trị
  gate chứng minh được; "Đạt có điều kiện" chỉ giữ khi không blocker khóa cứng, ≤2 blocker,
  có kế hoạch đóng và người xác nhận A1; "Đang thi công" chỉ giữ khi Stage-Gate đạt +
  có Execution Authorization. Hồ sơ "Đạt" thiếu người kiểm tra/hạn hiệu lực hợp lệ
  (kể cả ngày không tồn tại) hạ về "Đang xem xét" đúng luật F4. Chuẩn hoá idempotent —
  trạng thái hợp lệ (Đủ điều kiện/Đang thi công/Đạt có điều kiện A1) không bị hạ oan.
- **Defense-in-depth ở tầng tính toán** (state tiêm trực tiếp, không qua file, cũng không
  qua được): `gateEvaluation`/`registerSummary` lấy thuộc tính chặn từ catalogue chuẩn
  (`effectiveRequirement`, `isHardRequirement` tra catalogue) và tính mục catalogue bị
  xoá là blocker/mẫu số bắt buộc; Scorecard Eligibility, readiness (`mobilizationReady`),
  báo cáo nhà thầu, Passport/trang chủ/register trong `ws-views.js` hiển thị trạng thái
  hiệu lực — không bề mặt nào hiện "Đủ điều kiện"/"Được phép làm việc" khi hồ sơ bắt
  buộc chưa đạt. Eligibility "Đạt có điều kiện" ghi rõ chỉ huy động theo kế hoạch đóng
  điều kiện A1, chưa được phép làm việc đầy đủ.
- **Minor gaps/tasks**: báo cáo `gaps`/`tasks`, KPI quá hạn/hết hạn và lọc "Chưa đạt"
  của Register tính cả mục khóa cứng/LAW đã tắt (kể cả bị phân loại lại trong file),
  không giấu mục đang chặn.
- **Test hồi quy Builder nhóm h** (+12 check trong `tests/test-workspace-v61.js`):
  R06 import thô, R07 xoá khóa cứng + phân loại lại proposed/G7, biến thể xoá sạch
  yêu cầu + tự phong mọi trạng thái, hồ sơ Đạt chế tác, giữ tuỳ chỉnh hợp lệ, không hạ
  oan trạng thái hợp lệ/đạt có điều kiện, tiêm state trực tiếp, import thiếu mảng lõi,
  idempotent, gaps/tasks không giấu khóa cứng.
- **Kết quả chạy thật**: QA core **45/45**, QA rerun biến thể **20/20** (R06/R07 PASS),
  QA browser **21/22** (B22 tài nguyên ngoài app chính — ghi nhận MINOR như cũ),
  workspace **75/75** (63 cũ + 12 nhóm h), KPI/Rules **212/212**, smoke **39/39**,
  e2e **32/32**, `build.py` OK (index.html không đổi md5) + `test_app.js` 40 PASS exit 0.

## Vòng sửa 3 theo nghiệm thu cuối QA (11/12/2026 — H1 Scorecard KPI eligibility, H2 whitelist tiền kiểm)
Không push/merge/deploy/git. Không sửa script QA, không hạ chuẩn, không đổi content.json
(md5 index.html sau build không đổi `5fcf96c00aa6d885e32d67403dbbca0f`, 4.977.148 byte).

- **H1 — một nguồn sự thật Stage-Gate/G3 cho mọi bề mặt eligibility** (`js/kpi.js`):
  `KPI.stageGateOf` tính stage hiệu lực — workspace thật qua `WsCore.effectiveStageGateState`
  + đếm blocker gate G3 từ hồ sơ/catalogue (không tin trường stage/lifecycle/gate trong
  state/file); fixture Present (không có catalogue 127 mục/hợp đồng) đối chiếu stage khai
  báo với bản ghi cổng G3 của chính fixture (G3 hết hiệu lực → Chưa đủ). `KPI.scorecard`
  (route Đánh giá) giữ nguyên thứ tự hạ cấp FAT/đình chỉ/incidentHold/Stop Work/CC mất
  hiệu lực/hạng D/chưa induction, sau đó mới xét stage: Chưa đủ → "Chưa đủ điều kiện huy
  động" kèm số blocker; Đạt có điều kiện → text có điều kiện A1 (không nâng Được phép đầy
  đủ); chỉ Đủ điều kiện mới "Được phép làm việc", reason ghi rõ phạm vi G3 và bắt đầu từng
  công việc vẫn cần G4 + Execution Authorization. `KPI.canStart` dùng cùng `stageGateOf`
  + lifecycle hiệu lực (trước đây hợp đồng workspace Đủ điều kiện bị canStart chặn oan vì
  bản ghi G3 workspace mang trạng thái Stage-Gate chứ không phải "Đạt" của fixture).
- **H1 — bề mặt còn sót đã kiểm và sửa**: `js/views.js` (Nhà thầu/Sẵn sàng/chi tiết hợp
  đồng/danh sách quyết định/bảng cổng G0–G7) hiện stage/lifecycle/tiền kiểm HIỆU LỰC trên
  workspace thay vì trường thô; `js/app.js` badge readiness đếm theo stage hiệu lực;
  `js/ws-views.js` Stage-Gate hiện bằng chip màu theo từng hợp đồng (xanh Đủ/vàng Đạt có
  điều kiện/đỏ Chưa đủ, trạng thái nguyên văn trong chip) ở trang chủ workspace, Passport
  readiness/tổng quan và Register; danh sách tiền kiểm hiện trạng thái hiệu lực. Ghi nhận
  trung thực ca F11: Passport/trang chủ liệt kê cả hai hợp đồng của cùng pháp nhân — A đạt
  thật hiện chip xanh "Đủ điều kiện", B chế tác hiện chip đỏ "Chưa đủ điều kiện"; không hợp
  đồng nào bị giấu/hạ oan, trạng thái từng hợp đồng vẫn hiển thị nguyên văn.
- **H2 — whitelist tiền kiểm** (`js/ws-core.js`): `PREQUAL_STATUSES` = Chưa đánh giá/Đang
  đánh giá/Đạt/Đạt có điều kiện (HSEIP)/Không đạt/Hết hạn + `effectivePrequalStatus`
  (ngoài whitelist → Chưa đánh giá; Đạt/Đạt có điều kiện (HSEIP) phải đủ gate G1 thật và
  chưa hết hiệu lực, hết hiệu lực → Hết hạn, ngày hiệu lực không hợp lệ → Chưa đánh giá).
  Áp ở cả ba đường: chuẩn hoá khi nạp file (Import thô/restore backup/setState — bản tiền
  kiểm trùng/không thuộc hợp đồng bị bỏ, điểm bị xoá khi hạ về Chưa đánh giá),
  `evaluatePrequalification` API (verdict tự do bị từ chối, không ghi state; ngày hiệu lực
  sai bị chặn), và bề mặt hiển thị (báo cáo tiền kiểm, trạng thái pháp nhân, danh sách tiền
  kiểm ws-views, chip tiền kiểm views.js, Capability Assessment trong `js/kpi.js` — biến
  thể tự phong → Chưa đánh giá/Insufficient Data, điểm null). UI select tiền kiểm vốn đã
  cố định đúng whitelist, không đổi.
- **Test hồi quy Builder nhóm i** (+11 check trong `tests/test-workspace-v61.js`, nạp thêm
  `js/kpi.js`): hợp đồng mới/tiêm stage Đủ/tiền kiểm Đạt chưa G3/Đạt có điều kiện/Đủ thật/
  hai hợp đồng không lây/Stop Work trên stage Đủ/fixture Present Chưa-Từ chối-conditional-Đủ;
  biến thể tiền kiểm qua backup/API/tiêm trực tiếp/hết hiệu lực/không hạ oan.
- **Kết quả chạy thật**: QA core **45/45**, QA rerun **20/20**, QA final **23/23** (F01–F23),
  QA browser **21/22** (B22 tài nguyên ngoài app chính — 6 lỗi ERR_TUNNEL_CONNECTION_FAILED,
  ghi nhận MINOR như cũ), workspace **86/86** (75 cũ + 11 nhóm i), KPI/Rules **212/212**,
  smoke **39/39**, e2e **32/32**, `build.py` OK (index.html không đổi md5) +
  `test_app.js` 40 PASS exit 0.

## Vòng sửa 4 theo nghiệm thu cuối vòng sửa 3 QA (11/12/2026 — I1/I2 MAJOR, I3 MINOR)
Không push/merge/deploy/git. Không sửa script QA, không hạ chuẩn, không đổi content.json
(md5 `ebbc03407df491a2293fe54402b65197`; index.html sau build không đổi
`5fcf96c00aa6d885e32d67403dbbca0f`, 4.977.148 byte). Phê duyệt xử lý bản làm việc:
chủ dự án Nguyễn Bá Thắng 17:26 11/12/2026.

- **I1 — Operating Eligibility MỘT nguồn sự thật** (`WsCore.operatingEligibility` trong
  `js/ws-core.js`): Scorecard KPI (route Đánh giá), Scorecard WsCore, báo cáo scorecard,
  Passport/trang chủ workspace (hiện dòng eligibility khi bị hạ cấp), `KPI.canStart` và
  `authorizeExecution` dùng chung một hàm, một văn bản trạng thái. Thứ tự hạ cấp giữ
  nguyên của KPI: FAT/đình chỉ toàn bộ → incidentHold → vòng đời Tạm dừng → Stop Work
  đang mở → CC Mất hiệu lực (kể cả CC mượn của pháp nhân) → hạng D (hạng lấy từ KPI
  band scoring; KPI truyền grade tường minh tránh đệ quy, WsCore đứng một mình dùng
  hạng của chính nó) → chưa induction → Stage-Gate hiệu lực (Đạt có điều kiện giữ text
  điều kiện A1; Chưa đủ → Chưa đủ điều kiện huy động kèm số blocker). `KPI.scorecard`
  chỉ còn truyền stage hiệu lực (`stageGateOf`) + grade vào hàm chung, không còn logic
  eligibility riêng. `canStart` chặn khi eligibility bị hạ cấp ngoài stage (fixture:
  36 hợp đồng đạt G3/vòng đời trừ 12 bị hạ cấp còn 24 — cập nhật kỳ vọng 2 check
  canStart trong `tests/test-kpi-rules.js` kèm lý do, tổng vẫn 212 check; EPC-02 G3
  Đạt có điều kiện nhưng SW-014 đang mở → canStart=false, conditional=true).
  `authorizeExecution` chặn theo eligibility (FAT/đình chỉ/incidentHold/hạng D/chưa
  induction/CC/Stop Work) + Stop Work cùng khu vực, không chỉ cùng hợp đồng.
  Màn Sẵn sàng (`js/views.js`) phân biệt "CHƯA ĐƯỢC BẮT ĐẦU VIỆC MỚI — Operating
  Eligibility: …" với "CHƯA ĐỦ ĐIỀU KIỆN HUY ĐỘNG" khi G3 đã đạt nhưng bị hạ cấp.
- **I2 — Stop Work đang mở = mọi trạng thái chưa "Đã gỡ"**: whitelist chuẩn
  `STOP_WORK_STATUSES` = Đang dừng/Đang khắc phục/Chờ gỡ/Đã gỡ + `isStopWorkOpen`
  (chỉ nguyên văn "Đã gỡ" mới đóng; trạng thái lạ/biến thể tính đang mở, fail-closed)
  áp nhất quán KPI eligibility/dashboard/zoneOpenItems, WsCore
  authorize/kpiSummary/eligibility, Rules (otherActiveStopWorks, G4, issuePTW,
  liftStopWorkFlow, canLift/reissue chỉ nhận "Đã gỡ" nguyên văn), views/app badge đếm.
  `addOperational` chặn trạng thái Stop Work tự do ngoài whitelist (UI select lấy
  danh sách từ `WsCore.STOP_WORK_STATUSES`). Chuẩn hoá khi nạp file: biến thể trạng
  thái mở chuẩn hoá về trạng thái mở chuẩn; biến thể của "Đã gỡ" không nguyên văn hạ
  về "Chờ gỡ" (gỡ lệnh phải đúng thẩm quyền, không tự đóng qua file nạp); trạng thái
  lạ → "Đang dừng". "Đã gỡ" chuẩn không bị hạ oan (eligibility Được phép, canStart +
  authorize ok).
- **I3 — điểm tiền kiểm 0–100**: `WsCore.validPrequalScore` (số 0–100 hợp lệ, chuỗi số
  thuần chuẩn hoá thành số; ngoài thang/không phải số → null, không tự kẹp 999→100).
  Áp ở chuẩn hoá khi nạp file (999/-5/abc → null + repair ghi audit), API
  `evaluatePrequalification` (điểm ngoài thang bị từ chối, không ghi state), báo cáo
  tiền kiểm, Capability Assessment (`js/kpi.js`), chip điểm tiền kiểm (`js/views.js`);
  ô nhập điểm UI giới hạn number 0–100.
- **Test hồi quy Builder nhóm j** (+5 check trong `tests/test-workspace-v61.js`):
  đủ 4 trạng thái Stop Work × KPI/WsCore/báo cáo/canStart/authorize/kpiSummary/
  dashboard; CC mất hiệu lực/chưa induction/FAT/incidentHold/đình chỉ/hạng D hạ cấp
  mọi bề mặt + chặn canStart/authorize; API/chuẩn hoá trạng thái Stop Work; điểm
  999/-5/abc qua backup + API; không hạ oan Đủ thật/Đã gỡ.
- **Kết quả chạy thật**: QA core **45/45**, QA rerun **20/20**, QA final **23/23**,
  QA round3 **20/20** (trước 15/20 — T06/T07/T09/T16/T19 hết FAIL), QA browser
  **21/22** (B22 tài nguyên ngoài app chính — ghi nhận MINOR như cũ), workspace
  **91/91** (86 cũ + 5 nhóm j), KPI/Rules **212/212**, smoke **39/39**, e2e **32/32**,
  `build.py` OK (index.html không đổi md5) + `test_app.js` 40 PASS exit 0.

## Vòng sửa 5 theo nghiệm thu cuối vòng sửa 4 QA (11/12/2026 — J1/J2 MAJOR, U09/U16/U11 MINOR)
Không push/merge/deploy/git. Không sửa script QA, không hạ chuẩn, không đổi content.json
(md5 `ebbc03407df491a2293fe54402b65197`; index.html sau build không đổi
`5fcf96c00aa6d885e32d67403dbbca0f`, 4.977.148 byte). Phê duyệt xử lý bản làm việc:
chủ dự án Nguyễn Bá Thắng 17:26 11/12/2026 ("Đồng ý, cho QA kiểm thử V6.1 tiếp").

- **J1 — induction đường UI thật + fail-closed** (`js/ws-views.js`, `js/ws-core.js`):
  handler `add-ops` gửi `inductionDate` (ô "Ngày induction") +
  `inductionCompleted = !!ngày` (để trống = false, nhãn ô ghi rõ hệ quả hạ cấp).
  `addOperational('workers')` ghi cả hai trường (dữ liệu cũ chỉ có `date` cũng
  nhận làm ngày induction). Eligibility một nguồn chỉ tính đã induction khi
  `inductionCompleted === true` (`workerInducted`) — false/"false"/0/null/thiếu
  đều hạ cấp "Tạm dừng có điều kiện" + chặn canStart/authorize; chuẩn hoá khi
  nạp file (backup/Import thô/setState) ghi các giá trị đó về `false` kèm repair
  audit (thiếu nhưng có ngày induction hợp lệ thì suy ra true từ bằng chứng
  ngày). Reason "Được phép" chỉ ghi 100% khi thật sự có lao động và tất cả đã
  xác nhận; chưa có lao động thì ghi rõ chưa áp dụng, không ghi 100% sai.
  Rules G4-5 dùng cùng fail-closed (`!== true`).
- **J2 — một định nghĩa CC chặn việc** (`WsCore.isCcBlocking` + `CC_STATUSES` +
  `canonicalCcStatus`): CC "Mất hiệu lực" HOẶC "Hết hiệu lực" (select UI, trạng
  thái cuối T-15) đều chặn — dùng chung eligibility KPI/WsCore/báo cáo
  scorecard/Passport/home, `canStart`, `authorizeExecution`, Rules G4/issuePTW,
  badge/dashboard/views đếm CC. "Suy giảm"/"Chưa xác minh"/"Chờ xác minh lại"/
  "Có hiệu lực" không hạ cấp eligibility (luật hiện hành: chỉ trần điểm CC).
  Biến thể ghi (không dấu/hoa/thường/dấu chấm cuối/cụm chứa "mất/hết hiệu lực")
  chuẩn hoá về whitelist ở API + khi nạp file; trạng thái CC tự do qua API bị
  từ chối, trạng thái lạ trong file nạp hạ về "Chưa xác minh" (không tự phong
  Có hiệu lực). Select CC UI lấy danh sách từ `WsCore.CC_STATUSES`.
- **U09 — whitelist/chuẩn hoá loại sự cố** (`WsCore.canonicalIncidentType`/
  `INCIDENT_TYPES`): 'FAT '/'Fatality'/classification='FAT'/'Tử vong'/tiêu đề-lý
  do ghi tử vong (đường UI cũ không có ô loại) đều chuẩn hoá `type='FAT'` ở API
  + khi nạp file → "Tạm đình chỉ toàn bộ" mọi bề mặt; LTI/MTC/RWDC/sơ cứu/suýt
  xảy ra giữ đúng loại, không nâng oan. Form vận hành sự cố thêm select "Loại sự
  cố" canonical. KPI/Rules TRIR/LTIR/Do Not Use/ứng phó FAT dùng cùng chuẩn hoá.
- **U16 — head/readiness phân biệt Stage-Gate vs eligibility**:
  `readinessDistinction` thêm `stageGateReady/stageGateState/
  operatingEligibility/eligibilityDowngraded/readyToWork` (mobilizationReady
  giữ nghĩa Stage-Gate G3). Báo cáo readiness cột huy động ghi "Chưa — Stage-Gate
  Đủ điều kiện nhưng Operating Eligibility bị hạ cấp: …" + cột Operating
  Eligibility riêng; báo cáo head ghi "Stage-Gate … nhưng CHƯA được phép làm
  việc — Operating Eligibility: …"; Đạt có điều kiện ghi rõ có điều kiện A1.
  Passport đổi nhãn "Stage-Gate G3 sẵn sàng (hồ sơ)" kèm cảnh báo khi eligibility
  bị hạ cấp.
- **U11 — vòng đời "Tạm đình chỉ"** vào whitelist `LIFECYCLE_STATES`: giữ nguyên
  qua backup/import (trước bị hạ về Đã trao thầu → Được phép), eligibility
  "Tạm đình chỉ toàn bộ" + chặn canStart/authorize cả tiêm trực tiếp lẫn nạp file.
- **Test hồi quy Builder nhóm k** (+4 check trong `tests/test-workspace-v61.js`):
  J1 UI có/không ngày + biến thể backup + reason; J2 đủ 5 trạng thái CC UI +
  biến thể × mọi bề mặt + chặn trạng thái tự do; U09 FAT biến thể + LTI không
  nâng oan; U16 head/readiness + U11 Tạm đình chỉ qua backup.
- **Kết quả chạy thật**: QA core **45/45**, QA rerun **20/20**, QA final **23/23**,
  QA round3 **20/20**, QA round4 **21/21** (trước 15/21 — U06/U08/U09/U11/U16/U21
  hết FAIL), QA browser **21/22** (B22 tài nguyên ngoài app chính — ghi nhận
  MINOR như cũ), workspace **95/95** (91 cũ + 4 nhóm k), KPI/Rules **212/212**,
  smoke **39/39**, e2e **32/32**, `build.py` OK (index.html không đổi md5) +
  `test_app.js` 40 PASS exit 0.

## Vòng sửa 6 theo nghiệm thu cuối vòng sửa 5 QA (11/12/2026 — K1/K2 MAJOR, MINOR CC/FAT/lifecycle)
Không push/merge/deploy/git. Không sửa script QA, không hạ chuẩn, không đổi content.json
(md5 `ebbc03407df491a2293fe54402b65197`; index.html sau build không đổi
`5fcf96c00aa6d885e32d67403dbbca0f`, 4.977.148 byte). Phê duyệt xử lý bản làm việc:
chủ dự án Nguyễn Bá Thắng 17:26 11/12/2026 ("Đồng ý, cho QA kiểm thử V6.1 tiếp").

- **K1 — đường khôi phục bản ghi vận hành** (`js/ws-core.js`, `js/ws-views.js`):
  API mới `updateOperational`/`deleteOperational` cho lao động/CC — sửa ghi
  `history` từng trường (from/to, người sửa, lý do) + audit `ops-updated`;
  xoá bắt buộc `confirm` + lý do + audit `ops-deleted` giữ tóm tắt bản ghi.
  Sự cố/Stop Work không sửa/xoá qua đường này (không xoá dấu vết). Ghi lại
  cùng mã lao động/CC qua `addOperational` = cập nhật có audit thay vì kẹt
  trùng mã; import CSV lao động cùng mã = dòng cập nhật (`plan.updateCount`,
  cảnh báo xem trước, `commitImport` trả `updated`, UI nhập hiện rõ). Màn Vận
  hành: nút Sửa/Xoá trên bảng bản ghi lao động/CC, form sửa nạp sẵn dữ liệu,
  trạng thái induction/CC đã thay thế hiện trên bảng. Lao động Đã rút quân/
  Ngừng việc (kể cả biến thể ghi) không tính induction trong eligibility +
  Rules G4-5 — chỉ lao động thuộc hợp đồng + đang làm việc mới hạ cấp.
- **K1 — CC thay thế gỡ chặn cùng phạm vi**: đăng ký CC Có hiệu lực cùng hợp
  đồng + khu vực đánh dấu CC Hết/Mất hiệu lực cùng phạm vi `supersededBy`
  (giữ nguyên trạng thái cũ + lịch sử + audit `cc-superseded`), không còn chặn
  eligibility/canStart/authorize/Rules G4/PTW/KPI/dashboard/badge. CC Hết hiệu
  lực vẫn là trạng thái cuối: sửa/ghi lại cùng mã về Có hiệu lực bị từ chối kèm
  hướng dẫn đăng ký CC thay thế mã mới; CC Mất hiệu lực sửa/ghi lại về Có hiệu
  lực được. Marker chế tác trong backup/import (thay thế không tồn tại/không Có
  hiệu lực/khác phạm vi) bị chuẩn hoá gỡ bỏ; tiêm trực tiếp cũng không qua
  được vì `isCcSuperseded` đối chiếu bản thay thế thật trong state. CC thay thế
  khác khu vực không gỡ chặn.
- **K2 — ngày induction tương lai/hỏng fail-closed mọi đường**: `workerInducted`
  chỉ true khi `inductionCompleted === true` và ngày kèm theo (nếu có) là ngày
  thật không ở tương lai; `deriveInduction` dùng chung UI-data/API/import —
  ngày tương lai ghi nhận là ngày dự kiến, `inductionCompleted=false` + cảnh
  báo hiện trên UI/cảnh báo import; chuẩn hoá backup/Import thô hạ
  true+ngày hỏng/rác/tương lai về false kèm repair. Nhãn ô ngày induction ghi
  rõ để trống hoặc ngày tương lai = chưa induction; reason eligibility nêu rõ
  lao động có ngày induction tương lai.
- **MINOR**: CC đồng nghĩa (Expired/Không còn hiệu lực/Vô hiệu lực/Hết hạn/
  Không hiệu lực/Hết hạn hiệu lực) chuẩn hoá chặn việc ở backup/tiêm trực tiếp/
  KPI/Rules/views/app, phủ định (Chưa hết hiệu lực/Không mất hiệu lực) là Có
  hiệu lực không hạ oan; API ghi mới vẫn chỉ nhận whitelist canonical (Expired
  qua API bị từ chối). FAT biến thể: Fatal accident/Ngộ độc tử vong/severity
  Critical-fatal/note tử vong/LTI+tiêu đề tử vong/FAT-LTI đều đình chỉ toàn bộ,
  Near Miss suýt tử vong/phủ định không nâng oan. Lifecycle biến thể
  (Tạm đình chỉ./tam dinh chi/TẠM ĐÌNH CHỈ/tam dung) chuẩn hoá whitelist qua
  backup/import/tiêm trực tiếp.
- **Test hồi quy Builder nhóm l** (+4 check trong `tests/test-workspace-v61.js`):
  K1 lao động sửa/ghi lại/import/rút quân/xoá audit; K1 CC thay thế/marker chế
  tác/khác khu vực; K2 tương lai/hỏng/rác mọi đường; MINOR CC/FAT/lifecycle.
- **Kết quả chạy thật**: QA core **45/45**, QA rerun **20/20**, QA final **23/23**,
  QA round3 **20/20**, QA round4 **21/21**, QA round5 **20/20** (trước 12/20 —
  V03/V05/V06/V07/V09/V11/V12/V14 hết FAIL), QA browser **21/22** (B22 tài
  nguyên ngoài app chính, 5 lỗi ERR_TUNNEL_CONNECTION_FAILED — ghi nhận MINOR
  như cũ), workspace **99/99** (95 cũ + 4 nhóm l), KPI/Rules **212/212**,
  smoke **39/39**, e2e **32/32**, `build.py` OK (index.html không đổi md5) +
  `test_app.js` 40 PASS exit 0.
