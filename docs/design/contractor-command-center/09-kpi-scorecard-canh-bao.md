# 09 — QUY TẮC TÍNH KPI, SCORECARD VÀ CẢNH BÁO
## Contractor Command Center — LNG Nghi Sơn (phía chủ đầu tư)

> **Ghi chú phiên bản V1.1 — 11/12/2026.** Bản sửa theo verdict Independent Design Review (REVISE BEFORE IMPLEMENTATION, commit e29e4167): P0-04 (tách scorecard thành 4 đầu ra riêng biệt, xóa cơ chế khóa hạng G-1/G-2/G-3) và P0-05 (state machine kiểm soát trọng yếu 6 trạng thái). Xem mục **"Thay đổi V1.1"** ngay dưới đây.

## Thay đổi V1.1 (11/12/2026)

| # | Nội dung sửa (theo verdict) | Vị trí |
|---|---|---|
| P0-04 | **Tách scorecard thành 4 đầu ra RIÊNG BIỆT** — Performance Rating, Critical Control Status, Operating Eligibility, Contractual Status — mỗi đầu ra có công thức, ngưỡng và quyết định riêng; không còn một hạng duy nhất quyết mọi việc. **XÓA cơ chế khóa hạng C/D bắt buộc G-1/G-2/G-3** (xem bảng đối chiếu cũ → mới ở §3.3; OWNER DECISION V1.1 Q2: "không tự động khóa hạng C/D chỉ vì một trạng thái Stop Work hoặc mất hiệu lực kiểm soát"). **Trọng số mới theo OWNER DECISION V1.1 (b) — trạng thái DEMO PARAMETER**: Critical Control Performance 30 / Verification, Monitoring & Assurance 25 / Control of Work & SIMOPS 15 / NCR/CAPA & Corrective Action Effectiveness 15 / Competency, Training & Contractual Compliance 15. **Band điểm minh bạch cho MVP** thay nội suy tuyến tính (quyết định (b) phương án (2)); mốc band PROPOSED, chờ chốt ở K-3. TRIR/LTIR hiển thị riêng cùng mẫu số (giờ làm) và chất lượng dữ liệu, không chấm vào hạng (§3.6). | §3 (viết lại toàn bộ), §0 bảng tham số, §5, §8 |
| P0-05 | **State machine ĐỘC LẬP cho từng kiểm soát trọng yếu với 6 trạng thái** (tên theo OWNER DECISION V1.1 Q-KT5): Chưa xác minh / Có hiệu lực / Suy giảm / Mất hiệu lực / Chờ xác minh lại / Hết hiệu lực — kèm tiêu chí hiệu lực tối thiểu, bằng chứng, người xác minh, thời hạn kiểm chứng và lịch sử từng lần kiểm chứng cho từng chuyển đổi (§3.5). **Quy tắc cứng: trạng thái Suy giảm KHÔNG được làm ngoại lệ cho điều kiện an toàn bắt buộc.** **Ví dụ CC-10 sửa lại**: máy đo khí hết hạn hiệu chuẩn là **Mất hiệu lực** (không phải Suy giảm như bản cũ) vì không chứng minh được chức năng; công việc hàn cắt Z3 dừng ngay thay vì "khắc phục trong 7 ngày". | §3.5, §7 |
| — | Cập nhật mọi tham chiếu G-1/G-2/G-3 trong file này (nguyên tắc nền, §3, §5, §8). Các file khác (10, 11, README, decision-register, RTM) vẫn viện dẫn G-1/G-2/G-3 — **không thuộc phạm vi file này, cần điều phối viên cập nhật** (ghi rõ trong báo cáo bàn giao). **Wave 2 (11/12/2026): file `00-phieu-quyet-dinh.md` đã cập nhật lên giá trị V1.1 thật (chỉ còn chú thích lịch sử "đã xóa ở V1.1").** | Toàn file 09 |
| — | **Wave 2 Worker G (11/12/2026):** §6.1 — khóa trùng D-1 chạy trên `Worker.national_id_hmac` (HMAC có khóa bí mật ở backend, Q-KT6), không dùng số giấy tờ gốc; khớp RC-15 (file 05 §6). Trong file này vốn không còn từ "hash" — chỉ làm rõ cơ chế HMAC thay cho mô tả số gốc. | §6.1 |

| | |
|---|---|
| **Trạng thái** | **THIẾT KẾ — CHƯA PHÊ DUYỆT.** Tài liệu thiết kế, không phải quy trình ban hành. |
| **Ngày** | 11/12/2026 (V1.1) |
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

1. **Không bù trừ (non-compensatory):** KPI cao **không được** bù trừ kiểm soát trọng yếu (CriticalControl) mất hiệu lực. V1.1 thực hiện nguyên tắc này bằng **cấu trúc tách đầu ra (§3.3)** thay vì bằng khóa hạng: trạng thái kiểm soát trọng yếu là một đầu ra riêng (Critical Control Status) và trực tiếp quyết định tư cách vận hành (Operating Eligibility) + dừng việc theo phạm vi — không đi qua hạng Performance Rating, và hạng Performance Rating cũng không dùng để kết luận về an toàn vận hành. Xem §3.3 và §3.5.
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
| `W_CC` / `W_ASSURANCE` / `W_COW` / `W_KHAC_PHUC` / `W_NANG_LUC` | Trọng số Performance Rating V1.1 (xem §3.2) — tên nhóm + trọng số theo OWNER DECISION V1.1 (b) | 30 / 25 / 15 / 15 / 15 (tổng 100) | **Trạng thái DEMO PARAMETER** (tham số giả lập/kiểm thử). Bộ trọng số cũ `W_LAGGING` / `W_LEADING` / `W_ASSURANCE` / `W_COMPLIANCE` / `W_TRAINING` (25/25/20/15/15) **hết hiệu lực từ V1.1** |
| `NGUONG_HANG_A` / `NGUONG_HANG_B` / `NGUONG_HANG_C` | Ngưỡng điểm hạng Performance Rating (chỉ áp cho đầu ra Performance Rating, không áp cho 3 đầu ra còn lại) | A ≥ 90; B ≥ 75; C ≥ 60; D < 60 | PROPOSED, chờ phê duyệt |
| (đã bỏ) `CAP_CC_THANH_PHAN_*` | Giới hạn điểm thành phần CC bản V1.0 | — | **Đã bỏ từ V1.1 — thay bằng band điểm nhóm Critical Control Performance (§3.2) theo quyết định (b): có CC mất hiệu lực → 0đ; chỉ suy giảm → tối đa 50đ** |
| `CC_XAC_MINH_LAI_SLA_NGAY` | Thời hạn xác minh lại một CC sau khi nhà thầu báo đã khắc phục xong (quá hạn → leo thang A2/A6) | 7 ngày | PROPOSED, chờ phê duyệt (xem §3.5) |
| `CC_SUY_GIAM_TOI_DA_NGAY` | Thời gian tối đa một CC được ở trạng thái `Suy giảm` trước khi phải khôi phục hiệu lực đầy đủ hoặc chuyển trạng thái (quá hạn → `Chờ xác minh lại` + leo thang A2) | 7 ngày | PROPOSED, chờ phê duyệt (xem §3.5) |
| `CC_KIEM_CHUNG_DINH_KY_NGAY` | Chu kỳ xác minh lại định kỳ tối đa cho một CC đang `Có hiệu lực` (quá hạn → `Chờ xác minh lại`) | 30 ngày | PROPOSED, chờ phê duyệt (xem §3.5) |
| `NGUONG_DNU_TRIR` | TRIR lăn 12 tháng vượt ngưỡng này + có NCR Major quá hạn → xem xét Do Not Use (đầu ra Contractual Status, §3.4) | 0,50 | PROPOSED, chờ phê duyệt |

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
| **Ngưỡng** | `NGUONG_TRIR_MUC_TIEU` [0,18 — PROPOSED]. TRIR > ngưỡng → cờ đỏ cấp dự án + xem xét đầu ra Contractual Status (§3.4). |
| **Ghi chú** | Công thức VERIFIED (NSRP-0001 §12.2). Mốc 0,18 là mục tiêu dự án tự đặt trong quy trình, **không phải chuẩn ngành** — không trình bày như benchmark ngành — **và không phải điều kiện loại nhà thầu** (OWNER DECISION V1.1 Q6: TRIR 0,18 chỉ giữ làm tham số tham chiếu lịch sử). **V1.1: TRIR không còn chấm vào hạng Performance Rating** — TRIR/LTIR hiển thị riêng cùng mẫu số (giờ làm) và chất lượng dữ liệu (§3.6); TRIR chỉ tác động tới Contractual Status qua quy tắc Do Not Use (§3.4) và tới phân tích xu hướng. |

### KPI-L2 — LTIR (Lost Time Incident Rate)

| | |
|---|---|
| **Định nghĩa** | Tỉ lệ sự cố mất thời gian làm việc (tử vong + mất ngày công) trên 200.000 giờ. |
| **Công thức** | `LTIR = (FAT + LTI) × 200.000 / Tổng giờ làm việc` — đơn vị: ca / 200.000 giờ. |
| **Nguồn dữ liệu** | `Incident.type` ∈ {FAT, LTI}; `Contract.hoursWorked`. |
| **Tần suất tính** | Tháng (lăn 12 tháng) + YTD. |
| **Ngưỡng** | `NGUONG_LTIR_MUC_TIEU` [0,10 — PROPOSED]. |
| **Ghi chú** | Công thức VERIFIED (NSRP-0001 §12.2). **V1.1: LTIR hiển thị cùng TRIR, cùng mẫu số (tổng giờ làm việc) và cùng nhãn chất lượng dữ liệu (§3.6); không chấm vào hạng Performance Rating.** |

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

## 3. SCORECARD NHÀ THẦU — BỐN ĐẦU RA RIÊNG BIỆT (V1.1)

### 3.1. Nguyên tắc

- Scorecard chấm **theo nhà thầu, theo tháng**, lưu lịch sử để dùng cho lần thầu sau (IOGP 423 Giai đoạn 8, VERIFIED về yêu cầu lưu hồ sơ hiệu quả).
- **Một nhà thầu, một kỳ, bốn đầu ra riêng biệt (§3.3).** Không còn một hạng duy nhất quyết mọi việc. Mỗi đầu ra có công thức/nguồn dữ liệu/ngưỡng/quyết định riêng; không đầu ra nào khóa hay ghi đè đầu ra khác.
- Điểm thành phần Performance Rating tính trên thang 0–100, rồi cộng có trọng số thành điểm tổng 0–100.
- **Không bù trừ bằng cấu trúc:** trạng thái kiểm soát trọng yếu không đi qua điểm số để tác động tới an toàn vận hành — nó là đầu ra riêng (Critical Control Status) và trực tiếp quyết định Operating Eligibility + dừng việc theo phạm vi (§3.3, §3.5). Ngược lại, hạng Performance Rating **không được dùng** để kết luận nhà thầu có được làm việc hay không.

### 3.2. Performance Rating — thành phần, trọng số và band điểm (OWNER DECISION V1.1 (b))

**Nguồn quyết định:** OWNER DECISION V1.1 (b) — "Công thức scorecard", chọn phương án (2), **sử dụng band điểm minh bạch cho MVP**. Trọng số dưới đây là **DEMO PARAMETER** (tham số phục vụ giả lập và kiểm thử — theo phân loại trạng thái ở OWNER DECISION V1.1 §0; không đồng nhất phê duyệt thiết kế với phê duyệt vận hành chính thức). Tên nhóm và trọng số lấy nguyên văn từ quyết định (b); định nghĩa, tử số/mẫu số, nguồn dữ liệu, quy tắc loại trừ và bằng chứng cho từng nhóm là thiết kế của file này (PROPOSED) theo yêu cầu "các nhóm phải có định nghĩa, tử số, mẫu số, nguồn dữ liệu, quy tắc loại trừ và bằng chứng" trong quyết định (b).

| # | Nhóm (tên theo quyết định (b)) | Trọng số | Định nghĩa | KPI chính — tử số / mẫu số | Nguồn dữ liệu | KPI hỗ trợ (hiển thị, không chấm điểm trực tiếp) | Quy tắc loại trừ |
|---|---|---|---|---|---|---|---|
| 1 | Critical Control Performance | `W_CC` [30] | Mức độ các kiểm soát trọng yếu của nhà thầu đang hiệu lực và được kiểm chứng đúng hạn | % CC `Có hiệu lực` tại thời điểm chốt = số CC `Có hiệu lực` / tổng số CC đang hoạt động | `CriticalControl` (state machine §3.5), `VerificationCheck` | % CC kiểm chứng đúng hạn; thời gian khôi phục CC suy giảm/mất hiệu lực | CC `Hết hiệu lực` không tính vào mẫu số |
| 2 | Verification, Monitoring & Assurance | `W_ASSURANCE` [25] | Hệ thống bảo đảm của nhà thầu có vận hành theo kế hoạch không — IOGP 423 §6.2 | % Verification hoàn thành theo kế hoạch (KPI-D1) = số VerificationCheck đã hoàn thành / số theo kế hoạch | `VerificationCheck`, `Audit` | % Monitoring (KPI-D2); % audit thực hiện theo kế hoạch | Monitoring của chủ đầu tư không tính gộp vào verification của nhà thầu |
| 3 | Control of Work & SIMOPS | `W_COW` [15] | Kỷ luật cấp phép, chất lượng JSA/SWMS và điều phối SIMOPS tại hiện trường | % PTW tuân thủ = số PTW không vi phạm và không quá hạn / tổng số PTW trong kỳ | `PTW`, `SWMS`, interface register | % START đúng hạn (KPI-D3); điểm chất lượng JSA (KPI-D4); xung đột SIMOPS xử lý đúng hạn (PROPOSED — interface register) | PTW do EPC cấp sai hệ thống đã phê duyệt thì không tính là "tuân thủ" |
| 4 | NCR/CAPA & Corrective Action Effectiveness | `W_KHAC_PHUC` [15] | Khắc phục có đóng đúng hạn và có hiệu quả thật hay chỉ đóng cho xong | % NCR đóng đúng hạn (KPI-D6) = số NCR đóng trong hạn / số NCR đến hạn (Major/Minor riêng) | `NCR`, `CAPA`, `Audit` | % CAPA đóng đúng hạn; % audit finding đóng đúng hạn (KPI-D7); % NCR Major tái phát (cùng nguyên nhân gốc trong 6 tháng) | NCR Observation không tính vào tỉ lệ Major/Minor |
| 5 | Competency, Training & Contractual Compliance | `W_NANG_LUC` [15] | Năng lực lao động và tuân thủ hợp đồng về hồ sơ | % chứng chỉ còn hiệu lực (KPI-D9) = số chứng chỉ còn hiệu lực / tổng số chứng chỉ yêu cầu | `TrainingRecord`, `Worker`, `Document` | % Induction (KPI-D8 — cờ cứng nếu < 100%); số người quá hạn đào tạo nhắc lại (KPI-L7); HSE Plan/bảo hiểm còn hiệu lực (R-01) | Chứng chỉ không thuộc phạm vi công việc của lao động đó thì không tính vào mẫu số |

**Tổng trọng số phải = 100** — hệ thống từ chối lưu bộ trọng số có tổng ≠ 100 (quy tắc kiểm tra dữ liệu, không phải ngưỡng nghiệp vụ). Bộ trọng số cũ (Lagging 25 / Leading 25 / Assurance 20 / Compliance 15 / Training 15) **hết hiệu lực từ V1.1**.

**Band điểm minh bạch cho MVP (PROPOSED — band điểm theo quyết định (b) phương án (2); mốc band chờ chốt ở K-3):** mỗi thành phần chấm theo band của KPI chính, không nội suy liên tục (bản V1.0 dùng nội suy tuyến tính — đã thay bằng band theo quyết định (b)).

| Band | Điểm thành phần | Điều kiện (KPI chính dạng tỉ lệ %) |
|---|---|---|
| A | 100 | KPI ≥ 90% (mức đạt) |
| B | 75 | 80% ≤ KPI < 90% |
| C | 50 | 60% ≤ KPI < 80% |
| D | 0 | KPI < 60% |

**Ngoại lệ band cho nhóm 1 (Critical Control Performance) — theo Q6 "kiểm soát trọng yếu bắt buộc phải đáp ứng đầy đủ, không áp dụng ngưỡng trung bình 90%":** 100% CC `Có hiệu lực` → 100đ; có CC `Suy giảm` nhưng không có CC `Mất hiệu lực` → tối đa 50đ (band C); có ≥ 01 CC `Mất hiệu lực` → 0đ (band D). Không có band B cho nhóm này — một CC suy giảm không thể cho 75đ vì kiểm soát trọng yếu không được "đạt 3/4".

**Quy tắc cho KPI hỗ trợ "tái phát" (nhóm 4, PROPOSED):** nếu % NCR Major tái phát > 0% trong kỳ thì hạ 1 band so với band của KPI chính (ví dụ band A → B). Quy tắc này đo "khắc phục có hiệu quả thật không" — đóng đúng hạn mà cùng lỗi lặp lại thì chưa hiệu quả.

**Quy tắc N/A — "không tự cho 100 điểm khi không có dữ liệu" (quyết định (b)):** thành phần nào không có dữ liệu hoặc không có hoạt động được kiểm chứng trong kỳ (ví dụ: nhà thầu chưa phát sinh PTW nào trong tháng → nhóm 3 không có mẫu số) thì hiển thị **"N/A — không đủ dữ liệu"**, loại khỏi điểm tổng và chuẩn hóa lại trọng số các thành phần còn lại về 100, kèm cờ "chưa đầy đủ dữ liệu" trên scorecard. Không bao giờ tự cho 100đ cho thành phần không có dữ liệu. Nếu ≥ 2 thành phần N/A thì không công bố hạng Performance Rating trong kỳ đó (chỉ công bố 3 đầu ra còn lại + TRIR/LTIR).

**Công thức điểm tổng:**
`Điểm tổng = Σ(Điểm_band_thành_phần × W_thành_phần) / Σ(W_thành_phần có dữ liệu)` — mẫu số là tổng trọng số các thành phần có dữ liệu (bằng 100 khi đủ dữ liệu; nhỏ hơn 100 khi có thành phần N/A, theo quy tắc chuẩn hóa trên).

**Phiên bản công thức và kiểm thử biên (quyết định (b)):** công thức + ngưỡng hạng mang phiên bản **"Scorecard v1.1 — band scoring MVP (OWNER DECISION V1.1 (b))"**; mọi thay đổi phiên bản phải ghi ngày hiệu lực + người phê duyệt. Trước khi dùng thật phải kiểm thử biên tại các mốc band (90/80/60) và tại các trường hợp N/A (xem K-3; test worker bổ sung ca biên vào file 11). **Điểm 0 ở một thành phần không tự động loại nhà thầu** — loại trừ chỉ áp dụng với tiêu chí bắt buộc đã được phê duyệt, theo quy tắc Contractual Status (§3.4) (OWNER DECISION V1.1 Q2).

**TRIR/LTIR và near miss không chấm vào Performance Rating:** TRIR/LTIR hiển thị riêng cùng mẫu số và chất lượng dữ liệu (§3.6) — chúng tác động tới Contractual Status qua quy tắc Do Not Use (§3.4) và phân tích xu hướng, không tác động tới điểm hạng. Near miss (KPI-D5) hiển thị riêng làm chỉ số văn hóa báo cáo, không chấm điểm (vì "càng báo nhiều càng tốt" không có thang 0–100 hợp lý; 0 near miss trong 4 tuần + việc rủi ro cao vẫn là cờ vàng "nghi ngờ báo cáo bị nén" cho A6 kiểm tra).

### 3.3. BỐN ĐẦU RA RIÊNG BIỆT — định nghĩa, nguồn, quyết định

| # | Đầu ra | Định nghĩa / giá trị | Nguồn dữ liệu | Quyết định dùng đầu ra này (và chỉ đầu ra này) |
|---|---|---|---|---|
| 1 | **Performance Rating** (Hạng hiệu quả) | Hạng A/B/C/D từ điểm tổng §3.2 (ngưỡng §3.4). | 5 thành phần §3.2. | Hồ sơ năng lực tiền kiểm (nâng/hạ hạng sau 2 kỳ liên tiếp); ưu tiên mời thầu; tần suất monitoring (hạng A được xét giảm monitoring, không giảm verification của nhà thầu). **KHÔNG dùng để quyết định cho làm việc/dừng việc hay Do Not Use.** |
| 2 | **Critical Control Status** (Trạng thái kiểm soát trọng yếu) | Số lượng CC theo từng trạng thái (§3.5) + danh sách CC không hiệu lực kèm phạm vi ảnh hưởng. Ví dụ: "01 CC mất hiệu lực (CC-07 — điện tạm Z2) / 04 hiệu lực / 00 suy giảm". | `CriticalControl` (state machine §3.5), `VerificationCheck`. | Dừng việc theo phạm vi khi có CC `Mất hiệu lực` (Stop Work, file 06 §3.4); tăng tần suất kiểm chứng khi có CC `Suy giảm`; khôi phục hiệu lực (xác minh lại) để gỡ dừng việc. Người quyết dừng: bất kỳ ai phát hiện (quyền dừng việc NSRP-0250 §5.4); người quyết gỡ dừng: A2/A1 sau khi CC xác minh lại hiệu lực. |
| 3 | **Operating Eligibility** (Tư cách vận hành) | `Được phép làm việc` / `Tạm dừng có điều kiện` (ghi rõ phạm vi) / `Tạm đình chỉ toàn bộ` / `Không được xét thầu mới`. Quy tắc suy ra: (a) có ≥ 01 CC `Mất hiệu lực` → `Tạm dừng có điều kiện` (phạm vi của CC đó) cho tới khi CC xác minh lại hiệu lực; (b) có cờ `Tạm đình chỉ` đang hiệu lực → `Tạm đình chỉ toàn bộ`; (c) có Incident FAT trong kỳ → `Tạm đình chỉ toàn bộ` chờ điều tra + quyết định A1; (d) % Induction < 100% (có người vào công trường chưa induction) → `Tạm dừng có điều kiện` với nhóm lao động liên quan (khóa mềm theo vai trò, KPI-D8); (e) Performance Rating hạng D trong 1 kỳ → `Không được xét thầu mới` (công việc đang dở chỉ tiếp tục nếu A1 quyết bằng văn bản). | `CriticalControl`, cờ đình chỉ, `Incident`, `Worker.inductionCompleted`, Performance Rating. | Mọi quyết định cho làm việc / dừng việc / xét thầu mới đều đọc đầu ra này. Người quyết: A1 (`Tạm đình chỉ toàn bộ`), A2 (`Tạm dừng có điều kiện` theo phạm vi). |
| 4 | **Contractual Status** (Trạng thái hợp đồng) | `Bình thường` / `Yêu cầu HSEIP` / `Đề xuất Do Not Use` / `Do Not Use`. Quy tắc suy ra: hạng C trong 1 kỳ → `Yêu cầu HSEIP` (kế hoạch cải tiến có deadline trước khi xét thầu tiếp); đủ một điều kiện Do Not Use (§3.4) → `Đề xuất Do Not Use`; cấp có thẩm quyền hợp đồng/Giám đốc Dự án quyết bằng văn bản (sau khi A6 đánh giá + A1 đưa ra ý kiến HSE — OWNER DECISION V1.1 Q3) → `Do Not Use` (khóa khỏi danh sách mời thầu cho tới khi có quyết định gỡ bằng văn bản của cùng cấp). | Performance Rating, TRIR lăn 12 tháng + NCR Major quá hạn, `Incident` (FAT), 23 lỗi nghiêm trọng cấp tổ chức (NSRP-0230 Phụ lục 1). | Mời thầu lần sau, danh sách đủ điều kiện, hợp đồng. Người quyết Do Not Use / ngoại lệ: cấp có thẩm quyền hợp đồng/Giám đốc Dự án (A6 đánh giá, A1 ý kiến HSE) — xem §3.4. |

> **Thay đổi V1.1 — cơ chế G-1/G-2/G-3 đã bị thay thế bằng thiết kế 4 đầu ra riêng biệt nêu trên.**
>
> **Cơ chế cũ (V1.0 — ĐÃ XÓA, không còn hiệu lực):** G-1 khóa hạng tối đa C khi có CC mất hiệu lực; G-2 khóa hạng tối đa D khi có tử vong (FAT); G-3 khóa hạng tối đa C khi có cờ tạm đình chỉ. Cả ba đều là "khóa hạng": lấy một sự kiện an toàn/hợp đồng và ép nó thành một hạng điểm, rồi mọi quyết định (thầu sau, thưởng/phạt, Do Not Use, cho làm việc) đều đọc từ hạng đó.
>
> **Cơ chế mới (V1.1 — thay thế):** không còn khóa hạng. Mỗi sự kiện cũ đi đúng đầu ra của nó:
>
> | Sự kiện | Cơ chế cũ (đã xóa) | Cơ chế mới V1.1 |
> |---|---|---|
> | CC mất hiệu lực (G-1 cũ) | Khóa hạng tối đa C | Critical Control Status ghi "01 CC mất hiệu lực" + Operating Eligibility "Tạm dừng có điều kiện (phạm vi CC đó)" + Stop Work theo phạm vi; Performance Rating chỉ giảm qua điểm band nhóm Critical Control Performance (có CC mất hiệu lực → 0đ, §3.2) — hạng cuối vẫn là kết quả số học, không bị khóa |
> | Tử vong FAT (G-2 cũ) | Khóa hạng tối đa D | Operating Eligibility "Tạm đình chỉ toàn bộ" chờ điều tra + quyết định A1; Contractual Status "Đề xuất Do Not Use"; TRIR/LTIR hiển thị riêng (§3.6). Performance Rating vẫn tính từ 5 thành phần quy trình (không đặt hạng bằng mệnh lệnh) |
> | Cờ tạm đình chỉ (G-3 cũ) | Khóa hạng tối đa C | Chính cờ đó LÀ Operating Eligibility "Tạm đình chỉ toàn bộ" — trạng thái vận hành, không phải hạng điểm; Performance Rating vẫn tính để lưu hồ sơ nhưng ghi rõ "không dùng để xét thầu trong thời gian đình chỉ" |
>
> **Vì sao thay:** (1) một hạng duy nhất không phân biệt được "làm tốt nhưng đang dừng việc vì CC hỏng" với "làm tệ toàn diện" — hai trường hợp cần hai quyết định khác nhau; (2) khóa hạng tự động biến một phán xét cần con người (tử vong → Do Not Use) thành một con số, trong khi quyết định đó phải do A1 + Giám đốc Dự án bằng văn bản; (3) tách đầu ra giữ được nguyên tắc không bù trừ mà không cần khóa: an toàn vận hành được bảo vệ bởi Eligibility + Stop Work (tác động ngay, theo phạm vi), còn hạng hiệu quả giữ vai trò đo hiệu quả so sánh được giữa các nhà thầu.

### 3.4. Performance Rating — xếp hạng, nâng/hạ hạng, Do Not Use

**Xếp hạng theo điểm (chỉ áp cho đầu ra Performance Rating):**

| Hạng | Điểm tổng | Ý nghĩa |
|---|---|---|
| A (Xuất sắc) | ≥ `NGUONG_HANG_A` [90 — PROPOSED] | Ưu tiên mời thầu lần sau; được xét giảm tần suất monitoring (không giảm verification của nhà thầu). |
| B (Tốt) | ≥ `NGUONG_HANG_B` [75 — PROPOSED] và < 90 | Đủ điều kiện thầu tiếp bình thường. |
| C (Cần cải thiện) | ≥ `NGUONG_HANG_C` [60 — PROPOSED] và < 75 | Phải có kế hoạch cải tiến (HSEIP) có deadline trước khi được xét thầu tiếp (Contractual Status → `Yêu cầu HSEIP`); tăng tần suất monitoring. |
| D (Không đạt) | < 60 | Không được xét thầu tiếp cho tới khi khắc phục xong + tái đánh giá đạt tối thiểu C (Operating Eligibility → `Không được xét thầu mới`); xem xét Do Not Use (§3.4 dưới đây). |

**Nâng/hạ hạng giữa các kỳ (quy tắc 2 kỳ liên tiếp — chỉ tác động hồ sơ năng lực tiền kiểm, không tác động tư cách vận hành):**

- `IF (nhà thầu ở hạng C trong 2 kỳ liên tiếp) THEN (hạ một hạng trong hồ sơ năng lực — ghi vào Prequalification — và yêu cầu HSEIP mới trước kỳ sau).`
- `IF (nhà thầu ở hạng A trong 2 kỳ liên tiếp) THEN (nâng hạng năng lực trong hồ sơ tiền kiểm; được xét ưu tiên mời thầu).`
- `IF (nhà thầu ở hạng D trong 1 kỳ) THEN (đình chỉ xét thầu mới ngay; chỉ được làm tiếp công việc đang dở nếu A1 quyết bằng văn bản).`

**Do Not Use (quy tắc hình thức — thuộc đầu ra Contractual Status, §3.3):**

> `IF (hạng D trong 2 kỳ liên tiếp) OR (FAT trong kỳ) OR (TRIR lăn 12 tháng > NGUONG_DNU_TRIR [0,50 — PROPOSED] AND có NCR Major quá hạn > 0) OR (23 lỗi nghiêm trọng — NSRP-0230 Phụ lục 1 — ở cấp tổ chức, không phải cá nhân, lặp lại sau khi đã bị cảnh cáo) THEN (đề xuất Do Not Use; quyết định cuối cùng thuộc về cấp có thẩm quyền hợp đồng/Giám đốc Dự án, bằng văn bản, sau khi A6 đánh giá + A1 đưa ra ý kiến HSE — OWNER DECISION V1.1 Q3) AND (nhà thầu bị khóa khỏi danh sách mời thầu cho tới khi có quyết định gỡ bằng văn bản của cùng cấp đã quyết).`
>
> Ngoại lệ Do Not Use (học BP CMON — nghiên cứu §3.4): chỉ cấp có thẩm quyền hợp đồng/Giám đốc Dự án được quyết ngoại lệ (A6 đánh giá, A1 ý kiến HSE), từng trường hợp, có lý do bằng văn bản + điều kiện khắc phục + thời hạn; người không có quyền bấm ngoại lệ phải bị hệ thống chặn (xem test TC-7.x trong `11-test-nghiep-vu-e2e.md`).

**Lưu ý:** thang kỷ luật 4 bậc + quy tắc 3 lần + 23 lỗi nghiêm trọng = sa thải ngay (NSRP-0230, VERIFIED) áp cho **vi phạm cá nhân** (`DisciplinaryAction`). Do Not Use áp cho **nhà thầu như tổ chức** — hai cơ chế khác nhau, không dùng số lần vi phạm cá nhân để tự động kết luận Do Not Use cho cả nhà thầu nếu chưa qua đánh giá tổ chức.

### 3.5. STATE MACHINE KIỂM SOÁT TRỌNG YẾU (V1.1 — P0-05)

State machine **độc lập cho từng kiểm soát trọng yếu**: mỗi `CriticalControl` có trạng thái riêng; trạng thái của CC này không kéo theo CC khác. Một CC chỉ ở một trạng thái tại một thời điểm; mọi chuyển đổi ghi vào `AuditTrailEntry` (trạng thái cũ → mới, người chuyển, thời gian, bằng chứng, lý do).

**Tên trạng thái theo OWNER DECISION V1.1 Q-KT5** (mở rộng state machine): Chưa xác minh / Có hiệu lực / Suy giảm / Mất hiệu lực / **Chờ xác minh lại** / Hết hiệu lực. Yêu cầu sửa P0-05 gọi trạng thái thứ năm là "chờ kiểm chứng lại" — hai tên đồng nghĩa, dùng tên theo Q-KT5 làm chuẩn trong toàn bộ hồ sơ V1.1.

**Lịch sử kiểm chứng từng CC (Q-KT5):** mỗi lần kiểm chứng (lần đầu, định kỳ, lấy mẫu, xác minh lại) ghi một bản ghi lịch sử: ngày, người xác minh, kết quả từng tiêu chí trong checklist, bằng chứng, trạng thái trước → sau. Lịch sử này là bằng chứng cho điểm nhóm Critical Control Performance (§3.2) và cho audit; không xóa bản ghi lịch sử.

**Sáu trạng thái:**

| Trạng thái | Định nghĩa |
|---|---|
| `Chưa xác minh` | CC mới đăng ký (hoặc sau thay đổi thiết kế/phạm vi qua MoC) và chưa từng được kiểm chứng. Chưa biết hiệu lực — không được giả định là hiệu lực. |
| `Có hiệu lực` | Tất cả tiêu chí hiệu lực tối thiểu bắt buộc trong checklist của CC đều đạt tại lần kiểm chứng gần nhất, và lần kiểm chứng đó còn trong chu kỳ (`CC_KIEM_CHUNG_DINH_KY_NGAY` [30 ngày — PROPOSED]). |
| `Suy giảm` | Chức năng chính của CC **vẫn chứng minh được** (đạt tiêu chí bắt buộc), nhưng một yếu tố dự phòng/dự trữ suy giảm, **và** đã có biện pháp bù trừ được xác minh đang hiệu lực. Trạng thái có thời hạn tối đa `CC_SUY_GIAM_TOI_DA_NGAY` [7 ngày — PROPOSED]. |
| `Mất hiệu lực` | ≥ 01 tiêu chí hiệu lực tối thiểu bắt buộc không đạt, hoặc có bằng chứng (sự cố/NCR Major) chứng minh CC đã không hoạt động. |
| `Chờ xác minh lại` | Nhà thầu báo đã khắc phục xong và đang chờ xác minh lại; hoặc CC đã quá chu kỳ kiểm chứng định kỳ mà chưa xác minh lại. Trạng thái chờ — không phải trạng thái hiệu lực. |
| `Hết hiệu lực` | CC không còn áp dụng: phạm vi công việc kết thúc, CC bị thay thế bằng CC mới qua MoC, hoặc CC tạm thời được tháo dỡ khi rút quân. Trạng thái cuối — không kích hoạt lại được. |

**Tiêu chí hiệu lực tối thiểu (áp dụng chung; checklist chi tiết từng CC do A6 phê duyệt — PROPOSED):** (1) yếu tố vật lý của CC có mặt và hoạt động được; (2) hiệu chuẩn/chứng nhận còn hạn, nếu CC phụ thuộc thiết bị đo/kiểm định; (3) quy trình/SWMS liên quan còn hiện hành và đang được tuân thủ; (4) người có năng lực được phân công vận hành/giám sát CC; (5) lần kiểm chứng gần nhất còn trong chu kỳ 30 ngày. Một CC là `Có hiệu lực` khi và chỉ khi tất cả tiêu chí bắt buộc đều đạt. Checklist của từng CC ghi rõ tiêu chí nào là bắt buộc (không đạt → `Mất hiệu lực`) và tiêu chí nào là dự phòng (không đạt nhưng chức năng chính vẫn đạt + có biện pháp bù trừ → `Suy giảm`).

**Bảng chuyển đổi (đầy đủ):**

| # | Từ → Đến | Điều kiện kích hoạt | Bằng chứng bắt buộc | Người xác minh / quyết | Phạm vi ảnh hưởng |
|---|---|---|---|---|---|
| T-01 | (mới) → `Chưa xác minh` | Đăng ký CC mới; MoC tạo CC mới; CC sau thay đổi thiết kế/phạm vi | Đăng ký CC + checklist kiểm chứng đã phê duyệt | A6 (phê duyệt đăng ký) | Công việc thuộc phạm vi CC **không được cấp phép** cho tới khi xác minh xong |
| T-02 | `Chưa xác minh` → `Có hiệu lực` | Kiểm chứng lần đầu: tất cả tiêu chí bắt buộc đạt | Biên bản kiểm chứng (ngày, người, checklist từng mục, ảnh nếu có) | B1/B2/B3 hiện trường; A3/A8/SEC với CC chuyên ngành | Công việc thuộc phạm vi được phép |
| T-03 | `Chưa xác minh` → `Suy giảm` | Kiểm chứng lần đầu: chức năng chính đạt, yếu tố dự phòng suy giảm, biện pháp bù trừ đã xác minh | Biên bản kiểm chứng + mô tả yếu tố suy giảm + biện pháp bù trừ | B1/B2/B3 + **A6 xác nhận (bắt buộc với mọi chuyển vào `Suy giảm`)** | Làm việc tiếp chỉ trong phạm vi còn được bao phủ + biện pháp bù trừ đang hiệu lực + tăng tần suất kiểm chứng; tối đa 7 ngày |
| T-04 | `Chưa xác minh` → `Mất hiệu lực` | Kiểm chứng lần đầu: ≥ 01 tiêu chí bắt buộc không đạt | Biên bản kiểm chứng ghi rõ mục không đạt | B1/B2/B3 | Không cấp phép công việc thuộc phạm vi; Stop Work nếu công việc đã chạy |
| T-05 | `Có hiệu lực` → `Suy giảm` | Kiểm chứng định kỳ/lấy mẫu phát hiện suy giảm (chức năng chính vẫn đạt + biện pháp bù trừ) | Biên bản kiểm chứng + mô tả yếu tố suy giảm + biện pháp bù trừ | B1/B2/B3 + **A6 xác nhận** | Như T-03; đồng hồ 7 ngày bắt đầu chạy |
| T-06 | `Có hiệu lực` → `Mất hiệu lực` | Kiểm chứng phát hiện ≥ 01 tiêu chí bắt buộc không đạt; hoặc sự cố/NCR Major chứng minh CC không hoạt động | Biên bản kiểm chứng / báo cáo sự cố / NCR | B1/B2/B3 (phát hiện); A6 xác nhận trạng thái | **DỪNG VIỆC NGAY** trong phạm vi (Stop Work); Operating Eligibility → `Tạm dừng có điều kiện`; nhóm Critical Control Performance 0đ (band D) |
| T-07 | `Có hiệu lực` → `Chờ xác minh lại` | Quá chu kỳ kiểm chứng định kỳ 30 ngày mà chưa xác minh lại | Hệ thống tự chuyển theo ngày (ghi log tự động) | Hệ thống | Công việc thuộc phạm vi **TẠM DỪNG** cho tới khi xác minh lại xong (không chứng minh được hiệu lực = không được giả định hiệu lực) |
| T-08 | `Suy giảm` → `Chờ xác minh lại` | Nhà thầu báo đã khôi phục xong; hoặc hết 7 ngày tối đa mà chưa khôi phục (tự động + leo thang A2) | Báo cáo khắc phục / log hệ thống | Nhà thầu báo + hệ thống | Công việc thuộc phạm vi tạm dừng cho tới khi xác minh lại (nếu do hết hạn 7 ngày: dừng cả phần việc đang chạy bằng biện pháp bù trừ) |
| T-09 | `Suy giảm` → `Mất hiệu lực` | Xác minh lại phát hiện chức năng chính không còn đạt; hoặc biện pháp bù trừ mất hiệu lực | Biên bản kiểm chứng | B1/B2/B3 + A6 xác nhận | Dừng việc ngay trong phạm vi |
| T-10 | `Mất hiệu lực` → `Chờ xác minh lại` | Nhà thầu báo đã khắc phục xong, kèm bằng chứng khắc phục | Báo cáo khắc phục + bằng chứng (ảnh, chứng chỉ hiệu chuẩn mới, biên bản thử lại) | Nhà thầu báo; A10 ghi nhận | Công việc vẫn dừng cho tới khi xác minh lại đạt |
| T-11 | `Chờ xác minh lại` → `Có hiệu lực` | Xác minh lại đạt tất cả tiêu chí bắt buộc | Biên bản xác minh lại | B1/B2/B3 + **A6 xác nhận (bắt buộc với mọi lần gỡ trạng thái `Mất hiệu lực`)** | Gỡ dừng việc trong phạm vi (A2/A1 quyết gỡ Stop Work theo RACI §5); Operating Eligibility khôi phục |
| T-12 | `Chờ xác minh lại` → `Suy giảm` | Xác minh lại: chức năng chính đạt nhưng còn yếu tố suy giảm + biện pháp bù trừ | Biên bản xác minh lại + mô tả yếu tố suy giảm + biện pháp bù trừ | B1/B2/B3 + A6 xác nhận | Như T-03 |
| T-13 | `Chờ xác minh lại` → `Mất hiệu lực` | Xác minh lại không đạt tiêu chí bắt buộc | Biên bản xác minh lại ghi rõ mục không đạt | B1/B2/B3 + A6 xác nhận | Công việc vẫn dừng; quay lại T-10 |
| T-14 | `Chưa xác minh` / `Có hiệu lực` / `Suy giảm` / `Chờ xác minh lại` → `Hết hiệu lực` | Phạm vi công việc kết thúc; CC bị thay thế bằng CC mới qua MoC; CC tạm thời tháo dỡ khi rút quân | Biên bản đóng phạm vi / MoC đã phê duyệt | A6 xác nhận | Rút khỏi kế hoạch kiểm chứng; lưu lịch sử để audit |
| T-15 | `Mất hiệu lực` → `Hết hiệu lực` | Chỉ khi phạm vi công việc kết thúc (không làm nữa) | Biên bản đóng phạm vi + lý do | A6 xác nhận | Như T-14. **Không dùng `Hết hiệu lực` để "xóa" một CC mất hiệu lực đang còn phạm vi làm việc** |

**Chuyển đổi bị cấm (hệ thống chặn):** `Suy giảm` → `Có hiệu lực` trực tiếp (phải qua `Chờ xác minh lại`); `Mất hiệu lực` → `Có hiệu lực` trực tiếp (phải qua `Chờ xác minh lại`); `Hết hiệu lực` → bất kỳ trạng thái nào (trạng thái cuối; muốn dùng lại phải đăng ký CC mới). Quá hạn xác minh lại (`CC_XAC_MINH_LAI_SLA_NGAY` [7 ngày — PROPOSED]) mà nhà thầu chưa báo khắc phục xong thì **leo thang A2/A6, không tự đổi trạng thái** — quá hạn là lỗi quy trình, không phải bằng chứng kỹ thuật; trạng thái chỉ đổi khi có bằng chứng kiểm chứng.

> **QUY TẮC CỨNG — Suy giảm KHÔNG phải ngoại lệ cho điều kiện an toàn bắt buộc.** Trạng thái `Suy giảm` chỉ ghi nhận tình trạng của CC; nó **không bao giờ** cho phép làm việc mà điều kiện an toàn bắt buộc yêu cầu kiểm soát đầy đủ. Cụ thể: (a) nếu công việc có điều kiện bắt buộc phải có CC đầy đủ hiệu lực (ví dụ: hàn cắt bắt buộc phải có giám sát khí; làm việc trên cao bắt buộc phải có hệ thống chống rơi đầy đủ) thì CC `Suy giảm` **không đủ điều kiện** cho công việc đó — công việc dừng cho tới khi CC khôi phục `Có hiệu lực`, bất kể đã có biện pháp bù trừ; (b) biện pháp bù trừ chỉ được chấp nhận khi nó bao phủ đúng điều kiện bắt buộc đó **và** đã được xác minh **và** A6 đã xác nhận bằng văn bản trong hệ thống — biện pháp bù trừ không được xác minh hoặc không bao phủ đúng điều kiện bắt buộc thì CC đó là `Mất hiệu lực`, không phải `Suy giảm`; (c) không ai — kể cả A1 — được phê duyệt ngoại lệ "cứ làm đi dù CC suy giảm" cho một điều kiện an toàn bắt buộc; hệ thống chặn việc cấp phép trong trường hợp này. Quy tắc này đứng trên mọi quy tắc khác trong file này.

**Ví dụ CC-10 đã sửa (V1.1 — P0-05):**

- **Bản cũ (V1.0 — SAI):** CC-10 "Giám sát khí dễ cháy — khu vực hàn cắt Z3" (EPC-03) ghi trạng thái `Suy giảm (cần theo dõi)` với bằng chứng "1 máy đo khí hết hạn hiệu chuẩn 02/12 — chưa mất hiệu lực nhưng phải khắc phục trong 7 ngày".
- **Vì sao sai (3 lý do):** (1) hiệu chuẩn còn hạn là **tiêu chí bắt buộc** của kiểm soát "giám sát khí" — số đo của máy hết hạn hiệu chuẩn không chứng minh được gì, nên chức năng chính **không đạt** → phải là `Mất hiệu lực`, không phải `Suy giảm` (vì `Suy giảm` đòi hỏi chức năng chính vẫn chứng minh được); (2) "khắc phục trong 7 ngày" ngầm cho phép hàn cắt tiếp tục 7 ngày với máy đo không đáng tin — vi phạm quy tắc cứng trên (giám sát khí là điều kiện bắt buộc của hàn cắt trong Z3); (3) ví dụ cũ không nêu người xác minh lại và phạm vi ảnh hưởng.
- **Bản sửa (V1.1):** CC-10 → **`Mất hiệu lực`** (chuyển T-06: kiểm chứng 09/12 bởi B2 phát hiện tiêu chí bắt buộc "hiệu chuẩn còn hạn" không đạt — máy đo khí hết hạn hiệu chuẩn 02/12). Hệ quả: **DỪNG NGAY** công việc hàn cắt trong khu vực Z3 cho tới khi có máy đo khí đã hiệu chuẩn còn hạn (dùng máy dự phòng đã hiệu chuẩn hoặc hiệu chuẩn lại máy hiện tại) và CC-10 xác minh lại đạt (T-10 → T-11: B2 xác minh lại + A6 xác nhận). EPC-03: Critical Control Status ghi "01 CC mất hiệu lực"; Operating Eligibility → `Tạm dừng có điều kiện` (hàn cắt Z3); nhóm Critical Control Performance của EPC-03 là 0đ (band D — có CC mất hiệu lực). (Đặc tả patch dữ liệu cho CC-10 xem báo cáo bàn giao V1.1 — file `10-mock-data.json` do worker khác áp dụng.)
- **Ví dụ `Suy giảm` đúng chuẩn (mới V1.1):** CC-03 "Hệ thống chống rơi — làm việc trên cao Z3" (EPC-03): 1/6 điểm neo không đạt kiểm tra, 5 điểm còn lại đã xác minh đạt; chức năng chính (chống rơi cho người làm việc trên cao trong vùng) vẫn đạt trong vùng được bao phủ bởi 5 điểm neo đạt; biện pháp bù trừ: chỉ làm việc trong vùng 5 điểm neo đạt + B2 kiểm tra đầu ca; trạng thái `Suy giảm`, A6 xác nhận; khôi phục trong 7 ngày hoặc chuyển `Chờ xác minh lại` + leo thang A2. (Đặc tả patch dữ liệu cho CC-03 — mục tùy chọn — xem báo cáo bàn giao V1.1.)

**Đối chiếu file liên quan (cập nhật wave 2, 11/12/2026):** file `06-workflow-state-machine.md` §0.4 đã viết lại theo state machine CC 6 trạng thái của §3.5 này. File `10-kich-ban-du-lieu-gia-lap.md` và `11-test-nghiep-vu-e2e.md` viện dẫn quy tắc chặn G-1/G-2/G-3 và ví dụ CC-10 cũ — vẫn cần cập nhật theo V1.1 (ngoài phạm vi wave 2, xem báo cáo bàn giao).

### 3.6. Hiển thị riêng TRIR/LTIR (V1.1)

TRIR và LTIR hiển thị **cạnh nhau, riêng khỏi hạng Performance Rating**, trên cùng màn hình scorecard:

- **Cùng mẫu số:** tổng giờ làm việc (đã khử trùng lặp theo §6) — cùng kỳ (lăn 12 tháng + YTD), cùng đơn vị (ca / 200.000 giờ).
- **Cùng nhãn chất lượng dữ liệu:** nguồn giờ (báo cáo EPC/NTP); trạng thái khử trùng lặp (còn/không còn mục `Nghi ngờ trùng` chưa xử lý); độ đầy đủ (số tuần có đủ báo cáo giờ / tổng số tuần trong kỳ); người chốt số liệu + ngày chốt. Nếu còn mục nghi ngờ trùng chưa xử lý → TRIR/LTIR hiển thị cờ "chưa chốt — số tạm tính" và không dùng làm căn cứ Do Not Use cho tới khi xử lý xong.
- **Tác động:** TRIR/LTIR không chấm vào Performance Rating; chúng tác động tới Contractual Status qua quy tắc Do Not Use (§3.4) và phân tích xu hướng; TRIR vượt `NGUONG_TRIR_MUC_TIEU` → cờ đỏ cấp dự án.

### 3.7. Ví dụ số minh họa — GIẢ ĐỊNH (EPC-02, tháng T18, thiết kế V1.1)

Nhà thầu EPC-02 (Bồn chứa LNG & tái hóa khí, Z2), tháng T18 (GIẢ ĐỊNH). Điểm thành phần theo band §3.2 (GIẢ ĐỊNH — KPI chính từng nhóm):

| Thành phần | KPI chính (GIẢ ĐỊNH) | Band → Điểm (0–100) | Trọng số | Đóng góp |
|---|---|---|---|---|
| Critical Control Performance | 4/5 CC hiệu lực; 1 CC mất hiệu lực (CC-07) → band D | 0 | 30 | 0 |
| Verification, Monitoring & Assurance | % Verification 92% → band A (≥ 90%) | 100 | 25 | 25,0 |
| Control of Work & SIMOPS | % PTW tuân thủ 88% → band B (80–<90%) | 75 | 15 | 11,25 |
| NCR/CAPA & Corrective Action Effectiveness | % NCR đóng đúng hạn 85% → band B; không tái phát NCR Major | 75 | 15 | 11,25 |
| Competency, Training & Contractual Compliance | % chứng chỉ còn hiệu lực 94% → band A | 100 | 15 | 15,0 |
| **Điểm tổng Performance Rating** | | | | **62,5 → hạng C (Cần cải thiện) theo điểm** |

**Bốn đầu ra của EPC-02, tháng T18:**

| # | Đầu ra | Giá trị |
|---|---|---|
| 1 | Performance Rating | **C (62,5 điểm).** Hạng C đến từ phép cộng band điểm (§3.2), **không phải từ khóa hạng**. So sánh V1.0: V1.0 cho hạng B theo điểm (84,95 — nội suy tuyến tính) rồi khóa xuống C bằng G-1; V1.1 cho hạng C trực tiếp từ band điểm — cùng chữ C, khác cơ chế và khác ý nghĩa (điểm 62,5 phản ánh đúng hiệu quả theo band minh bạch, không bị khóa; thành phần CC 0đ vì có CC mất hiệu lực — theo Q6 kiểm soát trọng yếu phải đáp ứng đầy đủ). |
| 2 | Critical Control Status | **01 CC mất hiệu lực** (CC-07 "Cô lập năng lượng (LOTO) — hệ thống điện tạm Z2": kiểm tra lấy mẫu 10/12 — 2/5 khóa LOTO không có thẻ, 1 mạch chưa cô lập nhưng đã cấp PTW điện) / 04 CC hiệu lực / 00 suy giảm — cờ đỏ CRITICAL CONTROL INEFFECTIVE, phạm vi ảnh hưởng: hệ thống điện tạm Z2. |
| 3 | Operating Eligibility | **Tạm dừng có điều kiện** — dừng công việc điện tạm Z2 cho tới khi CC-07 xác minh lại hiệu lực (Stop Work SW-014 đang hiệu lực); các phạm vi khác của EPC-02 tiếp tục làm việc. |
| 4 | Contractual Status | **Bình thường** — chưa đủ điều kiện đề xuất Do Not Use; hạng C 1 kỳ → **Yêu cầu HSEIP** có deadline trước khi xét thầu tiếp. |

**TRIR/LTIR hiển thị riêng (GIẢ ĐỊNH):** TRIR **0,34** / LTIR **0,17** trên 200.000 giờ (lăn 12 tháng); mẫu số: tổng giờ làm việc EPC-02 lăn 12 tháng ≈ **1.176.471 giờ** (GIẢ ĐỊNH — suy ra từ 2 ca ghi nhận × 200.000 / 0,34; không phải số đo); thành phần ca: 1 LTI + 1 MTC (GIẢ ĐỊNH). Chất lượng dữ liệu: giờ đã qua kiểm soát trùng lặp §6, không còn mục nghi ngờ trùng chưa xử lý tại thời điểm chốt; người chốt + ngày chốt ghi kèm khi xuất bản. **Đính chính V1.1:** bản V1.0 ghi LTIR 0,11 — không tương thích với mẫu số giờ khi TRIR 0,34 và 2 ca ghi nhận (LTIR 0,11 ứng với 0,65 ca LTI — không phải số nguyên); V1.1 sửa thành **0,17** (1 ca LTI × 200.000 / 1.176.471). Việc hiển thị riêng cùng mẫu số chính là để bắt được mâu thuẫn số học kiểu này.

### 3.8. Quy tắc tổng hợp từ hợp đồng lên pháp nhân (V1.1 — PROPOSED)

Scorecard chấm **theo hợp đồng trước** (`contracts[].scorecard`), rồi tổng hợp lên cấp pháp nhân (`scorecardCompany[]`) — theo ghi chú trong `10-mock-data.json` (meta.changelogV11: "quy tắc tổng hợp do file 09 quy định"). Một pháp nhân có thể có nhiều hợp đồng (ví dụ NTP-02 làm cho cả EPC-02 và EPC-03). Quy tắc tổng hợp:

| Đầu ra | Quy tắc tổng hợp lên pháp nhân |
|---|---|
| Performance Rating | Điểm từng nhóm = **trung bình có trọng số theo giờ làm việc** của điểm band nhóm đó qua các hợp đồng của pháp nhân; điểm tổng tính lại từ 5 điểm nhóm đã tổng hợp theo công thức §3.2; hạng theo ngưỡng §3.4. (Ví dụ: pháp nhân có 1 hợp đồng thì điểm pháp nhân = điểm hợp đồng đó.) |
| Critical Control Status | **Cộng gộp**: số lượng CC theo từng trạng thái cộng dồn qua các hợp đồng; danh sách CC không hiệu lực gộp lại kèm hợp đồng/phạm vi. |
| Operating Eligibility | **Lấy mức hạn chế nhất** trong các hợp đồng: `Tạm đình chỉ toàn bộ` > `Tạm dừng có điều kiện` > `Không được xét thầu mới` > `Được phép làm việc`. Phạm vi ghi rõ theo từng hợp đồng bị hạn chế. |
| Contractual Status | **Lấy mức nặng nhất** trong các hợp đồng: `Do Not Use` > `Đề xuất Do Not Use` > `Yêu cầu HSEIP` > `Bình thường`. |
| TRIR/LTIR | Tính lại từ **tổng số ca và tổng số giờ** cộng dồn qua các hợp đồng của pháp nhân (cùng mẫu số giờ, cùng kỳ) — không lấy trung bình các TRIR hợp đồng. |

Trường `hardGateLocked` trong `contracts[].scorecard` và `scorecardCompany[]` **bị xóa từ V1.1** (cơ chế khóa hạng G-1/G-2/G-3 đã xóa — xem §3.3); thay bằng cấu trúc 4 đầu ra ở §3.3 (đặc tả patch dữ liệu xem báo cáo bàn giao V1.1).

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
| **Thời gian leo thang / hành động** | Kích hoạt ngay khi chạm ngưỡng 2 tuần liên tiếp: huy động tư vấn giám sát dự phòng (khung đã ký sẵn — cơ chế chi tiết: file `12-phan-tich-workload.md` §6.3 V1.1, điều kiện kích hoạt T1–T5) / DCC BQLDA hỗ trợ A10 / dời việc trọng yếu qua điều phối SIMOPS. Không được "làm mù" — việc trọng yếu không có người chứng kiến thì dời lịch (v4-review §7.2). |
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
| Chấm scorecard tháng (4 đầu ra §3.3) | A | C | C | R | C | R (dữ liệu) | C | I | A6 chủ trì chấm; A1 phê duyệt |
| Quyết Do Not Use / ngoại lệ (Contractual Status §3.3–§3.4) | C (ý kiến HSE) | C | — | R (đánh giá) | — | I | C | I | Quyết cuối: cấp có thẩm quyền hợp đồng/Giám đốc Dự án (OWNER DECISION V1.1 Q3: A6 đánh giá, A1 ý kiến HSE, cấp hợp đồng/GĐDA quyết) |
| Xác minh lại CC sau khắc phục (T-10 → T-11: `Mất hiệu lực` → `Chờ xác minh lại` → `Có hiệu lực`) | I | A | C | R (xác nhận) | — | I | R (xác minh) | R (khắc phục) | B1/B2/B3 xác minh hiện trường + A6 xác nhận; A2/A1 quyết gỡ Stop Work |
| Chuyển CC sang `Suy giảm` (T-03/T-05/T-12) | I | A | C | R (xác nhận — bắt buộc) | — | I | R (xác minh) | R (khắc phục/biện pháp bù trừ) | Không có xác nhận A6 thì hệ thống không cho chuyển sang `Suy giảm` |
| Quyết Operating Eligibility (tạm dừng có điều kiện / tạm đình chỉ toàn bộ / khôi phục) | A | R | C | C | — | I | C | I | A1 quyết `Tạm đình chỉ toàn bộ`; A2 quyết `Tạm dừng có điều kiện` theo phạm vi |
| Gỡ Stop Work | A | R | C | I | — | I | R (đề xuất) | I | Chỉ người có quyền mới gỡ (xem test TC-5.x) |
| Đóng NCR Major | A (phê duyệt đóng) | C | — | R (rà soát hồ sơ) | — | R (ghi) | R (xác minh — chuyên gia/trưởng khu có năng lực) | R (khắc phục) | OWNER DECISION V1.1 Q3: A6 rà soát hồ sơ, chuyên gia hoặc trưởng khu có năng lực xác minh, A1 hoặc người được ủy quyền hợp lệ phê duyệt đóng |
| Phê duyệt MoC | A | C | C | R | — | I | C | R (đề xuất) | A1 phê duyệt MoC thay đổi điều kiện đã phê duyệt |
| Sửa/xóa AuditTrailEntry | — | — | — | — | — | — | — | — | **KHÔNG AI được sửa/xóa** (xem §7) |
| Đổi ngưỡng tham số (bảng §0) | A | C | — | R (đề xuất) | — | R (cập nhật) | — | — | Đổi ngưỡng phải ghi lý do + ngày hiệu lực + người phê duyệt |

---

## 6. KIỂM SOÁT TRÙNG LẶP SỐ LIỆU EPC ↔ NHÀ THẦU PHỤ

Vấn đề: EPC báo cáo gộp cả lao động/giờ/sự cố của NTP; NTP cũng báo cáo riêng → cùng một người/giờ/sự cố bị đếm 2 lần → TRIR sai, giờ sai, scorecard sai. Đây là rủi ro dữ liệu lớn nhất của mô hình nhiều tầng thầu phụ.

### 6.1. Quy tắc phát hiện trùng lặp

**Khóa trùng lặp (duplicate key):**
- Lao động: `Worker.national_id_hmac` (HMAC có khóa bí mật ở backend, Q-KT6 — xem RC-15, file 05 §6) + ngày sinh — một người chỉ có một mã `Worker` duy nhất toàn dự án, dù đổi nhà thầu. **Không lưu, không đối chiếu bằng số CMND/hộ chiếu gốc dạng text thường; HMAC không được coi là dữ liệu ẩn danh.**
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
4. **Kiểm tra trước khi chốt tháng (checklist chốt KPI tháng):** (a) không còn bản ghi `Nghi ngờ trùng` chưa xử lý; (b) không còn CriticalControl nào ở trạng thái `Chưa xác minh` hoặc `Chờ xác minh lại` quá hạn SLA trong tháng (mọi CC phải có trạng thái xác định theo state machine §3.5; CC quá chu kỳ kiểm chứng định kỳ phải được xác minh lại hoặc ghi rõ lý do + người quyết); (c) mọi Incident trong tháng đã có trạng thái điều tra; (d) mọi NCR đến hạn đã có trạng thái đóng/quá hạn rõ ràng. Thiếu một mục → không chốt tháng, dashboard hiển thị "chưa chốt".
5. **Ngoại lệ duy nhất:** số liệu GIẢ ĐỊNH trong `10-mock-data.json` không cần qua checklist này (ghi rõ GIẢ ĐỊNH).

---

## 8. QUYẾT ĐỊNH CẦN ANH CHỐT (thuộc phạm vi file này)

| # | Quyết định | Gợi ý (để anh duyệt/sửa) |
|---|---|---|
| K-1 | Bộ ngưỡng tham số (§0) — đặc biệt `NGUONG_TRIR_MUC_TIEU` 0,18 và các ngưỡng KPI dẫn đầu 90%/95% | Giữ mặc định đề xuất trong bảng §0, hoặc sửa từng giá trị |
| K-2 | Bộ trọng số Performance Rating V1.1 theo OWNER DECISION V1.1 (b) — trạng thái DEMO PARAMETER (CC Performance 30 / Verification, Monitoring & Assurance 25 / Control of Work & SIMOPS 15 / NCR/CAPA & Corrective Action Effectiveness 15 / Competency, Training & Contractual Compliance 15) + ngưỡng hạng A/B/C (90/75/60) | Giữ bộ trọng số V1.1 cho MVP/demo; ngưỡng hạng chờ phê duyệt |
| K-3 | Mốc band điểm từng nhóm Performance Rating (90/80/60 — §3.2, PROPOSED) + kiểm thử biên tại các mốc + quy tắc N/A | Cần anh chốt cùng K-2 (hiện là TO BE CONFIRMED); công thức + ngưỡng mang phiên bản "Scorecard v1.1 — band scoring MVP" và phải kiểm thử biên trước khi dùng thật (quyết định (b)) |
| K-4 | Thiết kế 4 đầu ra riêng biệt thay thế G-1/G-2/G-3 (§3.3) — gồm quy tắc suy ra Operating Eligibility và Contractual Status | Chốt áp dụng thiết kế §3.3, hoặc sửa quy tắc suy ra từng đầu ra |
| K-8 | State machine kiểm soát trọng yếu 6 trạng thái (§3.5) + tham số `CC_XAC_MINH_LAI_SLA_NGAY` 7 ngày / `CC_SUY_GIAM_TOI_DA_NGAY` 7 ngày / `CC_KIEM_CHUNG_DINH_KY_NGAY` 30 ngày + quy tắc cứng "Suy giảm không phải ngoại lệ" | Giữ mặc định đề xuất, hoặc sửa từng tham số |
| K-9 | Hiển thị riêng TRIR/LTIR cùng mẫu số (giờ làm) + nhãn chất lượng dữ liệu (§3.6) | Giữ thiết kế §3.6 |
| K-5 | Ngưỡng Do Not Use `NGUONG_DNU_TRIR` 0,50 + ai quyết ngoại lệ | A1 + Giám đốc Dự án quyết; ngoại lệ từng trường hợp bằng văn bản |
| K-6 | Kênh cảnh báo (email/tin nhắn/dashboard) + người nhận từng cấp | Nhóm kiến trúc đề xuất kênh sau khi anh chốt danh sách người nhận |
| K-7 | Dung sai trùng lặp `DUNG_SAI_TRUNG_LAP_GIO` 8 giờ/người/tuần + thời hạn xử lý 7 ngày | Giữ mặc định, hoặc sửa |

---

*Hết file 09. File đi kèm: `10-kich-ban-du-lieu-gia-lap.md`, `10-mock-data.json`, `11-test-nghiep-vu-e2e.md`.*
