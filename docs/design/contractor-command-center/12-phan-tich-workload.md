# Phân tích workload trước và sau khi sử dụng Contractor Command Center
## Ban HSSE chủ đầu tư — Dự án LNG Nghi Sơn (IOGP 423 Mode 2)

> **Ghi chú phiên bản V1.1 — 11/12/2026.** Bản sửa theo verdict Independent Design Review (REVISE BEFORE IMPLEMENTATION, commit e29e4167). Xem mục **"Thay đổi V1.1"** ngay dưới đây. Toàn bộ số liệu vẫn là **GIẢ ĐỊNH** như bản V1.0; không có dữ liệu thật nào được đưa vào.

## Thay đổi V1.1 (11/12/2026)

| # | Nội dung sửa (theo verdict) | Vị trí |
|---|---|---|
| III-1 | **Sửa lỗi ngưỡng adoption §7.2: 21% → ~50–52%.** Phép tính cũ giữ các dòng khác của A10 cố định ở 9,5 giờ (giá trị chỉ đạt ở adoption 100%) trong khi thay đổi p — sai. Chứng minh từng bước ở §7.2 mới; ngưỡng chuẩn **~52%** (chi phí quản trị nền tảng cố định), **~50%** nếu tính chi phí đó tỉ lệ theo adoption. Cập nhật theo: §0 kết luận 2, §9.1 G5, §9.2 mục 2. | §0, §7.2, §9.1, §9.2 |
| III-2 | **Mô hình kết hợp 4 biến** (số giao dịch N, tỉ lệ dùng portal p, tỉ lệ lỗi e, thời gian xử lý lại t_r) cho tải A10 — công thức + bảng minh họa. | §7.4 (mới) |
| III-3 | **Chuẩn hóa "một giờ quản trị nền tảng"**: đúng 1 giờ/tuần tăng thêm của A10 (dòng "Quản trị nền tảng HSE số" 2 → 3 giờ), gồm quản trị người dùng/phân quyền, kiểm tra chất lượng dữ liệu, xử lý lỗi nhập liệu EPC; tính là **chi phí cố định** từ lúc go-live. Phân biệt rõ số liệu Ban 12 người và số liệu gồm SEC trong mọi bảng §7.2. Sửa nhãn cột tiết kiệm ròng (bản cũ ghi "(gồm SEC)" nhưng số là Ban 12 người) và con số hòa vốn ~6% → ~2%. | §1.4 (mới), §7.2 |
| III-4 | **3 giờ baseline A6 chưa giải trình VẪN GIỮ NGUYÊN, không giấu, không tự sửa baseline.** Trình bày cả hai số (24 giờ cộng các dòng liệt kê / 27 giờ tổng v4-review) theo OWNER DECISION V1.1 — X6 (báo cáo cả 24 và 27 giờ). | §2.2, §4.4, §9.1 G10, Phụ lục |
| III-5 | **Rà soát toàn file: không còn câu chữ nào tuyên bố phần mềm giải quyết quá tải B1/B2/B3.** Kết quả rà soát: bản V1.0 đã không có tuyên bố đó; V1.1 giữ nguyên các câu chặn đọc sai ở §4.7, §5.2, §6.2, §6.4 và ghi rõ kết quả rà soát tại đây. | Toàn file (không đổi nội dung) |
| III-6 | **Cơ chế tư vấn giám sát dự phòng đưa vào thiết kế** (mô tả cơ chế + điều kiện kích hoạt + giới hạn phạm vi + quy trình kích hoạt/thoát) và **đặc tả test case TC-13.1–TC-13.8** (worker test viết ca chi tiết từ đặc tả này vào file 11). | §6.4 (mới), §10 (mới) |

| | |
|---|---|
| **Trạng thái** | **DỰ THẢO — CHỜ ANH DUYỆT.** Chỉ là tài liệu thiết kế/phân tích. Không phải code, không phải quyết định nhân sự, không phải cam kết hiệu quả. |
| **Ngày** | 11/12/2026 (V1.1) |
| **Phạm vi** | Ban HSSE V4-A: 12 người trong biên chế (A1, A2, A3, A4, A6, A7, A8, A9, A10, B1, B2, B3) + SEC Security Coordinator ngoài biên chế (BQLDA bố trí). Giai đoạn tính chính: **GĐ2 cao điểm (T7–T30)**; thêm GĐ3 PSSR cho A3 và 3 stress test. |
| **Nguồn chân lý** | `v4-review.md` §2 (workload GĐ2), §3.3 (sửa quá tải A2), §7.2–§7.3 (stress test), §9–§10 (phân loại số liệu, ngưỡng kích hoạt) · `dau-viec-hse-thi-cong.md` (12 nhóm đầu việc) · `quan-ly-nha-thau-nghien-cuu.md` §5 (khoảng trống), §6.2–§6.3 (8 module đề xuất, dữ liệu EPC cung cấp, các mốc thời gian). |
| **Quy mô GIẢ ĐỊNH** | **45 nhà thầu, 3.000 lao động, 5 khu vực, 12 nhân sự Ban HSSE** — ghi rõ GIẢ ĐỊNH ở mọi nơi xuất hiện, vì chưa có kế hoạch huy động EPC hay danh sách nhà thầu thật. |

---

## 0. Kết luận tổng (đọc 2 phút)

1. **Công cụ giảm tải mạnh nhất đúng chỗ đang nghẽn giấy tờ, không giảm được chỗ đang nghẽn thực địa.** A10 (Hồ sơ & Dữ liệu) giảm nhiều nhất: 31 → 17,5 giờ/tuần (97% → 55%), tiết kiệm 13,5 giờ — vì tải của A10 gần như toàn bộ là xử lý giao dịch, tổng hợp và rà soát, tức đúng những việc phần mềm làm thay được. A9 giảm 28 → 21 giờ (88% → 66%); A4 giảm 29,5 → 24,25 giờ (92% → 76%); A6 giảm 27 → 22 giờ (84% → 69%).
2. **Nhóm hiện trường B1/B2/B3 vẫn quá tải sau công cụ: 95,25 → 90,25 giờ/tuần trên năng lực 96 giờ, tức ~99% → ~94%.** Công cụ chỉ cắt được 5 giờ giấy tờ (rà soát biện pháp + báo cáo ngày); 74,25 giờ kiểm chứng và tuần tra thực địa không giảm được một phút nào bằng phần mềm. Đây là kết luận quan trọng nhất của tài liệu này: **đừng trình bày công cụ như lời giải cho quá tải hiện trường.**
3. **Stress test sau công cụ: A10 hết gãy, hiện trường và PSSR vẫn gãy.**
   - A10 ở 100 giao dịch/tuần: 41 giờ (128%) → **22,8 giờ (71%)** — stress này được giải quyết, *với điều kiện* EPC nhập dữ liệu đạt chất lượng (xem §7).
   - Nhóm hiện trường 1 người nghỉ phép: 148,8% → **141,0%**; 1 nghỉ + 1 xử lý sự cố: 297,7% → **282,0%** — vẫn vỡ, vì công cụ không tạo thêm người chứng kiến.
   - A3 GĐ3 PSSR: ~34 giờ (106%) → **~31,5 giờ (98%)** — vẫn sát trần, không còn đệm; chỉ cần 3 gói PSSR/tuần thay vì 2 là vượt lên 117%.
4. **Toàn Ban (12 người) tiết kiệm 45,75 giờ/tuần, từ 321,5 → 275,75 giờ (14,2%); tính cả SEC là 49,25 giờ.** Con số này là **ASSUMPTION** — mọi mức giảm sau công cụ đều là giả định chưa đo thực tế, phải đo lại sau 3 tháng vận hành (v4-review §10.2 đã đặt ngưỡng đo).
5. **Rủi ro mới do chính công cụ tạo ra: nếu EPC nhập dữ liệu kém, tải A10/A6 tăng trở lại và có thể vượt trần.** Ở 100 giao dịch/tuần, chỉ cần tỉ lệ hồ sơ lỗi ~37% là A10 lại quá tải (xem §7.1). Chất lượng dữ liệu đầu vào của EPC — không phải tính năng phần mềm — mới là biến quyết định hiệu quả thật của công cụ.

---

## 1. Phương pháp

### 1.1. Mô hình tính — dùng đúng mô hình v4-review, không đổi mô hình giữa chừng

Workload từng vị trí = **tổng (Tần suất × Thời lượng) của từng đầu việc** trong tuần, so với **năng lực kế hoạch 32 giờ/tuần/người** (tuần làm việc 40 giờ, trừ **8 giờ đệm** cho phát sinh/sự cố/hỗ trợ đồng nghiệp). Tỉ lệ tải % = giờ/tuần ÷ 32.

- **Trước công cụ:** lấy nguyên bảng v4-review §2 (GĐ2 cao điểm), không tính lại, không làm tròn khác đi.
- **Sau công cụ:** giữ nguyên danh sách đầu việc và tần suất; chỉ thay **thời lượng** của những dòng có cơ chế cụ thể của công cụ tác động trực tiếp (xem §3). Mọi dòng thay đổi đều ghi rõ: giá trị trước → giá trị sau + cơ chế gây ra + giả định (ASSUMPTION) đằng sau con số mới. Dòng nào không có cơ chế tác động thì giữ nguyên — không giảm "cho đẹp".
- **Không cộng gộp hai cơ chế trùng nhau.** Cơ chế (f) Requirement Register và (g) chatbot AI đều giảm thời gian tra cứu — chỉ tính một lần, không tính hai lần (xem §3, lưu ý chống trùng lặp).
- **Ngưỡng đọc kết quả (kế thừa v4-review):** ≤75% thoải mái; 76–90% cao nhưng chấp nhận được với 8 giờ đệm; 91–100% sát trần, không còn dư cho phát sinh; >100% quá tải.

### 1.2. Cơ sở năng lực và giới hạn của phương pháp

| Hạng mục | Nội dung |
|---|---|
| Năng lực kế hoạch | **32 giờ/tuần/người** (ASSUMPTION từ v4-review §2 — khung GPT: tuần 40 giờ, 8 giờ đệm). Công trường làm 6 ngày/tuần được bao phủ bằng lịch trực luân phiên (v4-review §3.3), không phải bằng cách tính 6 ngày × 8 giờ cho mọi người. |
| Tần suất / thời lượng gốc | **ASSUMPTION** — mọi con số tần suất × thời lượng trong v4-review §2 đều là giả định thiết kế, **chưa có dữ liệu thi công thực tế** của dự án (chưa có kế hoạch huy động EPC, chưa có biểu đồ thi công chi tiết, chưa có danh sách nhà thầu thật). |
| Mức giảm sau công cụ | **ASSUMPTION, mức độ không chắc chắn cao hơn cả baseline** — là ước tính dựa trên cơ chế của công cụ, chưa đo thực tế trên bất kỳ dự án nào. Đặc biệt mức giảm từ chatbot AI (cơ chế g) là **ƯỚC TÍNH**, chưa đo. |
| Điều phương pháp này KHÔNG đo được | Chất lượng công việc (kiểm chứng kỹ hay ẩu); tải quyết định/trách nhiệm (đặc biệt A1); tải cao điểm theo ngày (một ngày có 2 việc trọng yếu cùng giờ vẫn vỡ dù trung bình tuần đủ — xem stress test §5.3); thời gian học công cụ và vận hành nền tảng trong 4–8 tuần đầu (chỉ tính 1 giờ/tuần tăng thêm cho A10 ở §4.6, chưa tính giờ học của 11 người còn lại); tải khi EPC không dùng portal (xem §7.2). |
| Cách kiểm chứng sau này | Đo lại sau 3 tháng vận hành bằng dữ liệu thật trên dashboard (v4-review §10.2 đã đặt ngưỡng kích hoạt: hồ sơ >100 giao dịch/tuần trong 2 tuần liên tiếp; nhu cầu kiểm chứng >96 giờ/tuần trong 2 tuần liên tiếp; NCR quá hạn >5 mục). Nếu số đo thật lệch khỏi bảng sau công cụ thì bảng này sai — sửa bảng, không sửa số đo. |

### 1.3. Chuẩn hóa V1.1 — "một giờ quản trị nền tảng" và số liệu có/không có SEC

**"Một giờ quản trị nền tảng" được định nghĩa duy nhất như sau (áp dụng cho toàn bộ file này):** đó là mức **tăng ròng +1 giờ/tuần** của dòng "Quản trị nền tảng HSE số" của A10, từ 2 giờ (baseline, §2.2) lên **3 giờ/tuần** (sau công cụ, §4.6). 3 giờ này gồm: quản trị người dùng + phân quyền (~1 giờ), kiểm tra chất lượng dữ liệu EPC nộp (~1 giờ), xử lý lỗi nhập liệu của EPC (~1 giờ). Phân bổ nội bộ 1/1/1 giờ là **ASSUMPTION** — phải đo lại sau 3 tháng; tổng 3 giờ là số dùng trong mọi phép tính sau công cụ.

**Cách tính trong mô hình độ nhạy (§7):** 1 giờ tăng thêm này là **chi phí cố định, phát sinh đủ ngay từ lúc go-live** bất kể có bao nhiêu nhà thầu dùng portal (nền tảng vẫn phải có người quản trị, phân quyền vẫn phải duy trì, dữ liệu vẫn phải kiểm tra) — đây là **phương án chuẩn (Biến thể B)** của tài liệu này. Biến thể A (tính chi phí quản trị tỉ lệ theo adoption) chỉ dùng làm biên dưới nhạy cảm, xem §7.2. Bản V1.0 dùng hai cách tính lẫn lộn giữa các dòng trong §7.2 (dòng p = 0% tính cố định, dòng p = 25%/50% tính tỉ lệ) — V1.1 chuẩn hóa về một cách (Biến thể B) cho toàn bộ §7.2 và §7.4.

**Phân biệt số liệu có/không có SEC (áp dụng cho toàn bộ file này):**
- **"Ban 12 người"** = 12 nhân sự trong biên chế (A1, A2, A3, A4, A6, A7, A8, A9, A10, B1, B2, B3), năng lực kế hoạch 384 giờ/tuần. Baseline **321,5 giờ/tuần**; sau công cụ **275,75 giờ/tuần**; tiết kiệm ròng **45,75 giờ/tuần**.
- **"Gồm SEC" / "cả SEC"** = Ban 12 người + SEC Security Coordinator (ngoài biên chế, BQLDA bố trí). Baseline **350,5 giờ/tuần**; sau công cụ **301,25 giờ/tuần**; tiết kiệm ròng **49,25 giờ/tuần** (45,75 + 3,5 giờ tiết kiệm của SEC). OWNER DECISION V1.1 Q10: SEC ngoài 12 người, bố trí trước giai đoạn huy động liên quan; **chi phí SEC phải thể hiện trong tổng chi phí nguồn lực HSSE** dù hạch toán ở ngân sách HSE hay BQLDA; mức 55 triệu/tháng là giả định ngân sách, không phải mức lương/chi phí đã phê duyệt; không coi BQLDA đã cam kết bố trí SEC — đây là điều kiện phải xác nhận trước vận hành.
- Mọi bảng trong file này ghi rõ đang dùng số nào. Riêng §7.2 bản V1.0 ghi nhãn cột tiết kiệm là "(gồm SEC)" nhưng số trong cột là số Ban 12 người — V1.1 sửa nhãn và bổ sung cột gồm SEC (xem §7.2).

### 1.4. Quy mô và giai đoạn tính

- **Quy mô GIẢ ĐỊNH: 45 nhà thầu, 3.000 lao động, 5 khu vực, 12 nhân sự Ban HSSE.** Con số 45 nhà thầu lấy từ `dau-viec-hse-thi-cong.md` (~40–50 nhà thầu/nhà thầu phụ); 3.000 lao động là giả định thiết kế (khoảng 2.500–3.500) theo v4-review §9. Nếu quân số thật chỉ 2.000 hoặc lên 3.500, tải kiểm chứng hiện trường và tải đào tạo thay đổi theo — bảng này không tự điều chỉnh được.
- **Giai đoạn chính: GĐ2 cao điểm (T7–T30)** — mọi nhóm đầu việc chạy đủ; 3.x/4.x/5.x/6.x/8.x đạt đỉnh (theo `dau-viec-hse-thi-cong.md`).
- **GĐ3 (T31–T36):** chỉ tính riêng cho A3 (PSSR đạt đỉnh) vì đó là vị trí duy nhất v4-review xác định vượt trần ở GĐ3. Các vị trí khác ở GĐ3 giảm quân số theo lộ trình 12 → 8 người (v4-review §10.1) nên không tính lại ở đây.
- **Mô hình vận hành: IOGP 423 Mode 2** — chủ đầu tư bảo đảm (assurance), EPC thực thi (execution) + tự xác minh (verification). Công cụ không đổi vai: EPC vẫn là bên nhập dữ liệu gốc, cấp phép thường quy và thi hành; chủ đầu tư vẫn là bên phê duyệt, kiểm chứng theo mẫu và audit. Mọi cơ chế giảm tải trong §3 đều phải tôn trọng ranh giới này — công cụ không được biến chủ đầu tư thành người làm thay việc xác minh của EPC.

---

## 2. TRƯỚC CÔNG CỤ (baseline) — lấy nguyên từ v4-review §2, GĐ2 cao điểm

Năng lực kế hoạch: **32 giờ/tuần/người** (nhóm hiện trường 3 người: 96 giờ/tuần). Mọi con số dưới đây là **ASSUMPTION** từ v4-review.

### 2.1. Bảng tổng hợp baseline

| Vị trí | Giờ/tuần | % | Kết luận (v4-review) |
|---|---|---|---|
| A1 Trưởng ban | 15,25 | 48% | Không quá tải — tải quyết định |
| A2 Phó ban (V4A) | 28,5 | 89% | Cao — chấp nhận được với lịch trực + phân cấp sự cố |
| A4 Control of Work & Interface Coordinator (V4A) | 29,5 | 92% | Đủ việc cho 1 vị trí chuyên trách |
| A6 System & Assurance Lead | 27 (24 cộng dòng liệt kê — X6) | 84% (75%) | Chấp nhận được sau khi tách tải |
| A9 Đào tạo & Năng lực | 28 | 88% | Cao — đúng bản chất dòng việc liên tục |
| A10 Hồ sơ & Dữ liệu | 31 | 97% | Sát trần — gãy khi hồ sơ >100 giao dịch/tuần (→128%) |
| B1/B2/B3 hiện trường (nhóm) | 95,25–97,5 / 96 | ~99–102% | **Không còn dư** — mọi phát sinh phải lấy từ nguồn khác |
| A3 An toàn quy trình | 22 | 69% | Không quá tải (GĐ3 PSSR → ~106%) |
| A7 Môi trường | 21 | 66% | Không quá tải |
| A8 SKNN & Ứng cứu | 24 | 75% | Không quá tải |
| SEC Security Coordinator (ngoài biên chế) | 29 | 91% | Vị trí toàn thời gian — không thể kiêm |
| **Tổng Ban 12 người** | **321,5** | **84% trên 384 giờ** | **Tính cả SEC: 350,5 giờ** |

Ghi chú về hai cách tính nhóm hiện trường (v4-review §2.7): Cách 1 (mô hình GPT, theo nhóm): 95,25 giờ → 99,2%. Cách 2 (tính lại theo từng người): 32,5 giờ/người → 102%, tổng nhóm 97,5 giờ. Hai cách chênh nhau 2,25 giờ (2%) — cùng kết luận. Tài liệu này dùng **Cách 1 làm số chính** và Cách 2 làm đối chiếu, như v4-review.

### 2.2. Chi tiết baseline từng vị trí (để đối chiếu từng dòng ở §4)

**A1 — Trưởng ban: 15,25 giờ → 48%.** Họp HSSE tuần 1×1,5 = 1,5 · Họp quản lý tháng 0,25×3 = 0,75 · Báo cáo GĐ/BQLDA 1×1 = 1 · Duyệt hệ thống/quy trình, quyết định MOC 2 · Rà soát sự cố 2 · Giao diện lãnh đạo EPC 2 · Cơ quan chức năng + cộng đồng 1 · Ngân sách, nhân sự 1,5 · Tuần tra lãnh đạo 2×1 = 2 · Duyệt báo cáo tháng + KPI 1×1,5 = 1,5.

**A2 — Phó ban (V4A): 28,5 giờ → 89%.** Điều hành hiện trường hằng ngày 5×1 = 5 · Chuẩn bị + điều phối họp HSSE tuần 1×2 = 2 · Quản lý nhà thầu 5×1 = 5 · Điều tra sự cố 1×4 = 4 · Rà soát giấy phép rủi ro cao (A4 trình lên) 5×0,4 = 2 · Quyết định dừng việc / thông báo vi phạm 2 · Tham gia audit EPC + rà soát monitoring plan 1×2 = 2 · Báo cáo (tuần cho A1, tổng hợp ngày) 1×2 = 2 · Điều phối an ninh (họp tuần với SEC + rà soát hợp đồng bảo vệ) 1×1,5 = 1,5 · Kiểm tra đột xuất hiện trường 3×1 = 3.

**A4 — Control of Work & Interface Coordinator: 29,5 giờ → 92%.** Họp SIMOPS hằng ngày 5×1,5 = 7,5 · Kiểm chứng hệ thống PTW 5×1 = 5 · Rà soát kế hoạch công việc rủi ro cao 4×1 = 4 · Quản lý giao diện 4×1 = 4 · Kiểm chứng cô lập năng lượng (LOTO lấy mẫu) 3×1 = 3 · Kiểm chứng bàn giao khu vực 2×1 = 2 · Báo cáo hiệu quả hệ thống cấp phép 1×2 = 2 · Liên hệ PTW coordinator các EPC 2×1 = 2.

**A6 — System & Assurance Lead: 27 giờ → 84%.** Xây dựng hệ thống, tiêu chuẩn 6 · Audit và đánh giá nhà thầu 6 · Quản lý dữ liệu NCR/CAPA (A10 làm dữ liệu, A6 rà soát + theo dõi đóng) 3 · Phân tích nguyên nhân gốc hệ thống 2 · Pháp lý chuyên ngành 1 · Danh mục pháp lý + đánh giá tuân thủ 2 · Chuẩn bị họp rà soát quản lý (tháng) 0,25×4 = 1 · Quản lý A9 + A10 (1:1, rà soát) 2×1 = 2 · Giao diện Ban Kỹ thuật 1×1 = 1.
> **Lưu ý kiểm toán số học (ghi rõ để không giấu):** cộng các dòng liệt kê trên được **24 giờ (75%)**, trong khi v4-review §2.4 ghi tổng **27 giờ (84%)** — chênh **3 giờ không giải thích được trong v4-review**. Tài liệu này giữ nguyên tổng baseline 27 giờ của v4-review làm số chính, và ở §4.4 mang nguyên 3 giờ chênh đó sang bảng sau công cụ (không giảm), để không tự ý "sửa" baseline.
>
> **V1.1 — OWNER DECISION V1.1, quyết định X6: báo cáo cả hai số 24 giờ và 27 giờ.** X6 quy định rõ: 24 giờ là tổng các đầu việc đã liệt kê; **3 giờ chênh thể hiện riêng dưới dạng dự phòng/giờ chưa phân bổ** (không gộp vào đầu việc nào, không tạo đầu việc giả để làm khớp số học); **27 giờ là baseline bảo thủ dùng để stress test, không phải tổng giờ đã được xác minh**. Từ bản này, mọi bảng trong tài liệu trình bày A6 baseline dưới dạng **"24 giờ (cộng các dòng liệt kê) / 27 giờ (tổng v4-review — baseline bảo thủ)"** và mọi phép tính sau công cụ được trình bày kèm cả hai số (số chính 27 giờ → sau công cụ 22 giờ; đối chiếu 24 giờ → sau công cụ 19 giờ). 3 giờ chênh **vẫn chưa giải trình, không được tự ý sửa hay xóa** — chỉ trình bày song song dưới dạng giờ chưa phân bổ cho tới khi v4-review đính chính. Xem §4.4, §8, §9.1 G10 và Phụ lục.

**A9 — Đào tạo & Năng lực: 28 giờ → 88%.** Ma trận đào tạo 59 quy trình 1×4 = 4 · Giám sát đào tạo nhập môn 5 · Kiểm chứng năng lực/chứng chỉ (lấy mẫu) 5 · Audit chất lượng giảng viên EPC 3×1 = 3 · Xây dựng/cải tiến giáo trình 4 · Chương trình văn hóa an toàn / Safety Campaign 3 · Hồ sơ đào tạo (phối hợp A10) 1×2 = 2 · Họp giao diện đào tạo với các nhà thầu 2×1 = 2.

**A10 — Hồ sơ & Dữ liệu: 31 giờ → 97%.** Xử lý giao dịch Master Document Register (MDR) 60×0,25 giờ = 15 · Kiểm soát phiên bản/phê duyệt/quá hạn 3 · Dashboard + KPI/TRIR/LTIR (tuần) 1×4 = 4 · Quản trị dữ liệu NCR/CAPA 3 · Tổng hợp báo cáo HSSE tháng 0,25×8 = 2 · Hồ sơ bàn giao (chuẩn bị GĐ3) 2 · Quản trị nền tảng HSE số 2.

**B1/B2/B3 — hiện trường (nhóm, Cách 1): 95,25 giờ → 99,2%.** Kiểm chứng công việc rủi ro cao 45 lượt×1,25 giờ = 56,25 · Kiểm tra công trường thường xuyên 18 · Rà soát biện pháp thi công 12 · Theo dõi hành động khắc phục + báo cáo 9. (Cách 2, mỗi người 32,5 giờ → 102%: kiểm chứng rủi ro cao 15×1,25 = 18,75 · tuần tra khu vực 5×1 = 5 · rà soát biện pháp/JSA 3×1 = 3 · theo dõi khắc phục + báo cáo ngày 5×0,75 = 3,75 · chứng kiến PTW rủi ro cao tại khu vực 2×1 = 2.)

**A3 — An toàn quy trình: 22 giờ → 69% (GĐ2).** HAZOP/QRA/SIL close-out 6 · MOC 3 · Chuẩn bị PSSR (GĐ2) 2 · Rủi ro LNG (BOG, rollover, RPT) 2 · Giao diện thiết kế với Ban Kỹ thuật 3×1 = 3 · Chứng kiến thử nghiệm rủi ro cao 4×1 = 4 · Rà soát quy trình 1×2 = 2. **GĐ3:** PSSR từng gói (2 gói/tuần × 6 giờ) cộng thêm ~12 giờ → **~34 giờ → 106%**.

**A7 — Môi trường: 21 giờ → 66%.** Theo dõi tuân thủ ĐTM/Giấy phép môi trường + báo cáo 4 · Giám sát quan trắc 5 · Quản lý chất thải 3 · Môi trường biển/nạo vét 3 · Hệ thực vật/động vật + khảo sát nền 2 · Khiếu nại môi trường cộng đồng 2 · Báo cáo 2.

**A8 — SKNN & Ứng cứu: 24 giờ → 75%.** Giám sát phòng khám EPC + khám sức khỏe 4 · Kế hoạch ứng phó + diễn tập (chuẩn bị) 4 · Điều phối PCCC (đội cơ sở 25 người) 4 · Giám sát sức khỏe nghề nghiệp 3 · Kiểm tra vệ sinh khu lưu trú/nhà ăn Z5 3 · Kiểm tra thiết bị cứu hộ 2 · Liên hệ bên ngoài (bệnh viện, PCCC địa phương) 2 · Báo cáo 2.

**SEC — Security Coordinator: 29 giờ → 91%.** Quản lý hợp đồng + giám sát lực lượng bảo vệ 8 · Kiểm soát ra vào 6 · Tuần tra/kiểm tra an ninh 3×2 = 6 · Điều tra sự cố an ninh 3 · Phối hợp chính quyền + báo cáo 4 · Diễn tập an ninh 2.

### 2.3. Ba stress test baseline (v4-review §2.6, §2.8, §7.2)

| # | Stress test | Cách tính | Kết quả |
|---|---|---|---|
| S1 | A10 — hồ sơ tăng lên **100 giao dịch/tuần** | MDR 100×0,25 = 25 giờ; các dòng khác giữ 16 giờ | **41 giờ → 128% QUÁ TẢI** |
| S2a | Nhóm hiện trường — **1 người nghỉ phép** | Nhu cầu 95,25 giờ / năng lực còn 64 giờ | **148,8% QUÁ TẢI** (Cách 2: 152,3%) |
| S2b | Nhóm hiện trường — **1 nghỉ + 1 xử lý sự cố** | Nhu cầu 95,25 giờ / năng lực còn 32 giờ | **297,7% VỠ** (Cách 2: 304,7%) |
| S2c | Nhóm hiện trường — **2 khu cùng có việc trọng yếu** (cẩu lớn Z2 + thử áp Z3) | Đủ 96 giờ nhưng không đủ người chứng kiến cho cả hai | 99,2% nhưng **không làm "mù" được — phải dời 1 việc** |
| S3 | A3 — **GĐ3 PSSR cao điểm** (2 gói/tuần × 6 giờ) | 22 + ~12 giờ | **~34 giờ → 106% QUÁ TẢI** |

---

## 3. Cơ chế giảm tải của công cụ

Bảng này liệt kê **từng cơ chế + đầu việc nó tác động + vai trò hưởng lợi + điều nó KHÔNG làm**. Chỉ những dòng ở §4 có cơ chế tương ứng trong bảng này mới được giảm giờ. Cơ chế nào không gắn được với đầu việc cụ thể thì không được tính giảm.

| # | Cơ chế | Đầu việc tác động (mã theo `dau-viec-hse-thi-cong.md`) | Vai trò hưởng lợi chính | Điều cơ chế này KHÔNG làm |
|---|---|---|---|---|
| (a) | **EPC tự nhập dữ liệu gốc qua Contractor Portal** — nhà thầu nhập HSSE Plan, SWMS, nhân sự, thiết bị, báo cáo ngày; A10 không còn nhập tay; dữ liệu vào thẳng MDR và các sổ đăng ký | 2.2 (phê duyệt trước huy động), 12.1 (cơ sở dữ liệu), 12.2 (báo cáo tháng), 8.2 (ma trận đào tạo), 6.1 (báo cáo sự cố — EPC nhập trực tiếp) | A10 (nhiều nhất), A9, A6 | Không làm giảm giờ **xác minh** nội dung: A10/A6 vẫn phải kiểm tra tính đúng đắn của dữ liệu EPC nộp. Nếu EPC nhập sai, nhập thiếu, nhập trễ thì giờ xác minh **tăng** (xem §7.1). Không thay được phê duyệt chuyên môn của A1/A2/A6. |
| (b) | **Định tuyến + phê duyệt tự động theo workflow** — giao dịch MDR tự chạy tới đúng người phê duyệt, nhắc quá hạn, khóa cứng "không đủ checklist thì không cho làm việc" (module M3 Readiness) | 2.2, 3.1 (PTW), 1.5/MOC, 12.4 (bàn giao) | A10 (nhiều nhất), A4, A3, A2 | Không làm giảm giờ **quyết định phê duyệt** (đọc và phán xét chuyên môn vẫn là của con người). Không thay được họp SIMOPS hay chứng kiến thực địa. Mục tiêu 8 phút/giao dịch là **MỤC TIÊU của v4-review §2.6, chưa đo thực tế** — không phải số đo. |
| (c) | **Cảnh báo tự động** — hết hạn chứng chỉ/bảo hiểm, NCR quá hạn, giấy phép quá hạn, hành động khắc phục tới hạn; thay việc rà soát tay từng danh sách | 8.2–8.4 (chứng chỉ, sơ cứu), 6.2 (theo dõi khắc phục), 12.1 (KPI), 3.7 (giấy phép quá hạn), 11.1 (kiểm soát ra vào — thẻ hết hạn) | A10, A9, A6, A4, SEC | Không làm giảm giờ **xử lý** cảnh báo (đuổi nhà thầu bổ sung chứng chỉ, đóng NCR vẫn tốn giờ người). Cảnh báo chỉ rút ngắn khâu **phát hiện**, không rút ngắn khâu **khắc phục**. Không thay được kiểm tra thực địa để xác minh khắc phục đã xong thật hay chưa. |
| (d) | **Dashboard + báo cáo tự động** — TRIR/LTIR, KPI, báo cáo tuần/tháng, báo cáo hiệu quả hệ thống cấp phép, dashboard NCR/CAPA được tổng hợp tự động từ dữ liệu đã nhập; người chỉ viết nhận xét và quyết định | 12.1, 12.2, 3.7, 2.5 (họp HSSE tuần), 6.3 (họp Ủy ban HSSE) | A10, A2, A4, A1, A7, A8 | Không làm giảm giờ **họp** (họp SIMOPS, họp HSSE tuần, họp quản lý tháng vẫn họp đủ). Không làm giảm giờ **điều tra sự cố** hay **phân tích nguyên nhân gốc** — dashboard chỉ cho biết "có vấn đề", không cho biết "vì sao". |
| (e) | **Nhập liệu hiện trường bằng mobile + đồng bộ** — trưởng khu vực ghi nhận kiểm tra, chụp ảnh, báo cáo ngày ngay tại hiện trường; không phải về văn phòng nhập lại; NCR và hành động khắc phục được tạo ngay từ điện thoại | 4.1, 4.2, 4.5 (tuần tra, kiểm tra chuyên đề, kiểm tra đêm), 6.1 (báo cáo sự cố/suýt tai nạn), 6.2 (theo dõi khắc phục) | B1/B2/B3 (duy nhất có giảm giờ), A2 (tổng hợp ngày nhanh hơn) | **Không làm giảm một phút nào giờ kiểm chứng thực địa hay tuần tra.** Ghi nhận nhanh hơn không có nghĩa là kiểm chứng nhanh hơn — thời gian đứng xem cẩu, xem giàn giáo, xem cô lập năng lượng là không đổi. Đây là ranh giới quan trọng nhất của tài liệu này. |
| (f) | **Requirement Register + tìm kiếm quy trình nhanh** — mọi yêu cầu (59 quy trình, ĐTM, giấy phép, tiêu chí tiền kiểm) tra được theo từ khóa/mục; không phải lật từng file PDF | 1.2 (duy trì HSE-MS), 1.6 (cross-audit), 5.1–5.2 (HAZOP/PSSR — tra yêu cầu), 8.2 (ma trận đào tạo), 10.1 (ĐTM) | A6, A9, A3, A7 | Không làm giảm giờ **viết** hệ thống/quy trình/giáo trình — chỉ giảm giờ **tìm** tài liệu để viết. Không thay được phán xét chuyên môn khi hai yêu cầu mâu thuẫn nhau (VD: mâu thuẫn mốc thời gian sự cố giữa NSRP-0250 và NSRP-0120 — xem nghiên cứu §5.3 M1 — vẫn cần người quyết). |
| (g) | **Chatbot AI trích dẫn quy trình** — trả lời câu hỏi tra cứu có trích đúng mục quy trình (kế thừa chatbot Gemini đã live trên app); giảm thời gian tra cứu của mọi vai trò | 1.2, 3.4 (JSA/START), 8.2, 12.3 (audit) — mọi đầu việc có tra cứu | Mọi vai trò, mỗi vai trò một ít | **Mức giảm là ƯỚC TÍNH, chưa đo.** Chatbot không quyết định thay người, không phê duyệt, không kiểm chứng thực địa. Mọi câu trả lời của chatbot về yêu cầu bắt buộc vẫn phải được đối chiếu với văn bản quy trình gốc trước khi dùng làm căn cứ (chatbot trích sai mục là rủi ro thật). **Không tính trùng với (f):** ở §4, (f)+(g) chỉ tính chung tối đa 0,5 giờ/tuần/vai trò cho khâu tra cứu, không cộng dồn hai cơ chế. |

**Lưu ý về module M2 (chấm điểm tiền kiểm) và M8 (thẻ điểm nhà thầu):** hai module này tạo ra **quy trình mới** (tiền kiểm HSE cho EPC, đánh giá cuối hợp đồng — hiện chưa có trong 59 quy trình, xem nghiên cứu §5.2 G1/G4) nên trong ngắn hạn chúng **tăng** giờ của A6 (xây tiêu chí, chấm điểm) trước khi giảm giờ về lâu dài (nhà thầu yếu bị loại sớm thì ít sự cố, ít NCR về sau). Tài liệu này **không tính giảm giờ nào từ M2/M8** trong bảng sau công cụ — đó là quyết định thận trọng có chủ ý, vì lợi ích của chúng nằm ở giảm rủi ro, không phải giảm giờ tuần, và chưa có cách nào đo được bằng Tần suất × Thời lượng.

---

## 4. SAU CÔNG CỤ — tính lại từng vị trí, cùng phương pháp Tần suất × Thời lượng

Quy ước đọc bảng: mỗi dòng thay đổi ghi **Trước → Sau (cơ chế; ASSUMPTION)**. Dòng không ghi cơ chế là giữ nguyên. Tỉ lệ % = giờ ÷ 32.

### 4.1. A1 — Trưởng ban: 15,25 → 14,5 giờ (48% → 45%), tiết kiệm 0,75 giờ

| Đầu việc | Trước | Sau | Cơ chế / giả định |
|---|---|---|---|
| Duyệt báo cáo tháng + KPI | 1×1,5 = 1,5 | 1×1 = 1 | (d) Dashboard tổng hợp sẵn; A1 chỉ đọc và quyết. ASSUMPTION: báo cáo tự động đủ tin để A1 không phải đối chiếu tay. |
| Báo cáo GĐ/BQLDA | 1×1 = 1 | 1×0,75 = 0,75 | (d) Bộ số liệu lấy sẵn từ dashboard. ASSUMPTION: tiết kiệm 15 phút/tuần. |
| Các dòng còn lại (họp HSSE 1,5; họp tháng 0,75; duyệt hệ thống/MOC 2; rà soát sự cố 2; giao diện EPC 2; cơ quan + cộng đồng 1; ngân sách/nhân sự 1,5; tuần tra lãnh đạo 2) | 12,75 | 12,75 | Không đổi — tải quyết định và quan hệ, công cụ không tác động. |
| **Tổng** | **15,25 → 48%** | **14,5 → 45%** | **Tiết kiệm 0,75 giờ. A1 vốn đã có dư địa; công cụ không phải là công cụ của A1.** |

### 4.2. A2 — Phó ban (V4A): 28,5 → 26,25 giờ (89% → 82%), tiết kiệm 2,25 giờ

| Đầu việc | Trước | Sau | Cơ chế / giả định |
|---|---|---|---|
| Báo cáo (tuần cho A1, tổng hợp ngày) | 1×2 = 2 | 1×1 = 1 | (d) Bản nháp báo cáo tuần sinh tự động từ báo cáo ngày của B1/B2/B3 + dashboard; A2 chỉ biên tập. ASSUMPTION: tiết kiệm 1 giờ/tuần. |
| Rà soát giấy phép rủi ro cao (A4 trình lên) | 5×0,4 = 2 | 5×0,25 = 1,25 | (b)+(d) Chỉ các giấy phép bị hệ thống gắn cờ mới cần đọc kỹ; giấy phép thường quy đã có A4 kiểm chứng. ASSUMPTION: thời gian rà soát mỗi giấy phép 24 → 15 phút. |
| Điều phối an ninh (họp tuần với SEC + rà soát hợp đồng bảo vệ) | 1×1,5 = 1,5 | 1×1 = 1 | (d) Tình hình an ninh có sẵn trên dashboard SEC trước họp; họp chỉ quyết việc. ASSUMPTION: tiết kiệm 0,5 giờ/tuần. |
| Các dòng còn lại (điều hành hiện trường 5; họp HSSE 2; quản lý nhà thầu 5; điều tra sự cố 4; quyết định dừng việc 2; audit EPC 2; kiểm tra đột xuất 3) | 23 | 23 | Không đổi — điều hành, điều tra, quyết định dừng việc và kiểm tra đột xuất là việc người, không phải việc giấy tờ. |
| **Tổng** | **28,5 → 89%** | **26,25 → 82%** | **Tiết kiệm 2,25 giờ. A2 vẫn ở mức cao; 8 giờ đệm vẫn là lớp bảo vệ duy nhất cho sự cố phát sinh.** |

> Ghi chú V4B (để đối chiếu, không phải số chính): A2 V4B baseline 32,5 giờ (102%). Sau công cụ, với cùng logic — quản trị Control of Work 6 → 5 giờ (nhờ (b) định tuyến PTW + (d) chỉ số cấp phép tự động) và quản lý SEC 1 → 1 giờ — A2 V4B còn **~29 giờ → 91%**, vẫn sát trần và vẫn không có đệm cho trường hợp tư vấn CoW vắng mặt. Công cụ **không cứu được** thiết kế V4B; khuyến nghị V4A của v4-review giữ nguyên.

### 4.3. A4 — Control of Work & Interface Coordinator: 29,5 → 24,25 giờ (92% → 76%), tiết kiệm 5,25 giờ

| Đầu việc | Trước | Sau | Cơ chế / giả định |
|---|---|---|---|
| Báo cáo hiệu quả hệ thống cấp phép | 1×2 = 2 | 1×0,75 = 0,75 | (d) Chỉ số tuần (giấy phép quá hạn, vi phạm, thời gian chờ) tính tự động; A4 chỉ viết nhận xét. ASSUMPTION: tiết kiệm 1,25 giờ/tuần. |
| Kiểm chứng hệ thống PTW (lấy mẫu) | 5×1 = 5 | 5×0,8 = 4 | (b) Sổ giấy phép số tra cứu được ngay, không mất thời gian tìm hồ sơ giấy; **giờ kiểm chứng tại hiện trường không đổi**. ASSUMPTION: tiết kiệm 12 phút/ngày. |
| Rà soát kế hoạch công việc rủi ro cao | 4×1 = 4 | 4×0,75 = 3 | (a) EPC nộp kế hoạch qua portal theo mẫu có cấu trúc, đủ phụ lục ngay từ đầu; A4 ít phải đuổi bổ sung. ASSUMPTION: tiết kiệm 15 phút/bản. |
| Quản lý giao diện (interface register, xung đột nhà thầu) | 4×1 = 4 | 4×0,75 = 3 | (b)+(d) Sổ đăng ký giao diện số tự cảnh báo xung đột khu vực/thời gian; A4 chỉ xử lý xung đột thật. ASSUMPTION: tiết kiệm 15 phút/lần cập nhật. |
| Kiểm chứng bàn giao khu vực | 2×1 = 2 | 2×0,75 = 1,5 | (b) Biên bản bàn giao số (custody transfer) có sẵn, đối chiếu nhanh. ASSUMPTION: tiết kiệm 30 phút/tuần. |
| Liên hệ PTW coordinator các EPC | 2×1 = 2 | 2×0,75 = 1,5 | (b) Trao đổi trong hệ thống thay một phần điện thoại/họp. ASSUMPTION: tiết kiệm 30 phút/tuần. |
| Các dòng còn lại (họp SIMOPS 7,5; kiểm chứng LOTO 3) | 10,5 | 10,5 | Không đổi — họp SIMOPS hằng ngày và kiểm chứng cô lập năng lượng tại hiện trường là việc người. |
| **Tổng** | **29,5 → 92%** | **24,25 → 76%** | **Tiết kiệm 5,25 giờ. A4 rời khỏi vùng sát trần — đây là vị trí hưởng lợi rõ rệt thứ hai sau A10, vì công việc của A4 là điều phối thông tin giữa nhiều EPC, đúng thứ phần mềm làm tốt.** |

### 4.4. A6 — System & Assurance Lead: 27 → 22 giờ (84% → 69%), tiết kiệm 5 giờ

| Đầu việc | Trước | Sau | Cơ chế / giả định |
|---|---|---|---|
| Xây dựng hệ thống, tiêu chuẩn | 6 | 5 | (f) Mẫu, phiên bản cũ và yêu cầu liên quan tra cứu nhanh hơn. ASSUMPTION: tiết kiệm 1 giờ/tuần; giờ **viết** chuyên môn không giảm. |
| Audit và đánh giá nhà thầu | 6 | 5 | (e)+(d) Checklist audit số + bằng chứng EPC nộp sẵn qua portal; **giờ audit tại hiện trường không đổi**. ASSUMPTION: tiết kiệm 1 giờ/tuần ở khâu chuẩn bị và viết báo cáo. |
| Quản lý dữ liệu NCR/CAPA (rà soát + theo dõi đóng) | 3 | 2 | (c) Sổ NCR số tự nhắc quá hạn; A6 chỉ rà soát các mục tới hạn và major. ASSUMPTION: tiết kiệm 1 giờ/tuần. |
| Phân tích nguyên nhân gốc hệ thống | 2 | 1,5 | (f)+(g) Dữ liệu sự cố/NCR tra cứu nhanh hơn. ASSUMPTION: tiết kiệm 0,5 giờ/tuần; **Ư ỚC TÍNH, chưa đo**. |
| Danh mục pháp lý + đánh giá tuân thủ | 2 | 1 | (f) Requirement Register tra cứu và đối chiếu nhanh hơn. ASSUMPTION: tiết kiệm 1 giờ/tuần. |
| Quản lý A9 + A10 (1:1, rà soát) | 2 | 1,5 | (d) Tình hình công việc của A9/A10 xem trước trên dashboard; 1:1 chỉ xử lý vướng mắc. ASSUMPTION: tiết kiệm 0,5 giờ/tuần. |
| Các dòng còn lại (pháp lý chuyên ngành 1; họp rà soát quản lý 1; giao diện Ban Kỹ thuật 1) | 3 | 3 | Không đổi. |
| Phần chênh 3 giờ chưa giải trình được trong v4-review (xem §2.2) | 3 | 3 | **Mang nguyên sang, không giảm — thể hiện riêng dưới dạng dự phòng/giờ chưa phân bổ theo OWNER DECISION V1.1 X6; không tạo đầu việc giả để làm khớp số học.** |
| **Tổng (số chính — tổng v4-review)** | **27 → 84%** | **22 → 69%** | **Tiết kiệm 5 giờ. Lưu ý: A6 là người hưởng lợi từ (f)+(g) nhiều nhất, nhưng cũng là người gánh thêm rủi ro nếu EPC nhập dữ liệu kém (xem §7.1) — giờ audit và xác minh khắc phục sẽ tăng trở lại.** |
| **Tổng (đối chiếu — cộng các dòng liệt kê, theo X6)** | **24 → 75%** | **19 → 59%** | Tiết kiệm vẫn 5 giờ (phần chênh 3 giờ mang nguyên sang, không giảm — xem §2.2). Hai số trình bày song song, không chọn một số làm "số đúng". |

### 4.5. A9 — Đào tạo & Năng lực: 28 → 21 giờ (88% → 66%), tiết kiệm 7 giờ

| Đầu việc | Trước | Sau | Cơ chế / giả định |
|---|---|---|---|
| Ma trận đào tạo 59 quy trình (cập nhật tháng) | 1×4 = 4 | 1×2 = 2 | (a)+(d) Trạng thái hoàn thành của từng lao động tự cập nhật từ dữ liệu portal; A9 chỉ rà soát ngoại lệ. ASSUMPTION: tiết kiệm 2 giờ/tuần (tính trung bình tuần). |
| Kiểm chứng năng lực/chứng chỉ (lấy mẫu) | 5 | 3 | (c) Cảnh báo hết hạn chứng chỉ tự động; danh sách lấy mẫu sinh tự động. **Giờ kiểm chứng mẫu tại hiện trường không đổi.** ASSUMPTION: tiết kiệm 2 giờ/tuần. |
| Giám sát đào tạo nhập môn | 5 | 4 | (d) Tỉ lệ tham dự và kết quả kiểm tra xem trên dashboard thay vì tổng hợp tay. ASSUMPTION: tiết kiệm 1 giờ/tuần. |
| Hồ sơ đào tạo (phối hợp A10) | 1×2 = 2 | 1×1 = 1 | (a) Hồ sơ đào tạo do EPC nhập thẳng qua portal, A10 không phải nhập lại. ASSUMPTION: tiết kiệm 1 giờ/tuần. |
| Xây dựng/cải tiến giáo trình | 4 | 3,5 | (f)+(g) Tra cứu yêu cầu nhanh hơn. ASSUMPTION: tiết kiệm 0,5 giờ/tuần; **ƯỚC TÍNH, chưa đo**. |
| Họp giao diện đào tạo với các nhà thầu | 2×1 = 2 | 2×0,75 = 1,5 | (d) Tình hình đào tạo có sẵn trước họp. ASSUMPTION: tiết kiệm 0,5 giờ/tuần. |
| Các dòng còn lại (audit giảng viên EPC 3; văn hóa an toàn 3) | 6 | 6 | Không đổi — quan sát giảng dạy và vận động văn hóa an toàn là việc người. |
| **Tổng** | **28 → 88%** | **21 → 66%** | **Tiết kiệm 7 giờ. A9 giảm nhiều vì tải của A9 là theo dõi 3.000 lao động luân chuyển — đúng loại tải mà dữ liệu tự động xử lý tốt. Điều kiện: EPC nhập dữ liệu đào tạo đầy đủ và đúng hạn; nếu không, A9 phải đuổi dữ liệu thay vì được giảm tải (xem §7).** |

### 4.6. A10 — Hồ sơ & Dữ liệu: 31 → 17,5 giờ (97% → 55%), tiết kiệm 13,5 giờ

| Đầu việc | Trước | Sau | Cơ chế / giả định |
|---|---|---|---|
| Xử lý giao dịch MDR | 60×0,25 = 15 | 60×0,133 = 8 | (a)+(b) Định tuyến + phê duyệt tự động; **mục tiêu 8 phút/giao dịch lấy đúng v4-review §2.6 — là MỤC TIÊU, chưa đo thực tế**. ASSUMPTION: giao dịch qua portal đúng chuẩn, không cần nhập tay hay đuổi hồ sơ. Tiết kiệm 7 giờ. |
| Kiểm soát phiên bản/phê duyệt/quá hạn | 3 | 1 | (c) Hệ thống tự gắn cờ quá hạn và phiên bản mới; A10 chỉ rà soát danh sách ngoại lệ 1×1 giờ/tuần. ASSUMPTION: tiết kiệm 2 giờ. |
| Dashboard + KPI/TRIR/LTIR (tuần) | 1×4 = 4 | 1×1,5 = 1,5 | (d) Dashboard tính tự động từ dữ liệu đã nhập; A10 chỉ kiểm tra số liệu và viết nhận xét. ASSUMPTION: tiết kiệm 2,5 giờ. |
| Quản trị dữ liệu NCR/CAPA | 3 | 1,5 | (a)+(c) NCR do hiện trường tạo thẳng từ mobile; nhắc quá hạn tự động. ASSUMPTION: tiết kiệm 1,5 giờ. A10 vẫn sở hữu chất lượng dữ liệu; A6 sở hữu nội dung. |
| Tổng hợp báo cáo HSSE tháng | 0,25×8 = 2 | 0,25×4 = 1 | (d) Bản nháp báo cáo tháng sinh tự động. ASSUMPTION: tiết kiệm 1 giờ (tính trung bình tuần). |
| Hồ sơ bàn giao (chuẩn bị GĐ3) | 2 | 1,5 | (a)+(b) Hồ sơ lưu có cấu trúc ngay từ đầu nên khâu chuẩn bị bàn giao nhẹ hơn. ASSUMPTION: tiết kiệm 0,5 giờ; giờ **rà soát nội dung** bàn giao không giảm. |
| Quản trị nền tảng HSE số | 2 | 3 | **TĂNG 1 giờ — chi phí vận hành công cụ.** Quản trị người dùng, phân quyền, kiểm tra chất lượng dữ liệu, xử lý lỗi nhập liệu của EPC. ASSUMPTION: 3 giờ/tuần là đủ; nếu EPC nhập lỗi nhiều thì dòng này tăng thêm (xem §7.1). |
| **Tổng** | **31 → 97%** | **17,5 → 55%** | **Tiết kiệm ròng 13,5 giờ — giảm nhiều nhất toàn Ban. Nhưng toàn bộ 13,5 giờ này đứng trên một giả định duy nhất: EPC nhập dữ liệu đúng, đủ, đúng hạn qua portal. Giả định đó sai thì bảng này sai theo (xem §7.1).** |

### 4.7. B1/B2/B3 — Giám sát hiện trường (nhóm): 95,25 → 90,25 giờ (~99% → ~94%), tiết kiệm 5 giờ

Dùng Cách 1 (mô hình GPT) làm số chính; Cách 2 đối chiếu ở cuối mục.

| Đầu việc (nhóm 3 người) | Trước | Sau | Cơ chế / giả định |
|---|---|---|---|
| Kiểm chứng công việc rủi ro cao | 45×1,25 = 56,25 | 56,25 | **KHÔNG ĐỔI.** (e) chỉ làm nhanh khâu ghi nhận, không làm nhanh khâu kiểm chứng. Thời gian đứng xem cẩu, giàn giáo, cô lập năng lượng, thử áp là không đổi. Đây là 59% tổng tải nhóm — và là phần công cụ **không chạm được**. |
| Kiểm tra công trường thường xuyên | 18 | 18 | **KHÔNG ĐỔI.** Tuần tra là đi bộ hiện trường; phần mềm không đi thay được. |
| Rà soát biện pháp thi công | 12 | 10 | (a)+(f)+(g) SWMS nộp qua portal theo mẫu có cấu trúc, tra cứu yêu cầu nhanh hơn. ASSUMPTION: tiết kiệm 2 giờ/tuần/nhóm; giờ **đọc và phán xét chuyên môn** không giảm. |
| Theo dõi hành động khắc phục + báo cáo | 9 | 6 | (e)+(c) Báo cáo ngày nhập bằng mobile tại hiện trường (không về văn phòng nhập lại); hành động khắc phục tự nhắc quá hạn. ASSUMPTION: tiết kiệm 3 giờ/tuần/nhóm — toàn bộ là giờ **viết báo cáo**, không phải giờ **kiểm tra khắc phục**. |
| **Tổng nhóm** | **95,25 → 99,2%** | **90,25 → 94,0%** | **Tiết kiệm 5 giờ. Nhóm vẫn ở vùng sát trần (~94%), vẫn không có đệm cho nghỉ phép hay sự cố. Công cụ không giải quyết quá tải hiện trường — nó chỉ làm cho 5 giờ giấy tờ của nhóm nhẹ đi.** |

Đối chiếu Cách 2 (theo từng người): mỗi người 32,5 → **30,83 giờ → 96%** (kiểm chứng rủi ro cao 18,75 không đổi; tuần tra 5 không đổi; rà soát biện pháp 3 → 2,33; theo dõi khắc phục + báo cáo ngày 3,75 → 2,75; chứng kiến PTW 2 không đổi). Tổng nhóm Cách 2: 92,5 giờ → 96,3%. Hai cách tính cho khoảng **~94–96%** — cùng kết luận: vẫn sát trần.

> **Cảnh báo về cách đọc sai phổ biến:** không được lấy 5 giờ tiết kiệm của nhóm hiện trường để kết luận "công cụ giảm tải hiện trường 5%". 5 giờ đó là giờ giấy tờ; giờ kiểm chứng thực địa — thứ quyết định an toàn — không giảm. Nếu ai đó dùng bảng này để nói "đã giải quyết quá tải hiện trường bằng phần mềm" thì đó là đọc sai tài liệu này.

### 4.8. A3 — An toàn quy trình: 22 → 20 giờ (69% → 63%), tiết kiệm 2 giờ

| Đầu việc | Trước | Sau | Cơ chế / giả định |
|---|---|---|---|
| HAZOP/QRA/SIL close-out | 6 | 5,5 | (d) Danh sách khuyến nghị HAZOP theo dõi tự động, nhắc quá hạn. ASSUMPTION: tiết kiệm 0,5 giờ; giờ **thẩm định chuyên môn** không giảm. |
| MOC | 3 | 2,5 | (b) Quy trình MOC chạy theo workflow, định tuyến phê duyệt tự động. ASSUMPTION: tiết kiệm 0,5 giờ. |
| Chuẩn bị PSSR (GĐ2) | 2 | 1,5 | (f) Checklist PSSR và yêu cầu từng gói tra cứu nhanh hơn. ASSUMPTION: tiết kiệm 0,5 giờ. |
| Rà soát quy trình (đầu vào an toàn quy trình) | 2 | 1,5 | (f)+(g) Tra cứu nhanh hơn. ASSUMPTION: tiết kiệm 0,5 giờ; **ƯỚC TÍNH, chưa đo**. |
| Các dòng còn lại (rủi ro LNG 2; giao diện Ban Kỹ thuật 3; chứng kiến thử nghiệm 4) | 9 | 9 | Không đổi — chuyên môn quy trình và chứng kiến thử nghiệm là việc người. |
| **Tổng GĐ2** | **22 → 69%** | **20 → 63%** | **Tiết kiệm 2 giờ. A3 vốn không quá tải ở GĐ2; công cụ không phải là công cụ của A3.** |

### 4.9. A7 — Môi trường: 21 → 18 giờ (66% → 56%), tiết kiệm 3 giờ

| Đầu việc | Trước | Sau | Cơ chế / giả định |
|---|---|---|---|
| Theo dõi tuân thủ ĐTM/Giấy phép môi trường + báo cáo | 4 | 3 | (f)+(c) Sổ đăng ký điều kiện giấy phép + cảnh báo mốc báo cáo tự động. ASSUMPTION: tiết kiệm 1 giờ. |
| Giám sát quan trắc | 5 | 4 | (a) Kết quả quan trắc EPC nộp qua portal, đối chiếu tự động với giới hạn. **Giờ kiểm chứng tại hiện trường không đổi.** ASSUMPTION: tiết kiệm 1 giờ. |
| Báo cáo | 2 | 1 | (d) Bản nháp báo cáo sinh tự động. ASSUMPTION: tiết kiệm 1 giờ. |
| Các dòng còn lại (chất thải 3; biển/nạo vét 3; hệ thực vật 2; khiếu nại cộng đồng 2) | 10 | 10 | Không đổi. |
| **Tổng** | **21 → 66%** | **18 → 56%** | **Tiết kiệm 3 giờ.** |

### 4.10. A8 — SKNN & Ứng cứu: 24 → 22 giờ (75% → 69%), tiết kiệm 2 giờ

| Đầu việc | Trước | Sau | Cơ chế / giả định |
|---|---|---|---|
| Giám sát phòng khám EPC + khám sức khỏe | 4 | 3,5 | (a) Hồ sơ khám sức khỏe nộp qua portal. ASSUMPTION: tiết kiệm 0,5 giờ. |
| Giám sát sức khỏe nghề nghiệp | 3 | 2,5 | (d) Số liệu quan trắc sức khỏe tổng hợp tự động. ASSUMPTION: tiết kiệm 0,5 giờ. |
| Báo cáo | 2 | 1 | (d) Bản nháp báo cáo sinh tự động. ASSUMPTION: tiết kiệm 1 giờ. |
| Các dòng còn lại (kế hoạch ứng phó + diễn tập 4; điều phối PCCC 4; lưu trú Z5 3; thiết bị cứu hộ 2; liên hệ bên ngoài 2) | 15 | 15 | Không đổi — diễn tập, huấn luyện PCCC và kiểm tra lưu trú là việc thực địa. |
| **Tổng** | **24 → 75%** | **22 → 69%** | **Tiết kiệm 2 giờ.** |

### 4.11. SEC — Security Coordinator: 29 → 25,5 giờ (91% → 80%), tiết kiệm 3,5 giờ

| Đầu việc | Trước | Sau | Cơ chế / giả định |
|---|---|---|---|
| Quản lý hợp đồng + giám sát lực lượng bảo vệ | 8 | 7 | (d) Báo cáo ca trực của nhà thầu bảo vệ tổng hợp tự động. ASSUMPTION: tiết kiệm 1 giờ. |
| Kiểm soát ra vào (hệ thống thẻ, audit ra vào) | 6 | 4,5 | (a)+(c) Danh sách ra vào từ portal + cảnh báo thẻ hết hạn tự động. **Giờ kiểm tra thực tế tại cổng không đổi.** ASSUMPTION: tiết kiệm 1,5 giờ. |
| Phối hợp chính quyền + báo cáo | 4 | 3 | (d) Bản nháp báo cáo sinh tự động. ASSUMPTION: tiết kiệm 1 giờ. |
| Các dòng còn lại (tuần tra/kiểm tra an ninh 6; điều tra sự cố an ninh 3; diễn tập an ninh 2) | 11 | 11 | Không đổi. |
| **Tổng** | **29 → 91%** | **25,5 → 80%** | **Tiết kiệm 3,5 giờ. SEC rời khỏi vùng sát trần — với điều kiện hệ thống kiểm soát ra vào thật sự nối được với portal (TO BE CONFIRMED: chưa có quyết định kiến trúc dữ liệu — xem nghiên cứu §6.5 Q4).** |

---

## 5. Stress test SAU công cụ — tính lại cả 3 kịch bản

### 5.1. S1 — A10 ở 100 giao dịch/tuần: 128% → 71% — stress này ĐƯỢC GIẢI QUYẾT (có điều kiện)

| | Trước công cụ | Sau công cụ |
|---|---|---|
| MDR | 100 × 0,25 = 25 giờ | 100 × 0,133 (8 phút) = **13,33 giờ** |
| Các dòng khác của A10 | 16 giờ | 9,5 giờ (1 + 1,5 + 1,5 + 1 + 1,5 + 3) |
| **Tổng** | **41 giờ → 128% QUÁ TẢI** | **22,83 giờ → 71%** |

**Điều kiện để con số sau công cụ đúng:** (1) mục tiêu 8 phút/giao dịch đạt được thật — đây là **MỤC TIÊU, chưa đo**; (2) EPC nộp hồ sơ đúng chuẩn qua portal, không cần A10 nhập tay hay đuổi bổ sung; (3) khối lượng 100 giao dịch/tuần không đi kèm với tỉ lệ lỗi cao (xem §7.1 — chỉ cần tỉ lệ lỗi ~37% là A10 lại quá tải ngay cả sau công cụ). **Nếu 3 điều kiện này không thỏa thì stress test này phải tính lại bằng số đo thật, không dùng bảng này.**
Ngưỡng kích hoạt của v4-review §10.2 (hồ sơ >100 giao dịch/tuần trong 2 tuần liên tiếp → DCC BQLDA hỗ trợ + A9 hỗ trợ) **vẫn giữ nguyên** làm lớp bảo vệ thứ hai — công cụ không thay thế ngưỡng này, chỉ làm cho ngưỡng khó bị chạm tới hơn.

### 5.2. S2 — Nhóm hiện trường khi thiếu người: 148,8% → 141,0%; 297,7% → 282,0% — stress này KHÔNG được giải quyết

| Kịch bản | Trước công cụ | Sau công cụ | Đánh giá |
|---|---|---|---|
| Đủ 3 người | 95,25/96 → 99,2% | 90,25/96 → **94,0%** | Vẫn sát trần |
| 1 người nghỉ phép | 95,25/64 → 148,8% | 90,25/64 → **141,0%** | Vẫn quá tải |
| 1 nghỉ + 1 xử lý sự cố | 95,25/32 → 297,7% | 90,25/32 → **282,0%** | Vẫn vỡ |
| 2 khu cùng có việc trọng yếu | Không đủ người chứng kiến cho cả hai | **Không đổi — vẫn không đủ người chứng kiến** | Công cụ chỉ báo xung đột sớm hơn (interface register gắn cờ trùng lịch), không tạo thêm người chứng kiến |

**Hệ thống cảnh báo + đề xuất backup/dời việc có giảm được tải không?** Trả lời thẳng: **không giảm được tải kiểm chứng, chỉ giảm được thời gian ra quyết định.**
- Cảnh báo của hệ thống (cơ chế c) cho A2 biết sớm "tuần sau B1 nghỉ, có 2 việc trọng yếu trùng giờ" — nhưng việc phải dời hay phải huy động tư vấn vẫn tốn đúng số giờ kiểm chứng đó, chỉ khác là người thực hiện là tư vấn dự phòng thay vì B1.
- Đề xuất backup của hệ thống (dựa trên backup matrix v4-review §7.1) chỉ rút ngắn khâu **tìm người** (từ vài giờ điện thoại xuống vài phút tra cứu) — tiết kiệm này nằm ở A2 (đã tính 0,5–1 giờ trong §4.2), không nằm ở nhóm hiện trường.
- Phần 5 giờ tiết kiệm của nhóm (§4.7) là giờ giấy tờ; trong tuần thiếu người, 2 người còn lại vẫn phải gánh toàn bộ 74,25 giờ kiểm chứng + tuần tra thực địa. Tính trên đầu người còn lại: 90,25 ÷ 2 = **45,1 giờ/người/tuần** (vượt cả tuần 40 giờ, chưa tính đệm) — tức ngay cả khi bỏ hết giấy tờ, 2 người vẫn không đủ giờ để làm hết việc thực địa của 3 người. **Đây là bằng chứng số học rằng thiếu người hiện trường là vấn đề nhân sự, không phải vấn đề phần mềm.**

**Cơ chế ứng phó sau công cụ (kế thừa v4-review §3.3 và §7, không thay đổi):** tư vấn giám sát dự phòng (khung đã ký sẵn, ngân sách 300 triệu — v4-review §8.2); điều phối SIMOPS dời việc trọng yếu khi không đủ người chứng kiến (không làm "mù"); chấp nhận giảm độ bao phủ có kiểm soát — việc trọng yếu không có người chứng kiến thì dời lịch, không cho làm. Công cụ chỉ làm cho 3 cơ chế này **chạy nhanh hơn và có bằng chứng hơn** (danh sách việc phải dời hiện sẵn trên dashboard SIMOPS), không thay thế bất kỳ cơ chế nào.

### 5.3. S3 — A3 GĐ3 PSSR: 106% → ~98% — vẫn sát trần, không còn đệm

| | Trước công cụ | Sau công cụ |
|---|---|---|
| Tải GĐ2 | 22 giờ | 20 giờ |
| Cộng thêm PSSR cao điểm (2 gói/tuần × 6 giờ) | + ~12 giờ | + ~11,5 giờ |
| **Tổng GĐ3** | **~34 giờ → 106% QUÁ TẢI** | **~31,5 giờ → 98%** |

**Vì sao chỉ giảm 0,5 giờ trong 12 giờ PSSR thêm vào?** Vì PSSR là việc thực địa: đi từng gói, kiểm tra từng hạng mục an toàn trước khởi động, chứng kiến thử nghiệm. Trong 12 giờ thêm vào, phần chuẩn bị/hồ sơ (checklist, tra yêu cầu, tổng hợp biên bản) chỉ chiếm ~2 giờ — công cụ cắt được ~0,5 giờ trong đó (mẫu checklist số + tra cứu nhanh, cơ chế f). **~10 giờ chứng kiến thực địa không giảm được.** Nói "công cụ giảm tải PSSR" mà không nói rõ chỉ giảm 0,5/12 giờ là nói sai bản chất.
**Hệ quả:** A3 GĐ3 sau công cụ vẫn ở 98% — tức vẫn cần tư vấn PSSR chuyên ngành ngắn hạn như v4-review đã đưa vào ngân sách (120 triệu, GĐ3). Công cụ không thay thế được khoản này. **Độ nhạy:** chỉ cần 3 gói PSSR/tuần thay vì 2 (thêm 6 giờ) thì A3 lên **37,5 giờ → 117%** — quá tải trở lại bất kể có công cụ hay không. Đây là biến phải theo dõi trên dashboard GĐ3, không phải biến công cụ kiểm soát được.

---

## 6. Kết luận trung thực — vị trí nào vẫn quá tải và xử lý bằng gì

### 6.1. Xếp hạng sau công cụ

| Nhóm | Vị trí | Sau công cụ | Kết luận |
|---|---|---|---|
| **Vẫn sát trần / quá tải** | B1/B2/B3 (nhóm) | 90,25 giờ → ~94% (Cách 2: 96%) | **Vẫn quá tải về bản chất** — không còn đệm cho nghỉ phép/sự cố. Công cụ không giải quyết được. |
| **Sát trần theo giai đoạn** | A3 (GĐ3 PSSR) | ~31,5 giờ → 98% | Vẫn cần tư vấn PSSR; 3 gói/tuần là vỡ (117%). |
| **Đã rời vùng nguy hiểm nhưng vẫn cao** | A2 | 26,25 giờ → 82% | Chấp nhận được, nhưng đệm 8 giờ vẫn là lớp bảo vệ duy nhất; sự cố cấp 3 vẫn cần phân cấp §3.3. |
| **Đã an toàn** | A4 | 24,25 giờ → 76% | Rời vùng sát trần. |
| **Đã an toàn** | A10 | 17,5 giờ → 55% (71% ở 100 giao dịch/tuần) | An toàn **với điều kiện** EPC nhập dữ liệu tốt (xem §7.1). |
| **Đã an toàn** | A9 | 21 giờ → 66% | An toàn với cùng điều kiện dữ liệu EPC. |
| **Đã an toàn** | A6 | 22 giờ → 69% | An toàn; nhưng là vị trí nhạy nhất với dữ liệu EPC kém (giờ audit/xác minh tăng trở lại). |
| **Đã an toàn** | A1 / A7 / A8 / SEC | 45% / 56% / 69% / 80% | Không còn là mối lo về giờ. SEC rời vùng sát trần (91% → 80%). |

### 6.2. Biện pháp xử lý cho từng vị trí còn quá tải (kế thừa v4-review §3.3 và §7)

**B1/B2/B3 — nhóm hiện trường (~94%, stress 141–282%):**
1. **Tư vấn giám sát dự phòng (khung đã ký sẵn, ngân sách 300 triệu — v4-review §8.2).** Đây là biện pháp duy nhất tạo thêm **người** thật. Thiết kế đầy đủ cơ chế (phạm vi được/không được làm, điều kiện kích hoạt T1–T5, quy trình kích hoạt/vận hành/thoát) xem **§6.3 (V1.1)**; đặc tả test case xem **§10 (TC-13.x)**. Kích hoạt khi: 1 người nghỉ phép dài/ốm (ngưỡng v4-review §10.2: vị trí trống >2 tuần), hoặc nhu cầu kiểm chứng >96 giờ/tuần trong 2 tuần liên tiếp. **Cần anh quyết riêng:** khung tư vấn ký với ai, giá kích hoạt thực tế (300 triệu là ASSUMPTION), và điều kiện đào tạo chéo B1↔B2 (LNG ↔ điện cao thế) từ GĐ1 để backup nội bộ vận hành được — v4-review §7.1 ghi rõ B2 chỉ thay được B1 nếu đã đào tạo chéo.
2. **Điều phối SIMOPS dời việc (A4 + A2).** Việc trọng yếu không có người chứng kiến thì dời lịch — không làm "mù". Công cụ hỗ trợ bằng cách hiển thị xung đột lịch sớm (interface register), nhưng **quyết định dời là của A2/A4, không phải của hệ thống**.
3. **Chấp nhận giảm độ bao phủ có kiểm soát.** Khi thiếu người: dồn kiểm chứng về việc rủi ro cao nhất (theo mẫu, theo rủi ro — IOGP 423 §6.2 monitoring), giảm kiểm tra thường xuyên ở khu rủi ro thấp, ghi rõ vào biên bản họp SIMOPS là đã giảm bao phủ ở đâu và vì sao. Không được giảm bao phủ mà không ghi lại — đó là làm "mù" không kiểm soát.
4. **Lịch trực luân phiên (v4-review §3.3a).** Giữ nguyên sau công cụ: A2 → B1 → B2, mỗi người 1 tuần trong 3 tuần; kiểm tra đêm do người trực thực hiện **thay cho** một phần tuần tra ngày (đổi việc, không cộng thêm giờ). Công cụ không thay đổi cơ chế này.
5. **KHÔNG dùng công cụ làm biện pháp.** Không trình bày "đã có Contractor Command Center" như câu trả lời cho thiếu người hiện trường trong bất kỳ hồ sơ trình lãnh đạo nào. Nếu hồ sơ làm vậy thì hồ sơ sai.

**A3 — GĐ3 PSSR (~98%, nhạy với số gói/tuần):**
1. **Tư vấn PSSR chuyên ngành ngắn hạn (120 triệu, GĐ3 — v4-review §8.2).** Giữ nguyên sau công cụ. **Cần anh quyết riêng:** thuê tư vấn nào, từ khi nào (đề xuất: vào trước đợt PSSR đầu tiên 2 tuần để làm quen hệ thống).
2. **Giãn lịch PSSR nếu có thể.** Nếu tiến độ cho phép, dàn 2 gói/tuần thành 1,5 gói/tuần trung bình thì A3 về ~28,5 giờ (89%). Đây là quyết định tiến độ, thuộc GĐ dự án — Ban HSSE chỉ đề xuất, không tự quyết.
3. **Chuẩn bị trước bằng checklist số.** Phần duy nhất công cụ giúp được: mẫu PSSR + danh sách close-out HAZOP có sẵn trước mỗi đợt (tiết kiệm ~0,5 giờ/gói đã tính ở §5.3).

**A10 — rủi ro tái quá tải nếu EPC nhập dữ liệu kém (xem §7.1):**
1. **DCC BQLDA hỗ trợ giao dịch cơ bản** (v4-review §2.6b) — giữ nguyên làm lớp dự phòng; kích hoạt khi hồ sơ >100 giao dịch/tuần trong 2 tuần liên tiếp. **OWNER DECISION V1.1 Q14: DCC BQLDA là nguồn hỗ trợ ưu tiên**; hệ thống tự động phân loại hồ sơ, kiểm tra lỗi, nhắc hạn và trả hồ sơ sai về EPC (không chuyển việc nhập liệu của EPC sang A10 — quyết định (d)); cảnh báo khi workload dự kiến vượt 85–90% năng lực kế hoạch (xem §7.4); **không đợi đủ ba tháng mới bắt đầu xử lý quá tải** — ba tháng là mốc đánh giá lại hiệu quả và định mức thời gian.
2. **A9 hỗ trợ A10 khi cao điểm** (v4-review §2.6c) — giữ nguyên; A9 sau công cụ còn dư ~11 giờ/tuần nên hỗ trợ được thật (trước công cụ A9 chỉ dư 4 giờ). **OWNER DECISION V1.1 Q14: A9 chỉ hỗ trợ công việc phù hợp khi năng lực và workload cho phép** — không điều A9 làm việc ngoài năng lực chỉ vì A10 quá tải.
3. **Khóa cứng chất lượng đầu vào:** portal từ chối hồ sơ thiếu trường bắt buộc; nhà thầu nhập lỗi nhiều lần thì A6 leo thang theo quy trình xử lý không tuân thủ (NSRP-0230). Đây là biện pháp **quản lý nhà thầu**, không phải tính năng phần mềm — nhưng không có nó thì mọi tính toán §4.6 đều vô nghĩa.
4. **Ngưỡng bổ sung người (cần anh quyết riêng vì vượt trần 12 người):** nếu sau 3 tháng vận hành mà A10 vẫn >100% liên tục thì bổ sung 1 admin hoặc thuê dịch vụ dữ liệu ngoài (v4-review §2.6). Công cụ không xóa được ngưỡng này — nó chỉ làm cho ngưỡng khó bị chạm tới hơn.

**A2 — vẫn cao (82%), nút thắt vận hành:**
1. Giữ nguyên lịch trực luân phiên + phân cấp sự cố 3 cấp + B1 là Phó ban thay thế được chỉ định (v4-review §3.3). Công cụ không thay thế bất kỳ cơ chế nào trong 3 cơ chế này.
2. Nếu V4B được chọn thay vì V4A thì A2 sau công cụ vẫn ~91% — không chấp nhận được làm trạng thái ổn định; phải có tư vấn CoW thường trực. Khuyến nghị V4A giữ nguyên.

### 6.3. Cơ chế tư vấn giám sát dự phòng — thiết kế V1.1 (PROPOSED, chờ phê duyệt)

Bản V1.0 chỉ nhắc "tư vấn giám sát dự phòng (khung đã ký sẵn)" như một biện pháp kế thừa từ v4-review mà không thiết kế cơ chế. V1.1 thiết kế đầy đủ cơ chế này vì đây là **biện pháp duy nhất tạo thêm người chứng kiến thật** cho quá tải hiện trường — và một biện pháp không có điều kiện kích hoạt, phạm vi và quy trình thoát rõ ràng thì không vận hành được khi stress test xảy ra thật.

**Nguyên tắc ranh giới (Mode 2):** tư vấn dự phòng là **mắt chứng kiến bổ sung, không phải người được ủy quyền quyết định thay Ban HSSE**. Mọi quyết định (dừng việc, gỡ dừng việc, đóng NCR Major, phê duyệt, dời lịch SIMOPS) vẫn thuộc về các vai trò Ban HSSE đã định. Hồ sơ do tư vấn lập được ghi rõ loại tác giả "Tư vấn dự phòng" trong `AuditTrailEntry` để phân biệt với hồ sơ của B1/B2/B3.

**Phạm vi công việc tư vấn ĐƯỢC làm:**
- Chứng kiến kiểm chứng công việc rủi ro cao (cẩu, thử áp, làm việc trên cao, không gian hạn chế) theo checklist đã có; ghi nhận bằng mobile ngay tại hiện trường.
- Tuần tra công trường thường xuyên và kiểm tra chuyên đề theo phân công của SIMOPS.
- Xác minh hành động khắc phục đã hoàn thành tại hiện trường (ghi nhận thực tế; **không** quyết đóng NCR — A6 quyết đóng sau khi có ghi nhận này).
- Hỗ trợ chứng kiến PTW rủi ro cao tại khu vực được phân công.

**Phạm vi tư vấn KHÔNG ĐƯỢC làm (hệ thống chặn cứng):** phê duyệt/cấp PTW; gỡ lệnh Stop Work; đóng NCR Major; quyết định dời lịch SIMOPS; xác minh kiểm soát trọng yếu thay cho B1/B2/B3 mà không có B-role đối chiếu cùng ngày (xem "Kiểm soát chất lượng" dưới đây); ký thay bất kỳ văn bản phê duyệt nào của Ban HSSE.

**Điều kiện tiên quyết về năng lực:** tư vấn chỉ được phân công vào phạm vi mà họ có năng lực tương đương B-role phụ trách phạm vi đó — áp dụng đúng điều kiện đào tạo chéo của v4-review §7.1 (B2 chỉ thay được B1 nếu đã đào tạo chéo LNG ↔ điện cao thế; tư vấn cũng vậy). Khung hợp đồng phải **nêu tên trước ít nhất 2 cá nhân cho mỗi khu vực/phạm vi** (không ký khung chỉ ghi tên công ty), kèm ma trận năng lực đã xác minh + induction + thẻ ra vào còn hiệu lực. Phân công sai năng lực → hệ thống chặn (xem TC-13.4).

**Điều kiện kích hoạt (chỉ cần MỘT điều kiện đúng là kích hoạt):**

| Mã | Điều kiện kích hoạt | Nguồn / cơ sở |
|---|---|---|
| T1 | Nhu cầu kiểm chứng hiện trường > 96 giờ/tuần trong **2 tuần liên tiếp** | Ngưỡng v4-review §10.2 |
| T2 | **1 người nghỉ phép dài/ốm (>2 tuần) HOẶC 1 người nghỉ + 1 người xử lý sự cố** (điều kiện S2b) — kích hoạt **ngay, không chờ 2 tuần** | Stress test §5.2 S2b (297,7% → 282,0%) |
| T3 | **2 việc trọng yếu cùng giờ ở 2 khu khác nhau** mà không đủ người chứng kiến (điều kiện S2c) — kích hoạt **theo ca/ngày cụ thể**, không kích hoạt cả tuần | Stress test §5.2 S2c |
| T4 | GĐ3 PSSR > 2 gói/tuần — kích hoạt **tư vấn PSSR chuyên ngành riêng** (ngân sách 120 triệu, v4-review §8.2), không dùng chung tư vấn giám sát hiện trường | §5.3 (3 gói/tuần → 117%) |
| T5 | **Dự báo sớm:** kế hoạch SIMOPS + kế hoạch kiểm chứng tuần sau dự báo nhu cầu > 96 giờ — kích hoạt **phòng ngừa trước 1 tuần**, không chờ quá tải xảy ra. **Cảnh báo vàng sớm hơn (OWNER DECISION V1.1 Q14):** dự báo vượt **85–90% năng lực kế hoạch (81,6–86,4 giờ/tuần)** → dashboard cảnh báo vàng + chuẩn bị sẵn phương án kích hoạt | Mới V1.1 (PROPOSED) + Q14 |

**Quy trình kích hoạt / vận hành / thoát:**
1. **Đề xuất:** A2 đề xuất kèm bằng chứng dashboard (số giờ nhu cầu, lịch nghỉ, lịch SIMOPS trùng giờ); hệ thống tự soạn sẵn dự thảo call-off (phạm vi, khu vực, ngày/ca, cá nhân được đề xuất theo ma trận năng lực).
2. **Quyết định:** A1 quyết kích hoạt bằng văn bản trong hệ thống (call-off). Thời gian huy động theo khung: **≤ 48 giờ** với T2/T3, **≤ 1 tuần** với T1/T5 (kế hoạch trước). Ngân sách khung 300 triệu là **ASSUMPTION** từ v4-review §8.2; đơn giá kích hoạt thực tế và nhà tư vấn ký khung là **PENDING PROJECT APPROVAL — OWNER DECISION V1.1 không đặt giá này; ngân sách khung 300 triệu CHƯA được phê duyệt (mục (c))** (xem §9.2 mục 3).
3. **Vận hành:** phân công hằng ngày qua họp SIMOPS; hồ sơ tư vấn lập được ghi loại tác giả "Tư vấn dự phòng". **Kiểm soát chất lượng:** B-role trực (hoặc A2 khi không có B trực) đối chiếu cùng ngày ≥ 20% biên bản kiểm chứng của tư vấn (lấy mẫu theo rủi ro); biên bản nào đối chiếu phát hiện sai sót thì tư vấn phải kiểm chứng lại cùng B-role.
4. **Theo dõi ngân sách:** dashboard cộng dồn giờ call-off vào ngân sách khung; cảnh báo khi dùng **80%** ngân sách; call-off vượt ngân sách bị chặn cho tới khi A1 quyết bổ sung (xem TC-13.7).
5. **Thoát (deactivation):** khi điều kiện kích hoạt hết trong **1 tuần đầy đủ** (nhu cầu ≤ 96 giờ/tuần và đủ biên chế trở lại), hệ thống đề xuất thoát; A1 ký thoát; từ thời điểm đó không tạo được phân công mới cho tư vấn; các việc kiểm chứng đang dở được bàn giao lại cho B-role bằng biên bản bàn giao. **Giới hạn chống lạm dụng:** một đợt kích hoạt tối đa **8 tuần liên tiếp**; quá 8 tuần mà vẫn cần người thì A1 + Giám đốc Dự án phải rà soát lại (bổ sung biên chế hay giảm phạm vi kiểm chứng) — tư vấn dự phòng không được biến thành biên chế thường trực trá hình.

**Công cụ hỗ trợ cơ chế này (không quyết thay người):** dashboard hiển thị trạng thái trigger T1–T5 (xanh/vàng/đỏ); dự báo nhu cầu kiểm chứng tuần sau từ kế hoạch SIMOPS; soạn sẵn dự thảo call-off; theo dõi giờ call-off theo ngân sách khung; gắn cờ khi khung chưa ký xong trước GĐ2 (rủi ro: không có cơ chế thì stress test §5.2 không có lời giải — xem §9.2 mục 3).

### 6.4. Điều công cụ KHÔNG làm — nhắc lại một lần, để không ai đọc lệch tài liệu này

- Không tạo thêm người chứng kiến hiện trường. Không giảm giờ kiểm chứng thực địa, tuần tra, chứng kiến thử nghiệm, PSSR thực địa, diễn tập, điều tra sự cố.
- Không giảm giờ họp (SIMOPS, HSSE tuần, quản lý tháng). Không giảm giờ quyết định (phê duyệt, dừng việc, xử lý vi phạm).
- Không thay thế tư vấn giám sát dự phòng (300 triệu), tư vấn PSSR (120 triệu), DCC BQLDA hỗ trợ, hay bất kỳ khoản ngân sách dự phòng nào trong v4-review §8.
- Không tự động làm cho EPC nhập dữ liệu tốt. Mọi mức giảm trong §4 đều **đứng trên giả định EPC dùng portal đúng cách** — giả định này phải được bảo đảm bằng hợp đồng (điều khoản nộp hồ sơ qua portal, mốc HSSE Plan 30 ngày / SWMS ≥7 ngày theo NSRP-0250 §8.7/§8.3) và bằng chế tài khi vi phạm, không phải bằng tính năng phần mềm.

---

## 7. Phân tích độ nhạy — khi giả định sai thì bảng sau công cụ sai bao nhiêu

### 7.1. Nhạy với chất lượng dữ liệu EPC nhập vào (biến quan trọng nhất)

Định nghĩa: **tỉ lệ lỗi e** = tỉ lệ giao dịch/hồ sơ EPC nộp qua portal cần A10/A6 xử lý lại bằng tay (thiếu trường, sai mẫu, sai phiên bản, nộp trễ phải đuổi). Mô hình: thời gian trung bình mỗi giao dịch MDR = 8 phút (đúng chuẩn) + e × 15 phút (xử lý lại bằng tay). Các dòng khác của A10 giữ nguyên 9,5 giờ (sau công cụ).

| Tỉ lệ lỗi e | Thời gian TB/giao dịch | A10 ở 60 giao dịch/tuần | A10 ở 100 giao dịch/tuần |
|---|---|---|---|
| 0% (mọi hồ sơ đúng chuẩn) | 8,0 phút | 17,5 giờ → 55% | 22,8 giờ → 71% |
| 20% | 11,0 phút | 20,5 giờ → 64% | 27,8 giờ → 87% |
| **~37%** | **13,5 phút** | 23,0 giờ → 72% | **32,0 giờ → 100% — ngưỡng quá tải ở 100 giao dịch/tuần** |
| 50% | 15,5 phút | 25,0 giờ → 78% | 35,3 giờ → 110% QUÁ TẢI |
| 100% (mọi hồ sơ đều phải làm lại) | 23,0 phút | 32,5 giờ → 102% QUÁ TẢI | 47,8 giờ → 149% |

**Đọc bảng:** ở khối lượng bình thường (60 giao dịch/tuần), A10 chịu được tới gần 100% lỗi mới quá tải — vì đã có đệm lớn sau công cụ. Nhưng ở khối lượng cao (100 giao dịch/tuần), chỉ cần **~37% hồ sơ lỗi là A10 lại quá tải**. Ngưỡng 37% này là con số cần ghi vào dashboard theo dõi chất lượng dữ liệu EPC: nếu tỉ lệ hồ sơ phải xử lý lại vượt 30% trong 2 tuần liên tiếp thì A6 phải leo thang với nhà thầu đó (đào tạo lại, cảnh báo, xử lý không tuân thủ theo NSRP-0230) **trước khi** A10 chạm trần.
**Tác động lan sang A6:** dữ liệu EPC kém cũng làm tăng giờ audit và xác minh khắc phục của A6. Ước tính (ASSUMPTION): nếu tỉ lệ lỗi 50% thì dòng "Audit và đánh giá nhà thầu" của A6 trở lại 6 giờ (mất 1 giờ tiết kiệm) và dòng "Quản lý dữ liệu NCR/CAPA" trở lại 3 giờ (mất 1 giờ) → A6 lên **24 giờ → 75%** (vẫn an toàn, nhưng mất 40% lợi ích của công cụ đối với A6). A9 chịu tác động tương tự ở khâu kiểm chứng chứng chỉ: nếu EPC nhập sai hồ sơ đào tạo, dòng "Kiểm chứng năng lực/chứng chỉ" trở lại 5 giờ → A9 lên **23 giờ → 72%**.

### 7.2. Nhạy với tỉ lệ nhà thầu dùng portal (adoption) — V1.1 SỬA NGƯỠNG 21% → ~50–52%

Giả định: chỉ một tỉ lệ p nhà thầu nộp hồ sơ qua portal; phần còn lại nộp theo cách cũ (giấy/email) và A10 xử lý bằng tay như trước (15 phút/giao dịch). Tổng tiết kiệm ròng của Ban 12 người (45,75 giờ) tỉ lệ gần đúng với p; chi phí quản trị nền tảng (+1 giờ A10) thì **không** giảm theo p — phải trả đủ dù ít người dùng (chuẩn hóa ở §1.3: chi phí cố định). (Tính cả SEC, tiết kiệm ròng ở p = 100% là 49,25 giờ.)

| Tỉ lệ dùng portal p | Tiết kiệm ròng Ban 12 người | Tiết kiệm ròng gồm SEC | Tổng giờ Ban 12 người sau công cụ | A10 ở 60 giao dịch/tuần | A10 ở 100 giao dịch/tuần |
|---|---|---|---|---|---|
| 100% (mọi nhà thầu dùng portal) | 45,75 giờ | 49,25 giờ | 275,75 giờ (71,8%) | 17,5 giờ → 55% | 22,8 giờ → 71% |
| 50% | ~22,4 giờ | ~24,1 giờ | ~299,1 giờ (77,9%) | 24,75 giờ → 77% | **32,4 giờ → 101% — VƯỢT TRẦN (0,4 giờ)** |
| 25% | ~10,7 giờ | ~11,6 giờ | ~310,8 giờ (80,9%) | 28,4 giờ → 89% | ~37,2 giờ → 116% QUÁ TẢI |
| 0% (không ai dùng portal) | **−1 giờ (chỉ còn chi phí quản trị nền tảng)** | −1 giờ | 322,5 giờ (84,0%) | 32 giờ → 100% | 42 giờ → 131% |

Cách tính A10 ở 100 giao dịch/tuần, p = 50% (V1.1, Biến thể B — chi phí quản trị cố định): MDR = 50 giao dịch × 8 phút + 50 giao dịch × 15 phút = 19,17 giờ; các dòng khác = (14 − 7,5 × 0,5) + 3 = 13,25 giờ (10,25 giờ các dòng ngoài MDR không gồm quản trị nền tảng + 3 giờ quản trị nền tảng cố định); tổng **32,42 giờ → 101% — vẫn quá tải**. (Bản V1.0 tính các dòng khác = 12,75 giờ và tổng 31,92 giờ → ~100%: sai vì tính chi phí quản trị tỉ lệ theo adoption ở dòng này nhưng cố định ở dòng p = 0%.)

**Ngưỡng adoption để A10 chịu được 100 giao dịch/tuần — chứng minh từng bước (V1.1 thay thế phép tính cũ):**

Điều kiện: tổng giờ A10 ở 100 giao dịch/tuần ≤ 32 giờ (năng lực kế hoạch).

- **Bước 1 — thời gian xử lý MDR theo p.** Một giao dịch qua portal đúng chuẩn mất 8 phút; một giao dịch ngoài portal mất 15 phút. Thời gian MDR trung bình mỗi giao dịch = 8p + 15(1 − p) = 15 − 7p (phút). Ở 100 giao dịch/tuần: MDR(p) = 100 × (15 − 7p) / 60 = **25 − 11,67p (giờ)**.
- **Bước 2 — các dòng khác của A10 theo p.** Trước công cụ, các dòng ngoài MDR là 16 giờ, gồm 14 giờ dòng nghiệp vụ (kiểm soát phiên bản 3 + dashboard 4 + NCR/CAPA 3 + báo cáo tháng 2 + bàn giao 2) và 2 giờ quản trị nền tảng. Sau công cụ (p = 100%), 14 giờ dòng nghiệp vụ còn 6,5 giờ (tiết kiệm 7,5 giờ) và quản trị nền tảng lên 3 giờ. Theo adoption: dòng nghiệp vụ(p) = 14 − 7,5p; quản trị nền tảng = **3 giờ cố định** (§1.3 — phát sinh đủ từ lúc go-live, không tỉ lệ theo p). Vậy các dòng khác(p) = **17 − 7,5p (giờ)**.
- **Bước 3 — tổng và giải ngưỡng (Biến thể B — số chuẩn).** Tổng(p) = MDR(p) + các dòng khác(p) = (25 − 11,67p) + (17 − 7,5p) = **42 − 19,17p**. Điều kiện ≤ 32 giờ: 19,17p ≥ 10 → **p ≥ 0,522 → ~52%**.
- **Bước 4 — Biến thể A (biên dưới, nếu tính chi phí quản trị tỉ lệ theo adoption).** Các dòng khác(p) = 16 − 6,5p; tổng(p) = 41 − 18,17p ≤ 32 → p ≥ 9/18,17 = 0,495 → **~50%**.
- **Bước 5 — kết luận.** Ngưỡng adoption để A10 chịu được 100 giao dịch/tuần là **~50–52%**: lấy **~52%** làm số chuẩn (Biến thể B — chi phí quản trị cố định, phù hợp §1.3) và **~50%** làm biên dưới (Biến thể A). Kiểm chứng bằng bảng trên: ở p = 50%, A10 ở 100 giao dịch/tuần = 32,4 giờ → 101% (vẫn vượt trần); ở p = 100% = 22,8 giờ → 71%.

**Vì sao phép tính cũ (~21%) sai — ghi rõ để không lặp lại:** phép tính cũ đặt điều kiện "thời gian trung bình mỗi giao dịch ≤ 13,5 phút", suy ra từ 32 − 9,5 = 22,5 giờ cho MDR — tức ngầm giữ các dòng khác của A10 cố định ở **9,5 giờ**. Nhưng 9,5 giờ là giá trị các dòng khác **chỉ đạt được ở p = 100%** (dashboard tự động, NCR tự nhắc, kiểm soát phiên bản tự động đều đòi hỏi dữ liệu qua portal). Ở p thấp, các dòng khác đó chưa được giảm tương ứng. Kiểm chứng bằng số ở p = 21%: MDR = 100 × 13,53/60 = 22,55 giờ; các dòng khác = 17 − 7,5 × 0,21 = 15,43 giờ; tổng = **37,98 giờ → 118,7% — vẫn quá tải nặng**. Vậy 21% không phải là ngưỡng; con số đúng là ~50–52%.

**Ngưỡng mà dưới đó công cụ không còn giảm tải ròng:** tiết kiệm ròng Ban 12 người = 46,75p − 1 (giờ); bằng 0 tại **p ≈ 2,1%**. Gồm SEC: 50,25p − 1 = 0 tại p ≈ 2,0%. Con số ~6% của bản V1.0 dùng khoảng chi phí cố định chưa chuẩn hóa (~1–3 giờ/tuần); V1.1 chuẩn hóa chi phí cố định đúng 1 giờ (§1.3) nên hòa vốn là **~2%**. **Ngưỡng có ý nghĩa vận hành không phải là hòa vốn tổng thể mà là ngưỡng A10 ở khối lượng cao (~52%)** — dưới ~52% thì ở tuần cao điểm A10 vẫn quá tải dù đã có công cụ. **Và theo OWNER DECISION V1.1 (d): không dùng ngưỡng hòa vốn workload làm mục tiêu chất lượng** — hòa vốn ~2% chỉ là một con số mô tả, không phải mục tiêu để phấn đấu; mục tiêu chất lượng là mục tiêu demo ở §7.4 (p ≥ 90%, hồ sơ đạt ngay lần đầu ≥ 90%).

**Hệ quả thiết kế:** dùng portal phải là **điều khoản hợp đồng bắt buộc** (nộp qua portal mới được tính là đã nộp — khóa cứng như module M3 Readiness), không phải lựa chọn tự nguyện của nhà thầu. Nếu để tự nguyện thì không có gì bảo đảm p đạt **~52%** vào đúng tuần cao điểm.
**Lưu ý:** bảng này giả định tiết kiệm tỉ lệ tuyến tính với p — đó là **ASSUMPTION đơn giản hóa**. Thực tế, 50% adoption có thể tệ hơn tuyến tính (A10 phải vận hành song song hai quy trình giấy + số, tốn thêm giờ chuyển đổi), hoặc tốt hơn (50% nhà thầu lớn nhất chiếm 80% giao dịch). Phải đo thật sau 3 tháng.

### 7.3. Nhạy với các giả định khác

| Giả định thay đổi | Tác động |
|---|---|
| Mục tiêu 8 phút/giao dịch không đạt; thực tế 12 phút/giao dịch | A10 sau công cụ: MDR 60×0,2 = 12 giờ → tổng 21,5 giờ (67%) ở 60 giao dịch/tuần; ở 100 giao dịch/tuần: 20 + 9,5 = 29,5 giờ (92%) — vẫn an toàn nhưng mất gần hết đệm. **Đây là lý do v4-review ghi 8 phút là MỤC TIÊU, không phải số đo.** |
| Quân số thật 3.500 thay vì 3.000 (GIẢ ĐỊNH) | Tải kiểm chứng hiện trường tăng theo (45 lượt/tuần có thể lên ~52 lượt → 65 giờ chỉ riêng kiểm chứng rủi ro cao) — nhóm hiện trường vượt 100% ngay cả sau công cụ. Bảng này không tự điều chỉnh; phải tính lại khi có biểu đồ huy động EPC. |
| Chỉ 30 nhà thầu thay vì 45 (GIẢ ĐỊNH) | Khối lượng giao dịch MDR và hồ sơ đào tạo giảm theo — A10/A9 còn nhẹ hơn bảng sau công cụ. Hướng có lợi, không đáng lo. |
| Công trường làm 7 ngày/tuần thay vì 6 ngày + trực luân phiên | Năng lực kế hoạch 32 giờ/tuần không còn đúng — phải tính lại toàn bộ baseline trước khi tính lại sau công cụ. Ngoài phạm vi tài liệu này. |

### 7.4. Mô hình kết hợp 4 biến cho tải A10 (mới V1.1) — số giao dịch × adoption × tỉ lệ lỗi × thời gian xử lý lại

§7.1 (chỉ đổi e) và §7.2 (chỉ đổi p) là hai lát cắt một biến của cùng một thực tế: tải A10 phụ thuộc đồng thời vào **bốn biến**. Mô hình kết hợp dưới đây gộp cả bốn về một công thức duy nhất, để dashboard tính trước được tuần nào A10 sẽ quá tải thay vì chờ chạm trần mới biết.

**Định nghĩa biến (đo được hằng tuần trên dashboard — không phải giả định mới):**

| Biến | Ý nghĩa | Giá trị tham chiếu |
|---|---|---|
| N | Số giao dịch MDR/tuần (khối lượng hồ sơ) | 60 (bình thường), 100 (cao điểm) |
| p | Tỉ lệ giao dịch nộp qua portal đúng chuẩn (adoption) — phần còn lại (1 − p) nộp giấy/email | 0–1 |
| e | Tỉ lệ lỗi trong số giao dịch qua portal — tỉ lệ hồ sơ phải xử lý lại bằng tay (thiếu trường, sai mẫu, sai phiên bản, nộp trễ phải đuổi) | 0–1 |
| t_r | Thời gian xử lý lại trung bình mỗi giao dịch lỗi (phút) | 15 phút (ASSUMPTION — lấy từ §7.1; phải đo lại sau 3 tháng) |

**Công thức (V1.1, Biến thể B — chi phí quản trị nền tảng cố định, §1.3):**

```
T_A10(N, p, e, t_r) = N × [p × (8 + e × t_r) + (1 − p) × 15] / 60  +  (17 − 7,5p)    [giờ/tuần]
```

- Số hạng đầu là giờ xử lý MDR: một giao dịch qua portal đúng chuẩn mất 8 phút, cộng thêm e × t_r phút xử lý lại kỳ vọng; một giao dịch ngoài portal mất 15 phút (đã bao hàm xử lý tay — không cộng thêm e cho nhóm này vì lỗi của hồ sơ giấy đã nằm trong 15 phút baseline, xem hạn chế dưới đây).
- Số hạng sau (17 − 7,5p) là các dòng khác của A10 (§7.2 Bước 2): 14 giờ dòng nghiệp vụ giảm 7,5p theo adoption, cộng 3 giờ quản trị nền tảng cố định.
- Tỉ lệ tải = T_A10 / 32. T_A10 > 32 giờ ⇔ A10 quá tải.

**Kiểm chứng tính nhất quán (mô hình phải tái tạo đúng các kết quả đã có):** N = 60, p = 1, e = 0 → 17,5 giờ (khớp §4.6); N = 100, p = 1, e = 0 → 22,8 giờ (khớp §5.1); N = 100, p = 1, e = 37% → 32,1 giờ (khớp ngưỡng lỗi ~37% ở §7.1); N = 100, p = 52%, e = 0 → 32,0 giờ (khớp ngưỡng adoption ~52% ở §7.2). Mô hình gộp đúng cả bốn mốc đã tính riêng — không có hằng số hiệu chỉnh thêm.

**Bảng minh họa (t_r = 15 phút; giờ/tuần A10 và % tải; in đậm = quá tải >32 giờ):**

| N (giao dịch/tuần) | p | e = 0% | e = 20% | e = 37% | e = 50% |
|---|---|---|---|---|---|
| 60 | 25% | 28,4 (89%) | 29,1 (91%) | 29,8 (93%) | 30,2 (95%) |
| 60 | 50% | 24,8 (77%) | 26,2 (82%) | 27,5 (86%) | 28,5 (89%) |
| 60 | 75% | 21,1 (66%) | 23,4 (73%) | 25,3 (79%) | 26,8 (84%) |
| 60 | 100% | 17,5 (55%) | 20,5 (64%) | 23,1 (72%) | 25,0 (78%) |
| 80 | 25% | **32,8 (102%)** | **33,8 (106%)** | **34,6 (108%)** | **35,3 (110%)** |
| 80 | 50% | 28,6 (89%) | 30,6 (96%) | **32,3 (101%)** | **33,6 (105%)** |
| 80 | 75% | 24,4 (76%) | 27,4 (86%) | 29,9 (94%) | 31,9 (100%) |
| 80 | 100% | 20,2 (63%) | 24,2 (76%) | 27,6 (86%) | 30,2 (94%) |
| 100 | 25% | **37,2 (116%)** | **38,5 (120%)** | **39,5 (124%)** | **40,3 (126%)** |
| 100 | 50% | **32,4 (101%)** | **34,9 (109%)** | **37,0 (116%)** | **38,7 (121%)** |
| 100 | 75% | 27,6 (86%) | 31,4 (98%) | **34,6 (108%)** | **37,0 (116%)** |
| 100 | 100% | 22,8 (71%) | 27,8 (87%) | **32,1 (100%)** | **35,3 (110%)** |

**Ba kết luận đọc từ mô hình (V1.1):**
1. **Tỉ lệ lỗi e là biến quyết định ở khối lượng cao, không phải adoption.** Ở N = 100, p = 100%: e tăng từ 0% lên 50% cộng thêm 12,5 giờ (22,8 → 35,3); trong khi p tăng từ 50% lên 100% (ở e = 0%) chỉ trừ 9,6 giờ (32,4 → 22,8). Và ở e = 37%, **không có mức adoption nào** cứu được A10 ở 100 giao dịch/tuần (ngay cả p = 100% vẫn 32,1 giờ). Nói "chỉ cần ép adoption lên 52%" mà không kiểm soát tỉ lệ lỗi là sai.
2. **Ngưỡng adoption ~52% (§7.2) chỉ đúng khi e ≈ 0%.** Với e = 20%, ngưỡng p ở N = 100 lên **~71%** (giải T_A10(100, p, 0,20, 15) = 32 → p ≈ 0,706); với e = 37% thì không có nghiệm. Dashboard phải theo dõi **cặp (p, e)**, không theo dõi p một mình.
3. **Ở khối lượng bình thường (N = 60), A10 an toàn trong toàn bộ bảng** — ngay cả p = 25%, e = 50% vẫn 30,2 giờ (95%). Rủi ro quá tải của A10 chỉ xuất hiện khi N cao **và** (p thấp **hoặc** e cao). Đây là lý do ngưỡng kích hoạt v4-review §10.2 (hồ sơ >100 giao dịch/tuần trong 2 tuần liên tiếp) vẫn là lớp bảo vệ đúng — nhưng phải bổ sung thêm trigger theo e (xem §9.2 mục 8: tỉ lệ hồ sơ lỗi >30% trong 2 tuần liên tiếp).

**Mục tiêu demo theo OWNER DECISION V1.1 (d) — trạng thái DEMO PARAMETER (mục tiêu đề xuất, chưa phải cam kết hợp đồng):** tối thiểu **90% giao dịch qua portal (p ≥ 90%)** và tối thiểu **90% hồ sơ đạt ngay lần đầu (e ≤ 10%)**. Mô hình dự báo tại mục tiêu demo này: N = 100 → T_A10(100; 0,90; 0,10; 15) = **27,0 giờ → 84%** (an toàn, còn đệm 5 giờ); N = 60 → **20,3 giờ → 63%**. Lưu ý quan hệ giữa mục tiêu demo và ngưỡng sống còn ~52%: **~52% là sàn (dưới sàn thì vỡ ở tuần cao điểm), 90%/90% là mục tiêu demo (đích để vận hành tốt)** — không được trình bày ~52% như mục tiêu để phấn đấu, và không được trình bày 90%/90% như cam kết hợp đồng với EPC (quyết định (d) nói rõ đây là mục tiêu đề xuất).

**Trigger cảnh báo dự báo theo OWNER DECISION V1.1 Q14:** dashboard cảnh báo khi **workload dự kiến vượt 85–90% năng lực kế hoạch** — với A10 là T_A10 dự báo > **27,2–28,8 giờ/tuần** — và kích hoạt hỗ trợ khi dự báo vượt năng lực, hồ sơ tồn đọng ảnh hưởng mốc quan trọng, hoặc chất lượng dữ liệu giảm đáng kể. Nguồn hỗ trợ ưu tiên: **DCC BQLDA**; A9 chỉ hỗ trợ công việc phù hợp khi năng lực và workload cho phép; hệ thống tự động phân loại hồ sơ, kiểm tra lỗi, nhắc hạn và **trả hồ sơ sai về EPC** (không chuyển việc nhập liệu của EPC sang A10 — quyết định (d)). **Không đợi đủ ba tháng mới bắt đầu xử lý quá tải** — ba tháng là mốc đánh giá lại hiệu quả và định mức thời gian (Q14); đồng thời chuẩn bị phương án thuê ngoài xử lý dữ liệu nếu quá tải kéo dài (xem §6.2).

**Hạn chế của mô hình (ghi rõ, không giấu):** (a) các dòng khác của A10 chỉ phụ thuộc p, không phụ thuộc e — tức mô hình **lạc quan** khi e cao (dữ liệu lỗi nhiều cũng làm chậm dashboard, NCR, báo cáo — chưa mô hình hóa); (b) tiết kiệm tỉ lệ tuyến tính với p (cùng ASSUMPTION đơn giản hóa như §7.2); (c) t_r = 15 phút là hằng số — thực tế lỗi thiếu trường (5 phút) khác lỗi sai phiên bản (30 phút); (d) giao dịch ngoài portal được tính 15 phút cố định, đã bao hàm xử lý tay — nếu hồ sơ giấy cũng có tỉ lệ lỗi riêng thì số hạng (1 − p) × 15 cần cộng thêm. Cả bốn hạn chế đều phải đo lại sau 3 tháng vận hành; mô hình này là công cụ dự báo sớm, không phải số đo.

---

## 8. Bảng tổng hợp cuối — trước/sau theo từng vị trí (GĐ2 cao điểm)

Năng lực kế hoạch: 32 giờ/tuần/người (nhóm hiện trường 96 giờ/tuần). Mọi con số sau công cụ là **ASSUMPTION** theo §4.

| Vị trí | Trước (giờ/tuần) | Trước (%) | Sau (giờ/tuần) | Sau (%) | Tiết kiệm (giờ) | Kết luận sau công cụ |
|---|---|---|---|---|---|---|
| A1 Trưởng ban | 15,25 | 48% | 14,5 | 45% | 0,75 | Không quá tải |
| A2 Phó ban (V4A) | 28,5 | 89% | 26,25 | 82% | 2,25 | Cao, chấp nhận được |
| A4 Control of Work | 29,5 | 92% | 24,25 | 76% | 5,25 | Đã rời vùng sát trần |
| A6 System & Assurance Lead | 27 (24 cộng dòng liệt kê — X6) | 84% (75%) | 22 (19 đối chiếu) | 69% (59%) | 5 | Đã an toàn (nhạy với dữ liệu EPC kém) |
| A9 Đào tạo & Năng lực | 28 | 88% | 21 | 66% | 7 | Đã an toàn (với điều kiện dữ liệu EPC) |
| A10 Hồ sơ & Dữ liệu | 31 | 97% | 17,5 | 55% | 13,5 | Giảm nhiều nhất; an toàn nếu EPC nhập tốt |
| B1/B2/B3 hiện trường (nhóm) | 95,25 | 99% | 90,25 | 94% | 5 | **Vẫn sát trần — không còn đệm** |
| A3 An toàn quy trình (GĐ2) | 22 | 69% | 20 | 63% | 2 | Không quá tải (GĐ2) |
| A7 Môi trường | 21 | 66% | 18 | 56% | 3 | Không quá tải |
| A8 SKNN & Ứng cứu | 24 | 75% | 22 | 69% | 2 | Không quá tải |
| SEC Security Coordinator | 29 | 91% | 25,5 | 80% | 3,5 | Đã rời vùng sát trần |
| **Tổng Ban 12 người** | **321,5** | **84%** | **275,75** | **72%** | **45,75 (14,2%)** | **—** |
| **Tổng cả SEC** | **350,5** | **—** | **301,25** | **—** | **49,25 (14,1%)** | **—** |

Stress test sau công cụ (tóm tắt): A10 ở 100 giao dịch/tuần 128% → **71%** · Nhóm hiện trường 1 nghỉ 148,8% → **141,0%**; 1 nghỉ + 1 sự cố 297,7% → **282,0%** · A3 GĐ3 PSSR 106% → **~98%**.

**Kiểm toán số học của bảng tổng hợp:** tổng tiết kiệm Ban 45,75 giờ = 0,75 (A1) + 2,25 (A2) + 5,25 (A4) + 5 (A6) + 7 (A9) + 13,5 (A10) + 5 (nhóm hiện trường) + 2 (A3) + 3 (A7) + 2 (A8). Tổng tiết kiệm gộp trước khi trừ chi phí quản trị nền tảng là 50,25 giờ; trừ 1 giờ tăng thêm cho A10 quản trị nền tảng = 49,25 giờ (gồm SEC). Tỉ lệ tiết kiệm 14,2% tính trên tổng giờ Ban trước công cụ (45,75 ÷ 321,5).

---

## 9. Danh sách giả định quan trọng nhất + điểm cần anh quyết

### 9.1. Giả định quan trọng nhất (xếp theo mức độ ảnh hưởng tới kết luận)

| # | Giả định | Phân loại | Nếu sai thì sao |
|---|---|---|---|
| G1 | Quy mô **GIẢ ĐỊNH: 45 nhà thầu, 3.000 lao động, 5 khu vực, 12 nhân sự** | ASSUMPTION | Toàn bộ tải kiểm chứng hiện trường và đào tạo tính lại; nếu quân số thật 3.500 thì nhóm hiện trường vượt 100% ngay cả sau công cụ (§7.3). |
| G2 | Mọi tần suất × thời lượng baseline là ASSUMPTION từ v4-review, **chưa có dữ liệu thi công thực tế** | ASSUMPTION | Phải đo lại sau 3 tháng vận hành; bảng sau công cụ chỉ đúng tới mức baseline đúng. |
| G3 | Mục tiêu **8 phút/giao dịch MDR** (v4-review §2.6) | MỤC TIÊU, chưa đo | Nếu thực tế 12 phút thì A10 ở 100 giao dịch/tuần lên 92% thay vì 71% (§7.3). |
| G4 | EPC nhập dữ liệu **đúng, đủ, đúng hạn** qua portal | ASSUMPTION | Nếu tỉ lệ lỗi ~37% thì A10 ở 100 giao dịch/tuần lại quá tải (§7.1). Đây là giả định mong manh nhất. |
| G5 | Tỉ lệ nhà thầu dùng portal đủ cao (**≥ ~50–52% giao dịch qua portal đúng chuẩn ở tuần cao điểm** — V1.1 sửa từ ≥21% của bản V1.0; chứng minh từng bước ở §7.2) | ASSUMPTION | Dưới ngưỡng này, A10 vẫn quá tải ở tuần cao điểm dù đã có công cụ (§7.2). Lưu ý ngưỡng ~52% chỉ đúng khi tỉ lệ lỗi e ≈ 0% — với e = 20% thì ngưỡng lên ~71% (§7.4). |
| G6 | Mức giảm từ chatbot AI (cơ chế g) là **ƯỚC TÍNH, chưa đo**; đã tính gộp với (f), tối đa 0,5 giờ/tuần/vai trò | ƯỚC TÍNH | Nếu chatbot không giúp tra cứu nhanh hơn thật thì mỗi vai trò liên quan mất tối đa 0,5 giờ tiết kiệm — không đổi kết luận tổng thể. |
| G7 | Nhu cầu kiểm chứng hiện trường 45 lượt/tuần × 1,25 giờ; 60 giao dịch MDR/tuần | ASSUMPTION (v4-review §9) | Phải đo lại khi có kế hoạch thi công chi tiết và kế hoạch huy động EPC. |
| G8 | Công trường 6 ngày/tuần, bao phủ bằng lịch trực luân phiên; năng lực kế hoạch 32 giờ/tuần | ASSUMPTION | Nếu làm 7 ngày/tuần thì tính lại toàn bộ baseline. |
| G9 | Hệ thống kiểm soát ra vào nối được với portal (để SEC tiết kiệm 1,5 giờ) | TO BE CONFIRMED | Chưa có quyết định kiến trúc dữ liệu (nghiên cứu §6.5 Q4); nếu không nối được thì SEC chỉ tiết kiệm 2 giờ, còn 27 giờ (84%). |
| G10 | Tổng baseline A6 = 27 giờ theo v4-review, dù cộng các dòng liệt kê chỉ được 24 giờ (chênh 3 giờ chưa giải thích được) — **V1.1 trình bày cả hai số 24/27 giờ theo OWNER DECISION V1.1 — X6: 3 giờ chênh thể hiện riêng dưới dạng dự phòng/giờ chưa phân bổ; 27 giờ là baseline bảo thủ dùng để stress test, không phải tổng giờ đã xác minh; không tạo đầu việc giả** | TO BE CONFIRMED | 3 giờ chênh được mang nguyên sang bảng sau công cụ, không giảm; nếu v4-review sửa tổng A6 thành 24 giờ thì A6 sau công cụ còn 19 giờ (59%). Cả hai số luôn trình bày song song (§2.2, §4.4, §8). |

### 9.2. Điểm cần anh quyết (vì vượt thẩm quyền thiết kế hoặc vượt trần 12 người / tốn ngân sách)

1. **Có chấp nhận bảng sau công cụ này làm cơ sở thiết kế không, với toàn bộ giả định G1–G10?** Đặc biệt là G3 (8 phút/giao dịch — mục tiêu chưa đo) và G4 (EPC nhập dữ liệu tốt — giả định mong manh nhất). Nếu anh chưa chấp nhận G4 thì phải quyết biện pháp bảo đảm chất lượng đầu vào (điều khoản hợp đồng + chế tài, §6.2) **trước khi** dùng bảng này để hứa hẹn hiệu quả.
2. **Dùng portal có phải là điều khoản hợp đồng bắt buộc không?** (Hồ sơ chỉ được tính là đã nộp khi nộp qua portal.) Nếu để tự nguyện thì không bảo đảm được ngưỡng **~50–52%** ở §7.2 (V1.1 sửa từ 21%) — và toàn bộ lợi ích của công cụ đối với A10 trở thành may rủi. Lưu ý thêm từ §7.4: ngưỡng ~52% chỉ đúng khi tỉ lệ lỗi e ≈ 0%; với e = 20% thì ngưỡng lên ~71% — nên điều khoản hợp đồng phải bao gồm cả chất lượng dữ liệu, không chỉ việc dùng portal.
3. **Khung tư vấn giám sát dự phòng ký với ai, giá kích hoạt thực tế là bao nhiêu?** (300 triệu trong v4-review là ASSUMPTION.) Đây là biện pháp duy nhất cho quá tải hiện trường — công cụ không thay thế được. Không có khung này thì stress test §5.2 không có lời giải. Thiết kế cơ chế đầy đủ (điều kiện kích hoạt T1–T5, quy trình, giới hạn) xem **§6.3 (V1.1)**; đơn giá kích hoạt thực tế và nhà tư vấn ký khung là **PENDING PROJECT APPROVAL — OWNER DECISION V1.1 không đặt giá này; ngân sách khung 300 triệu CHƯA được phê duyệt (mục (c))**.
4. **Tư vấn PSSR GĐ3 (120 triệu) thuê từ khi nào?** Đề xuất: vào trước đợt PSSR đầu tiên 2 tuần. A3 GĐ3 sau công cụ vẫn 98% nên khoản này không cắt được.
5. **Ngưỡng bổ sung người cho A10 (vượt trần 12 người):** nếu sau 3 tháng vận hành mà A10 vẫn >100% liên tục thì bổ sung 1 admin hoặc thuê dịch vụ dữ liệu ngoài (v4-review §2.6). Anh có muốn ghi ngưỡng này vào quyết định phê duyệt ngay từ đầu không, hay để tới lúc đó mới quyết?
6. **Đào tạo chéo B1↔B2 (LNG ↔ điện cao thế) từ GĐ1** — điều kiện tiên quyết để backup nội bộ hiện trường vận hành được (v4-review §7.1, §13 câu 7). Anh có muốn đưa vào yêu cầu tuyển dụng không?
7. **Nơi lưu dữ liệu động của công cụ** (nghiên cứu §6.5 Q4) — app hiện là site tĩnh; dữ liệu nhà thầu (danh sách, trạng thái, KPI theo thời gian) lưu ở đâu quyết định SEC có tiết kiệm được 1,5 giờ kiểm soát ra vào hay không (G9) và dashboard có chạy thật hay không. Cần anh chốt vì liên quan chi phí/hạ tầng.
8. **Cơ chế đo lại sau 3 tháng:** anh có đồng ý dùng các ngưỡng v4-review §10.2 (hồ sơ >100 giao dịch/tuần 2 tuần liên tiếp; kiểm chứng >96 giờ/tuần 2 tuần liên tiếp; NCR quá hạn >5 mục; tỉ lệ hồ sơ lỗi >30% 2 tuần liên tiếp — ngưỡng mới đề xuất ở §7.1) làm trigger rà soát lại bảng này không? Nếu số đo thật lệch thì sửa bảng, không sửa số đo.

---

## 10. Đặc tả test case bổ sung cho cơ chế tư vấn giám sát dự phòng (TC-13.x) — V1.1

Đặc tả này chỉ định **mã ca, mô tả và tiêu chí pass**. Worker test viết ca kiểm thử chi tiết (bước, dữ liệu, kết quả kỳ vọng từng bước) vào file `11-test-nghiep-vu-e2e.md` từ đặc tả này — dãy TC-13.x hiện đang trống trong file 11 (ca cuối hiện tại là TC-12.2), không trùng mã. Toàn bộ ca dùng dữ liệu GIẢ ĐỊNH trong `10-mock-data.json` (nhóm hiện trường B1/B2/B3, kế hoạch SIMOPS, ma trận năng lực).

| Mã | Mô tả | Tiêu chí pass |
|---|---|---|
| TC-13.1 | Trigger T1: nhu cầu kiểm chứng hiện trường > 96 giờ/tuần trong 2 tuần liên tiếp → dashboard gắn cờ đỏ + đề xuất call-off tư vấn | Cờ đỏ xuất hiện trong 24 giờ sau khi tuần thứ hai chốt; dự thảo call-off soạn sẵn đúng phạm vi/khu vực/ngày; chưa có quyết định A1 thì chưa tạo được phân công nào cho tư vấn |
| TC-13.2 | Trigger T2: 1 người nghỉ + 1 người xử lý sự cố (điều kiện S2b) → đề xuất kích hoạt ngay, không chờ 2 tuần | Đề xuất kích hoạt xuất hiện trong 4 giờ làm việc kể từ khi sự cố được giao cho B-role; phạm vi đề xuất đúng khu vực của người xử lý sự cố |
| TC-13.3 | Trigger T3: 2 việc trọng yếu cùng giờ ở 2 khu khác nhau → kích hoạt theo ca/ngày cụ thể | Hệ thống phát hiện trùng lịch ≥ 48 giờ trước từ kế hoạch SIMOPS; call-off chỉ bao phủ ca trùng giờ, không bao cả tuần |
| TC-13.4 | Cổng năng lực: tư vấn chưa đào tạo chéo cho phạm vi (VD: chưa đào tạo LNG mà phân công vào Z2) thì không phân công được | Phân công bị chặn + hiển thị lý do (thiếu năng lực nào, theo ma trận năng lực); chỉ cá nhân đã nêu tên trong khung và có năng lực khớp mới chọn được |
| TC-13.5 | Ranh giới quyền: tư vấn không được gỡ Stop Work, đóng NCR Major, phê duyệt/cấp PTW | Cả ba hành động đều bị chặn với loại tác giả "Tư vấn dự phòng"; mỗi lần thử đều ghi `AuditTrailEntry` (ai, khi nào, hành động nào) |
| TC-13.6 | Ghi rõ tác giả: biên bản kiểm chứng của tư vấn mang loại tác giả "Tư vấn dự phòng", phân biệt được với biên bản của B1/B2/B3 | Lọc theo loại tác giả chỉ trả về đúng biên bản của tư vấn; báo cáo tháng tách riêng giờ kiểm chứng của tư vấn khỏi giờ của B1/B2/B3 |
| TC-13.7 | Theo dõi ngân sách khung: giờ call-off cộng dồn vào ngân sách 300 triệu (ASSUMPTION) | Dashboard hiển thị đã dùng/còn lại; cảnh báo khi dùng 80% ngân sách; call-off vượt ngân sách bị chặn cho tới khi A1 quyết bổ sung |
| TC-13.8 | Thoát: điều kiện kích hoạt hết trong 1 tuần đầy đủ → đề xuất thoát; A1 ký thoát thì dừng phân công mới | Đề xuất thoát xuất hiện sau 1 tuần đủ điều kiện; sau khi A1 ký, không tạo được phân công mới cho tư vấn; việc kiểm chứng đang dở có biên bản bàn giao lại cho B-role |

---

## Phụ lục — Kiểm toán số học và đối chiếu nguồn

- **A6 chênh 3 giờ (V1.1 — X6):** v4-review §2.4 liệt kê các dòng cộng lại được 24 giờ nhưng ghi tổng 27 giờ. Tài liệu này giữ tổng 27 giờ làm baseline và mang nguyên 3 giờ chênh sang sau công cụ (không giảm). Theo OWNER DECISION V1.1 — X6: 24 giờ là tổng các đầu việc đã liệt kê; 3 giờ chênh thể hiện riêng dưới dạng dự phòng/giờ chưa phân bổ; 27 giờ là baseline bảo thủ dùng để stress test, không phải tổng giờ đã được xác minh; không tạo đầu việc giả để làm khớp số học. Mọi bảng trình bày cả hai số (24 giờ cộng các dòng liệt kê / 27 giờ tổng v4-review); 3 giờ chênh vẫn chưa giải trình. Nếu v4-review đính chính tổng A6 thì §4.4 và §8 phải tính lại.
- **Nhóm hiện trường hai cách tính:** Cách 1 (nhóm): trước 95,25 → sau 90,25 giờ (99,2% → 94,0%). Cách 2 (từng người): trước 32,5 → sau 30,83 giờ/người (102% → 96%). Cùng kết luận.
- **Tổng giờ Ban:** trước 321,5 giờ (15,25+28,5+29,5+27+28+31+95,25+22+21+24); sau 275,75 giờ (14,5+26,25+24,25+22+21+17,5+90,25+20+18+22). Cả hai tổng đã kiểm tra bằng script. (Đối chiếu theo X6 với A6 = 24 giờ: tổng trước 318,5 giờ, sau 272,75 giờ; tiết kiệm không đổi 45,75 giờ.)
- **Nguồn số liệu gốc:** mọi con số "trước công cụ" đều lấy nguyên từ v4-review §2/§7.2; mọi mốc thời gian EPC (HSSE Plan 30 ngày sau trao thầu, SWMS ≥7 ngày trước làm việc, thông báo sự cố 4h/5 ngày/20 ngày/60 ngày) đều lấy từ nghiên cứu §6.3 (nguồn NSRP-0250 §8.7/§8.3, NSRP-0120 §6 — VERIFIED). Mọi con số "sau công cụ" đều là ASSUMPTION của tài liệu này, tính theo công thức Tần suất × Thời lượng ghi trong từng bảng §4.
- **Không có số liệu mới nào được bịa thêm** ngoài các mức giảm giả định đã ghi rõ ASSUMPTION/ƯỚC TÍNH trong từng dòng §4 và các mô hình độ nhạy §7 (công thức tính đã ghi kèm để anh kiểm tra lại được).

---

*Hết tài liệu. Chỉ viết tài liệu thiết kế/phân tích — không viết code app, không sửa site, không đẩy git.*
