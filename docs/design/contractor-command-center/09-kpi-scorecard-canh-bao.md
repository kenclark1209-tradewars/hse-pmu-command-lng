# 09 — QUY TẮC TÍNH KPI, SCORECARD VÀ CẢNH BÁO
## Contractor Command Center — LNG Nghi Sơn (phía chủ đầu tư)

| | |
|---|---|
| **Trạng thái** | **THIẾT KẾ — CHƯA PHÊ DUYỆT.** Tài liệu thiết kế, không phải quy trình ban hành. |
| **Ngày** | 11/12/2026 |
| **Nhóm** | Quy tắc – Dữ liệu – Kiểm thử |
| **Phạm vi** | 12 phân hệ Contractor Command Center; mô hình IOGP 423 Mode 2 (chủ đầu tư assurance, EPC execution). |
| **Căn cứ** | `quan-ly-nha-thau-nghien-cuu.md` (§4 KPI từng giai đoạn, §5 khoảng trống, §6.3 dữ liệu từ 59 quy trình); `dau-viec-hse-thi-cong.md` (nhóm 12 dữ liệu/KPI/audit); `v4-review.md` (§2 workload, §7.2–7.3 stress test). |

## Quy ước phân loại (áp dụng cho toàn bộ file này)

| Nhãn | Nghĩa |
|---|---|
| **VERIFIED** | Đã đọc trực tiếp trong tài liệu gốc (59 quy trình) — trích đúng nguồn khi dùng. |
| **PROPOSED** | Đề xuất mới của thiết kế này, cần anh phê duyệt trước khi dùng chính thức. |
| **GIẢ ĐỊNH** | Số liệu giả lập để chạy thử thiết kế — không phải số liệu thật của dự án. |
| **TO BE CONFIRMED** | Chưa kiểm chứng được — cần đối chiếu văn bản gốc hoặc quyết định của anh. |

## Nguyên tắc nền (không thỏa hiệp)

1. **Không bù trừ (non-compensatory):** KPI cao **không được** bù trừ kiểm soát trọng yếu (CriticalControl) mất hiệu lực. Xem §3 — quy tắc chặn cứng.
2. **Tách 4 loại hồ sơ:** NCR hệ thống / vi phạm cá nhân (kỷ luật) / sự cố / quyết định chế tài là 4 thực thể khác nhau (`NCR`, `DisciplinaryAction`, `Incident`, quyết định chế tài trong `Scorecard`), không gộp chung một số đếm.
3. **Mọi ngưỡng là tham số:** không hard-code tỉ lệ/KPI/thời hạn chưa phê duyệt. Mọi ngưỡng trong file này có dạng `TÊN_THAM_SỐ [giá trị mặc định đề xuất — PROPOSED, chờ phê duyệt]`. Khi anh phê duyệt, chỉ đổi giá trị + trạng thái, không đổi công thức.
4. **Quy mô GIẢ ĐỊNH** dùng thống nhất trong toàn bộ dữ liệu mẫu: 45 nhà thầu, 3.000 lao động ở cao điểm, 5 khu vực, 12 nhân sự Ban HSSE (V4-A).

## Danh mục tham số ngưỡng (bảng tra cứu duy nhất)

Mọi KPI dưới đây tham chiếu bảng này. Thay đổi ngưỡng = thay đổi một dòng trong bảng, không sửa công thức.

| Mã tham số | Ý nghĩa | Giá trị mặc định đề xuất | Trạng thái |
|---|---|---|---|
| `NGUONG_TRIR_MUC_TIEU` | TRIR mục tiêu / 200.000 giờ | 0,18 | PROPOSED, chờ phê duyệt (NSRP-0001 §1.2 ghi mục tiêu này trong quy trình; chưa có benchmark ngành đối chiếu — xem nghiên cứu §5.3 M8) |
| `NGUONG_LTIR_MUC_TIEU` | LTIR mục tiêu / 200.000 giờ | 0,10 | PROPOSED, chờ phê duyệt |
| `NGUONG_VERIFICATION_PCT` | % verification hoàn thành theo kế hoạch — mức đạt | 90% | PROPOSED, chờ phê duyệt (IOGP 423 §6.2 yêu cầu đo tỉ lệ này nhưng không quy định ngưỡng số) |
| `NGUONG_MONITORING_PCT` | % monitoring mẫu đã thực hiện theo kế hoạch — mức đạt | 90% | PROPOSED, chờ phê duyệt |
| `NGUONG_START_PCT` | % START đúng hạn — mức đạt | 95% | PROPOSED, chờ phê duyệt |
| `NGUONG_JSA_CHAT_LUONG` | Điểm chất lượng JSA trung bình — mức đạt (thang 0–100) | 80 điểm | PROPOSED, chờ phê duyệt (NSRP-0250 §8.5 có chương trình đánh giá chất lượng JSA nhưng chưa có thang điểm cụ thể) |
| `NGUONG_NCR_DUNG_HAN_PCT` | % NCR đóng đúng hạn — mức đạt | 90% | PROPOSED, chờ phê duyệt |
| `NGUONG_AUDIT_DUNG_HAN_PCT` | % audit finding đóng đúng hạn — mức đạt | 90% | PROPOSED, chờ phê duyệt |
| `NGUONG_INDUCTION_PCT` | % nhân sự đã induction trước khi vào công trường — mức đạt | 100% | VERIFIED về yêu cầu (NSRP-0210 §2: không induction = không thẻ ID = không vào công trường); ngưỡng 100% là hệ quả trực tiếp của yêu cầu này |
| `NGUONG_CHUNG_CHI_PCT` | % chứng chỉ còn hiệu lực — mức đạt | 100% | PROPOSED, chờ phê duyệt (hệ quả của yêu cầu năng lực NSRP-0250 Phụ lục 2) |
| `NGUONG_NCR_MAJOR_QUA_HAN` | Số NCR Major quá hạn cho phép trước khi leo thang cấp A1 | 0 | PROPOSED, chờ phê duyệt |
| `NGUONG_PTW_QUA_HAN_PCT` | % PTW quá hạn trên tổng PTW đang mở — mức cảnh báo | 5% | PROPOSED, chờ phê duyệt |
| `CANH_BAO_HET_HAN_NGAY` | Số ngày trước hết hạn thì bắt đầu cảnh báo hồ sơ | 30 ngày (cảnh báo sớm), 7 ngày (cảnh báo gấp) | PROPOSED, chờ phê duyệt |
| `LEO_THANG_NCR_NGAY` | Số ngày quá hạn NCR thì leo thang một cấp | 7 ngày | PROPOSED, chờ phê duyệt |
| `LEO_THANG_PTW_GIO` | Số giờ PTW quá hạn thì leo thang | 24 giờ | PROPOSED, chờ phê duyệt |
| `DUNG_SAI_TRUNG_LAP_GIO` | Dung sai khi đối chiếu giờ làm việc EPC vs NTP (chênh lệch tuyệt đối) | 8 giờ/người/tuần | PROPOSED, chờ phê duyệt |
| `W_LAGGING` / `W_LEADING` / `W_ASSURANCE` / `W_COMPLIANCE` / `W_TRAINING` | Trọng số scorecard (xem §3.2) | 25 / 25 / 20 / 15 / 15 (tổng 100) | PROPOSED, chờ phê duyệt |
| `NGUONG_HANG_A` / `NGUONG_HANG_B` / `NGUONG_HANG_C` | Ngưỡng điểm hạng scorecard | A ≥ 90; B ≥ 75; C ≥ 60; D < 60 | PROPOSED, chờ phê duyệt |
| `NGUONG_DNU_TRIR` | TRIR lăn 12 tháng vượt ngưỡng này + có NCR Major quá hạn → xem xét Do Not Use | 0,50 | PROPOSED, chờ phê duyệt |

---

## 1. KPI TỤT HẬU (LAGGING) — đo kết quả

Nguồn chính: NSRP-0001 §12.2 (VERIFIED). Tất cả KPI tụt hậu tính **theo nhà thầu** và **toàn dự án** (gộp, sau khi đã khử trùng lặp theo §6).

### KPI-L1 — TRIR (Total Recordable Incident Rate)

| | |
|---|---|
| **Định nghĩa** | Tỉ lệ sự cố phải ghi nhận trên 200.000 giờ làm việc (chuẩn OSHA). |
| **Công thức** | `TRIR = (FAT + LTI + MTC + RWDC) × 200.000 / Tổng giờ làm việc` — đơn vị: ca / 200.000 giờ. |
| **Nguồn dữ liệu** | `Incident.type` ∈ {FAT, LTI, MTC, RWDC} (đếm ca, đã khử trùng lặp §6); `Contract.hoursWorked` (tổng giờ làm việc, đã khử trùng lặp). |
| **Tần suất tính** | Tháng (lăn 12 tháng) + lũy kế từ đầu dự án (YTD). Không tính TRIR theo tuần (mẫu quá nhỏ, biến động vô nghĩa). |
| **Ngưỡng** | `NGUONG_TRIR_MUC_TIEU` [0,18 — PROPOSED]. TRIR > ngưỡng → cờ đỏ cấp dự án + xem xét hạng scorecard (§3.4). |
| **Ghi chú** | Công thức VERIFIED (NSRP-0001 §12.2). Mốc 0,18 là mục tiêu dự án tự đặt trong quy trình, **không phải chuẩn ngành** — không trình bày như benchmark ngành. |

### KPI-L2 — LTIR (Lost Time Incident Rate)

| | |
|---|---|
| **Định nghĩa** | Tỉ lệ sự cố mất thời gian làm việc (tử vong + mất ngày công) trên 200.000 giờ. |
| **Công thức** | `LTIR = (FAT + LTI) × 200.000 / Tổng giờ làm việc` — đơn vị: ca / 200.000 giờ. |
| **Nguồn dữ liệu** | `Incident.type` ∈ {FAT, LTI}; `Contract.hoursWorked`. |
| **Tần suất tính** | Tháng (lăn 12 tháng) + YTD. |
| **Ngưỡng** | `NGUONG_LTIR_MUC_TIEU` [0,10 — PROPOSED]. |
| **Ghi chú** | Công thức VERIFIED (NSRP-0001 §12.2). |

### KPI-L3 — Tổng giờ làm việc (Total Hours Worked)

| | |
|---|---|
| **Định nghĩa** | Tổng giờ làm việc thực tế của toàn bộ lao động (EPC + NTP) trong kỳ, sau khi khử trùng lặp (§6). |
| **Công thức** | `Tổng giờ = Σ giờ làm việc từng Worker trong kỳ` (đơn vị: giờ). Nguồn phụ: bảng chấm công / báo cáo nhân lực hằng tuần của nhà thầu (NSRP-0250 §5.9). |
| **Nguồn dữ liệu** | `Worker.hoursWorked` (theo tuần), gộp theo `Contractor` → `Contract`. |
| **Tần suất tính** | Tuần (nhập) → tháng (chốt) → YTD (lũy kế). |
| **Ngưỡng** | Không có ngưỡng đạt/không đạt — đây là **mẫu số** của TRIR/LTIR. Cảnh báo khi: giờ báo cáo tăng/giảm đột biến > `DUNG_SAI_TRUNG_LAP_GIO` so với lịch nhân lực đã nộp (NSRP-0250 §6, lịch ≥2 tháng) → cờ kiểm tra trùng lặp (§6). |
| **Ghi chú** | Giờ làm việc là số liệu dễ bị trùng nhất giữa EPC và NTP — bắt buộc qua kiểm soát trùng lặp trước khi tính TRIR/LTIR. |

### KPI-L4 — Số ca sơ cứu (First Aid Cases)

| | |
|---|---|
| **Định nghĩa** | Số ca chỉ cần sơ cứu tại chỗ, không phải ghi nhận theo OSHA (không tính vào TRIR). |
| **Công thức** | `Số ca sơ cứu = COUNT(Incident.type = 'FirstAid')` trong kỳ (đơn vị: ca). |
| **Nguồn dữ liệu** | `Incident` (type = FirstAid), `Contractor`. |
| **Tần suất tính** | Tuần + tháng. |
| **Ngưỡng** | Không có ngưỡng cứng — dùng làm tín hiệu xu hướng. Cảnh báo khi: số ca sơ cứu tăng >50% so với trung bình 4 tuần trước **và** số suýt xảy ra báo cáo giảm (dấu hiệu báo cáo bị nén) → A6 điều tra. Ngưỡng 50% là tham số `NGUONG_SO_CUU_TANG_PCT` [50% — PROPOSED]. |

### KPI-L5 — Tai nạn giao thông (Road Traffic Incidents)

| | |
|---|---|
| **Định nghĩa** | Số vụ tai nạn / vi phạm giao thông liên quan dự án (nội bộ + vận chuyển biển/đường bộ). |
| **Công thức** | `Số vụ = COUNT(Incident.category = 'Traffic')` trong kỳ (đơn vị: vụ). Phân tách: nghiêm trọng (theo NSRP-0230 §8: quá tốc độ >10 km/h, vượt đèn đỏ…) vs nhẹ. |
| **Nguồn dữ liệu** | `Incident` (category = Traffic), `DisciplinaryAction` (vi phạm giao thông). |
| **Tần suất tính** | Tháng. |
| **Ngưỡng** | 0 vụ nghiêm trọng/tháng là mục tiêu (`NGUONG_TNGT_NGHIEM_TRONG` [0 — PROPOSED]). 1 vụ nghiêm trọng → điều tra + báo cáo A1 trong 24 giờ. |
| **Ghi chú** | Nguồn VERIFIED: NSRP-0001 §12.2 liệt kê tai nạn giao thông là KPI báo cáo; NSRP-0230 §8 có thang kỷ luật giao thông riêng. |

### KPI-L6 — Khiếu nại (Complaints)

| | |
|---|---|
| **Định nghĩa** | Số khiếu nại cộng đồng + khiếu nại người lao động đã tiếp nhận trong kỳ (NSRP-0973, NSRP-0990). |
| **Công thức** | `Số khiếu nại = COUNT(Complaint)` trong kỳ, phân loại: cộng đồng / lao động / môi trường (đơn vị: vụ). Kèm: % khiếu nại đã đóng trong kỳ = `Số khiếu nại đóng / Số khiếu nại tiếp nhận × 100%`. |
| **Nguồn dữ liệu** | Thực thể `Complaint` (đề xuất bổ sung vào danh mục thực thể — hiện chưa có trong danh sách chuẩn; ghi nhận là khoảng trống cần nhóm kiến trúc bổ sung, không tự ý đổi tên thực thể chuẩn). |
| **Tần suất tính** | Tháng. |
| **Ngưỡng** | `% khiếu nại đóng đúng hạn ≥ 90%` (`NGUONG_KHIEU_NAI_PCT` [90% — PROPOSED]). Khiếu nại cộng đồng chưa đóng >30 ngày → leo thang A1. |
| **Ghi chú** | NSRP-0001 §12.2 liệt kê khiếu nại là KPI báo cáo (VERIFIED về sự tồn tại của KPI; ngưỡng là PROPOSED). |

### KPI-L7 — Đào tạo (Training — chỉ số tụt hậu)

| | |
|---|---|
| **Định nghĩa** | Tình trạng đào tạo của lao động: số người quá hạn đào tạo nhắc lại, số khóa chưa hoàn thành. |
| **Công thức** | `Số người quá hạn đào tạo nhắc lại = COUNT(Worker mà TrainingRecord.nextDue < hôm nay VÀ status ≠ 'Hoàn thành')` (đơn vị: người). |
| **Nguồn dữ liệu** | `TrainingRecord`, `Worker`. |
| **Tần suất tính** | Tuần (danh sách quá hạn) + tháng (tổng hợp). |
| **Ngưỡng** | 0 người quá hạn được vào công trường (`NGUONG_DAO_TAO_QUA_HAN` [0 — PROPOSED, hệ quả của yêu cầu induction bắt buộc NSRP-0210 §2]). |
| **Ghi chú** | KPI này là cầu nối sang KPI dẫn đầu LĐ-9/LĐ-10 (§2). |

---

## 2. KPI DẪN ĐẦU (LEADING) — đo quá trình bảo đảm

Căn cứ: IOGP 423 §6.2 (VERIFIED — yêu cầu đo % verification hoàn thành theo kế hoạch; không quy định ngưỡng số) + nghiên cứu §6.2 M7. Các KPI này là **bằng chứng sớm** hệ thống của nhà thầu có đang vận hành hay không, trước khi tai nạn xảy ra.

### KPI-D1 — % verification hoàn thành theo kế hoạch

| | |
|---|---|
| **Định nghĩa** | Tỉ lệ các lần kiểm tra xác minh (do nhà thầu tự thực hiện theo Verification Plan trong HSE Plan) đã hoàn thành đúng kế hoạch trong kỳ. |
| **Công thức** | `% Verification = Số VerificationCheck đã hoàn thành / Số VerificationCheck theo kế hoạch trong kỳ × 100%` (đơn vị: %). |
| **Nguồn dữ liệu** | `VerificationCheck` (type = Verification, status, plannedDate, completedDate), `HSEPlan.verificationPlan`. |
| **Tần suất tính** | Tuần (theo dõi) + tháng (chốt). |
| **Ngưỡng** | `NGUONG_VERIFICATION_PCT` [90% — PROPOSED]. < 90% → cờ vàng; < 80% trong 2 tuần liên tiếp → cờ đỏ + A6 audit đột xuất. Ngưỡng 80% là tham số `NGUONG_VERIFICATION_DO` [80% — PROPOSED]. |
| **Ghi chú** | Đây là KPI bảo đảm quan trọng nhất theo IOGP 423 §6.2. **Không được** tính gộp monitoring của chủ đầu tư vào đây — verification là việc của nhà thầu. |

### KPI-D2 — % monitoring mẫu đã thực hiện

| | |
|---|---|
| **Định nghĩa** | Tỉ lệ các lần kiểm tra theo mẫu (do chủ đầu tư thực hiện theo Monitoring Plan, dựa trên rủi ro) đã thực hiện so với kế hoạch. |
| **Công thức** | `% Monitoring = Số VerificationCheck (type = Monitoring) đã thực hiện / Số lần monitoring theo kế hoạch × 100%` (đơn vị: %). |
| **Nguồn dữ liệu** | `VerificationCheck` (type = Monitoring), `Audit` (monitoring plan). |
| **Tần suất tính** | Tuần + tháng. |
| **Ngưỡng** | `NGUONG_MONITORING_PCT` [90% — PROPOSED]. |
| **Ghi chú** | Monitoring **không lặp lại** verification của nhà thầu — kiểm tra rằng quy trình xác minh của nhà thầu đang được tuân thủ (IOGP 423 §6.2, VERIFIED). Nếu % monitoring cao nhưng % verification thấp → vấn đề nằm ở nhà thầu, không phải ở chủ đầu tư. |

### KPI-D3 — % START đúng hạn

| | |
|---|---|
| **Định nghĩa** | Tỉ lệ tổ đội thực hiện họp START (trao đổi rủi ro đầu ca) đúng hạn trước khi làm việc trong ngày. |
| **Công thức** | `% START = Số ca có biên bản START trước giờ làm việc / Tổng số ca làm việc trong kỳ × 100%` (đơn vị: %). |
| **Nguồn dữ liệu** | `VerificationCheck` (type = START) hoặc biên bản START (thực thể `Document` loại START); `Worker` (tổ đội/ca). |
| **Tần suất tính** | Ngày (theo dõi) + tuần (chốt). |
| **Ngưỡng** | `NGUONG_START_PCT` [95% — PROPOSED]. Ca nào không có START thì không được bắt đầu việc rủi ro cao — quy tắc khóa mềm (cảnh báo ngay cho trưởng khu vực). |
| **Ghi chú** | Nguồn VERIFIED: NSRP-0250 §8.6 + NSRP-0004 §6 (START hằng ngày, hồ sơ do đội HSSE nhà thầu phụ giữ). |

### KPI-D4 — Điểm chất lượng JSA

| | |
|---|---|
| **Định nghĩa** | Điểm trung bình chất lượng JSA/SWMS được đánh giá theo chương trình đánh giá chất lượng JSA (thang 0–100). |
| **Công thức** | `Điểm JSA = Σ điểm từng JSA được đánh giá / Số JSA được đánh giá trong kỳ` (đơn vị: điểm, thang 0–100). Tiêu chí chấm (đề xuất, PROPOSED): nhận diện mối nguy đầy đủ (30đ), biện pháp kiểm soát phù hợp + người chịu trách nhiệm nêu tên (30đ), phù hợp thực tế hiện trường (20đ), có chữ ký/xác nhận của đội thi công (20đ). |
| **Nguồn dữ liệu** | `SWMS` (qualityScore, assessedBy, assessedDate); `PTW` (liên kết SWMS). |
| **Tần suất tính** | Tuần (lấy mẫu) + tháng (chốt). |
| **Ngưỡng** | `NGUONG_JSA_CHAT_LUONG` [80 điểm — PROPOSED]. JSA < 60 điểm → trả lại, không được dùng làm căn cứ cấp PTW. |
| **Ghi chú** | NSRP-0250 §8.5 có chương trình đánh giá chất lượng JSA và toolbox meeting (VERIFIED về sự tồn tại); thang điểm là PROPOSED vì quy trình chưa có thang cụ thể. |

### KPI-D5 — Số suýt xảy ra được báo cáo (Near Miss Reporting)

| | |
|---|---|
| **Định nghĩa** | Số vụ suýt xảy ra (near miss) được báo cáo trong kỳ, phân loại theo tiềm năng (cao/trung bình/thấp). |
| **Công thức** | `Số near miss = COUNT(Incident.type = 'NearMiss')` trong kỳ (đơn vị: vụ). Kèm tỉ lệ: `Near miss / 200.000 giờ` để so sánh giữa các nhà thầu. |
| **Nguồn dữ liệu** | `Incident` (type = NearMiss, potential). |
| **Tần suất tính** | Tuần + tháng. |
| **Ngưỡng** | **Không có ngưỡng trần — càng báo nhiều càng tốt** (trong giai đoạn đầu). Cảnh báo khi: nhà thầu có 0 near miss trong 4 tuần liên tiếp **trong khi** vẫn có việc rủi ro cao → cờ vàng "nghi ngờ báo cáo bị nén" (A6 kiểm tra). Ngưỡng 4 tuần là tham số `NGUONG_NEAR_MISS_IM_LANG` [4 tuần — PROPOSED]. |
| **Ghi chú** | NSRP-0120 §6 mục 15 yêu cầu nhà thầu có chương trình khuyến khích báo cáo cởi mở suýt xảy ra (VERIFIED). KPI này đo văn hóa báo cáo, không đo "tai nạn". |

### KPI-D6 — % NCR đóng đúng hạn

| | |
|---|---|
| **Định nghĩa** | Tỉ lệ NCR hệ thống đã đóng trong hạn so với tổng NCR đến hạn trong kỳ. |
| **Công thức** | `% NCR đúng hạn = Số NCR đóng trong hạn / Số NCR đến hạn trong kỳ × 100%` (đơn vị: %). Tính riêng theo mức Major/Minor/Observation. |
| **Nguồn dữ liệu** | `NCR` (level, dueDate, closedDate, status). |
| **Tần suất tính** | Tuần + tháng. |
| **Ngưỡng** | `NGUONG_NCR_DUNG_HAN_PCT` [90% — PROPOSED]. NCR Major quá hạn > `NGUONG_NCR_MAJOR_QUA_HAN` [0 — PROPOSED] → leo thang cấp A1 ngay (§4). |
| **Ghi chú** | Quy trình NCR/CAPA hệ thống là **khoảng trống G5** trong 59 tài liệu (nghiên cứu §5.2) — KPI này chỉ có ý nghĩa khi quy trình NCR được xây (quyết định Q5). |

### KPI-D7 — % audit finding đóng đúng hạn

| | |
|---|---|
| **Định nghĩa** | Tỉ lệ phát hiện audit (finding) đã đóng trong hạn so với tổng finding đến hạn trong kỳ. |
| **Công thức** | `% Audit đúng hạn = Số finding đóng trong hạn / Số finding đến hạn trong kỳ × 100%` (đơn vị: %). Tính riêng theo loại audit (verification/monitoring/audit độc lập). |
| **Nguồn dữ liệu** | `Audit` (finding, dueDate, closedDate, status). |
| **Tần suất tính** | Tháng + quý. |
| **Ngưỡng** | `NGUONG_AUDIT_DUNG_HAN_PCT` [90% — PROPOSED]. |
| **Ghi chú** | Tần suất audit EPC (hàng tháng/quý) trong tài liệu nền là ASSUMPTION, không phải yêu cầu IOGP 423 — tần suất chốt sau quyết định Q6. |

### KPI-D8 — % nhân sự induction

| | |
|---|---|
| **Định nghĩa** | Tỉ lệ lao động đã hoàn thành induction trước khi vào công trường. |
| **Công thức** | `% Induction = Số Worker đã induction / Tổng số Worker đã vào công trường × 100%` (đơn vị: %). |
| **Nguồn dữ liệu** | `Worker.inductionCompleted`, `TrainingRecord` (loại Induction). |
| **Tần suất tính** | Ngày (chốt cổng) + tuần. |
| **Ngưỡng** | `NGUONG_INDUCTION_PCT` [100% — VERIFIED về yêu cầu]. < 100% nghĩa là có người vào công trường chưa induction → vi phạm cứng, xử lý ngay trong ngày (không chờ báo cáo tuần). |
| **Ghi chú** | NSRP-0210 §2: không induction = không thẻ ID = không vào công trường (VERIFIED). |

### KPI-D9 — % chứng chỉ còn hiệu lực

| | |
|---|---|
| **Định nghĩa** | Tỉ lệ chứng chỉ năng lực của lao động đang làm việc còn hiệu lực (chưa hết hạn). |
| **Công thức** | `% Chứng chỉ = Số chứng chỉ còn hiệu lực / Tổng số chứng chỉ yêu cầu cho lao động đang làm việc × 100%` (đơn vị: %). Tính theo từng loại chứng chỉ bắt buộc (11 vai trò cần thẻ ủy quyền — NSRP-0250 §8.8, VERIFIED). |
| **Nguồn dữ liệu** | `TrainingRecord` (certificate, expiryDate), `Worker`, `Equipment` (chứng chỉ thiết bị). |
| **Tần suất tính** | Tuần. |
| **Ngưỡng** | `NGUONG_CHUNG_CHI_PCT` [100% — PROPOSED]. Chứng chỉ hết hạn → lao động đó không được làm công việc yêu cầu chứng chỉ đó cho tới khi gia hạn (khóa mềm theo vai trò). |
| **Ghi chú** | Năng lực HSE theo NSRP-0250 Phụ lục 2 (VERIFIED): HSSE Manager 10 năm, Supervisor/Officer/Trainer/PTW Coordinator 5 năm, signaller/rigger/fire watcher 2 năm + chứng chỉ bên thứ ba. |

### Bảng tổng hợp tần suất tính KPI

| KPI | Ngày | Tuần | Tháng | Quý/YTD |
|---|---|---|---|---|
| TRIR / LTIR | — | — | ✓ (lăn 12 tháng) | ✓ YTD |
| Tổng giờ làm việc | — | ✓ nhập | ✓ chốt | ✓ |
| Sơ cứu / TNGT / Khiếu nại / Đào tạo | — | ✓ sơ cứu | ✓ | ✓ |
| % Verification / % Monitoring | — | ✓ | ✓ chốt | ✓ |
| % START | ✓ theo dõi | ✓ chốt | ✓ | — |
| Điểm JSA | — | ✓ lấy mẫu | ✓ chốt | ✓ |
| Near miss | — | ✓ | ✓ | ✓ |
| % NCR / % Audit đúng hạn | — | ✓ NCR | ✓ | ✓ Audit |
| % Induction | ✓ chốt cổng | ✓ | ✓ | — |
| % Chứng chỉ | — | ✓ | ✓ | — |

---

## 3. SCORECARD NHÀ THẦU

### 3.1. Nguyên tắc

- Scorecard chấm **theo nhà thầu, theo tháng**, lưu lịch sử để dùng cho lần thầu sau (IOGP 423 Giai đoạn 8, VERIFIED về yêu cầu lưu hồ sơ hiệu quả).
- Điểm thành phần tính trên thang 0–100, rồi cộng có trọng số thành điểm tổng 0–100.
- **Quy tắc chặn cứng (§3.3) đứng trên mọi phép cộng điểm** — không có ngoại lệ bằng điểm số.

### 3.2. Thành phần và trọng số (tham số)

| Thành phần | Đo cái gì (KPI nguồn) | Trọng số mặc định | Ghi chú |
|---|---|---|---|
| Lagging (kết quả) | TRIR, LTIR, sơ cứu, TNGT (KPI-L1/L2/L4/L5) | `W_LAGGING` [25 — PROPOSED] | TRIR vượt `NGUONG_TRIR_MUC_TIEU` → thành phần này tối đa 40/100, không phải 0 (để không xóa sạch tín hiệu từ các KPI khác trong cùng thành phần). |
| Leading (quá trình) | Near miss, % START, điểm JSA (KPI-D3/D4/D5) | `W_LEADING` [25 — PROPOSED] | 0 near miss trong 4 tuần + việc rủi ro cao → thành phần này tối đa 50/100. |
| Assurance (bảo đảm) | % Verification, % Monitoring, % Audit đúng hạn (KPI-D1/D2/D7) | `W_ASSURANCE` [20 — PROPOSED] | Đây là thành phần đo **hệ thống của nhà thầu có vận hành không** — IOGP 423 §6.2. |
| Compliance (tuân thủ) | % NCR đóng đúng hạn, NCR Major quá hạn, vi phạm PTW (KPI-D6) | `W_COMPLIANCE` [15 — PROPOSED] | NCR Major quá hạn > 0 → thành phần này tối đa 30/100. |
| Training (năng lực) | % Induction, % Chứng chỉ, quá hạn đào tạo (KPI-D8/D9/L7) | `W_TRAINING` [15 — PROPOSED] | % Induction < 100% → thành phần này tối đa 50/100. |

**Công thức điểm tổng:**
`Điểm tổng = (Điểm_Lagging × W_LAGGING + Điểm_Leading × W_LEADING + Điểm_Assurance × W_ASSURANCE + Điểm_Compliance × W_COMPLIANCE + Điểm_Training × W_TRAINING) / 100`

Tổng trọng số phải = 100 — hệ thống từ chối lưu bộ trọng số có tổng ≠ 100 (quy tắc kiểm tra dữ liệu, không phải ngưỡng nghiệp vụ).

**Cách chấm điểm từng thành phần (0–100):** mỗi thành phần chấm bằng nội suy tuyến tính từ KPI của nó về ngưỡng của nó. Ví dụ thành phần Lagging: TRIR = 0 → 100đ; TRIR = `NGUONG_TRIR_MUC_TIEU` → 70đ; TRIR = 2 × ngưỡng → 40đ (trần theo ghi chú trên); TRIR ≥ 3 × ngưỡng → 0đ. Công thức nội suy chi tiết từng thành phần là **TO BE CONFIRMED** — cần anh chốt cùng bộ trọng số (quyết định Q2 trong nghiên cứu §6.5), vì nó quyết định hạng của mọi nhà thầu. File này chỉ chốt khung (thành phần + trọng số + quy tắc chặn), không tự chốt công thức nội suy chi tiết.

### 3.3. QUY TẮC CHẶN CỨNG (NON-COMPENSATORY GATE) — quy tắc hình thức

> **QUY TẮC G-1 (chặn cứng kiểm soát trọng yếu):**
> `IF (tồn tại ít nhất 01 CriticalControl thuộc nhà thầu X có status = 'Mất hiệu lực' tại thời điểm chốt scorecard tháng) THEN (Scorecard của X bị khóa ở hạng tối đa C (Cần cải thiện), kèm cờ đỏ 'CRITICAL CONTROL INEFFECTIVE', BẤT KỂ điểm tổng tính theo §3.2 là bao nhiêu) AND (hạng A/B không được phép) AND (khóa chỉ được gỡ khi CriticalControl đó chuyển sang 'Hiệu lực' sau khi được xác minh lại bởi B1/B2/B3 + A6 xác nhận).`
>
> **QUY TẮC G-2 (chặn cứng tử vong):**
> `IF (nhà thầu X có Incident.type = 'FAT' trong kỳ) THEN (Scorecard của X bị khóa ở hạng tối đa D (Không đạt) trong kỳ đó, BẤT KỂ điểm tổng là bao nhiêu) AND (xem xét Do Not Use theo §3.4).`
>
> **QUY TẮC G-3 (chặn cứng đình chỉ):**
> `IF (nhà thầu X có cờ 'Tạm đình chỉ' đang hiệu lực) THEN (Scorecard của X bị khóa ở hạng tối đa C, BẤT KỂ điểm tổng là bao nhiêu) cho tới khi đình chỉ được gỡ bằng văn bản.`

**Quy tắc áp dụng:** G-1/G-2/G-3 được đánh giá **trước** khi xếp hạng theo điểm (§3.4). Hạng sau chặn = `MIN(hạng theo điểm, hạng tối đa do chặn cho phép)`. Cờ đỏ đi kèm mọi bản in/xuất scorecard bị chặn — không được xuất scorecard bị chặn mà giấu cờ.

**Ví dụ số minh họa — GIẢ ĐỊNH (lấy từ dữ liệu mẫu `10-mock-data.json`):**

Nhà thầu EPC-02 (Bồn chứa LNG & tái hóa khí, Z2), tháng T18 (GIẢ ĐỊNH):

| Thành phần | Điểm thành phần (0–100) | Trọng số | Đóng góp |
|---|---|---|---|
| Lagging | 72 (TRIR riêng 0,34 — GIẢ ĐỊNH; LTIR 0,11) | 25 | 18,0 |
| Leading | 85 | 25 | 21,25 |
| Assurance | 92 | 20 | 18,4 |
| Compliance | 88 | 15 | 13,2 |
| Training | 94 | 15 | 14,1 |
| **Điểm tổng** | | | **84,95 → hạng B (Tốt) theo điểm** |

Nhưng: `CriticalControl` CC-07 "Cô lập năng lượng (LOTO) — hệ thống điện tạm Z2" có `status = 'Mất hiệu lực'` tại thời điểm chốt (kiểm tra lấy mẫu 10/12: 2/5 khóa LOTO không có thẻ, 1 mạch chưa cô lập nhưng đã cấp PTW điện — GIẢ ĐỊNH).

Áp dụng G-1: `IF (CC-07 = 'Mất hiệu lực') THEN (hạng tối đa = C)`. Hạng theo điểm là B → hạng sau chặn = **MIN(B, C) = C (Cần cải thiện) + cờ đỏ CRITICAL CONTROL INEFFECTIVE**. Điểm tổng 84,95 vẫn được ghi (để thấy nhà thầu làm tốt ở các mặt khác), nhưng **hạng hiển thị là C và mọi quyết định dùng hạng (thầu sau, thưởng/phạt, Do Not Use) đều dùng hạng C, không dùng điểm 84,95**.

### 3.4. Quy tắc nâng/hạ hạng và Do Not Use

**Xếp hạng theo điểm (khi không bị chặn):**

| Hạng | Điểm tổng | Ý nghĩa |
|---|---|---|
| A (Xuất sắc) | ≥ `NGUONG_HANG_A` [90 — PROPOSED] | Ưu tiên mời thầu lần sau; được xét giảm tần suất monitoring (không giảm verification của nhà thầu). |
| B (Tốt) | ≥ `NGUONG_HANG_B` [75 — PROPOSED] và < 90 | Đủ điều kiện thầu tiếp bình thường. |
| C (Cần cải thiện) | ≥ `NGUONG_HANG_C` [60 — PROPOSED] và < 75 | Phải có kế hoạch cải tiến (HSEIP) có deadline trước khi được xét thầu tiếp; tăng tần suất monitoring. |
| D (Không đạt) | < 60 | Không được xét thầu tiếp cho tới khi khắc phục xong + tái đánh giá đạt tối thiểu C. |

**Nâng/hạ hạng giữa các kỳ (quy tắc 2 kỳ liên tiếp):**

- `IF (nhà thầu ở hạng C trong 2 kỳ liên tiếp) THEN (hạ một hạng trong hồ sơ năng lực — ghi vào Prequalification — và yêu cầu HSEIP mới trước kỳ sau).`
- `IF (nhà thầu ở hạng A trong 2 kỳ liên tiếp) THEN (nâng hạng năng lực trong hồ sơ tiền kiểm; được xét ưu tiên mời thầu).`
- `IF (nhà thầu ở hạng D trong 1 kỳ) THEN (đình chỉ xét thầu mới ngay; chỉ được làm tiếp công việc đang dở nếu A1 quyết bằng văn bản).`

**Do Not Use (quy tắc hình thức):**

> `IF (hạng D trong 2 kỳ liên tiếp) OR (FAT trong kỳ) OR (TRIR lăn 12 tháng > NGUONG_DNU_TRIR [0,50 — PROPOSED] AND có NCR Major quá hạn > 0) OR (23 lỗi nghiêm trọng — NSRP-0230 Phụ lục 1 — ở cấp tổ chức, không phải cá nhân, lặp lại sau khi đã bị cảnh cáo) THEN (đề xuất Do Not Use; quyết định cuối cùng thuộc về A1 + Giám đốc Dự án, bằng văn bản) AND (nhà thầu bị khóa khỏi danh sách mời thầu cho tới khi có quyết định gỡ bằng văn bản của cùng cấp đã quyết).`
>
> Ngoại lệ Do Not Use (học BP CMON — nghiên cứu §3.4): chỉ A1 + Giám đốc Dự án được quyết ngoại lệ, từng trường hợp, có lý do bằng văn bản + điều kiện khắc phục + thời hạn; người không có quyền bấm ngoại lệ phải bị hệ thống chặn (xem test TC-7.x trong `11-test-nghiep-vu-e2e.md`).

**Lưu ý:** thang kỷ luật 4 bậc + quy tắc 3 lần + 23 lỗi nghiêm trọng = sa thải ngay (NSRP-0230, VERIFIED) áp cho **vi phạm cá nhân** (`DisciplinaryAction`). Do Not Use áp cho **nhà thầu như tổ chức** — hai cơ chế khác nhau, không dùng số lần vi phạm cá nhân để tự động kết luận Do Not Use cho cả nhà thầu nếu chưa qua đánh giá tổ chức.

---

## 4. CẢNH BÁO VÀ LEO THANG (ALERT & ESCALATION)

Nguyên tắc: cảnh báo **tự động** theo quy tắc dưới đây; không chờ ai phát hiện thủ công. Mọi cảnh báo ghi vào `AuditTrailEntry` (ai nhận, khi nào, qua kênh nào, đã xử lý chưa).

### Quy tắc cảnh báo R-01 — Hồ sơ hết hạn (chứng chỉ, bảo hiểm, giấy phép, HSE Plan)

| | |
|---|---|
| **Điều kiện kích hoạt** | `Document.expiryDate − hôm nay ≤ CANH_BAO_HET_HAN_NGAY [30 ngày — PROPOSED]` → cảnh báo sớm; `≤ 7 ngày` → cảnh báo gấp; `< 0` (đã hết hạn) → cảnh báo đỏ + khóa mềm theo loại hồ sơ (xem dưới). Áp cho: `Document` loại chứng chỉ năng lực, bảo hiểm, giấy phép (môi trường, lao động), HSE Plan, Bridging Document; và `TrainingRecord` (chứng chỉ cá nhân). |
| **Đối tượng nhận** | Cảnh báo sớm: nhà thầu liên quan + A10. Cảnh báo gấp: + A6 + trưởng khu vực liên quan. Đã hết hạn: + A2 + A1. |
| **Kênh** | Dashboard (cờ đỏ/vàng) + email/tin nhắn nội bộ (kênh cụ thể do nhóm kiến trúc chốt — không hard-code kênh vào quy tắc nghiệp vụ). |
| **Thời gian leo thang** | Cảnh báo sớm (T-30) → cảnh báo gấp (T-7) → hết hạn (T+0) leo thang lên A2/A1 ngay trong ngày. Nếu hồ sơ là **HSE Plan hoặc bảo hiểm** mà đã hết hạn → nhà thầu không được huy động thêm lao động mới cho tới khi gia hạn (khóa mềm, do A2 quyết). |
| **Ghi chú** | Nguồn VERIFIED: HSSE Plan 30 ngày (0250 §8.7), bảo hiểm trước khi làm việc (0250 §5.8), thẻ an toàn lao động hiệu lực 2 năm (NĐ 44/2016 — lưu ý 0210 viện dẫn TT 37/2005 đã lỗi thời, TO BE CONFIRMED). |

### Quy tắc cảnh báo R-02 — Thay đổi điều kiện đã phê duyệt

| | |
|---|---|
| **Điều kiện kích hoạt** | Bất kỳ thay đổi nào sau khi đã phê duyệt mà chưa có `MoC` ở trạng thái 'Đã phê duyệt': (a) nhân sự chủ chốt thay đổi (HSSE Manager, giám sát trưởng, PTW Coordinator — theo NSRP-0250 Phụ lục 2); (b) thay đổi phạm vi công việc; (c) thay đổi thiết bị chủ chốt (cẩu, thiết bị áp lực, thiết bị nâng); (d) thay đổi nhà thầu phụ (thêm/bớt/đổi NTP). Phát hiện qua: `MoC` chưa phê duyệt + đối chiếu `Worker`/`Equipment`/`Contract` hiện tại với bản đã phê duyệt. |
| **Đối tượng nhận** | A6 (chủ trì MoC) + A2 + trưởng khu vực + nhà thầu liên quan. Thay đổi nhân sự chủ chốt → + A1. |
| **Kênh** | Dashboard + email/tin nhắn nội bộ. |
| **Thời gian leo thang** | Phát hiện thay đổi chưa có MoC → cảnh báo trong 24 giờ; quá 7 ngày chưa nộp MoC → leo thang A1 + tạm dừng công việc liên quan tới thay đổi đó (do A2 quyết). Tham số `LEO_THANG_MOC_NGAY` [7 ngày — PROPOSED]. |
| **Ghi chú** | MoC cho nhà thầu là **khoảng trống G6** trong 59 tài liệu (nghiên cứu §5.2) — quy tắc này chỉ vận hành được khi quy trình MoC được xây (quyết định Q5). |

### Quy tắc cảnh báo R-03 — NCR / sự cố quá hạn

| | |
|---|---|
| **Điều kiện kích hoạt** | `NCR.status ≠ 'Đóng' VÀ dueDate < hôm nay` → NCR quá hạn. `Incident` quá mốc 4h (thông báo ban đầu, sự cố lớn/tiềm năng cao) / 5 ngày (báo cáo tạm thời) / 20 ngày (báo cáo cuối cùng) / 60 ngày (hành động khắc phục) theo NSRP-0120 §6 (VERIFIED). |
| **Đối tượng nhận** | NCR Minor quá hạn: nhà thầu + A10 + A6. NCR Major quá hạn: + A2 + A1 (ngay trong ngày, vì `NGUONG_NCR_MAJOR_QUA_HAN` = 0). Sự cố quá mốc: chủ trì điều tra + A2; quá mốc 20 ngày → + A1. |
| **Kênh** | Dashboard + email/tin nhắn nội bộ. |
| **Thời gian leo thang** | Quá hạn 7 ngày (`LEO_THANG_NCR_NGAY` [7 ngày — PROPOSED]) → leo thang một cấp (A6 → A2 → A1). NCR Major quá hạn 14 ngày → họp xem xét đình chỉ công việc liên quan (A1 quyết). |
| **Ghi chú** | Mốc 4h/5d/20d/60d là VERIFIED (NSRP-0120 §6). Lưu ý mâu thuẫn TO BE CONFIRMED: NSRP-0250 §10 nói "mẫu báo cáo điều tra trong vòng 24h" — lấy 0120 làm chuẩn cho tới khi thống nhất. |

### Quy tắc cảnh báo R-04 — PTW quá hạn

| | |
|---|---|
| **Điều kiện kích hoạt** | `PTW.status = 'Đang thực hiện' VÀ expiry < bây giờ` → PTW quá hạn. Hoặc `% PTW quá hạn > NGUONG_PTW_QUA_HAN_PCT [5% — PROPOSED]` trên tổng PTW đang mở toàn công trường. |
| **Đối tượng nhận** | PTW quá hạn: trưởng khu vực + A4 + nhà thầu liên quan (ngay khi phát hiện). Vượt ngưỡng 5% toàn công trường: + A2 + A6 (rà soát hệ thống PTW). |
| **Kênh** | Dashboard (cờ đỏ theo PTW) + email/tin nhắn nội bộ. |
| **Thời gian leo thang** | Quá hạn 24 giờ (`LEO_THANG_PTW_GIO` [24 giờ — PROPOSED]) chưa đóng → leo thang A2; quá hạn 72 giờ → A1 + xem xét dừng toàn bộ công việc cùng loại trong khu vực đó. PTW quá hạn mà công việc vẫn đang chạy (phát hiện qua tuần tra) → dừng việc ngay theo quyền dừng việc (NSRP-0250 §5.4). |
| **Ghi chú** | Quy trình PTW chi tiết 0200V là tài liệu thiếu nghiêm trọng nhất (nghiên cứu §5.1) — quy tắc này bám NSRP-0001 §9 + NSRP-0250 §17 cho tới khi có 0200V. |

### Quy tắc cảnh báo R-05 — Quá tải nhân sự Ban HSSE (cảnh báo vận hành)

| | |
|---|---|
| **Điều kiện kích hoạt** | Dựa trên `v4-review.md` §2 + §7.2–7.3 (VERIFIED trong nội bộ hồ sơ V4): (a) giao dịch hồ sơ A10 > 100/tuần trong 2 tuần liên tiếp → A10 quá tải (128%); (b) nhóm hiện trường B1/B2/B3 chỉ còn 2 người (1 nghỉ phép) → tải 148,8%; (c) 1 người nghỉ + 1 xử lý sự cố → 297,7%. |
| **Đối tượng nhận** | A1 (quyết) + A2 + người liên quan. |
| **Kênh** | Dashboard + báo cáo tuần. |
| **Thời gian leo thang / hành động** | Kích hoạt ngay khi chạm ngưỡng 2 tuần liên tiếp: huy động tư vấn giám sát dự phòng (khung đã ký sẵn) / DCC BQLDA hỗ trợ A10 / dời việc trọng yếu qua điều phối SIMOPS. Không được "làm mù" — việc trọng yếu không có người chứng kiến thì dời lịch (v4-review §7.2). |
| **Ghi chú** | Đây là cảnh báo vận hành nội bộ Ban HSSE, không phải cảnh báo nhà thầu. Ngưỡng 100 giao dịch/tuần và 148,8%/297,7% lấy từ v4-review (ASSUMPTION — mô hình GPT, phải đo lại sau 3 tháng vận hành). |

### Bảng tổng hợp cảnh báo

| Mã | Sự kiện | Kích hoạt | Nhận (cấp 1) | Leo thang |
|---|---|---|---|---|
| R-01 | Hồ sơ hết hạn | T-30 / T-7 / T+0 | Nhà thầu + A10 | T-7: +A6+trưởng khu; T+0: +A2+A1 |
| R-02 | Thay đổi chưa có MoC | Phát hiện + 24h | A6 + A2 + trưởng khu | +7 ngày: A1 + tạm dừng việc liên quan |
| R-03 | NCR/sự cố quá hạn | Quá dueDate / quá mốc 4h-5d-20d-60d | Nhà thầu + A10 + A6 | +7 ngày: lên một cấp; Major quá hạn: A1 ngay |
| R-04 | PTW quá hạn | Quá expiry / >5% toàn trường | Trưởng khu + A4 | +24h: A2; +72h: A1 |
| R-05 | Quá tải Ban HSSE | Ngưỡng 2 tuần liên tiếp | A1 + A2 | Huy động dự phòng / dời việc ngay |

---

## 5. PHÂN QUYỀN THEO VAI TRÒ (RACI rút gọn cho KPI/scorecard/cảnh báo)

Căn cứ v4-review §6 (Mode 2: chủ đầu tư giữ A ở assurance; EPC giữ R ở thi hành). Chỉ liệt kê phần liên quan file này; RACI đầy đủ xem v4-review §6.

| Việc | A1 | A2 | A4 | A6 | A9 | A10 | B1/B2/B3 | EPC/NTP | Ghi chú |
|---|---|---|---|---|---|---|---|---|---|
| Nhập giờ làm việc / sự cố / near miss | I | I | I | C | — | R (nhập) | C | R (báo cáo) | EPC báo cáo, A10 nhập/kiểm tra trùng lặp |
| Tính TRIR/LTIR + dashboard | A | C | — | C | — | R | I | I | A1 chịu trách nhiệm cuối cùng |
| Chấm scorecard tháng | A | C | C | R | C | R (dữ liệu) | C | I | A6 chủ trì chấm; A1 phê duyệt |
| Quyết Do Not Use / ngoại lệ | A | C | — | R (đề xuất) | — | I | C | I | Quyết cuối: A1 + Giám đốc Dự án |
| Gỡ chặn cứng G-1 (CriticalControl hiệu lực lại) | I | A | C | R (xác nhận) | — | I | R (xác minh) | R (khắc phục) | B1/B2/B3 xác minh hiện trường + A6 xác nhận |
| Gỡ Stop Work | A | R | C | I | — | I | R (đề xuất) | I | Chỉ người có quyền mới gỡ (xem test TC-5.x) |
| Đóng NCR Major | A | C | — | R | — | R (ghi) | R (xác minh) | R (khắc phục) | A6 quyết đóng sau khi B1/B2/B3 xác minh |
| Phê duyệt MoC | A | C | C | R | — | I | C | R (đề xuất) | A1 phê duyệt MoC thay đổi điều kiện đã phê duyệt |
| Sửa/xóa AuditTrailEntry | — | — | — | — | — | — | — | — | **KHÔNG AI được sửa/xóa** (xem §7) |
| Đổi ngưỡng tham số (bảng §0) | A | C | — | R (đề xuất) | — | R (cập nhật) | — | — | Đổi ngưỡng phải ghi lý do + ngày hiệu lực + người phê duyệt |

---

## 6. KIỂM SOÁT TRÙNG LẶP SỐ LIỆU EPC ↔ NHÀ THẦU PHỤ

Vấn đề: EPC báo cáo gộp cả lao động/giờ/sự cố của NTP; NTP cũng báo cáo riêng → cùng một người/giờ/sự cố bị đếm 2 lần → TRIR sai, giờ sai, scorecard sai. Đây là rủi ro dữ liệu lớn nhất của mô hình nhiều tầng thầu phụ.

### 6.1. Quy tắc phát hiện trùng lặp

**Khóa trùng lặp (duplicate key):**
- Lao động: `Worker.quốc tịch + số CMND/hộ chiếu + ngày sinh` — một người chỉ có một mã `Worker` duy nhất toàn dự án, dù đổi nhà thầu.
- Giờ làm việc: `Worker.id + tuần` — một người trong một tuần chỉ có một dòng giờ, thuộc về **một** nhà thầu duy nhất (nhà thầu trực tiếp quản lý người đó trong tuần đó).
- Sự cố: `ngày + khu vực + mô tả + người liên quan` — một sự kiện chỉ có một `Incident.id` duy nhất; EPC và NTP cùng báo thì hệ thống ghép thành một.

**Điều kiện trùng (bất kỳ điều nào đúng thì đánh dấu nghi ngờ trùng):**

| # | Điều kiện | Ví dụ (GIẢ ĐỊNH) |
|---|---|---|
| D-1 | Cùng `Worker.id` xuất hiện trong báo cáo giờ của 2 nhà thầu khác nhau trong cùng 1 tuần | W-0001 vừa ở báo cáo giờ EPC-03 vừa ở báo cáo giờ NTP-01, tuần 49/2026 |
| D-2 | Tổng giờ EPC báo cáo cho một NTP ≈ tổng giờ NTP tự báo cáo (chênh lệch ≤ `DUNG_SAI_TRUNG_LAP_GIO` [8 giờ/người/tuần — PROPOSED]) mà cả hai đều tính vào tổng giờ dự án | EPC-03 báo 3.520 giờ cho NTP-01; NTP-01 tự báo 3.520 giờ — trùng 100% (xem DUP-001 trong `10-mock-data.json`) |
| D-3 | Cùng một sự cố được báo bởi cả EPC và NTP (khớp ngày + khu vực + người liên quan) | INC-040: NTP-07 báo MTC ngày 06/12; EPC-02 cũng báo cùng vụ (xem DUP-002) |
| D-4 | Số lao động EPC báo cáo (gộp NTP) > số lao động có thẻ ID đang hiệu lực của EPC đó + NTP trực thuộc | EPC-02 báo 640 người nhưng thẻ ID hiệu lực chỉ 560 + NTP trực thuộc 80 = 640 → khớp; nếu báo 700 → cờ trùng/thừa |

### 6.2. Cách xử lý khi phát hiện trùng

1. **Hệ thống không tự xóa, không tự chọn.** Bản ghi bị đánh dấu `Nghi ngờ trùng` + giữ nguyên cả hai bản gốc.
2. **Người xác nhận số liệu đúng:** A10 (Hồ sơ & Dữ liệu) chủ trì đối chiếu; EPC liên quan + NTP liên quan phải xác nhận bằng văn bản (ai là bên báo cáo chính). A6 xác nhận cuối cùng nếu hai bên không thống nhất.
3. **Quy tắc chọn bản chính (khi hai bên thống nhất hoặc A6 quyết):** ưu tiên bản của **nhà thầu trực tiếp quản lý lao động/sự cố** (thường là NTP đối với lao động của NTP; EPC chỉ giữ bản sao tham chiếu, không tính vào TRIR/giờ của mình). Sự cố: chỉ tính 1 lần vào TRIR của nhà thầu trực tiếp quản lý người bị nạn; EPC giữ bản sao tham chiếu.
4. **Thời hạn xử lý:** trùng lặp phải được xác nhận trong 7 ngày kể từ khi đánh dấu (`THOI_HAN_XU_LY_TRUNG` [7 ngày — PROPOSED]). Quá hạn → số liệu của nhà thầu liên quan bị khóa khỏi dashboard tháng (hiển thị "đang chờ xác nhận trùng lặp", không tính vào TRIR chung) cho tới khi xác nhận xong.
5. **Mọi quyết định trùng lặp ghi vào `AuditTrailEntry`** (ai quyết, khi nào, chọn bản nào, lý do).

### 6.3. Phòng ngừa (thiết kế dữ liệu)

- `Worker.id` duy nhất toàn dự án (không cấp lại mã mới khi đổi nhà thầu).
- Báo cáo giờ nộp theo mẫu chuẩn: EPC chỉ báo cáo giờ của **lao động trực tiếp của mình**; giờ của NTP do NTP báo cáo; EPC báo cáo giờ NTP ở một cột riêng "giờ NTP trực thuộc (tham chiếu, không cộng vào tổng)".
- Khóa nhập: hệ thống từ chối lưu dòng giờ thứ hai cho cùng `Worker.id + tuần` nếu chưa xử lý dòng trùng trước đó (khóa mềm — A10 có thể mở khóa sau khi xác nhận).

---

## 7. TÍNH TOÀN VẸN DỮ LIỆU VÀ KIỂM TRA

1. **AuditTrailEntry là bất biến:** không ai (kể cả A1, kể cả quản trị hệ thống) được sửa hoặc xóa `AuditTrailEntry`. Mọi thay đổi số liệu (KPI, scorecard, NCR, PTW) đều sinh một `AuditTrailEntry` mới ghi giá trị cũ → giá trị mới + người thay đổi + thời gian + lý do.
2. **KPI tính lại được (reproducible):** mỗi giá trị KPI lưu kèm: công thức đã dùng, dữ liệu đầu vào (snapshot), thời gian tính, người tính/duyệt. Tính lại từ snapshot phải ra đúng số đã công bố.
3. **Tách số liệu theo nhà thầu:** dashboard toàn dự án luôn cho phép bấm xuống từng nhà thầu; không có số gộp nào mà không truy được về nhà thầu gốc.
4. **Kiểm tra trước khi chốt tháng (checklist chốt KPI tháng):** (a) không còn bản ghi `Nghi ngờ trùng` chưa xử lý; (b) không còn CriticalControl nào chưa xác minh trạng thái trong tháng; (c) mọi Incident trong tháng đã có trạng thái điều tra; (d) mọi NCR đến hạn đã có trạng thái đóng/quá hạn rõ ràng. Thiếu một mục → không chốt tháng, dashboard hiển thị "chưa chốt".
5. **Ngoại lệ duy nhất:** số liệu GIẢ ĐỊNH trong `10-mock-data.json` không cần qua checklist này (ghi rõ GIẢ ĐỊNH).

---

## 8. QUYẾT ĐỊNH CẦN ANH CHỐT (thuộc phạm vi file này)

| # | Quyết định | Gợi ý (để anh duyệt/sửa) |
|---|---|---|
| K-1 | Bộ ngưỡng tham số (§0) — đặc biệt `NGUONG_TRIR_MUC_TIEU` 0,18 và các ngưỡng KPI dẫn đầu 90%/95% | Giữ mặc định đề xuất trong bảng §0, hoặc sửa từng giá trị |
| K-2 | Bộ trọng số scorecard (25/25/20/15/15) + ngưỡng hạng A/B/C (90/75/60) | Giữ mặc định, hoặc sửa |
| K-3 | Công thức nội suy chi tiết chấm điểm từng thành phần scorecard (0–100) | Cần anh chốt cùng K-2 (hiện là TO BE CONFIRMED) |
| K-4 | Quy tắc chặn cứng G-1/G-2/G-3 (khóa hạng tối đa C/D) | Chốt áp dụng nguyên văn, hoặc sửa mức khóa |
| K-5 | Ngưỡng Do Not Use `NGUONG_DNU_TRIR` 0,50 + ai quyết ngoại lệ | A1 + Giám đốc Dự án quyết; ngoại lệ từng trường hợp bằng văn bản |
| K-6 | Kênh cảnh báo (email/tin nhắn/dashboard) + người nhận từng cấp | Nhóm kiến trúc đề xuất kênh sau khi anh chốt danh sách người nhận |
| K-7 | Dung sai trùng lặp `DUNG_SAI_TRUNG_LAP_GIO` 8 giờ/người/tuần + thời hạn xử lý 7 ngày | Giữ mặc định, hoặc sửa |

---

*Hết file 09. File đi kèm: `10-kich-ban-du-lieu-gia-lap.md`, `10-mock-data.json`, `11-test-nghiep-vu-e2e.md`.*
