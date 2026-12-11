# TEST-REPORT — Contractor Command Center Demo

Báo cáo duy nhất, kết quả chạy thật ngày **11/12/2026** (vòng sửa sau review
HSE/QA/UX). Bản cũ tự mâu thuẫn (68/21 ở nửa đầu, 130/27 ở cuối) đã bị thay thế.

- Thời điểm mô phỏng: 11/12/2026 07:00 +07. Dữ liệu GIẢ ĐỊNH: 45 nhà thầu,
  46 hợp đồng, 3.000 lao động cao điểm, 5 khu vực Z1–Z5.
- Môi trường: Node (unit), Chromium headless
  `~/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome` qua CDP (smoke),
  server `python3 -m http.server` local. Viewport: 1440×900, 1024×768, 768×1024.
- Lệnh: `node tests/test-kpi-rules.js` · `node tests/smoke.js`

## Tổng kết

| Bộ test | PASS | FAIL | BLOCKED | NOT RUN |
|---|---|---|---|---|
| Unit (`test-kpi-rules.js`) | 212 | 0 | 0 | 0 |
| Smoke UI (`smoke.js`, S01–S38) | 38 | 0 | 0 | 0 |
| Thiết bị iPad thật | — | — | — | 1 (giới hạn dưới) |

NOT RUN duy nhất: **iPad thật** — không có thiết bị; chỉ kiểm chứng viewport
giả lập 1024×768 và 768×1024 (tràn ngang, touch target ≥44px qua CSS).
Viewport giả lập không thay thế kiểm chứng cảm ứng/hiệu năng trên thiết bị thật.

## Unit — 212 checks (130 gốc + 2 cập nhật kỳ vọng + 80 hồi quy section R)

Nhóm gốc giữ nguyên: KPI/scorecard (5 hợp đồng có hạng, 41 chưa đủ dữ liệu,
trọng số 30/25/15/15/15), TRIR 0,25 / LTIR 0,0833 không chấm hạng, PTW quá hạn
8/85 gồm PTW-1042, NCR quá due 5 gồm NCR-098, gates 368 (359 gắn hợp đồng +
9 G0–G2), Stop Work 4 bước, EA/G3 có điều kiện chỉ A1, import trùng ID,
reset về dữ liệu gốc, quy mô đủ 3.000 lao động Σ giờ 4.800.000.

Hồi quy section (R) theo ID: HSE-001 EPC cấp PTW/A4-A1 bị chặn · HSE-002
canStart 36/46 theo G3 · HSE-003 eligibility đọc Stop Work · HSE-004/QA-003
issuePTW chặn đình chỉ/đóng/Do Not Use/rút quân/SWMS sai/ERW/CC suy giảm/
SIMOPS/expiry · HSE-005/QA-004 EA + 7 điều kiện G4 · HSE-006 CAPA EPC→A6→A1 ·
HSE-007/QA-006 Do Not Use cần trigger/căn cứ, reject gỡ cờ · HSE-008/QA-012
5 đầu ra, kỳ 62,5 C vs hiện tại 92,5 A · HSE-009/QA-010 NCR-098 6 ngày ·
HSE-010 SIMOPS 162 cặp + xử lý đổi PTW thật · HSE-011 ERW hai bước ·
HSE-012 fatal phạm vi liên quan, idempotent · HSE-013/UX-010 adoption theo
cặp (p,e), tham số rác bị clamp + báo lỗi · QA-005 Stop Work cùng khu vực ·
QA-009 import hỏng bị từ chối, dữ liệu nguyên · QA-014 phòng thủ Rules ·
HSE-017 bằng chứng cấu trúc, khu vực phụ trách, CC-08 7 ngày · UX-018 số vi-VN.

Kỳ vọng cũ đã cập nhật kèm lý do nghiệp vụ: ghi trong `BUILD-LOG.md`
mục "Vòng sửa sau review".

## Smoke UI — 38 checks (S01–S38)

- S01–S08: app load + 6 route render số liệu thật (62,5 · TRIR 0,25).
- S09/S27: EN thân trang chính + chrome Present; bản ghi giả lập giữ tiếng Việt.
- S10–S11: Export JSON sạch, nút Export bấm được.
- S12–S19: Present 7 bước; bước 5 B1 ca đêm bị chặn, khôi phục CC-07,
  SW-014 vẫn dừng, chọn SWMS + JSA/LOTO rồi gỡ 4 bước + EPC cấp lại PTW;
  bước 6 kỳ 62,5 C / hiện tại 92,5 A; Reset + localStorage sau reload.
- S20: 14 screenshot kỳ vọng (6 route 1440 + present bước 1/4/6 +
  768×3 + 1024×2); thêm step5/step7. Đã xem ảnh thật: không tràn, không vỡ
  layout, bảng 30 giây ở đầu trang, A10 một số 27,67h·86,5%.
- S21: không JS exception / console.error trong phiên.
- S22–S26: bảng điều hành 30 giây + sơ đồ khu vực; simulator 94%→~141% khi
  1 người vắng; chuyển quy mô 3.000 lao động giữ thay đổi phiên (QA-008);
  Q&A mặc định ẩn, bấm hiện được; bước 2 đúng 359 + 9 = 368.
- S28: bấm thật 4 nút Khắc phục (QA-001) — EPC hoàn thành CAPA-094 → A6 xác
  minh → A1 đóng NCR-118; ứng phó INC-021 bị chặn rõ.
- S29: giao nhiệm vụ Present bước 5 thành công, người nhận đổi thật (QA-002).
- S30: không tràn ngang 6 route × 3 viewport, 18/18 vừa khung (QA-007).
- S31: import bản ghi null/snapshot tương lai bị từ chối, dữ liệu nguyên (QA-009).
- S32: modal trùng mã lỗi inline, giữ dữ liệu đã nhập (UX-011).
- S33: thẻ KPI bấm drill-down tới Hiện trường (UX-003).
- S34: simulator nghỉ 99 báo ngoài miền, không null%/NaN (UX-010).
- S35: lọc không kết quả có trạng thái trống + xóa lọc (UX-012).
- S36: khách xem bị chặn ngay ở nút Thêm (QA-015/UX-011).
- S37: Esc tạm dừng giữ bước, vào lại đúng bước (UX-007/QA-013).
- S38: PTW + EA cho hợp đồng tạm đình chỉ đều bị chặn (HSE-004/005).

Present chạy trọn 7 bước liên tục trong smoke (S12–S19, S25–S27, S29, S37)
và chạy lại sau Reset (S17–S19): PASS.

## Screenshot đã xem thật

`tests/screenshots/`: 1440-my-work, 1440-contractors, 1440-readiness,
1440-field, 1440-remediation, 1440-evaluation, 1440-present-step1/4/5/6/7,
1024-my-work, 1024-evaluation, 768-my-work, 768-field, 768-evaluation.
Kết luận xem ảnh: không tràn ngang, bảng 30 giây vừa màn hình đầu ở 1440 và
iPad, số vi-VN nhất quán, badge đỏ chỉ nơi có cảnh báo thật.
