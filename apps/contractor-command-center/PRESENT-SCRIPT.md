# PRESENT-SCRIPT — Kịch bản trình diễn phỏng vấn (5–7 phút)

Trích đúng từ `js/present.js` (lời thuyết trình + câu hỏi phản biện/gợi ý trả lời
nguyên văn trong app). Vai trình diễn: A1 — Trưởng ban HSSE phía chủ đầu tư.
Created by Nguyễn Bá Thắng.

## Trước buổi phỏng vấn — khôi phục trạng thái demo chuẩn

1. Mở demo (mở `index.html` hoặc chạy `python3 -m http.server 8000` rồi mở
   `http://localhost:8000/`).
2. Bấm **Reset Demo** ở thanh trên cùng → xác nhận. Dữ liệu về gốc giả lập
   (SW-014 Đang dừng, CC-07/CC-10 Mất hiệu lực, EPC-02 kỳ 62,5 hạng C), xóa mọi
   thay đổi của phiên luyện tập trước (localStorage `ccc-demo-v1`).
3. Kiểm tra vai trò mô phỏng ở thanh trên cùng = **A1 — Trưởng ban HSSE**,
   ngôn ngữ **VI**.
4. Trong lúc diễn, nếu lỡ tay làm lệch dữ liệu: **↺ Diễn lại từ đầu (xóa thay
   đổi, về bước 1)** hoặc **Khôi phục dữ liệu gốc (giữ bước)** ở góc trên overlay.

## Mở Present Mode & phím tắt

- Mở: nút **▶ Bắt đầu trình diễn** ở thanh trên cùng (hoặc route `#/present`).
  Overlay toàn màn hình, thanh tiến độ 7 bước — bấm chấm số để nhảy bước.
- **→** bước sau · **←** bước trước · **Esc** tạm dừng (về dashboard, vào lại
  đúng bước đang diễn — không mất bước/nhật ký). Nút **⏸ Tạm dừng trình diễn**
  cũng vậy; **✕ Kết thúc trình diễn** mới kết thúc hẳn và về bước 1 lần sau.
- **Q&A trên màn hình chiếu:** mặc định ẨN. Chỉ bấm **Hiện câu hỏi phản biện**
  khi luyện tập một mình hoặc khi hội đồng muốn xem; bấm **Ẩn câu hỏi phản
  biện** trước khi chiếu tiếp. Đừng để gợi ý trả lời hiện trên màn hình chiếu
  trong lúc đang trả lời.
- **Lưu ý số liệu:** mọi con số (45 pháp nhân / 46 hợp đồng / 3.000 lao động /
  TRIR / điểm scorecard…) là **GIẢ ĐỊNH để minh họa hệ điều hành sẽ dựng**,
  không phải thành tích thật tại LNG Nghi Sơn — nói rõ ngay ở bước 1 nếu bị hỏi,
  và nhãn “DEMO — DỮ LIỆU GIẢ ĐỊNH” luôn hiện trên màn hình.
- Tổng thời lượng mục tiêu: **~5 phút 55 giây** (chưa kể Q&A).


## Bước 1/7 — Tổng quan dự án (~40 giây)

- **Mục tiêu:** Đặt khung: quy mô dự án + 4 con số điều hành mỗi sáng, chỉ ra điểm đỏ chung (điện tạm Z2).
- **Điểm cần nhấn mạnh:** Chỉ số dẫn (PTW quá hạn, CC mất hiệu lực, Stop Work) quan trọng hơn TRIR; mọi số là GIẢ ĐỊNH.
- **Lời thuyết trình (30–45 giây, nguyên văn trong app):** “Dự án LNG Nghi Sơn ở tháng T18: 45 pháp nhân, 46 hợp đồng, 3.000 lao động cao điểm. Tôi điều hành bằng 4 con số mỗi sáng — TRIR, PTW quá hạn, kiểm soát trọng yếu mất hiệu lực và lệnh dừng việc đang mở — và hôm nay cả 4 đều đang đỏ ở một điểm: điện tạm Z2.”
- **Thao tác minh họa:** Chỉ tay lần lượt: thẻ TRIR → thẻ PTW đang mở/quá hạn → thẻ CC mất hiệu lực → thẻ Stop Work → danh sách cảnh báo. Không bấm gì khác; bấm **Bước sau →** (hoặc →).
- **Câu hỏi phản biện + gợi ý trả lời:**
  - **Q: Số liệu này là thật hay giả lập?**
    Gợi ý: Toàn bộ số liệu trong demo là giả định, ghi rõ trên từng màn hình. Tôi không trình bày chúng như thành tích đã đạt tại LNG Nghi Sơn — đây là hệ điều hành tôi sẽ dựng khi nhận việc, minh họa bằng dữ liệu mô phỏng nhất quán.
  - **Q: Vì sao TRIR 0,25 mà vẫn nói kiểm soát đang đỏ?**
    Gợi ý: TRIR là chỉ số kết quả, nhìn về quá khứ và mẫu số lớn nên trễ. Kiểm soát trọng yếu mất hiệu lực và PTW quá hạn là chỉ số dẫn, nhìn về phía trước — đó mới là nơi ngăn sự cố tiếp theo.
  - **Q: Ai chịu trách nhiệm cuối cùng khi nhà thầu vi phạm?**
    Gợi ý: Nhà thầu chịu trách nhiệm thực hiện; Ban HSSE phía chủ đầu tư chịu trách nhiệm kiểm soát, dừng đúng phạm vi và xác minh — không làm thay, nhưng cũng không đứng ngoài khi kiểm soát bắt buộc mất hiệu lực.

## Bước 2/7 — Kiểm soát trước huy động (~40 giây)

- **Mục tiêu:** Chứng minh: ký hợp đồng ≠ được thi công; 8 gate độc lập, G7 là gate đóng hợp đồng.
- **Điểm cần nhấn mạnh:** Lập kế hoạch được ngay; bắt đầu từng gói việc cần G3 đạt + ExecutionAuthorization (+ 7 điều kiện G4); G3 đạt có điều kiện chỉ A1 quyết.
- **Lời thuyết trình (30–45 giây, nguyên văn trong app):** “Không nhà thầu nào được làm việc chỉ vì đã ký hợp đồng. Mỗi hợp đồng đi qua 8 gate G0 đến G7 độc lập — lập kế hoạch thì được làm ngay, nhưng cho phép bắt đầu từng gói việc thì chỉ khi G3 đạt và có ExecutionAuthorization. G7 là gate đóng hợp đồng, không phải nút bấm bắt đầu.”
- **Thao tác minh họa:** Chỉ 3 thẻ trên (368 gate = 359 gắn hợp đồng + 9 G0–G2; tiền kiểm; Execution Authorization) → bảng gate G0–G7 của HĐ-EPC-02-2026, dừng ở G3 “Đạt có điều kiện”. Bấm **Bước sau →**.
- **Câu hỏi phản biện + gợi ý trả lời:**
  - **Q: Gate làm chậm tiến độ thi công thì sao?**
    Gợi ý: Gate không cấm lập kế hoạch — gói việc, SWMS, lịch nhân sự lập ngay từ khi trao thầu. Gate chỉ chặn việc đưa người vào hiện trường khi điều kiện an toàn bắt buộc chưa đủ; đó là chỗ không được đánh đổi lấy tiến độ.
  - **Q: G3 đạt có điều kiện thì ai cho làm?**
    Gợi ý: Chỉ Trưởng ban (A1), bằng văn bản, có điều kiện kèm theo và thời hạn đóng điều kiện. Hệ thống chặn mọi vai trò khác xin ExecutionAuthorization khi G3 chưa đạt thẳng.

## Bước 3/7 — Kiểm soát trong thi công (~45 giây)

- **Mục tiêu:** Cho thấy kiểm soát hằng ngày trong thi công: PTW + SIMOPS + kiểm soát trọng yếu, tính theo thời gian thực.
- **Điểm cần nhấn mạnh:** 85 PTW mở / 8 quá hạn (9,4% > ngưỡng 5%); PTW-1042 đếm theo expiry chứ không theo status; tần suất xác minh theo loại (máy đo khí 7 ngày).
- **Lời thuyết trình (30–45 giây, nguyên văn trong app):** “Trong thi công tôi kiểm soát bằng 3 thứ: giấy phép làm việc, công việc đồng thời SIMOPS và kiểm soát trọng yếu. Hôm nay có 85 PTW đang mở, 8 quá hạn — vượt ngưỡng 5 phần trăm — và 2 kiểm soát trọng yếu mất hiệu lực. Con số này không nằm trong báo cáo tháng; nó nằm trên dashboard của tôi mỗi sáng.”
- **Thao tác minh họa:** Chỉ thẻ PTW → danh sách 8 mã PTW quá hạn → panel SIMOPS (PTW theo khu vực + cặp xung đột) → thẻ tần suất xác minh máy đo khí. Bấm **Bước sau →**.
- **Câu hỏi phản biện + gợi ý trả lời:**
  - **Q: 85 PTW cùng lúc, đội 12 người kiểm soát thế nào?**
    Gợi ý: Không kiểm tra 100% bằng mắt. Hệ thống tính xung đột SIMOPS tự động, đội hiện trường kiểm chứng theo rủi ro và lấy mẫu — kiểm soát trọng yếu và việc nguy hiểm cao trước, việc thường quy theo tần suất.
  - **Q: PTW quá hạn 9,4% — vì sao chưa đóng hết?**
    Gợi ý: Quá hạn ở đây là hết hạn hiệu lực mà việc chưa đóng/bàn giao — hệ thống đếm theo thời gian thực, không theo trạng thái giấy. Việc của tôi là ép đóng hoặc gia hạn đúng quy trình, và con số này là cảnh báo leo thang mỗi sáng cho tới khi dưới ngưỡng 5%.

## Bước 4/7 — Phát hiện kiểm soát mất hiệu lực (~55 giây)

- **Mục tiêu:** Kể câu chuyện phát hiện CC-10 mất hiệu lực bằng kiểm tra lấy mẫu — không chờ sự cố.
- **Điểm cần nhấn mạnh:** Máy đo khí hết hạn hiệu chuẩn 02/12 = không chứng minh được chức năng = Mất hiệu lực; dừng đúng phạm vi hàn cắt Z3; đối chiếu CC-07 (Z2) và CC-03 (suy giảm) trước khi quyết.
- **Lời thuyết trình (30–45 giây, nguyên văn trong app):** “Sáng 10 tháng 12, kiểm tra lấy mẫu phát hiện 1 máy đo khí hết hạn hiệu chuẩn từ 2 tháng 12. Máy không chứng minh được chức năng thì kiểm soát giám sát khí coi như mất hiệu lực — và toàn bộ công việc hàn cắt ở Z3 dừng ngay, không chờ họp.”
- **Thao tác minh họa:** Bấm **▶ Bắt đầu phát hiện (bước 1)** → nói → **▶ Bước phát hiện tiếp theo (2/3)** → nói → **▶ Bước phát hiện tiếp theo (3/3)** → đọc kết luận cuối bước. Muốn diễn lại: **↺ Chạy lại phát hiện**. Bấm **Bước sau →**.
- **Câu hỏi phản biện + gợi ý trả lời:**
  - **Q: Một máy đo khí hết hạn mà dừng cả phạm vi hàn cắt, có quá tay không?**
    Gợi ý: Không. Giám sát khí là kiểm soát bắt buộc cho hàn cắt trong khu vực có nguy cơ khí; khi không chứng minh được nó hoạt động, tiếp tục hàn là làm việc mù. Dừng đúng phạm vi hàn cắt Z3, các việc khác vẫn chạy — đó là dừng có kỷ luật, không phải dừng toàn dự án.
  - **Q: Vì sao 8 ngày mới phát hiện máy hết hạn?**
    Gợi ý: Đó là điểm yếu thật của chu kỳ kiểm chứng hiện tại và là lý do tần suất xác minh theo loại kiểm soát (máy đo khí 7 ngày) kèm cảnh báo hết hạn tự động phải chạy trước khi hết hạn, không phải phát hiện sau.

## Bước 5/7 — Dừng việc — khắc phục — khôi phục (~85 giây)

- **Mục tiêu:** Bước tương tác chính: luật gỡ Stop Work chạy thật — bị chặn đúng chỗ, gỡ đúng 4 bước.
- **Điểm cần nhấn mạnh:** Chỉ A1 hoặc người được ủy quyền văn bản (DEL-001 cho A2 riêng SW-014) mới gỡ; khôi phục CC-07 KHÔNG tự gỡ SW-014; CC-10 vẫn mất hiệu lực; ca đêm không gỡ tạm.
- **Lời thuyết trình (30–45 giây, nguyên văn trong app):** “Dừng việc thì dễ, gỡ dừng mới khó. Luật của tôi: chỉ Trưởng ban hoặc người được Trưởng ban ủy quyền bằng văn bản mới được gỡ, sau khi đủ xác minh, qua đúng 4 bước. Ca đêm không có ngoại lệ gỡ tạm — quy tắc cũ đó đã bị bãi bỏ.”
- **Thao tác minh họa:** Theo đúng thứ tự: (1) chọn người nhận ở “Giao nhiệm vụ khắc phục NCR-118 cho” (mặc định B1) → **Giao nhiệm vụ**; (2) **1 · B1 ca đêm thử gỡ SW-014** → bị chặn; (3) **2 · A1 thử gỡ** khi CC-07 chưa khôi phục → bị chặn; (4) **3 · Khôi phục CC-07** → chỉ rõ SW-014 vẫn Đang dừng; (5) chọn SWMS thật thuộc HĐ-EPC-02-2026 (VD `SWMS-EPC02-118`) + tích **JSA/START đã thực hiện lại** + **Cô lập năng lượng (LOTO) đã xác nhận**; (6) **4 · Chạy 4 bước gỡ Stop Work** (vai A1, hoặc A2 theo DEL-001). Nếu còn giờ: 2 nút đối chứng CC-10 không bằng chứng / GUEST khôi phục — cả hai bị chặn. Bấm **Bước sau →**.
- **Câu hỏi phản biện + gợi ý trả lời:**
  - **Q: Ca đêm việc gấp, Trưởng ban không có mặt thì sao?**
    Gợi ý: Ủy quyền phải có trước, bằng văn bản, cho đúng lệnh dừng và có thời hạn — như DEL-001 cho A2 với SW-014. Không có ủy quyền thì việc chờ tới sáng; đó là cái giá của kỷ luật, và tôi chịu trách nhiệm về cái giá đó trước ban giám đốc.
  - **Q: Khôi phục kiểm soát rồi sao chưa gỡ dừng luôn?**
    Gợi ý: Vì đó là hai quyết định khác nhau: xác minh kỹ thuật và quyết định cho phép làm lại. Gộp hai bước là cách lệnh dừng bị gỡ trong lúc điều kiện khác (SWMS, PTW, lệnh dừng khác cùng khu vực) chưa sẵn sàng.

## Bước 6/7 — Đánh giá bằng Scorecard (~45 giây)

- **Mục tiêu:** Đánh giá nhà thầu bằng 5 đầu ra độc lập, không chấm bằng cảm giác; điểm kỳ giữ dấu vết, điểm hiện tại phản ánh khắc phục.
- **Điểm cần nhấn mạnh:** EPC-02 kỳ 62,5 hạng C (nhóm CC 30% về 0) → sau khôi phục CC-07 ở bước 5, hiện tại 92,5 hạng A; TRIR/LTIR hiển thị riêng, không chấm hạng; Do Not Use không tự động.
- **Lời thuyết trình (30–45 giây, nguyên văn trong app):** “Cuối kỳ tôi không chấm nhà thầu bằng cảm giác mà bằng 5 đầu ra độc lập: điểm hiệu quả kỳ và hiện tại, trạng thái kiểm soát trọng yếu, tư cách vận hành, trạng thái hợp đồng và đánh giá năng lực. EPC-02 điểm kỳ 62,5 hạng C — 1 kiểm soát mất hiệu lực kéo nhóm 30% về 0; khôi phục xong điểm hiện tại lên 92,5 nhưng điểm kỳ vẫn giữ dấu vết.”
- **Thao tác minh họa:** Chỉ hộp kết luận trên cùng (kỳ vs hiện tại) → 5 thẻ đầu ra → 2 bảng nhóm điểm kỳ/hiện tại, dừng ở nhóm kiểm soát trọng yếu. Bấm **Bước sau →**.
- **Câu hỏi phản biện + gợi ý trả lời:**
  - **Q: Một kiểm soát hỏng kéo 30% điểm về 0 có công bằng không?**
    Gợi ý: Đó là chủ đích thiết kế: kiểm soát trọng yếu là điều kiện tiên quyết, không phải mục cộng điểm. Nhà thầu làm tốt mọi thứ khác nhưng để mất kiểm soát bắt buộc thì không thể đạt hạng cao — và điểm phục hồi ngay khi kiểm soát được khôi phục, như anh/chị vừa thấy.
  - **Q: Điểm thấp có dẫn tới Do Not Use không?**
    Gợi ý: Không tự động. Scorecard chỉ là một căn cứ; Do Not Use cần đề xuất của A6/A1 theo tiêu chí rõ ràng và quyết định của cấp có thẩm quyền hợp đồng hoặc Giám đốc dự án. Hệ thống tách ba mức đó để không ai tự quyết thay thẩm quyền.

## Bước 7/7 — Điều hành bộ máy HSSE 12 người (~45 giây)

- **Mục tiêu:** Chốt bằng con người: hệ thống chạy bằng 12 người, hiện trường sát trần — phần mềm không cứu được quá tải.
- **Điểm cần nhấn mạnh:** B1/B2/B3 sau công cụ 90,25h/96h = 94%; A10 27,67h/32h = 86,5%; 1 người nghỉ = 141%, 1 nghỉ + 1 sự cố = 282%; không bao giờ cắt kiểm chứng bắt buộc.
- **Lời thuyết trình (30–45 giây, nguyên văn trong app):** “Cả hệ thống này vận hành bằng 12 người. Nhóm hiện trường 3 người đang ở 94 phần trăm năng lực — phần mềm không cứu được chỗ đó, chỉ có phương án dự phòng cứu được: người nghỉ phép, người xử lý sự cố, và việc trọng yếu trùng giờ thì dời việc, không làm mù.”
- **Thao tác minh họa:** Ở panel mô phỏng: bấm kịch bản **SC-2** (1 người nghỉ) → chỉ mức tải ~141% và phương án đề xuất; nếu còn giờ bấm **SC-3**. Mở mục gập “Cơ cấu 12 người V4-A” nếu bị hỏi chi tiết. Bấm **Kết thúc trình diễn ✓**.
- **Câu hỏi phản biện + gợi ý trả lời:**
  - **Q: 12 người cho 3.000 lao động có đủ không?**
    Gợi ý: Đủ ở điều kiện bình thường theo mô hình Tần suất × Thời lượng, nhưng sát trần ở hiện trường (94%). Thiếu 1 người là quá tải — vì vậy phương án dự phòng và ngưỡng kích hoạt hỗ trợ phải chốt trước, không ứng biến khi sự cố xảy ra.
  - **Q: Cắt kiểm chứng để giảm tải được không?**
    Gợi ý: Không cắt kiểm chứng an toàn bắt buộc. Giảm tải bằng dời việc không trọng yếu, điều phối ca, bổ sung tư vấn tạm thời — mô phỏng trong hệ thống không bao giờ đề xuất cắt kiểm chứng bắt buộc.
