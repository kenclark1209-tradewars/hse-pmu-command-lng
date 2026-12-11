# Manifest bảo toàn nội dung/chức năng V6.1 — đối chiếu baseline main f85dea98

Ngày: 11/12/2026. Baseline: main `f85dea982744ccad26b5627763a0359882bc6f6b` (V6.0 live). Bản V6.1 phát triển trên nhánh riêng, không merge/deploy.

## Kết luận: mất 0 nội dung

| Hạng mục | Baseline V6.0 | V6.1 | Kết luận |
|---|---|---|---|
| Màn hình app chính | 16 | 16 (QA browser kiểm đủ 16 màn, không tràn ngang 1440/1024/768/390) | Giữ nguyên, chỉ đổi điều hướng sidebar theo ngữ cảnh + thứ tự khối trang chủ |
| Tài liệu quy trình thi công | 59 | 59 (`docs/procedures` 59 file; thư viện trong app đủ) | Giữ nguyên |
| Tài liệu đào tạo | 65 (59 + 6 IND) | 65 (Learning Center giữ đủ, QA/UX kiểm) | Giữ nguyên |
| `source/content.json` | — | md5 `ebbc03407df491a2293fe54402b65197`, không thay đổi byte nào trong V6.1 | Nguyên vẹn |
| Biểu mẫu / lưu đồ | 63 biểu mẫu, lưu đồ 55/59 | Giữ nguyên (không chạm dữ liệu) | Nguyên vẹn |
| localStorage cũ | `hse_theme`, `hse_view_mode`, khóa V6 | Còn nguyên trong template; dữ liệu demo cũ `ccc-demo-v1` không tự xóa, workspace mới tách khóa | Nguyên vẹn |
| Chức năng AI | Trợ lý AI topbar + `/api/chat` | Giữ nguyên vị trí topbar (NOT RUN kiểm /api/chat production) | Nguyên vẹn |
| Contractor Command Center | Demo dữ liệu giả lập + Present Mode | Workspace nhập liệu thật khởi tạo trống; Present Mode + fixture cô lập giữ nguyên chức năng trình diễn | Mở rộng, không mất chức năng |
| Nhận diện | Navy #081622, blueprint, theme sáng/tối, Created by NGUYỄN THẮNG | Giữ nguyên + logo tác giả bổ sung | Nguyên vẹn + bổ sung |

## File thay đổi so với baseline (đẩy lên nhánh V6.1)
- App chính: `source/template.html`, `source/test_app.js`, `index.html` (build, 4.977.148 byte, md5 `5fcf96c00aa6d885e32d67403dbbca0f`), `README.md`, `CHANGELOG.md`.
- CCC: `apps/contractor-command-center/index.html`, `css/app.css`, `js/app.js`, `js/i18n.js`, `js/kpi.js`, `js/present.js`, `js/rules.js`, `js/store.js`, `js/views.js`, mới `js/register-catalogue.js`, `js/ws-core.js`, `js/ws-views.js`.
- Test: `tests/smoke.js`, `tests/test-kpi-rules.js`, mới `tests/test-workspace-v61.js`, `tests/e2e-workspace-v61.js`. Fixture nhị phân `tests/fixtures/import-contractors.xlsx` và thư mục screenshots không đẩy qua snapshot-push (chỉ text UTF-8) — giữ trong gói offline/bản làm việc.
- Không thay đổi: `source/content.json`, tài liệu đào tạo, asset gốc, `api/chat.js`.

## Kiểm chứng
- QA độc lập từ hệ thống trống: 190 PASS / 1 MINOR (B22 tài nguyên ngoài app chính), 0 BLOCKED.
- UX độc lập: đạt chuẩn dùng thật PC + iPad, M1–M4 sửa thật.
- Hồi quy: workspace 99/99, KPI/Rules 212/212, smoke 39/39, e2e 32/32, build.py OK, test_app.js 40 PASS.
