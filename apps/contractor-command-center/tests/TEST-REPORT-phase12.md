# CCC V7 Phase 1.2 — Final Hardening: báo cáo kiểm thử

Ngày: 13/12/2026. Phạm vi: P0-1 Evidence Scope Integrity, P0-2 Continuous
Operational Eligibility, P0-3 Single Validation Engine, P1 Management by
Exception / Executive Dashboard / Contractor 360 / Storage & Performance.
Không merge/deploy/backend; main/live `be837ed9` giữ nguyên; không đẩy git
(coordinator đẩy snapshot nhánh sau). Workspace mặc định vẫn trống; mọi
dữ liệu test là mock QA riêng.

## Negative test trước/sau (tests/test-v7-phase12.js)

Viết trước khi sửa product, chạy lại sau sửa:

| Nhóm | Trước sửa | Sau sửa |
|---|---|---|
| P0-1 Evidence Scope | 6 PASS / 9 FAIL | 15/15 PASS |
| P0-2 Continuous Eligibility | 3 PASS / 8 FAIL | 11/11 PASS |
| P0-3 Single Validation | 1 PASS / 6 FAIL | 7/7 PASS |
| P1 (MBE/overdue/dashboard/360/storage/trống) | 1 PASS / 9 FAIL | 12/12 PASS |
| **Tổng** | **11/43 PASS** | **45/45 PASS** (thêm 2 check round-trip nén backup) |

Tái hiện trước sửa (fixture nhỏ): 32/36 nhiệm vụ lao động, 16 nhiệm vụ
thiết bị, 4 nhiệm vụ workPackage bị auto-verify từ hồ sơ cấp hợp đồng;
validate cũ lọt sai đối tượng/thời kỳ/khu vực/hồ sơ tập thể thiếu danh
sách; EA không có `currentValidity`; UI readiness tự suy diễn Đạt.
Sau sửa: auto-verify sai phạm vi = 0; sai đối tượng/thời kỳ/khu vực/loại
nghĩa vụ bị chặn có mã lỗi; hồ sơ tập thể có danh sách đối tượng thực tế
đạt, thiếu đối tượng bị chặn; repair hạ 12 bản ghi thiếu căn cứ về OPEN
giữ history + audit; EA suy giảm → `INVALID_PENDING_RESUME` + cảnh báo P1
+ yêu cầu đưa việc về trạng thái an toàn (không tự đình chỉ chính thức);
khắc phục → `AWAITING_VERIFICATION` (không tự khôi phục); resume cần
bằng chứng kiểm chứng + thẩm quyền A1/A2/A4; việc hợp đồng/khu vực độc
lập không bị chặn oan; UI readiness khớp validator core kể cả dữ liệu
đổi cùng ngày (cache khóa theo data hash).

## Regression (sau sửa, chạy thật)

| Bộ test | Kết quả |
|---|---|
| test-v7-phase12 | 45/45 PASS |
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
| test-v7-phase11-redteam | 29/29 PASS |
| e2e-workspace-v61 | 32/32 PASS |
| test-v7-phase11-scale | 58/58 PASS |
| smoke | 39/39 PASS |
| source/test_app.js | exit 0, 40 PASS / 0 FAIL |
| source/test_orgchart.js | exit 0 |

Thay đổi expected/helper kèm lý do (không hạ chuẩn): helper bằng chứng
trong p0/vertical/scale/e2e/shots chuyển sang hồ sơ tập thể đúng đối
tượng (`coveredSubjectIds`) vì hồ sơ cấp hợp đồng không còn chứng minh
nghĩa vụ cá nhân; scale S8 đếm auto-verify từ hồ sơ không gắn đúng lao
động (kỳ vọng 0); scale S9 một định nghĩa quá hạn dùng chung; UX B4-02
assertion về nhãn issuer EPC (tiêu đề nghĩa vụ nguồn có thể nhắc EPC như
một bên).

## Scale 30 nhà thầu / 3.000 lao động — trước/sau

| Chỉ số | Trước (Phase 1.1) | Sau (Phase 1.2, đo thật) |
|---|---|---|
| Nhiệm vụ nghĩa vụ | 66.618 | 66.618 |
| Auto-link | (gồm 19.264 worker auto-verify từ hồ sơ hợp đồng) | 2.640 auto-link; **0** worker auto-verify từ hồ sơ không gắn đúng lao động |
| Sync nghĩa vụ | — | #1 3.695ms, idempotent 2.553ms |
| Daily render | ~1,9–2,3s | renderDaily 6.745ms / dailyCommand 7.022ms (máy đang tải CPU cao; HTML 726KB sau giới hạn drill-down, trước khi giới hạn 7MB) |
| Backup | 137,4MB | 124,9MB JSON; nén gzip qua CompressionStream khi xuất (fallback JSON thường), round-trip kiểm chứng trong phase12 test |
| Restore | ~39s | restore crafted checksum hợp lệ 30.321ms; checksum sai bị chặn 7.618ms |
| Thao tác tới bản ghi | — | Daily → Xử lý: 2 thao tác; Daily → 360 → Obligation Center: 3 thao tác |
| Quá hạn | 3 định nghĩa lệch nhau | Daily = summarize = tab = 31.927 (một định nghĩa `Engine.isOverdue`, kể cả SUBMITTED) |

Lưu ý đo: VM chia sẻ CPU bị throttle mạnh trong phiên (fixture build
17,2s intrinsic nhưng có lúc >120s wall-clock); số ms trên là số đo thật
của lượt chạy scale cuối, không chuẩn hoá theo tải máy.

Tối ưu hiệu năng đã làm để refresh hiệu lực không O(n²) ở quy mô lớn:
refresh mutation chỉ tính lại EA/PTW cùng hợp đồng/khu vực bị ảnh hưởng;
không sync nghĩa vụ toàn bộ theo mặc định (refresh tường minh có
`reason` mới sync); cache gateEvaluation/eligibility/index nhiệm vụ/
context trong một lượt refresh; fast-path loại candidate sai đối tượng
trong evidence scope check; giới hạn render exception groups
(8 nhóm đầu + tối đa 108 nhóm trong details + 20 bản ghi/nhóm, phần còn
lại drill-down tại Obligation Center).

## Storage & Performance — đánh giá

- Đã triển khai: nén backup gzip bằng `CompressionStream` + wrapper
  base64, fallback JSON thường khi trình duyệt không hỗ trợ; import nhận
  cả hai dạng, giải nén xong đi đúng đường import cũ (checksum/normalize/
  repair không đổi). Không tự xóa dữ liệu, không giảm an toàn.
- IndexedDB: workspace hiện lưu localStorage + file backup; backup quy
  mô 30/3.000 ~125MB JSON vượt xa localStorage nên thực tế phải qua file/
  IndexedDB. Chưa chuyển sang IndexedDB trong Phase 1.2 (thay đổi nền
  lưu trữ cần quyết định riêng + migration test) — ghi PENDING.
- Lưu nhiệm vụ định kỳ/lịch sử: chưa tự cắt lịch sử/nhiệm vụ cũ (không
  tự xóa dữ liệu); retention policy cần Owner quyết — PENDING.
- Dung lượng: nén gzip giảm mạnh kích thước file xuất; số đo nén trên
  payload test 20.000 ký tự lặp trong phase12 test; chưa đo nén trên
  backup scale đầy đủ trong cùng lượt (async ngoài scale test đồng bộ).

## Ảnh

After: `tests/screenshots-phase12-after/` — 12 ảnh
(daily/contractor360/obligations/ptw-simulation × pc1440/ipad1180/
ipad820), seed QA đạt EA/PTW/tasks (510 nhiệm vụ). Đã xem trực quan:
Daily PC/iPad ngang KPI đầu trang + Priority trái + Eligibility phải;
iPad dọc 1 cột không thu nhỏ chữ; 360 tách 6 lớp trạng thái, tab điều
hành trước, thanh cuộn tab theo theme tối; PTW giữ nhãn MÔ PHỎNG —
PENDING APPROVAL.
Before: đã thử chụp trước khi sửa nhưng seed QA khi đó không đạt
EA/PTW/tasks (cổng nghĩa vụ chặn) nên không có ảnh before; không dùng
git checkout/reset để khôi phục trạng thái cũ theo ràng buộc nhiệm vụ.

## Giới hạn / PENDING còn lại

- PTW/SWMS phân cấp cấp phép, SIMOPS matrix, định mức HSSE 1:50 /
  giám sát 1:10, Scorecard consequences: giữ PENDING APPROVAL, không tự
  chốt thông số.
- IndexedDB migration + retention nhiệm vụ định kỳ/lịch sử: PENDING
  quyết định Owner (xem mục Storage).
- Cảnh báo mất hiệu lực EA/PTW không thay quyết định đình chỉ chính
  thức theo Authority Matrix; resume cần kiểm chứng hiện trường thật.
- NOT RUN: kiểm chứng trên iPad/iPhone thật, Excel thật, chatbot
  production; nén backup trên backup scale đầy đủ trong trình duyệt thật.
