# DANH MỤC ĐẦU VIỆC VÀ MA TRẬN CHỨC NĂNG
# CONTRACTOR COMMAND CENTER — DỰ ÁN LNG NGHI SƠN (PHÍA CHỦ ĐẦU TƯ)

| | |
|---|---|
| **Dự án** | LNG Nghi Sơn — Hệ thống điều hành nhà thầu phía chủ đầu tư |
| **Tài liệu** | 03 — Danh mục đầu việc và ma trận chức năng (đi cùng `01-brs.md`, `02-frs.md`) |
| **Trạng thái** | **DRAFT — CHỜ ANH DUYỆT.** Tài liệu thiết kế, không phải quy trình vận hành chính thức. |
| **Ngày** | 11/12/2026 |
| **Mô hình vận hành** | IOGP 423 Mode 2 mặc định; Mode từng gói thầu quyết bằng văn bản (BRS Q1 còn mở) |
| **Ban HSSE** | Phương án V4-A: 12 người (A1, A2, A3, A4, A6, A7, A8, A9, A10, B1, B2, B3) + SEC ngoài biên chế, BQLDA bố trí, báo cáo A1 |
| **Quy mô dùng để mock test** | **GIẢ ĐỊNH: 45 nhà thầu, 3.000 lao động, 5 khu vực, 12 nhân sự Ban HSSE.** |
| **Phiên bản** | **V1.1 — 11/12/2026 (P0-01/P0-02).** Xem “Thay đổi V1.1” ngay dưới đây. |

## Thay đổi V1.1 — 11/12/2026 (P0-01/P0-02 — verdict Independent Design Review)

**Mô hình hợp đồng mới (file 05):** pháp nhân (`Contractor`) tách khỏi hợp đồng (`Contract`) và quan hệ thầu phụ theo từng hợp đồng (`ContractRelationship`); vòng đời + Stage-Gate + quân số theo từng hợp đồng, không còn một lifecycle chung cấp nhà thầu; scorecard chấm theo hợp đồng trước rồi tổng hợp cấp pháp nhân. Các đầu việc dưới đây bị ảnh hưởng:

| Đầu việc | Thay đổi V1.1 |
|---|---|
| 2.1 | Tiền kiểm theo từng cặp (nhà thầu, hợp đồng) — `Prequalification` (không đổi bản chất, ghi rõ theo từng hợp đồng). |
| 2.2 | Stage-Gate theo từng hợp đồng, có lịch sử đánh giá + bằng chứng từng mục R1–R14 (`GateAssessment` + `GateItem`). |
| 2.4 | Đình chỉ theo hợp đồng (`Contract.lifecycle_state = Tạm đình chỉ`), không đình chỉ cả pháp nhân. |
| 5.3 | Kiểm chứng kiểm soát trọng yếu có lịch sử đầy đủ (`ControlVerificationRecord`). |
| 12.1 | TRIR/LTIR: tổng giờ lấy từ `WorkHoursRecord` theo tuần/hợp đồng; tính được TRIR theo hợp đồng rồi mới toàn dự án. |
| N-05 | **Viết lại:** khai báo & phê duyệt thầu phụ theo từng hợp đồng (`ContractRelationship`); cùng một thầu phụ làm được cho nhiều EPC; trạng thái phê duyệt theo từng hợp đồng. |
| N-10 | Rút quân theo từng hợp đồng (`Demobilization` đã gắn `contract_id`). |
| N-11 | **Viết lại:** đánh giá cuối hợp đồng + xếp hạng lại theo hợp đồng trước, rồi tổng hợp cấp pháp nhân (`Scorecard` 2 cấp). |
| N-15…N-18 | **MỚI (xem §13):** ca kíp + phân công lao động (N-15); giờ làm việc theo tuần/hợp đồng (N-16); sổ phê duyệt thống nhất (N-17); lịch sử phiên bản ngưỡng (N-18). |

**Tổng số đầu việc: 70 → 74** (56 gốc + v4, 18 đầu việc mới N-01…N-18). OWNER DECISION V1.1 đã có trong tay (file `owner-decision-v1.1-source.md`, 11/12/2026 — 32 quyết định); các giá trị thuộc phạm vi file này (Q12 mốc báo cáo sự cố, (b) trọng số scorecard, Q6 ngưỡng KPI) đã áp dụng — xem §16 Q6, N-11, §15 N-12. Các quyết định thuộc file khác xem Decision Register, không bịa thêm.

## Quy ước

- **Nguồn đầu việc gốc:** `dau-viec-hse-thi-cong.md` (10/12/2026) — 12 nhóm, ~50 đầu việc (đếm chính xác: **51 đầu việc**). Mã giữ nguyên số hiệu gốc (1.1–12.4) để đối chiếu.
- **Đầu việc bổ sung từ v4-review:** đánh dấu **[v4-MỚI]** — 6 đầu việc (1.6, 3.6, 3.7, 4.7, 11.1, 11.2). Lưu ý: đầu việc 11.1 cũ trong dau-viec ("kiểm soát ra vào, an ninh khu lưu trú") đã được **hấp thụ vào 11.1 mới** (quản trị an ninh) — tổng sau bổ sung v4 là **56 đầu việc** (khớp v4-review §1).
- **Đầu việc MỚI do công cụ tạo ra:** mã **N-01…N-18**, mỗi đầu việc ghi rõ căn cứ (IOGP 423 hoặc khoảng trống G1–G12 của GĐ0 §5) + nhãn **PROPOSED** (trừ N-13 có căn cứ VERIFIED trong NSRP-0120 §6 — vẫn là đầu việc mới so với danh sách dau-viec). **Không bịa đầu việc không có căn cứ.**
- **Giai đoạn vòng đời:** 1 Planning · 2 Prequalification · 3 Tender & award · 4 Pre-mobilization · 5 Mobilization · 6 Execution · 7 De-mobilization · 8 Final evaluation & close-out (IOGP 423 v3.00).
- **Phân hệ:** 1–12 theo BRS §6.
- **Vai trò chính:** theo V4-A. Khi dau-viec ghi vai trò theo bản tiền-V4 (ví dụ: A9 gộp đào tạo+dữ liệu; B3 kiêm 3 khu; B4/B5), tài liệu này **ghi theo V4-A** và chú thích chỗ khác.
- **Tần suất / bên chính:** giữ nguyên từ dau-viec, trừ chỗ v4-review đã sửa (ghi rõ).
- **Phân loại:** VERIFIED / ASSUMPTION / PROPOSED / TO BE CONFIRMED như BRS.
- **Mâu thuẫn mốc thời gian sự cố:** dau-viec nhóm 6 ghi "báo cáo sơ bộ 24h, điều tra chính thức 7–14 ngày" — **không khớp NSRP-0120 §6 (4h/5 ngày/20 ngày/60 ngày)**. Tài liệu này **lấy 0120 làm chuẩn** (BRS M1); mốc 24h và 7–14 ngày ghi TO BE CONFIRMED (BRS Q12).

## Lưu ý về bao phủ phân hệ — ứng phó khẩn cấp không có phân hệ riêng

12 phân hệ không có phân hệ dành riêng cho ứng phó khẩn cấp. Các đầu việc nhóm 7 (ứng phó khẩn cấp) được phân bổ: 7.1 → phân hệ 10 (kế hoạch là tài liệu, rà soát 6 tháng/lần); 7.2 → phân hệ 9 (diễn tập là đào tạo/thực hành năng lực); 7.3 → phân hệ 9 (đội PCCC là nhân lực/thiết bị); 7.4 → phân hệ 8 (phối hợp khi có sự cố). Đây là **điểm cần anh lưu ý khi duyệt BRS**: nếu muốn ứng phó khẩn cấp có màn hình điều hành riêng (ví dụ: trạng thái đội PCCC, vị trí xe cứu thương, diễn tập sắp tới) thì cần tách thành phân hệ 13 hoặc bổ sung module con trong phân hệ 9 — **chưa quyết, ghi nhận ở đây, không tự thêm phân hệ**.

---

## 1. DANH MỤC ĐẦU VIỆC — NHÓM 1: HỆ THỐNG QUẢN TRỊ HSE CỦA CHỦ ĐẦU TƯ

| Mã | Đầu việc | Giai đoạn | Phân hệ | Vai trò chính | Tần suất | Bên chính |
|---|---|---|---|---|---|---|
| 1.1 | Viết **HSE Specification** cho gói thầu EPC (yêu cầu HSSE nhà thầu phải đáp ứng) | 1 | 3 | A1 (sở hữu) + A6 (soạn) | GĐ0, rà soát khi có gói thầu mới | CĐT |
| 1.2 | Xây & duy trì **hệ thống quản lý HSE của chủ đầu tư** (LNG-0004) + 59 quy trình áp dụng cho dự án | 1–8 (xuyên suốt) | 10 | A6 | GĐ0 lập; rà soát 6 tháng/lần | CĐT |
| 1.3 | Đặt & theo dõi **mục tiêu: 0 tử vong, TRIR <0,18** / 200.000 giờ công (NSRP-0001 §1.2 — VERIFIED là mục tiêu trong quy trình; PROPOSED làm chuẩn ngành) | 6 | 1, 11 | A1 | Theo dõi hằng tháng | CĐT |
| 1.4 | Lập **bridging document** nối HSE-MS của EPC với HSE-MS của chủ đầu tư | 3–4 | 3, 4 | A6 | GĐ1, mỗi EPC 1 bản | CĐT + EPC |
| 1.5 | Rà soát hệ thống sau sự cố nghiêm trọng / thay đổi lớn (MOC) | 6 | 12 | A6 → A1 phê duyệt | Khi có sự kiện | CĐT |
| 1.6 | **[v4-MỚI]** Rà soát chéo hệ thống (cross-audit): A6 không tự audit quy trình do chính mình xây — audit độc lập hằng năm + cross-audit quý | 6 | 7 | A6 (điều phối); A3 audit quy trình PTW, A6 audit quy trình giám sát hiện trường | Quý (cross-audit); năm (độc lập) | CĐT (+ tư vấn audit độc lập) |

## 2. NHÓM 2: TIỀN KIỂM & QUẢN LÝ NHÀ THẦU

| Mã | Đầu việc | Giai đoạn | Phân hệ | Vai trò chính | Tần suất | Bên chính |
|---|---|---|---|---|---|---|
| 2.1 | Xây **tiêu chí tiền kiểm + chấm điểm HSE** cho EPC và nhà thầu phụ | 2 | 3 | A6 | GĐ0 | CĐT |
| 2.2 | **Phê duyệt trước khi huy động:** sơ đồ tổ chức HSSE, biện pháp thi công, JSA của EPC (NSRP-0100, NSRP-0250) — không đủ năng lực thì không được vào công trường. **V1.1:** Stage-Gate theo từng hợp đồng — mỗi hợp đồng có lịch sử đánh giá + bằng chứng từng mục R1–R14 (`GateAssessment` + `GateItem`, file 05 §9) | 4 | 4 | A2 (quyết); EPC nộp | Mỗi nhà thầu, trước huy động | CĐT phê duyệt; EPC nộp |
| 2.3 | Xác minh **nhân sự HSE chủ chốt của EPC** đúng cam kết thầu (tỉ lệ 1:50/ca — NSRP-0250 §5.6, VERIFIED, tầng thi hành nhà thầu) | 4–5 | 4 | A2 + A6 | Trước huy động + kiểm tra lại hằng quý | CĐT |
| 2.4 | Xử lý **không tuân thủ** (cảnh báo, phạt, đình chỉ nhà thầu) — NSRP-0230. **V1.1:** đình chỉ theo hợp đồng (`Contract.lifecycle_state = Tạm đình chỉ` + ghi trạng thái trước khi đình chỉ), không đình chỉ cả pháp nhân | 6 | 8 | A2 (đề xuất); A1 (quyết đình chỉ) | Khi phát sinh | CĐT |
| 2.5 | **Họp HSSE tuần** (CĐT + EPC + nhà thầu phụ); **họp quản lý HSSE tháng**; họp tiến độ tuần (HSSE là nội dung đầu tiên — NSRP-0004 §6) | 6 | 1 | A1 (chủ trì họp tuần); A2 (chuẩn bị) | Tuần / tháng | CĐT chủ trì |

## 3. NHÓM 3: GIẤY PHÉP LÀM VIỆC (PTW) & ĐIỀU PHỐI SIMOPS

| Mã | Đầu việc | Giai đoạn | Phân hệ | Vai trò chính | Tần suất | Bên chính |
|---|---|---|---|---|---|---|
| 3.1 | Vận hành **hệ thống PTW toàn công trường** — một đầu mối, nối ngang 5 khu vực | 6 | 5 | A4 (kiểm chứng hệ thống, không ký giấy phép thường quy thay EPC — v4-review §2.3; EPC cấp thường quy) | Hằng ngày | CĐT (kiểm chứng) + EPC (cấp phép thường quy) |
| 3.2 | **Họp SIMOPS hằng ngày** — điều phối công việc đồng thời, không cho 2 việc trọng yếu cùng giờ nếu không đủ người chứng kiến | 6 | 5 | A4 (chủ trì); A2 (quyết dời việc) | Hằng ngày | CĐT chủ trì; EPC tham gia |
| 3.3 | Cấp & kiểm soát PTW cho công việc nguy hiểm: làm việc trên cao (LNG-0510), không gian hạn chế (LNG-0520), hàn cắt (LNG-0540), nâng hạ (LNG-0530), điện (LNG-0430), chụp X-quang (LNG-0545), phun hạt mài (LNG-0560), làm việc trên mặt nước (LNG-0515) | 6 | 5 | A4 (kiểm chứng); EPC cấp phép thường quy; A2 rà soát giấy phép rủi ro cao | Hằng ngày | CĐT kiểm chứng; EPC thực hiện |
| 3.4 | **JSA** cho từng công việc (NSRP-0100, luồng 8 bước — VERIFIED) + **START** trao đổi rủi ro mỗi sáng tại tổ đội (NSRP-0110) | 6 | 5 | EPC làm; B1/B2/B3 kiểm tra mẫu (CĐT) | Hằng ngày | EPC làm; CĐT kiểm tra mẫu |
| 3.5 | Kiểm soát **PPE** (NSRP-0240) — đúng chủng loại, đúng công việc | 6 | 5, 7 | EPC cấp phát; B1/B2/B3 kiểm tra | Hằng ngày | EPC cấp phát; CĐT kiểm tra |
| 3.6 | **[v4-MỚI]** Quản lý giao diện nhà thầu (interface register, xung đột khu vực, cô lập năng lượng, bàn giao khu vực) | 6 | 5 | A4 | Hằng ngày / tuần | CĐT |
| 3.7 | **[v4-MỚI]** Kiểm chứng hiệu quả hệ thống cấp phép (chỉ số: giấy phép quá hạn, vi phạm, thời gian chờ) | 6 | 5 | A4 | Tuần (báo cáo chỉ số) | CĐT |

## 4. NHÓM 4: GIÁM SÁT HIỆN TRƯỜNG, KIỂM TRA & DỪNG VIỆC

| Mã | Đầu việc | Giai đoạn | Phân hệ | Vai trò chính | Tần suất | Bên chính |
|---|---|---|---|---|---|---|
| 4.1 | **Tuần tra hiện trường hằng ngày** + kiểm tra theo mẫu dựa trên rủi ro (không dàn đều — dồn về khu có việc trọng yếu) | 6 | 7 | B1/B2/B3 | Hằng ngày | CĐT (assurance) + EPC (verification) |
| 4.2 | Kiểm tra chuyên đề: giàn giáo (LNG-0400), rào chắn (LNG-0405), dụng cụ cầm tay (LNG-0410), thiết bị di động/nặng (LNG-0425), bình khí (LNG-0550), vật liệu nguy hiểm (LNG-0450) | 6 | 7 | B1/B2/B3 | Theo lịch tuần/tháng | CĐT kiểm tra; EPC tự kiểm tra |
| 4.3 | Kiểm soát **giao thông nội bộ** (LNG-0300, LNG-0301) + **vận chuyển đường biển** (LNG-0302) | 6 | 7 | EPC; B1/B2/B3 kiểm tra mẫu (B3 chuyên trách biển Z1) | Hằng ngày | EPC; CĐT kiểm tra mẫu |
| 4.4 | Vệ sinh công trường, khu vệ sinh & ăn uống (LNG-0590) | 6 | 7 | EPC; B1/B2/B3 kiểm tra | Hằng tuần | EPC; CĐT kiểm tra |
| 4.5 | **Kiểm tra đột xuất ca đêm / cuối tuần** (2–3 lần/tuần khi có việc rủi ro cao ban đêm) | 6 | 7 | Người trực trong tuần (lịch trực luân phiên A2→B1→B2 — v4-review §3.3) | Theo lịch | CĐT |
| 4.6 | **Quyền dừng việc** — đường đi thẳng: cán bộ hiện trường → trưởng khu vực → Phó → Trưởng ban, không qua EPC | 6 | 8 | B1/B2/B3 → A2 → A1 | Khi phát sinh | CĐT |
| 4.7 | **[v4-MỚI]** Trực đêm / trực cuối tuần theo lịch luân phiên có tên người trực + bàn giao ca bằng văn bản | 6 | 1, 7 | A2 → B1 → B2 (luân phiên 1 tuần/3) | Theo lịch trực | CĐT (trực) + EPC (HSE ca đêm) |

## 5. NHÓM 5: AN TOÀN QUY TRÌNH LNG

| Mã | Đầu việc | Giai đoạn | Phân hệ | Vai trò chính | Tần suất | Bên chính |
|---|---|---|---|---|---|---|
| 5.1 | **HAZOP / QRA / SIL** — thẩm định thiết kế an toàn, theo dõi close-out khuyến nghị HAZOP | 1–6 (GĐ1–GĐ2) | 6 | A3 | GĐ1–GĐ2 | CĐT (chuyên gia) + EPC/tư vấn |
| 5.2 | **PSSR** (kiểm tra an toàn trước khởi động) từng gói + **MOC** (quản lý thay đổi) | 6–8 (PSSR GĐ3; MOC liên tục) | 6, 12 | A3 | GĐ3 (PSSR); liên tục (MOC) | CĐT |
| 5.3 | Quản lý rủi ro đặc thù LNG: **BOG, rollover, RPT**, lạnh sâu. **V1.1:** mỗi lần kiểm chứng kiểm soát trọng yếu lưu một dòng lịch sử (`ControlVerificationRecord` — file 05 §9) | 6 | 6 | A3 | Liên tục | CĐT |
| 5.4 | Giám sát **thử thủy lực** (LNG-0911), **nạo vét** (LNG-0916), **quản lý biển** (LNG-0918) | 6 | 6, 7 | A3 + B3 (biển) | Theo tiến độ thi công | EPC thi công; CĐT chứng kiến |

## 6. NHÓM 6: QUẢN LÝ SỰ CỐ & ĐIỀU TRA

| Mã | Đầu việc | Giai đoạn | Phân hệ | Vai trò chính | Tần suất | Bên chính |
|---|---|---|---|---|---|---|
| 6.1 | **Báo cáo sự cố / suýt tai nạn** — mốc theo NSRP-0120 §6: thông báo ban đầu **4h** (lớn/tiềm năng cao) / tạm thời **5 ngày** / cuối cùng **20 ngày** / hành động khắc phục **60 ngày** (VERIFIED; mốc 24h trong dau-viec và 0250 §10 — TO BE CONFIRMED, BRS Q12) | 6 | 8 | EPC báo cáo; A2/A10 tiếp nhận | Khi phát sinh | EPC báo cáo; CĐT tiếp nhận |
| 6.2 | **Điều tra chính thức** + theo dõi hành động khắc phục tới khi đóng (mốc 0120: cuối cùng 20 ngày, khắc phục 60 ngày; dau-viec ghi 7–14 ngày — **không khớp 0120, lấy 0120 làm chuẩn**, TO BE CONFIRMED) | 6 | 8 | A2 chủ trì (cấp 2); A1 chỉ huy (cấp 3) + điều tra viên độc lập | Khi phát sinh | CĐT chủ trì; EPC phối hợp |
| 6.3 | **Họp Ủy ban HSSE** định kỳ + kiểm tra thực địa trước mỗi cuộc họp | 6 | 1, 8 | A1/A2 | Định kỳ | CĐT + EPC |

## 7. NHÓM 7: ỨNG PHÓ KHẨN CẤP

| Mã | Đầu việc | Giai đoạn | Phân hệ | Vai trò chính | Tần suất | Bên chính |
|---|---|---|---|---|---|---|
| 7.1 | Duy trì **kế hoạch ứng phó khẩn cấp** (LNG-0130) + **ứng phó tràn đổ** (LNG-0160) | 6 | 10 | A8 (sở hữu) + A1 phê duyệt | Rà soát 6 tháng/lần | CĐT |
| 7.2 | **Diễn tập theo quý** (cháy LNG giả định, rò rỉ khí, sơ tán) | 6 | 9 | A8 (tổ chức) | 4 đợt/năm | CĐT tổ chức; EPC tham gia |
| 7.3 | Duy trì **đội PCCC cơ sở** (tối thiểu 25 thành viên kiêm nhiệm — NĐ 105/2025 Điều 20, TO BE CONFIRMED diện đội chuyên ngành) + thỏa thuận chuyển viện với bệnh viện địa phương | 6 | 9 | A8 (điều phối) | Liên tục | EPC cung cấp lực lượng; CĐT giám sát |
| 7.4 | Phối hợp cơ quan chức năng (PCCC, Ban QL KKT, Sở Xây dựng) khi có sự cố | 6 | 8 | A1/A2 | Khi phát sinh | CĐT |

## 8. NHÓM 8: ĐÀO TẠO & NĂNG LỰC

| Mã | Đầu việc | Giai đoạn | Phân hệ | Vai trò chính | Tần suất | Bên chính |
|---|---|---|---|---|---|---|
| 8.1 | **Đào tạo nhập môn** cho ~3.000 lao động luân chuyển (GIẢ ĐỊNH) + nhắc lại định kỳ (NSRP-0210) | 5–6 | 9 | A9 (duyệt chương trình + audit hồ sơ); EPC giảng dạy | Liên tục theo đợt huy động | EPC giảng dạy; CĐT duyệt + audit |
| 8.2 | **Ma trận đào tạo 59 quy trình** — ai phải học quy trình nào, theo dõi hoàn thành | 5–6 | 9 | A9 | Cập nhật hằng tháng | CĐT |
| 8.3 | Huấn luyện ATVSLĐ theo **Nghị định 44/2016 (6 nhóm)** — Nhóm 2 (cán bộ an toàn) ≥48 giờ, chứng chỉ 2 năm (VERIFIED) | 5–6 | 9 | A9 | Theo lịch + cập nhật 2 năm/lần | CĐT (đội mình) + EPC (đội họ) |
| 8.4 | Bảo đảm **tỉ lệ sơ cứu 1:50** (sơ cứu viên + đào tạo sơ cứu & chữa cháy — NSRP-0250 §5.6, §10, VERIFIED) | 5–6 | 9 | A8 + A9 | Kiểm tra hằng tháng | EPC cung cấp; CĐT kiểm tra |

## 9. NHÓM 9: SỨC KHỎE NGHỀ NGHIỆP & Y TẾ

| Mã | Đầu việc | Giai đoạn | Phân hệ | Vai trò chính | Tần suất | Bên chính |
|---|---|---|---|---|---|---|
| 9.1 | Giám sát **phòng khám của EPC** (bác sĩ, y tá, xe cứu thương) + khám sức khỏe định kỳ (LNG-0810) | 6 | 9 | A8 | Hằng tháng | EPC vận hành; CĐT giám sát |
| 9.2 | **Quan trắc môi trường lao động** định kỳ (bụi, ồn, nhiệt, khí) | 6 | 9, 10 | A8 | 4 đợt/năm | CĐT/EPC theo thỏa thuận |
| 9.3 | **Phân tích rủi ro sức khỏe** (LNG-0811 / LNG-0811-2) — cập nhật khi có thay đổi công nghệ | 6 | 9 | A8 | Rà soát hằng năm | CĐT |
| 9.4 | Quản lý **khu lưu trú / nhà ở công nhân** (LNG-0170, LNG-0310) — vệ sinh, cháy khu ở, dịch bệnh | 6 | 9 | A8 (mảng y tế/vệ sinh) + HR | Hằng tuần | EPC quản lý; CĐT kiểm tra |

## 10. NHÓM 10: MÔI TRƯỜNG

| Mã | Đầu việc | Giai đoạn | Phân hệ | Vai trò chính | Tần suất | Bên chính |
|---|---|---|---|---|---|---|
| 10.1 | Tuân thủ **ĐTM / Giấy phép môi trường** — theo dõi điều kiện giấy phép, báo cáo tuân thủ định kỳ | 6 | 10 | A7 | Báo cáo định kỳ theo giấy phép | CĐT |
| 10.2 | Quan trắc: không khí (LNG-0903), tiếng ồn (LNG-0905), đất & nước ngầm (LNG-0910), nước mặt ngoài khơi (LNG-0912), chất thải (LNG-0920) | 6 | 10 | A7 (kiểm chứng) | Theo lịch quan trắc | EPC thực hiện; CĐT giám sát |
| 10.3 | Quản lý hệ thực vật / động vật trên cạn (LNG-0930, LNG-0935) + khảo sát môi trường nền (LNG-0940) | 6 | 10 | A7 | Theo mùa / theo đợt | CĐT + tư vấn |

## 11. NHÓM 11: AN NINH, CỘNG ĐỒNG & QUAN HỆ BÊN LIÊN QUAN

| Mã | Đầu việc | Giai đoạn | Phân hệ | Vai trò chính | Tần suất | Bên chính |
|---|---|---|---|---|---|---|
| 11.1 | **[v4-MỚI]** Quản trị an ninh phía chủ đầu tư: quản lý hợp đồng bảo vệ, tiêu chuẩn an ninh, kiểm soát ra vào, đánh giá rủi ro an ninh, điều tra sự cố an ninh, kiểm tra hiệu quả lực lượng bảo vệ, phối hợp công an địa phương (thay dòng cũ "bảo vệ thuê ngoài; CĐT điều phối" vì quá mơ hồ) | 6 | 10 | SEC (báo cáo A1) | Liên tục | SEC + bảo vệ thuê ngoài thi hành |
| 11.2 | **[v4-MỚI]** An ninh cảng / giao diện ISPS — **TO BE CONFIRMED cảng LNG có thuộc phạm vi ISPS không** | 6 | 10 | SEC | Liên tục | CĐT (+ cảng vụ — CẦN XÁC NHẬN) |
| 11.3 | Tiếp nhận & xử lý **khiếu nại cộng đồng** (LNG-0973) + quản lý tác động xã hội (LNG-0951) | 6 | 10 | HR (giữ A); A1 giám sát | Khi phát sinh + báo cáo tháng | HR dự án; CĐT giám sát |
| 11.4 | Lao động địa phương (LNG-0960), bồi thường (LNG-0972), mua sắm địa phương (LNG-0975), gắn kết bên liên quan (LNG-0980) | 1–6 | 10, 3 | HR (giữ A) | Theo kế hoạch | HR dự án |
| 11.5 | Nhân sự / kỷ luật / khiếu nại người lao động (LNG-0990, LNG-0990-2/3/4, LNG-0991) + phát hiện tình cờ (LNG-0501) | 6 | 8, 10 | HR (giữ A); EPC (R) | Khi phát sinh | HR dự án + EPC |

## 12. NHÓM 12: DỮ LIỆU, KPI, BÁO CÁO & AUDIT

| Mã | Đầu việc | Giai đoạn | Phân hệ | Vai trò chính | Tần suất | Bên chính |
|---|---|---|---|---|---|---|
| 12.1 | Tính & theo dõi **TRIR / LTIR** (công thức NSRP-0001 §12.2 — VERIFIED), dashboard ngày/tuần/tháng; cơ sở dữ liệu sự cố & suýt tai nạn. **V1.1:** tổng giờ lấy từ `WorkHoursRecord` theo tuần/hợp đồng (nguồn duy nhất, đã khử trùng D-1/D-2); tính được TRIR/LTIR theo hợp đồng rồi mới toàn dự án | 6 | 1, 11 | A10 | Hằng ngày / tuần / tháng | CĐT |
| 12.2 | **Báo cáo HSSE tháng** cho Giám đốc Dự án + Ban An toàn tổng | 6 | 1 | A10 (soạn) → A1 (phê duyệt) | Hằng tháng | CĐT |
| 12.3 | **Audit EPC** hàng tháng/quý theo monitoring plan (IOGP 423 §6.2 — lưu ý: IOGP 423 **không** quy định tần suất audit bằng số; "hàng tháng/quý" là ASSUMPTION trong tài liệu nền, chờ BRS Q6) + **audit độc lập hằng năm** (thuê ngoài) | 6 | 7 | A6 | Tháng/quý/năm | CĐT (+ tư vấn audit) |
| 12.4 | **Bài học kinh nghiệm** (lessons learned) + bàn giao hồ sơ HSE as-built (HAZOP close-out, hồ sơ đào tạo) cho đội vận hành | 8 | 12 | A10 + A1 | GĐ3 | CĐT |

**Tổng cộng danh mục gốc + v4: 56 đầu việc** (51 gốc + 6 v4-MỚI − 1 đầu việc cũ 11.1 được hấp thụ vào 11.1 mới).

---

## 13. ĐẦU VIỆC MỚI DO CÔNG CỤ TẠO RA (N-01…N-18) — CHỈ THÊM ĐẦU VIỆC CÓ CĂN CỨ

Mỗi đầu việc mới dưới đây đều có căn cứ rõ ràng từ IOGP 423 hoặc khoảng trống G1–G12 của GĐ0 §5, kèm nhãn **PROPOSED** (trừ N-13). Không thêm đầu việc nào không có căn cứ. Các đầu việc này **chưa có trong danh sách dau-viec** — chúng là việc mà công cụ (và Ban HSSE khi vận hành công cụ) phải làm thêm để lấp khoảng trống; nếu anh không duyệt đầu việc nào thì phân hệ tương ứng mất một phần chức năng (ghi rõ ở cột "nếu không làm").

| Mã | Đầu việc mới | Căn cứ | Giai đoạn | Phân hệ | Vai trò chính | Tần suất | Bên chính | Nếu không làm |
|---|---|---|---|---|---|---|---|---|
| N-01 | **Audit năng lực HSE-MS** của nhà thầu chưa từng làm cho chủ đầu tư hoặc chưa được đánh giá đủ năng lực (kiểm tra việc triển khai và hiệu quả HSE-MS tại đơn vị sẽ thực hiện công việc) — **PROPOSED** | IOGP 423 Giai đoạn 2 (VERIFIED — toàn văn v3.00) | 2 | 3 | A6 | Mỗi nhà thầu mới / khi có thay đổi tổ chức lớn | CĐT | Nhà thầu lạ vào danh sách mời thầu mà không ai biết HSE-MS của họ vận hành thật ra sao |
| N-02 | **Phản hồi cho nhà thầu không đạt tiền kiểm** (lý do không đạt + cần khắc phục gì) và ghi lại toàn bộ quá trình đánh giá + lý do chọn/loại — **PROPOSED** | IOGP 423 Giai đoạn 2 (VERIFIED) | 2 | 3 | A6 | Mỗi lần đánh giá tiền kiểm | CĐT | Quyết định loại nhà thầu không có hồ sơ giải trình; nhà thầu không biết phải khắc phục gì để lần sau đạt |
| N-03 | **Đánh giá HSE hồ sơ dự thầu + lập hai danh sách "capable / potentially capable"** kèm biện pháp khắc phục/bù đắp đã xác định và đánh giá; nhà thầu không đáp ứng tiêu chí HSE thì dừng — **PROPOSED** | IOGP 423 Giai đoạn 3 (VERIFIED) + TotalEnergies CR-GR-HSE-501 (nguồn thứ cấp — memo + deck tóm tắt, CHƯA đối chiếu toàn văn) | 3 | 3 | A6 → A1 quyết | Mỗi gói thầu | CĐT | Thầu được xét mà không có đánh giá HSE theo tiêu chí đã thiết lập trước; "đạt một phần" không có biện pháp khắc phục thì thành "cho qua" |
| N-04 | **Họp làm rõ trước trao thầu** (pre-award clarifications) để soát HSE plan trong hồ sơ dự thầu + **họp sau trao thầu** ngay sau trao thầu, trước khi làm việc (xác nhận KPI HSE, vai trò/trách nhiệm, kế hoạch đào tạo/induction, thủ tục báo cáo/điều tra sự cố, quy trình xử lý không tuân thủ) — **PROPOSED** | IOGP 423 Giai đoạn 3–4 (VERIFIED) | 3–4 | 3, 4 | A1/A2 + A6 | Mỗi gói thầu (2 cuộc họp) | CĐT + EPC | HSE plan nộp cho có, không ai soát trước khi ký; nhà thầu vào việc mà chưa thống nhất KPI, vai trò, thủ tục sự cố |
| N-05 | **Khai báo & phê duyệt nhà thầu phụ THEO TỪNG HỢP ĐỒNG [V1.1 — VIẾT LẠI]:** EPC khai báo mọi nhà thầu phụ dự định dùng + bản chất/phạm vi dịch vụ thầu phụ **cho từng hợp đồng** (một dòng `ContractRelationship` cho mỗi bộ ba hợp đồng–thầu phụ–bên giao); chủ đầu tư có quyền từ chối nhà thầu phụ vì lý do HSE (chỉ A1 quyết từ chối, bắt buộc lý do); hợp đồng nêu rõ phần dịch vụ nào **không được thầu phụ** (`Contract.non_subcontractable_scope`); **cùng một nhà thầu phụ làm việc được cho nhiều EPC** (nhiều quan hệ với hợp đồng/bên giao khác nhau — VD mock: NTP-02 làm cho cả EPC-02 và EPC-03); chuỗi nhiều tầng ghi bằng nhiều dòng quan hệ — **PROPOSED** | G9 (GĐ0 §5.2 — khoảng trống VERIFIED) + TotalEnergies CR-GR-HSE-501 (nguồn thứ cấp) | 2–4 | 2, 3 | A6 (rà soát); A1 (quyết từ chối) | Mỗi lần EPC đề xuất thầu phụ mới | EPC khai báo; CĐT quyết | Chuỗi thầu phụ nhiều tầng không ai nhìn thấy hết (G9 — kiểm soát quan trọng nhất với LNG Nghi Sơn theo GĐ0) |
| N-06 | **Quản lý nhân sự mới (<6 tháng trong nghề hoặc tại công trường)**: EPC thông báo nhân sự mới + kế hoạch hỗ trợ HSE (induction, kèm cặp, giám sát tăng cường); hệ thống theo dõi riêng nhóm này trong giai đoạn huy động ồ ạt — **PROPOSED** | G10 (GĐ0 §5.2) + TotalEnergies CR-GR-HSE-501 (nguồn thứ cấp) | 4–6 | 4, 9 | A9 | Liên tục theo đợt huy động | EPC thông báo; CĐT theo dõi | Giai đoạn huy động ồ ạt (hàng nghìn lao động mới — rủi ro cao nhất) không có quản lý riêng cho người mới |
| N-07 | **Xây & huấn luyện bộ quy tắc sinh mạng tối thiểu** (Life-Saving Rules — 10–12 quy tắc ngắn, dễ nhớ, hậu quả vi phạm rõ ràng: loại khỏi công trường) dựa trên 23 lỗi nghiêm trọng NSRP-0230 Phụ lục 1 + 12 Life-Saving Rules Shell/IOGP — **PROPOSED** | G11 (GĐ0 §5.2) + Shell 12 Life-Saving Rules (VERIFIED qua Shell submission Quốc hội Tây Úc 2014); nội dung bộ quy tắc chờ BRS Q7 | 4–6 | 6 | A9 (huấn luyện) + A6 (nội dung) | GĐ1 xây; huấn luyện mọi nhà thầu trước huy động + nhắc lại | CĐT (xây + huấn luyện) | Chỉ còn HSE plan dài + danh mục kỷ luật dài (0230) — khó nhớ, khó thực thi tại hiện trường |
| N-08 | **Quản lý NCR/CAPA cấp hệ thống**: sổ đăng ký NCR (phân cấp major/minor/observation — PROPOSED, chờ BRS Q6), người chịu trách nhiệm, hạn đóng, trạng thái, bằng chứng đóng; sổ theo dõi hành động khắc phục chung (sự cố + audit + NCR) — **PROPOSED** | G5 (GĐ0 §5.2 — khoảng trống VERIFIED: 0230 chỉ xử lý hành vi, 0120 chỉ theo dõi hành động điều tra sự cố; không có sổ đăng ký NCR, không có phân cấp) | 2–8 (xuyên suốt) | 8 | A6 (quản); A10 (dữ liệu); B1/B2/B3 (xác minh khắc phục) | Liên tục | CĐT | NCR hệ thống không có nơi ghi, không có hạn, không có người chịu trách nhiệm — lỗi hệ thống lặp lại mà không ai theo dõi |
| N-09 | **Quản lý thay đổi (MoC) cho nhà thầu**: thay đổi phạm vi, nhân sự chủ chốt, thiết bị, tiêu chí đã thống nhất → đánh giá rủi ro → phê duyệt/từ chối → cập nhật HSE plan/bridging document → truyền thông; hệ thống phát hiện lệch tự động khi dữ liệu thực tế khác điều kiện đã phê duyệt — **PROPOSED** | G6 (GĐ0 §5.2 — khoảng trống VERIFIED: chỉ 2 lượt nhắc MOC trong 59 tài liệu, không có quy trình) + IOGP 423 §6.2 (MoC — VERIFIED) | 6 | 12 | A3 (MoC kỹ thuật) + A6 (MoC hệ thống); A1 quyết MoC lớn | Khi có thay đổi | EPC đề xuất; CĐT quyết | Thay đổi âm thầm (đổi người chủ chốt, đổi thiết bị, đổi phạm vi) mà hệ thống không biết |
| N-10 | **Checklist rút quân / giải thể nhà thầu + bàn giao hồ sơ HSE khi rút quân**: hồ sơ đã bàn giao, nhà tạm đã tháo dỡ, cán bộ HSE đã tham vấn trước khi giải thể, ứng cứu còn nguyên vẹn tới khi công việc liên quan hoàn thành, đánh giá lại mối nguy rút quân — **PROPOSED** | G7 (GĐ0 §5.2 — khoảng trống VERIFIED: chỉ 2 điểm rời rạc trong 0250 §5.6–§5.7) + IOGP 423 Giai đoạn 7 (VERIFIED) | 7 | 12 | A2 (điều phối) → A1 phê duyệt; A10 (hồ sơ) | Mỗi nhà thầu khi rút quân | EPC thực hiện; CĐT kiểm chứng | Rút quân buông lỏng; hồ sơ HSE không bàn giao; nhà thầu rời đi mang theo cả lịch sử của mình |
| N-11 | **Đánh giá cuối hợp đồng + xếp hạng lại + cơ chế Do Not Use [V1.1 — VIẾT LẠI]:** họp đánh giá chung, báo cáo hiệu quả HSE bao quát mọi giai đoạn hợp đồng, xếp hạng năng lực nâng/hạ, hành động khắc phục phải đóng trước khi được đấu thầu tiếp, hồ sơ hiệu quả lưu trữ cho lần thầu sau — **chấm thẻ điểm theo hợp đồng trước (`Scorecard` cấp Hợp đồng), rồi tổng hợp cấp pháp nhân (`Scorecard` cấp Pháp nhân)**; quy tắc tính điểm tổng hợp do file 09 quy định — trọng số demo (b) OWNER DECISION V1.1: 30/25/15/15/15 (Critical Control Performance / Verification, Monitoring & Assurance / Control of Work & SIMOPS / NCR-CAPA / Competency, Training & Contractual Compliance) — **PROPOSED** | G4 (GĐ0 §5.2 — khoảng trống VERIFIED) + IOGP 423 Giai đoạn 8 (VERIFIED) + TotalEnergies (đánh giá HSE tổng thể khi đóng hợp đồng rủi ro cao/trung bình — VERIFIED qua totalenergies.com) | 8 | 11, 12 | A6 (tổng hợp); A1 (quyết xếp hạng/Do Not Use) | Mỗi hợp đồng khi đóng | CĐT | Vòng lặp cải tiến liên tục đứt ở cuối (F4): nhà thầu tệ quay lại bằng hồ sơ trắng |
| N-12 | **Đo KPI quá trình bảo đảm**: % verification checks hoàn thành theo kế hoạch xác minh; % monitoring mẫu đã thực hiện theo kế hoạch; % audit finding đóng đúng hạn; % START đúng hạn; số suýt xảy ra được báo cáo — **PROPOSED** | G12 (GĐ0 §5.2) + IOGP 423 §6.2 (VERIFIED — ví dụ KPI % verification hoàn thành; IOGP 423 **không** quy định ngưỡng số) | 6 | 7, 11 | A6 (sở hữu KPI); A10 (dữ liệu) | Tuần/tháng | CĐT (tính); EPC (nộp dữ liệu verification) | Chỉ đo tai nạn (F5): hệ thống nhà thầu rệu rã mà không ai biết trước khi tai nạn xảy ra |
| N-13 | **Chương trình khuyến khích báo cáo cởi mở** về suýt xảy ra sự cố, điều kiện/hành vi không an toàn (không đổ lỗi) + theo dõi số lượng suýt xảy ra được báo cáo như chỉ số dẫn đầu — **MỚI so với danh sách dau-viec; căn cứ VERIFIED** | NSRP-0120 §6 mục 15 (VERIFIED — nhà thầu phải xây dựng chương trình khuyến khích báo cáo cởi mở) + NSRP-0004 §6 (văn hoá không đổ lỗi, BBS/SOC) | 6 | 7, 8 | A6 (chương trình); A2 (văn hoá hiện trường) | Liên tục; báo cáo tháng | EPC thực hiện; CĐT giám sát | Suýt xảy ra không được báo → mất tín hiệu sớm rẻ nhất về tai nạn sắp tới |
| N-14 | **Đối thoại cấp cao với lãnh đạo nhà thầu (Safety Contract Owner)**: Trưởng ban HSE / lãnh đạo dự án phía chủ đầu tư họp định kỳ riêng về HSE với lãnh đạo cấp cao EPC tương ứng — vì nhiều vấn đề HSE (nguồn lực, tiến độ ép, thay đổi nhân sự chủ chốt) chỉ giải quyết được ở cấp lãnh đạo — **PROPOSED** | TotalEnergies Safety Contract Owner (nguồn thứ cấp — memo CR-GR-HSE-501; là vai trò riêng của TotalEnergies, không có trong IOGP 423) + IOGP 423 Giai đoạn 1/6 (lãnh đạo hai bên — VERIFIED) | 6 | 1, 11 | A1 | Định kỳ (theo hợp đồng quan trọng nhất — số lượng và tần suất là tham số, chờ phê duyệt) | CĐT + EPC (cấp lãnh đạo) | Mọi vấn đề HSE đều dồn xuống cấp giám sát hiện trường trong khi nguyên nhân nằm ở cấp lãnh đạo (nguồn lực, tiến độ) |
| N-15 | **[V1.1-MỚI] Quản lý ca kíp và phân công lao động theo hợp đồng / gói công việc / công tác** (`Shift` + `WorkerAssignment`): EPC lập ca (ngày/đêm), phân công từng lao động vào hợp đồng–gói–ca–công tác, ghi vai trò tại hiện trường + thời hạn phân công; CĐT kiểm tra mẫu — **PROPOSED** | G10 (GĐ0 §5.2) + NSRP-0250 §6 (lịch nhân lực) | 5–6 | 9 | A9 | Hằng ngày theo ca | EPC phân công; CĐT kiểm tra mẫu | Không biết ai làm việc ở đâu/ca nào — mất dấu khi điều tra sự cố, không đối chiếu được giờ làm việc |
| N-16 | **[V1.1-MỚI] Ghi nhận và đối chiếu giờ làm việc theo tuần / hợp đồng** (`WorkHoursRecord`): EPC/NTP nhập giờ theo tuần cho từng lao động theo từng hợp đồng (một nguồn duy nhất tính tổng giờ TRIR/LTIR); hệ thống đối chiếu trùng D-1/D-2 (cùng người, cùng tuần, 2 bên cùng báo) — **PROPOSED** | G-T8 (BRS — một nguồn dữ liệu thống nhất + kiểm soát trùng lặp) + file 09 §6 (D-1…D-4) | 6 | 9 | A10 | Hằng tuần | EPC/NTP nhập; A10 đối chiếu | Tổng giờ TRIR/LTIR không có nguồn duy nhất; trùng giờ EPC–NTP không phát hiện được |
| N-17 | **[V1.1-MỚI] Lưu vết phê duyệt thống nhất cho mọi quyết định phê duyệt** (`ApprovalRecord`): mọi quyết định phê duyệt/từ chối/đạt có điều kiện (tiền kiểm, HSSE Plan, SWMS, MoC, Stage-Gate, NCR, quan hệ thầu phụ) đều lưu một dòng — ai quyết, vai trò gì, theo tham số nào, có ủy quyền không, lý do — **PROPOSED** | FRS PF-07.1 (audit trail) + file 06 §0.2 (mọi chuyển trạng thái ghi log) | 2–8 | 10 | A6 | Mỗi quyết định phê duyệt | CĐT | Quyết định phê duyệt rải rác ở từng thực thể, không truy xuất được ai quyết theo tham số nào khi tham số đổi |
| N-18 | **[V1.1-MỚI] Duy trì lịch sử phiên bản ngưỡng trong Requirement Register** (`RequirementVersion`): mỗi lần đổi giá trị ngưỡng lưu một phiên bản mới (người đổi, lý do, người phê duyệt, hiệu lực) — tính lại được quyết định cũ theo giá trị đã áp dụng tại thời điểm đó — **PROPOSED** | BRS §7.9 (Requirement Register) + FRS PF-07.4 (lịch sử thay đổi ngưỡng) | 1–8 | 10 | A6 (đề xuất); A1 (phê duyệt) | Mỗi lần đổi ngưỡng | CĐT | Đổi ngưỡng là mất lịch sử, không tính lại được quyết định cũ theo giá trị đã áp dụng |

**Tổng cộng: 56 đầu việc (gốc + v4) + 18 đầu việc mới = 74 đầu việc.**

---

## 14. MA TRẬN CHỨC NĂNG — ĐẦU VIỆC × PHÂN HỆ × VAI TRÒ

**Cách đọc:** mỗi dòng là một đầu việc. **Phân hệ chính** = phân hệ sở hữu đầu việc (màn hình chính, dữ liệu chính). **Phân hệ hỗ trợ** = phân hệ khác có dữ liệu hoặc màn hình liên quan. **Vai trò chính** = người chịu trách nhiệm chính (R/A theo RACI v4-review §6 — chủ đầu tư giữ A ở assurance, EPC giữ R ở thi hành). **Vai trò hỗ trợ** = người tham gia (C/I). Ký hiệu trong cột "Ma trận rút gọn" ở §14.2: ● = phân hệ chính, ○ = phân hệ hỗ trợ.

### 14.1. Ma trận đầy đủ (74 đầu việc)

| Mã | Phân hệ chính | Phân hệ hỗ trợ | Vai trò chính | Vai trò hỗ trợ |
|---|---|---|---|---|
| 1.1 | 3 | 10 | A1 + A6 | Chuỗi cung ứng/Hợp đồng, Ban Kỹ thuật |
| 1.2 | 10 | 1 | A6 | A1 (phê duyệt), A3/A7/A8/A9/A10 (chuyên môn) |
| 1.3 | 1 | 11 | A1 | A10 (dữ liệu), A6 |
| 1.4 | 3 | 4 | A6 | A1 (phê duyệt), EPC |
| 1.5 | 12 | 10 | A6 → A1 | EPC, Ban Kỹ thuật |
| 1.6 | 7 | 10 | A6 (điều phối) | A3, tư vấn audit độc lập |
| 2.1 | 3 | 2 | A6 | A1 (phê duyệt tiêu chí) |
| 2.2 | 4 | 2 | A2 | A4, A9, EPC (nộp) |
| 2.3 | 4 | 2, 9 | A2 + A6 | EPC |
| 2.4 | 8 | 11 | A2 → A1 | A6, HR (kỷ luật lao động) |
| 2.5 | 1 | 5, 7 | A1 (chủ trì) + A2 (chuẩn bị) | EPC, B1/B2/B3 |
| 3.1 | 5 | 7 | A4 | EPC (cấp thường quy), B1/B2/B3 |
| 3.2 | 5 | 1 | A4 (chủ trì) + A2 (quyết dời việc) | B1/B2/B3, EPC |
| 3.3 | 5 | 6 | A4 (kiểm chứng) + A2 (rà soát rủi ro cao) | EPC (cấp), B1/B2/B3 (chứng kiến) |
| 3.4 | 5 | 9 | EPC (làm) | B1/B2/B3 (kiểm tra mẫu) |
| 3.5 | 5 | 7 | EPC (cấp phát) | B1/B2/B3 (kiểm tra) |
| 3.6 | 5 | 1 | A4 | A2, B1/B2/B3, EPC |
| 3.7 | 5 | 7 | A4 | A6, A10 (dữ liệu) |
| 4.1 | 7 | 5 | B1/B2/B3 | EPC (tự kiểm tra) |
| 4.2 | 7 | 5 | B1/B2/B3 | EPC (tự kiểm tra) |
| 4.3 | 7 | 5 | EPC | B1/B2/B3 (kiểm tra mẫu); B3 (biển) |
| 4.4 | 7 | 9 | EPC | B1/B2/B3 (kiểm tra) |
| 4.5 | 7 | 1 | Người trực tuần (A2/B1/B2) | EPC (HSE ca đêm) |
| 4.6 | 8 | 1 | B1/B2/B3 → A2 → A1 | EPC (được thông báo) |
| 4.7 | 1 | 7 | A2/B1/B2 (trực luân phiên) | EPC (HSE ca đêm) |
| 5.1 | 6 | 10, 12 | A3 | Ban Kỹ thuật, EPC/tư vấn |
| 5.2 | 6 | 12 | A3 | Ban Kỹ thuật, EPC, tư vấn PSSR (GĐ3) |
| 5.3 | 6 | 12 | A3 | Ban Kỹ thuật |
| 5.4 | 6 | 7 | A3 + B3 | EPC (thi công) |
| 6.1 | 8 | 1 | EPC (báo cáo) | A2/A10 (tiếp nhận), A1 (cấp 3) |
| 6.2 | 8 | 6 | A2 (cấp 2); A1 (cấp 3) | A6 (nguyên nhân hệ thống), B1/B2/B3, điều tra viên độc lập (cấp 3) |
| 6.3 | 1 | 8 | A1/A2 | EPC |
| 7.1 | 10 | 9 | A8 | A1 (phê duyệt), EPC |
| 7.2 | 9 | 10 | A8 | EPC, B1/B2/B3 |
| 7.3 | 9 | 10 | A8 (điều phối) | EPC (lực lượng), bệnh viện địa phương |
| 7.4 | 8 | 10 | A1/A2 | EPC, cơ quan chức năng |
| 8.1 | 9 | 4 | A9 (duyệt + audit) | EPC (giảng dạy) |
| 8.2 | 9 | 10 | A9 | A10 (hồ sơ) |
| 8.3 | 9 | 10 | A9 | EPC, HR |
| 8.4 | 9 | 4 | A8 + A9 | EPC (cung cấp) |
| 9.1 | 9 | 10 | A8 | EPC (vận hành), HR |
| 9.2 | 9 | 10 | A8 | EPC, đơn vị quan trắc |
| 9.3 | 9 | 10 | A8 | Tư vấn chuyên môn |
| 9.4 | 9 | 10 | A8 + HR | EPC (quản lý) |
| 10.1 | 10 | 7 | A7 | EPC, tư vấn môi trường |
| 10.2 | 10 | 7 | A7 (kiểm chứng) | EPC (thực hiện), đơn vị quan trắc |
| 10.3 | 10 | 7 | A7 | Tư vấn môi trường |
| 11.1 | 10 | 1 | SEC (báo cáo A1) | Bảo vệ thuê ngoài (thi hành), A2 |
| 11.2 | 10 | 1 | SEC | Cảng vụ (CẦN XÁC NHẬN) |
| 11.3 | 10 | 8 | HR (giữ A) | A1 (giám sát), A7 (mảng môi trường) |
| 11.4 | 10 | 3 | HR (giữ A) | A1 (giám sát) |
| 11.5 | 8 | 10 | HR (giữ A) | EPC (R), A2 |
| 12.1 | 1 | 11 | A10 | A6, EPC (nộp dữ liệu) |
| 12.2 | 1 | 10 | A10 → A1 | EPC (nộp dữ liệu) |
| 12.3 | 7 | 11 | A6 | Tư vấn audit độc lập, EPC |
| 12.4 | 12 | 11 | A10 + A1 | A3/A6/A9, EPC, Ban Kỹ thuật |
| N-01 | 3 | 2 | A6 | Tư vấn audit (nếu cần) |
| N-02 | 3 | 2 | A6 | A1 |
| N-03 | 3 | 11 | A6 → A1 | Chuỗi cung ứng/Hợp đồng |
| N-04 | 3 | 4 | A1/A2 + A6 | EPC |
| N-05 | 2 | 3 | A6 → A1 (quyết từ chối) | EPC (khai báo) |
| N-06 | 4 | 9 | A9 | EPC (thông báo) |
| N-07 | 6 | 9 | A9 + A6 | A1 (phê duyệt bộ quy tắc) |
| N-08 | 8 | 7 | A6 | A10, B1/B2/B3 |
| N-09 | 12 | 3, 4 | A3 + A6 → A1 (MoC lớn) | EPC (đề xuất) |
| N-10 | 12 | 2 | A2 → A1 | A10, EPC |
| N-11 | 11 | 12 | A6 → A1 | EPC (tham gia họp đánh giá chung) |
| N-12 | 7 | 11 | A6 | A10, EPC |
| N-13 | 7 | 8 | A6 | A2, EPC |
| N-14 | 1 | 11 | A1 | Lãnh đạo EPC |
| N-15 | 9 | 4, 5 | A9 | EPC (phân công), B1/B2/B3 (kiểm tra mẫu) |
| N-16 | 9 | 11 | A10 | EPC/NTP (nhập giờ), A6 (đối chiếu) |
| N-17 | 10 | 1 | A6 | A1 (phê duyệt), A10 (dữ liệu) |
| N-18 | 10 | 3 | A6 | A1 (phê duyệt ngưỡng) |

### 14.2. Ma trận rút gọn — số đầu việc theo phân hệ (đếm theo phân hệ chính)

| Phân hệ | Số đầu việc chính | Mã đầu việc |
|---|---|---|
| 1 — Executive Command Center | 7 | 1.3, 2.5, 4.7, 6.3, 12.1, 12.2, N-14 |
| 2 — Digital Passport 360° | 1 (+ hỗ trợ 5) | N-05 (chính); 2.1, 2.2, 2.3, N-01, N-02, N-10 (hỗ trợ) |
| 3 — Prequalification, Tender & Contract | 7 | 1.1, 1.4, 2.1, N-01, N-02, N-03, N-04 |
| 4 — Mobilization & Readiness Stage-Gate | 3 | 2.2, 2.3, N-06 (+ 1.4, 8.1, 8.4, N-04, N-09, N-15 hỗ trợ) |
| 5 — Control of Work, PTW, SIMOPS & Interface | 7 | 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7 |
| 6 — Critical Risk & Critical Control | 5 | 5.1, 5.2, 5.3, 5.4, N-07 |
| 7 — Verification, Monitoring, Inspection & Audit | 9 | 1.6, 4.1, 4.2, 4.3, 4.4, 4.5, 12.3, N-12, N-13 |
| 8 — Incident, NCR, CAPA & Stop Work | 7 | 2.4, 4.6, 6.1, 6.2, 7.4, 11.5, N-08 |
| 9 — Training, Competency, Manpower & Equipment | 12 | 7.2, 7.3, 8.1, 8.2, 8.3, 8.4, 9.1, 9.2, 9.3, 9.4, N-15, N-16 |
| 10 — Document Control, Legal & Compliance | 11 | 1.2, 7.1, 10.1, 10.2, 10.3, 11.1, 11.2, 11.3, 11.4, N-17, N-18 |
| 11 — Performance Scorecard | 1 (+ hỗ trợ 5) | N-11 (chính); 1.3, 12.1, N-03, N-12, N-14 (hỗ trợ) |
| 12 — MoC, Demobilization & Close-out | 5 | 1.5, 5.2 (cùng PH6), 12.4, N-09, N-10 |

**Đọc bảng trên đúng cách (tránh hiểu lầm):**
- Phân hệ 2 (Passport) và phân hệ 11 (Scorecard) có ít đầu việc **chính** vì chúng là phân hệ **tổng hợp/hiển thị** — dữ liệu của chúng đến từ các phân hệ khác (Passport tổng hợp lịch sử từ PH3/4/7/8/11/12; Scorecard tổng hợp KPI/NCR/audit/sự cố từ PH7/8/4). Ít đầu việc chính không có nghĩa là ít quan trọng — ngược lại, chúng là nơi ra quyết định (BRS §7.1: performance quyết định thầu sau).
- Phân hệ 7 (Verification/Monitoring/Audit) và phân hệ 9 (Training) có nhiều đầu việc nhất — đúng bản chất: hiện trường + đào tạo luân chuyển là hai dòng việc liên tục lớn nhất của Ban 12 người.
- **Đếm kiểm tra:** tổng lượt gán phân hệ chính = 7+1+7+3+7+5+9+7+12+11+1+5 = **75** — chênh 1 so với 74 đầu việc vì **5.2 (PSSR + MOC) được đếm ở cả PH6 và PH12** (PSSR là kiểm soát trọng yếu, MOC là quản lý thay đổi — hai việc trong một mã). Con số chính xác là **74 đầu việc, 75 lượt gán phân hệ chính**. Ghi rõ để không ai nói bảng đếm sai.
- Phân hệ 4 (Stage-Gate) chỉ có 4 đầu việc chính nhưng là **cổng khóa cứng** — ít việc, quyền lực lớn (BRS AC-02).

### 14.3. Ma trận theo vai trò — ai gánh bao nhiêu đầu việc chính

| Vai trò | Số đầu việc chính | Mã đầu việc chính |
|---|---|---|
| A1 | 6 | 1.1 (cùng A6), 1.3, 2.5 (cùng A2), 6.3 (cùng A2), 12.2 (phê duyệt), N-14 |
| A2 | 8 | 2.2, 2.3 (cùng A6), 2.4 (đề xuất), 2.5 (cùng A1), 3.2 (cùng A4), 4.7 (trực), 6.2 (cấp 2), N-10 |
| A3 | 5 | 5.1, 5.2, 5.3, 5.4, N-09 (cùng A6) |
| A4 | 5 | 3.1, 3.2, 3.3, 3.6, 3.7 (+ 2.2 hỗ trợ) |
| A6 | 14 | 1.2, 1.4, 1.5, 1.6, 2.1, 12.3, N-01, N-02, N-03, N-08, N-12, N-13, N-17, N-18 |
| A7 | 3 | 10.1, 10.2, 10.3 |
| A8 | 7 | 7.1, 7.2, 7.3, 9.1, 9.2, 9.3, 9.4 |
| A9 | 6 | 8.1, 8.2, 8.3, N-06, N-07 (cùng A6), N-15 |
| A10 | 4 | 12.1, 12.2, 12.4 (cùng A1), N-16 (+ N-08/N-12 hỗ trợ dữ liệu) |
| B1/B2/B3 (nhóm) | 7 | 4.1, 4.2, 4.3 (kiểm tra mẫu), 4.4 (kiểm tra), 4.5 (trực), 4.6, 3.4 (kiểm tra mẫu) |
| SEC | 2 | 11.1, 11.2 |
| HR (giữ A) | 3 | 11.3, 11.4, 11.5 |
| EPC (làm chính) | 5 | 3.4, 3.5, 4.3, 4.4, 6.1 (báo cáo) |

**Đọc bảng này cùng workload v4-review (§1.2 BRS):** A6 gánh nhiều đầu việc chính nhất (14) — khớp tải A6 84% sau khi đã tách NCR/CAPA dữ liệu → A10, xác minh khắc phục → B1/B2/B3, điều tra hiện trường → A2, đánh giá năng lực → A9 (v4-review §2.4). Nếu công cụ gán lại các việc đã tách đó cho A6 thì tải A6 vượt trần — **đây là kiểm chứng chéo giữa ma trận này và workload V4: ma trận phải giữ đúng phân công đã tách**. B1/B2/B3 gánh 7 đầu việc chính nhưng là 3 người — khớp tải nhóm ~99% (không còn dư). SEC chỉ 2 đầu việc chính nhưng là vị trí toàn thời gian 91% tải (v4-review §2.10) — vì mỗi đầu việc an ninh là dòng việc liên tục, không phải việc theo đợt. **V1.1:** A6 tăng 12 → 14 (N-17 sổ phê duyệt, N-18 lịch sử ngưỡng); A9 tăng 5 → 6 (N-15 ca kíp/phân công); A10 tăng 3 → 4 (N-16 giờ làm việc) — 3 đầu việc mới này là việc dữ liệu/hồ sơ, không phải việc hiện trường, nên không làm tăng tải nhóm B1/B2/B3.

---

## 15. ĐẦU VIỆC NÀO HIỆN CHƯA CÓ QUY TRÌNH (KHOẢNG TRỐNG G1–G12) VÀ PHÂN HỆ NÀO LẤP

| Đầu việc | Tình trạng quy trình hiện tại | Khoảng trống | Phân hệ lấp | Mức độ lấp |
|---|---|---|---|---|
| 2.1, N-01, N-02 | Không có quy trình tiền kiểm HSE cho EPC (chỉ 0975 §6.3 cho nhà cung cấp địa phương, không có tiêu chí HSE) | **G1** | 3 | Thiết kế đầy đủ; nội dung tiêu chí chờ BRS Q2 |
| N-03 (đánh giá thầu HSE) | Không có tiêu chí đánh giá thầu HSE / thang điểm chấm thầu | **G2** | 3 | Thiết kế đầy đủ; thang điểm chờ Q2 + đối chiếu 423-01 bản chính thức |
| 1.4 (bridging document) | Không có quy trình bridging document | **G3** | 3, 4 | Một phần: là nghĩa vụ hợp đồng + mục checklist; nội dung quy trình chờ Q5 |
| N-11, 12.4 | Không có quy trình đánh giá cuối kỳ / thẻ điểm / nâng-hạ hạng / Do Not Use | **G4** | 11, 12 | Thiết kế đầy đủ; thang điểm + ngưỡng chờ Q2 |
| N-08 (NCR/CAPA hệ thống) | Không có quy trình NCR/CAPA cấp hệ thống (0230 chỉ kỷ luật hành vi; 0120 chỉ theo dõi hành động điều tra sự cố) | **G5** | 8 | Thiết kế đầy đủ; quy trình chờ Q5; phân cấp chờ Q6 |
| 5.2 (MoC nhà thầu), N-09 | Không có quy trình MoC cho nhà thầu (chỉ 2 lượt nhắc trong 59 tài liệu) — lưu ý: 5.2 còn có MOC an toàn quy trình (đã có trong thực hành HAZOP/PSSR); **MoC nhà thầu** (phạm vi/nhân sự/thiết bị/tiêu chí) là phần thiếu | **G6** | 12 | Thiết kế đầy đủ |
| N-10 (rút quân) | Không có quy trình rút quân/giải thể (chỉ 2 điểm rời rạc trong 0250 §5.6–§5.7) | **G7** | 12 | Thiết kế đầy đủ (checklist PROPOSED) |
| 3.6 (interface register) | Không có quy trình quản lý giao diện nhà thầu | **G8** | 5 | Thiết kế đầy đủ |
| N-05 (khai báo thầu phụ) | Không có quy trình khai báo/phê duyệt nhà thầu phụ | **G9** | 2, 3 | Thiết kế đầy đủ; điều khoản hợp đồng chờ đối chiếu CR-GR-HSE-501 |
| N-06 (nhân sự mới) | Không có quy định riêng về nhân sự mới (<6 tháng) | **G10** | 4, 9 | Thiết kế đầy đủ |
| N-07 (Life-Saving Rules) | Không có bộ quy tắc sinh mạng tối thiểu (0230 có 23 lỗi nghiêm trọng nhưng là danh mục kỷ luật dài, không phải bộ quy tắc ngắn) | **G11** | 6 | Khung thiết kế; nội dung chờ BRS Q7 |
| N-12 (KPI bảo đảm) | Không có KPI đo quá trình bảo đảm (0001 §12.2 chỉ có KPI tụt hậu) | **G12** | 7, 11 | Thiết kế đầy đủ; ngưỡng theo Q6 (OWNER DECISION V1.1): TRIR 0,18 chỉ là tham số tham chiếu lịch sử, không phải chuẩn ngành/điều kiện loại; KPI hành chính 90–95% (demo); kiểm soát trọng yếu bắt buộc 100%, không áp ngưỡng trung bình 90% |
| N-15, N-16 (ca kíp/phân công, giờ làm việc) | Không có quản lý ca kíp/phân công theo hợp đồng; không có nguồn giờ làm việc duy nhất theo tuần/hợp đồng (trùng giờ EPC–NTP không đối chiếu được) | **G10** (một phần — quản lý nhân sự huy động ồ ạt) + **G-T8** (BRS — một nguồn dữ liệu thống nhất) | 9 | Thiết kế đầy đủ [V1.1-MỚI] |
| N-17 (sổ phê duyệt thống nhất) | Quyết định phê duyệt rải rác ở từng thực thể, không có sổ phê duyệt thống nhất để truy vết tham số/ủy quyền | **G-T8** (BRS — một nguồn dữ liệu thống nhất; audit trail PF-07.1) | 10 | Thiết kế đầy đủ [V1.1-MỚI] |
| N-18 (lịch sử phiên bản ngưỡng) | Requirement Register chỉ giữ giá trị hiện hành, đổi ngưỡng là mất lịch sử | **P4** (BRS §4 — Requirement Register) | 10 | Thiết kế đầy đủ [V1.1-MỚI] |
| 3.1, 3.3, 3.7 (PTW) | Quy trình PTW chi tiết **0200V thiếu** (viện dẫn nhưng không có trong 59 tài liệu) | 7 tài liệu thiếu — **cao nhất** | 5 | **Một phần:** chỉ theo dõi chỉ số hiệu quả, chưa kiểm chứng chi tiết từng bước cấp phép (BRS §9.2) |
| 1.6, 4.1, 4.2, 12.3 (kiểm tra/audit) | Quy trình kiểm tra/audit chi tiết **0002V thiếu** | 7 tài liệu thiếu — **cao** | 7 | **Một phần:** kế hoạch audit là tham số chờ Q5/Q6, chưa có mẫu kế hoạch chi tiết đã phê duyệt |
| 7.1, 10.1 (môi trường) | Kế hoạch Quản lý Môi trường **0003V thiếu** | 7 tài liệu thiếu — trung bình | 10 | **Một phần:** theo dõi ở mức ĐTM/giấy phép + quan trắc |
| 8.1, N-13 (BBS/SOC) | Chương trình An toàn Hành vi **0105V thiếu** (0004 §6 chỉ nhắc BBS/SOC) | 7 tài liệu thiếu — trung bình | 7, 9 | **Một phần:** theo dõi quan sát an toàn, chưa có chương trình BBS chi tiết |
| 6.1, N-13 (khen thưởng báo cáo) | Kế hoạch Khen thưởng **0220V thiếu** | 7 tài liệu thiếu — thấp–trung bình | 7, 8 | **Một phần:** chương trình khuyến khích báo cáo (N-13) chưa có cơ chế khen thưởng đi kèm |
| 3.3 (đào sâu) | Quy trình đào **0500V thiếu** (đào sâu >1,5 m cần PTW) | 7 tài liệu thiếu — trung bình | 5 | **Một phần:** PTW đào sâu được theo dõi, chưa có quy trình kỹ thuật đào chi tiết |
| 2.4, 11.5 (rượu/ma túy) | Chính sách hút thuốc/ma túy/rượu **0820V thiếu** (liên quan 23 lỗi nghiêm trọng — 0230 Phụ lục 1) | 7 tài liệu thiếu — trung bình | 8, 10 | **Một phần:** xử lý vi phạm theo 0230, chưa có chính sách chi tiết để viện dẫn |

**Đầu việc đã có quy trình đầy đủ (không thuộc khoảng trống):** 1.2 (0004), 1.3 (0001 §1.2), 2.2 (0100/0250), 2.3 (0250 §5.6), 2.4 (0230), 2.5 (0004 §6), 3.4 (0100 §7 — luồng 8 bước; 0110 START), 3.5 (0240), 4.1–4.5 (0001 §12; dau-viec nhóm 4 — ASSUMPTION về tần suất), 5.1–5.4 (thực hành HAZOP/PSSR; 0911/0916/0918), 6.1–6.3 (0120 §6; 0004 §6), 7.2–7.4 (0130/0160), 8.1–8.4 (0210; NĐ 44/2016), 9.1–9.4 (0810/0811; 0170/0310), 10.2–10.3 (0903/0905/0910/0912/0920; 0930/0935/0940), 11.3–11.5 (0973/0951/0960/0972/0975/0980/0990), 12.1–12.2 (0001 §12.2; 0250 §5.9).

---

## 16. QUYẾT ĐỊNH CÒN CẦN ANH CHỐT LIÊN QUAN FILE NÀY

1. **Danh sách 74 đầu việc trên có thiếu đầu việc nào anh thấy quan trọng không? Có đầu việc nào thừa / không thuộc Ban HSE không?** (Kế thừa câu hỏi của dau-viec — chưa có câu trả lời.)
2. **18 đầu việc mới N-01…N-18: anh duyệt đầu việc nào, bỏ đầu việc nào?** Mỗi đầu việc bị bỏ thì phân hệ tương ứng mất một phần chức năng (xem cột "nếu không làm" ở §13).
3. **Ứng phó khẩn cấp không có phân hệ riêng** (xem lưu ý đầu file): giữ nguyên phân bổ hiện tại (7.1→PH10, 7.2→PH9, 7.3→PH9, 7.4→PH8) hay tách thành phân hệ 13 / module con trong PH9?
4. **Nhóm 11 (an ninh, cộng đồng): giữ SEC ngoài biên chế + HR giữ A như V4-A, hay đưa vào Ban HSE?** (Kế thừa dau-viec + v4-review §13.)
5. **Đầu việc nào anh muốn chủ đầu tư tự làm mà tài liệu này đang giao cho EPC (hoặc ngược lại)?** Đặc biệt: 3.1/3.3 (PTW — ranh giới A4 kiểm chứng vs EPC cấp), 4.3 (giao thông — EPC làm, CĐT kiểm tra mẫu), 8.1 (đào tạo — EPC giảng dạy, CĐT duyệt + audit).
6. **Mốc sự cố 24h (0250 §10) vs 4h/5 ngày/20 ngày (0120 §6) và "điều tra 7–14 ngày" (dau-viec nhóm 6) vs 20 ngày (0120): ĐÃ TRẢ LỜI theo OWNER DECISION V1.1 (Q12):** thông báo ngay theo kênh khẩn cấp; 4 giờ cho thông báo ban đầu bằng văn bản với sự cố lớn/tiềm năng cao (tham số demo); 24 giờ cho báo cáo sơ bộ nếu quy trình dự án yêu cầu; tạm thời 5 ngày, cuối cùng 20 ngày, tiến độ hành động 60 ngày (tham chiếu NSRP-0120, cần xác nhận trước vận hành). Phần "điều tra 7–14 ngày vs 20 ngày" — 20 ngày là hạn báo cáo cuối cùng, không phải thời hạn điều tra; thời hạn điều tra theo file 06 (worker file 06).
7. **[V1.1] Mô hình hợp đồng mới (vòng đời theo hợp đồng, thầu phụ theo hợp đồng, scorecard theo hợp đồng) và từ vựng trạng thái mới** (`ContractRelationship`, `GateItem`, `WorkPackage`, `Task`, `Shift`, `WorkerAssignment`, `WorkHoursRecord`, `RequirementVersion`, `ControlVerificationRecord`, `ApprovalRecord` — file 05 §8 Q-KT8): anh chốt các trạng thái PROPOSED như thiết kế không?

---

*Hết file 03. Bộ 3 file thiết kế: `01-brs.md` · `02-frs.md` · `03-dau-viec-ma-tran-chuc-nang.md`.*
