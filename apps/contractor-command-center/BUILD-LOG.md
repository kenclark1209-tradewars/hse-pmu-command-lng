# BUILD LOG — FINAL MASTER TASK (Contractor Command Center → INTERVIEW DEMO READY)

Baseline: nhánh `feature/contractor-command-center-demo`, commit `47b4c597`
(bản sao làm việc `~/workspace/.scratch-hse-cmd/ccc-demo/`). Không push/deploy/preview.
Test baseline chạy thật 11/12: unit 68/68 PASS, smoke 21/21 PASS.

## Giai đoạn 2 — Sửa 23 lỗi AUDIT + hoàn thiện kiến trúc nghiệp vụ (đang làm)

### Seed (`js/seed.js`) — đã xong
- Thêm `CCC.Clock` (đồng hồ mô phỏng duy nhất = `state.snapshotDatetime`,
  mặc định `2026-12-11T07:00:00+07:00`); `now()/iso()/dayStr()`.
- AUD-002: HĐ-NTP-14-2026 (Tạm đình chỉ), HĐ-NTP-36/37-2026 (Đang rút quân)
  → `stageGateState = "Chưa đủ điều kiện"`.
- AUD-009/AUD-011: NCR có `zone` (lấy từ hợp đồng, 23/23); xóa `daysOverdue` tĩnh.
- AUD-007: `kpisReference` → `designReferenceKpis` (tham chiếu thiết kế, không hiển thị làm KPI).
- AUD-014: 3 note PTW đã đóng 22/25 → "21/25 = 84% — PTW-1042 quá hạn theo thời gian thực"
  (cả `groupEvidence` trong scorecardCompany).
- AUD-020: chuẩn hóa dấu tiếng Việt cho CC `name` (12/12), NCR `title` (11/23 không dấu),
  incident `description` (8/14), PTW `type` (8/85), CAPA `title` (5), hsseTeam
  (tên + vai trò), `GIA DINH` → `GIẢ ĐỊNH` toàn file, `Da phe duyet` → `Đã phê duyệt`, v.v.
  Kiểm chứng bằng script: 4 trường AUD-020 còn 0 chuỗi không dấu (theo danh sách từ
  chắc chắn sai dấu trong test T-20; các từ vốn không dấu như "tay", "lan can", "bổ sung" không tính).
- AUD-005: thêm `state.swms` (97 mục: từ PTW/JSA trong seed, đều Đã duyệt) + 2 SWMS mẫu
  chưa duyệt/từ chối (SWMS-EPC02-999, SWMS-EPC03-998) để có ca chặn thật.
- SIMOPS (O-02): thêm `state.simops` (ca ngày/đêm, 4 quy tắc xung đột, 3 tình huống đại diện
  SIM-SC-01/02/03 có phương án xử lý + chủ sở hữu A4).
- ERW (O-03): thêm `state.emergencyReadiness` (3 đội, 4 thiết bị, bao phủ 5 khu vực × 2 ca,
  3 diễn tập, 3 điểm thiếu hụt ERW-GAP-01/02/03 buộc hạn chế công việc/bổ sung nguồn lực).
- Giai đoạn 5: bổ sung dữ liệu giả lập nhất quán cho 4 hợp đồng (EPC-01, EPC-03, EPC-04, NTP-02):
  verificationChecks + ncrsClosed + ptwClosed + trainingRecords. Kết quả kiểm chứng bằng Node:
  EPC-01 90 hạng A, EPC-02 62,5 hạng C (không đổi), EPC-03 50 hạng D, EPC-04 92,5 hạng A,
  NTP-02 78,75 hạng B → 5 hợp đồng có hạng (A×2, B, C, D), 41 chờ tính lại.
- Giai đoạn 4: 3 task gốc có `assignee` (B1/B1/B2) + 6 task bổ sung (TASK-EXTRA-01..06);
  `state.teamProfiles` (8 mục/vị trí × 13 người); `state.simParams` mặc định.
- Lưu ý: `js/seed.js` sửa trực tiếp trên bản sao demo (không chạy lại `tools/gen-seed.py`).

### KPI (`js/kpi.js`) — đã xong
- AUD-021: `headcountPeak` = Σ `contracts.headcountPeak` (kiểm chứng = 3000).
- AUD-007: `KPI.leadingKpis(state)` tính từ dữ liệu: Verification 54/63 = 85,71%,
  NCR đóng đúng hạn 39/49 = 79,59% (đã gồm dữ liệu bổ sung Giai đoạn 5); ngưỡng đạt 90%.
- AUD-008: `KPI.isVerifDone(v)` duy nhất (Verification: status == "Đã hoàn thành";
  START: có `completedDate`; Monitoring: "Đã thực hiện"/"Đã hoàn thành").
- AUD-002: `KPI.canStart(state, contractId)` = G7 Đạt + vòng đời Đang thi công/Đang huy động
  + không incidentHold/Tạm đình chỉ. Kiểm chứng: 0/46 hợp đồng đủ điều kiện bắt đầu
  (G7 Đạt duy nhất là HĐ-NTP-31-2026 nhưng vòng đời "Đã đóng hợp đồng" → không bắt đầu;
  HĐ-NTP-14-2026 Tạm đình chỉ → không bắt đầu). Ghi rõ G7 là gate đóng hợp đồng.
- AUD-009: `KPI.zoneOpenItems(state)` đếm phân biệt theo ID (Set): tổng 115 mục mở
  (85 PTW + 23 NCR + 1 SW + 6 sự cố); Z2 38, Z3 31, Z1 22, Z4 17, Z5 7; không mục nào thiếu vùng.
- SIMOPS: `KPI.simopsConflicts(state)` — 626 cặp PTW chồng giờ cùng khu vực,
  trong đó 100 cặp khác nhà thầu; "cần phối hợp" tính theo quy tắc (khác nhà thầu /
  quá hạn / hàn cắt + nâng hạ/trên cao).
- Xu hướng tháng: `KPI.monthlyTrends(state)` chỉ từ bản ghi có ngày thật:
  2026-10 (NCR đóng 7), 2026-11 (39), 2026-12 (3 NCR đóng, 14 PTW đóng, 72 kiểm chứng xong).
- Workload Simulator: `KPI.workloadSim(state, params)` — mô hình Frequency × Duration
  (file 12): baseline hiện trường 90,25h/96h = 94% (Sát trần), A10 27,67h/32h = 86,5%;
  6 kịch bản: SC-2 141%, SC-3 282% (khớp file 12 §5), SC-4 110,7%/140,9%, SC-5 A10 111,7%,
  SC-6 132,7%. Ngưỡng adoption A10 đã hiệu chỉnh ~52% (không dùng 21% cũ).
- Dashboard: thêm `leading` + `zoneOpenItems`; ghi chú scorecard cập nhật (5 có hạng / 41 chờ).
- Test hồi quy sau sửa KPI: unit 68/68 PASS (chưa thêm test mới — xem Giai đoạn 2 tiếp theo).


### Rules (`js/rules.js`) + Store (`js/store.js`) — đã xong
- AUD-001: audit ghi `ts` = snapshot + `snapshotTs` + `machineTs` riêng; mọi mốc thời gian
  nghiệp vụ qua `CCC.Clock` (chỉ `machineTs` dùng giờ máy — đúng mục đích).
- AUD-004: `restoreCriticalControl` chặn vai ngoài RACI (A1/A2/B1/B2/B3) và
  `verifiedBy` ≠ vai đang mô phỏng (`VERIFIER_MISMATCH`); `changed:false` không ghi log (AUD-023).
- AUD-005: `Rules.issuePTW` — trùng mã / SWMS không tồn tại / SWMS chưa duyệt / Stop Work mở
  cùng khu vực / CC mất hiệu lực cùng khu vực / gate G3-G4 chặn / vai A4-A1. Không mặc định
  `swmsApproved=true` (lấy từ sổ đăng ký `state.swms`).
- AUD-006/022/T-16: `reissuePTW`/`resumeWork` kiểm tra vai + Stop Work khác cùng phạm vi
  (`OTHER_STOPWORK_ACTIVE`) + gate. **Quyết định kỹ thuật G4:** G4 "Đang thực hiện" là trạng
  thái thi công bình thường (37/46 hợp đồng), không chặn; chỉ chặn khi G3 chưa Đạt/Đạt có
  điều kiện, G3 hết `validUntil`, hoặc G4 Từ chối/Chưa đạt/Chưa đủ. Căn cứ: hiểu chặt
  "G3 đạt AND G4 đạt" sẽ cấm mọi PTW mới trên hợp đồng đang thi công, mâu thuẫn 85 PTW đang mở.
- **Lỗi thật phát hiện qua test T-04:** `liftStopWorkFlow` gỡ lệnh (bước 2) rồi mới bị chặn ở
  bước 3 → trạng thái dở dang. Đã sửa: kiểm tra tiên quyết (Stop Work khác / gate / SWMS)
  TRƯỚC khi đổi bất kỳ trạng thái nào; bị chặn thì trạng thái nguyên vẹn.
- AUD-012: `markCapaComplete`/`verifyCapa`/`closeNCR` (CAPA → A6 xác minh có bằng chứng →
  mới đóng; không bằng chứng bị chặn), `assignTask` (AUD-013), `resolveSimopsScenario`,
  `resolveErwGap` (A8/A1). Store: import kiểm tra trùng ID trước khi thay state (T-12/T-13).
- Test cập nhật kèm lý do: 4 lệnh restore trong `tests/test-kpi-rules.js` đổi
  `verifiedBy` B1/B2 → A1 vì AUD-004 chặn verifiedBy khác vai hiện tại (fixture
  `currentRole='A1'`); expected result không đổi (restore vẫn thành công).

### Views (`js/views.js`, `js/app.js`, `index.html`, `js/i18n.js`) — Giai đoạn 3/4/5/6
- AUD-003: nút gỡ Stop Work chạy `liftStopWorkFlow` thật, kết quả state-driven sau rerender.
- AUD-010: quyết định sắp theo độ nghiêm trọng, nhóm gấp + hàng đợi + "Xem thêm"; SW-014 có link.
- Dashboard 30 giây trả lời 7 câu hỏi + sơ đồ 5 khu vực Z1–Z5 (ghi rõ GIẢ ĐỊNH, màu tính từ
  dữ liệu, bấm xem chi tiết khu vực). Workload đếm phân biệt (AUD-009), bảng phân công từ
  `state.hsseTeam` (AUD-015), hồ sơ 8 mục/vị trí, giao nhiệm vụ tương tác ghi audit (AUD-013).
- Workload Simulator tương tác (9 tham số + 6 kịch bản, lưu `state.simParams`); A10 sau công
  cụ 27,67h = 86,5% (sửa số tĩnh 17,5h cũ). Không đề xuất cắt kiểm chứng bắt buộc.
- Nhà thầu: hạng theo từng hợp đồng (T-18, NTP-02 hai hợp đồng); tab Do Not Use (đề xuất
  A6/A1 → quyết contract-authority/GĐDA — đã thêm 2 vai vào switcher).
- Sẵn sàng: `canStart` thật (AUD-002), tên gate từ seed (G7 = đóng hợp đồng), xin
  ExecutionAuthorization + thêm gói việc qua `Rules.createWorkPlan` (AUD-012), xóa `cond` trùng (AUD-019).
- Hiện trường: form PTW qua `issuePTW` (AUD-005), khôi phục CC `changed:false` báo rõ không
  ghi thêm (AUD-023), panel SIMOPS (xung đột + 3 tình huống xử lý được), ERW từ
  `state.emergencyReadiness` (điểm thiếu hụt có nút khắc phục A8/A1).
- Khắc phục: NCR quá hạn tính từ KPI (NCR-098 = 6 ngày, AUD-011), luồng CAPA→A6→đóng NCR,
  nút ứng phó sự cố FAT/nghiêm trọng (AUD-012). Đánh giá: KPI leading tính từ dữ liệu
  (85,71% / 79,59%), xu hướng tháng chỉ từ ngày thật, so sánh 5 scorecard, nút chuyển
  fixture ↔ đủ quy mô 3.000 lao động (O-08).
- AUD-017 chip đỏ "Hết hạn"/"Chưa đạt"; AUD-018 Esc đóng modal + focus trường đầu;
  AUD-004 GUEST bị chặn ở form thêm mới + ghi rõ lý do; badge nav qua Clock (AUD-001).
- **Phạm vi EN (Giai đoạn 6):** EN cho toàn bộ chrome/nav/nút chính + 7 bước trình diễn
  (tiêu đề, lời thuyết trình 30–45s, câu hỏi phản biện + gợi ý trả lời). Nội dung bản ghi
  giả lập (tên nhà thầu, mô tả NCR/sự cố…) giữ tiếng Việt — không dịch dữ liệu mô phỏng.

### Present (`js/present.js`) — Giai đoạn 7
- Mỗi bước thêm 2–3 câu hỏi phản biện + gợi ý trả lời vai Trưởng ban HSSE (VI + EN).
- AUD-016: nhãn bước 2 "359 gắn hợp đồng + 9 gate G0–G2 trước khi ký = 368"; sửa ghi chú
  sai "bắt đầu khi G7 đạt" → G3 + ExecutionAuthorization, G7 là gate đóng hợp đồng.
- AUD-008: bước 3 đếm kiểm chứng bằng `isVerifDone`; SIMOPS từ `state.simops` + xung đột tính thật.
- Bước 5: giao nhiệm vụ tương tác (`assignTask`), đối chứng CC-10 không bằng chứng bị chặn,
  GUEST khôi phục bị chặn; `changed:false` báo "đã Có hiệu lực từ trước — không ghi thêm".
- Bước 7: Workload Simulator tương tác ngay trong trình diễn (tham số + 6 kịch bản);
  sửa A10 sau công cụ 17,5h → 27,67h (86,5%).
- Tạm dừng/quay lại/thoát/tiếp tục + khôi phục dữ liệu gốc: giữ nguyên, chạy qua Rules thật.

### Kiểm thử — kết quả chạy thật 11/12/2026
- Unit: `node tests/test-kpi-rules.js` → **130/130 PASS** (68 cũ + 62 checks T-01…T-20).
  Trong quá trình viết T-test phát hiện + sửa 1 lỗi thật (trạng thái dở dang khi gỡ Stop
  Work bị chặn ở bước 3 — xem Rules ở trên) và 1 quyết định phạm vi (Stop Work mở cùng
  khu vực chặn PTW mới trong khu vực, không chỉ cùng hợp đồng).
- Smoke: `node tests/smoke.js` → **27/27 PASS** (21 cũ + S22–S27: dashboard 30s/sơ đồ khu
  vực, simulator 94%→141%, chuyển đủ quy mô 3.000 lao động, Q&A present, nhãn 368, EN present).
- Screenshot đã xem thật: 1440 my-work/evaluation/field/remediation/contractors/present
  bước 5/7, 768 my-work. Lỗi hiển thị `<br>` ở cột Hạng NTP-02 đã sửa.
- BLOCKED/NOT RUN: không có ca nào bị chặn; test thiết bị thật không thuộc phạm vi demo
  (ghi rõ: chưa kiểm chứng trên thiết bị di động thật, chỉ viewport giả lập 768/1024).

## Điểm còn mở
- 41/46 hợp đồng Insufficient Data (đúng quy tắc, không sinh điểm giả) — cần dữ liệu giao
  dịch đầy đủ mới có hạng; demo chỉ bổ sung nhất quán cho 4 hợp đồng để so sánh 5 scorecard.
- EN chưa dịch nội dung bản ghi giả lập (phạm vi đã ghi ở trên).
- Seed sửa trực tiếp, không chạy lại `tools/gen-seed.py` — coordinator lưu ý khi merge.

## Vòng sửa sau review (11/12/2026 — HSE Reviewer + QA/Red Team + UX Reviewer)

Phạm vi: 56 ID (HSE-001…017, QA-001…015, UX-001…024 — file REVIEW-UX.md thực tế có 24 ID, xử lý cả 24).
Kết quả chạy thật cuối vòng: unit `node tests/test-kpi-rules.js` **212/212 PASS**;
smoke `node tests/smoke.js` **38/38 PASS** (S01–S38), Chromium headless, viewport
1440×900 / 1024×768 / 768×1024. Chi tiết: `tests/TEST-REPORT.md` (bản duy nhất, đã viết lại).

### Bảng xử lý từng ID

| ID | Trạng thái | Cách sửa (nguyên nhân gốc) | Bằng chứng |
|---|---|---|---|
| HSE-001 | FIXED | `issuePTW` chỉ vai EPC cấp; A4/A1 bị chặn kèm lý do Mode 2. Gỡ Stop Work bỏ hard-code `swmsApproved`: bắt buộc chọn SWMS thật thuộc hợp đồng (`swmsCheck`) + xác nhận JSA/START + LOTO; PTW cấp lại ghi `issuedBy: EPC (PTW Coordinator)`, `authorizedBy` A1/A2. Form PTW đổi ngữ nghĩa "Ghi nhận PTW do EPC cấp — A4 kiểm chứng SIMOPS". | Unit R-HSE001; smoke S15 (chọn SWMS + tích JSA/LOTO rồi mới gỡ được) |
| HSE-002 | FIXED | `canStart` viết lại: G3 Đạt/Đạt có điều kiện còn hiệu lực + vòng đời được phép + không incidentHold/Do Not Use; G7 chỉ là thông tin gate đóng hợp đồng. 36/46 hợp đồng canStart=true. Callout Sẵn sàng ghi đúng gate. | Unit R-HSE002, T-20 cập nhật kỳ vọng |
| HSE-003 | FIXED | Operating Eligibility đọc Stop Work đang mở theo hợp đồng/khu vực; khôi phục CC-07 xong SW-014 vẫn dừng → "Tạm dừng có điều kiện" kèm phạm vi + lý do. | Unit R-HSE003; smoke S15/S16 |
| HSE-004 = QA-003 | FIXED | `issuePTW` chặn: thiếu contractId, đình chỉ/đã đóng/Do Not Use/rút quân, SWMS khác hợp đồng/khu vực/hết hạn/chưa duyệt, CC mất hiệu lực + CC suy giảm không biện pháp bù đã xác minh, ERW thiếu (ca đêm Z5/Z1/Z4, mặt nước Z1), expiry rác/quá khứ/>24h, SIMOPS không tương thích chặn TRƯỚC khi cấp (trừ văn bản tách biệt + A4 xác nhận). | Unit R-HSE004; smoke S38 |
| HSE-005 = QA-004 | FIXED | EA kiểm `contractBlock` + gate (G3 hết hiệu lực, G4 Từ chối/Chưa đạt/Chưa áp dụng) + `g4JobCheck` đủ 7 điều kiện bắt đầu từng công việc, trả `checks`. Gói việc mới chỉ "Đang lập kế hoạch"; EA xong không tự thành "Đang thực hiện". `createWorkPlan` kiểm vai + hợp đồng tồn tại. | Unit R-HSE005; smoke S38 |
| HSE-006 | FIXED | CAPA: chỉ EPC đánh dấu hoàn thành; A6/A1 xác minh bằng chứng cấu trúc, không tự xác minh; đóng NCR Major chỉ A1, Minor A6/A1, luôn cần bằng chứng cấu trúc kể cả NCR không CAPA. | Unit R-HSE006; smoke S28 bấm thật |
| HSE-007 = QA-006 | FIXED | Đề xuất Do Not Use: A6/A1 + căn cứ + trigger phân loại; ngoại lệ không trigger chỉ A1 kèm văn bản cấu trúc + ý kiến A1. Quyết: chỉ cấp thẩm quyền hợp đồng/GĐDA, approve cần đề xuất đang chờ + căn cứ + ý kiến A1; reject gỡ cờ; decision rác không ghi bản ghi. | Unit R-HSE007 |
| HSE-008 = QA-012 | FIXED | Scorecard đủ 5 đầu ra độc lập (thêm Capability Assessment từ tiền kiểm). Tách điểm kỳ (giữ dấu vết CC trong kỳ) và điểm hiện tại; khôi phục CC-07: kỳ 62,5 C, hiện tại 92,5 A. CC pct tính thật eff/active, mượn CC pháp nhân ghi rõ nguồn. TRIR/LTIR kèm kỳ lăn 12 tháng, số ca, mẫu số giờ, chất lượng dữ liệu. | Unit R-HSE008; smoke S16 |
| HSE-009 = QA-010 | FIXED | NCR-098 quá hạn 6 ngày nhất quán bảng + chi tiết (tính từ hạn, bỏ `daysOverdue:0` khi tạo mới); chip hiện đồng thời trạng thái gốc "Chờ xác minh" + "Quá hạn" + trách nhiệm Owner xác minh. | Unit R-HSE009 |
| HSE-010 | FIXED | SIMOPS theo ma trận tương thích loại việc: 626 cặp → 162 xung đột, 38 cần phối hợp. Xử lý kịch bản chỉ A4/A2, tác động thật lên PTW (tạm dừng/gia hạn), phương án giữ nguyên cần văn bản tách biệt; trả conflictsBefore/After. | Unit R-HSE010 |
| HSE-011 = QA-015 (phần vai) | FIXED | Switcher thêm A3/A7/A8/SEC/EPC (không thêm A5 — cơ cấu V4-A 12 người không có A5). ERW hai bước: "Đang bổ sung" vẫn tính mở + hạn chế còn hiệu lực; chỉ "Đã bổ sung đủ" sau xác nhận nguồn lực + bằng chứng mới đồng bộ coverage và gỡ hạn chế PTW/EA. | Unit R-HSE011; smoke S36 |
| HSE-012 = QA-014 (phần fatal) | FIXED | `handleFatalIncident`: chỉ A1/A2/A8; nghiêm trọng suy từ dữ liệu (FAT/Nghiêm trọng), bỏ `opts.serious`; idempotent; đặt incidentHold phạm vi liên quan + Stop Work phạm vi, KHÔNG tự đình chỉ toàn bộ/KHÔNG tự Do Not Use; hành động khớp chữ UI. | Unit R-HSE012; smoke S28 |
| HSE-013 = UX-010 (phần adoption) | FIXED | Ngưỡng adoption tính theo cặp (p,e): 52% chỉ khi e≈0; e=11,11% ngưỡng ~63%, tại p=52% A10 105,4% QUÁ TẢI. Cảnh báo + ghi chú hiển thị theo cặp hiện tại. | Unit R-HSE013; smoke S34 |
| HSE-014 = QA-011 | FIXED | Siết phân quyền Rules (xem QA-014); form sự cố/NCR dùng ngày mô phỏng, có contractId/zone/remediationDueDate; export filename theo ngày mô phỏng. | Unit R-QA014; smoke S28 |
| HSE-015 | FIXED | Present bước 6/7 viết lại: 5 đầu ra, kỳ 62,5 vs hiện tại 92,5, 5 hợp đồng có hạng/41 chưa đủ dữ liệu, xu hướng tháng từ dữ liệu thật; bước 7 một nguồn số 90,25h baseline (95,25h là trước công cụ), A10 27,67h·86,5%. | Smoke S16/S22; ảnh step6/step7 |
| HSE-016 | FIXED | Nhãn 4 trạng thái quyết định V1.1 hiện trên UI: DESIGN ACCEPTED (Capability, R1–R14), DEMO PARAMETER (trọng số, ngưỡng, tần suất), PENDING PROJECT APPROVAL (tiêu chí tiền kiểm); VERIFIED REQUIREMENT ghi ở ghi chú tiền kiểm. | Ảnh evaluation/contractors |
| HSE-017 | FIXED | Khôi phục CC: bằng chứng cấu trúc (mã biên bản có số + dấu phân tách, "xxx" bị chặn), B1/B2/B3 chỉ khu vực phụ trách; CC suy giảm có trường cấu trúc + giới hạn 7 ngày + biện pháp bù; tần suất kiểm chứng theo `controlType` khai báo (CC-08 rào chắn sinh mạng 7 ngày). | Unit R-HSE017 |
| QA-001 | FIXED | `incidentDetail`/`ncrDetail` bỏ `return` sớm trước `setTimeout` gắn handler; 4 nút Khắc phục hoạt động thật. | Smoke S28 bấm thật 4 nút |
| QA-002 = UX-001 | FIXED | Present bước 5 gọi `assignTask` đúng chữ ký `{assignee, dueDate, status}`. | Smoke S29 |
| QA-005 | FIXED | Stop Work khác hợp đồng cùng khu vực chặn gỡ/resume (`otherActiveStopWorks` theo khu vực). | Unit R-QA005 |
| QA-007 = UX-009 | FIXED | Chống tràn ngang: min-width 0 cho cột/panel, bảng cuộn trong `.table-wrap`, toolbar/kv gọn ở iPad. | Smoke S30: 6 route × 3 viewport 18/18 vừa khung; ảnh 768/1024 evaluation |
| QA-008 | FIXED | Chuyển quy mô chỉ thay workers/giờ/đào tạo trên state hiện tại, giữ mọi thay đổi phiên; confirm cả hai chiều; chữ panel khớp hành vi. | Smoke S24 (CC-07 đã khôi phục sống sót qua chuyển quy mô) |
| QA-009 | FIXED | Import validation: đủ mảng lõi, bản ghi không null, trùng ID mọi quần thể, snapshot không ở tương lai, role hợp lệ; lỗi giữ nguyên dữ liệu + thông điệp tiếng Việt kèm gợi ý. | Unit R-QA009; smoke S31 |
| QA-013 = UX-007 | FIXED | Present: tạm dừng/resume giữ bước (Esc = tạm dừng), Q&A mặc định ẩn có nút hiện/ẩn, bỏ audit ghi trùng, hai nút reset phân biệt rõ + confirm. | Smoke S25/S37 |
| QA-014 | FIXED | Phòng thủ Rules: `returnToSafeState` kiểm vai + CC tồn tại; reissue/resume idempotent; `assignTask` kiểm vai/người nhận/hạn/trạng thái, không đổi thì không ghi audit; evidence khoảng trắng bị chặn; WorkPlan/EA/CAPA/fatal như trên. | Unit R-QA014 |
| UX-002 | FIXED | Bảng điều hành 30 giây đưa lên đầu trang; cảnh báo + simulator + giao việc + phân công gập trong details, không xóa nội dung. | Ảnh 1440/1024/768 my-work; smoke S22 |
| UX-003 | FIXED | Thẻ KPI là link drill-down (hover/focus/"Xem →"). | Smoke S33 |
| UX-004 | FIXED | A10 một nguồn số 27,67h·86,5% mọi nơi; B3 đúng Z1+Z5; pháp nhân theo khu vực ghi rõ một pháp nhân ở nhiều khu vực, không cộng thành tổng dự án. | Smoke S22; ảnh my-work |
| UX-005 | FIXED | Viết lại chữ nội bộ lộ mặt người dùng (fixture/seed/state/file 12/isVerifDone/mã lỗi thô) thành ngôn ngữ nghiệp vụ ở mọi màn hình chính + Present. | Grep render text; ảnh các route |
| UX-006 | FIXED | EN mở rộng thân trang chính + chrome Present (lớp dịch cụm từ sau render); bản ghi giả lập giữ tiếng Việt và ghi rõ ở thanh trên cùng. | Smoke S09/S27 |
| UX-008 | FIXED | Present nav dính đáy, bước 7 simulator lên đầu, cơ cấu/bảng gập, nhãn "Nói gì (~20–30 giây)" khớp lời thoại. | Ảnh step5/step7 |
| UX-010 | FIXED | Simulator validation/clamp mọi tham số + `inputErrors` tiếng Việt; năng lực 0 hiện "Không có năng lực", không null%/NaN. | Unit R-HSE013; smoke S34 |
| UX-011 | FIXED | Modal: lỗi inline giữ nguyên dữ liệu đã nhập, trường bắt buộc đánh dấu *, khách xem bị chặn ngay ở nút mở form. | Smoke S32/S36 |
| UX-012 | FIXED | Lọc: đếm "Hiển thị x/y", dấu hiệu đang lọc, nút xóa bộ lọc, trạng thái trống, sắp xếp cột bằng click tiêu đề. | Smoke S35 |
| UX-013 | FIXED | Sơ đồ khu vực: màu tính từ Stop Work/CC/ERW/PTW quá hạn/CC suy giảm + chú giải; Z5 ghi rõ không có CC đăng ký; Z3 phân biệt Stop Work chính thức vs dừng theo phạm vi CC-10; coverage ghi "x sơ cứu viên, yêu cầu tối thiểu y". | Ảnh my-work |
| UX-014 | FIXED | Câu 5 nêu đích danh 3 việc gấp đầu; câu 2 phân biệt điểm kỳ thấp nhất EPC-03 vs rủi ro vận hành EPC-02; câu 6 nói rõ sát trần 94%; lịch tách "Đã qua hạn/Sắp tới". | Ảnh my-work |
| UX-015 | FIXED | Touch target ≥44px ở ≤1024 (nút/nav/input/chấm Present); topbar gọn ở iPad. | Ảnh 768/1024; smoke S30 |
| UX-016 | FIXED | Giao nhiệm vụ: phản hồi tại panel, không đổi không ghi audit, hạn quá khứ bị chặn. | Unit R-QA014; smoke S29 |
| UX-017 | FIXED | Confirm trước gỡ Stop Work/khôi phục CC/quyết Do Not Use/reset; lỗi nghiệp vụ tiếng Việt, không mã kỹ thuật; import lỗi tiếng Việt. | Smoke S28/S31 |
| UX-018 | FIXED | Số vi-VN nhất quán (`fmtVi`: 62,5 · 0,25 · 4.800.000), KPI có %, LTIR 4 chữ số thập phân, ngày dd/mm/yyyy. | Unit R-UX018; smoke S08 |
| UX-019 | FIXED | Bỏ nút Present trùng; badge nav có title giải thích; Export/Import/Reset/vai trò có tooltip. | Ảnh my-work |
| UX-020 | FIXED | Mở Passport thì danh sách 45 nhà thầu gập trong details. | Ảnh contractors |
| UX-021 | FIXED | "Created by Nguyễn Bá Thắng" ở footer + dòng nav dính đáy mọi bước Present. | Smoke S12; ảnh step5/step7 |
| UX-022 | FIXED | Bước 4 nút phát hiện cuối disabled + tooltip; nút chạy lại có tooltip/disabled khi chưa mở. | Smoke S14 |
| UX-023 | FIXED | Nhãn vai tiếng Việt (không lộ slug); đổi vai có toast phản hồi quyền chính. | Ảnh topbar |
| UX-024 | FIXED | Badge nav trung tính mặc định, đỏ chỉ khi có cảnh báo thật (Stop Work/CC mất hiệu lực) kèm title. | Ảnh my-work/evaluation |

Không ID nào BLOCKED. Giới hạn còn lại duy nhất: chưa kiểm chứng trên iPad thật
(chỉ viewport giả lập 1024×768 / 768×1024) — ghi NOT RUN trong TEST-REPORT.

### Quyết định kỹ thuật của vòng sửa

- Mode 2: EPC cấp PTW, A4 kiểm chứng hệ thống/SIMOPS, A1/A2 ủy quyền gỡ Stop Work;
  vai EPC mô phỏng được thêm vào switcher để diễn đúng luồng.
- Bằng chứng cấu trúc (`evidenceOk`): mã biên bản/văn bản có số + dấu `- _ /`, tối thiểu
  5 ký tự — chặn "xxx"/"x"/khoảng trắng mà không bịa quy định pháp lý.
- SIMOPS: ma trận tương thích loại việc; PTW đã tạm dừng (SIMOPS) loại khỏi xung đột;
  PTW quá hạn còn mở thì cửa sổ hiệu lực kéo tới thời điểm mô phỏng khi xét đồng thời.
- ERW hai bước và hạn chế theo loại việc/ca (ca đêm, mặt nước) thay vì chặn toàn khu vực.
- Scorecard điểm kỳ vs hiện tại; Capability Assessment là đầu ra thứ 5 độc lập.
- Fatal incident: incidentHold phạm vi liên quan, không tự đình chỉ toàn bộ/Do Not Use —
  quyết định chế tài thuộc A1/cấp thẩm quyền sau đánh giá.
- EN: nội dung màn hình chính + Present tiếng Anh; bản ghi giả lập giữ tiếng Việt, ghi rõ.
- Import snapshot tương lai bị từ chối để không làm sai mọi tính toán quá hạn.
- Chuyển quy mô chỉ thay quần thể lao động, giữ giao dịch phiên.

### Kỳ vọng test đã cập nhật (nghiệp vụ đổi, không hạ chuẩn)

- Unit section d/e/T-03…T-20: lift-flow thêm SWMS thật + JSA/LOTO (HSE-001); EA truyền
  SWMS + 7 điều kiện G4 (HSE-005); Do Not Use qua đường ngoại lệ A1 (HSE-007);
  issuePTW vai EPC (HSE-001/004); CAPA EPC→A6→A1 (HSE-006); canStart EPC-02 false→true (HSE-002).
- Smoke S08/S12/S16/S24: số vi-VN (UX-018); S09/S27: EN thân trang (UX-006);
  S15: chọn SWMS + tích JSA/LOTO (HSE-001); S22: bảng 30 giây + một nguồn A10 (UX-002/004);
  S24: giữ thay đổi phiên (QA-008); S25: Q&A mặc định ẩn (UX-007).
- Thêm mới: unit section (R) hồi quy 80 checks; smoke S28–S38 (bấm thật 4 nút Khắc phục,
  giao việc Present, tràn ngang 18 tổ hợp, import hỏng, modal giữ dữ liệu, drill-down,
  simulator rác, lọc trống, khách xem, Esc/resume, PTW/EA đình chỉ).

### Đính chính tuyên bố cũ sai

Các tuyên bố trước vòng sửa không còn đúng: 4 nút Khắc phục từng chết (QA-001);
nút giao việc Present từng luôn bị chặn (QA-002); Present chưa có tạm dừng/resume (QA-013);
phạm vi Stop Work từng không chặn theo khu vực (QA-005); A10 từng có hai số 17,5h/27,67h
(UX-004); SIMOPS từng đếm 626 cặp (HSE-010); scorecard từng thiếu đầu ra thứ 5 (HSE-008);
`canStart` từng đòi G7 (HSE-002); TEST-REPORT cũ tự mâu thuẫn 68/21 vs 130/27 — đã viết lại.
