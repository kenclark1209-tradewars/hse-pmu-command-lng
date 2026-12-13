# CCC V7 PHASE 1.1 — Phần A Business Rules (Builder report)

Theo OWNER REVIEW anh Thắng 12:41 13/12/2026. Không merge/deploy, không backend,
không đổi thẩm quyền chính thức, PENDING APPROVAL giữ nguyên nhãn, không nới rule an toàn.
Không đẩy git (coordinator đẩy cuối).

## Negative test trước/sau

File: `apps/contractor-command-center/tests/test-v7-phase11-business-rules.js` (42 checks A1–A5),
viết và chạy TRƯỚC khi sửa:

- Trước sửa: **4/37 PASS** (33 FAIL tái hiện đúng các lỗi: cổng trống không chặn,
  không 7 trạng thái, chặn oan ngoài tổ đội, không event registry/producer PTW_REQUESTED,
  timestamp quy 07:00, bằng chứng bịa/sai phạm vi/hết hạn/sai DR đều lọt, xác minh sai vai lọt,
  Assurance 25% trong điểm nhà thầu + HSEIP tự động, lifecycle không cập nhật/không ngừng áp dụng/
  không tự liên kết DR/không mở lại khi đổi phiên bản).
- Sau sửa: **42/42 PASS**.

## A1 Obligation Gate

- `Engine.evaluateGate` xác định nghĩa vụ áp dụng ngay tại cổng từ thư viện + ngữ cảnh,
  đối chiếu nhiệm vụ đã sinh; 7 trạng thái: NOT_APPLICABLE / INSUFFICIENT_DATA /
  NOT_GENERATED / NOT_DUE / NON_COMPLIANT / VERIFIED / AUTHORITY_PENDING
  (đã xác minh vận hành nhưng thẩm quyền còn PENDING — không phải phê duyệt chính thức).
- `V7Command.obligationGateEvaluate` đồng bộ nhiệm vụ theo hợp đồng/sự kiện ngay tại cổng;
  `WsCore.obligationGateBlockers/Reasons(st, action, contractId, now, scope)` ủy quyền sang V7,
  scope = workPlanId/workerIds/equipmentIds/zone từ authorizeExecution + addOperational(ptw) +
  Rules.issuePTW. Nghĩa vụ ngoài phạm vi người/thiết bị/gói việc không chặn oan.
- Thiếu dữ liệu phân loại (loại thiết bị/loại việc/vai/mốc ngày) = INSUFFICIENT_DATA chặn kèm lý do,
  không mặc định không áp dụng. Nhiệm vụ legacy/chế tác ngoài thư viện vẫn chặn cổng.
- Present Mode fixture tách biệt: không sinh nhiệm vụ/áp cổng vào fixture.

## A2 Event Engine

- `V7Command.EVENT_REGISTRY` (40 event): mọi trigger của Obligation Library (33 loại) +
  WORK_PLANNED/EA_REQUESTED/EA_AUTHORIZED/PTW_REQUESTED/PTW_ISSUED/WORK_STARTED/
  PTW_SUSPENDED/PTW_EXPIRED/PTW_CLOSED/WORK_COMPLETED đều có producer thật từ bản ghi workspace;
  test A2-01/02 kiểm chứng registry đủ.
- PTW_REQUESTED producer: workPlans.ptwRequestedAt, ptwRequests, PTW status Đã yêu cầu,
  và yêu cầu đang xét tại cổng PTW_ISSUE (sinh nhiệm vụ kiểm tra trước cấp, chặn đúng bước).
- Không vòng lặp: nghĩa vụ PTW_REQUESTED không chặn EA/WORK_START (EA = sẵn sàng phạm vi),
  chặn PTW_ISSUE/bắt đầu việc cụ thể.
- Timestamp giữ giờ thật của bản ghi (sự cố 14:35 giữ nguyên); bản ghi chỉ có ngày ghi
  precision='date' 00:00+07, không quy mọi sự kiện về 07:00.

## A3 Evidence & Authority

- Bằng chứng phải liên kết bản ghi thật (documents/attachments/inspections/verificationChecks/
  audits/ncrs/capas/swms/ptw/criticalControls/trainingRecords/incidents/stopWorks/workPlans/
  executionAuthorizations/requirements): kiểm tồn tại, phạm vi hợp đồng/đối tượng,
  DR link của nghĩa vụ, hồ sơ Đạt, phiên bản hiện hành, hiệu lực, biên bản Không đạt bị loại.
  Kiểm lại tại thời điểm xác minh.
- Mã vai có cấu trúc suy từ roles.perform/verify của từng nghĩa vụ
  (performRoleCodes/verifyRoleCodes trên nhiệm vụ): nộp/xác minh sai vai bị chặn,
  GUEST/chuỗi tự do bị chặn, tự xác minh bị chặn; Issuer PENDING chỉ vai CĐT ghi nhận
  xác minh vận hành, nhãn PENDING APPROVAL giữ nguyên, không thành phê duyệt chính thức.

## A4 Scorecard

- Bỏ Assurance 25% khỏi Contractor Performance Scorecard (kpi.js + WsCore.scorecard);
  chuyển sang `operationalKpi.assurance` (Project HSSE Operational KPI riêng).
- Điểm nhà thầu chỉ còn CC/CoW/NCR-CAPA/Competency, trọng số 30/15/15/15 chuẩn hóa,
  nhãn PROPOSED / DEMO PARAMETER. EPC-02: 62,5 C → **50 D**; hiện tại sau khôi phục CC 92,5 → **90 A**.
- Không chế tài tự động: HSEIP/hạn chế xét thầu từ hạng chỉ là ĐỀ XUẤT chờ phê duyệt
  (hseipRequired=false, hseipProposed=true; classifyDoNotUse hạng D → proposed-restriction).
  Tiền kiểm hết hạn vẫn là điều kiện hồ sơ chặn mời thầu mới (không phải chế tài điểm).

## A5 Lifecycle

- Sync đối chiếu vòng đời: đổi ngày huy động/kế hoạch cập nhật dueAt + lịch sử;
  rút quân/thay thiết bị/đổi phạm vi → NOT_APPLICABLE giữ lịch sử, không xóa, không sinh tiếp,
  không chặn cổng; sync lại không trùng (id xác định).
- Chứng chỉ/hồ sơ/kiểm định hết hạn sinh DOCUMENT_EXPIRY; đổi phiên bản thư viện yêu cầu
  → nhiệm vụ VERIFIED bản cũ mở lại đánh giá, giữ lịch sử.
- Liên kết 127 Document Register: hồ sơ Đạt đúng DR/hợp đồng/phạm vi tự liên kết làm bằng chứng;
  người kiểm tra hồ sơ thuộc vai xác minh nghĩa vụ thì xác minh luôn (không xác minh lặp),
  ngược lại SUBMITTED chờ vai xác minh. Một bằng chứng dùng cho nhiều nghĩa vụ tương đương
  cùng phạm vi/tiêu chí; bằng chứng đã xác minh tái sử dụng cho nhiệm vụ tương đương cùng ngày.

## Regression (sau sửa)

| Suite | Kết quả |
|---|---|
| test-v7-phase11-business-rules (mới) | 42/42 PASS |
| test-v7-p0-negative | 37/37 PASS |
| test-obligation-engine | 76/76 PASS |
| test-workspace-v61 | 99/99 PASS |
| test-kpi-rules | 212/212 PASS |
| test-mobilization-v61 | 41/41 PASS |
| test-authority-v61 | 61/61 PASS |
| test-v7-vertical-slice | 50/50 PASS |
| smoke (headless Chromium) | 39/39 PASS |

Expected sửa kèm lý do: KPI EPC-02 62,5C→50D, hiện tại 92,5→90, T-18 78,75→80,
Assurance chuyển operationalKpi, HSEIP tự động → đề xuất, hạng D → proposed-restriction;
P0/VS ca dương xác minh nghĩa vụ bằng bằng chứng thật + đúng vai (trước đây mã bịa BB-.../A6 cho mọi nhiệm vụ);
fixture P0 thêm mốc ngày/plannedStart thật.

## File thay đổi (phần A)

- js/obligation-engine.js, js/v7-command.js, js/ws-core.js, js/rules.js, js/kpi.js
- js/views.js, js/present.js (chỉ text trọng số/điểm theo công thức mới)
- tests/test-v7-phase11-business-rules.js (mới), tests/test-v7-p0-negative.js,
  tests/test-v7-vertical-slice.js, tests/test-kpi-rules.js, tests/smoke.js

## Giới hạn / còn tồn

- WsCore gate ủy quyền V7Command; nếu module V7 không được nạp (chỉ test nạp từng phần —
  index.html luôn nạp đủ) thì fallback lọc nhiệm vụ đã sinh, không xác định nghĩa vụ tại cổng.
- Mã vai suy từ văn bản roles của thư viện (B trưởng khu=B1/B2/B3, phía nhà thầu=EPC,
  Giám sát HSE=B-khu vực); phân cấp issuer PTW vẫn PENDING APPROVAL, chưa phải thẩm quyền chính thức.
- Tiêu chí chấp nhận bằng chứng dạng văn bản chưa kiểm máy toàn bộ: hệ thống kiểm
  tồn tại/phạm vi/phiên bản/hiệu lực/DR/vai; nội dung đạt chuẩn do vai xác minh kết luận.
- UI nộp bằng chứng nghĩa vụ (ws-views) nay phải nhập mã bản ghi thật (mã hồ sơ DR/biên bản),
  mã tự chế sẽ bị chặn kèm hướng dẫn — cần phần UI cập nhật placeholder/hướng dẫn chọn bản ghi.
- Trọng số/thang điểm scorecard vẫn PROPOSED/DEMO PARAMETER chờ phê duyệt; chưa merge/deploy.
