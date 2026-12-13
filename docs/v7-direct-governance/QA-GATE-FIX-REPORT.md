# Báo cáo sửa QA Acceptance Gate vòng 1 — CCC V7 Giai đoạn 1

QA độc lập verdict **CONDITIONAL**: 3 lỗ thật + tuyên bố quá bằng chứng.
Vòng sửa này sửa nguyên nhân gốc, không nới rule, không merge main,
không deploy. Nhánh `feature/v7-direct-governance-phase1`.

Negative test: `tests/test-v7-p0-negative.js` thêm 15 case QA-1…QA-5.
**Trước khi sửa: 24/37 PASS** (13 case mới FAIL — tái hiện lỗ).
**Sau khi sửa: 37/37 PASS.**

## Lỗ 1 [HIGH P0-C] Restore tiêm EA tự phong

`normalizeWorkspaceState` (ws-core.js) nay kiểm chứng lại từng EA bằng
chính `authorizeExecution` tại thời điểm `issuedAt` trên bản sao state
(tổ đội, giám sát + năng lực giám sát, thiết bị, CC bằng chứng, SWMS hai
khóa, gate G4, nghĩa vụ WORK_START). EA có workPlanId ma, hợp đồng/phạm
vi không khớp, người cấp ngoài A1/A2/A4, trạng thái không chuẩn, trùng
mã, hoặc điều kiện cấp không kiểm chứng được → **loại EA + ghi repair**;
kế hoạch tự phong "Đã cho phép bắt đầu/Đang thực hiện" không có EA hợp
lệ bị hạ về "Đã lên kế hoạch". EA cấp hợp lệ qua restore giữ nguyên
(case dương QA-1). Suy giảm sau khi cấp (Stop Work mở, CC đổi trạng
thái) không xóa EA lịch sử — cổng eligibility/Stop Work xử lý hiện trạng.

Kiểm toán mảng tự phong tương tự khi restore/import: SWMS Đã phê duyệt
gói trực tiếp thiếu hai khóa → hạ Dự thảo; CC Có hiệu lực thiếu mã bằng
chứng → Chưa xác minh; nhiệm vụ nghĩa vụ VERIFIED bằng chứng rác/tự xác
minh → OPEN; ủy quyền Có hiệu lực thiếu mã văn bản → Chờ xác minh; cờ
verified đào tạo/kiểm định thiết bị thiếu bằng chứng/người xác minh →
chờ xác minh.

## Lỗ 2 [MEDIUM P0-C] Restore PTW authorityStatus tự phong

Mọi PTW nạp vào: `authorityStatus` không phải dạng PENDING APPROVAL/mô
phỏng (kể cả "CHÍNH THỨC") bị **ghi đè** về chuẩn PENDING APPROVAL,
`simulation: true` luôn đặt, `swmsApproved` chỉ giữ khi SWMS thật đúng
hợp đồng/khu vực/đã phê duyệt (+ hai khóa gói trực tiếp), PTW đang
cấp/thực hiện thiếu SWMS/bằng chứng/hợp đồng thật bị hạ "Chưa xác minh".
Mọi thay đổi ghi repair.

## Lỗ 3 [MEDIUM P0-A] Supervisor thiếu căn cứ năng lực giám sát

`supervisorCompetence` (ws-core.js) dùng trong `authorizeExecution` và
G4/PTW trực tiếp. Tiêu chí tạm thời bám dữ liệu hiện có, không bịa định
mức: (1) chức danh/vai trò giám sát-quản lý tuyến; (2) căn cứ bổ nhiệm/
năng lực kiểm chứng được — MOB-W-SUP (quyết định bổ nhiệm + CV) đã đạt,
hoặc mã quyết định bổ nhiệm có cấu trúc, hoặc chứng chỉ đào tạo giám
sát còn hiệu lực đã xác minh. Lao động phổ thông đủ compliance vẫn bị
chặn kèm lý do. Chuẩn năng lực chi tiết theo loại việc/rủi ro, kinh
nghiệm tối thiểu, tỉ lệ 1:10: **PENDING APPROVAL**.

## Lỗ 4 [MEDIUM] Obligation blockingFor chưa nối cổng thật

Cổng nghĩa vụ (`obligationGateReasons`, ws-core.js) nối vào
`authorizeExecution` (`WORK_START`), `issuePTW`/`reissuePTW` và
`addOperational('ptw')` (`PTW_ISSUE`), nhất quán gói trực tiếp và
Mode 2 (Mode 2 hợp lệ — nhiệm vụ đã xác minh hoặc chưa sinh — không bị
phá). Quy tắc: chỉ nhiệm vụ **đã sinh**, đúng phạm vi hợp đồng/project
(hoặc không gắn phạm vi — fail-closed), `blocking.blocks` chứa hành
động, chưa `VERIFIED`, đã tới hạn hoặc không hạn cứng thì chặn kèm danh
sách nhiệm vụ. Nhiệm vụ kỳ tương lai chưa tới hạn không chặn oan;
workspace chưa sinh nhiệm vụ không bị cổng nghĩa vụ chặn (gate hồ
sơ/tổ đội/SWMS/CC vẫn chặn; sinh nhiệm vụ là bước vận hành khi có hợp
đồng thật, không bịa nhiệm vụ tại cổng).

Evidence nộp nghĩa vụ phải là mã có cấu trúc như chuẩn P0
(`evidenceStructured` trong obligation-engine.js): ref `x` bị chặn khi
nộp (engine + đường V7) và khi xác minh đạt.

## Lỗ 5 Traceability D5 quá bằng chứng — PTW tập trung mô phỏng

`issuePTW` (rules.js) nay có đường cấp PTW tập trung **mô phỏng** cho
gói quản lý trực tiếp: vai mô phỏng phía chủ đầu tư kiêm tổng thầu
(A1/A2/A4/B-khu vực), nhà thầu/EPC là phía nhận việc không tự cấp;
bản ghi mang `simulation: true`, `authorityStatus: PENDING APPROVAL…`,
`issuerTier: PENDING APPROVAL…` (phân cấp issuer theo loại việc/rủi
ro/khu vực/ca/custody chưa duyệt — không mặc định A1 ký mọi thứ như
thẩm quyền thật). Điều kiện đầy đủ như P0: SWMS hai khóa, tổ đội +
giám sát đủ năng lực, thiết bị, CC Có hiệu lực kèm bằng chứng, mã bằng
chứng JSA/tổ đội/thiết bị, cổng nghĩa vụ PTW_ISSUE, Stop Work/SIMOPS/
ERW/gate G3-G4. Mode 2 EPC cấp giữ nguyên.

Tài liệu sửa khớp bằng chứng thật: DECISION-TRACEABILITY-MATRIX (D5,
D12, mục 2b, giới hạn), GOVERNANCE-MODEL-V2 §4/§8,
RACI-AUTHORITY-MATRIX-V2, obligation ARCHITECTURE. Hai giới hạn ghi rõ:
mục tiêu Daily **≤3 thao tác chưa đo** (mới có drill-down link); truy
vết nghĩa vụ **10/59 tài liệu tới điều khoản kiểm chứng được**, 47 tài
liệu mức tài liệu, 2 chưa truy vết — không tuyên bố 59/59 điều khoản.

## Regression (số chỉ tăng do test mới)

| Bộ test | Trước QA gate | Sau sửa |
|---|---|---|
| test-v7-vertical-slice | 46/46 | 50/50 |
| test-v7-p0-negative | 22/22 | 37/37 (tái hiện trước sửa 24/37) |
| test-obligation-engine | 74/74 | 76/76 |
| test-workspace-v61 | 99/99 | 99/99 |
| test-kpi-rules | 212/212 | 212/212 |
| test-mobilization-v61 | 41/41 | 41/41 |
| test-authority-v61 | 61/61 | 61/61 |
| smoke | 39/39 | 39/39 |
| e2e-workspace-v61 | 32/32 | 32/32 |
| source/test_app.js + test_orgchart.js | PASS, exit 0 | PASS, exit 0 |

## PENDING / BLOCKED còn lại

- Phân cấp issuer PTW tập trung, hiệu lực/gia hạn PTW/LOTO/thử khí/PTW
  điện, chuẩn năng lực giám sát chi tiết + tỉ lệ 1:10, danh mục SWMS
  life-critical, ma trận SIMOPS/custody: PENDING APPROVAL.
- Truy vết điều khoản 10/59; ≤3 thao tác Daily chưa đo.
- iPad/iPhone thật, Excel thật, chatbot production: NOT RUN.
- Merge main + deploy: chờ Acceptance Gate của anh Thắng.
