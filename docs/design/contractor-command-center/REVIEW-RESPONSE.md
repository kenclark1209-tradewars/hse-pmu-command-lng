# REVIEW-RESPONSE — CONTRACTOR COMMAND CENTER V1.1 (LNG NGHI SƠN)

**Ngày:** 11/12/2026 · **Verdict Independent Design Review (11/12/2026):** REVISE BEFORE IMPLEMENTATION
**Commit được review:** `e29e4167` (nhánh `design/contractor-command-center-v1`, Draft PR #8)
**Trạng thái hồ sơ sau vòng sửa này:** READY FOR DESIGN RE-REVIEW — **KHÔNG tuyên bố APPROVED, KHÔNG tuyên bố PRODUCTION READY, KHÔNG tuyên bố OPERATIONALLY APPROVED, CHƯA phê duyệt viết code, CHƯA phê duyệt triển khai production.**
**Phạm vi:** chỉ sửa theo verdict + OWNER DECISION V1.1 (32 quyết định do anh Nguyễn Bá Thắng gửi 11/12/2026, toàn văn ở `owner-decision-v1.1-source.md`). Không mở rộng chức năng ngoài phạm vi review. Không dùng dữ liệu thật; mọi số liệu là GIẢ ĐỊNH (45 nhà thầu, 3.000 lao động, 5 khu vực, 36 tháng, 12 nhân sự HSSE V4-A).
**Quy ước trạng thái dùng trong toàn bộ hồ sơ:** DESIGN ACCEPTED / DEMO PARAMETER / PENDING PROJECT APPROVAL / VERIFIED REQUIREMENT — phê duyệt thiết kế khác với phê duyệt vận hành chính thức. Quy tắc cũ và mới không áp dụng đồng thời khi mâu thuẫn; chỗ nào mâu thuẫn thì bản V1.1 thắng và được ghi rõ.

## 0. Cách đọc tài liệu này

Mỗi phát hiện có: ID · mức độ · cách xử lý · file/mục đã sửa · test case · trạng thái. "ĐÃ XỬ LÝ" nghĩa là thiết kế đã sửa xong ở V1.1; "FIX-IN-PHASE" / "DEFERRED" là phân loại trong RTM V1.1 §4 kèm lý do (xem §8). Số dòng trích dẫn là vị trí tại thời điểm nộp V1.1; nếu lệch vài dòng do vòng chốt, dùng số mục (§) làm chuẩn.

---

## I. QUYẾT ĐỊNH OWNER V1.1 — 32 quyết định đã đưa đủ vào hồ sơ

**Trạng thái: ĐÃ XỬ LÝ.** Toàn bộ 32 quyết định có giá trị thật trong `decision-register.md` (V1.1, 32 khối — mỗi khối đủ 6 trường: lựa chọn cũ → lựa chọn V1.1 → căn cứ thay đổi → phạm vi phê duyệt thiết kế → điều kiện cần xác nhận trước vận hành → file/workflow/ERD/quyền/test bị ảnh hưởng) và `00-phieu-quyet-dinh.md` (V1.1, đủ 32 dòng "Anh chốt (OWNER DECISION V1.1)" + bảng tổng hợp; không còn quyết định nào CHỜ ANH CHỐT). `01-brs.md` §10 viết lại đủ 32 quyết định. 21 mặc định cũ bị thay thế được liệt kê trong decision-register. Phân loại: A (chỉ tham số MVP/giả lập) 16 · B (chỉ chờ phê duyệt chính thức) 2 (X4, X5) · AB (cả hai) 14.

Các giá trị dễ sai đã áp dụng đúng (chi tiết toàn văn xem `owner-decision-v1.1-source.md`):

| Quyết định | Lựa chọn V1.1 | Trạng thái | File chính bị ảnh hưởng |
|---|---|---|---|
| Q1 | Mode 2 mặc định theo hợp đồng; đa Mode theo vị trí/phạm vi | DESIGN ACCEPTED | 01 §10; 02; 05 `ContractMode`; 06 §1.4 |
| Q2 + (b) | Scorecard tách 5 đầu ra — xem P0-04 | DESIGN ACCEPTED / DEMO PARAMETER (trọng số) | 09 §3; 05; 11 TC-7.x |
| Q3 | P-A sửa đổi: A2 readiness thường; A1 readiness có điều kiện (tồn tại không trọng yếu); EPC cấp PTW trong Mode 2; A6 quản lý NCR/CAPA, đóng NCR thường sau xác minh độc lập; NCR Major: A6 rà soát + chuyên gia/trưởng khu xác minh + A1 hoặc người được ủy quyền phê duyệt đóng; Do Not Use: A6 đánh giá + A1 ý kiến HSE + cấp có thẩm quyền hợp đồng/GĐDA quyết định; lệnh dừng của chủ đầu tư chỉ người có thẩm quyền gỡ sau xác minh, EPC không tự gỡ | DESIGN ACCEPTED | 06 §0.4/§3.5; 07 §0.4.1 (`GATE_APPROVER`, `NCR_CLOSER`, `DNU_EXCEPTION_GDDA`); 11 TC-2.1/TC-4.2/TC-4.4/TC-5.1 |
| Q4 | Kiến trúc (1) Vercel + managed Postgres, ưu tiên đánh giá Supabase; DB động từ MVP; Demo/Ops tách riêng | DESIGN ACCEPTED | 04 §8/§9 |
| Q5 | Thứ tự P0 (10 quy trình, trước khi đưa nghiệp vụ tương ứng vào sử dụng) rồi P1 (7 quy trình); quy trình mới là dự thảo LNG Nghi Sơn, không tuyên bố là bản gốc NSRP | DESIGN ACCEPTED | 01; 02 §8; 06 |
| Q6 | TRIR 0,18 chỉ là tham số tham chiếu lịch sử; kiểm soát trọng yếu bắt buộc 100%, không ngưỡng trung bình 90%; không quy định cứng tần suất audit | DESIGN ACCEPTED (TRIR: DEMO PARAMETER) | 09 §3.2/§3.6; 11 TC-7.6/TC-7.7 |
| Q7 | Life-Saving Rules phương án (1) | DESIGN ACCEPTED | 01; 09 |
| Q8 | i18n từ MVP, tiếng Việt mặc định, toggle VI/EN | DESIGN ACCEPTED | 04 (`DEFAULT_LOCALE = vi`); 08; 02 PF-03.4/NFR-05; 11 TC-14.1/14.2 |
| Q9 | Baseline V4A (12 người) | DESIGN ACCEPTED | 01; 12 |
| Q10 | SEC ngoài biên chế 12 người; 55 triệu/tháng là giả định ngân sách, chưa phải chi phí đã duyệt; cam kết của BQLDA chưa xác nhận | PENDING PROJECT APPROVAL | 12; 07; 11 TC-16.1 |
| Q11 | Phương án SWMS MỚI thay P-1/P-2/P-3 — Mode 2: EPC soạn/rà soát/phê duyệt SWMS trong phạm vi mình; chủ đầu tư kiểm tra tuân thủ hợp đồng + kiểm soát trọng yếu theo rủi ro; công việc đặc biệt có thể cần Owner hold point / HSE concurrence | DESIGN ACCEPTED | 06; 07 `SWMS_APPROVER` = `EPC_Mode2`; 11 TC-3.2 |
| Q12 | Thông báo sự cố ngay; báo cáo ban đầu bằng văn bản 4 giờ cho major/high-potential (demo parameter); sơ bộ 24 giờ nếu yêu cầu; 5/20/60 ngày theo NSRP-0120 — TO BE CONFIRMED | DESIGN ACCEPTED / TO BE CONFIRMED (mốc 0120) | 06; 11 |
| Q13 | Quyền can thiệp của chủ đầu tư; EPC quản lý thầu phụ; HSSE không có quyền sa thải lao động nhà thầu qua phần mềm | DESIGN ACCEPTED | 06; 07 |
| Q14 | Kích hoạt hỗ trợ sớm khi dự báo vượt 85–90% năng lực; 3 tháng là mốc đánh giá lại, không phải mốc bắt đầu xử lý | DESIGN ACCEPTED | 12 §7.4/§10; 11 TC-11.2/TC-13.x |
| Q-KT1 | RPO ≤ 24h / RTO ≤ 4h / 99% là baseline demo; SLA vận hành thật PENDING | DEMO PARAMETER / PENDING PROJECT APPROVAL | 04; 11 TC-21.x |
| Q-KT2 | Thông báo in-app + email | DESIGN ACCEPTED | 02; 05 `Notification` |
| Q-KT3 | Duyệt 5 thực thể bổ sung (`Notification`, `DuplicateCase`, `KpiSnapshot`, `Complaint`, `Delegation`) + quy tắc xung đột offline (không tự ghi đè phê duyệt/trạng thái an toàn) | DESIGN ACCEPTED | 05 (43 thực thể); 11 TC-10.2/10.3/21.1 |
| Q-KT4 | Giữ tự xây, không nghiên cứu thêm SaaS | DESIGN ACCEPTED | 04 |
| Q-KT5 | Critical Control 6 trạng thái — xem P0-05 | DESIGN ACCEPTED | 09 §3.5; 06 §0.4 |
| Q-KT6 | Phương án mới: không lưu số CCCD/hộ chiếu gốc theo mặc định; Worker ID nội bộ; chống trùng bằng HMAC có khóa bí mật ở backend, không dùng hash thường; hash/HMAC không phải dữ liệu ẩn danh | DESIGN ACCEPTED (dùng dữ liệu cá nhân thật: PENDING PROJECT APPROVAL) | 05 RC-15 + `Worker.national_id_hmac`; 02 PF-10.6; 11 TC-19.x |
| Q-KT7 | Hết hạn tiền kiểm chặn thầu mới/huy động mới, KHÔNG tự đình chỉ thi công; tách Prequalification Status / Contract Lifecycle / Operating Eligibility; ví dụ NTP-27 đã sửa (prequal Hết hạn, hợp đồng Đang thi công) | DESIGN ACCEPTED | 06; 10-mock-data.json; 11 TC-1.4 |
| (a) | Emergency Readiness Workspace cho A8 bằng dữ liệu dùng chung (phương án 2) | DESIGN ACCEPTED | 04; 08 màn hình 15; 11 TC-21.x |
| (b) | Trọng số demo mới 30/25/15/15/15 (Critical Control 30, Verification/Monitoring/Assurance 25, Control of Work & SIMOPS 15, NCR/CAPA 15, Competency/Training/Compliance 15); không cho 100 điểm khi không có dữ liệu; TRIR/LTIR hiển thị riêng | DEMO PARAMETER | 09 §3.2; 11 TC-7.1/TC-7.6/TC-7.7 |
| (c) | Kích hoạt dự phòng ngay khi dự báo thiếu người cho công việc trọng yếu (không đợi 2 tuần); stress test 90,25h nhu cầu / thiếu 26,25h (1 người nghỉ) / thiếu 58,25h (1 nghỉ + 1 xử sự cố); ngân sách 300 triệu CHƯA được phê duyệt | DESIGN ACCEPTED (ngân sách: PENDING PROJECT APPROVAL) | 12 §5.2/§6.3/§10; 11 TC-13.1–13.8 |
| (d) | Portal là kênh chính thức; mục tiêu demo 90% giao dịch qua portal + 90% hồ sơ đạt ngay lần đầu là mục tiêu đề xuất, chưa phải cam kết hợp đồng | DEMO PARAMETER | 01; 12 §7.2; 11 TC-21.4 |
| (e) | Rà soát M1–M10; M7 tiếng Anh theo vai trò/nhiệm vụ/rủi ro | DESIGN ACCEPTED | 01; 02 |
| X1 | Thầu phụ có tài khoản riêng theo phạm vi hợp đồng | DESIGN ACCEPTED | 05 `ContractRelationship`; 07; 11 TC-19.x |
| X2 | Không Ready for Startup nếu điều kiện PSSR bắt buộc chưa đạt; không override tồn tại trọng yếu | DESIGN ACCEPTED | 06; 11 TC-20.4 |
| X3 | Không dùng thiết bị khi chưa đăng ký/kiểm định/chứng nhận bắt buộc; không supervisor override | DESIGN ACCEPTED | 06; 11 TC-20.5 |
| X4 | ISPS giữ cấu trúc, xác nhận phạm vi với cảng vụ | PENDING PROJECT APPROVAL | 07; 11 TC-16.1 |
| X5 | Đội PCCC theo luật hiện hành/giai đoạn dự án, không cố định 25 thành viên | PENDING PROJECT APPROVAL | 07; 12 |
| X6 | Báo cáo cả 24 giờ (đầu việc đã liệt kê) và 27 giờ (baseline bảo thủ cho stress test); 3 giờ chưa giải trình thể hiện riêng dạng dự phòng; không tạo đầu việc giả | DESIGN ACCEPTED | 12 §5.2/§9; 11 TC-21.5 |

**Test:** toàn bộ 32 quyết định được đối chiếu trong RTM V1.1 §2 (22 hàng, 13/22 hàng đầy đủ 7 tầng) và decision-register (mỗi khối ghi file/test bị ảnh hưởng).
**Trạng thái:** ĐÃ XỬ LÝ — không còn quyết định nào CHỜ ANH CHỐT (grep `CHỜ GIÁ TRỊ` toàn thư mục = 0; grep `CHỜ ANH CHỐT` chỉ còn câu meta khẳng định không còn dòng nào như vậy).

---

## II. KHẮC PHỤC P0 (7 mục)

### P0-01 — Contractor và Contract: tách pháp nhân / hợp đồng / quan hệ thầu phụ
- **Mức độ:** P0 (chặn thiết kế). **Trạng thái: ĐÃ XỬ LÝ.**
- **Cách xử lý:** `Contractor` chỉ còn là pháp nhân (không vòng đời riêng, không `parent_contractor_id` chung); `Contract` có `lifecycle_state` + `lifecycle_state_before_suspension` riêng theo hợp đồng; `ContractRelationship` ghi quan hệ thầu phụ theo từng hợp đồng + phạm vi + trạng thái phê duyệt; cùng một thầu phụ làm việc cho nhiều EPC được hỗ trợ (NTP-02 có 2 hợp đồng: HĐ-NTP-02-2026 + HĐ-NTP-02B-2026, REL-002 + REL-041). Scorecard tính theo hợp đồng trước khi tổng hợp cấp doanh nghiệp (file 09 §3.8). Bảng mới `ContractMode` (quyết định Mode cấp hợp đồng, tồn tại lúc trao thầu, trước khi tách gói việc; `WorkPackage.contract_mode_id` chỉ tham chiếu — không ghi Mode ở WorkPackage).
- **File đã sửa:** `05-database-schema-erd.html` §1/§2 (43 thực thể) + `gen05.py`; `01-brs.md`; `02-frs.md`; `06-workflow-state-machine.md`; `10-mock-data.json` (45 pháp nhân / 46 hợp đồng / 41 quan hệ; lao động đỉnh 3.000).
- **Test:** TC-19.1 (NTP-02 hai hợp đồng), TC-19.2 (từ chối NTP vì HSE + cây thầu phụ nhiều tầng), TC-1.4 (NTP-27 tách 3 trạng thái).
- **Bằng chứng:** ERD tái sinh 2 lần giống hệt, md5 `0426588f826eba45e33e8a5788502a22`; grep `parent_contractor_id` trong file 05 chỉ còn trường hợp pháp `ContractRelationship.parent_contractor_id` + ghi chú đã xóa.

### P0-02 — Database Schema: hoàn thiện mô hình dữ liệu
- **Mức độ:** P0. **Trạng thái: ĐÃ XỬ LÝ.**
- **Cách xử lý:** 43 thực thể = 26 gốc + 5 PROPOSED đã duyệt (Q-KT3) + 11 mới V1.1 (`ContractRelationship`, `GateAssessment`, `GateItem`, `WorkPackage`, `Task`, `Shift`, `WorkerAssignment`, `WorkHoursRecord`, `RequirementVersion`, `ControlVerificationRecord`, `ApprovalRecord`) + `ContractMode` (wave 2). Thêm §9 mục chứng minh trong file 05: tính toàn vẹn (khóa chính UUID + mã nghiệp vụ không tái sử dụng), lịch sử dữ liệu (5 trường audit + `RequirementVersion` + `ApprovalRecord` ghi giá trị tham số đang áp dụng), khả năng truy xuất (7 truy vấn mẫu). `Worker.national_id_hash` → `Worker.national_id_hmac` (Q-KT6).
- **File đã sửa:** `05-database-schema-erd.html` + `gen05.py` (§1.1, §1.2, §2, §9, RC-24 mới).
- **Test:** TC-15.1/15.3 (Requirement Version), TC-19.x (đa hợp đồng), TC-10.2/10.3 (phiên bản + offline).
- **Bằng chứng:** ERD tái sinh idempotent (md5 trên); ảnh chụp desktop 1920 + mobile 390 (`shots/final-erd-desktop.png`, `shots/final-erd-mobile.png`) — đã xem trực tiếp, bảng render đúng.

### P0-03 — Stage-Gate: đủ G0–G7 theo vòng đời hợp đồng
- **Mức độ:** P0. **Trạng thái: ĐÃ XỬ LÝ.**
- **Cách xử lý:** `06-workflow-state-machine.md` viết lại (634 dòng): G0–G7 theo vòng đời hợp đồng (`GateAssessment`/`GateItem`, R1–R14); tách huy động khỏi điều kiện bắt đầu từng công việc; hết hiệu lực / tái đánh giá / hạn chế phạm vi / đình chỉ; quy tắc phê duyệt kiểm soát ở backend (không chỉ UI) — backend từ chối khi actor không khớp `GATE_APPROVER` hiện hành; tham số hóa `GATE_APPROVER` / `NCR_CLOSER` / `DNU_EXCEPTION_GDDA` / `SWMS_APPROVER` (file 07 §0.4.1 là nguồn duy nhất). Xóa ngôn ngữ vòng đời/đình chỉ cấp pháp nhân (M9).
- **File đã sửa:** `06-workflow-state-machine.md` (§0.4, §1–§4); `01-brs.md`; `02-frs.md`; `07-raci-role-permission-matrix.md` §0.4.1.
- **Test:** TC-2.1 (backend chặn actor sai `GATE_APPROVER`), TC-12.1 (G0–G7 thay 8 giai đoạn IOGP), TC-19.5 (Gate hết hiệu lực — tái đánh giá chỉ mục liên quan, hạn chế theo phạm vi), TC-1.4 (NTP-27).
- **Điểm còn mở:** `MOC_GDDA_THRESHOLD` vẫn PROPOSED (không nằm trong 32 quyết định) — file 06 §3.5/§4.4, file 07 §0.4.1; xem §8.

### P0-04 — Scorecard: tách 4 đầu ra, xóa khóa hạng G-1/G-2/G-3
- **Mức độ:** P0. **Trạng thái: ĐÃ XỬ LÝ.**
- **Cách xử lý:** File 09 §3 viết lại toàn bộ: 4 đầu ra riêng biệt — Performance Rating (điểm band minh bạch, trọng số demo (b) 30/25/15/15/15) / Critical Control Status / Operating Eligibility / Contractual Status — mỗi đầu ra có công thức, ngưỡng và quyết định riêng; không dùng Performance Rating để quyết định cho làm việc/dừng việc hay Do Not Use. Cơ chế khóa hạng G-1/G-2/G-3 cũ ĐÃ XÓA (mọi lần nhắc trong hồ sơ V1.1 chỉ còn là chú thích lịch sử "đã xóa ở V1.1"); thay bằng: CC mất hiệu lực → Critical Control Status + Operating Eligibility dừng việc theo phạm vi; tử vong → Eligibility "Tạm đình chỉ toàn bộ" + Contractual "Đề xuất Do Not Use", Performance Rating vẫn tính số học, không khóa D. TRIR/LTIR hiển thị riêng cùng mẫu số (giờ làm) và chất lượng dữ liệu, không chấm vào hạng (§3.6). Band edge 90/80/60 + N/A (không PTW → nhóm 3 N/A, chuẩn hóa trọng số về 85; ≥2 N/A → không công bố hạng).
- **File đã sửa:** `09-kpi-scorecard-canh-bao.md` §3/§5/§8; `10-mock-data.json` (patch P-01..P-10: EPC-02 C 62,5 = 0×30%+100×25%+75×15%+75×15%+100×15%; EPC-03 CHỜ TÍNH LẠI; xóa `hardGateLocked`); `08-wireframes.html` màn hình 11 (S11 viết lại 4 đầu ra); `11-test-nghiep-vu-e2e.md` TC-7.x.
- **Test:** TC-7.1 (4 đầu ra EPC-02, tính lại R7 = 62,5), TC-7.2 (NTP-31 Do Not Use theo tiền kiểm Không đạt 58 + Contractual Status, không khẳng định "hạng D 52 điểm"), TC-7.4 (FAT → Eligibility Tạm đình chỉ toàn bộ, Performance Rating vẫn tính số học), TC-7.5/7.6/7.7 (AC-05, band edge, TRIR/LTIR riêng + tái phát NCR Major hạ 1 band).
- **Bằng chứng:** tính lại từ dữ liệu gốc — R7 khớp 62,5; R1 TRIR EPC-02 0,34; R2 LTIR 0,17; R6 toàn dự án 0,25/0,0833 (xem §V).

### P0-05 — Critical Control: state machine độc lập 6 trạng thái
- **Mức độ:** P0. **Trạng thái: ĐÃ XỬ LÝ.**
- **Cách xử lý:** State machine T-01..T-15 (file 09 §3.5, tham chiếu tại 06 §0.4): Chưa xác minh / Có hiệu lực / Suy giảm / Mất hiệu lực / Chờ xác minh lại / Hết hiệu lực. Định nghĩa tiêu chí hiệu lực tối thiểu, bằng chứng, người xác minh, phạm vi ảnh hưởng. Suy giảm KHÔNG được thành ngoại lệ với điều kiện an toàn bắt buộc — kể cả A1 cũng không phê duyệt ngoại lệ "cứ làm đi" (TC-20.3). CC-10 rà soát lại: máy đo khí hết hạn hiệu chuẩn 02/12 → `Mất hiệu lực`, dừng hàn cắt Z3 ngay (CVR-CC-10-2026-12-09). CC-03 `Suy giảm` đúng chuẩn (A6 xác nhận bắt buộc, tối đa 7 ngày; nhóm CC EPC-03 vẫn 0đ vì còn CC-10). Cấm chuyển trực tiếp `Mất hiệu lực`/`Suy giảm` → `Có hiệu lực`; quá chu kỳ 30 ngày → `Chờ xác minh lại` + tạm dừng phạm vi; quá hạn xác minh lại chỉ leo thang, không tự đổi trạng thái.
- **File đã sửa:** `09-kpi-scorecard-canh-bao.md` §3.5; `06-workflow-state-machine.md` §0.4; `10-mock-data.json` (P-01 CC-10, P-03 CC-03); `10-mock-transactions.json` (CVR-CC-07/CC-10/CC-03); `08-wireframes.html` S1/S6/S15.
- **Test:** TC-11.1 (4 đầu ra, không khóa scorecard), TC-20.1–20.6 (CC-10, CC-03, quy tắc cứng, PSSR X2, thiết bị X3, quá chu kỳ).

### P0-06 — Authority Matrix: một nguồn thẩm quyền dùng chung
- **Mức độ:** P0. **Trạng thái: ĐÃ XỬ LÝ.**
- **Cách xử lý:** File 07 §0.4 là nguồn duy nhất (5 tham số: `GATE_APPROVER`, `NCR_CLOSER`, `DNU_EXCEPTION_GDDA`, `SWMS_APPROVER`, `MOC_GDDA_THRESHOLD`); workflow (06), API, RACI, UI (08), test (11) đều tham chiếu §0.4, không tự ghi giá trị riêng. C-01 (ai đóng NCR) → `NCR_CLOSER` = `A6_thuong_A1_Major` (Q3); C-02 (ngoại lệ Do Not Use) → `DNU_EXCEPTION_GDDA` (Q3 — cấp có thẩm quyền hợp đồng/GĐDA quyết); C-03 (đầu mối SWMS) → `SWMS_APPROVER` = `EPC_Mode2` (Q11). Phân biệt readiness approval / PTW issuing authority / Stop Work / restart authority / contractual suspension. Giữ nguyên tắc EPC execution + Owner assurance. Các điểm còn chờ giá trị owner (Q3/Q11) đã có giá trị thật — không còn tham số nào ghi "chờ" trừ `MOC_GDDA_THRESHOLD` (PROPOSED, ngoài 32 quyết định).
- **File đã sửa:** `07-raci-role-permission-matrix.md` §0.4.1/§2.2/RACI 4.2/6.19/8.5; `06-workflow-state-machine.md`; `02-frs.md`; `01-brs.md`.
- **Test:** TC-2.1, TC-4.2 (A6 đóng NCR thường), TC-4.4 (NCR Major: A6 rà soát + chuyên gia/trưởng khu xác minh + A1 phê duyệt đóng; A6 đóng một mình bị chặn), TC-7.2 (chặn cả A1 quyết ngoại lệ một mình), TC-6.3 (`MOC_GDDA_THRESHOLD` PROPOSED: hệ thống hiển thị cờ chờ owner, không cho A1 phê duyệt dứt điểm MoC lớn).
- **Lưu ý đối chiếu:** file 07 §1 vẫn dùng số hiệu IOGP GĐ1–GĐ8 trong khi file 06 dùng G0–G7 — dùng bảng ánh xạ ở file 06 §2, không đổi tên tiêu đề file 07 (ngoài phạm vi sửa; ghi rõ trong RTM §7 X-01…X-07 và file 11 §10 M-10).

### P0-07 — Bảo mật
- **Mức độ:** P0. **Trạng thái: ĐÃ XỬ LÝ.**
- **Cách xử lý:** Thiết kế 10 mục bảo mật trong file 04 §7.4 (RLS, phân quyền đa hợp đồng, quản lý ủy quyền, chống phê duyệt đồng thời/idempotency, quản lý phiên bản file, audit trail, offline synchronization, notification retry, backup/restore). RC-15 sửa toàn văn theo Worker C: KHÔNG coi hash thường là dữ liệu ẩn danh; KHÔNG tuyên bố có thể xem lại số giấy tờ gốc từ hash; HMAC có khóa bí mật ở backend, không dùng hash thường (Q-KT6); tách dữ liệu thật khỏi demo, log và AI (02-frs.md PF-10.6 mới: AI không được nhận `Worker.national_id_hmac`/ngày sinh/số giấy tờ). File 09 §6.1: D-1 chạy trên `Worker.national_id_hmac`, không phải số gốc.
- **File đã sửa:** `04-kien-truc-he-thong.html` §7.4/§8/§9; `05-database-schema-erd.html` RC-15 (áp nguyên văn văn bản Worker C — đã kiểm chứng: văn bản gốc không chứa cụm "hash có muối/salted hash" nên không cần thay cụm đó; trường đã là `Worker.national_id_hmac`); `02-frs.md` PF-10.6; `09-kpi-scorecard-canh-bao.md` §6.1.
- **Test:** TC-18.1–18.4 (Demo/Ops isolation: 0 dữ liệu thật trong demo; 0 số demo trong báo cáo vận hành; watermark DEMO; RLS chặn gọi API trực tiếp), TC-19.3/19.4 (API/RLS + HMAC RC-15/Q-KT6; idempotency phê duyệt đồng thời → 1 `ApprovalRecord`), TC-19.6 (`Delegation`), TC-21.1 (offline conflict đa thực thể), TC-10.3 (không phê duyệt trên dữ liệu offline chưa xác nhận).

---

## III. KIỂM TOÁN WORKLOAD (file 12) — 6 điểm verdict

| # | Verdict | Cách xử lý | File/mục | Test | Trạng thái |
|---|---|---|---|---|---|
| 1 | Sửa lỗi ngưỡng adoption 21% (§7.2) | Ngưỡng đúng ~50–52% (tùy cách phân bổ chi phí cố định), chứng minh từng bước: ở p=21%, MDR 22,55h + các dòng khác 15,43h = 37,98h → 118,7% — vẫn quá tải nặng, nên 21% không phải ngưỡng | 12 §7.2 (§0, §9.1 G5, §9.2 mục 2) | TC-11.2, TC-21.4 | ĐÃ XỬ LÝ |
| 2 | Mô hình kết hợp N/p/e/t_r | Mô hình 4 biến `T_A10(N,p,e,t_r)`, tính lại W1: 27,67 giờ/tuần → 86% tải (N=100, p=0,90, e=2/18, t_r=17,5) | 12 §7.4 | TC-11.2, TC-21.4 | ĐÃ XỬ LÝ |
| 3 | Chuẩn hóa 1 giờ quản trị nền tảng; phân biệt có/không SEC | 1 giờ platform-admin chuẩn hóa; mọi bảng §7.2 phân biệt số liệu Ban 12 người vs gồm SEC; sửa nhãn cột "(gồm SEC)" sai + hòa vốn ~6% → ~2% | 12 §1.4, §7.2 | TC-11.2 | ĐÃ XỬ LÝ |
| 4 | Giữ rõ 3 giờ baseline A6 chưa giải trình | Giữ nguyên, không giấu, không tự sửa baseline (file 12 giữ 3 giờ chưa giải trình) | 12 §5.2/§9 | — | ĐÃ XỬ LÝ |
| 5 | KHÔNG tuyên bố giải quyết quá tải B1/B2/B3 bằng phần mềm | Kết luận giữ nguyên: B1/B2/B3 vẫn ~94% sau công cụ; A10 chỉ hết quá tải nếu dữ liệu EPC tốt; stress test S2 (thiếu người hiện trường 148,8% → 141,0%) KHÔNG được công cụ giải quyết | 12 §4.7, §5.2; 08 S1 (ghi rõ "Không còn dư — phát sinh lấy từ từ/vẫn/đội việc") | TC-11.3, TC-13.x | ĐÃ XỬ LÝ |
| 6 | Cơ chế tư vấn giám sát dự phòng vào thiết kế + kiểm thử ngay | Điều kiện kích hoạt T1–T5, quy trình, giới hạn trong 12 §6.3/§10; kích hoạt ngay khi dự báo thiếu người cho công việc trọng yếu (c); stress 90,25h / thiếu 26,25h / thiếu 58,25h | 12 §6.3/§10; 11 TC-13.1–13.8 | TC-13.1–13.8 | ĐÃ XỬ LÝ |

Bổ sung ở vòng chốt: file 12 dòng 408 (§6.3) và 582 (§9.2 mục 3) đổi marker `CHỜ GIÁ TRỊ OWNER DECISION V1.1` thành `PENDING PROJECT APPROVAL — OWNER DECISION V1.1 không đặt giá này; ngân sách khung 300 triệu CHƯA được phê duyệt (mục (c))`. X6: báo cáo cả 24h và 27h, 3h chênh riêng dạng dự phòng, 0 đầu việc giả (12 §5.2/§9; TC-21.5).

---

## IV. UX REFACTORING (file 08 + file 04)

- **Mức độ:** theo verdict mục IV. **Trạng thái: ĐÃ XỬ LÝ.**
- **Cách xử lý:** Giữ đủ 15 màn hình (14 cũ + 1 mới Emergency Readiness Workspace cho A8) và toàn bộ nội dung. Tổ chức thành 6 nhóm: Việc của tôi · Nhà thầu · Sẵn sàng · Hiện trường · Khắc phục · Đánh giá (không đưa 14 mục lên sidebar mặc định). Trang chủ theo vai trò (4 persona), drill-down, tab, master-detail, panel. ERW dùng dữ liệu dùng chung; 6 trường thiếu ghi rõ ở tầng dữ liệu (drill records, NSRP-0130 version, muster points, response teams, emergency contacts, ngưỡng readiness — ngưỡng readiness ERW chưa có quyết định owner, xem §8). Toggle VI/EN đã test hoạt động, không hiển thị song ngữ dài dòng (mặc định VI — Q8 đã chốt). Đồng bộ UX V6.0 của app hiện tại: 5 không gian, progressive disclosure 3 tầng (file 04 §1.1, INT-07 tier 3 → app V6.0 Library; persona lưu ở `User.preferences` server-side).
- **S-05 (MUST-FIX-BEFORE-MVP, RTM):** watermark DEMO — file 08 trước vòng chốt chưa thể hiện watermark dù FRS PF-11.3 yêu cầu. Đã sửa ở vòng chốt: `gen_wireframes.py` thêm CSS `.demo-wm` (badge fixed góc phải trên) + ghi chú DEMO trên mỗi màn hình; tái sinh 2 lần giống hệt, md5 `3ee1dcdd5b90379c21a37300499ca168` (219.165 bytes); HTML sinh ra: 15 màn hình, 1 badge, 15 ghi chú DEMO; RTM S-05 → ĐÃ ĐÓNG. Ảnh chụp `shots/08-wm-s1.png`, `shots/08-wm-s5.png` đã xem trực tiếp.
- **File đã sửa:** `08-wireframes.html` + `gen_wireframes.py` (đọc cấu trúc mock mới: VIEW suy ra từ `contracts[]`/`contractRelationships[]`/`scorecardCompany[]`; S11 viết lại 4 đầu ra; S1/S6/S15 đúng trạng thái CC — CC-07 + CC-10 mất hiệu lực, CC-03 suy giảm; NTP-31 Do Not Use theo tiền kiểm Không đạt 58 + Contractual Status); `04-kien-truc-he-thong.html` §1.1/§8/§9.
- **Test:** TC-14.1–14.3 (toggle VI/EN 5 màn hình; AC-01: 10 câu hỏi mẫu ≤2 phút/câu, ≤1 màn hình), TC-21.x (ERW s15).
- **Bằng chứng:** ảnh chụp desktop 1920 + mobile 390 (`shots/final-wf-desktop.png`, `shots/final-wf-mobile.png`) — đã xem trực tiếp: badge DEMO góc phải trên, 6 nhóm điều hướng, toggle VI/EN, KPI 45 / 3.000 / TRIR 0,25 / LTIR 0,0833 / PTW 85/7 / NCR 23/5/4 / 1 Stop Work / 2 CC mất hiệu lực.
- **Điểm còn mở (RTM FIX-IN-PHASE, không chặn MVP):** S-02 (chưa có màn hình điều hướng tích hợp INT-05), S-03 (chưa có màn hình riêng xử lý `DuplicateCase`) — thuộc file 08, xem §8.

---

## V. RTM VÀ TEST

### V.1 RTM — 37 khoảng trống + 7 mâu thuẫn
- **Đính chính số học bản V1.0:** bản V1.0 ghi "33 mục (11+3+4+3+5+11)" nhưng cộng lại là **37** — cách đếm gốc không tính 4 nhóm PROPOSED (D-04…D-07) vào tổng. Bản V1.1 đếm đầy đủ **37 mục** và xử lý đủ cả 37 (RTM §4.1–§4.5).
- **Kết quả (RTM §4, sau vòng chốt — S-05 đã đóng):** ĐÃ ĐÓNG 23 · KHÔNG CÒN ÁP DỤNG 1 (W-08 — cơ chế G-1/G-2/G-3) · MUST-FIX-BEFORE-MVP 0 (còn mở) · FIX-IN-PHASE 11 · DEFERRED 2.
  - FIX-IN-PHASE (11): W-01 (workflow trùng lặp BR-09 — mô hình hóa trong file 06 trước khi code module trùng lặp), W-05 (luồng portal (d) chưa mô hình hóa trong file 06), W-06 (quy trình rà soát đổi phiên bản INT-06), W-09 (Requirement — file 06 chỉ có bảng tham số §1.1), W-10 (nhân sự <6 tháng — chỉ quy tắc đặc biệt 06 §3.5), D-03 (chưa có thực thể liên kết 59 quy trình), R-01 (file 07 chưa có dòng RACI i18n), R-02 (file 07 chưa có dòng RACI quản trị demo/vận hành), R-03 (INT-06 chưa có chủ sở hữu RACI), S-02, S-03 (xem §IV).
  - DEFERRED (2): W-11, S-04 (an ninh/cộng đồng — chờ Q10 SEC + X4 ISPS, đều PENDING PROJECT APPROVAL; test mức thiết kế TC-16.1/16.2 đã có).
- **Mâu thuẫn (RTM §5, C-01…C-07 — tất cả ĐÃ GIẢI QUYẾT, không còn mâu thuẫn mở):** C-01 (ai đóng NCR — Q3, `NCR_CLOSER`); C-02 (ngoại lệ Do Not Use — Q3, `DNU_EXCEPTION_GDDA`); C-03 (đầu mối SWMS — Q11, `SWMS_APPROVER`=`EPC_Mode2`); C-04 (từ vựng stage-gate NTP-27 — coordinator chốt "Đạt có điều kiện" ở vòng chốt V1.1, theo mock + TC-1.4; từ "Chưa đủ điều kiện" trong brief wave 2 cũ không dùng); C-05 (APR-002 ghi A1 phê duyệt SWMS trước Q11 — bản ghi demo lịch sử, không viết lại; test theo Q11 từ sau Q11); C-06 (PTW-1049 — đã sửa ở vòng chốt, xem §VI.2); C-07 (câu chữ `consequence` CC-07 — đã sửa ở vòng chốt, xem §VI.3).
- **Độ bao phủ (RTM §3, tính lại):** 13/22 hàng đầy đủ 7 tầng (mới: BR-02, BR-05, BR-06, O1, O5); 4 hàng còn ô trống (BR-09, BR-14, BR-15, O7); 5 hàng chỉ-một-phần (BR-10, BR-11, BR-12, BR-13, O4). Tầng Test: **0 hàng thiếu** (V1.0: 7 trống + 4 một phần). Tầng Database: 0 hàng phụ thuộc PROPOSED (5 thực thể đã chuẩn).
- **File đã sửa:** `requirements-traceability-matrix.md` (244 dòng — viết lại theo V1.1: §1 nguồn 43 thực thể / G0–G7 / 15 màn hình / 83 ca / §0.4 thẩm quyền; §2 22 hàng; §3 độ bao phủ; §4 37 khoảng trống; §5 C-01…C-07; §6; §7 nhật ký đối chiếu X-01…X-07).

### V.2 Bộ kiểm thử — 83 ca
- **Trạng thái: ĐÃ XỬ LÝ.** `11-test-nghiep-vu-e2e.md` (892 dòng): 14 ca viết lại/cập nhật lớn + **48 ca mới** = **83 ca** (21 nhóm — đếm bằng grep: 83 tiêu đề `### TC-` duy nhất, không trùng mã).
- **Viết lại:** TC-1.4 (Q-KT7, 3 trạng thái tách riêng), TC-3.2 (`SWMS_APPROVER`=`EPC_Mode2` + Owner hold point), TC-4.1 (tính lại R4: 23 NCR mở/4 quá hạn; phân biệt 76% toàn dự án vs 85% EPC-02 — bản V1.0 gộp nhầm), TC-4.2 (`NCR_CLOSER`), TC-5.1 (gỡ Stop Work + khôi phục Eligibility, bỏ "gỡ chặn cứng G-1"), TC-7.1 (4 đầu ra, tính lại R7), TC-7.2 (Q3 — chặn cả A1 quyết ngoại lệ một mình; NTP-31 `CHỜ TÍNH LẠI`), TC-7.4 (FAT → Eligibility Tạm đình chỉ toàn bộ + Contractual Đề xuất Do Not Use; Performance Rating vẫn tính số học), TC-10.2 (Q-KT3), TC-11.1 (4 đầu ra, không khóa scorecard), TC-11.2 (mô hình T_A10 + Q14, tính lại W1: 27,67 giờ → 86% → cờ vàng), TC-11.3 (stress test V1.1: 90,25h / 141,0% / 282,0%), TC-12.1 (G0–G7), TC-12.2 (C 62,5 theo band, CC-10 `Mất hiệu lực`).
- **Mới:** TC-2.4 (nhân sự <6 tháng), TC-4.4 (NCR Major), TC-6.3 (`MOC_GDDA_THRESHOLD` PROPOSED), TC-7.5 (AC-05), TC-7.6 (band edge 90/80/60 + N/A), TC-7.7 (TRIR/LTIR riêng + tái phát NCR Major hạ 1 band), TC-8.4 (AC-04 nhập 1 lần), TC-10.3 (offline), nhóm 13 TC-13.1–13.8 (tư vấn dự phòng), nhóm 14 TC-14.1–14.3 (i18n + AC-01), nhóm 15 TC-15.1–15.3 (Requirement Register), nhóm 16 TC-16.1–16.2 (an ninh/cộng đồng), nhóm 17 TC-17.1–17.3 (hồi quy app thật, chỉ-đọc), nhóm 18 TC-18.1–18.4 (Demo/Ops isolation), nhóm 19 TC-19.1–19.6 (đa hợp đồng, API/RLS + HMAC, idempotency, Gate hết hiệu lực, `Delegation`), nhóm 20 TC-20.1–20.6 (CC + Stop Work, PSSR X2, thiết bị X3), nhóm 21 TC-21.1–21.5 (offline conflict, backup RPO ≤24h/RTO ≤4h/99% demo, ERW, mô hình 4 biến + adoption ~52%, X6 24/27h).
- **Ca chặn cứng nghiệm thu mở rộng (§9):** TC-2.1/3.1/5.1/7.2/9.1/9.2/9.3 + TC-20.1/20.3/20.4/20.5 (mới V1.1). 10 ca chỉ chạy được trên môi trường thật (§8: TC-3.4, 5.2, 10.1, 10.2, 11.2, 11.3, 12.1, 17.1/17.2, 21.2, 13.2); 73 ca còn lại chạy trên dữ liệu giả lập.

### V.3 Bộ dữ liệu giao dịch giả lập — tính lại từ dữ liệu gốc
- **Trạng thái: ĐÃ XỬ LÝ.** `10-mock-transactions.json` (423.167 bytes, 902 records, 25 keys) + `10-kich-ban-du-lieu-gia-lap.md` cập nhật (bảng mirror phẳng → 2A pháp nhân / 2B hợp đồng / 2C quan hệ; §10 mô tả dataset giao dịch). Không thay thế `10-mock-data.json`, chỉ bổ sung bản ghi gốc.
- **Tính lại từ dữ liệu gốc (46/46 kiểm chứng PASS — Worker F1; coordinator kiểm chứng lại các tổng chính):** R1 TRIR EPC-02 0,34 (2 × 200.000 / 1.176.471); R2 LTIR 0,17; R3 PTW 85 mở / 7 quá hạn (EPC-01:1, EPC-02:3, EPC-03:2, NTP-02:1; 7/85 = 8,2% > ngưỡng tham số 5% → cờ đỏ); R4 NCR 23 mở / 5 Major / 4 quá hạn; R5 nhóm CC EPC-02 0đ (CC-07 mất hiệu lực); R6 toàn dự án TRIR/LTIR 0,25/0,0833 (6 recordable / 4.800.000 giờ); R7 EPC-02 62,5 hạng C; W1 T_A10 27,67 giờ → 86%.
- **7 lệch đã ghi trong F1, đã xử lý ở vòng chốt hoặc ghi rõ là hành vi hệ thống (xem §VI):** PTW-1049, PTW-1042, `gateApproverParam`, NCR-098, từ vựng NTP-27, CC-03, trường không dấu trong mock.

---

## VI. ĐỐI CHIẾU CHÉO + VÒNG CHỐT V1.1 (coordinator, 11/12/2026)

Các mâu thuẫn còn lại sau wave 2/3 đã được sửa trong vòng chốt, không để lại làm câu hỏi mở:

| # | Mâu thuẫn | Cách sửa | File/dòng | Trạng thái |
|---|---|---|---|---|
| VI.1 | PTW-TX-040 ghi sai là PTW quá hạn thứ 7 (EPC-02) trong file 11 TC-3.3 và file 10 §6.6/§9/§10 | PTW quá hạn thứ 7 đúng là **PTW-TX-017 (EPC-02)** — đã kiểm chứng trực tiếp từ `ptwRecords` (7 quá hạn: 1043 EPC-03, 1044 EPC-02, 1045 EPC-01, 1046 NTP-02, 1047 EPC-03, 1048 EPC-02, TX-017 EPC-02). TX-040 là EPC-03, "Đang thực hiện". Sửa ở file 10 (dòng 345, 404, 464, 562–564), file 11 (TC-3.3, §10 M-04), RTM C-06, transactions `meta.knownDiscrepancies` | 10-kich-ban-du-lieu-gia-lap.md; 11-test-nghiep-vu-e2e.md; requirements-traceability-matrix.md §5; 10-mock-transactions.json | ĐÃ XỬ LÝ |
| VI.2 | PTW-1049 trong mock-data ghi EPC-03 / Quá hạn — PTW quá hạn thứ 8, lệch tổng theo hợp đồng | PTW-1049 → `Dang thuc hien` + ghi chú V1.1; mock-data quá hạn = đúng 6 (1043–1048), khớp quần thể giao dịch 85/7 | 10-mock-data.json (~dòng 6311) + `meta.changelogV11` | ĐÃ XỬ LÝ |
| VI.3 | `consequence` CC-07 vẫn chữ V1.0 ("Scorecard EPC-02 bi khoa cung o muc toi da C") | Viết lại theo 4 đầu ra: CC mất hiệu lực → Critical Control Status 01 CC mất hiệu lực + Operating Eligibility Tạm dừng có điều kiện (điện tạm Z2, SW-014); Performance Rating không bị khóa hạng | 10-mock-data.json (~dòng 6417) | ĐÃ XỬ LÝ |
| VI.4 | `gateApproverParam` còn "CHỜ GIÁ TRỊ OWNER DECISION V1.1" ở 2 gateAssessments trong transactions | → "P-A sửa đổi (Q3 — DESIGN ACCEPTED: A2 xác nhận readiness thông thường; A1 quyết Đạt có điều kiện với tồn tại không trọng yếu)"; sửa notes; `meta.knownDiscrepancies` xóa 2 mục cũ, còn 3 mục (1 mục "Đã sửa ở V1.1" + PTW-1042 + NCR-098) | 10-mock-transactions.json (GATE-HĐ-EPC-02-2026-R2, GATE-HĐ-NTP-27-2026-R1) | ĐÃ XỬ LÝ |
| VI.5 | Từ vựng stage-gate NTP-27: "Đạt có điều kiện" (mock + TC-1.4) vs "Chưa đủ điều kiện" (brief wave 2 cũ) | Coordinator chốt "Đạt có điều kiện" làm từ chuẩn; cập nhật RTM C-04 → ĐÃ GIẢI QUYẾT, file 10 ghi chú bảng 2B, file 11 M-01, transactions notes + `meta.samplingMethod`. Không sửa `result: "Chưa đủ điều kiện"` của GATE-HĐ-NTP-33-2026-R1 — đó là kết quả thật của NTP-33 (R1+R7 chưa đạt), không phải vấn đề từ vựng NTP-27. "Chưa đủ điều kiện" vẫn là giá trị enum hợp lệ (NTP-33/39/40) | RTM §5 C-04; 10-kich-ban-du-lieu-gia-lap.md; 11-test-nghiep-vu-e2e.md §10 M-01; 10-mock-transactions.json | ĐÃ XỬ LÝ |
| VI.6 | S-05 watermark DEMO chưa hiển thị trên wireframe | Xem §IV (generator + tái sinh md5 `3ee1dcdd…`, ảnh s1/s5 đã xem) | gen_wireframes.py; 08-wireframes.html; RTM §4 S-05 | ĐÃ XỬ LÝ |
| VI.7 | File 12 còn marker "CHỜ GIÁ TRỊ OWNER DECISION V1.1" cho đơn giá kích hoạt/nhà tư vấn ký khung | → PENDING PROJECT APPROVAL (OWNER DECISION V1.1 không đặt giá này; 300 triệu chưa duyệt) | 12-phan-tich-workload.md dòng 408, 582 | ĐÃ XỬ LÝ |
| VI.8 | Tham chiếu cũ: decision-register (dòng 5, 754), 00-trinh-duyet-tong-the (§4 dòng 44, §6 dòng 72), README (dòng 19) vẫn ghi phiếu `00-phieu-quyet-dinh.md` là "bản v1 (CHỜ ANH CHỐT)" trong khi phiếu đã cập nhật V1.1 ở wave 2 (32 dòng "Anh chốt") | Sửa cả 3 file về trạng thái đúng; 00-trinh-duyet §1/§6 + §2/§3/§5 đã viết lại theo số liệu V1.1 ở vòng chốt (EPC-02 C 62,5 theo band; NTP-27 Đang thi công; 83 ca; RTM 37 khoảng trống) | decision-register.md; 00-trinh-duyet-tong-the.md; README.md | ĐÃ XỬ LÝ |
| VI.9 | Cảnh báo đỏ màn hình S5 trong `gen_wireframes.py` dòng 510 liệt kê cứng PTW-1049 là PTW quá hạn thứ 7 | Sửa thành PTW-TX-017, tái sinh lại 2 lần (md5 sau sửa là md5 đã ghi ở §IV), chụp lại s5 xác nhận đúng | gen_wireframes.py dòng 510; 08-wireframes.html | ĐÃ XỬ LÝ |

**Các lệch còn lại được ghi rõ là hành vi hệ thống / dữ liệu mẫu, không phải lỗi:** PTW-1042 (expiry 10/12 19:00 nhưng status vẫn "Đang thực hiện" tại snapshot 11/12 07:00 — hệ thống thật phải tự chuyển Quá hạn khi hết hạn; trạng thái trong file giao dịch là chuẩn đếm); NCR-098 (due 05/12, status Chờ xác minh — không tính quá hạn theo quy tắc trạng thái + ngày, xem R4); APR-002 (bản ghi demo ghi A1 phê duyệt SWMS trước khi Q11 chốt — lịch sử demo, không viết lại; test theo Q11 từ sau Q11).

---

## VII. KIỂM CHỨNG TRƯỚC KHI NỘP (coordinator chạy thật, 11/12/2026)

1. **Tái sinh ERD:** `python3 gen05.py` 2 lần → 43 thực thể, md5 `0426588f826eba45e33e8a5788502a22` cả 2 lần (khớp báo cáo Worker G).
2. **Tái sinh wireframe:** `python3 gen_wireframes.py` 2 lần → 219.165 bytes, md5 `3ee1dcdd5b90379c21a37300499ca168` cả 2 lần; 15 màn hình, 1 badge `.demo-wm`, 15 ghi chú DEMO.
3. **Ảnh chụp headless Chromium (cổng 9222, `cdp-shot.js`):** ERD desktop 1920 + mobile 390, wireframe desktop 1920 + mobile 390 (`shots/final-erd-desktop.png`, `shots/final-erd-mobile.png`, `shots/final-wf-desktop.png`, `shots/final-wf-mobile.png`) — đã xem trực tiếp 2 ảnh desktop: ERD render đủ 43 bảng; wireframe home render đúng (badge DEMO, 6 nhóm, toggle VI/EN, KPI khớp mock). Ảnh mobile: ERD bảng rộng tràn ngang (hành vi có sẵn, đã ghi từ wave 2), wireframe mobile đã chụp.
4. **Mock data:** cả 2 file JSON hợp lệ; 45 pháp nhân / 46 hợp đồng / 41 quan hệ; lao động đỉnh 3.000; PTW mở 85 / quá hạn 7 (đúng danh sách §VI.1); NCR mở 23 / Major 5 / quá hạn 4; sự cố recordable 6; `hardGateLocked` không còn là key dữ liệu.
5. **Tính lại từ dữ liệu gốc:** R1–R7 + W1 trong `10-mock-transactions.json` → `recomputation` đều `match: true` (TRIR EPC-02 0,34; LTIR 0,17; toàn dự án 0,25/0,0833; EPC-02 62,5 hạng C; W1 27,67 giờ → 86%).
6. **Grep toàn thư mục:** `CHỜ GIÁ TRỊ` = 0; "cần/chờ worker mock" = 0; "cần điều phối viên chốt" = 0; `PTW-TX-040` còn 6 chỗ — 5 chú thích đính chính/lịch sử ghi rõ TX-040 không phải quá hạn + 1 bản ghi gốc PTW-TX-040 (EPC-03, "Đang thực hiện") — đúng dữ liệu. Mọi lần nhắc G-1/G-2/G-3 trong hồ sơ V1.1 đều mang chú thích "đã xóa ở V1.1" hoặc là đối chiếu cũ → mới; không còn quy tắc nào còn hiệu lực.
7. **An toàn trước khi push (repo public):** quét không có secret, không khóa API, không PII thật (xem §IX).

## VIII. ĐIỂM CÒN MỞ — phân loại theo mức chặn (không phải lỗi chưa sửa)

**MUST-FIX-BEFORE-MVP còn mở: 0.**

**FIX-IN-PHASE (11, RTM §4):** W-01, W-05, W-06, W-09, W-10, D-03, R-01, R-02, R-03, S-02, S-03 (chi tiết ở §V.1) — việc của file 06/07/08 trong giai đoạn làm, không chặn MVP, không chặn re-review.

**DEFERRED (2, RTM §4):** W-11, S-04 — chờ Q10 (SEC) + X4 (ISPS), đều PENDING PROJECT APPROVAL.

**PENDING PROJECT APPROVAL (chưa phải phê duyệt vận hành — không dùng làm căn cứ chặn/phạt/vận hành thật):**
- `MOC_GDDA_THRESHOLD` — PROPOSED, không nằm trong 32 quyết định (06 §3.5/§4.4, 07 §0.4.1; test TC-6.3).
- Ngưỡng/band K-1..K-9, mốc band K-3 (09 §8); ngưỡng readiness ERW (08 S15, 02 FR-9.10, 04 §1.1).
- SEC (Q10 — cam kết BQLDA + ngân sách nằm ở đâu); ISPS (X4 — xác nhận phạm vi với cảng vụ); diện đội PCCC (X5 — không cố định 25 thành viên); ngân sách khung tư vấn 300 triệu ((c)); SLA vận hành thật (Q-KT1); mốc sự cố 5d/20d/60d theo NSRP-0120 (Q12 — TO BE CONFIRMED); thang điểm/ngưỡng tiền kiểm T-1 (mẫu 423-01 chưa đối chiếu bản chính thức — Q2); dùng dữ liệu cá nhân thật (Q-KT6); điều khoản hợp đồng EPC về portal ((d)); trọng số demo 30/25/15/15/15 (DEMO PARAMETER — (b)); TRIR 0,18 chỉ là tham chiếu lịch sử (Q6).
- File 07 §1 dùng số hiệu IOGP GĐ1–GĐ8 vs file 06 G0–G7 — dùng bảng ánh xạ 06 §2 (không phải lỗi chặn).

## IX. FILE ĐÃ SỬA / THÊM TRONG V1.1 (đẩy lên nhánh review)

Thư mục `docs/design/contractor-command-center/` (nhánh `design/contractor-command-center-v1`):

| File | Thay đổi V1.1 |
|---|---|
| `README.md` | Cập nhật V1.1 + trạng thái READY FOR DESIGN RE-REVIEW; sửa tham chiếu phiếu cũ (vòng chốt) |
| `00-trinh-duyet-tong-the.md` | Viết lại §1/§6 + §2/§3/§5 theo số liệu V1.1 (vòng chốt) |
| `00-phieu-quyet-dinh.md` | V1.1 — đủ 32 quyết định có giá trị thật |
| `01-brs.md` (581 dòng) | Hợp nhất toàn bộ V1.1; §10 viết lại đủ 32 quyết định |
| `02-frs.md` (429 dòng) | Như trên ở tầng FRS; PF-10.6, FR-9.10, FR-6.5/FR-9.8/FR-10.5 mới |
| `03-dau-viec-ma-tran-chuc-nang.md` (371 dòng) | 74 đầu việc (70 → 74) |
| `04-kien-truc-he-thong.html` (534 dòng) | 15 màn hình + 6 nhóm; ERW; i18n; bảo mật 10 mục; RC-15 HMAC |
| `05-database-schema-erd.html` + `gen05.py` | 43 thực thể; §9 chứng minh; RC-15 HMAC; `ContractMode`; scorecard 5 nhóm |
| `06-workflow-state-machine.md` (634 dòng) | G0–G7; CC 6 trạng thái §0.4; tham số thẩm quyền; backend-enforced |
| `07-raci-role-permission-matrix.md` (487 dòng) | §0.4.1 nguồn thẩm quyền duy nhất; C-01/C-02/C-03 |
| `08-wireframes.html` + `gen_wireframes.py` | 15 màn hình, 6 nhóm, ERW, VI/EN, watermark DEMO (S-05) |
| `09-kpi-scorecard-canh-bao.md` (615 dòng) | §3 viết lại 4 đầu ra; CC 6 trạng thái §3.5; xóa G-1/G-2/G-3 |
| `10-kich-ban-du-lieu-gia-lap.md` (581 dòng) | Mirror 2A/2B/2C; PTW-TX-017; §10 dataset giao dịch |
| `10-mock-data.json` | Patch P-01..P-10 + vòng chốt (PTW-1049, CC-07, changelogV11 12 dòng) |
| `10-mock-transactions.json` (mới, V1.1) | 902 records, 25 keys; recomputation R1–R7/W1 |
| `11-test-nghiep-vu-e2e.md` (892 dòng) | 83 ca (14 viết lại + 48 mới) |
| `12-phan-tich-workload.md` (618 dòng) | Ngưỡng adoption ~52%; mô hình 4 biến; X6 24/27h; §6.3/§10 tư vấn dự phòng; marker giá → PENDING PROJECT APPROVAL |
| `requirements-traceability-matrix.md` (244 dòng) | Viết lại V1.1; 37 khoảng trống; C-01…C-07 đã giải quyết |
| `decision-register.md` (752 dòng) | V1.1 — 32 khối 6 trường; phụ lục §7 + ghi chú V1.1 |
| `owner-decision-v1.1-source.md` (541 dòng) | Toàn văn OWNER DECISION V1.1 (không đổi — nguồn) |
| `REVIEW-RESPONSE.md` (mới, V1.1) | Tài liệu này |

**Không đẩy:** `shots/` (ảnh PNG nhị phân — snapshot-push chỉ nhận text), `__pycache__/`, file app hiện tại, sync record của main. Không merge main, không deploy production, không chi phí hạ tầng.

## X. NHỮNG GÌ KHÔNG LÀM (ngoài phạm vi review)

- Không viết code app, không triển khai production, không tạo dịch vụ trả phí, không dùng dữ liệu thật.
- Không sửa cấu trúc/nội dung app hiện tại (thanghse.vercel.app, main `692beeae` không đổi).
- Không tự chọn giá trị cho các điểm PENDING PROJECT APPROVAL (§VIII); không tuyên bố APPROVED / PRODUCTION READY / OPERATIONALLY APPROVED cho bất kỳ quyết định nào.
- 10 ca test chỉ chạy được trên môi trường thật (file 11 §8) chưa chạy — chờ môi trường thật.
- Prototype V6.0 UX (`ux-v6/`) là luồng riêng, không thuộc đợt đẩy này.

---

*Người lập: điều phối viên V1.1 (coordinator) — tổng hợp từ Worker A (data model), B (scorecard/CC/workload), C (authority/security), D (wireframe UX), E (Decision Register + README), F1 (transaction mock data), F2 (RTM + test E2E), G (hợp nhất wave 2), Closer (vòng chốt) — 11/12/2026. Trạng thái: READY FOR DESIGN RE-REVIEW.*
