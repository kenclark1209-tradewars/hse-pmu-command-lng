# 10 — KỊCH BẢN DỮ LIỆU GIẢ LẬP
## Contractor Command Center — LNG Nghi Sơn (phía chủ đầu tư)

| | |
|---|---|
| **Trạng thái** | **THIẾT KẾ — CHƯA PHÊ DUYỆT.** Tài liệu thiết kế, không phải số liệu thật. |
| **Ngày** | 11/12/2026 |
| **Nhóm** | Quy tắc – Dữ liệu – Kiểm thử |
| **File dữ liệu đi kèm** | `10-mock-data.json` — các số trong file .md này và file .json **PHẢI khớp nhau** (đã kiểm chứng bằng script: 45 nhà thầu, 3.000 lao động, PTW 85 mở/7 quá hạn, NCR 23 mở/5 Major, 6 sự cố phải ghi nhận YTD, TRIR 0,25, LTIR 0,0833). |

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

## 2. DANH SÁCH 45 NHÀ THẦU (GIẢ ĐỊNH — toàn bộ bảng này là GIẢ ĐỊNH)

Cột "LĐ" = lao động ở cao điểm (GIẢ ĐỊNH). Cột "Sự cố YTD" = số sự cố phải ghi nhận (FAT+LTI+MTC+RWDC) từ đầu dự án tới 10/12/2026 (GIẢ ĐỊNH). Scorecard "—" = chưa chấm (nhà thầu đang tiền kiểm, chưa vào thi công).

| Mã | Nhà thầu (GIẢ ĐỊNH) | Gói | Khu | Mode | Vòng đời | Tiền kiểm (điểm) | Stage-gate | LĐ | PTW mở / quá hạn | NCR mở (Major) | Sự cố YTD | Scorecard |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| EPC-01 | EPC Cảng & Bến — Liên danh Cảng Nghi Sơn | EPC-01 | Z1 | Mode 2 | Đang thi công | Đạt (86) | Đủ điều kiện | 420 | 18 / 1 | 3 (1) | 1 | B (82) |
| EPC-02 | EPC Bồn chứa LNG & Tái hóa khí — Liên danh Bồn LNG | EPC-02 | Z2 | Mode 2 | Đang thi công | Đạt có điều kiện (HSEIP) (74) | Đạt có điều kiện | 560 | 22 / 3 | 6 (2) | 2 | C (84,95) — KHÓA CỨNG |
| EPC-03 | EPC Nhà máy điện — Liên danh Điện Nghi Sơn | EPC-03 | Z3 | Mode 2 | Đang thi công | Đạt (81) | Đủ điều kiện | 640 | 20 / 2 | 5 (1) | 2 | C (71) |
| EPC-04 | EPC Hạ tầng, Bãi tập kết & Văn phòng | EPC-04 | Z4 | Mode 2 | Đang thi công | Đạt (88) | Đủ điều kiện | 380 | 12 / 0 | 2 (0) | 0 | B (84) |
| EPC-05 | EPC Khu lưu trú & Tiện ích | EPC-05 | Z5 | Mode 2 | Đang thi công | Đạt (92) | Đủ điều kiện | 260 | 6 / 0 | 1 (0) | 0 | A (91) |
| NTP-01 | NTP Giàn giáo & Tiếp cận trên cao | EPC-03 | Z3 | Mode 2 | Đang thi công | Đạt (84) | Đủ điều kiện | 55 | 2 / 0 | 0 (0) | 0 | B (83) |
| NTP-02 | NTP Nâng hạ & Cẩu | EPC-02 | Z2 | Mode 2 | Đang thi công | Đạt có điều kiện (HSEIP) (72) | Đạt có điều kiện | 50 | 2 / 1 | 2 (0) | 0 | C (68) |
| NTP-03 | NTP Kết cấu thép | EPC-03 | Z3 | Mode 2 | Đang thi công | Đạt (80) | Đủ điều kiện | 45 | 1 / 0 | 0 (0) | 0 | B (79) |
| NTP-04 | NTP Ống & Hàn | EPC-02 | Z2 | Mode 2 | Đang thi công | Đạt (78) | Đủ điều kiện | 42 | 0 / 0 | 0 (0) | 0 | B (77) |
| NTP-05 | NTP Điện & Thiết bị điện | EPC-03 | Z3 | Mode 1 | Đang thi công | Đạt (85) | Đủ điều kiện | 38 | 0 / 0 | 0 (0) | 0 | B (82) |
| NTP-06 | NTP Nạo vét & Thi công biển | EPC-01 | Z1 | Mode 2 | Đang thi công | Đạt (79) | Đủ điều kiện | 35 | 0 / 0 | 0 (0) | 0 | B (78) |
| NTP-07 | NTP Sơn & Cách nhiệt | EPC-02 | Z2 | Mode 2 | Đang thi công | Đạt (76) | Đủ điều kiện | 28 | 0 / 0 | 1 (0) | 1 | C (70) |
| NTP-08 | NTP Bê tông & Cốt thép | EPC-04 | Z4 | Mode 2 | Đang thi công | Đạt (82) | Đủ điều kiện | 26 | 1 / 0 | 0 (0) | 0 | B (80) |
| NTP-09 | NTP Cơ khí & Lắp máy | EPC-03 | Z3 | Mode 2 | Đang thi công | Đạt (81) | Đủ điều kiện | 25 | 0 / 0 | 0 (0) | 0 | B (81) |
| NTP-10 | NTP Vận chuyển nội bộ | EPC-04 | Z4 | Mode 2 | Đang thi công | Đạt (77) | Đủ điều kiện | 24 | 0 / 0 | 0 (0) | 0 | C (72) |
| NTP-11 | NTP PCCC & Thiết bị chữa cháy | EPC-05 | Z5 | Mode 2 | Đang thi công | Đạt (86) | Đủ điều kiện | 22 | 0 / 0 | 0 (0) | 0 | B (84) |
| NTP-12 | NTP Cấp thoát nước & HVAC | EPC-04 | Z4 | Mode 2 | Đang thi công | Đạt (83) | Đủ điều kiện | 22 | 1 / 0 | 0 (0) | 0 | B (80) |
| NTP-13 | NTP Kiểm định không phá hủy (NDT) | EPC-02 | Z2 | Mode 2 | Đang thi công | Đạt (88) | Đủ điều kiện | 20 | 0 / 0 | 0 (0) | 0 | A (90) |
| NTP-14 | NTP Đào đất & Nền móng | EPC-04 | Z4 | Mode 2 | Tạm đình chỉ | Đạt có điều kiện (HSEIP) (70) | Đủ điều kiện | 20 | 0 / 0 | 1 (1) | 0 | C (64) |
| NTP-15 | NTP Bảo vệ & Kiểm soát ra vào | EPC-04 | Z4 | Mode 2 | Đang thi công | Đạt (80) | Đủ điều kiện | 18 | 0 / 0 | 0 (0) | 0 | B (78) |
| NTP-16 | NTP Vệ sinh công nghiệp | EPC-05 | Z5 | Mode 2 | Đang thi công | Đạt (79) | Đủ điều kiện | 18 | 0 / 0 | 0 (0) | 0 | B (76) |
| NTP-17 | NTP Lắp đặt bồn & Thiết bị áp lực | EPC-02 | Z2 | Mode 2 | Đang thi công | Đạt (75) | Đủ điều kiện | 16 | 0 / 0 | 1 (0) | 0 | C (69) |
| NTP-18 | NTP Lắp đặt đường ống LNG | EPC-02 | Z2 | Mode 2 | Đang thi công | Đạt (83) | Đủ điều kiện | 16 | 0 / 0 | 0 (0) | 0 | B (82) |
| NTP-19 | NTP Thử áp & Thử thủy lực | EPC-02 | Z2 | Mode 2 | Đang thi công | Đạt (87) | Đủ điều kiện | 15 | 0 / 0 | 0 (0) | 0 | A (89) |
| NTP-20 | NTP Tự động hóa & Điều khiển | EPC-03 | Z3 | Mode 2 | Đang thi công | Đạt (84) | Đủ điều kiện | 15 | 0 / 0 | 0 (0) | 0 | B (83) |
| NTP-21 | NTP Cọc & Xử lý nền | EPC-01 | Z1 | Mode 2 | Đang thi công | Đạt (78) | Đủ điều kiện | 14 | 0 / 0 | 0 (0) | 0 | B (77) |
| NTP-22 | NTP San lấp & Mặt bằng | EPC-04 | Z4 | Mode 2 | Đang thi công | Đạt (76) | Đủ điều kiện | 14 | 0 / 0 | 0 (0) | 0 | C (71) |
| NTP-23 | NTP Lặn & Công việc dưới nước | EPC-01 | Z1 | Mode 2 | Đang thi công | Đạt có điều kiện (HSEIP) (71) | Đạt có điều kiện | 13 | 0 / 0 | 1 (0) | 0 | C (66) |
| NTP-24 | NTP Chụp X-quang & Kiểm tra mối hàn | EPC-02 | Z2 | Mode 2 | Đang thi công | Đạt (85) | Đủ điều kiện | 13 | 0 / 0 | 0 (0) | 0 | B (84) |
| NTP-25 | NTP Cung cấp giàn giáo (cho thuê) | EPC-03 | Z3 | Mode 3 | Đang thi công | Đạt (81) | Đủ điều kiện | 12 | 0 / 0 | 0 (0) | 0 | B (79) |
| NTP-26 | NTP Cung cấp thiết bị nâng (cho thuê) | EPC-02 | Z2 | Mode 3 | Đang thi công | Đạt (80) | Đủ điều kiện | 12 | 0 / 0 | 0 (0) | 0 | B (78) |
| NTP-27 | NTP Xây dựng nhà tạm & Lán trại | EPC-05 | Z5 | Mode 2 | Tạm đình chỉ | Hết hạn (76) | Chưa đủ điều kiện | 11 | 0 / 0 | 0 (0) | 0 | C (65) |
| NTP-28 | NTP Cung ứng suất ăn công trường | EPC-05 | Z5 | Mode 3 | Đang thi công | Đạt (82) | Đủ điều kiện | 11 | 0 / 0 | 0 (0) | 0 | B (81) |
| NTP-29 | NTP Xử lý chất thải | EPC-04 | Z4 | Mode 2 | Đang thi công | Đạt (79) | Đủ điều kiện | 10 | 0 / 0 | 0 (0) | 0 | B (77) |
| NTP-30 | NTP Quan trắc môi trường | EPC-04 | Z4 | Mode 2 | Đang thi công | Đạt (86) | Đủ điều kiện | 10 | 0 / 0 | 0 (0) | 0 | A (88) |
| NTP-31 | NTP Vận chuyển biển & Sà lan | EPC-01 | Z1 | Mode 2 | Đã đóng hợp đồng | Không đạt (58) | Từ chối | 9 | 0 / 0 | 0 (0) | 0 | D (52) — DO NOT USE |
| NTP-32 | NTP Lắp đặt thang máy & Thiết bị nâng người | EPC-03 | Z3 | Mode 2 | Đang thi công | Đạt (81) | Đủ điều kiện | 9 | 0 / 0 | 0 (0) | 0 | B (80) |
| NTP-33 | NTP Cây xanh & Cảnh quan | EPC-05 | Z5 | Mode 2 | Đang huy động | Đạt (78) | Chưa đủ điều kiện | 8 | 0 / 0 | 0 (0) | 0 | B (76) |
| NTP-34 | NTP Sơn phủ chống cháy | EPC-02 | Z2 | Mode 2 | Đang huy động | Đạt (80) | Chưa đủ điều kiện | 8 | 0 / 0 | 0 (0) | 0 | B (79) |
| NTP-35 | NTP Lắp đặt hệ thống báo cháy | EPC-03 | Z3 | Mode 2 | Đang huy động | Đạt có điều kiện (HSEIP) (73) | Đạt có điều kiện | 7 | 0 / 0 | 0 (0) | 0 | C (70) |
| NTP-36 | NTP Tháo dỡ & Hoàn trả mặt bằng | EPC-04 | Z4 | Mode 2 | Đang rút quân | Đạt (77) | Đủ điều kiện | 7 | 0 / 0 | 0 (0) | 0 | B (75) |
| NTP-37 | NTP Dọn dẹp & Bàn giao khu vực | EPC-05 | Z5 | Mode 2 | Đang rút quân | Đạt (79) | Đủ điều kiện | 6 | 0 / 0 | 0 (0) | 0 | B (78) |
| NTP-38 | NTP Cung cấp bê tông thương phẩm | EPC-04 | Z4 | Mode 3 | Tiền kiểm | Không đạt (55) | Từ chối | 6 | 0 / 0 | 0 (0) | 0 | — (chưa chấm) |
| NTP-39 | NTP Cung cấp vật liệu xây dựng | EPC-04 | Z4 | Mode 3 | Tiền kiểm | Đạt (82) | Chưa đủ điều kiện | 5 | 0 / 0 | 0 (0) | 0 | — (chưa chấm) |
| NTP-40 | NTP Cung cấp nhiên liệu & Dầu nhờn | EPC-04 | Z4 | Mode 3 | Tiền kiểm | Đạt (84) | Chưa đủ điều kiện | 5 | 0 / 0 | 0 (0) | 0 | — (chưa chấm) |

### 2.1. Tổng hợp từ bảng trên (GIẢ ĐỊNH — đã kiểm chứng bằng script, khớp `10-mock-data.json`)

| Chỉ tiêu | Giá trị (GIẢ ĐỊNH) |
|---|---|
| Tổng nhà thầu | 45 (5 EPC + 40 NTP) |
| Tổng lao động cao điểm | 3.000 (EPC 2.260 + NTP 740) |
| Vòng đời: Đang thi công / Đang huy động / Tiền kiểm / Đang rút quân / Tạm đình chỉ / Đã đóng hợp đồng | 34 / 3 / 3 / 2 / 2 / 1 |
| Tiền kiểm: Đạt / Đạt có điều kiện (HSEIP) / Không đạt / Hết hạn | 37 / 5 / 2 / 1 |
| Stage-gate: Đủ điều kiện / Đạt có điều kiện / Chưa đủ điều kiện / Từ chối | (xem bảng — NTP-38, NTP-31: Từ chối; NTP-27, NTP-33, NTP-34, NTP-39, NTP-40: Chưa đủ điều kiện) |
| PTW đang mở / quá hạn | 85 / 7 |
| NCR đang mở (Major / Minor / Observation) | 23 (5 / 12 / 6), trong đó quá hạn 4 |
| Sự cố phải ghi nhận YTD (FAT / LTI / MTC / RWDC) | 6 (0 / 2 / 3 / 1) |
| Scorecard: A / B / C / D / chưa chấm | 4 / 26 / 11 / 1 / 3 |
| Do Not Use | 1 (NTP-31) — xem kịch bản KB-10 |
| Tạm đình chỉ | 1 (NTP-14) |

---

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

12 kiểm soát trọng yếu mẫu (chi tiết trong `10-mock-data.json` → `criticalControls`). **Ít nhất 1 trường hợp mất hiệu lực (CC-07) để thử quy tắc chặn cứng G-1.**

| Mã | Kiểm soát trọng yếu (GIẢ ĐỊNH) | Nhà thầu | Khu | Trạng thái | Xác minh lần cuối (GIẢ ĐỊNH) |
|---|---|---|---|---|---|
| CC-01 | Cô lập năng lượng (LOTO) — thử áp Z2 | EPC-02 | Z2 | Hiệu lực | 09/12 — B1 |
| CC-02 | Giám sát không gian hạn chế (standby man + đo khí) | EPC-02 | Z2 | Hiệu lực | 10/12 — B1 |
| CC-03 | Hệ thống chống rơi — làm việc trên cao Z3 | EPC-03 | Z3 | Hiệu lực | 08/12 — B2 |
| CC-04 | Kế hoạch nâng hạ — cẩu lớn 250T Z2 | NTP-02 | Z2 | Hiệu lực | 07/12 — B1 |
| CC-05 | Kiểm soát nhiệt độ thấp (lạnh sâu) — bồn LNG | EPC-02 | Z2 | Hiệu lực | 09/12 — A3 |
| CC-06 | Hệ thống PCCC cố định — khu bồn chứa | EPC-02 | Z2 | Hiệu lực | 05/12 — A8 |
| **CC-07** | **Cô lập năng lượng (LOTO) — hệ thống điện tạm Z2 (tủ điện chính)** | **EPC-02** | **Z2** | **MẤT HIỆU LỰC** | **10/12 — B1: 2/5 khóa LOTO không có thẻ, 1 mạch chưa cô lập nhưng đã cấp PTW điện** |
| CC-08 | Rào chắn sinh mạng — mép sàn Z3 | EPC-03 | Z3 | Hiệu lực | 10/12 — B2 |
| CC-09 | Kiểm soát giao thông nội bộ — giao lộ Z2/Z3 | EPC-04 | Z4 | Hiệu lực | 06/12 — B2 |
| CC-10 | Giám sát khí dễ cháy — khu vực hàn cắt Z3 | EPC-03 | Z3 | Suy giảm (cần theo dõi) | 09/12 — B2: 1 máy đo khí hết hạn hiệu chuẩn 02/12 |
| CC-11 | Ứng phó tràn đổ — cảng Z1 | EPC-01 | Z1 | Hiệu lực | 04/12 — B3 |
| CC-12 | Kiểm soát ra vào — cổng chính Z4 | NTP-15 | Z4 | Hiệu lực | 10/12 — SEC |

**Hệ quả thiết kế (GIẢ ĐỊNH):** CC-07 mất hiệu lực → Scorecard EPC-02 bị khóa cứng ở hạng tối đa C (dù điểm tổng 84,95 → hạng B theo điểm). Xem `09-kpi-scorecard-canh-bao.md` §3.3 ví dụ số.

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

### 6.2. NCR — 12 mẫu chi tiết, tổng mở 23 (Major 5 / Minor 12 / Observation 6), quá hạn 4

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

7 PTW quá hạn: PTW-1043, 1044, 1045, 1046, 1047, 1048, 1049 (chi tiết trong JSON). PTW-1050 ở trạng thái Dự thảo với SWMS chưa phê duyệt — **hệ thống phải chặn cấp** (xem kịch bản KB-05 và test TC-3.1).

### 6.7. Document / Requirement — mẫu có ngày hiệu lực + phiên bản

| Mã | Nhà thầu | Loại | Phiên bản | Hiệu lực (GIẢ ĐỊNH) | Trạng thái |
|---|---|---|---|---|---|
| DOC-001 | EPC-02 | HSE Plan Rev.3 | 3.0 | 01/08/2026 – 31/07/2027 | Đã phê duyệt |
| DOC-002 | EPC-02 | Bảo hiểm bồi thường lao động + bên thứ ba | 1.0 | 01/08/2026 – **31/12/2026** | Đã phê duyệt — **sắp hết hạn (cảnh báo T-30)** |
| DOC-003 | NTP-27 | HSE Plan Rev.1 | 1.0 | 01/06/2026 – **30/11/2026** | **Hết hạn** — tiền kiểm hết hạn |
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

- **Bối cảnh:** cuối ngày 10/12, 7 PTW quá hạn (PTW-1043…1049).
- **Dữ liệu đầu vào:** `ptws` (7 quá hạn) + `ptwTotals` (85 mở / 7 quá hạn = 8,2% > ngưỡng tham số 5%).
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
- **Kết quả kỳ vọng:** chỉ A2/A1 (theo RACI file 09 §5) gỡ được; người không có quyền bấm gỡ bị chặn + ghi `AuditTrailEntry`; công việc chỉ được làm lại sau khi CC-07 được xác minh lại thành `Hiệu lực` (gỡ chặn cứng G-1 đồng thời). (Test chi tiết: TC-5.x.)

### KB-08 — MoC chưa phê duyệt thì không được áp dụng (MOC-009, MOC-011)

- **Bối cảnh:** EPC-02 thay HSSE Manager (MOC-009, đang đánh giá); NTP-02 đổi cẩu 250T→300T (MOC-011, đề xuất).
- **Dữ liệu đầu vào:** `mocs` MOC-009 (Đang đánh giá), MOC-011 (Đề xuất); MOC-010 (Đã phê duyệt) làm đối chứng.
- **Các bước:** (1) EPC-02 đưa HSSE Manager mới vào làm việc khi MOC-009 chưa phê duyệt → hệ thống cờ R-02; (2) NTP-02 đưa cẩu 300T vào công trường khi MOC-011 mới ở Đề xuất → chặn tại cổng (thiết bị chưa đăng ký theo MoC); (3) MOC-010 đã phê duyệt → thay đổi phạm vi Z3 được áp dụng bình thường.
- **Kết quả kỳ vọng:** thay đổi chưa phê duyệt không có hiệu lực trong hệ thống (nhân sự/thiết bị mới không được ghi nhận là đã phê duyệt); cảnh báo R-02 gửi A6 + A2 trong 24h; quá 7 ngày chưa nộp/hoàn tất MoC → leo thang A1 + tạm dừng việc liên quan.

### KB-09 — Đánh giá cuối hợp đồng + nâng/hạ hạng (EPC-05 vs EPC-03)

- **Bối cảnh:** cuối kỳ đánh giá tháng T18: EPC-05 hạng A (91 điểm), EPC-03 hạng C (71 điểm) kỳ thứ 2 liên tiếp.
- **Dữ liệu đầu vào:** `contractors` EPC-05 (A, 91), EPC-03 (C, 71); lịch sử hạng kỳ trước (GIẢ ĐỊNH: EPC-03 kỳ T17 cũng hạng C; EPC-05 kỳ T17 hạng A).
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
| Số nhà thầu | 45 | 45 (`contractors`) | ✓ |
| Lao động cao điểm | 3.000 | 3.000 (tổng `headcountPeak`) | ✓ |
| PTW mở / quá hạn | 85 / 7 | 85 / 7 (`ptwTotals`) | ✓ |
| NCR mở (Major/Minor/Obs) | 23 (5/12/6) | 23 (5/12/6) (`ncrTotals`) | ✓ |
| Sự cố YTD (FAT/LTI/MTC/RWDC) | 6 (0/2/3/1) | 6 (0/2/3/1) (`incidentTotals`) | ✓ |
| TRIR / LTIR | 0,25 / 0,0833 | 0,25 / 0,0833 (`kpis.lagging`) | ✓ |
| CriticalControl mất hiệu lực | CC-07 (EPC-02) | CC-07 (`criticalControls`) | ✓ |
| Scorecard EPC-02 | C (88) — khóa cứng | C, 88, hardGateLocked=true | ✓ |
| Do Not Use | NTP-31 | NTP-31 (`doNotUse`=true) | ✓ |
| Tạm đình chỉ | NTP-14 | NTP-14 (`suspended`=true) | ✓ |
| Ban HSSE | 12 người V4-A + SEC | 13 mục (`hsseTeam`) | ✓ |

**Lưu ý về số liệu mẫu vs số liệu tổng:** một số thực thể chỉ liệt kê mẫu chi tiết (12 lao động, 10 PTW, 12 NCR, 8 sự cố, 5 CAPA, 2 Stop Work, 5 MoC, 7 Document) trong khi số tổng là toàn dự án (3.000 lao động, 85 PTW, 23 NCR…). Đây là thiết kế có chủ ý — ghi rõ trong từng mục — không phải thiếu dữ liệu. Nhóm wireframe/kiến trúc dùng mẫu chi tiết để vẽ luồng, dùng số tổng để vẽ dashboard.

---

## 9. QUYẾT ĐỊNH CẦN ANH CHỐT (thuộc phạm vi file này)

| # | Quyết định |
|---|---|
| D-1 | Danh sách nhà thầu thật (tên, gói thầu, phạm vi) để thay bộ dữ liệu GIẢ ĐỊNH này — khi nào có? |
| D-2 | Thời điểm snapshot chạy thử: giữ tháng T18 (cao điểm GĐ2) hay đổi sang thời điểm khác? |
| D-3 | Tên GIẢ ĐỊNH trong Ban HSSE: giữ nguyên để chạy thử, hay thay bằng tên thật khi có quyết định nhân sự? |
| D-4 | Có bổ sung thực thể `Complaint` (khiếu nại) vào danh mục thực thể chuẩn không (KPI-L6 đang cần nó)? |

---

*Hết file 10. File đi kèm: `10-mock-data.json`, `09-kpi-scorecard-canh-bao.md`, `11-test-nghiep-vu-e2e.md`.*
