# Phase 1.1-C — Requirement Coverage: rà sâu 9 nhóm tài liệu LNG (13/12/2026)

Phạm vi: chỉ sửa `obligation-library.js`, docs coverage và test coverage riêng.
Không sửa `ws-views.js` / `v7-command.js` / CSS (Phần B), không ghi đè Phần A,
không đẩy git, không merge/deploy. Anh Thắng xác nhận 13:09 13/12/2026.

## Nguồn nguyên văn đã đọc

Bản dịch trong `~/workspace/your_files/lng-nghi-son-*/` (mã S-000-1654-xxxxV),
trích toàn văn từng tài liệu rồi rà theo mục lục/điều khoản. Số trang chỉ ghi khi
mục lục tài liệu ghi số trang (LNG-0100/0210/0520/0530/0700/0305); LNG-0250/0425/
0510/0430 mục lục không ghi trang từng mục nên giữ "chưa xác định trang" —
không bịa trang. Phiên bản lấy từ bìa tài liệu (Rev. A, riêng LNG-0210/0700 Rev. 0).

## Bảng coverage thật 9 nhóm (trước → sau)

"Điều khoản đã rà soát" = số mục đánh số duy nhất trong mục lục tài liệu.
"Truy vết điều khoản" = nghĩa vụ ghi § cho chính tài liệu đó (không tính nghĩa vụ
chỉ nhắc tên tài liệu). Không dùng "57/59 tài liệu được nhắc tới" làm bằng chứng
trích xuất đầy đủ.

| Nhóm | Điều khoản đã rà soát | Nghĩa vụ trước → sau | Truy vết điều khoản trước → sau | Có trang (mục lục) |
|---|---|---|---|---|
| LNG-0250 quản lý nhà thầu | 98 | 60 → 61 | 43 → 55 | 3 |
| LNG-0100 SWMS/JSA | 29 | 7 → 9 | 6 → 9 | 6 |
| LNG-0210 đào tạo | 32 | 6 → 10 | 4 → 10 | 7 |
| LNG-0425 thiết bị | 64 | 4 → 9 | 0 → 9 | 0 (mục lục không ghi trang) |
| LNG-0510 trên cao | 30 | 1 → 5 | 0 → 5 | 0 (mục lục không ghi trang) |
| LNG-0520 không gian hạn chế | 30 | 3 → 7 | 1 → 7 | 6 |
| LNG-0530 nâng hạ | 110 | 2 → 6 | 0 → 6 | 6 |
| LNG-0430 công tác điện | 36 | 1 → 5 | 0 → 5 | 0 (mục lục không ghi trang) |
| LNG-0700 an ninh | 86 | 4 → 8 | 1 → 7 | 7 |

Toàn thư viện: 107 → **139 nghĩa vụ** (+32, mục M trong obligation-library.js);
truy vết điều khoản 58 → **105**; truy vết tài liệu 57/59 → **58/59**;
tài liệu tới mức điều khoản 10 → **15**; DR link phân biệt 94 → **97/127**
(liên kết Document Register hiện có, không nhân bản); PENDING APPROVAL 43 → 49.

Mỗi nghĩa vụ bổ sung đủ: tài liệu + điều khoản/mục + trang (nếu mục lục ghi) +
phiên bản, tiêu chí đạt (`evidence.acceptance`), bằng chứng cần kiểm chứng
(`evidence.required` + `drLinks`), phân loại LAW/CONTRACT/PROJECT STANDARD/
PROPOSED, đối tượng/điều kiện áp dụng, người thực hiện/xác minh/phê duyệt,
trigger/tần suất/hạn, escalation + điều kiện chặn (`nonCompliance`).
Nghĩa vụ chưa duyệt thẩm quyền giữ PENDING APPROVAL + pendingRef.

## Nghĩa vụ bổ sung theo nhóm (32)

- **LNG-0250 (1):** OBL-EQ-13 thay đá mài người bổ nhiệm văn bản + dụng cụ đạn nổ (§13.2–13.3).
- **LNG-0100 (2):** OBL-SWMS-07 họp SWMS/JSA mẫu Phụ lục 5 (§10); OBL-SWMS-08 tự rà soát/kiểm toán JSA-SWMS (§5.1–5.2, PENDING P18 vì LNG-0002 thiếu).
- **LNG-0210 (3):** OBL-IND-11 nhắc lại hằng năm/3 năm (§6.8); OBL-IND-12 thẻ ATLĐ hiệu lực 5 năm (§6.11, LAW); OBL-IND-13 báo cáo đào tạo tháng + rà soát 2 tháng (§7.2/§8.1/§10).
- **LNG-0425 (5):** OBL-EQ-14 pre-start hằng ngày (§10.4.1); OBL-EQ-15 tốc độ 20/60 km/h (§7.1); OBL-EQ-16 kế hoạch giao thông/vùng cấm/đóng đường báo trước 24h (§5); OBL-EQ-17 cải tiến cần phê duyệt NSX + báo hư hỏng (§9.1–9.2); OBL-EQ-18 xe nâng/MEWP (§12–13).
- **LNG-0510 (4):** OBL-WRK-08 lan can 950–1.050/toe ≥150/khe ≤470 + HOLE BELOW (§4.2/4.4/4.5); OBL-WRK-09 dây đai đôi + kiểm tra lifeline tuần/tháng (§4.6–4.9); OBL-WRK-10 dừng việc mưa 50 mm/h, gió >12 m/s + cứu hộ phê duyệt (§4.14/§6); OBL-WRK-11 vật rơi (§5).
- **LNG-0520 (4):** OBL-WRK-12 thử khí AGT O2 19,5–23,5% (§5.1.8); OBL-WRK-13 cô lập blanking + thông gió (§5.11/5.1.9); OBL-WRK-14 đào tạo hiệu lực 12 tháng, người trực cửa (§4.2/§5.9); OBL-WRK-15 cứu nạn + giấy phép một ca + nhật ký vào/ra (§5.12/Phụ lục).
- **LNG-0530 (4):** OBL-WRK-16 phân loại lần nâng theo ngưỡng (§7.9.1); OBL-WRK-17 anti-two-block/LMI hiệu chuẩn quý + gió >10 m/s (§7.6/§15.2); OBL-WRK-18 phụ kiện nâng thẻ quý/năm + sổ đăng ký (§11); OBL-WRK-19 không nâng qua người + rào bán kính quay (§7.9.3/§13).
- **LNG-0430 (4):** OBL-EQ-19 test/tag 3 tháng mã màu + RCD 6 tháng (§5.5); OBL-EQ-20 tủ điện RCD ≤30 mA, trống ≥1,2 m, IP56 (§5.1); OBL-EQ-21 việc gần đường dây trên không/ngầm + spotter (§6); OBL-EQ-22 thợ điện có phép + báo điện giật ngay (§3.2.4/§4.2.3/§7).
- **LNG-0700 (4):** OBL-SEC-08 khách thăm báo trước 24h + escort (Phụ lục 1); OBL-SEC-09 SCSP phê duyệt + audit 6 tháng (§8.4/§20.2); OBL-SEC-10 báo cáo an ninh ngay/tháng (§9/§20.1); OBL-SEC-11 cấp độ khám xét ngẫu nhiên/50%/100% + vũ lực tối thiểu (§7.5/§15.5/§19).
- **LNG-0305 (1):** OBL-GOV-13 văn phòng PCCC tháng/điện năm/checklist (§4.3–4.6).

Đồng thời nâng truy vết điều khoản/trang/phiên bản cho 19 nghĩa vụ cũ thuộc 9 nhóm
(OBL-IND-02/04/05, OBL-SWMS-01/03/05/06, OBL-SEC-03/05/07, OBL-EQ-01/02/03/04/06/08/12,
OBL-WRK-01/02/03) và ghi phiên bản cho 11 tài liệu trong `documents[]`.

## LNG-0170 và LNG-0305 — đánh giá áp dụng

- **LNG-0170** (Rev. A, 4 mục): đã đọc nguyên văn — mô tả địa điểm camp dự kiến
  thuê (~13 ha, 1.200 người, cách dự án 3 km, cổng bảo vệ 24/7). Đây là thông tin
  bối cảnh lựa chọn địa điểm, không có điều khoản nghĩa vụ vận hành cho nhà thầu.
  Nghĩa vụ camp/an ninh khu lưu trú truy vết qua LNG-0310 và LNG-0700 §18.
  **Giữ chưa truy vết có lý do**, không tạo nghĩa vụ cho đủ số.
- **LNG-0305** (Rev. A, 6 trang, 16 mục): có nghĩa vụ vận hành thật nhưng rủi ro
  thấp — bình chữa cháy kiểm tra mỗi tháng (§4.3), thiết bị điện văn phòng kiểm tra
  hằng năm (§4.4), checklist Phụ lục 1. Truy vết **1 nghĩa vụ gộp OBL-GOV-13**.

## Mâu thuẫn/giới hạn phát hiện trong tài liệu gốc (giữ PENDING, không tự sửa chuẩn)

1. **LNG-0520 LEL:** §5.1.8 yêu cầu 0% LEL trước khi vào, Phụ lục 1 (giấy phép)
   ghi <10% LEL. OBL-WRK-12 áp mức nghiêm ngặt hơn (0%) và giữ PENDING P3 chờ làm rõ.
2. **LNG-0530 §7.9.4:** khoảng cách cẩu–đường dây điện gốc ghi "Ten ((5)) metres"
   — chữ/số mâu thuẫn; bản dịch lấy 5 m. Ghi rõ trong OBL-EQ-21, cần xác nhận
   theo quy định hiện hành trước áp dụng.
3. **Ngưỡng nâng đặc biệt:** LNG-0530 §7.9.1 (tải >25 tấn, >80% bảng tải) khác
   DR-10-05 của Document Register (>20 tấn, >75%). OBL-WRK-16 áp ngưỡng nghiêm
   ngặt hơn, PENDING đối chiếu phê duyệt.
4. **Trang:** LNG-0250/0425/0510/0430 mục lục không ghi số trang từng mục —
   truy vết dừng ở điều khoản, trang ghi rõ chưa xác định.
5. **6 nghĩa vụ LNG-0250 không có điều khoản gốc** (OBL-PQ-02 tiền kiểm,
   OBL-IND-08 cơ chế tự động, OBL-PTW-03 phân cấp issuer, OBL-PTW-07 ma trận
   khởi động lại, OBL-NCR-03, OBL-GOV-05 scorecard) giữ ghi rõ "chưa xác định
   điều khoản" + PENDING — là thiết kế xây mới, không trình bày như quy định gốc.
6. Event trigger của nghĩa vụ mới tái dùng event đã có producer trong
   EVENT_REGISTRY (v7-command.js) thay vì tạo event mới — tránh sửa Phần B;
   producer chuyên biệt (thời tiết xấu, sự cố an ninh, khách thăm) là việc tích hợp sau.

## Kiểm thử (13/12/2026, local)

- `tests/test-v7-coverage.js` (mới): **72 PASS / 0 FAIL** — đủ trường truy vết
  32 nghĩa vụ mới, không trùng mã, DR link không gãy trong 127 mục, coverage
  từng nhóm trước/sau, LNG-0170/0305 đúng đánh giá.
- `tests/test-obligation-engine.js`: **77 PASS / 0 FAIL** (cập nhật 3 khẳng định
  theo thực tế mới: truy vết 58/59, chưa truy vết chỉ LNG-0170, trang mục lục).
- `tests/test-v7-phase11-business-rules.js` (Phần A): **42/42 PASS** — không regression.
- `tests/test-v7-p0-negative.js`: **37/37 PASS** — không regression.

## File đã sửa

- `apps/contractor-command-center/js/obligation-library.js` (139 nghĩa vụ, v1.1c-draft)
- `apps/contractor-command-center/tests/test-v7-coverage.js` (mới)
- `apps/contractor-command-center/tests/test-obligation-engine.js` (3 khẳng định coverage)
- `docs/v7-obligation-engine/TRACEABILITY-COVERAGE.md` (sinh lại từ thư viện)
- `docs/v7-obligation-engine/PHASE11-C-REQUIREMENT-COVERAGE.md` (file này)

Không sửa obligation-engine.js (không cần), không sửa ws-views/v7-command/css,
không đẩy git, không merge/deploy.
