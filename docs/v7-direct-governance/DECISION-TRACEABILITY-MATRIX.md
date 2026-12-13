# Decision Traceability Matrix — V7 Direct Contractor Governance, Giai đoạn 1

Nguồn quyết định: OWNER DECISION V2.0 (anh Thắng, 13/12/2026).
Phạm vi: Giai đoạn 1, dừng Acceptance Gate. Không merge main, không deploy,
không backend/auth thật, không tuyên bố production-ready. Mọi thẩm quyền
chưa duyệt giữ **PENDING APPROVAL**, chỉ mô phỏng/ghi nhận.

## 1. Quyết định V2.0 (12 mục) → triển khai → trạng thái

| # | Quyết định V2.0 | Nơi triển khai (file/rule/test) | Trạng thái | PENDING còn lại |
|---|---|---|---|---|
| D1 | Gói quản lý trực tiếp mặc định Chủ đầu tư kiêm Tổng thầu; một hệ HSSE thống nhất; nhà thầu giữ line management/giám sát trực tiếp | `docs/v7-direct-governance/GOVERNANCE-MODEL-V2.md` §1–2; `GOVERNANCE_V7` (ws-core.js); EA bắt buộc giám sát trực tiếp thuộc tổ đội (`authorizeExecution`) | Đã triển khai GĐ1 | Danh mục gói thuộc kiêm tổng thầu + giao diện gói EPC ngoài (P1) |
| D2 | Ban HSSE sở hữu hệ HSSE/kiểm soát tiêu chuẩn/kiểm chứng/giám sát tuân thủ/đình chỉ không an toàn; Ban thi công tổ chức thi công/mặt bằng/tiến độ/điều phối giao diện; nhà thầu thực thi | `RACI-AUTHORITY-MATRIX-V2.md`; Daily Q4 (SIMOPS: Ban thi công điều phối, Ban HSSE quản trị điều kiện an toàn) trong `js/v7-command.js` | Đã triển khai GĐ1 | Chủ trì Ủy ban HSSE/họp SIMOPS |
| D3 | Phân cấp ký theo năng lực/loại việc/rủi ro/khu vực/ca/custody; không mặc định A1 ký mọi thứ | Authority Matrix deny-by-default giữ nguyên (`ACTION_ROLES`/`OPS_ROLES`, ws-core.js); không tự cấp quyền mới | Nguyên tắc đã chốt, không tự mặc định | Phân cấp cụ thể issuer PTW/SWMS/khởi động lại/custody: PENDING APPROVAL |
| D4 | PA1 12 người nòng cốt + nguồn lực linh hoạt; lớp HSSE nhà thầu giữ; 1:50 và 1:10 là tham số cấu hình tham chiếu, chưa phải định mức | `GOVERNANCE_V7.staffing` (ws-core.js); Contractor 360 khối 2 ghi rõ 1:50/1:10 chưa phải định mức (`js/v7-command.js`) | Đã triển khai GĐ1 | Định mức nhân sự HSSE/giám sát chính thức |
| D5 | PTW tập trung; EA = điều kiện sẵn sàng phạm vi, PTW = kiểm soát việc cụ thể, không phê duyệt trùng lặp | `authorizeExecution` (ws-core.js); `g4JobCheck`/`issuePTW` (rules.js): gói trực tiếp cấp PTW tập trung **mô phỏng** phía CĐT kiêm tổng thầu (`simulation:true`, `authorityStatus` + `issuerTier` PENDING APPROVAL, SWMS hai khóa, tổ đội/giám sát đủ năng lực/thiết bị/CC/bằng chứng, cổng nghĩa vụ PTW_ISSUE); Mode 2 EPC cấp giữ nguyên; test QA-5 + VS50 | Đã triển khai GĐ1 (mô phỏng; phân cấp chưa duyệt) | Issuer phân cấp theo loại việc/rủi ro/khu vực/ca/custody, hiệu lực/gia hạn PTW/LOTO/thử khí/PTW điện (LNG-0200 viết mới) |
| D6 | SWMS hai khóa Ban thi công + Ban HSSE | `addOperational('swms')` chặn SWMS Đã phê duyệt thiếu hai khóa khác nhau (gói trực tiếp); EA/PTW kiểm hai khóa; test VS19–VS20 | Đã triển khai GĐ1 | Danh mục SWMS life-critical, cấp ký theo rủi ro, SLA phê duyệt |
| D7 | SIMOPS: Ban thi công điều phối, Ban HSSE quản trị điều kiện an toàn, custody theo đơn vị được ủy quyền | `addSimopsScenario` (ws-core.js); Daily Q4 + Contractor 360 khối 5 (`js/v7-command.js`) | Đã triển khai GĐ1 (ghi nhận/điều hành) | Ma trận SIMOPS/custody chi tiết |
| D8 | Tách Scorecard khỏi Operational KPI | `scorecard()`/`operatingEligibility()` một nguồn (ws-core.js); Contractor 360 khối 7 ghi rõ tách thang; Daily dùng Operational KPI | Đã triển khai GĐ1 | Thang điểm Scorecard + hệ quả hợp đồng |
| D9 | Giữ Mode 2 cho gói EPC độc lập; không tự chuyển dữ liệu cũ | Mode 2: EPC cấp PTW, CĐT không cấp thay (`addOperational('ptw')`, rules.js); không có đường tự chuyển Mode | Đã triển khai GĐ1 | Quyết định chuyển đổi từng gói (nếu có) là quyết định riêng |
| D10 | Chưa xác nhận = PENDING APPROVAL; không tự mặc định thẩm quyền | Cờ `authorityPending`/`pendingRef` trên nhiệm vụ nghĩa vụ (obligation-engine.js); `verificationAuthority` ghi PENDING khi xác minh; badge PTW mô phỏng | Đã triển khai GĐ1 | Toàn bộ danh mục PENDING §7 GOVERNANCE-MODEL-V2 (16 mục) |
| D11 | Giai đoạn 1: sửa 3 lỗi P0 + tài liệu quản trị; không merge main, không deploy ở bước Builder | `P0-FIX-REPORT.md`; nhánh `feature/v7-direct-governance-phase1` tách từ main `be837ed9` | Đang thực hiện, dừng Acceptance Gate | Merge/deploy chỉ sau nghiệm thu của anh Thắng |
| D12 | Obligation Engine truy vết nguồn (107 nghĩa vụ, 57/59 tài liệu ở mức tài liệu; **chỉ 10/59 tài liệu truy vết tới điều khoản kiểm chứng được**, 47 tài liệu mức tài liệu, 2 chưa truy vết) + tích hợp Daily/360 + cổng nghĩa vụ nối EA/PTW | `js/obligation-library.js`, `js/obligation-engine.js`, `js/v7-command.js`, `obligationGateReasons` (ws-core.js); tests obligation 76 + vertical slice 50 | Đã triển khai GĐ1 (giới hạn truy vết ghi rõ) | 43 nghĩa vụ PENDING; 2 tài liệu chưa truy vết (LNG-0170, LNG-0305); điều khoản/trang chưa xác định ghi rõ, không bịa |

## 2. Ba lỗi P0 → sửa → bằng chứng

| P0 | Lỗi | Sửa ở | Bằng chứng |
|---|---|---|---|
| P0-A | `authorizeExecution` cấp EA khi thiếu tổ đội/giám sát/thiết bị/CC/SWMS hai khóa/phạm vi | ws-core.js `authorizeExecution` | `tests/test-v7-p0-negative.js` 4/22 → 22/22; vertical slice VS12 chặn, VS26 đạt, VS27 không cấp lặp |
| P0-B | `g4JobCheck`/`issuePTW` đạt bằng checkbox + PTW ID | rules.js | P0 negative 22/22; PTW tạo ra mang `simulation:true` + PENDING APPROVAL |
| P0-C | `addOperational`/form PTW ghi nhận bằng checkbox `swmsApproved`, sai khu vực; restore giữ cờ tự phong | ws-core.js `addOperational`, ws-views.js/views.js/present.js bỏ checkbox | P0 negative 22/22; vertical slice VS13 chặn, VS28–VS29 ghi nhận đúng chuẩn |

## 2b. QA Acceptance Gate vòng 1 (CONDITIONAL) → sửa nguyên nhân gốc

| Lỗ QA | Sửa ở | Bằng chứng (negative test tái hiện trước: 24/37 → sau: 37/37) |
|---|---|---|
| [HIGH] Restore tiêm EA tự phong (workPlanId ma, Đã cho phép bắt đầu) giữ nguyên | `normalizeWorkspaceState` kiểm chứng lại EA bằng chính `authorizeExecution` tại thời điểm cấp trên bản sao; EA ma/thiếu điều kiện bị loại + hạ trạng thái kế hoạch + repair; kiểm toán SWMS hai khóa/CC bằng chứng/nghĩa vụ VERIFIED/ủy quyền/cờ xác minh đào tạo-thiết bị | QA-1 (4 case, gồm dương EA hợp lệ không hạ oan) |
| [MEDIUM] Restore PTW `authorityStatus` tự phong "CHÍNH THỨC" giữ nguyên | Ghi đè mọi authorityStatus không phải PENDING APPROVAL/mô phỏng về chuẩn PENDING, `simulation:true`, hạ trạng thái PTW cấp/thực hiện thiếu SWMS/bằng chứng thật + repair | QA-2 |
| [MEDIUM] Supervisor lao động phổ thông đủ compliance vẫn được EA | `supervisorCompetence`: chức danh giám sát/quản lý tuyến + căn cứ bổ nhiệm/năng lực (MOB-W-SUP/mã bổ nhiệm/chứng chỉ giám sát); chuẩn chi tiết + 1:10 PENDING, không bịa định mức | QA-3 |
| [MEDIUM] `blockingFor` chưa nối cổng thật | Cổng nghĩa vụ nối `authorizeExecution` (WORK_START), `issuePTW`/`reissuePTW` + `addOperational('ptw')` (PTW_ISSUE): nhiệm vụ đã sinh, đúng phạm vi, tới hạn/không hạn cứng, chưa xác minh → chặn kèm danh sách; chưa sinh nhiệm vụ không chặn oan (ghi rõ quy tắc trong code/tài liệu); evidence nộp nghĩa vụ mã có cấu trúc, ref `x` bị chặn ở engine + đường V7 + verify | QA-4 (5 case) + VS47–VS49 |
| Traceability D5 quá bằng chứng (issuePTW EPC-only) | Đường cấp PTW tập trung mô phỏng gói trực tiếp trong `issuePTW` (phân cấp PENDING, hai khóa, tổ đội/giám sát/thiết bị/CC/bằng chứng); Mode 2 EPC cấp giữ nguyên; tài liệu sửa khớp bằng chứng thật | QA-5 (4 case) + VS50 |

## 3. Yêu cầu tích hợp Giai đoạn 1 (phần C) → triển khai

| Yêu cầu | Triển khai | Kiểm chứng |
|---|---|---|
| Nối obligation engine vào CCC; tasks lưu trong workspace (IndexedDB); sinh từ hợp đồng/giai đoạn/nhân lực/thiết bị/công việc thật; workspace mặc định trống; Present fixture tách biệt | `index.html` nạp obligation-library/engine + `js/v7-command.js`; `st.obligationTasks` trong workspace (mảng riêng, không trộn `st.tasks` nhiệm vụ công việc cũ); `syncObligationTasks` idempotent, từ chối ghi vào Present fixture; tự sinh khi mở ws-home/Passport khi đã có hợp đồng thật | VS01–VS10, VS21, VS44–VS45 |
| Contractor 360 một hồ sơ điều hành/nhà thầu trong giao diện hiện có, 8 khối, drill-down bản ghi nguồn | Tab "Điều hành 360°" + "Nghĩa vụ & nhiệm vụ" trong Passport hiện có (`js/ws-views.js`, render ở `js/v7-command.js`) | VS40–VS43; screenshot PC/iPad |
| Daily Command Center 9 câu, KPI drill-down + hành động, không KPI trang trí, không nhập trùng | Đầu `ws-home` (`renderDaily`), 9 thẻ câu hỏi tính từ workspace thật, mỗi mục link hồ sơ nguồn | VS03, VS34–VS39; screenshot PC/iPad. **Giới hạn: mục tiêu ≤3 thao tác tới hồ sơ xử lý CHƯA ĐO** bằng usability test/đếm thao tác thật — mới có drill-down link, không tuyên bố đạt ≤3 thao tác |
| Vertical slice E2E từ workspace trống gồm ca chặn EA/PTW + cổng nghĩa vụ + PTW trực tiếp mô phỏng | `tests/test-v7-vertical-slice.js` | 50/50 PASS |
| Regression toàn bộ, không nới rule, không sửa expected để PASS | Chạy lại mọi bộ test hiện có + P0 37 + obligation 76 + vertical 50 (số chỉ tăng do test mới) | Xem mục 4 |
| Screenshot PC 1440 + iPad 1180/820, dữ liệu QA bản sao test | `tests/shots-v7.js` (Chromium headless, profile tạm) | Zip `ccc-v7-phase1-screenshots-2026-12-13.zip` (12 ảnh) |
| Đẩy nhánh riêng chỉ file V7, kiểm chứng HEAD + main không đổi | Snapshot-push `feature/v7-direct-governance-phase1` từ main `be837ed9` | Xem báo cáo bàn giao (SHA nhánh / trạng thái thẻ phê duyệt) |

## 4. Regression sau tích hợp (13/12/2026)

| Bộ test | Kết quả |
|---|---|
| test-v7-vertical-slice | 50/50 PASS (46 + 4 ca QA gate) |
| test-v7-p0-negative | 37/37 PASS (22 + 15 ca QA gate; tái hiện trước sửa 24/37) |
| test-obligation-engine | 76/76 PASS (74 + 2 ca evidence có cấu trúc) |
| test-workspace-v61 | 99/99 PASS |
| test-kpi-rules | 212/212 PASS |
| test-mobilization-v61 | 41/41 PASS |
| test-authority-v61 | 61/61 PASS |
| smoke (Chromium) | 39/39 PASS |
| e2e-workspace-v61 (Chromium) | 32/32 PASS |
| source/test_app.js | 40 PASS, exit 0 |
| source/test_orgchart.js | exit 0 |

## 5. PENDING / BLOCKED / giới hạn còn lại

- Thẩm quyền chưa duyệt (16 mục §7 GOVERNANCE-MODEL-V2 + 43 nghĩa vụ
  PENDING): hệ thống chỉ mô phỏng/ghi nhận, không phát hành giấy phép thật,
  không tự biến PENDING thành quy định.
- Vai trò là mô phỏng thẩm quyền một người dùng (single-user), không phải
  phân quyền thật/backend; tách người nộp/xác minh nghĩa vụ theo vai mô
  phỏng hiện tại.
- Ánh xạ loại việc/chức danh/thiết bị từ chữ người dùng nhập sang mã engine
  là heuristic (`WORK_TYPE_MAP`/`ROLE_MAP`/`EQUIP_MAP` trong v7-command.js),
  không phải thẩm quyền; thiếu mốc ngày thì nhiệm vụ chưa sinh và được báo
  rõ số lượng, không bịa ngày.
- Truy vết nghĩa vụ: 57/59 tài liệu ở mức tài liệu, **chỉ 10/59 truy vết tới
  điều khoản kiểm chứng được** (LNG-0001, 0004, 0100, 0110, 0120, 0130, 0210,
  0250, 0520, 0700); 47 tài liệu điều khoản chưa xác định, 2 tài liệu chưa
  truy vết (LNG-0170, LNG-0305), trang chưa xác định toàn bộ trừ tổng trang
  LNG-0250. Không tuyên bố truy vết điều khoản 59/59.
- Mục tiêu Daily ≤3 thao tác tới hồ sơ xử lý **chưa đo** (chưa usability
  test/đếm thao tác); mới chứng minh drill-down link tới hồ sơ nguồn.
- Chuẩn năng lực giám sát chi tiết theo loại việc/rủi ro + tỉ lệ 1:10 vẫn
  PENDING APPROVAL; tiêu chí tạm thời (chức danh + căn cứ bổ nhiệm) ghi rõ
  trong `supervisorCompetence` (ws-core.js) và GOVERNANCE-MODEL-V2 §4.
- Chưa kiểm chứng trên iPad/iPhone thật, Excel thật, chatbot production
  (NOT RUN giữ nguyên từ V6.1). Không tuyên bố production-ready.
- Merge main + deploy: chờ Acceptance Gate của anh Thắng.
