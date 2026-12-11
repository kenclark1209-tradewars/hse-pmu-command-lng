# FUNCTIONAL REQUIREMENT SPECIFICATION (FRS)
# CONTRACTOR COMMAND CENTER — DỰ ÁN LNG NGHI SƠN (PHÍA CHỦ ĐẦU TƯ)

| | |
|---|---|
| **Dự án** | LNG Nghi Sơn — Hệ thống điều hành nhà thầu phía chủ đầu tư |
| **Tài liệu** | 02-FRS — Functional Requirement Specification (đi cùng `01-brs.md`) |
| **Trạng thái** | **DRAFT — CHỜ ANH DUYỆT.** Tài liệu thiết kế, không phải cam kết hệ thống đã xây. |
| **Ngày** | 11/12/2026 — **V1.1 wave 2 (Worker G, hợp nhất theo OWNER DECISION V1.1): PF-02/PF-03/PF-05/PF-10/PF-11, FR-1.1/2.1/3.1–3.2/4.3–4.4/6.2/8.1/8.3/11.1–11.3, NFR-05/NFR-07, §8 cập nhật theo giá trị đã chốt; xem ghi chú cuối file.** |
| **Mô hình vận hành** | IOGP 423 Mode 2 mặc định; Mode quyết riêng từng hợp đồng bằng văn bản — **Q1 ĐÃ CHỐT (OWNER DECISION V1.1): Mode 2 mặc định EPC thi công; Mode 1 khi dưới HSE-MS của CĐT/vận hành; Mode 3 chỉ khi đủ điều kiện; nhiều Mode theo địa điểm/phạm vi trong cùng một hợp đồng (ContractMode — file 05 RC-24)** |
| **Ban HSSE** | Phương án V4-A: 12 người (A1, A2, A3, A4, A6, A7, A8, A9, A10, B1, B2, B3) + SEC ngoài biên chế, BQLDA bố trí, báo cáo A1 |
| **Quy mô dùng để mock test** | **GIẢ ĐỊNH: 45 nhà thầu, 3.000 lao động, 5 khu vực, 12 nhân sự Ban HSSE.** |

## Quy ước

- **Đánh số:** `FR-x.y` — x = số phân hệ (1–12), y = số thứ tự trong phân hệ. `PF-x` = yêu cầu nền tảng dùng chung. `NFR-x` = yêu cầu phi chức năng. `INT-x` = yêu cầu tích hợp với app hiện có.
- **Mức ưu tiên:** **Must** = không có thì mục tiêu BRS không đạt; **Should** = cần cho vận hành tốt, có thể làm ở đợt sau nhưng phải có lộ trình; **Could** = cải tiến, làm khi có nguồn lực.
- **Mỗi yêu cầu ghi:** mức ưu tiên, actor (vai trò V4-A / EPC / HR / SEC / hệ thống), mô tả, tiêu chí chấp nhận ngắn.
- **Phân loại:** VERIFIED / ASSUMPTION / PROPOSED / TO BE CONFIRMED — như BRS. Mọi ngưỡng chưa duyệt viết dạng tham số (ví dụ: `NGƯỠNG_TRIR_MỤC_TIÊU` [mặc định đề xuất 0,18 — PROPOSED, chờ phê duyệt]).
- **Nguồn:** BRS §x = `01-brs.md`; GĐ0 = `quan-ly-nha-thau-nghien-cuu.md`; v4 = `v4-review.md`; dau-viec = `dau-viec-hse-thi-cong.md`.

---

## 1. NGUYÊN TẮC ÁP DỤNG CHO MỌI YÊU CẦU CHỨC NĂNG

1. Mọi yêu cầu đều tuân thủ 10 nguyên tắc BRS §4 (P1–P10), đặc biệt: P2 (nhập một lần), P3 (EPC nhập dữ liệu gốc, chủ đầu tư kiểm chứng), P4 (ngưỡng là tham số có trạng thái phê duyệt), P9 (thay đổi điều kiện đã phê duyệt qua MoC).
2. Mọi trạng thái trong hệ thống đều có: giá trị hiện tại, người cập nhật, thời gian cập nhật, bằng chứng kèm theo (file/ảnh/biên bản), và lịch sử thay đổi.
3. Mọi quyết định có thẩm quyền (cho phép làm việc, ngoại lệ, dừng việc, đóng NCR major, nâng/hạ hạng, Do Not Use) đều ghi: người quyết, thời gian, lý do, thời hạn khắc phục (nếu có).
4. Không yêu cầu nào được viết như thể tài liệu thiếu (0200V/0002V) đã có — xem BRS §9.2: phân hệ phụ thuộc ghi rõ mức hoàn thiện tối đa khi chưa có tài liệu.
5. **Quy tắc phê duyệt kiểm soát ở backend, không chỉ ở UI (V1.1):** mọi quyết định thẩm quyền (`GATE_APPROVER`, `NCR_CLOSER`, `SWMS_APPROVER`, Do Not Use) được Rules Engine kiểm tra ở tầng server theo bảng thẩm quyền chuẩn file 07 §0.4 + tham số hiện hành trước khi cho chuyển trạng thái; API từ chối khi actor không khớp (file 07 §0.4.2; BRS P11).

---

## 2. TỔNG QUAN KIẾN TRÚC CHỨC NĂNG (để đọc FRS — không phải thiết kế kỹ thuật)

```
              ┌─────────────────────────────────────────────────────┐
              │  PHÂN HỆ 1 — Executive Command Center (dashboard)  │
              │  My Work Dashboard theo vai trò (PF-04)              │
              └──────┬──────────────────────────────────────────────┘
                     │ một nguồn dữ liệu thống nhất (PF-01)
   ┌────────┬────────┼────────┬────────┬────────┬────────┬────────┐
   │ PH 2   │ PH 3   │ PH 4   │ PH 5   │ PH 6   │ PH 7   │ PH 8   │
   │Passport│Prequal │Stage-  │CoW/PTW │Crit.   │Verif./ │Incident│
   │360°    │/Tender │Gate    │SIMOPS  │Control │Monitor │NCR/CAPA│
   ├────────┼────────┼────────┼────────┼────────┼────────┼────────┤
   │ PH 9   │ PH 10  │ PH 11  │ PH 12  │        │        │        │
   │Training│Doc/Legal│Score- │MoC/    │        │        │        │
   │/Equip. │/Compl. │card    │Close-out│       │        │        │
   └────────┴────────┴────────┴────────┴────────┴────────┴────────┘
     Nền tảng: Workflow/Rules Engine + thông báo/leo thang (PF-05)
     Audit Trail + phiên bản + bằng chứng (PF-07) · Mobile/offline (PF-08)
     Báo cáo tự động (PF-09) · AI Assistant (PF-10)
     Tích hợp chỉ-đọc với app hiện có (INT-01…INT-05)
     Demo công khai TÁCH BIỆT vận hành nội bộ (PF-11)
```

---

## 3. NỀN TẢNG DÙNG CHUNG (PLATFORM — PF)

### 3.1. PF-01 — Database động ngay từ MVP

| ID | Ưu tiên | Actor | Mô tả | Tiêu chí chấp nhận |
|---|---|---|---|---|
| PF-01.1 | **Must** | Hệ thống | Dữ liệu vận hành (danh sách nhà thầu, trạng thái, KPI theo thời gian, NCR, sự cố, hồ sơ) lưu trong **database động ngay từ MVP**, có API đọc/ghi, có đăng nhập. Không dùng dữ liệu tĩnh trong `content.json` làm nơi lưu vận hành. | Mọi trạng thái thay đổi được ghi ngay, không cần build lại site; dữ liệu theo thời gian có thể truy vấn theo ngày/tuần/tháng |
| PF-01.2 | **Must** | Hệ thống | Mỗi thực thể chính (nhà thầu, nhân sự, thiết bị, SWMS, JSA, PTW, NCR, sự cố, audit, MoC) có mã định danh duy nhất, ổn định suốt vòng đời, không đổi khi đổi tên hay đổi trạng thái. | Tra cứu bằng mã cho đúng một bản ghi duy nhất |
| PF-01.3 | **Must** | Hệ thống | Dữ liệu gốc có chủ sở hữu nhập duy nhất (P2): EPC nhập dữ liệu gốc của mình; chủ đầu tư nhập kết quả kiểm chứng/đánh giá; không trường nào phải nhập ở hai nơi. | Kiểm thử: nhập một sự kiện một lần → dashboard, báo cáo tháng, thẻ điểm hiển thị cùng một con số (BRS AC-04) |
| PF-01.4 | **Should** | Hệ thống | Dữ liệu lịch sử được giữ toàn vẹn (không xóa bản ghi vận hành; chỉ đóng/kết thúc trạng thái) để phục vụ đánh giá cuối hợp đồng và lần thầu sau (BRS O6). | Hồ sơ nhà thầu đã đóng hợp đồng vẫn truy cập được đầy đủ |

**Căn cứ:** BRS §3.1.4, BRS Q4 (đề xuất database động ngay từ MVP — thay đề xuất GĐ0 §6.5 Q4 bắt đầu bằng dữ liệu tĩnh). **Lưu ý:** BRS là tài liệu yêu cầu nghiệp vụ — phương án kỹ thuật cụ thể (loại database, hạ tầng, chi phí) không thuộc tài liệu này, cần quyết riêng sau khi có phương án kỹ thuật.

### 3.2. PF-02 — Phân quyền theo V4-A + phạm vi hợp đồng

| ID | Ưu tiên | Actor | Mô tả | Tiêu chí chấp nhận |
|---|---|---|---|---|
| PF-02.1 | **Must** | Hệ thống | Phân quyền theo vai trò V4-A: A1, A2, A3, A4, A6, A7, A8, A9, A10, B1, B2, B3, SEC; cộng thêm EPC (theo từng hợp đồng), HR, Giám đốc Dự án/BQLDA (xem), tư vấn độc lập (theo phạm vi được giao). Mỗi vai trò chỉ thấy và chỉ làm được đúng phạm vi của mình. | Kiểm thử BRS AC-10: 100% vai trò thấy đúng phạm vi; 0 rò rỉ chéo |
| PF-02.2 | **Must** | Hệ thống | EPC chỉ thấy dữ liệu của chính mình + các yêu cầu áp cho mình; **không** thấy đánh giá nội bộ của chủ đầu tư về mình, thẻ điểm nội bộ, hay dữ liệu của EPC khác. **X1 đã chốt (DESIGN ACCEPTED): tài khoản riêng cho nhà thầu phụ theo nhu cầu/phạm vi hợp đồng** — nhà thầu phụ có tài khoản riêng khi hợp đồng yêu cầu, thay vì chỉ thấy dữ liệu qua EPC. | Kiểm thử đăng nhập EPC A không thấy dữ liệu EPC B |
| PF-02.3 | **Must** | Hệ thống | Phân quyền theo **khu vực** cho B1/B2/B3: B1 thấy Z2 (+ Z4 Bắc), B2 thấy Z3 (+ Z4 Nam), B3 thấy Z1 (+ Z4 khi biển nghỉ đợt); A2/A1 thấy toàn bộ. Z4 chia theo địa bàn do A2 phân tại họp SIMOPS hằng ngày (v4-review §3.2). | Trưởng khu chỉ thấy khu vực của mình + khu vực được phân công tạm thời |
| PF-02.4 | **Must** | Hệ thống | Phân quyền theo **giai đoạn vòng đời hợp đồng (G0–G7, file 06 §2)**: EPC chưa qua tiền kiểm không thấy được dữ liệu thi công; nhà thầu đã rút quân chỉ thấy hồ sơ của mình ở trạng thái chỉ-đọc. | Trạng thái vòng đời hợp đồng quyết định quyền xem/sửa |
| PF-02.5 | **Should** | Hệ thống | Quyền phê duyệt gắn với người **được nêu tên cụ thể**, không gắn với vai trò chung chung (IOGP 423 Giai đoạn 3: trách nhiệm giao cho người được nêu tên cụ thể). Khi một vị trí đổi người, quyền tự chuyển theo quyết định bổ nhiệm, có log. | Mọi phê duyệt đều ghi tên người quyết, không chỉ mã vai trò |
| PF-02.6 | **Should** | A1 | A1 có thể ủy quyền bằng văn bản cho một quyết định cụ thể (ví dụ: A2 thay A1; B1 là Phó ban thay thế — v4-review §3.3; quyền dừng việc ủy quyền). Ủy quyền có thời hạn và phạm vi, hết hạn tự thu hồi. | Ủy quyền quá hạn không còn hiệu lực trong hệ thống |

### 3.3. PF-03 — Contractor Portal (cổng cho EPC / nhà thầu)

| ID | Ưu tiên | Actor | Mô tả | Tiêu chí chấp nhận |
|---|---|---|---|---|
| PF-03.1 | **Must** | EPC | EPC nộp hồ sơ qua Portal: HSSE Plan, SWMS, JSA, sơ đồ tổ chức HSSE, danh sách nhân sự + chứng chỉ, danh sách thiết bị, bảo hiểm, báo cáo sự cố, báo cáo tháng, khai báo nhà thầu phụ. Mỗi lần nộp ghi thời gian nộp và trạng thái (đã nộp / đang rà soát / đã phê duyệt / yêu cầu bổ sung / từ chối). | EPC thấy được trạng thái từng hồ sơ của mình theo thời gian thực |
| PF-03.2 | **Must** | EPC | EPC **không sửa được dữ liệu gốc đã nộp sau khi chủ đầu tư đã phê duyệt** — muốn sửa phải qua MoC hoặc nộp bản sửa đổi có phiên bản mới (xem PF-07). Chủ đầu tư không sửa được dữ liệu gốc của EPC — chỉ ghi nhận kết quả kiểm chứng / không phù hợp (P3). | Dữ liệu đã phê duyệt chỉ đổi được qua luồng có phê duyệt |
| PF-03.3 | **Must** | EPC | Portal hiển thị cho EPC: yêu cầu áp cho mình (từ Requirement Register — BRS §7.9), hạn của từng yêu cầu, trạng thái Stage-Gate của mình, NCR/sự cố đang mở của mình, lịch kiểm tra/audit sắp tới liên quan tới mình. | EPC không phải hỏi chủ đầu tư "tôi còn thiếu gì" — tự thấy được |
| PF-03.4 | **Should** | EPC | Portal song ngữ Việt–Anh cho các trường dữ liệu chính — **Q8 ĐÃ CHỐT: i18n ngay từ MVP; tiếng Việt mặc định; chuyển VI/EN toàn giao diện vận hành chính; không hiển thị song ngữ mọi nút/bảng**. | Chuyển ngôn ngữ không làm mất dữ liệu |
| PF-03.5 | **Could** | EPC | EPC nhận thông báo (email/thông báo trong Portal) khi hồ sơ của mình được phê duyệt/từ chối/yêu cầu bổ sung, khi NCR mới được mở cho mình, khi sắp tới hạn. | Thông báo tới đúng người liên hệ của EPC |

### 3.4. PF-04 — My Work Dashboard (màn hình việc của tôi)

| ID | Ưu tiên | Actor | Mô tả | Tiêu chí chấp nhận |
|---|---|---|---|---|
| PF-04.1 | **Must** | Mọi vai trò Ban HSSE | Mỗi người mở app thấy **việc của mình hôm nay**: việc tới hạn, việc quá hạn, việc chờ mình phê duyệt, việc leo thang tới mình, việc backup mình phải gánh (khi đồng nghiệp vắng). Không phải đi lục nhiều màn hình. | Kiểm thử BRS AC-01: 10 câu hỏi điều hành mẫu trả lời được trong `NGƯỠNG_THỜI_GIAN_TRẢ_LỜI_CÂU_HỎI` [≤2 phút/câu, ≤1 màn hình — PROPOSED] |
| PF-04.2 | **Must** | A1, A2 | Dashboard điều hành (phân hệ 1) hiển thị: trạng thái Stage-Gate toàn bộ nhà thầu, cảnh báo đỏ (kiểm soát trọng yếu mất hiệu lực, NCR major quá hạn, sự cố chưa đóng), quyết định đang chờ, workload Ban (ai đang quá tải, ai vắng, ai backup). | A1 chỉ thấy quyết định + ngoại lệ, không thấy dữ liệu thô (BRS G-T1) |
| PF-04.3 | **Should** | B1, B2, B3 | Dashboard khu vực: lịch công việc rủi ro cao hôm nay trong khu vực mình, giấy phép đang mở, kiểm tra cần làm, NCR/sự cố đang mở trong khu vực, nhân sự mới <6 tháng trong khu vực. | Trưởng khu chuẩn bị tuần tra buổi sáng từ một màn hình |
| PF-04.4 | **Should** | A10 | Dashboard dữ liệu: giao dịch MDR đang chờ, tài liệu sắp hết hiệu lực, báo cáo tới hạn, lệch số liệu EPC vs nhà thầu phụ cần đối soát. | A10 thấy được tồn đọng hồ sơ trước khi nó thành quá hạn |

### 3.5. PF-05 — Workflow / Rules Engine + thông báo / escalation / phê duyệt

| ID | Ưu tiên | Actor | Mô tả | Tiêu chí chấp nhận |
|---|---|---|---|---|
| PF-05.1 | **Must** | Hệ thống | Mọi luồng phê duyệt (SWMS, HSSE Plan, MoC, NCR major, ngoại lệ Stage-Gate, Do Not Use) đều là workflow có bước rõ ràng: ai nộp → ai rà soát → ai quyết → kết quả; mỗi bước có hạn xử lý (tham số) và người thay thế khi người chính vắng (theo ma trận backup — PF-06). | Không luồng phê duyệt nào bị kẹt vì "không biết đang ở ai" |
| PF-05.2 | **Must** | Hệ thống | Rules Engine áp dụng **mốc thời gian VERIFIED** để nhắc và leo thang tự động: HSSE Plan 30 ngày sau trao thầu (0250 §8.7); SWMS ≥7 ngày (0250 §8.3); thẻ ID 7 ngày (0250 §8.2); lịch nhân lực ≥2 tháng (0250 §6); sự cố theo **Q12 đã chốt: thông báo ngay; 4h thông báo ban đầu bằng văn bản cho sự cố lớn/tiềm năng cao (DEMO PARAMETER); 24h báo cáo sơ bộ nếu quy trình dự án yêu cầu; 5d/20d/60d theo NSRP-0120 (TO BE CONFIRMED trước vận hành)**. | Kiểm thử BRS AC-03: 100% yêu cầu có hạn đều nhắc trước hạn; 100% quá hạn đều leo thang đúng người |
| PF-05.3 | **Must** | Hệ thống | Khoảng nhắc trước hạn là **tham số theo từng loại yêu cầu** (chưa đặt — TO BE CONFIRMED, BRS Phụ lục B); leo thang theo nấc: người chịu trách nhiệm → cấp trên trực tiếp → A1. Mỗi nấc có hạn riêng (tham số). | Quá hạn không dừng ở người đầu tiên mà tự leo lên |
| PF-05.4 | **Must** | Hệ thống | Mọi ngưỡng trong Rules Engine đều lấy từ **Requirement Register** (BRS §7.9), có trạng thái phê duyệt; ngưỡng PROPOSED / TO BE CONFIRMED **không** được dùng để chặn hay phạt nhà thầu — chỉ hiển thị kèm nhãn. | Kiểm thử: đổi ngưỡng trong Register → hành vi cảnh báo/chặn đổi theo; ngưỡng chưa duyệt không chặn được |
| PF-05.5 | **Should** | Hệ thống | Thông báo theo kênh đã chọn của từng người (trong app + email); thông báo gộp theo ngày cho việc không khẩn cấp, thông báo ngay cho việc khẩn cấp (sự cố cấp 2–3, kiểm soát trọng yếu mất hiệu lực, dừng việc). | Không gây ồn thông báo: việc thường gộp 1 lần/ngày |
| PF-05.6 | **Should** | Hệ thống | Khi một yêu cầu quá hạn, hệ thống ghi rõ: quá hạn bao lâu, ai chịu trách nhiệm, đã leo thang tới ai, lần nhắc cuối khi nào. | Không có quá hạn "mồ côi" (không ai chịu trách nhiệm) |

### 3.6. PF-06 — Ma trận backup + kiểm soát workload

| ID | Ưu tiên | Actor | Mô tả | Tiêu chí chấp nhận |
|---|---|---|---|---|
| PF-06.1 | **Must** | Hệ thống | Ma trận backup theo v4-review §7.1 được nạp vào hệ thống: mỗi vị trí có backup nội bộ được chỉ định bằng văn bản + backup bổ sung + giới hạn năng lực của backup (ví dụ: B1 thay A2 được về điều hành hiện trường, không thay được về điều tra sự cố phức tạp; B2 chỉ thay B1 nếu đã đào tạo chéo về LNG). | Khi một vị trí vắng, hệ thống hiển thị ngay backup + giới hạn của backup đó |
| PF-06.2 | **Must** | Hệ thống | Hệ thống hiển thị workload hiện tại của từng người (việc đang mở, việc quá hạn, việc backup đang gánh) và **báo khi việc mới được gán cho người đã quá tải** (ngưỡng quá tải là tham số — PROPOSED, chờ phê duyệt; căn cứ workload v4-review: B1/B2/B3 ~99%, A10 97%, A4 92%, A2 89%). | Việc không âm thầm dồn sang người đã đầy (BRS G-T10) |
| PF-06.3 | **Should** | A1, A2 | Lịch trực luân phiên (A2 → B1 → B2, mỗi người 1 tuần trong 3 tuần — v4-review §3.3) được quản lý trong hệ thống: người trực trong tuần là đầu mối ca đêm/cuối tuần; sau đêm gọi ra hiện trường >2 giờ được nghỉ bù 1 ngày; tối đa 2 lần gọi ra/tuần, vượt thì A1 kích hoạt hỗ trợ. | Lịch trực luôn có tên người trực hiện tại + người trực tuần sau |
| PF-06.4 | **Should** | Hệ thống | Phân cấp sự cố 3 cấp (v4-review §3.3) được phản ánh trong phân công: cấp 1 trưởng khu tự xử lý; cấp 2 A2 chủ trì, B1 thay A2 điều hành hiện trường; cấp 3 A1 chỉ huy, B1 điều hành hiện trường, điều tra viên độc lập. | Khi sự cố được xếp cấp, hệ thống tự đề xuất phân công theo cấp |
| PF-06.5 | **Could** | A1 | Ngưỡng kích hoạt theo v4-review §10.2 được theo dõi tự động (ví dụ: nhu cầu kiểm chứng >96 giờ/tuần trong 2 tuần liên tiếp → đề xuất huy động tư vấn dự phòng; NCR quá hạn >5 mục → leo thang A6 → A1). **Q14 đã chốt: cảnh báo khi dự báo vượt 85–90% năng lực; DCC BQLDA hỗ trợ ưu tiên; 3 tháng là mốc đánh giá lại.** | Dashboard A1 hiển thị các ngưỡng kích hoạt đang chạm |

### 3.7. PF-07 — Audit Trail + quản lý phiên bản + lưu bằng chứng

| ID | Ưu tiên | Actor | Mô tả | Tiêu chí chấp nhận |
|---|---|---|---|---|
| PF-07.1 | **Must** | Hệ thống | Mọi hành động tạo/sửa/phê duyệt/từ chối/xóa đều ghi audit trail: ai, khi nào, làm gì, giá trị trước/sau. Audit trail **không sửa được, không xóa được** bởi người dùng thường. | Kiểm thử BRS AC-11: 100% hành động có log; 0 khả năng sửa/xóa log |
| PF-07.2 | **Must** | Hệ thống | Mọi tài liệu (HSSE Plan, SWMS, JSA, bridging document, HSE plan) đều có quản lý phiên bản: số phiên bản, người ban hành, ngày phê duyệt, trạng thái (hiệu lực / hết hiệu lực / thay thế bởi phiên bản mới). Chỉ phiên bản hiệu lực mới được dùng làm căn cứ kiểm chứng. | Kiểm chứng luôn trích đúng phiên bản hiệu lực |
| PF-07.3 | **Must** | Hệ thống | Bằng chứng (ảnh hiện trường, biên bản kiểm tra, biên bản họp, chứng chỉ, báo cáo) được đính kèm vào đúng bản ghi (kiểm tra, NCR, sự cố, đào tạo) và không xóa được khi bản ghi đã đóng. | Mọi kết luận kiểm chứng đều có bằng chứng đính kèm |
| PF-07.4 | **Should** | Hệ thống | Lịch sử thay đổi của từng yêu cầu trong Requirement Register (ngưỡng đổi khi nào, ai đổi, quyết định phê duyệt nào) được lưu đầy đủ. | Tra cứu được "ngưỡng này từ đâu ra" cho mọi ngưỡng đang hiển thị |

### 3.8. PF-08 — Mobile / iPad + offline ghi nhận hiện trường

| ID | Ưu tiên | Actor | Mô tả | Tiêu chí chấp nhận |
|---|---|---|---|---|
| PF-08.1 | **Must** | B1, B2, B3, A4 | Ghi nhận hiện trường bằng mobile/iPad: tuần tra, kiểm tra chuyên đề, quan sát an toàn, kiểm chứng kiểm soát trọng yếu — ghi ngay tại chỗ (checklist + ảnh + vị trí + thời gian), không ghi giấy rồi về nhập lại. | Kiểm thử BRS AC-09: `NGƯỠNG_THỜI_GIAN_GHI_HIỆN_TRƯỜNG` [≤5 phút/lần ghi, 0 lần nhập lại — PROPOSED] |
| PF-08.2 | **Must** | Hệ thống | **Offline:** ghi nhận được khi mất mạng; đồng bộ khi có mạng; không mất dữ liệu, không trùng lặp khi đồng bộ (kiểm tra trùng bằng mã bản ghi + thời gian). | Kiểm thử BRS AC-12: 100% bản ghi offline được đồng bộ; 0 mất mát; 0 trùng lặp |
| PF-08.3 | **Should** | B1, B2, B3 | Xem được offline: lịch công việc hôm nay, checklist kiểm tra, hồ sơ nhà thầu liên quan, danh sách kiểm soát trọng yếu cần kiểm chứng — để làm việc được khi không có mạng. | Màn hình hiện trường dùng được hoàn toàn offline (trừ nộp mới cần đồng bộ) |
| PF-08.4 | **Could** | Hệ thống | Chụp ảnh đính kèm tự ghi thời gian + vị trí (nếu thiết bị cho phép) để làm bằng chứng kiểm chứng. | Ảnh bằng chứng có dấu thời gian/vị trí |

### 3.9. PF-09 — Báo cáo ngày / tuần / tháng tự động

| ID | Ưu tiên | Actor | Mô tả | Tiêu chí chấp nhận |
|---|---|---|---|---|
| PF-09.1 | **Must** | Hệ thống | Báo cáo ngày (trưởng khu vực), báo cáo tuần (A2 → A1), báo cáo HSSE tháng (A10 → A1 → Giám đốc Dự án) được **tổng hợp tự động từ dữ liệu gốc**; người làm chỉ rà soát và phê duyệt, không soạn từ đầu. | Báo cáo tháng sinh ra từ cùng dữ liệu với dashboard (0 lệch số — BRS AC-04) |
| PF-09.2 | **Must** | Hệ thống | Báo cáo cho bên cho vay theo NSRP-0120 §6 (báo cáo sự cố tạm thời 5 ngày; báo cáo tiến độ 60 ngày — VERIFIED) được sinh từ hồ sơ sự cố, có nhắc hạn tự động. | Không trễ hạn báo cáo bên cho vay vì quên |
| PF-09.3 | **Should** | Hệ thống | Báo cáo tuân thủ tháng của nhà thầu phụ (theo mẫu NSRP-0250 §5.9: nhân lực, đào tạo, kiểm tra, khắc phục, thiết bị, sự cố, KPI dẫn đầu + tụt hậu, bảo hiểm) do EPC nộp qua Portal và được đối chiếu tự động với dữ liệu gốc. | Lệch giữa báo cáo EPC và dữ liệu gốc được báo trước khi A10 phê duyệt báo cáo |
| PF-09.4 | **Should** | A1, A2, A6 | Báo cáo soát xét quản lý (NSRP-0004 §13, hằng năm) và báo cáo đánh giá 6 tháng (NSRP-0210 §5.2, NSRP-0001 §12.1) có dữ liệu tổng hợp sẵn từ hệ thống. | Không phải gom dữ liệu tay cho soát xét quản lý |

### 3.10. PF-10 — AI Assistant (trích dẫn, phân quyền, giới hạn thẩm quyền)

| ID | Ưu tiên | Actor | Mô tả | Tiêu chí chấp nhận |
|---|---|---|---|---|
| PF-10.1 | **Must** | Mọi vai trò | AI Assistant trả lời câu hỏi về nhà thầu / quy trình bằng cách **trích đúng nguồn** (quy trình + mục, hoặc Requirement Register + mã yêu cầu, hoặc dữ liệu vận hành + mã bản ghi). Câu trả lời không có nguồn trích thì phải ghi rõ "chưa kiểm chứng được". | Kiểm thử: 10 câu hỏi mẫu → 100% câu trả lời có trích nguồn đúng; 0 câu bịa nội dung ngoài nguồn |
| PF-10.2 | **Must** | Hệ thống | AI **tuân thủ phân quyền** (PF-02): chỉ trả lời từ dữ liệu mà người hỏi được phép thấy. EPC hỏi về đánh giá nội bộ của chủ đầu tư → từ chối (không tiết lộ). | Kiểm thử: EPC không lấy được thông tin nội bộ qua AI |
| PF-10.3 | **Must** | Hệ thống | AI **không có thẩm quyền quyết định**: không phê duyệt, không cho phép làm việc, không đóng NCR, không dừng việc, không quyết ngoại lệ, không xếp hạng nhà thầu. Mọi câu trả lời liên quan quyết định đều phải kết bằng "quyết định thuộc về [vai trò] theo [nguồn]". | 0 quyết định nào được AI đưa ra thay người |
| PF-10.4 | **Should** | Hệ thống | AI gợi ý (không quyết): "nhà thầu X còn thiếu 2 mục Stage-Gate", "NCR Y sắp quá hạn", "kiểm soát trọng yếu Z chưa kiểm chứng 30 ngày" — dựa trên dữ liệu thật trong hệ thống. | Gợi ý luôn kèm mã bản ghi để kiểm chứng lại |
| PF-10.5 | **Could** | Hệ thống | AI tóm tắt hồ sơ 360° của một nhà thầu (từ dữ liệu hệ thống) để A1/A2 chuẩn bị họp với lãnh đạo EPC — có trích nguồn từng ý. | Tóm tắt không chứa ý nào không có nguồn |
| PF-10.6 | **Must** | Hệ thống | **AI không được nhận dữ liệu cá nhân nhạy cảm (Q-KT6 đã chốt, file 05 RC-15):** AI Assistant không được nhận `Worker.national_id_hmac`, ngày sinh hay số giấy tờ — kể cả qua RAG hay prompt; câu hỏi về một lao động cụ thể chỉ trả lời bằng mã Worker và trạng thái hồ sơ. Log và AuditTrailEntry cũng không chứa số giấy tờ gốc, HMAC hay ngày sinh đầy đủ. | Kiểm thử: hỏi AI về một lao động cụ thể → chỉ nhận mã Worker + trạng thái hồ sơ; 0 số giấy tờ/HMAC/ngày sinh trong prompt, log hay câu trả lời |

**Căn cứ:** app hiện có chatbot AI Gemini đã live (kiểm tra live 10/12/2026); AI Assistant của công cụ này kế thừa nguyên tắc trích dẫn + phân quyền đó, mở rộng sang dữ liệu nhà thầu (GĐ0 §6.1 điểm 3).

### 3.11. PF-11 — Tách môi trường demo công khai vs vận hành nội bộ

| ID | Ưu tiên | Actor | Mô tả | Tiêu chí chấp nhận |
|---|---|---|---|---|
| PF-11.1 | **Must** | Hệ thống | **Tách biệt hoàn toàn** hai môi trường **(Q4 đã chốt — DESIGN ACCEPTED)**: (a) demo công khai (nếu có) — chỉ dùng dữ liệu GIẢ ĐỊNH, ghi rõ "DỮ LIỆU DEMO — GIẢ ĐỊNH, không phải dữ liệu thật"; (b) vận hành nội bộ — dữ liệu thật, có đăng nhập và phân quyền (PF-02). Không có đường dữ liệu nào từ vận hành sang demo và ngược lại. Database động ngay từ MVP (Vercel + PostgreSQL, ưu tiên Supabase). | Kiểm thử: dữ liệu thật không xuất hiện trong môi trường demo; dữ liệu demo không lọt vào báo cáo vận hành |
| PF-11.2 | **Must** | Hệ thống | Môi trường vận hành nội bộ không truy cập được từ internet công khai nếu chưa có đăng nhập; mọi truy cập đều ghi log. | Không có truy cập ẩn danh vào dữ liệu vận hành |
| PF-11.3 | **Should** | Hệ thống | Môi trường demo dùng cùng giao diện với vận hành (để anh duyệt thiết kế) nhưng có watermark "DEMO" trên mọi màn hình và mọi báo cáo xuất ra. | Không thể nhầm báo cáo demo thành báo cáo thật |

---

---

## 4. YÊU CẦU CHỨC NĂNG THEO PHÂN HỆ

### 4.1. Phân hệ 1 — Executive Contractor Command Center

| ID | Ưu tiên | Actor | Mô tả | Tiêu chí chấp nhận |
|---|---|---|---|---|
| FR-1.1 | **Must** | A1, A2 | Dashboard điều hành ngày: tổng số **hợp đồng theo trạng thái vòng đời G0–G7** (`Contract.lifecycle_state` — file 06 §2; không còn vòng đời cấp pháp nhân); số Stage-Gate G3 đang chờ; số NCR Major đang mở/quá hạn; số sự cố chưa đóng theo cấp; số kiểm soát trọng yếu mất hiệu lực (6 trạng thái, file 09 §3.5); **scorecard 4 đầu ra** (Performance Rating / Critical Control Status / Operating Eligibility / Contractual Status — file 09 §3.3). | Số liệu trên dashboard bằng đúng số liệu trong các phân hệ nguồn (0 lệch) |
| FR-1.2 | **Must** | A1, A2 | Danh sách quyết định đang chờ mình (phê duyệt ngoại lệ, quyết Do Not Use, quyết đóng NCR major, quyết MoC lớn) — mỗi mục có hạn xử lý và liên kết tới hồ sơ gốc. | Không quyết định chờ nào bị chìm (mọi quyết định chờ đều có hạn + nhắc) |
| FR-1.3 | **Must** | A1, A2 | Cảnh báo đỏ tổng hợp theo BRS §7.5: màn hình hiển thị đỏ khi có kiểm soát trọng yếu mất hiệu lực hoặc NCR major quá hạn, dù KPI tụt hậu vẫn xanh. | Kiểm thử: tạo 1 kiểm soát mất hiệu lực khi TRIR = 0 → dashboard vẫn đỏ |
| FR-1.4 | **Should** | A1, A2 | So sánh theo thời gian: TRIR/LTIR, số NCR, số sự cố, % verification hoàn thành — theo tuần/tháng/quý, so với kỳ trước và so với `NGƯỠNG_TRIR_MỤC_TIÊU` [0,18 — PROPOSED]. | Biểu đồ có đủ 3 nhóm KPI (tụt hậu / dẫn đầu / kiểm soát trọng yếu — BRS §7.5) |
| FR-1.5 | **Should** | A1 | Xem workload Ban (PF-06): ai đang quá tải, ai vắng, ai backup, lịch trực tuần này (người trực ca đêm/cuối tuần). | A1 thấy được nguy cơ quá tải trước khi nó xảy ra |
| FR-1.6 | **Should** | Giám đốc Dự án/BQLDA | Màn hình xem tổng hợp (chỉ đọc): trạng thái nhà thầu, KPI tháng, sự cố nghiêm trọng, quyết định cần cấp dự án. Không thấy chi tiết nội bộ (đánh giá, kỷ luật cá nhân). | Đúng phạm vi xem của lãnh đạo dự án |
| FR-1.7 | **Could** | A2 | Lịch ngày: họp SIMOPS, họp HSSE tuần, kiểm tra chuyên đề, audit, diễn tập — gộp từ các phân hệ vào một lịch. | Một lịch duy nhất, không phải xem 3 lịch rời rạc |

### 4.2. Phân hệ 2 — Contractor Digital Passport 360°

| ID | Ưu tiên | Actor | Mô tả | Tiêu chí chấp nhận |
|---|---|---|---|---|
| FR-2.1 | **Must** | A6, A10 | Tạo/sửa hồ sơ nhà thầu: tên, loại (EPC / nhà thầu phụ / nhà cung cấp dịch vụ), gói thầu, phạm vi, **Mode theo từng hợp đồng (Q1 đã chốt — nhiều Mode theo địa điểm/phạm vi trong cùng một hợp đồng, `ContractMode` — file 05 RC-24)**, người liên hệ, nhân sự HSE chủ chốt, trạng thái vòng đời **theo từng hợp đồng** (`Contract.lifecycle_state` G0–G7). Mọi trường bắt buộc đều có kiểm tra đầy đủ trước khi lưu. | Không tạo được hồ sơ thiếu trường bắt buộc (gói thầu, phạm vi, Mode, người liên hệ) |
| FR-2.2 | **Must** | A6, EPC | Cây thầu phụ nhiều tầng: EPC khai báo nhà thầu phụ + phạm vi từng tầng (BRS §7.2, G9); mỗi nhà thầu phụ có hồ sơ 360° riêng, liên kết tới EPC của mình; chủ đầu tư có quyền từ chối nhà thầu phụ vì lý do HSE (ghi lý do + người quyết). | Cây thầu phụ hiển thị đủ tầng; nhà thầu phụ không hồ sơ riêng thì báo "chưa quản lý được" |
| FR-2.3 | **Must** | A6, A2, A1 | Hồ sơ 360° hiển thị toàn bộ lịch sử một nhà thầu: tiền kiểm (PH3), huy động (PH4), NCR/sự cố (PH8), audit (PH7), thẻ điểm (PH11), MoC/rút quân/đóng hợp đồng (PH12) — theo dòng thời gian, có liên kết tới từng bản ghi gốc. | Mở hồ sơ một nhà thầu thấy được toàn bộ lịch sử, không phải mở 6 phân hệ |
| FR-2.4 | **Must** | Hệ thống | Cảnh báo hết hạn hồ sơ: bảo hiểm, chứng chỉ năng lực, giấy phép — nhắc trước hạn theo tham số, quá hạn thì báo đỏ và ghi vào trạng thái readiness (PH4). | 100% giấy tờ hết hạn đều được báo trước hạn |
| FR-2.5 | **Should** | A6 | Tìm kiếm/lọc nhà thầu theo: gói thầu, khu vực, Mode, trạng thái vòng đời, xếp hạng, nhà thầu phụ của EPC nào. | Tìm được nhà thầu trong ≤30 giây với bộ lọc bất kỳ |
| FR-2.6 | **Should** | EPC | EPC cập nhật hồ sơ của mình qua Portal (PF-03): người liên hệ, nhân sự HSE chủ chốt, bảo hiểm; mọi thay đổi nhân sự chủ chốt đã phê duyệt phải qua MoC (PH12), không tự đổi. | Thay đổi nhân sự chủ chốt chưa qua MoC thì hệ thống báo lệch (BRS §7.7) |
| FR-2.7 | **Could** | A10 | Xuất hồ sơ 360° của một nhà thầu thành báo cáo (PDF) để họp với lãnh đạo EPC hoặc để lưu hồ sơ đóng hợp đồng. | Báo cáo xuất ra có đủ lịch sử + nguồn trích từng mục |

### 4.3. Phân hệ 3 — Prequalification, Tender Assessment & Contractual Obligations

| ID | Ưu tiên | Actor | Mô tả | Tiêu chí chấp nhận |
|---|---|---|---|---|
| FR-3.1 | **Must** | A6 | Quản lý bộ tiêu chí tiền kiểm + thang điểm + ngưỡng — **Q2 ĐÃ CHỐT: 5 thành phần (Capability Assessment / Performance Rating / Critical Control Status / Operating Eligibility / Contractual Status); không loại trừ tự động, không khóa hạng; trọng số 30/25/15/15/15 là DEMO PARAMETER; band điểm minh bạch** — tất cả là tham số có trạng thái phê duyệt trong Requirement Register (BRS §7.9). Tiêu chí bắt buộc/điều kiện loại trừ vẫn PENDING PROJECT APPROVAL; thang 423-01 vẫn CHƯA đối chiếu bản chính thức. | Không chấm điểm được bằng bộ tiêu chí chưa phê duyệt; không loại trừ tự động bằng điểm số |
| FR-3.2 | **Must** | A6 | Bảng câu hỏi năng lực theo 10 yếu tố IOGP 510 (dự thảo theo mẫu 423-01 — nguồn thứ cấp, CHƯA đối chiếu bản chính thức; xem BRS R-05): nhà thầu điền, A6 chấm điểm theo thang đã phê duyệt, hệ thống tính điểm tự động theo trọng số. | Điểm tính đúng công thức trọng số; điểm 0 ở bất kỳ mục nào cũng được ghi rõ; **Q2 đã chốt: không loại trừ tự động** — điểm 0 không tự động loại nhà thầu, quyết định loại thuộc về người có thẩm quyền |
| FR-3.3 | **Must** | A6, A1 | Trạng thái tiền kiểm: Đạt / Đạt có điều kiện (kèm HSE Improvement Plan + deadline + người theo dõi) / Không đạt; lý do chọn/loại được ghi lại đầy đủ; nhà thầu không đạt được **phản hồi** lý do và cần khắc phục gì (IOGP 423 Giai đoạn 2). | Mọi quyết định loại đều có lý do ghi lại; nhà thầu không đạt đều có phản hồi |
| FR-3.4 | **Must** | A6 | Audit năng lực HSE-MS (đối với nhà thầu chưa từng làm cho chủ đầu tư hoặc chưa được đánh giá đủ năng lực — IOGP 423 Giai đoạn 2): lập kế hoạch audit, ghi kết quả, liên kết với điểm tiền kiểm. | Nhà thầu chưa từng làm việc không vào được danh sách mời thầu nếu chưa hoàn thành đầy đủ đánh giá năng lực |
| FR-3.5 | **Must** | A6, A1 | Đánh giá hồ sơ dự thầu HSE: tiêu chí đánh giá thầu thiết lập **trước khi chọn**, có trọng số (HSE + chi phí + kỹ thuật + uy tín + tiến độ — IOGP 423 Giai đoạn 3); danh sách "capable / potentially capable" kèm biện pháp khắc phục/bù đắp đã xác định và đánh giá (học TotalEnergies); nhà thầu không đáp ứng tiêu chí HSE tối thiểu thì không được tiếp tục sang giai đoạn khác của thầu. | Tiêu chí đánh giá có ngày thiết lập trước ngày chọn; không sửa được tiêu chí sau khi đã chấm |
| FR-3.6 | **Must** | A6, A1 | HSE plan của nhà thầu (Mode 2) trở thành một phần của hợp đồng: hệ thống lưu HSE plan đã thống nhất + yêu cầu giao diện (bridging) kèm phiên bản, ngày phê duyệt, người phê duyệt; mọi thay đổi sau đó qua MoC (PH12). | HSE plan chưa thống nhất thì hợp đồng ở trạng thái "chưa đủ điều kiện HSE" |
| FR-3.7 | **Must** | A6 | Điều khoản hợp đồng HSE (theo dõi, không soạn thảo hợp đồng): phần dịch vụ nào không được thầu phụ; nghĩa vụ khai báo mọi nhà thầu phụ; quyền từ chối nhà thầu phụ vì lý do HSE; nghĩa vụ thông báo nhân sự mới (<6 tháng); quyền đình chỉ/chấm dứt hợp đồng; KPI an toàn/chất lượng trong hợp đồng cho hoạt động hậu quả cao (học BP/TotalEnergies — nguồn thứ cấp, cần đối chiếu trước khi viết thành điều khoản). | Mỗi hợp đồng đều có danh mục điều khoản HSE đã kiểm tra (có/không, ghi rõ điều khoản nào) |
| FR-3.8 | **Should** | A6 | Quản lý danh sách nhà thầu đủ điều kiện (pre-qualified list): nhà thầu hết hạn đánh giá năng lực thì báo và yêu cầu đánh giá lại trước lần thầu sau; cơ chế đình chỉ/rút khỏi danh sách đủ điều kiện khi vi phạm (học TotalEnergies). **Q-KT7 đã chốt: tiền kiểm hết hạn chặn thầu mới/huy động mới, yêu cầu đánh giá lại — KHÔNG tự đình chỉ thi công đang chạy** (tách Prequalification Status / Contract Lifecycle / Operating Eligibility). | Nhà thầu bị rút khỏi danh sách không vào được danh sách mời thầu mới |
| FR-3.9 | **Should** | Hệ thống | Ghi lại toàn bộ quá trình đánh giá (ai chấm, khi nào, điểm từng mục, lý do) để phục vụ kiểm tra sau này và phản hồi cho nhà thầu. | Hồ sơ đánh giá đầy đủ, không sửa được sau khi đã quyết |

### 4.4. Phân hệ 4 — Contractor Mobilization & Readiness Stage-Gate

| ID | Ưu tiên | Actor | Mô tả | Tiêu chí chấp nhận |
|---|---|---|---|---|
| FR-4.1 | **Must** | Hệ thống | Checklist huy động tự động theo từng nhà thầu: HSSE Plan đã phê duyệt (30 ngày sau trao thầu — 0250 §8.7); sơ đồ tổ chức HSSE đã phê duyệt (§8.1); SWMS đã phê duyệt (≥7 ngày — §8.3); JSA đã rà soát (0100 §7); bảo hiểm (§5.8); nhân sự HSE chủ chốt đã xác minh (1:50/ca — §5.6); induction + thẻ ID (§8.2, 0210 §2); thiết bị đã đăng ký (§13); lịch nhân lực ≥2 tháng (§6); bridging document (G3); pre-mobilisation audit + readiness review (IOGP 423 §4.2, §4.6). Mỗi mục có trạng thái (đủ/thiếu/quá hạn), bằng chứng, người xác nhận, thời gian. | Checklist hiển thị đúng trạng thái từng mục theo dữ liệu thật; mục nào thiếu thì ghi rõ thiếu cái gì |
| FR-4.2 | **Must** | Hệ thống | **Khóa cứng:** nhà thầu thiếu bất kỳ mục bắt buộc nào thì hệ thống **không cho bấm "cho phép làm việc"**; chỉ mở khóa khi (a) đủ điều kiện, hoặc (b) có ngoại lệ bằng văn bản của A1 (kèm lý do, thời hạn khắc phục, người theo dõi — BRS BR-04). | Kiểm thử BRS AC-02: 100% trường hợp thiếu điều kiện bị chặn; 0 ngoại lệ miệng |
| FR-4.3 | **Must** | A2, A1 | Quyết định cho phép làm việc — **`GATE_APPROVER` = P-A sửa đổi (Q3 đã chốt):** A2 quyết thông thường; A1 quyết khi có điều kiện (chỉ mục không trọng yếu, khắc phục được sau). Backend kiểm tra actor khớp `GATE_APPROVER` trước khi cho chuyển trạng thái (file 07 §0.4.2). Quyết định ghi: người quyết, thời gian, điều kiện kèm theo, hạn khắc phục, giá trị tham số đang áp dụng. | Mọi quyết định cho phép làm việc đều có người quyết + thời gian; API từ chối khi actor không khớp tham số |
| FR-4.4 | **Must** | A2, A4, A9 | Luồng phê duyệt SWMS: EPC nộp → rà soát → phê duyệt — **`SWMS_APPROVER` = `EPC_Mode2` (Q11 đã chốt):** ở Mode 2 EPC phê duyệt SWMS của mình; CĐT kiểm tra tuân thủ hợp đồng + tính đầy đủ của kiểm soát trọng yếu; công việc đặc biệt có thể yêu cầu Owner hold point / HSE concurrence. Hệ thống ghi rõ đầu mối phê duyệt đang áp dụng + giá trị tham số. | Không phê duyệt SWMS nào mà không ghi rõ đầu mối phê duyệt; API từ chối khi actor phê duyệt không khớp tham số |
| FR-4.5 | **Must** | Hệ thống | Nhắc hạn tự động cho checklist huy động: HSSE Plan sắp tới hạn 30 ngày; SWMS nộp muộn hơn 7 ngày trước làm việc thì báo đỏ; thẻ ID chưa nộp đủ 7 ngày trước thì báo. | 100% mục checklist có hạn đều được nhắc trước hạn |
| FR-4.6 | **Should** | A9 | Theo dõi nhân sự mới <6 tháng (G10): danh sách nhân sự mới của từng nhà thầu + kế hoạch hỗ trợ HSE (induction, kèm cặp, giám sát) + trạng thái hoàn thành. | Nhân sự mới chưa có kế hoạch hỗ trợ thì báo trong checklist huy động |
| FR-4.7 | **Should** | A6 | Biên bản pre-mobilisation audit và readiness review được lưu kèm checklist, có kết quả (đạt/không đạt/cần khắc phục) và hành động khắc phục kèm hạn. | Audit phát hiện vấn đề nghiêm trọng → hệ thống đề xuất: khắc phục / từ chối cho phép tiếp tục / chấm dứt hợp đồng (IOGP 423 Giai đoạn 5) |
| FR-4.8 | **Could** | A2 | Checklist huy động theo đợt (không chỉ theo nhà thầu): mỗi đợt huy động lớn (ví dụ: 500 lao động mới) có checklist riêng, vì readiness phải đánh giá lại theo từng đợt, không phải một lần cho cả hợp đồng. | Đợt huy động mới tự sinh checklist mới từ mẫu |

### 4.5. Phân hệ 5 — Control of Work, PTW, SIMOPS & Interface Management

| ID | Ưu tiên | Actor | Mô tả | Tiêu chí chấp nhận |
|---|---|---|---|---|
| FR-5.1 | **Must** | A4 | Theo dõi giấy phép làm việc (chỉ theo dõi/kiểm chứng — **không cấp PTW thay EPC**, BRS X1): giấy phép đang mở / đã đóng / quá hạn / vi phạm / thời gian chờ cấp; mỗi giấy phép có: loại công việc nguy hiểm (trên cao, không gian hạn chế, hàn cắt, nâng hạ, điện, X-quang, phun hạt, mặt nước — NSRP-0250 §17; NSRP-0001 §9), khu vực, nhà thầu, người được ủy quyền, giới hạn khu vực/thiết bị, yêu cầu LOTO. | Dashboard PTW hiển thị đúng trạng thái từng giấy phép theo dữ liệu EPC nhập |
| FR-5.2 | **Must** | A4 | Chỉ số hiệu quả hệ thống cấp phép (v4-review nhóm 3.7 — PROPOSED): % giấy phép quá hạn; số vi phạm PTW; thời gian chờ cấp phép trung bình; % giấy phép có JSA/SWMS kèm theo. **Mức hoàn thiện tối đa khi chưa có 0200V:** chỉ theo dõi chỉ số, chưa kiểm chứng chi tiết từng bước cấp phép (BRS §9.2). **Q5 đã chốt: 0200V thuộc P0 — xây trước khi nghiệp vụ PTW đi vào vận hành.** | Chỉ số tính đúng từ dữ liệu giấy phép; ghi rõ "chưa có 0200V — chỉ số tổng hợp, chưa kiểm chứng chi tiết" |
| FR-5.3 | **Must** | A4, A2 | Họp SIMOPS hằng ngày: lịch công việc trong ngày theo khu vực; phát hiện xung đột (2 việc trọng yếu cùng giờ, cùng khu vực, thiếu người chứng kiến); đề xuất dời việc; biên bản họp + quyết định dời việc (ai quyết, lý do). **Quy tắc:** việc trọng yếu không có người chứng kiến của chủ đầu tư thì dời lịch, không làm "mù" (org-12 §3.3). | Mọi xung đột SIMOPS đều có quyết định (làm/dời) ghi lại |
| FR-5.4 | **Must** | A4 | Sổ đăng ký giao diện (interface register — G8): xung đột khu vực, cô lập năng lượng, bàn giao khu vực, ranh giới trách nhiệm giữa các nhà thầu; mỗi mục có bên chịu trách nhiệm, trạng thái, hạn xử lý. | Mọi giao diện giữa hai nhà thầu trở lên đều có mục trong register |
| FR-5.5 | **Must** | A4, B1/B2/B3 | Bàn giao khu vực / bàn giao hệ thống (custody transfer — NSRP-0001 §11.2): phạm vi trên P&ID, khu vực đánh dấu biển/rào chắn, chỉ người có thẻ "COMMISSIONING" được vào; biên bản bàn giao có chữ ký các bên. | Không bàn giao nào thiếu biên bản; người không có thẻ không được ghi là "được vào" |
| FR-5.6 | **Should** | A4 | Kiểm chứng hệ thống PTW theo mẫu: lấy mẫu giấy phép, chứng chỉ cô lập, bàn giao khu vực (v4-review §2.3: A4 kiểm chứng 5 giờ/tuần lấy mẫu); kết quả kiểm chứng ghi vào hồ sơ (đạt/không phù hợp + bằng chứng). | Kiểm chứng theo mẫu có kế hoạch tuần, không làm ngẫu hứng |
| FR-5.7 | **Should** | A2 | Giấy phép rủi ro cao (cẩu, không gian hạn chế, thử áp, đóng điện) được trình A2 rà soát trước khi làm việc (v4-review §2.2: A2 rà soát 5 × 0,4 giờ/tuần). | Giấy phép rủi ro cao không có rà soát A2 thì báo |
| FR-5.8 | **Could** | A4 | Lịch công việc rủi ro cao 7 ngày tới (từ lịch thi công EPC) để chuẩn bị người chứng kiến trước, không bị động khi việc tới. | A4 thấy trước nhu cầu chứng kiến 7 ngày |

### 4.6. Phân hệ 6 — Critical Risk & Critical Control Verification

| ID | Ưu tiên | Actor | Mô tả | Tiêu chí chấp nhận |
|---|---|---|---|---|
| FR-6.1 | **Must** | A3, A6 | Danh mục rủi ro trọng yếu + kiểm soát trọng yếu: mỗi rủi ro (BOG, rollover, RPT, lạnh sâu; làm việc trên cao, nâng hạ, không gian hạn chế, điện, đào sâu, công việc nóng) có danh sách kiểm soát trọng yếu; mỗi biện pháp có: mô tả, người chịu trách nhiệm, cách kiểm chứng, tần suất kiểm chứng, bằng chứng yêu cầu. | Mọi rủi ro trọng yếu đều có ít nhất một kiểm soát trọng yếu được ghi |
| FR-6.2 | **Must** | Hệ thống | Trạng thái hiệu lực từng biện pháp theo **6 trạng thái (Q-KT5 đã chốt, file 09 §3.5: Chưa xác minh / Có hiệu lực / Suy giảm / Mất hiệu lực / Chờ xác minh lại / Hết hiệu lực)** + ngày kiểm chứng gần nhất + ngày kiểm chứng tiếp theo; mất hiệu lực → cảnh báo ngay cho A3 + trưởng khu liên quan + A2 (BRS §7.4) và đánh giá lại Operating Eligibility (file 09 §3.3); `Suy giảm` KHÔNG phải ngoại lệ cho điều kiện an toàn bắt buộc. | Kiểm thử: 1 biện pháp mất hiệu lực → cảnh báo tới đúng 3 người trong ngày |
| FR-6.3 | **Must** | B1, B2, B3 | Kiểm chứng hiện trường bằng mobile/offline (PF-08): chọn biện pháp → kiểm tra → ghi đạt/không đạt + ảnh bằng chứng; kết quả cập nhật trạng thái hiệu lực ngay. | Kiểm chứng không có bằng chứng ảnh thì hệ thống nhắc bổ sung |
| FR-6.4 | **Should** | A3 | Theo dõi close-out khuyến nghị HAZOP/QRA/SIL: từng khuyến nghị có trạng thái, người chịu trách nhiệm, hạn, bằng chứng đóng; khuyến nghị quá hạn thì báo. | Không khuyến nghị HAZOP nào quá hạn mà không ai biết |
| FR-6.5 | **Should** | A3 | PSSR từng gói (GĐ3): checklist PSSR, kết quả từng gói, hành động trước khởi động; PSSR chưa đạt thì hệ thống báo và liên kết với Stage-Gate; **X2 đã chốt: chặn cứng PSSR — không nút override cho tồn tại trọng yếu** (không cho khởi động khi PSSR chưa đạt). | Mọi gói PSSR đều có hồ sơ đầy đủ trước khởi động |
| FR-6.6 | **Should** | A9, A6 | Bộ quy tắc sinh mạng tối thiểu (Life-Saving Rules — G11, chờ Q7): nếu Q7 duyệt, hệ thống quản lý danh mục 10–12 quy tắc, tài liệu huấn luyện, trạng thái huấn luyện từng nhà thầu, vi phạm quy tắc (liên kết tới NCR/kỷ luật PH8). **Cho tới khi Q7 chốt, phân hệ này chỉ giữ khung danh mục ở trạng thái PROPOSED, không dùng làm căn cứ kỷ luật.** | Không xử lý kỷ luật nào viện dẫn quy tắc chưa phê duyệt |
| FR-6.7 | **Could** | A3 | Theo dõi rủi ro LNG đặc thù (BOG, rollover, RPT, lạnh sâu) theo đợt thi công/chạy thử, liên kết với MoC (PH12) khi có thay đổi thiết kế/vận hành. | Thay đổi liên quan rủi ro LNG tự sinh đề xuất MoC |

### 4.7. Phân hệ 7 — Verification, Monitoring, Inspection & Audit

| ID | Ưu tiên | Actor | Mô tả | Tiêu chí chấp nhận |
|---|---|---|---|---|
| FR-7.1 | **Must** | Hệ thống | Phân biệt rõ ba lớp trong mọi màn hình và báo cáo: **Verification** (EPC tự xác minh — do EPC nhập kế hoạch + kết quả), **Monitoring** (chủ đầu tư kiểm tra theo mẫu — do B1/B2/B3/A4 nhập), **Audit** (độc lập — do A6/tư vấn nhập). Không lớp nào được ghi đè lên lớp khác; không được ghi monitoring của chủ đầu tư thành verification của EPC. | Kiểm thử: mỗi bản ghi kiểm tra đều ghi rõ lớp của nó; báo cáo tách 3 lớp |
| FR-7.2 | **Must** | EPC, A6 | Kế hoạch xác minh của EPC (verification plan — IOGP 423 §6.2): tần suất kiểm tra theo rủi ro, tên/chức danh người kiểm tra, hướng dẫn xử lý không phù hợp; EPC nộp kế hoạch, A6 rà soát, hệ thống theo dõi % hoàn thành theo kế hoạch. | % verification hoàn thành tính đúng = số lần đã làm / số lần theo kế hoạch |
| FR-7.3 | **Must** | A6, B1/B2/B3 | Kế hoạch monitoring của chủ đầu tư: lịch tuần tra hằng ngày + kiểm tra theo mẫu dựa trên rủi ro + kiểm tra chuyên đề (giàn giáo LNG-0400, rào chắn LNG-0405, dụng cụ LNG-0410, thiết bị LNG-0425, bình khí LNG-0550, vật liệu nguy hiểm LNG-0450) + kiểm tra đột xuất ca đêm/cuối tuần 2–3 lần/tuần (khi có việc rủi ro cao ban đêm — ASSUMPTION, dau-viec nhóm 4). Hệ thống **gợi ý dồn lịch về khu có việc trọng yếu** (BRS G-T5). | Lịch monitoring tuần được sinh từ lịch công việc rủi ro cao, không dàn đều |
| FR-7.4 | **Must** | B1, B2, B3, A4 | Nhật ký tuần tra/kiểm tra bằng mobile/offline (PF-08): checklist, ảnh, vị trí, thời gian, phát hiện (liên kết tới NCR PH8 nếu có). | Mọi lần tuần tra đều có nhật ký; phát hiện đều có ảnh hoặc ghi rõ "không có phát hiện" |
| FR-7.5 | **Must** | A6 | Quản lý audit: audit EPC (tần suất là tham số chờ Q6 — **không** ghi "IOGP 423 yêu cầu audit mỗi tháng/quý", vì IOGP 423 không quy định tần suất bằng số — VERIFIED); audit độc lập hằng năm (thuê ngoài); soát xét HSE nhà thầu nửa năm một lần (NSRP-0001 §12.1); soát xét quản lý hằng năm (NSRP-0004 §13); cross-audit chống tự audit (A6 không tự audit quy trình do chính mình xây — v4-review §2.4: A3 audit quy trình PTW, A6 audit quy trình giám sát hiện trường; audit độc lập hằng năm bao phủ toàn bộ HSE-MS kể cả quy trình do A6 xây). **Mức hoàn thiện tối đa khi chưa có 0002V:** 0002V thuộc P0 (Q5 đã chốt) — xây trước khi nghiệp vụ audit đi vào vận hành; tần suất audit theo rủi ro (Q6 đã chốt), không quy định cứng bằng số. | Mọi audit đều có: kế hoạch, người thực hiện, finding, hạn đóng, người theo dõi |
| FR-7.6 | **Must** | Hệ thống | KPI quá trình bảo đảm (G12 — PROPOSED, học IOGP 423 §6.2): % verification checks hoàn thành theo kế hoạch xác minh; % monitoring mẫu đã thực hiện theo kế hoạch; % audit finding đã đóng đúng hạn; % START thực hiện đúng hạn; số suýt xảy ra được báo cáo (càng báo nhiều càng tốt — PROPOSED). Ngưỡng từng KPI là tham số chờ Q6. | Dashboard hiển thị đủ KPI dẫn đầu, tách riêng KPI tụt hậu (BRS §7.5) |
| FR-7.7 | **Should** | A6 | Score Card kiểm tra (NSRP-0001 §12.1): mẫu Score Card (chờ Q6), điểm theo khu vực/nhà thầu, xu hướng theo thời gian. | Score Card của cùng một khu vực so sánh được theo thời gian |
| FR-7.8 | **Should** | A6 | Theo dõi 25 hạng mục hồ sơ (NSRP-0001 §12.8: đào tạo, kiểm tra, thiết bị, audit, nhật ký, họp, sự cố, PTW, method statement, vệ sinh/chất thải, ID, giấy phép lao động/vận hành, vật liệu nguy hiểm, sơ cứu, y tế, báo cáo tháng, tuần tra, kiểm soát cổng, an ninh, khiếu nại, chất thải, chữa cháy, xe) — trạng thái đầy đủ/thiếu của từng hạng mục theo nhà thầu. | Mọi hạng mục thiếu đều có người chịu trách nhiệm + hạn bổ sung |
| FR-7.9 | **Could** | A6 | Kiểm tra sức khỏe hệ thống nửa năm một lần bởi ISOS hoặc người được chỉ định (NSRP-0001 §12.7) — theo dõi lịch và kết quả. | Lịch kiểm tra sức khỏe hệ thống không bị quên |

### 4.8. Phân hệ 8 — Incident, NCR, CAPA & Stop Work Management

| ID | Ưu tiên | Actor | Mô tả | Tiêu chí chấp nhận |
|---|---|---|---|---|
| FR-8.1 | **Must** | EPC, B1/B2/B3 | Báo cáo sự cố/suýt xảy ra: EPC báo cáo ngay cho nhà thầu chính; mẫu Thông báo Ban đầu trong vòng **4 giờ** (sự cố lớn/tiềm năng cao — NSRP-0120 §6, VERIFIED); báo cáo tạm thời **5 ngày**; báo cáo cuối cùng **20 ngày**; hành động khắc phục bắt đầu + báo cáo tiến độ **60 ngày** (qua IPMT cho Ban HSE chủ đầu tư — NSRP-0120 §5.2–§6). Hệ thống nhắc hạn + leo thang tự động theo từng mốc (PF-05.2). **Q12 đã chốt: thông báo ngay; 4h thông báo ban đầu bằng văn bản cho sự cố lớn/tiềm năng cao (DEMO PARAMETER); 24h báo cáo sơ bộ nếu quy trình dự án yêu cầu; 5d/20d/60d theo NSRP-0120 (TO BE CONFIRMED trước vận hành).** | Kiểm thử: tạo sự cố lớn → hệ thống nhắc mốc 4h, 5 ngày, 20 ngày, 60 ngày đúng hạn; quá hạn tự leo thang |
| FR-8.2 | **Must** | A2, A6 | Điều tra sự cố: phân cấp 3 cấp (v4-review §3.3); nhóm điều tra có ít nhất một thành viên được đào tạo về phân tích nguyên nhân gốc rễ (NSRP-0120 §6); **RCA bắt buộc cho sự cố lớn**; điều tra viên độc lập (thuê ngoài) cho cấp 3; giữ nguyên hiện trường cho tới khi Chủ đầu tư, nhà thầu và/hoặc Công an hoàn thành điều tra (NSRP-0120 §6). | Sự cố lớn không có RCA thì không đóng được hồ sơ |
| FR-8.3 | **Must** | Hệ thống | Sổ đăng ký NCR hệ thống (G5 — quy trình NCR/CAPA thuộc P0, Q5 đã chốt thứ tự): mỗi NCR có mã, mô tả, phân cấp Major/Minor/Observation (thiết kế theo Q6, rà soát theo rủi ro), nhà thầu liên quan, người chịu trách nhiệm, hạn đóng, trạng thái, bằng chứng đóng. **Đóng NCR theo `NCR_CLOSER` = `A6_thuong_A1_Major` (Q3 đã chốt):** A6 đóng NCR thông thường sau xác minh độc lập; NCR Major: A6 rà soát + chuyên gia/trưởng khu vực xác minh, A1 hoặc người được ủy quyền phê duyệt đóng; backend kiểm tra actor trước khi cho đóng (file 07 §0.4.2). | Mọi NCR đều có hạn + người chịu trách nhiệm; NCR Major quá hạn báo A6 → A1 |
| FR-8.4 | **Must** | A6, A10 | Theo dõi hành động khắc phục (CAPA): mọi hành động từ điều tra sự cố / audit / NCR đều vào một sổ theo dõi chung; mỗi hành động có người chịu trách nhiệm, hạn, trạng thái, bằng chứng đóng; **mỗi nhà thầu phụ chịu trách nhiệm hoàn thành mọi hành động** từ điều tra/rà soát sự cố (NSRP-0120 §6); chủ đầu tư giám sát và kiểm tra việc tuân thủ. | Không hành động khắc phục nào "mồ côi" (không người chịu trách nhiệm, không hạn) |
| FR-8.5 | **Must** | Hệ thống | **Tách bốn loại hồ sơ** (BRS §7.6): NCR hệ thống / vi phạm hành vi cá nhân / sự cố / chế tài hợp đồng — mỗi loại có luồng, người quyết, thời hạn riêng; một sự kiện có thể sinh nhiều loại hồ sơ và các hồ sơ đó được **liên kết** với nhau; không dùng một loại để thay thế loại khác. | Kiểm thử: tạo sự cố do tháo rào chắn → hệ thống cho phép tạo cả 3 hồ sơ (sự cố + NCR hệ thống + vi phạm cá nhân) liên kết nhau, không gộp thành một |
| FR-8.6 | **Must** | A2, B1/B2/B3 | Cơ sở dữ liệu kỷ luật (NSRP-0230 — VERIFIED): thang 4 bậc (cảnh cáo miệng + đào tạo lại → cảnh cáo văn bản → cảnh cáo văn bản cuối cùng → sa thải/loại khỏi dự án); quy tắc 3 lần (cùng một lỗi 3 lần = sa thải; lỗi giao thông xử lý riêng theo §8); 23 lỗi nghiêm trọng = sa thải ngay (Phụ lục 1); thang giao thông riêng (§8). Phòng Hành chính nhà thầu duy trì cơ sở dữ liệu kỷ luật; hệ thống đếm số lần vi phạm theo từng người và báo khi chạm ngưỡng 3 lần. | Vi phạm lần 3 cùng lỗi tự báo "đủ điều kiện sa thải theo quy tắc 3 lần" (quyết định sa thải vẫn thuộc về người có thẩm quyền theo 0230 §6) |
| FR-8.7 | **Must** | A1, A2, B1/B2/B3 | Quản lý dừng việc (Stop Work): ai cũng có quyền dừng việc khi không an toàn; đường dừng việc phía chủ đầu tư: hiện trường → trưởng khu → A2 → A1, **không qua EPC** (v4-review §3.3); sổ dừng việc ghi: ai dừng, lý do, thời gian, công việc bị dừng, điều kiện cho làm lại, ai quyết cho làm lại, thời gian cho làm lại; **không phát sinh chi phí thêm cho nhà thầu chính từ việc dừng việc** (NSRP-0250 §5.4 — VERIFIED). | Mọi lần dừng việc đều có hồ sơ đầy đủ; không có việc nào được làm lại mà không có quyết định cho làm lại |
| FR-8.8 | **Should** | A6 | Phân tích xu hướng sự cố/NCR hằng tháng (nộp qua IPMT — NSRP-0120 §5.3): loại sự cố, khu vực, nhà thầu, nguyên nhân gốc rễ lặp lại; chương trình khuyến khích báo cáo suýt xảy ra (NSRP-0120 §6 mục 15) — số suýt xảy ra được báo cáo là chỉ số dẫn đầu (càng nhiều càng tốt). | Báo cáo xu hướng tháng có đủ: số lượng, loại, khu vực, nguyên nhân lặp lại |
| FR-8.9 | **Should** | A10 | Báo cáo cho bên cho vay (NSRP-0120 §6): báo cáo tạm thời 5 ngày + báo cáo tiến độ 60 ngày — sinh từ hồ sơ sự cố (PF-09.2). | Báo cáo bên cho vay đúng hạn 100% |
| FR-8.10 | **Could** | A2 | Họp Ủy ban HSSE định kỳ + kiểm tra thực địa trước mỗi cuộc họp (dau-viec 6.3): biên bản họp, hành động sau họp, theo dõi đóng. | Hành động sau họp Ủy ban đều có người chịu trách nhiệm + hạn |

### 4.9. Phân hệ 9 — Training, Competency, Manpower & Equipment

| ID | Ưu tiên | Actor | Mô tả | Tiêu chí chấp nhận |
|---|---|---|---|---|
| FR-9.1 | **Must** | A9 | Ma trận đào tạo 59 quy trình (NSRP-0210 §6.1): ai (theo vai trò) phải học quy trình nào; trạng thái hoàn thành từng người; **tự cập nhật từ dữ liệu huy động** (khi nhân sự mới được thêm vào hệ thống, ma trận tự sinh yêu cầu đào tạo của người đó) — không nhập tay từng người. | Thêm 1 nhân sự mới → ma trận tự sinh đủ yêu cầu đào tạo của người đó trong ngày |
| FR-9.2 | **Must** | A9, EPC | Induction bắt buộc (NSRP-0210 §2, NSRP-0004 §9): mọi nhân sự (chủ đầu tư/nhà thầu/nhà thầu phụ) phải qua induction trước khi làm việc; **không induction = không thẻ ID = không vào công trường**; an ninh chỉ cấp thẻ cho nhân sự đã vượt qua induction (NSRP-0210 §5.1). Hệ thống chặn cấp thẻ ID khi chưa induction. | Kiểm thử: nhân sự chưa induction không cấp được thẻ ID trong hệ thống |
| FR-9.3 | **Must** | A9 | Kiểm chứng năng lực/chứng chỉ: chứng chỉ theo NSRP-0250 Phụ lục 2 (HSSE Manager 10 năm, Supervisor/Officer/Trainer/PTW Coordinator 5 năm, signaller/rigger/fire watcher 2 năm + chứng chỉ bên thứ ba — VERIFIED); 11 vai trò cần thẻ ủy quyền (NSRP-0250 §8.8); huấn luyện NĐ 44/2016 (Nhóm 2 ≥48 giờ, chứng chỉ 2 năm; Nhóm 5 tổng ≥56 giờ — VERIFIED). Cảnh báo chứng chỉ sắp hết hạn; quá hạn thì báo và ghi vào readiness (PH4). | 100% chứng chỉ hết hạn đều được báo trước hạn; người hết hạn chứng chỉ không được phân công vào vai trò yêu cầu chứng chỉ đó |
| FR-9.4 | **Must** | A9 | Đào tạo nhắc lại (refresher) + đào tạo lại cho người vi phạm nghiêm trọng/lặp lại (theo chỉ đạo của HSSE Manager — NSRP-0004 §9); mọi khóa đào tạo có bài kiểm tra viết cuối khóa (NSRP-0210 §6); hồ sơ đào tạo lưu tại Phòng HSSE trong suốt thời gian thi công. | Người vi phạm nghiêm trọng chưa đào tạo lại thì trạng thái đào tạo báo đỏ |
| FR-9.5 | **Should** | A9 | Audit chất lượng giảng dạy: A9 duyệt nội dung đào tạo EPC + audit chất lượng giảng viên (v4-review §2.5: 3 lần/tuần × 1 giờ); kết quả audit ghi vào hồ sơ EPC (PH11). | Giảng viên EPC không đạt audit thì báo và yêu cầu khắc phục |
| FR-9.6 | **Should** | A9, A8 | Tỉ lệ sơ cứu 1:50 (NSRP-0250 §5.6, §10 — VERIFIED): sơ cứu viên có chứng chỉ / 50 công nhân; mục tiêu 1/10 người được đào tạo sơ cứu cơ bản (khóa 1 ngày); hệ thống tính tỉ lệ thực tế theo từng nhà thầu/khu vực và báo khi dưới tỉ lệ. | Tỉ lệ sơ cứu thực tế hiển thị theo từng nhà thầu, cập nhật theo huy động |
| FR-9.7 | **Should** | A9 | Lịch huy động nhân lực ≥2 tháng (NSRP-0250 §6 — VERIFIED): EPC nộp lịch hằng tháng; hệ thống đối chiếu lịch với ma trận đào tạo và báo trước nếu đợt huy động sắp tới vượt năng lực đào tạo (ngưỡng kích hoạt v4-review §10.2: ma trận hoàn thành <95% tại mốc huy động → giữ quân số ở cổng). | Đợt huy động có ma trận <95% thì Stage-Gate báo đỏ |
| FR-9.8 | **Should** | A9, EPC | Sổ đăng ký thiết bị (NSRP-0250 §13): đăng ký thiết bị khi huy động; gắn thẻ kiểm tra dụng cụ cầm tay hằng quý; hồ sơ kiểm tra/bảo trì nộp cho nhà thầu chính; thiết bị chưa đăng ký hoặc quá hạn kiểm tra thì báo và không được dùng; **X3 đã chốt: chặn cứng thiết bị — không cho giám sát tự override kiểm định bắt buộc**. | Thiết bị quá hạn kiểm tra hiển thị đỏ trong sổ đăng ký |
| FR-9.9 | **Could** | A9 | Trung tâm đào tạo + đào tạo hội nhập tập trung (NSRP-0960 §6.2): lịch đào tạo tập trung, danh sách lớp, kết quả kiểm tra. | Lịch đào tạo tập trung đồng bộ với lịch huy động |
| FR-9.10 | **Should** | A8 | **Emergency Readiness Workspace (ERW — quyết định (a) đã chốt, phương án (2); file 08 màn hình 15):** không gian riêng cho A8 xem tổng hợp sẵn sàng ứng cứu — **view chỉ-đọc dùng chung dữ liệu, không nhân bản dữ liệu**. 6 trường còn thiếu ở tầng dữ liệu phải bổ sung: hồ sơ diễn tập, phiên bản ERP (NSRP-0130), điểm tập kết, danh sách đội ứng cứu/chữa cháy, liên hệ cơ quan/y tế, ngưỡng sẵn sàng. **Ngưỡng sẵn sàng chưa có quyết định owner — điểm mở.** | ERW hiển thị đúng dữ liệu từ các phân hệ nguồn (0 nhân bản); 6 trường thiếu đều có trạng thái bổ sung ghi rõ |

### 4.10. Phân hệ 10 — Document Control, Legal & Compliance

| ID | Ưu tiên | Actor | Mô tả | Tiêu chí chấp nhận |
|---|---|---|---|---|
| FR-10.1 | **Must** | A10 | Master Document Register (MDR): mọi tài liệu HSE (quy trình, HSE plan, SWMS, bridging document, giấy phép, báo cáo) có mã, phiên bản, người phê duyệt, ngày phê duyệt, ngày hết hiệu lực, trạng thái; **định tuyến + phê duyệt tự động** (PF-05): tài liệu đi đúng người phê duyệt theo vai trò + phạm vi hợp đồng, nhắc khi chờ lâu (BRS G-T4). | Tài liệu chờ phê duyệt quá hạn (tham số) thì tự leo thang |
| FR-10.2 | **Must** | A6 | Danh mục pháp lý + đánh giá tuân thủ: danh mục văn bản pháp luật áp dụng (NĐ 39/2016, NĐ 44/2016, NĐ 207/2026 Điều 16, Luật ATVSLĐ 2015, NĐ 105/2025, QCVN 18:2021/BXD); đánh giá tuân thủ định kỳ; mỗi văn bản có trạng thái hiệu lực và người theo dõi. | Văn bản hết hiệu lực hoặc bị thay thế thì báo (ví dụ: TT 37/2005 đã thay thế — BRS M3) |
| FR-10.3 | **Must** | A6 | Nhật ký viện dẫn pháp luật cần cập nhật (BRS M3–M6): TT 37/2005 trong 0210; Bộ luật Lao động 2012 trong 0990; IFC PS 2006 trong 0980; TTLT 12/2012 trong 0120 — mỗi mục có trạng thái TO BE CONFIRMED và người chịu trách nhiệm đối chiếu. | Không viện dẫn nào ở trạng thái TO BE CONFIRMED mà được dùng làm căn cứ chặn/phạt |
| FR-10.4 | **Should** | A7 | Tuân thủ ĐTM / Giấy phép môi trường: điều kiện giấy phép, báo cáo tuân thủ định kỳ, nhắc hạn báo cáo; kết quả quan trắc (không khí LNG-0903, ồn LNG-0905, đất/nước ngầm LNG-0910, nước mặt LNG-0912, chất thải LNG-0920) do EPC thực hiện, A7 kiểm chứng. | Điều kiện giấy phép nào chưa tuân thủ thì báo đỏ |
| FR-10.5 | **Should** | SEC | Quản trị an ninh (v4-review §4): hợp đồng bảo vệ, tiêu chuẩn an ninh, kiểm soát ra vào (hệ thống thẻ), đánh giá rủi ro an ninh, điều tra sự cố an ninh, kiểm tra hiệu quả lực lượng bảo vệ, phối hợp công an địa phương; an ninh cảng / giao diện ISPS — **X4: giữ sẵn cấu trúc an ninh cảng + tích hợp ISPS; xác nhận phạm vi với cảng vụ trước khi phê duyệt yêu cầu vận hành (PENDING PROJECT APPROVAL)** (BRS M9). | Mọi sự cố an ninh đều có hồ sơ điều tra; kiểm soát ra vào có log |
| FR-10.6 | **Should** | HR, A1 | Mảng cộng đồng/lao động (HR giữ A — v4-review §6): khiếu nại cộng đồng (NSRP-0973), tác động xã hội (NSRP-0951), lao động địa phương (NSRP-0960), bồi thường (NSRP-0972), mua sắm địa phương (NSRP-0975), gắn kết bên liên quan (NSRP-0980), nhân sự/kỷ luật/khiếu nại người lao động (NSRP-0990, 0990-2/3/4, 0991), phát hiện tình cờ (NSRP-0501). Ban HSE chỉ xem/giám sát (C), không làm thay HR. | Việc HR không rơi vào dashboard của Ban HSE như việc của Ban |
| FR-10.7 | **Could** | A7 | Quản lý hệ thực vật/động vật (NSRP-0930, 0935) + khảo sát môi trường nền (NSRP-0940) theo mùa/đợt. | Lịch khảo sát theo mùa được nhắc trước |

### 4.11. Phân hệ 11 — Contractor Performance Scorecard

| ID | Ưu tiên | Actor | Mô tả | Tiêu chí chấp nhận |
|---|---|---|---|---|
| FR-11.1 | **Must** | A6 | Thẻ điểm **theo từng hợp đồng trước, rồi tổng hợp cấp pháp nhân** (file 09 §3.8) — **4 đầu ra riêng biệt (Q2 đã chốt, file 09 §3.3):** Performance Rating (5 nhóm band điểm, trọng số 30/25/15/15/15 là DEMO PARAMETER) / Critical Control Status (6 trạng thái CC) / Operating Eligibility / Contractual Status; TRIR/LTIR hiển thị riêng cùng mẫu số giờ, không chấm vào hạng. **Ba loại đánh giá không cộng gộp** (BRS §7.1); **KPI cao không bù kiểm soát trọng yếu mất hiệu lực** (BRS §7.5); **không khóa hạng G-1/G-2/G-3 (đã xóa ở V1.1)**. | Thẻ điểm hiển thị đủ 4 đầu ra tách riêng; không có điểm tổng duy nhất che lỗi |
| FR-11.2 | **Must** | A6, A1 | Xếp hạng năng lực nâng/hạ theo hiệu quả thực tế (IOGP 423 Giai đoạn 8): **Performance Rating theo Q2 đã chốt (5 nhóm band điểm, trọng số demo 30/25/15/15/15)**; mọi thay đổi xếp hạng đều ghi lý do + người quyết + thời gian; nhà thầu được thông báo rằng hiệu quả tổng thể và hồ sơ HSE của họ sẽ được tính tới khi xét cho công việc tương lai. **Hạng điểm không quyết cho làm việc/dừng việc hay Do Not Use** — các quyết định đó đọc Operating Eligibility / Contractual Status. | Không thay đổi xếp hạng nào mà không có lý do ghi lại |
| FR-11.3 | **Must** | A1 | Cơ chế Do Not Use + ngoại lệ có kiểm soát (học BP CMON — nguồn thứ cấp, chỉ cấp địa phương; **Q3 đã chốt**): nhà thầu ở trạng thái Do Not Use không vào được danh sách mời thầu mới; Do Not Use và ngoại lệ do **cấp có thẩm quyền hợp đồng / GĐDA quyết** bằng văn bản (sau khi tham vấn hợp đồng + pháp lý; A6 đánh giá, A1 cho ý kiến HSE), có lý do, có thời hạn, có điều kiện khắc phục. | Kiểm thử BRS AC-06: 0 nhà thầu Do Not Use lọt vào danh sách mời thầu không có ngoại lệ |
| FR-11.4 | **Should** | A6 | So sánh giữa các nhà thầu (cùng gói thầu tương tự): thẻ điểm đặt cạnh nhau để A1 thấy nhà thầu nào tốt/tệ hơn trong cùng điều kiện — phục vụ quyết định thầu sau. | So sánh chỉ dùng dữ liệu cùng kỳ, cùng loại gói thầu |
| FR-11.5 | **Should** | A6 | Hồ sơ hiệu quả lưu trữ cho lần thầu sau (IOGP 423 Giai đoạn 8): mọi dữ liệu đóng hợp đồng (audit của chủ đầu tư, sự cố, thẻ điểm, xếp hạng cuối) được lưu và truy cập được khi xét thầu sau. | Hồ sơ nhà thầu đã đóng hợp đồng truy cập được đầy đủ từ PH3 khi xét thầu mới |
| FR-11.6 | **Could** | A1 | Báo cáo hiệu quả nhà thầu định kỳ (tháng/quý) gửi lãnh đạo EPC tương ứng — đối thoại cấp cao (Safety Contract Owner — học TotalEnergies; PROPOSED). | Báo cáo gửi đúng lãnh đạo EPC, không gửi cho cấp giám sát hiện trường |

### 4.12. Phân hệ 12 — Contractor MoC, Demobilization & Close-out

| ID | Ưu tiên | Actor | Mô tả | Tiêu chí chấp nhận |
|---|---|---|---|---|
| FR-12.1 | **Must** | EPC, A3, A6 | Quản lý thay đổi (MoC) cho nhà thầu (G6): đề xuất thay đổi (phạm vi, nhân sự chủ chốt, thiết bị, tiêu chí đã thống nhất, HSE plan, bridging document) → đánh giá rủi ro → phê duyệt/từ chối → cập nhật tài liệu liên quan → truyền thông tới các bên liên quan. Mọi thay đổi điều kiện đã phê duyệt đều phải qua MoC (BRS P9). **Ngưỡng MoC vượt thẩm quyền A1 thì GĐDA đồng phê duyệt (`MOC_GDDA_THRESHOLD`) vẫn PROPOSED, chưa có giá trị owner — điểm mở.** | Không thay đổi điều kiện đã phê duyệt nào mà không có hồ sơ MoC |
| FR-12.2 | **Must** | Hệ thống | Phát hiện lệch tự động (BRS §7.7): dữ liệu thực tế (nhân sự HSE chủ chốt thực tế, thiết bị thực tế, phạm vi thực tế) lệch khỏi điều kiện đã phê duyệt thì hệ thống báo và yêu cầu MoC hoặc khắc phục. | Lệch nhân sự chủ chốt chưa qua MoC thì báo trong ngày |
| FR-12.3 | **Must** | A2, A1 | Checklist rút quân (G7 — PROPOSED, chưa có trong 59 tài liệu): hồ sơ HSE đã bàn giao; nhà tạm đã tháo dỡ bằng chi phí nhà thầu (NSRP-0250 §5.7); cán bộ HSE đã tham vấn nhà thầu chính trước khi giải thể (NSRP-0250 §5.6); ứng cứu còn nguyên vẹn tới khi công việc liên quan hoàn thành (IOGP 423 Giai đoạn 7); đánh giá lại mối nguy/rủi ro của rút quân. **Không suy giảm mức quản lý rủi ro trong rút quân.** | Nhà thầu chưa hoàn thành checklist rút quân thì không đóng được hợp đồng trong hệ thống |
| FR-12.4 | **Must** | A6, A1 | Đánh giá cuối hợp đồng chung (IOGP 423 Giai đoạn 8): họp đánh giá chung (joint evaluation) hiệu quả HSE của cả chủ đầu tư và nhà thầu; phân tích chất lượng HSE plan và mức độ phù hợp với hiệu quả tổng thể; báo cáo hiệu quả HSE + bài học kinh nghiệm; xếp hạng cuối + hồ sơ hiệu quả lưu trữ (liên kết PH11). Hành động khắc phục phải đóng trước khi được đấu thầu tiếp. | 100% nhà thầu đóng hợp đồng có báo cáo đánh giá cuối (BRS AC-06) |
| FR-12.5 | **Should** | A10, A3 | Bàn giao hồ sơ HSE as-built: HAZOP close-out, hồ sơ đào tạo, hồ sơ kiểm tra/thiết bị, bài học kinh nghiệm (dau-viec 12.4) cho đội vận hành; danh mục bàn giao có trạng thái đầy đủ/thiếu. | Hồ sơ bàn giao thiếu mục nào thì ghi rõ thiếu cái gì, ai chịu trách nhiệm bổ sung |
| FR-12.6 | **Should** | A3 | PSSR và MoC kỹ thuật trong GĐ3 liên kết: thay đổi trong giai đoạn chạy thử phải qua MoC trước khi PSSR lại. | Không PSSR nào được ghi "đạt" khi còn MoC chưa đóng liên quan |

---

## 5. YÊU CẦU PHI CHỨC NĂNG (NFR)

| ID | Ưu tiên | Mô tả | Tiêu chí chấp nhận |
|---|---|---|---|
| NFR-01 | **Must** | **Hiệu năng:** dashboard điều hành (PH1) tải trong thời gian chấp nhận được với dữ liệu GIẢ ĐỊNH 45 nhà thầu / 3.000 lao động; danh sách (nhà thầu, NCR, sự cố) có phân trang và lọc, không tải toàn bộ một lần. | `NGƯỠNG_THỜI_GIAN_TẢI_DASHBOARD` [mặc định đề xuất: ≤3 giây với dữ liệu mock test — PROPOSED, chờ phê duyệt]; đo bằng kiểm thử hiệu năng với dữ liệu GIẢ ĐỊNH |
| NFR-02 | **Must** | **Bảo mật:** đăng nhập bắt buộc cho môi trường vận hành (PF-11.2); mật khẩu/khóa truy cập không lưu trong code hay file tĩnh; phân quyền PF-02 được kiểm tra ở tầng dữ liệu, không chỉ ở giao diện (không thể lấy dữ liệu EPC khác bằng cách gọi trực tiếp). | Kiểm thử xâm nhập cơ bản: không truy cập được dữ liệu ngoài phạm vi bằng đường vòng |
| NFR-03 | **Must** | **Offline:** ghi nhận hiện trường làm việc được khi mất mạng và đồng bộ không mất/không trùng (PF-08.2, BRS AC-12). | Kiểm thử BRS AC-12 |
| NFR-04 | **Must** | **Audit trail:** mọi hành động đều ghi log không sửa/xóa được (PF-07.1, BRS AC-11). | Kiểm thử BRS AC-11 |
| NFR-05 | **Must** | **Song ngữ Việt–Anh** cho các trường dữ liệu chính — **Q8 ĐÃ CHỐT: i18n ngay từ MVP; tiếng Việt mặc định; chuyển VI/EN toàn giao diện vận hành chính; không hiển thị song ngữ mọi nút/bảng**; nội dung quy trình giữ tiếng Việt như 59 tài liệu hiện tại. Chuyển ngôn ngữ không làm mất dữ liệu. | Kiểm thử chuyển ngôn ngữ trên 5 màn hình chính: dữ liệu không đổi, nhãn đổi đúng |
| NFR-06 | **Should** | **Khả dụng:** giao diện dùng được trên màn hình máy tính văn phòng + iPad hiện trường (cảm ứng, chữ đủ lớn, thao tác một tay được khi đeo găng tay mỏng — PROPOSED, cần kiểm thử thực tế tại hiện trường). | Kiểm thử với người dùng thật tại hiện trường (B1/B2/B3) trước khi nghiệm thu |
| NFR-07 | **Should** | **Sao lưu/khôi phục — Q-KT1 đã chốt:** mục tiêu demo RPO ≤24h / RTO ≤4h / khả dụng 99% (DEMO PARAMETER); SLA nghiêm ngặt hơn cho vận hành thật vẫn phải đánh giá riêng (PENDING PROJECT APPROVAL). Dữ liệu vận hành được sao lưu định kỳ; có phương án khôi phục khi mất dữ liệu. | Kiểm thử khôi phục từ bản sao lưu: dữ liệu đầy đủ, không mất bản ghi đã đóng |
| NFR-08 | **Should** | **Tương thích trình duyệt:** dùng được trên trình duyệt hiện đại (Chrome/Edge/Safari) không cần cài thêm phần mềm. | Kiểm thử trên 3 trình duyệt chính |
| NFR-09 | **Could** | **Khả năng mở rộng:** thêm nhà thầu/khu vực/gói thầu mới không cần sửa code; thêm tiêu chí tiền kiểm mới chỉ cần cấu hình trong Requirement Register. | Thêm 1 gói thầu mới chỉ bằng cấu hình, không sửa code |

---

## 6. TÍCH HỢP VỚI APP HIỆN CÓ (thanghse.vercel.app — CHỈ ĐỌC / LIÊN KẾT, KHÔNG SỬA NỘI DUNG HIỆN CÓ)

App hiện tại: site tĩnh (59 quy trình, 65 tài liệu đào tạo, sơ đồ tổ chức V4-A, chatbot AI Gemini đã live). Nguyên tắc BRS P5: **không phá cấu trúc/nội dung/chức năng hiện có**.

| ID | Ưu tiên | Actor | Mô tả | Tiêu chí chấp nhận |
|---|---|---|---|---|
| INT-01 | **Must** | Hệ thống | Liên kết từ công cụ tới đúng quy trình/mục trong 59 tài liệu: mỗi yêu cầu trong Requirement Register (BRS §7.9) liên kết tới quy trình + mục gốc (ví dụ: yêu cầu HSSE Plan 30 ngày → NSRP-0250 §8.7); bấm vào liên kết mở đúng mục của quy trình hiện có (chỉ đọc). | 100% yêu cầu VERIFIED trong Register đều có liên kết tới quy trình gốc |
| INT-02 | **Must** | Hệ thống | Liên kết tới sơ đồ tổ chức V4-A: mỗi vai trò trong phân quyền (PF-02) liên kết tới vị trí tương ứng trên sơ đồ tổ chức; khi sơ đồ tổ chức đổi (theo quyết định anh duyệt), phân quyền phải được rà soát lại. | Vai trò nào trong hệ thống cũng truy được tới vị trí trên sơ đồ |
| INT-03 | **Must** | Hệ thống | Liên kết tới tài liệu đào tạo: ma trận đào tạo (PH9) liên kết tới từng tài liệu trong 65 tài liệu đào tạo; trạng thái hoàn thành đào tạo hiển thị cùng với tài liệu gốc (chỉ đọc). | Mở ma trận đào tạo thấy được tài liệu gốc của từng yêu cầu |
| INT-04 | **Must** | Hệ thống | Chatbot AI Gemini hiện có được mở rộng dữ liệu trả lời sang dữ liệu nhà thầu (PF-10) — **không sửa** hành vi trả lời về 59 quy trình hiện tại; AI chỉ trả lời từ dữ liệu mà người hỏi được phép thấy (PF-10.2). | Kiểm thử hồi quy chatbot: câu hỏi cũ về quy trình trả lời như trước; câu hỏi mới về nhà thầu có trích nguồn |
| INT-05 | **Should** | Hệ thống | Mục mới "Quản lý nhà thầu" đặt ngang hàng với 59 quy trình / Sơ đồ tổ chức / Đào tạo trong thanh điều hướng chính (GĐ0 §6.1) — **thêm mục mới, không sửa mục cũ**. | Điều hướng cũ không đổi; mục mới xuất hiện đúng vị trí đã duyệt |
| INT-06 | **Should** | Hệ thống | Khi 59 quy trình được soát xét/cập nhật (qua quy trình soát xét tài liệu hiện có), Requirement Register tự báo các yêu cầu liên quan cần rà soát lại (vì nguồn của chúng đã đổi phiên bản). | Đổi phiên bản quy trình → các yêu cầu trích từ quy trình đó báo "cần rà soát" |

---

## 7. TRACEABILITY — FR → BR (BRS §7) VÀ FR → KHOẢNG TRỐNG (G1–G12)

| BRS §7 / Khoảng trống | FR bao phủ |
|---|---|
| BR-01 (ba loại đánh giá không trộn) | FR-3.2–3.5 (capability), FR-4.1–4.3 (readiness), FR-11.1–11.2 (performance); FR-2.3 (hiển thị riêng trong hồ sơ 360°) |
| BR-02 (nhiều tầng) | FR-2.2, FR-3.7 |
| BR-03/BR-04 (Stage-Gate + ngoại lệ) | FR-4.1–4.3; PF-05.1 |
| BR-05 (hiệu lực kiểm soát trọng yếu) | FR-6.1–6.3 |
| BR-06 (KPI không bù) | FR-1.3, FR-11.1; PF-05.4 |
| BR-07 (tách NCR/vi phạm/sự cố/chế tài) | FR-8.3–8.7 |
| BR-08 (cảnh báo + MoC) | PF-05.2–05.3; FR-12.1–12.2 |
| BR-09 (chống trùng lặp số liệu) | PF-01.3; FR-9.7, FR-10.1; PF-09.3 |
| BR-10/BR-11 (Requirement Register) | FR-10.1–10.3; PF-05.4; INT-01 |
| BR-12 (nhân sự mới) | FR-4.6, FR-9.1 |
| BR-13 (an ninh & cộng đồng theo RACI) | FR-10.5–10.6 |
| BR-14 (song ngữ) | PF-03.4; NFR-05 |
| BR-15 (demo vs vận hành) | PF-11.1–11.3 |
| G1/G2 (tiền kiểm, thang điểm) | FR-3.1–3.5 |
| G3 (bridging) | FR-3.6, FR-4.1 |
| G4 (đánh giá cuối, thẻ điểm, Do Not Use) | FR-11.1–11.5, FR-12.4 |
| G5 (NCR/CAPA) | FR-8.3–8.4 |
| G6 (MoC nhà thầu) | FR-12.1–12.2 |
| G7 (rút quân) | FR-12.3 |
| G8 (interface register) | FR-5.4 |
| G9 (khai báo thầu phụ) | FR-2.2, FR-3.7 |
| G10 (nhân sự mới) | FR-4.6 |
| G11 (Life-Saving Rules) | FR-6.6 (khung; Q7 đã chốt: bộ quy tắc cấp dự án) |
| ERW — Emergency Readiness Workspace (quyết định (a)) | FR-9.10 (view chỉ-đọc cho A8; 6 trường tầng dữ liệu còn thiếu) |
| G12 (KPI quá trình bảo đảm) | FR-7.6, FR-11.1 |

---

## 8. PHỤ THUỘC CỦA FRS VÀO QUYẾT ĐỊNH (đọc cùng BRS §10 — TẤT CẢ ĐÃ CHỐT Ở V1.1)

| Quyết định | Trạng thái V1.1 | FR áp dụng giá trị đã chốt |
|---|---|---|
| Q1 (Mode từng hợp đồng; đa Mode) | DESIGN ACCEPTED | FR-2.1 (Mode + ContractMode), FR-3.5–3.6, FR-4.1 (checklist theo Mode); PF-02.1 (phân quyền theo Mode) |
| Q2 (5 thành phần scorecard; trọng số demo) | DESIGN ACCEPTED + PENDING PROJECT APPROVAL (tiêu chí bắt buộc/đối chiếu 423-01) | FR-3.1–3.5, FR-11.1–11.3 |
| Q3 (RACI: GATE_APPROVER / NCR_CLOSER / Do Not Use) | DESIGN ACCEPTED | FR-4.3, FR-8.3, FR-11.3; PF-02.5, PF-05.1 |
| Q4 (database động — Vercel + PostgreSQL, ưu tiên Supabase; demo/ops tách riêng) | DESIGN ACCEPTED | PF-01.1–01.4; PF-11.1–11.3; toàn bộ FR cần dữ liệu động (FR-1.1, FR-4.2, PF-05.2) |
| Q5 (P0/P1) | DESIGN ACCEPTED + PENDING PROJECT APPROVAL (từng quy trình trước khi dùng) | FR-5.2 (0200V — P0), FR-7.5 (0002V — P0), FR-8.3 (NCR/CAPA), FR-3.6/FR-4.1 (bridging), FR-12.3–12.4 (rút quân/đánh giá cuối) |
| Q6 (rà soát theo rủi ro; TRIR tham chiếu) | DESIGN ACCEPTED + DEMO PARAMETER (90–95%; TRIR tham chiếu) | FR-7.5–7.7, FR-8.3, FR-11.1; PF-05.3–05.4 |
| Q7 (Life-Saving Rules cấp dự án) | DESIGN ACCEPTED | FR-6.6 |
| Q8 (i18n từ MVP; VI mặc định) | DESIGN ACCEPTED | PF-03.4; NFR-05 |
| Q9 (V4A baseline) | DESIGN ACCEPTED + PENDING PROJECT APPROVAL (SEC) | PF-02.1, FR-5.1–5.7 (A4 chuyên trách) |
| Q11 (SWMS_APPROVER = EPC_Mode2) | DESIGN ACCEPTED | FR-4.4 |
| Q12 (mốc sự cố phân tầng) | DESIGN ACCEPTED + DEMO PARAMETER (4h) + VERIFIED REQUIREMENT (0120) + PENDING PROJECT APPROVAL (xác nhận 0120) | FR-8.1; PF-05.2 |
| Q-KT1 (RPO/RTO demo; SLA thật chờ duyệt) | DEMO PARAMETER + PENDING PROJECT APPROVAL (SLA thật) | NFR-07 |
| Q-KT6 (HMAC; không lưu số gốc) | DESIGN ACCEPTED + PENDING PROJECT APPROVAL (chính sách dữ liệu) | PF-10.6 |
| X1 (tài khoản thầu phụ riêng) | DESIGN ACCEPTED | PF-02.2 |
| X2/X3 (chặn cứng PSSR/thiết bị, không override) | DESIGN ACCEPTED | FR-6.5 (PSSR), FR-9.8 (thiết bị) |
| (a) ERW riêng cho A8 | DESIGN ACCEPTED | FR-9.10 |

**Điểm mở thật còn lại trong FRS:** `MOC_GDDA_THRESHOLD` (FR-12.1 — PROPOSED, không nằm trong 32 quyết định owner); ngưỡng sẵn sàng ERW (FR-9.10 — chưa có quyết định owner); X4 (ISPS — PENDING PROJECT APPROVAL xác nhận phạm vi với cảng vụ) và X5 (diện đội chữa cháy — PENDING PROJECT APPROVAL) chạm tới FR-10.5/FR-9.6 khi xác nhận xong.

*Hết FRS. Tài liệu tiếp theo: `03-dau-viec-ma-tran-chuc-nang.md` (Danh mục đầu việc và ma trận chức năng).*

## Ghi chú phiên bản V1.1 — wave 2 (Worker G, 11/12/2026, hợp nhất theo OWNER DECISION V1.1)

- **Thẩm quyền đã chốt:** `GATE_APPROVER` = P-A sửa đổi (FR-4.3), `NCR_CLOSER` = `A6_thuong_A1_Major` (FR-8.3), `SWMS_APPROVER` = `EPC_Mode2` (FR-4.4), Do Not Use do cấp có thẩm quyền hợp đồng / GĐDA quyết (FR-11.3); **quy tắc phê duyệt kiểm soát ở backend** (§1 mục 5 mới; BRS P11).
- **Mô hình (Q1/Q2/Q-KT5/Q-KT7):** Mode riêng từng hợp đồng + đa Mode (FR-2.1); scorecard 4 đầu ra theo hợp đồng trước, tổng hợp cấp pháp nhân (FR-11.1–11.2); CC 6 trạng thái (FR-6.2); tiền kiểm hết hạn không đình chỉ thi công (FR-3.8).
- **Bảo mật (Q-KT6):** PF-10.6 mới — AI không được nhận `Worker.national_id_hmac`/ngày sinh/số giấy tờ; log không chứa số giấy tờ/HMAC/ngày sinh đầy đủ (file 05 RC-15).
- **Vận hành (Q4/Q5/Q6/Q8/Q12/Q14, Q-KT1, X1–X3, (a)):** DB động Vercel + PostgreSQL, ưu tiên Supabase; demo/ops tách riêng (PF-11.1); P0/P1 (FR-5.2/FR-7.5); i18n VI mặc định (PF-03.4/NFR-05); mốc sự cố theo Q12 (PF-05.2/FR-8.1); tài khoản thầu phụ riêng (PF-02.2); ERW cho A8 (FR-9.10 mới, 6 trường tầng dữ liệu còn thiếu).
- **§8 viết lại:** mọi quyết định đã chốt + trạng thái; điểm mở thật liệt kê rõ (MOC_GDDA_THRESHOLD, ngưỡng sẵn sàng ERW, X4/X5).
- Mọi giá trị trên lấy từ `owner-decision-v1.1-source.md` + `decision-register.md`; không bịa giá trị; không tuyên bố APPROVED/PRODUCTION READY.
