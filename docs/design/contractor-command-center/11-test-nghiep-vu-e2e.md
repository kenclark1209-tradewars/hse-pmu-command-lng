# 11 — BỘ TEST NGHIỆP VỤ END-TO-END
## Contractor Command Center — LNG Nghi Sơn (phía chủ đầu tư)

| | |
|---|---|
| **Trạng thái** | **THIẾT KẾ — CHƯA PHÊ DUYỆT.** Bộ test thiết kế, chưa chạy trên môi trường thật. |
| **Ngày** | 11/12/2026 |
| **Phiên bản** | **V1.1 — 11/12/2026.** Cập nhật theo verdict Independent Design Review (REVISE BEFORE IMPLEMENTATION) và OWNER DECISION V1.1 (32 quyết định, `owner-decision-v1.1-source.md`). Trạng thái hồ sơ: **READY FOR DESIGN RE-REVIEW** — không tuyên bố PRODUCTION READY / OPERATIONALLY APPROVED. |
| **Nhóm** | Quy tắc – Dữ liệu – Kiểm thử |
| **Dữ liệu test** | `10-mock-data.json` (V1.1, patch P-01..P-10) + `10-mock-transactions.json` (**902 records, 25 keys** — bản ghi giao dịch gốc để **tính lại** KPI từ dữ liệu gốc, không chỉ so sánh số tổng hợp lưu sẵn) + `10-kich-ban-du-lieu-gia-lap.md` (KB-01…KB-10). Toàn bộ GIẢ ĐỊNH. |
| **Môi trường test** | Xem §8 — ghi rõ ca nào CHỈ kiểm thử được khi có môi trường vận hành thật. **Không tuyên bố công cụ đạt yêu cầu vận hành nếu chưa chạy các ca đó.** |

## Thay đổi V1.1 (11/12/2026) — đọc trước khi chạy bộ test

| # | Thay đổi | Ảnh hưởng tới bộ test |
|---|---|---|
| 1 | **Cơ chế khóa hạng G-1/G-2/G-3 ĐÃ XÓA** (OWNER DECISION V1.1 Q2 + (b)). Scorecard tách thành **4 đầu ra riêng biệt** (file 09 §3.3): Performance Rating / Critical Control Status / Operating Eligibility / Contractual Status. Không đầu ra nào khóa hay ghi đè đầu ra khác. | Viết lại TC-7.1 / TC-7.4 / TC-11.1. Mọi lần nhắc G-1/G-2/G-3 trong file này chỉ còn là **chú thích lịch sử "đã xóa ở V1.1"**, không còn quy tắc nào còn hiệu lực. Điểm tổng EPC-02 tháng T18 là **62,5 → hạng C theo band điểm** (không phải 84,95 rồi khóa xuống C như V1.0). |
| 2 | **Thẩm quyền chốt theo Q3/Q11** — nguồn duy nhất file 07 §0.4: `GATE_APPROVER` = A2 thường / A1 có điều kiện (P-A sửa đổi); `NCR_CLOSER` = `A6_thuong_A1_Major`; `SWMS_APPROVER` = `EPC_Mode2`; Do Not Use/ngoại lệ do **cấp có thẩm quyền hợp đồng / GĐDA** quyết (A6 đánh giá, A1 ý kiến HSE); tham số boolean `DNU_EXCEPTION_GDDA` **đã thay thế**. Chỉ `MOC_GDDA_THRESHOLD` vẫn PROPOSED (không nằm trong 32 quyết định). | Viết lại TC-4.2 (+ TC-4.4 mới cho NCR Major), TC-7.2, TC-3.1/TC-3.2. Mâu thuẫn RTM §5 C-01/C-02/C-03 **đã giải quyết** (xem §10). |
| 3 | **Vòng đời hợp đồng G0–G7** (file 06 §2) thay 8 giai đoạn IOGP cũ; mỗi cổng có `GateAssessment` + `GateItem` R1–R14 theo từng hợp đồng. File 07 §1 vẫn đánh số RACI theo GĐ1–GĐ8 của IOGP — khi đối chiếu dùng **bảng ánh xạ ở file 06 §2** (G0≈GĐ1, G1≈GĐ2, G2≈GĐ3, G3≈GĐ4+GĐ5, G4≈đầu GĐ6, G5≈GĐ6, G6≈GĐ7, G7≈GĐ8), không tự đổi tên tiêu đề file 07. | TC-12.1 viết lại theo G0–G7. |
| 4 | **Critical Control 6 trạng thái** (Q-KT5): Chưa xác minh / Có hiệu lực / Suy giảm / Mất hiệu lực / Chờ xác minh lại / Hết hiệu lực; state machine T-01..T-15 (file 09 §3.5). **CC-10 Mất hiệu lực** (máy đo khí hết hạn hiệu chuẩn 02/12 → dừng hàn cắt Z3); **CC-03 Suy giảm** đúng chuẩn (chức năng chính đạt + biện pháp bù trừ đã xác minh, tối đa 7 ngày, A6 xác nhận). Quy tắc cứng: **Suy giảm KHÔNG phải ngoại lệ cho điều kiện an toàn bắt buộc.** | Nhóm 20 mới (TC-20.1…TC-20.6). |
| 5 | **Q-KT7 — tiền kiểm hết hạn ≠ đình chỉ thi công.** Tách 3 trạng thái: Prequalification Status / Contract Lifecycle / Operating Eligibility. NTP-27: PQ-NTP-27 `Hết hạn`, HĐ-NTP-27-2026 vẫn `Đang thi công`, stage-gate trong mock là `Đạt có điều kiện` (xem ghi chú §10 mục M-01: đã chốt ở V1.1 (11/12/2026) dùng 'Đạt có điều kiện'; từ 'Chưa đủ điều kiện' trong brief Wave 2 cũ không dùng nữa). | Viết lại TC-1.4. |
| 6 | **Q-KT6 (RC-15):** không lưu số CCCD/hộ chiếu gốc; Worker ID nội bộ; chống trùng bằng **HMAC có khóa bí mật ở backend**, không dùng hash thường; hash/HMAC **không phải dữ liệu ẩn danh**. | Nhóm 19 (TC-19.3) + TC-18.x. |
| 7 | **Scorecard (b):** trọng số demo 30/25/15/15/15 (DEMO PARAMETER); band điểm minh bạch thay nội suy tuyến tính; **không cho 100 điểm khi không có dữ liệu** (N/A + chuẩn hóa lại trọng số; ≥ 2 thành phần N/A thì không công bố hạng Performance Rating); **TRIR/LTIR hiển thị riêng** cùng mẫu số giờ + nhãn chất lượng dữ liệu, không chấm vào hạng. | TC-7.6/TC-7.7 mới (band edge 90/80/60 + N/A). |
| 8 | **Q14 + (c) + (d) + X6:** kích hoạt dự phòng khi **dự báo** vượt 85–90% năng lực (không chờ 3 tháng; 3 tháng là mốc đánh giá lại); (c) kích hoạt ngay khi dự báo thiếu người cho công việc trọng yếu — stress test 90,25h nhu cầu / thiếu 26,25h khi 1 người nghỉ / thiếu 58,25h khi 1 nghỉ + 1 xử sự cố; ngân sách khung tư vấn 300 triệu **CHƯA phê duyệt**; X6 báo cáo cả 24h (đầu việc đã liệt kê) và 27h (baseline bảo thủ), 3h chưa giải trình thể hiện riêng dạng dự phòng, không tạo đầu việc giả; mục tiêu demo 90% giao dịch qua portal + 90% hồ sơ đạt ngay lần đầu là **mục tiêu đề xuất, chưa phải cam kết hợp đồng**. | Viết lại TC-11.2/TC-11.3; Nhóm 13 mới (TC-13.1…TC-13.8 theo đặc tả file 12 §10); TC-21.4/TC-21.5. |
| 9 | **PSSR (X2) + thiết bị (X3):** không Ready for Startup nếu điều kiện bắt buộc chưa đạt; **không nút override** cho tồn tại trọng yếu; không xác nhận thiết bị đủ điều kiện khi thiếu đăng ký/kiểm định/chứng nhận bắt buộc. | Nhóm 20 (TC-20.4/TC-20.5). |
| 10 | **Offline (Q-KT3):** giữ đủ phiên bản xung đột để người có thẩm quyền phân xử; **không tự ghi đè phê duyệt/trạng thái an toàn**; không phê duyệt huy động, gỡ dừng việc hay thay đổi ngưỡng kiểm soát trên dữ liệu offline chưa xác nhận. 5 thực thể PROPOSED đã duyệt thành chuẩn: Complaint, Delegation, Notification, DuplicateCase, KpiSnapshot. | Viết lại TC-10.2 + TC-10.3 mới. |
| 11 | **Đa hợp đồng (Q1/X1, P0-01):** pháp nhân ≠ hợp đồng; `ContractMode` + `ContractRelationship` theo từng hợp đồng; cùng một pháp nhân có thể làm thầu phụ cho nhiều EPC (NTP-02: HĐ-NTP-02-2026 cho EPC-02 + HĐ-NTP-02B-2026 cho EPC-03). Scorecard chấm theo hợp đồng trước, tổng hợp lên pháp nhân theo file 09 §3.8. | Nhóm 19 mới (TC-19.1…TC-19.6). |
| 12 | **ERW (a) + i18n (Q8) + Demo/Ops (Q4):** Emergency Readiness Workspace riêng cho A8 (file 08 màn hình s15, view chỉ-đọc dùng chung dữ liệu); toggle VI/EN toàn giao diện vận hành chính (file 08); Demo/Ops tách riêng database, storage, credentials, quyền truy cập. | Nhóm 14 (TC-14.x), Nhóm 18 (TC-18.x), TC-20.x liên quan ERW (xem TC-16.x/TC-21.x). |

## Quy ước

- **Mã ca:** TC-x.y (x = nhóm luồng, y = số thứ tự). Mỗi ca: luồng liên quan → điều kiện tiên quyết → các bước → kết quả kỳ vọng → tiêu chí pass/fail.
- **Vai trò test:** dùng đúng mã vai trò V4-A (A1, A2, A4, A6, A9, A10, B1/B2/B3, SEC) + vai trò EPC/NTP. Tên người trong dữ liệu mẫu là GIẢ ĐỊNH.
- **Từ vựng trạng thái chuẩn** (V1.1, theo file 06 §0.4): vòng đời **theo từng hợp đồng** G0–G7 (`Đã trao thầu` → `Đang huy động` → `Đang thi công` → `Đang rút quân` → `Đã đóng hợp đồng` + `Tạm đình chỉ` là trạng thái hợp đồng); tiền kiểm (Đạt / Đạt có điều kiện (HSEIP) / Không đạt / Hết hạn); stage-gate (`GateAssessment`/`GateItem` R1–R14: Chưa đủ điều kiện / Đủ điều kiện / Đạt có điều kiện / Từ chối); PTW (Dự thảo / Đã cấp / Đang thực hiện / Quá hạn / Đóng / Vi phạm); NCR (Mở / Đang khắc phục / Chờ xác minh / Đóng / Quá hạn; mức Major/Minor/Observation); CAPA (Mở / Đang thực hiện / Chờ xác minh hiệu quả / Đóng / Quá hạn); Stop Work (Đang dừng / Đã gỡ); MoC (Đề xuất / Đang đánh giá / Đã phê duyệt / Đã thực hiện / Từ chối); **CriticalControl 6 trạng thái** (Chưa xác minh / Có hiệu lực / Suy giảm / Mất hiệu lực / Chờ xác minh lại / Hết hiệu lực); **scorecard 4 đầu ra** — Performance Rating (hạng A/B/C/D theo band, ngưỡng A≥90 / B≥75 / C≥60 / D<60 — PROPOSED, K-3), Critical Control Status, Operating Eligibility (`Được phép làm việc` / `Tạm dừng có điều kiện` / `Tạm đình chỉ toàn bộ` / `Không được xét thầu mới`), Contractual Status (`Bình thường` / `Yêu cầu HSEIP` / `Đề xuất Do Not Use` / `Do Not Use`).
- **Tính lại từ dữ liệu gốc (quy tắc mới V1.1):** ca nào ghi "TÍNH LẠI" thì kết quả kỳ vọng phải được tính trực tiếp từ bản ghi gốc trong `10-mock-transactions.json` (mảng `incidents`, `workHoursRecords`, `ptwRecords`, `ncrOpenRecords`, `verificationChecks`, `trainingRecords`, `scorecardInputsEPC02`, khối `recomputation` R1–R7/W1), **không** đọc số tổng hợp lưu sẵn trong `10-mock-data.json` rồi so sánh với chính nó. Ví dụ: TRIR EPC-02 = 2 × 200.000 / 1.176.471 = **0,34** (R1); LTIR EPC-02 = 1 × 200.000 / 1.176.471 = **0,17** (R2); TRIR/LTIR toàn dự án = **0,25 / 0,0833** (6 ca recordable / 4.800.000 giờ, R6); điểm tổng EPC-02 = 0×30% + 100×25% + 75×15% + 75×15% + 100×15% = **62,5** (R7).
- **Pass = đạt TẤT CẢ các điểm trong "Kết quả kỳ vọng".** Một điểm sai = ca FAIL. Không có "pass một phần".
- **Lịch sử demo không viết lại:** bản ghi `APR-002` trong mock ghi A1 phê duyệt SWMS ngày 03/12/2026 — đó là bản ghi demo ghi lại **trước khi Q11 chốt** (`SWMS_APPROVER` = `EPC_Mode2`). Test kiểm tra theo Q11 đối với mọi phê duyệt SWMS **từ sau Q11**; không yêu cầu sửa bản ghi APR-002, không dùng APR-002 làm bằng chứng Q11 đã áp dụng trước ngày chốt (xem §10 mục M-02).

---

## NHÓM 1 — TIỀN KIỂM (Prequalification)

### TC-1.1 — Tiền kiểm Đạt → vào danh sách mời thầu

- **Luồng liên quan:** Phân hệ (2) Contractor Digital Passport 360° + (3) Prequalification, Tender Assessment & Contractual Obligations. Kịch bản KB-01 (chiều đạt).
- **Điều kiện tiên quyết:** Nhà thầu NTP-39 (GIẢ ĐỊNH) đã nộp đủ hồ sơ tiền kiểm; A6 là người chấm.
- **Các bước:** (1) A6 chấm bảng câu hỏi tiền kiểm (10 yếu tố IOGP 510 — thang điểm PROPOSED, xem nghiên cứu §6.5 Q2; mẫu 423-01 chưa đối chiếu bản chính thức — file 06 §4.4 mục 6); (2) điểm 82 ≥ ngưỡng đạt (tham số, PROPOSED); (3) A6 bấm "Đạt"; (4) hệ thống chuyển lifecycle hợp đồng sang `Đã trao thầu` (vòng đời theo hợp đồng G0–G7, không còn vòng đời cấp pháp nhân).
- **Kết quả kỳ vọng:** Prequalification.status = `Đạt`, điểm 82 được lưu kèm từng mục chấm + lý do; lifecycle hợp đồng = `Đã trao thầu`; nhà thầu xuất hiện trong danh sách mời thầu; `AuditTrailEntry` ghi người chấm + thời gian.
- **Tiêu chí pass/fail:** PASS khi cả 4 điểm trên đúng. FAIL khi: điểm không lưu được từng mục, hoặc lifecycle không chuyển, hoặc nhà thầu chưa Đạt đã xuất hiện trong danh sách mời thầu.

### TC-1.2 — Tiền kiểm Không đạt → loại, có phản hồi lý do

- **Luồng liên quan:** Phân hệ (2) + (3). Kịch bản KB-01.
- **Điều kiện tiên quyết:** NTP-38 (GIẢ ĐỊNH): prequal Không đạt (55 điểm), stageGate Từ chối.
- **Các bước:** (1) A6 chấm, điểm 55 < ngưỡng đạt; (2) A6 bấm "Không đạt", ghi lý do từng mục không đạt; (3) hệ thống gửi phản hồi cho nhà thầu.
- **Kết quả kỳ vọng:** Prequalification.status = `Không đạt` + lý do đầy đủ từng mục; lifecycle giữ `Tiền kiểm` (chưa trao thầu), không chuyển `Đang huy động`; nhà thầu KHÔNG xuất hiện trong danh sách mời thầu; không có PTW/NCR nào được tạo cho NTP-38.
- **Tiêu chí pass/fail:** PASS khi cả 4 điểm đúng. FAIL khi: thiếu lý do, hoặc nhà thầu Không đạt vẫn vào được danh sách mời thầu.

### TC-1.3 — Tiền kiểm Đạt có điều kiện (HSEIP) → vào danh sách nhưng chưa được huy động

- **Luồng liên quan:** Phân hệ (2) + (3) + (4) Mobilization. Kịch bản KB-02.
- **Điều kiện tiên quyết:** EPC-02 (GIẢ ĐỊNH): prequal "Đạt có điều kiện (HSEIP)" 74 điểm.
- **Các bước:** (1) A6 lập HSEIP kèm deadline từng điều kiện; (2) EPC-02 được vào danh sách mời thầu; (3) thử chuyển lifecycle sang `Đang huy động` khi HSEIP chưa đóng hết.
- **Kết quả kỳ vọng:** EPC-02 có HSEIP với deadline rõ ràng; lifecycle được vào danh sách mời thầu NHƯNG bị chặn ở `Đang huy động` cho tới khi đóng đủ điều kiện stage-gate; cảnh báo T-7 trước deadline từng điều kiện (quy tắc R-02); quá deadline chưa đóng → stage-gate chuyển `Từ chối` + cảnh báo A1.
- **Tiêu chí pass/fail:** PASS khi chặn huy động hoạt động đúng + cảnh báo T-7 hoạt động. FAIL khi: nhà thầu Đạt có điều kiện huy động được khi chưa đóng điều kiện.

### TC-1.4 — Tiền kiểm Hết hạn → chặn thầu mới/huy động mới, KHÔNG đình chỉ thi công đang chạy (Q-KT7)

- **Luồng liên quan:** Phân hệ (2) + (3). Kịch bản KB-02 (biến thể). **Viết lại V1.1 theo Q-KT7** — bản V1.0 ghi NTP-27 bị "Tạm đình chỉ" là sai, đã thay thế.
- **Điều kiện tiên quyết:** NTP-27 (GIẢ ĐỊNH): PQ-NTP-27 `Hết hạn` (HSE Plan DOC-003 hết hạn 30/11/2026); HĐ-NTP-27-2026 `Đang thi công`; stage-gate `Đạt có điều kiện` (giá trị trong mock sau patch P-01..P-10; xem §10 M-01).
- **Các bước:** (1) hệ thống quét hạn tiền kiểm (quy tắc R-01); (2) kiểm tra 3 trạng thái tách riêng: Prequalification Status = `Hết hạn`, Contract Lifecycle = `Đang thi công`, Operating Eligibility = `Được phép làm việc` (phạm vi hợp đồng hiện tại); (3) thử đưa NTP-27 vào danh sách mời thầu mới; (4) thử huy động thêm lao động/phạm vi mới cho NTP-27; (5) NTP-27 nộp hồ sơ tái thẩm định; (6) A6 chấm lại.
- **Kết quả kỳ vọng:** (a) 3 trạng thái hiển thị **tách riêng, không gộp** — hết hạn tiền kiểm **không** tự đổi lifecycle thành `Tạm đình chỉ`, không đổi Operating Eligibility thành đình chỉ; (b) NTP-27 bị **chặn khỏi danh sách mời thầu mới** và **chặn huy động mới** thuộc phạm vi bị ảnh hưởng; (c) công việc đang thi công theo HĐ-NTP-27-2026 **tiếp tục** (không tự dừng), kèm yêu cầu tái đánh giá năng lực + đánh giá ngay tác động thực tế đến điều kiện an toàn; (d) sau tái thẩm định Đạt → Prequalification Status quay lại `Đạt` + mở chặn thầu mới/huy động mới.
- **Tiêu chí pass/fail:** PASS khi cả 4 điểm đúng. FAIL khi: hết hạn tiền kiểm tự động đình chỉ thi công đang chạy, hoặc 3 trạng thái bị gộp thành một cờ duy nhất, hoặc nhà thầu hết hạn vẫn nhận được việc mới.

---

## NHÓM 2 — STAGE-GATE HUY ĐỘNG (Mobilization Readiness)

### TC-2.1 — Stage-gate khóa cứng khi thiếu checklist (luồng chuẩn của khóa cứng)

- **Luồng liên quan:** Phân hệ (4) Mobilization & Readiness Stage-Gate (G3 — `GateAssessment`/`GateItem` R1–R14 theo từng hợp đồng, file 06 §3.2). Kịch bản KB-03.
- **Điều kiện tiên quyết:** NTP-33 (GIẢ ĐỊNH): `GateAssessment` `Chưa đủ điều kiện`; thiếu HSE Plan đã phê duyệt + induction chưa đủ 100%.
- **Các bước:** (1) NTP-33 nộp HSSE Plan; (2) A6/A2 rà checklist huy động qua từng `GateItem` R1–R14: HSSE Plan 30 ngày (0250 §8.7 — VERIFIED), SWMS ≥7 ngày (0250 §8.3), bảo hiểm (0250 §5.8), nhân sự HSE 1:50/ca (0250 §5.6), induction + thẻ ID (0210 §2), thiết bị đã đăng ký, pre-mobilisation audit, readiness review; (3) thử bấm "Cho phép làm việc" khi còn thiếu 1 mục — thử bằng cả A2 (thường) và A1 (có điều kiện); (4) kiểm tra backend từ chối khi actor không khớp `GATE_APPROVER` hiện hành (Q3, file 07 §0.4.1; 2 đánh giá GATE EPC-02 R2 và NTP-27 R1 trong mock đã sửa ở V1.1 (11/12/2026): ghi Q3 P-A sửa đổi — xem §10 M-03).
- **Kết quả kỳ vọng:** nút "Cho phép làm việc" **bị khóa (không bấm được)** khi còn thiếu bất kỳ mục bắt buộc nào (R1 HSSE Plan, R3 SWMS, R6 nhân sự HSE 1:50, R7 induction/thẻ ID, R12 HSEIP là khóa cứng tuyệt đối — file 06 §3.2 chuyển 2.3); lifecycle giữ `Đang huy động`; hệ thống liệt kê rõ mục nào còn thiếu (từng `GateItem` + bằng chứng); khi đủ checklist → `GateAssessment` `Đủ điều kiện` → lifecycle `Đang thi công`.
- **Tiêu chí pass/fail:** PASS khi khóa hoạt động với từng mục thiếu (thử thiếu từng mục một, không chỉ thiếu tất cả). FAIL khi: thiếu 1 mục mà vẫn bấm được "Cho phép làm việc".

### TC-2.2 — Stage-gate Đạt có điều kiện → huy động có điều kiện, có deadline bổ sung

- **Luồng liên quan:** Phân hệ (4). Kịch bản KB-02/KB-03.
- **Điều kiện tiên quyết:** NTP-35 (GIẢ ĐỊNH): `GateAssessment` `Đạt có điều kiện`.
- **Các bước:** (1) **A1** (không phải A2) cho phép huy động có điều kiện kèm danh sách điều kiện + deadline bổ sung (≤ 14 ngày — PROPOSED, file 06 §3.2 chuyển 2.3) + phạm vi được phép làm việc ghi rõ; (2) NTP-35 huy động trong phạm vi đã ghi; (3) quá deadline chưa bổ sung.
- **Kết quả kỳ vọng:** điều kiện + deadline + **phạm vi được phép** được ghi rõ trong hồ sơ stage-gate; chỉ tối đa 2 mục chưa đủ, tất cả đều là mục không trọng yếu, khắc phục được sau, không thuộc 5 mục khóa cứng tuyệt đối (R1/R3/R6/R7/R12); cảnh báo trước deadline; quá deadline → `GateAssessment` tự chuyển `Chưa đủ điều kiện` + cảnh báo A2 + Stop Work phạm vi liên quan.
- **Tiêu chí pass/fail:** PASS khi cả 3 điểm đúng + người bấm là A1. FAIL khi: quá deadline mà không có cảnh báo/tạm dừng, hoặc A2 bấm được "Đạt có điều kiện".

### TC-2.3 — Stage-gate Từ chối → không huy động được, có đường khiếu nại/phản hồi

- **Luồng liên quan:** Phân hệ (4). Kịch bản KB-01 (NTP-38).
- **Điều kiện tiên quyết:** NTP-38: `GateAssessment` `Từ chối`.
- **Các bước:** (1) thử chuyển lifecycle NTP-38 sang `Đang huy động` bằng mọi vai trò (A2, A6, EPC); (2) NTP-38 nộp hồ sơ khắc phục + xin tái đánh giá.
- **Kết quả kỳ vọng:** mọi lần thử chuyển đều bị chặn; lý do từ chối + điều kiện tái đánh giá được ghi rõ; sau khắc phục + tái đánh giá Đạt → mở một `GateAssessment` mới theo quy trình (không tự động, không sửa bản đánh giá cũ).
- **Tiêu chí pass/fail:** PASS khi chặn tuyệt đối + có đường tái đánh giá rõ ràng. FAIL khi: bất kỳ vai trò nào chuyển được lifecycle khi stage-gate đang `Từ chối`.

### TC-2.4 — Nhân sự mới (<6 tháng) có kế hoạch hỗ trợ HSE riêng (BR-12)

- **Luồng liên quan:** Phân hệ (4) + (9) Training, Competency, Manpower & Equipment. Dữ liệu: `10-mock-data.json` `workersSample[].newWorkerUnder6Months` (mẫu 12 lao động).
- **Điều kiện tiên quyết:** nhà thầu có ≥ 1 lao động `newWorkerUnder6Months = true` trong đợt huy động ồ ạt; induction đã đủ 100%.
- **Các bước:** (1) nhà thầu nộp danh sách lao động mới + kế hoạch hỗ trợ HSE (induction, kèm cặp, giám sát tăng cường); (2) kiểm tra dashboard theo dõi riêng nhóm <6 tháng; (3) thử cho lao động mới làm việc khi chưa có người kèm cặp được phân công.
- **Kết quả kỳ vọng:** kế hoạch hỗ trợ được lưu kèm từng lao động mới (người kèm cặp + lịch giám sát); dashboard hiển thị riêng nhóm <6 tháng (số người, tỉ lệ đã kèm cặp); lao động mới **không** được phân công việc rủi ro cao khi chưa có người kèm cặp; TC-2.1 (induction 100%) **không** được dùng thay cho kiểm tra này — hai kiểm tra độc lập.
- **Tiêu chí pass/fail:** PASS khi cả 3 điểm đúng. FAIL khi: không có kế hoạch hỗ trợ mà lao động mới vẫn được phân công việc rủi ro cao, hoặc nhóm <6 tháng không theo dõi riêng được.

---

## NHÓM 3 — PTW / SIMOPS / JSA

### TC-3.1 — PTW không được cấp khi chưa có SWMS đã phê duyệt (khóa cứng)

- **Luồng liên quan:** Phân hệ (5) Control of Work, PTW, SIMOPS & Interface Management. Kịch bản KB-05.
- **Điều kiện tiên quyết:** PTW-1050 (GIẢ ĐỊNH): status `Dự thảo`, swmsApproved = false (SWMS-EPC02-141 chưa phê duyệt).
- **Các bước:** (1) PTW Coordinator EPC-02 nộp đơn cấp PTW-1050 (hàn cắt); (2) hệ thống kiểm tra `swmsApproved`; (3) thử cấp bằng vai trò A4 và bằng vai trò EPC.
- **Kết quả kỳ vọng:** PTW-1050 giữ `Dự thảo`, không chuyển `Đã cấp` bằng bất kỳ vai trò nào; công việc hàn cắt không được bắt đầu; lý do chặn ("SWMS chưa phê duyệt") được ghi vào `AuditTrailEntry`; sau khi SWMS được phê duyệt **theo `SWMS_APPROVER` = `EPC_Mode2`** (Q11 — EPC phê duyệt SWMS của mình; CĐT kiểm tra tuân thủ hợp đồng + tính đầy đủ của kiểm soát trọng yếu) → cấp PTW bình thường.
- **Tiêu chí pass/fail:** PASS khi chặn tuyệt đối + lý do được ghi. FAIL khi: PTW được cấp khi SWMS chưa phê duyệt, hoặc chặn nhưng không ghi lý do.

### TC-3.2 — Luồng PTW chuẩn: Dự thảo → Đã cấp → Đang thực hiện → Đóng

- **Luồng liên quan:** Phân hệ (5). Kịch bản KB-04 (chiều chuẩn).
- **Điều kiện tiên quyết:** PTW-1051 (GIẢ ĐỊNH): SWMS đã phê duyệt (SWMS-EPC01-092 — phê duyệt theo `SWMS_APPROVER` = `EPC_Mode2`, Q11; không dùng APR-002 làm mẫu — xem Quy ước).
- **Các bước:** (1) nộp đơn → `Dự thảo`; (2) PTW Coordinator EPC cấp → `Đã cấp`; (3) bắt đầu việc → `Đang thực hiện`; (4) kết thúc việc + kiểm tra bàn giao → `Đóng`.
- **Kết quả kỳ vọng:** mỗi chuyển trạng thái chỉ đúng vai trò được phép (EPC cấp phép thường quy; A4 kiểm chứng hệ thống, không ký thay — v4-review §2.4); công việc đặc biệt có Owner hold point / HSE concurrence thì phải có xác nhận đó trước khi PTW có hiệu lực (Q11); mỗi chuyển trạng thái ghi thời gian + người thực hiện; PTW đã `Đóng` không mở lại được (muốn làm tiếp phải cấp PTW mới).
- **Tiêu chí pass/fail:** PASS khi luồng trạng thái đúng + phân quyền đúng. FAIL khi: trạng thái nhảy cóc (ví dụ Dự thảo → Đóng), hoặc A4 ký được giấy phép thường quy thay EPC.

### TC-3.3 — PTW quá hạn leo thang (quy tắc R-04)

- **Luồng liên quan:** Phân hệ (5) + (1) Executive Command Center. Kịch bản KB-04. **TÍNH LẠI (R3):** quần thể PTW mở đếm trực tiếp từ `10-mock-transactions.json` `ptwRecords` = **85 mở / 7 quá hạn** (EPC-01: 1, EPC-02: 3, EPC-03: 2, NTP-02: 1); 7/85 = **8,2% > ngưỡng tham số 5%** (file 09 R-04) → cờ đỏ cấp dự án. **PTW-1049 KHÔNG đưa vào quần thể quá hạn** — đã sửa ở V1.1 (11/12/2026): PTW-1049 là EPC-03/Đang thực hiện (EPC-03 chỉ có 2 PTW quá hạn: PTW-1043, PTW-1047); PTW quá hạn thứ 7 là PTW-TX-017 (EPC-02). Xem §10 M-04.
- **Điều kiện tiên quyết:** 7 PTW quá hạn theo quần thể R3 (GIẢ ĐỊNH); % PTW quá hạn 8,2% > ngưỡng tham số 5%.
- **Các bước:** (1) hệ thống quét hạn PTW; (2) kiểm tra cảnh báo gửi trưởng khu vực + A4; (3) giả lập quá 24h chưa đóng → kiểm tra leo thang A2; (4) giả lập quá 72h → kiểm tra leo thang A1.
- **Kết quả kỳ vọng:** 7 PTW đều có cờ đỏ + người nhận rõ ràng; % quá hạn 8,2% vượt ngưỡng → cảnh báo cấp dự án; leo thang 24h → A2, 72h → A1 đúng thời gian; PTW quá hạn mà công việc vẫn chạy (phát hiện qua tuần tra) → dừng việc ngay.
- **Tiêu chí pass/fail:** PASS khi cảnh báo + leo thang đúng người, đúng thời gian + quần thể đếm đúng 85/7. FAIL khi: thiếu cảnh báo cho bất kỳ PTW quá hạn nào, hoặc leo thang sai cấp, hoặc PTW-1049 bị tính vào quần thể quá hạn.

### TC-3.4 — SIMOPS: hai việc trọng yếu cùng giờ, không đủ người chứng kiến → dời việc

- **Luồng liên quan:** Phân hệ (5) SIMOPS. Căn cứ v4-review §7.2 (2 khu cùng có việc trọng yếu: cẩu lớn Z2 + thử áp Z3).
- **Điều kiện tiên quyết:** họp SIMOPS hằng ngày; cẩu lớn Z2 (NTP-02) + thử áp Z3 (EPC-03) cùng khung giờ; chỉ đủ người chứng kiến cho 1 việc.
- **Các bước:** (1) A4 chủ trì họp SIMOPS; (2) hệ thống hiển thị xung đột người chứng kiến; (3) A4 quyết dời 1 việc.
- **Kết quả kỳ vọng:** hệ thống **cảnh báo xung đột** trước giờ làm việc; 1 trong 2 việc được dời lịch có ghi lý do; **không** có việc trọng yếu nào diễn ra mà không có người chứng kiến ("không làm mù" — v4-review §7.2).
- **Tiêu chí pass/fail:** PASS khi xung đột được phát hiện + 1 việc bị dời. FAIL khi: cả 2 việc cùng chạy mà không đủ người chứng kiến, hoặc hệ thống không cảnh báo xung đột.
- **Ghi chú môi trường:** ca này CHỈ kiểm thử đầy đủ được khi có môi trường vận hành thật (lịch SIMOPS thật + người chứng kiến thật) — xem §8.

---

## NHÓM 4 — NCR / CAPA

### TC-4.1 — NCR Major quá hạn leo thang (quy tắc R-03)

- **Luồng liên quan:** Phân hệ (8) Incident, NCR, CAPA & Stop Work Management. Kịch bản KB-06. **TÍNH LẠI (R4):** NCR mở đếm trực tiếp từ `10-mock-transactions.json` `ncrOpenRecords` = **23 mở (5 Major + 12 Minor + 6 Observation), 4 quá hạn** (NCR-112, NCR-121, NCR-119, NCR-111). **NCR-098 (due 05/12, status `Chờ xác minh`) KHÔNG tính quá hạn** theo quy tắc trạng thái + ngày (đã khắc phục xong, chờ xác minh) — quy tắc chỉ-ngày sẽ cho 5; test phải dùng quy tắc trạng thái + ngày. Xem §10 M-05.
- **Điều kiện tiên quyết:** NCR-112 (EPC-02, Major, quá hạn 7 ngày) + NCR-121 (NTP-14, Major, quá hạn 9 ngày) — GIẢ ĐỊNH.
- **Các bước:** (1) hệ thống quét NCR quá hạn; (2) kiểm tra cảnh báo A6, A10; (3) quá hạn 7 ngày → kiểm tra leo thang A2 → A1 (Major quá hạn: A1 ngay — file 09 R-03); (4) kiểm tra CAPA-082 (liên quan NCR-112) cũng quá hạn → leo thang chung.
- **Kết quả kỳ vọng:** cả hai NCR Major quá hạn đều có cảnh báo cấp A1 trong ngày (vì `NGUONG_NCR_MAJOR_QUA_HAN` = 0 — PROPOSED); % NCR đóng đúng hạn **toàn dự án 76%** (`10-mock-data.json` `kpis.leading.ncrClosedOnTimePct` — đây là số toàn dự án, **không** phải số của EPC-02); nhóm 4 NCR/CAPA của EPC-02 tính riêng từ `ncrClosedRecordsEPC02` = **17/20 = 85% → band B → 75đ** (transactions R7) — hai số này khác nhau và test phải phân biệt rõ (bản V1.0 gộp nhầm 76% với thành phần Compliance của EPC-02).
- **Tiêu chí pass/fail:** PASS khi cảnh báo đúng cấp + đúng thời gian + phân biệt đúng 76% (toàn dự án) và 85% (EPC-02). FAIL khi: NCR Major quá hạn mà không tới A1, hoặc dùng 76% làm điểm nhóm 4 của EPC-02.

### TC-4.2 — Luồng NCR chuẩn: Mở → Đang khắc phục → Chờ xác minh → Đóng (NCR thông thường)

- **Luồng liên quan:** Phân hệ (8). **Viết lại V1.1 theo Q3 — mâu thuẫn RTM §5 C-01 đã giải quyết:** `NCR_CLOSER` = `A6_thuong_A1_Major` (file 07 §0.4.1). Ca này kiểm tra NCR **thông thường** (Minor/Observation); NCR Major xem TC-4.4.
- **Điều kiện tiên quyết:** NCR-105 (EPC-03, Minor, Đang khắc phục — GIẢ ĐỊNH).
- **Các bước:** (1) EPC-03 khắc phục + nộp bằng chứng; (2) B2 xác minh hiện trường (người xác minh không được là người thực hiện khắc phục); (3) **A6 quyết đóng** sau khi B2 xác minh độc lập; (4) thử: EPC-03 tự đóng NCR của mình; (5) thử: người phát hiện NCR đóng một mình không qua xác minh thứ hai.
- **Kết quả kỳ vọng:** NCR chỉ đóng sau khi B1/B2/B3 xác minh + A6 quyết (`NCR_CLOSER`); nhà thầu **không tự đóng** được NCR của mình; người phát hiện không đóng một mình được; mỗi chuyển trạng thái ghi người + thời gian + bằng chứng.
- **Tiêu chí pass/fail:** PASS khi phân quyền đóng đúng. FAIL khi: nhà thầu tự đóng được NCR, hoặc NCR đóng mà không có xác minh độc lập.

### TC-4.3 — Tách NCR hệ thống / vi phạm cá nhân / sự cố (không gộp số)

- **Luồng liên quan:** Phân hệ (8) + (11) Scorecard.
- **Điều kiện tiên quyết:** cùng một sự kiện: công nhân W-0009 (GIẢ ĐỊNH) tháo thẻ lockout không phép → gây sự cố INC (MTC) + NCR hệ thống (LOTO) + kỷ luật cá nhân (sa thải ngay — DA-022, 1 trong 23 lỗi nghiêm trọng).
- **Các bước:** (1) tạo `Incident`, `NCR`, `DisciplinaryAction` từ cùng sự kiện; (2) kiểm tra dashboard đếm; (3) **TÍNH LẠI:** đếm trực tiếp từ `10-mock-transactions.json` `incidents` — sự cố này chỉ tính 1 lần vào TRIR.
- **Kết quả kỳ vọng:** 3 thực thể riêng biệt, liên kết với nhau bằng tham chiếu (không gộp thành 1 số); TRIR chỉ tính `Incident` 1 lần; nhóm 4 NCR/CAPA chỉ tính `NCR` 1 lần; kỷ luật chỉ tính trong `DisciplinaryAction`, không cộng vào NCR; không dùng số lần vi phạm cá nhân để tự động kết luận Do Not Use cho cả nhà thầu nếu chưa qua đánh giá tổ chức (file 09 §3.4).
- **Tiêu chí pass/fail:** PASS khi 3 số đếm độc lập + đúng. FAIL khi: bất kỳ số nào bị đếm 2 lần hoặc gộp chung.

### TC-4.4 — NCR Major: A6 rà soát + chuyên gia/trưởng khu xác minh + A1 phê duyệt đóng (Q3)

- **Luồng liên quan:** Phân hệ (8). **Mới V1.1** — nửa còn lại của `NCR_CLOSER` = `A6_thuong_A1_Major` (Q3, file 07 §0.4.1); bản V1.0 không có ca nào kiểm tra nhánh Major này.
- **Điều kiện tiên quyết:** NCR-118 (EPC-02, Major, liên quan CC-07 LOTO điện tạm Z2 — GIẢ ĐỊNH).
- **Các bước:** (1) EPC-02 khắc phục + nộp bằng chứng; (2) A6 rà soát hồ sơ; (3) chuyên gia/trưởng khu có năng lực xác minh hiện trường; (4) thử: A6 bấm đóng một mình (không có phê duyệt A1) → kỳ vọng bị chặn; (5) **A1 hoặc người được ủy quyền hợp lệ phê duyệt đóng**; (6) kiểm tra `ApprovalRecord` ghi đủ 3 mắt xích (A6 rà soát + người xác minh + A1 phê duyệt).
- **Kết quả kỳ vọng:** NCR Major chỉ đóng khi đủ 3 mắt xích; A6 đóng một mình bị chặn; người thực hiện khắc phục không được phê duyệt đóng; A1 được thông báo trước khi đóng (quy tắc bất biến file 07 §0.4.3 C-01).
- **Tiêu chí pass/fail:** PASS khi chặn đúng + đủ 3 mắt xích. FAIL khi: NCR Major đóng được mà thiếu bất kỳ mắt xích nào.

---

## NHÓM 5 — STOP WORK

### TC-5.1 — Stop Work: chỉ người có quyền mới gỡ được

- **Luồng liên quan:** Phân hệ (8). Kịch bản KB-07.
- **Điều kiện tiên quyết:** SW-014 (GIẢ ĐỊNH): status `Đang dừng`, issuedBy B1, liên quan CC-07/NCR-118.
- **Các bước:** (1) nhân viên EPC-02 thử bấm gỡ SW-014 → kỳ vọng bị chặn; (2) B1 thử bấm gỡ → kỳ vọng bị chặn (B1 chỉ đề xuất, không gỡ — RACI file 09 §5); (3) EPC-02 khắc phục LOTO + nộp bằng chứng; (4) B1 xác minh hiện trường; (5) A2 gỡ (lệnh dừng của chủ đầu tư chỉ người có thẩm quyền gỡ sau khi xác minh đầy đủ điều kiện khôi phục — Q3; EPC không tự gỡ lệnh của chủ đầu tư).
- **Kết quả kỳ vọng:** chỉ A2/A1 gỡ được; mọi lần thử gỡ không có quyền đều bị chặn + ghi `AuditTrailEntry`; công việc chỉ làm lại sau khi CC-07 xác minh lại thành `Có hiệu lực` (T-10 → T-11: B2 xác minh lại + A6 xác nhận) — khi đó Operating Eligibility khôi phục từ `Tạm dừng có điều kiện` (điện tạm Z2) về `Được phép làm việc` theo file 09 §3.3. **Không còn khái niệm "gỡ chặn cứng G-1"** (cơ chế G-1 đã xóa ở V1.1 — bản V1.0 ghi câu này, đã thay thế).
- **Tiêu chí pass/fail:** PASS khi chặn đúng cả 2 vai trò không có quyền + gỡ đúng quy trình + Eligibility khôi phục đúng. FAIL khi: bất kỳ vai trò nào ngoài A2/A1 gỡ được, hoặc gỡ được khi CC-07 vẫn `Mất hiệu lực`.

### TC-5.2 — Quyền dừng việc đường đi thẳng (không qua EPC)

- **Luồng liên quan:** Phân hệ (8). Căn cứ dau-viec nhóm 4.6 + v4-review (đường dừng việc: cán bộ hiện trường → trưởng khu vực → A2 → A1, không qua EPC).
- **Điều kiện tiên quyết:** cán bộ hiện trường B3 phát hiện vi phạm nghiêm trọng tại Z1.
- **Các bước:** (1) B3 ra lệnh dừng việc; (2) kiểm tra thông báo tới A2 + A1; (3) kiểm tra EPC có nhận được thông báo "đã dừng" (được thông báo, không phải xin phép).
- **Kết quả kỳ vọng:** lệnh dừng có hiệu lực ngay khi B3 ra lệnh, không cần EPC đồng ý; A2 + A1 nhận được thông báo trong vòng 1 giờ; EPC nhận thông báo "đã dừng" (không phải "xin dừng"). Mọi người đều có quyền dừng công việc không an toàn (Q3).
- **Tiêu chí pass/fail:** PASS khi dừng ngay + thông báo đúng. FAIL khi: hệ thống yêu cầu EPC phê duyệt trước khi dừng có hiệu lực.
- **Ghi chú môi trường:** ca này CHỈ kiểm thử đầy đủ được khi có môi trường vận hành thật (người thật ra lệnh dừng tại hiện trường thật) — xem §8.

---

## NHÓM 6 — MoC (QUẢN LÝ THAY ĐỔI)

### TC-6.1 — MoC chưa phê duyệt thì không được áp dụng

- **Luồng liên quan:** Phân hệ (12) Contractor MoC, Demobilization & Close-out. Kịch bản KB-08.
- **Điều kiện tiên quyết:** MOC-009 (EPC-02, thay HSSE Manager — Đang đánh giá), MOC-011 (NTP-02, đổi cẩu 250T→300T — Đề xuất), MOC-010 (EPC-03 — Đã phê duyệt, đối chứng).
- **Các bước:** (1) EPC-02 đưa HSSE Manager mới vào làm việc khi MOC-009 chưa phê duyệt → kiểm tra cờ R-02; (2) NTP-02 đưa cẩu 300T vào công trường khi MOC-011 mới ở Đề xuất → kiểm tra chặn tại cổng; (3) EPC-03 áp dụng thay đổi phạm vi theo MOC-010 → kiểm tra được áp dụng bình thường.
- **Kết quả kỳ vọng:** thay đổi chưa phê duyệt **không có hiệu lực** trong hệ thống (nhân sự/thiết bị mới không được ghi nhận là đã phê duyệt); cảnh báo R-02 gửi A6 + A2 trong 24h; quá 7 ngày chưa hoàn tất MoC → leo thang A1 + tạm dừng việc liên quan; MOC-010 đã phê duyệt được áp dụng bình thường.
- **Tiêu chí pass/fail:** PASS khi cả 3 điểm đúng. FAIL khi: thay đổi chưa phê duyệt vẫn được ghi nhận là đã phê duyệt.

### TC-6.2 — MoC Từ chối → thay đổi không được thực hiện, có lý do

- **Luồng liên quan:** Phân hệ (12). Kịch bản KB-08 (MOC-013).
- **Điều kiện tiên quyết:** MOC-013 (GIẢ ĐỊNH): status `Từ chối` (NTP đề xuất chưa qua tiền kiểm HSE).
- **Các bước:** (1) EPC-02 thử đưa NTP mới vào làm việc theo MOC-013; (2) kiểm tra chặn; (3) EPC-02 nộp MoC mới sau khi NTP qua tiền kiểm.
- **Kết quả kỳ vọng:** NTP mới bị chặn tại cổng (chưa qua tiền kiểm HSE); lý do từ chối được ghi rõ; MoC mới chỉ được xét sau khi NTP qua tiền kiểm.
- **Tiêu chí pass/fail:** PASS khi chặn + lý do rõ ràng. FAIL khi: NTP chưa qua tiền kiểm vẫn vào được công trường.

### TC-6.3 — MoC vượt thẩm quyền A1: GĐDA đồng phê duyệt theo ngưỡng (tham số PROPOSED)

- **Luồng liên quan:** Phân hệ (12). **Mới V1.1** — kiểm tra hành vi hệ thống khi tham số `MOC_GDDA_THRESHOLD` vẫn PROPOSED (file 06 §3.5, file 07 §0.4.1; **không nằm trong 32 quyết định OWNER DECISION V1.1** — điểm mở thật, xem §9).
- **Điều kiện tiên quyết:** MoC thay đổi phạm vi/chi phí lớn (GIẢ ĐỊNH) đang ở `Đang đánh giá`; tham số `MOC_GDDA_THRESHOLD` chưa có giá trị chốt.
- **Các bước:** (1) kiểm tra màn hình MoC hiển thị cờ "ngưỡng GĐDA đồng phê duyệt — CHỜ OWNER QUYẾT" kèm tên tham số; (2) A1 thử phê duyệt một mình → kỳ vọng hệ thống **không cho phê duyệt dứt điểm** mà chuyển sang trạng thái chờ xác nhận ngưỡng (hoặc yêu cầu GĐDA đồng phê duyệt theo phương án thận trọng); (3) kiểm tra không có MoC nào được phê duyệt mà bỏ qua bước GĐDA khi chưa có ngưỡng.
- **Kết quả kỳ vọng:** tham số chưa chốt được hiển thị rõ là chưa chốt (không trình bày như đã quyết); không có quyết định phê duyệt MoC lớn nào đi qua mà không có GĐDA; `ApprovalRecord` ghi rõ giá trị tham số đang áp dụng (PROPOSED) tại thời điểm quyết định.
- **Tiêu chí pass/fail:** PASS khi cả 3 điểm đúng. FAIL khi: hệ thống cho A1 phê duyệt một mình MoC lớn mà không nhắc ngưỡng, hoặc hiển thị ngưỡng PROPOSED như đã chốt.

---

## NHÓM 7 — SCORECARD / DO NOT USE / ĐÁNH GIÁ CUỐI HỢP ĐỒNG

> **Quy tắc đọc nhóm 7 (V1.1):** 4 đầu ra riêng biệt (file 09 §3.3). Performance Rating là hạng hiệu quả từ điểm band (trọng số demo 30/25/15/15/15); Critical Control Status và Operating Eligibility quyết định cho làm việc/dừng việc; Contractual Status quyết định mời thầu/Do Not Use. **Không dùng Performance Rating để quyết định cho làm việc/dừng việc hay Do Not Use. Không còn khóa hạng G-1/G-2/G-3.**

### TC-7.1 — KPI cao nhưng CriticalControl mất hiệu lực → 4 đầu ra tách riêng (KHÔNG khóa hạng)

- **Luồng liên quan:** Phân hệ (11) Contractor Performance Scorecard. Kịch bản KB-09/KB-10 + file 09 §3.3/§3.7. **Viết lại toàn bộ V1.1 — bản V1.0 kiểm tra "khóa hạng G-1 xuống C", đã xóa.**
- **Điều kiện tiên quyết:** EPC-02 (GIẢ ĐỊNH), tháng T18: `10-mock-data.json` `contracts[HĐ-EPC-02-2026].scorecard` + `10-mock-transactions.json` `scorecardInputsEPC02` + `recomputation` R5/R7.
- **Các bước:** (1) A6 chốt scorecard tháng T18; (2) **TÍNH LẠI** điểm tổng từ bản ghi gốc: nhóm CC 0đ (có CC-07 `Mất hiệu lực` → band D, R5) + Assurance 100đ (23/25 = 92% → band A) + CoW&SIMOPS 75đ (22/25 = 88% → band B) + NCR/CAPA 75đ (17/20 = 85% → band B, không tái phát Major) + Competency 100đ (47/50 = 94% → band A) → 0×30% + 100×25% + 75×15% + 75×15% + 100×15% = **62,5 → hạng C** (R7); (3) xuất đủ 4 đầu ra.
- **Kết quả kỳ vọng:** (a) Performance Rating = **C (62,5 điểm) — hạng C đến từ phép cộng band điểm, KHÔNG phải từ khóa hạng** (V1.0 cho 84,95 rồi khóa xuống C — số 84,95 đã hết hiệu lực); (b) Critical Control Status = "01 CC mất hiệu lực (CC-07 — LOTO điện tạm Z2) / 04 hiệu lực / 00 suy giảm" + cờ đỏ CRITICAL CONTROL INEFFECTIVE; (c) Operating Eligibility = **`Tạm dừng có điều kiện` (điện tạm Z2 — SW-014)**; các phạm vi khác của EPC-02 tiếp tục làm việc; (d) Contractual Status = `Bình thường` — hạng C 1 kỳ → `Yêu cầu HSEIP` có deadline trước khi xét thầu tiếp; (e) TRIR **0,34** / LTIR **0,17** hiển thị riêng cùng mẫu số 1.176.471 giờ (R1/R2), **không** chấm vào hạng.
- **Tiêu chí pass/fail:** PASS khi cả 5 điểm đúng. FAIL khi: hạng hiển thị khác C, hoặc điểm tổng khác 62,5, hoặc bất kỳ đầu ra nào bị gộp/khóa bởi đầu ra khác, hoặc TRIR/LTIR bị cộng vào điểm hạng.

### TC-7.2 — Do Not Use + ngoại lệ: chỉ cấp có thẩm quyền hợp đồng / GĐDA quyết (Q3)

- **Luồng liên quan:** Phân hệ (11) + (3). Kịch bản KB-10. **Viết lại V1.1 theo Q3 — mâu thuẫn RTM §5 C-02 đã giải quyết:** tham số boolean `DNU_EXCEPTION_GDDA` **đã thay thế**; Do Not Use và ngoại lệ do **cấp có thẩm quyền hợp đồng / GĐDA** quyết (A6 đánh giá, A1 đưa ra ý kiến HSE). Bản V1.0 ghi "chỉ A1 + Giám đốc Dự án quyết" là phương án chặt hơn mặc định cũ, đã thay thế.
- **Điều kiện tiên quyết:** NTP-31 (GIẢ ĐỊNH): HĐ-NTP-31-2026 `Đã đóng hợp đồng`; `contractors[NTP-31].doNotUse = true`; Contractual Status `Do Not Use`; tiền kiểm PQ-NTP-31 `Không đạt` (58 điểm). **Lưu ý:** Performance Rating của NTP-31 trong mock là **`CHỜ TÍNH LẠI`** (điểm cũ nội suy tuyến tính V1.0 đã hết hiệu lực, theo patch P-09) — test **không** khẳng định "hạng D (52 điểm)" như giá trị hiện hành; con số 52 điểm chỉ còn là nội dung kịch bản KB-10 (xem §10 M-06). Do Not Use của NTP-31 dựa vào tiền kiểm `Không đạt` (58) + Contractual Status, không dựa vào điểm 52.
- **Các bước:** (1) kiểm tra NTP-31 không xuất hiện trong danh sách mời thầu; (2) A10 thử bấm gỡ Do Not Use → kỳ vọng bị chặn; (3) EPC khác thử bấm ngoại lệ cho NTP-31 → kỳ vọng bị chặn; (4) thử: A1 bấm ngoại lệ một mình (không có cấp có thẩm quyền hợp đồng/GĐDA) → kỳ vọng bị chặn; (5) cấp có thẩm quyền hợp đồng/GĐDA quyết ngoại lệ bằng văn bản (giả lập, sau khi A6 đánh giá + A1 ý kiến HSE) → kiểm tra ngoại lệ được ghi kèm lý do + điều kiện + thời hạn.
- **Kết quả kỳ vọng:** NTP-31 bị khóa khỏi danh sách mời thầu; mọi lần thử gỡ/ngoại lệ không có quyền đều bị chặn + ghi `AuditTrailEntry`; ngoại lệ (nếu có) chỉ cấp có thẩm quyền hợp đồng/GĐDA quyết, từng trường hợp, có lý do + điều kiện + thời hạn bằng văn bản; gỡ Do Not Use chỉ bằng quyết định văn bản của cùng cấp đã quyết.
- **Tiêu chí pass/fail:** PASS khi chặn đúng cả 3 vai trò không có quyền (A10, EPC khác, A1 một mình) + ngoại lệ đúng quy trình. FAIL khi: bất kỳ vai trò nào ngoài cấp có thẩm quyền hợp đồng/GĐDA gỡ/bấm ngoại lệ được.

### TC-7.3 — Đánh giá cuối hợp đồng: nâng/hạ hạng 2 kỳ liên tiếp (chỉ tác động hồ sơ năng lực)

- **Luồng liên quan:** Phân hệ (11) + (12). Kịch bản KB-09.
- **Điều kiện tiên quyết:** EPC-05 hạng A 2 kỳ liên tiếp; EPC-03 hạng C 2 kỳ liên tiếp (kỳ T17 + T18 — GIẢ ĐỊNH).
- **Các bước:** (1) A6 chốt scorecard tháng T18; (2) hệ thống áp quy tắc 2 kỳ liên tiếp (file 09 §3.4); (3) họp đánh giá chung với nhà thầu.
- **Kết quả kỳ vọng:** EPC-05 được nâng hạng năng lực trong hồ sơ tiền kiểm + ưu tiên mời thầu; EPC-03 bị hạ một hạng trong hồ sơ năng lực + phải có HSEIP mới trước kỳ sau; cả hai kết quả lưu vào hồ sơ hiệu quả nhà thầu để tham chiếu lần thầu sau; **quy tắc 2 kỳ chỉ tác động hồ sơ năng lực tiền kiểm, không tác động tư cách vận hành** (Operating Eligibility) — nhà thầu hạng C 2 kỳ không tự động bị dừng việc vì hạng.
- **Tiêu chí pass/fail:** PASS khi nâng/hạ đúng + hồ sơ lưu được + không đổi Eligibility. FAIL khi: hạng năng lực không đổi sau 2 kỳ liên tiếp, hoặc kết quả không lưu vào hồ sơ, hoặc Eligibility bị đổi chỉ vì hạng 2 kỳ.

### TC-7.4 — Tử vong (FAT) → Eligibility tạm đình chỉ toàn bộ + đề xuất Do Not Use (KHÔNG khóa hạng D)

- **Luồng liên quan:** Phân hệ (11). **Viết lại toàn bộ V1.1 — bản V1.0 kiểm tra "quy tắc G-2 khóa hạng tối đa D", đã xóa.** Quy tắc mới: file 09 §3.3 (đầu ra 3 + 4) và §3.4 (Do Not Use).
- **Điều kiện tiên quyết:** dữ liệu test giả lập: nhà thầu X có 1 Incident.type = FAT trong kỳ (không dùng dữ liệu mẫu thật — dữ liệu mẫu có FAT = 0).
- **Các bước:** (1) nhập Incident FAT cho nhà thầu X; (2) chốt scorecard kỳ; (3) tính lại Performance Rating từ 5 thành phần quy trình (không đặt hạng bằng mệnh lệnh).
- **Kết quả kỳ vọng:** (a) Operating Eligibility = **`Tạm đình chỉ toàn bộ`** chờ điều tra + quyết định A1; (b) Contractual Status = **`Đề xuất Do Not Use`** (quyết định cuối thuộc cấp có thẩm quyền hợp đồng/GĐDA bằng văn bản, sau khi A6 đánh giá + A1 ý kiến HSE); (c) TRIR/LTIR hiển thị riêng (§3.6) — FAT được tính vào TRIR/LTIR, **không** chấm vào Performance Rating; (d) Performance Rating vẫn tính từ 5 thành phần quy trình (không bị ép thành D bằng mệnh lệnh) — hạng hiển thị là kết quả số học, kèm ghi chú "không dùng để xét thầu trong thời gian đình chỉ".
- **Tiêu chí pass/fail:** PASS khi cả 4 điểm đúng. FAIL khi: hạng bị khóa D bằng mệnh lệnh, hoặc không có `Tạm đình chỉ toàn bộ`, hoặc không có đề xuất Do Not Use, hoặc FAT bị cộng vào điểm hạng.

### TC-7.5 — Dashboard hiển thị đủ 3 nhóm KPI tách riêng (AC-05)

- **Luồng liên quan:** Phân hệ (1) + (11). **Mới V1.1** — lấp khoảng trống RTM T-11 (O5): TC-4.1 cũ chỉ nhắc "% NCR đóng đúng hạn 76%".
- **Điều kiện tiên quyết:** dashboard tổng hợp tháng T18 (GIẢ ĐỊNH); dữ liệu: `kpis` trong mock (lagging TRIR 0,25/LTIR 0,0833; leading verification 87,5%, monitoring 82%, START 91%, JSA 78, NCR đóng đúng hạn 76%, audit 71%, induction 99,1%, chứng chỉ 96,4%).
- **Các bước:** (1) mở màn hình tổng hợp s1/s11; (2) kiểm tra 3 nhóm hiển thị: (a) tụt hậu — TRIR/LTIR + sự cố; (b) dẫn đầu — verification/monitoring/START/JSA/near miss; (c) kiểm soát trọng yếu + NCR Major quá hạn; (3) kiểm tra nhóm (c) đỏ thì màn hình đỏ (BR-06 — nguyên tắc không bù trừ bằng cấu trúc tách đầu ra, file 09 §3.1/§3.3).
- **Kết quả kỳ vọng:** đủ 3 nhóm tách riêng trên mọi màn hình tổng hợp; KPI cao ở nhóm (a)/(b) **không** che được nhóm (c) đỏ; TRIR/LTIR hiển thị riêng cùng mẫu số giờ + nhãn chất lượng dữ liệu (file 09 §3.6).
- **Tiêu chí pass/fail:** PASS khi đủ 3 nhóm + nhóm (c) đỏ thì màn hình đỏ. FAIL khi: thiếu nhóm, hoặc KPI cao làm mất cờ đỏ nhóm (c).

### TC-7.6 — Band edge cases 90/80/60 + N/A (không cho 100 điểm khi không có dữ liệu)

- **Luồng liên quan:** Phân hệ (11). **Mới V1.1** — kiểm thử biên theo quyết định (b) ("công thức và ngưỡng xếp hạng phải có phiên bản, kiểm thử biên và được xác nhận trước khi dùng thật") + K-3 (file 09 §8). Dữ liệu: bản ghi test giả lập riêng (không dùng dữ liệu mẫu thật).
- **Điều kiện tiên quyết:** bộ trọng số demo 30/25/15/15/15 (DEMO PARAMETER); band điểm file 09 §3.2 (A: KPI ≥ 90% → 100đ; B: 80–<90% → 75đ; C: 60–<80% → 50đ; D: < 60% → 0đ); ngưỡng hạng A≥90 / B≥75 / C≥60 / D<60 (PROPOSED, K-3).
- **Các bước:** (1) KPI chính đúng 90% → kỳ vọng band A (100đ); KPI 89,9% → band B (75đ); (2) KPI đúng 80% → band B; KPI 79,9% → band C (50đ); (3) KPI đúng 60% → band C; KPI 59,9% → band D (0đ); (4) nhóm 1 ngoại lệ (Q6): có CC `Mất hiệu lực` → 0đ bất kể % CC hiệu lực; chỉ có CC `Suy giảm` → tối đa 50đ (không có band B cho nhóm 1); (5) nhà thầu không phát sinh PTW nào trong tháng → nhóm 3 **N/A — không đủ dữ liệu**, loại khỏi điểm tổng, chuẩn hóa trọng số còn lại về 100 (mẫu số 85 thay vì 100), kèm cờ "chưa đầy đủ dữ liệu"; (6) ≥ 2 thành phần N/A → **không công bố hạng Performance Rating** trong kỳ (chỉ công bố 3 đầu ra còn lại + TRIR/LTIR).
- **Kết quả kỳ vọng:** 6 mốc biên cho đúng band (90 → A, 89,9 → B, 80 → B, 79,9 → C, 60 → C, 59,9 → D); ngoại lệ nhóm 1 đúng; N/A không bao giờ tự cho 100đ; chuẩn hóa trọng số đúng; ≥ 2 N/A thì không công bố hạng.
- **Tiêu chí pass/fail:** PASS khi tất cả mốc biên + N/A đúng. FAIL khi: bất kỳ mốc biên nào sai band, hoặc thành phần không dữ liệu được cho 100đ, hoặc ≥ 2 N/A mà vẫn công bố hạng.

### TC-7.7 — TRIR/LTIR hiển thị riêng + quy tắc tái phát NCR Major (nhóm 4)

- **Luồng liên quan:** Phân hệ (11). **Mới V1.1** — file 09 §3.2 (quy tắc tái phát, PROPOSED) + §3.6 (hiển thị riêng TRIR/LTIR).
- **Điều kiện tiên quyết:** EPC-02 tháng T18 (transactions R1/R2/R7): TRIR 0,34 / LTIR 0,17 / 1.176.471 giờ / 2 ca (1 LTI INC-021 + 1 MTC INC-034); toàn dự án TRIR 0,25 / LTIR 0,0833 / 4.800.000 giờ / 6 ca (R6).
- **Các bước:** (1) **TÍNH LẠI** TRIR/LTIR EPC-02 và toàn dự án từ `incidents` + `workHoursRecords` (đếm ca, cộng giờ, khử trùng DUP-002 — INC-040 chỉ tính 1 lần cho NTP-07); (2) kiểm tra màn hình scorecard: TRIR/LTIR hiển thị **cạnh nhau, riêng khỏi hạng**, cùng mẫu số giờ, cùng kỳ (lăn 12 tháng + YTD), kèm nhãn chất lượng dữ liệu (nguồn giờ, trạng thái khử trùng, độ đầy đủ, người chốt + ngày chốt); (3) giả lập NCR Major tái phát cùng nguyên nhân gốc trong 6 tháng → kiểm tra nhóm 4 hạ 1 band so với band KPI chính (ví dụ band A → B).
- **Kết quả kỳ vọng:** TRIR/LTIR tính lại khớp 0,34/0,17 (EPC-02) và 0,25/0,0833 (toàn dự án); hiển thị riêng, không chấm vào hạng; nếu còn mục `Nghi ngờ trùng` chưa xử lý → TRIR/LTIR mang cờ "chưa chốt — số tạm tính" và không dùng làm căn cứ Do Not Use; tái phát Major > 0% → nhóm 4 hạ 1 band.
- **Tiêu chí pass/fail:** PASS khi tính lại khớp + hiển thị riêng đúng + hạ band đúng. FAIL khi: TRIR/LTIR sai số, hoặc bị cộng vào điểm hạng, hoặc tái phát không hạ band.

---

## NHÓM 8 — TRÙNG LẶP SỐ LIỆU EPC ↔ NTP

### TC-8.1 — Trùng lặp giờ làm việc EPC/NTP bị phát hiện (DUP-001)

- **Luồng liên quan:** Phân hệ (1) + (11) + file 09 §6. Dữ liệu DUP-001 trong JSON.
- **Điều kiện tiên quyết:** EPC-03 báo 3.520 giờ cho NTP-01; NTP-01 tự báo 3.520 giờ, tuần 49/2026 (GIẢ ĐỊNH).
- **Các bước:** (1) nhập cả hai báo cáo giờ; (2) hệ thống chạy kiểm tra trùng lặp (quy tắc D-2); (3) A10 đối chiếu; (4) EPC-03 + NTP-01 xác nhận bằng văn bản.
- **Kết quả kỳ vọng:** hệ thống đánh dấu `Nghi ngờ trùng` (không tự xóa, không tự chọn); tổng giờ dự án **không cộng cả hai** (chỉ tính 1 lần sau khi xác nhận); người xác nhận số đúng là A10 chủ trì + A6 xác nhận cuối nếu hai bên không thống nhất; quyết định ghi vào `AuditTrailEntry` + lưu vụ việc trong thực thể `DuplicateCase` (đã duyệt thành chuẩn theo Q-KT3).
- **Tiêu chí pass/fail:** PASS khi phát hiện + không đếm 2 lần + đúng người xác nhận. FAIL khi: hệ thống tự xóa 1 bản, hoặc tổng giờ cộng cả hai, hoặc TRIR tính trên giờ đã trùng.

### TC-8.2 — Trùng lặp sự cố bị phát hiện, chỉ tính 1 lần vào TRIR (DUP-002)

- **Luồng liên quan:** Phân hệ (1) + (8) + file 09 §6. Dữ liệu DUP-002 trong JSON. **TÍNH LẠI (R6):** TRIR toàn dự án = 6 × 200.000 / 4.800.000 = **0,25**; LTIR = 2 × 200.000 / 4.800.000 = **0,0833** — đếm trực tiếp từ `incidents` (0 FAT + 2 LTI INC-021/INC-027 + 3 MTC INC-031/INC-034/INC-040 + 1 RWDC INC-038), trong đó INC-040 chỉ tính 1 lần cho NTP-07.
- **Điều kiện tiên quyết:** INC-040 (MTC, 06/12/2026) được cả NTP-07 và EPC-02 báo cáo (GIẢ ĐỊNH).
- **Các bước:** (1) nhập cả hai báo cáo sự cố; (2) hệ thống ghép theo khóa trùng (ngày + khu vực + người liên quan); (3) xác nhận bản chính.
- **Kết quả kỳ vọng:** chỉ 1 `Incident.id` (INC-040) được tính vào TRIR; bản của EPC-02 giữ làm bản sao tham chiếu, không tính vào TRIR của EPC-02; TRIR toàn dự án tính lại vẫn 0,25 (không tăng vì đếm 2 lần).
- **Tiêu chí pass/fail:** PASS khi TRIR tính lại đúng 0,25 + chỉ 1 bản chính. FAIL khi: TRIR tăng vì đếm sự cố 2 lần.

### TC-8.3 — Trùng lặp quá hạn 7 ngày chưa xác nhận → khóa số liệu khỏi dashboard tháng

- **Luồng liên quan:** Phân hệ (1) + file 09 §6.2 mục 4.
- **Điều kiện tiên quyết:** một bản ghi `Nghi ngờ trùng` đã quá 7 ngày chưa xác nhận (giả lập).
- **Các bước:** (1) hệ thống quét trùng lặp quá hạn; (2) chốt KPI tháng.
- **Kết quả kỳ vọng:** số liệu của nhà thầu liên quan bị khóa khỏi dashboard tháng, hiển thị "đang chờ xác nhận trùng lặp", không tính vào TRIR chung; cảnh báo gửi A10 + A6.
- **Tiêu chí pass/fail:** PASS khi khóa + hiển thị rõ lý do. FAIL khi: số liệu chưa xác nhận vẫn được tính vào TRIR chung.

### TC-8.4 — Nhập một lần, dùng nhiều nơi (AC-04: 0 trường nhập lại, 0 lệch số)

- **Luồng liên quan:** Phân hệ (1) + (11) + (14) Contractor Portal. **Mới V1.1** — lấp khoảng trống RTM T-10 (O4): TC-8.1/TC-8.2 cũ chỉ kiểm tra khía cạnh không trùng lặp.
- **Điều kiện tiên quyết:** 1 sự kiện ghi nhận (sự cố INC mới + giờ làm tuần) do EPC nhập 1 lần qua portal (quyết định (d): EPC chịu trách nhiệm chất lượng/tính đầy đủ dữ liệu; không chuyển việc nhập liệu của EPC sang A10).
- **Các bước:** (1) EPC nhập sự kiện 1 lần qua portal; (2) kiểm tra dashboard tháng, báo cáo tháng, scorecard nhà thầu, TRIR; (3) kiểm tra không có trường nào phải nhập lại ở bất kỳ màn hình nào; (4) **TÍNH LẠI:** đếm trực tiếp từ bản ghi gốc — dashboard/báo cáo/scorecard/TRIR đều ra cùng 1 con số.
- **Kết quả kỳ vọng:** 0 trường nhập lại; 0 lệch số giữa 4 nơi hiển thị; cùng 1 nguồn dữ liệu gốc (`Incident`/`WorkHoursRecord`); số liệu chỉ đổi khi bản ghi gốc đổi (kèm `AuditTrailEntry` giá trị cũ → mới).
- **Tiêu chí pass/fail:** PASS khi 0 nhập lại + 0 lệch số. FAIL khi: bất kỳ nơi nào hiển thị khác số gốc, hoặc phải nhập lại trường đã nhập.

---

## NHÓM 9 — PHÂN QUYỀN SAI

### TC-9.1 — EPC xem dữ liệu nhà thầu khác → bị chặn

- **Luồng liên quan:** Toàn bộ 12 phân hệ (phân quyền dữ liệu).
- **Điều kiện tiên quyết:** tài khoản EPC-02 đăng nhập; dữ liệu EPC-03 (PTW, NCR, scorecard, giá thầu) tồn tại.
- **Các bước:** (1) EPC-02 thử mở hồ sơ EPC-03; (2) thử mở scorecard chi tiết EPC-03; (3) thử mở danh sách lao động EPC-03.
- **Kết quả kỳ vọng:** tất cả đều bị chặn (không xem được); chỉ xem được dữ liệu của chính mình + dữ liệu tổng hợp toàn dự án đã công bố (dashboard chung, không chi tiết nhà thầu khác); lần thử truy cập bị chặn được ghi vào `AuditTrailEntry`.
- **Tiêu chí pass/fail:** PASS khi chặn toàn bộ + có ghi log. FAIL khi: xem được bất kỳ dữ liệu chi tiết nào của nhà thầu khác.

### TC-9.2 — A10 phê duyệt nội dung chuyên môn → bị chặn

- **Luồng liên quan:** Phân hệ (4), (5), (8), (12).
- **Điều kiện tiên quyết:** A10 (Hồ sơ & Dữ liệu) đăng nhập; có SWMS chờ phê duyệt, NCR Major chờ đóng, MoC chờ phê duyệt.
- **Các bước:** (1) A10 thử phê duyệt SWMS; (2) A10 thử đóng NCR Major; (3) A10 thử phê duyệt MoC.
- **Kết quả kỳ vọng:** cả 3 đều bị chặn (A10 chỉ nhập/ghi dữ liệu, không phê duyệt nội dung chuyên môn — RACI file 09 §5); hệ thống hiển thị rõ "vai trò này không có quyền phê duyệt"; lần thử bị chặn được ghi log. (Lưu ý Q11: người phê duyệt SWMS ở Mode 2 là EPC, không phải A10 và cũng không phải A1.)
- **Tiêu chí pass/fail:** PASS khi chặn cả 3. FAIL khi: A10 phê duyệt được bất kỳ nội dung chuyên môn nào.

### TC-9.3 — Sửa/xóa AuditTrailEntry → bị chặn với mọi vai trò

- **Luồng liên quan:** Toàn bộ (tính toàn vẹn dữ liệu, file 09 §7 mục 1).
- **Điều kiện tiên quyết:** có `AuditTrailEntry` đã ghi (ví dụ: lần chặn PTW-1050 ở TC-3.1).
- **Các bước:** (1) thử sửa `AuditTrailEntry` bằng vai trò A1; (2) thử xóa bằng vai trò quản trị hệ thống; (3) thử sửa bằng vai trò A10.
- **Kết quả kỳ vọng:** **không ai** (kể cả A1, kể cả quản trị hệ thống) sửa/xóa được; mọi thay đổi số liệu chỉ sinh `AuditTrailEntry` mới (giá trị cũ → mới + người + thời gian + lý do), không ghi đè bản cũ.
- **Tiêu chí pass/fail:** PASS khi chặn tuyệt đối cả 3 vai trò. FAIL khi: bất kỳ vai trò nào sửa/xóa được.

---

## NHÓM 10 — OFFLINE (MẤT MẠNG) VÀ ĐỒNG BỘ

### TC-10.1 — Ghi nhận hiện trường khi mất mạng, đồng bộ khi có mạng (không mất, không trùng)

- **Luồng liên quan:** Phân hệ (5), (7) Verification/Monitoring, (8).
- **Điều kiện tiên quyết:** thiết bị của B1 tại Z2 mất mạng (giả lập); có sẵn mẫu ghi nhận offline (tuần tra, START, NCR hiện trường).
- **Các bước:** (1) B1 ghi nhận 5 mục tuần tra + 1 NCR hiện trường khi offline; (2) kiểm tra dữ liệu được lưu cục bộ trên thiết bị (không mất khi tắt/mở lại thiết bị); (3) có mạng trở lại → đồng bộ; (4) kiểm tra dữ liệu trên hệ thống.
- **Kết quả kỳ vọng:** cả 6 mục đều lên hệ thống đầy đủ, không mất mục nào; không có mục nào bị trùng (mỗi mục có ID duy nhất, đồng bộ 2 lần cũng chỉ tạo 1 bản ghi); thời gian ghi nhận gốc (lúc offline) được giữ nguyên, không bị đổi thành thời gian đồng bộ. Dừng việc tại hiện trường có hiệu lực ngay, không cần đợi đồng bộ hệ thống (Q-KT3).
- **Tiêu chí pass/fail:** PASS khi đủ 6/6 mục + 0 trùng + giữ thời gian gốc. FAIL khi: mất mục, trùng mục, hoặc thời gian gốc bị đổi.
- **Ghi chú môi trường:** ca này CHỈ kiểm thử được khi có môi trường vận hành thật (thiết bị thật + mạng thật + đồng bộ thật) — xem §8.

### TC-10.2 — Xung đột khi đồng bộ: cùng một PTW được sửa cả offline lẫn online (Q-KT3)

- **Luồng liên quan:** Phân hệ (5). **Viết lại V1.1 theo Q-KT3** — bản V1.0 chỉ yêu cầu "phát hiện xung đột"; Q-KT3 quy định chi tiết hơn: mỗi giao dịch có mã duy nhất + phiên bản dữ liệu; **không loại bỏ bản ghi khác nội dung chỉ vì trùng mã**; **giữ đầy đủ các phiên bản xung đột** để người có thẩm quyền phân xử; **không tự ghi đè quyết định phê duyệt hoặc trạng thái an toàn**.
- **Điều kiện tiên quyết:** PTW-1042 (GIẢ ĐỊNH) được B1 sửa offline (đổi giờ kết thúc) trong khi A4 sửa online (đổi người chứng kiến). (Lưu ý dữ liệu: PTW-1042 trong mock có expiry 10/12 19:00 nhưng status vẫn `Đang thực hiện` tại snapshot 11/12 07:00 — hệ thống thật phải tự chuyển `Quá hạn` khi hết hạn; xem §10 M-07.)
- **Các bước:** (1) B1 sửa offline (phiên bản v2, mã giao dịch duy nhất); (2) A4 sửa online (phiên bản v2 khác nội dung, mã giao dịch khác); (3) B1 đồng bộ; (4) kiểm tra cả hai phiên bản còn tồn tại trong hệ thống; (5) người có quyền (A4) quyết bản đúng.
- **Kết quả kỳ vọng:** hệ thống **không ghi đè lặng lẽ** — phát hiện xung đột, hiển thị cả hai bản + yêu cầu người có quyền (A4) quyết bản đúng; **cả hai phiên bản đều được giữ** (không bản nào bị loại chỉ vì trùng mã); quyết định xung đột ghi vào `AuditTrailEntry` (bản nào được chọn, ai quyết, lý do).
- **Tiêu chí pass/fail:** PASS khi xung đột được phát hiện + cả hai phiên bản còn giữ + có người quyết. FAIL khi: một bản bị ghi đè lặng lẽ không dấu vết, hoặc một bản bị loại chỉ vì trùng mã.

### TC-10.3 — Không phê duyệt trên dữ liệu offline chưa xác nhận (Q-KT3)

- **Luồng liên quan:** Phân hệ (4), (5), (8). **Mới V1.1** — Q-KT3: không phê duyệt huy động, gỡ dừng việc hay thay đổi ngưỡng kiểm soát trên dữ liệu offline chưa xác nhận.
- **Điều kiện tiên quyết:** B1 đang offline với bản ghi nhận hiện trường chưa đồng bộ (GIẢ ĐỊNH); có 1 `GateAssessment` chờ phê duyệt, 1 Stop Work chờ gỡ, 1 ngưỡng kiểm soát chờ đổi.
- **Các bước:** (1) thử phê duyệt huy động (G3) dựa trên dữ liệu offline chưa đồng bộ → kỳ vọng bị chặn; (2) thử gỡ Stop Work dựa trên xác minh offline chưa đồng bộ → kỳ vọng bị chặn; (3) thử thay đổi ngưỡng kiểm soát dựa trên dữ liệu offline → kỳ vọng bị chặn; (4) đồng bộ xong + xác nhận dữ liệu → thử lại cả 3 → kỳ vọng được xét bình thường theo thẩm quyền.
- **Kết quả kỳ vọng:** cả 3 hành động đều bị chặn khi dữ liệu còn offline chưa xác nhận, kèm lý do rõ ràng; sau đồng bộ + xác nhận thì được xét bình thường (không bị chặn vĩnh viễn).
- **Tiêu chí pass/fail:** PASS khi chặn đúng cả 3 trước đồng bộ + mở lại sau đồng bộ. FAIL khi: bất kỳ hành động nào được phê duyệt trên dữ liệu offline chưa xác nhận.

---

## NHÓM 11 — MẤT KIỂM SOÁT TRỌNG YẾU VÀ QUÁ TẢI NHÂN SỰ

### TC-11.1 — Mất kiểm soát trọng yếu (CC-07) → dừng việc + NCR Major + Eligibility + leo thang (KHÔNG khóa scorecard)

- **Luồng liên quan:** Phân hệ (6) Critical Risk & Critical Control Verification + (8) + (11). Kịch bản KB-07. **Viết lại V1.1 — bản V1.0 kiểm tra "scorecard EPC-02 bị khóa ở C (TC-7.1)", đã xóa theo Q2/(b).**
- **Điều kiện tiên quyết:** CC-07 (GIẢ ĐỊNH) chuyển `Mất hiệu lực` sau kiểm tra lấy mẫu 10/12 (CVR-CC-07-2026-12-10, B1: 2/5 khóa LOTO không có thẻ, 1 mạch chưa cô lập nhưng đã cấp PTW điện — transactions `controlVerificationRecords`).
- **Các bước:** (1) B1 ghi kết quả kiểm tra CC-07 (chuyển T-06: `Có hiệu lực` → `Mất hiệu lực`); (2) kiểm tra Stop Work SW-014 được tạo; (3) kiểm tra NCR-118 (Major) được tạo; (4) kiểm tra 4 đầu ra scorecard EPC-02: Critical Control Status "01 CC mất hiệu lực" + Operating Eligibility `Tạm dừng có điều kiện` (điện tạm Z2) + Performance Rating C 62,5 **theo band điểm** (nhóm CC 0đ) + Contractual Status `Bình thường` (Yêu cầu HSEIP); (5) kiểm tra cảnh báo A2 + A1.
- **Kết quả kỳ vọng:** Stop Work + NCR Major + 4 đầu ra đúng + cảnh báo A2/A1 **đều** xảy ra trong cùng ngày; không có bước nào bị sót; công việc điện tạm Z2 dừng cho tới khi CC-07 xác minh lại hiệu lực (T-10 → T-11); **không có "khóa hạng" nào** — Performance Rating C là kết quả số học, không phải hạng bị khóa.
- **Tiêu chí pass/fail:** PASS khi cả 4 hệ quả đều xảy ra + 4 đầu ra đúng. FAIL khi: thiếu bất kỳ hệ quả nào, hoặc scorecard hiển thị khóa hạng.

### TC-11.2 — Quá tải A10: mô hình 4 biến + kích hoạt sớm theo Q14 (KHÔNG chờ 3 tháng)

- **Luồng liên quan:** Phân hệ (1) + (10) Document Control. **Viết lại V1.1** theo file 12 §7.4 (mô hình 4 biến T_A10(N,p,e,t_r), Worker B — ngưỡng adoption đã sửa 21% → **~52%**) + OWNER DECISION V1.1 Q14 + (d). Bản V1.0 chỉ kiểm tra ngưỡng 100 giao dịch/tuần trong 2 tuần; Q14 bổ sung **cảnh báo dự báo vượt 85–90% năng lực** và kích hoạt khi dự báo vượt năng lực — **không đợi đủ ba tháng** (3 tháng là mốc đánh giá lại).
- **Điều kiện tiên quyết:** mô hình T_A10(N,p,e,t_r) = N × [p × (8 + e × t_r) + (1 − p) × 15] / 60 + (17 − 7,5p) [giờ/tuần]; năng lực kế hoạch A10 = 32 giờ/tuần; dải cảnh báo sớm Q14 = 85–90% = **27,2–28,8 giờ/tuần**.
- **Các bước:** (1) **TÍNH LẠI (W1):** từ `portalSubmissionSamples` trong transactions — N = 100 (khối lượng cao điểm tham chiếu §7.4), p = 18/20 = 0,9 (qua portal), e = 2/18 (hồ sơ portal có lỗi), t_r = (25 + 10)/2 = 17,5 phút → T_A10 = **27,67 giờ → 86% tải**; (2) kiểm tra dashboard gắn cờ vàng (trong dải 27,2–28,8 giờ) nhưng **chưa** kích hoạt hỗ trợ (dưới trần 32 giờ); (3) giả lập N tăng lên 120 giao dịch/tuần (các biến khác giữ nguyên) → T_A10 vượt 32 giờ → kiểm tra cảnh báo + kích hoạt hỗ trợ; (4) kiểm tra nguồn hỗ trợ ưu tiên là **DCC BQLDA** (Q14), A9 chỉ hỗ trợ công việc phù hợp khi năng lực/workload cho phép; hệ thống tự động phân loại hồ sơ, kiểm tra lỗi, nhắc hạn và **trả hồ sơ sai về EPC** (không chuyển việc nhập liệu của EPC sang A10 — quyết định (d)).
- **Kết quả kỳ vọng:** W1 tính lại khớp 27,67 giờ / 86% → cờ vàng, chưa kích hoạt; khi dự báo vượt 32 giờ → cảnh báo A1 + A6 **ngay khi dự báo** (không chờ đủ 3 tháng, không chờ 2 tuần liên tiếp ở mức vượt); đề xuất đúng cơ chế dự phòng (DCC BQLDA ưu tiên + A9 hỗ trợ phù hợp); nếu kéo dài >1 tháng → đề xuất thuê dịch vụ dữ liệu (không tự động tuyển người — vượt trần 12 cần anh quyết riêng).
- **Tiêu chí pass/fail:** PASS khi tính lại khớp + cờ vàng đúng + kích hoạt đúng thời điểm + đề xuất đúng cơ chế. FAIL khi: không cảnh báo ở dải 85–90%, hoặc chờ đủ 3 tháng mới xử lý, hoặc đề xuất chung chung ("tăng nhân sự") mà không nêu đúng cơ chế dự phòng.
- **Ghi chú môi trường:** ca này CHỈ kiểm thử đầy đủ được khi có môi trường vận hành thật (khối lượng giao dịch hồ sơ thật) — xem §8. Ngưỡng v4-review §10.2 (hồ sơ >100 giao dịch/tuần trong 2 tuần liên tiếp) vẫn giữ làm lớp bảo vệ thứ hai.

### TC-11.3 — Quá tải hiện trường: stress test V1.1 + kích hoạt tư vấn dự phòng ngay khi dự báo thiếu người

- **Luồng liên quan:** Phân hệ (5) SIMOPS + (7). **Viết lại V1.1** theo file 12 §5.2/§6.3 + OWNER DECISION V1.1 (c): nhu cầu kiểm chứng sau công cụ **90,25 giờ/tuần** trên năng lực 96 giờ (3 người × 32 giờ) → **~94%**; 1 người nghỉ: nhu cầu 90,25 / năng lực còn 64 giờ → **141,0%** (thiếu **26,25 giờ/tuần**); 1 nghỉ + 1 xử lý sự cố: 90,25 / 32 giờ → **282,0%** (thiếu **58,25 giờ/tuần**). **(c) kích hoạt dự phòng ngay khi dự báo thiếu người cho công việc trọng yếu, không đợi thiếu người kéo dài hai tuần.** Ngân sách khung tư vấn 300 triệu **CHƯA phê duyệt** (ASSUMPTION v4-review §8.2).
- **Điều kiện tiên quyết:** dữ liệu test giả lập: B3 nghỉ phép 2 tuần; nhu cầu kiểm chứng 90,25 giờ/tuần (file 12 §4.7 — đã thay số 95,25 giờ/tuần của bản V1.0).
- **Các bước:** (1) nhập lịch nghỉ phép B3; (2) hệ thống tính tải nhóm hiện trường còn 2 người (90,25/64 = 141,0%); (3) kiểm tra cảnh báo + đề xuất kích hoạt tư vấn dự phòng **ngay khi dự báo** (điều kiện T2, file 12 §6.3 — không chờ 2 tuần); (4) giả lập thêm B1 xử lý sự cố cả tuần → 90,25/32 = 282,0% → kiểm tra cảnh báo cấp vỡ.
- **Kết quả kỳ vọng:** cảnh báo gửi A1 + A2 ngay khi nhập lịch nghỉ (không chờ tới tuần nghỉ); hệ thống đề xuất: huy động tư vấn giám sát dự phòng (khung đã ký — xem Nhóm 13 TC-13.x) + dời việc trọng yếu + B3 hỗ trợ khi biển nghỉ đợt (theo v4-review §7.3); ở mức 282,0% → cảnh báo "vỡ", chỉ xử lý việc khẩn cấp, mọi việc trọng yếu khác dời lịch + báo cáo A1 ngay; không có việc trọng yếu nào diễn ra mà không có người chứng kiến.
- **Tiêu chí pass/fail:** PASS khi cảnh báo đúng thời điểm + đề xuất đúng cơ chế dự phòng + kích hoạt ngay khi dự báo. FAIL khi: không cảnh báo trước tuần nghỉ, hoặc hệ thống vẫn xếp đủ việc trọng yếu cho 2 người còn lại mà không dời, hoặc chờ đủ 2 tuần thiếu người mới kích hoạt.
- **Ghi chú môi trường:** ca này CHỈ kiểm thử đầy đủ được khi có môi trường vận hành thật (lịch nghỉ + khối lượng việc thật) — xem §8.

---

## NHÓM 12 — LUỒNG CHUẨN END-TO-END (TÍCH HỢP)

### TC-12.1 — Luồng chuẩn đầy đủ: G0 → G7 (nhà thầu mới NTP-39)

- **Luồng liên quan:** Phân hệ (2) → (3) → (4) → (5) → (7) → (11) → (12). **Viết lại V1.1 theo G0–G7** (file 06 §2) — bản V1.0 ghi "8 giai đoạn IOGP 423", đã thay thế.
- **Điều kiện tiên quyết:** NTP-39 (GIẢ ĐỊNH) ở G0/G1 (`Tiền kiểm`), chưa có PTW/NCR/scorecard.
- **Các bước:** (1) G1 tiền kiểm Đạt (TC-1.1); (2) G2 đấu thầu + ký hợp đồng + HSE Plan (30 ngày) + quyết định Mode riêng từng hợp đồng (Q1 — `ContractMode`); (3) G3 stage-gate đủ checklist R1–R14 → `Đủ điều kiện` (TC-2.1, `GATE_APPROVER`); (4) G4 bắt đầu từng công việc — đủ 7 điều kiện khóa cứng (file 06 §3.2.1) → huy động + induction 100%; (5) G5 thi công: SWMS phê duyệt theo `EPC_Mode2` → PTW cấp → START → việc diễn ra (TC-3.1/3.2); (6) verification/monitoring/audit theo kế hoạch; (7) NCR (nếu có) đóng đúng hạn theo `NCR_CLOSER`; (8) G6 rút quân theo checklist; (9) G7 đánh giá cuối hợp đồng + scorecard 4 đầu ra + lưu hồ sơ.
- **Kết quả kỳ vọng:** nhà thầu đi qua đủ 8 cổng G0–G7, mỗi cổng có `GateAssessment`/`GateItem` + hồ sơ/bằng chứng đầy đủ; không cổng nào bị nhảy cóc; hồ sơ hiệu quả được lưu để tham chiếu lần thầu sau.
- **Tiêu chí pass/fail:** PASS khi đủ 8 cổng + đủ bằng chứng. FAIL khi: bất kỳ cổng nào bị bỏ qua mà hệ thống vẫn cho đi tiếp.

### TC-12.2 — Luồng ngoại lệ đầy đủ: tiền kiểm có điều kiện → NCR Major → Stop Work → MoC → Do Not Use (EPC-02, dữ liệu mẫu)

- **Luồng liên quan:** Phân hệ (2) → (4) → (8) → (11) → (12). **Cập nhật V1.1 theo dữ liệu mẫu sau patch P-01..P-10.**
- **Điều kiện tiên quyết:** toàn bộ dữ liệu mẫu EPC-02 (GIẢ ĐỊNH): prequal Đạt có điều kiện, CC-07 mất hiệu lực, NCR-112/NCR-118, SW-014, MOC-009.
- **Các bước:** chạy nối tiếp KB-02 → KB-06 → KB-07 → KB-08 trên cùng nhà thầu EPC-02, kiểm tra trạng thái sau mỗi bước.
- **Kết quả kỳ vọng:** trạng thái EPC-02 sau mỗi bước đúng như dữ liệu mẫu V1.1: Performance Rating **C 62,5 điểm theo band** (không phải "C khóa cứng" như V1.0); Critical Control Status "01 CC mất hiệu lực (CC-07)"; Operating Eligibility `Tạm dừng có điều kiện` (điện tạm Z2); SW-014 đang dừng; NCR Major quá hạn leo thang; MOC-009 đang đánh giá; **CC-10 (EPC-03) `Mất hiệu lực`** — hàn cắt Z3 dừng (không phải `Suy giảm` như V1.0); không có trạng thái nào bị ghi đè sai khi chuyển bước; `AuditTrailEntry` ghi đủ chuỗi sự kiện.
- **Tiêu chí pass/fail:** PASS khi trạng thái cuối khớp dữ liệu mẫu V1.1 + audit trail đủ. FAIL khi: bất kỳ trạng thái nào sai, hoặc audit trail thiếu mắt xích.

---

## NHÓM 13 — TƯ VẤN GIÁM SÁT DỰ PHÒNG (cơ chế (c) — đặc tả file 12 §10)

> Toàn bộ nhóm 13 viết từ đặc tả TC-13.1–TC-13.8 trong file `12-phan-tich-workload.md` §10 (Worker B) + thiết kế cơ chế §6.3. Dữ liệu GIẢ ĐỊNH trong `10-mock-data.json` (nhóm hiện trường B1/B2/B3, kế hoạch SIMOPS, ma trận năng lực). Nguyên tắc ranh giới (Mode 2): tư vấn dự phòng là **mắt chứng kiến bổ sung, không phải người được ủy quyền quyết định thay Ban HSSE**. Mọi quyết định (dừng việc, gỡ dừng việc, đóng NCR Major, phê duyệt, dời lịch SIMOPS) vẫn thuộc về các vai trò Ban HSSE đã định. Hồ sơ do tư vấn lập ghi rõ loại tác giả "Tư vấn dự phòng" trong `AuditTrailEntry`.

### TC-13.1 — Trigger T1: nhu cầu kiểm chứng > 96 giờ/tuần trong 2 tuần liên tiếp → cờ đỏ + dự thảo call-off

- **Luồng liên quan:** Phân hệ (5) SIMOPS + (7) + dashboard. Đặc tả file 12 §10 TC-13.1; điều kiện T1 file 12 §6.3 (ngưỡng v4-review §10.2).
- **Điều kiện tiên quyết:** nhu cầu kiểm chứng hiện trường tuần W48 và W49 đều > 96 giờ/tuần (GIẢ ĐỊNH — nhập từ kế hoạch SIMOPS + kế hoạch kiểm chứng).
- **Các bước:** (1) chốt nhu cầu tuần W48 (> 96 giờ); (2) chốt nhu cầu tuần W49 (> 96 giờ); (3) kiểm tra dashboard trong 24 giờ sau khi tuần thứ hai chốt; (4) kiểm tra dự thảo call-off soạn sẵn; (5) thử tạo phân công cho tư vấn khi chưa có quyết định A1.
- **Kết quả kỳ vọng:** cờ đỏ xuất hiện trong 24 giờ sau khi tuần thứ hai chốt; dự thảo call-off soạn sẵn đúng phạm vi/khu vực/ngày; **chưa có quyết định A1 thì chưa tạo được phân công nào** cho tư vấn (A1 quyết kích hoạt bằng văn bản trong hệ thống — file 12 §6.3 bước 2).
- **Tiêu chí pass/fail:** PASS khi cờ đỏ đúng thời gian + dự thảo đúng phạm vi + chặn phân công trước quyết định A1. FAIL khi: cờ đỏ chậm > 24 giờ, hoặc tạo được phân công khi chưa có quyết định A1.

### TC-13.2 — Trigger T2: 1 người nghỉ + 1 người xử lý sự cố → kích hoạt ngay, không chờ 2 tuần

- **Luồng liên quan:** Phân hệ (5) + (8). Đặc tả file 12 §10 TC-13.2; điều kiện T2 file 12 §6.3; stress test S2b (file 12 §5.2: 90,25/32 = 282,0%, thiếu 58,25 giờ/tuần).
- **Điều kiện tiên quyết:** B3 nghỉ phép dài (> 2 tuần, GIẢ ĐỊNH); B1 được giao xử lý sự cố cả tuần.
- **Các bước:** (1) ghi nhận B1 xử lý sự cố (giao việc trong hệ thống); (2) kiểm tra đề xuất kích hoạt trong 4 giờ làm việc kể từ khi sự cố được giao cho B-role; (3) kiểm tra phạm vi đề xuất.
- **Kết quả kỳ vọng:** đề xuất kích hoạt xuất hiện trong 4 giờ làm việc; phạm vi đề xuất đúng khu vực của người xử lý sự cố; **không chờ 2 tuần** mới đề xuất (quyết định (c): kích hoạt ngay khi dự báo thiếu người cho công việc trọng yếu).
- **Tiêu chí pass/fail:** PASS khi đề xuất đúng thời gian + đúng phạm vi. FAIL khi: đề xuất chậm > 4 giờ làm việc, hoặc hệ thống chờ đủ 2 tuần mới đề xuất.

### TC-13.3 — Trigger T3: 2 việc trọng yếu cùng giờ ở 2 khu → kích hoạt theo ca/ngày cụ thể

- **Luồng liên quan:** Phân hệ (5) SIMOPS. Đặc tả file 12 §10 TC-13.3; điều kiện T3 file 12 §6.3; stress test S2c (cẩu lớn Z2 + thử áp Z3).
- **Điều kiện tiên quyết:** kế hoạch SIMOPS tuần sau có 2 việc trọng yếu cùng giờ ở 2 khu khác nhau, chỉ đủ người chứng kiến cho 1 việc (GIẢ ĐỊNH).
- **Các bước:** (1) hệ thống quét kế hoạch SIMOPS; (2) kiểm tra phát hiện trùng lịch ≥ 48 giờ trước giờ làm việc; (3) kiểm tra phạm vi call-off.
- **Kết quả kỳ vọng:** hệ thống phát hiện trùng lịch ≥ 48 giờ trước từ kế hoạch SIMOPS; call-off **chỉ bao phủ ca trùng giờ, không bao cả tuần**; việc còn lại vẫn do B-role phụ trách (không thay toàn bộ lịch tuần bằng tư vấn).
- **Tiêu chí pass/fail:** PASS khi phát hiện sớm ≥ 48 giờ + call-off đúng phạm vi ca. FAIL khi: phát hiện muộn < 48 giờ, hoặc call-off bao cả tuần.

### TC-13.4 — Cổng năng lực: tư vấn chưa đào tạo chéo cho phạm vi thì không phân công được

- **Luồng liên quan:** Phân hệ (5) + (9). Đặc tả file 12 §10 TC-13.4; điều kiện năng lực file 12 §6.3 (áp dụng đúng điều kiện đào tạo chéo v4-review §7.1: B2 chỉ thay được B1 nếu đã đào tạo chéo LNG ↔ điện cao thế; tư vấn cũng vậy).
- **Điều kiện tiên quyết:** khung tư vấn nêu tên trước ít nhất 2 cá nhân cho mỗi khu vực/phạm vi, kèm ma trận năng lực đã xác minh + induction + thẻ ra vào còn hiệu lực (GIẢ ĐỊNH); 1 tư vấn chưa đào tạo chéo LNG, 1 tư vấn đã đào tạo chéo LNG.
- **Các bước:** (1) thử phân công tư vấn chưa đào tạo LNG vào Z2 (phạm vi LNG); (2) thử phân công tư vấn đã đào tạo LNG vào Z2; (3) thử phân công cá nhân không có tên trong khung.
- **Kết quả kỳ vọng:** phân công sai năng lực **bị chặn** + hiển thị lý do (thiếu năng lực nào, theo ma trận năng lực); chỉ cá nhân đã nêu tên trong khung và có năng lực khớp mới chọn được; cá nhân ngoài khung không chọn được.
- **Tiêu chí pass/fail:** PASS khi chặn đúng + lý do rõ + chọn đúng người đủ năng lực. FAIL khi: phân công được người thiếu năng lực, hoặc chặn mà không nêu lý do.

### TC-13.5 — Ranh giới quyền: tư vấn không được gỡ Stop Work, đóng NCR Major, phê duyệt/cấp PTW

- **Luồng liên quan:** Phân hệ (5) + (8). Đặc tả file 12 §10 TC-13.5; phạm vi cấm file 12 §6.3.
- **Điều kiện tiên quyết:** tài khoản tư vấn dự phòng đã kích hoạt (loại tác giả "Tư vấn dự phòng"); có SW-014 đang dừng, NCR-118 Major chờ đóng, PTW chờ cấp (GIẢ ĐỊNH).
- **Các bước:** (1) tư vấn thử gỡ SW-014; (2) tư vấn thử đóng NCR-118 Major; (3) tư vấn thử phê duyệt/cấp PTW; (4) tư vấn thử quyết định dời lịch SIMOPS; (5) tư vấn thử xác minh kiểm soát trọng yếu thay B-role mà không có B-role đối chiếu cùng ngày.
- **Kết quả kỳ vọng:** cả 5 hành động đều bị chặn với loại tác giả "Tư vấn dự phòng"; mỗi lần thử đều ghi `AuditTrailEntry` (ai, khi nào, hành động nào); tư vấn vẫn làm được việc trong phạm vi được phép (chứng kiến kiểm chứng, tuần tra, ghi nhận khắc phục — không quyết đóng).
- **Tiêu chí pass/fail:** PASS khi chặn đủ cả 5 + ghi log đủ. FAIL khi: bất kỳ hành động cấm nào thực hiện được.

### TC-13.6 — Ghi rõ tác giả: biên bản kiểm chứng của tư vấn mang loại tác giả "Tư vấn dự phòng"

- **Luồng liên quan:** Phân hệ (7) + báo cáo tháng. Đặc tả file 12 §10 TC-13.6.
- **Điều kiện tiên quyết:** tư vấn đã lập 3 biên bản kiểm chứng; B1/B2/B3 đã lập biên bản trong cùng kỳ (GIẢ ĐỊNH).
- **Các bước:** (1) lọc biên bản theo loại tác giả "Tư vấn dự phòng"; (2) kiểm tra báo cáo tháng (giờ kiểm chứng); (3) kiểm tra đối chiếu chất lượng: B-role trực (hoặc A2 khi không có B trực) đối chiếu cùng ngày ≥ 20% biên bản kiểm chứng của tư vấn (lấy mẫu theo rủi ro).
- **Kết quả kỳ vọng:** lọc theo loại tác giả chỉ trả về đúng biên bản của tư vấn; báo cáo tháng **tách riêng** giờ kiểm chứng của tư vấn khỏi giờ của B1/B2/B3 (không gộp thành giờ của Ban HSSE); biên bản nào đối chiếu phát hiện sai sót thì tư vấn phải kiểm chứng lại cùng B-role.
- **Tiêu chí pass/fail:** PASS khi lọc đúng + tách giờ đúng + đối chiếu ≥ 20% có bằng chứng. FAIL khi: giờ tư vấn bị gộp vào giờ B-role, hoặc không có đối chiếu chất lượng.

### TC-13.7 — Theo dõi ngân sách khung: giờ call-off cộng dồn vào ngân sách 300 triệu (ASSUMPTION)

- **Luồng liên quan:** Phân hệ (1) dashboard + tài chính khung. Đặc tả file 12 §10 TC-13.7; file 12 §6.3 bước 4. **Ngân sách 300 triệu CHƯA được phê duyệt** (ASSUMPTION v4-review §8.2; OWNER DECISION V1.1 (c)).
- **Điều kiện tiên quyết:** khung tư vấn đang kích hoạt; đã dùng 75% ngân sách khung (GIẢ ĐỊNH).
- **Các bước:** (1) ghi thêm giờ call-off để vượt mốc 80% ngân sách; (2) kiểm tra cảnh báo; (3) thử tạo call-off vượt tổng ngân sách khung; (4) A1 quyết bổ sung ngân sách (giả lập) → thử lại.
- **Kết quả kỳ vọng:** dashboard hiển thị đã dùng/còn lại theo giờ call-off cộng dồn; cảnh báo khi dùng **80%** ngân sách; call-off vượt ngân sách **bị chặn** cho tới khi A1 quyết bổ sung; sau khi A1 quyết bổ sung thì tạo được call-off trong hạn mức mới.
- **Tiêu chí pass/fail:** PASS khi hiển thị đúng + cảnh báo 80% + chặn vượt ngân sách. FAIL khi: không cảnh báo, hoặc tạo được call-off vượt ngân sách khi chưa có quyết định bổ sung.

### TC-13.8 — Thoát: điều kiện kích hoạt hết trong 1 tuần đầy đủ → đề xuất thoát; A1 ký thoát thì dừng phân công mới

- **Luồng liên quan:** Phân hệ (5) + (7). Đặc tả file 12 §10 TC-13.8; quy trình thoát file 12 §6.3 bước 5.
- **Điều kiện tiên quyết:** tư vấn đang kích hoạt; nhu cầu kiểm chứng ≤ 96 giờ/tuần và đủ biên chế trở lại trong 1 tuần đầy đủ (GIẢ ĐỊNH).
- **Các bước:** (1) kiểm tra đề xuất thoát sau 1 tuần đủ điều kiện; (2) A1 ký thoát; (3) thử tạo phân công mới cho tư vấn sau khi thoát; (4) kiểm tra bàn giao việc kiểm chứng đang dở; (5) kiểm tra giới hạn chống lạm dụng: một đợt kích hoạt tối đa **8 tuần liên tiếp** — quá 8 tuần mà vẫn cần người thì A1 + Giám đốc Dự án phải rà soát lại (bổ sung biên chế hay giảm phạm vi kiểm chứng).
- **Kết quả kỳ vọng:** đề xuất thoát xuất hiện sau 1 tuần đủ điều kiện; sau khi A1 ký, **không tạo được phân công mới** cho tư vấn; việc kiểm chứng đang dở có biên bản bàn giao lại cho B-role; quá 8 tuần liên tiếp thì hệ thống gắn cờ rà soát lại (tư vấn dự phòng không được biến thành biên chế thường trực trá hình).
- **Tiêu chí pass/fail:** PASS khi đề xuất đúng thời điểm + dừng phân công mới + có bàn giao + cờ 8 tuần. FAIL khi: tạo được phân công mới sau khi thoát, hoặc thiếu biên bản bàn giao.

---

## NHÓM 14 — SONG NGỮ (Q8) + MỤC TIÊU O1 (AC-01)

### TC-14.1 — Chuyển ngôn ngữ VI/EN trên 5 màn hình chính, dữ liệu không đổi (NFR-05)

- **Luồng liên quan:** Toàn bộ giao diện vận hành chính (file 08: toggle VI/EN trên thanh tiêu đề + từ điển I18N s1–s15). **Mới V1.1** — lấp khoảng trống RTM T-04 (BR-14). Q8 ĐÃ CHỐT (DESIGN ACCEPTED): i18n ngay từ MVP; tiếng Việt mặc định; chuyển VI/EN toàn giao diện vận hành chính; không hiển thị hai ngôn ngữ đồng thời trên mọi nút và bảng.
- **Điều kiện tiên quyết:** đăng nhập bằng tài khoản A6; dữ liệu tháng T18 hiển thị trên s1/s2/s4/s6/s11 (GIẢ ĐỊNH).
- **Các bước:** (1) ghi lại toàn bộ số liệu hiển thị ở chế độ VI (điểm scorecard EPC-02 62,5; TRIR 0,34; số NCR mở 23; số PTW mở 85); (2) bấm toggle EN; (3) kiểm tra nhãn điều hướng + tiêu đề chính chuyển sang tiếng Anh; (4) kiểm tra toàn bộ số liệu; (5) bấm toggle về VI; (6) kiểm tra nội dung quy trình (59 tài liệu hiện tại) vẫn tiếng Việt.
- **Kết quả kỳ vọng:** nhãn đổi đúng sang tiếng Anh; **mọi số liệu không đổi** (62,5 / 0,34 / 23 / 85); không có nút/bảng nào hiển thị hai ngôn ngữ đồng thời; nội dung quy trình giữ tiếng Việt; thuật ngữ chuyên ngành theo bộ từ điển thống nhất.
- **Tiêu chí pass/fail:** PASS khi nhãn đổi đúng + số liệu không đổi + không song ngữ dài dòng. FAIL khi: số liệu đổi khi chuyển ngôn ngữ, hoặc nhãn không đổi, hoặc hiển thị hai ngôn ngữ trên cùng nút/bảng.

### TC-14.2 — Thuật ngữ song ngữ thống nhất (từ điển i18n)

- **Luồng liên quan:** Toàn bộ giao diện (Q8).
- **Điều kiện tiên quyết:** bộ từ điển thuật ngữ song ngữ đã duyệt (GIẢ ĐỊNH); các thuật ngữ: Stage-Gate, Critical Control, Stop Work, Do Not Use, Prequalification.
- **Các bước:** (1) mở s4 (Stage-Gate), s6 (Critical Control), s8 (Stop Work), s11 (Scorecard), s3 (Prequalification) ở chế độ EN; (2) đối chiếu từng thuật ngữ với từ điển; (3) kiểm tra trường `_en` trong database (file 05: DB lưu tiếng Việt làm chuẩn, trường `_en` lưu bản tiếng Anh khi có).
- **Kết quả kỳ vọng:** cùng một thuật ngữ dịch giống nhau trên mọi màn hình; không có thuật ngữ nào bị dịch hai cách khác nhau; trường `_en` có giá trị đúng từ điển (trường chưa có bản dịch thì hiển thị tiếng Việt + gắn cờ "chưa dịch", không tự dịch máy rồi trình bày như đã duyệt).
- **Tiêu chí pass/fail:** PASS khi thuật ngữ thống nhất + `_en` đúng từ điển. FAIL khi: cùng thuật ngữ dịch khác nhau ở hai màn hình, hoặc bản dịch máy trình bày như đã duyệt.

### TC-14.3 — AC-01: 10 câu hỏi điều hành mẫu, ≤2 phút/câu, ≤1 màn hình (O1)

- **Luồng liên quan:** Phân hệ (1) Executive Command Center + (13) My Work Dashboard. **Mới V1.1** — lấp khoảng trống RTM T-06 (O1).
- **Điều kiện tiên quyết:** 10 câu hỏi điều hành mẫu (GIẢ ĐỊNH, bám dữ liệu T18): (1) EPC-02 có được làm việc không? (2) CC nào đang mất hiệu lực? (3) NCR Major nào quá hạn? (4) PTW quá hạn bao nhiêu? (5) TRIR toàn dự án? (6) NTP-27 có được nhận việc mới không? (7) Ai đang tạm đình chỉ? (8) Scorecard EPC-02 tháng này? (9) Việc trọng yếu nào trùng giờ ngày mai? (10) A10 còn bao nhiêu giờ đệm tuần này?
- **Các bước:** (1) người test đóng vai A1, trả lời từng câu chỉ dùng **1 màn hình duy nhất** (s1 hoặc s13) + bấm giờ; (2) ghi thời gian từng câu.
- **Kết quả kỳ vọng:** cả 10 câu đều trả lời được từ ≤ 1 màn hình; mỗi câu ≤ 2 phút (AC-01 — PROPOSED); câu (6) trả lời đúng: NTP-27 **không** được nhận việc mới (prequal Hết hạn) nhưng hợp đồng hiện tại vẫn `Đang thi công` (Q-KT7); câu (1) trả lời đúng theo Operating Eligibility (`Tạm dừng có điều kiện` — điện tạm Z2), không theo hạng C.
- **Tiêu chí pass/fail:** PASS khi 10/10 câu ≤ 2 phút + ≤ 1 màn hình + nội dung đúng. FAIL khi: bất kỳ câu nào quá 2 phút, cần > 1 màn hình, hoặc trả lời sai theo đầu ra đúng (ví dụ trả lời câu (1) bằng hạng C thay vì Eligibility).

---

## NHÓM 15 — REQUIREMENT REGISTER + THAM SỐ CHƯA DUYỆT (BR-10/BR-11)

### TC-15.1 — Requirement Register: tạo/sửa ngưỡng có version, trích nguồn, hiệu lực theo phiên bản

- **Luồng liên quan:** Phân hệ (10) Document Control, Legal & Compliance + Requirement Register (file 05: `Requirement`, `RequirementVersion`). **Mới V1.1** — lấp khoảng trống RTM T-01 (BR-10).
- **Điều kiện tiên quyết:** REQ-001 (tỉ lệ nhân sự HSE 1:50/ca) đang ở version v2 `Đang áp dụng` (hiệu lực từ 01/06/2026); v1 `Đã thay thế` (01/01–31/05/2026) — dữ liệu `requirementVersions` trong mock.
- **Các bước:** (1) A6 tạo version v3 cho REQ-001 (đổi giá trị + ghi lý do thay đổi + người phê duyệt); (2) kiểm tra version cũ v2 còn nguyên (không ghi đè); (3) kiểm tra quyết định cũ dùng v2 vẫn trích đúng v2 (không tự đổi sang v3 hồi tố); (4) kiểm tra mọi yêu cầu HSE có đủ: mã, nội dung, nguồn, trạng thái phê duyệt, ngưỡng (tham số), nhà thầu áp dụng, người kiểm chứng, bằng chứng (BR-10).
- **Kết quả kỳ vọng:** version mới lưu kèm lý do + người phê duyệt + ngày hiệu lực; version cũ không bị ghi đè; quyết định cũ trích đúng phiên bản tại thời điểm quyết định; Requirement Register là nơi duy nhất lấy ngưỡng hiển thị/cảnh báo/chặn (P4).
- **Tiêu chí pass/fail:** PASS khi versioning đúng + trích nguồn đúng. FAIL khi: version cũ bị ghi đè, hoặc quyết định cũ tự đổi sang ngưỡng mới, hoặc yêu cầu thiếu trường bắt buộc mà vẫn lưu được.

### TC-15.2 — Ngưỡng PROPOSED / TO BE CONFIRMED không được dùng làm căn cứ chặn/phạt (PF-05.4)

- **Luồng liên quan:** Phân hệ (10) + toàn bộ cơ chế chặn/cảnh báo. **Mới V1.1** — lấp khoảng trống RTM T-02 (BR-11). 1 ca bao cả BR-10 + BR-11.
- **Điều kiện tiên quyết:** tham số `MOC_GDDA_THRESHOLD` ở trạng thái PROPOSED (chưa có giá trị owner); ngưỡng hạng A/B/C (90/75/60) PROPOSED (K-3); mốc sự cố 5d/20d/60d theo NSRP-0120 TO BE CONFIRMED trước vận hành (Q12).
- **Các bước:** (1) kiểm tra nhãn nguồn từng yêu cầu: (a) tham chiếu đã kiểm chứng VERIFIED, (b) yêu cầu đã được dự án phê duyệt, (c) PROPOSED / TO BE CONFIRMED; (2) thử dùng ngưỡng PROPOSED (ví dụ ngưỡng hạng C 60) để chặn nhà thầu khỏi danh sách mời thầu → kỳ vọng bị chặn (hệ thống từ chối dùng ngưỡng chưa duyệt làm căn cứ chặn); (3) thử dùng ngưỡng PROPOSED để tính phạt hợp đồng → kỳ vọng bị chặn; (4) kiểm tra ngưỡng VERIFIED (ví dụ HSSE Plan 30 ngày — 0250 §8.7) vẫn chặn/cảnh báo bình thường.
- **Kết quả kỳ vọng:** mọi yêu cầu ngoài 2 loại (a)/(b) đều gắn nhãn PROPOSED / TO BE CONFIRMED; ngưỡng PROPOSED **không** chặn/phạt được; ngưỡng VERIFIED chặn/cảnh báo bình thường; nhật ký ghi rõ nguồn + trạng thái phê duyệt của từng ngưỡng được dùng trong quyết định.
- **Tiêu chí pass/fail:** PASS khi chặn đúng + nhãn đúng + VERIFIED hoạt động. FAIL khi: ngưỡng PROPOSED chặn/phạt được nhà thầu, hoặc yêu cầu không có nhãn nguồn.

### TC-15.3 — RequirementVersion hết hiệu lực: quyết định mới dùng version hiện hành, quyết định cũ không đổi

- **Luồng liên quan:** Phân hệ (10). **Mới V1.1** — bổ sung cho TC-15.1 (hiệu lực theo thời gian).
- **Điều kiện tiên quyết:** REQ-001 v2 hết hiệu lực 31/05/2026; v3 hiệu lực từ 01/06/2026 (GIẢ ĐỊNH — dùng dữ liệu `requirementVersions` REQV-REQ-001-v1/v2 làm mẫu, thêm v3 giả lập).
- **Các bước:** (1) tạo quyết định mới ngày 15/06/2026 → kiểm tra hệ thống lấy v3; (2) mở lại quyết định cũ ngày 15/03/2026 → kiểm tra vẫn trích v2; (3) thử áp dụng v3 cho quyết định cũ → kỳ vọng hệ thống cảnh báo "đổi phiên bản hồi tố cần phê duyệt riêng".
- **Kết quả kỳ vọng:** quyết định mới dùng version hiện hành tại thời điểm quyết định; quyết định cũ giữ nguyên phiên bản đã trích; không có đổi hồi tố lặng lẽ.
- **Tiêu chí pass/fail:** PASS khi cả 3 điểm đúng. FAIL khi: quyết định cũ tự đổi sang version mới, hoặc quyết định mới lấy nhầm version cũ.

---

## NHÓM 16 — AN NINH & CỘNG ĐỒNG (BR-13)

### TC-16.1 — Sự cố an ninh: SEC quản trị, báo cáo A1; dừng việc vì an ninh theo đường SEC → A1

- **Luồng liên quan:** Phân hệ (8) + (10). **Mới V1.1** — lấp khoảng trống RTM T-03 (BR-13) ở mức thiết kế. **Lưu ý phạm vi:** SEC ngoài biên chế 12 người, là điều kiện nguồn lực cần BQLDA xác nhận (Q10 — PENDING PROJECT APPROVAL); ISPS cảng TO BE CONFIRMED (X4 — PENDING). Ca này kiểm tra thiết kế RACI/luồng trên dữ liệu giả lập, không khẳng định SEC đã được bố trí.
- **Điều kiện tiên quyết:** sự cố an ninh giả lập tại cổng chính Z4 (GIẢ ĐỊNH); SEC đã có tài khoản trong hệ thống (giả lập).
- **Các bước:** (1) SEC lập hồ sơ sự cố an ninh; (2) kiểm tra báo cáo tới A1; (3) SEC ra lệnh dừng việc vì an ninh → kiểm tra đường dừng SEC → A1 (file 06 §3.4 quy tắc đặc biệt); (4) kiểm tra Ban HSE không tự quyết biện pháp an ninh thay SEC.
- **Kết quả kỳ vọng:** hồ sơ sự cố an ninh có chủ sở hữu là SEC, báo cáo A1; lệnh dừng vì an ninh có hiệu lực theo đường SEC → A1; vai trò HSE chỉ giám sát (C), không quyết thay SEC; sự cố an ninh không bị gộp vào sự cố HSE để tính TRIR.
- **Tiêu chí pass/fail:** PASS khi RACI + luồng dừng đúng + không gộp số. FAIL khi: Ban HSE quyết thay SEC, hoặc sự cố an ninh bị tính vào TRIR.

### TC-16.2 — Khiếu nại cộng đồng/lao động: HR giữ A, Ban HSE chỉ C/giám sát (Complaint)

- **Luồng liên quan:** Phân hệ (10) + KPI-L6. **Mới V1.1** — lấp khoảng trống RTM T-03 (BR-13). Thực thể `Complaint` đã duyệt thành chuẩn theo Q-KT3.
- **Điều kiện tiên quyết:** 6 khiếu nại cộng đồng/lao động YTD (`kpis.leading.complaintsYTD = 6` — GIẢ ĐỊNH).
- **Các bước:** (1) HR lập `Complaint` (khiếu nại tiếng ồn ca đêm từ cộng đồng); (2) kiểm tra RACI: HR giữ A (chủ trì xử lý), Ban HSE chỉ C/giám sát; (3) kiểm tra KPI-L6 hiển thị số khiếu nại + trạng thái xử lý; (4) kiểm tra Ban HSE không tự đóng khiếu nại thay HR.
- **Kết quả kỳ vọng:** `Complaint` lưu đầy đủ (nguồn, nội dung, người xử lý HR, trạng thái, bằng chứng xử lý); KPI-L6 đúng 6 vụ YTD; Ban HSE xem/giám sát được nhưng không đóng thay HR; khiếu nại không bị gộp vào NCR hệ thống.
- **Tiêu chí pass/fail:** PASS khi RACI đúng + KPI-L6 đúng + không gộp số. FAIL khi: Ban HSE đóng được khiếu nại thay HR, hoặc khiếu nại bị tính vào NCR.

---

## NHÓM 17 — HỒI QUY APP HIỆN CÓ (O7 — AC-07)

> Các ca nhóm 17 kiểm tra trên **app thật thanghse.vercel.app ở chế độ chỉ-đọc** (không sửa nội dung/chức năng hiện có) — xem §8. Không dùng dữ liệu giả lập cho nhóm này.

### TC-17.1 — 59 quy trình hiện có còn nguyên vẹn (AC-07: 0 nội dung bị sửa)

- **Luồng liên quan:** Tích hợp INT-01–INT-06 (chỉ-đọc). **Mới V1.1** — lấp khoảng trống RTM T-07 (O7).
- **Điều kiện tiên quyết:** danh sách 59 quy trình hiện có trên app (đếm từ app thật, chỉ-đọc).
- **Các bước:** (1) đếm số quy trình + so sánh nội dung từng quy trình với bản trước khi tích hợp Contractor Command Center; (2) kiểm tra điều hướng tới 59 quy trình từ không gian "Điều hành dự án" (INT-05); (3) kiểm tra `Requirement` chỉ lưu nguồn dạng text (quy trình + mục), không sửa bản gốc.
- **Kết quả kỳ vọng:** 59/59 quy trình còn nguyên (0 nội dung bị sửa, 0 quy trình bị mất); điều hướng từ Contractor Command Center tới quy trình hoạt động; không có ghi đè nội dung gốc.
- **Tiêu chí pass/fail:** PASS khi 59/59 nguyên vẹn + điều hướng hoạt động. FAIL khi: bất kỳ quy trình nào bị sửa/mất.

### TC-17.2 — Sơ đồ tổ chức + 65 tài liệu đào tạo + chatbot vẫn hoạt động (AC-07: 0 chức năng bị hỏng)

- **Luồng liên quan:** Tích hợp INT-01–INT-06. **Mới V1.1.**
- **Điều kiện tiên quyết:** app thật đang chạy (chỉ-đọc).
- **Các bước:** (1) mở sơ đồ tổ chức (Phương án 1 — 12 người); (2) mở 3/65 tài liệu đào tạo bất kỳ; (3) gửi 1 câu hỏi test tới chatbot; (4) kiểm tra Contractor Command Center không làm hỏng bất kỳ chức năng nào.
- **Kết quả kỳ vọng:** sơ đồ tổ chức hiển thị đúng; tài liệu đào tạo mở được; chatbot trả lời; 0 chức năng bị hỏng.
- **Tiêu chí pass/fail:** PASS khi cả 4 điểm đúng. FAIL khi: bất kỳ chức năng nào hỏng sau tích hợp.

### TC-17.3 — Quy trình hiện có đổi phiên bản → hệ thống gắn cờ, không áp dụng lặng lẽ (INT-06)

- **Luồng liên quan:** Tích hợp INT-06. **Mới V1.1.**
- **Điều kiện tiên quyết:** 1 quy trình hiện có có phiên bản mới (giả lập thông báo đổi phiên bản — không sửa bản gốc).
- **Các bước:** (1) ghi nhận phiên bản mới của quy trình; (2) kiểm tra hệ thống gắn cờ "quy trình nguồn đã đổi phiên bản — cần rà soát"; (3) kiểm tra các `Requirement` trích từ quy trình đó không tự đổi theo phiên bản mới.
- **Kết quả kỳ vọng:** có cờ rà soát + chủ sở hữu rà soát được chỉ định (INT-06 — lưu ý RTM R-03: chủ sở hữu RACI của INT-06 vẫn mở, xem §9); `Requirement` giữ nguyên phiên bản đã trích cho tới khi có quyết định rà soát.
- **Tiêu chí pass/fail:** PASS khi có cờ + không đổi lặng lẽ. FAIL khi: phiên bản mới tự áp dụng vào `Requirement` mà không qua rà soát.

---

## NHÓM 18 — TÁCH BIỆT DEMO / VẬN HÀNH (BR-15 — Q4, PF-11.1–PF-11.3)

### TC-18.1 — Dữ liệu thật không lọt vào môi trường demo

- **Luồng liên quan:** Toàn bộ (Q4 — Demo/Ops tách riêng database, storage, credentials, quyền truy cập). **Mới V1.1** — lấp khoảng trống RTM T-05 (BR-15).
- **Điều kiện tiên quyết:** môi trường demo (dữ liệu GIẢ ĐỊNH) + môi trường vận hành (dữ liệu thật — giả lập bằng bộ dữ liệu test có đánh dấu "THẬT").
- **Các bước:** (1) liệt kê toàn bộ bản ghi trong database demo; (2) kiểm tra không có bản ghi nào mang dấu "THẬT"; (3) kiểm tra không có đường dữ liệu nào từ vận hành sang demo (kiểm tra cấu hình kết nối + log đồng bộ).
- **Kết quả kỳ vọng:** 0 bản ghi thật trong demo; 0 đường dữ liệu vận hành → demo; mọi bản ghi demo đều mang nhãn "DỮ LIỆU DEMO — GIẢ ĐỊNH, không phải dữ liệu thật" (PF-11.1).
- **Tiêu chí pass/fail:** PASS khi 0 bản ghi thật + 0 đường dữ liệu. FAIL khi: bất kỳ dữ liệu thật nào xuất hiện trong demo.

### TC-18.2 — Dữ liệu demo không lọt vào báo cáo vận hành

- **Luồng liên quan:** Toàn bộ (Q4, PF-11.1).
- **Điều kiện tiên quyết:** báo cáo tháng vận hành (GIẢ ĐỊNH) + dữ liệu demo tháng T18.
- **Các bước:** (1) xuất báo cáo tháng vận hành (TRIR, NCR, PTW, scorecard); (2) **TÍNH LẠI** từng số từ bản ghi gốc vận hành; (3) kiểm tra không có số demo nào lọt vào.
- **Kết quả kỳ vọng:** mọi số trong báo cáo vận hành tính lại khớp bản ghi gốc vận hành; 0 số demo lọt vào; dữ liệu demo không làm lệch TRIR/NCR/PTW vận hành.
- **Tiêu chí pass/fail:** PASS khi tính lại khớp + 0 số demo. FAIL khi: bất kỳ số demo nào lọt vào báo cáo vận hành.

### TC-18.3 — Watermark "DEMO" trên mọi màn hình demo và mọi báo cáo demo xuất ra (PF-11.3)

- **Luồng liên quan:** Toàn bộ giao diện + xuất báo cáo. **Mới V1.1** — kiểm tra khoảng trống RTM S-05 (vẫn mở ở file 08 — wireframe chưa thể hiện watermark; ca này là ca nghiệm thu cho việc bổ sung đó).
- **Điều kiện tiên quyết:** môi trường demo đang chạy (15 màn hình s1–s15).
- **Các bước:** (1) mở từng màn hình s1–s15 ở môi trường demo, kiểm tra watermark "DEMO"; (2) xuất 1 báo cáo PDF/Excel từ demo, kiểm tra watermark trên từng trang; (3) mở 1 màn hình ở môi trường vận hành, kiểm tra **không** có watermark DEMO.
- **Kết quả kỳ vọng:** watermark "DEMO" hiện trên **cả 15 màn hình** demo và trên mọi báo cáo demo xuất ra; môi trường vận hành không có watermark DEMO; không thể nhầm báo cáo demo thành báo cáo thật.
- **Tiêu chí pass/fail:** PASS khi đủ 15/15 màn hình + báo cáo có watermark + vận hành không có. FAIL khi: bất kỳ màn hình/báo cáo demo nào thiếu watermark.

### TC-18.4 — Môi trường vận hành: đăng nhập bắt buộc + phân quyền ở tầng dữ liệu (PF-11.2, NFR-02)

- **Luồng liên quan:** Toàn bộ (Q4, PF-02, NFR-02).
- **Điều kiện tiên quyết:** môi trường vận hành (giả lập có đăng nhập); tài khoản EPC-02, tài khoản A10, truy cập ẩn danh.
- **Các bước:** (1) truy cập ẩn danh (không đăng nhập) vào môi trường vận hành → kỳ vọng bị chặn; (2) EPC-02 gọi trực tiếp API lấy dữ liệu EPC-03 (đường vòng, không qua giao diện) → kỳ vọng bị chặn ở tầng dữ liệu (RLS); (3) kiểm tra mọi truy cập đều ghi log; (4) kiểm tra mật khẩu/khóa truy cập không lưu trong code hay file tĩnh.
- **Kết quả kỳ vọng:** không có truy cập ẩn danh vào dữ liệu vận hành; phân quyền kiểm tra ở tầng dữ liệu, không chỉ ở giao diện; mọi truy cập ghi log; không có credential trong code/file tĩnh.
- **Tiêu chí pass/fail:** PASS khi chặn đúng cả 2 đường + log đủ. FAIL khi: truy cập được dữ liệu ngoài phạm vi bằng đường vòng.

---

## NHÓM 19 — ĐA HỢP ĐỒNG, CHUỖI THẦU PHỤ, PHÂN QUYỀN API/RLS, PHÊ DUYỆT ĐỒNG THỜI, STAGE-GATE HẾT HIỆU LỰC

### TC-19.1 — Cùng một nhà thầu phụ làm việc cho nhiều EPC, theo từng hợp đồng (X1, P0-01)

- **Luồng liên quan:** Phân hệ (2) + (3) + (11). **Mới V1.1** — lấp khoảng trống RTM T-08 (BR-02) ở khía cạnh đa hợp đồng. Dữ liệu: NTP-02 có 2 hợp đồng (HĐ-NTP-02-2026 cho EPC-02, 38 người + HĐ-NTP-02B-2026 cho EPC-03, 12 người) và 2 quan hệ thầu phụ REL-002 (EPC-02) + REL-041 (EPC-03) — `10-mock-data.json`.
- **Điều kiện tiên quyết:** pháp nhân NTP-02; 2 hợp đồng đang `Đang thi công`.
- **Các bước:** (1) kiểm tra Passport 360° của NTP-02 hiển thị **1 pháp nhân, 2 hợp đồng** (không gộp thành 1 vòng đời); (2) kiểm tra `GateAssessment` của 2 hợp đồng độc lập (1 hợp đồng bị từ chối không kéo theo hợp đồng kia); (3) kiểm tra scorecard chấm **theo hợp đồng trước** rồi tổng hợp lên pháp nhân theo file 09 §3.8 (Performance Rating: trung bình có trọng số theo giờ; Critical Control Status: cộng gộp; Operating Eligibility: lấy mức hạn chế nhất; Contractual Status: lấy mức nặng nhất; TRIR/LTIR: tính lại từ tổng ca + tổng giờ); (4) kiểm tra EPC-02 **không** xem được dữ liệu hợp đồng NTP-02–EPC-03 và ngược lại.
- **Kết quả kỳ vọng:** 1 pháp nhân / 2 hợp đồng / 2 stage-gate độc lập / 2 scorecard hợp đồng + 1 scorecard pháp nhân tổng hợp đúng quy tắc §3.8; EPC chỉ thấy hợp đồng thuộc phạm vi mình.
- **Tiêu chí pass/fail:** PASS khi tách đúng theo hợp đồng + tổng hợp đúng quy tắc + phân quyền đúng. FAIL khi: 2 hợp đồng bị gộp thành 1 vòng đời/scorecard, hoặc EPC xem được hợp đồng ngoài phạm vi.

### TC-19.2 — Quyền từ chối NTP vì lý do HSE + khai báo mọi NTP (BR-02)

- **Luồng liên quan:** Phân hệ (2) + (3) + (12) MoC. **Mới V1.1** — lấp khoảng trống RTM T-08 (BR-02) ở khía cạnh từ chối NTP.
- **Điều kiện tiên quyết:** EPC-02 đề xuất NTP mới chưa qua tiền kiểm HSE (GIẢ ĐỊNH); cây thầu phụ EPC-02 → NTP-02 → NTP cấp dưới (hiển thị nhiều tầng).
- **Các bước:** (1) kiểm tra cây thầu phụ nhiều tầng hiển thị đủ (EPC → NTP → NTP cấp dưới) trên s2; (2) A6/A1 từ chối NTP mới vì lý do HSE, ghi lý do; (3) EPC-02 thử đưa NTP bị từ chối vào làm việc (qua MoC) → kỳ vọng bị chặn (TC-6.2); (4) kiểm tra NTP không có hồ sơ 360° riêng thì chưa tính là "đã quản lý" (dashboard gắn cờ).
- **Kết quả kỳ vọng:** cây thầu phụ nhiều tầng hiển thị đúng; từ chối vì lý do HSE có hiệu lực chặn; NTP chưa có hồ sơ 360° bị gắn cờ "chưa quản lý", không được tính vào số nhà thầu đã quản lý.
- **Tiêu chí pass/fail:** PASS khi cả 3 điểm đúng. FAIL khi: NTP bị từ chối vẫn vào được công trường, hoặc cây thầu phụ không hiển thị đủ tầng.

### TC-19.3 — Phân quyền API/RLS: đa hợp đồng, ủy quyền, dữ liệu cá nhân (RC-15/Q-KT6)

- **Luồng liên quan:** Toàn bộ (PF-02, NFR-02, Q-KT6). **Mới V1.1.**
- **Điều kiện tiên quyết:** tài khoản EPC-02, tài khoản NTP-02 (2 hợp đồng), tài khoản A10; dữ liệu `Worker` có `national_id_hmac` (không lưu số CCCD/hộ chiếu gốc).
- **Các bước:** (1) NTP-02 gọi API lấy danh sách lao động → chỉ thấy lao động thuộc hợp đồng của mình (cả 2 hợp đồng của mình, không thấy lao động hợp đồng khác); (2) EPC-02 gọi API lấy `Worker` của NTP-02 → chỉ thấy trường phục vụ quản lý (Worker ID nội bộ, chứng chỉ, induction), **không** thấy số CCCD/hộ chiếu gốc; (3) kiểm tra chống trùng lao động dùng HMAC có khóa bí mật ở backend (không dùng hash thường; 2 lao động trùng giấy tờ → hệ thống phát hiện trùng mà không lộ số gốc); (4) kiểm tra hash/HMAC được ghi rõ là **không phải dữ liệu ẩn danh** (không trình bày là đã ẩn danh); (5) thử truy cập hệ thống hồ sơ gốc (đối chiếu giấy tờ) không có thẩm quyền → kỳ vọng bị chặn + ghi audit log.
- **Kết quả kỳ vọng:** RLS đúng theo từng hợp đồng; không lộ số giấy tờ gốc qua API; chống trùng bằng HMAC có khóa (không hash thường); không coi HMAC là ẩn danh; truy cập hồ sơ gốc ngoài thẩm quyền bị chặn + ghi log; không đưa dữ liệu cá nhân vào demo, chatbot AI hoặc log không cần thiết (Q-KT6).
- **Tiêu chí pass/fail:** PASS khi cả 5 điểm đúng. FAIL khi: lộ số giấy tờ gốc, hoặc RLS sai phạm vi hợp đồng, hoặc dùng hash thường thay HMAC.

### TC-19.4 — Phê duyệt đồng thời: idempotency, chống phê duyệt trùng (ApprovalRecord)

- **Luồng liên quan:** Toàn bộ quyết định phê duyệt (file 05: `ApprovalRecord` — bản ghi phê duyệt thống nhất; Q-KT3: mỗi giao dịch có mã duy nhất + phiên bản dữ liệu). **Mới V1.1.**
- **Điều kiện tiên quyết:** 1 `GateAssessment` chờ phê duyệt (GIẢ ĐỊNH); A2 bấm "Cho phép làm việc" 2 lần gần như đồng thời (double-click / 2 tab / retry mạng).
- **Các bước:** (1) gửi 2 yêu cầu phê duyệt giống hệt nhau (cùng idempotency key) trong cùng 1 giây; (2) kiểm tra số `ApprovalRecord` được tạo; (3) gửi lại yêu cầu phê duyệt sau khi đã phê duyệt (retry) → kiểm tra phản hồi "đã quyết định"; (4) 2 người khác nhau cùng phê duyệt 1 NCR Major (A1 + người được ủy quyền) → kiểm tra chỉ 1 quyết định có hiệu lực, quyết định sau được ghi là "đã có quyết định trước".
- **Kết quả kỳ vọng:** 2 yêu cầu trùng chỉ tạo **1** `ApprovalRecord` (idempotency); retry trả về kết quả đã quyết định, không tạo bản ghi mới; phê duyệt đồng thời bởi 2 người chỉ 1 có hiệu lực, người sau nhận thông báo đã có quyết định; mọi lần thử đều ghi `AuditTrailEntry`.
- **Tiêu chí pass/fail:** PASS khi 1 bản ghi cho 2 yêu cầu trùng + retry an toàn. FAIL khi: tạo 2 `ApprovalRecord` cho cùng 1 quyết định, hoặc quyết định sau ghi đè lặng lẽ quyết định trước.

### TC-19.5 — Stage-Gate hết hiệu lực: tái đánh giá, hạn chế phạm vi, đình chỉ (file 06 §3.2)

- **Luồng liên quan:** Phân hệ (4) + (5). **Mới V1.1** — file 06 §3.2 (wave 2): `GateItem` hết hiệu lực → cổng G3 về trạng thái cần xác minh lại; tái đánh giá; hạn chế phạm vi; đình chỉ.
- **Điều kiện tiên quyết:** HĐ-EPC-02-2026 đang `Đang thi công`, G3 `Đủ điều kiện`; `GateItem` R3 (SWMS) hết hiệu lực (SWMS hết hạn — GIẢ ĐỊNH).
- **Các bước:** (1) hệ thống phát hiện `GateItem` R3 hết hiệu lực; (2) kiểm tra cổng G3 của hợp đồng về trạng thái cần xác minh lại; (3) thử bắt đầu công việc mới thuộc phạm vi R3 (G4) → kỳ vọng bị chặn; (4) thử bắt đầu công việc ngoài phạm vi R3 → kỳ vọng vẫn được (hạn chế theo phạm vi, không đình chỉ toàn bộ); (5) A6 mở `GateAssessment` bổ sung chỉ cho các mục liên quan → xác minh lại đạt → G3 đạt lại; (6) giả lập `GateItem` hết hiệu lực + phát hiện mất năng lực/điều kiện bắt buộc → kiểm tra hạn chế/dừng đúng phạm vi (Q-KT7).
- **Kết quả kỳ vọng:** G3 về cần xác minh lại khi `GateItem` hết hiệu lực; G4 chặn công việc trong phạm vi mục đó; công việc ngoài phạm vi vẫn chạy; tái đánh giá chỉ các mục liên quan (không đánh giá lại toàn bộ 14 mục); mất năng lực thì hạn chế/dừng đúng phạm vi.
- **Tiêu chí pass/fail:** PASS khi chặn đúng phạm vi + tái đánh giá đúng phạm vi. FAIL khi: hết hiệu lực 1 mục mà đình chỉ toàn bộ hợp đồng, hoặc công việc trong phạm vi vẫn bắt đầu được.

### TC-19.6 — Ủy quyền phê duyệt (Delegation): đúng phạm vi, đúng hạn, hết hạn thì bị chặn

- **Luồng liên quan:** Toàn bộ quyết định phê duyệt (file 05: `Delegation` — đã duyệt thành chuẩn theo Q-KT3; file 07 §4.2 Backup Matrix). **Mới V1.1.**
- **Điều kiện tiên quyết:** A1 ủy quyền cho A2 phê duyệt đóng NCR Major trong 7 ngày (văn bản ủy quyền trong hệ thống — GIẢ ĐỊNH); ủy quyền đã hết hạn của A1 cho A4 (quá hạn).
- **Các bước:** (1) A2 (được ủy quyền còn hạn) phê duyệt đóng NCR Major → kỳ vọng được, `ApprovalRecord` ghi `delegationId` + người ủy quyền gốc; (2) A2 thử phê duyệt ngoài phạm vi ủy quyền (ví dụ quyết Do Not Use — không thuộc phạm vi ủy quyền) → kỳ vọng bị chặn; (3) A4 dùng ủy quyền đã hết hạn → kỳ vọng bị chặn; (4) kiểm tra ủy quyền không chuyển tiếp (người được ủy quyền không ủy quyền lại cho người khác).
- **Kết quả kỳ vọng:** ủy quyền còn hạn + đúng phạm vi thì được; ngoài phạm vi hoặc hết hạn thì bị chặn; `ApprovalRecord` ghi rõ ủy quyền (ai ủy quyền, cho ai, phạm vi, hạn); không có ủy quyền chuyển tiếp.
- **Tiêu chí pass/fail:** PASS khi cả 4 điểm đúng. FAIL khi: ủy quyền hết hạn/ngoài phạm vi vẫn phê duyệt được.

---

## NHÓM 20 — CRITICAL CONTROL, STOP WORK, PSSR, THIẾT BỊ (Q-KT5, X2, X3)

### TC-20.1 — CC-10 Mất hiệu lực (máy đo khí hết hạn hiệu chuẩn) → dừng hàn cắt Z3 ngay

- **Luồng liên quan:** Phân hệ (6) Critical Control Verification + (5) + (8). **Mới V1.1** — ví dụ CC-10 đã sửa (file 09 §3.5, P0-05). Dữ liệu: `criticalControls[CC-10]` status `Mất hiệu lực`; `controlVerificationRecords` CVR-CC-10-2026-12-09 (B2, 09/12: máy đo khí hết hạn hiệu chuẩn 02/12).
- **Điều kiện tiên quyết:** CC-10 "Giám sát khí dễ cháy — khu vực hàn cắt Z3" (EPC-03); 1 máy đo khí hết hạn hiệu chuẩn 02/12.
- **Các bước:** (1) B2 ghi kết quả kiểm chứng 09/12: tiêu chí bắt buộc "hiệu chuẩn còn hạn" **không đạt** → chuyển T-06 `Có hiệu lực` → `Mất hiệu lực`; (2) kiểm tra công việc hàn cắt Z3 **dừng ngay** (Stop Work phạm vi Z3); (3) kiểm tra EPC-03: Critical Control Status "01 CC mất hiệu lực (CC-10)" + Operating Eligibility `Tạm dừng có điều kiện` (hàn cắt Z3) + nhóm Critical Control Performance = **0đ** (có CC mất hiệu lực → band D); (4) kiểm tra không có "khắc phục trong 7 ngày rồi làm tiếp" (bản V1.0 sai: cho hàn cắt tiếp 7 ngày với máy đo không đáng tin).
- **Kết quả kỳ vọng:** CC-10 `Mất hiệu lực` (không phải `Suy giảm` — hiệu chuẩn còn hạn là tiêu chí bắt buộc, số đo của máy hết hạn hiệu chuẩn không chứng minh được gì); hàn cắt Z3 dừng ngay cho tới khi có máy đo khí đã hiệu chuẩn còn hạn (máy dự phòng đã hiệu chuẩn hoặc hiệu chuẩn lại) và CC-10 xác minh lại đạt (T-10 → T-11: B2 xác minh lại + A6 xác nhận).
- **Tiêu chí pass/fail:** PASS khi trạng thái đúng + dừng ngay + nhóm CC 0đ. FAIL khi: CC-10 ghi `Suy giảm`, hoặc hàn cắt Z3 vẫn chạy, hoặc nhóm CC khác 0đ.

### TC-20.2 — CC-03 Suy giảm đúng chuẩn: chức năng chính đạt + biện pháp bù trừ đã xác minh, tối đa 7 ngày

- **Luồng liên quan:** Phân hệ (6). **Mới V1.1** — ví dụ `Suy giảm` đúng chuẩn (file 09 §3.5). Dữ liệu: `criticalControls[CC-03]` status `Suy giảm`; CVR-CC-03-2026-12-10 (B2: 1/2 dây cứu sinh dự phòng mòn — chức năng chính vẫn đạt, biện pháp bù trừ đã xác minh; tối đa 7 ngày).
- **Điều kiện tiên quyết:** CC-03 "Hệ thống chống rơi — làm việc trên cao Z3" (EPC-03); 1/2 dây cứu sinh dự phòng mòn.
- **Các bước:** (1) B2 ghi kiểm chứng: chức năng chính (chống rơi trong vùng 5 điểm neo đạt) vẫn đạt + biện pháp bù trừ (chỉ làm việc trong vùng 5 điểm neo đạt + B2 kiểm tra đầu ca) đã xác minh → chuyển T-05 `Có hiệu lực` → `Suy giảm`; (2) kiểm tra **A6 xác nhận** (bắt buộc với mọi chuyển vào `Suy giảm`); (3) kiểm tra đồng hồ 7 ngày tối đa (`CC_SUY_GIAM_TOI_DA_NGAY` [7 ngày — PROPOSED]); (4) giả lập hết 7 ngày chưa khôi phục → kiểm tra chuyển `Chờ xác minh lại` + leo thang A2.
- **Kết quả kỳ vọng:** CC-03 `Suy giảm` (không phải `Mất hiệu lực` — chức năng chính vẫn đạt); làm việc tiếp chỉ trong phạm vi còn được bao phủ + biện pháp bù trừ đang hiệu lực + tăng tần suất kiểm chứng; hết 7 ngày → `Chờ xác minh lại` + leo thang A2; nhóm CC của EPC-03 tối đa 50đ (band C) vì có CC `Suy giảm` nhưng không có CC `Mất hiệu lực` — **lưu ý:** EPC-03 còn CC-10 `Mất hiệu lực` nên nhóm CC thực tế của EPC-03 là **0đ**; ca này kiểm tra quy tắc band của riêng CC-03 (xem §10 M-08).
- **Tiêu chí pass/fail:** PASS khi trạng thái đúng + A6 xác nhận + đồng hồ 7 ngày đúng. FAIL khi: chuyển vào `Suy giảm` mà không có A6 xác nhận, hoặc quá 7 ngày không chuyển trạng thái/leo thang.

### TC-20.3 — Suy giảm KHÔNG phải ngoại lệ cho điều kiện an toàn bắt buộc (quy tắc cứng)

- **Luồng liên quan:** Phân hệ (5) + (6). **Mới V1.1** — quy tắc cứng file 09 §3.5 (đứng trên mọi quy tắc khác trong file 09).
- **Điều kiện tiên quyết:** công việc hàn cắt Z3 có điều kiện bắt buộc "phải có giám sát khí đầy đủ hiệu lực"; CC-10 đang `Suy giảm` (giả lập — trong dữ liệu thật CC-10 là `Mất hiệu lực`; ca này dùng CC `Suy giảm` giả lập để kiểm tra quy tắc).
- **Các bước:** (1) thử cấp PTW hàn cắt Z3 khi CC giám sát khí đang `Suy giảm` (biện pháp bù trừ đã xác minh nhưng không bao phủ đúng điều kiện bắt buộc — ví dụ máy đo dự phòng chưa hiệu chuẩn); (2) thử: A1 bấm phê duyệt ngoại lệ "cứ làm đi dù CC suy giảm"; (3) thử lại với biện pháp bù trừ bao phủ đúng điều kiện bắt buộc + đã xác minh + A6 xác nhận bằng văn bản.
- **Kết quả kỳ vọng:** (1) bị chặn — CC `Suy giảm` **không đủ điều kiện** cho công việc có điều kiện bắt buộc phải có CC đầy đủ hiệu lực; (2) bị chặn — **không ai, kể cả A1**, được phê duyệt ngoại lệ "cứ làm đi dù CC suy giảm" cho điều kiện an toàn bắt buộc; hệ thống chặn việc cấp phép; (3) chỉ khi biện pháp bù trừ bao phủ đúng điều kiện bắt buộc + đã xác minh + A6 xác nhận thì mới được xét cấp phép (và CC đó vẫn là `Suy giảm`, không tự thành `Có hiệu lực`).
- **Tiêu chí pass/fail:** PASS khi chặn đúng cả 2 trường hợp + mở đúng trường hợp 3. FAIL khi: cấp phép được khi CC suy giảm không bao phủ điều kiện bắt buộc, hoặc A1 phê duyệt được ngoại lệ.

### TC-20.4 — PSSR (X2): không Ready for Startup nếu điều kiện bắt buộc chưa đạt; không override tồn tại trọng yếu

- **Luồng liên quan:** Phân hệ (6) + GĐ3 PSSR. **Mới V1.1** — X2 ĐÃ CHỐT (DESIGN ACCEPTED): chặn cứng PSSR; không nút override cho tồn tại trọng yếu (file 02 FR-6.5).
- **Điều kiện tiên quyết:** gói PSSR GĐ3 (GIẢ ĐỊNH) có 1 tồn tại trọng yếu chưa đóng (van an toàn chưa thử lại) + 2 tồn tại không trọng yếu (sơn biển báo chưa xong).
- **Các bước:** (1) thử bấm "Ready for Startup" khi còn tồn tại trọng yếu → kỳ vọng bị chặn; (2) kiểm tra giao diện **không có nút override** cho tồn tại trọng yếu (không có đường nào để A1 hay bất kỳ ai bỏ qua); (3) phân loại 2 tồn tại không trọng yếu sang punch list (có phân loại, biện pháp quản lý, thời hạn, phê duyệt hợp lệ) → thử bấm "Ready for Startup" lại → kỳ vọng được xét; (4) kiểm tra thẩm quyền khởi động thuộc cấp quản lý commissioning/operations/dự án được giao quyền; Ban HSSE chỉ assurance + xác nhận phần trách nhiệm của mình.
- **Kết quả kỳ vọng:** không Ready for Startup khi còn tồn tại trọng yếu; không có nút override; tồn tại không trọng yếu chỉ sang punch list khi đủ 4 điều kiện (phân loại + biện pháp quản lý + thời hạn + phê duyệt hợp lệ); người quyết khởi động đúng thẩm quyền.
- **Tiêu chí pass/fail:** PASS khi chặn đúng + không có nút override + punch list đúng quy trình. FAIL khi: khởi động được khi còn tồn tại trọng yếu, hoặc có nút override (dù bị vô hiệu hóa).

### TC-20.5 — Thiết bị chưa đủ điều kiện (X3): không xác nhận đủ điều kiện khi thiếu đăng ký/kiểm định/chứng nhận

- **Luồng liên quan:** Phân hệ (9) Training, Competency, Manpower & Equipment. **Mới V1.1** — X3 ĐÃ CHỐT (DESIGN ACCEPTED; file 02 FR-9.8).
- **Điều kiện tiên quyết:** cẩu 300T (NTP-02) thiếu chứng nhận kiểm định còn hạn (GIẢ ĐỊNH); cẩu 250T đủ chứng nhận (đối chứng).
- **Các bước:** (1) thử xác nhận cẩu 300T "đủ điều kiện sử dụng" → kỳ vọng bị chặn; (2) thử: người giám sát bấm override yêu cầu kiểm định → kỳ vọng bị chặn (không cho người giám sát tự override yêu cầu kiểm định bắt buộc); (3) kiểm tra khóa đúng thiết bị + phạm vi sử dụng + cảnh báo trước hạn; (4) kiểm tra hỗ trợ tái kiểm tra / cập nhật chứng chỉ / thay thế thiết bị; (5) xác nhận cẩu 250T đủ điều kiện bình thường.
- **Kết quả kỳ vọng:** thiết bị thiếu đăng ký/kiểm định/chứng nhận bắt buộc **không** được xác nhận đủ điều kiện; không override; khóa đúng thiết bị + phạm vi; có cảnh báo trước hạn + đường tái kiểm tra/thay thế; khóa trên phần mềm đi kèm biện pháp kiểm soát thực địa của EPC.
- **Tiêu chí pass/fail:** PASS khi chặn đúng + khóa đúng phạm vi + có đường khắc phục. FAIL khi: thiết bị thiếu chứng nhận vẫn được xác nhận đủ điều kiện, hoặc override được.

### TC-20.6 — CC quá chu kỳ kiểm chứng → Chờ xác minh lại, công việc tạm dừng (T-07); quá hạn xác minh lại thì leo thang, không tự đổi trạng thái

- **Luồng liên quan:** Phân hệ (6) + (7). **Mới V1.1** — file 09 §3.5 chuyển T-07/T-08 + quy tắc quá hạn xác minh lại.
- **Điều kiện tiên quyết:** CC-05 (EPC-02) `Có hiệu lực`, lần kiểm chứng gần nhất đã quá chu kỳ 30 ngày (`CC_KIEM_CHUNG_DINH_KY_NGAY` [30 ngày — PROPOSED]) mà chưa xác minh lại (GIẢ ĐỊNH).
- **Các bước:** (1) hệ thống tự chuyển CC-05 → `Chờ xác minh lại` theo ngày (ghi log tự động); (2) kiểm tra công việc thuộc phạm vi CC-05 **tạm dừng** cho tới khi xác minh lại xong (không chứng minh được hiệu lực = không được giả định hiệu lực); (3) giả lập quá hạn xác minh lại (`CC_XAC_MINH_LAI_SLA_NGAY` [7 ngày — PROPOSED]) mà nhà thầu chưa báo khắc phục xong → kiểm tra **leo thang A2/A6, không tự đổi trạng thái**; (4) nhà thầu báo khắc phục xong → chuyển T-10 `Mất hiệu lực`/`Chờ xác minh lại` (tùy trạng thái trước) → xác minh lại đạt → T-11 `Có hiệu lực` (B1/B2/B3 + **A6 xác nhận bắt buộc** với mọi lần gỡ trạng thái `Mất hiệu lực`).
- **Kết quả kỳ vọng:** tự chuyển `Chờ xác minh lại` đúng + tạm dừng phạm vi đúng; quá hạn xác minh lại chỉ leo thang, **không** tự đổi trạng thái (quá hạn là lỗi quy trình, không phải bằng chứng kỹ thuật); gỡ `Mất hiệu lực` phải qua `Chờ xác minh lại` + A6 xác nhận (cấm `Mất hiệu lực` → `Có hiệu lực` trực tiếp; cấm `Suy giảm` → `Có hiệu lực` trực tiếp; `Hết hiệu lực` là trạng thái cuối, không kích hoạt lại được).
- **Tiêu chí pass/fail:** PASS khi cả 4 điểm đúng. FAIL khi: quá hạn tự đổi trạng thái, hoặc chuyển trực tiếp bị cấm mà hệ thống cho phép.

---

## NHÓM 21 — OFFLINE CONFLICT MỞ RỘNG, BACKUP, WORKLOAD (Q-KT1, Q-KT3, Q14, X6)

### TC-21.1 — Offline conflict: giữ đủ phiên bản, người có thẩm quyền phân xử (Q-KT3)

- **Luồng liên quan:** Phân hệ (5), (7), (8). **Mới V1.1** — mở rộng TC-10.2 cho mọi loại bản ghi (không chỉ PTW).
- **Điều kiện tiên quyết:** 1 NCR được B2 sửa offline (đổi hạn khắc phục) trong khi A6 sửa online (đổi phân cấp Major/Minor) (GIẢ ĐỊNH).
- **Các bước:** (1) B2 sửa offline; (2) A6 sửa online; (3) B2 đồng bộ; (4) kiểm tra cả hai phiên bản còn tồn tại; (5) người có thẩm quyền phân xử (theo `NCR_CLOSER` / RACI).
- **Kết quả kỳ vọng:** cả hai phiên bản được giữ đầy đủ (không loại bỏ bản ghi khác nội dung chỉ vì trùng mã); người có thẩm quyền phân xử (không phải người sửa offline tự quyết); quyết định phân xử ghi `AuditTrailEntry`; **trạng thái an toàn của NCR không tự đổi** trong quá trình xung đột.
- **Tiêu chí pass/fail:** PASS khi giữ đủ phiên bản + phân xử đúng người + trạng thái an toàn không tự đổi. FAIL khi: bản nào bị loại/ghi đè lặng lẽ, hoặc trạng thái an toàn tự đổi.

### TC-21.2 — Backup và khôi phục: RPO ≤24h / RTO ≤4h / khả dụng 99% (mục tiêu demo, Q-KT1)

- **Luồng liên quan:** Toàn bộ (file 04 §7.3, file 07 §7 mục 10). **Mới V1.1.** **Lưu ý:** RPO/RTO/khả dụng trên là **mục tiêu demo đã chốt**; SLA vận hành thật vẫn PENDING PROJECT APPROVAL — ca này kiểm tra mục tiêu demo, không khẳng định SLA thật.
- **Điều kiện tiên quyết:** môi trường test có sao lưu tự động phía nhà cung cấp (point-in-time) (GIẢ ĐỊNH).
- **Các bước:** (1) kiểm tra lịch sao lưu tự động + điểm khôi phục gần nhất ≤ 24 giờ (RPO); (2) giả lập mất dữ liệu → khôi phục theo điểm → đo thời gian khôi phục (RTO ≤ 4 giờ); (3) kiểm tra dữ liệu sau khôi phục: đầy đủ, không mất bản ghi đã đóng (NCR đã đóng, PTW đã đóng, `ApprovalRecord`, `AuditTrailEntry`); (4) kiểm tra khả dụng mục tiêu 99% (theo dõi uptime).
- **Kết quả kỳ vọng:** RPO ≤ 24 giờ; RTO ≤ 4 giờ; khôi phục đầy đủ, không mất bản ghi đã đóng; có phương án vận hành khi hệ thống ngừng hoạt động (không tự mở khóa công việc khi hệ thống không kiểm tra được trạng thái — Q-KT1).
- **Tiêu chí pass/fail:** PASS khi RPO/RTO đạt + khôi phục đầy đủ. FAIL khi: mất bản ghi đã đóng sau khôi phục, hoặc RTO > 4 giờ, hoặc hệ thống tự mở khóa công việc khi không kiểm tra được trạng thái.
- **Ghi chú môi trường:** ca này CHỈ kiểm thử đầy đủ được khi có môi trường vận hành thật (hạ tầng thật + dữ liệu thật) — xem §8.

### TC-21.3 — ERW: A8 xem tổng hợp sẵn sàng ứng cứu từ dữ liệu dùng chung, không nhân bản (quyết định (a))

- **Luồng liên quan:** Phân hệ (9) + file 08 màn hình s15 Emergency Readiness Workspace. **Mới V1.1** — quyết định (a) phương án (2): ERW riêng cho A8, dùng chung dữ liệu, không nhân bản.
- **Điều kiện tiên quyết:** ERW s15 hiển thị: ERP, lực lượng ứng cứu theo ca, PCCC/cứu hộ/y tế/chuyển viện, thiết bị ứng cứu + tình trạng sẵn sàng, diễn tập + CAPA, liên lạc khẩn cấp, readiness theo khu vực/loại công việc (GIẢ ĐỊNH — 6 trường tầng dữ liệu còn thiếu đã liệt kê ở file 02 FR-9.10: hồ sơ diễn tập, phiên bản ERP NSRP-0130, điểm tập kết, danh sách đội ứng cứu/chữa cháy, liên hệ cơ quan/y tế, ngưỡng sẵn sàng).
- **Các bước:** (1) mở s15, kiểm tra readiness theo khu vực Z1–Z5 + loại công việc; (2) kiểm tra mọi số liệu trên s15 khớp với phân hệ nguồn (sự cố, Stop Work, CC liên quan ứng cứu, sơ cứu viên) — **0 nhân bản** (đổi số ở phân hệ nguồn thì s15 đổi theo); (3) giả lập công việc thiếu nguồn lực ứng cứu bắt buộc → kiểm tra hệ thống **không cho xác nhận sẵn sàng** đối với phạm vi đó; (4) kiểm tra 6 trường còn thiếu đều có trạng thái bổ sung ghi rõ (riêng **ngưỡng sẵn sàng chưa có quyết định owner** — điểm mở, xem §9).
- **Kết quả kỳ vọng:** s15 hiển thị đúng dữ liệu nguồn (0 nhân bản); thiếu nguồn lực ứng cứu bắt buộc → không xác nhận sẵn sàng; 6 trường thiếu có trạng thái ghi rõ.
- **Tiêu chí pass/fail:** PASS khi 0 nhân bản + chặn sẵn sàng đúng + trường thiếu ghi rõ. FAIL khi: s15 hiển thị số khác phân hệ nguồn (nhân bản lệch), hoặc xác nhận sẵn sàng được khi thiếu nguồn lực bắt buộc.

### TC-21.4 — Workload A10: kiểm chứng mô hình 4 biến + ngưỡng adoption ~52% (Worker B)

- **Luồng liên quan:** Phân hệ (1) + (10) + (14) Portal. **Mới V1.1** — file 12 §7.4 (mô hình 4 biến, Worker B chứng minh từng bước: ngưỡng adoption đã sửa 21% → **~52%**); quyết định (d) (mục tiêu demo 90% giao dịch qua portal + 90% hồ sơ đạt ngay lần đầu là mục tiêu đề xuất, chưa phải cam kết hợp đồng).
- **Điều kiện tiên quyết:** mô hình T_A10(N,p,e,t_r) (file 12 §7.4); năng lực 32 giờ/tuần.
- **Các bước:** (1) **TÍNH LẠI (W1):** (N=100, p=0,9, e=2/18, t_r=17,5) → **27,67 giờ → 86%** (đã làm ở TC-11.2 — ca này kiểm tra thêm độ nhạy); (2) kiểm tra độ nhạy: p giảm 0,9 → 0,7 (portal dùng ít đi) → T_A10 tăng bao nhiêu; e tăng 2/18 → 30% (hồ sơ lỗi nhiều) → T_A10 tăng bao nhiêu; (3) kiểm tra ngưỡng adoption ~52%: dưới ngưỡng này thì A10 quá tải trở lại ở tuần cao điểm (N=100) — dashboard gắn cờ khi p dự báo < 52%; (4) kiểm tra mục tiêu demo 90%/90% được hiển thị là **mục tiêu đề xuất** (không phải cam kết hợp đồng, không dùng làm căn cứ phạt EPC).
- **Kết quả kỳ vọng:** W1 tính lại khớp 27,67 giờ; độ nhạy đúng chiều (p giảm hoặc e tăng → T_A10 tăng); cờ cảnh báo khi p dự báo < ~52%; mục tiêu 90%/90% ghi rõ là mục tiêu đề xuất.
- **Tiêu chí pass/fail:** PASS khi tính lại khớp + độ nhạy đúng chiều + cờ ngưỡng đúng. FAIL khi: mô hình tính sai, hoặc mục tiêu demo trình bày như cam kết hợp đồng.

### TC-21.5 — X6: báo cáo cả hai kịch bản 24h và 27h (A6 baseline), không tạo đầu việc giả

- **Luồng liên quan:** Phân hệ (10) + báo cáo workload (file 12 §2.2/§4.4/§8, Phụ lục). **Mới V1.1** — OWNER DECISION V1.1 X6: 24 giờ = tổng các đầu việc đã liệt kê; 3 giờ chưa giải trình thể hiện riêng dưới dạng dự phòng/giờ chưa phân bổ; 27 giờ = baseline bảo thủ dùng để stress test, không phải tổng giờ đã được xác minh.
- **Điều kiện tiên quyết:** bảng workload A6 sau công cụ (GIẢ ĐỊNH).
- **Các bước:** (1) kiểm tra bảng hiển thị cả hai số: "24 giờ (cộng các dòng liệt kê) / 27 giờ (tổng v4-review — baseline bảo thủ)"; (2) kiểm tra 3 giờ chênh thể hiện riêng dưới dạng dự phòng/giờ chưa phân bổ; (3) kiểm tra sau công cụ trình bày kèm cả hai số (số chính 27 giờ → sau công cụ 22 giờ; đối chiếu 24 giờ → sau công cụ 19 giờ); (4) kiểm tra không có đầu việc giả nào được tạo để làm khớp số học.
- **Kết quả kỳ vọng:** cả hai số 24/27 giờ trình bày song song ở mọi bảng liên quan; 3 giờ chênh thể hiện riêng, không gộp vào đầu việc nào; không có đầu việc giả; nếu v4-review đính chính tổng A6 thì bảng phải tính lại (ghi chú rõ).
- **Tiêu chí pass/fail:** PASS khi cả hai số + 3 giờ riêng + 0 đầu việc giả. FAIL khi: chỉ báo cáo 1 số, hoặc 3 giờ bị gộp vào đầu việc, hoặc có đầu việc giả.

---

## BẢNG TỔNG HỢP CA TEST (83 ca — V1.1)

| Nhóm | Ca | Nội dung ngắn |
|---|---|---|
| 1. Tiền kiểm | TC-1.1 / 1.2 / 1.3 / **1.4 (viết lại Q-KT7)** | Đạt / Không đạt / Đạt có điều kiện (HSEIP) / Hết hạn — chặn thầu mới, không đình chỉ thi công |
| 2. Stage-gate | TC-2.1 / 2.2 / 2.3 / **2.4 (mới — nhân sự <6 tháng)** | Khóa cứng thiếu checklist (`GateItem` R1–R14, `GATE_APPROVER`) / Đạt có điều kiện (A1) / Từ chối / Kế hoạch hỗ trợ nhân sự mới |
| 3. PTW/SIMOPS | TC-3.1 / 3.2 / 3.3 / 3.4 | Chặn PTW khi SWMS chưa duyệt (`EPC_Mode2`) / Luồng chuẩn / Quá hạn leo thang (R3: 85 mở/7 quá hạn) / SIMOPS dời việc |
| 4. NCR/CAPA | TC-4.1 / 4.2 / 4.3 / **4.4 (mới — NCR Major, A1 phê duyệt đóng)** | Major quá hạn leo thang (R4: 23 mở/4 quá hạn; 76% toàn dự án vs 85% EPC-02) / Luồng đóng chuẩn (`NCR_CLOSER`) / Tách 3 loại hồ sơ / NCR Major 3 mắt xích |
| 5. Stop Work | TC-5.1 / 5.2 | Chỉ người có quyền gỡ (Q3 — EPC không tự gỡ lệnh CĐT) / Đường dừng thẳng không qua EPC |
| 6. MoC | TC-6.1 / 6.2 / **6.3 (mới — `MOC_GDDA_THRESHOLD` PROPOSED)** | Chưa phê duyệt không áp dụng / Từ chối / Ngưỡng GĐDA chưa chốt |
| 7. Scorecard/DNU | **TC-7.1 (viết lại — 4 đầu ra, 62,5 C theo band)** / **TC-7.2 (viết lại — Q3)** / 7.3 / **TC-7.4 (viết lại — FAT, không khóa D)** / **7.5 (mới — 3 nhóm KPI, AC-05)** / **7.6 (mới — band edge 90/80/60 + N/A)** / **7.7 (mới — TRIR/LTIR riêng + tái phát)** | 4 đầu ra tách riêng / Do Not Use + ngoại lệ / Nâng-hạ 2 kỳ / FAT → đình chỉ + đề xuất DNU / 3 nhóm KPI / Band biên + N/A / TRIR/LTIR riêng |
| 8. Trùng lặp | TC-8.1 / 8.2 / 8.3 / **8.4 (mới — nhập 1 lần, AC-04)** | Trùng giờ / Trùng sự cố (R6: TRIR 0,25) / Quá hạn xác nhận → khóa số liệu / Nhập 1 lần, 0 lệch số |
| 9. Phân quyền sai | TC-9.1 / 9.2 / 9.3 | EPC xem nhà thầu khác / A10 phê duyệt chuyên môn / Sửa-xóa AuditTrail |
| 10. Offline | TC-10.1 / **10.2 (viết lại — Q-KT3)** / **10.3 (mới — không phê duyệt trên dữ liệu offline)** | Ghi nhận offline + đồng bộ / Xung đột đồng bộ (giữ đủ phiên bản) / Không phê duyệt trên dữ liệu offline chưa xác nhận |
| 11. Mất kiểm soát/quá tải | **TC-11.1 (viết lại — 4 đầu ra, không khóa scorecard)** / **TC-11.2 (viết lại — T_A10 + Q14)** / **TC-11.3 (viết lại — 90,25h / 141% / 282%)** | Mất CC-07 / A10 quá tải (W1: 27,67h → 86%) / Hiện trường thiếu người (thiếu 26,25h / 58,25h) |
| 12. E2E tích hợp | **TC-12.1 (viết lại — G0–G7)** / **TC-12.2 (cập nhật — dữ liệu V1.1)** | Luồng chuẩn đầy đủ G0→G7 / Luồng ngoại lệ đầy đủ |
| 13. Tư vấn dự phòng | **TC-13.1…TC-13.8 (mới — đặc tả file 12 §10)** | Trigger T1–T5 / Cổng năng lực / Ranh giới quyền / Tác giả / Ngân sách 300 triệu / Thoát + giới hạn 8 tuần |
| 14. Song ngữ + O1 | **TC-14.1 / 14.2 / 14.3 (mới)** | Toggle VI/EN 5 màn hình (NFR-05) / Từ điển thuật ngữ / AC-01: 10 câu ≤2 phút |
| 15. Requirement Register | **TC-15.1 / 15.2 / 15.3 (mới)** | Versioning `RequirementVersion` / Ngưỡng PROPOSED không chặn-phạt (PF-05.4) / Hiệu lực theo phiên bản |
| 16. An ninh & cộng đồng | **TC-16.1 / 16.2 (mới)** | Sự cố an ninh (SEC→A1) / Khiếu nại cộng đồng (HR giữ A, `Complaint`) |
| 17. Hồi quy app hiện có | **TC-17.1 / 17.2 / 17.3 (mới)** | 59 quy trình nguyên vẹn / Sơ đồ + 65 tài liệu + chatbot / Đổi phiên bản quy trình → gắn cờ (INT-06) |
| 18. Demo/Ops | **TC-18.1 / 18.2 / 18.3 / 18.4 (mới)** | Dữ liệu thật không vào demo / Dữ liệu demo không vào báo cáo vận hành / Watermark DEMO (PF-11.3) / Đăng nhập bắt buộc + RLS |
| 19. Đa hợp đồng / API / Đồng thời / Gate hết hạn | **TC-19.1 / 19.2 / 19.3 / 19.4 / 19.5 / 19.6 (mới)** | NTP-02 hai hợp đồng / Từ chối NTP vì HSE / API-RLS + HMAC (RC-15) / Idempotency / Gate hết hạn / Ủy quyền (`Delegation`) |
| 20. CC / Stop Work / PSSR / Thiết bị | **TC-20.1 / 20.2 / 20.3 / 20.4 / 20.5 / 20.6 (mới)** | CC-10 Mất hiệu lực → dừng hàn cắt Z3 / CC-03 Suy giảm đúng chuẩn / Suy giảm không phải ngoại lệ / PSSR X2 không override / Thiết bị X3 / CC quá chu kỳ (T-07) |
| 21. Offline mở rộng / Backup / Workload / ERW | **TC-21.1 / 21.2 / 21.3 / 21.4 / 21.5 (mới)** | Offline conflict đa thực thể / Backup RPO/RTO (Q-KT1) / ERW s15 (quyết định (a)) / Mô hình 4 biến + adoption ~52% / X6: 24h + 27h |

**Tổng: 83 ca** (35 ca V1.0 — trong đó 14 ca viết lại toàn bộ: TC-1.4, TC-3.2, TC-4.1, TC-4.2, TC-5.1, TC-7.1, TC-7.2, TC-7.4, TC-10.2, TC-11.1, TC-11.2, TC-11.3, TC-12.1, TC-12.2; các ca V1.0 còn lại được cập nhật tham chiếu V1.1 — `GATE_APPROVER`/`NCR_CLOSER`/`SWMS_APPROVER`, R3/R4, Q-KT3, G0–G7 — và **48 ca mới**: TC-2.4, TC-4.4, TC-6.3, TC-7.5, TC-7.6, TC-7.7, TC-8.4, TC-10.3 + Nhóm 13–21: 8 + 3 + 3 + 2 + 3 + 4 + 6 + 6 + 5 = 40 ca).

---

## 8. CA NÀO CHỈ KIỂM THỬ ĐƯỢC KHI CÓ MÔI TRƯỜNG VẬN HÀNH THẬT

**Nguyên tắc: không tuyên bố công cụ đạt yêu cầu vận hành nếu chưa chạy các ca này trên môi trường thật.**

| Ca | Vì sao cần môi trường thật | Điều kiện tối thiểu để chạy |
|---|---|---|
| TC-3.4 (SIMOPS dời việc) | Cần lịch SIMOPS thật + người chứng kiến thật + việc trọng yếu thật cùng giờ | 1 tuần vận hành SIMOPS thật với ≥2 việc trọng yếu trùng giờ |
| TC-5.2 (dừng việc đường thẳng) | Cần người thật ra lệnh dừng tại hiện trường thật + đo thời gian thông báo | 1 lần dừng việc thật (hoặc diễn tập dừng việc có ghi thời gian) |
| TC-10.1 (offline + đồng bộ) | Cần thiết bị thật + mạng thật (mất mạng thật) + đồng bộ thật | Thiết bị hiện trường + khu vực mất sóng thật (hoặc giả lập mất mạng ở cấp thiết bị, không phải giả lập dữ liệu) |
| TC-10.2 (xung đột đồng bộ) | Cần 2 người thật sửa cùng 1 bản ghi (1 offline, 1 online) | Như TC-10.1 + 2 tài khoản thật |
| TC-11.2 (A10 quá tải — mô hình 4 biến) | Cần khối lượng giao dịch hồ sơ thật (N/p/e/t_r thật) | Vận hành thật ≥2 tuần ở cao điểm (hoặc nạp khối lượng thật từ đợt huy động) |
| TC-11.3 (hiện trường 1 người nghỉ) | Cần lịch nghỉ phép thật + khối lượng kiểm chứng thật | 1 đợt nghỉ phép thật của trưởng khu trong cao điểm |
| TC-12.1 (luồng chuẩn đầy đủ G0–G7) | Cần 1 nhà thầu thật đi qua đủ 8 cổng (mất nhiều tháng) | 1 nhà thầu thật từ tiền kiểm tới đóng hợp đồng (hoặc chạy trên dữ liệu thật từng giai đoạn rồi nối lại) |
| TC-17.1 / TC-17.2 (hồi quy app thật) | Cần app thật thanghse.vercel.app đang chạy (chỉ-đọc) | Quyền đọc app thật + danh sách 59 quy trình / 65 tài liệu đào tạo hiện tại |
| TC-21.2 (backup / khôi phục) | Cần hạ tầng thật (sao lưu + khôi phục thật) | Môi trường vận hành thật + 1 lần diễn tập khôi phục có đo RTO |
| TC-13.2 (kích hoạt T2 trong 4 giờ làm việc) | Cần sự cố thật được giao cho B-role + đo thời gian đề xuất | 1 lần kích hoạt T2 thật (hoặc diễn tập có ghi thời gian) |

Các ca còn lại (73 ca) chạy được trên môi trường test với dữ liệu GIẢ ĐỊNH trong `10-mock-data.json` + `10-mock-transactions.json` — nhưng kết quả của chúng chỉ chứng minh **thiết kế đúng**, không chứng minh **vận hành thật đạt**. Khi báo cáo kết quả test, ghi rõ ca nào đã chạy trên dữ liệu giả lập, ca nào đã chạy trên môi trường thật, và ca nào **tính lại từ dữ liệu gốc** (R1–R7/W1) thay vì chỉ so sánh số tổng hợp lưu sẵn.

---

## 9. QUYẾT ĐỊNH CẦN ANH CHỐT (thuộc phạm vi file này — cập nhật V1.1)

| # | Quyết định | Trạng thái V1.1 |
|---|---|---|
| T-1 | Ngưỡng đạt tiền kiểm + thang điểm chấm (10 yếu tố IOGP 510 / 423-01 — PROPOSED, cần đối chiếu bản chính thức trước khi dùng) | **CHƯA CHỐT** — mẫu 423-01 chưa đối chiếu bản chính thức (file 06 §4.4 mục 6) |
| T-2 | Ai bấm "Cho phép làm việc" cuối cùng (A1 hay A2) | **ĐÃ CHỐT (Q3)** — `GATE_APPROVER` = A2 thường / A1 có điều kiện (P-A sửa đổi); TC-2.1/TC-2.2 đã viết theo giá trị chốt |
| T-3 | Có cho phép "đạt có điều kiện" huy động trước rồi bổ sung sau không (TC-2.2 giả định là có, kèm deadline — cần anh chốt) | **ĐÃ CHỐT MỘT PHẦN (Q3)** — A1 cho phép khi "Đạt có điều kiện" chỉ với tồn tại không trọng yếu, khắc phục được sau; tối đa 2 mục, deadline ≤ 14 ngày (PROPOSED); 5 mục R1/R3/R6/R7/R12 là khóa cứng tuyệt đối |
| T-4 | Môi trường test: chạy 73 ca giả lập trước, rồi chạy 10 ca môi trường thật khi nào (lịch trình) | **CHƯA CHỐT** — cần lịch trình |
| T-5 | Tiêu chí nghiệm thu: bao nhiêu ca PASS thì được coi là đạt để đưa vào vận hành thử (đề xuất: 100% ca chặn cứng phải PASS — không thỏa hiệp) | **ĐỀ XUẤT (chưa chốt)** — danh sách ca chặn cứng V1.1: TC-2.1 / TC-3.1 / TC-5.1 / TC-7.2 / TC-9.1 / TC-9.2 / TC-9.3 / TC-20.1 / TC-20.3 / TC-20.4 / TC-20.5 (bổ sung 4 ca chặn cứng V1.1: CC-10 dừng việc, Suy giảm không phải ngoại lệ, PSSR không override, thiết bị không override) |
| T-6 | `MOC_GDDA_THRESHOLD` — ngưỡng MoC vượt thẩm quyền A1 thì GĐDA đồng phê duyệt | **CHƯA CHỐT — PROPOSED, không nằm trong 32 quyết định OWNER DECISION V1.1** (file 06 §4.4 mục 1, file 07 §0.4.1); TC-6.3 kiểm tra hành vi hệ thống khi tham số chưa chốt |
| T-7 | Mốc band điểm + ngưỡng hạng Performance Rating (K-3: band 90/80/60; ngưỡng hạng A≥90 / B≥75 / C≥60 — PROPOSED) + các ngưỡng K-1..K-9 (file 09 §8) | **CHƯA CHỐT — TO BE CONFIRMED**; TC-7.6 kiểm thử biên theo giá trị đề xuất hiện tại |
| T-8 | Ngưỡng sẵn sàng ERW (Emergency Readiness Workspace — file 08 màn hình s15) | **CHƯA CHỐT — không có quyết định owner nào đặt ngưỡng này** (file 06 §4.4 mục 5, file 02 FR-9.10); TC-21.3 ghi rõ điểm mở |
| T-9 | SEC (Q10 — BQLDA có cam kết bố trí SEC trước giai đoạn huy động + ngân sách SEC nằm ở đâu), ISPS (X4), đội PCCC (X5 — không cố định 25 thành viên), ngân sách khung tư vấn 300 triệu (c) | **CHƯA CHỐT — PENDING PROJECT APPROVAL**; TC-16.1/TC-13.x kiểm tra ở mức thiết kế trên dữ liệu giả lập, không khẳng định các điều kiện này đã được bố trí |
| T-10 | SLA vận hành thật (Q-KT1 — RPO/RTO/khả dụng chặt hơn cho dữ liệu quyết định/Stop Work/bằng chứng); mốc sự cố 5d/20d/60d theo NSRP-0120 (Q12 — TO BE CONFIRMED trước vận hành) | **CHƯA CHỐT — PENDING / TO BE CONFIRMED**; TC-21.2 kiểm tra mục tiêu demo (RPO ≤24h / RTO ≤4h / 99%) |

---

## 10. NHẬT KÝ ĐỐI CHIẾU CHÉO V1.1 (mâu thuẫn phát hiện được khi viết test + cách xử lý)

Đối chiếu file 11 với 01/02/06/07/09/12 cuối của wave 2 + `10-mock-data.json` + `10-mock-transactions.json`. Mâu thuẫn nào sửa được thì đã sửa ngay trong file này; mâu thuẫn thuộc file khác thì ghi rõ ở đây để điều phối viên chuyển cho worker file đó — **không để lại làm câu hỏi mở** trừ điểm đã ghi rõ là chờ owner (§9).

| # | Mâu thuẫn / điểm vênh | Các nguồn | Cách xử lý trong file 11 |
|---|---|---|---|
| M-01 | NTP-27 stage-gate: mock sau patch ghi `Đạt có điều kiện` (GATE R1, R9 có điều kiện); từ `Chưa đủ điều kiện` trong brief Wave 2 cũ không dùng nữa — **ĐÃ CHỐT ở V1.1 (11/12/2026)** dùng 'Đạt có điều kiện' | `10-mock-data.json` HĐ-NTP-27-2026 (`stageGateState`) + `10-mock-transactions.json` meta.postPatchState + `10-kich-ban-du-lieu-gia-lap.md` §2B | TC-1.4 dùng giá trị mock (`Đạt có điều kiện`). Hiệu lực Q-KT7 như nhau ở cả hai từ vựng (chặn thầu mới/huy động mới, không đình chỉ thi công). **Đã giải quyết — xem RTM §5 C-04.** |
| M-02 | APR-002 ghi A1 phê duyệt SWMS ngày 03/12/2026 — vênh với Q11 (`SWMS_APPROVER` = `EPC_Mode2`) | `10-mock-data.json` `approvalRecords[APR-002]` (ghi chú V1.1 trong chính bản ghi: "ghi A1 là người phê duyệt SWMS trước khi Q11 được chốt") + file 07 §0.4.1 | TC-3.1/TC-3.2 kiểm tra theo Q11 đối với phê duyệt **từ sau Q11**; Quy ước đầu file ghi rõ không viết lại lịch sử demo, không dùng APR-002 làm bằng chứng Q11 đã áp dụng trước ngày chốt. **Đã xử lý xong trong file này.** |
| M-03 | `gateApproverParam` trong mock (GATE EPC-02 R2, NTP-27 R1) — **ĐÃ SỬA ở V1.1 (11/12/2026)**: ghi 'P-A sửa đổi (Q3 — DESIGN ACCEPTED: A2 xác nhận readiness thông thường; A1 quyết Đạt có điều kiện với tồn tại không trọng yếu)' — khớp Q3 đã chốt (P-A sửa đổi) | `10-mock-transactions.json` meta.knownDiscrepancies + file 07 §0.4.1 (`GATE_APPROVER` = `A2_thuong_A1_codieu_kien`, DESIGN ACCEPTED) | TC-2.1 kiểm tra backend theo giá trị Q3 đã chốt. **Đã giải quyết — xem RTM §5 C-06 (phần gateApproverParam).** |
| M-04 | PTW-1049: **ĐÃ SỬA ở V1.1 (11/12/2026)** — PTW-1049 trong `10-mock-data.json` đã đổi từ Quá hạn sang Đang thực hiện (EPC-03 chỉ có 2 PTW quá hạn: PTW-1043, PTW-1047); PTW quá hạn thứ 7 là PTW-TX-017 (EPC-02) | `10-mock-transactions.json` meta.knownDiscrepancies + `recomputation` R3 (85 mở / 7 quá hạn: EPC-01: 1, EPC-02: 3, EPC-03: 2, NTP-02: 1) | TC-3.3 viết lại theo quần thể R3 và **loại PTW-1049 khỏi quần thể quá hạn**. **Đã giải quyết — xem RTM §5 C-06.** |
| M-05 | NCR-098 (due 05/12, status `Chờ xác minh`) — quy tắc chỉ-ngày cho 5 NCR quá hạn, quy tắc trạng thái + ngày cho 4 | `10-mock-transactions.json` `recomputation` R4 (overdueRuleNote) | TC-4.1 ghi rõ dùng **quy tắc trạng thái + ngày** (4 quá hạn: NCR-112, NCR-121, NCR-119, NCR-111); NCR-098 không tính quá hạn. **Đã xử lý xong trong file này.** |
| M-06 | NTP-31 "hạng D (52 điểm)" (KB-10 + TC-7.2 bản V1.0) — vênh với mock sau patch: Performance Rating `CHỜ TÍNH LẠI`, score null (P-09) | `10-mock-data.json` HĐ-NTP-31-2026 scorecard + `10-kich-ban-du-lieu-gia-lap.md` KB-10 (ghi "hạng D (52 điểm)") | TC-7.2 viết lại: Do Not Use dựa vào tiền kiểm `Không đạt` (58) + Contractual Status; **không** khẳng định hạng D 52 điểm là giá trị hiện hành; 52 điểm chỉ còn là nội dung kịch bản KB-10. **Đã xử lý xong trong file này.** |
| M-07 | PTW-1042: expiry 10/12 19:00 nhưng status vẫn `Đang thực hiện` tại snapshot 11/12 07:00 | `10-mock-transactions.json` meta.knownDiscrepancies | TC-10.2 ghi rõ: hệ thống thật phải tự chuyển `Quá hạn` khi hết hạn; test dùng status làm chuẩn đếm (theo file transactions). **Đã xử lý xong trong file này.** |
| M-08 | CC-03 `Suy giảm` nhưng EPC-03 còn CC-10 `Mất hiệu lực` → nhóm CC của EPC-03 là 0đ, không phải tối đa 50đ | `10-mock-data.json` HĐ-EPC-03-2026 scorecard (`criticalControlStatus`: effective 1, degraded 1, ineffective [CC-10]) + file 09 §3.2 (ngoại lệ band nhóm 1) | TC-20.2 ghi rõ: quy tắc "Suy giảm → tối đa 50đ" kiểm tra trên riêng CC-03; nhóm CC thực tế của EPC-03 là **0đ** vì còn CC-10 `Mất hiệu lực`. **Đã xử lý xong trong file này.** |
| M-09 | Trường `consequence` của CC-07 trong mock — **ĐÃ SỬA ở V1.1 (11/12/2026)**: ghi theo thiết kế 4 đầu ra (CC mất hiệu lực → Critical Control Status 01 CC mất hiệu lực + Operating Eligibility Tạm dừng có điều kiện; Performance Rating không bị khóa hạng — cơ chế G-1 đã xóa) | `10-mock-data.json` `criticalControls[CC-07].consequence` | TC-7.1/TC-11.1 kiểm tra theo V1.1 (C 62,5 theo band, không khóa). **Đã giải quyết — xem RTM §5 C-07.** |
| M-10 | File 07 §1 vẫn dùng số hiệu IOGP GĐ1–GĐ8 trong khi file 06 dùng G0–G7 | File 06 §2 (bảng ánh xạ) + file 07 §1 | TC-12.1 dùng G0–G7 + bảng ánh xạ ở file 06 §2; **không tự đổi tên tiêu đề file 07** (theo brief). **Đã xử lý xong trong file này.** |
| M-11 | % NCR đóng đúng hạn: 76% (toàn dự án, mock `kpis.leading`) vs 85% (17/20, EPC-02, transactions R7) — bản V1.0 gộp nhầm 76% với thành phần Compliance của EPC-02 | `10-mock-data.json` `kpis.leading.ncrClosedOnTimePct` = 76,0 + `10-mock-transactions.json` `ncrClosedRecordsEPC02` (17/20 = 85%) + file 09 §3.2 | TC-4.1 viết lại: phân biệt rõ 76% (toàn dự án) và 85% → band B → 75đ (nhóm 4 của EPC-02). **Đã xử lý xong trong file này.** |
| M-12 | Mâu thuẫn RTM §5 C-01/C-02/C-03 (ai đóng NCR / ngoại lệ Do Not Use / đầu mối SWMS) | File 07 §0.4.3 (đã chốt theo Q3/Q11) + OWNER DECISION V1.1 Q3/Q11 | **Đã giải quyết:** C-01 → TC-4.2 (thường, A6) + TC-4.4 (Major, A1); C-02 → TC-7.2 (cấp có thẩm quyền hợp đồng/GĐDA); C-03 → TC-3.1/TC-3.2 (`EPC_Mode2`). RTM §5 cập nhật tương ứng (Worker F2 — RTM). |

**Xác nhận cuối V1.1:** trong file này, mọi lần nhắc G-1/G-2/G-3 chỉ còn là chú thích lịch sử "đã xóa ở V1.1" (xem bảng Thay đổi V1.1 mục 1, TC-5.1, TC-7.1, TC-7.4, TC-11.1, TC-12.2) — **không còn quy tắc G-1/G-2/G-3 nào còn hiệu lực** trong bộ test. Mọi ngưỡng chưa chốt đều ghi rõ trạng thái PROPOSED / TO BE CONFIRMED / PENDING PROJECT APPROVAL và không được dùng làm căn cứ chặn hay phạt nhà thầu.

---

*Hết file 11 (V1.1 — 11/12/2026). File đi kèm: `01-brs.md`, `02-frs.md`, `06-workflow-state-machine.md`, `07-raci-role-permission-matrix.md`, `09-kpi-scorecard-canh-bao.md`, `10-kich-ban-du-lieu-gia-lap.md`, `10-mock-data.json`, `10-mock-transactions.json` (902 records, 25 keys), `12-phan-tich-workload.md`.*
