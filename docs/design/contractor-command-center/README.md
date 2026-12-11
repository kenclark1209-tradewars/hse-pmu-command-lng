# CONTRACTOR COMMAND CENTER — HỒ SƠ THIẾT KẾ (DESIGN REVIEW)

| | |
|---|---|
| **Dự án** | LNG Nghi Sơn — phía chủ đầu tư (Công ty Cổ phần Năng lượng Điện khí LNG Nghi Sơn) |
| **Hệ thống** | Contractor Command Center — hệ điều hành nhà thầu toàn diện, tích hợp vào HSE PMU Command LNG |
| **Trạng thái** | **DESIGN REVIEW PENDING** — đang chờ Independent Design Review và phê duyệt của anh Nguyễn Bá Thắng |
| **Ngày trình** | 11/12/2026 |
| **Thiết kế tổng thể** | Đã duyệt 11/12/2026 (12 sản phẩm) — phê duyệt này chỉ cho phép đưa hồ sơ đi review, **CHƯA phê duyệt viết code, CHƯA phê duyệt triển khai production** |

> **LƯU Ý — TOÀN BỘ SỐ LIỆU LÀ GIẢ ĐỊNH.** Mọi số liệu quy mô trong hồ sơ (45 nhà thầu, 3.000 lao động, 5 khu vực thi công Z1–Z5, 12 nhân sự Ban HSSE theo Phương án V4-A, snapshot tháng T18) đều là **GIẢ ĐỊNH** phục vụ mock test, chưa có kế hoạch huy động EPC xác nhận. Mọi tỉ lệ, KPI, thời hạn và yêu cầu tham chiếu chưa phê duyệt đều viết dạng tham số có trạng thái PROPOSED / TO BE CONFIRMED — **không được dùng làm căn cứ chặn hay phạt nhà thầu**. Mọi quyết định còn mở đều ở trạng thái **CHỜ CHỐT** (xem `decision-register.md` và `00-phieu-quyet-dinh.md`).

## Phạm vi review

Reviewer độc lập được đề nghị kiểm tra:

1. **Tính đầy đủ và nhất quán nội bộ** của 12 sản phẩm thiết kế (mục lục bên dưới).
2. **Tính truy vết** yêu cầu BRS → FRS → Workflow → Database → RACI → Wireframe → Test Case — xem `requirements-traceability-matrix.md`, đặc biệt §4 (33 khoảng trống) và §5 (3 mâu thuẫn C-01…C-03 giữa các file).
3. **Các quyết định còn mở** — xem `decision-register.md` (32 quyết định, tất cả CHỜ CHỐT) và `00-phieu-quyet-dinh.md` (phiếu để ghi lựa chọn). Chú ý 7 quyết định/mục **CHƯA CÓ ĐỀ XUẤT**: Q11, X1, X2, X3, X4, X5, M7.
4. **Tính khả thi của kiến trúc** (phương án A: Vercel + serverless + Postgres quản lý) và lộ trình GĐ0–GĐ3 trong `04-kien-truc-he-thong.html`.
5. **Kết luận workload** trong `12-phan-tich-workload.md`: nhóm hiện trường B1/B2/B3 vẫn ~94% tải sau công cụ; A10 chỉ hết quá tải nếu dữ liệu EPC tốt — công cụ **không** phải lời giải cho quá tải hiện trường.

Không thuộc phạm vi review lần này: viết code, triển khai production, mua hạ tầng, phê duyệt ngân sách thật.

## Mục lục — 12 sản phẩm thiết kế

| # | Sản phẩm | File |
|---|---|---|
| 0 | Bản trình duyệt tổng thể | [00-trinh-duyet-tong-the.md](00-trinh-duyet-tong-the.md) |
| 0 | Phiếu quyết định (để ghi lựa chọn) | [00-phieu-quyet-dinh.md](00-phieu-quyet-dinh.md) |
| 1 | Business Requirement Specification (BRS) | [01-brs.md](01-brs.md) |
| 2 | Functional Requirement Specification (FRS) | [02-frs.md](02-frs.md) |
| 3 | Danh mục đầu việc và ma trận chức năng | [03-dau-viec-ma-tran-chuc-nang.md](03-dau-viec-ma-tran-chuc-nang.md) |
| 4 | Sơ đồ kiến trúc hệ thống | [04-kien-truc-he-thong.html](04-kien-truc-he-thong.html) |
| 5 | Database Schema và ERD | [05-database-schema-erd.html](05-database-schema-erd.html) |
| 6 | Workflow và State Machine | [06-workflow-state-machine.md](06-workflow-state-machine.md) |
| 7 | RACI và Role Permission Matrix | [07-raci-role-permission-matrix.md](07-raci-role-permission-matrix.md) |
| 8 | Wireframe toàn bộ màn hình | [08-wireframes.html](08-wireframes.html) |
| 9 | Quy tắc KPI, scorecard và cảnh báo | [09-kpi-scorecard-canh-bao.md](09-kpi-scorecard-canh-bao.md) |
| 10 | Kịch bản dữ liệu giả lập | [10-kich-ban-du-lieu-gia-lap.md](10-kich-ban-du-lieu-gia-lap.md) · [10-mock-data.json](10-mock-data.json) |
| 11 | Bộ test nghiệp vụ end-to-end | [11-test-nghiep-vu-e2e.md](11-test-nghiep-vu-e2e.md) |
| 12 | Phân tích workload trước/sau công cụ | [12-phan-tich-workload.md](12-phan-tich-workload.md) |

## Tài liệu review bổ sung (làm riêng cho đợt review này)

| Tài liệu | File | Nội dung |
|---|---|---|
| Requirements Traceability Matrix | [requirements-traceability-matrix.md](requirements-traceability-matrix.md) | Truy vết 22 yêu cầu BRS qua 7 tầng; 8 hàng đầy đủ, 33 khoảng trống ghi rõ |
| Decision Register | [decision-register.md](decision-register.md) | 32 quyết định (Q1–Q14, Q-KT1–Q-KT7, (a)–(e), X1–X6): đề xuất, thay thế, ưu/nhược điểm, tác động nếu chọn sai, nhóm chặn A/B/C |

## Cách xem wireframe, ERD và kiến trúc

Các file HTML là file tĩnh tự chứa (self-contained), mở trực tiếp bằng trình duyệt là xem được, không cần build hay server:

- **Wireframe 14 màn hình** — mở [08-wireframes.html](08-wireframes.html) (desktop + mobile 390px, tông navy #081622 + amber #f4b63a, đọc dữ liệu từ `10-mock-data.json` qua generator `gen_wireframes.py`).
- **ERD 31 thực thể** — mở [05-database-schema-erd.html](05-database-schema-erd.html) (sơ đồ SVG + bảng quan hệ đầy đủ; tái sinh bằng `gen05.py`).
- **Kiến trúc hệ thống** — mở [04-kien-truc-he-thong.html](04-kien-truc-he-thong.html).

Trên GitHub, file HTML hiển thị dạng mã nguồn; để xem dạng render, dùng preview `https://htmlpreview.github.io/?https://github.com/kenclark1209-tradewars/hse-pmu-command-lng/blob/design/contractor-command-center-v1/docs/design/contractor-command-center/08-wireframes.html` (thay tên file cho ERD và kiến trúc).

## Nguyên tắc thiết kế (tóm tắt)

- Chủ đầu tư assurance, EPC execution theo Contract Mode được phê duyệt (IOGP 423 Mode 2 mặc định).
- Một nguồn dữ liệu thống nhất, nhập liệu một lần, sử dụng nhiều nơi; EPC cung cấp dữ liệu gốc.
- Không làm thay hệ thống PTW hoặc hoạt động giám sát trực tiếp của EPC.
- Không hard-code tỉ lệ, KPI, thời hạn và yêu cầu tham chiếu chưa được phê duyệt.
- Điểm KPI cao không được bù trừ kiểm soát trọng yếu mất hiệu lực (chặn cứng G-1/G-2/G-3).
- 12 phân hệ: Executive Command Center · Digital Passport 360° · Prequalification/Tender/Contract · Mobilization Stage-Gate · Control of Work/PTW/SIMOPS · Critical Control Verification · Verification/Monitoring/Inspection/Audit · Incident/NCR/CAPA/Stop Work · Training/Competency/Manpower/Equipment · Document Control/Legal/Compliance · Performance Scorecard · MoC/Demobilization/Close-out.

## File đi kèm

- `gen05.py` — generator tái sinh file ERD (`05-database-schema-erd.html`) từ định nghĩa thực thể.
- `gen_wireframes.py` — generator tái sinh file wireframe (`08-wireframes.html`) từ `10-mock-data.json`.
- `cdp-shot.js` — script chụp ảnh kiểm tra hiển thị bằng Chromium headless (đã dùng để kiểm chứng wireframe/ERD/kiến trúc trước khi trình duyệt).

Ảnh chụp màn hình kiểm chứng (`shots/`, ~21,7 MB PNG) **không** đưa lên repo vì là binary và snapshot chỉ nhận file text UTF-8; các file HTML đã tự chứa đủ nội dung nên không mất gì. Dữ liệu mock trong `10-mock-data.json` đã kiểm chứng khớp với wireframe và kịch bản.

## Trạng thái và bước tiếp theo

- **Hiện tại:** DESIGN REVIEW PENDING. Nhánh này chỉ chứa hồ sơ thiết kế; không thay đổi bất kỳ nội dung, chức năng, mã nguồn hay dữ liệu nào của app hiện tại trên `main`.
- **Sau review:** chốt các quyết định trong `decision-register.md` / `00-phieu-quyet-dinh.md`, xử lý các khoảng trống và mâu thuẫn nêu trong RTM, rồi mới triển khai code theo lộ trình GĐ0–GĐ3 trong file 04 (MVP database động + Contractor Portal trước).
