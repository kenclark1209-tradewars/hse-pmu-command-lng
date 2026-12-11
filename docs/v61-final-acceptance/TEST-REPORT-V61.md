# TEST REPORT — V6.1 REAL INPUT WORKFLOW & UX COMPLETION

Ngày chạy: 11/12/2026 · Baseline main `f85dea98` · Bản làm việc `v61/repo/` (không push/merge/deploy)

## Kết quả tổng

| Bộ test | Lệnh | Expected | Actual | Verdict |
|---|---|---|---|---|
| Logic workspace (mới) | `node tests/test-workspace-v61.js` | 42 checks | 42/42 PASS | PASS |
| Hồi quy KPI/Rules | `node tests/test-kpi-rules.js` | 212 checks | PASS 212 / FAIL 0 | PASS |
| E2E Chromium xuyên suốt (mới) | `V61_SHOTS=../shots-builder node tests/e2e-workspace-v61.js` | 29 checks E01–E29 | 29/29 PASS | PASS |
| Smoke CCC (cập nhật V6.1) | `node tests/smoke.js` | 39 checks | PASS 39 / FAIL 0 / BLOCKED 0 | PASS |
| App chính | `python3 source/build.py && node source/test_app.js` | build + toàn bộ assertion | build OK (index.html 4.923.022 byte), test_app exit 0 | PASS |

## E2E xuyên suốt (nhà thầu ID ngẫu nhiên, headless Chromium CDP)

Trống → thiết lập dự án → đăng ký nhà thầu (form) → gói thầu → hợp đồng sinh 127 yêu cầu/14 nhóm →
Register chặn readiness G3 kèm lý do khóa cứng → nộp hồ sơ (Đã nộp ≠ đạt) → Đạt nhưng hết hạn bị chặn lại →
bổ sung phiên bản mới Đạt còn hạn → import CSV preview lỗi/trùng chưa ghi → commit chỉ dòng hợp lệ →
tiền kiểm Đạt + bổ sung hết blocker G3 → xác nhận readiness qua UI → G4 chặn thiếu SWMS → bổ sung →
cho phép bắt đầu việc → vận hành (lao động/giờ công 5.000/TRIR/NCR/CAPA/PTW ghi nhận EPC) →
báo cáo CSV/XLS 8 loại → backup → reset trống → restore nguyên vẹn →
legacy `ccc-demo-v1`: banner hỏi, không tự xóa, workspace giữ dữ liệu thật →
Present fixture 45 nhà thầu → thoát Present workspace nguyên vẹn →
đính kèm IndexedDB vào backup base64 (`SEVMTE8=`) → đọc `.xlsx` thật (DecompressionStream+XML) →
UI xác nhận ánh xạ cột thủ công → ảnh CCC 1440/768/1024/390 →
trang chủ hero → Phạm vi hệ thống (9 thẻ) → Việc của bạn hôm nay (desktop + mobile).

## Ảnh kiểm chứng (`shots-builder/`)

- `main-1440-home.png`, `main-390-home.png` — thứ tự trang chủ theo chỉ đạo 16:38 (đã xem trực quan).
- `ccc-1440-ws-home-empty.png` (đã xem trực quan; sửa 3 lỗi lộ ra: khóa i18n VI, chữ callout dark theme, nhãn Reset),
  `ccc-1440-passport.png`, `ccc-1440-register-blocked.png`, `ccc-1440-ops.png`, `ccc-1440-reports.png`,
  `ccc-768-register.png`, `ccc-1024-register.png`, `ccc-390-ws-home.png`.

## Lỗi phát hiện & đã sửa trong quá trình test

1. Ternary thiếu ngoặc trong chuỗi HTML `renderMyWork` làm view chỉ còn ghi chú V4-A (smoke S03/S09).
2. Banner legacy thiếu ở màn Register/Vận hành → đưa vào `head()` mọi màn workspace (E22).
3. `putAttachment` thiếu id → store tự sinh id (E27).
4. Khóa i18n nav workspace hiện thô ở VI → bổ sung từ điển VI; callout vàng tàng hình dark theme; nhãn Reset theo chế độ.
5. Zone panel workspace còn thẻ Z1–Z5 giả định → thẻ theo khu vực người dùng thiết lập.
6. PTW UI tự đặt `swmsApproved:true` → checkbox bằng chứng EPC, mặc định không tick.

## NOT RUN / giới hạn còn lại (trung thực)

- NOT RUN: kiểm chứng trên iPad/iPhone thật; mở file `.xls` xuất ra bằng Microsoft Excel thật
  (chỉ kiểm chứng cấu trúc SpreadsheetML + mở bằng parser); dung lượng IndexedDB lớn/đính kèm file >10MB.
- EN: nav + nhãn chính workspace đã dịch; thân các màn workspace (ws-views) chủ yếu tiếng Việt.
- Tìm kiếm toàn cục app chính tìm nội dung qua metadata/summary/checklist đã nạp, chưa nạp toàn văn 59 tài liệu.
- Favorite nhà thầu/hợp đồng nằm trong CCC workspace; app chính favorite tài liệu/quy trình/biểu mẫu/risk.
- Trạng thái hồ sơ dùng nhãn "Đang xem xét" (spec reviewer: "Đang kiểm tra" — tương đương);
  chưa có trạng thái hồ sơ "Đạt có điều kiện" riêng (điều kiện áp ở cấp readiness G3 theo spec khóa cứng).
- Master-detail/progressive disclosure app chính dựa cấu trúc details hiện có + sidebar ngữ cảnh;
  chưa chụp ảnh kiểm chứng riêng từng màn Critical Risk/pháp lý/RACI.
- `Store.ready()` IndexedDB bất đồng bộ: thao tác trong ~100ms đầu sau load có thể bị render lại khi dữ liệu nạp xong.

## Vòng sửa cuối theo QA độc lập (11/12/2026)

| Bộ test | Lệnh | Actual | Verdict |
|---|---|---|---|
| QA độc lập core | `node qa/qa-core-v61.js` | **45/45 PASS, 0 FAIL** (trước: 34/45, FAIL Q29–Q37/Q39/Q43) | PASS |
| QA độc lập browser | `node qa/qa-browser-v61.js` | **21/22 PASS**, FAIL duy nhất B22 tài nguyên ngoài app chính (Google Fonts/ảnh hero, ERR_TUNNEL_CONNECTION_FAILED — F10 ghi nhận) | PASS trừ B22 |
| Logic workspace + hồi quy F1–F5 | `node tests/test-workspace-v61.js` | **63/63 PASS** (50 cũ + 13 check nhóm g: tắt khóa cứng/LAW, tắt thiếu lý do/người xác nhận, tiêm tắt vẫn chặn, status tự phong, lifecycle tiêm, ngày 2026-02-31, accept trần/không expiry, giờ âm core+import, backup thiếu checksum/sửa đính kèm/thiếu mảng, NCR đã đóng) | PASS |
| Hồi quy KPI/Rules | `node tests/test-kpi-rules.js` | **212/212 PASS** | PASS |
| Smoke CCC | `node tests/smoke.js` | **39/39 PASS** | PASS |
| E2E Chromium | `node tests/e2e-workspace-v61.js` | **32/32 PASS** (E09/E10 đi qua Bắt đầu xem xét → Đạt theo F4) | PASS |
| App chính | `python3 source/build.py && node source/test_app.js` | build OK index.html 4.977.148 byte, test_app exit 0, content.json không đổi | PASS |
| Header CCC N1 (probe CDP) | `node probe-header-v61.js` | 1440: tiêu đề trọn 518px, badge x=621 không overlap, header 81px; 768: logo 44×53, vai trò 175px trọn chữ; 390: logo 40×48, vai trò 172px; không tràn ngang 4 khổ. Ảnh `shots-fix-final/` | PASS |

Giới hạn còn lại: B22/F10 tài nguyên ngoài app chính (offline mất font/ảnh hero — ghi nhận);
backup cũ không checksum/checksum kiểu cũ bị từ chối rõ ràng, cần tạo backup mới từ dữ liệu gốc;
iPad/iPhone/Safari thật + Excel thật vẫn NOT RUN như trước.

## Vòng sửa 2 theo nghiệm thu lại QA (11/12/2026 — R06/R07)

| Bộ test | Lệnh | Actual | Verdict |
|---|---|---|---|
| QA độc lập core | `node qa/qa-core-v61.js` | **45/45 PASS, 0 FAIL** | PASS |
| QA biến thể nghiệm thu lại | `node qa/qa-rerun-v61.js` | **20/20 PASS, 0 FAIL** (R06 Import state thô + R07 backup xoá/phân loại lại khóa cứng đều PASS) | PASS |
| QA độc lập browser | `node qa/qa-browser-v61.js` | **21/22 PASS**, FAIL duy nhất B22 tài nguyên ngoài app chính (6 lỗi ERR_TUNNEL_CONNECTION_FAILED — F10 ghi nhận) | PASS trừ B22 |
| Logic workspace + hồi quy R06/R07 | `node tests/test-workspace-v61.js` | **75/75 PASS** (63 cũ + 12 check nhóm h: R06 import thô, gaps/tasks không giấu khóa cứng, R07 xoá + phân loại lại, idempotent, xoá sạch yêu cầu + tự phong mọi trạng thái, hồ sơ Đạt chế tác, giữ tuỳ chỉnh hợp lệ, không hạ oan Đủ/Đang thi công, đạt có điều kiện hợp lệ vs chế tác, tiêm state trực tiếp, import thiếu mảng lõi) | PASS |
| Hồi quy KPI/Rules | `node tests/test-kpi-rules.js` | **212/212 PASS** | PASS |
| Smoke CCC | `node tests/smoke.js` | **39/39 PASS** | PASS |
| E2E Chromium | `node tests/e2e-workspace-v61.js` | **32/32 PASS** | PASS |
| App chính | `python3 source/build.py && node source/test_app.js` | build OK index.html 4.977.148 byte, md5 `5fcf96c00aa6d885e32d67403dbbca0f` không đổi, test_app 40 PASS exit 0, content.json không đổi | PASS |

Giới hạn còn lại: B22/F10 tài nguyên ngoài app chính (offline mất font/ảnh hero — ghi nhận);
checksum backup là FNV/djb2 không khoá (chống hỏng/sửa ngây thơ) — lớp chống chế tác là
chuẩn hoá catalogue/gate khi nạp, không phải chữ ký số; hồ sơ "Đạt" chế tác đầy đủ
người kiểm tra + hạn hiệu lực trong file nạp vẫn là dữ liệu đầu vào được tin như hồ sơ
nhập tay (hệ thống không có nguồn đối chiếu ngoài thiết bị); iPad/iPhone/Safari thật +
Excel thật vẫn NOT RUN như trước. Không merge/deploy/git trong vòng này.

## Vòng sửa 3 theo nghiệm thu cuối QA (11/12/2026 — H1/H2)

| Bộ test | Lệnh | Actual | Verdict |
|---|---|---|---|
| QA độc lập core | `node qa/qa-core-v61.js` | **45/45 PASS, 0 FAIL** | PASS |
| QA biến thể nghiệm thu lại | `node qa/qa-rerun-v61.js` | **20/20 PASS, 0 FAIL** | PASS |
| QA final biến thể mới | `node qa/qa-final-v61.js` | **23/23 PASS, 0 FAIL** (trước: 10/23, 12 ca H1 + 1 ca H2) | PASS |
| QA độc lập browser | `node qa/qa-browser-v61.js` | **21/22 PASS**, FAIL duy nhất B22 tài nguyên ngoài app chính (6 lỗi ERR_TUNNEL_CONNECTION_FAILED — F10 ghi nhận MINOR) | PASS trừ B22 |
| Logic workspace + hồi quy H1/H2 | `node tests/test-workspace-v61.js` | **86/86 PASS** (75 cũ + 11 check nhóm i: KPI eligibility hợp đồng mới/tiêm stage/tiền kiểm chưa G3/đạt có điều kiện/Đủ thật/hai hợp đồng/Stop Work/fixture Present; whitelist tiền kiểm backup/API/tiêm/hết hiệu lực/không hạ oan) | PASS |
| Hồi quy KPI/Rules | `node tests/test-kpi-rules.js` | **212/212 PASS** | PASS |
| Smoke CCC | `node tests/smoke.js` | **39/39 PASS** | PASS |
| E2E Chromium | `node tests/e2e-workspace-v61.js` | **32/32 PASS** | PASS |
| App chính | `python3 source/build.py && node source/test_app.js` | build OK index.html 4.977.148 byte, md5 `5fcf96c00aa6d885e32d67403dbbca0f` không đổi, test_app 40 PASS exit 0, content.json không đổi | PASS |

Giới hạn còn lại: B22/F10 tài nguyên ngoài app chính (offline mất font/ảnh hero — ghi nhận
MINOR); Operating Eligibility "Được phép làm việc" là tư cách cấp hợp đồng theo Stage-Gate
G3 — bắt đầu từng công việc vẫn cần đủ điều kiện G4 + Execution Authorization (ghi rõ trong
reason); iPad/iPhone/Safari thật + Excel thật vẫn NOT RUN như trước. Không merge/deploy/git
trong vòng này.

## Vòng sửa 4 theo nghiệm thu cuối vòng sửa 3 QA (11/12/2026 — I1/I2/I3)

| Bộ test | Lệnh | Actual | Verdict |
|---|---|---|---|
| QA độc lập core | `node qa/qa-core-v61.js` | **45/45 PASS, 0 FAIL** | PASS |
| QA biến thể nghiệm thu lại | `node qa/qa-rerun-v61.js` | **20/20 PASS, 0 FAIL** | PASS |
| QA final biến thể | `node qa/qa-final-v61.js` | **23/23 PASS, 0 FAIL** | PASS |
| QA round3 biến thể I1/I2/I3 | `node qa/qa-round3-v61.js` | **20/20 PASS, 0 FAIL** (trước: 15/20, FAIL T06/T07/T09/T16/T19) | PASS |
| QA độc lập browser | `node qa/qa-browser-v61.js` | **21/22 PASS**, FAIL duy nhất B22 tài nguyên ngoài app chính (6 lỗi ERR_TUNNEL_CONNECTION_FAILED — ghi nhận MINOR như cũ) | PASS trừ B22 |
| Logic workspace + hồi quy I1/I2/I3 | `node tests/test-workspace-v61.js` | **91/91 PASS** (86 cũ + 5 check nhóm j: 4 trạng thái Stop Work × mọi bề mặt, CC/induction/FAT/incidentHold/đình chỉ/hạng D, API/chuẩn hoá Stop Work, điểm tiền kiểm 999/-5/abc, không hạ oan) | PASS |
| Hồi quy KPI/Rules | `node tests/test-kpi-rules.js` | **212/212 PASS** (2 kỳ vọng canStart cập nhật theo I1: EPC-02 canStart=false do SW-014 đang mở, tổng canStart fixture 24/46) | PASS |
| Smoke CCC | `node tests/smoke.js` | **39/39 PASS** | PASS |
| E2E Chromium | `node tests/e2e-workspace-v61.js` | **32/32 PASS** | PASS |
| App chính | `python3 source/build.py && node source/test_app.js` | build OK index.html 4.977.148 byte, md5 `5fcf96c00aa6d885e32d67403dbbca0f` không đổi, test_app 40 PASS exit 0, content.json không đổi | PASS |

Giới hạn còn lại: B22/F10 tài nguyên ngoài app chính (offline mất font/ảnh hero — ghi nhận
MINOR); Operating Eligibility "Được phép làm việc" là tư cách cấp hợp đồng theo Stage-Gate
G3 + không hạ cấp vận hành — bắt đầu từng công việc vẫn cần đủ điều kiện G4 + Execution
Authorization (ghi rõ trong reason); iPad/iPhone/Safari thật + Excel thật vẫn NOT RUN như
trước. Không merge/deploy/git trong vòng này.

## Vòng sửa 5 theo nghiệm thu cuối vòng sửa 4 QA (11/12/2026 — J1/J2, U09/U16/U11)

| Bộ test | Lệnh | Actual | Verdict |
|---|---|---|---|
| QA độc lập core | `node qa/qa-core-v61.js` | **45/45 PASS, 0 FAIL** | PASS |
| QA biến thể nghiệm thu lại | `node qa/qa-rerun-v61.js` | **20/20 PASS, 0 FAIL** | PASS |
| QA final biến thể | `node qa/qa-final-v61.js` | **23/23 PASS, 0 FAIL** | PASS |
| QA round3 biến thể I1/I2/I3 | `node qa/qa-round3-v61.js` | **20/20 PASS, 0 FAIL** | PASS |
| QA round4 biến thể J1/J2 | `node qa/qa-round4-v61.js` | **21/21 PASS, 0 FAIL** (trước: 15/21, FAIL U06/U08/U09/U11/U16/U21) | PASS |
| QA độc lập browser | `node qa/qa-browser-v61.js` | **21/22 PASS**, FAIL duy nhất B22 tài nguyên ngoài app chính (6 lỗi ERR_TUNNEL_CONNECTION_FAILED — ghi nhận MINOR như cũ) | PASS trừ B22 |
| Logic workspace + hồi quy J1/J2 | `node tests/test-workspace-v61.js` | **95/95 PASS** (91 cũ + 4 check nhóm k: J1 induction UI/fail-closed/reason, J2 5 trạng thái CC + biến thể mọi bề mặt, U09 FAT biến thể, U16 head/readiness + U11 Tạm đình chỉ) | PASS |
| Hồi quy KPI/Rules | `node tests/test-kpi-rules.js` | **212/212 PASS** | PASS |
| Smoke CCC | `node tests/smoke.js` | **39/39 PASS** | PASS |
| E2E Chromium | `node tests/e2e-workspace-v61.js` | **32/32 PASS** | PASS |
| App chính | `python3 source/build.py && node source/test_app.js` | build OK index.html 4.977.148 byte, md5 `5fcf96c00aa6d885e32d67403dbbca0f` không đổi, test_app 40 PASS exit 0, content.json không đổi (md5 `ebbc03407df491a2293fe54402b65197`) | PASS |

Giới hạn còn lại: B22/F10 tài nguyên ngoài app chính (offline mất font/ảnh hero — ghi nhận
MINOR); CC "Hết hiệu lực" là trạng thái cuối (T-15) nên chặn việc cho tới khi đăng ký CC
thay thế và cập nhật bản ghi — không tự hết chặn; tiêu đề sự cố ghi "tử vong" được nhận
diện FAT fail-closed kể cả khi chưa chọn loại (người dùng ghi nhầm phải sửa tiêu đề/loại);
iPad/iPhone/Safari thật + Excel thật vẫn NOT RUN như trước. Không merge/deploy/git trong
vòng này.

## Vòng sửa 6 theo nghiệm thu cuối vòng sửa 5 QA (11/12/2026 — K1/K2)

| Bộ test | Lệnh | Actual | Verdict |
|---|---|---|---|
| QA độc lập core | `node qa/qa-core-v61.js` | **45/45 PASS, 0 FAIL** | PASS |
| QA biến thể nghiệm thu lại | `node qa/qa-rerun-v61.js` | **20/20 PASS, 0 FAIL** | PASS |
| QA final biến thể | `node qa/qa-final-v61.js` | **23/23 PASS, 0 FAIL** | PASS |
| QA round3 biến thể I1/I2/I3 | `node qa/qa-round3-v61.js` | **20/20 PASS, 0 FAIL** | PASS |
| QA round4 biến thể J1/J2 | `node qa/qa-round4-v61.js` | **21/21 PASS, 0 FAIL** | PASS |
| QA round5 biến thể K1/K2 | `node qa/qa-round5-v61.js` | **20/20 PASS, 0 FAIL** (trước: 12/20, FAIL V03/V05/V06/V07/V09/V11/V12/V14) | PASS |
| QA độc lập browser | `node qa/qa-browser-v61.js` | **21/22 PASS**, FAIL duy nhất B22 tài nguyên ngoài app chính (5 lỗi ERR_TUNNEL_CONNECTION_FAILED — ghi nhận MINOR như cũ) | PASS trừ B22 |
| Logic workspace + hồi quy K1/K2 | `node tests/test-workspace-v61.js` | **99/99 PASS** (95 cũ + 4 check nhóm l: K1 lao động sửa/ghi lại/import/rút quân/xoá audit; K1 CC thay thế/marker chế tác; K2 ngày tương lai/hỏng mọi đường; MINOR CC đồng nghĩa/FAT/lifecycle) | PASS |
| Hồi quy KPI/Rules | `node tests/test-kpi-rules.js` | **212/212 PASS** | PASS |
| Smoke CCC | `node tests/smoke.js` | **39/39 PASS** | PASS |
| E2E Chromium | `node tests/e2e-workspace-v61.js` | **32/32 PASS** | PASS |
| App chính | `python3 source/build.py && node source/test_app.js` | build OK index.html 4.977.148 byte, md5 `5fcf96c00aa6d885e32d67403dbbca0f` không đổi, test_app 40 PASS exit 0, content.json không đổi (md5 `ebbc03407df491a2293fe54402b65197`) | PASS |

Giới hạn còn lại: B22/F10 tài nguyên ngoài app chính (offline mất font/ảnh hero — ghi nhận
MINOR); CC thay thế chỉ gỡ chặn CC cũ cùng hợp đồng + khu vực khi đăng ký CC Có hiệu lực mới
(CC cũ giữ trạng thái + lịch sử đã thay thế; CC Hết hiệu lực không kích hoạt lại bản ghi cũ);
ngày induction tương lai được ghi nhận là ngày dự kiến nhưng chưa tính đã induction cho tới
ngày đó và khi cập nhật xác nhận; sửa/xoá bản ghi vận hành chỉ mở cho lao động/CC, sự cố/
Stop Work giữ dấu vết qua workflow riêng; iPad/iPhone/Safari thật + Excel thật vẫn NOT RUN
như trước. Không merge/deploy/git trong vòng này.
