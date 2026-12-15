# 10 — KỊCH BẢN DỮ LIỆU GIẢ LẬP
## Contractor Command Center — LNG Nghi Sơn (phía chủ đầu tư)

| | |
|---|---|
| **Trạng thái** | **THIẾT KẾ — CHƯA PHÊ DUYỆT.** Tài liệu thiết kế, không phải số liệu thật. |
| **Ngày** | 11/12/2026 |
| **Nhóm** | Quy tắc – Dữ liệu – Kiểm thử |
| **File dữ liệu đi kèm** | `10-mock-data.json` (số tổng hợp) + `10-mock-transactions.json` (bản ghi giao dịch gốc — mới V1.1, Wave 2 Worker F1) — các số trong file .md này và 2 file .json **PHẢI khớp nhau** (đã kiểm chứng bằng script: 45 pháp nhân / 46 hợp đồng, 3.000 lao động, PTW 85 mở/7 quá hạn, NCR 23 mở/5 Major, 6 sự cố phải ghi nhận YTD, TRIR toàn dự án 0,25 / LTIR 0,0833; EPC-02: TRIR 0,34 / LTIR 0,17 / 1.176.471 giờ, Performance Rating C 62,5 — tính lại từ bản ghi gốc: 46/46 phép kiểm PASS, xem §10). |

## ⚠️ TUYÊN BỐ GIẢ ĐỊNH — ĐỌC TRƯỚC

**TOÀN BỘ số liệu trong file này là GIẢ ĐỊNH, chỉ dùng để chạy thử thiết kế** (kiểm thử luồng nghiệp vụ, thử quy tắc chặn cứng, thử wireframe/kiến trúc). Không có tên nhà thầu, tên người, số giờ, số sự cố nào trong file này là số liệu thật của dự án LNG Nghi Sơn. Danh sách nhà thầu thật chưa có (nghiên cứu §6.4 mục 1). Tên người trong Ban HSSE (trừ A1 Nguyễn Bá Thắng — tên thật của ứng viên Trưởng ban) đều là tên GIẢ ĐỊNH. Khi có danh sách thật, thay toàn bộ bộ dữ liệu này bằng dữ liệu thật và xóa tuyên bố này.

**Quy mô GIẢ ĐỊNH (dùng thống nhất toàn bộ dữ liệu mẫu):** 45 nhà thầu, 3.000 lao động ở cao điểm, 5 khu vực, 12 nhân sự Ban HSSE (V4-A) + SEC ngoài biên chế. Thời điểm snapshot GIẢ ĐỊNH: tháng T18 (Giai đoạn 2, cao điểm), ngày chốt 10–11/12/2026 (GIẢ ĐỊNH).

## Căn cứ (VERIFIED — trích đúng nguồn khi dùng)

- Công thức TRIR = (FAT+LTI+MTC+RWDC)×200.000/tổng giờ làm việc; LTIR = (FAT+LTI)×200.000/tổng giờ (NSRP-0001 §12.2).
- Mục tiêu 0 tử vong, TRIR <0,18 (NSRP-0001 §1.2 — PROPOSED làm chuẩn ngành, chưa có benchmark đối chiếu).
- Sự cố: thông báo ban đầu 4h / tạm thời 5 ngày / cuối cùng 20 ngày / hành động khắc phục 60 ngày (NSRP-0120 §6).
- Tỉ lệ HSE 1:50, giám sát 1:200, tổ trưởng 1:10, sơ cứu 1:50 (NSRP-0250 §5.6).
- HSSE Plan 30 ngày (0250 §8.7); SWMS ≥7 ngày (0250 §8.3); thẻ ID 7 ngày (0250 §8.2); lịch nhân lực ≥2 tháng (0250 §6).
- 23 lỗi nghiêm trọng = sa thải ngay (NSRP-0230 Phụ lục 1); thang kỷ luật 4 bậc + quy tắc 3 lần (NSRP-0230 §6–§7).

---

## 1. KHU VỰC VÀ GÓI THẦU (GIẢ ĐỊNH)

### 1.1. 5 khu vực (theo v4-review §3.2)

| Khu | Tên | Trưởng khu (V4-A) | Ghi chú |
|---|---|---|---|
| Z1 | Cảng & công trình biển | B3 (chuyên trách) | Thi công biển là chuyên ngành riêng |
| Z2 | Kho chứa & tái hóa khí LNG | B1 | Khu rủi ro cao nhất |
| Z3 | Khối nhà máy điện | B2 | Mật độ công việc cao nhất |
| Z4 | Hạ tầng / bãi tập kết / văn phòng | B1 · B2 · B3 chia theo địa bàn | Không có trưởng riêng |
| Z5 | Khu lưu trú & cộng đồng | A8 (y tế/lưu trú) + SEC (an ninh) + HR | Không phải khu thi công |

### 1.2. 5 gói EPC GIẢ ĐỊNH CỐ ĐỊNH (dùng thống nhất trong toàn bộ dữ liệu mẫu — các nhóm khác cũng dùng 5 gói này)

| Gói | Tên gói (GIẢ ĐỊNH) | Khu | Lao động cao điểm (GIẢ ĐỊNH) |
|---|---|---|---|
| EPC-01 | Cảng & bến | Z1 | 420 |
| EPC-02 | Bồn chứa LNG & tái hóa khí | Z2 | 560 |
| EPC-03 | Nhà máy điện | Z3 | 640 |
| EPC-04 | Hạ tầng, bãi tập kết & văn phòng | Z4 | 380 |
| EPC-05 | Khu lưu trú & tiện ích | Z5 | 260 |
| **Tổng 5 EPC** | | | **2.260** |

### 1.3. 40 nhà thầu phụ / nhà cung cấp còn lại (GIẢ ĐỊNH)

Mã NTP-01…NTP-40, tên GIẢ ĐỊNH, phân bổ theo khu vực/gói thầu như bảng §2. Tổng lao động 40 NTP = 740 người (GIẢ ĐỊNH). Tổng toàn dự án: 2.260 + 740 = **3.000 lao động ở cao điểm (GIẢ ĐỊNH)**.

---

## 2. DANH SÁCH 45 PHÁP NHÂN / 46 HỢP ĐỒNG (GIẢ ĐỊNH — cấu trúc V1.1 theo hợp đồng)

> **Ghi chú V1.1 — 11/12/2026 (Worker F1).** Bảng phẳng cũ (1 dòng = 1 nhà thầu, gộp vòng đời + tiền kiểm + stage-gate + scorecard vào cùng một hàng) đã LỖI THỜI so với mock V1.1 — Worker A đã flag đúng: từ V1.1, **pháp nhân ≠ hợp đồng** (file 05 P0-01: Contractor chỉ còn là pháp nhân; vòng đời + khu vực + quân số chuyển sang Contract; cây thầu phụ chuyển sang ContractRelationship). Mục này viết lại thành 3 bảng: **2A pháp nhân (45)** — chỉ thuộc tính cấp pháp nhân; **2B hợp đồng (46)** — vòng đời, stage-gate, quân số, PTW/NCR/sự cố, scorecard theo từng hợp đồng; **2C quan hệ thầu phụ (41)** — tóm tắt. Tiền kiểm là verdict của Prequalification theo từng hợp đồng, không phải thuộc tính của pháp nhân. Scorecard chấm theo hợp đồng trước rồi tổng hợp lên pháp nhân (file 09 §3.8). Số liệu chi tiết theo từng hợp đồng xem `10-mock-data.json` → `contracts[]` và bản ghi giao dịch gốc xem `10-mock-transactions.json` (§10).

### 2A. 45 pháp nhân (GIẢ ĐỊNH — toàn bộ bảng này là GIẢ ĐỊNH)

| Mã | Pháp nhân (GIẢ ĐỊNH) | Loại | Số hợp đồng | Do Not Use |
|---|---|---|---|---|
| EPC-01 | EPC Cảng & Bến — Liên danh Cảng Nghi Sơn | EPC | 1 | Không |
| EPC-02 | EPC Bồn chứa LNG & Tái hóa khí — Liên danh Bồn LNG | EPC | 1 | Không |
| EPC-03 | EPC Nhà máy điện — Liên danh Điện Nghi Sơn | EPC | 1 | Không |
| EPC-04 | EPC Hạ tầng, Bãi tập kết & Văn phòng | EPC | 1 | Không |
| EPC-05 | EPC Khu lưu trú & Tiện ích | EPC | 1 | Không |
| NTP-01 | NTP Giàn giáo & Tiếp cận trên cao | NTP | 1 | Không |
| NTP-02 | NTP Nâng hạ & Cẩu | NTP | 2 | Không |
| NTP-03 | NTP Kết cấu thép | NTP | 1 | Không |
| NTP-04 | NTP Ống & Hàn | NTP | 1 | Không |
| NTP-05 | NTP Điện & Thiết bị điện | NTP | 1 | Không |
| NTP-06 | NTP Nạo vét & Thi công biển | NTP | 1 | Không |
| NTP-07 | NTP Sơn & Cách nhiệt | NTP | 1 | Không |
| NTP-08 | NTP Bê tông & Cốt thép | NTP | 1 | Không |
| NTP-09 | NTP Cơ khí & Lắp máy | NTP | 1 | Không |
| NTP-10 | NTP Vận chuyển nội bộ | NTP | 1 | Không |
| NTP-11 | NTP PCCC & Thiết bị chữa cháy | NTP | 1 | Không |
| NTP-12 | NTP Cấp thoát nước & HVAC | NTP | 1 | Không |
| NTP-13 | NTP Kiểm định không phá hủy (NDT) | NTP | 1 | Không |
| NTP-14 | NTP Đào đất & Nền móng | NTP | 1 | Không |
| NTP-15 | NTP Bảo vệ & Kiểm soát ra vào | NTP | 1 | Không |
| NTP-16 | NTP Vệ sinh công nghiệp | NTP | 1 | Không |
| NTP-17 | NTP Lắp đặt bồn & Thiết bị áp lực | NTP | 1 | Không |
| NTP-18 | NTP Lắp đặt đường ống LNG | NTP | 1 | Không |
| NTP-19 | NTP Thử áp & Thử thủy lực | NTP | 1 | Không |
| NTP-20 | NTP Tự động hóa & Điều khiển | NTP | 1 | Không |
| NTP-21 | NTP Cọc & Xử lý nền | NTP | 1 | Không |
| NTP-22 | NTP San lấp & Mặt bằng | NTP | 1 | Không |
| NTP-23 | NTP Lặn & Công việc dưới nước | NTP | 1 | Không |
| NTP-24 | NTP Chụp X-quang & Kiểm tra mối hàn | NTP | 1 | Không |
| NTP-25 | NTP Cung cấp giàn giáo (cho thuê) | NTP | 1 | Không |
| NTP-26 | NTP Cung cấp thiết bị nâng (cho thuê) | NTP | 1 | Không |
| NTP-27 | NTP Xây dựng nhà tạm & Lán trại | NTP | 1 | Không |
| NTP-28 | NTP Cung ứng suất ăn công trường | NTP | 1 | Không |
| NTP-29 | NTP Xử lý chất thải | NTP | 1 | Không |
| NTP-30 | NTP Quan trắc môi trường | NTP | 1 | Không |
| NTP-31 | NTP Vận chuyển biển & Sà lan | NTP | 1 | CÓ — xem KB-10 |
| NTP-32 | NTP Lắp đặt thang máy & Thiết bị nâng người | NTP | 1 | Không |
| NTP-33 | NTP Cây xanh & Cảnh quan | NTP | 1 | Không |
| NTP-34 | NTP Sơn phủ chống cháy | NTP | 1 | Không |
| NTP-35 | NTP Lắp đặt hệ thống báo cháy | NTP | 1 | Không |
| NTP-36 | NTP Tháo dỡ & Hoàn trả mặt bằng | NTP | 1 | Không |
| NTP-37 | NTP Dọn dẹp & Bàn giao khu vực | NTP | 1 | Không |
| NTP-38 | NTP Cung cấp bê tông thương phẩm | NTP | 1 | Không |
| NTP-39 | NTP Cung cấp vật liệu xây dựng | NTP | 1 | Không |
| NTP-40 | NTP Cung cấp nhiên liệu & Dầu nhờn | NTP | 1 | Không |

NTP-02 giữ 2 hợp đồng (HĐ-NTP-02-2026 cho EPC-02 + HĐ-NTP-02B-2026 cho EPC-03) — cùng một pháp nhân làm thầu phụ cho 2 EPC, đúng mô hình V1.1. Pháp nhân không có vòng đời riêng; vòng đời xem bảng 2B theo từng hợp đồng.

### 2B. 46 hợp đồng (GIẢ ĐỊNH — toàn bộ bảng này là GIẢ ĐỊNH)

Cột "Scorecard" chỉ ghi hạng Performance Rating V1.1 theo từng hợp đồng. **Chỉ EPC-02 đã tính lại theo band V1.1** (C 62,5 — xem §6.1 và file 09 §3.7); 45 hợp đồng còn lại ghi **CHỜ TÍNH LẠI** (điểm V1.0 nội suy tuyến tính đã hết hiệu lực — không ghi vào bảng để tránh đọc nhầm thành số V1.1). Operating Eligibility là đầu ra riêng biệt (file 09 §3.3), không suy ra từ hạng.

| Mã hợp đồng | Pháp nhân | Gói | Khu | Mode | Vòng đời | Stage-gate | LĐ đỉnh | PTW mở / quá hạn | NCR mở (Major) | Sự cố YTD | Performance Rating (V1.1) | Operating Eligibility |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| HĐ-EPC-01-2026 | EPC-01 | EPC-01 | Z1 | Mode 2 | Đang thi công | Đủ điều kiện | 420 | 18 / 1 | 3 (1) | 1 | CHỜ TÍNH LẠI | Được phép làm việc |
| HĐ-EPC-02-2026 | EPC-02 | EPC-02 | Z2 | Mode 2 | Đang thi công | Đạt có điều kiện | 560 | 22 / 3 | 6 (2) | 2 | C (62,5) | Tạm dừng có điều kiện (điện tạm Z2) |
| HĐ-EPC-03-2026 | EPC-03 | EPC-03 | Z3 | Mode 2 | Đang thi công | Đủ điều kiện | 640 | 20 / 2 | 5 (1) | 2 | CHỜ TÍNH LẠI | Tạm dừng có điều kiện (hàn cắt Z3) |
| HĐ-EPC-04-2026 | EPC-04 | EPC-04 | Z4 | Mode 2 | Đang thi công | Đủ điều kiện | 380 | 12 / 0 | 2 (0) | 0 | CHỜ TÍNH LẠI | Được phép làm việc |
| HĐ-EPC-05-2026 | EPC-05 | EPC-05 | Z5 | Mode 2 | Đang thi công | Đủ điều kiện | 260 | 6 / 0 | 1 (0) | 0 | CHỜ TÍNH LẠI | Được phép làm việc |
| HĐ-NTP-01-2026 | NTP-01 | EPC-03 | Z3 | Mode 2 | Đang thi công | Đủ điều kiện | 55 | 2 / 0 | 0 (0) | 0 | CHỜ TÍNH LẠI | Được phép làm việc |
| HĐ-NTP-02-2026 | NTP-02 | EPC-02 | Z2 | Mode 2 | Đang thi công | Đạt có điều kiện | 38 | 2 / 1 | 2 (0) | 0 | CHỜ TÍNH LẠI | Được phép làm việc |
| HĐ-NTP-03-2026 | NTP-03 | EPC-03 | Z3 | Mode 2 | Đang thi công | Đủ điều kiện | 45 | 1 / 0 | 0 (0) | 0 | CHỜ TÍNH LẠI | Được phép làm việc |
| HĐ-NTP-04-2026 | NTP-04 | EPC-02 | Z2 | Mode 2 | Đang thi công | Đủ điều kiện | 42 | 0 / 0 | 0 (0) | 0 | CHỜ TÍNH LẠI | Được phép làm việc |
| HĐ-NTP-05-2026 | NTP-05 | EPC-03 | Z3 | Mode 1 | Đang thi công | Đủ điều kiện | 38 | 0 / 0 | 0 (0) | 0 | CHỜ TÍNH LẠI | Được phép làm việc |
| HĐ-NTP-06-2026 | NTP-06 | EPC-01 | Z1 | Mode 2 | Đang thi công | Đủ điều kiện | 35 | 0 / 0 | 0 (0) | 0 | CHỜ TÍNH LẠI | Được phép làm việc |
| HĐ-NTP-07-2026 | NTP-07 | EPC-02 | Z2 | Mode 2 | Đang thi công | Đủ điều kiện | 28 | 0 / 0 | 1 (0) | 1 | CHỜ TÍNH LẠI | Được phép làm việc |
| HĐ-NTP-08-2026 | NTP-08 | EPC-04 | Z4 | Mode 2 | Đang thi công | Đủ điều kiện | 26 | 1 / 0 | 0 (0) | 0 | CHỜ TÍNH LẠI | Được phép làm việc |
| HĐ-NTP-09-2026 | NTP-09 | EPC-03 | Z3 | Mode 2 | Đang thi công | Đủ điều kiện | 25 | 0 / 0 | 0 (0) | 0 | CHỜ TÍNH LẠI | Được phép làm việc |
| HĐ-NTP-10-2026 | NTP-10 | EPC-04 | Z4 | Mode 2 | Đang thi công | Đủ điều kiện | 24 | 0 / 0 | 0 (0) | 0 | CHỜ TÍNH LẠI | Được phép làm việc |
| HĐ-NTP-11-2026 | NTP-11 | EPC-05 | Z5 | Mode 2 | Đang thi công | Đủ điều kiện | 22 | 0 / 0 | 0 (0) | 0 | CHỜ TÍNH LẠI | Được phép làm việc |
| HĐ-NTP-12-2026 | NTP-12 | EPC-04 | Z4 | Mode 2 | Đang thi công | Đủ điều kiện | 22 | 1 / 0 | 0 (0) | 0 | CHỜ TÍNH LẠI | Được phép làm việc |
| HĐ-NTP-13-2026 | NTP-13 | EPC-02 | Z2 | Mode 2 | Đang thi công | Đủ điều kiện | 20 | 0 / 0 | 0 (0) | 0 | CHỜ TÍNH LẠI | Được phép làm việc |
| HĐ-NTP-14-2026 | NTP-14 | EPC-04 | Z4 | Mode 2 | Tạm đình chỉ | Đủ điều kiện | 20 | 0 / 0 | 1 (1) | 0 | CHỜ TÍNH LẠI | Tạm đình chỉ toàn bộ |
| HĐ-NTP-15-2026 | NTP-15 | EPC-04 | Z4 | Mode 2 | Đang thi công | Đủ điều kiện | 18 | 0 / 0 | 0 (0) | 0 | CHỜ TÍNH LẠI | Được phép làm việc |
| HĐ-NTP-16-2026 | NTP-16 | EPC-05 | Z5 | Mode 2 | Đang thi công | Đủ điều kiện | 18 | 0 / 0 | 0 (0) | 0 | CHỜ TÍNH LẠI | Được phép làm việc |
| HĐ-NTP-17-2026 | NTP-17 | EPC-02 | Z2 | Mode 2 | Đang thi công | Đủ điều kiện | 16 | 0 / 0 | 1 (0) | 0 | CHỜ TÍNH LẠI | Được phép làm việc |
| HĐ-NTP-18-2026 | NTP-18 | EPC-02 | Z2 | Mode 2 | Đang thi công | Đủ điều kiện | 16 | 0 / 0 | 0 (0) | 0 | CHỜ TÍNH LẠI | Được phép làm việc |
| HĐ-NTP-19-2026 | NTP-19 | EPC-02 | Z2 | Mode 2 | Đang thi công | Đủ điều kiện | 15 | 0 / 0 | 0 (0) | 0 | CHỜ TÍNH LẠI | Được phép làm việc |
| HĐ-NTP-20-2026 | NTP-20 | EPC-03 | Z3 | Mode 2 | Đang thi công | Đủ điều kiện | 15 | 0 / 0 | 0 (0) | 0 | CHỜ TÍNH LẠI | Được phép làm việc |
| HĐ-NTP-21-2026 | NTP-21 | EPC-01 | Z1 | Mode 2 | Đang thi công | Đủ điều kiện | 14 | 0 / 0 | 0 (0) | 0 | CHỜ TÍNH LẠI | Được phép làm việc |
| HĐ-NTP-22-2026 | NTP-22 | EPC-04 | Z4 | Mode 2 | Đang thi công | Đủ điều kiện | 14 | 0 / 0 | 0 (0) | 0 | CHỜ TÍNH LẠI | Được phép làm việc |
| HĐ-NTP-23-2026 | NTP-23 | EPC-01 | Z1 | Mode 2 | Đang thi công | Đạt có điều kiện | 13 | 0 / 0 | 1 (0) | 0 | CHỜ TÍNH LẠI | Được phép làm việc |
| HĐ-NTP-24-2026 | NTP-24 | EPC-02 | Z2 | Mode 2 | Đang thi công | Đủ điều kiện | 13 | 0 / 0 | 0 (0) | 0 | CHỜ TÍNH LẠI | Được phép làm việc |
| HĐ-NTP-25-2026 | NTP-25 | EPC-03 | Z3 | Mode 3 | Đang thi công | Đủ điều kiện | 12 | 0 / 0 | 0 (0) | 0 | CHỜ TÍNH LẠI | Được phép làm việc |
| HĐ-NTP-26-2026 | NTP-26 | EPC-02 | Z2 | Mode 3 | Đang thi công | Đủ điều kiện | 12 | 0 / 0 | 0 (0) | 0 | CHỜ TÍNH LẠI | Được phép làm việc |
| HĐ-NTP-27-2026 | NTP-27 | EPC-05 | Z5 | Mode 2 | Đang thi công | Đạt có điều kiện | 11 | 0 / 0 | 0 (0) | 0 | CHỜ TÍNH LẠI | Được phép làm việc |
| HĐ-NTP-28-2026 | NTP-28 | EPC-05 | Z5 | Mode 3 | Đang thi công | Đủ điều kiện | 11 | 0 / 0 | 0 (0) | 0 | CHỜ TÍNH LẠI | Được phép làm việc |
| HĐ-NTP-29-2026 | NTP-29 | EPC-04 | Z4 | Mode 2 | Đang thi công | Đủ điều kiện | 10 | 0 / 0 | 0 (0) | 0 | CHỜ TÍNH LẠI | Được phép làm việc |
| HĐ-NTP-30-2026 | NTP-30 | EPC-04 | Z4 | Mode 2 | Đang thi công | Đủ điều kiện | 10 | 0 / 0 | 0 (0) | 0 | CHỜ TÍNH LẠI | Được phép làm việc |
| HĐ-NTP-31-2026 | NTP-31 | EPC-01 | Z1 | Mode 2 | Đã đóng hợp đồng | Từ chối | 9 | 0 / 0 | 0 (0) | 0 | CHỜ TÍNH LẠI | Không được xét thầu mới |
| HĐ-NTP-32-2026 | NTP-32 | EPC-03 | Z3 | Mode 2 | Đang thi công | Đủ điều kiện | 9 | 0 / 0 | 0 (0) | 0 | CHỜ TÍNH LẠI | Được phép làm việc |
| HĐ-NTP-33-2026 | NTP-33 | EPC-05 | Z5 | Mode 2 | Đang huy động | Chưa đủ điều kiện | 8 | 0 / 0 | 0 (0) | 0 | CHỜ TÍNH LẠI | Được phép làm việc |
| HĐ-NTP-34-2026 | NTP-34 | EPC-02 | Z2 | Mode 2 | Đang huy động | Chưa đủ điều kiện | 8 | 0 / 0 | 0 (0) | 0 | CHỜ TÍNH LẠI | Được phép làm việc |
| HĐ-NTP-35-2026 | NTP-35 | EPC-03 | Z3 | Mode 2 | Đang huy động | Đạt có điều kiện | 7 | 0 / 0 | 0 (0) | 0 | CHỜ TÍNH LẠI | Được phép làm việc |
| HĐ-NTP-36-2026 | NTP-36 | EPC-04 | Z4 | Mode 2 | Đang rút quân | Đủ điều kiện | 7 | 0 / 0 | 0 (0) | 0 | CHỜ TÍNH LẠI | Được phép làm việc |
| HĐ-NTP-37-2026 | NTP-37 | EPC-05 | Z5 | Mode 2 | Đang rút quân | Đủ điều kiện | 6 | 0 / 0 | 0 (0) | 0 | CHỜ TÍNH LẠI | Được phép làm việc |
| HĐ-NTP-38-2026 | NTP-38 | EPC-04 | Z4 | Mode 3 | Đã trao thầu | Từ chối | 6 | 0 / 0 | 0 (0) | 0 | CHỜ TÍNH LẠI | Được phép làm việc |
| HĐ-NTP-39-2026 | NTP-39 | EPC-04 | Z4 | Mode 3 | Đã trao thầu | Chưa đủ điều kiện | 5 | 0 / 0 | 0 (0) | 0 | CHỜ TÍNH LẠI | Được phép làm việc |
| HĐ-NTP-40-2026 | NTP-40 | EPC-04 | Z4 | Mode 3 | Đã trao thầu | Chưa đủ điều kiện | 5 | 0 / 0 | 0 (0) | 0 | CHỜ TÍNH LẠI | Được phép làm việc |
| HĐ-NTP-02B-2026 | NTP-02 | EPC-03 | Z3 | Mode 2 | Đang thi công | Đạt có điều kiện | 12 | 0 / 0 | 0 (0) | 0 | CHỜ TÍNH LẠI | Được phép làm việc |

**Ghi chú bảng 2B (GIẢ ĐỊNH):**
- **NTP-27 (HĐ-NTP-27-2026):** tiền kiểm PQ-NTP-27 **Hết hạn**, hợp đồng vẫn **Đang thi công** — theo OWNER DECISION V1.1 **Q-KT7**: hết hạn tiền kiểm chỉ chặn huy động mới + mời thầu mới và yêu cầu tái đánh giá năng lực, **KHÔNG tự động đình chỉ thi công đang diễn ra**. Stage-gate trong mock sau patch là **Đạt có điều kiện** (GATE R1, R9 có điều kiện) — đã chốt ở V1.1 (11/12/2026) dùng từ này; từ 'Chưa đủ điều kiện' trong brief Wave 2 cũ không dùng nữa; hiệu lực Q-KT7 như nhau (xem `10-mock-transactions.json` → `gateAssessments` GATE-HĐ-NTP-27-2026-R1).
- **NTP-14:** hợp đồng duy nhất **Tạm đình chỉ** (trạng thái trước đình chỉ: Đang thi công) — Operating Eligibility **Tạm đình chỉ toàn bộ**.
- **NTP-31:** hợp đồng **Đã đóng hợp đồng**, Do Not Use — Operating Eligibility **Không được xét thầu mới** (xem KB-10).
- **EPC-02:** Performance Rating **C (62,5)** với 4 đầu ra đầy đủ: Critical Control Status 01 CC mất hiệu lực (CC-07) / 04 hiệu lực; Operating Eligibility Tạm dừng có điều kiện (điện tạm Z2, SW-014); Contractual Status Bình thường — Yêu cầu HSEIP (hạng C 1 kỳ). **EPC-03:** Performance Rating **CHỜ TÍNH LẠI**; Critical Control Status 01 CC mất hiệu lực (CC-10) / 01 suy giảm (CC-03) / 01 hiệu lực; Operating Eligibility Tạm dừng có điều kiện (hàn cắt Z3). Nhóm Critical Control Performance của EPC-03 = 0đ (có CC mất hiệu lực) — đã tính được từ `10-mock-transactions.json` (§10, R5 mở rộng).

### 2C. 41 quan hệ thầu phụ theo hợp đồng (tóm tắt, GIẢ ĐỊNH)

40 NTP + 1 quan hệ NTP-02 cho EPC-03 (REL-041). Trạng thái: **Đã phê duyệt 37 / Đang đánh giá 2 / Tạm đình chỉ 1 / Từ chối 1** (khớp `10-mock-data.json` → `contractRelationships`). Chi tiết từng quan hệ (phạm vi, người phê duyệt, ngày) xem file JSON — không liệt kê lại ở đây để bảng không phình.

### 2.1. Tổng hợp (GIẢ ĐỊNH — đã kiểm chứng bằng script, khớp `10-mock-data.json` + `10-mock-transactions.json`)

| Chỉ tiêu | Giá trị (GIẢ ĐỊNH) |
|---|---|
| Tổng pháp nhân / hợp đồng / quan hệ thầu phụ | 45 / 46 / 41 |
| Tổng lao động cao điểm | 3.000 (EPC 2.260 + NTP 740; tổng qua 46 hợp đồng — NTP-02 tách 38 + 12) |
| Vòng đời theo hợp đồng: Đang thi công / Đang huy động / Đã trao thầu / Đang rút quân / Tạm đình chỉ / Đã đóng hợp đồng | 36 / 3 / 3 / 2 / 1 (NTP-14) / 1 (NTP-31) |
| Tiền kiểm (verdict theo hợp đồng): Đạt / Đạt có điều kiện (HSEIP) / Không đạt / Hết hạn | 37 / 5 / 2 / 1 (NTP-27 — Q-KT7, xem ghi chú bảng 2B) |
| Stage-gate theo hợp đồng: Đủ điều kiện / Đạt có điều kiện / Chưa đủ điều kiện / Từ chối | 34 / 6 / 4 / 2 |
| PTW đang mở / quá hạn | 85 / 7 (đủ quần thể trong `10-mock-transactions.json` → `ptwRecords` — xem §6.6 + §10) |
| NCR đang mở (Major / Minor / Observation) | 23 (5 / 12 / 6), trong đó quá hạn 4 |
| Sự cố phải ghi nhận YTD (FAT / LTI / MTC / RWDC) | 6 (0 / 2 / 3 / 1) |
| Performance Rating V1.1 | Đã tính: 1 (EPC-02: C 62,5); CHỜ TÍNH LẠI: 45 |
| Operating Eligibility | Được phép làm việc 42 / Tạm dừng có điều kiện 2 (EPC-02 điện tạm Z2; EPC-03 hàn cắt Z3) / Tạm đình chỉ toàn bộ 1 (NTP-14) / Không được xét thầu mới 1 (NTP-31) |
| Do Not Use | 1 (NTP-31) — xem kịch bản KB-10 |
| Tạm đình chỉ | 1 (NTP-14) — NTP-27 KHÔNG còn tạm đình chỉ (Q-KT7, xem ghi chú bảng 2B) |

## 3. BAN HSSE 12 NGƯỜI (V4-A) — DANH SÁCH GIẢ ĐỊNH

Trừ A1, mọi tên dưới đây là GIẢ ĐỊNH (chỉ dùng để chạy thử phân quyền/luồng phê duyệt).

| Mã | Vai trò | Tên (GIẢ ĐỊNH, trừ A1) | Backup theo v4-review §7.1 |
|---|---|---|---|
| A1 | Trưởng ban HSE | Nguyễn Bá Thắng | A2 |
| A2 | Phó Trưởng ban | Lê Văn Hùng (GIẢ ĐỊNH) | B1 (Phó ban thay thế, chỉ định bằng văn bản) |
| A3 | An toàn quy trình | Phạm Quốc Bảo (GIẢ ĐỊNH) | Ban Kỹ thuật (điều phối) + chuyên gia thuê ngoài |
| A4 | Control of Work & Interface Coordinator | Đỗ Minh Tuấn (GIẢ ĐỊNH) | A2 (kiêm tạm tối đa 1 tuần) |
| A6 | System & Assurance Lead | Hoàng Thị Lan (GIẢ ĐỊNH) | A1 (hệ thống) |
| A7 | Môi trường | Nguyễn Thu Hà (GIẢ ĐỊNH) | A6 (điều phối) |
| A8 | SKNN & Ứng cứu | Trần Đức Anh (GIẢ ĐỊNH) | Nhân sự Ban được huấn luyện ứng cứu |
| A9 | Đào tạo & Năng lực | Vũ Thanh Sơn (GIẢ ĐỊNH) | B1 / giảng viên được xác nhận năng lực |
| A10 | Hồ sơ & Dữ liệu | Đặng Ngọc Mai (GIẢ ĐỊNH) | A9 (nghiệp vụ cơ bản) + DCC BQLDA |
| B1 | Trưởng khu LNG (Z2 + Z4 Bắc) | Bùi Văn Nam (GIẢ ĐỊNH) | B2 (nếu đủ năng lực LNG — cần đào tạo chéo từ GĐ1) |
| B2 | Trưởng khu Nhà máy điện (Z3 + Z4 Nam) | Ngô Văn Hải (GIẢ ĐỊNH) | B1 (cần đào tạo chéo về điện cao thế/thử áp) |
| B3 | Trưởng khu Biển (Z1 chuyên trách) | Lý Quốc Dũng (GIẢ ĐỊNH) | A2 (điều phối) + tư vấn HSE biển |
| SEC | Security Coordinator (ngoài biên chế, BQLDA bố trí) | Đinh Văn Khoa (GIẢ ĐỊNH) | Người được BQLDA phân công |

---

## 4. LAO ĐỘNG — MẪU ĐẠI DIỆN + SỐ LIỆU TỔNG HỢP (GIẢ ĐỊNH)

**Không liệt kê đủ 3.000 người.** Dưới đây là 12 lao động mẫu đại diện (GIẢ ĐỊNH) + số liệu tổng hợp toàn dự án (GIẢ ĐỊNH). Chi tiết đầy đủ trong `10-mock-data.json` → `workersSample` và `workforceTotals`.

### 4.1. Số liệu tổng hợp (GIẢ ĐỊNH)

Giờ làm việc theo từng hợp đồng (YTD, GIẢ ĐỊNH — EPC-02: 1.176.471 giờ) xem `10-mock-transactions.json` → `contractHoursYTD` + `workHoursRecords` (mẫu ngày-làm có trọng số, cộng lại đúng tổng — xem §10).

| Chỉ tiêu | Giá trị (GIẢ ĐỊNH) |
|---|---|
| Lao động hiện tại tại snapshot (10/12/2026) | 2.987 / 3.000 cao điểm |
| Đã induction | 2.961 người — 99,1% (1 người chưa induction: W-0008, xem §4.2) |
| Lao động mới <6 tháng | 412 người |
| Sơ cứu viên (tỉ lệ 1:50 — NSRP-0250 §5.6 VERIFIED) | 61 người (2.987/50 ≈ 60 — đủ) |
| HSE staff EPC (tỉ lệ 1:50/ca — NSRP-0250 §5.6 VERIFIED) | 60 người/ca (GIẢ ĐỊNH) |
| Tổng giờ làm việc YTD / trong tháng | 4.800.000 giờ / 480.000 giờ (GIẢ ĐỊNH) |

### 4.2. 12 lao động mẫu (GIẢ ĐỊNH — tên GIẢ ĐỊNH)

| Mã | Tên (GIẢ ĐỊNH) | Nhà thầu | Khu | Vai trò | Induction | Chứng chỉ — tình trạng (GIẢ ĐỊNH) | Mới <6 tháng |
|---|---|---|---|---|---|---|---|
| W-0001 | Nguyễn Văn A | EPC-03 | Z3 | Thợ hàn | ✓ 02/11/2026 | Chứng chỉ hàn — còn hiệu lực tới 01/05/2027 | Không |
| W-0002 | Trần Thị B | EPC-02 | Z2 | Giám sát giàn giáo | ✓ 15/10/2026 | Chứng chỉ giám sát giàn giáo (bên thứ ba) — tới 15/10/2027 | Không |
| W-0003 | Lê Văn C | NTP-02 | Z2 | Thợ cẩu | ✓ 01/12/2026 | Chứng chỉ vận hành cần cẩu — **sắp hết hạn 20/12/2026** | Có |
| W-0004 | Phạm Văn D | EPC-01 | Z1 | Thợ lặn | ✓ 20/09/2026 | Chứng chỉ lặn — tới 10/03/2027 | Không |
| W-0005 | Hoàng Văn E | NTP-07 | Z2 | Thợ sơn | ✓ 25/11/2026 | Chứng chỉ làm việc trên cao — **ĐÃ HẾT HẠN 05/12/2026** | Có |
| W-0006 | Vũ Thị F | EPC-05 | Z5 | Sơ cứu viên | ✓ 10/08/2026 | Chứng chỉ sơ cứu — tới 10/08/2027 | Không |
| W-0007 | Đặng Văn G | NTP-14 | Z4 | Lái xe | ✓ 05/10/2026 | Bằng lái hạng C — tới 01/01/2028 | Không |
| W-0008 | Bùi Thị H | EPC-04 | Z4 | Vệ sinh công nghiệp | **✗ CHƯA induction** | — | Có |
| W-0009 | Ngô Văn I | EPC-02 | Z2 | Thợ điện | ✓ 11/11/2026 | Chứng chỉ điện — tới 01/02/2027 | Không |
| W-0010 | Đỗ Văn K | NTP-23 | Z1 | Thợ lặn chuyên nghiệp | ✓ 08/12/2026 | Chứng chỉ lặn thương mại — tới 08/06/2027 | Có |
| W-0011 | Mai Văn L | EPC-03 | Z3 | Canh lửa (fire watcher) | ✓ 18/11/2026 | Chứng chỉ canh lửa — tới 18/11/2027 | Không |
| W-0012 | Trịnh Văn M | NTP-01 | Z3 | Thợ giàn giáo | ✓ 28/10/2026 | Chứng chỉ giàn giáo — **sắp hết hạn 28/12/2026** | Không |

**Điểm thiết kế của mẫu:** W-0005 (chứng chỉ hết hạn vẫn làm việc) → thử cảnh báo R-01 + kỷ luật; W-0008 (chưa induction) → thử khóa cổng KPI-D8; W-0003/W-0012 (sắp hết hạn) → thử cảnh báo sớm T-30/T-7.

---

## 5. CRITICALCONTROL — MẪU TRẠNG THÁI HIỆU LỰC (GIẢ ĐỊNH)

12 kiểm soát trọng yếu mẫu (chi tiết trong `10-mock-data.json` → `criticalControls`; lịch sử từng lần kiểm chứng xem `10-mock-transactions.json` → `controlVerificationRecords`). **2 trường hợp mất hiệu lực (CC-07, CC-10) + 1 suy giảm (CC-03).** Trạng thái theo state machine 6 trạng thái V1.1 (file 09 §3.5, Q-KT5); cơ chế khóa hạng G-1/G-2/G-3 **đã xóa ở V1.1** — CC mất hiệu lực tác động qua đầu ra Critical Control Status + Operating Eligibility (dừng việc theo phạm vi), không qua khóa hạng.

| Mã | Kiểm soát trọng yếu (GIẢ ĐỊNH) | Nhà thầu | Khu | Trạng thái | Xác minh lần cuối (GIẢ ĐỊNH) |
|---|---|---|---|---|---|
| CC-01 | Cô lập năng lượng (LOTO) — thử áp Z2 | EPC-02 | Z2 | Hiệu lực | 09/12 — B1 |
| CC-02 | Giám sát không gian hạn chế (standby man + đo khí) | EPC-02 | Z2 | Hiệu lực | 10/12 — B1 |
| CC-03 | Hệ thống chống rơi — làm việc trên cao Z3 | EPC-03 | Z3 | **Suy giảm** | 10/12 — B2: 1/2 dây cứu sinh dự phòng mòn — chức năng chính vẫn đạt, biện pháp bù trừ (dây thay thế đã xác minh) đang hiệu lực; tối đa 7 ngày, A6 xác nhận |
| CC-04 | Kế hoạch nâng hạ — cẩu lớn 250T Z2 | NTP-02 | Z2 | Hiệu lực | 07/12 — B1 |
| CC-05 | Kiểm soát nhiệt độ thấp (lạnh sâu) — bồn LNG | EPC-02 | Z2 | Hiệu lực | 09/12 — A3 |
| CC-06 | Hệ thống PCCC cố định — khu bồn chứa | EPC-02 | Z2 | Hiệu lực | 05/12 — A8 |
| **CC-07** | **Cô lập năng lượng (LOTO) — hệ thống điện tạm Z2 (tủ điện chính)** | **EPC-02** | **Z2** | **MẤT HIỆU LỰC** | **10/12 — B1: 2/5 khóa LOTO không có thẻ, 1 mạch chưa cô lập nhưng đã cấp PTW điện** |
| CC-08 | Rào chắn sinh mạng — mép sàn Z3 | EPC-03 | Z3 | Hiệu lực | 10/12 — B2 |
| CC-09 | Kiểm soát giao thông nội bộ — giao lộ Z2/Z3 | EPC-04 | Z4 | Hiệu lực | 06/12 — B2 |
| CC-10 | Giám sát khí dễ cháy — khu vực hàn cắt Z3 | EPC-03 | Z3 | **MẤT HIỆU LỰC** | 09/12 — B2: 1 máy đo khí hết hạn hiệu chuẩn 02/12 — không chứng minh được chức năng → Mất hiệu lực (V1.1 P0-05, file 09 §3.5); **dừng ngay hàn cắt Z3** |
| CC-11 | Ứng phó tràn đổ — cảng Z1 | EPC-01 | Z1 | Hiệu lực | 04/12 — B3 |
| CC-12 | Kiểm soát ra vào — cổng chính Z4 | NTP-15 | Z4 | Hiệu lực | 10/12 — SEC |

**Hệ quả thiết kế (GIẢ ĐỊNH, V1.1):** CC-07 mất hiệu lực → EPC-02: Critical Control Status ghi '01 CC mất hiệu lực', Operating Eligibility **Tạm dừng có điều kiện (điện tạm Z2, SW-014)**, nhóm Critical Control Performance **0đ** (band D — có CC mất hiệu lực → 0đ, file 09 §3.2), điểm tổng Performance Rating **62,5 → hạng C** (tính từ band điểm, không bị khóa — xem file 09 §3.7 và §10 phép tính lại R5/R7). CC-10 mất hiệu lực → EPC-03: Operating Eligibility **Tạm dừng có điều kiện (hàn cắt Z3)**, nhóm Critical Control Performance **0đ**; Performance Rating EPC-03 CHỜ TÍNH LẠI. CC-03 suy giảm (A6 xác nhận, tối đa 7 ngày) → làm việc tiếp chỉ trong vùng dây cứu sinh đạt + B2 kiểm tra đầu ca; suy giảm KHÔNG phải ngoại lệ cho điều kiện an toàn bắt buộc (file 09 §3.5).

---

## 6. INCIDENT / NCR / CAPA / STOP WORK / MoC — MẪU Ở CÁC TRẠNG THÁI (GIẢ ĐỊNH)

Chi tiết đầy đủ trong `10-mock-data.json`. Tóm tắt dưới đây (tất cả GIẢ ĐỊNH):

### 6.1. Sự cố (Incident) — 8 mẫu, tổng YTD 6 ca phải ghi nhận + 47 suýt xảy ra

| Mã | Nhà thầu | Loại | Ngày (GIẢ ĐỊNH) | Mốc 4h/5d/20d (GIẢ ĐỊNH) | Trạng thái |
|---|---|---|---|---|---|
| INC-021 | EPC-02 | LTI — ngã giàn giáo 2,4m, gãy tay | 14/09/2026 | 3h / 4 ngày / 18 ngày | Chờ hành động khắc phục (CAPA-087 đang thực hiện) |
| INC-027 | EPC-03 | LTI — vật rơi trúng chân, gãy bàn chân | 22/10/2026 | 2h / 5 ngày / 20 ngày | Chờ hành động khắc phục (CAPA-091 chờ xác minh hiệu quả) |
| INC-031 | EPC-01 | MTC — dập tay khi thao tác cáp thép | 05/11/2026 | 4h / 5 ngày / 17 ngày | Đã đóng |
| INC-034 | EPC-02 | MTC — bỏng nhẹ do tia lửa hàn | 19/11/2026 | 3h / 4 ngày / 15 ngày | Đã đóng |
| INC-038 | EPC-03 | RWDC — đau lưng, chuyển việc nhẹ 5 ngày | 02/12/2026 | 2h / chưa tới hạn 5 ngày | Đang điều tra |
| INC-040 | EPC-02→NTP-07 | MTC — dính hóa chất tay nhẹ | 06/12/2026 | 4h / chưa tới hạn | Đang điều tra |
| INC-041 | EPC-03 | Suýt xảy ra (tiềm năng cao) — cẩu lớn di chuyển qua khu vực có người | 09/12/2026 | 1h | Đang điều tra |
| INC-042 | EPC-02 | Suýt xảy ra — rò rỉ khí gas nhỏ tại mối nối, đã cô lập | 10/12/2026 | 1h | Đang điều tra |

**KPI toàn dự án từ mẫu này (GIẢ ĐỊNH):** FAT 0, LTI 2, MTC 3, RWDC 1 → TRIR = 6×200.000/4.800.000 = **0,25** (vượt mục tiêu đề xuất 0,18 — cố ý để thử cờ đỏ); LTIR = 2×200.000/4.800.000 = **0,0833**. Sơ cứu YTD 58 ca, tháng 14 ca. Tai nạn giao thông YTD 3 vụ. Khiếu nại YTD 6 vụ.

**KPI riêng EPC-02 (GIẢ ĐỊNH, V1.1 — tính lại từ bản ghi gốc trong `10-mock-transactions.json`, xem §10 R1/R2):** 2 ca recordable (1 LTI INC-021 + 1 MTC INC-034) trên **1.176.471 giờ** → TRIR = 2×200.000/1.176.471 = **0,34**; LTIR = 1×200.000/1.176.471 = **0,17** (file 09 §3.7 — hiển thị riêng cùng mẫu số giờ, không chấm vào hạng). **EPC-03:** nhóm Critical Control Performance = 0đ (CC-10 mất hiệu lực); Performance Rating CHỜ TÍNH LẠI.

### 6.2. NCR — 12 mẫu chi tiết + 12 bản ghi bổ sung = đủ quần thể mở 23 (Major 5 / Minor 12 / Observation 6), quá hạn 4

Đủ quần thể 23 NCR mở xem `10-mock-transactions.json` → `ncrOpenRecords` (11 mẫu cũ + 12 bản ghi NCR-TX-101…112). Quy tắc đếm quá hạn dùng trong file giao dịch: status ∈ {Mở, Đang khắc phục, Quá hạn} VÀ dueDate < 11/12/2026 → 4 ca (NCR-112, NCR-121, NCR-119, NCR-111). **Lưu ý:** NCR-098 (due 05/12, status Chờ xác minh — đã khắc phục xong, chờ xác minh) KHÔNG tính quá hạn theo quy tắc này; quy tắc chỉ-ngày sẽ cho 5 — test worker kiểm chứng theo quy tắc trạng thái + ngày đã ghi rõ (xem §10 R4).

| Mã | Nhà thầu | Mức | Trạng thái | Mở / Hạn (GIẢ ĐỊNH) | Quá hạn |
|---|---|---|---|---|---|
| NCR-118 | EPC-02 | Major | Mở | 10/12 / 17/12 | 0 ngày |
| NCR-112 | EPC-02 | Major | **Quá hạn** | 20/11 / 04/12 | **7 ngày** |
| NCR-105 | EPC-03 | Major | Đang khắc phục | 28/11 / 12/12 | 0 |
| NCR-098 | EPC-01 | Major | Chờ xác minh | 15/11 / 05/12 | 0 (đã khắc phục, chờ xác minh) |
| NCR-121 | NTP-14 | Major | **Quá hạn** | 25/11 / 02/12 | **9 ngày** |
| NCR-120 | EPC-02 | Minor | Mở | 09/12 / 23/12 | 0 |
| NCR-119 | EPC-03 | Minor | **Quá hạn** | 30/11 / 07/12 | **4 ngày** |
| NCR-117 | NTP-07 | Minor | Đang khắc phục | 06/12 / 20/12 | 0 |
| NCR-115 | NTP-02 | Minor | Chờ xác minh | 03/12 / 17/12 | 0 |
| NCR-113 | EPC-03 | Observation | Mở | 02/12 / 30/12 | 0 |
| NCR-111 | NTP-23 | Minor | **Quá hạn** | 22/11 / 06/12 | **5 ngày** |
| NCR-109 | EPC-04 | Observation | Đóng | 18/11 / 02/12 | 0 |

### 6.3. CAPA — 5 mẫu

| Mã | Liên kết | Trạng thái (GIẢ ĐỊNH) | Hạn |
|---|---|---|---|
| CAPA-087 | INC-021 | Đang thực hiện | 20/12/2026 |
| CAPA-091 | INC-027 | Chờ xác minh hiệu quả | 05/12/2026 |
| CAPA-094 | NCR-118 | Mở | 17/12/2026 |
| CAPA-082 | NCR-112 | **Quá hạn** | 04/12/2026 |
| CAPA-079 | INC-031 | Đóng | 30/11/2026 |

### 6.4. Stop Work — 2 mẫu

| Mã | Nhà thầu | Lý do (GIẢ ĐỊNH) | Người ra lệnh | Trạng thái |
|---|---|---|---|---|
| SW-014 | EPC-02 | LOTO điện tạm không đầy đủ (liên quan CC-07/NCR-118) | B1, 10/12 10:30 | **Đang dừng** |
| SW-011 | EPC-03 | Rào chắn sinh mạng bị tháo không phép | B2, 28/11 14:00 | Đã gỡ (A2 gỡ 29/11 09:00) |

### 6.5. MoC — 5 mẫu ở đủ 5 trạng thái

| Mã | Nhà thầu | Nội dung (GIẢ ĐỊNH) | Trạng thái |
|---|---|---|---|
| MOC-009 | EPC-02 | Thay đổi nhân sự chủ chốt: HSSE Manager EPC-02 | Đang đánh giá |
| MOC-010 | EPC-03 | Thay đổi phạm vi: thêm lắp đặt ống cao áp Z3 | Đã phê duyệt (05/12) |
| MOC-011 | NTP-02 | Thay đổi thiết bị: đổi cẩu 250T sang 300T | Đề xuất |
| MOC-012 | EPC-01 | Thay đổi phương pháp thi công biển (neo tàu) | Đã thực hiện |
| MOC-013 | EPC-02 | Thay đổi NTP cấp 2: thêm NTP mới cho sơn chống cháy | **Từ chối** (NTP đề xuất chưa qua tiền kiểm HSE) |

### 6.6. PTW — 10 mẫu (tổng mở 85, quá hạn 7 — khớp bảng §2)

7 PTW quá hạn: PTW-1043, 1044, 1045, 1046, 1047, 1048 (6 bản ghi mẫu trong JSON) + **PTW-TX-017 (EPC-02)** — đủ quần thể 85 PTW mở xem `10-mock-transactions.json` → `ptwRecords`, phân bổ đúng theo từng hợp đồng (§2B). **Đã sửa ở V1.1 (11/12/2026):** PTW-1049 trong `10-mock-data.json` đã đổi từ Quá hạn sang Đang thực hiện — EPC-03 chỉ có 2 PTW quá hạn (PTW-1043, PTW-1047), EPC-02 có 3 (PTW-1044, PTW-1048 + PTW-TX-017); PTW-TX-040 (EPC-03, Đang thực hiện) không phải PTW quá hạn. PTW-1050 ở trạng thái Dự thảo với SWMS chưa phê duyệt — **hệ thống phải chặn cấp** (xem kịch bản KB-05 và test TC-3.1).

### 6.7. Document / Requirement — mẫu có ngày hiệu lực + phiên bản

| Mã | Nhà thầu | Loại | Phiên bản | Hiệu lực (GIẢ ĐỊNH) | Trạng thái |
|---|---|---|---|---|---|
| DOC-001 | EPC-02 | HSE Plan Rev.3 | 3.0 | 01/08/2026 – 31/07/2027 | Đã phê duyệt |
| DOC-002 | EPC-02 | Bảo hiểm bồi thường lao động + bên thứ ba | 1.0 | 01/08/2026 – **31/12/2026** | Đã phê duyệt — **sắp hết hạn (cảnh báo T-30)** |
| DOC-003 | NTP-27 | HSE Plan Rev.1 | 1.0 | 01/06/2026 – **30/11/2026** | **Hết hạn** — tiền kiểm hết hạn (Q-KT7: hợp đồng vẫn Đang thi công, chỉ chặn huy động/mời thầu mới) |
| DOC-004 | EPC-03 | SWMS lắp đặt kết cấu thép Z3 Rev.5 | 5.0 | 01/11/2026 – 01/05/2027 | Đã phê duyệt |
| DOC-005 | EPC-01 | Giấy phép môi trường — thi công cảng | 1.0 | 15/07/2026 – 14/07/2027 | Đã phê duyệt |
| DOC-006 | EPC-02 | Bridging Document CĐT–EPC-02 Rev.2 | 2.0 | 15/08/2026 – 14/08/2027 | Đã phê duyệt |
| DOC-007 | NTP-14 | HSE Plan Rev.1 | 1.0 | 01/09/2026 – 31/08/2027 | Tạm đình chỉ |

Yêu cầu pháp lý/quy trình (Requirement, VERIFIED): REQ-001 tỉ lệ 1:50 (0250 §5.6); REQ-002 HSE Plan 30 ngày (0250 §8.7); REQ-003 SWMS ≥7 ngày (0250 §8.3); REQ-004 công thức TRIR/LTIR (0001 §12.2); REQ-005 mốc sự cố 4h/5d/20d/60d (0120 §6); REQ-006 23 lỗi nghiêm trọng (0230 Phụ lục 1).

### 6.8. KPI dẫn đầu tháng T18 (GIẢ ĐỊNH — khớp JSON `kpis.leading`)

| KPI | Giá trị (GIẢ ĐỊNH) | Ngưỡng tham số (PROPOSED) | Đánh giá thử |
|---|---|---|---|
| % verification hoàn thành | 87,5% | 90% | Dưới ngưỡng → cờ vàng |
| % monitoring mẫu đã thực hiện | 82,0% | 90% | Dưới ngưỡng → cờ vàng |
| % START đúng hạn | 91,0% | 95% | Dưới ngưỡng → cờ vàng |
| Điểm chất lượng JSA | 78,0 | 80 | Dưới ngưỡng → cờ vàng |
| Số suýt xảy ra YTD | 47 vụ | (càng nhiều càng tốt) | Bình thường |
| % NCR đóng đúng hạn | 76,0% | 90% | Dưới ngưỡng → cờ đỏ |
| % audit finding đóng đúng hạn | 71,0% | 90% | Dưới ngưỡng → cờ đỏ |
| % nhân sự induction | 99,1% | 100% | 1 người chưa induction → vi phạm cứng |
| % chứng chỉ còn hiệu lực | 96,4% | 100% | W-0005 hết hạn → vi phạm |

---

## 7. KỊCH BẢN CHẠY THỬ (10 kịch bản — tất cả dữ liệu đầu vào đều GIẢ ĐỊNH)

Mỗi kịch bản: bối cảnh → dữ liệu đầu vào (trích JSON) → các bước → kết quả kỳ vọng. Kịch bản bao phủ: tiền kiểm → huy động → thi công → NCR → stop work → MoC → đánh giá cuối hợp đồng → Do Not Use.

### KB-01 — Tiền kiểm: nhà thầu mới xin vào danh sách mời thầu (NTP-38)

- **Bối cảnh:** NTP-38 (cung cấp bê tông thương phẩm, Mode 3) nộp hồ sơ tiền kiểm.
- **Dữ liệu đầu vào:** `contractors[NTP-38]`: prequal Không đạt (55 điểm), stageGate Từ chối, lifecycle Tiền kiểm.
- **Các bước:** (1) A6 chấm bảng câu hỏi tiền kiểm (10 yếu tố IOGP 510, thang A–D — theo nghiên cứu §6.5 Q2, thang điểm là PROPOSED); (2) hệ thống ghi lý do không đạt từng mục + phản hồi cho nhà thầu; (3) nhà thầu không được vào danh sách mời thầu.
- **Kết quả kỳ vọng:** lifecycle giữ `Tiền kiểm`, không chuyển sang `Đang huy động`; không có PTW/NCR nào được tạo cho NTP-38; hồ sơ tiền kiểm lưu lý do đầy đủ để đối chiếu lần sau.

### KB-02 — Tiền kiểm đạt có điều kiện + HSEIP (EPC-02)

- **Bối cảnh:** EPC-02 đạt 74 điểm — đủ điều kiện có điều kiện.
- **Dữ liệu đầu vào:** `contractors[EPC-02]`: prequal "Đạt có điều kiện (HSEIP)", stageGate "Đạt có điều kiện".
- **Các bước:** (1) A6 lập HSE Improvement Plan kèm deadline từng điều kiện; (2) EPC-02 được vào danh sách mời thầu nhưng **không được huy động** cho tới khi đóng điều kiện stage-gate; (3) hệ thống theo dõi deadline HSEIP, cảnh báo T-7.
- **Kết quả kỳ vọng:** EPC-02 có HSEIP với deadline rõ ràng; nếu quá deadline chưa đóng → stage-gate chuyển `Từ chối` + cảnh báo A1 (quy tắc R-02).

### KB-03 — Huy động: stage-gate khóa cứng khi thiếu checklist (NTP-33)

- **Bối cảnh:** NTP-33 (cây xanh & cảnh quan) đang huy động, checklist chưa đủ.
- **Dữ liệu đầu vào:** `contractors[NTP-33]`: stageGate "Chưa đủ điều kiện"; thiếu: HSE Plan chưa phê duyệt + induction chưa đủ 100%.
- **Các bước:** (1) NTP-33 nộp HSSE Plan; (2) A6/A2 rà checklist huy động (HSE Plan 30 ngày, SWMS ≥7 ngày, bảo hiểm, nhân sự HSE 1:50, induction + thẻ ID, thiết bị đã đăng ký, pre-mobilisation audit, readiness review); (3) A2 bấm "Cho phép làm việc".
- **Kết quả kỳ vọng:** thiếu bất kỳ mục bắt buộc nào → nút "Cho phép làm việc" bị khóa (không bấm được), lifecycle giữ `Đang huy động`, không chuyển `Đang thi công`; đủ checklist → stageGate `Đủ điều kiện` → lifecycle `Đang thi công`. (Test chi tiết: TC-2.x.)

### KB-04 — Thi công: PTW quá hạn leo thang (7 PTW quá hạn)

- **Bối cảnh:** cuối ngày 10/12, 7 PTW quá hạn (PTW-1043, 1044, 1045, 1046, 1047, 1048 + PTW-TX-017 — xem §6.6; PTW-1049 đã sửa ở V1.1 (11/12/2026): Đang thực hiện, không tính).
- **Dữ liệu đầu vào:** `ptwRecords` trong `10-mock-transactions.json` (85 mở / 7 quá hạn = 8,2% > ngưỡng tham số 5%) + `ptwTotals` trong `10-mock-data.json`.
- **Các bước:** (1) hệ thống tự động cờ đỏ 7 PTW + cảnh báo trưởng khu vực + A4; (2) quá 24h chưa đóng → leo thang A2; (3) A4 rà soát hệ thống PTW (không phải đi ký từng giấy phép thay EPC).
- **Kết quả kỳ vọng:** % PTW quá hạn 8,2% vượt `NGUONG_PTW_QUA_HAN_PCT` [5% — PROPOSED] → cảnh báo cấp dự án; từng PTW quá hạn có người nhận + thời gian leo thang rõ ràng (quy tắc R-04).

### KB-05 — Thi công: PTW không được cấp khi chưa có SWMS đã phê duyệt (PTW-1050)

- **Bối cảnh:** EPC-02 xin cấp PTW hàn cắt (PTW-1050) nhưng SWMS-EPC02-141 chưa phê duyệt.
- **Dữ liệu đầu vào:** `ptws[PTW-1050]`: status Dự thảo, swmsApproved = false.
- **Các bước:** (1) PTW Coordinator EPC-02 nộp đơn cấp PTW; (2) hệ thống kiểm tra `swmsApproved`; (3) SWMS chưa phê duyệt → chặn.
- **Kết quả kỳ vọng:** PTW-1050 giữ `Dự thảo`, không chuyển `Đã cấp`; công việc hàn cắt không được bắt đầu; hệ thống ghi lý do chặn vào `AuditTrailEntry`. (Test chi tiết: TC-3.1.)

### KB-06 — NCR Major quá hạn leo thang (NCR-112, NCR-121)

- **Bối cảnh:** NCR-112 (EPC-02, Major, quá hạn 7 ngày) + NCR-121 (NTP-14, Major, quá hạn 9 ngày).
- **Dữ liệu đầu vào:** `ncrs` NCR-112, NCR-121; `NGUONG_NCR_MAJOR_QUA_HAN` = 0 (PROPOSED).
- **Các bước:** (1) hệ thống cờ đỏ + cảnh báo A6, A10; (2) quá hạn 7 ngày → leo thang A2 → A1; (3) NCR-121 liên quan NTP-14 đang tạm đình chỉ → xem xét đình chỉ mở rộng; (4) CAPA-082 (liên quan NCR-112) cũng quá hạn → leo thang chung.
- **Kết quả kỳ vọng:** cả hai NCR Major quá hạn đều có cảnh báo cấp A1 trong ngày; % NCR đóng đúng hạn tháng là 76% (< 90% PROPOSED) → thành phần Compliance của EPC-02 tối đa 30/100 (theo §3.2 file 09).

### KB-07 — Stop Work: chỉ người có quyền mới gỡ được (SW-014)

- **Bối cảnh:** SW-014 (EPC-02, LOTO điện tạm, liên quan CC-07/NCR-118) đang dừng.
- **Dữ liệu đầu vào:** `stopWorks[SW-014]`: status Đang dừng, issuedBy B1.
- **Các bước:** (1) EPC-02 khắc phục LOTO + nộp bằng chứng; (2) B1 xác minh hiện trường; (3) A2 gỡ dừng việc; (4) thử: nhân viên EPC-02 tự bấm gỡ → hệ thống chặn.
- **Kết quả kỳ vọng:** chỉ A2/A1 (theo RACI file 09 §5) gỡ được; người không có quyền bấm gỡ bị chặn + ghi `AuditTrailEntry`; công việc chỉ được làm lại sau khi CC-07 được xác minh lại thành `Có hiệu lực` (T-10 → T-11 + A6 xác nhận) và Operating Eligibility khôi phục đồng thời. Cơ chế khóa hạng G-1 đã xóa ở V1.1 — không dùng từ 'gỡ chặn cứng G-1' nữa. (Test chi tiết: TC-5.x.)

### KB-08 — MoC chưa phê duyệt thì không được áp dụng (MOC-009, MOC-011)

- **Bối cảnh:** EPC-02 thay HSSE Manager (MOC-009, đang đánh giá); NTP-02 đổi cẩu 250T→300T (MOC-011, đề xuất).
- **Dữ liệu đầu vào:** `mocs` MOC-009 (Đang đánh giá), MOC-011 (Đề xuất); MOC-010 (Đã phê duyệt) làm đối chứng.
- **Các bước:** (1) EPC-02 đưa HSSE Manager mới vào làm việc khi MOC-009 chưa phê duyệt → hệ thống cờ R-02; (2) NTP-02 đưa cẩu 300T vào công trường khi MOC-011 mới ở Đề xuất → chặn tại cổng (thiết bị chưa đăng ký theo MoC); (3) MOC-010 đã phê duyệt → thay đổi phạm vi Z3 được áp dụng bình thường.
- **Kết quả kỳ vọng:** thay đổi chưa phê duyệt không có hiệu lực trong hệ thống (nhân sự/thiết bị mới không được ghi nhận là đã phê duyệt); cảnh báo R-02 gửi A6 + A2 trong 24h; quá 7 ngày chưa nộp/hoàn tất MoC → leo thang A1 + tạm dừng việc liên quan.

### KB-09 — Đánh giá cuối hợp đồng + nâng/hạ hạng (EPC-05 vs EPC-03)

- **Bối cảnh:** cuối kỳ đánh giá tháng T18 — LƯU Ý V1.1: hạng A (91 điểm) của EPC-05 và hạng C (71 điểm) của EPC-03 là **điểm V1.0 nội suy tuyến tính, đã hết hiệu lực**; Performance Rating V1.1 của cả hai đang **CHỜ TÍNH LẠI** (chỉ EPC-02 đã có điểm V1.1: C 62,5). Kịch bản này chạy khi có điểm V1.1 mới; dưới đây giữ nguyên khung bước/kết quả kỳ vọng để test worker dùng lại.
- **Dữ liệu đầu vào (khi có điểm V1.1):** `contracts[].scorecard.performanceRating` EPC-05, EPC-03 + `scorecardInputsEPC02`-tương tự cho từng nhà thầu (mẫu tính lại xem §10 R7); lịch sử hạng kỳ trước (GIẢ ĐỊNH: EPC-03 kỳ T17 cũng hạng C; EPC-05 kỳ T17 hạng A — theo thang V1.0 cũ, cần đối chiếu lại khi có điểm V1.1).
- **Các bước:** (1) A6 chốt scorecard tháng; (2) hệ thống áp quy tắc 2 kỳ liên tiếp (§3.4 file 09); (3) họp đánh giá chung với nhà thầu (IOGP 423 Giai đoạn 8).
- **Kết quả kỳ vọng:** EPC-05 được nâng hạng năng lực trong hồ sơ tiền kiểm + ưu tiên mời thầu; EPC-03 bị hạ một hạng trong hồ sơ năng lực + phải có HSEIP mới trước kỳ sau; cả hai kết quả lưu vào hồ sơ hiệu quả nhà thầu để tham chiếu lần thầu sau.

### KB-10 — Do Not Use + ngoại lệ (NTP-31)

- **Bối cảnh:** NTP-31 (vận chuyển biển & sà lan) đã đóng hợp đồng, hạng D (52 điểm), tiền kiểm Không đạt (58 điểm).
- **Dữ liệu đầu vào:** `contractors[NTP-31]`: grade D, score 52, doNotUse = true, lifecycle Đã đóng hợp đồng, prequal Không đạt.
- **Các bước:** (1) A6 đề xuất Do Not Use (hạng D + tiền kiểm Không đạt); (2) A1 + Giám đốc Dự án quyết bằng văn bản; (3) NTP-31 bị khóa khỏi danh sách mời thầu; (4) thử: người không có quyền (ví dụ A10, hoặc EPC khác) bấm gỡ Do Not Use / bấm ngoại lệ → hệ thống chặn.
- **Kết quả kỳ vọng:** NTP-31 có cờ `DoNotUse` + không xuất hiện trong danh sách mời thầu; mọi lần thử gỡ/ngoại lệ không có quyền đều bị chặn + ghi `AuditTrailEntry`; ngoại lệ (nếu có) chỉ A1 + Giám đốc Dự án quyết, từng trường hợp, có lý do + điều kiện + thời hạn bằng văn bản. (Test chi tiết: TC-7.x.)

---

## 8. ĐỐI CHIẾU FILE .md ↔ .json (KIỂM CHỨNG)

| Chỉ tiêu | Trong .md này | Trong `10-mock-data.json` | Khớp? |
|---|---|---|---|
| Số pháp nhân / hợp đồng | 45 / 46 | 45 (`contractors`) / 46 (`contracts`) | ✓ |
| Lao động cao điểm | 3.000 | 3.000 (tổng `headcountPeak`) | ✓ |
| PTW mở / quá hạn | 85 / 7 | 85 / 7 (`ptwTotals`) | ✓ |
| NCR mở (Major/Minor/Obs) | 23 (5/12/6) | 23 (5/12/6) (`ncrTotals`) | ✓ |
| Sự cố YTD (FAT/LTI/MTC/RWDC) | 6 (0/2/3/1) | 6 (0/2/3/1) (`incidentTotals`) | ✓ |
| TRIR / LTIR | 0,25 / 0,0833 | 0,25 / 0,0833 (`kpis.lagging`) | ✓ |
| CriticalControl mất hiệu lực / suy giảm | CC-07 (EPC-02) + CC-10 (EPC-03) Mất hiệu lực; CC-03 Suy giảm | CC-07, CC-10 Mất hiệu lực; CC-03 Suy giảm (`criticalControls`) | ✓ |
| PTW quá hạn thứ 7 | PTW-TX-017 (EPC-02) trong `10-mock-transactions.json` | PTW-1049 đã sửa: Đang thực hiện (EPC-03 chỉ có 2 PTW quá hạn) | ✓ đã sửa ở V1.1 (11/12/2026) (xem §6.6) |
| Bộ dữ liệu giao dịch | `10-mock-transactions.json`: 902 bản ghi giao dịch gốc (856 có id nghiệp vụ — xem §10) | — (file mới, không có trong mock cũ) | ✓ — tính lại R1–R7 + W1: 46/46 PASS |
| Scorecard EPC-02 (V1.1, 4 đầu ra) | C (62,5) — 0/100/75/75/100, không khóa hạng | C, 62,5, groupScores 0/100/75/75/100, `hardGateLocked` đã xóa | ✓ |
| Performance Rating EPC-03 | CHỜ TÍNH LẠI | CHỜ TÍNH LẠI, score null | ✓ |
| Operating Eligibility EPC-02 / EPC-03 | Tạm dừng có điều kiện (điện tạm Z2 / hàn cắt Z3) | Như vậy (scope: điện tạm Z2 — SW-014 / hàn cắt Z3) | ✓ |
| NTP-27 (Q-KT7) | Tiền kiểm Hết hạn, hợp đồng Đang thi công, stage-gate Đạt có điều kiện | Như vậy (PQ-NTP-27 Hết hạn; HĐ-NTP-27-2026 Đang thi công; stageGate Đạt có điều kiện) | ✓ — lưu ý brief Wave 2 ghi 'Chưa đủ điều kiện', xem ghi chú §2B |
| Do Not Use | NTP-31 | NTP-31 (`doNotUse`=true) | ✓ |
| Tạm đình chỉ | NTP-14 (HĐ-NTP-14-2026, trạng thái trước đình chỉ: Đang thi công) | NTP-14 (`contracts[].lifecycleState` = Tạm đình chỉ) | ✓ |
| Ban HSSE | 12 người V4-A + SEC | 13 mục (`hsseTeam`) | ✓ |

**Lưu ý về số liệu mẫu vs số liệu tổng:** một số thực thể chỉ liệt kê mẫu chi tiết (12 lao động, 8 sự cố, 5 CAPA, 2 Stop Work, 5 MoC, 7 Document) trong khi số tổng là toàn dự án (3.000 lao động, 85 PTW, 23 NCR…). Riêng **PTW mở (85) và NCR mở (23) đã là đủ quần thể** trong `10-mock-transactions.json` (§10) — không còn là mẫu. Đây là thiết kế có chủ ý — ghi rõ trong từng mục — không phải thiếu dữ liệu. Nhóm wireframe/kiến trúc dùng mẫu chi tiết để vẽ luồng, dùng số tổng để vẽ dashboard.

---

## 9. QUYẾT ĐỊNH CẦN ANH CHỐT (thuộc phạm vi file này)

| # | Quyết định |
|---|---|
| D-1 | Danh sách nhà thầu thật (tên, gói thầu, phạm vi) để thay bộ dữ liệu GIẢ ĐỊNH này — khi nào có? |
| D-2 | Thời điểm snapshot chạy thử: giữ tháng T18 (cao điểm GĐ2) hay đổi sang thời điểm khác? |
| D-3 | Tên GIẢ ĐỊNH trong Ban HSSE: giữ nguyên để chạy thử, hay thay bằng tên thật khi có quyết định nhân sự? |
| D-4 | Có bổ sung thực thể `Complaint` (khiếu nại) vào danh mục thực thể chuẩn không (KPI-L6 đang cần nó)? |

---

## 10. BỘ DỮ LIỆU GIAO DỊCH GỐC — `10-mock-transactions.json` (MỚI V1.1, Wave 2 Worker F1)

> **Ghi chú V1.1 — 11/12/2026.** `10-mock-data.json` chỉ giữ **số tổng hợp** (PTW 85 mở, NCR 23 mở, TRIR 0,25…) + vài chục bản ghi mẫu — không đủ để tính lại KPI từ dữ liệu gốc. File này bổ sung **bản ghi giao dịch gốc** ở quy mô đầy đủ: cộng/trừ trực tiếp từ các bản ghi trong file này phải ra đúng số tổng hợp trong `10-mock-data.json` (đã kiểm chứng bằng script: **46/46 phép kiểm PASS**, xem §10.3). Toàn bộ số liệu **GIẢ ĐỊNH**; không tên thật, không CCCD/hộ chiếu thật (Worker chỉ có `nationalIdHmac` giữ chỗ `HMAC-GIA-DINH:<id>` — không phải HMAC thật, theo Q-KT6). Người thực hiện ghi bằng **mã vai trò** (A1/A2/B1/B2/A6/A9/A10/SEC…), không tên thật.

### 10.1. Cấu trúc file — 902 bản ghi (856 có id nghiệp vụ), 423 KB (< 500 KB)

| Mảng trong JSON | Số bản ghi | Khóa chính / khóa ngoại | Dùng để tính |
|---|---|---|---|
| `contractHoursYTD` | 46 (1/hợp đồng) | `contractId` → `contracts[].id` | Tổng giờ YTD theo hợp đồng (EPC-02: 1.176.471 giờ) |
| `workers` | 118 (12 mẫu cũ + 106 mẫu TX) | `id` (W-…); `contractId` → hợp đồng | Hồ sơ lao động mẫu; FK cho giờ/đào tạo |
| `workHoursRecords` | 370 (368 mẫu + 2 vụ trùng DUP-001) | `workerId` → Worker; `contractId` → Contract | Tổng giờ (mẫu số TRIR/LTIR) |
| `incidents` | 14 (8 mẫu cũ + 6 sơ cứu mẫu) | `contractId` → Contract | Đếm ca recordable (6), LTI (2), near miss mẫu |
| `ptwRecords` | 85 (đủ quần thể mở) | `contractId` → Contract | PTW mở 85 / quá hạn 7, theo hợp đồng/khu vực |
| `ptwNonOpenSamples` / `ptwClosedSamples` | 1 (PTW-1050 Dự thảo) / 3 (EPC-02 đã đóng) | `contractId` → Contract | KB-05 (chặn cấp khi SWMS chưa duyệt) / % PTW tuân thủ EPC-02 |
| `controlVerificationRecords` | 17 | `criticalControlId` → CC-01…CC-12 | Lịch sử kiểm chứng CC-07/CC-10/CC-03 + 9 CC còn lại |
| `criticalControlStatusSnapshot` | 12 (1/CC) | `contractId` → Contract | Trạng thái CC tại snapshot (CC-07 + CC-10 Mất hiệu lực; CC-03 Suy giảm) |
| `ncrOpenRecords` | 23 (đủ quần thể mở) | `contractId` → Contract | NCR mở 23 (5 Major / 12 Minor / 6 Obs), quá hạn 4 |
| `ncrClosedRecordsEPC02` | 20 | `contractId` = HĐ-EPC-02-2026 | % NCR đóng đúng hạn EPC-02 (17/20 = 85%) |
| `capaRecords` | 14 (5 mẫu cũ + 9 TX) | `linkedTo` → NCR/Incident | Hiệu quả khắc phục (mẫu: 4/6 CAPA đóng đúng hạn) |
| `verificationChecks` | 45 (25 Verification EPC-02 + 10 Monitoring + 10 START) | `contractId` → Contract | % Verification EPC-02 (23/25 = 92%); mẫu Monitoring/START |
| `jsaAssessments` | 10 | `contractId` → Contract | Điểm JSA trung bình mẫu (78,0) |
| `audits` | 6 | `contractId` → Contract | Audit finding đóng đúng hạn (mẫu: 13/17) |
| `trainingRecords` | 62 (50 chứng chỉ EPC-02 + 12 mẫu cũ) | `workerId` → Worker | % chứng chỉ còn hiệu lực EPC-02 (47/50 = 94%) |
| `gateAssessments` / `gateItems` | 4 / 28 | `contractId`; `gateAssessmentId` | R1–R14 cho HĐ-EPC-03-2026 (Đủ điều kiện) + HĐ-NTP-33-2026 (Chưa đủ điều kiện); pointer EPC-02 R2 + NTP-27 R1 |
| `stopWorkRecords` | 2 (SW-014 đang dừng, SW-011 đã gỡ) | `contractId` → Contract | Chuỗi CC-07 → NCR-118 → SW-014 |
| `duplicateCases` | 2 (DUP-001, DUP-002) | `contractId` → Contract | Kiểm soát trùng lặp (file 09 §6) |
| `portalSubmissionSamples` | 20 (W48–W49) | — | p/e/t_r cho mô hình 4 biến (file 12 §7.4) |
| `scorecardInputsEPC02` + `recomputation` | 1 + 1 (8 phép tính) | `contractId` = HĐ-EPC-02-2026 | Đầu vào 5 nhóm điểm EPC-02 + toàn bộ phép tính lại |

### 10.2. Phương pháp lấy mẫu (ghi rõ để không ai đọc mẫu thành quần thể)

- **Giờ làm việc — mẫu ngày-làm có trọng số (không phải số tổng hợp lưu sẵn):** 8 bản ghi/hợp đồng (2 lao động mẫu × 4 ngày: 01+03/12 tuần W48, 08+09/12 tuần W49), giờ/ngày ∈ {8, 9, 10, 12} (12h = ngày + tăng ca). Mỗi bản ghi nhân với `samplingWeight` = số ngày-làm tương đồng mà nó đại diện; tổng giờ = Σ(`hoursWorked` × `samplingWeight`), giải đúng bằng phương pháp chia dư — cộng lại **chính xác từng giờ** cho từng hợp đồng (EPC-02: 1.176.471; toàn dự án: 4.800.000). Phân bổ giờ YTD: EPC-02 cố định 1.176.471 giờ (suy ra từ TRIR 0,34 với 2 ca — file 09 §3.7 ghi rõ 'không phải số đo'); 45 hợp đồng còn lại phân bổ theo quân số đỉnh (largest-remainder). Tỉ trọng giờ EPC-02 (24,5%) cao hơn tỉ trọng quân số (18,7%) là **GIẢ ĐỊNH** (huy động sớm nhất + tăng ca nhiều nhất).
- **Đủ quần thể (không lấy mẫu):** PTW mở (85), NCR mở (23), sự cố phải ghi nhận (6), lịch sử kiểm chứng CC-07/CC-10/CC-03 — đếm trực tiếp ra số tổng hợp.
- **Mẫu đại diện (ghi rõ mẫu số, không cộng ra tổng dự án):** sơ cứu 6/58 ca, near miss 2/47 vụ, monitoring 10, START 10, JSA 10, audit 6, hồ sơ portal 20 giao dịch, chứng chỉ EPC-02 50/50 (đủ quần thể mẫu để tính 94%), NCR đã đóng EPC-02 20 bản ghi (đủ để tính 85%).
- **Giới hạn mẫu (không giấu):** 1 ngày-làm mẫu đại diện cho ~15.000 ngày-làm ở EPC-02 — mẫu chỉ đủ kiểm thử **công thức** cộng/trừ và TRIR/LTIR, **không** đủ để suy luận phân phối giờ làm việc, tăng ca hay năng suất. Khi có dữ liệu thật, thay toàn bộ trọng số bằng bản ghi ngày-làm thật (`samplingWeight` = 1). W-0008 (chưa induction) **không có** bản ghi giờ nào — đúng quy tắc (không induction = không vào công trường). W-0005 có 2 bản ghi ngày W49 gắn cờ `CERT_EXPIRED_AT_WORK` (chứng chỉ hết hạn 05/12 vẫn làm việc) — cố ý để thử cảnh báo R-01.

### 10.3. Các phép tính lại đã chứng minh (tính TỪ BẢN GHI GỐC, đối chiếu số tổng hợp)

Công thức từng phép tính ghi trong file JSON → `recomputation.checks[]`; script kiểm chứng độc lập (`/tmp/verify_tx.py`, chạy ngoài repo — không sửa file nào) cộng/đếm lại từ các mảng và so với `10-mock-data.json` sau patch V1.1: **46/46 PASS**.

| # | Phép tính | Công thức | Kết quả tính lại | Số tổng hợp (mock) | Khớp? |
|---|---|---|---|---|---|
| R1 | TRIR EPC-02 | 2 ca × 200.000 / 1.176.471 giờ | **0,34** | 0,34 (file 09 §3.7) | ✓ |
| R2 | LTIR EPC-02 | 1 ca LTI × 200.000 / 1.176.471 giờ | **0,17** | 0,17 (file 09 §3.7) | ✓ |
| R3 | PTW mở / quá hạn | COUNT(status ∈ {Đã cấp, Đang thực hiện, Quá hạn}) / COUNT(status = Quá hạn); theo từng hợp đồng | **85 / 7** (EPC-01: 1, EPC-02: 3, EPC-03: 2, NTP-02: 1 quá hạn) | 85 / 7 (`ptwTotals`) | ✓ |
| R4 | NCR mở / Major / quá hạn | COUNT mở = 23 (5 Major / 12 Minor / 6 Obs); quá hạn = status ∈ {Mở, Đang khắc phục, Quá hạn} VÀ dueDate < 11/12 | **23 / 5 / 4** (NCR-112, NCR-121, NCR-119, NCR-111) | 23 / 5 / 4 (`ncrTotals`) | ✓ |
| R5 | Nhóm Critical Control Performance EPC-02 | Có ≥ 01 CC Mất hiệu lực → band D → 0đ (file 09 §3.2) | **0đ** (CC-07 mất hiệu lực, CVR 10/12 T-06) | 0đ (`groupScores`) | ✓ |
| R6 | TRIR / LTIR toàn dự án | 6 × 200.000 / 4.800.000; 2 × 200.000 / 4.800.000 | **0,25 / 0,0833** | 0,25 / 0,0833 (`incidentTotals`) | ✓ |
| R7 | Điểm tổng Performance Rating EPC-02 | 0×30% + 100×25% + 75×15% + 75×15% + 100×15% (band: Assurance 23/25 = 92% → 100đ; CoW 22/25 = 88% → 75đ; NCR 17/20 = 85% → 75đ; Competency 47/50 = 94% → 100đ) | **62,5 → hạng C** | 62,5 / C | ✓ |
| W1 | Mô hình 4 biến A10 (file 12 §7.4) | T_A10(100; p = 18/20 = 0,90; e = 2/18 = 0,111; t_r = 17,5 phút) | **27,67 giờ/tuần → 86% tải** (trong dải cảnh báo sớm Q14 27,2–28,8 giờ, dưới trần 32 giờ) | Công thức §7.4 | ✓ |

Tính thêm từ file này (không nằm trong 5 phép bắt buộc): nhóm Critical Control Performance của **EPC-03 = 0đ** (CC-10 mất hiệu lực) — Performance Rating EPC-03 vẫn CHỜ TÍNH LẠI vì thiếu đầu vào các nhóm còn lại; điểm JSA trung bình mẫu 78,0 (khớp KPI-D4 toàn dự án); monitoring mẫu 8/10; START đúng hạn mẫu 9/10; CAPA đóng đúng hạn mẫu 4/6.

### 10.4. Kịch bản kiểm thử nào dùng được bộ dữ liệu này (để worker test dùng)

| Kịch bản / test | Dùng mảng nào trong `10-mock-transactions.json` | Ghi chú |
|---|---|---|
| KB-01, KB-02 (tiền kiểm) | `gateAssessments` (NTP-27 pointer) + `workers` | Tiền kiểm Hết hạn ≠ đình chỉ — xem §10.5 |
| KB-03 (stage-gate khóa cứng) | `gateAssessments` + `gateItems` (HĐ-NTP-33-2026: R1/R7 Chưa đạt) | R1/R7 là mục khóa cứng → nút 'Cho phép làm việc' bị khóa; R9 Đạt có điều kiện không khóa |
| KB-04 (PTW quá hạn leo thang) | `ptwRecords` (85 mở / 7 quá hạn, theo hợp đồng) | 7/85 = 8,2% > ngưỡng 5% → cờ đỏ cấp dự án (R-04) |
| KB-05 (chặn cấp PTW khi SWMS chưa duyệt) | `ptwNonOpenSamples` (PTW-1050 Dự thảo, `swmsApproved` = false) | — |
| KB-06 (NCR Major quá hạn) | `ncrOpenRecords` (NCR-112, NCR-121 quá hạn) + `capaRecords` (CAPA-082 quá hạn) | NCR-098 không tính quá hạn — xem §10.5 |
| KB-07 (Stop Work, chỉ người có quyền gỡ) | `stopWorkRecords` (SW-014 đang dừng) + `controlVerificationRecords` (CC-07) | Gỡ sau T-10 → T-11 + A6 xác nhận; G-1 đã xóa |
| KB-08 (MoC) | `gateItems` + `trainingRecords` (thay đổi nhân sự/thiết bị chưa có MoC → cờ R-02) | MoC mẫu vẫn trong `10-mock-data.json` |
| KB-09 (đánh giá cuối hợp đồng) | `scorecardInputsEPC02` + `recomputation` R7 | Chỉ EPC-02 có đủ đầu vào V1.1; các nhà thầu khác chờ tính lại |
| KB-10 (Do Not Use) | `workers` + `contractHoursYTD` (NTP-31: 0 PTW/NCR/giờ — đã đóng hợp đồng) | — |
| TC scorecard (file 11, dãy mới) | `scorecardInputsEPC02` (tử số/mẫu số từng nhóm) + `verificationChecks`/`ptwRecords`/`ncrClosedRecordsEPC02`/`trainingRecords` | Kiểm thử biên band 90/80/60 + N/A (file 09 §3.2, K-3) |
| TC trùng lặp (file 09 §6) | `workHoursRecords` WHR-DUP-A/B + `duplicateCases` (DUP-001, DUP-002) | Bản trùng trọng số 0 — không cộng vào tổng |
| TC workload A10 (file 12 §7.4) | `portalSubmissionSamples` (20 giao dịch W48–W49) | W1: 27,67 giờ → cờ vàng Q14 |
| TC R-01 (chứng chỉ hết hạn) | `workHoursRecords` (W-0005, cờ `CERT_EXPIRED_AT_WORK`) + `trainingRecords` (TR-W-0005-01 Hết hạn; TR-W-0008-IND Chưa hoàn thành) | — |

### 10.5. Điểm chưa khớp / điểm lệch đã biết (ghi rõ, không giấu)

> **Ghi chú vòng chốt V1.1 — 11/12/2026 (Worker Closer).** Mục 1, 3, 5 dưới đây đã được sửa/chốt trong vòng chốt V1.1 (PTW-1049 → Đang thực hiện; PTW quá hạn thứ 7 là PTW-TX-017, không phải PTW-TX-040; `gateApproverParam` → Q3 P-A sửa đổi; từ vựng stage-gate NTP-27 chốt 'Đạt có điều kiện') — các mục đó giữ lại dạng đã-sửa để lưu vết, không còn là điểm mở.

1. **PTW-1049 (mock) — ĐÃ SỬA ở V1.1 (11/12/2026):** PTW-1049 đã đổi từ Quá hạn sang Đang thực hiện trong `10-mock-data.json` (EPC-03 chỉ có 2 PTW quá hạn: PTW-1043, PTW-1047); PTW quá hạn thứ 7 là PTW-TX-017 (EPC-02) — PTW-TX-040 (EPC-03, Đang thực hiện) không phải PTW quá hạn. (Ghi chú lịch sử: bản trước vòng chốt ghi sai PTW quá hạn thứ 7 là PTW-TX-040.)
2. **PTW-1042 (mock) hết hạn nhưng vẫn 'Đang thực hiện':** expiry 10/12 19:00, snapshot 11/12 07:00 — trạng thái là chuẩn đếm trong file giao dịch; hệ thống thật phải tự chuyển Quá hạn khi hết hạn.
3. **Tham số `gateApproverParam` — ĐÃ SỬA ở V1.1 (11/12/2026):** GATE EPC-02 R2 và NTP-27 R1 đã cập nhật thành 'P-A sửa đổi (Q3 — DESIGN ACCEPTED: A2 xác nhận readiness thông thường; A1 quyết Đạt có điều kiện với tồn tại không trọng yếu)' trong `10-mock-transactions.json` — không còn marker chờ giá trị cũ.
4. **NCR-098 không tính quá hạn** theo quy tắc trạng thái + ngày (đã khắc phục xong, chờ xác minh); quy tắc chỉ-ngày sẽ cho 5 ca quá hạn thay vì 4 — test worker kiểm chứng theo quy tắc đã ghi rõ ở R4.
5. **Từ vựng stage-gate NTP-27 — ĐÃ CHỐT ở V1.1 (11/12/2026):** dùng 'Đạt có điều kiện' (GATE R1, R9 có điều kiện); từ 'Chưa đủ điều kiện' trong brief Wave 2 cũ không dùng nữa — hiệu lực Q-KT7 như nhau (chặn huy động/mời thầu mới, không đình chỉ thi công).
6. **Chi tiết suy giảm CC-03:** mock sau patch ghi '1/2 dây cứu sinh dự phòng mòn' (10/12, B2) — file giao dịch theo mock; ví dụ trong file 09 §3.5 ghi '1/6 điểm neo không đạt' là ví dụ minh họa khác, không phải cùng lần kiểm chứng.
7. **Chính tả trạng thái:** một số trường trong `10-mock-data.json` đang ghi không dấu (VD 'Qua han', 'Mat hieu luc', 'Con hieu luc'); file giao dịch dùng đúng chính tả có dấu theo từ vựng file 06 §0.4 / file 09 §3.5 (tiêu đề/mô tả của bản ghi copy từ mock giữ nguyên văn, chỉ trường trạng thái/loại được chuẩn hóa). Script kiểm chứng chuẩn hóa dấu cả hai phía khi đối chiếu.

### 10.6. Giới hạn của bộ dữ liệu này

- Mẫu giờ làm việc mỏng (xem §10.2) — chỉ đủ kiểm thử công thức, không suy luận phân phối.
- Tỉ lệ mẫu (monitoring 80%, START 90%, JSA 78,0, CAPA 4/6, audit 13/17) là tỉ lệ **của mẫu**, không phải tỉ lệ toàn dự án trong `10-mock-data.json` (monitoring 82%, START 91%, NCR đóng đúng hạn 76%, audit 71%) — trừ JSA 78,0 trùng khớp do thiết kế mẫu. Không dùng tỉ lệ mẫu để kết luận tỉ lệ toàn dự án.
- EPC-03 và 44 hợp đồng còn lại chưa đủ đầu vào để tính lại Performance Rating V1.1 đầy đủ trong file này (thiếu verification/PTW/NCR/chứng chỉ theo từng nhóm) — chỉ nhóm CC (= 0đ) là tính được chắc chắn.
- Khi có dữ liệu thật: thay toàn bộ file này bằng bản ghi thật (trọng số = 1), xóa tuyên bố GIẢ ĐỊNH, và chạy lại script kiểm chứng với số tổng hợp thật.

---

*Hết file 10. File đi kèm: `10-mock-data.json`, `10-mock-transactions.json`, `09-kpi-scorecard-canh-bao.md`, `11-test-nghiep-vu-e2e.md`.*
