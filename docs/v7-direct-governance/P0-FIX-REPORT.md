# Báo cáo sửa 3 lỗi P0 — V7 Giai đoạn 1 (Builder A)

Negative test: `apps/contractor-command-center/tests/test-v7-p0-negative.js`
(22 case, mỗi case kỳ vọng bị chặn kèm lý do hoặc dương đủ bằng chứng).

- **Trước khi sửa: 4/22 PASS** — 18 case lọt qua (tái hiện lỗi): EA cấp khi
  tổ đội thiếu workerCompliance/chéo hợp đồng, thiết bị thiếu
  equipmentCompliance/chéo hợp đồng, không tổ đội/giám sát/phạm vi, không
  bằng chứng CC, SWMS thiếu khóa HSSE; G4 đạt bằng checkbox + PTW ID;
  issuePTW cấp bằng checkbox; ghi nhận PTW bằng checkbox swmsApproved,
  sai khu vực; restore giữ cờ swmsApproved tự phong.
- **Sau khi sửa: 22/22 PASS.** Không nới rule an toàn để PASS; fixture dương
  của test cũ được bổ sung tổ đội/thiết bị/CC/bằng chứng thật (expected cũ
  "EA cấp khi chỉ đủ hồ sơ G4 + SWMS" sai theo OWNER DECISION V2.0).

## P0-A authorizeExecution (ws-core.js)
Kiểm đầy đủ: phạm vi + khu vực trong hợp đồng; tổ đội khai danh sách, từng
người đúng hợp đồng + `workerCompliance` đầy đủ; giám sát trực tiếp thuộc
tổ đội; thiết bị khai danh sách (hoặc khai tường minh không dùng thiết bị),
từng thiết bị đúng hợp đồng + `equipmentCompliance` đầy đủ; SWMS đúng
hợp đồng/khu vực/còn hiệu lực, gói trực tiếp đủ hai khóa thi công + HSSE;
Critical Control khai mã phải đúng hợp đồng, Có hiệu lực, có mã bằng chứng
xác minh — không khai thì phải có CC trong phạm vi đạt cùng chuẩn. Mọi
thiếu sót chặn kèm lý do cụ thể từng mục.

## P0-B g4JobCheck + issuePTW (rules.js)
Checkbox (`jsaStartConfirmed`, `crewCertifiedConfirmed`,
`equipmentConfirmed`, `ptwConfirmed`, `scopeConfirmed`) và PTW ID đơn thuần
không còn thay bằng chứng. G4-2/G4-5/G4-6 cần mã biên bản có cấu trúc +
tổ đội/thiết bị khai danh sách đúng hợp đồng (worker/equipmentCompliance
khi có checklist); G4-3 cần PTW thật đang hiệu lực đúng hợp đồng/khu vực/
SWMS hoặc mã kế hoạch PTW; G4-7 không mở phạm vi bằng checkbox.
`issuePTW`, `reissuePTW`, `liftStopWorkFlow`, `requestExecutionAuthorization`
cùng chuẩn bằng chứng. PTW tạo ra mang `simulation: true` +
`authorityStatus: PENDING APPROVAL…` — mô phỏng theo chính sách đã duyệt,
không phát hành giấy phép thật. Mode 2 giữ EPC cấp; A1/A4 không cấp thay.

## P0-C addOperational + form PTW (ws-core.js, ws-views.js, views.js, present.js)
Ghi nhận PTW bắt buộc: khu vực trong phạm vi hợp đồng, SWMS thật đã phê
duyệt đúng hợp đồng/khu vực/còn hiệu lực (gói trực tiếp đủ hai khóa), mã
bằng chứng PTW, trạng thái theo danh mục, tổ đội/thiết bị khai báo thuộc
đúng hợp đồng. `swmsApproved` chỉ suy ra, checkbox bị bỏ khỏi mọi form
(ws-views, views EA/PTW/gỡ dừng, present). Đường sửa PTW trực tiếp vẫn bị
chặn; import đi qua `addOperational`; restore/import state hạ cờ
`swmsApproved` tự phong không SWMS thật + ghi repair, gắn cờ mô phỏng
PENDING APPROVAL cho mọi PTW nạp vào.

## Regression trước → sau
| Bộ test | Trước | Sau |
|---|---|---|
| test-v7-p0-negative (mới) | 4/22 | 22/22 |
| test-workspace-v61 | 99/99 | 99/99 |
| test-kpi-rules | 212/212 | 212/212 |
| test-mobilization-v61 | 41/41 | 41/41 |
| test-authority-v61 | 61/61 | 61/61 |
| smoke | 39/39 | 39/39 |
| e2e-workspace-v61 | 32/32 | 32/32 |
| source/test_app.js | 40 PASS, exit 0 | 40 PASS, exit 0 |
| source/test_orgchart.js | exit 0 | exit 0 |

Template không thay đổi nên không build lại index.html (CCC nạp JS trực
tiếp từ apps/contractor-command-center/js/). Personal Workspace trống mặc
định + Present Mode fixture tách biệt giữ nguyên; không backend/Supabase/
auth thật; không xóa dữ liệu/tính năng.
