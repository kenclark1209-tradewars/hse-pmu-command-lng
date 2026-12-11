# REQUIREMENTS TRACEABILITY MATRIX (RTM)
# CONTRACTOR COMMAND CENTER — DỰ ÁN LNG NGHI SƠN (PHÍA CHỦ ĐẦU TƯ)

| | |
|---|---|
| **Tài liệu** | Requirements Traceability Matrix (RTM) — truy vết yêu cầu BRS qua 7 tầng thiết kế |
| **Ngày** | 11/12/2026 |
| **Trạng thái** | **DESIGN REVIEW PENDING.** Tài liệu thiết kế, chưa phê duyệt. Không phải cam kết hệ thống đã xây, không phải quy trình vận hành chính thức. |
| **Phạm vi** | Bộ hồ sơ thiết kế Contractor Command Center trong `~/workspace/.scratch-hse-cmd/contractor-command-center/` (12 phân hệ, IOGP 423 Mode 2 mặc định). File này CHỈ truy vết — không sửa bất kỳ file thiết kế nào, không đẩy git. |

> **LƯU Ý — TOÀN BỘ SỐ LIỆU LÀ GIẢ ĐỊNH.** Mọi số liệu quy mô dùng trong các file nguồn (45 nhà thầu, 3.000 lao động, 5 khu vực Z1–Z5, 12 nhân sự Ban HSSE) đều là **GIẢ ĐỊNH**, chưa có kế hoạch huy động EPC xác nhận. Mọi ngưỡng chưa phê duyệt trong file nguồn viết dạng tham số có trạng thái PROPOSED / TO BE CONFIRMED và **không được dùng làm căn cứ chặn hay phạt nhà thầu** (BRS §4 P4, §7.9 BR-11).

## 1. Quy ước ID và nguồn trích

**Hàng của ma trận = yêu cầu BRS.** BRS (`01-brs.md`) **không đánh mã BR-xxx cho toàn bộ yêu cầu** — chỉ §7 "Yêu cầu nghiệp vụ tổng thể" đánh mã **BR-01 … BR-15** (§7.1–§7.10). Vì vậy ma trận này lấy 2 nhóm khóa truy vết từ BRS, ghi rõ nguồn từng nhóm:

| Nhóm hàng | Khóa | Nguồn trong BRS | Số hàng |
|---|---|---|---|
| Yêu cầu nghiệp vụ tổng thể | **BR-01 … BR-15** | `01-brs.md` §7.1–§7.10 | 15 |
| Mục tiêu kinh doanh / vận hành (đo được) | **O1 … O7** | `01-brs.md` §2.1 (mỗi mục tiêu gắn 1 tiêu chí chấp nhận AC-0x ở §8) | 7 |
| **Tổng** | | | **22** |

Các nhóm khác trong BRS **không** lập hàng riêng mà được truy vết qua ghi chú trong bảng: nguyên tắc thiết kế **P1–P10** (§4) áp dụng cho mọi hàng (FRS §1.1); cơ chế giảm tải **G-T1–G-T10** (§2.2) gắn với mục tiêu O1–O7 tương ứng; loại trừ **X1–X9** (§3.2) là ranh giới phạm vi, không phải yêu cầu cần truy vết; tiêu chí chấp nhận **AC-01–AC-12** (§8) ghi trong cột FRS / Ghi chú của hàng liên quan; quyết định còn mở **Q1–Q14** (§10) ghi trong cột Ghi chú khi chúng chặn truy vết đầy đủ.

**Quy ước 7 tầng (cột) và nguồn ID thật:**

| Tầng (cột) | Nguồn ID | Quy mô nguồn đã đọc |
|---|---|---|
| **FRS** | `02-frs.md` — `PF-x.y` (nền tảng, 50 mục), `FR-x.y` (theo phân hệ, 93 mục: PH1 7, PH2 7, PH3 9, PH4 8, PH5 8, PH6 7, PH7 9, PH8 10, PH9 9, PH10 7, PH11 6, PH12 6), `NFR-01…NFR-09`, `INT-01…INT-06`; bảng đối chiếu sẵn ở FRS §7 (FR → BR) được dùng làm điểm xuất phát và đã kiểm lại từng dòng với nội dung FR | 50 PF + 93 FR + 9 NFR + 6 INT |
| **Workflow** | `06-workflow-state-machine.md` — workflow (a)–(k) = §3.1–§3.10, chuyển đổi đánh số (1.1–1.9, 2.1–2.6, 3.1–3.12, 4.1–4.4, 5.1–5.6, 6.1–6.10, 7.1–7.6, 8.1–8.6, 9.1–9.9, 10.1–10.10); tham số §1.1; leo thang §1.2 (E1–E4); từ vựng trạng thái §0.4 | 11 workflow, 66 chuyển đổi |
| **Database (thực thể)** | `05-database-schema-erd.html` — đọc qua `gen05.py`: **26 thực thể chuẩn** (lấy đúng từ file 07 §2.2) + **5 thực thể PROPOSED** (đánh ★: `Complaint`, `Delegation`, `Notification`, `DuplicateCase`, `KpiSnapshot`) | 31 thực thể |
| **RACI** | `07-raci-role-permission-matrix.md` — **74 dòng RACI** §1.1–§1.8 (đánh số 1.1–8.7, mỗi dòng đúng 1 A) + ma trận quyền §2.2 (26 thực thể) + Backup Matrix §4 | 74 dòng RACI |
| **Wireframe (màn hình)** | `08-wireframes.html` — đọc qua `gen_wireframes.py` (bảng NAV): **s1–s14** | 14 màn hình |
| **Test Case** | `11-test-nghiep-vu-e2e.md` — **35 ca TC-x.y** (12 nhóm); 7 ca chỉ kiểm thử được trên môi trường vận hành thật (§8: TC-3.4, TC-5.2, TC-10.1, TC-10.2, TC-11.2, TC-11.3, TC-12.1) | 35 ca |

**Quy ước ghi ô:**

- Ô chứa ID thật trích từ file nguồn (kèm số mục để đối chiếu).
- Ô nào **không có liên kết** ghi đúng: `— (khoảng trống)` — và khoảng trống đó được liệt kê ở §4 "Khoảng trống truy vết".
- Ô ghi `(gián tiếp)` nghĩa là: có ID thật liên quan nhưng **không bao phủ trực tiếp** yêu cầu (ví dụ: chỉ kiểm tra một khía cạnh, hoặc chỉ là quy tắc đặc biệt lồng trong workflow khác). Các trường hợp này cũng được liệt kê ở §4 dưới dạng "khoảng trống một phần".
- `★ PROPOSED` sau tên thực thể = thực thể đề xuất thêm trong file 05 §1.1, chưa phải thực thể chuẩn — hàng dùng thực thể này vẫn được tính là có liên kết DB, nhưng phụ thuộc vào quyết định duyệt thực thể đó (ghi ở §4).
- **Không bịa liên kết để lấp đầy bảng.** Mọi ID trong bảng đều có thể đối chiếu ngược về đúng file + số mục ghi kèm.

## 2. Bảng truy vết chính (22 hàng)

### 2.1. Nhóm BR — Yêu cầu nghiệp vụ tổng thể (BRS §7)

| BRS ID | Mô tả ngắn | FRS | Workflow | Database (thực thể) | RACI | Wireframe (màn hình) | Test Case | Ghi chú |
|---|---|---|---|---|---|---|---|---|
| BR-01 (§7.1) | Ba loại đánh giá không trộn: capability / readiness / performance hiển thị riêng, quyết định theo đúng loại | FR-3.2–FR-3.5, FR-4.1–FR-4.3, FR-11.1–FR-11.2, FR-2.3 | 06 §3.1 (a), §3.2 (b), §3.6 (f) | `Prequalification`, `Contract`, `Scorecard` | 07 dòng 2.2, 2.3, 4.3, 8.1, 8.3 | s3 (Prequalification), s4 (Stage-Gate), s11 (Scorecard) | TC-1.1, TC-1.2, TC-2.1, TC-7.3 | Đầy đủ 7 tầng. |
| BR-02 (§7.2) | Nhà thầu nhiều tầng EPC → NTP → NTP cấp dưới; khai báo mọi NTP; quyền từ chối NTP vì lý do HSE; NTP không có hồ sơ 360° riêng thì chưa tính là "đã quản lý" | FR-2.2, FR-3.7 | 06 §3.2 checklist R13, §3.5 (loại thay đổi v — thêm/đổi NTP) | `Contractor` (`parent_contractor_id` tự tham chiếu — cây thầu phụ, gen05 §5.1), `Contract` | 07 dòng 2.6, 5.3 | s2 (Passport 360° — cây thầu phụ), s3 | TC-6.2, TC-12.1 (gián tiếp) | **Khoảng trống một phần (Test):** chưa có TC kiểm tra trực tiếp hiển thị cây thầu phụ nhiều tầng hay quyền từ chối NTP vì lý do HSE; TC-6.2 chỉ kiểm tra chặn NTP chưa qua tiền kiểm qua MoC. |
| BR-03 (§7.3) | Stage-Gate xuyên suốt 6 cổng G0→G6 (mời thầu → trao thầu → làm việc → tiếp tục thi công → rút quân → đóng hợp đồng), mỗi cổng có điều kiện + người quyết | FR-4.1–FR-4.3, PF-05.1 | 06 §2 (vòng đời tổng 8 giai đoạn), §3.2 (b) chuyển 2.1–2.6 | `Contract`, `HSEPlan`, `SWMS`, `Prequalification` | 07 dòng 4.3, 4.6 | s4 (Mobilization Stage-Gate) | TC-2.1, TC-2.2, TC-2.3, TC-12.1 | Đầy đủ 7 tầng. Cổng G3→G4 (không NCR major quá hạn / không kiểm soát trọng yếu mất hiệu lực / không Stop Work chưa gỡ) do A2 quyết — xem thêm BR-05/BR-06/BR-07. |
| BR-04 (§7.3) | Mọi ngoại lệ Stage-Gate phải bằng văn bản: người quyết, lý do, hạn khắc phục, người theo dõi; không ngoại lệ miệng | FR-4.2, FR-4.3 | 06 §3.2 chuyển 2.3 (Đạt có điều kiện), 2.5 (Từ chối); §3.6.2 chuyển 6.9 (ngoại lệ Do Not Use) | `Contract`, `AuditTrailEntry` | 07 dòng 4.3 (ghi chú: A1 quyết khi có điều kiện), 8.5 | s4 | TC-2.2, TC-7.2 | Đầy đủ 7 tầng. |
| BR-05 (§7.4) | Hiệu lực từng biện pháp kiểm soát trọng yếu: trạng thái riêng, người chịu trách nhiệm riêng, bằng chứng riêng; mất hiệu lực → cảnh báo ngay A3 + trưởng khu + A2 | FR-6.1–FR-6.3 | 06 §3.9 chuyển 9.5 (monitoring L2 — gián tiếp) | `CriticalControl`, `VerificationCheck` | 07 dòng 6.32, 6.34, 6.9 | s6 (Critical Control Verification) | TC-11.1, TC-7.1 | **Khoảng trống một phần (Workflow):** file 06 không có workflow riêng cho `CriticalControl` (không có chuyển đổi Hiệu lực → Mất hiệu lực → xác minh lại); trạng thái chỉ định nghĩa ở 06 §0.4, việc kiểm chứng lồng trong workflow monitoring §3.9. |
| BR-06 (§7.5) | KPI cao không bù kiểm soát trọng yếu mất hiệu lực: cấm cộng gộp che lỗi; màn hình tổng hợp hiển thị riêng 3 nhóm (tụt hậu / dẫn đầu / kiểm soát trọng yếu + NCR major quá hạn); nhóm (c) đỏ thì màn hình đỏ | FR-1.3, FR-11.1, PF-05.4 | 06 §3.6 chuyển 6.1 (thẻ điểm — gián tiếp), §3.4 chuyển 4.1 (Stop Work khi mất kiểm soát — gián tiếp) | `Scorecard`, `CriticalControl`, `KpiSnapshot` ★ | 07 dòng 8.1, 6.37, 6.32 | s1 (Executive — cảnh báo đỏ), s11 | TC-7.1, TC-7.4, TC-11.1 | **Khoảng trống một phần (Workflow):** quy tắc chặn cứng G-1/G-2 (khóa hạng C/D) chỉ có ở file 09 §3.3 (được file 11 viện dẫn), chưa được mô hình hóa thành chuyển trạng thái trong file 06. |
| BR-07 (§7.6) | Tách 4 loại hồ sơ: NCR hệ thống / vi phạm hành vi cá nhân / sự cố / chế tài hợp đồng — liên kết nhau, không dùng loại này thay loại kia | FR-8.3–FR-8.7 | 06 §0.2 nguyên tắc 3, §3.3 (c) NCR/CAPA, §3.8 (i) sự cố, §3.4 (d) Stop Work, §3.6 (f/g) Do Not Use | `NCR`, `CAPA`, `Incident`, `DisciplinaryAction`, `StopWork` | 07 dòng 6.18, 6.19, 6.20, 6.22, 6.15–6.17, 8.4 | s8 (Incident / NCR / CAPA / Stop Work) | TC-4.2, TC-4.3, TC-5.1 | Đầy đủ 7 tầng. **Mâu thuẫn cần đối chiếu (không phải khoảng trống truy vết):** TC-4.2 bước 3 ghi "A6 quyết đóng" NCR sau khi B2 xác minh, trong khi 06 §3.3 chuyển 3.4 + 07 dòng 6.19 ghi A4 đóng NCR (ĐỀ XUẤT chờ Q3) — xem §5. |
| BR-08 (§7.7) | Cảnh báo hết hạn + MoC: mọi yêu cầu có hạn có 3 mốc (nhắc trước hạn / tới hạn / quá hạn → leo thang); thay đổi điều kiện đã phê duyệt phải qua MoC; hệ thống tự phát hiện lệch thực tế so với điều kiện đã phê duyệt | PF-05.2–PF-05.3, FR-12.1–FR-12.2 | 06 §1.1 (Parameter Register — timeouts), §1.2 (leo thang E1–E3), §3.5 (e) chuyển 5.1–5.6 | `MoC`, `Notification` ★, `Document`, `Requirement` | 07 dòng 6.21, 6.38, 4.1 | s12 (MoC / Demob / Close-out), s13 (My Work — việc tới hạn/quá hạn) | TC-6.1, TC-6.2, TC-4.1 | Đầy đủ 7 tầng. Lưu ý: `Notification` là thực thể PROPOSED (file 05 §1.1) — cơ chế nhắc/leo thang phụ thuộc thực thể này được duyệt. Mốc VERIFIED: HSSE Plan 30 ngày, SWMS ≥7 ngày, thẻ ID 7 ngày, lịch nhân lực ≥2 tháng, sự cố 4h/5d/20d/60d. |
| BR-09 (§7.8) | Kiểm soát trùng lặp EPC vs NTP: mỗi sự kiện 1 bản ghi gốc duy nhất; lệch vượt ngưỡng → báo + đối soát trước khi dùng cho báo cáo/KPI; TRIR/LTIR khóa đúng công thức VERIFIED | PF-01.3, PF-09.3, FR-9.7, FR-10.1 | — (khoảng trống) | `DuplicateCase` ★, `Incident`, `KpiSnapshot` ★ | 07 dòng 6.38, 6.37 | s1 (gián tiếp — hiển thị "đang chờ xác nhận trùng lặp", TC-8.3) | TC-8.1, TC-8.2, TC-8.3 | **Khoảng trống (Workflow):** file 06 không có workflow xử lý trùng lặp; quy tắc D-1…D-4 chỉ có ở file 09 §6 (ngoài phạm vi 8 file nguồn của RTM, được file 11 viện dẫn). **Khoảng trống một phần (Wireframe):** không có màn hình riêng xử lý vụ trùng lặp trong s1–s14. `DuplicateCase` và `KpiSnapshot` là PROPOSED. |
| BR-10 (§7.9) | Requirement Register duy nhất: mọi yêu cầu HSE có mã, nội dung, nguồn, trạng thái phê duyệt, ngưỡng (tham số), nhà thầu áp dụng, người kiểm chứng, bằng chứng; là nơi duy nhất lấy ngưỡng hiển thị/cảnh báo/chặn (P4) | FR-10.1–FR-10.3, PF-05.4, INT-01 | 06 §1.1 (Parameter Register — gián tiếp) | `Requirement`, `Document` | 07 dòng 1.1 + 07 §2.2 hàng `Requirement` (A6 CRUDA) | s10 (Document Control & Legal — bảng Requirement) | — (khoảng trống) | **Khoảng trống (Test):** không có TC nào trong file 11 kiểm tra Requirement Register (tạo/sửa ngưỡng, trích nguồn, chặn dùng ngưỡng chưa duyệt). **Khoảng trống một phần (Workflow):** file 06 chỉ có bảng tham số §1.1, không có workflow chuyển trạng thái cho `Requirement`. |
| BR-11 (§7.9) | Phân biệt 2 loại nguồn: (a) tham chiếu đã kiểm chứng VERIFIED, (b) yêu cầu đã được dự án phê duyệt; yêu cầu ngoài 2 loại phải gắn nhãn PROPOSED / TO BE CONFIRMED và không được dùng làm căn cứ chặn/phạt | PF-05.4, FR-10.3, INT-01 | 06 §0.1 (phân loại khẳng định), §1.1 (trạng thái phê duyệt từng tham số) | `Requirement`, `Document` | 07 §2.2 hàng `Requirement` (A6 CRUDA) | s10 | — (khoảng trống) | **Khoảng trống (Test):** không có TC nào kiểm tra nhãn nguồn / việc chặn dùng ngưỡng PROPOSED để phạt (PF-05.4). Cùng gốc với khoảng trống Test của BR-10 — 1 TC bao cả 2 yêu cầu sẽ lấp được cả hai. |
| BR-12 (§7.10) | Nhân sự mới (<6 tháng): nhà thầu phải thông báo + có kế hoạch hỗ trợ HSE (induction, kèm cặp, giám sát); theo dõi riêng trong giai đoạn huy động ồ ạt | FR-4.6, FR-9.1 | 06 §3.5 (quy tắc đặc biệt — nhân sự mới, MoC gộp — gián tiếp), §3.2 R7 (induction/thẻ ID — gián tiếp) | `Worker`, `TrainingRecord` | 07 dòng 4.5, 6.24 | s9 (Training / Manpower / Equipment), s4 | TC-2.1 (gián tiếp) | **Khoảng trống một phần (Workflow + Test):** file 06 không có workflow riêng theo dõi nhân sự mới <6 tháng (chỉ có quy tắc đặc biệt ở §3.5); TC-2.1 chỉ kiểm tra induction 100%, không kiểm tra kế hoạch hỗ trợ/kèm cặp cho nhóm <6 tháng. |
| BR-13 (§7.10) | An ninh & cộng đồng theo RACI: an ninh do SEC quản trị (báo cáo A1); cộng đồng/lao động do HR giữ A, Ban HSE chỉ C/giám sát; ISPS cảng TO BE CONFIRMED (M9) | FR-10.5, FR-10.6 | 06 §3.4 (quy tắc đặc biệt — dừng việc vì an ninh: SEC → A1 — gián tiếp) | `Complaint` ★, `Incident`, `Document` | 07 dòng 6.29, 6.30, 6.31 | s10 (gián tiếp — gộp chung ĐTM/pháp lý/an ninh/cộng đồng, không có màn hình an ninh riêng) | — (khoảng trống) | **Khoảng trống (Test):** không có TC nào cho an ninh (hồ sơ sự cố an ninh, kiểm soát ra vào) hay cộng đồng/lao động. **Khoảng trống một phần (Workflow + Wireframe):** file 06 không có workflow an ninh/cộng đồng riêng; s10 không tách màn hình an ninh. `Complaint` là PROPOSED. |
| BR-14 (§7.10) | Song ngữ Việt–Anh cho các trường dữ liệu chính (Q8); nội dung quy trình giữ tiếng Việt | PF-03.4, NFR-05 | — (khoảng trống) | — (khoảng trống — chỉ có quy ước lưu trữ gen05 §1: DB lưu tiếng Việt chuẩn, trường `_en` lưu bản tiếng Anh; không có thực thể riêng) | — (khoảng trống) | — (khoảng trống) | — (khoảng trống) | **Hàng trống nhiều tầng nhất:** chỉ có liên kết FRS (PF-03.4, NFR-05). Không workflow, không thực thể riêng, không dòng RACI, không màn hình chuyển ngôn ngữ trong s1–s14, không TC (NFR-05 chưa có TC tương ứng trong file 11). |
| BR-15 (§7.10) | Demo công khai vs vận hành nội bộ tách biệt hoàn toàn: demo chỉ dùng dữ liệu GIẢ ĐỊNH + ghi rõ demo; vận hành có đăng nhập + phân quyền; không có đường dữ liệu hai chiều | PF-11.1–PF-11.3 | — (khoảng trống) | — (khoảng trống — gen05 §4 chỉ phân biệt dữ liệu TĨNH vs ĐỘNG, không định nghĩa tách schema/môi trường demo–vận hành) | — (khoảng trống) | s1–s14 (gián tiếp — toàn bộ wireframe dùng dữ liệu GIẢ ĐỊNH, tiêu đề file ghi GIẢ ĐỊNH; chưa có watermark DEMO từng màn hình theo PF-11.3) | — (khoảng trống) | **Khoảng trống (Workflow, Database, RACI, Test).** Wireframe chỉ gián tiếp: bản thân bộ wireframe là demo dữ liệu GIẢ ĐỊNH, nhưng watermark DEMO từng màn hình (PF-11.3) chưa thể hiện trong `gen_wireframes.py`. |

### 2.2. Nhóm O — Mục tiêu kinh doanh / vận hành (BRS §2.1, đo bằng AC §8)

| BRS ID | Mô tả ngắn | FRS | Workflow | Database (thực thể) | RACI | Wireframe (màn hình) | Test Case | Ghi chú |
|---|---|---|---|---|---|---|---|---|
| O1 (§2.1) | Không ai phải đi tìm thông tin nhà thầu: mọi câu hỏi điều hành hằng ngày trả lời được từ một màn hình duy nhất (AC-01: ≤2 phút/câu, ≤1 màn hình — PROPOSED) | PF-04.1, FR-1.1, FR-2.3 | — (khoảng trống) | `Contractor`, `NCR`, `Incident`, `Scorecard`, `KpiSnapshot` ★ | 07 dòng 6.37 | s1 (Executive), s13 (My Work Dashboard) | — (khoảng trống) | **Khoảng trống (Workflow, Test):** file 06 không mô hình hóa luồng dashboard/My Work (chỉ có nhịp họp §4.2); không có TC nào đo AC-01 (10 câu hỏi mẫu ≤2 phút/câu). |
| O2 (§2.1) | Cổng huy động khóa cứng: không đủ điều kiện Stage-Gate thì không cho làm việc — quyết định do hệ thống chặn (AC-02: 100% chặn, 0 ngoại lệ miệng) | FR-4.2, PF-05.1 | 06 §3.2 (b) chuyển 2.1–2.6 | `Contract`, `HSEPlan`, `SWMS` | 07 dòng 4.3 | s4 | TC-2.1, TC-2.3, TC-3.1 | Đầy đủ 7 tầng. TC-3.1 là khóa cứng liên quan (PTW không cấp khi SWMS chưa phê duyệt). |
| O3 (§2.1) | Cảnh báo trước hạn, không phát hiện sau hạn: mọi yêu cầu có thời hạn đều nhắc trước hạn; quá hạn tự leo thang (AC-03: 100% nhắc, 100% leo thang đúng người) | PF-05.2–PF-05.3, FR-4.5, FR-8.1 | 06 §1.1 (Parameter Register), §1.2 (leo thang E1–E3) | `Notification` ★, `NCR`, `Incident`, `HSEPlan`, `SWMS` | 07 dòng 6.18, 6.15, 4.1 | s13, s1 | TC-1.3, TC-3.3, TC-4.1 | Đầy đủ 7 tầng. `Notification` là PROPOSED (xem BR-08). |
| O4 (§2.1) | Nhập một lần, dùng nhiều nơi: dữ liệu gốc do EPC/nhà thầu nhập 1 lần; dashboard, báo cáo tháng, thẻ điểm suy ra từ cùng 1 nguồn (AC-04: 0 trường nhập lại, 0 lệch số) | PF-01.1–PF-01.3, PF-09.1 | — (khoảng trống) | `Contractor`, `Incident`, `NCR`, `Scorecard`, `KpiSnapshot` ★, `DuplicateCase` ★ | 07 dòng 6.38, 6.37 | s1, s11 | TC-8.1, TC-8.2, TC-12.1 (gián tiếp) | **Khoảng trống (Workflow):** file 06 không có workflow nhập liệu một lần (nguyên tắc chỉ có ở BRS P2 / FRS PF-01.3). **Khoảng trống một phần (Test):** TC-8.1/TC-8.2 chỉ kiểm tra khía cạnh không trùng lặp; chưa có TC nhập 1 sự kiện → dashboard/báo cáo tháng/thẻ điểm hiển thị cùng 1 con số (AC-04). |
| O5 (§2.1) | KPI dẫn đầu đo quá trình bảo đảm, không chỉ KPI tai nạn (AC-05: đủ 3 nhóm trên mọi màn hình tổng hợp) | FR-7.6, FR-11.1 | 06 §3.9 (KPI bảo đảm PROPOSED, cuối §3.9), §3.6 chuyển 6.1 | `VerificationCheck`, `Audit`, `KpiSnapshot` ★, `Scorecard` | 07 dòng 6.34, 6.35, 6.37 | s1, s7, s11 | TC-4.1 (gián tiếp) | **Khoảng trống một phần (Test):** TC-4.1 chỉ nhắc "% NCR đóng đúng hạn 76%"; chưa có TC kiểm tra dashboard hiển thị đủ 3 nhóm KPI tách riêng theo AC-05. `KpiSnapshot` là PROPOSED. |
| O6 (§2.1) | Hồ sơ nhà thầu để lại dấu vết cho lần thầu sau: mọi nhà thầu kết thúc hợp đồng đều có hồ sơ hiệu quả + xếp hạng; nhà thầu tệ không quay lại bằng hồ sơ trắng (AC-06: 100% có hồ sơ, 0 Do Not Use lọt thầu không ngoại lệ) | FR-11.5, FR-12.4, FR-2.3, PF-01.4 | 06 §3.6 (f) chuyển 6.3–6.6, §3.1 chuyển 1.8 | `Contractor`, `Scorecard`, `Demobilization`, `Prequalification` | 07 dòng 8.1, 8.6, 8.2 | s2, s11, s12 | TC-7.2, TC-7.3, TC-12.1 | Đầy đủ 7 tầng. |
| O7 (§2.1) | Không phá cấu trúc/nội dung/chức năng hiện có của app thanghse.vercel.app (AC-07: 0 nội dung bị sửa, 0 chức năng bị hỏng) | INT-01–INT-06 | — (khoảng trống) | — (khoảng trống — không có thực thể/bảng liên kết tới 59 quy trình hiện có; `Requirement` chỉ lưu nguồn dạng text) | — (khoảng trống) | — (khoảng trống) | — (khoảng trống) | **Hàng trống nhiều tầng nhất (cùng BR-14):** chỉ có liên kết FRS (INT-01–INT-06). Không workflow tích hợp, không thực thể liên kết, không dòng RACI, không màn hình điều hướng tích hợp (INT-05) trong s1–s14, không TC hồi quy (AC-07) trong file 11. |

## 3. Tổng hợp độ bao phủ

| Chỉ số | Số lượng |
|---|---|
| Tổng số yêu cầu BRS đã truy vết (BR-01…BR-15 + O1…O7) | **22 hàng** |
| Hàng đầy đủ liên kết cả 7 tầng (FRS + Workflow + Database + RACI + Wireframe + Test, không ô trống, không ô gián tiếp) | **8 hàng**: BR-01, BR-03, BR-04, BR-07, BR-08, O2, O3, O6 |
| Hàng có ít nhất 1 khoảng trống đầy đủ (ô `— (khoảng trống)`) | **9 hàng**: BR-09, BR-10, BR-11, BR-13, BR-14, BR-15, O1, O4, O7 |
| Hàng chỉ có khoảng trống một phần (ô `(gián tiếp)`, không ô trống) | **5 hàng**: BR-02, BR-05, BR-06, BR-12, O5 |
| Tầng FRS: hàng không có liên kết FRS | **0** — mọi yêu cầu đều có ít nhất 1 FR/PF/NFR/INT |
| Tầng Workflow: hàng thiếu workflow | 6 hàng trống đầy đủ + 5 hàng một phần |
| Tầng Database: hàng thiếu thực thể | 3 hàng trống đầy đủ (BR-14, BR-15, O7) + 7 hàng phụ thuộc thực thể PROPOSED |
| Tầng RACI: hàng thiếu RACI | 3 hàng (BR-14, BR-15, O7) |
| Tầng Wireframe: hàng thiếu màn hình | 2 hàng trống đầy đủ (BR-14, O7) + 3 hàng một phần |
| Tầng Test: hàng thiếu test case | 7 hàng trống đầy đủ + 4 hàng một phần |

> Cách đếm "đầy đủ 7 tầng": cả 7 cột đều chứa ít nhất 1 ID thật **trực tiếp** (không ô `— (khoảng trống)`, không ô `(gián tiếp)`). Ô chứa thực thể PROPOSED (★) vẫn tính là có liên kết DB, vì thực thể đó có thật trong file 05 §1.1 — nhưng được liệt kê riêng ở §4.3 vì phụ thuộc quyết định duyệt.
>
> Lưu ý đếm: 8 hàng đầy đủ + 5 hàng chỉ-một-phần + 9 hàng có ô trống = 22 hàng. (9 hàng có ô trống: BR-09, BR-10, BR-11, BR-13, BR-14, BR-15, O1, O4, O7.)

## 4. Khoảng trống truy vết (toàn bộ — không lấp đầy bằng liên kết bịa)

### 4.1. Tầng Workflow (file 06) — 6 khoảng trống đầy đủ + 5 một phần

**Khoảng trống đầy đủ (ô `— (khoảng trống)`):**

| # | Yêu cầu | Thiếu tầng | Chi tiết |
|---|---|---|---|
| W-01 | BR-09 (§7.8) | Workflow | File 06 không có workflow xử lý trùng lặp số liệu EPC ↔ NTP. Quy tắc D-1…D-4 chỉ có ở file 09 §6 (ngoài phạm vi 8 file nguồn của RTM này; file 11 viện dẫn file 09 §6). |
| W-02 | BR-14 (§7.10) | Workflow | File 06 không mô hình hóa song ngữ (không có workflow/ngôn ngữ, không tham số ngôn ngữ). |
| W-03 | BR-15 (§7.10) | Workflow | File 06 không mô hình hóa tách môi trường demo/vận hành. |
| W-04 | O1 (§2.1) | Workflow | File 06 không có workflow cho dashboard/My Work (chỉ có nhịp họp §4.2, không phải workflow trạng thái). |
| W-05 | O4 (§2.1) | Workflow | File 06 không có workflow nhập liệu một lần (nguyên tắc chỉ tồn tại ở BRS P2 / FRS PF-01.3). |
| W-06 | O7 (§2.1) | Workflow | File 06 không có workflow tích hợp với app hiện có (liên kết chỉ-đọc INT-01–INT-06). |

**Khoảng trống một phần (ô `(gián tiếp)`):**

| # | Yêu cầu | Thiếu tầng | Chi tiết |
|---|---|---|---|
| W-07 | BR-05 (§7.4) | Workflow (một phần) | Không có workflow chuyển trạng thái riêng cho `CriticalControl` (Hiệu lực → Mất hiệu lực → xác minh lại). Chỉ có trạng thái ở 06 §0.4 và kiểm chứng lồng trong monitoring §3.9 chuyển 9.5. |
| W-08 | BR-06 (§7.5) | Workflow (một phần) | Quy tắc chặn cứng G-1/G-2 (khóa hạng C/D) chỉ có ở file 09 §3.3 (file 11 viện dẫn), chưa mô hình hóa thành chuyển trạng thái trong file 06. |
| W-09 | BR-10 (§7.9) | Workflow (một phần) | Chỉ có bảng tham số 06 §1.1; không có workflow chuyển trạng thái cho `Requirement` (ai tạo/sửa/phê duyệt ngưỡng, quy trình ra sao). |
| W-10 | BR-12 (§7.10) | Workflow (một phần) | Không có workflow riêng theo dõi nhân sự mới <6 tháng; chỉ có quy tắc đặc biệt ở 06 §3.5 (MoC gộp + kèm cặp) và checklist R7 (§3.2). |
| W-11 | BR-13 (§7.10) | Workflow (một phần) | Không có workflow an ninh/cộng đồng riêng; chỉ có quy tắc đặc biệt dừng việc vì an ninh ở 06 §3.4 (SEC → A1). |

### 4.2. Tầng Database (file 05) — 3 khoảng trống đầy đủ + 7 hàng phụ thuộc thực thể PROPOSED

**Khoảng trống đầy đủ:**

| # | Yêu cầu | Thiếu tầng | Chi tiết |
|---|---|---|---|
| D-01 | BR-14 (§7.10) | Database | Không có thực thể riêng cho song ngữ; chỉ có quy ước lưu trữ ở gen05 §1 (DB lưu tiếng Việt chuẩn, trường `_en` lưu bản tiếng Anh khi có). |
| D-02 | BR-15 (§7.10) | Database | Không định nghĩa tách schema/môi trường demo–vận hành; gen05 §4 chỉ phân biệt dữ liệu TĨNH vs dữ liệu ĐỘNG. |
| D-03 | O7 (§2.1) | Database | Không có thực thể/bảng liên kết tới 59 quy trình hiện có; `Requirement` chỉ lưu nguồn dạng text (quy trình + mục). |

**Phụ thuộc thực thể PROPOSED (file 05 §1.1 — có liên kết nhưng chưa phải thực thể chuẩn, cần duyệt mới dùng được):**

| # | Yêu cầu | Thực thể PROPOSED | Dùng cho |
|---|---|---|---|
| D-04 | BR-08, O3 | `Notification` ★ | Lưu lịch sử nhắc/leo thang (PF-05.5, file 09 §4). Không có bảng này thì không đối soát được leo thang. |
| D-05 | BR-09, O4 | `DuplicateCase` ★ | Lưu vụ trùng lặp + quyết định chọn bản chính (file 09 §6; khớp DUP-001/DUP-002 trong mock). |
| D-06 | BR-09, O1, O4, O5 | `KpiSnapshot` ★ | Lưu giá trị KPI kèm công thức + snapshot đầu vào để tính lại được (file 09 §7.2, §7.4). |
| D-07 | BR-13 | `Complaint` ★ | Thực thể nguồn cho KPI-L6 khiếu nại cộng đồng/lao động (file 09 §1; NSRP-0973, NSRP-0990). |

(Hai thực thể PROPOSED còn lại — `Delegation` ★, `User`/`AuditTrailEntry` là chuẩn — `Delegation` ★ phục vụ PF-02.5/PF-02.6 + file 07 §4.2, chưa gắn vào hàng BR/O cụ thể nào vì không có yêu cầu BRS nào nêu riêng về ủy quyền bằng văn bản; ghi nhận ở đây để không sót.)

### 4.3. Tầng RACI (file 07) — 3 khoảng trống đầy đủ

| # | Yêu cầu | Thiếu tầng | Chi tiết |
|---|---|---|---|
| R-01 | BR-14 (§7.10) | RACI | Không có dòng RACI nào về ngôn ngữ (ai quyết bản dịch, ai duyệt thuật ngữ song ngữ). |
| R-02 | BR-15 (§7.10) | RACI | Không có dòng RACI nào về tách môi trường demo/vận hành (ai quản demo, ai cấp quyền vận hành). |
| R-03 | O7 (§2.1) | RACI | Không có dòng RACI nào về tích hợp/hồi quy app hiện có (ai rà soát khi 59 quy trình đổi phiên bản — INT-06 chưa có chủ sở hữu RACI). |

### 4.4. Tầng Wireframe (file 08) — 2 khoảng trống đầy đủ + 3 một phần

**Khoảng trống đầy đủ:**

| # | Yêu cầu | Thiếu tầng | Chi tiết |
|---|---|---|---|
| S-01 | BR-14 (§7.10) | Wireframe | Không có màn hình/toggle chuyển ngôn ngữ trong s1–s14. |
| S-02 | O7 (§2.1) | Wireframe | Không có màn hình điều hướng tích hợp (mục mới "Quản lý nhà thầu" ngang hàng 59 quy trình — INT-05) trong s1–s14; 14 màn hình đều là phân hệ mới. |

**Khoảng trống một phần:**

| # | Yêu cầu | Thiếu tầng | Chi tiết |
|---|---|---|---|
| S-03 | BR-09 (§7.8) | Wireframe (một phần) | Không có màn hình riêng xử lý vụ trùng lặp; chỉ s1 hiển thị trạng thái "đang chờ xác nhận trùng lặp" (TC-8.3). |
| S-04 | BR-13 (§7.10) | Wireframe (một phần) | s10 gộp chung ĐTM/pháp lý/an ninh/cộng đồng; không có màn hình an ninh riêng (SEC) hay cộng đồng riêng (HR). |
| S-05 | BR-15 (§7.10) | Wireframe (một phần) | Toàn bộ wireframe dùng dữ liệu GIẢ ĐỊNH (đúng PF-11.1 về demo) nhưng chưa có watermark DEMO từng màn hình theo PF-11.3 trong `gen_wireframes.py`. |

### 4.5. Tầng Test (file 11) — 7 khoảng trống đầy đủ + 4 một phần

**Khoảng trống đầy đủ (không có TC nào):**

| # | Yêu cầu | Thiếu tầng | Chi tiết |
|---|---|---|---|
| T-01 | BR-10 (§7.9) | Test | Không có TC kiểm tra Requirement Register (tạo/sửa ngưỡng, trích nguồn, chặn dùng ngưỡng chưa duyệt). |
| T-02 | BR-11 (§7.9) | Test | Không có TC kiểm tra nhãn nguồn VERIFIED/PROPOSED/TO BE CONFIRMED hay việc chặn dùng ngưỡng PROPOSED để phạt (PF-05.4). 1 TC bao cả BR-10 + BR-11 sẽ lấp cả T-01 + T-02. |
| T-03 | BR-13 (§7.10) | Test | Không có TC cho an ninh (sự cố an ninh, kiểm soát ra vào) hay cộng đồng/lao động. |
| T-04 | BR-14 (§7.10) | Test | Không có TC song ngữ (NFR-05: chuyển ngôn ngữ trên 5 màn hình chính, dữ liệu không đổi). |
| T-05 | BR-15 (§7.10) | Test | Không có TC tách demo/vận hành (PF-11.1–PF-11.3: dữ liệu thật không lọt vào demo, demo không lọt vào báo cáo vận hành). |
| T-06 | O1 (§2.1) | Test | Không có TC đo AC-01 (10 câu hỏi điều hành mẫu, ≤2 phút/câu, ≤1 màn hình). |
| T-07 | O7 (§2.1) | Test | Không có TC hồi quy app hiện có (AC-07: 59 quy trình, sơ đồ tổ chức, 65 tài liệu đào tạo, chatbot vẫn hoạt động). |

**Khoảng trống một phần (có TC liên quan nhưng chưa bao phủ trực tiếp yêu cầu):**

| # | Yêu cầu | Thiếu tầng | Chi tiết |
|---|---|---|---|
| T-08 | BR-02 (§7.2) | Test (một phần) | TC-6.2/TC-12.1 chỉ gián tiếp; chưa có TC trực tiếp cho cây thầu phụ nhiều tầng hay quyền từ chối NTP vì lý do HSE. |
| T-09 | BR-12 (§7.10) | Test (một phần) | TC-2.1 chỉ kiểm tra induction 100%; chưa kiểm tra kế hoạch hỗ trợ/kèm cặp cho nhóm nhân sự mới <6 tháng. |
| T-10 | O4 (§2.1) | Test (một phần) | TC-8.1/TC-8.2 chỉ kiểm tra khía cạnh không trùng lặp; chưa có TC nhập 1 sự kiện → dashboard/báo cáo tháng/thẻ điểm hiển thị cùng 1 con số (AC-04). |
| T-11 | O5 (§2.1) | Test (một phần) | TC-4.1 chỉ nhắc "% NCR đóng đúng hạn 76%"; chưa có TC kiểm tra dashboard hiển thị đủ 3 nhóm KPI tách riêng theo AC-05. |

**Tổng số khoảng trống: 33 mục** (Workflow 11 + Database 3 đầy đủ & 4 nhóm PROPOSED + RACI 3 + Wireframe 5 + Test 11).

## 5. Mâu thuẫn và điểm cần đối chiếu phát hiện khi truy vết (không phải khoảng trống, nhưng ảnh hưởng truy vết)

| # | Vấn đề | Các nguồn mâu thuẫn | Hệ quả với RTM |
|---|---|---|---|
| C-01 | **Ai đóng NCR hệ thống?** | File 11 TC-4.2 bước 3: "B2 xác minh hiện trường; **A6 quyết đóng**" — trong khi file 06 §3.3 chuyển 3.4 + file 07 dòng 6.19 ghi **A4 đóng NCR** (ĐỀ XUẤT chờ Q3; A6 giữ CRUDA về mở/phân cấp/theo dõi nhưng không đóng). | Hàng BR-07 vẫn truy vết được (cả 3 file đều có NCR + đóng), nhưng **actor đóng chưa thống nhất** — cần chốt Q3 trước khi viết TC-4.2 thành TC nghiệm thu. RTM giữ nguyên cả hai trích dẫn, không tự chọn một bên. |
| C-02 | **Ngoại lệ Do Not Use có cần GĐDA đồng phê duyệt?** | File 11 TC-7.2: ngoại lệ "chỉ A1 + Giám đốc Dự án quyết". File 06 §3.6.2 chuyển 6.9 + file 07 dòng 8.5: GĐDA đồng phê duyệt **chỉ khi tham số `DNU_EXCEPTION_GDDA` = true (PROPOSED)** — mặc định chỉ A1 quyết. | Hàng BR-04 truy vết được cả hai, nhưng TC-7.2 đang kiểm tra theo phương án chặt hơn mặc định thiết kế. Cần chốt tham số trước khi chạy TC-7.2. |
| C-03 | **Đầu mối phê duyệt SWMS (M2) ảnh hưởng 2 hàng.** | BRS §9.3 M2 + file 06 §3.7 + file 07 dòng 4.2 (ghi theo P-2: IPMT phê duyệt) vs NSRP-0250 §8.3 (Area Construction Manager). | Hàng BR-03/O2 vẫn đầy đủ liên kết, nhưng liên kết FRS FR-4.4 + Workflow 06 §3.7 mang cờ TO BE CONFIRMED (Q11) — mọi truy vết qua SWMS đều phụ thuộc quyết định này. |

## 6. Cách dùng RTM này trong Design Review

1. **Mọi hàng phải có FRS trước khi duyệt thiết kế** — đã đạt (0 hàng thiếu FRS).
2. **Ưu tiên lấp 7 khoảng trống Test đầy đủ (T-01…T-07)** trước khi nghiệm thu: đặc biệt T-02 (PF-05.4 — ngưỡng PROPOSED không được chặn/phạt) và T-07 (AC-07 hồi quy) vì chúng bảo vệ hai nguyên tắc cứng P4/P5.
3. **Ưu tiên lấp 6 khoảng trống Workflow đầy đủ (W-01…W-06)** trước khi code: đặc biệt W-01 (trùng lặp — ảnh hưởng TRIR) và W-04/W-05 (dashboard + nhập một lần — ảnh hưởng trực tiếp O1/O4).
4. **Quyết định duyệt 5 thực thể PROPOSED (D-04…D-07 + `Delegation`)** trước khi chốt schema: nếu không duyệt thực thể nào thì các hàng phụ thuộc nó (BR-08, BR-09, BR-13, O1, O3, O4, O5) mất liên kết DB và phải thiết kế lại cơ chế thay thế.
5. **Chốt 3 mâu thuẫn §5 (C-01, C-02, C-03)** trước khi chạy bộ test nghiệm thu — TC-4.2 và TC-7.2 hiện kiểm tra theo phương án chưa thống nhất với file 06/07.
6. **BR-14 và O7 là 2 hàng yếu nhất** (trống 4–5 tầng): cần bổ sung thiết kế (workflow + RACI + wireframe + test) hoặc ghi rõ quyết định hoãn sang giai đoạn sau — không để trống không lý do khi trình duyệt.

---

*Nguồn đối chiếu: `01-brs.md`, `02-frs.md`, `05-database-schema-erd.html` (qua `gen05.py`), `06-workflow-state-machine.md`, `07-raci-role-permission-matrix.md`, `08-wireframes.html` (qua `gen_wireframes.py`), `11-test-nghiep-vu-e2e.md` — toàn bộ trong `~/workspace/.scratch-hse-cmd/contractor-command-center/`. Mọi ID trong file này đều trích từ các file đó; ô nào không trích được ghi rõ `— (khoảng trống)`.*
