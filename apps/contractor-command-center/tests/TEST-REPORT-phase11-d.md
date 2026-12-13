# CCC V7 Phase 1.1 — Phần D: Mock test quy mô lớn + E2E (13/12/2026)

Dữ liệu QA riêng: 30 nhà thầu / 30 hợp đồng / 3.000 lao động / 300 thiết bị /
6 khu vực, dựng bằng API thật (`tests/fixtures/scale-fixture.js`), không trộn
workspace cá nhân mặc định (kiểm chứng trống ở cuối test D99), không dùng
Present fixture. Chạy: `node tests/test-v7-phase11-scale.js` → **55/55 PASS**
(thời gian chạy ~2,5–3 phút trên VM dùng chung; số đo dao động theo CPU).

Quy mô sinh ra: 26.430 requirements, 1.632 hồ sơ Đạt, **66.618 nhiệm vụ nghĩa
vụ** (auto-link 28.077), sync lần 1 ≈ 3,9s, sync lại idempotent ≈ 2,4s
(created 0, không trùng mã).

## Bảng 10 tình huống owner review

| # | Tình huống | Kết quả | Số đo chính |
|---|---|---|---|
| S1 | Daily đầu ca, xác định can thiệp ≤30s | PASS 5/5 | renderDaily ≈1,9–2,3s; dailyCommand ≈1,6–2,2s; Priority 7.101 mục, đầu là Stop Work SW-D07 (P1), chứa eligibility D05/CC D09/SIMOPS/quá hạn; drill-down 12 mục đầu tới đúng bản ghi; 2 thao tác tới bản ghi; HTML 31KB |
| S2 | Nhà thầu không đủ điều kiện → bản ghi xử lý ≤3 thao tác | PASS 5/5 | HD-D05 downgrade (5/100 chưa induction); Daily→360 (render ≈0,1s)→Obligation Center (render ≈0,08–0,1s); tổng 3 thao tác |
| S3 | Việc nguy hiểm chưa sinh nghĩa vụ/thiếu bằng chứng bị chặn cổng | PASS 3/3 | Cổng WORK_START tự sync nhiệm vụ HD-D26 và vẫn chặn (≈2,3s); authorizeExecution bị chặn (≈3,1s); ghi PTW bị chặn đúng cổng (≈3ms) |
| S4 | Chứng chỉ/thiết bị/hồ sơ hết hiệu lực sau EA | PASS 5/5 | Xác minh 11 blocker (≈4,2s), EA cấp (≈2,1s); sau hết hạn: PTW readiness bước thiết bị Không đạt (≈2,0s), EA việc mới bị chặn (≈2,9s), G3 có blocker trở lại. Finding: bản ghi EA cũ vẫn "Đã cho phép bắt đầu" — hệ thống chặn việc mới/gate nhưng không tự đình chỉ EA đang chạy |
| S5 | SIMOPS nhiều nhà thầu cùng khu vực | PASS 4/4 | Daily hiển thị 2 SIMOPS chưa đóng Khu A + drill-down; PTW Hàn cắt Khu B chồng PTW Nâng hạ bị chặn SIMOPS_CONFLICT; có văn bản tách biệt + A4 xác nhận thì điều phối được (PTW mô phỏng, PENDING APPROVAL). KPI cặp xung đột PTW theo ma trận = 0 tại thời điểm đo |
| S6 | Obligation Center với hàng chục nghìn nhiệm vụ | PASS 5/5 | Quá hạn 11.990 dòng khớp đếm độc lập; lọc ≈0,6s, sort due-asc ≈0,7s đơn điệu, search theo lao động ≈2,3s đúng đối tượng, render trang đầu/cuối ≈0,8–1,0s, 120 trang @100 |
| S7 | Đổi kế hoạch/phạm vi | PASS 4/4 | Sync sau đổi ≈1,8s: created 10, superseded 9, updatedDue 3; không trùng mã, lịch sử VERIFIED giữ nguyên, lao động rút quân → NOT_APPLICABLE giữ bản ghi |
| S8 | Nộp/xác minh/tái sử dụng bằng chứng đúng thẩm quyền | PASS 7/7 | Bằng chứng bịa/GUEST/sai vai/tự xác minh bị chặn; đúng vai nộp ≈4ms, đúng thẩm quyền xác minh ≈7ms; reuse candidates ≈20ms, applied 1/1. Finding: 19.264 nhiệm vụ cấp lao động được auto-verify từ hồ sơ Document Register cấp hợp đồng — QA vòng sau quyết hợp lệ hay phải bằng chứng từng lao động |
| S9 | UNKNOWN vs thực tế, KPI chính xác | PASS 4/4 | Chưa điểm danh: có mặt = UNKNOWN (null), khai báo/kế hoạch 3.000; KPI khớp seed độc lập (30/30/3.000, 800 giờ, recordable 2, LTI 1, TRIR 500, LTIR 250, PTW mở 23, NCR mở 6, NCR đóng 25%); sau điểm danh 123 → có mặt 123. kpiSummary ≈0,2s. Finding: 3 định nghĩa quá hạn cùng tồn tại (Daily past-due 11.373 / summarize OVERDUE 7.079 / tab Obligation 11.990), nhãn khác nhau nhưng dễ hiểu nhầm |
| S10 | Restore/import không bỏ qua an toàn | PASS 8/8 | Backup sửa tay (checksum sai) bị chặn; backup chế tác checksum hợp lệ: hợp đồng tự phong bị hạ, EA tự phong bị loại, PTW tự phong bị loại/hạ, nhiệm vụ VERIFIED bằng bằng chứng bịa bị hạ; EPC không ghi được import (ROLE_NOT_AUTHORIZED), A10 ghi được. Finding: backup quy mô này 137,4MB JSON, makeBackup ≈20s, restore crafted ≈39s — vượt xa localStorage, cần quyết định lưu trữ nén/tách nhiệm vụ |

## Regression (chạy lại toàn bộ sau sửa)

| Bộ | Kết quả |
|---|---|
| test-v7-p0-negative | 37/37 PASS |
| test-v7-phase11-business-rules | 42/42 PASS |
| test-v7-phase11-ux | 25/25 PASS |
| test-v7-coverage | 72/72 PASS |
| test-obligation-engine | 77/77 PASS |
| test-workspace-v61 | 99/99 PASS |
| test-kpi-rules | 212/212 PASS |
| test-mobilization-v61 | 41/41 PASS |
| test-authority-v61 | 61/61 PASS |
| test-v7-vertical-slice | 50/50 PASS |
| e2e-workspace-v61 | 32/32 PASS (sau khi cập nhật E2E theo cổng nghĩa vụ Phase A: xác minh blocker WORK_START/PTW_ISSUE, SWMS hai khóa, phân loại loại việc/lao động — không nới lỏng rule) |
| smoke | 39/39 PASS |
| source/test_app.js | PASS (40 check PASS, exit 0) |
| source/test_orgchart.js | PASS (exit 0) |

## Lỗi phát hiện và đã sửa code sản phẩm (tối thiểu, không nới lỏng rule)

1. **Hiệu năng O(n²) ở quy mô lớn** (trước sửa: sync 10 hợp đồng/1.000 lao
   động = 20s, ptwReadiness 16,6–25,6s; 30/3.000 sync không xong sau >3 phút):
   - `js/obligation-engine.js`: cache role codes (WeakMap), bỏ JSON clone trong
     makeTask, index subjects cho event obligations, index tasks/events trong
     evaluateGate.
   - `js/v7-command.js`: sync chỉ generateTasks 1 lần; index hồ sơ cho
     auto-link; index nhiệm vụ VERIFIED cho reuse evidence; cache
     operatingEligibility trong dailyCommand.
   - `js/ws-core.js`: index nhóm tăng dần cho requirements/documents dùng ở
     các đường nóng (docsForRequirement, contract/subjectRequirements, kiểm
     trùng checklist, submitDocument).
   - Sau sửa: sync 30/3.000 ≈ 2,4–3,9s; Daily ≈ 1,6–2,3s; PTW readiness
     ≈ 2s lần đầu trên 66.618 nhiệm vụ (cache hiển thị hit ≈ 6–11ms khi key
     ổn định).
2. **EQUIP_MAP thiếu loại thiết bị phổ biến** (`js/v7-command.js`): "Cần trục",
   "Máy phát điện", "Máy nén khí" không nhận diện; thiếu hẳn forklift/MEWP/
   electrical-board → thiết bị bị INSUFFICIENT_DATA và chặn EA/PTW oan. Đã bổ
   sung mapping tiếng Việt (MEWP trước forklift để "xe nâng người" không nhận
   diện sai).
3. **Restore chấp nhận bằng chứng nghĩa vụ bịa** (`js/ws-core.js` normalize):
   nhiệm vụ VERIFIED/SUBMITTED chỉ cần ref có cấu trúc + người xác minh khác
   người nộp, không kiểm bản ghi bằng chứng tồn tại/đúng hợp đồng. Đã thêm
   index bản ghi bằng chứng; ref bịa hoặc sai phạm vi → hạ về OPEN, xóa
   verifiedBy/evidence tự phong.

## File tạo/sửa trong Phần D

- Mới: `tests/fixtures/scale-fixture.js`, `tests/test-v7-phase11-scale.js`,
  `tests/TEST-REPORT-phase11-d.md` (file này).
- Sửa code: `js/obligation-engine.js`, `js/v7-command.js`, `js/ws-core.js`
  (mục trên).
- Sửa test: `tests/e2e-workspace-v61.js` (cập nhật theo cổng nghĩa vụ Phase A).
- Không commit/push/merge/deploy.

## Giới hạn / PENDING (chờ QA vòng sau / anh quyết)

- Backup 137,4MB + restore ≈39s ở quy mô 30/3.000; normalize tái thẩm định EA
  clone toàn bộ state cho mỗi EA — cần chiến lược lưu trữ/backup (nén, tách
  nhiệm vụ định kỳ, IndexedDB/file) và tối ưu restore.
- EA đã cấp không tự đình chỉ khi chứng chỉ/thiết bị hết hiệu lực sau cấp;
  Trưởng ban phải nhìn Daily/eligibility để đình chỉ phạm vi (S4 finding).
- Auto-link hồ sơ cấp hợp đồng xác minh 19.264 nhiệm vụ cấp lao động (S8
  finding) — cần quyết định chính sách bằng chứng theo từng lao động.
- Ba định nghĩa "quá hạn" trên ba bề mặt (S9 finding) — nên thống nhất nhãn/
  định nghĩa hiển thị.
- Search Obligation Center ≈2,3s và các cổng EA/PTW ≈2–5s ở quy mô này trên
  VM dùng chung — dưới ngân sách 30 giây nhưng nên theo dõi trên máy thật;
  chưa đo trên iPad/iPhone thật.
- PTW vẫn là mô phỏng/ghi nhận, phân cấp cấp phép PENDING APPROVAL.
