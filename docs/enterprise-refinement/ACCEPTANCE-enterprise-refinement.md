# ACCEPTANCE — Nghiệm thu độc lập Enterprise Refinement HSE PMU Command LNG

**Vai trò:** Independent QA/Red Team + UX Reviewer + HSE Reviewer · **Ngày:** 11/12/2026 (đêm)
**Baseline:** main `c1f99bca` live (theo lệnh); bản làm việc kiểm chứng `repo/` HEAD local `15ac1fa` + thay đổi chưa commit. **Không merge/deploy, không sửa code sản phẩm trong vòng này.**
**Giới hạn:** Mockup Owner **chưa có** → không chấm bám mockup, chỉ chấm theo nhận diện live (navy `#081622`, amber `#f4b63a`, Manrope/Space Grotesk, logo chủ sở hữu, chuỗi LNG) và chuẩn enterprise console. Thiết bị thật (iPad/iPhone/Excel thật, chatbot production) **NOT RUN**. Vai trò là mô phỏng single-user, không phải phân quyền backend thật.

## Verdict: CONDITIONAL PASS — 75,5/100

Ba lỗi Critical của audit (E01 EPC tự kết luận hồ sơ, E02 guard mặc định mở, E03 hai hệ Gate) **đã sửa và kiểm chứng độc lập đạt fail-closed**. Sơ đồ tổ chức PA1/PA2, Authority Matrix, Việc của tôi theo vai và kỷ luật màu KPI đạt chuẩn trình diễn. Chưa PASS trọn vì còn lỗi High: tên vai CCC lệch sơ đồ (E05), IA hai lớp/3 dashboard (E07), 6 màn hình vận hành thiếu (E08/E09/E11), vai nhà thầu gộp (E10), `/api/chat` chưa xác thực (E13), và 2 phát hiện red-team mới (B-khu vực xoá CC khác khu vực; EPC tự khai hạn kiểm định khi tạo thiết bị). Điều kiện kèm theo ở mục 7.

---

## 1. Test chạy lại độc lập (số thật, 11/12 đêm)

| Bộ test | Lệnh | Kết quả | Exit |
|---|---|---|---|
| App chính | `node source/test_app.js` | **40 PASS / 0 FAIL** | 0 |
| Thẩm quyền CCC | `node apps/contractor-command-center/tests/test-authority-v61.js` | **35/35 PASS** | 0 |
| Huy động | `node …/test-mobilization-v61.js` | **41/41 PASS** | 0 |
| Workspace | `node …/test-workspace-v61.js` | **99/99 PASS** | 0 |
| KPI/rules | `node …/test-kpi-rules.js` | **212/212 PASS** | 0 |
| Smoke (Chromium) | `node …/smoke.js` | **39 PASS / 0 FAIL / 0 BLOCKED** | 0 |
| E2E workspace | `node …/e2e-workspace-v61.js` | **32/32 PASS** | 0 |

Tổng 498 kiểm tra tự động PASS, 0 FAIL. Smoke/E2E xác nhận: Present 7 bước + DEMO, Reset Demo, VI/EN toggle, Export/Import, backup/restore, không tràn ngang 18/18 tổ hợp route×khổ, 0 JS exception.

## 2. Tấn công thẩm quyền tự viết (node, 35 ca — ngoài bộ test sẵn có)

Catalogue đo trực tiếp: **127 mục**; phân bổ gate G0:1 G1:15 G2:15 G3:76 G4:9 G5:9 **G6:2 G7:0**. EPC là checker của **0/127** mục; SEC checker 20 mục an ninh đích danh; A10 checker đúng 7 mục hành chính chỉ định; **22 mục** cần `externalConfirmationRef` (IPMT/HR/Finance/TVĐL); 2 mục checker rỗng (DR-05-01, DR-14-04) chỉ A1/A2 leo thang kết luận được.

| # | Tấn công | Kết quả |
|---|---|---|
| 1 | EPC tự accept hồ sơ mình DR-10-01 ("EPC phê duyệt Mode 2") | **Chặn** `ROLE_NOT_AUTHORIZED`, hồ sơ giữ "Đã nộp" |
| 2 | EPC tắt requirement mềm | **Chặn** (chỉ A1/A2/A6) |
| 3 | EPC xoá CC | **Chặn** (chỉ A1/A2/A4/B) |
| 4 | EPC sửa lao động tự xác nhận induction | **Chặn** (A9 xác nhận) |
| 5 | EPC đổi trạng thái CC → Có hiệu lực | **Chặn** |
| 6 | EPC tạo PTW khi G4 chưa đạt | **Chặn** kèm blocker |
| 7 | EPC tạo Stop Work "Đã gỡ" / CAPA "Đã đóng" | **Chặn** cả hai |
| 8 | A10 accept HSSE Plan (chuyên môn A6) + ghi checklist | **Chặn** cả hai |
| 9 | SEC accept hồ sơ đào tạo (ngoài an ninh) | **Chặn** |
| 10 | SEC nộp rồi tự accept mục an ninh/HR của mình | **Chặn** `SUBMITTER_CHECKER_SAME` |
| 11 | SEC tạo lao động / tạo NCR | **Chặn** |
| 12 | A6 accept mục IPMT thiếu `externalConfirmationRef` | **Chặn** `EXTERNAL_CONFIRMATION_REQUIRED` |
| 13 | A1 ghi-thay A6 accept mục IPMT vẫn thiếu mã văn bản | **Chặn** như trên (ghi-thay không lách được) |
| 14 | A1 accept mục IPMT kèm mã văn bản | Được (đúng thiết kế) |
| 15 | GUEST: tạo nhà thầu/nộp hồ sơ/tạo sự cố/tắt requirement/import/reset workspace | **Chặn 6/6**, dữ liệu nguyên |
| 16 | A1 ghi-thay A6 accept | Được **nhưng có audit** `actor-on-behalf` (actor=A1, onBehalfOf=A6) + `document-accept` actor=A1 |
| 17 | Yêu cầu tự thêm khai `checkerRoles=[EPC,A10,GUEST]` rồi EPC/A10 accept | Checker bị lọc cứng về A6/A1/A2; **EPC/A10 đều bị chặn** |
| 18 | SEC gỡ Stop Work | **Chặn** |

**Phát hiện red-team mới (chưa có trong audit):**

- **QA-N1 (High): B3 (khu Biển Z1) xoá được CC của khu Z2** — `deleteOperational`/`updateOperational` CC không kiểm tra khu vực của B1/B2/B3, trong khi `rules.restoreCriticalControl` có chặn khôi phục CC ngoài khu vực. Xoá là thao tác phá huỷ nhất mà lại lỏng hơn khôi phục. Cần scope khu vực cho B ở xoá/sửa CC (và cân nhắc lao động/thiết bị).
- **QA-N2 (High): EPC tạo thiết bị tự khai `inspectionExpiry` tương lai được** (`addOperational equipment` ok=true) — đường sửa hạn bị chặn (B xác minh) nhưng đường tạo thì không; bản ghi thiết bị có thể tự đủ điều kiện kiểm định mà chưa qua B. Tương tự mức nhẹ hơn: EPC tạo trainingRecord trạng thái "Đạt", khai giờ công 99.999 (mẫu số TRIR), đăng ký đính kèm với docId không tồn tại (SHA chỉ kiểm định dạng ở tầng API).
- **QA-N3 (Medium): A1 nộp hồ sơ rồi ghi-thay A6 tự accept được** (ca 16) — phân tách nộp/kết luận bị vòng qua ở vai A1; có audit ghi-thay nên truy vết được, nhưng AUD-E12 đề xuất bỏ ngoại lệ A1 thì chưa bỏ, mới chỉ ghi vết. Chấp nhận được cho mô phỏng single-user nếu ghi rõ; không đạt nếu coi là phân tách trách nhiệm thật.

## 3. Visual After — 6 khổ × 3 màn + bổ sung

Chụp mới bằng CDP Chromium headless, lưu `shots-after/` tên không tiền tố: `dashboard-{1920,1440,1280,1180,820,390}.png`, `orgchart-{…}.png`, `ccc-{…}.png`, cộng `orgchart-detail-1440.png`, `orgchart-pa2-1440.png`, `raci-{1440,390}.png`, `gates-{1440,390}.png`, số đo `qa-metrics.json`. **0 lỗi JS** suốt lượt chụp. Không tràn ngang cấp trang ở cả 18 tổ hợp (scrollWidth = innerWidth; CCC iframe overflowX=false mọi khổ).

**Sơ đồ tổ chức (đối chiếu Before cùng khổ):** Before mindmap rộng 2.741px @1440, gốc A1 dính mép phải, node cắt hai phía — **đã hết**. After: khối enterprise fit khung mọi khổ (`ent-viewport` scrollWidth = clientWidth ở cả 6 khổ), phân tầng GĐDA → A1 → A2/A7/A8/A3/A6 → (A4/B1/B2/B3 báo cáo A2 | A9/A10 báo cáo A6) → SEC dashed ngoài biên chế → khối nhà thầu EPC/NTP tách riêng. Đường nối liền = báo cáo trực tiếp, đứt = phối hợp/assurance, có legend. Bấm node A2 mở panel chi tiết (chức danh, tuyến báo cáo, trách nhiệm, thẩm quyền) — kiểm chứng thật. Zoom + cho `scale(1.15)`, "Vừa khung" về `scale(1)`, nút Toàn màn hình có mặt. @390 chuyển cây dọc full-width đọc được; @820 lưới 3 cột rồi 2 cột, không còn rail nhãn vỡ. PA2 ghi rõ "Hệ mã Phương án 2 — không tương ứng mã CCC/PA1 (A6 là cán bộ hiện trường ×6)".
Lỗi còn: **tab orgchart @390 chồng chữ** ("Sơ đồ A — Ban HSE" bị tab kế đè), topbar @820 nút Menu chèn tiêu đề; sơ đồ cao 1.147–1.164px @≥1180 nên khối nhà thầu dưới fold; legacy mindmap cũ vẫn còn phía dưới trang (phần tử tràn phải trong DOM, cuộn ngang trong khung riêng) — hai sơ đồ cùng trang gây nhiễu.

**Dashboard:** KPI cầu vồng **đã hết** — 9 số cùng một màu `rgb(232,242,252)`, panel chia divider, "8 Mốc quyết định" khớp gate mới. Hero vẫn cao ~340px @1440, schematic nhãn nhỏ, còn eyebrow "SYSTEM COVERAGE" + "Giới thiệu ▸", sidebar brand + pill CREATED BY + hộp LNG chiếm ~280px. @390 hero gọn hơn Before, KPI 2 cột thấy ngay trong viewport đầu.

**CCC:** Before @390 chrome ~300px, banner kem, 3 pill amber. After: brand trong iframe ẩn (embedded), banner thu thành dòng viền trái amber, form thiết lập 3 cột nhãn thẳng hàng, nút lưu amber thay teal. Nhưng **vẫn 2 thanh header** (thanh module ngoài 55–57px + topbar CCC 56px @≥820, 101px @390) và 2 phần tử nền amber cùng viewport (pill WORKSPACE + nút Trình diễn; thêm nút primary trong nội dung). Chrome @390 ≈156px trước H1 — tốt hơn Before rõ rệt nhưng chưa đạt mục tiêu ≤128px của VISUAL-BEFORE; @1440 ≈113px, sát mục tiêu 112px. Sidebar CCC vẫn 2 nhóm IA (Workspace + 6 nhóm nghiệp vụ) và mục 2 dòng.

**Trang con:** masthead 89px @1440 (mục tiêu ≤96px đạt), 84–108px @390; hộp 3 số lặp đã bỏ ở gates/raci; nhưng "Giới thiệu ▸" + eyebrow tiếng Anh còn ở gates. Authority Matrix @1440 đọc rõ, 10 hành động × 7 vai + căn cứ.

## 4. Nghiệp vụ

- **Gate G0–G7 khớp hai app:** app chính 8 mốc đúng tên CCC (G0 Lập kế hoạch & quyết định Mode … G7 Đánh giá cuối & đóng hợp đồng), có dòng ánh xạ cũ→mới tường minh (G5 PSSR/first gas là điều kiện trong G5 thi công; G6 handover trong G6 rút quân). CCC `GATE_NAMES` cùng từ điển. Xung đột E03 đã đóng. G7 app chính ghi rõ chưa có dữ liệu đã duyệt, vận hành tại CCC — trung thực, nhưng catalogue G7 vẫn 0 mục (E09).
- **Authority Matrix khớp rules:** 10 hàng đối chiếu code đều đúng (checker theo mã + A1/A2 leo thang; readiness G3 chỉ A1/A2, conditional chỉ A1; gỡ Stop Work chỉ A1, A2 ủy quyền văn bản; đình chỉ A1/GĐDA/contract-authority; Do Not Use A6/A1 đề xuất → GĐDA quyết; Execution Authorization A1/A2 + A4 ghi chú; PTW chỉ EPC; tắt yêu cầu A1/A2/A6; CAPA EPC hoàn thành → A6/A1 xác minh). Hạn chế: cột chỉ 7 vai, vai chuyên môn/khu vực nằm ở ghi chú; ma trận app chính chép tay (nguy cơ lệch khi rules đổi) trong khi CCC sinh từ `ACTION_ROLES/OPS_ROLES/CHECKER_ROLES` cùng nguồn — nên ghi rõ nguồn và kiểm tra lệch bằng test.
- **Việc của tôi theo vai** (seed Present, `myWorkQueue`): A1 decide 28/monitor 0; EPC decide 0/waiting 23/monitor 28; B1 decide 2 (CC) + waiting 1; SEC/GUEST/A10/GĐDA decide 0, toàn bộ ở monitor. Lọc thật theo thẩm quyền, việc ngoài thẩm quyền gập ở nhóm theo dõi. Hạn chế: B1 chưa lọc theo khu vực; A10/GĐDA/SEC không có hàng đợi riêng khi không có hồ sơ hành chính/đề xuất Do Not Use/an ninh đang chờ; phía dưới panel vai vẫn là "Bảng điều hành 30 giây của Trưởng ban" cho mọi vai.
- **PA1 12 người đúng tuyến:** đếm dữ liệu 12 vị trí ×1 = 12, SEC count 0 ngoài biên chế, GĐDA không tính; A2 quản A4/B1–B3, A9/A10 dưới A6, A7/A8/A3/A6/A2 cùng báo cáo A1 — khớp sơ đồ và dữ liệu. PA2 = 23 (A5×5, A6×6, A11×2…) có nhãn hệ mã riêng.
- **Không mất nội dung:** NAV app chính đủ 16 màn hình; 59 tài liệu LNG/59 quy trình đào tạo (test_app PASS), 35 quy trình BQLDA, 44 Critical Risks/132 Controls; Present 7 bước + nhãn DEMO; VI/EN; Import/Export CSV/XLS/XLSX; Reset Demo; backup/restore — smoke/E2E xác nhận.

## 5. Bảng lỗi trước/sau

### 5.1 Audit 36 phát hiện

| ID | Mức | Trạng thái | Bằng chứng |
|---|---|---|---|
| E01 EPC tự kết luận hồ sơ | Critical | **Đã sửa** | Tấn công 1,10,17; authority 35/35; EPC checker 0/127 |
| E02 Guard mặc định mở | Critical | **Đã sửa** | Deny-by-default `ACTION_ROLES/OPS_ROLES`; tấn công 2–8,11,15. Dư QA-N1/N2 |
| E03 Hai hệ Gate | Critical | **Đã sửa** | gates-1440 8 mốc + ánh xạ cũ→mới; CCC cùng từ điển |
| E04 Chưa có Authority Matrix | High | **Đã sửa** | raci-1440; CCC sinh ma trận từ code |
| E05 Tên vai lệch org↔CCC | High | **Chưa sửa** | CCC vẫn A3 "Quản lý xây dựng", A8 "Ứng cứu khẩn cấp", B1 Z2/Z4… vs org A3 Kỹ sư An toàn quy trình, A8 SKNN & Y tế, B1 Z2/B2 Z3/B3 Z1 |
| E06 Trùng mã PA1/PA2 | High | **Đã sửa** | Nhãn hệ mã PA2 trên sơ đồ + orgchart-pa2-1440 |
| E07 IA hai lớp, 3 dashboard | High | **Chưa sửa** | ccc-1440 sidebar vẫn 2 nhóm; dashboard app chính + ws-home + my-work |
| E08 6/20 màn hình thiếu | High | **Chưa sửa** | PSSR/Emergency/Security/Inspection-plan/Competency/Legal-register vẫn chưa có màn vận hành (đề xuất chờ duyệt phạm vi) |
| E09 G6/G7 catalogue mỏng | High | **Chưa sửa** | Đếm lại: G6=2, G7=0/127 |
| E10 Vai nhà thầu gộp | High | **Chưa sửa** | roleSelect vẫn 17 vai, EPC một vai ba mũ |
| E11 SEC không có việc | High | **Chưa sửa (một phần)** | SEC checker 20 mục an ninh + khởi tạo Stop Work được; chưa có security board thẻ/sự cố |
| E12 A1 khai actor thay | High | **Chưa sửa (một phần)** | Có audit ghi-thay; ngoại lệ chưa bỏ (QA-N3) |
| E13 `/api/chat` không xác thực | High | **Chưa sửa** | `clientKey` vẫn theo sessionId client gửi, không kiểm Origin |
| E14 Backup không chống sửa | High | **Đề xuất chờ duyệt** | Checksum vẫn chống hỏng; chưa mã hoá/ký — cần quyết định khi có dữ liệu thật |
| E15 Việc của tôi không theo vai | High | **Đã sửa** | Số đo myWorkQueue 7 vai mục 4; ccc-mywork-epc-1440 |
| E16 Chủ thể ngoài hệ vai | High | **Đã sửa** | 22 mục `externalConfirmationRef`; tấn công 12–14; ô nhập UI đã có (ccc-after) |
| E17 CCC lệch Design System | Medium | **Chưa sửa (một phần)** | CCC đã nạp Manrope/Space Grotesk, amber/token gần app chính; chưa light theme, hex riêng còn 45 |
| E18 Màu nhấn lệch nhận diện | Medium | **Chưa sửa (một phần)** | KPI một màu, amber chủ đạo; template còn 142 hex, teal còn 8 chỗ |
| E19 Iframe không deep-link | Medium | **Chưa sửa (một phần)** | Chế độ embedded ẩn brand; chưa deep-link tới bản ghi, vẫn 2 thanh header |
| E20 EN chỉ dịch điều hướng | Medium | **Chưa sửa** | Ghi chú phạm vi còn; nội dung workspace tiếng Việt |
| E21 Accessibility mỏng | Medium | **Chưa sửa (một phần)** | `prefers-reduced-motion` đã có cả hai app; aria trong views/ws-views vẫn 5/1 |
| E22 Bảng rộng mobile | Medium | **Chưa sửa (một phần)** | Không tràn cấp trang; bảng vẫn cuộn ngang trong khung |
| E23 Catalogue dự phòng chết | Medium | **Chưa sửa** | Mã LEG/PQ fallback còn trong ws-core |
| E24 Trọng lượng tải | Medium | **Chưa sửa** | index.html 4,8MB, content.json 4,5MB, seed 536KB |
| E25 Sự cố chưa điều tra | Medium | **Chưa sửa** | Chưa phân loại/5-Why/near-miss (đề xuất) |
| E26 Inspection chưa khép vòng | Medium | **Chưa sửa** | Chưa kế hoạch kiểm tra/finding→NCR bắt buộc |
| E27 Đào tạo hai nghĩa | Medium | **Chưa sửa** | Chưa ma trận năng lực/hết hạn tập trung |
| E28 Pháp lý chưa register | Medium | **Chưa sửa** | Thư viện tra cứu, chưa chủ sở hữu nghĩa vụ |
| E29 Trọng số scorecard | Medium | **Chưa sửa** | `weights` trong state, chưa phê duyệt phiên bản |
| E30 Audit log chưa chống sửa | Medium | **Chưa sửa** | Chưa hash-chain (đề xuất khi có backend) |
| E31 Không nhắc việc/escalation | Medium | **Chưa sửa (một phần)** | Việc của tôi theo vai là digest khi mở; chưa escalation theo thời gian |
| E32 Tìm kiếm hai hệ | Medium | **Chưa sửa** | Chưa tìm xuyên app chính↔CCC |
| E33 Thuật ngữ lẫn lộn | Low | **Chưa sửa** | HSSE/HSE, eyebrow Anh còn |
| E34 Icon hai hệ | Low | **Chưa sửa** | CCC icon unicode còn |
| E35 Excel .xls | Low | **Chưa sửa** | Xuất .xls SpreadsheetML; đọc .xlsx thật đã có |
| E36 Múi giờ +07:00 cứng | Low | **Chưa sửa** | Đúng dự án VN; chưa khai báo timezone dự án |

Tổng: **Đã sửa 7** (E01,E02,E03,E04,E06,E15,E16 — gồm cả 3 Critical) · **Chưa sửa/một phần 28** · **Đề xuất chờ duyệt 1** (E14; E08/E25–E28 cũng cần duyệt phạm vi trước khi làm).

### 5.2 Visual P0/P1 (VISUAL-BEFORE mục 6)

| Hạng mục | Trạng thái | Bằng chứng |
|---|---|---|
| P0-1 Mindmap fit + zoom/fit, @390 cây dọc | **Đã sửa** | orgchart 6 khổ fit khung, node/zoom kiểm chứng thật |
| P0-2 CCC 1 header, pill amber→meta, banner gọn | **Chưa sửa (một phần)** | Banner gọn, brand ẩn; vẫn 2 thanh, pill WORKSPACE amber, chrome @390 ≈156px >128px |
| P0-3 Bỏ cầu vồng KPI/legend | **Đã sửa (KPI)** | 9 số một màu đo DOM; hex CSS chính còn 142 >40 |
| P0-4 Header trang con ≤96px, bỏ hộp số/Giới thiệu | **Chưa sửa (một phần)** | Masthead 89px @1440, hộp số đã bỏ; "Giới thiệu ▸"/eyebrow còn |
| P1-5 Card 1 lớp + token chung | **Chưa sửa (một phần)** | KPI divider, CCC token gần; card lồng còn ở CCC/gates |
| P1-6 Breakpoint ≤1180 drawer, bỏ rail 820 | **Đã sửa (chính)** | @820/@1180 không rail vỡ nhãn; topbar @820 còn chèn tiêu đề |
| P1-7 Tab underline, bảng @390 card | **Chưa sửa (một phần)** | Tab underline có; tab orgchart @390 chồng chữ; bảng cuộn ngang |
| P1-8 Hero ≤320px, KPI divider | **Chưa sửa (một phần)** | KPI divider đạt; hero ~340px, schematic nhãn nhỏ |

## 6. Rubric 100

| Tiêu chí | Điểm | Căn cứ |
|---|---|---|
| Nghiệp vụ HSE | **15/20** | Gate một từ điển, thẩm quyền fail-closed, org PA1 đúng tuyến, PTW/Stop Work/CAPA tách bước. Trừ: G7 catalogue 0, PSSR/Security/Emergency/investigation thiếu, tên vai lệch, QA-N1/N2 |
| Chức năng/workflow | **16/20** | 498 test PASS, myWorkQueue theo vai, externalConfirmationRef UI, Present/Import/Export/Backup đủ. Trừ: IA trùng, 6 màn hình thiếu, vai nhà thầu gộp |
| UX/UI thẩm mỹ | **15/20** | Orgchart enterprise-grade, KPI kỷ luật màu, masthead gọn, CCC banner/form sạch. Trừ: 2 header CCC, hero/eyebrow/Giới thiệu, tab @390 chồng chữ, card lồng |
| Nhất quán | **7/10** | Gate/Authority/token thống nhất. Trừ: tên vai E05, EN nửa vời, thuật ngữ, ma trận app chính chép tay |
| Trải nghiệm | **7,5/10** | Việc của tôi lọc thật, bấm node/zoom/fit, empty-state rõ. Trừ: 3 dashboard, bảng điều hành Trưởng ban hiện cho mọi vai, form CCC dài |
| Responsive | **7,5/10** | 18/18 không tràn ngang, cây dọc @390, drawer thay rail. Trừ: chrome CCC @390 156px, tab chồng chữ, bảng cuộn ngang, thiết bị thật NOT RUN |
| Kỹ thuật | **7,5/10** | Deny-by-default một nguồn, 0 lỗi JS, test hồi quy dày. Trừ: `/api/chat`, backup chưa chống sửa, 4,8MB, fallback catalogue, QA-N1/N2 |
| **Tổng** | **75,5/100** | Mockup chưa có → không chấm bám mockup; thiết bị thật NOT RUN |

## 7. Điều kiện kèm theo (trước khi coi là PASS trọn / trình Ban Giám đốc)

**High — giao sửa:**
1. QA-N1: scope khu vực cho B1/B2/B3 ở xoá/sửa CC (và rà lao động/thiết bị) + test hồi quy.
2. QA-N2: EPC tạo thiết bị không tự khai hạn kiểm định đủ điều kiện (trạng thái chờ B xác minh như induction) + test.
3. E05: đồng bộ tên vai CCC theo sơ đồ PA1 (A3/A8/B1–B3) một danh mục chuẩn.
4. E13: `/api/chat` giới hạn theo IP thật + kiểm Origin, hoặc ghi rõ bề mặt công khai + trần quota phía server.
5. Visual: tab orgchart @390 hết chồng chữ; CCC chrome @390 ≤128px (gộp thanh module vào topbar CCC khi nhúng, pill WORKSPACE bỏ nền amber).

**Đề xuất chờ anh duyệt phạm vi (không tự làm):** E07 hợp nhất IA, E08/E09/E11 màn PSSR/Security/Emergency + catalogue G6/G7, E10 tách vai nhà thầu, E14 mã hoá backup, E25–E28 khép vòng sự cố/kiểm tra/năng lực/pháp lý.

**NOT RUN:** iPad/iPhone thật, Excel thật, `/api/chat` production, live thanghse.vercel.app (chỉ kiểm bản làm việc local theo lệnh), bám mockup (chưa có mockup).
