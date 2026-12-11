# 06 — WORKFLOW & STATE MACHINE — CONTRACTOR COMMAND CENTER
## Dự án LNG Nghi Sơn — phía chủ đầu tư (IOGP 423 Mode 2 mặc định)

| | |
|---|---|
| **Trạng thái** | **THIẾT KẾ — DRAFT, chờ anh duyệt.** Chỉ là tài liệu thiết kế. Không phải quy trình ban hành, không thay thế 59 quy trình NSRP, không phải code app. |
| **Ngày** | 11/12/2026 — **V1.1 wave 2 (Worker G, hợp nhất theo OWNER DECISION V1.1): viết lại §0.4 + §2 (G0–G7) + §3.2 (G3/G4) + §3.3 (NCR_CLOSER) + §3.6.2 (Do Not Use) + §3.7 (SWMS_APPROVER) + §1.3/§4.4; xem ghi chú cuối file.** |
| **Nhóm** | Quy trình & Phân quyền |
| **Nguồn chân lý** | `quan-ly-nha-thau-nghien-cuu.md` (11/12/2026) · `dau-viec-hse-thi-cong.md` (10/12/2026) · `v4-review.md` · `org-12-proposal.md` |
| **Mô hình** | IOGP 423 Mode 2 mặc định (chủ đầu tư assurance, EPC execution). Mode từng hợp đồng quyết bằng văn bản — **Q1 ĐÃ CHỐT (OWNER DECISION V1.1): Mode 2 mặc định cho EPC thi công; Mode 1 khi dưới HSE-MS của CĐT/vận hành; Mode 3 chỉ khi đủ điều kiện Mode 3; nhiều Mode theo địa điểm/phạm vi trong cùng một hợp đồng (ContractMode — file 05 RC-24).** Xem §1.3, §2 G0. |
| **Quy mô** | **GIẢ ĐỊNH:** 45 nhà thầu, 3.000 lao động, 5 khu vực (Z1–Z5), 12 nhân sự Ban HSSE. Mọi nơi xuất hiện con số này đều ghi rõ GIẢ ĐỊNH. |

---

## 0. Quy ước đọc tài liệu này

### 0.1. Phân loại mọi khẳng định (kế thừa nghiên cứu 11/12)

| Nhãn | Nghĩa | Cách dùng trong file này |
|---|---|---|
| **VERIFIED** | Đã đọc trực tiếp trong 59 quy trình hoặc nguồn đã mở được | Trích đúng tên quy trình + mục. Ví dụ: HSSE Plan 30 ngày sau trao thầu (0250 §8.7). |
| **ASSUMPTION** | Giả định thiết kế từ tài liệu nền, chưa có quy trình xác nhận | Ghi rõ GIẢ ĐỊNH. Ví dụ: quy mô 45 nhà thầu / 3.000 lao động. |
| **PROPOSED** | Đề xuất mới của thiết kế này, cần anh duyệt | Ghi rõ PROPOSED + tham số chờ phê duyệt. |
| **TO BE CONFIRMED** | Chưa kiểm chứng / chưa có quyết định — không được trình bày như đã quyết | Ghi rõ, thiết kế phải chạy được với mọi phương án còn mở. |

### 0.2. Nguyên tắc xuyên suốt (bất khả xâm phạm)

1. **Chủ đầu tư assurance, EPC execution (IOGP 423 Mode 2).** Chủ đầu tư KHÔNG làm thay hệ thống PTW hay giám sát trực tiếp của EPC. Luồng PTW trong file này là luồng **KIỂM CHỨNG phía chủ đầu tư**: lấy mẫu giấy phép, kiểm chứng cô lập, bàn giao khu vực — **không cấp giấy phép thường quy thay EPC** (v4-review §2.4).
2. **KHÔNG hard-code tỉ lệ / KPI / thời hạn chưa phê duyệt.** Mọi timeout, ngưỡng, tần suất đều là **tham số có tên + giá trị mặc định đề xuất + trạng thái phê duyệt** (§1.3). App chỉ được chạy bằng giá trị đã phê duyệt; giá trị PROPOSED chưa phê duyệt phải hiển thị cờ "chưa phê duyệt".
3. **Tách 4 luồng riêng, không trộn:** (i) NCR hệ thống / CAPA; (ii) vi phạm hành vi cá nhân / kỷ luật (0230); (iii) sự cố / điều tra (0120); (iv) quyết định chế tài cấp nhà thầu (đình chỉ, Do Not Use). Một sự kiện có thể sinh ra hồ sơ ở nhiều luồng, nhưng mỗi hồ sơ có vòng đời, actor và quyền đóng riêng — không đóng NCR bằng một quyết định kỷ luật, không đóng sự cố bằng một CAPA.
4. **Mọi chuyển trạng thái đều ghi AuditTrailEntry** (ai, lúc nào, từ → sang, lý do, bằng chứng đính kèm). Không có chuyển trạng thái "miệng", không có trạng thái ngoài hệ thống.
5. **Khóa cứng (hard gate) chỉ mở bằng bằng chứng, không mở bằng lời hứa.** Nơi nào file này ghi "khóa cứng" thì app phải chặn thao tác tiếp theo cho tới khi bằng chứng bắt buộc được đính kèm và người có quyền xác nhận.
6. **Một đầu việc — một A duy nhất.** RACI chi tiết xem file `07-raci-role-permission-matrix.md`. File này chỉ ghi actor chính của từng chuyển đổi; khi có mâu thuẫn, file 07 là chuẩn về quyền.
7. **Quy tắc phê duyệt kiểm soát ở backend, không chỉ ở UI.** Mọi quyết định thẩm quyền trong file này (`GATE_APPROVER`, `NCR_CLOSER`, `SWMS_APPROVER`, Do Not Use) được Rules Engine kiểm tra ở tầng server theo bảng thẩm quyền chuẩn file 07 §0.4 + tham số hiện hành **trước khi** cho chuyển trạng thái; API từ chối khi actor không khớp tham số (file 07 §0.4.2, file 04 §1 khối B). Giao diện chỉ hiển thị người quyết hiện tại + trạng thái tham số — không phải lớp kiểm soát duy nhất. Quyết định phê duyệt tạo offline không được phép (file 07 §7 mục 7).

### 0.3. Actor — viết tắt dùng trong toàn bộ file

| Mã | Vai trò | Tuyến báo cáo / ghi chú |
|---|---|---|
| A1 | Trưởng ban HSSE | Báo cáo GĐDA. Quyền dừng việc cao nhất. |
| A2 | Phó Trưởng ban HSSE | Chỉ sau A1. B1 là Phó ban thay thế được chỉ định bằng văn bản (v4-review §3.3). |
| A3 | An toàn quy trình | HAZOP/QRA/SIL, PSSR, MoC kỹ thuật. |
| A4 | Control of Work & Interface Coordinator | Kiểm chứng hệ thống PTW + điều phối giao diện/SIMOPS. **Không ký giấy phép thường quy thay EPC.** |
| A6 | System & Assurance Lead | Tiền kiểm, audit, thẻ điểm, phân tích nguyên nhân hệ thống. Không tự audit quy trình do chính mình xây (cross-audit, v4-review §2.4). |
| A7 | Môi trường | Tuân thủ ĐTM / Giấy phép môi trường. |
| A8 | SKNN & Ứng cứu | Y tế, ứng cứu, khu lưu trú Z5 (mảng y tế/vệ sinh, phối hợp HR). |
| A9 | Đào tạo & Năng lực | Ma trận đào tạo, kiểm chứng năng lực/chứng chỉ (lấy mẫu). |
| A10 | Hồ sơ & Dữ liệu | Quản trị dữ liệu, MDR, dashboard. **KHÔNG phê duyệt nội dung chuyên môn.** |
| B1 | Trưởng khu LNG — Z2 (+ Z4 Bắc theo địa bàn) | Hiện trường. |
| B2 | Trưởng khu nhà máy điện — Z3 (+ Z4 Nam theo địa bàn) | Hiện trường. |
| B3 | Trưởng khu biển — Z1 chuyên trách (+ Z4 khi biển nghỉ đợt) | Hiện trường. |
| SEC | Security Coordinator | Ngoài biên chế 12 người, BQLDA bố trí, báo cáo trực tiếp A1 (V4-A). Chỉ thấy phần an ninh. |
| GĐDA | Giám đốc Dự án | Quyết định cấp dự án; phê duyệt ngoại lệ vượt thẩm quyền A1 khi tham số quy định. |
| IPMT/BQLDA | IPMT / BQLDA (gồm DCC, HR) | Đầu mối CĐT–nhà thầu (0980); DCC hỗ trợ hồ sơ; HR giữ lao động/cộng đồng/kỷ luật lao động. |
| EPC | EPC / nhà thầu chính (Giám đốc dự án EPC, Giám đốc HSSE công trường EPC, PTW Coordinator EPC) | Execution + tự verification. Chỉ thấy/sửa dữ liệu của chính mình + nhà thầu phụ của mình. |
| NTP | Nhà thầu phụ (của EPC) | Chỉ thấy dữ liệu của mình. |
| TVĐL | Tư vấn audit độc lập / điều tra viên độc lập | Thuê ngoài; audit độc lập hằng năm; điều tra sự cố cấp 3. |

**Khu vực:** Z1 Cảng & công trình biển · Z2 Kho chứa & tái hóa khí LNG · Z3 Khối nhà máy điện · Z4 Hạ tầng / bãi tập kết / văn phòng · Z5 Khu lưu trú & cộng đồng.

### 0.4. Từ vựng trạng thái CHUẨN (bắt buộc dùng thống nhất — các nhóm khác dùng theo)

| Đối tượng | Trạng thái (đúng từ này, đúng thứ tự này) |
|---|---|
| Vòng đời hợp đồng (`Contract.lifecycle_state`) | `Đã trao thầu` → `Đang huy động` → `Đang thi công` → `Đang rút quân` → `Đã đóng hợp đồng` (+ `Tạm đình chỉ` — ghi `lifecycle_state_before_suspension` để quay lại trạng thái cũ khi gỡ đình chỉ). **Không có vòng đời cấp pháp nhân (M9 — V1.1):** một pháp nhân có thể có nhiều hợp đồng ở các giai đoạn khác nhau cùng lúc; đình chỉ là trạng thái của HỢP ĐỒNG, không phải cờ của pháp nhân. |
| Tiền kiểm (Prequalification) | `Đạt` / `Đạt có điều kiện (HSEIP)` / `Không đạt` / `Hết hạn` |
| Stage-gate huy động (G3 — `GateAssessment`/`GateItem` theo từng hợp đồng) | `Chưa đủ điều kiện` / `Đủ điều kiện` / `Đạt có điều kiện` / `Từ chối` — mỗi mục R1–R14 là một `GateItem` có trạng thái + bằng chứng + người xác minh riêng; cổng chỉ "đạt" khi mọi mục bắt buộc đạt (xem §3.2). |
| PTW (phía chủ đầu tư — trạng thái kiểm chứng) | `Dự thảo` / `Đã cấp` / `Đang thực hiện` / `Quá hạn` / `Đóng` / `Vi phạm` |
| Kiểm soát trọng yếu (CriticalControl) — **6 trạng thái (Q-KT5 đã chốt, file 09 §3.5)** | `Chưa xác minh` / `Có hiệu lực` / `Suy giảm` / `Mất hiệu lực` / `Chờ xác minh lại` / `Hết hiệu lực` — chuyển đổi T-01..T-15 theo file 09 §3.5; `Suy giảm` KHÔNG phải ngoại lệ cho điều kiện an toàn bắt buộc. Từ vựng 3 trạng thái cũ (`Hiệu lực` / `Mất hiệu lực` / `Suy giảm`) đã thay thế ở V1.1. |
| NCR (hệ thống) | `Mở` / `Đang khắc phục` / `Chờ xác minh` / `Đóng` / `Quá hạn` (mức: Major / Minor / Observation — PROPOSED) |
| CAPA | `Mở` / `Đang thực hiện` / `Chờ xác minh hiệu quả` / `Đóng` / `Quá hạn` |
| Stop Work | `Đang dừng` / `Đã gỡ` |
| MoC | `Đề xuất` / `Đang đánh giá` / `Đã phê duyệt` / `Đã thực hiện` / `Từ chối` |
| Sự cố (Incident) | `Đã báo cáo` / `Đang điều tra` / `Chờ hành động khắc phục` / `Đã đóng` / `Quá hạn` (xem §3.9) |
| SWMS | `Dự thảo` / `Đang rà soát` / `Đã phê duyệt` / `Từ chối` / `Hết hạn` (xem §3.8) |
| HSE Plan | `Dự thảo` / `Đang rà soát` / `Đã phê duyệt` / `Từ chối` / `Cần cập nhật (MoC)` |
| Scorecard — **4 đầu ra riêng biệt (Q2 đã chốt, file 09 §3.3)** | (1) **Performance Rating** — hạng A/B/C/D từ điểm tổng 0–100 (5 nhóm band điểm, trọng số 30/25/15/15/15 là DEMO PARAMETER); (2) **Critical Control Status** — số CC theo từng trạng thái (6 trạng thái); (3) **Operating Eligibility** — `Được phép làm việc` / `Tạm dừng có điều kiện` / `Tạm đình chỉ toàn bộ` / `Không được xét thầu mới`; (4) **Contractual Status** — `Bình thường` / `Yêu cầu HSEIP` / `Đề xuất Do Not Use` / `Do Not Use`. **Không còn một hạng duy nhất quyết mọi việc; không còn cơ chế khóa hạng G-1/G-2/G-3 (đã xóa ở V1.1).** Thang `Xuất sắc` / `Đạt` / `Cần cải thiện` / `Không đạt` cũ đã thay thế. |
| Kỷ luật hành vi (0230 — luồng riêng, chỉ tham chiếu) | Cảnh cáo miệng → Cảnh cáo văn bản → Cảnh cáo văn bản cuối cùng → Sa thải/loại khỏi dự án; 23 lỗi nghiêm trọng = sa thải ngay; quy tắc 3 lần |

> **Bổ sung đợt đối chiếu chéo 11/12 (đã cập nhật V1.1):** trạng thái Kiểm soát trọng yếu nay là 6 trạng thái theo file 09 §3.5 (Q-KT5 đã chốt); trạng thái Sự cố trong dữ liệu giả lập đã chuẩn hóa về `Chờ hành động khắc phục` / `Đang điều tra` (bỏ dạng ghép mô tả).

> **Lưu ý về trạng thái PTW:** đây là trạng thái **kiểm chứng** phía chủ đầu tư đối với giấy phép do EPC cấp (theo hệ thống PTW đã được chủ đầu tư phê duyệt). Trạng thái `Đã cấp` nghĩa là EPC đã cấp theo hệ thống đó và chủ đầu tư đã ghi nhận; không nghĩa là A4 đã ký cấp. Quy trình PTW chi tiết S-000-1654-0200V **không có trong 59 tài liệu** (khoảng trống, nghiên cứu §5.1) — thiết kế này không bịa nội dung 0200V; mọi trường PTW dưới đây chỉ là trường kiểm chứng tối thiểu.

---

## 1. Tham số toàn cục & quyết định còn mở

### 1.1. Sổ đăng ký tham số (Parameter Register) — mọi timeout/ngưỡng trong file này

Mỗi tham số có: mã, giá trị mặc định đề xuất, trạng thái phê duyệt, nguồn. **App chỉ chạy bằng giá trị đã phê duyệt.** Giá trị PROPOSED hiển thị cờ "chưa phê duyệt" và không được dùng làm căn cứ chế tài cho tới khi phê duyệt.

| Mã tham số | Ý nghĩa | Mặc định đề xuất | Trạng thái | Nguồn |
|---|---|---|---|---|
| `TIMEOUT_HSSE_PLAN_SUBMIT` | Hạn nộp HSSE Plan sau trao thầu | 30 ngày | **VERIFIED** | 0250 §8.7 |
| `TIMEOUT_SWMS_SUBMIT` | Hạn nộp SWMS trước khi làm việc | ≥7 ngày | **VERIFIED** | 0250 §8.3 |
| `TIMEOUT_ID_CARD_SUBMIT` | Hạn nộp danh sách + ảnh thẻ ID trước khi nộp đơn chính thức | 7 ngày | **VERIFIED** | 0250 §8.2 |
| `TIMEOUT_MANPOWER_PLAN` | Lịch nhân lực nộp trước huy động | ≥2 tháng, cập nhật hằng tháng | **VERIFIED** | 0250 §6; 0990 §8 |
| `TIMEOUT_INCIDENT_INITIAL` | Thông báo ban đầu sự cố lớn / tiềm năng cao | 4 giờ | **VERIFIED** | 0120 §6 |
| `TIMEOUT_INCIDENT_INTERIM` | Báo cáo sự cố tạm thời | 5 ngày | **VERIFIED** | 0120 §6 |
| `TIMEOUT_INCIDENT_FINAL` | Báo cáo điều tra cuối cùng | 20 ngày | **VERIFIED** | 0120 §6 |
| `TIMEOUT_INCIDENT_CAPA_PROGRESS` | Bắt đầu khắc phục + báo cáo tiến độ | 60 ngày | **VERIFIED** | 0120 §6 |
| `TIMEOUT_NCR_MAJOR` | Hạn đóng NCR Major | 30 ngày | **PROPOSED** | Chưa có quy trình NCR/CAPA (khoảng trống G5) |
| `TIMEOUT_NCR_MINOR` | Hạn đóng NCR Minor | 14 ngày | **PROPOSED** | Như trên |
| `TIMEOUT_NCR_OBSERVATION` | Hạn đóng Observation | 30 ngày | **PROPOSED** | Như trên |
| `TIMEOUT_CAPA_VERIFY` | Hạn xác minh hiệu quả CAPA sau khi thực hiện xong | 14 ngày | **PROPOSED** | Chưa có quy trình NCR/CAPA |
| `TIMEOUT_PREQUAL_VALIDITY` | Hiệu lực kết quả tiền kiểm | 24 tháng | **PROPOSED** | Chưa có quy trình tiền kiểm (khoảng trống G1) |
| `TIMEOUT_HSEIP_CONDITIONAL` | Hạn đóng điều kiện HSEIP (Đạt có điều kiện) | Theo từng điều kiện, tối đa 90 ngày | **PROPOSED** | Học Shell/TotalEnergies (nguồn thứ cấp) |
| `TIMEOUT_STOPWORK_REVIEW` | Hạn rà soát lệnh dừng việc đang mở | 24 giờ/lần | **PROPOSED** | Chưa có quy định; tránh lệnh dừng "treo" vô hạn |
| `TIMEOUT_MOC_ASSESS` | Hạn đánh giá MoC kể từ khi đề xuất | 14 ngày | **PROPOSED** | Chưa có quy trình MoC (khoảng trống G6) |
| `TIMEOUT_SWMS_REVIEW` | Hạn rà soát SWMS kể từ khi nộp (để không "ngâm" hồ sơ) | 5 ngày làm việc | **PROPOSED** | Chưa có quy định; mốc nộp ≥7 ngày là VERIFIED (0250 §8.3) |
| `TIMEOUT_SCORECARD_REVIEW` | Chu kỳ rà soát thẻ điểm | Hằng quý | **PROPOSED** | Chưa có quy trình scorecard (khoảng trống G4) |
| `THRESHOLD_NCR_MAJOR_ESCALATE` | Ngưỡng leo thang: số NCR Major quá hạn cho phép | 0 | **PROPOSED** | v4-review §10.2 (ngưỡng kích hoạt) |
| `THRESHOLD_PTW_OVERDUE_ALERT` | Ngưỡng cảnh báo: % giấy phép quá hạn | 10% trong 2 tuần liên tiếp | **PROPOSED** | v4-review §10.2 |
| `RATIO_HSE_EPC` | Tỉ lệ nhân sự HSE tầng thi hành EPC | 1:50/ca | **VERIFIED** (tầng thi hành) | 0250 §5.6 |
| `RATIO_FIRSTAID` | Tỉ lệ sơ cứu viên | 1:50 | **VERIFIED** | 0250 §5.6 |
| `RATIO_SUPERVISOR` | Tỉ lệ giám sát chuyên ngành / tổ trưởng | 1:200 / 1:10 | **VERIFIED** | 0250 §5.6 |
| `GATE_APPROVER` | Ai bấm "cho phép làm việc" (readiness approval, stage-gate G3) | `A2_thuong_A1_codieu_kien` (P-A sửa đổi) | **DESIGN ACCEPTED** | Q3 — OWNER DECISION V1.1; file 07 §0.4.1 |
| `NCR_CLOSER` | Ai đóng NCR hệ thống | `A6_thuong_A1_Major` | **DESIGN ACCEPTED** | Q3 — OWNER DECISION V1.1; file 07 §0.4.1 |
| `SWMS_APPROVER` | Đầu mối phê duyệt SWMS | `EPC_Mode2` | **DESIGN ACCEPTED** | Q11 — OWNER DECISION V1.1; file 07 §0.4.1 |
| `DNU_EXCEPTION_GDDA` | (tham số cũ, boolean) | — | **ĐÃ THAY THẾ** | Q3 — Do Not Use/ngoại lệ do cấp có thẩm quyền hợp đồng / GĐDA quyết; xem file 07 §0.4.1 |
| `TIMEOUT_PREQUAL_ASSESS` | Hạn đánh giá tiền kiểm | 30 ngày | **PROPOSED** | §3.1 — chưa có quy định; đặt làm tham số |

**Mâu thuẫn đã biết, lấy chuẩn nào (ghi rõ để không ai "chọn" lại):**
- Mốc sự cố: 0250 §10 nói "mẫu báo cáo điều tra trong vòng 24h" + tài liệu nền nhóm 6 nói "sơ bộ 24h, điều tra 7–14 ngày" — **không khớp 0120 §6 (4h/5d/20d/60d)**. Thiết kế này **lấy 0120 làm chuẩn** (quy trình chuyên đề). Mốc 24h ghi là **TO BE CONFIRMED** (chưa xác định được là mẫu nào) và không dùng làm timeout hệ thống.
- Đầu mối phê duyệt SWMS: 0250 §8.3 nói nộp cho Area Construction Manager; 0004 §7 nói IPMT phê duyệt — **mâu thuẫn này đã giải quyết bằng Q11 (OWNER DECISION V1.1): `SWMS_APPROVER` = `EPC_Mode2` (xem §3.7).**
- Mốc sự cố: mốc 4h/5d/20d/60d theo 0120 §6 vẫn là chuẩn chuyên đề; **Q12 đã chốt (OWNER DECISION V1.1): thông báo ngay; 4h thông báo ban đầu bằng văn bản cho sự cố lớn/tiềm năng cao (DEMO PARAMETER); 24h báo cáo sơ bộ nếu quy trình dự án yêu cầu; 5d/20d/60d theo NSRP-0120 (TO BE CONFIRMED trước vận hành)** — xem §3.8.

### 1.2. Quy tắc escalation chung (áp dụng cho mọi workflow)

| Mức | Điều kiện kích hoạt | Hành động hệ thống | Ai xử lý |
|---|---|---|---|
| E1 — Nhắc | Còn 20% thời gian tới hạn, chưa đóng | Nhắc người chịu trách nhiệm + người giám sát | Người chịu trách nhiệm (R) |
| E2 — Quá hạn | Quá hạn, chưa đóng | Chuyển trạng thái → `Quá hạn`; thông báo A (Accountable) + A1 | A của đầu việc |
| E3 — Leo thang quản lý | Quá hạn > 7 ngày, hoặc NCR Major quá hạn > 0, hoặc Stop Work mở > `TIMEOUT_STOPWORK_REVIEW` × 3 | Đưa vào chương trình họp HSSE tuần; A1 quyết: gia hạn có lý do / đình chỉ phạm vi liên quan / leo thang chế tài | A1 |
| E4 — Dừng / đình chỉ | Sự cố cấp 3, hoặc vi phạm 23 lỗi nghiêm trọng, hoặc NCR Major lặp lại chưa đóng | Kích hoạt Stop Work / Tạm đình chỉ (xem §3.4, §3.6); thông báo GĐDA | A1 (+ GĐDA khi vượt thẩm quyền) |

### 1.3. Quyết định owner liên quan trực tiếp file này — ĐÃ CHỐT ở V1.1

Mọi quyết định dưới đây đã có giá trị thật theo OWNER DECISION V1.1 (11/12/2026); chi tiết đầy đủ xem `owner-decision-v1.1-source.md` + `decision-register.md`. Trạng thái theo 4 trạng thái owner: DESIGN ACCEPTED / DEMO PARAMETER / PENDING PROJECT APPROVAL / VERIFIED REQUIREMENT.

| # | Quyết định | Giá trị V1.1 đã chốt | Ảnh hưởng tới file này |
|---|---|---|---|
| Q1 | Mode từng hợp đồng | **Mode 2 mặc định cho EPC thi công; Mode 1 khi dưới HSE-MS của CĐT/vận hành; Mode 3 chỉ khi đủ điều kiện Mode 3; quyết định Mode riêng từng hợp đồng; nhiều Mode theo địa điểm/phạm vi trong cùng một hợp đồng** (ContractMode — file 05 RC-24) | §2 G0, §3.2 (G3/G4) — Mode quyết định ai phê duyệt SWMS, ai verification/monitoring trong mọi workflow |
| Q2 | Bộ tiêu chí tiền kiểm + thang điểm + scorecard | **5 thành phần** (Capability Assessment / Performance Rating / Critical Control Status / Operating Eligibility / Contractual Status); **không loại trừ tự động, không khóa hạng**; trọng số **30/25/15/15/15 là DEMO PARAMETER**; band điểm minh bạch | §3.1, §3.6, file 09 §3.2–§3.3 |
| Q3 | Ai quyết cái gì (RACI vận hành) | **P-A sửa đổi:** `GATE_APPROVER` = A2 thường / A1 có điều kiện (chỉ mục không trọng yếu, khắc phục được sau); `NCR_CLOSER` = `A6_thuong_A1_Major`; Do Not Use/ngoại lệ do **cấp có thẩm quyền hợp đồng / GĐDA** quyết (A6 đánh giá, A1 cho ý kiến HSE); mọi người đều được dừng việc không an toàn; lệnh dừng của CĐT chỉ gỡ bởi người có thẩm quyền sau khi xác minh đầy đủ; EPC không bao giờ tự gỡ lệnh dừng của CĐT | Toàn bộ file, đặc biệt §3.2 (G3), §3.3 (NCR), §3.6.2 (Do Not Use), §3.4 (Stop Work); nguồn duy nhất file 07 §0.4.1 |
| Q5 | Thứ tự xây mới quy trình thiếu | **P0 (10 quy trình) trước khi nghiệp vụ tương ứng đi vào vận hành; P1 (7 quy trình) trước giai đoạn liên quan** | §3.10 (0200V PTW), §3.9 (0002V audit), §3.3 (NCR/CAPA), §3.5 (bridging/MoC), §3.6 (đánh giá cuối + rút quân) |
| Q6 | Ngưỡng KPI + tần suất audit + phân cấp NCR | **Rà soát theo rủi ro; TRIR 0,18 chỉ là tham số tham chiếu lịch sử, không phải chuẩn ngành hay điều kiện loại trừ; KPI hành chính mục tiêu demo 90–95%; kiểm soát trọng yếu phải 100%** | §3.3, §3.9 |
| Q11 | Đầu mối phê duyệt SWMS | **`SWMS_APPROVER` = `EPC_Mode2`:** ở Mode 2 EPC phê duyệt SWMS của mình; CĐT kiểm tra tuân thủ hợp đồng + tính đầy đủ của kiểm soát trọng yếu; công việc đặc biệt có thể yêu cầu Owner hold point / HSE concurrence | §3.7 |
| Q12 | Mốc báo cáo sự cố | **Thông báo ngay; 4h thông báo ban đầu bằng văn bản cho sự cố lớn/tiềm năng cao (DEMO PARAMETER); 24h báo cáo sơ bộ nếu quy trình dự án yêu cầu; 5d/20d/60d theo NSRP-0120 (TO BE CONFIRMED trước vận hành)** | §3.8 |

Các quyết định khác liên quan gián tiếp (Q4 tách demo/vận hành, Q7 Life-Saving Rules, Q8 i18n VI/EN, Q9 V4A 12 người, Q10 SEC ngoài biên chế, Q13 chế tài hợp đồng, Q14 cảnh báo năng lực 85–90%, Q-KT1..Q-KT7, X1..X6) xem `decision-register.md`; nơi nào file này chạm tới thì ghi giá trị đã chốt, không ghi "còn mở".

---

## 2. Vòng đời hợp đồng — Stage-Gate G0–G7 (V1.1, thay 8 giai đoạn IOGP cũ)

**Nguyên tắc nền (M9 — V1.1): vòng đời theo từng HỢP ĐỒNG, không theo pháp nhân.** Trạng thái vòng đời là `Contract.lifecycle_state`. Một pháp nhân có thể có nhiều hợp đồng ở các giai đoạn khác nhau cùng lúc; không còn khái niệm "vòng đời nhà thầu" hay "đình chỉ cấp pháp nhân" trong file này. Mọi tham chiếu "vòng đời nhà thầu" trong bản trước đã chuyển thành vòng đời hợp đồng.

```
G0 Lập kế hoạch &      G1 Tiền kiểm      G2 Đấu thầu &      G3 Huy động —
  quyết định Mode        (§3.1)           trao thầu           readiness gate
  (HSE Specification,                      (HSE Plan thành     (§3.2, R1–R14,
   quyết định Mode       (Prequalification, phần hợp đồng;      GateAssessment/
   riêng từng hợp        §3.1)            khai báo NTP)       GateItem)
   đồng — Q1)
        │                    │                  │                    │
        ▼                    ▼                  ▼                    ▼
G4 Bắt đầu từng     ──► G5 Thi công & kiểm soát ──► G6 Rút quân ──► G7 Đánh giá cuối
  công việc                                     (MoC §3.5,          & đóng hợp đồng
  (§3.2.1 — SWMS +                              Demobilization      (§3.6: scorecard
  JSA + START + PTW                              §3.6.1)             4 đầu ra, nâng/hạ
  + CC hiệu lực                                                      hạng, Do Not Use)
  + induction/chứng
  chỉ + thiết bị)
```

**Ánh xạ sang 8 giai đoạn IOGP 423 (để đối chiếu tài liệu cũ):** G0 ≈ GĐ1 (Lập kế hoạch) · G1 ≈ GĐ2 (Tiền kiểm) · G2 ≈ GĐ3 (Đấu thầu & trao thầu) · G3 ≈ GĐ4 + GĐ5 (Chuẩn bị huy động + Huy động) · G4 ≈ đầu GĐ6 (bắt đầu thi công từng công việc) · G5 ≈ GĐ6 (Thi công) · G6 ≈ GĐ7 (Rút quân) · G7 ≈ GĐ8 (Đánh giá cuối & đóng hợp đồng). File 07 §1 vẫn đánh số RACI theo GĐ1–GĐ8 của IOGP; khi đối chiếu, dùng bảng ánh xạ này.

**Trạng thái hợp đồng** (`Contract.lifecycle_state`, xem §0.4): `Đã trao thầu` → `Đang huy động` → `Đang thi công` → `Đang rút quân` → `Đã đóng hợp đồng` (+ `Tạm đình chỉ` — ghi `lifecycle_state_before_suspension` để quay lại trạng thái cũ khi gỡ đình chỉ).

**Quy tắc chuyển cổng:**
- **Chỉ đi tiến, không đi lùi**, trừ hai trường hợp: (i) G5 → G3 khi MoC thay đổi phạm vi đòi hỏi huy động lại (xem §3.5); (ii) bất kỳ trạng thái nào → `Tạm đình chỉ` rồi quay lại trạng thái cũ khi gỡ đình chỉ.
- **Mỗi cổng có một `GateAssessment` + các `GateItem`** (file 05): mỗi mục có trạng thái riêng, bằng chứng đính kèm, người xác minh; cổng chỉ "đạt" khi mọi mục bắt buộc đạt. Không tick miệng, không "đạt" bằng lời hứa.
- **Hết hiệu lực / tái đánh giá:** tiền kiểm `Hết hạn` chặn thầu mới và huy động mới, **KHÔNG tự đình chỉ thi công đang chạy** (Q-KT7 — xem §3.1); SWMS / HSE Plan / chứng chỉ hết hiệu lực → phải xác minh lại / nộp lại trước khi làm việc tiếp (G4 chặn ở §3.2.1).
- **Hạn chế phạm vi:** cổng G3 có thể "Đạt có điều kiện" với phạm vi làm việc bị hạn chế ghi rõ (xem §3.2, chuyển 2.3); G4 chặn từng công việc ngoài phạm vi đã đạt.
- **Đình chỉ:** `Tạm đình chỉ` là trạng thái của HỢP ĐỒNG (`Contract.lifecycle_state`), do A1 quyết dừng phạm vi (an toàn) hoặc cấp có thẩm quyền hợp đồng quyết đình chỉ hợp đồng (chế tài — Q13); **không bao giờ là cờ trên pháp nhân**.
- Mọi giai đoạn đều có thể sinh NCR, Stop Work, MoC, sự cố — các workflow §3.3–§3.5, §3.8 chạy **song song** với vòng đời, không thay thế vòng đời.

**Nội dung từng cổng:**

| Cổng | Tên | Đầu ra bắt buộc trước khi qua cổng |
|---|---|---|
| G0 | Lập kế hoạch & quyết định Mode | HSE Specification; **quyết định Mode riêng từng hợp đồng** bằng văn bản (Q1: Mode 2 mặc định EPC thi công; Mode 1 khi dưới HSE-MS của CĐT/vận hành; Mode 3 chỉ khi đủ điều kiện; nhiều Mode theo địa điểm/phạm vi ghi ở `ContractMode`) |
| G1 | Tiền kiểm | Verdict tiền kiểm `Đạt` / `Đạt có điều kiện (HSEIP)` (§3.1); `Không đạt` thì không được trao hợp đồng |
| G2 | Đấu thầu & trao thầu | HSE Plan thành phần hợp đồng; khai báo NTP; hợp đồng đã ký → `Contract.lifecycle_state` = `Đã trao thầu` |
| G3 | Huy động — readiness gate | Stage-gate R1–R14 đủ qua `GateAssessment`/`GateItem`; người bấm "cho phép làm việc" theo `GATE_APPROVER` (P-A sửa đổi — Q3) (§3.2) |
| G4 | Bắt đầu từng công việc | Điều kiện bắt đầu từng công việc (§3.2.1): SWMS đã phê duyệt + JSA + START + PTW + CC hiệu lực cho phạm vi + induction/chứng chỉ của lao động được phân công + thiết bị — kiểm tra **theo từng Task/WorkPackage**, không chỉ một lần ở G3 |
| G5 | Thi công & kiểm soát | PTW §3.10, NCR §3.3, Stop Work §3.4, sự cố §3.8, kiểm tra/audit 3 lớp §3.9 |
| G6 | Rút quân | Checklist rút quân + MoC §3.5 (§3.6.1) |
| G7 | Đánh giá cuối & đóng hợp đồng | Họp đánh giá chung; scorecard 4 đầu ra (file 09 §3.3); xếp hạng nâng/hạ; Do Not Use theo §3.6.2; hồ sơ bàn giao (§3.6.1) |

---

## 3. Workflow từng nghiệp vụ

> Cách đọc mỗi workflow: **Mục đích → Trạng thái → Bảng chuyển đổi** (Từ → Sang | Actor | Điều kiện vào | Bằng chứng bắt buộc | Điều kiện ra) → **Escalation & timeout** → **Quy tắc đặc biệt**. Actor ghi theo mã §0.3; RACI đầy đủ xem file 07.

### 3.1. (a) Tiền kiểm HSE — Prequalification

**Mục đích:** sàng lọc nhà thầu và HSE-MS của họ **trước khi** vào danh sách mời thầu. Khoảng trống lớn nhất của 59 tài liệu: "tiền kiểm/prequalification" xuất hiện 0 lần trong gần như toàn bộ 59 tài liệu; chỉ NSRP-0975 §6.3 có sơ tuyển — và chỉ cho nhà cung cấp/nhà thầu phụ **địa phương (SME)**, đánh giá tài chính–chất lượng–kỹ thuật–lao động, **không có tiêu chí HSE, không áp cho EPC tổng thầu** (nghiên cứu §1.1, §4 GĐ2). Workflow này là **thiết kế mới hoàn toàn (PROPOSED)** — không trình bày như quy trình đã có.

**Thực thể:** `Prequalification` (gắn 1–1 với `Contractor` cho mỗi gói thầu; một nhà thầu có thể có nhiều bản tiền kiểm cho nhiều gói).

**Trạng thái:** `Đạt` / `Đạt có điều kiện (HSEIP)` / `Không đạt` / `Hết hạn`. Trạng thái trung gian trước khi có verdict: `Đang đánh giá` (trạng thái làm việc nội bộ, không phải verdict).

| # | Từ → Sang | Actor | Điều kiện vào | Bằng chứng bắt buộc | Điều kiện ra / ghi chú |
|---|---|---|---|---|---|
| 1.1 | (mới) → `Đang đánh giá` | A6 (R), A1 (A) | Có gói thầu + danh sách nhà thầu ứng viên; bộ tiêu chí tiền kiểm đã phê duyệt (Q2) | Bảng câu hỏi năng lực đã gửi (mẫu 423-01 — 10 yếu tố IOGP 510 — CHƯA đối chiếu bản chính thức, xem Q2); hồ sơ HSE-MS của nhà thầu; dữ liệu hiệu quả HSE công việc tương tự | Nhà thầu chưa từng làm cho CĐT hoặc chưa được đánh giá đủ năng lực phải hoàn thành **đầy đủ** đánh giá (IOGP 423 GĐ2). |
| 1.2 | `Đang đánh giá` → `Đạt` | A6 (R — chấm điểm), A1 (A — phê duyệt verdict) | Điểm đạt ngưỡng Đạt (tham số Q2); không có mục nào điểm 0 (đề xuất Q2) | Phiếu chấm điểm có chữ ký số của người chấm + lý do từng mục; toàn bộ quá trình đánh giá và lý do chọn/loại được ghi lại (IOGP 423 GĐ2) | Verdict có hiệu lực `TIMEOUT_PREQUAL_VALIDITY` (24 tháng — PROPOSED). Hết hạn → `Hết hạn`, phải đánh giá lại trước khi mời thầu tiếp. |
| 1.3 | `Đang đánh giá` → `Đạt có điều kiện (HSEIP)` | A6 (R), A1 (A) | Điểm đạt ngưỡng "đạt có điều kiện" (tham số Q2); các khoảng trống đã xác định có biện pháp khắc phục + nguồn lực + cơ chế bảo đảm | HSE Improvement Plan (HSEIP) với từng điều kiện, người chịu trách nhiệm, deadline ≤ `TIMEOUT_HSEIP_CONDITIONAL` (tối đa 90 ngày — PROPOSED); biện pháp bù đắp trong thời gian chưa đóng điều kiện | Nhà thầu **được mời thầu** nhưng **không được huy động** cho tới khi đóng đủ điều kiện (khóa cứng nối sang §3.2). HSEIP là điều kiện của hợp đồng, không phải giấy hẹn miệng. |
| 1.4 | `Đang đánh giá` → `Không đạt` | A6 (R), A1 (A) | Điểm dưới ngưỡng tối thiểu, hoặc điểm 0 ở bất kỳ mục nào (đề xuất Q2) | Phiếu chấm điểm + lý do loại từng mục (ghi lại đầy đủ) | **Quy tắc loại trừ (IOGP 423):** nhà thầu không đáp ứng tiêu chí HSE tối thiểu thì không được trao hợp đồng. Không có đường "cho qua" ngoài HSEIP ở 1.3. |
| 1.5 | `Không đạt` → (phản hồi) | A6 (R) | Verdict `Không đạt` đã phê duyệt | Văn bản phản hồi gửi nhà thầu: lý do + cần khắc phục gì (IOGP 423 GĐ2 bắt buộc phản hồi) | Phản hồi là bước bắt buộc của workflow, không phải việc "lịch sự". Không gửi phản hồi = workflow chưa đóng. Nhà thầu được nộp lại sau khi khắc phục — tạo bản tiền kiểm mới, không sửa verdict cũ. |
| 1.6 | `Đạt có điều kiện (HSEIP)` → `Đạt` | A6 (R — xác minh), A1 (A) | Mọi điều kiện HSEIP đã đóng + đã xác minh bằng chứng | Bằng chứng đóng từng điều kiện (tài liệu / ảnh / biên bản xác minh) | Chuyển đổi này mở khóa huy động (§3.2). |
| 1.7 | `Đạt có điều kiện (HSEIP)` → `Không đạt` | A6 (R), A1 (A) | Quá `TIMEOUT_HSEIP_CONDITIONAL` mà điều kiện chưa đóng, hoặc xác minh cho thấy không đạt | Biên bản xác minh + thông báo quá hạn | Nhà thầu rớt khỏi danh sách mời thầu cho gói đó; được phản hồi theo 1.5. |
| 1.8 | `Đạt` / `Đạt có điều kiện` → `Hết hạn` | Hệ thống (tự động theo `TIMEOUT_PREQUAL_VALIDITY`) | Quá hiệu lực | — (hệ thống ghi log) | **Q-KT7 đã chốt (OWNER DECISION V1.1):** tiền kiểm hết hạn **chặn thầu mới và huy động mới, yêu cầu đánh giá lại — KHÔNG tự đình chỉ thi công đang chạy.** `Prequalification.status`, `Contract.lifecycle_state` và Operating Eligibility là 3 trường tách biệt: hết hạn tiền kiểm không đổi `lifecycle_state` của hợp đồng đang thi công. |
| 1.9 | Bất kỳ verdict nào → audit năng lực | A6 (R), TVĐL (R — khi thuê ngoài) | Theo rủi ro: Major Accident Hazards, bối cảnh/phức tạp, hiệu quả HSE quá khứ, HSE-MS chưa phê duyệt trước đây, thay đổi tổ chức (IOGP 423 GĐ2) | Biên bản audit năng lực (có thể do chuyên gia độc lập có đào tạo phù hợp thực hiện) | Audit năng lực có thể đổi verdict: `Đạt` → `Đạt có điều kiện` / `Không đạt` nếu phát hiện khoảng trống. Audit không phải bước bắt buộc cho mọi nhà thầu — chỉ theo rủi ro, và phải ghi rõ lý do chọn/không chọn audit. |

**Escalation & timeout:**
- `Đang đánh giá` quá 30 ngày (PROPOSED — chưa có quy định; đặt làm tham số `TIMEOUT_PREQUAL_ASSESS` = 30 ngày, PROPOSED) → nhắc A6, báo A1 tại họp HSSE tuần.
- HSEIP quá hạn từng điều kiện → E2 (trạng thái tiền kiểm giữ nguyên nhưng cờ quá hạn đỏ; nhà thầu không được huy động); quá hạn toàn bộ → 1.7.
- **Không có "Đạt" bằng miệng:** verdict chỉ có hiệu lực khi A1 phê duyệt trong hệ thống; EPC/IPMT không được tự kết luận nhà thầu "đạt".

**Quy tắc đặc biệt:**
- Đánh giá do **chuyên gia có trình độ/kinh nghiệm phù hợp** thực hiện, theo tiêu chí đã thiết lập **trước**, dùng phương pháp chấm điểm để giảm phán đoán chủ quan (IOGP 423 GĐ2).
- Nhà thầu phụ: EPC phải dùng quy trình sàng lọc tương tự cho nhà thầu phụ của mình (IOGP 423 GĐ2); CĐT giữ quyền từ chối nhà thầu phụ vì lý do HSE (học TotalEnergies CR-GR-HSE-501 — toàn văn CHƯA mở được; ghi rõ nguồn thứ cấp). Xem thêm §3.2 về khai báo NTP.

### 3.2. (b) Huy động Stage-Gate — Readiness Gate G3 (khóa cứng)

**Mục đích:** không nhà thầu / không lao động nào được làm việc khi chưa đủ điều kiện huy động. **Khóa cứng:** không đủ checklist → không cho làm việc (nghiên cứu §6.2 M3; 0250 §5.5: không làm việc trước khi readiness-for-start review; §8.3: không làm việc trước khi phê duyệt SWMS; §8.7: không làm việc trước khi phê duyệt HSSE Plan).

**Thực thể:** `GateAssessment` (một bản đánh giá cho mỗi lần qua cổng G3 của một hợp đồng) + `GateItem` (từng mục R1–R14 — mỗi mục có trạng thái, bằng chứng, người xác minh riêng). Stage-gate gắn với `Contract`, không gắn với pháp nhân: hai hợp đồng của cùng một pháp nhân có stage-gate độc lập. **Quy tắc phê duyệt kiểm soát ở backend:** Rules Engine kiểm tra actor bấm "cho phép làm việc" có khớp `GATE_APPROVER` hiện hành không, rồi mới cho chuyển trạng thái (file 07 §0.4.2); UI chỉ hiển thị, không phải lớp kiểm soát duy nhất (§0.2 nguyên tắc 7).

**Trạng thái stage-gate:** `Chưa đủ điều kiện` / `Đủ điều kiện` / `Đạt có điều kiện` / `Từ chối`.

**Checklist readiness (mục nào cũng phải có bằng chứng đính kèm, không tick miệng):**

| # | Mục checklist | Nguồn (VERIFIED trừ khi ghi khác) | Người xác minh |
|---|---|---|---|
| R1 | HSSE Plan + Policy đã phê duyệt | 0250 §8.7 — nộp trong 30 ngày sau trao thầu (`TIMEOUT_HSSE_PLAN_SUBMIT`) | A6 (nội dung) + A10 (hồ sơ) |
| R2 | Sơ đồ tổ chức HSSE đã phê duyệt + niêm yết công khai | 0250 §8.1 | A2 |
| R3 | SWMS đã phê duyệt (≥7 ngày trước làm việc) | 0250 §8.3 (`TIMEOUT_SWMS_SUBMIT`) — đầu mối theo Q11: EPC phê duyệt ở Mode 2, xem §3.7 | EPC (phê duyệt, Q11) + A6 (kiểm tra tuân thủ hợp đồng + kiểm soát trọng yếu) |
| R4 | JSA đã rà soát (luồng 8 bước 0100 §7 — xem §3.8) | 0100 §7 (VERIFIED) | B-khu vực liên quan |
| R5 | Bảo hiểm: bồi thường lao động, y tế gồm sơ tán khẩn cấp, xe/cơ giới/bên thứ ba | 0250 §5.8 — trước khi làm việc | A10 (hồ sơ) + A1 (xác nhận) |
| R6 | Nhân sự HSE chủ chốt đã xác minh đúng cam kết thầu — tỉ lệ 1:50/ca | 0250 §5.6 (VERIFIED, tầng thi hành); dau-viec 2.3 | A2 + A9 (chứng chỉ) |
| R7 | Induction + thẻ ID: 100% nhân sự đã induction; danh sách + ảnh nộp 7 ngày trước | 0210 §2, §5.1, §6.2; 0250 §8.2 (`TIMEOUT_ID_CARD_SUBMIT`) | A9 + SEC (cấp thẻ) |
| R8 | Thiết bị đã đăng ký + hồ sơ kiểm tra/bảo trì; thẻ kiểm tra dụng cụ cầm tay hằng quý | 0250 §13 | B-khu vực liên quan |
| R9 | Pre-mobilisation audit đã thực hiện + finding nghiêm trọng đã đóng | IOGP 423 §4.2 (VERIFIED — yêu cầu); chưa có mẫu trong 59 tài liệu (PROPOSED) | A6 |
| R10 | Readiness review / readiness to commence work review đã thực hiện | IOGP 423 §4.6, §5.2; 0250 §5.5 | A2 (chủ trì) + A1 (phê duyệt) |
| R11 | Lịch nhân lực ≥2 tháng trước huy động, cập nhật hằng tháng | 0250 §6; 0990 §8 (`TIMEOUT_MANPOWER_PLAN`) | A10 |
| R12 | HSEIP (nếu tiền kiểm `Đạt có điều kiện`) đã đóng đủ điều kiện | §3.1, chuyển 1.6 | A6 |
| R13 | Khai báo nhà thầu phụ đầy đủ (tên, phạm vi, HSE plan đã chấp nhận) | Học TotalEnergies (nguồn thứ cấp); khoảng trống G9 — PROPOSED | A6 |
| R14 | Bridging document đã ký (nối HSE-MS EPC với HSE-MS CĐT) | IOGP 423 Mode 2; khoảng trống G3 — PROPOSED | A6 (soạn) + A1 (phê duyệt) |

| # | Từ → Sang | Actor | Điều kiện vào | Bằng chứng bắt buộc | Điều kiện ra / ghi chú |
|---|---|---|---|---|---|
| 2.1 | (mới) → `Chưa đủ điều kiện` | Hệ thống (tự động khi hợp đồng được tạo) | Hợp đồng đã ký + HSE Plan đã thành phần hợp đồng | — | Trạng thái mặc định. `Contract.lifecycle_state` = `Đang huy động`. |
| 2.2 | `Chưa đủ điều kiện` → `Đủ điều kiện` | **`GATE_APPROVER` — P-A sửa đổi, Q3 đã chốt** (A2 cho phép thông thường; xem bảng dưới) | R1–R14 đủ, bằng chứng đính kèm đầy đủ | Biên bản readiness review có chữ ký; checklist đủ 14/14 mục (`GateItem` nào cũng có bằng chứng) | Mở khóa: nhà thầu được làm việc; `Contract.lifecycle_state` → `Đang thi công`. Backend kiểm tra actor khớp `GATE_APPROVER` trước khi cho chuyển (§0.2 nguyên tắc 7). |
| 2.3 | `Chưa đủ điều kiện` → `Đạt có điều kiện` | **`GATE_APPROVER` — A1** (chỉ A1 cho phép khi có điều kiện — P-A sửa đổi, Q3 đã chốt) | Còn tối đa 2 mục chưa đủ, tất cả đều là mục **không chặn an toàn trực tiếp** và là mục **không trọng yếu, khắc phục được sau** (danh mục mục nào được "có điều kiện" phải phê duyệt trước — tham số `CONDITIONAL_GATE_ITEMS`, PROPOSED) + có kế hoạch đóng với deadline + biện pháp bù đắp; **phạm vi làm việc được phép ghi rõ (hạn chế phạm vi)** | Kế hoạch đóng từng mục thiếu (người, deadline ≤ 14 ngày — PROPOSED); biện pháp bù đắp bằng văn bản; phạm vi được phép làm việc ghi rõ trong quyết định | **Không bao giờ "có điều kiện" cho:** R1 (HSSE Plan), R3 (SWMS), R6 (nhân sự HSE 1:50), R7 (induction/thẻ ID), R12 (HSEIP). 5 mục này là khóa cứng tuyệt đối. Nhà thầu chỉ được làm việc **trong phạm vi đã ghi**; quá deadline mà chưa đóng → tự động về `Chưa đủ điều kiện` + Stop Work phạm vi liên quan (§3.4). |
| 2.4 | `Đạt có điều kiện` → `Đủ điều kiện` | **`GATE_APPROVER`** (A2 cho phép thông thường khi mọi mục đã đủ — P-A sửa đổi, Q3 đã chốt) | Mọi mục thiếu đã đóng + đã xác minh (từng `GateItem` chuyển sang đạt có bằng chứng) | Bằng chứng đóng từng mục | Phạm vi hạn chế (nếu có ở 2.3) được gỡ cùng lúc; ghi rõ trong quyết định. |
| 2.5 | `Chưa đủ điều kiện` / `Đạt có điều kiện` → `Từ chối` | A1 (A) | Pre-mobilisation audit phát hiện vấn đề nghiêm trọng không khắc phục được; hoặc quá hạn huy động mà checklist vẫn thiếu nghiêm trọng | Biên bản pre-mobilisation audit / readiness review ghi rõ lý do từ chối | Hậu quả: **từ chối cho phép tiếp tục, hoặc cuối cùng chấm dứt hợp đồng** (IOGP 423 GĐ5). CĐT có quyền giữ lại giấy phép bắt đầu thi công và giữ lại thanh toán cho tới khi audit trước thi công đạt yêu cầu (IOGP 423 v2.0 §6.4 — quyền này **chưa thấy ghi trong 59 tài liệu**; PROPOSED bổ sung vào hợp đồng). |
| 2.6 | `Từ chối` → `Chưa đủ điều kiện` | A1 (A) | Nhà thầu khắc phục xong vấn đề bị từ chối + nộp lại bằng chứng | Bằng chứng khắc phục + biên bản rà soát lại | Tạo vòng stage-gate mới, không sửa verdict từ chối cũ. |

**Ai bấm "cho phép làm việc" — ĐÃ CHỐT: `GATE_APPROVER` = P-A sửa đổi (Q3, OWNER DECISION V1.1; nguồn duy nhất file 07 §0.4.1):**

| Trường hợp | Người bấm | Ghi chú |
|---|---|---|
| Cho phép làm việc thông thường (`Chưa đủ điều kiện` → `Đủ điều kiện`) | **A2** | A2 quyết nhanh cho trường hợp đủ 14/14 mục. Đòi hỏi A2 có đủ thời gian (A2 đã 89% tải ở cao điểm — v4-review §2.2); khi A2 vắng, B1 là Phó ban thay thế được chỉ định bằng văn bản (v4-review §3.3). |
| Cho phép khi có điều kiện (`Chưa đủ điều kiện` → `Đạt có điều kiện`) | **A1** | Chỉ A1 cho phép khi có điều kiện, và chỉ cho các mục **không trọng yếu, khắc phục được sau**; 5 mục R1/R3/R6/R7/R12 không bao giờ "có điều kiện" (chuyển 2.3). |

Các phương án cũ P-B (A1 quyết mọi trường hợp) và P-C (A4 cho phép làm việc) đã thay thế — P-C sai nguyên tắc (A4 là điều phối/kiểm chứng, không phải người chịu trách nhiệm cuối cùng về readiness). App lưu người bấm là tham số `GATE_APPROVER` (`A2_thuong_A1_codieu_kien`); đổi tham số không đổi code workflow. Mọi lần "cho phép làm việc" đều ghi AuditTrailEntry (ai bấm, lúc nào, checklist đính kèm, giá trị tham số đang áp dụng).

**Hết hiệu lực, tái đánh giá, hạn chế phạm vi, đình chỉ (V1.1):**
- **Hết hiệu lực:** `GateItem` hết hiệu lực (SWMS/HSE Plan/chứng chỉ quá hạn, bảo hiểm hết hạn) → cổng G3 của hợp đồng về trạng thái cần xác minh lại; nhà thầu không được làm việc trong phạm vi của mục đó cho tới khi xác minh lại xong (G4 chặn ở §3.2.1). Tiền kiểm hết hạn thì theo Q-KT7 (§3.1, chuyển 1.8): chặn thầu mới/huy động mới, không đình chỉ thi công đang chạy.
- **Tái đánh giá:** khi có MoC thay đổi phạm vi/nhân sự/thiết bị (§3.5) hoặc khi `GateItem` bị phát hiện không đạt trong monitoring/audit (§3.9), A6 mở một `GateAssessment` bổ sung chỉ cho các mục liên quan; cổng chỉ đạt lại khi các mục đó đạt.
- **Hạn chế phạm vi:** "Đạt có điều kiện" (chuyển 2.3) luôn ghi rõ phạm vi được phép làm việc; G4 (§3.2.1) chặn mọi công việc ngoài phạm vi đó.
- **Đình chỉ:** `Tạm đình chỉ` là trạng thái của HỢP ĐỒNG (`Contract.lifecycle_state` + `lifecycle_state_before_suspension`), không phải cờ pháp nhân (M9); gỡ đình chỉ quay lại trạng thái cũ. Xem §2, §3.6.2.

**Escalation & timeout:**
- Checklist quá `TIMEOUT_HSSE_PLAN_SUBMIT` (30 ngày) mà R1 chưa đủ → E2, báo A1 + GĐDA; hợp đồng bị cờ "chậm huy động".
- `Đạt có điều kiện` quá deadline đóng mục thiếu → tự động về `Chưa đủ điều kiện` + Stop Work phạm vi liên quan (§3.4, chuyển 4.1).
- Mọi lần "cho phép làm việc" đều ghi AuditTrailEntry (ai bấm, lúc nào, checklist đính kèm, phương án Q3 đang áp dụng).

#### 3.2.1. Điều kiện bắt đầu từng công việc — G4 (V1.1, tách khỏi huy động G3)

**Vấn đề G3 không giải quyết được:** G3 chứng nhận *hợp đồng* đã sẵn sàng huy động — nhưng một công việc cụ thể vẫn có thể chưa đủ điều kiện bắt đầu (SWMS của việc đó chưa phê duyệt, lao động được phân công chưa induction, thiết bị chưa kiểm tra, CC của phạm vi đó đang mất hiệu lực). V1.1 tách rõ: **G3 = sẵn sàng cấp hợp đồng; G4 = đủ điều kiện bắt đầu từng công việc** (`Task`/`WorkPackage` — file 05). G4 kiểm tra **mỗi lần bắt đầu một công việc**, không chỉ một lần ở G3.

| # | Điều kiện bắt đầu (tất cả phải đủ — khóa cứng) | Kiểm tra ở đâu | Ai xác minh |
|---|---|---|---|
| G4-1 | SWMS của công việc đã phê duyệt (theo §3.7; EPC phê duyệt ở Mode 2 — Q11) + còn hiệu lực, đúng phạm vi/khu vực | `SWMS.status` = `Đã phê duyệt` | EPC (phê duyệt) + A6 (kiểm tra) |
| G4-2 | JSA đã rà soát theo luồng 8 bước (§3.7.1) + START đã họp trong ca | `Task` + biên bản START | Tổ đội EPC + B-khu vực |
| G4-3 | PTW đã cấp cho công việc (nếu thuộc danh mục cần PTW — §3.10) + còn hiệu lực | `PTW.status` | PTW Coordinator EPC + A4 (kiểm chứng) |
| G4-4 | Kiểm soát trọng yếu của phạm vi đang `Có hiệu lực` (6 trạng thái, file 09 §3.5) — CC `Mất hiệu lực`/`Suy giảm` không có biện pháp bù đắp đã xác minh thì chặn công việc trong phạm vi đó | `CriticalControl.status` theo `contract_id` + `zone` | B-khu vực + A6 |
| G4-5 | Lao động được phân công đã induction + chứng chỉ còn hiệu lực + thẻ ID (kiểm tra theo từng `WorkerAssignment`) | `WorkerAssignment` + `TrainingRecord` | A9 + SEC (thẻ ID) |
| G4-6 | Thiết bị dùng cho công việc đã đăng ký + kiểm tra/bảo trì còn hiệu lực | `Equipment` | B-khu vực |
| G4-7 | Công việc nằm trong phạm vi hợp đồng đã đạt G3 (kể cả phạm vi hạn chế ở chuyển 2.3) + Mode áp dụng cho phạm vi đó (`ContractMode` — file 05 RC-24) | `Contract` + `ContractMode` + `WorkPackage.contract_mode_id` | A6 |

**Quy tắc:** thiếu bất kỳ điều kiện G4 nào → **không bắt đầu công việc đó** (khóa cứng ở backend: API tạo `Task`/bắt đầu ca kiểm tra 7 điều kiện, từ chối khi thiếu — §0.2 nguyên tắc 7). G4 không mở lại G3: một công việc bị chặn ở G4 không làm mất trạng thái G3 của hợp đồng; khắc phục điều kiện thiếu rồi bắt đầu lại công việc đó. Ngược lại, G3 bị thu hồi (ví dụ: `GateItem` hết hiệu lực) thì mọi công việc chưa bắt đầu đều bị chặn ở G4 cho tới khi G3 đạt lại.

### 3.3. (c) NCR / CAPA hệ thống — tách hẳn khỏi kỷ luật hành vi

**Mục đích:** ghi nhận, khắc phục và xác minh **không phù hợp của hệ thống/quy trình** (không phải hành vi cá nhân). Khoảng trống G5: không có quy trình NCR/CAPA cấp hệ thống trong 59 tài liệu; 0230 chỉ xử lý hành vi/kỷ luật con người; 0001 §12.5 chỉ nói "thảo luận phát hiện tại họp HSSE"; 0120 §6 mục 12 chỉ có hệ thống theo dõi hành động cho điều tra sự cố. Workflow này là **thiết kế mới hoàn toàn (PROPOSED)**.

**Ranh giới bắt buộc (không trộn):**

| Loại | Luồng | Ví dụ | Ai đóng |
|---|---|---|---|
| NCR hệ thống | Workflow này (§3.3) | SWMS không được tuân thủ; verification plan của EPC không thực hiện; thiết bị kiểm tra quá hạn hiệu chuẩn; bridging document lỗi thời | Theo bảng dưới (`NCR_CLOSER` — Q3 đã chốt; xem ghi chú) |
| Vi phạm hành vi cá nhân | 0230 (thang 4 bậc, quy tắc 3 lần, 23 lỗi nghiêm trọng) — luồng riêng, file này chỉ tham chiếu | Không đeo PPE; tháo thẻ lockout; vào không gian hạn chế không giấy phép | Giám đốc HSSE công trường EPC + Phòng Hành chính EPC (cơ sở dữ liệu kỷ luật); CĐT giám sát áp dụng công bằng |
| Sự cố / suýt xảy ra | §3.9 (0120) | LTI, cháy, rò rỉ, suýt tai nạn tiềm năng cao | A2 chủ trì điều tra; A1 chỉ huy cấp 3 |
| Chế tài cấp nhà thầu | §3.6 (scorecard / Do Not Use) | NCR Major lặp lại, không đóng đúng hạn | A1 (+ GĐDA khi vượt thẩm quyền) |

Một sự kiện có thể sinh **cả** NCR hệ thống **và** kỷ luật hành vi **và** sự cố — ba hồ sơ độc lập, liên kết bằng mã tham chiếu chéo, đóng riêng.

**Thực thể:** `NCR` (1 NCR → nhiều `CAPA`); `CAPA` có vòng đời riêng.

**Phân cấp NCR — PROPOSED (chờ Q6):** `Major` — không phù hợp làm mất hiệu lực kiểm soát trọng yếu / lặp lại / có nguy cơ gây sự cố nghiêm trọng; `Minor` — không phù hợp đơn lẻ, kiểm soát vẫn còn hiệu lực phần lớn; `Observation` — cơ hội cải tiến, chưa phải không phù hợp.

**Trạng thái NCR:** `Mở` / `Đang khắc phục` / `Chờ xác minh` / `Đóng` / `Quá hạn`.
**Trạng thái CAPA:** `Mở` / `Đang thực hiện` / `Chờ xác minh hiệu quả` / `Đóng` / `Quá hạn`.

| # | Từ → Sang | Actor | Điều kiện vào | Bằng chứng bắt buộc | Điều kiện ra / ghi chú |
|---|---|---|---|---|---|
| 3.1 | (mới) → `Mở` (NCR) | Bất kỳ ai phát hiện (B1/B2/B3, A4, A6, TVĐL, EPC tự báo) — người ghi nhận là R | Phát hiện không phù hợp hệ thống (kiểm tra, monitoring, audit, sự cố, quan sát) | Mô tả + bằng chứng (ảnh/biên bản) + phân cấp đề xuất (Major/Minor/Observation) + nhà thầu + khu vực + quy trình liên quan | NCR được số hiệu duy nhất; A6 phân cấp chính thức trong 2 ngày làm việc (PROPOSED — tham số `TIMEOUT_NCR_TRIAGE` = 2 ngày). |
| 3.2 | `Mở` → `Đang khắc phục` | EPC (R — khắc phục) | A6 đã phân cấp + giao NCR cho EPC + hạn đóng theo mức (Major `TIMEOUT_NCR_MAJOR` 30 ngày; Minor `TIMEOUT_NCR_MINOR` 14 ngày; Observation `TIMEOUT_NCR_OBSERVATION` 30 ngày — tất cả PROPOSED) | Kế hoạch khắc phục (hành động, người, hạn) | NCR Major: A6 thông báo A1 ngay; NCR Major lặp lại (cùng nội dung ≥2 lần) → leo thang E4 (§1.2) + xem xét Tạm đình chỉ (§3.6). |
| 3.3 | `Đang khắc phục` → `Chờ xác minh` | EPC (R) | Hành động khắc phục đã thực hiện xong | Bằng chứng thực hiện (tài liệu/ảnh/biên bản) | — |
| 3.4 | `Chờ xác minh` → `Đóng` | **`NCR_CLOSER` — Q3 đã chốt:** A6 đóng NCR thông thường sau xác minh độc lập; NCR Major: A6 rà soát + chuyên gia/trưởng khu vực xác minh, **A1 hoặc người được ủy quyền phê duyệt đóng** (xem ghi chú dưới) | Xác minh tại hiện trường/tài liệu cho thấy khắc phục có hiệu quả | Biên bản xác minh (người xác minh, ngày, kết quả) | **Không được đóng NCR bằng lời cam kết của EPC.** Người xác minh không được là người thực hiện khắc phục. Backend kiểm tra actor khớp `NCR_CLOSER` trước khi cho đóng (§0.2 nguyên tắc 7). |
| 3.5 | `Chờ xác minh` → `Đang khắc phục` | **`NCR_CLOSER`** (người có quyền đóng theo 3.4) | Xác minh không đạt | Lý do không đạt + hành động bổ sung | Hạn đóng giữ nguyên (không gia hạn tự động); gia hạn phải do A1 phê duyệt có lý do. |
| 3.6 | Bất kỳ trạng thái mở nào → `Quá hạn` | Hệ thống (tự động) | Quá hạn đóng theo mức | — | Kích hoạt E2/E3 (§1.2). NCR Major quá hạn > 0 → A1 họp khẩn + xem xét đình chỉ phạm vi. |
| 3.7 | `Quá hạn` → `Đang khắc phục` / `Chờ xác minh` | EPC (R) + A1 (A — phê duyệt gia hạn nếu có) | Đã có kế hoạch khắc phục cập nhật; gia hạn (nếu cần) do A1 phê duyệt | Kế hoạch cập nhật + quyết định gia hạn của A1 (nếu có) | Quá hạn vẫn hiển thị cờ đỏ trong lịch sử; không xóa dấu quá hạn bằng cách gia hạn. |
| 3.8 | (mới) → `Mở` (CAPA) | A6 (R) | Từ NCR Major, từ điều tra sự cố (§3.9), hoặc từ audit finding | Liên kết tới NCR / Incident / Audit gốc; phân tích nguyên nhân (sơ bộ) | CAPA luôn gắn nguyên nhân gốc (root cause), không chỉ triệu chứng. |
| 3.9 | `Mở` → `Đang thực hiện` (CAPA) | EPC (R) | Kế hoạch hành động đã phê duyệt (A6) | Kế hoạch + phân tích nguyên nhân gốc | — |
| 3.10 | `Đang thực hiện` → `Chờ xác minh hiệu quả` | EPC (R) | Hành động đã thực hiện xong | Bằng chứng thực hiện | — |
| 3.11 | `Chờ xác minh hiệu quả` → `Đóng` (CAPA) | A6 (R — xác minh hiệu quả) | Xác minh hiệu quả trong `TIMEOUT_CAPA_VERIFY` (14 ngày — PROPOSED): bằng chứng cho thấy nguyên nhân gốc đã xử lý, không tái diễn | Biên bản xác minh hiệu quả | A6 xác minh CAPA (phân tích hệ thống) — khác A4 xác minh NCR (khắc phục tại hiện trường). Hai vai không đổi cho nhau. |
| 3.12 | `Chờ xác minh hiệu quả` → `Đang thực hiện` | A6 | Xác minh hiệu quả không đạt | Lý do + hành động bổ sung | — |

**Ai đóng NCR — ĐÃ CHỐT: `NCR_CLOSER` = `A6_thuong_A1_Major` (Q3, OWNER DECISION V1.1; nguồn duy nhất file 07 §0.4.1):**
- NCR **thông thường** (Minor/Observation): A6 đóng sau khi xác minh độc lập (B-khu vực xác minh hiện trường).
- NCR **Major**: A6 rà soát + chuyên gia/trưởng khu vực xác minh, **A1 hoặc người được ủy quyền phê duyệt đóng**; A1 được thông báo trước khi đóng.
- Hai ràng buộc bất biến, không phụ thuộc phương án: (i) người thực hiện khắc phục không được phê duyệt đóng NCR của chính mình; (ii) người phát hiện NCR không được đóng NCR đó một mình — cần người thứ hai xác minh.
- A6 không tự audit quy trình do chính mình xây: NCR phát sinh từ cross-audit/audit độc lập do TVĐL hoặc A3 thực hiện thì người đóng vẫn theo `NCR_CLOSER`, nhưng bằng chứng xác minh phải do bên audit xác nhận lại (v4-review §2.4).
- **Nếu tham số đổi, chỉ đổi actor ở chuyển 3.4/3.5 — không đổi trạng thái hay bằng chứng.**

**Escalation & timeout:** theo §1.2 + bảng timeout §1.1. NCR Major quá hạn → E3 ngay (không chờ 7 ngày).

### 3.4. (d) Stop Work — Dừng việc

**Mục đích:** dừng ngay công việc không an toàn, bằng đường đi thẳng phía chủ đầu tư, không qua EPC.

**Cơ sở VERIFIED:** 0250 §5.4 — nhà thầu + chủ đầu tư có quyền dừng bất kỳ công việc nào vì lý do H&S/môi trường; **không phát sinh chi phí thêm cho nhà thầu chính từ việc dừng việc**. Đường dừng việc phía chủ đầu tư: cán bộ hiện trường → trưởng khu vực → A2 → A1, không qua EPC (v4-review §3.3 / dau-viec 4.6 — PROPOSED/ASSUMPTION, ghi rõ là đường đi đề xuất, không phải điều khoản quy trình).

**Thực thể:** `StopWork` (gắn với `Contract` + khu vực + công việc/PTW liên quan). Trạng thái: `Đang dừng` / `Đã gỡ`.

| # | Từ → Sang | Actor | Điều kiện vào | Bằng chứng bắt buộc | Điều kiện ra / ghi chú |
|---|---|---|---|---|---|
| 4.1 | (mới) → `Đang dừng` | **Bất kỳ ai** — cán bộ hiện trường, B1/B2/B3, A2, A1, SEC (an ninh), EPC (Giám đốc HSSE công trường EPC / người lao động — theo 0250 §5.4 và BP Australia OMS 2.5: mọi người lao động đều có nghĩa vụ dừng việc khi không chắc an toàn) | Nguy hiểm trực tiếp, hoặc điều kiện HSE/an ninh không bảo đảm, hoặc vi phạm 23 lỗi nghiêm trọng, hoặc NCR Major chưa đóng mà công việc tiếp tục | Mô tả nguy hiểm + vị trí + công việc bị dừng + người ra lệnh dừng (ghi ngay, không chờ biên bản đầy đủ) | Lệnh dừng có hiệu lực **ngay lập tức**, không cần phê duyệt trước. Người ra lệnh dừng **không chịu trách nhiệm về chậm tiến độ / chi phí** do dừng việc vì HSE (0250 §5.4). Hệ thống thông báo ngay cho: trưởng khu vực, A2, A1, EPC liên quan. |
| 4.2 | `Đang dừng` → (leo thang) | Trưởng khu vực → A2 → A1 | Người ra lệnh dừng không đủ thẩm quyền gỡ, hoặc EPC không đồng ý với lệnh dừng, hoặc dừng việc kéo dài | Biên bản hiện trường + ý kiến các bên | Đường leo thang: cán bộ hiện trường → trưởng khu vực → A2 → A1. **Không qua EPC.** A1 là người quyết cuối cùng về việc dừng có duy trì hay không. |
| 4.3 | `Đang dừng` → `Đã gỡ` | **Chỉ A1 hoặc A2 (được A1 ủy quyền bằng văn bản)** — không phải người ra lệnh dừng (trừ khi người đó là A1/A2), không phải EPC | Nguyên nhân dừng đã khắc phục + đã xác minh tại hiện trường + biện pháp ngăn tái diễn đã có | Biên bản gỡ dừng: nguyên nhân, hành động khắc phục, người xác minh, người quyết gỡ, thời gian gỡ | **EPC không được tự gỡ lệnh dừng của chủ đầu tư.** Lệnh dừng do EPC tự ra thì EPC gỡ theo hệ thống của EPC, nhưng phải thông báo cho A4/B-khu vực. |
| 4.4 | `Đang dừng` → (rà soát định kỳ) | A2 (R) | Lệnh dừng mở quá `TIMEOUT_STOPWORK_REVIEW` (24 giờ — PROPOSED) | Biên bản rà soát: còn cần dừng không, tiến độ khắc phục | Tránh lệnh dừng "treo" vô hạn: mỗi 24 giờ phải có một rà soát có ghi nhận. Quá 3 lần rà soát (72 giờ) mà chưa gỡ → E3, A1 quyết: duy trì + đình chỉ phạm vi, hoặc chuyển sang Tạm đình chỉ (§3.6). |

**Quy tắc đặc biệt:**
- Dừng việc ban đêm / ca đêm: người trực luân phiên (A2 → B1 → B2, v4-review §3.3) có quyền dừng và gỡ tạm thời để bảo đảm an toàn tức thời, nhưng phải báo A1/A2 ngay trong ca và biên bản gỡ chính thức vẫn do A1/A2 quyết vào sáng hôm sau.
- Dừng việc vì an ninh: SEC có quyền dừng (ủy quyền bằng văn bản từ A1 — v4-review §4); đường leo thang an ninh: SEC → A1 trực tiếp (không qua A2).
- Mọi lệnh dừng đều sinh một bản ghi `StopWork` + (nếu có vi phạm hành vi) liên kết tới hồ sơ kỷ luật 0230 + (nếu có không phù hợp hệ thống) liên kết tới NCR §3.3. Ba hồ sơ đóng riêng.

---

### 3.5. (e) MoC nhà thầu — Management of Change

**Mục đích:** mọi thay đổi phạm vi / nhân sự chủ chốt / thiết bị / tiêu chí đã thống nhất trước đều phải qua đánh giá rủi ro thay đổi và phê duyệt **trước khi** thực hiện. Khoảng trống G6: không có quy trình MoC cho nhà thầu trong 59 tài liệu (chỉ 2 lượt nhắc: 0004: 1, 0300: 2). IOGP 423 GĐ6: hai bên cùng xây dựng quy trình MoC hiệu quả cho thay đổi phạm vi, nhân sự, thiết bị hoặc tiêu chí đã thống nhất trước. Workflow này là **thiết kế mới (PROPOSED)**.

**Thực thể:** `MoC` (gắn với `Contract` + `HSEPlan` / bridging document liên quan). Trạng thái: `Đề xuất` / `Đang đánh giá` / `Đã phê duyệt` / `Đã thực hiện` / `Từ chối`.

**Loại thay đổi (phải chọn một, không để trống):** (i) phạm vi công việc; (ii) nhân sự chủ chốt (HSSE Manager, Giám đốc HSSE công trường, PTW Coordinator, giám sát HSE — theo 0250 Phụ lục 2); (iii) thiết bị (thiết bị nâng, thiết bị áp lực, thiết bị kiểm tra); (iv) tiêu chí / phương pháp (SWMS, HSE Plan, bridging document); (v) nhà thầu phụ (thêm/đổi NTP — nối với khai báo NTP §3.2 R13); (vi) tổ chức / ca kíp.

| # | Từ → Sang | Actor | Điều kiện vào | Bằng chứng bắt buộc | Điều kiện ra / ghi chú |
|---|---|---|---|---|---|
| 5.1 | (mới) → `Đề xuất` | EPC (R — đề xuất) hoặc A6/A3 (R — khi CĐT yêu cầu thay đổi) | Có thay đổi so với phạm vi / nhân sự / thiết bị / tiêu chí đã thống nhất | Mô tả thay đổi + lý do + phạm vi ảnh hưởng + tài liệu liên quan | Thay đổi chưa phê duyệt thì **không được thực hiện**. Thực hiện trước khi phê duyệt = vi phạm, sinh NCR (§3.3) + xem xét Stop Work (§3.4). |
| 5.2 | `Đề xuất` → `Đang đánh giá` | A6 (R — điều phối đánh giá) | Đề xuất đầy đủ thông tin | — | A6 phân loại: thay đổi kỹ thuật/quy trình → A3 đánh giá; thay đổi nhân sự/thiết bị → A9/A2 đánh giá; thay đổi phạm vi lớn → A1 + GĐDA. |
| 5.3 | `Đang đánh giá` → `Đã phê duyệt` | A1 (A — phê duyệt); A3 (C — kỹ thuật); GĐDA (A — khi thay đổi phạm vi/chi phí vượt thẩm quyền A1, tham số `MOC_GDDA_THRESHOLD`, PROPOSED) | Đánh giá rủi ro thay đổi đã hoàn thành trong `TIMEOUT_MOC_ASSESS` (14 ngày — PROPOSED); rủi ro còn lại ở mức ALARP; biện pháp kiểm soát bổ sung đã xác định | Đánh giá rủi ro thay đổi (mối nguy mới, kiểm soát, người chịu trách nhiệm) + quyết định phê duyệt | Phê duyệt có thể kèm điều kiện (ví dụ: chỉ thực hiện sau khi đào tạo bổ sung xong). Điều kiện ghi rõ trong quyết định, không để miệng. |
| 5.4 | `Đang đánh giá` → `Từ chối` | A1 (A) | Đánh giá rủi ro cho thấy rủi ro không chấp nhận được, hoặc không có biện pháp kiểm soát đủ | Lý do từ chối bằng văn bản | Nhà thầu được đề xuất lại với phương án khác — tạo MoC mới, không sửa MoC bị từ chối. |
| 5.5 | `Đã phê duyệt` → `Đã thực hiện` | EPC (R — thực hiện); A6/B-khu vực (R — xác minh) | Thay đổi đã thực hiện đúng như phê duyệt | Bằng chứng thực hiện + biên bản xác minh | **Bước cập nhật bắt buộc (không được bỏ):** HSE Plan và/hoặc bridging document phải được cập nhật (trạng thái `Cần cập nhật (MoC)` → `Đã phê duyệt` phiên bản mới) **trước khi** MoC được ghi `Đã thực hiện`. MoC thực hiện xong mà HSE Plan chưa cập nhật = MoC chưa đóng. |
| 5.6 | `Đã phê duyệt` → (quay lại huy động) | A2 (R) | Thay đổi đòi hỏi huy động lại (nhân sự/thiết bị mới, phạm vi mới) | Checklist stage-gate bổ sung (§3.2, chỉ các mục liên quan) | `Contract.lifecycle_state` tạm về `Đang huy động` cho phạm vi thay đổi; chỉ quay lại `Đang thi công` khi stage-gate bổ sung đạt. |

**Quy tắc đặc biệt:**
- **Giải thể cán bộ HSE:** tham vấn nhà thầu chính trước khi giải thể (demobilise) bất kỳ cán bộ HSE nào (0250 §5.6 — VERIFIED). Mọi thay đổi nhân sự HSE chủ chốt đều là MoC loại (ii), không được "thông báo sau".
- **Nhân sự mới (<6 tháng):** nhà thầu phải thông báo về nhân sự mới và có kế hoạch hỗ trợ HSE (học TotalEnergies; khoảng trống G10 — PROPOSED). Nhân sự mới ồ ạt trong đợt huy động phải có MoC gộp + kế hoạch kèm cặp, không nộp từng người.
- MoC không thay thế NCR: thay đổi đã thực hiện sai mà không qua MoC thì xử lý bằng NCR + kỷ luật (nếu có hành vi), rồi mới mở MoC để hợp thức hoá phần còn lại (nếu được phê duyệt).

### 3.6. (f) Đánh giá cuối hợp đồng & đóng hợp đồng + (g) Phê duyệt ngoại lệ Do Not Use

Hai workflow này viết chung một mục vì ngoại lệ Do Not Use là quyết định trong/ sau đánh giá cuối — nhưng trạng thái và actor khác nhau, ghi tách rõ dưới đây.

**Mục đích:** đóng vòng lặp cải tiến liên tục: nhà thầu làm tốt hay tệ đều để lại dấu vết có hệ thống cho lần thầu sau (IOGP 423 GĐ8). Khoảng trống G4: không có quy trình đánh giá cuối hợp đồng, không có thẻ điểm, không có cơ chế nâng/hạ hạng hay "Do Not Use" trong 59 tài liệu. Workflow này là **thiết kế mới hoàn toàn (PROPOSED)**.

#### 3.6.1. Đánh giá cuối hợp đồng & đóng hợp đồng

**Thực thể:** `Scorecard` (theo dõi liên tục, rà soát hằng quý — **4 đầu ra riêng biệt theo file 09 §3.3, Q2 đã chốt**) + `Contract` (đóng hợp đồng) + `Demobilization` (xem §3.6.3).

**Trạng thái vòng đời hợp đồng:** `Contract.lifecycle_state` `Đang rút quân` → `Đã đóng hợp đồng` (xem §0.4). **Scorecard — 4 đầu ra riêng biệt (file 09 §3.3):** Performance Rating (hạng A/B/C/D, trọng số 30/25/15/15/15 là DEMO PARAMETER) / Critical Control Status / Operating Eligibility / Contractual Status. **Không còn thang `Xuất sắc`/`Đạt`/`Cần cải thiện`/`Không đạt` duy nhất; không còn khóa hạng G-1/G-2/G-3 (đã xóa ở V1.1).**

| # | Từ → Sang | Actor | Điều kiện vào | Bằng chứng bắt buộc | Điều kiện ra / ghi chú |
|---|---|---|---|---|---|
| 6.1 | (liên tục) → Thẻ điểm cập nhật | A6 (R — thẻ điểm) | Hằng quý (`TIMEOUT_SCORECARD_REVIEW` — PROPOSED) | Dữ liệu: 5 nhóm band điểm (file 09 §3.2) → Performance Rating; CC theo 6 trạng thái → Critical Control Status; Operating Eligibility + Contractual Status theo file 09 §3.3; TRIR/LTIR hiển thị riêng cùng mẫu số giờ, không chấm vào hạng | Thẻ điểm là hồ sơ sống, không phải làm một lần cuối hợp đồng. **Chấm theo HỢP ĐỒNG trước, rồi tổng hợp cấp pháp nhân** (file 09 §3.8). Nhà thầu được xem thẻ điểm của mình hằng quý (minh bạch). |
| 6.2 | `Đang thi công` → `Đang rút quân` | A2 (R) + A1 (A) | Công việc chính hoàn thành; checklist rút quân đã lập (xem danh sách cuối §3.6.1) | Kế hoạch rút quân (mối nguy rút quân đã đánh giá lại, kiểm soát, lịch rút) | HSE Plan tiếp tục là tài liệu tham chiếu trong rút quân; duy trì cảnh giác HSE tới tận cuối hợp đồng; tổ chức và thiết bị/nguồn lực ứng phó khẩn cấp còn nguyên vẹn cho tới khi công việc liên quan hoàn thành (IOGP 423 GĐ7). **Không suy giảm mức quản lý rủi ro trong rút quân** (IOGP 423 / TotalEnergies). |
| 6.3 | `Đang rút quân` → (họp đánh giá chung) | A1 (chủ trì) + A6 (R — chuẩn bị) + EPC (R — tham gia) | Checklist rút quân hoàn thành; NCR/CAPA đã đóng hoặc có kế hoạch đóng có hạn | Báo cáo hiệu quả HSE bao quát mọi giai đoạn hợp đồng; phân tích chất lượng HSE plan và mức độ phù hợp với hiệu quả tổng thể; bài học kinh nghiệm | Họp đánh giá chung (joint evaluation) hiệu quả HSE của **cả chủ đầu tư và nhà thầu** theo HSE plan và KPI (IOGP 423 GĐ8). Không phải họp "chấm" một chiều. |
| 6.4 | (họp) → Xếp hạng nâng/hạ | A6 (R — đề xuất) + A1 (A — quyết) | Có báo cáo đánh giá cuối (6.3) | Báo cáo đánh giá cuối + thẻ điểm cả quá trình (4 đầu ra — file 09 §3.3) | **Performance Rating có thể được nâng hoặc hạ** theo hiệu quả thực tế (IOGP 423 GĐ8). Xếp hạng mới ghi vào hồ sơ nhà thầu, dùng cho lần thầu sau. **Hạng điểm không quyết cho làm việc/dừng việc hay Do Not Use** — các quyết định đó đọc Operating Eligibility / Contractual Status. |
| 6.5 | `Đang rút quân` → `Đã đóng hợp đồng` | A1 (A) | Họp đánh giá chung đã xong; xếp hạng đã quyết; **hành động khắc phục phải được giải quyết trước khi được phép đấu thầu công việc tương lai** (IOGP 423 GĐ8); hồ sơ HSE đã bàn giao (as-built, hồ sơ đào tạo, HAZOP close-out — dau-viec 12.4) | Báo cáo đánh giá cuối + biên bản bàn giao hồ sơ + xác nhận NCR/CAPA đã đóng hoặc có kế hoạch đóng có hạn | **Dữ liệu đóng hợp đồng (gồm audit của CĐT, sự cố) phải được ghi lại và cho phép truy cập để tham chiếu sau này; lưu hồ sơ hiệu quả HSE có tài liệu cho từng nhà thầu** (IOGP 423 GĐ8). Nhà thầu được thông báo rằng hiệu quả tổng thể và hồ sơ HSE của họ sẽ được tính tới khi xét cho công việc tương lai. |
| 6.6 | `Đã đóng hợp đồng` → (lưu trữ) | A10 (R — lưu trữ) | Đã đóng hợp đồng | Hồ sơ đầy đủ, có thể truy cập cho lần thầu sau | Hồ sơ không được xóa; trạng thái tiền kiểm của nhà thầu cho lần thầu sau lấy từ hồ sơ này (nối về §3.1). |

**Checklist rút quân (Demobilization — PROPOSED, khoảng trống G7: chỉ có 2 điểm rời rạc trong 0250 §5.6–§5.7):** (i) đánh giá lại mối nguy/rủi ro rút quân; (ii) nhà tạm đã tháo dỡ bằng chi phí nhà thầu (0250 §5.7 — VERIFIED) + yêu cầu bàn giao/thoát khỏi công trường; (iii) tham vấn nhà thầu chính trước khi giải thể bất kỳ cán bộ HSE nào (0250 §5.6 — VERIFIED); (iv) thiết bị đã rút + hồ sơ kiểm tra đã bàn giao; (v) thẻ ID đã thu hồi (SEC xác nhận); (vi) NCR/CAPA/sự cố đã đóng hoặc có kế hoạch đóng; (vii) hồ sơ HSE đã bàn giao cho CĐT (A10 xác nhận).

#### 3.6.2. Phê duyệt Do Not Use & ngoại lệ (V1.1 — Q3 đã chốt)

**Thực thể:** `Contractual Status` (đầu ra thứ tư của scorecard, file 09 §3.3) ghi theo từng **hợp đồng**; tổng hợp cấp pháp nhân để loại khỏi danh sách mời thầu mới. **Tạm đình chỉ là trạng thái của HỢP ĐỒNG** (`Contract.lifecycle_state`), không phải cờ cấp pháp nhân (M9). Tham số boolean `DNU_EXCEPTION_GDDA` đã thay thế (file 07 §0.4.1).

| # | Từ → Sang | Actor | Điều kiện vào | Bằng chứng bắt buộc | Điều kiện ra / ghi chú |
|---|---|---|---|---|---|
| 6.7 | (chưa có) → `Đề xuất Do Not Use` | A6 (R — đề xuất, dựa trên thẻ điểm + NCR + sự cố) | Một trong: Contractual Status `Đề xuất Do Not Use` (Performance Rating hạng D kéo dài, NCR Major lặp lại không đóng, sự cố nghiêm trọng do lỗi hệ thống, vi phạm pháp luật/quy định HSE hoặc nghĩa vụ hợp đồng HSE — học TotalEnergies) | Hồ sơ đề xuất: thẻ điểm 4 đầu ra, danh sách NCR/sự cố, lý do từng mục | Đề xuất không tự có hiệu lực — phải qua phê duyệt 6.8. |
| 6.8 | (đề xuất) → `Do Not Use` (chính thức) | **Cấp có thẩm quyền hợp đồng / GĐDA quyết (Q3 đã chốt)** — sau khi tham vấn hợp đồng + pháp lý; A6 đánh giá, A1 cho ý kiến HSE | Có hồ sơ đề xuất 6.7 | Quyết định bằng văn bản (lý do, phạm vi: toàn bộ dự án hay từng gói, thời hạn) | Học BP Pipelines (nguồn thứ cấp 2019, chỉ cấp địa phương — CHƯA KIỂM CHỨNG toàn cầu): hạng C/D tự động vào "Do Not Use" trừ khi có lý do chính đáng mạnh và được uỷ ban quyết từng trường hợp. Thiết kế này **không** copy cơ chế uỷ ban CMON và **không** khóa hạng tự động (G-1/G-2/G-3 đã xóa ở V1.1) — Do Not Use là quyết định của cấp có thẩm quyền hợp đồng / GĐDA theo từng trường hợp. |
| 6.9 | `Do Not Use` → (ngoại lệ — cho phép dùng lại) | **Cấp có thẩm quyền hợp đồng / GĐDA quyết (Q3 đã chốt)**; A6 đánh giá, A1 cho ý kiến HSE | Có lý do chính đáng mạnh bằng văn bản (ví dụ: nhà thầu duy nhất có năng lực, đã khắc phục triệt để, có biện pháp bảo đảm tăng cường) + kế hoạch khắc phục + cơ chế bảo đảm | Văn bản ngoại lệ: lý do, phạm vi, thời hạn, biện pháp bảo đảm tăng cường (giám sát tăng, HSEIP mới) | Ngoại lệ là **từng trường hợp, có thời hạn**, không phải gỡ cờ vĩnh viễn. Hết thời hạn ngoại lệ mà chưa đạt → `Do Not Use` tự có hiệu lực lại. |
| 6.10 | `Do Not Use` → (gỡ) | **Cấp có thẩm quyền hợp đồng / GĐDA** (Q3 đã chốt) | Nhà thầu đã khắc phục triệt để + đã qua tiền kiểm lại (§3.1) đạt + hành động khắc phục từ lần trước đã đóng | Bằng chứng khắc phục + verdict tiền kiểm mới `Đạt` | Gỡ chỉ sau khi tiền kiểm lại đạt — không gỡ bằng lời hứa. |

**Tạm đình chỉ (trạng thái hợp đồng, khác Do Not Use):** `Tạm đình chỉ` là giá trị của `Contract.lifecycle_state` (ghi `lifecycle_state_before_suspension`), trong khi điều tra / chờ khắc phục (ví dụ: NCR Major quá hạn, sự cố cấp 3 đang điều tra). A1 quyết dừng phạm vi vì lý do an toàn; đình chỉ hợp đồng vì chế tài do cấp có thẩm quyền hợp đồng quyết (Q13). Gắn đình chỉ → hợp đồng dừng làm việc ở phạm vi bị đình chỉ (nối Stop Work §3.4); gỡ đình chỉ → quay lại trạng thái vòng đời cũ. `Do Not Use` là cấm thầu tương lai; `Tạm đình chỉ` là dừng việc hiện tại. Không dùng lẫn hai khái niệm, và không ghi đình chỉ ở cấp pháp nhân.

### 3.7. (h) Luồng phê duyệt SWMS — chạy được với cả hai phương án đầu mối

**Mục đích:** SWMS phải được phê duyệt **trước khi** làm việc (0250 §8.3 — VERIFIED: nộp ≥7 ngày trước khi làm việc; không làm việc trước khi phê duyệt). JSA/SWMS theo luồng 8 bước 0100 §7 (VERIFIED — xem §3.7.1).

**ĐẦU MỐI ĐÃ CHỐT — `SWMS_APPROVER` = `EPC_Mode2` (Q11, OWNER DECISION V1.1; nguồn duy nhất file 07 §0.4.1):** ở Mode 2 EPC phê duyệt SWMS của mình; CĐT kiểm tra tuân thủ hợp đồng + tính đầy đủ của kiểm soát trọng yếu; công việc đặc biệt có thể yêu cầu Owner hold point / HSE concurrence. Mâu thuẫn cũ giữa 0250 §8.3 (Area Construction Manager) và 0004 §7 (IPMT phê duyệt) đã giải quyết bằng phương án mới này — các phương án P-1/P-2/P-3 cũ đã thay thế.

**Thực thể:** `SWMS` (gắn với `Contract` + công việc + khu vực). Trạng thái: `Dự thảo` / `Đang rà soát` / `Đã phê duyệt` / `Từ chối` / `Hết hạn`.

#### 3.7.1. Luồng JSA/SWMS 8 bước (0100 §7 — VERIFIED, giữ nguyên)

| Bước | Nội dung | Actor (theo 0100 §7) |
|---|---|---|
| B1 | Chọn hoạt động | Nhà thầu |
| B2 | Chuẩn bị SWMS (trình tự, bản vẽ, phác thảo) | Nhà thầu |
| B3 | Chuẩn bị JSA dự thảo | Nhà thầu |
| B4 | Họp JSA của đội thi công (nhà thầu phụ + nhân sự nhà thầu: Giám đốc thi công, Giám đốc HSE nhà thầu phụ, tổ trưởng, công nhân chủ chốt, nhân sự phụ trách của nhà thầu, giám sát thi công, giám sát HSE) | Nhà thầu / NTP |
| B5 | Nhà thầu rà soát JSA (chưa đủ → nhà thầu phụ hoàn thiện lại) | EPC |
| B6 | Ban hành JSA/SWMS bản cuối | EPC |
| B7 | Cấp PTW theo 0200V | EPC (theo hệ thống PTW đã phê duyệt) — xem §3.11 |
| B8 | Họp START | Tổ đội EPC (START hằng ngày, 0250 §8.6; 0004 §6) |

**Không làm việc nếu không có JSA + START phù hợp với mức rủi ro** (0004 §7 — VERIFIED); JSA/START được soát lại khi đổi ca. SWMS chi tiết là phụ lục của PTW (0100 §6.2 — VERIFIED).

#### 3.7.2. State machine phê duyệt SWMS (phía chủ đầu tư)

| # | Từ → Sang | Actor | Điều kiện vào | Bằng chứng bắt buộc | Điều kiện ra / ghi chú |
|---|---|---|---|---|---|
| 7.1 | (mới) → `Dự thảo` | EPC (R — nộp) | SWMS nộp ≥7 ngày trước khi làm việc (`TIMEOUT_SWMS_SUBMIT` — VERIFIED) | SWMS + JSA (B6) + Method Statement chung (0100 §6.1 — sửa đổi theo Hazid lúc huy động + Hazcon) | Nộp muộn (<7 ngày) → hệ thống cờ đỏ; vẫn được rà soát nhưng phải có lý do + A1 chấp nhận bằng văn bản (không tự động cho qua). |
| 7.2 | `Dự thảo` → `Đang rà soát` | EPC (rà soát kỹ thuật + HSE nội bộ) + A6/B-khu vực (kiểm tra tuân thủ hợp đồng + kiểm soát trọng yếu) | Hồ sơ đầy đủ | — | Hạn rà soát `TIMEOUT_SWMS_REVIEW` (5 ngày làm việc — PROPOSED). Quá hạn → nhắc + leo thang A1 (tránh "ngâm" hồ sơ). |
| 7.3 | `Đang rà soát` → `Đã phê duyệt` | **EPC phê duyệt (Mode 2 — Q11)**; CĐT kiểm tra tuân thủ hợp đồng + tính đầy đủ của kiểm soát trọng yếu; **công việc đặc biệt: Owner hold point / HSE concurrence** (A1 hoặc người được ủy quyền) trước khi phê duyệt có hiệu lực | SWMS đáp ứng yêu cầu; JSA đã rà soát (B5); biện pháp kiểm soát đủ | Quyết định phê duyệt của EPC + xác nhận kiểm tra của CĐT + phiên bản SWMS đã phê duyệt (có số phiên bản, ngày) | SWMS đã phê duyệt là điều kiện R3 của stage-gate (§3.2) và G4-1 (§3.2.1). Không có SWMS đã phê duyệt → không làm việc (khóa cứng). Backend kiểm tra actor phê duyệt khớp `SWMS_APPROVER` (§0.2 nguyên tắc 7). |
| 7.4 | `Đang rà soát` → `Từ chối` | EPC (từ chối phê duyệt) hoặc CĐT (yêu cầu sửa vì không tuân thủ hợp đồng / kiểm soát trọng yếu không đủ) | SWMS chưa đủ (thiếu biện pháp kiểm soát, JSA chưa đạt, mâu thuẫn với HSE Plan) | Lý do từ chối từng mục | EPC sửa lại → tạo phiên bản mới (không sửa phiên bản bị từ chối). |
| 7.5 | `Đã phê duyệt` → `Hết hạn` | Hệ thống (tự động) | Hết phạm vi/thời gian áp dụng, hoặc HSE Plan/bridging document thay đổi (MoC §3.5) | — | SWMS hết hạn phải nộp lại trước khi làm việc tiếp. |
| 7.6 | `Đã phê duyệt` → `Cần cập nhật (MoC)` | Hệ thống (khi MoC §3.5 được phê duyệt) | Có MoC ảnh hưởng tới SWMS | Liên kết MoC | Quay lại 7.1 với phiên bản mới. |

**Quy tắc vận hành theo `SWMS_APPROVER` = `EPC_Mode2` (Q11):**

| Ai làm gì | Actor | Ghi chú |
|---|---|---|
| Rà soát kỹ thuật + HSE nội bộ SWMS | EPC | Theo luồng JSA/SWMS 8 bước (§3.7.1, B1–B6) |
| Phê duyệt SWMS | **EPC (Mode 2)** | Phê duyệt có số phiên bản + ngày; là điều kiện R3/G4-1 |
| Kiểm tra tuân thủ hợp đồng + tính đầy đủ của kiểm soát trọng yếu | CĐT — A6 + B-khu vực (R), A1 (A) | CĐT không phê duyệt thay EPC; CĐT yêu cầu sửa khi SWMS không tuân thủ hợp đồng hoặc kiểm soát trọng yếu không đủ |
| Công việc đặc biệt (rủi ro cao / lần đầu / thay đổi lớn) | **Owner hold point / HSE concurrence** — A1 hoặc người được ủy quyền | SWMS chỉ có hiệu lực sau khi CĐT xác nhận hold point; danh mục "công việc đặc biệt" do A1 phê duyệt trước (PROPOSED — ghi vào HSE Plan) |

> Mọi quyết định phê duyệt SWMS đã thực hiện phải ghi rõ phương án đã dùng (để truy vết). Các phương án P-1 (Area Construction Manager phê duyệt), P-2 (IPMT phê duyệt), P-3 (cả hai tuần tự) đã thay thế ở V1.1.

### 3.8. (i) Luồng báo cáo & điều tra sự cố — 4h / 5d / 20d / 60d

**Mục đích:** mọi sự cố, kể cả suýt xảy ra, đều được báo cáo đúng hạn, điều tra tới nguyên nhân gốc, và hành động khắc phục được theo dõi tới khi đóng.

**Cơ sở VERIFIED (0120 §6 — lấy làm chuẩn):** thông báo ban đầu 4 giờ (sự cố lớn / tiềm năng cao); báo cáo tạm thời 5 ngày; báo cáo điều tra cuối cùng 20 ngày; hành động khắc phục bắt đầu + báo cáo tiến độ 60 ngày. **Q12 đã chốt (OWNER DECISION V1.1): thông báo ngay; 4h thông báo ban đầu bằng văn bản cho sự cố lớn/tiềm năng cao (DEMO PARAMETER); 24h báo cáo sơ bộ nếu quy trình dự án yêu cầu; 5d/20d/60d theo NSRP-0120 (TO BE CONFIRMED trước vận hành).** **Mâu thuẫn đã biết:** 0250 §10 nói "mẫu báo cáo điều tra trong vòng 24h" — TO BE CONFIRMED là mẫu nào; tài liệu nền nhóm 6 nói "sơ bộ 24h, điều tra 7–14 ngày" — không khớp 0120, không dùng.

**Thực thể:** `Incident` (gắn với `Contractor` + khu vực + PTW/NCR liên quan). Trạng thái: `Đã báo cáo` / `Đang điều tra` / `Chờ hành động khắc phục` / `Đã đóng` / `Quá hạn`.

**Phân cấp sự cố (v4-review §3.3 — dùng cho điều tra, không phải phân cấp NCR):** Cấp 1 — Nhẹ (suýt tai nạn, vi phạm nhỏ, không thương tích); Cấp 2 — Trung bình (thương tích cần sơ cứu, suýt tai nạn tiềm năng cao); Cấp 3 — Nghiêm trọng (LTI, tử vong, cháy nổ, rò rỉ LNG).

| # | Từ → Sang | Actor | Điều kiện vào | Bằng chứng bắt buộc | Điều kiện ra / ghi chú |
|---|---|---|---|---|---|
| 8.1 | (xảy ra) → `Đã báo cáo` | EPC (R — báo cáo); bất kỳ ai phát hiện (R — báo ngay cho nhà thầu chính, 0001 §5.6) | Sự cố / suýt xảy ra / sự cố môi trường / thiệt hại tài sản xảy ra | Mẫu Thông báo Ban đầu (Giám đốc HSE nhà thầu phụ hoàn thành, chuyển cho nhà thầu **trong 4 giờ** — `TIMEOUT_INCIDENT_INITIAL` — đối với Sự cố lớn và Sự cố Tiềm năng Cao) | Báo cáo qua IPMT gửi về Ban HSE của CĐT (0120 §5.2). Tử vong, thương tích nặng, nhiều người bị thương, cháy/nổ, bệnh nghề nghiệp, tràn đổ (dầu >10 lít, hoá chất nguy hiểm >1 lít), khiếu nại lao động/cộng đồng, vấn đề tuân thủ môi trường: báo cáo ngay cho **Công an và các cơ quan khác**; IPMT được thông báo ngay khi có thể. **Giữ nguyên hiện trường** cho tới khi CĐT, nhà thầu và/hoặc Công an hoàn thành điều tra (0120 §6). |
| 8.2 | `Đã báo cáo` → `Đang điều tra` | A2 (R — chủ trì, cấp 1–2); A1 (R — chỉ huy, cấp 3) | Đã phân cấp sự cố (A2 phân cấp trong 24 giờ — PROPOSED, tham số `TIMEOUT_INCIDENT_TRIAGE` = 24 giờ) | Đội điều tra: Giám đốc dự án EPC, Giám đốc HSSE công trường EPC, Giám đốc thi công + nhân sự NTP (0250 §10); sự cố nghiêm trọng → quản lý cấp cao của NTP phải tham gia | Cấp 1: trưởng khu vực điều tra, báo cáo sáng hôm sau; A2 rà soát trong báo cáo ngày. Cấp 2: A2 chủ trì điều tra (7 ngày — PROPOSED, tham số `TIMEOUT_INCIDENT_INVEST_L2`); B1 thay A2 điều hành hiện trường trong thời gian điều tra. Cấp 3: **A1 trực tiếp chỉ huy**; điều tra viên độc lập (thuê ngoài — TVĐL); A2 được giải phóng khỏi điều hành hằng ngày để tập trung điều tra; **B1 điều hành hiện trường** (v4-review §3.3). |
| 8.3 | `Đang điều tra` → (báo cáo tạm thời) | EPC (R — nộp) → A2 (R — rà soát) → IPMT → Ban HSE CĐT | Trong 5 ngày (`TIMEOUT_INCIDENT_INTERIM` — VERIFIED) | Báo cáo Sự cố Tạm thời; Ban HSE CĐT nộp Báo cáo Tạm thời cho Bên cho vay trong 5 ngày (0120 §6) | Báo cáo tạm thời là mốc bắt buộc, không phải "báo cáo sớm thì tốt". Quá 5 ngày → `Quá hạn` + E2. |
| 8.4 | `Đang điều tra` → `Chờ hành động khắc phục` | A2 (R — cấp 1–2) / A1 (R — cấp 3) | Báo cáo điều tra cuối cùng nộp trong 20 ngày (`TIMEOUT_INCIDENT_FINAL` — VERIFIED) | Báo cáo điều tra cuối cùng + **RCA bắt buộc cho Sự cố Lớn** (0120 §6); nhóm điều tra phải có một thành viên được đào tạo về phân tích nguyên nhân gốc rễ và phương pháp điều tra sự cố | Điều tra tập trung vào **nguyên nhân gốc rễ và/hoặc sự cố của hệ thống quản lý**, không dừng ở lỗi cá nhân. NTP và nhà cung cấp được tham gia điều tra và nhận bản sao đầy đủ các báo cáo liên quan (0120 §6 mục 14). |
| 8.5 | `Chờ hành động khắc phục` → `Đã đóng` | A2 (R — xác minh) + A6 (C — phân tích hệ thống) | Hành động khắc phục đã bắt đầu + báo cáo tiến độ trong 60 ngày (`TIMEOUT_INCIDENT_CAPA_PROGRESS` — VERIFIED); mọi hành động đã đóng (theo dõi bằng CAPA §3.3, chuyển 3.8–3.12) | Sổ theo dõi hành động (mỗi NTP chịu trách nhiệm hoàn thành mọi hành động từ điều tra; Dự án giám sát và kiểm tra việc tuân thủ — 0120 §6); báo cáo tiến độ cho Bên cho vay trong 60 ngày | Không đóng sự cố khi CAPA còn mở. Sự cố chỉ `Đã đóng` khi CAPA của nó đã `Đóng` (§3.3). |
| 8.6 | Bất kỳ trạng thái mở nào → `Quá hạn` | Hệ thống (tự động) | Quá bất kỳ mốc nào (4h/5d/20d/60d) | — | Kích hoạt E2/E3 (§1.2). Quá hạn báo cáo ban đầu 4h đối với sự cố lớn = E3 ngay. |

**Quy tắc đặc biệt:**
- **Khuyến khích báo cáo suýt xảy ra:** nhà thầu phải xây dựng chương trình khuyến khích báo cáo cởi mở về suýt xảy ra, điều kiện/hành vi không an toàn (0120 §6 mục 15). Số lượng suýt xảy ra được báo cáo là **chỉ số dẫn đầu — càng báo nhiều càng tốt** (PROPOSED). Không dùng số suýt xảy ra để phạt nhà thầu.
- Phân tích nguyên nhân gốc rễ và xu hướng hằng tháng nộp qua IPMT (0120 §5.3).
- Sự cố có thể sinh NCR hệ thống (§3.3) và/hoặc kỷ luật hành vi (0230) — ba hồ sơ liên kết chéo, đóng riêng.

---

### 3.9. (j) Luồng kiểm tra / audit 3 lớp — verification / monitoring / audit

**Mục đích:** ba lớp bảo đảm được định nghĩa rạch ròi, không ai làm thay việc của ai (IOGP 423 §6.2 — VERIFIED). Đây là điểm dễ gây lỗi vận hành nhất cho một ban HSE mỏng (12 người): hoặc buông lỏng, hoặc can thiệp sâu tới mức làm thay nhà thầu.

**Định nghĩa (IOGP 423 §6.2 — VERIFIED, dùng nguyên văn ý):**

| Lớp | Ai làm | Là gì | Không phải là gì |
|---|---|---|---|
| **Lớp 1 — Verification (xác minh / tự xác minh)** | **Nhà thầu** (lãnh đạo/giám sát của bên thực hiện công việc) | Nhà thầu tự kiểm tra một cách hệ thống, theo rủi ro, hoạt động của chính mình để có bằng chứng khách quan rằng yêu cầu đã quy định được đáp ứng. Theo **kế hoạch xác minh (verification plan)** trong HSE plan: tần suất kiểm tra (phản ánh mức độ rủi ro), tên/chức danh người thực hiện, hướng dẫn xử lý không phù hợp. | Không phải việc của chủ đầu tư. |
| **Lớp 2 — Monitoring (giám sát theo mẫu)** | **Chủ đầu tư** (B1/B2/B3, A4, A6) | Chủ đầu tư kiểm tra một cách hệ thống hoạt động/quy trình/hệ thống của nhà thầu, để đánh giá việc thực hiện yêu cầu hợp đồng và sự phù hợp với HSE plan. Theo **kế hoạch theo rủi ro và trên cơ sở lấy mẫu/kiểm tra thử (sample and test basis)**. | **KHÔNG phải để lặp lại hoạt động xác minh của nhà thầu, mà để kiểm tra rằng quy trình xác minh đang được tuân thủ.** Chủ đầu tư KHÔNG lặp lại verification của nhà thầu. |
| **Lớp 3 — Audit (kiểm tra độc lập)** | **Chủ đầu tư** (A6 điều phối) + **TVĐL** (audit độc lập hằng năm) | Quy trình độc lập, theo rủi ro, có hệ thống và được lập thành văn bản; do chủ đầu tư thực hiện trên cơ sở ngẫu nhiên hơn để đánh giá hiệu quả của verification và monitoring. | Không phải kiểm tra hằng ngày; không thay thế monitoring. |

**Thực thể:** `VerificationCheck` (lớp 1 — do EPC ghi) / `MonitoringCheck` — ghi trong file này là `VerificationCheck` với trường `lop` = 1/2 (thực thể dùng chung trong file 07, xem §2.2) / `Audit` (lớp 3). Trạng thái chung cho một lần kiểm tra/audit: `Đã lên kế hoạch` / `Đang thực hiện` / `Đã hoàn thành` / `Có finding` / `Đã đóng` (finding đóng theo §3.3).

| # | Lớp | Từ → Sang | Actor | Điều kiện vào | Bằng chứng bắt buộc | Điều kiện ra / ghi chú |
|---|---|---|---|---|---|---|
| 9.1 | L1 | (kế hoạch) → `Đã lên kế hoạch` | EPC (R — lập verification plan) | HSE plan đã phê duyệt (§3.2 R1) | Verification plan: tần suất theo rủi ro, người thực hiện (tên/chức danh), hướng dẫn xử lý không phù hợp (IOGP 423 §6.2) | Verification plan là một phần của HSE plan; CĐT rà soát plan, không viết plan thay EPC. |
| 9.2 | L1 | `Đã lên kế hoạch` → `Đang thực hiện` → `Đã hoàn thành` | EPC (R) | Theo lịch verification plan | Nhật ký kiểm tra; **Giám sát viên HSE của NTP** rà soát SWMS/JSA trước khi công việc trọng yếu bắt đầu, kiểm chứng hiện trường đối với JSA/SWMS và phản hồi cho Ban quản lý, tham dự START (0100 §5.4 — VERIFIED); **Giám đốc HSSE công trường EPC** giám sát việc xây dựng/thực hiện/cập nhật/duy trì quy trình JSA/SWMS, rà soát và phê duyệt JSA cho mọi hoạt động không thường xuyên/rủi ro cao/nguy hiểm (0100 §5.2 — VERIFIED) | Kiểm tra chung (quan sát liên tục bởi quản lý/giám sát/tổ trưởng) + kiểm tra chính thức định kỳ (chương trình do HSSE Manager lập); nguy hiểm trực tiếp → dừng việc ngay (0001 §12.3). Hệ thống thẻ an toàn + mã màu (Scafftag; thẻ đỏ = không được dùng — 0001 §12.6). |
| 9.3 | L1 | `Đã hoàn thành` → `Có finding` | EPC (R) | Phát hiện không phù hợp | Ghi vào sổ NCR (§3.3) hoặc kỷ luật (0230) tùy loại | Finding lớp 1 do EPC tự xử lý trước; CĐT chỉ biết qua báo cáo + monitoring lớp 2. |
| 9.4 | L2 | (kế hoạch) → `Đã lên kế hoạch` | A6 (R — lập monitoring plan) + A2 (A — phê duyệt plan) | Theo rủi ro (không dàn đều — dồn về khu có việc trọng yếu) | Monitoring plan: khu vực, mẫu kiểm tra, người kiểm tra, tần suất | Tần suất theo quy mô hợp đồng và mức rủi ro. **IOGP 423 KHÔNG quy định tần suất audit bằng số** — tần suất "hàng tháng/quý" trong tài liệu nền là ASSUMPTION, không phải yêu cầu IOGP. Tham số `AUDIT_FREQ_EPC` (mặc định đề xuất: kiểm tra theo mẫu hằng tháng + audit EPC hằng quý — PROPOSED, chờ Q6). |
| 9.5 | L2 | `Đã lên kế hoạch` → `Đang thực hiện` → `Đã hoàn thành` | B1/B2/B3 (R — tuần tra, kiểm tra theo mẫu), A4 (R — kiểm chứng PTW, xem §3.11), A6 (R — rà soát monitoring) | Theo monitoring plan | Nhật ký tuần tra hằng ngày; báo cáo kiểm tra Score Card (0001 §12.1 — VERIFIED: kiểm tra bởi Giám đốc HSSE công trường/nhân sự khác/bên thứ ba); biên bản kiểm tra chuyên đề (giàn giáo, rào chắn, dụng cụ, thiết bị, bình khí, vật liệu nguy hiểm); kiểm tra đột xuất ca đêm/cuối tuần 2–3 lần/tuần khi có việc rủi ro cao ban đêm (dau-viec 4.5 — ASSUMPTION) | **Ranh giới:** monitoring kiểm tra *quy trình xác minh của nhà thầu có được tuân thủ không* — ví dụ: EPC có thực hiện verification theo plan không, JSA có được rà soát trước việc trọng yếu không. Monitoring **không** kiểm tra lại từng mối hàn, từng giàn giáo mà EPC đã verification xong. |
| 9.6 | L2 | `Đã hoàn thành` → `Có finding` | B/A4/A6 (R) | Phát hiện quy trình xác minh của nhà thầu không được tuân thủ, hoặc phát hiện trực tiếp không phù hợp | Ghi vào sổ NCR (§3.3) | Finding lớp 2 → NCR hệ thống (§3.3). Không "nhắc miệng rồi bỏ". |
| 9.7 | L3 | (kế hoạch) → `Đã lên kế hoạch` | A6 (R — lập kế hoạch audit) + A1 (A — phê duyệt) | Audit độc lập hằng năm (ASSUMPTION, tài liệu nền nhóm 12); soát xét HSSE doanh nghiệp của nhà thầu mỗi 6 tháng theo ISO (0004 §12 — VERIFIED); soát xét HSE của nhà thầu nửa năm một lần — kiểm toán nội bộ HSE-MS (0001 §12.1 — VERIFIED); soát xét quản lý hằng năm (0004 §13 — VERIFIED) | Kế hoạch audit: phạm vi, tiêu chí, đội audit, lịch | **Chống tự audit (v4-review §2.4 — bắt buộc):** (a) audit độc lập hằng năm (thuê ngoài) bao phủ toàn bộ HSE-MS **kể cả quy trình do A6 xây**; (b) cross-audit theo quý: A3 audit quy trình PTW (hệ thống do A6 sở hữu, A4 vận hành), A6 audit quy trình giám sát hiện trường (do A2 sở hữu); (c) mọi thay đổi hệ thống do A6 đề xuất phải qua A1 phê duyệt trước khi ban hành. |
| 9.8 | L3 | `Đã lên kế hoạch` → `Đang thực hiện` → `Đã hoàn thành` | TVĐL (R — audit độc lập) / A6 + A3 (R — cross-audit) | Theo kế hoạch audit | Báo cáo audit (finding, bằng chứng, mức độ) | Quy trình kiểm tra/audit chi tiết S-000-1654-0002V **không có trong 59 tài liệu** (khoảng trống). Thiết kế này không bịa nội dung 0002V; audit chạy theo kế hoạch audit của A6 + tiêu chí IOGP 423 §6.2 cho tới khi 0002V có bản chính thức (Q5). |
| 9.9 | L3 | `Đã hoàn thành` → `Có finding` → `Đã đóng` | TVĐL/A6 (R — ghi finding) → EPC (R — khắc phục) → A6 (R — xác minh đóng) | Finding đã ghi | Finding → NCR (§3.3) hoặc CAPA (§3.3, chuyển 3.8) tùy mức; đóng theo §3.3 | Audit finding không đóng bằng biên bản họp; phải đóng bằng NCR/CAPA có xác minh. |

**KPI bảo đảm (PROPOSED, học IOGP 423 — không chỉ KPI tai nạn):** % verification checks hoàn thành theo kế hoạch xác minh; % monitoring mẫu đã thực hiện theo kế hoạch; % audit finding đã đóng đúng hạn. KPI tai nạn (lagging) giữ nguyên: TRIR/LTIR theo công thức OSHA (0001 §12.2 — VERIFIED); mục tiêu 0 tử vong, TRIR <0,18/200.000 giờ (0001 §1.2 — mục tiêu trong quy trình, **không có chuẩn ngành đối chiếu** — PROPOSED theo v4-review).

**25 hạng mục hồ sơ** theo 0001 §12.8 (đào tạo, kiểm tra gồm thẻ an toàn, kiểm tra/bảo trì thiết bị, audit, nhật ký nhà máy, nhật ký điện, biên bản họp HSSE, điều tra sự cố, hồ sơ PTW, method statement, vệ sinh/chất thải, ID cá nhân, sổ đăng ký giấy phép lao động/vận hành, vật liệu nguy hiểm, sơ cứu, y tế, báo cáo HSE tháng, nhật ký tuần tra hằng ngày, kiểm soát cổng, tuần tra an ninh, khiếu nại, biên bản chất thải, thiết bị chữa cháy, kiểm tra/bảo trì xe) — là danh mục bằng chứng mà monitoring/audit đối chiếu, không phải checklist riêng của workflow này.

### 3.10. (k) Luồng PTW phía chủ đầu tư — kiểm chứng hệ thống, lấy mẫu, SIMOPS, interface

**Mục đích:** chủ đầu tư kiểm chứng **hệ thống** cấp phép vận hành đúng, điều phối **giao diện** giữa các nhà thầu, và chủ trì SIMOPS hằng ngày — **không cấp giấy phép thường quy thay EPC**.

**⚠️ Khoảng trống:** quy trình PTW chi tiết S-000-1654-0200V **không có trong 59 tài liệu** (nghiên cứu §1.3, §5.1 — mức nghiêm trọng cao nhất). Thiết kế này chỉ định nghĩa luồng **kiểm chứng** phía chủ đầu tư + các trường tối thiểu; nội dung 0200V phải có bản chính thức trước khi xây module PTW đầy đủ (Q5).

**Thực thể:** `PTW` (bản ghi kiểm chứng — EPC cấp, CĐT ghi nhận + kiểm chứng) / `SIMOPSMeeting` (họp SIMOPS hằng ngày) / `InterfaceItem` (sổ đăng ký giao diện — PROPOSED, khoảng trống G8).

**Trạng thái PTW (kiểm chứng):** `Dự thảo` / `Đã cấp` / `Đang thực hiện` / `Quá hạn` / `Đóng` / `Vi phạm`.

**Công việc cần PTW (VERIFIED — 0250 §17; 0001 §9):** vào không gian hạn chế, điện tạm, đào sâu >1,5 m, chụp X-quang, dụng cụ dùng thuốc nổ, nghiên cứu nâng hạ, công việc biển, lặn, tháo tay vịn/lưới sàn, thử khí/thử thủy tĩnh, nâng tandem; hàn nóng, công việc lạnh trong khu vực chỉ định, đào sâu/rãnh, thử áp, cần trục di động/xe vào, các công việc khác do nhà thầu quy định. Trong khu vực nhà máy đang vận hành, giấy phép do Chủ đầu tư cấp (0250 §17 — VERIFIED; đây là ngoại lệ duy nhất mà CĐT cấp trực tiếp, áp dụng cho khu vực vận hành, không phải công trường thi công).

| # | Từ → Sang | Actor | Điều kiện vào | Bằng chứng bắt buộc | Điều kiện ra / ghi chú |
|---|---|---|---|---|---|
| 10.1 | (EPC cấp) → `Đã cấp` (ghi nhận) | PTW Coordinator EPC (R — cấp theo hệ thống đã phê duyệt); A4 (R — ghi nhận) | JSA/SWMS đã phê duyệt (§3.7, B7); giám sát NTP được EPC ủy quyền để yêu cầu/ký giấy phép (0250 §17) | Giấy phép: công việc, mối nguy, biện pháp phòng ngừa, người được ủy quyền, giới hạn khu vực/thiết bị, yêu cầu LOTO (0001 §11.1 — VERIFIED, cho tiền chạy thử/chạy thử; áp dụng tương tự cho thi công) | A4 **không ký giấy phép thường quy thay EPC** (v4-review §2.4). Nếu A4 phải ký từng giấy phép, tải vượt 60 giờ/tuần — thiết kế sai. |
| 10.2 | `Đã cấp` → `Đang thực hiện` | EPC (R) | Công việc bắt đầu; START đã họp (0100 §7 B8) | Biên bản START | — |
| 10.3 | `Đang thực hiện` → (kiểm chứng lấy mẫu) | A4 (R — lấy mẫu giấy phép, chứng chỉ cô lập, bàn giao khu vực); B1/B2/B3 (R — chứng kiến tại khu vực) | Theo kế hoạch lấy mẫu của A4 (theo rủi ro, không dàn đều) | Biên bản kiểm chứng lấy mẫu (giấy phép nào, kiểm tra gì, kết quả) | Kiểm chứng gồm: lấy mẫu giấy phép (5 giờ/tuần — v4-review §2.3), kiểm chứng cô lập năng lượng LOTO lấy mẫu (3 giờ/tuần), kiểm chứng bàn giao khu vực (2 giờ/tuần). Phát hiện không phù hợp → NCR (§3.3) hoặc `Vi phạm` (10.6). |
| 10.4 | `Đang thực hiện` → `Quá hạn` | Hệ thống (tự động) | Quá thời hạn giấy phép | — | % giấy phép quá hạn là chỉ số hiệu quả hệ thống cấp phép (v4-review nhóm 3.7 — PROPOSED). Quá hạn > ngưỡng `THRESHOLD_PTW_OVERDUE_ALERT` (10% trong 2 tuần liên tiếp — PROPOSED) → A4/A6 rà soát hệ thống PTW; nếu do thiếu người → tăng ca A4 hoặc tư vấn CoW (v4-review §10.2). |
| 10.5 | `Đang thực hiện` / `Quá hạn` → `Đóng` | EPC (R — đóng theo hệ thống) + A4 (R — ghi nhận đóng) | Công việc hoàn thành; khu vực đã bàn giao lại; LOTO đã gỡ đúng quy trình | Biên bản đóng giấy phép + bàn giao khu vực | Giấy phép đóng mà không có bàn giao khu vực = chưa đóng (đặc biệt ở giai đoạn chạy thử — xem 10.8). |
| 10.6 | Bất kỳ trạng thái mở nào → `Vi phạm` | A4 (R) / B-khu vực (R) | Vi phạm PTW: làm việc không giấy phép, giấy phép sai phạm vi, LOTO không đúng, vào khu vực hạn chế không phép (một trong 23 lỗi nghiêm trọng — 0230 Phụ lục 1) | Biên bản vi phạm + bằng chứng | `Vi phạm` → Stop Work (§3.4) + NCR (§3.3) + kỷ luật hành vi (0230) tùy trường hợp. Vi phạm PTW là chỉ số hiệu quả hệ thống (v4-review 3.7). |
| 10.7 | (hằng ngày) → Họp SIMOPS | A4 (R — chủ trì + chuẩn bị, 5 × 1,5 giờ/tuần — v4-review §2.3); B1/B2/B3 + EPC (R — tham gia) | Mỗi ngày làm việc, trước khi bắt đầu | Biên bản SIMOPS: công việc trong ngày, xung đột, người chứng kiến, quyết định dời việc | **Quy tắc SIMOPS (v4-review §2.3, §3.2):** không cho 2 công việc trọng yếu cùng giờ nếu không đủ người chứng kiến của chủ đầu tư — kiểm soát bằng lịch, không bằng thêm người. Mỗi công việc trọng yếu phải có tên người chứng kiến của CĐT ghi trong giấy phép — nếu không bố trí được người chứng kiến thì **dời lịch công việc**, không làm "mù". |
| 10.8 | (chuyển giao) → Bàn giao khu vực / custody transfer | A4 (R — điều phối) + B-khu vực (R — chứng kiến) | Thi công → chạy thử (0001 §11.2 — VERIFIED): phạm vi trên P&ID, khu vực đánh dấu biển/rào chắn, chỉ người được đào tạo có thẻ "COMMISSIONING" được vào; họp điều phối hằng tuần + toolbox hằng ngày | Biên bản bàn giao khu vực (phạm vi, P&ID, biển/rào, danh sách người được vào) | **Không làm việc trong tiền chạy thử/chạy thử nếu không có giấy phép được ủy quyền** (0001 §11.1 — VERIFIED). Hệ thống PTW chạy thử nghiêm ngặt; nhóm chung (giám sát thi công, giám sát chạy thử, giám sát HSSE) soát đơn; kiểm tra chung trước làm việc (vị trí van, tấm mù cách ly có thẻ). |
| 10.9 | (mới) → `InterfaceItem` (mở) | A4 (R — quản lý interface register) | Xung đột khu vực / cô lập năng lượng / bàn giao khu vực phát sinh giữa 2+ nhà thầu | Mô tả xung đột + các bên liên quan + khu vực | Interface register là sổ đăng ký **mới (PROPOSED, khoảng trống G8)** — chưa có trong 59 tài liệu. Mỗi InterfaceItem có: người chịu trách nhiệm, hạn xử lý, trạng thái (Mở / Đang xử lý / Đã đóng — dùng chung từ vựng NCR cho nhất quán). |
| 10.10 | `InterfaceItem` (mở) → Đã đóng | A4 (R) | Xung đột đã xử lý + các bên đã xác nhận | Biên bản xử lý + xác nhận các bên | InterfaceItem quá hạn → leo thang A2 → A1 tại họp SIMOPS. |

**Ranh giới bắt buộc (ghi vào mô tả công việc A4 — v4-review §2.3):** A4 kiểm chứng **hệ thống** và điều phối **giao diện** — không ký giấy phép thường quy thay EPC. Giấy phép thường quy do PTW Coordinator của từng EPC cấp theo hệ thống đã được chủ đầu tư phê duyệt; A4 lấy mẫu kiểm chứng + xử lý giấy phép rủi ro cao + chủ trì SIMOPS. **Phụ thuộc Mode 2:** nhu cầu A4 tỉ lệ với số lượng EPC độc lập và độ phức tạp giao diện.

**Chỉ số hiệu quả hệ thống cấp phép (v4-review nhóm 3.7 — PROPOSED):** % giấy phép quá hạn; số vi phạm PTW; thời gian chờ cấp phép. A4 báo cáo chỉ số tuần (2 giờ/tuần — v4-review §2.3).

---

## 4. Quy tắc vận hành chung (cross-cutting)

### 4.1. Audit trail — không ai được sửa/xóa

- Mọi chuyển trạng thái, mọi quyết định phê duyệt/từ chối, mọi lần bấm "cho phép làm việc" / "gỡ dừng" / "đóng NCR" đều sinh `AuditTrailEntry` (ai, lúc nào, từ → sang, lý do, bằng chứng đính kèm).
- `AuditTrailEntry`: **không ai được sửa/xóa, kể cả A1** (xem file 07 §2.2). Sai thì ghi bút toán điều chỉnh mới, không sửa dòng cũ.
- Mọi bản ghi đều có: người tạo, ngày tạo, người sửa cuối, ngày sửa cuối, phiên bản. Phiên bản cũ của SWMS/HSE Plan/NCR không bị xóa khi có phiên bản mới.

### 4.2. Thông báo & họp — workflow không sống ngoài họp

| Nhịp | Nội dung workflow | Ai chủ trì |
|---|---|---|
| Mỗi sáng | START tại tổ đội (EPC) + họp SIMOPS (A4) — §3.10 | EPC (START); A4 (SIMOPS) |
| Hằng ngày | PTW kiểm chứng lấy mẫu, tuần tra, báo cáo ngày của trưởng khu vực | A4 + B1/B2/B3 |
| Hằng tuần | Họp HSSE tuần (CĐT + EPC + NTP); rà soát NCR quá hạn, Stop Work đang mở, HSEIP quá hạn | A1 chủ trì; A2 chuẩn bị |
| Hằng tháng | Họp quản lý HSSE tháng; báo cáo HSSE tháng; rà soát thẻ điểm; audit EPC (theo monitoring plan) | A1 chủ trì; A6 chuẩn bị |
| Hằng quý | Rà soát thẻ điểm (§3.6); cross-audit (§3.9); diễn tập ứng phó khẩn cấp | A6 / A2 |
| Hằng năm | Audit độc lập (§3.9); soát xét quản lý (0004 §13) | A6 + TVĐL |

### 4.3. Ma trận liên kết giữa các workflow (để các nhóm khác không làm trùng)

| Sự kiện | Sinh hồ sơ ở workflow | Đóng riêng |
|---|---|---|
| Phát hiện không phù hợp hệ thống | NCR (§3.3) | A6 đóng NCR thông thường; A1 phê duyệt đóng NCR Major (`NCR_CLOSER` — Q3) |
| Vi phạm hành vi cá nhân | Kỷ luật 0230 (luồng riêng) | EPC + Phòng Hành chính EPC |
| Sự cố / suýt xảy ra | Incident (§3.8) | A2/A1 đóng sự cố khi CAPA đóng |
| Thay đổi phạm vi/nhân sự/thiết bị | MoC (§3.5) | A1 phê duyệt; EPC thực hiện |
| NCR Major lặp lại / không đóng | Tạm đình chỉ hợp đồng / Do Not Use (§3.6) | A1 quyết dừng phạm vi (an toàn); cấp có thẩm quyền hợp đồng / GĐDA quyết đình chỉ hợp đồng / Do Not Use (Q3, Q13) |
| Vi phạm PTW | `Vi phạm` (§3.10) + NCR + kỷ luật | Đóng riêng từng hồ sơ |

> **Chú thích đánh số:** nhiệm vụ giao đánh số workflow (a)–(k) theo thứ tự: (a) §3.1 Tiền kiểm · (b) §3.2 Stage-Gate · (c) §3.3 NCR/CAPA · (d) §3.4 Stop Work · (e) §3.5 MoC · (f)+(g) §3.6 Đánh giá cuối & Do Not Use · (h) §3.7 SWMS · (i) §3.8 Sự cố · (j) §3.9 Kiểm tra/audit 3 lớp · (k) §3.10 PTW. Mọi tham chiếu trong file này dùng số mục 3.x để tránh nhầm.

### 4.4. Những gì file này CHƯA quyết (điểm mở thật — cập nhật V1.1)

Q1/Q2/Q3/Q5/Q6/Q11/Q12 đã chốt ở V1.1 (xem §1.3) và không còn trong danh sách này. Chỉ còn các điểm owner chưa quyết hoặc chưa có trong 32 quyết định V1.1:

1. `MOC_GDDA_THRESHOLD` — ngưỡng MoC vượt thẩm quyền A1 thì GĐDA đồng phê duyệt (PROPOSED, file 06 §3.5; **không nằm trong 32 quyết định OWNER DECISION V1.1**).
2. Band milestones K-3 + các ngưỡng K-1..K-9 trong file 09 §8 (scorecard) — chờ quyết.
3. Mọi tham số PROPOSED trong §1.1 (timeout NCR/CAPA, hiệu lực tiền kiểm, hạn HSEIP, v.v.) — giá trị mặc định chỉ là đề xuất, chưa phê duyệt.
4. SLA vận hành thật (Q-KT1 — PENDING PROJECT APPROVAL; mục tiêu demo RPO ≤24h / RTO ≤4h / 99% đã chốt); mốc sự cố 5d/20d/60d theo NSRP-0120 (Q12 — TO BE CONFIRMED trước vận hành).
5. Ngưỡng sẵn sàng ERW (Emergency Readiness Workspace — file 08 màn hình 15): không có quyết định owner nào đặt ngưỡng này — vẫn mở.
6. Mẫu 423-01 (10 yếu tố IOGP 510) CHƯA đối chiếu bản chính thức — bộ tiêu chí tiền kiểm chi tiết vẫn cần đối chiếu trước khi dùng làm căn cứ chấm.

### 4.5. Nguồn trích dẫn chính (để đối chiếu)

- IOGP 423 v3.00 (04/2017) — 8 giai đoạn; Mode 1/2/3 §2.3; verification/monitoring/audit §6.2; pre-mobilisation audit §4.2; readiness review §4.6/§5.2; MoC GĐ6; final evaluation GĐ8.
- NSRP-0250 (toàn văn) — HSSE Plan 30 ngày §8.7; SWMS ≥7 ngày §8.3; thẻ ID 7 ngày §8.2; lịch nhân lực ≥2 tháng §6; tỉ lệ 1:50/1:200/1:10/1:50 §5.6; năng lực HSE Phụ lục 2; bảo hiểm §5.8; PTW §17; không phát sinh chi phí khi dừng việc §5.4; readiness-for-start §5.5.
- NSRP-0100 §7 — luồng JSA/SWMS 8 bước; §6.1–§6.2 Method Statement / SWMS là phụ lục PTW.
- NSRP-0120 §6 — sự cố 4h/5d/20d/60d; RCA cho sự cố lớn.
- NSRP-0230 — thang kỷ luật 4 bậc §6; quy tắc 3 lần §7; 23 lỗi nghiêm trọng Phụ lục 1.
- NSRP-0001 §9, §11, §12 — PTW; tiền chạy thử/chạy thử; kiểm tra/audit; TRIR/LTIR §12.2; 25 hạng mục hồ sơ §12.8.
- NSRP-0004 §6, §7, §12, §13 — họp; SWMS (IPMT phê duyệt); audit; soát xét quản lý.
- NSRP-0210 — induction; ma trận đào tạo §6.1.
- NSRP-0975 §6.3–§6.5 — sơ tuyển duy nhất (nhà cung cấp địa phương, không có tiêu chí HSE).
- v4-review — RACI §6; Backup Matrix §7.1; phân cấp sự cố §3.3; lịch trực luân phiên §3.3; chống tự audit §2.4; ngưỡng kích hoạt §10.2.
- dau-viec-hse-thi-cong.md — 12 nhóm đầu việc; nhịp vận hành.

---

*Hết file 06. File đi kèm: `07-raci-role-permission-matrix.md` (RACI + Role Permission Matrix + Backup Matrix).*

## Ghi chú phiên bản V1.1 — wave 2 (Worker G, 11/12/2026, hợp nhất theo OWNER DECISION V1.1)

- **§0.4:** vòng đời chuyển sang cấp hợp đồng (`Contract.lifecycle_state`); CC 6 trạng thái (file 09 §3.5); scorecard 4 đầu ra (file 09 §3.3); không còn từ vựng 3 trạng thái CC hay thang hạng duy nhất.
- **§1.3:** bảng quyết định viết lại theo giá trị V1.1 đã chốt (Q1/Q2/Q3/Q5/Q6/Q11/Q12); **§2:** Stage-Gate G0–G7 theo vòng đời hợp đồng (kèm ánh xạ IOGP GĐ1–GĐ8); **§3.2:** G3 qua `GateAssessment`/`GateItem` (R1–R14), `GATE_APPROVER` = P-A sửa đổi, thêm hết hiệu lực/tái đánh giá/hạn chế phạm vi/đình chỉ; **§3.2.1 (mới):** điều kiện bắt đầu từng công việc G4 (7 điều kiện khóa cứng).
- **§3.1:** Q-KT7 (tiền kiểm hết hạn chặn thầu mới/huy động mới, không đình chỉ thi công); **§3.3:** `NCR_CLOSER` = `A6_thuong_A1_Major`; **§3.6.2:** Do Not Use/ngoại lệ do cấp có thẩm quyền hợp đồng / GĐDA quyết, đình chỉ là trạng thái hợp đồng; **§3.7:** `SWMS_APPROVER` = `EPC_Mode2` (P-1/P-2/P-3 đã thay thế); **§3.8:** mốc sự cố theo Q12; **§4.4:** chỉ còn điểm mở thật.
- **M9 đã xử lý:** ngôn ngữ vòng đời/đình chỉ cấp pháp nhân đã xóa khỏi file này. **Backend:** quy tắc phê duyệt kiểm soát ở backend (§0.2 nguyên tắc 7), không chỉ UI.
- Mọi giá trị trên lấy từ `owner-decision-v1.1-source.md` + `decision-register.md`; không bịa giá trị; không tuyên bố APPROVED/PRODUCTION READY.
