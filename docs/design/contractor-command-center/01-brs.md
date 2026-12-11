# BUSINESS REQUIREMENT SPECIFICATION (BRS)
# CONTRACTOR COMMAND CENTER — DỰ ÁN LNG NGHI SƠN (PHÍA CHỦ ĐẦU TƯ)

| | |
|---|---|
| **Dự án** | LNG Nghi Sơn — Hệ thống điều hành nhà thầu phía chủ đầu tư (Công ty Cổ phần Năng lượng Điện khí LNG Nghi Sơn) |
| **Tài liệu** | 01-BRS — Business Requirement Specification |
| **Trạng thái** | **DRAFT — CHỜ ANH DUYỆT.** Tài liệu thiết kế, không phải quy trình vận hành chính thức, không phải cam kết hệ thống đã xây. |
| **Ngày** | 11/12/2026 — **V1.1 wave 2 (Worker G, hợp nhất theo OWNER DECISION V1.1): §10 viết lại theo giá trị đã chốt cho đủ 32 quyết định; §7.1/§7.3/§7.4/§7.5/§7.6, §6 (PH2/PH3/PH6/PH9/PH11), §9.3 cập nhật theo; xem ghi chú cuối file.** |
| **Người nhận** | Anh Nguyễn Bá Thắng — ứng viên Trưởng ban HSE phía chủ đầu tư |
| **Phạm vi thiết kế** | 12 phân hệ Contractor Command Center (xem §6). Chỉ viết tài liệu thiết kế — **không viết code app, không sửa site, không đẩy git**. |
| **Mô hình vận hành** | IOGP 423 Mode 2 mặc định (chủ đầu tư assurance, EPC execution); Mode quyết riêng từng hợp đồng bằng văn bản — **Q1 ĐÃ CHỐT (OWNER DECISION V1.1): Mode 2 mặc định EPC thi công; Mode 1 khi dưới HSE-MS của CĐT/vận hành; Mode 3 chỉ khi đủ điều kiện; nhiều Mode theo địa điểm/phạm vi trong cùng một hợp đồng (ContractMode — file 05 RC-24)** |
| **Ban HSSE** | Phương án V4-A: 12 người (A1, A2, A3, A4, A6, A7, A8, A9, A10, B1, B2, B3) + SEC Security Coordinator ngoài biên chế, BQLDA bố trí, báo cáo A1 |
| **Quy mô dùng để mock test** | **GIẢ ĐỊNH: 45 nhà thầu, 3.000 lao động, 5 khu vực, 12 nhân sự Ban HSSE.** Mọi số liệu quy mô trong tài liệu này đều là GIẢ ĐỊNH, chưa có kế hoạch huy động EPC xác nhận. |

## Quy ước phân loại (áp dụng cho mọi khẳng định quan trọng trong tài liệu này)

| Nhãn | Nghĩa |
|---|---|
| **VERIFIED** | Đã đọc trực tiếp trong tài liệu gốc (59 quy trình) hoặc nguồn công khai chính thức đã mở được |
| **ASSUMPTION** | Giả định thiết kế từ tài liệu nền, chưa có quy trình nào xác nhận |
| **PROPOSED** | Đề xuất mới của tài liệu này, cần anh duyệt |
| **TO BE CONFIRMED** | Chưa kiểm chứng được — cần đối chiếu văn bản gốc hoặc quyết định của anh trước khi dùng chính thức |

**Quy tắc chung:** không bịa số liệu, tỉ lệ, KPI, thời hạn, chứng chỉ, tên người. Mọi ngưỡng chưa được phê duyệt viết dạng **tham số** (ví dụ: `NGƯỠNG_TRIR_MỤC_TIÊU` [mặc định đề xuất 0,18 — PROPOSED, chờ phê duyệt]), không viết như số đã chốt. Mọi số liệu giả định ghi rõ **GIẢ ĐỊNH**.

## Nguồn chân lý của tài liệu này

| Nguồn | Dùng cho |
|---|---|
| `quan-ly-nha-thau-nghien-cuu.md` (GĐ0, 11/12/2026) — 5 phát hiện, vòng đời 8 giai đoạn IOGP 423, khoảng trống G1–G12, 7 tài liệu thiếu, Q1–Q8 | Khung vòng đời, khoảng trống, quyết định |
| `dau-viec-hse-thi-cong.md` (10/12/2026) — 12 nhóm, ~50 đầu việc | Danh mục đầu việc gốc (file 03) |
| `v4-review.md` (10/12/2026) — §1 kết luận, §6 RACI, §13 quyết định còn nợ | Tổ chức V4-A, RACI Mode 2, workload, backup |
| `org-12-proposal.md` (10/12/2026) | Cơ sở pháp lý/thông lệ (NĐ 39/2016, NĐ 44/2016, IOGP 423, điểm neo Khazzan). **Lưu ý:** bản này là bản tiền-V4 (gộp A9, B3 kiêm 3 khu, B4/B5) — những điểm đó đã được V4 sửa; khi mâu thuẫn, **lấy V4-A làm chuẩn**. |
| 59 quy trình LNG (NSRP-xxxx) | Số liệu VERIFIED trích đúng nguồn (xem §1.3) |

---

## 1. BỐI CẢNH — VẤN ĐỀ CẦN GIẢI QUYẾT

### 1.1. Năm phát hiện của nghiên cứu GĐ0 (11/12/2026)

| # | Phát hiện | Nguồn |
|---|---|---|
| F1 | **Không có tiền kiểm HSE cho nhà thầu chính.** "Tiền kiểm/prequalification" xuất hiện 0 lần trong gần như toàn bộ 59 tài liệu; chỉ NSRP-0975 §6.3 có sơ tuyển — cho nhà cung cấp/nhà thầu phụ **địa phương (SME)**, không có tiêu chí HSE, không áp cho EPC tổng thầu. Trong khi IOGP 423 và ISO 45001 §8.1.4 đều coi tiêu chí HSE khi lựa chọn nhà thầu là điều kiện bắt buộc ("shall"). **Khoảng trống lớn nhất nằm ở đầu vòng đời, không phải ở hiện trường.** | GĐ0 §1.1 — VERIFIED (quét từ khóa 59 file text) |
| F2 | **Ba lớp bảo đảm chưa được viết rạch ròi.** IOGP 423 §6.2 phân biệt verification (nhà thầu tự kiểm tra) / monitoring (chủ đầu tư kiểm tra theo mẫu, theo rủi ro — **không lặp lại việc của nhà thầu**) / audit (độc lập, ngẫu nhiên). 59 tài liệu giao kiểm tra/audit rải rác (NSRP-0001 §12, NSRP-0004 §12) nhưng **không quy trình nào định nghĩa ba lớp này và ranh giới giữa chúng**. Đây là điểm dễ gây lỗi vận hành nhất cho một ban HSE mỏng (12 người): hoặc buông lỏng, hoặc can thiệp sâu tới mức làm thay nhà thầu. | GĐ0 §1.2 — VERIFIED |
| F3 | **Hệ thống PTW thiếu đúng quy trình trung tâm.** PTW được viện dẫn ở NSRP-0001 §9, NSRP-0250 §17, NSRP-0100 §7 bước 7, nhưng quy trình PTW chi tiết **S-000-1654-0200V KHÔNG có trong 59 tài liệu**. Tổng cộng **7 tài liệu được viện dẫn nhưng thiếu** (xem §9.2). | GĐ0 §1.3 — VERIFIED |
| F4 | **Không có vòng lặp "đánh giá cuối hợp đồng → xếp hạng lại → dùng cho lần thầu sau".** Không có quy trình đánh giá hiệu quả nhà thầu cuối kỳ, không có thẻ điểm (scorecard), không có cơ chế nâng/hạ hạng hay "Do Not Use". Nhà thầu làm tốt hay làm tệ đều không để lại dấu vết có hệ thống cho lần thầu sau. | GĐ0 §1.4 — VERIFIED |
| F5 | **KPI hiện tại chỉ đo tai nạn, chưa đo hiệu quả của chính quá trình bảo đảm.** KPI trong 59 tài liệu là KPI tụt hậu (TRIR, LTIR, sơ cứu, tai nạn giao thông — NSRP-0001 §12.2). IOGP 423 yêu cầu thêm KPI của quá trình bảo đảm (ví dụ: tỉ lệ % các lần kiểm tra xác minh đã hoàn thành theo kế hoạch xác minh). | GĐ0 §1.5 — VERIFIED |

### 1.2. Bài toán nhân sự: Ban 12 người, hiện trường đã đầy 100%

Workload GĐ2 cao điểm theo v4-review (ASSUMPTION — tần suất × thời lượng, năng lực kế hoạch 32 giờ/tuần/người, phải đo lại sau 3 tháng vận hành):

| Vị trí | Tải GĐ2 | Ý nghĩa với thiết kế công cụ |
|---|---|---|
| B1/B2/B3 (hiện trường, nhóm) | **~99–102%** | Không còn dư — mọi phát sinh phải lấy từ nguồn khác (tư vấn dự phòng, SIMOPS dời việc). Công cụ **không được tạo thêm việc nhập liệu hiện trường**; ghi nhận hiện trường phải nhanh hơn giấy hiện tại, nếu không nó sẽ bị bỏ. |
| A10 (Hồ sơ & Dữ liệu) | **97%** (60 giao dịch/tuần); **128% nếu lên 100 giao dịch/tuần** | Nút thắt thứ hai. Công cụ phải **tự động định tuyến/phê duyệt** và giảm giao dịch thủ công — nếu không, A10 gãy đầu tiên. **Q14 đã chốt:** cảnh báo khi dự báo vượt 85–90% năng lực; DCC BQLDA hỗ trợ ưu tiên; 3 tháng là mốc đánh giá lại. |
| A4 (Control of Work & Interface) | **92%** | Đủ việc cho 1 vị trí chuyên trách — nhưng chỉ khi A4 kiểm chứng **hệ thống**, không ký từng giấy phép thường quy thay EPC (nếu ký từng giấy phép, tải vượt 60 giờ/tuần). |
| A2 (Phó ban) | **89%** (V4A) | Nút thắt vận hành — công cụ phải cho A2 **một màn hình duy nhất** để điều hành ngày, thay vì phải gom thông tin từ nhiều nguồn. |
| A9 (Đào tạo & Năng lực) | **88%** | Đào tạo luân chuyển ~3.000 lao động (GIẢ ĐỊNH) là dòng việc liên tục — ma trận đào tạo và hồ sơ năng lực phải tự cập nhật từ dữ liệu huy động, không nhập tay từng người. |
| A6 (System & Assurance) | **84%** | Cần tách tải: dữ liệu NCR/CAPA → A10; xác minh khắc phục → B1/B2/B3; điều tra hiện trường → A2 (v4-review §2.4). Công cụ phải **gán đúng việc cho đúng vai trò** theo ma trận này. |
| A1 (Trưởng ban) | **48%** | Tải quyết định, không phải tải khối lượng — công cụ phải đưa lên A1 **quyết định + ngoại lệ**, không phải dữ liệu thô. |

**Kết luận bài toán:** Ban 12 người không thể vận hành quản lý nhà thầu bằng giấy + bảng tính + họp miệng ở quy mô GIẢ ĐỊNH 45 nhà thầu / 3.000 lao động. Công cụ chỉ có giá trị nếu nó **lấy việc khỏi tay người** (tự động hóa, cảnh báo, định tuyến), không phải **chuyển việc từ giấy sang màn hình**.

### 1.3. Số liệu VERIFIED từ 59 quy trình được dùng trong tài liệu này (trích đúng nguồn)

| Số liệu / yêu cầu | Nguồn | Ghi chú |
|---|---|---|
| HSSE Plan trong **30 ngày** sau trao thầu; phê duyệt trước khi làm việc | NSRP-0250 §8.7 — VERIFIED | |
| SWMS nộp **≥7 ngày** trước làm việc; **không làm việc trước khi phê duyệt** | NSRP-0250 §8.3 — VERIFIED | Đầu mối phê duyệt mâu thuẫn: xem §9.3 M2 |
| Thẻ ID: danh sách + ảnh nộp **7 ngày** trước | NSRP-0250 §8.2 — VERIFIED | |
| Lịch nhân lực **≥2 tháng** trước huy động, nộp hằng tháng | NSRP-0250 §6 — VERIFIED | |
| Sự cố: thông báo ban đầu **4h** (lớn/tiềm năng cao) / tạm thời **5 ngày** / cuối cùng **20 ngày** / hành động khắc phục **60 ngày** | NSRP-0120 §6 — VERIFIED | Mốc 24h (0250 §10) mâu thuẫn — xem §9.3 M1; **lấy 0120 làm chuẩn** |
| Tỉ lệ HSE nhà thầu phụ: HSE **1:50**, giám sát chuyên ngành **1:200**, tổ trưởng **1:10**, sơ cứu **1:50** | NSRP-0250 §5.6 — VERIFIED | Đây là tỉ lệ của **tầng thi hành nhà thầu**, không dùng để tính biên chế chủ đầu tư |
| **11 vai trò** cần thẻ ủy quyền (authorisation badges) | NSRP-0250 §8.8 — VERIFIED | |
| **23 lỗi nghiêm trọng = sa thải ngay**; thang kỷ luật 4 bậc; quy tắc 3 lần | NSRP-0230 §6–§7, Phụ lục 1 — VERIFIED | |
| Luồng JSA/SWMS **8 bước** (B1–B8) | NSRP-0100 §7 — VERIFIED | |
| Công thức TRIR/LTIR (OSHA, /200.000 giờ) | NSRP-0001 §12.2 — VERIFIED | |
| Mục tiêu **0 tử vong, TRIR <0,18** | NSRP-0001 §1.2 — VERIFIED là mục tiêu trong quy trình; **Q6 đã chốt: TRIR 0,18 chỉ là tham số tham chiếu lịch sử, không phải chuẩn ngành hay điều kiện loại trừ** | Viết dạng tham số `NGƯỠNG_TRIR_MỤC_TIÊU` [0,18 — tham số tham chiếu lịch sử theo Q6] |
| Tỉ lệ assurance chủ đầu tư **1:250** | Điểm neo BP Khazzan ~52/13.000 (Oil & Gas Review 19/09/2017) — VERIFIED điểm neo; **PROPOSED khi áp dụng** | Không phải chuẩn ngành; không dùng để suy ra biên chế tự động |
| Đào tạo NĐ 44/2016: Nhóm 2 ≥48 giờ, chứng chỉ 2 năm; Nhóm 5 tổng ≥56 giờ | NĐ 44/2016 — VERIFIED (qua v4-review/org-12) | Viện dẫn TT 37/2005 trong NSRP-0210 §4.1 đã lỗi thời — TO BE CONFIRMED (xem §9.3 M3) |

---

## 2. MỤC TIÊU — CƠ CHẾ GIẢM TẢI CỤ THỂ CHO BAN 12 NGƯỜI

Mục tiêu tổng: **xây một hệ thống điều hành nhà thầu giúp Ban HSSE 12 người kiểm soát được 45 nhà thầu / 3.000 lao động (GIẢ ĐỊNH) bằng assurance theo IOGP 423 Mode 2 — mà không tăng biên chế, không làm thay EPC.** Mục tiêu này chỉ đạt khi mỗi cơ chế dưới đây vận hành được; nói "giảm tải" chung chung không được tính là đạt.

### 2.1. Mục tiêu kinh doanh / vận hành (đo được — xem tiêu chí chấp nhận §8)

| # | Mục tiêu | Đo bằng |
|---|---|---|
| O1 | **Không ai phải đi tìm thông tin nhà thầu.** Mọi câu hỏi điều hành hằng ngày ("nhà thầu X đã nộp HSSE Plan chưa?", "ai chưa induction?", "NCR nào quá hạn?") trả lời được từ một màn hình duy nhất trong thời gian ngắn hơn họp/gọi điện hiện tại. | §8 AC-01 |
| O2 | **Cổng huy động khóa cứng.** Không đủ điều kiện Stage-Gate thì không cho làm việc — quyết định do hệ thống chặn, không do một người phải đứng ra từ chối bằng miệng. | §8 AC-02 |
| O3 | **Cảnh báo trước hạn, không phát hiện sau hạn.** Mọi yêu cầu có thời hạn (HSSE Plan 30 ngày, SWMS 7 ngày, thẻ ID 7 ngày, chứng chỉ, NCR, hành động khắc phục) đều có cảnh báo trước hạn; quá hạn tự leo thang. | §8 AC-03 |
| O4 | **Nhập một lần, dùng nhiều nơi.** Dữ liệu gốc (nhân sự, chứng chỉ, thiết bị, SWMS, sự cố) do EPC/nhà thầu nhập một lần; dashboard, báo cáo tháng, thẻ điểm, hồ sơ bàn giao đều suy ra từ cùng một nguồn — không nhập lại, không đối chiếu tay giữa các bảng. | §8 AC-04 |
| O5 | **KPI dẫn đầu đo quá trình bảo đảm**, không chỉ KPI tai nạn — để phát hiện sớm hệ thống nhà thầu đang rệu rã trước khi tai nạn xảy ra. | §8 AC-05 |
| O6 | **Hồ sơ nhà thầu để lại dấu vết cho lần thầu sau.** Mọi nhà thầu kết thúc hợp đồng đều có hồ sơ hiệu quả + xếp hạng; nhà thầu tệ không thể quay lại bằng hồ sơ trắng. | §8 AC-06 |
| O7 | **Không phá cấu trúc/nội dung/chức năng hiện có của app** thanghse.vercel.app (59 quy trình, 65 tài liệu đào tạo, sơ đồ tổ chức, chatbot AI Gemini). Thêm phân hệ mới, không sửa nội dung cũ. | §8 AC-07 |

### 2.2. Cơ chế giảm tải — từng cơ chế gắn với đúng nút thắt workload (§1.2)

| # | Cơ chế | Nút thắt được gỡ | Cách nó giảm tải (cụ thể, không chung chung) |
|---|---|---|---|
| G-T1 | **My Work Dashboard theo vai trò** — mỗi người mở app thấy đúng việc của mình hôm nay (việc tới hạn, việc quá hạn, việc chờ mình phê duyệt, việc leo thang tới mình), không phải đi lục 5 bảng tính. | A2 (89%), A1 (quyết định) | A2 không còn phải gom thông tin từ B1/B2/B3/A4/A10 bằng điện thoại trước họp sáng; A1 chỉ thấy quyết định + ngoại lệ, không thấy dữ liệu thô. |
| G-T2 | **Stage-Gate khóa cứng + checklist huy động tự động** — hệ thống tự đối chiếu điều kiện (HSSE Plan đã phê duyệt? SWMS ≥7 ngày? induction? thẻ ID? bảo hiểm? nhân sự HSE chủ chốt đã xác minh?) và chặn "cho phép làm việc" khi thiếu; người quyết chỉ bấm phê duyệt/ngoại lệ, không phải đi kiểm tra từng mục bằng tay. | A2, B1/B2/B3 (99%) | Bỏ việc kiểm tra thủ công từng hồ sơ huy động; bỏ tranh cãi miệng "đủ hay chưa đủ" — hệ thống đã tính. |
| G-T3 | **Cảnh báo hết hạn + leo thang tự động theo mốc quy trình** (30 ngày / 7 ngày / 4h / 5 ngày / 20 ngày / 60 ngày — VERIFIED) | A10 (97%), A6 (84%) | A10/A6 không phải rà soát tay từng hạn; hệ thống nhắc trước hạn và tự leo thang khi quá hạn (xem §7.7). |
| G-T4 | **Định tuyến + phê duyệt tự động cho hồ sơ** (Master Document Register) — tài liệu đi đúng người phê duyệt theo vai trò + phạm vi hợp đồng, nhắc khi chờ lâu, lưu phiên bản tự động. Mục tiêu thiết kế: giảm thời gian xử lý mỗi giao dịch so với 15 phút/giao dịch hiện tại (ASSUMPTION — v4-review §2.6; phải đo lại sau 3 tháng vận hành). | A10 (97% → gãy ở 100 giao dịch/tuần) | Đây là cơ chế bắt buộc, không phải tùy chọn: nếu không có, A10 quá tải 128% khi hồ sơ tăng. Nếu sau 3 tháng A10 vẫn >100% liên tục thì kích hoạt phương án dự phòng đã nêu ở v4-review §2.6 (DCC BQLDA hỗ trợ / thuê dịch vụ dữ liệu — cần anh quyết riêng, vượt trần 12 người). |
| G-T5 | **Kiểm tra theo mẫu dựa trên rủi ro, không dàn đều** — hệ thống xếp hạng khu vực/công việc theo rủi ro và gợi ý lịch tuần tra/chứng kiến (dồn về nơi có việc trọng yếu), thay vì mỗi trưởng khu tự nhớ và tự chia đều. | B1/B2/B3 (99%) | Không tạo thêm giờ — mà **dời giờ từ việc rủi ro thấp sang việc rủi ro cao**; việc trọng yếu không có người chứng kiến thì SIMOPS dời lịch (kiểm soát bằng lịch, không bằng thêm người — v4-review §2.3). |
| G-T6 | **Nhập liệu tại hiện trường bằng mobile/iPad + offline** — tuần tra, quan sát, kiểm tra chuyên đề ghi ngay tại chỗ (ảnh + vị trí + checklist), đồng bộ khi có mạng; không ghi giấy rồi về văn phòng nhập lại. | B1/B2/B3, A10 | Bỏ khâu nhập lại; A10 không phải nhập hộ dữ liệu hiện trường. |
| G-T7 | **Báo cáo ngày/tuần/tháng tự sinh từ dữ liệu gốc** — báo cáo HSSE tháng, báo cáo cho Giám đốc Dự án, báo cáo cho bên cho vay (5 ngày / 60 ngày — VERIFIED, NSRP-0120 §6) được tổng hợp tự động; người làm chỉ rà soát và phê duyệt, không soạn từ đầu. | A10, A6, A1 | Bỏ việc soạn báo cáo thủ công từ nhiều nguồn rời rạc. |
| G-T8 | **Một nguồn dữ liệu thống nhất + kiểm soát trùng lặp EPC vs nhà thầu phụ** — mỗi sự kiện (sự cố, giờ công, nhân sự, NCR) có một bản ghi gốc duy nhất với chủ sở hữu rõ ràng; số liệu EPC và nhà thầu phụ đối chiếu tự động, lệch thì báo, không để hai con số khác nhau cùng tồn tại trong hai báo cáo. | A10, A6, A1 | Bỏ việc đối chiếu tay và tranh cãi "số nào đúng" trước mỗi kỳ báo cáo. |
| G-T9 | **AI Assistant trích dẫn có kiểm soát** — trả lời câu hỏi về nhà thầu bằng cách trích đúng quy trình (ví dụ: "nhà thầu phụ X chưa nộp HSSE Plan thì được làm việc không?" → trích NSRP-0250 §8.7), có phân quyền theo vai trò, không tự quyết thay người, không bịa nội dung ngoài nguồn. | Toàn Ban | Bỏ việc tra cứu thủ công trong 59 quy trình; nhưng AI **không** thay thế quyết định phê duyệt, dừng việc, hay ngoại lệ (xem FRS §3.10). |
| G-T10 | **Ma trận backup + kiểm soát workload hiển thị trực tiếp** — khi một vị trí vắng (nghỉ phép/ốm/điều tra cấp 3), hệ thống hiển thị ngay người backup được chỉ định (v4-review §7.1) và tải hiện tại của người đó; nếu backup đã quá tải thì báo A1 thay vì âm thầm dồn việc. | A2, B1/B2/B3 | Ngăn việc "người vắng thì việc tự động rơi sang người đã đầy" — nguyên nhân chính của stress test 148,8% / 297,7% (v4-review §7.2). |

**Nguyên tắc đo lường giảm tải:** giảm tải chỉ được công nhận khi đo được bằng số (giờ xử lý mỗi giao dịch, số lần nhập lại, số ngày quá hạn phát hiện muộn, tỉ lệ báo cáo soạn tay). Cảm nhận "nhẹ hơn" không được tính là bằng chứng (xem §8).

---

## 3. PHẠM VI

### 3.1. Bao gồm (In scope)

1. Toàn bộ vòng đời **hợp đồng G0–G7** (file 06 §2 — Lập kế hoạch & quyết định Mode → Tiền kiểm → Đấu thầu & trao thầu → Huy động readiness gate → Bắt đầu từng công việc → Thi công & kiểm soát → Rút quân → Đánh giá cuối & đóng hợp đồng; ánh xạ IOGP 423 GĐ1–GĐ8), phía chủ đầu tư, Mode 2 mặc định. **Không còn "vòng đời nhà thầu" cấp pháp nhân (M9 — V1.1):** vòng đời theo từng hợp đồng; đình chỉ là trạng thái hợp đồng.
2. 12 phân hệ ở §6, cho **GIẢ ĐỊNH 45 nhà thầu / 3.000 lao động / 5 khu vực (Z1–Z5)**.
3. Nhà thầu nhiều tầng: EPC → nhà thầu phụ → nhà thầu phụ cấp dưới, theo hợp đồng và phạm vi từng gói; cây thầu phụ, khai báo thầu phụ, quyền từ chối thầu phụ vì lý do HSE (học TotalEnergies CR-GR-HSE-501 — nguồn thứ cấp, cần đối chiếu trước khi viết thành điều khoản hợp đồng).
4. Dữ liệu động ngay từ MVP (danh sách nhà thầu, trạng thái, KPI theo thời gian) — **không** dùng dữ liệu tĩnh trong `content.json` làm nơi lưu vận hành (xem §10, Q4-mới: quyết định kiến trúc dữ liệu — GĐ0 §6.5 Q4 đề xuất bắt đầu bằng dữ liệu tĩnh rồi chuyển động; tài liệu này **đề xuất ngược lại: database động ngay từ MVP**, lý do ở §10).
5. Tích hợp chỉ-đọc/liên kết với app hiện có: 59 quy trình, sơ đồ tổ chức V4-A, 65 tài liệu đào tạo, chatbot AI Gemini (xem FRS §5).
6. Song ngữ Việt–Anh cho các trường dữ liệu chính — **Q8 ĐÃ CHỐT: i18n ngay từ MVP; tiếng Việt mặc định; chuyển VI/EN toàn giao diện vận hành chính; không hiển thị song ngữ mọi nút/bảng** (xem §10).

### 3.2. LOẠI TRỪ rõ ràng (Out of scope — không được làm, dù có yêu cầu phát sinh)

| # | Loại trừ | Lý do |
|---|---|---|
| X1 | **Không thay thế hệ thống PTW của EPC.** Công cụ chỉ theo dõi/kiểm chứng hiệu quả hệ thống cấp phép (giấy phép đang mở/quá hạn/vi phạm/thời gian chờ — v4-review nhóm 3.7) và điều phối giao diện/SIMOPS. Việc cấp PTW thường quy vẫn do PTW coordinator của từng EPC thực hiện theo hệ thống đã được chủ đầu tư phê duyệt; A4 kiểm chứng hệ thống, không ký giấy phép thường quy thay EPC. | IOGP 423 Mode 2; v4-review §2.3. Nếu A4 phải ký từng giấy phép, tải vượt 60 giờ/tuần. |
| X2 | **Không thay thế giám sát trực tiếp (verification) của EPC.** Công cụ không biến Ban 12 người thành đội giám sát từng mặt trận. Monitoring của chủ đầu tư là kiểm tra theo mẫu, theo rủi ro — kiểm tra rằng quy trình xác minh của nhà thầu đang được tuân thủ, không lặp lại verification (IOGP 423 §6.2). | F2 (§1.1). |
| X3 | **Không quản lý tiến độ thi công, thương mại, chi phí, thanh toán ngoài phạm vi HSE.** Công cụ không theo dõi % hoàn thành khối lượng, không quản lý hợp đồng thương mại, không xử lý thanh toán. Chỉ dùng dữ liệu tiến độ/huy động ở mức cần thiết để xếp lịch kiểm tra theo rủi ro và Stage-Gate (ví dụ: lịch huy động nhân lực ≥2 tháng — NSRP-0250 §6). Quyền giữ lại giấy phép bắt đầu / giữ lại thanh toán tới khi audit trước thi công đạt (IOGP 423 v2.0 §6.4) là **quyền hợp đồng** — công cụ chỉ ghi lại trạng thái audit làm căn cứ, không thực hiện việc giữ thanh toán. | Giữ công cụ đúng vai trò HSE; tránh biến thành hệ thống quản lý dự án. |
| X4 | **Không thay thế hệ thống quản lý HSE của EPC (HSE-MS của nhà thầu).** Mỗi EPC vận hành HSE-MS của mình + bridging document nối với HSE-MS của chủ đầu tư (G3 — chưa có quy trình, xem §9.2). Công cụ quản lý **giao diện và bằng chứng assurance**, không quản lý nội bộ HSE-MS của EPC. | IOGP 423 Mode 2. |
| X5 | **Không thay thế đào tạo của EPC.** Giảng dạy do giảng viên EPC + LMS thực hiện; A9 duyệt chương trình + audit chất lượng + quản ma trận đào tạo. Công cụ không đứng lớp, không cấp chứng chỉ thay đơn vị huấn luyện. | v4-review §2.5. |
| X6 | **Không thay thế phòng khám / y tế / PCCC của EPC.** EPC cung cấp bác sĩ, y tá, xe cứu thương, đội PCCC cơ sở (tối thiểu 25 thành viên kiêm nhiệm khi ≥100 người — NĐ 105/2025 Điều 20, TO BE CONFIRMED diện đội chuyên ngành). Công cụ chỉ giám sát/kiểm chứng. | org-12-proposal §2.2. |
| X7 | **Không thay thế HR dự án** về lao động địa phương, bồi thường, khiếu nại cộng đồng, kỷ luật lao động (NSRP-0990, 0960, 0972, 0973, 0980). Ban HSE chỉ giám sát/C (consulted) ở các mảng này theo RACI v4-review §6; HR giữ A. | v4-review §6. |
| X8 | **Không lưu trữ hồ sơ pháp lý gốc thay cho hệ thống quản lý tài liệu của dự án.** Công cụ lưu bằng chứng vận hành (ảnh, biên bản, trạng thái phê duyệt) và liên kết tới tài liệu gốc; bản gốc pháp lý (giấy phép môi trường, ĐTM, bảo hiểm) vẫn do chủ sở hữu tài liệu quản lý theo Master Document Register. | Tránh trùng lặp kho lưu trữ. |
| X9 | **Không ra quyết định tự động thay người** ở các quyết định có thẩm quyền: dừng việc, sa thải, ngoại lệ Do Not Use, cho phép làm việc có điều kiện, phê duyệt SWMS. Hệ thống chỉ đề xuất/chặn theo quy tắc đã phê duyệt — **quy tắc phê duyệt kiểm soát ở backend (Rules Engine, file 07 §0.4.2), không chỉ ở UI**; quyết định thuộc về người có thẩm quyền theo bảng thẩm quyền chuẩn file 07 §0.4.1 (`GATE_APPROVER` / `NCR_CLOSER` / `SWMS_APPROVER` — Q3/Q11 đã chốt; xem §10). | Quyền dừng việc và trách nhiệm pháp lý thuộc về con người, không thuộc về phần mềm. |

---

## 4. NGUYÊN TẮC THIẾT KẾ (bắt buộc — mọi yêu cầu sau này phải tuân thủ)

| # | Nguyên tắc | Hệ quả thiết kế |
|---|---|---|
| P1 | **Mục tiêu là hệ thống điều hành, không phải phần mềm lưu trữ hồ sơ.** Mỗi phân hệ phải trả lời được: "nó giúp ai quyết định cái gì, hôm nay?" Phân hệ nào chỉ lưu trữ mà không dẫn tới quyết định thì không xây. | Mọi màn hình chính đều có trạng thái → hành động → người chịu trách nhiệm → hạn. Không có màn hình "danh sách chết". |
| P2 | **Một nguồn dữ liệu thống nhất, nhập một lần dùng nhiều nơi.** | Mỗi dữ kiện có một chủ sở hữu nhập duy nhất (EPC nhập dữ liệu gốc; chủ đầu tư nhập kết quả kiểm chứng/đánh giá). Không có trường nào phải nhập ở hai nơi. |
| P3 | **EPC cung cấp dữ liệu gốc; chủ đầu tư kiểm chứng/đánh giá/điều phối/can thiệp theo thẩm quyền.** | Phân quyền theo V4-A + phạm vi hợp đồng (FRS §3.2). EPC không thấy được đánh giá nội bộ của chủ đầu tư về mình; chủ đầu tư không sửa được dữ liệu gốc của EPC (chỉ ghi nhận kiểm chứng/không phù hợp). |
| P4 | **Không hard-code tỉ lệ/KPI/thời hạn/yêu cầu tham chiếu chưa được phê duyệt.** Mọi ngưỡng là tham số có trạng thái phê duyệt (đã phê duyệt / đề xuất / chờ phê duyệt / hết hiệu lực) và có nguồn (quy trình nào, mục nào, hay quyết định nào). | Requirement Register (§7.9) là nơi duy nhất ghi ngưỡng; mọi màn hình hiển thị ngưỡng đều trích từ đó. |
| P5 | **Không phá cấu trúc/nội dung/chức năng hiện có của app.** | Tích hợp chỉ-đọc/liên kết (FRS §5). Mọi thay đổi nội dung 59 quy trình đều phải đi qua quy trình soát xét tài liệu hiện có, không đi qua công cụ này. |
| P6 | **Stage-Gate xuyên suốt, không chỉ ở huy động.** Từ tiền kiểm → trao thầu → huy động → thi công → rút quân → đóng hợp đồng, mỗi chuyển giai đoạn đều có điều kiện rõ ràng và người quyết rõ ràng. | Không có chuyển giai đoạn "tự động cho qua" khi thiếu điều kiện, trừ ngoại lệ có phê duyệt bằng văn bản (xem §7.3). |
| P7 | **Hiệu lực của từng biện pháp kiểm soát trọng yếu được theo dõi riêng.** Một biện pháp mất hiệu lực thì hệ thống báo, dù KPI tổng thể vẫn đẹp. | Xem §7.4. |
| P8 | **KPI cao không bù kiểm soát trọng yếu mất hiệu lực.** | Xem §7.5 — cấm cộng gộp che lỗi. |
| P9 | **Mọi thay đổi điều kiện đã phê duyệt đều phải qua MoC.** Thay đổi phạm vi, nhân sự chủ chốt, thiết bị, tiêu chí đã thống nhất — không tự ý đổi rồi báo sau. | Xem §7.6, phân hệ 12. |
| P10 | **Bằng chứng trước, tuyên bố sau.** Không tuyên bố công cụ đạt yêu cầu vận hành khi chưa kiểm thử (mock test với dữ liệu GIẢ ĐỊNH + kiểm thử chấp nhận §8). | Mọi tuyên bố "đạt" trong tài liệu này đều là tuyên bố thiết kế, không phải tuyên bố vận hành. |
| P11 | **Quy tắc phê duyệt kiểm soát ở backend, không chỉ ở UI (V1.1).** Mọi quyết định thẩm quyền (`GATE_APPROVER`, `NCR_CLOSER`, `SWMS_APPROVER`, Do Not Use) được Rules Engine kiểm tra ở tầng server theo bảng thẩm quyền chuẩn file 07 §0.4 + tham số hiện hành trước khi cho chuyển trạng thái; API từ chối khi actor không khớp. | Giao diện chỉ hiển thị người quyết hiện tại + trạng thái tham số — không phải lớp kiểm soát duy nhất (file 06 §0.2 nguyên tắc 7; file 07 §0.4.2). |

---

## 5. NGƯỜI DÙNG & VAI TRÒ (V4-A)

| Vai trò | Người | Dùng công cụ để làm gì (1 dòng) | Phân hệ chính |
|---|---|---|---|
| **A1** Trưởng ban HSE | Anh Thắng (ứng viên) | Quyết định, ngoại lệ, xem toàn cảnh, đối ngoại (Giám đốc Dự án, BQLDA, cơ quan chức năng, bên cho vay) | 1, 3, 11, 12 |
| **A2** Phó Trưởng ban | Chưa có tên — TO BE CONFIRMED (không bịa tên người) | Điều hành hằng ngày, điều tra sự cố, quản lý nhà thầu, trực luân phiên | 1, 4, 5, 8 |
| **A3** An toàn quy trình | Chưa có tên | HAZOP/QRA/SIL close-out, PSSR, MoC, rủi ro LNG | 6, 12 |
| **A4** Control of Work & Interface Coordinator | Chưa có tên | SIMOPS, kiểm chứng hệ thống PTW, giao diện nhà thầu | 5 |
| **A6** System & Assurance Lead | Chưa có tên | Tiền kiểm, audit, NCR/CAPA hệ thống, danh mục pháp lý, thẻ điểm | 3, 7, 8, 11 |
| **A7** Môi trường | Chưa có tên | ĐTM/Giấy phép môi trường, quan trắc, chất thải | 10 (mảng môi trường), 7 |
| **A8** SKNN & Ứng cứu | Chưa có tên | Y tế, ứng cứu, diễn tập, khu lưu trú (mảng y tế/vệ sinh) | 9, 7 |
| **A9** Đào tạo & Năng lực | Chưa có tên | Ma trận đào tạo, năng lực/chứng chỉ, audit chất lượng giảng dạy | 9 |
| **A10** Hồ sơ & Dữ liệu | Chưa có tên | Master Document Register, dashboard, KPI, NCR/CAPA dữ liệu, báo cáo | 1, 10, 11 |
| **B1** Trưởng khu LNG (Z2 + Z4 Bắc) | Chưa có tên | Assurance khu Z2, chứng kiến việc rủi ro cao, báo cáo ngày; Phó ban thay thế được chỉ định | 5, 6, 7 |
| **B2** Trưởng khu Nhà máy điện (Z3 + Z4 Nam) | Chưa có tên | Assurance khu Z3 | 5, 6, 7 |
| **B3** Trưởng khu Biển (Z1 chuyên trách) | Chưa có tên | Assurance khu Z1 (biển), hỗ trợ Z4 khi biển nghỉ đợt | 5, 6, 7 |
| **SEC** Security Coordinator (ngoài biên chế, BQLDA bố trí, báo cáo A1) | Chưa có tên | Quản trị an ninh, kiểm soát ra vào, điều tra sự cố an ninh, an ninh cảng/ISPS (TO BE CONFIRMED cảng có thuộc ISPS không) | 10 (mảng an ninh), 7 |
| **EPC / nhà thầu chính** (Contractor Portal) | Đại diện từng EPC | Nộp HSSE Plan, SWMS, JSA, danh sách nhân sự/thiết bị, báo cáo sự cố, báo cáo tháng; khai báo nhà thầu phụ | 2, 3, 4, 9 |
| **Nhà thầu phụ** (qua EPC) | Qua Contractor Portal của EPC | Nộp hồ sơ qua EPC; không nộp trực tiếp cho chủ đầu tư (trừ khi hợp đồng quy định khác — TO BE CONFIRMED) | 2, 4, 9 |
| **HR dự án** | Chưa có tên | Lao động địa phương, bồi thường, khiếu nại cộng đồng/người lao động (giữ A theo RACI) | 10 (mảng cộng đồng), 11 |
| **Giám đốc Dự án / BQLDA** | Chưa có tên | Xem báo cáo tổng hợp, quyết định ngoại lệ cấp dự án | 1, 11 |
| **Tư vấn độc lập / điều tra viên độc lập** | Thuê ngoài khi kích hoạt | Audit độc lập hằng năm, điều tra sự cố cấp 3 | 7, 8 |
| **Bên cho vay (Lenders)** | — | Nhận báo cáo sự cố tạm thời (5 ngày) / tiến độ (60 ngày) qua kênh chính thức — VERIFIED NSRP-0120 §6 | 8, 11 |

**Lưu ý phân quyền:** EPC chỉ thấy dữ liệu của chính mình + các yêu cầu áp cho mình; không thấy đánh giá nội bộ, thẻ điểm nội bộ, hay dữ liệu của EPC khác. Chủ đầu tư thấy toàn bộ. HR thấy mảng cộng đồng/lao động. SEC thấy mảng an ninh. Chi tiết ở FRS §3.2.

---

## 6. MÔ TẢ 12 PHÂN HỆ

Mỗi phân hệ: mục đích, người dùng chính, đầu vào / đầu ra, giá trị mang lại. Giai đoạn vòng đời IOGP 423 tương ứng ghi ở mỗi phân hệ. Phân hệ nào lấp khoảng trống G1–G12 nào ghi rõ (xem Phụ lục A).

### Phân hệ 1 — Executive Contractor Command Center
**Giai đoạn:** Xuyên suốt (1–8). **Lấp khoảng trống:** G12 (một phần — hiển thị KPI bảo đảm).

| | |
|---|---|
| **Mục đích** | Một màn hình duy nhất cho Trưởng ban / Phó ban điều hành nhà thầu trong ngày: toàn cảnh 45 nhà thầu (GIẢ ĐỊNH), trạng thái Stage-Gate, cảnh báo, quyết định đang chờ, workload Ban 12 người. |
| **Người dùng chính** | A1, A2; Giám đốc Dự án / BQLDA (xem tổng hợp); A10 (vận hành dữ liệu) |
| **Đầu vào** | Trạng thái từ 11 phân hệ còn lại; dữ liệu EPC nhập qua Contractor Portal; lịch thi công / huy động; workload và lịch trực luân phiên (v4-review §3.3, §7.1) |
| **Đầu ra** | Dashboard điều hành ngày (việc tới hạn / quá hạn / chờ phê duyệt / leo thang); báo cáo ngày cho A1; cảnh báo khi workload một vị trí vượt ngưỡng; danh sách quyết định chờ A1/A2 |
| **Giá trị mang lại** | A2 không còn gom thông tin bằng điện thoại trước họp sáng (G-T1); A1 chỉ thấy quyết định + ngoại lệ (G-T1); phát hiện sớm khi Ban sắp quá tải thay vì phát hiện khi đã vỡ (stress test 148,8% / 297,7% — v4-review §7.2) |

### Phân hệ 2 — Contractor Digital Passport 360°
**Giai đoạn:** 2–8 (hồ sơ sống xuyên suốt hợp đồng). **Lấp khoảng trống:** G9 (một phần — cây thầu phụ, khai báo thầu phụ).

| | |
|---|---|
| **Mục đích** | Một hồ sơ duy nhất cho mỗi nhà thầu (EPC, nhà thầu phụ, nhà cung cấp dịch vụ HSE): danh tính, gói thầu, phạm vi, **Mode theo từng hợp đồng (Q1 đã chốt — nhiều Mode theo địa điểm/phạm vi trong cùng một hợp đồng, `ContractMode` — file 05 RC-24)**, cây thầu phụ nhiều tầng, người liên hệ, nhân sự HSE chủ chốt, trạng thái vòng đời **theo từng hợp đồng** (`Contract.lifecycle_state` — G0–G7, file 06 §2; không còn vòng đời cấp pháp nhân), toàn bộ lịch sử (tiền kiểm, huy động, NCR, sự cố, audit, thẻ điểm 4 đầu ra) nối vào một nơi. |
| **Người dùng chính** | A6 (sở hữu hồ sơ năng lực), A2 (quản lý nhà thầu), A10 (dữ liệu); EPC (cập nhật hồ sơ của mình qua Portal) |
| **Đầu vào** | Thông tin đăng ký nhà thầu; quyết định Mode riêng từng hợp đồng (Q1 đã chốt); cây thầu phụ do EPC khai báo; kết quả tiền kiểm (phân hệ 3); hồ sơ huy động (phân hệ 4); NCR/sự cố/audit/thẻ điểm từ các phân hệ khác |
| **Đầu ra** | Hồ sơ 360° của từng nhà thầu; cây thầu phụ trực quan; lịch sử đầy đủ theo thời gian; cảnh báo khi thông tin hồ sơ hết hạn (bảo hiểm, chứng chỉ, giấy phép) |
| **Giá trị mang lại** | Chấm dứt tình trạng "mỗi lần cần biết về nhà thầu X lại phải hỏi 3 người, lục 4 file"; hồ sơ trắng không còn khả thi (F4 — nhà thầu tệ không quay lại được bằng cách đổi tên hồ sơ); cây thầu phụ nhìn thấy được thay vì chỉ EPC biết (G9) |

### Phân hệ 3 — Prequalification, Tender Assessment & Contractual Obligations
**Giai đoạn:** 1–3. **Lấp khoảng trống:** G1, G2 (hoàn toàn); G3 (một phần — bridging document là nghĩa vụ hợp đồng).

| | |
|---|---|
| **Mục đích** | Biến HSE từ "điểm cộng" thành **điều kiện loại (gate)** trong đấu thầu: tiêu chí tiền kiểm + chấm điểm HSE, đánh giá hồ sơ dự thầu, và điều khoản HSE hợp đồng — trước khi nhà thầu được vào danh sách mời thầu hay được trao thầu. |
| **Người dùng chính** | A6 (chủ trì đánh giá), A1 (quyết định loại/đạt có điều kiện), A2; phối hợp Chuỗi cung ứng/Hợp đồng + người quản lý hợp đồng tương lai (IOGP 423 Giai đoạn 3) |
| **Đầu vào** | Bộ tiêu chí tiền kiểm + thang điểm + ngưỡng — **Q2 ĐÃ CHỐT: 5 thành phần (Capability Assessment / Performance Rating / Critical Control Status / Operating Eligibility / Contractual Status); không loại trừ tự động, không khóa hạng; trọng số 30/25/15/15/15 là DEMO PARAMETER; band điểm minh bạch** (dự thảo thang điểm theo mẫu 423-01, 10 yếu tố IOGP 510 — nguồn thứ cấp, CHƯA đối chiếu bản chính thức, xem §10 Q2; tiêu chí bắt buộc/điều kiện loại trừ vẫn PENDING PROJECT APPROVAL); hồ sơ dự thầu HSE plan của nhà thầu; đánh giá rủi ro ban đầu của gói thầu (G0) |
| **Đầu ra** | Điểm năng lực HSE từng nhà thầu; trạng thái Đạt / Đạt có điều kiện (kèm HSE Improvement Plan + deadline) / Không đạt; lý do chọn/loại được ghi lại; phản hồi cho nhà thầu không đạt (IOGP 423 Giai đoạn 2); danh sách "capable / potentially capable" (học TotalEnergies); HSE plan đã thống nhất trở thành một phần của hợp đồng; Requirement Register của hợp đồng (xem §7.9) |
| **Giá trị mang lại** | Lấp khoảng trống lớn nhất của hệ thống (F1): nhà thầu không đạt HSE tối thiểu thì không được trao thầu — kèm cơ chế khắc phục có nguồn lực + bảo đảm, thay vì "đã chọn rồi mới đánh giá HSE" (IOGP 423 Giai đoạn 2–3; ISO 45001 §8.1.4.2 "shall") |

### Phân hệ 4 — Contractor Mobilization & Readiness Stage-Gate
**Giai đoạn:** 4–5. **Lấp khoảng trống:** G3 (bridging document trong checklist huy động); checklist huy động (Phụ lục A Giai đoạn 4–5).

| | |
|---|---|
| **Mục đích** | Cổng kiểm soát duy nhất trước khi nhà thầu được làm việc: checklist huy động tự động đối chiếu mọi điều kiện và **khóa cứng** khi thiếu — không đủ thì không vào công trường. |
| **Người dùng chính** | A2 (quyết cho phép làm việc thông thường), A1 (quyết ngoại lệ/đạt có điều kiện — **`GATE_APPROVER` = P-A sửa đổi, Q3 đã chốt**), A4 (kiểm chứng CoW), A9 (đào tạo/năng lực), A10 (hồ sơ); EPC nộp hồ sơ |
| **Đầu vào** | HSSE Plan + Policy (30 ngày sau trao thầu — NSRP-0250 §8.7, VERIFIED); sơ đồ tổ chức HSSE (§8.1); SWMS (≥7 ngày — §8.3); JSA đã rà soát (NSRP-0100 §7); bảo hiểm (§5.8); nhân sự HSE chủ chốt đã xác minh (1:50/ca — §5.6); induction + thẻ ID (§8.2, NSRP-0210 §2); thiết bị đã đăng ký (§13); lịch nhân lực ≥2 tháng (§6); bridging document (G3); pre-mobilisation audit + readiness review (IOGP 423 §4.2, §4.6) |
| **Đầu ra** | Trạng thái Stage-Gate từng nhà thầu (đủ / thiếu mục nào / đạt có điều kiện); quyết định cho phép làm việc (người quyết, thời gian, điều kiện kèm theo); biên bản pre-mobilisation audit và readiness review; danh sách nhân sự mới <6 tháng cần kế hoạch hỗ trợ (G10) |
| **Giá trị mang lại** | Quyết định chặn do hệ thống thực hiện, không do một người phải từ chối bằng miệng (G-T2); "không làm việc trước khi phê duyệt SWMS / HSSE Plan / readiness review" (NSRP-0250 §5.5, §8.3, §8.7) trở thành khóa kỹ thuật, không còn là khẩu hiệu |

### Phân hệ 5 — Control of Work, PTW, SIMOPS & Interface Management
**Giai đoạn:** 6 (mạnh nhất GĐ3 — thi công cạnh hệ thống đã có khí/điện). **Lấp khoảng trống:** G8 (interface register); 0200V (theo dõi hiệu quả khi chưa có quy trình chi tiết — xem §9.2).

| | |
|---|---|
| **Mục đích** | Điều phối công việc đồng thời và kiểm soát rủi ro giao thoa lớn nhất của dự án: theo dõi hiệu quả hệ thống cấp phép (không thay PTW EPC — X1), họp SIMOPS hằng ngày, quản lý giao diện nhà thầu (interface register, xung đột khu vực, cô lập năng lượng, bàn giao khu vực). |
| **Người dùng chính** | A4 (chủ trì SIMOPS, kiểm chứng hệ thống PTW, quản lý giao diện); B1/B2/B3 (chứng kiến tại khu vực); A2 (quyết giấy phép rủi ro cao, dời việc khi không đủ người chứng kiến) |
| **Đầu vào** | Giấy phép EPC cấp (trạng thái đang mở/quá hạn/vi phạm/thời gian chờ); JSA/SWMS đã phê duyệt (NSRP-0100 §7); lịch công việc rủi ro cao (cẩu, không gian hạn chế, thử áp, đóng điện, X-quang); interface register; biên bản bàn giao hệ thống — custody transfer (NSRP-0001 §11.2) |
| **Đầu ra** | Lịch SIMOPS ngày (việc nào làm, việc nào dời vì không đủ người chứng kiến); chỉ số hiệu quả hệ thống cấp phép (giấy phép quá hạn, vi phạm, thời gian chờ — v4-review nhóm 3.7, PROPOSED); sổ đăng ký giao diện; biên bản bàn giao khu vực |
| **Giá trị mang lại** | SIMOPS là rủi ro giao thoa lớn nhất khi 5 khu vực cùng thi công (v4-review §5.4); kiểm soát bằng **lịch** (dời việc khi không đủ người chứng kiến) thay vì bằng thêm người — cơ chế duy nhất khả thi khi hiện trường đã 99% tải (G-T5) |

### Phân hệ 6 — Critical Risk & Critical Control Verification
**Giai đoạn:** 6 (xuyên suốt thi công; GĐ3 PSSR cao điểm). **Lấp khoảng trống:** G12 (một phần — đo hiệu lực kiểm soát trọng yếu); G11 (Life-Saving Rules — nếu Q7 duyệt).

| | |
|---|---|
| **Mục đích** | Theo dõi **hiệu lực của từng biện pháp kiểm soát trọng yếu** (critical control) theo từng rủi ro trọng yếu (LNG: BOG, rollover, RPT, lạnh sâu; thi công: làm việc trên cao, nâng hạ, không gian hạn chế, điện, đào sâu, công việc nóng) — từng biện pháp có trạng thái hiệu lực riêng theo **6 trạng thái (Q-KT5 đã chốt, file 09 §3.5: Chưa xác minh / Có hiệu lực / Suy giảm / Mất hiệu lực / Chờ xác minh lại / Hết hiệu lực)**, có người chịu trách nhiệm riêng, có bằng chứng kiểm chứng riêng. |
| **Người dùng chính** | A3 (an toàn quy trình, HAZOP/QRA/SIL close-out, PSSR, MoC); B1/B2/B3 (kiểm chứng hiện trường); A6 (theo dõi hệ thống) |
| **Đầu vào** | Khuyến nghị HAZOP/QRA/SIL và trạng thái close-out; danh mục kiểm soát trọng yếu theo từng rủi ro; kết quả kiểm tra/chứng kiến hiện trường; PSSR từng gói (GĐ3); bộ quy tắc sinh mạng tối thiểu nếu Q7 duyệt (PROPOSED — 10–12 quy tắc, dựa trên 23 lỗi nghiêm trọng NSRP-0230 Phụ lục 1 + 12 Life-Saving Rules Shell/IOGP) |
| **Đầu ra** | Bảng hiệu lực kiểm soát trọng yếu (từng biện pháp theo 6 trạng thái — file 09 §3.5); cảnh báo ngay khi một biện pháp mất hiệu lực; trạng thái close-out HAZOP; kết quả PSSR từng gói |
| **Giá trị mang lại** | Thực thi P7/P8: một biện pháp mất hiệu lực thì báo ngay, dù KPI tổng thể vẫn đẹp; ngăn kiểu "TRIR = 0 nên mọi thứ đều tốt" trong khi rào chắn sinh mạng đã bị tháo (NSRP-0230 Phụ lục 1: tháo rào chắn sinh mạng = sa thải ngay — VERIFIED) |

### Phân hệ 7 — Verification, Monitoring, Inspection & Audit
**Giai đoạn:** 6 (xuyên suốt). **Lấp khoảng trống:** F2 (định nghĩa ba lớp); 0002V (kế hoạch kiểm tra/audit — xem §9.2); G12 (KPI quá trình bảo đảm).

| | |
|---|---|
| **Mục đích** | Vận hành ba lớp bảo đảm theo đúng định nghĩa IOGP 423 §6.2 — verification (EPC tự xác minh theo kế hoạch xác minh của mình), monitoring (chủ đầu tư kiểm tra theo mẫu, theo rủi ro), audit (độc lập, ngẫu nhiên) — mỗi lớp có kế hoạch, người thực hiện, tần suất theo rủi ro, và **không lớp nào lặp lại việc của lớp khác**. |
| **Người dùng chính** | A6 (sở hữu kế hoạch assurance, audit); B1/B2/B3 (monitoring hiện trường); A2 (tham gia audit EPC, rà soát monitoring plan); EPC (verification + nộp kế hoạch xác minh); tư vấn audit độc lập |
| **Đầu vào** | Kế hoạch xác minh của EPC (verification plan: tần suất theo rủi ro, tên/chức danh người kiểm tra, xử lý không phù hợp — IOGP 423 §6.2); kế hoạch monitoring của chủ đầu tư (theo mẫu, theo rủi ro); lịch kiểm tra chuyên đề (giàn giáo LNG-0400, rào chắn LNG-0405, dụng cụ LNG-0410, thiết bị LNG-0425, bình khí LNG-0550, vật liệu nguy hiểm LNG-0450); nhật ký tuần tra; Score Card (NSRP-0001 §12.1); kết quả audit |
| **Đầu ra** | Lịch kiểm tra theo rủi ro (gợi ý dồn về khu có việc trọng yếu); nhật ký tuần tra/kiểm tra (mobile/offline); báo cáo monitoring; báo cáo audit + finding; KPI quá trình bảo đảm (% verification hoàn thành theo kế hoạch; % monitoring mẫu đã thực hiện; % audit finding đóng đúng hạn — PROPOSED, học IOGP 423 §6.2) |
| **Giá trị mang lại** | Chấm dứt lỗi vận hành lớn nhất của ban mỏng (F2): buông lỏng hoặc làm thay nhà thầu. Monitoring theo mẫu dựa trên rủi ro là cách duy nhất 12 người kiểm soát được 3.000 lao động (GIẢ ĐỊNH) mà không biến thành đội verification thứ hai |

### Phân hệ 8 — Incident, NCR, CAPA & Stop Work Management
**Giai đoạn:** 6 (xuyên suốt); NCR/CAPA xuyên suốt 2–8. **Lấp khoảng trống:** G5 (NCR/CAPA hệ thống — hoàn toàn); M1/M10 (mốc thời gian — thống nhất theo 0120).

| | |
|---|---|
| **Mục đích** | Một luồng duy nhất cho mọi thứ "sai": sự cố/suýt xảy ra (điều tra + RCA + hành động khắc phục), NCR hệ thống (không phù hợp của hệ thống/quy trình), vi phạm hành vi cá nhân (kỷ luật), và dừng việc — **tách bạch bốn loại này** (xem §7.6), mỗi loại có quy trình, người quyết, thời hạn và bằng chứng đóng riêng. |
| **Người dùng chính** | A2 (chủ trì điều tra, quyết định dừng việc); A6 (phân tích nguyên nhân gốc hệ thống, quản NCR/CAPA); A1 (chỉ huy sự cố cấp 3); B1/B2/B3 (xác minh khắc phục tại hiện trường); A10 (quản trị dữ liệu NCR/CAPA); EPC (báo cáo, khắc phục) |
| **Đầu vào** | Báo cáo sự cố/suýt xảy ra (mốc 4h/5 ngày/20 ngày/60 ngày — NSRP-0120 §6, VERIFIED); phát hiện kiểm tra/audit (phân hệ 7); vi phạm hành vi (NSRP-0230: thang 4 bậc, quy tắc 3 lần, 23 lỗi nghiêm trọng — VERIFIED); lệnh dừng việc (đường đi thẳng: hiện trường → trưởng khu → A2 → A1, không qua EPC — v4-review §3.3) |
| **Đầu ra** | Hồ sơ sự cố đầy đủ (thông báo ban đầu → tạm thời → cuối cùng → hành động khắc phục → đóng; mốc theo Q12 đã chốt — xem §7.6); sổ đăng ký NCR hệ thống (phân cấp Major/Minor/Observation — thiết kế theo Q6, rà soát theo rủi ro); cơ sở dữ liệu kỷ luật (theo NSRP-0230; Phòng Hành chính nhà thầu duy trì — VERIFIED); sổ dừng việc (ai dừng, lý do, khi nào cho làm lại, ai quyết cho làm lại); báo cáo cho bên cho vay (5 ngày / 60 ngày — VERIFIED, Q12: 5d/20d/60d TO BE CONFIRMED trước vận hành) |
| **Giá trị mang lại** | Ngăn lỗi trộn lẫn phổ biến nhất: xử lý NCR hệ thống bằng kỷ luật cá nhân (hoặc ngược lại — phạt người trong khi lỗi là hệ thống); mốc thời gian 0120 trở thành nhắc/leo thang tự động thay vì phải nhớ (G-T3); mọi lần dừng việc đều có hồ sơ (bảo vệ người dừng việc — NSRP-0250 §5.4: không phát sinh chi phí thêm cho nhà thầu chính từ việc dừng việc) |

### Phân hệ 9 — Training, Competency, Manpower & Equipment
**Giai đoạn:** 4–6 (huy động → thi công). **Lấp khoảng trống:** G10 (nhân sự mới <6 tháng); M7 (tiếng Anh HSE nhà thầu phụ — TO BE CONFIRMED mức áp dụng thực tế).

| | |
|---|---|
| **Mục đích** | Bảo đảm đúng người (đủ năng lực, đủ chứng chỉ, đã induction) + đúng thiết bị (đã đăng ký, đã kiểm tra) mới được vào công trường và làm đúng việc — và giữ được trạng thái đó khi lao động luân chuyển liên tục (~3.000 lao động, GIẢ ĐỊNH). |
| **Người dùng chính** | A9 (ma trận đào tạo, kiểm chứng năng lực/chứng chỉ, audit chất lượng giảng dạy); A8 (sơ cứu/y tế); EPC (giảng dạy, nộp hồ sơ); A10 (hồ sơ) |
| **Đầu vào** | Ma trận đào tạo 59 quy trình (NSRP-0210 §6.1); hồ sơ induction (NSRP-0210 §2: không induction = không thẻ ID); chứng chỉ năng lực (NSRP-0250 Phụ lục 2: HSSE Manager 10 năm, Supervisor/Officer/Trainer/PTW Coordinator 5 năm, signaller/rigger/fire watcher 2 năm + chứng chỉ bên thứ ba — VERIFIED); 11 vai trò cần thẻ ủy quyền (NSRP-0250 §8.8); lịch huy động nhân lực ≥2 tháng (NSRP-0250 §6); danh sách thiết bị đã đăng ký + thẻ kiểm tra (NSRP-0250 §13); huấn luyện NĐ 44/2016 (Nhóm 2 ≥48 giờ, chứng chỉ 2 năm — VERIFIED) |
| **Đầu ra** | Ma trận đào tạo tự cập nhật theo huy động; cảnh báo chứng chỉ sắp hết hạn / nhân sự quá hạn đào tạo nhắc lại; danh sách nhân sự mới <6 tháng + kế hoạch hỗ trợ HSE (G10); trạng thái thẻ ủy quyền từng người; sổ đăng ký thiết bị |
| **Giá trị mang lại** | A9 (88% tải) không thể theo dõi 3.000 lao động luân chuyển bằng tay; ma trận đào tạo phải tự cập nhật từ dữ liệu huy động (G-T4/G-T8). Ngưỡng kích hoạt đã nêu ở v4-review §10.2: ma trận đào tạo hoàn thành <95% tại mốc huy động → **giữ quân số ở cổng**. **Không gian ERW (Emergency Readiness Workspace — quyết định (a) đã chốt, phương án (2)):** không gian riêng cho A8 (SKNN & Ứng cứu) xem tổng hợp sẵn sàng ứng cứu — view chỉ-đọc dùng chung dữ liệu, không nhân bản dữ liệu; 6 trường còn thiếu ở tầng dữ liệu (hồ sơ diễn tập, phiên bản ERP NSRP-0130, điểm tập kết, danh sách đội ứng cứu/chữa cháy, liên hệ cơ quan/y tế, ngưỡng sẵn sàng) phải bổ sung vào tầng dữ liệu — riêng **ngưỡng sẵn sàng chưa có quyết định owner** (điểm mở, xem §10). |

### Phân hệ 10 — Document Control, Legal & Compliance
**Giai đoạn:** Xuyên suốt (1–8). **Lấp khoảng trống:** M3–M6 (viện dẫn pháp luật lỗi thời trong 0210/0990/0980/0120 — theo dõi cập nhật); 0003V (Kế hoạch Quản lý Môi trường — thiếu, xem §9.2).

| | |
|---|---|
| **Mục đích** | Một nơi duy nhất quản lý tài liệu HSE, yêu cầu pháp lý và tuân thủ: Master Document Register, kiểm soát phiên bản/phê duyệt/quá hạn, danh mục pháp lý + đánh giá tuân thủ, giấy phép môi trường/ĐTM, và liên kết tới từng quy trình trong 59 tài liệu (chỉ đọc/liên kết — không sửa nội dung, P5). |
| **Người dùng chính** | A10 (quản trị MDR, phiên bản, quá hạn); A6 (danh mục pháp lý, đánh giá tuân thủ); A7 (ĐTM/Giấy phép môi trường, quan trắc); SEC (tiêu chuẩn an ninh); A1 (phê duyệt ban hành) |
| **Đầu vào** | 59 quy trình (chỉ đọc); Master Document Register; danh mục pháp luật (NĐ 39/2016, NĐ 44/2016, NĐ 207/2026 Điều 16, Luật ATVSLĐ 2015, NĐ 105/2025, QCVN 18:2021/BXD); điều kiện giấy phép môi trường/ĐTM; kết quả quan trắc (không khí LNG-0903, ồn LNG-0905, đất/nước ngầm LNG-0910, nước mặt LNG-0912, chất thải LNG-0920) |
| **Đầu ra** | MDR có trạng thái phiên bản/phê duyệt/quá hạn; cảnh báo tài liệu sắp hết hiệu lực; đánh giá tuân thủ pháp lý định kỳ; báo cáo tuân thủ ĐTM/giấy phép môi trường; nhật ký viện dẫn pháp luật cần cập nhật (M3–M6) |
| **Giá trị mang lại** | A10 (97%) được gỡ bằng định tuyến/phê duyệt tự động (G-T4); ngăn việc vận hành theo viện dẫn pháp luật đã hết hiệu lực (TT 37/2005 trong 0210; Bộ luật Lao động 2012 trong 0990; IFC PS 2006 trong 0980; TTLT 12/2012 trong 0120 — đều TO BE CONFIRMED, xem §9.3) |

### Phân hệ 11 — Contractor Performance Scorecard
**Giai đoạn:** 6–8 (theo dõi liên tục, chốt ở đánh giá cuối hợp đồng). **Lấp khoảng trống:** G4 (thẻ điểm, nâng/hạ hạng, Do Not Use — hoàn toàn); G12 (KPI bảo đảm trong thẻ điểm).

| | |
|---|---|
| **Mục đích** | Thẻ điểm sống của từng nhà thầu theo thời gian — tổng hợp KPI (tụt hậu + dẫn đầu), NCR, audit, sự cố, tuân thủ huy động, chất lượng JSA — để **xếp hạng năng lực được nâng hoặc hạ theo hiệu quả thực tế** (IOGP 423 Giai đoạn 8) và để quyết định lần thầu sau. |
| **Người dùng chính** | A6 (sở hữu thẻ điểm), A1 (quyết nâng/hạ hạng, ngoại lệ Do Not Use), A2; Giám đốc Dự án / BQLDA (quyết ngoại lệ cấp dự án) |
| **Đầu vào** | KPI từ phân hệ 7 (TRIR/LTIR theo NSRP-0001 §12.2 + KPI dẫn đầu PROPOSED); NCR/CAPA (phân hệ 8); kết quả audit (phân hệ 7); sự cố (phân hệ 8); tuân thủ huy động (phân hệ 4); chất lượng JSA (NSRP-0250 §8.5 — có chương trình đánh giá, chưa có thang điểm cụ thể) |
| **Đầu ra** | Thẻ điểm từng nhà thầu — **4 đầu ra riêng biệt (Q2 đã chốt, file 09 §3.3: Performance Rating / Critical Control Status / Operating Eligibility / Contractual Status; trọng số 30/25/15/15/15 là DEMO PARAMETER)**; xếp hạng năng lực (nâng/hạ — chỉ Performance Rating); trạng thái Do Not Use + quy trình ngoại lệ có kiểm soát (**Q3 đã chốt: cấp có thẩm quyền hợp đồng / GĐDA quyết, A6 đánh giá, A1 cho ý kiến HSE**; học BP CMON — nguồn thứ cấp, chỉ cấp địa phương BP Pipelines Mỹ 2019, không phải chính sách toàn cầu); hồ sơ hiệu quả lưu trữ cho lần thầu sau |
| **Giá trị mang lại** | Lấp F4: vòng lặp cải tiến liên tục không còn đứt ở cuối hợp đồng. **Quy tắc bắt buộc:** 5 thành phần scorecard + trọng số demo 30/25/15/15/15 (Q2 đã chốt) — không hard-code; **không loại trừ tự động, không khóa hạng G-1/G-2/G-3 (đã xóa ở V1.1)**; chấm theo **hợp đồng trước, rồi tổng hợp cấp pháp nhân** (file 09 §3.8); nhà thầu được thông báo rằng hiệu quả tổng thể và hồ sơ HSE của họ sẽ được tính tới khi xét cho công việc tương lai (IOGP 423 Giai đoạn 8) |

### Phân hệ 12 — Contractor MoC, Demobilization & Close-out
**Giai đoạn:** 6 (MoC) → 7 (rút quân) → 8 (đóng hợp đồng). **Lấp khoảng trống:** G6 (MoC nhà thầu — hoàn toàn); G7 (rút quân — hoàn toàn); G4 (đánh giá cuối hợp đồng — cùng phân hệ 11).

| | |
|---|---|
| **Mục đích** | Quản lý mọi thay đổi và kết thúc có kiểm soát: MoC cho thay đổi phạm vi/nhân sự chủ chốt/thiết bị/tiêu chí đã thống nhất; rút quân không suy giảm mức quản lý rủi ro; đánh giá cuối hợp đồng chung + bàn giao hồ sơ HSE as-built + bài học kinh nghiệm. |
| **Người dùng chính** | A3 (MoC kỹ thuật/quy trình, PSSR); A6 (MoC hệ thống, đánh giá cuối); A1 (quyết MoC lớn, quyết đóng hợp đồng); A2 (điều phối rút quân); A10 (bàn giao hồ sơ); EPC (đề xuất MoC, thực hiện rút quân) |
| **Đầu vào** | Đề xuất thay đổi (phạm vi, nhân sự chủ chốt, thiết bị, tiêu chí); checklist rút quân (PROPOSED — chưa có trong 59 tài liệu); HSE plan (tài liệu tham chiếu trong rút quân — IOGP 423 Giai đoạn 7); kết quả PSSR; thẻ điểm (phân hệ 11); hồ sơ as-built (HAZOP close-out, hồ sơ đào tạo) |
| **Đầu ra** | Hồ sơ MoC (đề xuất → đánh giá rủi ro → phê duyệt/từ chối → cập nhật HSE plan/bridging document → truyền thông); biên bản rút quân (checklist đã hoàn thành, hồ sơ đã bàn giao, nhà tạm đã tháo dỡ — NSRP-0250 §5.7); báo cáo đánh giá cuối hợp đồng + xếp hạng cuối + bài học kinh nghiệm; hồ sơ hiệu quả lưu trữ |
| **Giá trị mang lại** | Ngăn hai lỗi cuối vòng đời: (1) thay đổi âm thầm (đổi người chủ chốt, đổi thiết bị, đổi phạm vi) mà hệ thống không biết — G6; (2) rút quân buông lỏng (cảnh giác HSE giảm, ứng cứu rút sớm) — IOGP 423 Giai đoạn 7 yêu cầu duy trì cấu trúc tổ chức và thiết bị/nguồn lực ứng phó khẩn cấp nguyên vẹn cho tới khi công việc liên quan hoàn thành |

---

## 7. YÊU CẦU NGHIỆP VỤ TỔNG THỂ

### 7.1. Phân biệt ba loại đánh giá — không được trộn lẫn

| Loại | Hỏi câu gì | Khi nào | Ai quyết | Ghi ở đâu |
|---|---|---|---|---|
| **Năng lực trước thầu (capability)** | Nhà thầu này **có thể** làm an toàn không? (HSE-MS, lãnh đạo, nguồn lực, hiệu quả quá khứ) | Giai đoạn 2–3 (tiền kiểm, đánh giá thầu) | A6 đánh giá, A1 quyết loại/đạt có điều kiện | Phân hệ 3 → hồ sơ 360° (phân hệ 2) |
| **Sẵn sàng thi công (readiness)** | Nhà thầu này **đã sẵn sàng** làm việc **lúc này, ở gói này** không? (HSSE Plan, SWMS, nhân sự, thiết bị, induction) | Giai đoạn 4–5 (trước huy động, từng đợt huy động) | A2 quyết thông thường, A1 quyết ngoại lệ | Phân hệ 4 (Stage-Gate) |
| **Hiệu quả thực tế (performance)** | Nhà thầu này **đang làm** tốt hay tệ? (KPI, NCR, audit, sự cố, tuân thủ) | Giai đoạn 6, liên tục; chốt ở Giai đoạn 8 | A6 tổng hợp, A1 quyết nâng/hạ hạng | Phân hệ 11 (thẻ điểm) |

**Quy tắc bắt buộc (BR-01):** ba loại đánh giá này **không được cộng gộp thành một điểm duy nhất**. Một nhà thầu có năng lực tốt vẫn có thể chưa sẵn sàng (thiếu SWMS) và vẫn có thể đang làm tệ (NCR quá hạn). Hệ thống phải hiển thị ba trạng thái riêng biệt; quyết định cho làm việc chỉ dựa vào **readiness**, quyết định trao thầu chỉ dựa vào **capability**, quyết định thầu sau chỉ dựa vào **performance**.

**Tách 5 thành phần scorecard (Q2 đã chốt — không lẫn với 3 loại đánh giá trên):** phần "performance" (hiệu quả thực tế) không còn là một điểm duy nhất mà là **4 đầu ra riêng biệt** trong scorecard (file 09 §3.3: Performance Rating / Critical Control Status / Operating Eligibility / Contractual Status), cộng với **Capability Assessment** thành 5 thành phần; trọng số 30/25/15/15/15 là DEMO PARAMETER; band điểm minh bạch; không loại trừ tự động, không khóa hạng. Ba loại đánh giá BR-01 vẫn giữ nguyên — 5 thành phần chỉ làm rõ nội dung bên trong phần performance/capability.

### 7.2. Nhà thầu nhiều tầng theo hợp đồng / phạm vi (BR-02)

- Cây thầu phụ nhiều tầng: EPC → nhà thầu phụ → nhà thầu phụ cấp dưới. Mỗi tầng có hợp đồng/phạm vi riêng; yêu cầu HSE áp theo hợp đồng và phạm vi của tầng đó, không áp đồng loạt một mẫu cho mọi tầng.
- EPC phải **khai báo mọi nhà thầu phụ dự định dùng** và bản chất/phạm vi dịch vụ thầu phụ (học TotalEnergies CR-GR-HSE-501 — nguồn thứ cấp; cần đối chiếu trước khi viết thành điều khoản hợp đồng). Chủ đầu tư có **quyền từ chối nhà thầu phụ vì lý do HSE**. Hợp đồng phải nêu rõ phần dịch vụ nào **không được thầu phụ** (G9).
- Yêu cầu HSE của chủ đầu tư phải được EPC truyền đạt xuống từng tầng (NSRP-0250 §5.2: nhà thầu phụ cấp dưới phải chấp nhận HSSE plan/hướng dẫn/quy trình khi ký hợp đồng — VERIFIED).
- **Quy tắc:** nhà thầu phụ không có hồ sơ 360° riêng thì không được tính là "đã quản lý" — chỉ vì EPC nói "tôi quản họ" là chưa đủ bằng chứng assurance.

### 7.3. Stage-Gate xuyên suốt G0–G7 (BR-03 — V1.1)

| Cổng | Điều kiện chuyển (tóm tắt — chi tiết ở file 06 §2–§3) | Người quyết |
|---|---|---|
| G0 → G1 (vào danh sách mời thầu) | Qua tiền kiểm HSE (phân hệ 3); Mode riêng từng hợp đồng đã quyết bằng văn bản (Q1 đã chốt) | A1 |
| G1 → G2 (trao thầu) | Đạt tiêu chí HSE tối thiểu hoặc đạt có điều kiện kèm HSEIP có deadline; HSE plan đã thống nhất thành một phần của hợp đồng | A1 (+ Giám đốc Dự án theo thẩm quyền hợp đồng) |
| G2 → G3 (cho phép làm việc — huy động) | Checklist huy động R1–R14 đủ qua `GateAssessment`/`GateItem` (phân hệ 4); pre-mobilisation audit + readiness review đạt | `GATE_APPROVER` = P-A sửa đổi (Q3 đã chốt): A2 thông thường; A1 khi có điều kiện |
| G3 → G4 (bắt đầu từng công việc) | Đủ 7 điều kiện G4 (§3.2.1 file 06): SWMS đã phê duyệt + JSA + START + PTW + CC hiệu lực cho phạm vi + induction/chứng chỉ của lao động được phân công + thiết bị | Kiểm tra theo từng Task/WorkPackage (khóa cứng ở backend); người xác minh theo từng điều kiện |
| G4 → G5 (tiếp tục thi công) | Không có NCR Major quá hạn; không có kiểm soát trọng yếu mất hiệu lực chưa khắc phục; không có lệnh dừng việc chưa được gỡ | A2 |
| G5 → G6 (rút quân) | Checklist rút quân đủ; hồ sơ HSE đã bàn giao; ứng cứu còn nguyên vẹn tới khi công việc liên quan hoàn thành | A2 → A1 phê duyệt |
| G6 → G7 (đóng hợp đồng) | Đánh giá cuối hợp đồng hoàn thành; xếp hạng đã ghi; hành động khắc phục phải đóng trước khi được đấu thầu tiếp (IOGP 423 Giai đoạn 8); scorecard 4 đầu ra đã chốt | A1 |

**Quy tắc ngoại lệ (BR-04):** mọi ngoại lệ Stage-Gate (cho qua khi thiếu điều kiện) đều phải là **quyết định bằng văn bản, có người quyết, có lý do, có thời hạn khắc phục, có người theo dõi** — và được ghi vào hồ sơ 360° của nhà thầu. Không có ngoại lệ miệng, không có ngoại lệ "tạm cho qua rồi bổ sung sau" không có hạn.

### 7.4. Hiệu lực từng biện pháp kiểm soát trọng yếu (BR-05)

- Mỗi rủi ro trọng yếu có danh mục kiểm soát trọng yếu riêng; mỗi biện pháp có trạng thái hiệu lực riêng theo **6 trạng thái (Q-KT5 đã chốt, file 09 §3.5: Chưa xác minh / Có hiệu lực / Suy giảm / Mất hiệu lực / Chờ xác minh lại / Hết hiệu lực)**, người chịu trách nhiệm riêng, bằng chứng kiểm chứng riêng, ngày kiểm chứng gần nhất và ngày kiểm chứng tiếp theo.
- Mất hiệu lực một biện pháp → cảnh báo ngay cho A3 + trưởng khu liên quan + A2; biện pháp liên quan tới công việc đang chạy → xem xét dừng việc theo thẩm quyền (X9).
- Kiểm chứng hiệu lực bằng bằng chứng hiện trường (kiểm tra/chứng kiến), không bằng tự khai của nhà thầu.

### 7.5. KPI cao không bù kiểm soát trọng yếu mất hiệu lực (BR-06)

- **Cấm cộng gộp che lỗi:** thẻ điểm và dashboard không được tính một điểm tổng duy nhất mà trong đó KPI tai nạn tốt có thể bù cho kiểm soát trọng yếu mất hiệu lực hoặc NCR major quá hạn.
- Quy tắc hiển thị bắt buộc: bất kỳ màn hình tổng hợp nào cũng phải hiển thị riêng ba nhóm: (a) KPI tụt hậu (TRIR/LTIR — NSRP-0001 §12.2); (b) KPI dẫn đầu / quá trình bảo đảm (% verification hoàn thành, % monitoring mẫu, % START đúng hạn, số suýt xảy ra được báo cáo — PROPOSED); (c) trạng thái kiểm soát trọng yếu + NCR major quá hạn. Nếu (c) có mục đỏ thì màn hình tổng hợp phải hiển thị đỏ, dù (a) và (b) đều xanh.
- `NGƯỠNG_TRIR_MỤC_TIÊU` [0,18 — tham số tham chiếu lịch sử theo Q6 đã chốt] là mục tiêu dự án, không phải chuẩn ngành hay điều kiện loại trừ (xem §1.3).

### 7.6. Tách NCR hệ thống / vi phạm cá nhân / sự cố / chế tài (BR-07)

| Loại | Định nghĩa | Xử lý theo | Người quyết đóng |
|---|---|---|---|
| **NCR hệ thống** | Không phù hợp của hệ thống/quy trình/thiết bị (không phải hành vi một người) | Quy trình NCR/CAPA — **chưa có, phải xây (G5; Q5 đã chốt thứ tự P0/P1)**; phân cấp Major/Minor/Observation (thiết kế theo Q6, rà soát theo rủi ro) | **`NCR_CLOSER` = `A6_thuong_A1_Major` (Q3 đã chốt):** A6 đóng NCR thông thường sau xác minh độc lập; NCR Major: A6 rà soát + chuyên gia/trưởng khu vực xác minh, A1 hoặc người được ủy quyền phê duyệt đóng |
| **Vi phạm hành vi cá nhân** | Hành vi không tuân thủ của một người | NSRP-0230 (thang 4 bậc, quy tắc 3 lần, 23 lỗi nghiêm trọng = sa thải ngay — VERIFIED); kỷ luật lao động NSRP-0990-4 | Theo 0230 §6 (lưu ý M10: vai trò chủ đầu tư khi vi phạm liên quan nhà thầu phụ của EPC — TO BE CONFIRMED) |
| **Sự cố / suýt xảy ra** | Tai nạn, sự cố, suýt xảy ra, tràn đổ | NSRP-0120 §6 (4h/5 ngày/20 ngày/60 ngày — VERIFIED); **Q12 đã chốt: thông báo ngay; 4h thông báo ban đầu bằng văn bản cho sự cố lớn/tiềm năng cao (DEMO PARAMETER); 24h báo cáo sơ bộ nếu quy trình dự án yêu cầu; 5d/20d/60d theo NSRP-0120 (TO BE CONFIRMED trước vận hành)**; RCA bắt buộc cho sự cố lớn | A2 (điều tra); A1 (cấp 3) |
| **Chế tài hợp đồng** | Cảnh báo/phạt/đình chỉ/chấm dứt hợp đồng nhà thầu | Điều khoản hợp đồng HSE (phân hệ 3); quyền đình chỉ công việc nếu nhà thầu không tuân thủ yêu cầu HSE (IOGP 423 Giai đoạn 3); **Q13 đã chốt: CĐT kiểm chứng/yêu cầu khắc phục/dừng việc không an toàn/chế tài theo hợp đồng; EPC quản lý thầu phụ; kỷ luật lao động thuộc người sử dụng lao động** | **Cấp có thẩm quyền hợp đồng / GĐDA (Q3 đã chốt)** — A6 đánh giá, A1 cho ý kiến HSE |

**Quy tắc:** một sự kiện có thể sinh ra nhiều loại hồ sơ (ví dụ: một vụ ngã giàn giáo vừa là sự cố, vừa là NCR hệ thống về kiểm tra giàn giáo, vừa là vi phạm cá nhân nếu có người tháo rào chắn) — hệ thống phải **liên kết** các hồ sơ đó với nhau, không để mỗi loại nằm rời rạc ở một nơi. Nhưng **không được dùng một loại để thay thế loại khác** (không xử lý NCR hệ thống bằng cách sa thải một người; không xử lý vi phạm cá nhân bằng cách viết CAPA hệ thống).

### 7.7. Cảnh báo hết hạn + thay đổi điều kiện đã phê duyệt (BR-08)

- Mọi yêu cầu có thời hạn trong hệ thống đều có **ba mốc**: nhắc trước hạn (khoảng nhắc là tham số, chờ phê duyệt), tới hạn, quá hạn → leo thang tự động tới người có thẩm quyền cao hơn.
- Mốc thời gian VERIFIED áp dụng: HSSE Plan 30 ngày sau trao thầu (0250 §8.7); SWMS ≥7 ngày (0250 §8.3); thẻ ID 7 ngày (0250 §8.2); lịch nhân lực ≥2 tháng (0250 §6); sự cố 4h/5 ngày/20 ngày/60 ngày (0120 §6).
- **Thay đổi điều kiện đã phê duyệt** (phạm vi, nhân sự chủ chốt, thiết bị, tiêu chí, HSE plan, bridging document) phải qua MoC (phân hệ 12, G6). Hệ thống phải phát hiện và báo khi dữ liệu thực tế lệch khỏi điều kiện đã phê duyệt (ví dụ: nhân sự HSE chủ chốt thực tế khác người đã xác minh trước huy động; thiết bị thực tế khác thiết bị đã đăng ký) — không chờ nhà thầu tự báo.

### 7.8. Kiểm soát trùng lặp số liệu EPC vs nhà thầu phụ (BR-09)

- Mỗi sự kiện có **một bản ghi gốc duy nhất** với chủ sở hữu rõ ràng (ai nhập, khi nào, nguồn nào). Số liệu EPC và nhà thầu phụ về cùng một sự kiện (giờ công, nhân sự, sự cố, NCR) được đối chiếu tự động; lệch vượt ngưỡng (ngưỡng là tham số, chờ phê duyệt) thì báo và yêu cầu đối soát trước khi dùng cho báo cáo/KPI.
- Giờ công là đầu vào của TRIR/LTIR (NSRP-0001 §12.2) — sai giờ công thì TRIR sai. Hệ thống phải khóa cách tính TRIR/LTIR theo đúng công thức VERIFIED và ghi rõ nguồn giờ công dùng để tính.
- Không có hai con số khác nhau về cùng một sự kiện cùng tồn tại trong hai báo cáo chính thức.

### 7.9. Requirement Register — sổ đăng ký yêu cầu (BR-10)

- Mọi yêu cầu HSE áp cho nhà thầu (từ 59 quy trình, từ hợp đồng, từ quyết định dự án) được ghi vào **một Requirement Register duy nhất**, mỗi yêu cầu có: mã, nội dung, nguồn (quy trình + mục, hoặc hợp đồng + điều khoản, hoặc quyết định + ngày), trạng thái phê duyệt, ngưỡng (dạng tham số), nhà thầu áp dụng, người kiểm chứng, bằng chứng tuân thủ.
- **Phân biệt hai loại nguồn (BR-11):**
  - **Nguồn tham chiếu đã kiểm chứng** — yêu cầu có trong 59 quy trình hoặc văn bản pháp luật đã đối chiếu (ghi rõ VERIFIED + nguồn). Hệ thống trích đúng nguồn khi hiển thị.
  - **Yêu cầu đã được dự án phê duyệt** — yêu cầu do dự án đặt thêm (ví dụ: ngưỡng KPI dẫn đầu, tần suất audit, phân cấp NCR) và đã được A1/lãnh đạo phê duyệt bằng văn bản (ghi rõ quyết định + ngày + người phê duyệt).
  - Yêu cầu nào **chưa thuộc hai loại trên** (đề xuất chưa duyệt, suy luận chưa kiểm chứng) phải hiển thị nhãn PROPOSED / TO BE CONFIRMED và **không được dùng làm căn cứ chặn hay phạt nhà thầu**.
- Requirement Register là nơi duy nhất hệ thống lấy ngưỡng để hiển thị/cảnh báo/chặn (P4). Màn hình nào hiển thị ngưỡng cũng phải trích được mã yêu cầu trong Register.

### 7.10. Các yêu cầu nghiệp vụ khác

- **BR-12 — Nhân sự mới (<6 tháng):** nhà thầu phải thông báo về nhân sự mới và có kế hoạch hỗ trợ HSE (học TotalEnergies; G10). Hệ thống theo dõi riêng nhóm này (induction, kèm cặp, giám sát) trong giai đoạn huy động ồ ạt — giai đoạn rủi ro cao nhất.
- **BR-13 — An ninh & cộng đồng theo RACI:** an ninh do SEC quản trị (báo cáo A1), bảo vệ thuê ngoài thi hành; cộng đồng/lao động do HR giữ A, Ban HSE chỉ C/giám sát (v4-review §6). Công cụ phản ánh đúng RACI này, không giao việc HR cho Ban HSE và ngược lại. An ninh cảng / giao diện ISPS: TO BE CONFIRMED cảng LNG có thuộc phạm vi ISPS không.
- **BR-14 — Ngôn ngữ:** song ngữ Việt–Anh cho các trường dữ liệu chính — **Q8 ĐÃ CHỐT: i18n ngay từ MVP; tiếng Việt mặc định; chuyển VI/EN toàn giao diện vận hành chính; không hiển thị song ngữ mọi nút/bảng**; nội dung quy trình giữ tiếng Việt như 59 tài liệu hiện tại.
- **BR-15 — Dữ liệu demo vs vận hành tách biệt:** **Q4 ĐÃ CHỐT: demo và vận hành tách biệt hoàn toàn** — môi trường demo công khai (nếu có) dùng dữ liệu GIẢ ĐỊNH và ghi rõ là demo; môi trường vận hành nội bộ dùng dữ liệu thật, có đăng nhập và phân quyền; database động ngay từ MVP (Vercel + PostgreSQL, ưu tiên Supabase). Không trộn hai môi trường (xem FRS §3.11).

---

## 8. TIÊU CHÍ CHẤP NHẬN (ACCEPTANCE CRITERIA — ĐO ĐƯỢC)

Mọi tiêu chí dưới đây đo được bằng số hoặc bằng kiểm thử có/không. **Không tuyên bố công cụ đạt yêu cầu vận hành khi chưa kiểm thử** (P10). Kiểm thử chấp nhận dùng dữ liệu GIẢ ĐỊNH (45 nhà thầu / 3.000 lao động / 5 khu vực) trước, rồi kiểm thử với dữ liệu thật khi có.

| # | Tiêu chí | Cách đo | Ngưỡng chấp nhận (mặc định đề xuất — PROPOSED, chờ phê duyệt) |
|---|---|---|---|
| AC-01 | Mọi câu hỏi điều hành hằng ngày về nhà thầu trả lời được từ một màn hình duy nhất | Kiểm thử theo kịch bản: 10 câu hỏi điều hành mẫu (HSSE Plan? SWMS? induction? NCR quá hạn? thẻ điểm?) — đếm số màn hình phải mở và thời gian trả lời | `NGƯỠNG_THỜI_GIAN_TRẢ_LỜI_CÂU_HỎI` [mặc định đề xuất: ≤2 phút/câu, ≤1 màn hình — PROPOSED, chờ phê duyệt] |
| AC-02 | Cổng huy động khóa cứng | Kiểm thử: tạo nhà thầu thiếu 1 điều kiện Stage-Gate (ví dụ: thiếu SWMS đã phê duyệt) → hệ thống không cho bấm "cho phép làm việc"; chỉ cho qua khi có ngoại lệ bằng văn bản của A1 | 100% trường hợp thiếu điều kiện bị chặn; 0 ngoại lệ miệng |
| AC-03 | Cảnh báo trước hạn + leo thang quá hạn | Kiểm thử: tạo yêu cầu có hạn (ví dụ: NCR tới hạn trong 3 ngày; sự cố tới mốc 5 ngày) → hệ thống nhắc trước hạn và leo thang khi quá hạn | 100% yêu cầu có hạn đều có nhắc trước hạn; 100% quá hạn đều leo thang tới đúng người theo RACI |
| AC-04 | Nhập một lần, dùng nhiều nơi | Kiểm thử: nhập một sự kiện (sự cố / nhân sự / NCR) một lần → kiểm tra dashboard, báo cáo tháng, thẻ điểm đều hiển thị cùng một con số, không nhập lại | 0 trường phải nhập lại ở hai nơi; 0 lệch số giữa dashboard và báo cáo tháng trong cùng kỳ |
| AC-05 | KPI dẫn đầu đo quá trình bảo đảm | Kiểm thử: dashboard hiển thị đủ KPI dẫn đầu (xem §7.5 nhóm b) + KPI tụt hậu (nhóm a) + trạng thái kiểm soát trọng yếu (nhóm c), tách riêng, không cộng gộp | Đủ 3 nhóm trên mọi màn hình tổng hợp; màn hình hiển thị đỏ khi nhóm (c) có mục đỏ, dù (a)(b) xanh |
| AC-06 | Hồ sơ nhà thầu để lại dấu vết cho lần thầu sau | Kiểm thử: đóng hợp đồng một nhà thầu mẫu → hồ sơ hiệu quả + xếp hạng được lưu và truy cập được từ lần thầu sau; nhà thầu ở trạng thái Do Not Use không vào được danh sách mời thầu nếu không có ngoại lệ có kiểm soát | 100% nhà thầu đóng hợp đồng có hồ sơ hiệu quả; 0 nhà thầu Do Not Use lọt vào danh sách mời thầu không có ngoại lệ |
| AC-07 | Không phá app hiện có | Kiểm thử hồi quy: 59 quy trình, sơ đồ tổ chức, 65 tài liệu đào tạo, chatbot vẫn hoạt động như trước khi thêm phân hệ mới | 0 nội dung hiện có bị sửa; 0 chức năng hiện có bị hỏng |
| AC-08 | Giảm tải đo được cho A10 | Đo sau 3 tháng vận hành: thời gian xử lý mỗi giao dịch MDR; số giao dịch/tuần; tải A10 so với 97% (v4-review §2.6) | `NGƯỠNG_GIAO_DỊCH_MDR_TUẦN` [mặc định đề xuất: ≤60 giao dịch/tuần ở trạng thái ổn định, thời gian xử lý ≤8 phút/giao dịch sau tự động hóa — PROPOSED, chờ đo thực tế]; nếu vượt 100 giao dịch/tuần trong 2 tuần liên tiếp → kích hoạt phương án dự phòng (v4-review §10.2) |
| AC-09 | Ghi nhận hiện trường nhanh hơn giấy | Đo: thời gian ghi một lần tuần tra/kiểm tra bằng mobile so với giấy + nhập lại | `NGƯỠNG_THỜI_GIAN_GHI_HIỆN_TRƯỜNG` [mặc định đề xuất: ≤5 phút/lần ghi, 0 lần nhập lại — PROPOSED, chờ phê duyệt] |
| AC-10 | Phân quyền đúng | Kiểm thử: đăng nhập bằng từng vai trò (A1/A2/A4/A6/A9/A10/B1/EPC/HR/SEC) → kiểm tra chỉ thấy đúng phạm vi của mình; EPC không thấy đánh giá nội bộ hay dữ liệu EPC khác | 100% vai trò thấy đúng phạm vi; 0 rò rỉ chéo |
| AC-11 | Audit trail đầy đủ | Kiểm thử: mọi hành động tạo/sửa/phê duyệt/xóa đều ghi lại ai, khi nào, trước/sau ra sao; không xóa được audit trail | 100% hành động có log; 0 khả năng sửa/xóa log bởi người dùng thường |
| AC-12 | Offline hiện trường | Kiểm thử: ghi nhận hiện trường khi mất mạng → đồng bộ khi có mạng, không mất dữ liệu, không trùng lặp | 100% bản ghi offline được đồng bộ; 0 mất mát; 0 trùng lặp |

---

## 9. GIẢ ĐỊNH / RÀNG BUỘC / PHỤ THUỘC

### 9.1. Giả định (ASSUMPTION — phải xác nhận trước khi dùng làm căn cứ chính thức)

| # | Giả định | Hệ quả nếu sai |
|---|---|---|
| A-01 | Quy mô GIẢ ĐỊNH: 45 nhà thầu, 3.000 lao động đỉnh, 5 khu vực, 36 tháng GĐ1–GĐ3 | Mọi tính toán workload, tần suất kiểm tra, dung lượng dữ liệu đều phụ thuộc giả định này. Nếu quân số thật khác xa, phải tính lại workload (v4-review §10: đo lại sau khi có kế hoạch huy động EPC). |
| A-02 | Nhiều gói thầu/EPC độc lập (cảng, bồn chứa, nhà máy điện) — tiền đề chọn V4A (A4 chuyên trách) | Nếu sau này xác nhận chỉ có một tổng thầu chính duy nhất đủ năng lực quản lý thống nhất toàn công trường thì V4B trở nên hợp lý (v4-review §5.4) — và nhu cầu A4 chuyên trách giảm. |
| A-03 | Tần suất kiểm tra/audit trong tài liệu nền: audit EPC hàng tháng/quý, audit độc lập hằng năm | Đây là ASSUMPTION, không phải yêu cầu IOGP 423 (IOGP 423 không quy định tần suất audit bằng số — VERIFIED). **Q6 đã chốt: rà soát theo rủi ro, không quy định cứng tần suất audit.** |
| A-04 | Workload 32 giờ kế hoạch/tuần/người; 45 lượt kiểm chứng/tuần × 1,25 giờ; 60 giao dịch MDR/tuần × 15 phút | ASSUMPTION từ mô hình GPT/v4-review; phải đo lại sau 3 tháng vận hành (v4-review §9). |
| A-05 | Đơn giá lương, BHXH 20,5%, phụ cấp 6,5 tr/người/tháng (ngân sách V4A 39,5 tỷ/36 tháng) | Dùng lại y nguyên thiết kế cũ để so sánh đồng nhất; cần HR xác nhận trước khi chốt ngân sách chính thức. **Q10 đã chốt dạng giả định ngân sách: SEC ngoài 12 người, 55 tr/tháng là giả định; BQLDA CHƯA cam kết bố trí SEC (PENDING PROJECT APPROVAL).** |
| A-06 | App hiện tại là site tĩnh (HTML build từ `content.json`), không có backend/database động/đăng nhập | Đây là ràng buộc kiến trúc hiện tại, không phải giả định về nhu cầu. Xem §9.4 và §10 (Q4-mới). |

### 9.2. Phụ thuộc — 7 tài liệu thiếu (đặc biệt 0200V / 0002V)

7 tài liệu được viện dẫn nhưng KHÔNG có trong bộ 59 (GĐ0 §5.1 — VERIFIED):

| Mã | Tên | Viện dẫn bởi | Mức nghiêm trọng | Hệ quả nếu chưa có (đối với công cụ này) |
|---|---|---|---|---|
| **S-000-1654-0200V** | Quy trình Giấy phép làm việc (PTW Procedure) | NSRP-0001 §9; NSRP-0250 §17; NSRP-0100 §7 bước 7 | **Cao nhất** | Phân hệ 5 chỉ theo dõi được **hiệu quả** hệ thống cấp phép (quá hạn/vi phạm/thời gian chờ) theo chỉ số chung; không có nội dung chi tiết để kiểm chứng từng bước cấp phép (điều kiện, thẩm quyền cấp, thời hạn nộp, bước nộp đơn, khảo sát/đo đạc — NSRP-0001 §9). **Không được xây module PTW chi tiết trước khi có 0200V hoặc quyết định xây mới thay thế (Q5).** |
| **S-000-1654-0002V** | Kế hoạch Kiểm tra & Audit HSE tại công trường | NSRP-0004 §12; NSRP-0210 §5.2; NSRP-0250 Phụ lục 1 | **Cao** | Phân hệ 7 không có kế hoạch, tần suất, người thực hiện kiểm tra/audit đã phê duyệt để bám; ba lớp verification/monitoring/audit không có kế hoạch chi tiết. Tần suất audit trong thiết kế này là tham số chờ Q6, không được trình bày như yêu cầu đã có. |
| S-000-1654-0003V | Kế hoạch Quản lý Môi trường tại công trường | NSRP-0250 Phụ lục 1 | Trung bình | Phân hệ 10 thiếu kế hoạch môi trường chi tiết; môi trường chỉ theo dõi được ở mức ĐTM/giấy phép + quan trắc. |
| S-000-1654-0105V | Chương trình An toàn Hành vi (BBS) | NSRP-0250 Phụ lục 1 | Trung bình | Phân hệ 7/9 thiếu chương trình BBS/SOC chi tiết (NSRP-0004 §6 chỉ nhắc BBS/SOC, không có chương trình). |
| S-000-1654-0220V | Kế hoạch Khen thưởng (Recognition Plan) | NSRP-0250 Phụ lục 1; NSRP-0004 §10 | Thấp–trung bình | Cơ chế khuyến khích báo cáo suýt xảy ra (NSRP-0120 §6 mục 15) thiếu công cụ khen thưởng đi kèm. |
| S-000-1654-0500V | Quy trình đào (excavation) | NSRP-0250 Phụ lục 1 | Trung bình | Công việc đào sâu >1,5 m cần PTW (NSRP-0250 §17) nhưng thiếu quy trình kỹ thuật chi tiết để kiểm chứng. |
| S-000-1654-0820V | Chính sách hút thuốc/ma túy/rượu | NSRP-0250 Phụ lục 1 | Trung bình | Liên quan trực tiếp tới 23 lỗi nghiêm trọng = sa thải ngay (NSRP-0230 Phụ lục 1); thiếu chính sách chi tiết để viện dẫn khi xử lý. |

**Nguyên tắc xử lý phụ thuộc:** phân hệ nào phụ thuộc vào tài liệu thiếu thì trong FRS phải ghi rõ **mức độ hoàn thiện tối đa khi chưa có tài liệu đó** (chỉ theo dõi chỉ số, chưa kiểm chứng chi tiết) và **điều kiện để hoàn thiện** (có tài liệu gốc hoặc quyết định xây mới — Q5). Không được viết yêu cầu chức năng như thể tài liệu đã có.

### 9.3. Mâu thuẫn và điểm chưa kiểm chứng (TO BE CONFIRMED — phải giải quyết trước khi dùng làm căn cứ chặn/phạt)

| # | Vấn đề | Chi tiết | Cách xử lý trong thiết kế này |
|---|---|---|---|
| M1 | Mốc 24h (NSRP-0250 §10) vs 4h/5 ngày/20 ngày (NSRP-0120 §6) | 0250 §10 nói "mẫu báo cáo điều tra trong vòng 24h"; 0120 §6 nói thông báo ban đầu 4h (lớn/tiềm năng cao), tạm thời 5 ngày, cuối cùng 20 ngày. Tài liệu nền nhóm 6 ghi "báo cáo sơ bộ 24h, điều tra chính thức 7–14 ngày" — **không khớp 0120**. | **Q12 ĐÃ CHỐT (DESIGN ACCEPTED + DEMO PARAMETER (4h) + VERIFIED REQUIREMENT (0120) + PENDING PROJECT APPROVAL (xác nhận 0120)):** thông báo ngay; 4h thông báo ban đầu bằng văn bản cho sự cố lớn/tiềm năng cao (DEMO PARAMETER); 24h báo cáo sơ bộ nếu quy trình dự án yêu cầu; 5d/20d/60d theo NSRP-0120 (TO BE CONFIRMED trước vận hành). |
| M2 | Đầu mối phê duyệt SWMS | NSRP-0250 §8.3: nộp cho Area Construction Manager. NSRP-0004 §7: SWMS do **Chủ đầu tư (IPMT) phê duyệt**. | **Q11 ĐÃ CHỐT (DESIGN ACCEPTED): `SWMS_APPROVER` = `EPC_Mode2`** — ở Mode 2 EPC phê duyệt SWMS của mình; CĐT kiểm tra tuân thủ hợp đồng + tính đầy đủ của kiểm soát trọng yếu; công việc đặc biệt có thể yêu cầu Owner hold point / HSE concurrence. Phương án P-1/P-2/P-3 cũ đã thay thế. |
| M3 | Viện dẫn pháp luật lỗi thời trong NSRP-0210 §4.1 | Viện dẫn Thông tư 37/2005/TT-BLĐTBXH (đã thay thế; hiện hành NĐ 44/2016, sửa đổi bởi NĐ 140/2018; thẻ an toàn lao động hiệu lực **2 năm**, không phải 5 năm). | TO BE CONFIRMED — rà soát và cập nhật viện dẫn pháp luật trước khi dùng làm căn cứ chính thức. Phân hệ 10 theo dõi mục này. |
| M4 | Viện dẫn Bộ luật Lao động 2012 trong NSRP-0990 | Hiện hành là Bộ luật Lao động 2019; đặc biệt 0990-4 về bồi thường (100% giá trị tài sản; 03 tháng lương). | TO BE CONFIRMED — đối chiếu Bộ luật Lao động 2019. |
| M5 | Viện dẫn IFC PS 2006 trong NSRP-0980 | Bản hiện hành là IFC PS 2012. | TO BE CONFIRMED — đối chiếu IFC PS 2012 và pháp luật Việt Nam hiện hành. |
| M6 | Viện dẫn TTLT 12/2012 trong NSRP-0120 §6 | Thông tư liên tịch 12/2012/TTLT-BLĐTBXH-BYT về khai báo/điều tra/thống kê/báo cáo tai nạn lao động. | TO BE CONFIRMED — kiểm tra hiệu lực hiện hành. |
| M7 | Yêu cầu tiếng Anh với HSE nhà thầu phụ (NSRP-0250 §5.6) | Giám sát viên/cán bộ HSE nhà thầu phụ phải thông thạo tiếng Anh nói và viết. | **ĐÃ CHỐT theo (e)/M7 (DESIGN ACCEPTED): yêu cầu tiếng Anh theo vị trí/nhiệm vụ/giao diện/rủi ro, không áp mặc định cho mọi cán bộ HSE nhà thầu phụ.** |
| M8 | Vai trò chủ đầu tư khi vi phạm liên quan nhà thầu phụ của EPC | NSRP-0230 §6: khi bất đồng về sa thải, Giám đốc dự án của **nhà thầu** quyết định cuối cùng. | **Q13 ĐÃ CHỐT (DESIGN ACCEPTED): CĐT kiểm chứng/yêu cầu khắc phục/dừng việc không an toàn/chế tài theo hợp đồng; EPC quản lý thầu phụ; kỷ luật lao động thuộc người sử dụng lao động** (xem §7.6). |
| M9 | Cảng LNG có thuộc phạm vi ISPS không | v4-review nhóm 11.2 ghi "CẦN XÁC NHẬN". | **X4 (3) — PENDING PROJECT APPROVAL (xác nhận ISPS) + DESIGN ACCEPTED (giữ sẵn cấu trúc): giữ sẵn cấu trúc an ninh cảng + tích hợp ISPS; xác nhận phạm vi với cảng vụ trước khi phê duyệt yêu cầu vận hành.** |
| M10 | Một tổng thầu chính duy nhất hay nhiều gói thầu | Tiền đề chọn V4A vs V4B (v4-review §13.1). | **Q1 ĐÃ CHỐT (DESIGN ACCEPTED):** Mode quyết riêng từng hợp đồng; nhiều Mode theo địa điểm/phạm vi trong cùng một hợp đồng. Tiền đề "nhiều gói thầu/EPC độc lập" vẫn là ASSUMPTION cho tới khi có kế hoạch huy động EPC xác nhận (xem §9.1 A-02). |

### 9.4. Ràng buộc

| # | Ràng buộc | Hệ quả |
|---|---|---|
| R-01 | App hiện tại là site tĩnh, không có backend/database động/đăng nhập (A-06) | Công cụ cần database động + đăng nhập + phân quyền — đây là thay đổi kiến trúc, không phải thêm trang tĩnh. Xem §10 (Q4-mới). |
| R-02 | Trần biên chế Ban HSSE 12 người (V4-A) | Mọi yêu cầu vận hành công cụ phải nằm trong tải của 12 người (workload §1.2); không được thiết kế quy trình vận hành đòi hỏi thêm người mà không nêu rõ là vượt trần và cần anh quyết riêng. |
| R-03 | Pháp luật Việt Nam không quy định tỉ lệ nhân sự HSE/công nhân (NĐ 39/2016 Điều 36 — VERIFIED) | Không được trình bày bất kỳ tỉ lệ nào trong công cụ (1:50, 1:250, 1:1.000) như "theo quy định". 1:50 là yêu cầu hợp đồng tầng thi hành (NSRP-0250 §5.6); 1:250 là điểm neo thiết kế (PROPOSED). |
| R-04 | IOGP 423 là hướng dẫn ngành, không phải tiêu chuẩn bắt buộc hay chứng nhận | Không được viết "IOGP 423 yêu cầu…" cho những điểm 423 chỉ hướng dẫn (ví dụ: tần suất audit, ngưỡng KPI — 423 không quy định bằng số, VERIFIED). |
| R-05 | Thang điểm 423-01 (A–D 10/6/3/0) chưa đối chiếu bản chính thức (nguồn thứ cấp Scribd) | Không được trích 423-01 làm yêu cầu cứng cho tới khi đối chiếu bản chính thức từ iogp.org (GĐ0 §3.1). |

---

## 10. QUYẾT ĐỊNH — ĐÃ CHỐT Ở V1.1 (OWNER DECISION V1.1, 11/12/2026)

Kế thừa Q1–Q8 từ GĐ0 §6.5 (giữ nguyên số hiệu để đối chiếu) + điểm mới phát sinh trong tài liệu này (Q9–Q14) + Q-KT1–Q-KT7, X1–X6, (a)–(e). **Mọi quyết định dưới đây đã có giá trị thật** — bảng ghi lựa chọn cũ → lựa chọn V1.1 → trạng thái theo 4 trạng thái owner (DESIGN ACCEPTED / DEMO PARAMETER / PENDING PROJECT APPROVAL / VERIFIED REQUIREMENT). Chi tiết đầy đủ xem `owner-decision-v1.1-source.md` + `decision-register.md`. **Không còn dòng nào "CHỜ ANH CHỐT" mà giá trị đã có.**

| # | Quyết định | Lựa chọn cũ | Lựa chọn V1.1 đã chốt | Trạng thái |
|---|---|---|---|---|
| **Q1** | Mode (1/2/3) cho từng gói thầu | (2) Mode 2 EPC + Mode 1 bảo trì nhỏ + Mode 3 mua hàng | (2) có điều chỉnh — Mode 2 mặc định EPC thi công; Mode 1 khi dưới HSE-MS CĐT/vận hành; Mode 3 chỉ khi đủ điều kiện; quyết Mode riêng từng hợp đồng; đa Mode trong một hợp đồng (ContractMode) | DESIGN ACCEPTED |
| **Q2** | Bộ tiêu chí tiền kiểm + thang điểm + ngưỡng (gồm thang điểm thẻ điểm + ngưỡng Do Not Use) | (3) Mẫu 423-01 làm dự thảo, đối chiếu bản chính thức | (3) có điều chỉnh — tách 5 thành phần (Capability Assessment / Performance Rating / Critical Control Status / Operating Eligibility / Contractual Status); không loại/khóa hạng tự động; trọng số 30/25/15/15/15 là DEMO PARAMETER; band điểm minh bạch | DESIGN ACCEPTED + PENDING PROJECT APPROVAL (tiêu chí bắt buộc/đối chiếu 423-01) |
| **Q3** | Ai quyết cái gì (RACI vận hành công cụ) | (1) P-A: A2 thường, A1 có điều kiện + Do Not Use, A4 đóng NCR | **P-A SỬA ĐỔI** — A2 cho phép làm việc thông thường; A1 cho phép khi có điều kiện (chỉ mục không trọng yếu, khắc phục được sau); A6 đóng NCR thường; NCR Major: A6 rà soát + chuyên gia/trưởng khu vực xác minh, A1 hoặc người được ủy quyền phê duyệt đóng; Do Not Use/ngoại lệ: cấp có thẩm quyền hợp đồng/GĐDA quyết (A6 đánh giá, A1 cho ý kiến HSE); mọi người đều được dừng việc không an toàn; lệnh dừng của CĐT chỉ gỡ bởi người có thẩm quyền sau khi xác minh đầy đủ; EPC không bao giờ tự gỡ lệnh dừng của CĐT; EPC cấp PTW (Mode 2); Authority Matrix chung (file 07 §0.4) | DESIGN ACCEPTED |
| **Q4** | Nơi lưu dữ liệu động của công cụ | (1) Database động ngay từ MVP, phương án A | (1) — DB động ngay từ MVP; **Vercel + PostgreSQL, ưu tiên Supabase; Demo/Ops tách riêng hoàn toàn** | DESIGN ACCEPTED |
| **Q5** | Có xây mới các quy trình đang thiếu không, và theo thứ tự nào? | (1) 0200V + 0002V trước, rồi NCR/CAPA, bridging, đánh giá cuối + rút quân | Mở rộng + đổi thứ tự — **P0 (10 quy trình) trước khi nghiệp vụ tương ứng đi vào vận hành; P1 (7 quy trình) trước giai đoạn liên quan** | DESIGN ACCEPTED + PENDING PROJECT APPROVAL (từng quy trình trước khi dùng) |
| **Q6** | Ngưỡng KPI + tần suất audit + phân cấp NCR | (1) Kiểm tra hằng tháng + audit hằng quý; NCR Major/Minor/Observation; TRIR 0,18; KPI dẫn đầu 90% | Sửa đổi theo rủi ro — không quy định cứng tần suất audit; **TRIR 0,18 chỉ là tham số tham chiếu lịch sử**; KPI hành chính mục tiêu demo 90–95%; kiểm soát trọng yếu phải đủ 100% | DESIGN ACCEPTED + DEMO PARAMETER (90–95%; TRIR tham chiếu) |
| **Q7** | Bộ quy tắc sinh mạng tối thiểu (Life-Saving Rules) | (1) Xây bộ 10–12 Life-Saving Rules | (1) — bộ quy tắc cấp dự án; ưu tiên 10 nhóm rủi ro; phân biệt với Critical Control/kỷ luật; không sa thải tự động | DESIGN ACCEPTED |
| **Q8** | Ngôn ngữ của công cụ | (1) Song ngữ Việt–Anh (trường dữ liệu chính) | (1) mở rộng — **i18n ngay từ MVP; VI mặc định; chuyển VI/EN toàn giao diện vận hành chính; không hiển thị song ngữ mọi nút/bảng** | DESIGN ACCEPTED |
| **Q9** | Chọn V4A hay V4B? | (1) V4A | V4A làm baseline thiết kế; SEC ngoài biên chế, cần BQLDA xác nhận | DESIGN ACCEPTED + PENDING PROJECT APPROVAL (SEC) |
| **Q10** | BQLDA có cam kết bố trí SEC trước T1 không? Ngân sách SEC hạch toán đâu? | (1) BQLDA cam kết bằng văn bản, ngân sách SEC trong ngân sách HSE | (1) làm giả định ngân sách — **SEC ngoài 12, 55 tr/tháng là giả định; BQLDA CHƯA cam kết bố trí SEC** | DEMO PARAMETER (giả định ngân sách) + PENDING PROJECT APPROVAL (cam kết bố trí SEC) |
| **Q11** | Đầu mối phê duyệt SWMS duy nhất | CHƯA CÓ ĐỀ XUẤT (chọn P-1 / P-2 / P-3) | Phương án MỚI (thay P-1/P-2/P-3) — **EPC phê duyệt SWMS trong Mode 2; CĐT kiểm tra tuân thủ + kiểm soát trọng yếu; Owner hold point/HSE concurrence cho việc đặc biệt** | DESIGN ACCEPTED |
| **Q12** | Mốc thời gian sự cố | (3) Lấy NSRP-0120 (4h/5d/20d/60d) làm chuẩn duy nhất | (3) + phân tầng — **thông báo ngay; 4h thông báo ban đầu bằng văn bản (sự cố lớn/tiềm năng cao, tham số demo); 24h báo cáo sơ bộ nếu quy trình dự án yêu cầu; 5d/20d/60d tham chiếu NSRP-0120** | DESIGN ACCEPTED + DEMO PARAMETER (4h) + VERIFIED REQUIREMENT (0120) + PENDING PROJECT APPROVAL (xác nhận 0120) |
| **Q13** | Ranh giới can thiệp của chủ đầu tư khi vi phạm liên quan nhà thầu phụ của EPC | (1) Ghi rõ bằng văn bản trong hợp đồng EPC + NCR/CAPA | (1) — **CĐT kiểm chứng/yêu cầu khắc phục/dừng việc không an toàn/chế tài theo hợp đồng; EPC quản lý thầu phụ; kỷ luật lao động thuộc người sử dụng lao động** | DESIGN ACCEPTED |
| **Q14** | Phương án dự phòng khi A10 quá tải kéo dài | (1) A10 >100% sau 3 tháng → DCC BQLDA + A9; kéo dài >1 tháng → thuê ngoài | (1) kích hoạt sớm hơn — **cảnh báo khi dự báo vượt 85–90%; DCC BQLDA ưu tiên; 3 tháng là mốc đánh giá lại** | DESIGN ACCEPTED |
| **Q-KT1** | Sao lưu/khôi phục (RPO/RTO/khả dụng) | (1) RPO ≤24h / RTO ≤4h / khả dụng 99% | Phân tầng — **demo: RPO ≤24h / RTO ≤4h / 99%; vận hành thật đánh giá chặt hơn** cho dữ liệu quyết định/Stop Work/bằng chứng | DEMO PARAMETER (baseline demo) + PENDING PROJECT APPROVAL (SLA thật) |
| **Q-KT2** | Kênh thông báo | (1) Trong app + email; gộp ngày việc thường, báo ngay việc khẩn | (1) mở rộng — trong app + email; gộp ngày việc thường; khẩn gửi ngay + xác nhận tiếp nhận + leo thang; kênh hiện trường độc lập theo ERP; retry/chống trùng | DESIGN ACCEPTED |
| **Q-KT3** | Đồng bộ offline + thực thể PROPOSED | (1) Duyệt toàn bộ gói (quy tắc xung đột offline + cả 5 thực thể PROPOSED) | (1) sửa quy tắc xung đột — duyệt 5 thực thể (Complaint, Delegation, Notification, DuplicateCase, KpiSnapshot); mã giao dịch duy nhất + phiên bản dữ liệu; giữ đủ phiên bản xung đột, không ghi đè tự động phê duyệt/trạng thái an toàn; dừng việc tại hiện trường hiệu lực ngay | DESIGN ACCEPTED |
| **Q-KT4** | Có nghiên cứu SaaS thêm không | (1) Không nghiên cứu SaaS thêm | (1) — tự phát triển tiếp, không vòng SaaS mới | DESIGN ACCEPTED |
| **Q-KT5** | Trạng thái kiểm soát trọng yếu | (1) Giữ "Suy giảm" riêng + giữ các trạng thái PROPOSED | (1) mở rộng — **6 trạng thái: Chưa xác minh / Có hiệu lực / Suy giảm / Mất hiệu lực / Chờ xác minh lại / Hết hiệu lực** | DESIGN ACCEPTED |
| **Q-KT6** | Bảo mật số giấy tờ tùy thân | (1) Chỉ lưu hash + log truy cập | Phương án MỚI — **không lưu số gốc mặc định; Worker ID nội bộ; HMAC có khóa bí mật ở backend nếu cần chống trùng** (file 05 RC-15; HMAC không phải dữ liệu ẩn danh) | DESIGN ACCEPTED + PENDING PROJECT APPROVAL (chính sách dữ liệu) |
| **Q-KT7** | Tiền kiểm hết hạn thì sao | (1) Chặn huy động mới + chặn mời thầu tiếp, không dừng thi công | (1) — tách Prequalification Status / Contract Lifecycle / Operating Eligibility; tiền kiểm hết hạn chặn thầu mới/huy động mới, yêu cầu đánh giá lại, **KHÔNG tự đình chỉ thi công đang chạy** | DESIGN ACCEPTED |
| **(a)** | Không gian ứng cứu (ERW) | (1) Giữ nguyên ứng cứu rải vào PH8/PH9/PH10 | (2) — **Emergency Readiness Workspace riêng cho A8, dùng chung dữ liệu, không nhân bản** | DESIGN ACCEPTED |
| **(b)** | Cách tính điểm scorecard | (1) Nội suy tuyến tính theo mốc ví dụ file 09 §3.3 — CHỈ LÀ KHUNG DỰ THẢO | (2) **band điểm minh bạch — trọng số mới 30/25/15/15/15; không cho 100 điểm khi không có dữ liệu (N/A)** | DESIGN ACCEPTED + DEMO PARAMETER (trọng số demo) + PENDING PROJECT APPROVAL (xác nhận trước khi dùng thật) |
| **(c)** | Khung hỗ trợ khi thiếu người (workload) | (1) Khung tư vấn giám sát dự phòng ký sẵn | (4) có giới hạn — khung dự phòng + đào tạo chéo + điều phối theo rủi ro + giảm kiểm tra trùng lặp; kích hoạt khi dự báo thiếu người; **300 triệu CHƯA phê duyệt** | DESIGN ACCEPTED + PENDING PROJECT APPROVAL (ngân sách 300 triệu) |
| **(d)** | Kênh Contractor Portal | (1) Portal bắt buộc + leo thang khi lỗi >30%/2 tuần | (1) có cơ chế dự phòng — **portal là kênh chính thức đề xuất đưa vào hợp đồng EPC; mục tiêu demo 90% giao dịch qua portal / 90% đúng lần đầu**; bỏ mô hình hòa vốn 21% | DESIGN ACCEPTED + DEMO PARAMETER (90%/90%) + PENDING PROJECT APPROVAL (điều khoản hợp đồng EPC) |
| **(e)** | Rà soát viện dẫn pháp luật (M1–M10) | (1) Cập nhật toàn bộ viện dẫn theo văn bản hiện hành (trừ M7: CHƯA CÓ ĐỀ XUẤT) | (1) — rà soát M1–M10 + mâu thuẫn mới; **M7: yêu cầu tiếng Anh theo vị trí/nhiệm vụ/giao diện/rủi ro** | DESIGN ACCEPTED + VERIFIED REQUIREMENT (kiểm chứng văn bản) + PENDING PROJECT APPROVAL (không chế tài trên viện dẫn chưa kiểm chứng) |
| **X1** | Tài khoản nhà thầu phụ riêng | CHƯA CÓ ĐỀ XUẤT | (2) — **tài khoản riêng theo nhu cầu/phạm vi hợp đồng** | DESIGN ACCEPTED |
| **X2** | Chặn cứng PSSR | CHƯA CÓ ĐỀ XUẤT | (1) — **chặn cứng PSSR; không nút override cho tồn tại trọng yếu** | DESIGN ACCEPTED |
| **X3** | Chặn cứng thiết bị | CHƯA CÓ ĐỀ XUẤT | (1) — **chặn cứng thiết bị; không cho giám sát tự override kiểm định bắt buộc** | DESIGN ACCEPTED |
| **X4** | An ninh cảng / ISPS | CHƯA CÓ ĐỀ XUẤT | (3) — **giữ sẵn cấu trúc an ninh cảng + tích hợp ISPS; xác nhận phạm vi với cảng vụ trước khi phê duyệt yêu cầu vận hành** | PENDING PROJECT APPROVAL (xác nhận ISPS) + DESIGN ACCEPTED (giữ sẵn cấu trúc) |
| **X5** | Diện đội chữa cháy | CHƯA CÓ ĐỀ XUẤT | (3) — **xác định diện đội theo pháp luật/loại công trình/giai đoạn/phương án PCCC/ý kiến cơ quan; hệ thống hỗ trợ cả hai diện + EPC + thuê ngoài** | PENDING PROJECT APPROVAL (xác định diện đội) + DESIGN ACCEPTED (hỗ trợ đa diện) |
| **X6** | Baseline giờ làm việc A6 (24h vs 27h) | (1) Giữ 27 giờ làm baseline A6 | Đối chiếu minh bạch — **báo cáo cả hai kịch bản 24 và 27 giờ; 24h = tổng đầu việc liệt kê; 3h chưa giải trình thể hiện riêng; 27h = baseline bảo thủ cho stress test** | DESIGN ACCEPTED |

---

## PHỤ LỤC A — TRACEABILITY: KHOẢNG TRỐNG G1–G12 → PHÂN HỆ LẤP

| Khoảng trống (GĐ0 §5.2) | Phân hệ lấp | Mức độ lấp trong thiết kế này |
|---|---|---|
| G1 — Không có quy trình tiền kiểm HSE cho EPC | 3 | Hoàn toàn về thiết kế (tiêu chí + chấm điểm + trạng thái); **Q2 đã chốt 5 thành phần**; tiêu chí bắt buộc/điều kiện loại trừ vẫn PENDING PROJECT APPROVAL |
| G2 — Không có tiêu chí đánh giá thầu HSE / thang điểm | 3, 11 | Hoàn toàn về thiết kế; **Q2 đã chốt: trọng số demo 30/25/15/15/15, band điểm minh bạch**; đối chiếu 423-01 bản chính thức vẫn chờ |
| G3 — Không có quy trình bridging document | 3, 4 | Một phần: bridging document là nghĩa vụ hợp đồng (phân hệ 3) + mục trong checklist huy động (phân hệ 4); nội dung quy trình bridging chờ Q5 |
| G4 — Không có đánh giá cuối kỳ / thẻ điểm / nâng-hạ hạng / Do Not Use | 11, 12 | Hoàn toàn về thiết kế; **Q2 đã chốt 4 đầu ra scorecard; Q3 đã chốt cơ chế Do Not Use** (cấp có thẩm quyền hợp đồng / GĐDA quyết) |
| G5 — Không có NCR/CAPA cấp hệ thống | 8 | Hoàn toàn về thiết kế; **Q5 đã chốt thứ tự P0/P1; Q6 đã chốt rà soát theo rủi ro** |
| G6 — Không có MoC cho nhà thầu | 12 | Hoàn toàn về thiết kế |
| G7 — Không có quy trình rút quân/giải thể | 12 | Hoàn toàn về thiết kế (checklist rút quân PROPOSED) |
| G8 — Không có interface register | 5 | Hoàn toàn về thiết kế |
| G9 — Không có khai báo/phê duyệt nhà thầu phụ | 2, 3 | Hoàn toàn về thiết kế (cây thầu phụ + quyền từ chối); điều khoản hợp đồng chờ đối chiếu CR-GR-HSE-501 |
| G10 — Không có quy định riêng về nhân sự mới (<6 tháng) | 9, 4 | Hoàn toàn về thiết kế |
| G11 — Không có quy tắc sinh mạng tối thiểu | 6 | Thiết kế khung; **Q7 đã chốt: bộ quy tắc cấp dự án, ưu tiên 10 nhóm rủi ro** |
| G12 — Không có KPI đo quá trình bảo đảm | 1, 7, 11 | Hoàn toàn về thiết kế; ngưỡng KPI chờ Q6 |

## PHỤ LỤC B — DANH MỤC THAM SỐ CHƯA PHÊ DUYỆT (mọi ngưỡng trong tài liệu này)

| Tham số | Mặc định đề xuất | Trạng thái | Quyết định liên quan |
|---|---|---|---|
| `NGƯỠNG_TRIR_MỤC_TIÊU` | 0,18 / 200.000 giờ | **Tham số tham chiếu lịch sử (Q6 đã chốt)** — mục tiêu trong NSRP-0001 §1.2, không phải chuẩn ngành hay điều kiện loại trừ | Q6 |
| `NGƯỠNG_KPI_DẪN_ĐẦU_HOÀN_THÀNH` | 90–95% hoàn thành đúng hạn | **DEMO PARAMETER (Q6 đã chốt)** | Q6 |
| `NGƯỠNG_THỜI_GIAN_TRẢ_LỜI_CÂU_HỎI` | ≤2 phút/câu, ≤1 màn hình | PROPOSED | — (AC-01) |
| `NGƯỠNG_GIAO_DỊCH_MDR_TUẦN` | ≤60 giao dịch/tuần ổn định; kích hoạt dự phòng khi >100/tuần trong 2 tuần liên tiếp | PROPOSED | Q14 |
| `NGƯỠNG_THỜI_GIAN_GHI_HIỆN_TRƯỜNG` | ≤5 phút/lần ghi, 0 lần nhập lại | PROPOSED | — (AC-09) |
| Tần suất audit EPC | Kiểm tra theo mẫu + audit theo rủi ro (không quy định cứng tần suất) | **Q6 đã chốt: rà soát theo rủi ro** | Q6 |
| Phân cấp NCR | Major / Minor / Observation | Thiết kế theo Q6 (rà soát theo rủi ro) | Q6 |
| Thang điểm tiền kiểm / thẻ điểm | 5 thành phần; trọng số 30/25/15/15/15 (DEMO PARAMETER); band điểm minh bạch | **Q2 + (b) đã chốt**; thang 423-01 vẫn CHƯA KIỂM CHỨNG bản chính thức | Q2 |
| Khoảng nhắc trước hạn (từng loại yêu cầu) | Chưa đặt — cần đặt theo từng loại | TO BE CONFIRMED | Q6 |

---

*Hết BRS. Tài liệu tiếp theo: `02-frs.md` (Functional Requirement Specification).*

## Ghi chú phiên bản V1.1 — wave 2 (Worker G, 11/12/2026, hợp nhất theo OWNER DECISION V1.1)

- **§10 viết lại hoàn toàn:** đủ 32 quyết định với lựa chọn cũ → lựa chọn V1.1 → trạng thái (theo `decision-register.md`); không còn dòng nào "CHỜ ANH CHỐT" mà giá trị đã có.
- **Mô hình hợp đồng (Q1):** Mode quyết riêng từng hợp đồng; nhiều Mode trong cùng một hợp đồng (ContractMode); vòng đời G0–G7 theo hợp đồng, không còn vòng đời cấp pháp nhân (M9).
- **Scorecard (Q2 + (b)):** 5 thành phần, 4 đầu ra riêng biệt, trọng số demo 30/25/15/15/15, không loại trừ/khóa hạng tự động; **CC 6 trạng thái (Q-KT5)**; **Q-KT7** (tiền kiểm hết hạn không đình chỉ thi công); **Q-KT6** (HMAC, file 05 RC-15).
- **Thẩm quyền (Q3/Q11/Q13):** `GATE_APPROVER` = P-A sửa đổi; `NCR_CLOSER` = `A6_thuong_A1_Major`; Do Not Use do cấp có thẩm quyền hợp đồng / GĐDA quyết; `SWMS_APPROVER` = `EPC_Mode2`; quy tắc phê duyệt kiểm soát ở backend (P11 mới).
- **Vận hành (Q4/Q5/Q6/Q7/Q8/Q9/Q10/Q12/Q14, Q-KT1–Q-KT3, X1–X6, (a)/(c)/(d)/(e)):** DB động ngay từ MVP (Vercel + PostgreSQL, ưu tiên Supabase); demo/vận hành tách riêng; P0/P1; rà soát theo rủi ro; TRIR 0,18 chỉ là tham chiếu lịch sử; i18n VI mặc định từ MVP; V4A baseline; mốc sự cố theo Q12; ERW riêng cho A8; PSSR/thiết bị chặn cứng, không override.
- Mọi giá trị trên lấy từ `owner-decision-v1.1-source.md` + `decision-register.md`; không bịa giá trị; không tuyên bố APPROVED/PRODUCTION READY.
