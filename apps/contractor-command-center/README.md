# Contractor Command Center DEMO — Single-User Interactive Demo

Demo tương tác 1 người dùng để **luyện tập quản lý nhà thầu LNG Nghi Sơn và
trình diễn trực tiếp trong buổi phỏng vấn** (vai Trưởng ban HSSE phía chủ đầu
tư). KHÔNG phải Production MVP, KHÔNG Auth/RLS/Supabase, KHÔNG đăng nhập,
KHÔNG multi-user, KHÔNG chi phí, CHỈ dữ liệu giả lập.

Vanilla JS, không build step, không npm dep, không URL ngoài.

## Cách chạy

Chạy **offline hoàn toàn**, không cần mạng/tài khoản/cài đặt:

```bash
# Từ gói ZIP bàn giao: giải nén contractor-command-center-demo.zip
# Cách 1: mở trực tiếp file index.html bằng trình duyệt
# Cách 2: server local (khuyên dùng — tránh lỗi file:// với một số trình duyệt)
cd <thư-mục-demo-đã-giải-nén>
python3 -m http.server 8000
# mở http://localhost:8000/
```

## Hướng dẫn sử dụng ngắn

- **6 nhóm nghiệp vụ** (sidebar): Việc của tôi (dashboard Trưởng ban) · Nhà thầu
  (Passport 360°) · Sẵn sàng (tiền kiểm, Stage-Gate G0–G7) · Hiện trường
  (PTW/SIMOPS/kiểm soát trọng yếu) · Khắc phục (sự cố/NCR/CAPA/Stop Work) ·
  Đánh giá (KPI/Scorecard/xếp hạng).
- **Present Mode:** nút **▶ Bắt đầu trình diễn** — 7 bước, ←/→ chuyển bước,
  Esc tạm dừng giữ bước. Kịch bản luyện tập: `PRESENT-SCRIPT.md`. Phương án mở
  trên iPad (chưa triển khai): `IPAD-PREVIEW-PLAN.md`.
- **Reset Demo** (thanh trên cùng): về dữ liệu giả lập gốc, xóa thay đổi phiên.
- **Export/Import:** Export tải JSON dữ liệu hiện tại + nhật ký thao tác;
  Import nạp lại JSON đã Export từ demo này (file hỏng bị từ chối, dữ liệu
  hiện tại giữ nguyên).
- **Mô phỏng vai trò** (thanh trên cùng: A1–A4, A6–A10, B1–B3, SEC, EPC, cấp
  thẩm quyền hợp đồng, Giám đốc Dự án, khách xem): chỉ là **mô phỏng nghiệp
  vụ để diễn từng phía, KHÔNG phải phân quyền thật** — không đăng nhập, ai mở
  demo cũng đổi vai được.
- **VI/EN:** nút VI/EN ở thanh trên cùng; EN dịch màn hình chính + trình diễn,
  bản ghi giả lập giữ tiếng Việt.
- **Dữ liệu:** toàn bộ là **giả lập**, lưu ở localStorage trên máy chạy demo,
  không gửi đi đâu. Created by Nguyễn Bá Thắng.

Dữ liệu lưu ở localStorage (`ccc-demo-v1`) trên máy chạy demo. Nút **Reset
Demo** reset về dữ liệu gốc. Trong trình diễn: Esc = tạm dừng giữ bước,
Q&A mặc định ẩn (nút hiện/ẩn), hai nút reset phân biệt "Diễn lại từ đầu" và
"Khôi phục dữ liệu gốc (giữ bước)". Vai trò mô phỏng gồm A1–A4, A6–A10,
B1–B3, SEC, EPC (PTW Coordinator phía nhà thầu — Mode 2: EPC cấp PTW, A4 kiểm
chứng), cấp thẩm quyền hợp đồng, Giám đốc Dự án, khách xem. EN dịch nội dung
màn hình chính + trình diễn; bản ghi giả lập giữ tiếng Việt (ghi rõ trên
thanh trên cùng). Chuyển dữ liệu đủ quy mô chỉ thay quần thể lao động, giữ
mọi thay đổi của phiên.

## Cấu trúc file

| File | Nội dung |
|---|---|
| `index.html` | Khung app: topbar (ngôn ngữ VI/EN, mô phỏng vai trò, Export/Import/Reset, Bắt đầu trình diễn), sidebar 6 nhóm nghiệp vụ |
| `css/app.css` | Giao diện navy #081622 + style overlay trình diễn (`.present-*`) |
| `js/seed.js` | `CCC.Seed`: `baseSeed()` (fixture nhỏ: 45 pháp nhân / 46 hợp đồng / 118 lao động mẫu) + `generateFullScale(seed=20261211)` (3.000 lao động) |
| `js/store.js` | `CCC.Store`: load/save/reset/export/import (localStorage `ccc-demo-v1`), auditLog, subscribe; vai trò là `state.currentRole` |
| `js/kpi.js` | `CCC.KPI` (hàm thuần `(state, now)`): scorecard / overduePTW / overdueNCR / adoption / dashboard |
| `js/rules.js` | `CCC.Rules`: gỡ Stop Work 4 bước, khôi phục CC, tần suất xác minh theo loại, Do Not Use 3 mức, RR-01 WorkPlan/EA |
| `js/i18n.js` | `CCC.I18N`: VI mặc định, EN cho nhãn chrome (header/sidebar/footer/nút). **Ngôn ngữ chỉ giữ trong I18N — không ghi vào state** (Export JSON sạch) |
| `js/views.js` | `CCC.Views`: 6 route — my-work, contractors, readiness, field, remediation, evaluation |
| `js/present.js` | `CCC.Present`: **Interview Presentation Mode — 7 bước, ~5–7 phút**, overlay toàn màn hình (route `#/present`) |
| `tests/test-kpi-rules.js` | Test không dep — chạy `node tests/test-kpi-rules.js` |
| `tests/smoke.js` | Smoke test trình duyệt headless (CDP, không dep) — chạy `node tests/smoke.js` |
| `tests/TEST-REPORT.md` | Kết quả kiểm thử từng ca (PASS/FAIL/BLOCKED/NOT RUN + số liệu thật) |
| `PRESENT-SCRIPT.md` | Kịch bản trình diễn 5–7 phút trích từ `js/present.js` (lời thoại, thao tác, Q&A) |
| `IPAD-PREVIEW-PLAN.md` | Phương án mở demo trên iPad — CHƯA triển khai, chỉ làm khi Owner cho phép |
| `BACKLOG.md` | Mục dời sau khi nhận việc + điểm mở (trend tháng, SIMOPS, ERW, ngưỡng workload, 45 hợp đồng chờ tính lại) |
| `tools/gen-seed.py` + `tools/seed-template.js` | Sinh lại `js/seed.js` từ template + 2 file JSON nguồn |

Thứ tự script tags: `seed.js` → `store.js` → `kpi.js` → `rules.js` →
`i18n.js` → `views.js` → `present.js` → `app.js` (mỗi file gán vào
`window.CCC`, không ES module import).

## Interview Presentation Mode (7 bước)

Bấm **▶ Bắt đầu trình diễn** (hoặc `#/present`). Overlay toàn màn hình, có
thanh tiến độ 7 bước (bấm vào từng chấm để nhảy bước), phím ←/→ để chuyển
bước, Esc để tạm dừng giữ bước (vào lại đúng bước). Mỗi bước có 1 câu “nói gì” (~30–45 giây) + nội dung trực
quan tính lại từ state hiện tại.

1. **Tổng quan dự án** — 45 pháp nhân / 46 hợp đồng / 3.000 lao động cao điểm,
   TRIR, PTW quá hạn, CC mất hiệu lực, Stop Work đang mở, cảnh báo.
2. **Kiểm soát trước huy động** — tiền kiểm, Stage-Gate G0–G7 độc lập (368
   gate), RR-01: lập kế hoạch được ngay, cho phép bắt đầu chỉ khi gate đạt.
3. **Kiểm soát trong thi công** — PTW (85 mở / 8 quá hạn), SIMOPS suy ra từ
   PTW đang mở, Critical Control, tần suất xác minh theo loại (RR-04).
4. **Phát hiện CC mất hiệu lực** — tương tác: bấm qua từng bước phát hiện
   CC-10 (máy đo khí hết hạn hiệu chuẩn 02/12, hàn cắt Z3 dừng) + đối chiếu
   CC-07 / CC-03.
5. **Dừng việc — khắc phục — khôi phục** — mô phỏng quyết định qua
   `CCC.Rules` thật: B1 ca đêm thử gỡ → bị chặn; A1 thử gỡ khi CC chưa khôi
   phục → bị chặn; khôi phục CC-07 (cần verifiedBy + bằng chứng); chạy 4 bước
   gỡ Stop Work SW-014 (an toàn → gỡ dừng → cấp lại PTW → thực hiện lại).
   Khôi phục CC **không tự gỡ** lệnh dừng nào; CC-10 vẫn mất hiệu lực.
6. **Đánh giá bằng Scorecard** — 5 đầu ra độc lập; EPC-02 lúc mở đầu 62,5
   hạng C; sau khi khôi phục CC-07 ở bước 5, scorecard tính lại ngay trong
   buổi diễn (nhóm CC 30% từ 0đ lên 100đ).
7. **Bộ máy HSSE 12 người + dự phòng** — cơ cấu V4-A, workload B1/B2/B3/A10
   (file 12), stress test (1 người nghỉ 141%, 1 nghỉ + 1 sự cố 282%),
   phương án standby.

Nút trong trình diễn: **⏸ Tạm dừng trình diễn** (về dashboard, vào lại đúng
bước), **↺ Diễn lại từ đầu (xóa thay đổi, về bước 1)**, **Khôi phục dữ liệu
gốc (giữ bước)**, **✕ Kết thúc trình diễn** (về dashboard).

## Quy tắc đã chốt trong code

- **PTW quá hạn theo thời gian thực** (expiry < now), không dùng status lưu sẵn:
  snapshot 11/12/2026 07:00+07 → **8** (gồm PTW-1042); đếm theo status chỉ 7.
- **NCR quá due = 5** (gồm NCR-098): tách hạn EPC khắc phục (4) / hạn Owner
  xác minh (1: NCR-098) / trạng thái đóng chính thức.
- **Scorecard EPC-02 = 62,5 hạng C** (nhóm 0/100/75/75/100); CoW tính theo
  thời gian thực 21/25 = 84% (vẫn band B, khác 22/25 đếm theo status trong
  file giao dịch). Trọng số 30/25/15/15/15 là DEMO PARAMETER. Nhóm không dữ
  liệu → N/A (không cho 100đ); ≥2 nhóm N/A → không công bố hạng.
- **Hạng ở bảng Nhà thầu lấy trực tiếp từ `KPI.scorecard`** theo band V1.1
  (A ≥90 · B ≥75 · C ≥60 · D <60); hợp đồng chưa đủ dữ liệu hiển thị “—”,
  không bịa hạng. Chỉ HĐ-EPC-02-2026 đủ dữ liệu 5/5 nhóm; 45 hợp đồng còn
  lại đang “CHỜ TÍNH LẠI” (xem BACKLOG.md O-05/O-06).
- **Stop Work**: chỉ A1 hoặc người được A1 ủy quyền bằng văn bản, sau khi đủ
  xác minh, mới được gỡ. **B1/B2 ca đêm KHÔNG được gỡ tạm** (xóa mâu thuẫn cũ
  trong file 06 §3.4). 4 bước: an toàn → gỡ dừng → cấp lại PTW → thực hiện lại.
- **Khôi phục CC không tự gỡ lệnh dừng nào.**
- **Tần suất xác minh theo loại** (khí 7d / chống rơi 7d / LOTO 14d / nâng hạ
  14d / PCCC 30d…), không áp chung 30 ngày.
- **Do Not Use 3 mức**: hạn chế xét thầu tạm thời / đề xuất Do Not Use /
  Do Not Use chính thức (chỉ cấp có thẩm quyền hợp đồng/GĐDA quyết bằng văn
  bản). Scorecard KHÔNG tự đình chỉ hợp đồng.
- **Adoption p (RR-06)** = toàn bộ giao dịch qua portal / tổng giao dịch
  (18/20 = 0,90).
- **RR-01**: gates độc lập theo từng hợp đồng (368 gate đã đánh giá = 359 gắn hợp đồng + 9 gate G0–G2 trước khi ký
  có `contractId` null); tạo WorkPlan được khi gate chưa đạt, chỉ
  ExecutionAuthorization bị chặn.
- **Workload B1/B2/B3/A10 (file 12, V1.1)**: năng lực kế hoạch 32h/tuần/người
  (ASSUMPTION v4-review); nhóm hiện trường 95,25h → 99,2% trước, 90,25h →
  ~94% sau công cụ (74,25h kiểm chứng/tuần tra không giảm được); A10 31h →
  97% trước, 27,67h → 86,5% sau (100 giao dịch/tuần, portal 90%, lỗi 11,11%). Ngưỡng: ≤75% thoải mái, 76–90% cao chấp nhận
  được, 91–100% sát trần, >100% quá tải. Stress test: 1 người nghỉ 141%,
  1 nghỉ + 1 sự cố 282%. A6 baseline 24h/27h (X6 báo cáo cả hai; 3h chênh
  chưa giải trình).
- **Xu hướng theo tháng: seed không có dữ liệu theo kỳ → KHÔNG bịa trend.**
  View Đánh giá ghi rõ; chỉ tổng hợp từ toàn bộ seed.
- **ERW/SIMOPS suy ra từ dữ liệu đang mở** (PTW/CC/Stop Work/sự cố đang mở)
  và ghi rõ “suy ra từ dữ liệu đang mở” trong view; chưa có ma trận SIMOPS
  đầy đủ hay `state.emergencyReadiness` (xem BACKLOG.md O-02/O-03).
- **Fixture nhỏ**: 118 lao động / 370 WorkHoursRecord, samplingWeight đại diện
  ~4,8 triệu giờ — chỉ đủ kiểm thử công thức, KHÔNG dùng để chứng minh
  dashboard. `generateFullScale()` sinh 3.000 lao động (seed cố định, FK toàn
  vẹn, Σ giờ = 4.800.000).

## Ghi chú mô phỏng

- Mọi vai trò, thẩm quyền, luồng phê duyệt và số liệu là **giả định để luyện
  tập và trình diễn**, không phải phân quyền thật, không phải số liệu thật của
  dự án LNG Nghi Sơn. Tên nhân sự (trừ A1 — Nguyễn Bá Thắng) là giả định
  trong seed.
- Không dữ liệu thật, không chi phí, không tài khoản, không gửi dữ liệu đi đâu
  (mọi thao tác chỉ ghi vào audit log local + localStorage trên máy chạy demo).

## Test

```bash
node tests/test-kpi-rules.js   # 212/212 PASS (KPI + Rules + hồi quy vòng sửa sau review, không dep)
node tests/smoke.js            # 38/38 PASS — smoke trình duyệt headless (CDP, không dep):
                               # 6 route × 3 viewport không tràn ngang, EN thân trang,
                               # present 7 bước + tạm dừng/resume + Q&A ẩn/hiện,
                               # bấm thật nút Khắc phục/giao việc, import hỏng,
                               # Reset/Export, localStorage, screenshot tests/screenshots/
```

Kết quả chi tiết từng ca: `tests/TEST-REPORT.md`.
