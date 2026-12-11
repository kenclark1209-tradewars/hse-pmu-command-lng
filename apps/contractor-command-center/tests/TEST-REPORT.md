# TEST REPORT — Contractor Command Center DEMO (tích hợp + Present Mode)

Ngày chạy: **11/12/2026**. Môi trường: Chromium headless
`~/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`, server local tạm
`python3 -m http.server` (dọn sau mỗi lần chạy). Không ghi PASS cho ca chưa chạy.

## 1. Test KPI + Rules (không dep)

Lệnh: `node tests/test-kpi-rules.js`

| Ca | Kết quả | Số liệu thật |
|---|---|---|
| 68 checks KPI/Rules (scorecard, overdue PTW/NCR, Stop Work 4 bước, khôi phục CC, tần suất xác minh, Do Not Use, RR-01, Store) | **PASS 68 / FAIL 0** | Scorecard EPC-02 = 62,5 hạng C; PTW quá hạn = 8 (gồm PTW-1042); NCR quá due = 5 (gồm NCR-098) |

## 2. Smoke test trình duyệt headless (CDP, không dep)

Lệnh: `node tests/smoke.js` — chạy thật 11/12/2026, lần cuối **PASS 21 / FAIL 0 / BLOCKED 0**.

| ID | Ca kiểm tra | Kết quả | Kết quả thật |
|---|---|---|---|
| S01 | App load: #view render nội dung | PASS | view có nội dung sau navigate |
| S02 | Không có "Lỗi render" ở my-work | PASS | — |
| S03 | Route #/my-work render + số liệu thật | PASS | đủ: 45, 85, SW-014 |
| S04 | Route #/contractors render + số liệu thật | PASS | đủ: EPC-02, 45, HĐ-EPC-02-2026 |
| S05 | Route #/readiness render + số liệu thật | PASS | đủ: G0, G7, 46 |
| S06 | Route #/field render + số liệu thật | PASS | đủ: PTW-1042, CC-10, Mất hiệu lực |
| S07 | Route #/remediation render + số liệu thật | PASS | đủ: NCR-118, SW-014, CC-07 |
| S08 | Route #/evaluation render + số liệu thật | PASS | đủ: 62.5, TRIR, 0.25 |
| S09 | EN toggle đổi nhãn + re-render không lỗi; VI toggle về được | PASS | EN=true (My Work/Contractors), viewOK=true, VI=true |
| S10 | Export JSON: đúng version, không có khóa lang trong state | PASS | version=ccc-demo-v1, contracts=46, hasLang=false |
| S11 | Nút Export bấm được (không throw) | PASS | — |
| S12 | Present mode mở overlay, đủ 7 chấm bước, bước 1 có số liệu thật | PASS | overlay=true, dots=7, có 45 + 0.25 |
| S13 | Present bước 2 (Stage-Gate) render | PASS | có G0, G7 |
| S14 | Present bước 4: bấm qua 3 bước phát hiện | PASS | đủ CC-10/CC-07/CC-03 + Mất hiệu lực |
| S15 | Bước 5: B1 ca đêm bị chặn; khôi phục CC-07 OK; SW-014 vẫn dừng sau khôi phục; 4 bước gỡ xong + cấp lại PTW | PASS | blockedNight=true, CC-07=Có hiệu lực, CC-10=Mất hiệu lực, SW sau khôi phục=Đang dừng, SW sau 4 bước=Đã gỡ, PTW cấp lại=PTW-SW-014-RE1 |
| S16 | Bước 6: scorecard tính lại sau thay đổi | PASS | 92.5 hạng A (hiện tại) vs 62.5 hạng C (lúc mở đầu) |
| S17 | Reset present về seed + localStorage lưu/tải lại sau reload | PASS | SW=Đang dừng, CC-07=Mất hiệu lực, ls=true, sau reload SW=Đang dừng |
| S18 | Nút Reset Demo topbar hoạt động (confirm chấp nhận, state về seed) | PASS | SW=Đang dừng |
| S19 | Kết thúc trình diễn: về #/my-work, overlay đóng | PASS | (đã sửa bug: `end` nhận MouseEvent làm `silent` nên không đổi hash — xem §4) |
| S20 | Chụp đủ 12 screenshot kỳ vọng | PASS | đủ 12/12 (+ 3 ảnh phụ: workload, present-step5, present-step7) |
| S21 | Không có JS exception / console.error trong phiên smoke | PASS | 0 lỗi |

Lịch sử chạy smoke: lần 1 **17/21** (S03/S04/S05 kỳ vọng sai + S19 bug thật);
sau sửa, lần 2 **20/21** (S20 đếm tổng file thay vì 12 file kỳ vọng); lần 3
**21/21**.

## 3. Screenshots (đã xem toàn bộ, `tests/screenshots/`)

| File | Kích thước | Đã xem | Ghi chú |
|---|---|---|---|
| 1440-my-work.png | 1440×900 | ✓ | Tốt |
| 1440-my-work-workload.png | 1440×900 | ✓ | Panel Workload mới: B1/B2/B3 95.25h·99% → 90.25h·94%, 100 mục; A10 31h·97% → 17.5h·55%, 23 mục (đã sửa min-width bảng) |
| 1440-contractors.png | 1440×900 | ✓ | Tốt; EPC-02 hạng C, còn lại “—” (chưa đủ dữ liệu) |
| 1440-readiness.png | 1440×900 | ✓ | Tốt |
| 1440-field.png | 1440×900 | ✓ | Tốt |
| 1440-remediation.png | 1440×900 | ✓ | Tốt (không phát hiện lỗi hiển thị) |
| 1440-evaluation.png | 1440×900 | ✓ | Tốt; 62.5 hạng C, 45 chờ tính lại |
| 1440-present-step1.png | 1440×900 | ✓ | Tốt |
| 1440-present-step4.png | 1440×900 | ✓ | Tốt; đủ 3 bước phát hiện CC-10/CC-07/CC-03 |
| 1440-present-step5.png | 1440×900 | ✓ | Tốt; sau mô phỏng SW-014 “Đã gỡ”, CC-07 “Có hiệu lực” |
| 1440-present-step6.png | 1440×900 | ✓ | Tốt sau sửa cỡ chữ giá trị dài (“Tạm dừng có điều kiện” 20px thay vì 28px) |
| 1440-present-step7.png | 1440×900 | ✓ | Tốt; bảng 12 người + SEC |
| 768-my-work.png | 768×1024 | ✓ | Tốt; sidebar xếp lưới, không tràn |
| 768-field.png | 768×1024 | ✓ | Tốt; bảng cuộn ngang, không tràn |
| 1024-my-work.png | 1024×768 | ✓ | Tốt |

## 4. Lỗi tìm thấy và đã sửa

1. **Bug thật — nút “Kết thúc trình diễn” không đổi hash (S19).** `end` được
   gắn trực tiếp làm click handler nên nhận MouseEvent làm tham số `silent`
   (truthy) → overlay đóng nhưng hash vẫn `#/present`. Sửa: gắn qua
   `function () { end(); }` trong `js/present.js`. Kiểm chứng lại: S19 PASS.
2. **Hiển thị — giá trị dài ở bước 6 trình diễn** (“Tạm dừng có điều kiện”)
   vỡ cỡ 28px. Sửa: `stat()` trong `js/present.js` hạ xuống 20px khi chuỗi
   dài > 12 ký tự. Đã xem lại ảnh.
3. **Hiển thị — bảng Workload bị ép hẹp** trong cột half-width ở my-work.
   Sửa: `min-width:560px` cho bảng (cuộn ngang trong `.table-wrap`). Đã xem
   lại ảnh.
4. **Kỳ vọng test sai (không phải bug app)** — S03/S04/S05 lúc đầu đòi chuỗi
   TRIR / 46 / 368 ở route không chứa chúng; đã sửa needle về đúng route
   (TRIR 0.25 kiểm ở S08/S12, 62.5 ở S08/S16).

## 5. Chưa kiểm tra (NOT RUN — không ghi PASS)

- Import JSON bằng file thật qua UI (chỉ kiểm `importJSON` ở mức unit trong
  test-kpi-rules; chưa bấm nút Import chọn file trong smoke vì cần file picker).
- Trình diễn bằng bàn phím (←/→/Esc) — code đã có, chưa chạy ca kiểm thử.
- `generateFullScale()` trên trình duyệt (chỉ kiểm qua node; chưa nối nút
  chuyển đổi vào UI — xem BACKLOG.md O-08).
