# 07 — RACI & ROLE PERMISSION MATRIX — CONTRACTOR COMMAND CENTER
## Dự án LNG Nghi Sơn — phía chủ đầu tư (IOGP 423 Mode 2 mặc định)

| | |
|---|---|
| **Trạng thái** | **THIẾT KẾ — DRAFT, chờ anh duyệt.** Chỉ là tài liệu thiết kế. Không phải quyết định nhân sự, không phải cấu hình phân quyền đã áp dụng. |
| **Ngày** | 11/12/2026 |
| **Nhóm** | Quy trình & Phân quyền |
| **Nguồn chân lý** | `quan-ly-nha-thau-nghien-cuu.md` (11/12/2026) · `dau-viec-hse-thi-cong.md` (10/12/2026) · `v4-review.md` §6 (RACI dòng 385–454), §7 (Backup Matrix & Stress Test dòng 454–500), §3.3 (sửa quá tải A2 dòng 280–304) · `org-12-proposal.md` |
| **File đi kèm** | `06-workflow-state-machine.md` — workflow/state machine; mọi actor và chuyển đổi trong file 06 phải khớp RACI và phân quyền trong file này. Khi mâu thuẫn, **file này là chuẩn về quyền, file 06 là chuẩn về trình tự**. |
| **Mô hình** | IOGP 423 Mode 2 mặc định (chủ đầu tư assurance, EPC execution). Mode từng gói thầu quyết bằng văn bản (Q1 còn mở). |
| **Quy mô** | **GIẢ ĐỊNH:** 45 nhà thầu, 3.000 lao động, 5 khu vực (Z1–Z5), 12 nhân sự Ban HSSE. |

---

## Ghi chú phiên bản V1.1 — 11/12/2026

**Thay đổi V1.1 (Worker C — Authority Matrix + Bảo mật, theo verdict Independent Design Review, commit e29e4167):**

- Thêm **§0.4 Bảng thẩm quyền chuẩn — nguồn duy nhất** cho mọi quyết định thẩm quyền (P0-06); mọi nơi tiêu thụ (workflow, API, RACI, UI, test) tham chiếu tới §0.4, không định nghĩa riêng.
- Xử lý **3 mâu thuẫn RTM §5 (C-01/C-02/C-03)** trong §0.4.3; riêng C-03 giữ dạng tham số `SWMS_APPROVER` với 3 lựa chọn, không tự chọn phe.
- Thêm **§7 Thiết kế bảo mật vận hành — phía phân quyền** (P0-07).
- Các điểm chờ giá trị owner (Q3/Q11) giữ dạng tham số (`GATE_APPROVER`, `NCR_CLOSER`, `DNU_EXCEPTION_GDDA`, `SWMS_APPROVER`) — ghi cờ chờ giá trị owner, không tự chọn. **Cập nhật wave 2 (Worker G, 11/12/2026): OWNER DECISION V1.1 đã chốt Q3 (P-A sửa đổi) và Q11 (EPC phê duyệt SWMS ở Mode 2) — các tham số dưới đây ghi giá trị đã chốt; chỉ `MOC_GDDA_THRESHOLD` vẫn PROPOSED, chưa có giá trị owner.**
- Không đổi nguyên tắc EPC execution / Owner assurance; không mở rộng chức năng ngoài phạm vi review.
- Các cơ chế bảo mật trong V1.1 là thiết kế cho MVP vận hành thử bằng dữ liệu GIẢ ĐỊNH; áp dụng chính thức cho dữ liệu thật cần quyết định phê duyệt riêng của dự án.

**Thay đổi wave 2 (Worker G — 11/12/2026, hợp nhất V1.1 theo OWNER DECISION V1.1):**

- §0.4.1 ghi giá trị đã chốt: `GATE_APPROVER` = P-A sửa đổi (Q3), `NCR_CLOSER` = `A6_thuong_A1_Major` (Q3), `SWMS_APPROVER` = `EPC_Mode2` (Q11); tham số boolean `DNU_EXCEPTION_GDDA` đã thay thế (Q3: Do Not Use/ngoại lệ do cấp có thẩm quyền hợp đồng / GĐDA quyết; A6 đánh giá, A1 cho ý kiến HSE); chỉ `MOC_GDDA_THRESHOLD` vẫn PROPOSED (không nằm trong 32 quyết định owner).
- §0.4.3 C-01/C-02/C-03 ghi kết quả chốt + hệ quả cho ca test file 11 (TC-4.2 nay khớp cho NCR thông thường; TC-7.2 phải viết lại).
- Dòng RACI 4.2 (A SWMS → EPC), 6.19 (A NCR → A6, A1 giữ A cho Major), 8.5 (A ngoại lệ Do Not Use → GĐDA) + ghi chú §2.2 tương ứng đã cập nhật; dòng 1.2/2.1 bỏ "còn mở" (Q1/Q2 đã chốt).
- §7 mục 10: RPO/RTO/khả dụng ghi theo Q-KT1 (mục tiêu demo đã chốt; SLA vận hành thật PENDING PROJECT APPROVAL).

---

## 0. Quy ước đọc

### 0.1. RACI

| Ký hiệu | Nghĩa |
|---|---|
| **R** = Responsible | Người trực tiếp thực hiện công việc. Một đầu việc có thể có nhiều R. |
| **A** = Accountable | Người chịu trách nhiệm cuối cùng, phê duyệt / quyết định. **Mỗi đầu việc đúng 1 A duy nhất.** Không có đầu việc nào 0 A hay 2 A. |
| **C** = Consulted | Được tham vấn trước khi quyết; ý kiến phải được ghi nhận (không nhất thiết phải theo). |
| **I** = Informed | Được thông báo sau khi quyết / sau khi xong. |
| **–** | Không liên quan tới đầu việc này. |

**Nguyên tắc Mode 2 (kế thừa v4-review §6):** chủ đầu tư giữ **A** ở mọi đầu việc assurance (phê duyệt hệ thống, kiểm chứng, audit); EPC giữ **R** ở thi hành (cấp phép thường quy, thi công, tự xác minh). Không đảo ngược hai vai này. Tư vấn giám sát / tư vấn độc lập chỉ là **C** (hoặc R cho việc audit độc lập / điều tra cấp 3) — không phải người chịu trách nhiệm thay chủ đầu tư. HR giữ **A** ở cộng đồng / lao động — Ban HSE chỉ **C** / giám sát, không làm thay.

### 0.2. Cột RACI — vai trò

| Mã | Vai trò | Tuyến báo cáo / ghi chú |
|---|---|---|
| A1 | Trưởng ban HSSE | Báo cáo GĐDA. Quyền dừng việc cao nhất. |
| A2 | Phó Trưởng ban HSSE | Chỉ sau A1. B1 là Phó ban thay thế được chỉ định bằng văn bản. |
| A3 | An toàn quy trình | HAZOP/QRA/SIL, PSSR, MoC kỹ thuật. |
| A4 | Control of Work & Interface Coordinator | Kiểm chứng hệ thống PTW + điều phối giao diện/SIMOPS. **Không ký giấy phép thường quy thay EPC.** |
| A6 | System & Assurance Lead | Tiền kiểm, audit, thẻ điểm, phân tích nguyên nhân hệ thống. Không tự audit quy trình do chính mình xây. |
| A7 | Môi trường | Tuân thủ ĐTM / Giấy phép môi trường. |
| A8 | SKNN & Ứng cứu | Y tế, ứng cứu, khu lưu trú Z5 (mảng y tế/vệ sinh, phối hợp HR). |
| A9 | Đào tạo & Năng lực | Ma trận đào tạo, kiểm chứng năng lực/chứng chỉ (lấy mẫu). |
| A10 | Hồ sơ & Dữ liệu | Quản trị dữ liệu, MDR, dashboard. **KHÔNG phê duyệt nội dung chuyên môn.** |
| B1 | Trưởng khu LNG — Z2 (+ Z4 Bắc theo địa bàn) | Hiện trường. |
| B2 | Trưởng khu nhà máy điện — Z3 (+ Z4 Nam theo địa bàn) | Hiện trường. |
| B3 | Trưởng khu biển — Z1 chuyên trách (+ Z4 khi biển nghỉ đợt) | Hiện trường. |
| SEC | Security Coordinator | Ngoài biên chế 12 người, BQLDA bố trí, báo cáo trực tiếp A1 (V4-A). |
| GĐDA | Giám đốc Dự án | Quyết định cấp dự án. |
| IPMT | IPMT / BQLDA (gồm DCC, HR) | Đầu mối CĐT–nhà thầu (0980); DCC hỗ trợ hồ sơ; HR giữ lao động/cộng đồng/kỷ luật lao động. Trong RACI này cột ghi là **IPMT** (gồm DCC/HR theo từng dòng — xem ghi chú từng dòng). |
| EPC | EPC / nhà thầu chính | Execution + tự verification. |
| NTP | Nhà thầu phụ (của EPC) | Thi hành theo phạm vi thầu phụ. |

**Khu vực:** Z1 Cảng & công trình biển · Z2 Kho chứa & tái hóa khí LNG · Z3 Khối nhà máy điện · Z4 Hạ tầng / bãi tập kết / văn phòng · Z5 Khu lưu trú & cộng đồng.

**Lưu ý về cột B1/B2/B3:** trong RACI, "B" nghĩa là trưởng khu vực của khu vực liên quan; khi một đầu việc do cả ba trưởng khu cùng làm, ghi R ở cả ba cột. Khi chỉ một khu liên quan, R ở đúng cột khu đó — các dòng dưới đây ghi theo nguyên tắc này.

### 0.3. Phân loại khẳng định

**VERIFIED / ASSUMPTION / PROPOSED / TO BE CONFIRMED** — như file 06 §0.1. Mọi quyết định RACI nào là đề xuất chờ Q3 đều ghi rõ **(ĐỀ XUẤT — chờ Q3)** ngay trong dòng, không trình bày như đã quyết.

### 0.4. Bảng thẩm quyền chuẩn — nguồn duy nhất (P0-06, V1.1 — 11/12/2026)

**Quy tắc nguồn duy nhất.** Bảng này là **nơi duy nhất** trong toàn bộ hồ sơ thiết kế định nghĩa *ai được quyết cái gì* đối với các quyết định có thẩm quyền dưới đây. Mọi nơi khác chỉ **tham chiếu** tới bảng này bằng tên tham số — không định nghĩa lại actor, không ghi actor khác, không suy ra actor từ vai trò chung chung. Nếu một file khác ghi actor khác với bảng này cho cùng một quyết định thì **bảng này thắng**, và file kia phải được sửa cho khớp.

#### 0.4.1. Bảng tham số thẩm quyền

| Tham số | Quyết định | Các giá trị cho phép | Giá trị trình bày mặc định trong hồ sơ (chưa phải quyết định) | Chờ |
|---|---|---|---|---|
| `GATE_APPROVER` | Ai bấm "cho phép làm việc" (readiness approval, stage-gate G3) | `A2_thuong_A1_codieu_kien` (P-A sửa đổi) | **ĐÃ CHỐT — P-A sửa đổi (Q3):** A2 cho phép làm việc thông thường; A1 cho phép khi "Đạt có điều kiện" và chỉ cho các mục không trọng yếu, khắc phục được sau | **ĐÃ CHỐT — DESIGN ACCEPTED (Q3, OWNER DECISION V1.1)** |
| `NCR_CLOSER` | Ai đóng NCR hệ thống | `A6_thuong_A1_Major` | **ĐÃ CHỐT — `A6_thuong_A1_Major` (Q3):** A6 đóng NCR thông thường sau khi xác minh độc lập; NCR Major: A6 rà soát + chuyên gia/trưởng khu vực xác minh, A1 hoặc người được ủy quyền phê duyệt đóng | **ĐÃ CHỐT — DESIGN ACCEPTED (Q3, OWNER DECISION V1.1)** |
| `DNU_EXCEPTION_GDDA` | Ngoại lệ Do Not Use có cần GĐDA đồng phê duyệt không | `true` / `false` | **ĐÃ THAY THẾ (Q3):** tham số boolean này không còn dùng — Do Not Use và ngoại lệ do **cấp có thẩm quyền hợp đồng / GĐDA quyết**; A6 đánh giá, A1 cho ý kiến HSE (xem §0.4.3 C-02). Giữ hàng này chỉ để truy vết lịch sử tham số. | **ĐÃ CHỐT — DESIGN ACCEPTED (Q3, OWNER DECISION V1.1)** |
| `SWMS_APPROVER` | Đầu mối phê duyệt SWMS cuối cùng | `EPC_Mode2` | **ĐÃ CHỐT — `EPC_Mode2` (Q11):** ở Mode 2 EPC phê duyệt SWMS của mình; CĐT kiểm tra tuân thủ hợp đồng + tính đầy đủ của kiểm soát trọng yếu; công việc đặc biệt có thể yêu cầu Owner hold point / HSE concurrence. Các phương án P-1/P-2/P-3 cũ đã thay thế. | **ĐÃ CHỐT — DESIGN ACCEPTED (Q11, OWNER DECISION V1.1)** |
| `MOC_GDDA_THRESHOLD` | Ngưỡng MoC vượt thẩm quyền A1 thì GĐDA đồng phê duyệt | Ngưỡng phạm vi/chi phí — xem file 06 §3.5 | PROPOSED, chưa có giá trị — **không nằm trong 32 quyết định OWNER DECISION V1.1** | **CHƯA CHỐT — PROPOSED (điểm mở thật, xem file 06 §4.4)** |

**Quy tắc dùng tham số:**

- Đổi giá trị tham số = đổi một chỗ duy nhất ở bảng này (kèm ghi AuditTrailEntry + cập nhật Requirement Register); workflow / API / RACI / UI / test đọc tham số hiện hành, không sửa code workflow hay sửa từng dòng RACI.
- Mọi quyết định phê duyệt đã thực hiện khi tham số còn ở trạng thái chờ phải ghi rõ giá trị tham số đã áp dụng tại thời điểm đó (để truy vết).
- "Giá trị đã chốt" là quyết định owner (DESIGN ACCEPTED) và được dùng làm căn cứ chặn/phạt; chỉ tham số còn ở trạng thái PROPOSED (`MOC_GDDA_THRESHOLD`) mới hiển thị cờ TO BE CONFIRMED / "chờ owner quyết" kèm tên tham số cho tới khi chốt.

#### 0.4.2. Nơi tiêu thụ bảng thẩm quyền — ai phải tham chiếu tới §0.4

| Nơi tiêu thụ | Tham chiếu tới §0.4 bằng cách nào | Cấm |
|---|---|---|
| Workflow — file 06 | Mọi chuyển đổi cần phê duyệt ghi actor là tên tham số (chuyển 3.4 ghi theo `NCR_CLOSER`; §3.7 ghi `SWMS_APPROVER`; §3.6.2 ghi `DNU_EXCEPTION_GDDA`; §3.2 ghi `GATE_APPROVER`) | Không ghi actor cố định thay cho tham số khi tham số còn chờ |
| API / Rules Engine — file 04 §1 khối B, §3 | API kiểm tra quyền phê duyệt ở tầng server theo bảng này + tham số hiện hành trước khi cho chuyển trạng thái; từ chối khi actor không khớp tham số | Không kiểm tra quyền chỉ ở giao diện |
| RACI — file này §1, §2.2 | Dòng RACI 4.2 / 4.3 / 6.19 / 8.4 / 8.5 và hàng SWMS / NCR / MoC của ma trận quyền §2.2 ghi actor theo giá trị trình bày mặc định + chú thích tham chiếu §0.4 | Không thêm actor thứ hai vào dòng đã có tham số |
| UI / wireframe — file 08 | Màn hình phê duyệt hiển thị: người quyết hiện tại (theo tham số) + cờ "chờ owner quyết" khi tham số chưa chốt + tên tham số | Không hiển thị actor như đã quyết khi tham số còn chờ |
| Test — file 11 | Mỗi ca kiểm tra quyết định thẩm quyền (TC-4.2, TC-7.2, TC-2.1 / TC-2.2, TC-3.1) phải ghi rõ giá trị tham số mà ca đó chạy theo; ca nào chạy theo phương án chưa thống nhất thì ghi rõ và không được dùng làm ca nghiệm thu cho tới khi chốt | Không viết ca test ghi actor cố định mà không nêu tham số |

#### 0.4.3. Xử lý 3 mâu thuẫn RTM §5 (C-01 / C-02 / C-03)

- **C-01 — Ai đóng NCR hệ thống?** File 11 TC-4.2 bước 3 ghi "A6 quyết đóng" sau khi B2 xác minh — vênh với file 06 §3.3 chuyển 3.4 + file 07 dòng 6.19 (A4 đóng, ĐỀ XUẤT chờ Q3); file 09 §5 và BRS §7.6 ghi biến thể thứ ba (A6 đóng Major; A2/A4 đóng Minor/Observation). **Cách xử lý V1.1 (wave 2 — ĐÃ CHỐT theo Q3):** `NCR_CLOSER` = `A6_thuong_A1_Major` (A6 đóng NCR thông thường sau xác minh độc lập; NCR Major: A6 rà soát + chuyên gia/trưởng khu vực xác minh, A1 hoặc người được ủy quyền phê duyệt đóng). TC-4.2 (ghi "A6 quyết đóng" sau khi B2 xác minh) nay khớp với giá trị đã chốt cho NCR thông thường và được dùng làm ca nghiệm thu cho trường hợp đó; ca NCR Major phải viết lại theo quy tắc A1 phê duyệt đóng. Khi đổi tham số, chỉ đổi actor ở chuyển 3.4/3.5 và ca test, không đổi trạng thái hay bằng chứng. Quy tắc bất biến, không phụ thuộc phương án đã chọn: (i) người thực hiện khắc phục không được phê duyệt đóng NCR của chính mình; (ii) người phát hiện NCR không được đóng NCR đó một mình — cần người thứ hai xác minh; (iii) NCR Major phải có A6 rà soát phân cấp + A1 được thông báo trước khi đóng.
- **C-02 — Ngoại lệ Do Not Use có cần GĐDA đồng phê duyệt?** File 11 TC-7.2 ghi ngoại lệ "chỉ A1 + Giám đốc Dự án quyết" — vênh với file 06 §3.6.2 chuyển 6.9 + file 07 dòng 8.5 (GĐDA đồng phê duyệt chỉ khi tham số `DNU_EXCEPTION_GDDA` = true, mặc định chỉ A1 quyết). **Cách xử lý V1.1 (wave 2 — ĐÃ CHỐT theo Q3):** tham số boolean `DNU_EXCEPTION_GDDA` **đã thay thế** — Do Not Use và ngoại lệ do **cấp có thẩm quyền hợp đồng / GĐDA quyết**, sau khi tham vấn hợp đồng + pháp lý; A6 đánh giá, A1 cho ý kiến HSE. TC-7.2 (ghi ngoại lệ "chỉ A1 + Giám đốc Dự án quyết") phải viết lại theo giá trị đã chốt: người quyết là cấp có thẩm quyền hợp đồng / GĐDA, A1 cho ý kiến HSE — A1 không còn là người quyết duy nhất.
- **C-03 — Đầu mối phê duyệt SWMS (M2).** NSRP-0250 §8.3 nói Area Construction Manager; NSRP-0004 §7 nói IPMT phê duyệt. **Cách xử lý V1.1 (wave 2 — ĐÃ CHỐT theo Q11):** `SWMS_APPROVER` = `EPC_Mode2` — phương án mới thay thế P-1/P-2/P-3: ở Mode 2 EPC phê duyệt SWMS của mình; CĐT kiểm tra tuân thủ hợp đồng + tính đầy đủ của kiểm soát trọng yếu; công việc đặc biệt có thể yêu cầu Owner hold point / HSE concurrence. Dòng 4.2 và hàng SWMS trong §2.2 đã cập nhật theo giá trị đã chốt. Mọi quyết định phê duyệt SWMS đã thực hiện phải ghi rõ phương án đã dùng.

#### 0.4.4. Phân biệt 5 loại thẩm quyền (không trộn lẫn)

| # | Loại thẩm quyền | Là gì | Ai giữ (theo bảng này / RACI) | Không phải là |
|---|---|---|---|---|
| 1 | **Readiness approval** — phê duyệt sẵn sàng / cho phép làm việc | Quyết định stage-gate G3: nhà thầu đủ điều kiện bắt đầu làm việc | `GATE_APPROVER` (P-A: A2 thường, A1 khi "Đạt có điều kiện") — dòng 4.3 | Không phải phê duyệt kỹ thuật của SWMS / HSSE Plan; không phải cấp PTW |
| 2 | **PTW issuing authority** — thẩm quyền cấp giấy phép làm việc | Ký cấp giấy phép làm việc thường quy theo hệ thống PTW đã phê duyệt | **EPC** (execution) — EPC giữ CRU trên PTW của mình; A4 chỉ có quyền phê duyệt kiểm chứng (ghi nhận kiểm chứng, xử lý giấy phép rủi ro cao, ghi `Vi phạm`), **KHÔNG ký cấp thay EPC** — dòng 6.1, §2.2 hàng PTW | Không phải quyền kiểm chứng của CĐT; không phải quyền dừng việc |
| 3 | **Stop Work** — quyền dừng việc | Dừng công việc khi thấy nguy hiểm trực tiếp / mất kiểm soát | **Bất kỳ ai** cũng được ra lệnh dừng (R ở nhiều cột — dòng 6.13); A1 là A duy nhất quyết việc dừng có duy trì hay không; SEC chỉ dừng vì lý do an ninh (ủy quyền bằng văn bản từ A1) | Không phải chế tài hợp đồng; không phải Do Not Use; dừng việc không cần phê duyệt trước |
| 4 | **Restart authority** — thẩm quyền gỡ lệnh dừng / cho làm lại | Quyết định gỡ lệnh dừng việc và cho phép làm việc trở lại | Chỉ **A1**, hoặc **A2 được A1 ủy quyền bằng văn bản** cho từng đợt — dòng 6.14; EPC **KHÔNG** tự gỡ lệnh dừng của CĐT | Không phải readiness approval lần đầu; không phải EPC tự cho làm lại |
| 5 | **Contractual suspension** — đình chỉ / chế tài hợp đồng (Do Not Use) | Quyết định loại nhà thầu khỏi danh sách mời thầu / đình chỉ hợp đồng vì hiệu quả HSE | **Cấp có thẩm quyền hợp đồng / GĐDA** quyết (dòng 8.4, 8.5 — Q3); A6 đánh giá, A1 cho ý kiến HSE; tham số boolean `DNU_EXCEPTION_GDDA` đã thay thế | Không phải dừng việc an toàn (loại 3); không phải kỷ luật cá nhân (dòng 6.22 — quyết sa thải thuộc Giám đốc dự án của nhà thầu) |

**Nguyên tắc giữ nguyên:** EPC execution — EPC thi hành, cấp phép thường quy, tự verification; Owner assurance — CĐT giữ A ở phê duyệt hệ thống, kiểm chứng, audit, readiness và chế tài. Không đảo ngược hai vai này vì bất kỳ tham số nào ở §0.4.1: tham số chỉ chọn *người* trong nội bộ phía CĐT/BQLDA giữ một quyết định assurance, không chuyển quyết định assurance sang EPC.

---

---

## 1. RACI theo vòng đời nhà thầu (8 giai đoạn IOGP 423)

### 1.1. GĐ1 — Lập kế hoạch (GĐ0, trước khi mời thầu)

| # | Đầu việc | A1 | A2 | A3 | A4 | A6 | A7 | A8 | A9 | A10 | B1 | B2 | B3 | SEC | GĐDA | IPMT | EPC | NTP |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1.1 | HSE Specification cho gói thầu EPC | **A** | – | C | C | R | C | – | – | – | – | – | – | C | C | C | C | – |
| 1.2 | Quyết định Mode (1/2/3) từng gói thầu bằng văn bản — **ĐÃ CHỐT (Q1): Mode 2 mặc định cho EPC thi công; Mode 1 khi dưới HSE-MS của CĐT/vận hành; Mode 3 chỉ khi đủ điều kiện Mode 3; quyết định Mode riêng từng hợp đồng; nhiều Mode theo địa điểm/phạm vi trong cùng một hợp đồng** | **A** | C | C | C | R | – | – | – | – | – | – | – | C | C | C | I | – |
| 1.3 | Xây & duy trì HSE-MS của CĐT + 59 quy trình | **A** | C | C | C | R | C | C | C | R | I | I | I | C | I | C | I | – |
| 1.4 | Bridging document nối HSE-MS EPC với HSE-MS CĐT (mỗi EPC 1 bản) | **A** | – | C | C | R | – | – | – | – | – | – | – | – | I | C | R | I |
| 1.5 | Rà soát hệ thống sau sự cố nghiêm trọng / thay đổi lớn (MOC hệ thống) | **A** | C | C | C | R | – | – | – | – | – | – | – | – | I | C | C | – |
| 1.6 | Rà soát chéo hệ thống — cross-audit: A6 không tự audit quy trình do chính mình xây (v4-review §2.4) | **A** | C | R | C | C | – | – | – | – | – | – | – | – | I | – | I | – |

> Ghi chú 1.6: A3 audit quy trình PTW (hệ thống do A6 sở hữu, A4 vận hành); A6 audit quy trình giám sát hiện trường (do A2 sở hữu). Audit độc lập hằng năm do tư vấn độc lập (TVĐL) thực hiện — TVĐL không có cột trong ma trận này; R thực hiện là TVĐL, A6 là A/R điều phối trong Ban (xem §1.6, dòng 5.3).

### 1.2. GĐ2 — Tiền kiểm / đánh giá năng lực (Prequalification)

| # | Đầu việc | A1 | A2 | A3 | A4 | A6 | A7 | A8 | A9 | A10 | B1 | B2 | B3 | SEC | GĐDA | IPMT | EPC | NTP |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2.1 | Xây tiêu chí tiền kiểm + thang điểm HSE (bộ tiêu chí, trọng số, ngưỡng — **ĐÃ CHỐT (Q2): 5 thành phần; trọng số 30/25/15/15/15 là DEMO PARAMETER**; dự thảo theo mẫu 423-01, CHƯA đối chiếu bản chính thức) | **A** | C | – | – | R | – | – | C | – | – | – | – | – | C | C | – | – |
| 2.2 | Chấm điểm tiền kiểm từng nhà thầu (bảng câu hỏi 423-01, 10 yếu tố IOGP 510) | **A** | – | – | – | R | – | – | C | R | – | – | – | – | – | C | I | – |
| 2.3 | Phê duyệt verdict tiền kiểm: Đạt / Đạt có điều kiện (HSEIP) / Không đạt | **A** | C | – | – | R | – | – | – | – | – | – | – | – | I | C | I | – |
| 2.4 | Phản hồi cho nhà thầu không đạt (lý do + cần khắc phục gì — bắt buộc, IOGP 423 GĐ2) | **A** | – | – | – | R | – | – | – | R | – | – | – | – | – | C | I | – |
| 2.5 | Audit năng lực theo rủi ro (Major Accident Hazards, hiệu quả quá khứ, thay đổi tổ chức…) | C | – | – | – | **A** | – | – | C | – | – | – | – | – | I | – | C | I |
| 2.6 | Đánh giá thầu HSE + HSE Plan thành phần hợp đồng; khai báo nhà thầu phụ; quyền từ chối NTP vì lý do HSE | **A** | C | – | – | R | – | – | – | – | – | – | – | – | C | R | R | I |

> Ghi chú 2.5: A = A6 (A6 chịu trách nhiệm về audit năng lực trong Ban); R thực hiện có thể là A6 hoặc TVĐL khi thuê ngoài — khi TVĐL thực hiện, A6 vẫn là A và là người tiếp nhận báo cáo. A1 là C (được tham vấn về phạm vi audit), không phải A của dòng này, để A6 giữ độc lập chuyên môn và A1 giữ vai trò phê duyệt verdict ở dòng 2.3 (tránh một người vừa audit vừa phê duyệt verdict từ audit đó).

### 1.3. GĐ3 — Lựa chọn & ký hợp đồng (Tender & award)

| # | Đầu việc | A1 | A2 | A3 | A4 | A6 | A7 | A8 | A9 | A10 | B1 | B2 | B3 | SEC | GĐDA | IPMT | EPC | NTP |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 3.1 | Họp làm rõ trước trao thầu (pre-award clarifications) — soát HSE Plan trong hồ sơ dự thầu | **A** | C | C | – | R | – | – | – | – | – | – | – | – | C | R | R | – |
| 3.2 | Họp sau trao thầu — thống nhất chi tiết cuối HSE Plan; xác nhận KPI HSE, vai trò/trách nhiệm, kế hoạch đào tạo/induction, thủ tục báo cáo sự cố | **A** | R | C | C | R | – | – | C | – | – | – | – | – | I | R | R | I |

### 1.4. GĐ4 — Chuẩn bị huy động (Pre-mobilization)

| # | Đầu việc | A1 | A2 | A3 | A4 | A6 | A7 | A8 | A9 | A10 | B1 | B2 | B3 | SEC | GĐDA | IPMT | EPC | NTP |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 4.1 | Phê duyệt HSSE Plan + Policy (nộp trong 30 ngày sau trao thầu — 0250 §8.7, VERIFIED) | **A** | C | C | C | R | C | C | C | R | – | – | – | C | I | C | R | I |
| 4.2 | Phê duyệt SWMS — **ĐÃ CHỐT (Q11): `SWMS_APPROVER` = `EPC_Mode2`** — ở Mode 2 EPC phê duyệt SWMS của mình; CĐT (IPMT/A6) kiểm tra tuân thủ hợp đồng + tính đầy đủ của kiểm soát trọng yếu; công việc đặc biệt có thể yêu cầu Owner hold point / HSE concurrence (xem file 06 §3.7) | C | C | – | C | R | – | – | – | R | R | R | R | – | I | C | **A** | I |
| 4.3 | Stage-gate: bấm "cho phép làm việc" — **tham số chờ Q3** (dòng này ghi theo phương án P-A đề xuất: A2 cho phép thông thường, A1 cho phép khi có điều kiện; nếu anh chốt P-B thì A = A1 — xem file 06 §3.2) | C | **A** | – | C | R | – | – | C | R | C | C | C | C | I | C | I | I |
| 4.4 | Xác minh nhân sự HSE chủ chốt EPC đúng cam kết thầu (tỉ lệ 1:50/ca — 0250 §5.6, VERIFIED tầng thi hành) | C | **A** | – | – | C | – | – | R | R | C | C | C | – | I | – | R | R |
| 4.5 | Induction + thẻ ID (100% nhân sự đã induction; danh sách + ảnh 7 ngày trước — 0210 §2; 0250 §8.2) | I | C | – | – | – | – | – | **A** | R | – | – | – | R | – | C | R | R |
| 4.6 | Pre-mobilisation audit + readiness review / readiness to commence work review | **A** | R | C | C | R | – | – | C | R | C | C | C | C | I | C | R | I |
| 4.7 | Sơ đồ tổ chức HSSE đã phê duyệt + niêm yết công khai (0250 §8.1) | **A** | R | – | – | C | – | – | – | R | – | – | – | – | I | – | R | I |
| 4.8 | Bảo hiểm (bồi thường lao động, y tế gồm sơ tán khẩn cấp, xe/cơ giới/bên thứ ba — 0250 §5.8) | **A** | – | – | – | C | – | – | – | R | – | – | – | – | I | C | R | R |

> Ghi chú 4.3: A1 là C (được tham vấn) trong phương án P-A vì A1 quyết trường hợp "Đạt có điều kiện" — khi stage-gate là `Đạt có điều kiện` thì A của dòng này chuyển thành A1 cho quyết định đó (xem file 06 §3.2, chuyển 2.3). Ma trận ghi A = A2 cho trường hợp thông thường; trường hợp có điều kiện là ngoại lệ có ghi chú, không phải A thứ hai.

### 1.5. GĐ5 — Huy động (Mobilization)

| # | Đầu việc | A1 | A2 | A3 | A4 | A6 | A7 | A8 | A9 | A10 | B1 | B2 | B3 | SEC | GĐDA | IPMT | EPC | NTP |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 5.1 | Đăng ký thiết bị + hồ sơ kiểm tra/bảo trì; thẻ kiểm tra dụng cụ cầm tay hằng quý (0250 §13) | I | **A** | – | – | – | – | – | – | R | R | R | R | – | – | – | R | R |
| 5.2 | Lịch nhân lực ≥2 tháng trước huy động, cập nhật hằng tháng (0250 §6; 0990 §8) | I | C | – | – | – | – | – | C | **A** | – | – | – | – | – | R | R | R |
| 5.3 | Khai báo nhà thầu phụ đầy đủ (tên, phạm vi, HSE plan đã chấp nhận) — PROPOSED, khoảng trống G9 | C | C | – | – | **A** | – | – | – | R | – | – | – | – | I | C | R | R |

---

### 1.6. GĐ6 — Thi công / giám sát (Execution)

#### 1.6.1. Control of Work — PTW, SIMOPS, giao diện, JSA

| # | Đầu việc | A1 | A2 | A3 | A4 | A6 | A7 | A8 | A9 | A10 | B1 | B2 | B3 | SEC | GĐDA | IPMT | EPC | NTP |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 6.1 | Vận hành hệ thống PTW toàn công trường (EPC cấp phép thường quy theo hệ thống đã phê duyệt; CĐT kiểm chứng) | I | C | – | **A** | C | – | – | – | R | C | C | C | – | I | C | R | R |
| 6.2 | Kiểm chứng hệ thống PTW: lấy mẫu giấy phép, kiểm chứng cô lập LOTO, bàn giao khu vực | I | C | – | **A** | C | – | – | – | – | R | R | R | – | – | – | I | I |
| 6.3 | Họp SIMOPS hằng ngày (chủ trì + chuẩn bị; điều phối công việc đồng thời) | I | C | C | **A** | – | – | – | – | – | R | R | R | C | – | I | R | R |
| 6.4 | Quản lý giao diện nhà thầu (interface register, xung đột khu vực, cô lập năng lượng, bàn giao khu vực) | C | C | C | **A** | C | – | – | – | R | R | R | R | C | I | C | R | R |
| 6.5 | JSA + START (EPC làm; CĐT kiểm tra mẫu) | I | **A** | – | C | C | – | – | C | – | R | R | R | – | – | – | R | R |
| 6.6 | Kiểm soát PPE (EPC cấp phát; CĐT kiểm tra) | I | **A** | – | – | – | – | – | – | – | R | R | R | – | – | – | R | R |
| 6.7 | Rà soát kế hoạch công việc rủi ro cao (cẩu, không gian hạn chế, thử áp, đóng điện) | C | C | C | **A** | C | – | – | – | – | R | R | R | – | I | – | R | I |
| 6.8 | Báo cáo hiệu quả hệ thống cấp phép (chỉ số tuần: giấy phép quá hạn, vi phạm, thời gian chờ) | I | C | – | **A** | C | – | – | – | R | I | I | I | – | I | I | I | – |

#### 1.6.2. Giám sát hiện trường, kiểm tra & dừng việc

| # | Đầu việc | A1 | A2 | A3 | A4 | A6 | A7 | A8 | A9 | A10 | B1 | B2 | B3 | SEC | GĐDA | IPMT | EPC | NTP |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 6.9 | Tuần tra hằng ngày + kiểm tra theo mẫu dựa trên rủi ro (CĐT assurance; EPC tự kiểm tra — verification) | I | **A** | – | C | C | – | – | – | – | R | R | R | – | – | – | R | R |
| 6.10 | Kiểm tra chuyên đề (giàn giáo, rào chắn, dụng cụ, thiết bị, bình khí, vật liệu nguy hiểm) | I | **A** | C | C | – | C | – | – | – | R | R | R | – | – | – | R | R |
| 6.11 | Kiểm soát giao thông nội bộ + vận chuyển đường biển (EPC; CĐT kiểm tra mẫu) | I | **A** | – | – | – | – | – | – | – | R | R | R | C | – | – | R | R |
| 6.12 | Kiểm tra đột xuất ca đêm / cuối tuần (2–3 lần/tuần khi có việc rủi ro cao ban đêm) + trực luân phiên | I | **A** | – | C | – | – | – | – | – | R | R | – | C | – | – | I | I |
| 6.13 | Quyền dừng việc (đường đi thẳng: cán bộ hiện trường → trưởng khu vực → A2 → A1, không qua EPC) | **A** | R | – | R | – | – | – | – | – | R | R | R | R | I | I | I | I |
| 6.14 | Gỡ lệnh dừng việc (chỉ A1 hoặc A2 được A1 ủy quyền bằng văn bản; EPC không tự gỡ lệnh dừng của CĐT) | **A** | R | – | C | – | – | – | – | R | C | C | C | C | I | I | I | I |

> Ghi chú 6.13: R ở nhiều cột vì **bất kỳ ai** cũng có quyền dừng việc khi thấy nguy hiểm trực tiếp (0250 §5.4). A duy nhất là A1 (quyết cuối cùng về việc dừng có duy trì hay không). SEC có R khi dừng việc vì lý do an ninh (ủy quyền bằng văn bản từ A1).

#### 1.6.3. Sự cố, NCR/CAPA, MoC, kỷ luật

| # | Đầu việc | A1 | A2 | A3 | A4 | A6 | A7 | A8 | A9 | A10 | B1 | B2 | B3 | SEC | GĐDA | IPMT | EPC | NTP |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 6.15 | Báo cáo sự cố / suýt tai nạn đúng mốc 4h / 5d / 20d / 60d (0120 §6 — VERIFIED, lấy làm chuẩn) | I | **A** | C | – | C | C | C | – | R | R | R | R | C | I | R | R | R |
| 6.16 | Điều tra sự cố cấp 1–2 (cấp 1: trưởng khu vực; cấp 2: A2 chủ trì 7 ngày) | C | **A** | C | – | C | – | C | – | R | R | R | R | – | I | C | R | R |
| 6.17 | Điều tra sự cố cấp 3 — nghiêm trọng (LTI, tử vong, cháy nổ, rò rỉ LNG): A1 trực tiếp chỉ huy; điều tra viên độc lập | **A** | R | C | – | C | – | C | – | R | R | C | C | C | I | C | R | R |
| 6.18 | NCR hệ thống: mở, phân cấp Major/Minor/Observation (PROPOSED), giao, theo dõi | C | C | – | C | **A** | – | – | – | R | R | R | R | – | I | – | R | R |
| 6.19 | Đóng NCR hệ thống (xác minh khắc phục tại hiện trường) — **ĐÃ CHỐT (Q3): `NCR_CLOSER` = `A6_thuong_A1_Major`** — A6 đóng NCR thông thường sau xác minh độc lập (B-khu vực xác minh hiện trường); NCR Major: A6 rà soát + chuyên gia/trưởng khu vực xác minh, A1 hoặc người được ủy quyền phê duyệt đóng (xem file 06 §3.3) | **A*** | C | – | C | **A** | – | – | – | R | R | R | R | – | – | – | I | I |

> \* Ghi chú 6.19: **A** ở cột A6 là A cho NCR thông thường; **A** ở cột A1 là A cho NCR Major (A1 hoặc người được ủy quyền phê duyệt đóng). A4 không còn đóng NCR — A4 giữ vai xác minh kỹ thuật CoW/PTW, không phải đóng NCR hệ thống.
| 6.20 | CAPA: phân tích nguyên nhân gốc + xác minh hiệu quả | C | C | C | – | **A** | – | – | – | R | C | C | C | – | I | – | R | R |
| 6.21 | MoC nhà thầu: đánh giá rủi ro thay đổi + phê duyệt + cập nhật HSE Plan/bridging document | **A** | C | C | C | R | C | – | C | R | C | C | C | – | C | C | R | R |
| 6.22 | Xử lý vi phạm hành vi / kỷ luật (0230: thang 4 bậc, quy tắc 3 lần, 23 lỗi nghiêm trọng) — EPC áp dụng, CĐT giám sát áp dụng công bằng | C | **A** | – | – | C | – | – | – | R | R | R | R | C | I | C | R | R |
| 6.23 | Theo dõi hành động khắc phục từ điều tra sự cố tới khi đóng (mốc 60 ngày — 0120 §6) | I | **A** | – | – | C | – | – | – | R | C | C | C | – | I | C | R | R |

> Ghi chú 6.17: R thực hiện điều tra độc lập là TVĐL (thuê ngoài) — TVĐL không có cột trong ma trận này; A2 là R điều phối trong Ban, B1 là R điều hành hiện trường thay A2 trong thời gian điều tra (v4-review §3.3). A1 là A duy nhất.
> Ghi chú 6.22: quyết định cuối cùng khi có bất đồng về sa thải thuộc về Giám đốc dự án của **nhà thầu** (0230 §6 — VERIFIED); vai trò của CĐT khi vi phạm liên quan tới NTP của EPC là **TO BE CONFIRMED** (nghiên cứu §5.3 M10). Dòng này chỉ ghi trách nhiệm giám sát của CĐT, không ghi CĐT quyết sa thải.

#### 1.6.4. Đào tạo, sức khỏe, môi trường, an ninh, ứng cứu

| # | Đầu việc | A1 | A2 | A3 | A4 | A6 | A7 | A8 | A9 | A10 | B1 | B2 | B3 | SEC | GĐDA | IPMT | EPC | NTP |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 6.24 | Đào tạo nhập môn + ma trận đào tạo 59 quy trình + kiểm chứng năng lực/chứng chỉ (lấy mẫu) | C | C | – | – | C | – | – | **A** | R | – | – | – | C | – | C | R | R |
| 6.25 | Huấn luyện ATVSLĐ theo NĐ 44/2016 (6 nhóm) + đào tạo nhắc lại cho người vi phạm | C | – | – | – | – | – | – | **A** | R | – | – | – | – | – | C | R | R |
| 6.26 | Giám sát phòng khám EPC + khám sức khỏe định kỳ + quan trắc môi trường lao động | C | – | – | – | – | – | **A** | – | R | – | – | – | – | – | C | R | R |
| 6.27 | Ứng phó khẩn cấp: kế hoạch + diễn tập quý + đội PCCC cơ sở + phối hợp cơ quan chức năng | C | **A** | C | C | – | C | R | – | R | R | R | R | C | I | C | R | R |
| 6.28 | Môi trường: tuân thủ ĐTM / Giấy phép môi trường, quan trắc, quản lý chất thải | C | – | – | – | C | **A** | – | – | R | C | C | C | – | I | C | R | R |
| 6.29 | Quản trị an ninh phía CĐT: hợp đồng bảo vệ, tiêu chuẩn an ninh, kiểm soát ra vào, đánh giá rủi ro an ninh, điều tra sự cố an ninh, phối hợp công an | **A** | C | – | – | – | – | – | – | R | – | – | – | R | I | C | I | I |
| 6.30 | Kiểm soát ra vào công trường / cấp thẻ ID (vận hành hằng ngày) | C | C | – | – | – | – | – | C | R | – | – | – | **A** | – | – | I | I |
| 6.31 | Quản lý khu lưu trú Z5: y tế/vệ sinh/nhà ăn (A8 + HR) — an ninh/tài sản Z5 thuộc SEC (dòng 6.29) | C | – | – | – | – | – | **A** | – | – | – | – | – | R | – | R | R | R |
| 6.32 | An toàn quy trình LNG: HAZOP/QRA/SIL close-out, PSSR, rủi ro BOG/rollover/RPT, chứng kiến thử áp | C | C | **A** | C | C | – | – | – | R | C | C | C | – | I | – | R | I |

> Ghi chú 6.29: A1 là A (SEC báo cáo trực tiếp A1 — V4-A); SEC là R thực hiện. A2 là C (họp tuần với SEC + rà soát hợp đồng bảo vệ — v4-review §2.2), không phải A. Nếu chọn V4-B (SEC trong biên chế, báo cáo A2) thì A của dòng 6.29 chuyển thành A2 — ghi rõ để không nhầm khi đổi phương án.

#### 1.6.5. Kiểm tra / audit 3 lớp, dữ liệu, KPI, họp

| # | Đầu việc | A1 | A2 | A3 | A4 | A6 | A7 | A8 | A9 | A10 | B1 | B2 | B3 | SEC | GĐDA | IPMT | EPC | NTP |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 6.33 | Verification plan của nhà thầu (lớp 1 — nhà thầu tự xác minh theo HSE plan) | I | C | – | C | C | – | – | – | – | – | – | – | – | – | – | **A** | R |
| 6.34 | Monitoring plan của CĐT + kiểm tra theo mẫu (lớp 2 — kiểm tra quy trình xác minh của nhà thầu có được tuân thủ không; KHÔNG lặp lại verification) | C | **A** | – | R | R | – | – | – | R | R | R | R | – | I | – | I | I |
| 6.35 | Audit EPC (tháng/quý — tần suất ASSUMPTION, chờ Q6) | C | C | – | C | **A** | – | – | – | R | C | C | C | – | I | C | I | I |
| 6.36 | Audit độc lập hằng năm + cross-audit quý (chống tự audit — v4-review §2.4) | **A** | C | R | C | R | – | – | – | R | – | – | – | – | I | – | I | I |
| 6.37 | Dashboard / KPI / TRIR-LTIR + báo cáo HSSE tháng (A10 quản trị dữ liệu, KHÔNG phê duyệt nội dung chuyên môn) | **A** | C | C | C | C | C | C | C | R | C | C | C | C | I | I | I | – |
| 6.38 | Quản trị dữ liệu NCR/CAPA/MDR + nền tảng HSE số (hồ sơ, phiên bản, quá hạn) | C | C | – | C | **A** | – | – | C | R | – | – | – | – | – | R | I | – |
| 6.39 | Họp HSSE tuần / họp quản lý HSSE tháng (HSSE là nội dung đầu tiên của họp tiến độ tuần — 0004 §6) | **A** | R | C | R | R | C | C | C | R | R | R | R | C | I | C | R | R |

> Ghi chú 6.33: đây là dòng duy nhất mà **A = EPC** — vì verification plan là kế hoạch **của nhà thầu** cho hoạt động **của nhà thầu** (IOGP 423 §6.2). CĐT (A6/A2/A4) chỉ rà soát plan (C), không giữ A. Đây là ngoại lệ có chủ ý của nguyên tắc "CĐT giữ A ở assurance" — vì assurance ở đây nằm ở dòng 6.34 (monitoring) và 6.35–6.36 (audit), không nằm ở việc viết plan thay nhà thầu.

### 1.7. GĐ7 — Rút quân (De-mobilization)

| # | Đầu việc | A1 | A2 | A3 | A4 | A6 | A7 | A8 | A9 | A10 | B1 | B2 | B3 | SEC | GĐDA | IPMT | EPC | NTP |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 7.1 | Checklist rút quân + đánh giá lại mối nguy/rủi ro rút quân (PROPOSED, khoảng trống G7) | C | **A** | C | C | C | C | C | – | R | R | R | R | R | I | C | R | R |
| 7.2 | Thu hồi thẻ ID + bàn giao/thoát khỏi công trường + tháo dỡ nhà tạm bằng chi phí nhà thầu (0250 §5.7) | I | **A** | – | – | – | – | – | – | R | C | C | C | R | – | C | R | R |
| 7.3 | Tham vấn nhà thầu chính trước khi giải thể bất kỳ cán bộ HSE nào (0250 §5.6 — VERIFIED) | **A** | R | – | – | C | – | – | C | – | – | – | – | – | I | – | R | R |

### 1.8. GĐ8 — Đánh giá cuối cùng & đóng hợp đồng (Final evaluation & close-out)

| # | Đầu việc | A1 | A2 | A3 | A4 | A6 | A7 | A8 | A9 | A10 | B1 | B2 | B3 | SEC | GĐDA | IPMT | EPC | NTP |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 8.1 | Thẻ điểm nhà thầu (scorecard) — rà soát hằng quý, thang điểm + trọng số + ngưỡng chờ Q2 (PROPOSED, khoảng trống G4) | C | C | – | – | **A** | – | – | – | R | C | C | C | – | I | C | I | – |
| 8.2 | Họp đánh giá chung cuối hợp đồng (joint evaluation — hiệu quả HSE của cả CĐT và nhà thầu) | **A** | R | C | C | R | C | C | C | R | C | C | C | – | I | C | R | I |
| 8.3 | Nâng / hạ hạng năng lực nhà thầu theo hiệu quả thực tế | **A** | C | – | – | R | – | – | – | R | – | – | – | – | I | C | I | – |
| 8.4 | Quyết định Do Not Use — **mặc định đề xuất: A1 quyết (tham số chờ Q3)** | **A** | C | – | – | R | – | – | – | R | – | – | – | – | I | C | I | – |
| 8.5 | Phê duyệt ngoại lệ Do Not Use (từng trường hợp, có thời hạn, có biện pháp bảo đảm tăng cường) — **ĐÃ CHỐT (Q3): cấp có thẩm quyền hợp đồng / GĐDA quyết**, sau khi tham vấn hợp đồng + pháp lý; A6 đánh giá, A1 cho ý kiến HSE (xem file 06 §3.6.2; tham số `DNU_EXCEPTION_GDDA` đã thay thế) | C | C | – | – | R | – | – | – | R | – | – | – | **A** | C | C | I | – |
| 8.6 | Bàn giao hồ sơ HSE as-built + lưu hồ sơ hiệu quả nhà thầu cho lần thầu sau | C | C | C | – | C | – | – | C | **A** | – | – | – | – | I | R | R | I |
| 8.7 | Bài học kinh nghiệm (lessons learned) + chuyển giao cho đội vận hành | **A** | C | C | – | R | C | C | C | R | C | C | C | – | I | C | R | I |

### 1.9. Kiểm tra nhất quán RACI (để các nhóm khác đối chiếu)

- Tổng số dòng RACI §1.1–§1.8: **74 dòng** (6 + 6 + 2 + 8 + 3 + 39 + 3 + 7 = 74). Mỗi dòng đúng 1 A (đã kiểm bằng script khi viết file; chạy lại sau mọi lần sửa).
- Phân bổ A: A1 giữ A ở các quyết định cấp Ban/dự án (verdict tiền kiểm, HSSE Plan, Do Not Use, ngoại lệ, audit độc lập, báo cáo tháng, họp HSSE); A2 giữ A ở vận hành hiện trường + sự cố cấp 1–2 + stage-gate thông thường (P-A); A4 giữ A ở PTW/SIMOPS/giao diện + đóng NCR (đề xuất Q3); A6 giữ A ở tiền kiểm chuyên môn (audit năng lực, NCR, CAPA, scorecard, monitoring dữ liệu); A9 giữ A ở đào tạo/năng lực; A10 giữ A ở lưu trữ hồ sơ đóng hợp đồng (không phải phê duyệt nội dung chuyên môn); A3 giữ A ở an toàn quy trình; A7 giữ A ở môi trường; A8 giữ A ở SKNN/ứng cứu/khu lưu trú; SEC giữ A ở kiểm soát ra vào vận hành; EPC giữ A duy nhất ở dòng 6.33 (verification plan của chính mình).
- **Không có dòng nào A = B1/B2/B3** — trưởng khu vực là R hiện trường, không phải A của đầu việc cấp Ban. Đúng với thiết kế V4 (B1 là Phó ban thay thế khi A2 vắng — xem §4 — nhưng A của đầu việc không tự động chuyển sang B1; B1 chỉ thực hiện quyền A2 đã được ủy quyền bằng văn bản cho từng đợt vắng).

> **Chú thích về số dòng:** tổng 74 dòng theo đếm bằng script (mỗi dòng đúng 1 A, 17 ô vai trò). Mọi lần thêm/bớt dòng phải cập nhật lại con số này và chạy lại kiểm tra "mỗi dòng đúng 1 A".

---

## 2. Role Permission Matrix — quyền trên từng đối tượng nghiệp vụ

### 2.1. Quy ước quyền

| Ký hiệu | Quyền | Nghĩa |
|---|---|---|
| **C** | Create | Tạo bản ghi mới. |
| **R** | Read | Xem bản ghi. |
| **U** | Update | Sửa bản ghi (trong phạm vi trạng thái cho phép — xem §2.3). |
| **D** | Delete | Xóa bản ghi. Chỉ A1 có D, và chỉ với bản ghi nháp / sai sót có ghi chú (xem §2.3). |
| **A** | Approve | Phê duyệt / quyết định chuyển trạng thái cần phê duyệt. |
| **–** | (không có quyền) | Không được tạo/xem/sửa/xóa/phê duyệt đối tượng đó. |
| **(own)** | Phạm vi hợp đồng | Chỉ trên dữ liệu của chính mình / hợp đồng của mình (xem §3). |

**Nguyên tắc phân quyền (bất khả xâm phạm):**
1. **A1** phê duyệt ngoại lệ + Do Not Use (mặc định đề xuất, chờ Q3).
2. **A2** cho phép làm việc thông thường (P-A, chờ Q3) + điều tra sự cố.
3. **A4** vận hành PTW/SIMOPS + đóng NCR (**ĐỀ XUẤT chờ Q3** — xem file 06 §3.3).
4. **A6** tiền kiểm + audit + thẻ điểm.
5. **A10** quản trị dữ liệu nhưng **KHÔNG phê duyệt nội dung chuyên môn** (A10 không có A trên bất kỳ đối tượng chuyên môn nào; A10 chỉ có A trên `Document` ở nghĩa quản trị hồ sơ/phiên bản — xem ghi chú dòng Document).
6. **EPC** chỉ thấy/sửa dữ liệu của chính mình + nhà thầu phụ của mình (phạm vi hợp đồng).
7. **NTP** chỉ thấy dữ liệu của mình.
8. **SEC** chỉ thấy phần an ninh.
9. **`AuditTrailEntry`: không ai được sửa/xóa (kể cả A1)** — không có U/D ở bất kỳ cột nào.
10. **Mọi quyền A trong ma trận này đối với các quyết định có tham số (§0.4.1) đều tuân bảng thẩm quyền chuẩn §0.4** — khi tham số đổi, actor đổi theo bảng, không sửa từng dòng RACI hay từng hàng ma trận quyền.

### 2.2. Ma trận quyền (C / R / U / D / A)

Cột: A1 · A2 · A3 · A4 · A6 · A7 · A8 · A9 · A10 · B (B1/B2/B3 chung — quyền theo khu vực phụ trách) · SEC · GĐDA · IPMT (DCC/HR) · EPC · NTP · TVĐL (tư vấn audit độc lập / điều tra viên độc lập).

| Thực thể | A1 | A2 | A3 | A4 | A6 | A7 | A8 | A9 | A10 | B | SEC | GĐDA | IPMT | EPC | NTP | TVĐL |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Contractor | CRUDA | CRU | R | R | CRUD | R | R | R | CRU | R | R | R | CRU | RU(own) | R(own) | R |
| Contract | CRUDA | CRU | R | R | CRU | R | R | R | CRU | R | – | CRA | CRU | R(own) | R(own) | R |
| Prequalification | CRA | R | – | – | CRUDA | – | – | R | CRU | – | – | R | R | R(own) | – | R |
| HSEPlan | CRA | CRU | CRU | CRU | CRU | CRU | CRU | CRU | CRU | R | R | R | R | CRU(own) | R(own) | R |
| SWMS | R | R | R | R | CRU | – | – | – | CRU | R | – | R | CRA* | CRU(own) | R(own) | R |
| PTW | R | R | R | CRUA | R | – | – | – | CRU | R | R | R | R | CRU(own) | R(own) | R |
| SIMOPSMeeting | R | CRU | R | CRUDA | R | R | R | R | CRU | CRU | R | R | R | R(own) | R(own) | – |
| InterfaceItem | CRA | CRU | R | CRUDA | CRU | R | R | – | CRU | CRU | R | R | R | CRU(own) | R(own) | – |
| CriticalControl | CRA | CRU | CRU | CRU | CRU | R | R | – | CRU | CRU | – | R | R | CRU(own) | R(own) | R |
| VerificationCheck | R | R | R | R | CRU | R | R | R | CRU | R | – | R | R | CRUD(own) | CRU(own) | R |
| Audit | CRA | R | CRU† | R | CRUDA | R | R | R | CRU | R | – | R | R | R(own) | R(own) | CRU |
| Incident | CRA | CRUDA | R | R | CRU | R | R | – | CRU | CRU | R‡ | R | R | CRU(own) | CRU(own) | CRU |
| NCR | CRA | CRU | R | CRUA§ | CRUDA | R | R | – | CRU | CRU | – | R | R | CRU(own) | CRU(own) | R |
| CAPA | CRA | CRU | R | R | CRUDA | R | R | – | CRU | CRU | – | R | R | CRU(own) | CRU(own) | R |
| DisciplinaryAction | R | CRU | – | – | R | – | – | R | CRU | CRU | R‡ | R | CRU∥ | CRUD(own) | R(own) | – |
| StopWork | CRUDA | CRUDA | R | CRU | R | R | R | – | CRU | CRU | CRU‡ | R | R | CRU(own) | R(own) | – |
| TrainingRecord | R | R | R | R | R | – | R | CRUDA | CRU | R | – | R | R | CRU(own) | R(own) | R |
| Worker | R | CRU | R | R | R | R | R | CRU | CRU | R | R¶ | R | CRU | CRU(own) | R(own) | R |
| Equipment | R | CRU | R | R | R | – | R | – | CRU | CRU | – | R | R | CRUD(own) | CRU(own) | R |
| Document | CRA | CRU | CRU | CRU | CRU | CRU | CRU | CRU | CRUDA# | CRU | R‡ | R | CRU | CRU(own) | R(own) | R |
| Requirement | CRA | CRU | CRU | CRU | CRUDA | CRU | CRU | CRU | CRU | R | R‡ | R | R | R(own) | R(own) | R |
| Scorecard | CRA | R | – | – | CRUDA | – | – | – | CRU | R | – | R | R | R(own) | – | R |
| MoC | CRA | CRU | CRU | CRU | CRU | R | R | R | CRU | R | – | CA** | R | CRU(own) | R(own) | R |
| Demobilization | CRA | CRUDA | R | R | CRU | R | R | R | CRU | CRU | R | R | R | CRU(own) | R(own) | – |
| User | CRUDA | R | – | – | R | – | – | – | CRU | – | – | R | R | – | – | – |
| AuditTrailEntry | R | R | R | R | R | R | R | R | R | R | R | R | R | R(own) | R(own) | R |

**Chú thích ma trận (đọc cùng bảng — không tách rời):**

- **\* SWMS — EPC CRA (wave 2):** **ĐÃ CHỐT (Q11) — `SWMS_APPROVER` = `EPC_Mode2`:** ở Mode 2 EPC phê duyệt SWMS của mình (EPC giữ CRA trên SWMS của mình); CĐT (IPMT/A6) kiểm tra tuân thủ hợp đồng + tính đầy đủ của kiểm soát trọng yếu (CRU). Các phương án P-1/P-2/P-3 cũ đã thay thế — xem file 06 §3.7.
- **† Audit — A3 CRU:** A3 có quyền tạo/cập nhật audit **cross-audit** (A3 audit quy trình PTW — v4-review §2.4), không phải audit toàn hệ thống (A6 giữ A).
- **‡ SEC — Incident / DisciplinaryAction / StopWork / Document (R):** SEC chỉ thấy **phần an ninh** của các thực thể này (sự cố an ninh, kỷ luật liên quan an ninh, dừng việc vì an ninh, tài liệu an ninh). SEC có CRU trên StopWork **chỉ khi dừng việc vì lý do an ninh** (ủy quyền bằng văn bản từ A1).
- **§ NCR — A6 CRUA (wave 2):** **ĐÃ CHỐT (Q3) — `NCR_CLOSER` = `A6_thuong_A1_Major`:** A6 đóng NCR thông thường sau xác minh độc lập; NCR Major: A6 rà soát + chuyên gia/trưởng khu vực xác minh, A1 hoặc người được ủy quyền phê duyệt đóng (A1 giữ A đối với NCR Major). A4 không còn đóng NCR. Xem file 06 §3.3 + C-01 tại §0.4.3.
- **∥ DisciplinaryAction — IPMT CRU:** IPMT ở đây là **HR dự án** (kỷ luật lao động, khiếu nại NLĐ — 0990/0990-4). HR giữ CRU trên hồ sơ kỷ luật lao động; Ban HSE (A2/B) chỉ ghi nhận vi phạm HSE và giám sát áp dụng công bằng.
- **¶ Worker — SEC R:** SEC chỉ xem danh sách ra vào / thẻ ID (phục vụ kiểm soát ra vào), không xem hồ sơ năng lực/đào tạo chi tiết.
- **# Document — A10 CRUDA:** A trên Document của A10 chỉ là **phê duyệt quản trị hồ sơ** (phiên bản, lưu trữ, quá hạn MDR) — **không phải phê duyệt nội dung chuyên môn** của tài liệu (nội dung chuyên môn do A1/A6/A3/A4/A7/A8/A9 phê duyệt theo mảng). A10 không có A trên bất kỳ thực thể chuyên môn nào khác.
- **\*\* MoC — GĐDA CA:** GĐDA đồng phê duyệt MoC khi thay đổi phạm vi/chi phí vượt thẩm quyền A1 (tham số `MOC_GDDA_THRESHOLD` — PROPOSED, file 06 §3.5). MoC thông thường: GĐDA chỉ R.
- **PTW — A4 CRUA:** A trên PTW của A4 là **phê duyệt kiểm chứng** (ghi nhận kiểm chứng, xử lý giấy phép rủi ro cao, ghi `Vi phạm`) — **không phải ký cấp giấy phép thường quy thay EPC** (EPC giữ CRU trên PTW của mình).
- **Contract — GĐDA CRA:** GĐDA phê duyệt hợp đồng / điều khoản HSE cấp dự án; A1 CRA trên Contract ở nghĩa phê duyệt HSE Plan / readiness thuộc hợp đồng (không phải ký hợp đồng thương mại).
- **User — A1 CRUDA, A10 CRU:** chỉ A1 tạo/xóa tài khoản và gán vai trò; A10 quản trị tài khoản hằng ngày (khóa/mở, cập nhật thông tin — không đổi vai trò/phân quyền). EPC/NTP/TVĐL không có quyền gì trên User (tài khoản của họ do A1/A10 cấp).
- **AuditTrailEntry — chỉ R, không U/D ở bất kỳ cột nào (kể cả A1):** xem §2.3.

### 2.3. Quy tắc chuyển trạng thái & xóa (state-gated permissions)

1. **Sửa (U) chỉ trong trạng thái cho phép:** bản ghi ở trạng thái `Đã phê duyệt` / `Đã đóng` / `Đã đóng hợp đồng` thì không ai được sửa trực tiếp — muốn sửa phải mở phiên bản mới / MoC / bút toán điều chỉnh (xem file 06 §4.1). EPC chỉ được sửa PTW/SWMS/NCR của mình khi trạng thái còn mở (`Dự thảo` / `Đang rà soát` / `Đang khắc phục`); khi đã `Chờ xác minh` / `Chờ phê duyệt` thì EPC chỉ được R.
2. **Xóa (D):** chỉ A1 có D, và chỉ với bản ghi **nháp chưa phê duyệt** hoặc **tạo nhầm có ghi chú lý do**. Bản ghi đã phê duyệt / đã đóng / đã có AuditTrailEntry liên quan thì **không được xóa** — chỉ được ghi chú hủy / thay thế bằng phiên bản mới. Mọi lần D đều sinh AuditTrailEntry (ai xóa, lúc nào, lý do).
3. **Phê duyệt (A) không được ủy quyền miệng:** mọi quyền A trong ma trận này khi chuyển cho backup (xem §4) đều phải có ủy quyền bằng văn bản + thời hạn + phạm vi (xem §4.2).
4. **Phạm vi khu vực của B1/B2/B3:** B chỉ có R/U trên dữ liệu của **khu vực mình phụ trách** (B1: Z2 + Z4 Bắc; B2: Z3 + Z4 Nam; B3: Z1 + Z4 khi biển nghỉ đợt). Xem dữ liệu khu vực khác chỉ được R khi được A2 giao nhiệm vụ cụ thể (ví dụ: B1 thay B2 — xem §4).
5. **Tách bạch phê duyệt và thực hiện:** người thực hiện khắc phục (EPC) không được phê duyệt đóng NCR/CAPA của chính mình; người phát hiện NCR không được đóng NCR đó một mình (cần người thứ hai xác minh — file 06 §3.3).

---

## 3. Quy tắc phạm vi dữ liệu (Scope Rules — EPC / NTP / SEC)

| Vai trò | Được thấy | Không được thấy | Ghi chú |
|---|---|---|---|
| EPC (nhà thầu chính) | Dữ liệu của chính mình + nhà thầu phụ của mình: hợp đồng, HSSE Plan, SWMS, PTW, NCR/CAPA, sự cố, đào tạo, thiết bị của mình và NTP của mình | Dữ liệu của EPC khác; thẻ điểm / xếp hạng / Do Not Use của nhà thầu khác; quyết định ngoại lệ; hồ sơ kỷ luật của nhà thầu khác | EPC thấy thẻ điểm **của mình** (R(own) trên Scorecard) — minh bạch hằng quý (file 06 §3.6). |
| NTP (nhà thầu phụ) | Chỉ dữ liệu của mình: SWMS/PTW/NCR/sự cố/đào tạo/thiết bị của chính mình | Mọi dữ liệu của EPC khác, NTP khác; Prequalification; Scorecard; Do Not Use; MoC cấp EPC | NTP không thấy Prequalification (không phải bên nộp tiền kiểm cho gói EPC). |
| SEC | Phần an ninh: sự cố an ninh, dừng việc vì an ninh, kiểm soát ra vào / thẻ ID, tài liệu an ninh, hợp đồng bảo vệ | Toàn bộ nội dung chuyên môn HSE khác (SWMS kỹ thuật, NCR hệ thống, thẻ điểm, audit) — trừ khi A1 giao nhiệm vụ cụ thể | SEC báo cáo trực tiếp A1; không qua A2 (V4-A). |
| TVĐL (tư vấn độc lập) | Phạm vi audit/điều tra được giao: Audit, NCR, CAPA, Incident, Document liên quan (R; C/U trên Audit của mình) | Dữ liệu ngoài phạm vi được giao; User; Scorecard chi tiết ngoài phạm vi | Quyền của TVĐL có thời hạn theo hợp đồng audit/điều tra; hết hạn tự thu hồi. |
| GĐDA | R toàn bộ (giám sát cấp dự án) | Không sửa dữ liệu chuyên môn (không U trên NCR/CAPA/PTW/SWMS) | GĐDA chỉ A trên Contract (cấp dự án), MoC vượt ngưỡng, ngoại lệ Do Not Use (đồng phê duyệt — tham số chờ Q3). |
| IPMT/BQLDA (DCC) | R toàn bộ hồ sơ; CRU trên Document (quản trị MDR) | Không phê duyệt nội dung chuyên môn (trừ SWMS theo P-2 — xem chú thích \*) | DCC hỗ trợ A10 khi cao điểm (v4-review §2.6); DCC không thay A10 phê duyệt. |
| IPMT/BQLDA (HR) | R hồ sơ lao động/cộng đồng; CRU trên DisciplinaryAction (kỷ luật lao động) | Không phê duyệt NCR hệ thống / PTW / SWMS | HR giữ A ở cộng đồng/lao động (v4-review §6) — Ban HSE chỉ C/giám sát. |

---

## 4. Backup Matrix — ai thay ai khi vắng (kế thừa v4-review §7.1)

**Nguyên tắc (v4-review §7): theo năng lực thật — điều phối viên không thay thế được chuyên gia.**

### 4.1. Ma trận backup

| Vị trí | Backup nội bộ (được chỉ định) | Backup bổ sung | Giới hạn năng lực của backup — việc gì backup KHÔNG được làm, phải chờ người chính hoặc leo thang lên A1 |
|---|---|---|---|
| A1 Trưởng ban | **A2** (quyền dừng việc ủy quyền bằng văn bản) | Lãnh đạo BQLDA được ủy quyền | A2 chưa đủ thẩm quyền đối ngoại cấp GĐ dự án — sự cố cấp 3 cần A1 hoặc lãnh đạo được ủy quyền. A2 không quyết ngoại lệ Do Not Use khi A1 vắng quá 1 tuần mà không có ủy quyền riêng bằng văn bản cho việc đó. |
| A2 Phó ban | **B1** (Senior Zone Lead, chỉ định bằng văn bản) | A1 | B1 điều hành hiện trường được, nhưng **không thay được A2 về điều tra sự cố phức tạp và quản lý nhà thầu cấp cao**. B1 không bấm "cho phép làm việc" khi A2 vắng, trừ khi được A1 ủy quyền bằng văn bản cho từng đợt (tham số Q3 — xem file 06 §3.2). |
| A3 An toàn quy trình | Ban Kỹ thuật (điều phối) | Chuyên gia Process Safety thuê ngoài | Ban Kỹ thuật điều phối được, **không thay được chuyên gia HAZOP/PSSR** — PSSR cao điểm bắt buộc tư vấn. **GĐ3 PSSR cao điểm (~106% tải — v4-review §2.8): A3 cần tư vấn PSSR chuyên ngành ngắn hạn (120 triệu, GĐ3 — đã có trong ngân sách V4A).** |
| A4 Control of Work (V4A) | **A2** (kiêm tạm tối đa 1 tuần) | Tư vấn Control of Work dự phòng (khung đã ký sẵn) | A2 kiêm SIMOPS quá 1 tuần → A2 vượt 100% tải; quá 1 tuần phải kích hoạt tư vấn hoặc dời việc giao diện phức tạp. A2 kiêm A4 không được đóng NCR do chính A2 phát hiện (tránh tự xác minh — file 06 §3.3). |
| A6 System Lead | **A1** (hệ thống) | HSE cấp công ty/tập đoàn | A1 giữ hệ thống được ngắn hạn; **audit độc lập và tiền kiểm chuyên sâu cần chuyên gia ngoài**. A1 không phê duyệt verdict tiền kiểm từ audit do chính A1 thực hiện (tránh vừa audit vừa phê duyệt). |
| A7 Môi trường | **A6** (điều phối) | Tư vấn môi trường | A6 điều phối được, **không thay được chuyên gia quan trắc/ĐTM** — cần tư vấn khi có đợt quan trắc lớn. |
| A8 SKNN & Ứng cứu | Nhân sự Ban được huấn luyện ứng cứu (chỉ định) | Lực lượng ứng cứu chuyên nghiệp / y tế địa phương | Người được huấn luyện thay được vai trò chỉ huy hiện trường, **không thay được chuyên môn y tế (bác sĩ/y sĩ)** — y tế chuyên môn dựa vào phòng khám EPC + bệnh viện. |
| A9 Đào tạo | **B1** hoặc giảng viên được xác nhận năng lực | Đơn vị đào tạo thuê ngoài | B1 thay được điều phối đào tạo, **không thay được xây dựng giáo trình chuyên sâu**. |
| A10 Hồ sơ & Dữ liệu | **A9** (phụ trách nghiệp vụ cơ bản) | DCC của BQLDA | A9 giữ được hồ sơ cơ bản; **dashboard/KPI và NCR/CAPA chuyên sâu cần A10 hoặc dịch vụ dữ liệu**. **A10 quá tải (97% tải, 60 giao dịch/tuần; 100 giao dịch/tuần → 128% — v4-review §2.6): DCC BQLDA hỗ trợ giao dịch cơ bản + A9 hỗ trợ khi cao điểm.** Nếu sau 3 tháng vận hành mà A10 vẫn >100% liên tục → bổ sung 1 admin (vượt trần 12 — cần anh quyết riêng) hoặc thuê dịch vụ dữ liệu ngoài. |
| B1 Trưởng khu LNG | **B2** (nếu đủ năng lực LNG) | Tư vấn giám sát | B2 chỉ thay được B1 nếu **đã được đào tạo chéo về LNG (lạnh sâu, không gian hạn chế)** — **đào tạo chéo là điều kiện tiên quyết, phải làm từ GĐ1** (v4-review §7.1). |
| B2 Trưởng khu Nhà máy điện | **B1** | Tư vấn giám sát | Như trên — B1 thay B2 cần đào tạo chéo về điện cao thế/thử áp (từ GĐ1). |
| B3 Trưởng khu Biển | **A2** (điều phối) | Tư vấn HSE biển (Marine HSE Consultant) | A2 điều phối được, **không thay được chuyên môn biển (nạo vét, mặt nước, thời tiết)** — biển cao điểm bắt buộc tư vấn biển. |
| SEC Security Coordinator | Người được BQLDA phân công (V4A) / **A2** (V4B, quản trị) | Quản lý dịch vụ bảo vệ | Quản lý dịch vụ bảo vệ thi hành được, **không thay được quản trị an ninh (hợp đồng, đánh giá rủi ro, điều tra)**. |

### 4.2. Quy tắc kích hoạt backup

1. **Ủy quyền bằng văn bản, có thời hạn, có phạm vi:** backup chỉ có quyền A của người chính khi có văn bản ủy quyền ghi rõ: người được ủy quyền, việc được ủy quyền, thời hạn, giới hạn. Ủy quyền miệng không có hiệu lực trong hệ thống (quyền A không tự chuyển khi người chính vắng).
2. **Ngưỡng kích hoạt (v4-review §10.2):** 1 vị trí trống >2 tuần (nghỉ phép dài/ốm/nghỉ việc) → kích hoạt backup matrix + tư vấn dự phòng; nếu >1 tháng → tuyển thay thế (A1 quyết).
3. **Hiện trường không còn dư (v4-review §7.2):** nhóm hiện trường 3 người đã ~99% tải; 1 người nghỉ phép → 148,8%; 1 nghỉ + 1 xử lý sự cố → 297,7%. Khi đó: huy động tư vấn giám sát dự phòng (khung đã ký) **hoặc** dời việc trọng yếu (điều phối SIMOPS) — không làm "mù". 2 khu cùng có việc trọng yếu (cẩu lớn Z2 + thử áp Z3) → dời 1 việc.
4. **Lịch trực luân phiên hiện trường (v4-review §3.3):** trực luân phiên 3 người **A2 → B1 → B2**, mỗi người 1 tuần trong 3 tuần. Người trực trong tuần đó là đầu mối ca đêm/cuối tuần (điện thoại trực, quyết định dừng việc ban đêm, chỉ huy ứng phó ban đầu). Sau một đêm có gọi ra hiện trường >2 giờ → người trực được nghỉ bù 1 ngày làm việc trong tuần sau. Tối đa 2 lần gọi ra/tuần; vượt thì A1 kích hoạt hỗ trợ. Kiểm tra đột xuất ca đêm 2–3 lần/tuần do người trực trong tuần thực hiện, **thay cho** một phần tuần tra ngày của người đó trong tuần trực (đổi việc, không cộng thêm giờ). A2 không trực quá 1 tuần trong 3 — không còn "on-call 24/7 cố định".
5. **Phân cấp sự cố (v4-review §3.3):** Cấp 1 — trưởng khu vực chỉ huy, A2 rà soát trong báo cáo ngày; Cấp 2 — A2 chủ trì điều tra (7 ngày), B1 thay A2 điều hành hiện trường; Cấp 3 — **A1 trực tiếp chỉ huy**, điều tra viên độc lập, A2 được giải phóng khỏi điều hành hằng ngày, **B1 điều hành hiện trường**.

### 4.3. Ma trận backup theo hệ thống (để cấu hình quyền)

| Khi vắng | Quyền A chuyển cho (có ủy quyền bằng văn bản) | Quyền A KHÔNG chuyển (phải chờ người chính hoặc leo thang A1) |
|---|---|---|
| A1 | A2: dừng việc, gỡ dừng, phê duyệt HSSE Plan/SWMS (theo P-2), họp HSSE | Ngoại lệ Do Not Use (quá 1 tuần), quyết định cấp GĐDA, đối ngoại cấp dự án |
| A2 | B1: điều hành hiện trường, chủ trì SIMOPS, rà soát giấy phép rủi ro cao | Điều tra sự cố phức tạp, quản lý nhà thầu cấp cao, bấm "cho phép làm việc" (trừ ủy quyền riêng) |
| A4 | A2 (≤1 tuần): chủ trì SIMOPS, kiểm chứng PTW lấy mẫu | Đóng NCR do chính A2 phát hiện; SIMOPS quá 1 tuần (kích hoạt tư vấn) |
| A6 | A1: giữ hệ thống ngắn hạn (không phê duyệt verdict từ audit do mình làm) | Audit độc lập, tiền kiểm chuyên sâu |
| A10 | A9: hồ sơ cơ bản, MDR giao dịch cơ bản | Dashboard/KPI, NCR/CAPA chuyên sâu |
| B1/B2 | B2/B1 (nếu đã đào tạo chéo từ GĐ1) | Chuyên môn khu vực chưa đào tạo chéo (LNG ↔ điện) |
| B3 | A2 (điều phối) | Chuyên môn biển |
| SEC | Người BQLDA phân công (V4A) | Quản trị an ninh (hợp đồng, đánh giá rủi ro, điều tra) |

---

## 5. Quyết định còn cần anh chốt (liên quan trực tiếp file này)

| # | Quyết định | Ảnh hưởng | Đề xuất trong file (không phải quyết định thay anh) |
|---|---|---|---|
| Q1 | Mode từng gói thầu | RACI dòng 1.2; mọi workflow file 06 | Mặc định Mode 2; Mode 1 cho gói bảo trì/sửa đổi nhỏ trong khu vực vận hành; Mode 3 chỉ mua hàng/hàng hoá |
| Q2 | Bộ tiêu chí tiền kiểm + thang điểm + ngưỡng; thang điểm scorecard + ngưỡng Do Not Use | RACI §1.2, §1.8; quyền A6 trên Prequalification/Scorecard | Mẫu 423-01 (CHƯA đối chiếu bản chính thức); điểm 0 ở bất kỳ mục nào = Không đạt |
| Q3 | **Ai quyết cái gì (RACI vận hành)** — ai bấm "cho phép làm việc" (P-A/P-B/P-C); ai đóng NCR (A4 — đề xuất); ai quyết ngoại lệ Do Not Use (A1 — mặc định đề xuất; có cần GĐDA đồng phê duyệt không); đầu mối SWMS (P-1/P-2/P-3) | RACI dòng 4.2, 4.3, 6.19, 8.4, 8.5; ma trận quyền dòng SWMS, NCR, MoC, Contract | P-A: A2 cho phép thông thường, A1 cho phép khi có điều kiện; A4 đóng NCR; A1 quyết Do Not Use; SWMS: chưa chọn phương án |
| Q5 | Thứ tự xây mới quy trình thiếu (0200V, 0002V, NCR/CAPA, bridging, đánh giá cuối, rút quân) | RACI dòng 6.1–6.2 (PTW), 6.35–6.36 (audit), 6.18–6.20 (NCR/CAPA) | (1) 0200V + (2) 0002V; (3) NCR/CAPA; (4) bridging; (5) đánh giá cuối + rút quân |
| Q6 | Ngưỡng KPI + tần suất audit + phân cấp NCR | RACI dòng 6.34–6.36, 6.37; quyền A6 trên Audit/Scorecard | Phân cấp Major/Minor/Observation (PROPOSED); audit EPC hằng tháng (kiểm tra theo mẫu) + audit độc lập hằng năm |
| — | Chọn V4A hay V4B (ảnh hưởng SEC: ngoài biên chế báo cáo A1 vs trong biên chế báo cáo A2) | RACI dòng 6.29 (A = A1 theo V4-A); Backup Matrix dòng SEC | Khuyến nghị V4A (v4-review §5.4) — file này ghi theo V4-A |
| — | Đào tạo chéo B1↔B2 (LNG ↔ điện) từ GĐ1 — điều kiện tiên quyết để backup B1/B2 vận hành | Backup Matrix §4.1 dòng B1/B2 | Đưa vào yêu cầu tuyển dụng (v4-review §13.7) |
| — | BQLDA có cam kết bố trí SEC trước T1 không (nếu chọn V4A) | RACI dòng 6.29–6.30; quyền SEC | Ghi vào quyết định phê duyệt định biên (v4-review §5.4) |

## 6. Nguồn trích dẫn chính (để đối chiếu)

- v4-review §6 (RACI dòng 385–454) — RACI cấp Ban/EPC/Tư vấn/Ban Kỹ thuật/HR/Dịch vụ; nguyên tắc Mode 2; tư vấn chỉ C; HR giữ A ở cộng đồng/lao động.
- v4-review §7.1 (Backup Matrix) + §7.2 (Stress Test) + §7.3 (Scenario Test) — backup theo năng lực thật; hiện trường ~99% tải; 1 nghỉ phép → 148,8%.
- v4-review §3.3 (dòng 280–304) — sửa quá tải A2: lịch trực luân phiên A2→B1→B2; phân cấp sự cố 3 cấp; B1 là Phó ban thay thế.
- v4-review §2.2–§2.6 — tải từng vị trí (A2 89% V4A / 102% V4B; A4 92%; A6 84%; A10 97% → 128% khi 100 giao dịch/tuần; A3 GĐ3 PSSR ~106%).
- v4-review §4 — SEC: V4A ngoài biên chế, BQLDA bố trí, báo cáo A1, 55 tr/tháng, từ T1; V4B trong biên chế, báo cáo A2, từ T7.
- dau-viec-hse-thi-cong.md — 12 nhóm đầu việc, ~50 đầu việc; nhịp vận hành; gợi ý nối đầu việc → vai trò.
- quan-ly-nha-thau-nghien-cuu.md §6.5 Q1–Q8 — quyết định cần anh chốt; §6.6 — thang kỷ luật 0230 (luồng riêng); §4 — vòng đời 8 giai đoạn.
- NSRP-0250 / 0100 / 0120 / 0230 / 0001 / 0004 / 0210 — như file 06 §4.5.

---

## 7. Thiết kế bảo mật vận hành — phía phân quyền (P0-07, V1.1 — 11/12/2026)

Chi tiết kiến trúc đầy đủ (cơ chế tầng hệ thống) xem **file 04 §7.4**; mục này ghi các quy tắc phân quyền mà API / RLS phải thực thi, để file 04 và file 07 không định nghĩa vênh nhau. Quy tắc dữ liệu cá nhân `Worker.national_id_hash` (RC-15): xem văn bản thay thế đầy đủ tại **file 04 §7.4** — văn bản cũ trong file 05 §6 hàng RC-15 không còn áp dụng.

| # | Mục | Cơ chế | Vị trí áp dụng | Điều kiện kích hoạt |
|---|---|---|---|---|
| 1 | **RLS — phân quyền tầng dữ liệu** | Mọi truy vấn qua API đều kèm điều kiện vai trò + hợp đồng + khu vực + giai đoạn vòng đời; EPC/NTP chỉ thấy dữ liệu của mình; SEC chỉ phần an ninh; TVĐL chỉ phạm vi được giao; kiểm tra ở tầng dữ liệu (Postgres RLS), không chỉ ở giao diện | Mọi bảng có `contractor_id` / khu vực / vòng đời; file 04 §7.1 | Mọi request đã đăng nhập; request không có ngữ cảnh hợp đồng/khu vực hợp lệ → từ chối |
| 2 | **Phân quyền đa hợp đồng** | Quyền tính theo từng hợp đồng (User–Contract), không theo tài khoản chung; một user có thể thuộc nhiều hợp đồng (EPC nhiều gói; B1/B2 thay khu vực); chuyển hợp đồng phải đổi ngữ cảnh rõ ràng, ghi log | Bảng `User` + `ContractWorkerAssignment` (PROPOSED) + RLS | Khi user có >1 hợp đồng, hoặc được giao khu vực tạm thời |
| 3 | **Quản lý ủy quyền (delegation)** | Ủy quyền bằng văn bản, có thời hạn + phạm vi + việc cụ thể, lưu có cấu trúc trong thực thể `Delegation` ★ (PROPOSED); hết hạn tự thu hồi; ủy quyền miệng không có hiệu lực; quyền A không tự chuyển khi người chính vắng; ủy quyền không được ủy quyền tiếp | File 07 §4.2–§4.3; API kiểm tra `Delegation` còn hiệu lực trước mỗi quyết định A | Khi người giữ quyền A vắng / khi tạo ủy quyền; kiểm tra hiệu lực tại thời điểm quyết định, không phải lúc đăng nhập |
| 4 | **Chống phê duyệt đồng thời** | Một quyết định thẩm quyền chỉ thực hiện một lần: khóa lạc quan bằng phiên bản bản ghi + kiểm tra trạng thái hiện tại trong cùng một giao dịch; hai người cùng bấm phê duyệt → chỉ người đầu tiên thành công, người sau nhận "đã có quyết định" + xem quyết định đó; không tạo hai AuditTrailEntry phê duyệt cho cùng một chuyển đổi | Mọi chuyển đổi cần A (SWMS, stage-gate, đóng NCR, Do Not Use, MoC) | Khi có 2 yêu cầu phê duyệt cùng bản ghi trong cùng cửa sổ thời gian |
| 5 | **Quản lý phiên bản file** | HSSE Plan / SWMS / JSA / bridging có số phiên bản + người ban hành + ngày phê duyệt + trạng thái (hiệu lực / hết hiệu lực / thay thế); chỉ phiên bản hiệu lực được dùng làm căn cứ; phiên bản bị từ chối không được sửa — nộp phiên bản mới; file trong Object Storage, DB chỉ lưu metadata + đường dẫn không đoán được | `Document` + `SWMS` + `HSEPlan`; FRS PF-07.2 | Mỗi lần nộp / sửa / phê duyệt / thay thế tài liệu |
| 6 | **Audit trail** | Append-only: mọi tạo/sửa/phê duyệt/từ chối/xóa đều ghi ai / lúc nào / làm gì / giá trị trước → sau; không UPDATE/DELETE ở tầng DB (revoke quyền + trigger chặn); không ai sửa/xóa, kể cả A1; mọi lần xóa (D) đều sinh AuditTrailEntry kèm lý do; cả lần đọc dữ liệu nhạy cảm cũng ghi log truy cập | `AuditTrailEntry` + mọi thực thể; FRS PF-07.1 | Mọi hành động ghi dữ liệu; mọi lần đọc dữ liệu nhạy cảm (hash, hồ sơ cá nhân) |
| 7 | **Offline synchronization** | Local-first (file 04 §3.4): bản ghi offline có UUID sinh trên thiết bị + dấu thời gian + người tạo; outbox theo thứ tự thời gian (`pending → syncing → synced / conflict`); xung đột cập nhật cùng bản ghi không ghi đè tự động — giữ cả hai phiên bản, đánh dấu xung đột, A10/A6 phân xử bằng tay, quyết định ghi AuditTrailEntry; lệnh gỡ Stop Work và các quyết định thẩm quyền không được tạo offline | Mobile/iPad hiện trường; FRS PF-08.2 | Khi thiết bị có mạng trở lại; khi hai bản cập nhật cùng bản ghi vênh nhau |
| 8 | **Idempotency** | Mọi thao tác ghi có khóa idempotency (mã bản ghi + mã yêu cầu duy nhất): gửi lại cùng mã → server chỉ nhận 1 lần, trả kết quả lần đầu; áp dụng cho đồng bộ offline, nộp hồ sơ, bấm phê duyệt (bấm 2 lần không tạo 2 quyết định) | API ghi + outbox; FRS PF-08.2 | Khi request lặp lại (mất mạng gửi lại, người dùng bấm đúp, retry tự động) |
| 9 | **Notification retry** | Thông báo (nhắc trước hạn, leo thang) lưu lịch sử trong `Notification` ★ (PROPOSED): ai nhận / khi nào / qua kênh nào / đã đọc chưa; gửi thất bại → retry có giới hạn rồi leo thang khi vẫn thất bại (số lần retry + cửa sổ chờ là tham số, chờ Q-KT2); thông báo khẩn chưa được xác nhận đã đọc trong thời hạn do Requirement Register quy định → leo thang lên cấp trên | `Notification` ★; FRS PF-05.5; file 09 §4 | Khi gửi thông báo thất bại; khi thông báo khẩn chưa được xác nhận đã đọc |
| 10 | **Backup / restore** | Sao lưu tự động phía nhà cung cấp (phương án A); khôi phục theo điểm (point-in-time); kiểm thử khôi phục định kỳ: dữ liệu đầy đủ, không mất bản ghi đã đóng; RPO ≤24h / RTO ≤4h / khả dụng 99% là **mục tiêu demo đã chốt (Q-KT1)**; SLA nghiêm ngặt hơn cho vận hành thật vẫn phải đánh giá riêng — **PENDING PROJECT APPROVAL** (không phải cam kết của nhà cung cấp) | Database vận hành + Object Storage; file 04 §7.3 | Theo lịch sao lưu; khi mất dữ liệu / sự cố hạ tầng |

---

*Hết file 07. File đi kèm: `06-workflow-state-machine.md` (Workflow & State Machine).*
