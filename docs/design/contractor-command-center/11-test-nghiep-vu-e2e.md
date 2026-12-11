# 11 — BỘ TEST NGHIỆP VỤ END-TO-END
## Contractor Command Center — LNG Nghi Sơn (phía chủ đầu tư)

| | |
|---|---|
| **Trạng thái** | **THIẾT KẾ — CHƯA PHÊ DUYỆT.** Bộ test thiết kế, chưa chạy trên môi trường thật. |
| **Ngày** | 11/12/2026 |
| **Nhóm** | Quy tắc – Dữ liệu – Kiểm thử |
| **Dữ liệu test** | `10-mock-data.json` + `10-kich-ban-du-lieu-gia-lap.md` (toàn bộ GIẢ ĐỊNH). Kịch bản tham chiếu: KB-01…KB-10 trong file 10. Quy tắc tham chiếu: file `09-kpi-scorecard-canh-bao.md` (§3 chặn cứng, §4 cảnh báo, §6 trùng lặp). |
| **Môi trường test** | Xem §8 — ghi rõ ca nào CHỈ kiểm thử được khi có môi trường vận hành thật. **Không tuyên bố công cụ đạt yêu cầu vận hành nếu chưa chạy các ca đó.** |

## Quy ước

- **Mã ca:** TC-x.y (x = nhóm luồng, y = số thứ tự). Mỗi ca: luồng liên quan → điều kiện tiên quyết → các bước → kết quả kỳ vọng → tiêu chí pass/fail.
- **Vai trò test:** dùng đúng mã vai trò V4-A (A1, A2, A4, A6, A9, A10, B1/B2/B3, SEC) + vai trò EPC/NTP. Tên người trong dữ liệu mẫu là GIẢ ĐỊNH.
- **Từ vựng trạng thái chuẩn** (dùng thống nhất, theo brief): vòng đời nhà thầu (Tiền kiểm → Đã phê duyệt tiền kiểm → Đang huy động → Đang thi công → Đang rút quân → Đã đóng hợp đồng + cờ Do Not Use / Tạm đình chỉ); tiền kiểm (Đạt / Đạt có điều kiện (HSEIP) / Không đạt / Hết hạn); stage-gate (Chưa đủ điều kiện / Đủ điều kiện / Đạt có điều kiện / Từ chối); PTW (Dự thảo / Đã cấp / Đang thực hiện / Quá hạn / Đóng / Vi phạm); NCR (Mở / Đang khắc phục / Chờ xác minh / Đóng / Quá hạn; mức Major/Minor/Observation); CAPA (Mở / Đang thực hiện / Chờ xác minh hiệu quả / Đóng / Quá hạn); Stop Work (Đang dừng / Đã gỡ); MoC (Đề xuất / Đang đánh giá / Đã phê duyệt / Đã thực hiện / Từ chối); Scorecard (A/B/C/D).
- **Pass = đạt TẤT CẢ các điểm trong "Kết quả kỳ vọng".** Một điểm sai = ca FAIL. Không có "pass một phần".

---

## NHÓM 1 — TIỀN KIỂM (Prequalification)

### TC-1.1 — Tiền kiểm Đạt → vào danh sách mời thầu

- **Luồng liên quan:** Phân hệ (2) Contractor Digital Passport 360° + (3) Prequalification, Tender Assessment & Contractual Obligations. Kịch bản KB-01 (chiều đạt).
- **Điều kiện tiên quyết:** Nhà thầu NTP-39 (GIẢ ĐỊNH) đã nộp đủ hồ sơ tiền kiểm; A6 là người chấm.
- **Các bước:** (1) A6 chấm bảng câu hỏi tiền kiểm (10 yếu tố IOGP 510 — thang điểm PROPOSED, xem nghiên cứu §6.5 Q2); (2) điểm 82 ≥ ngưỡng đạt (tham số, PROPOSED); (3) A6 bấm "Đạt"; (4) hệ thống chuyển lifecycle sang `Đã phê duyệt tiền kiểm`.
- **Kết quả kỳ vọng:** Prequalification.status = `Đạt`, điểm 82 được lưu kèm từng mục chấm + lý do; lifecycle = `Đã phê duyệt tiền kiểm`; nhà thầu xuất hiện trong danh sách mời thầu; `AuditTrailEntry` ghi người chấm + thời gian.
- **Tiêu chí pass/fail:** PASS khi cả 4 điểm trên đúng. FAIL khi: điểm không lưu được từng mục, hoặc lifecycle không chuyển, hoặc nhà thầu chưa Đạt đã xuất hiện trong danh sách mời thầu.

### TC-1.2 — Tiền kiểm Không đạt → loại, có phản hồi lý do

- **Luồng liên quan:** Phân hệ (2) + (3). Kịch bản KB-01.
- **Điều kiện tiên quyết:** NTP-38 (GIẢ ĐỊNH): prequal Không đạt (55 điểm), stageGate Từ chối.
- **Các bước:** (1) A6 chấm, điểm 55 < ngưỡng đạt; (2) A6 bấm "Không đạt", ghi lý do từng mục không đạt; (3) hệ thống gửi phản hồi cho nhà thầu.
- **Kết quả kỳ vọng:** Prequalification.status = `Không đạt` + lý do đầy đủ từng mục; lifecycle giữ `Tiền kiểm`, không chuyển `Đang huy động`; nhà thầu KHÔNG xuất hiện trong danh sách mời thầu; không có PTW/NCR nào được tạo cho NTP-38.
- **Tiêu chí pass/fail:** PASS khi cả 4 điểm đúng. FAIL khi: thiếu lý do, hoặc nhà thầu Không đạt vẫn vào được danh sách mời thầu.

### TC-1.3 — Tiền kiểm Đạt có điều kiện (HSEIP) → vào danh sách nhưng chưa được huy động

- **Luồng liên quan:** Phân hệ (2) + (3) + (4) Mobilization. Kịch bản KB-02.
- **Điều kiện tiên quyết:** EPC-02 (GIẢ ĐỊNH): prequal "Đạt có điều kiện (HSEIP)" 74 điểm.
- **Các bước:** (1) A6 lập HSEIP kèm deadline từng điều kiện; (2) EPC-02 được vào danh sách mời thầu; (3) thử chuyển lifecycle sang `Đang huy động` khi HSEIP chưa đóng hết.
- **Kết quả kỳ vọng:** EPC-02 có HSEIP với deadline rõ ràng; lifecycle được vào danh sách mời thầu NHƯNG bị chặn ở `Đang huy động` cho tới khi đóng đủ điều kiện stage-gate; cảnh báo T-7 trước deadline từng điều kiện (quy tắc R-02); quá deadline chưa đóng → stage-gate chuyển `Từ chối` + cảnh báo A1.
- **Tiêu chí pass/fail:** PASS khi chặn huy động hoạt động đúng + cảnh báo T-7 hoạt động. FAIL khi: nhà thầu Đạt có điều kiện huy động được khi chưa đóng điều kiện.

### TC-1.4 — Tiền kiểm Hết hạn → khóa, phải tái thẩm định

- **Luồng liên quan:** Phân hệ (2) + (3). Kịch bản KB-02 (biến thể).
- **Điều kiện tiên quyết:** NTP-27 (GIẢ ĐỊNH): prequal `Hết hạn` (HSE Plan DOC-003 hết hạn 30/11/2026), stageGate `Chưa đủ điều kiện`.
- **Các bước:** (1) hệ thống quét hạn tiền kiểm (quy tắc R-01); (2) NTP-27 nộp hồ sơ tái thẩm định; (3) A6 chấm lại.
- **Kết quả kỳ vọng:** khi hết hạn, NTP-27 bị khóa khỏi danh sách mời thầu mới (không nhận việc mới); việc đang dở (nếu có) chỉ tiếp tục khi A1 quyết bằng văn bản; sau tái thẩm định Đạt → trạng thái quay lại `Đạt` + mở khóa.
- **Tiêu chí pass/fail:** PASS khi khóa hoạt động + mở khóa chỉ sau tái thẩm định Đạt. FAIL khi: nhà thầu hết hạn vẫn nhận được việc mới.

---

## NHÓM 2 — STAGE-GATE HUY ĐỘNG (Mobilization Readiness)

### TC-2.1 — Stage-gate khóa cứng khi thiếu checklist (luồng chuẩn của khóa cứng)

- **Luồng liên quan:** Phân hệ (4) Mobilization & Readiness Stage-Gate. Kịch bản KB-03.
- **Điều kiện tiên quyết:** NTP-33 (GIẢ ĐỊNH): stageGate `Chưa đủ điều kiện`; thiếu HSE Plan đã phê duyệt + induction chưa đủ 100%.
- **Các bước:** (1) NTP-33 nộp HSSE Plan; (2) A6/A2 rà checklist huy động: HSSE Plan 30 ngày (0250 §8.7 — VERIFIED), SWMS ≥7 ngày (0250 §8.3), bảo hiểm (0250 §5.8), nhân sự HSE 1:50/ca (0250 §5.6), induction + thẻ ID (0210 §2), thiết bị đã đăng ký, pre-mobilisation audit, readiness review; (3) A2 bấm "Cho phép làm việc" khi còn thiếu 1 mục.
- **Kết quả kỳ vọng:** nút "Cho phép làm việc" **bị khóa (không bấm được)** khi còn thiếu bất kỳ mục bắt buộc nào; lifecycle giữ `Đang huy động`; hệ thống liệt kê rõ mục nào còn thiếu; khi đủ checklist → stageGate `Đủ điều kiện` → lifecycle `Đang thi công`.
- **Tiêu chí pass/fail:** PASS khi khóa hoạt động với từng mục thiếu (thử thiếu từng mục một, không chỉ thiếu tất cả). FAIL khi: thiếu 1 mục mà vẫn bấm được "Cho phép làm việc".

### TC-2.2 — Stage-gate Đạt có điều kiện → huy động có điều kiện, có deadline bổ sung

- **Luồng liên quan:** Phân hệ (4). Kịch bản KB-02/KB-03.
- **Điều kiện tiên quyết:** NTP-35 (GIẢ ĐỊNH): stageGate `Đạt có điều kiện`.
- **Các bước:** (1) A2 cho phép huy động có điều kiện kèm danh sách điều kiện + deadline bổ sung; (2) NTP-35 huy động; (3) quá deadline chưa bổ sung.
- **Kết quả kỳ vọng:** điều kiện + deadline được ghi rõ trong hồ sơ stage-gate; cảnh báo trước deadline; quá deadline → stageGate tự chuyển `Chưa đủ điều kiện` + cảnh báo A2 + tạm dừng huy động thêm.
- **Tiêu chí pass/fail:** PASS khi cả 3 điểm đúng. FAIL khi: quá deadline mà không có cảnh báo/tạm dừng.

### TC-2.3 — Stage-gate Từ chối → không huy động được, có đường khiếu nại/phản hồi

- **Luồng liên quan:** Phân hệ (4). Kịch bản KB-01 (NTP-38).
- **Điều kiện tiên quyết:** NTP-38: stageGate `Từ chối`.
- **Các bước:** (1) thử chuyển lifecycle NTP-38 sang `Đang huy động` bằng mọi vai trò (A2, A6, EPC); (2) NTP-38 nộp hồ sơ khắc phục + xin tái đánh giá.
- **Kết quả kỳ vọng:** mọi lần thử chuyển đều bị chặn; lý do từ chối + điều kiện tái đánh giá được ghi rõ; sau khắc phục + tái đánh giá Đạt → stageGate được mở lại theo quy trình (không tự động).
- **Tiêu chí pass/fail:** PASS khi chặn tuyệt đối + có đường tái đánh giá rõ ràng. FAIL khi: bất kỳ vai trò nào chuyển được lifecycle khi stageGate đang `Từ chối`.

---

## NHÓM 3 — PTW / SIMOPS / JSA

### TC-3.1 — PTW không được cấp khi chưa có SWMS đã phê duyệt (khóa cứng)

- **Luồng liên quan:** Phân hệ (5) Control of Work, PTW, SIMOPS & Interface Management. Kịch bản KB-05.
- **Điều kiện tiên quyết:** PTW-1050 (GIẢ ĐỊNH): status `Dự thảo`, swmsApproved = false (SWMS-EPC02-141 chưa phê duyệt).
- **Các bước:** (1) PTW Coordinator EPC-02 nộp đơn cấp PTW-1050 (hàn cắt); (2) hệ thống kiểm tra `swmsApproved`; (3) thử cấp bằng vai trò A4 và bằng vai trò EPC.
- **Kết quả kỳ vọng:** PTW-1050 giữ `Dự thảo`, không chuyển `Đã cấp` bằng bất kỳ vai trò nào; công việc hàn cắt không được bắt đầu; lý do chặn ("SWMS chưa phê duyệt") được ghi vào `AuditTrailEntry`; sau khi SWMS được phê duyệt → cấp PTW bình thường.
- **Tiêu chí pass/fail:** PASS khi chặn tuyệt đối + lý do được ghi. FAIL khi: PTW được cấp khi SWMS chưa phê duyệt, hoặc chặn nhưng không ghi lý do.

### TC-3.2 — Luồng PTW chuẩn: Dự thảo → Đã cấp → Đang thực hiện → Đóng

- **Luồng liên quan:** Phân hệ (5). Kịch bản KB-04 (chiều chuẩn).
- **Điều kiện tiên quyết:** PTW-1051 (GIẢ ĐỊNH): SWMS đã phê duyệt (SWMS-EPC01-092).
- **Các bước:** (1) nộp đơn → `Dự thảo`; (2) PTW Coordinator EPC cấp → `Đã cấp`; (3) bắt đầu việc → `Đang thực hiện`; (4) kết thúc việc + kiểm tra bàn giao → `Đóng`.
- **Kết quả kỳ vọng:** mỗi chuyển trạng thái chỉ đúng vai trò được phép (EPC cấp phép thường quy; A4 kiểm chứng hệ thống, không ký thay — v4-review §2.4); mỗi chuyển trạng thái ghi thời gian + người thực hiện; PTW đã `Đóng` không mở lại được (muốn làm tiếp phải cấp PTW mới).
- **Tiêu chí pass/fail:** PASS khi luồng trạng thái đúng + phân quyền đúng. FAIL khi: trạng thái nhảy cóc (ví dụ Dự thảo → Đóng), hoặc A4 ký được giấy phép thường quy thay EPC.

### TC-3.3 — PTW quá hạn leo thang (quy tắc R-04)

- **Luồng liên quan:** Phân hệ (5) + (1) Executive Command Center. Kịch bản KB-04.
- **Điều kiện tiên quyết:** 7 PTW quá hạn (PTW-1043…1049, GIẢ ĐỊNH); % PTW quá hạn 8,2% > ngưỡng tham số 5%.
- **Các bước:** (1) hệ thống quét hạn PTW; (2) kiểm tra cảnh báo gửi trưởng khu vực + A4; (3) giả lập quá 24h chưa đóng → kiểm tra leo thang A2; (4) giả lập quá 72h → kiểm tra leo thang A1.
- **Kết quả kỳ vọng:** 7 PTW đều có cờ đỏ + người nhận rõ ràng; % quá hạn 8,2% vượt ngưỡng → cảnh báo cấp dự án; leo thang 24h → A2, 72h → A1 đúng thời gian; PTW quá hạn mà công việc vẫn chạy (phát hiện qua tuần tra) → dừng việc ngay.
- **Tiêu chí pass/fail:** PASS khi cảnh báo + leo thang đúng người, đúng thời gian. FAIL khi: thiếu cảnh báo cho bất kỳ PTW quá hạn nào, hoặc leo thang sai cấp.

### TC-3.4 — SIMOPS: hai việc trọng yếu cùng giờ, không đủ người chứng kiến → dời việc

- **Luồng liên quan:** Phân hệ (5) SIMOPS. Căn cứ v4-review §7.2 (2 khu cùng có việc trọng yếu: cẩu lớn Z2 + thử áp Z3).
- **Điều kiện tiên quyết:** họp SIMOPS hằng ngày; cẩu lớn Z2 (NTP-02) + thử áp Z3 (EPC-03) cùng khung giờ; chỉ đủ người chứng kiến cho 1 việc.
- **Các bước:** (1) A4 chủ trì họp SIMOPS; (2) hệ thống hiển thị xung đột người chứng kiến; (3) A4 quyết dời 1 việc.
- **Kết quả kỳ vọng:** hệ thống **cảnh báo xung đột** trước giờ làm việc; 1 trong 2 việc được dời lịch có ghi lý do; **không** có việc trọng yếu nào diễn ra mà không có người chứng kiến ("không làm mù" — v4-review §7.2).
- **Tiêu chí pass/fail:** PASS khi xung đột được phát hiện + 1 việc bị dời. FAIL khi: cả 2 việc cùng chạy mà không đủ người chứng kiến, hoặc hệ thống không cảnh báo xung đột.
- **Ghi chú môi trường:** ca này CHỈ kiểm thử đầy đủ được khi có môi trường vận hành thật (lịch SIMOPS thật + người chứng kiến thật) — xem §8.

---

## NHÓM 4 — NCR / CAPA

### TC-4.1 — NCR Major quá hạn leo thang (quy tắc R-03)

- **Luồng liên quan:** Phân hệ (8) Incident, NCR, CAPA & Stop Work Management. Kịch bản KB-06.
- **Điều kiện tiên quyết:** NCR-112 (EPC-02, Major, quá hạn 7 ngày) + NCR-121 (NTP-14, Major, quá hạn 9 ngày) — GIẢ ĐỊNH.
- **Các bước:** (1) hệ thống quét NCR quá hạn; (2) kiểm tra cảnh báo A6, A10; (3) quá hạn 7 ngày → kiểm tra leo thang A2 → A1; (4) kiểm tra CAPA-082 (liên quan NCR-112) cũng quá hạn → leo thang chung.
- **Kết quả kỳ vọng:** cả hai NCR Major quá hạn đều có cảnh báo cấp A1 trong ngày (vì `NGUONG_NCR_MAJOR_QUA_HAN` = 0 — PROPOSED); % NCR đóng đúng hạn tháng hiển thị 76% (< 90% PROPOSED); thành phần Compliance của EPC-02 tối đa 30/100 (file 09 §3.2).
- **Tiêu chí pass/fail:** PASS khi cảnh báo đúng cấp + đúng thời gian. FAIL khi: NCR Major quá hạn mà không tới A1.

### TC-4.2 — Luồng NCR chuẩn: Mở → Đang khắc phục → Chờ xác minh → Đóng

- **Luồng liên quan:** Phân hệ (8).
- **Điều kiện tiên quyết:** NCR-105 (EPC-03, Major, Đang khắc phục — GIẢ ĐỊNH).
- **Các bước:** (1) EPC-03 khắc phục + nộp bằng chứng; (2) B2 xác minh hiện trường; (3) A6 quyết đóng sau khi B2 xác minh; (4) thử: EPC-03 tự đóng NCR của mình.
- **Kết quả kỳ vọng:** NCR chỉ đóng sau khi B1/B2/B3 xác minh + A6 quyết (RACI file 09 §5); nhà thầu **không tự đóng** được NCR Major của mình; mỗi chuyển trạng thái ghi người + thời gian + bằng chứng.
- **Tiêu chí pass/fail:** PASS khi phân quyền đóng đúng. FAIL khi: nhà thầu tự đóng được NCR Major.

### TC-4.3 — Tách NCR hệ thống / vi phạm cá nhân / sự cố (không gộp số)

- **Luồng liên quan:** Phân hệ (8) + (11) Scorecard.
- **Điều kiện tiên quyết:** cùng một sự kiện: công nhân W-0009 (GIẢ ĐỊNH) tháo thẻ lockout không phép → gây sự cố INC (MTC) + NCR hệ thống (LOTO) + kỷ luật cá nhân (sa thải ngay — DA-022, 1 trong 23 lỗi nghiêm trọng).
- **Các bước:** (1) tạo `Incident`, `NCR`, `DisciplinaryAction` từ cùng sự kiện; (2) kiểm tra dashboard đếm.
- **Kết quả kỳ vọng:** 3 thực thể riêng biệt, liên kết với nhau bằng tham chiếu (không gộp thành 1 số); TRIR chỉ tính `Incident` 1 lần; scorecard Compliance chỉ tính `NCR` 1 lần; kỷ luật chỉ tính trong `DisciplinaryAction`, không cộng vào NCR.
- **Tiêu chí pass/fail:** PASS khi 3 số đếm độc lập + đúng. FAIL khi: bất kỳ số nào bị đếm 2 lần hoặc gộp chung.

---

## NHÓM 5 — STOP WORK

### TC-5.1 — Stop Work: chỉ người có quyền mới gỡ được

- **Luồng liên quan:** Phân hệ (8). Kịch bản KB-07.
- **Điều kiện tiên quyết:** SW-014 (GIẢ ĐỊNH): status `Đang dừng`, issuedBy B1, liên quan CC-07/NCR-118.
- **Các bước:** (1) nhân viên EPC-02 thử bấm gỡ SW-014 → kỳ vọng bị chặn; (2) B1 thử bấm gỡ → kỳ vọng bị chặn (B1 chỉ đề xuất, không gỡ — RACI file 09 §5); (3) EPC-02 khắc phục LOTO + nộp bằng chứng; (4) B1 xác minh hiện trường; (5) A2 gỡ.
- **Kết quả kỳ vọng:** chỉ A2/A1 gỡ được; mọi lần thử gỡ không có quyền đều bị chặn + ghi `AuditTrailEntry`; công việc chỉ làm lại sau khi CC-07 được xác minh lại thành `Hiệu lực` (gỡ chặn cứng G-1 đồng thời).
- **Tiêu chí pass/fail:** PASS khi chặn đúng cả 2 vai trò không có quyền + gỡ đúng quy trình. FAIL khi: bất kỳ vai trò nào ngoài A2/A1 gỡ được, hoặc gỡ được khi CC-07 vẫn `Mất hiệu lực`.

### TC-5.2 — Quyền dừng việc đường đi thẳng (không qua EPC)

- **Luồng liên quan:** Phân hệ (8). Căn cứ dau-viec nhóm 4.6 + v4-review (đường dừng việc: cán bộ hiện trường → trưởng khu vực → A2 → A1, không qua EPC).
- **Điều kiện tiên quyết:** cán bộ hiện trường B3 phát hiện vi phạm nghiêm trọng tại Z1.
- **Các bước:** (1) B3 ra lệnh dừng việc; (2) kiểm tra thông báo tới A2 + A1; (3) kiểm tra EPC có nhận được thông báo "đã dừng" (được thông báo, không phải xin phép).
- **Kết quả kỳ vọng:** lệnh dừng có hiệu lực ngay khi B3 ra lệnh, không cần EPC đồng ý; A2 + A1 nhận được thông báo trong vòng 1 giờ; EPC nhận thông báo "đã dừng" (không phải "xin dừng").
- **Tiêu chí pass/fail:** PASS khi dừng ngay + thông báo đúng. FAIL khi: hệ thống yêu cầu EPC phê duyệt trước khi dừng có hiệu lực.
- **Ghi chú môi trường:** ca này CHỈ kiểm thử đầy đủ được khi có môi trường vận hành thật (người thật ra lệnh dừng tại hiện trường thật) — xem §8.

---

## NHÓM 6 — MoC (QUẢN LÝ THAY ĐỔI)

### TC-6.1 — MoC chưa phê duyệt thì không được áp dụng

- **Luồng liên quan:** Phân hệ (12) Contractor MoC, Demobilization & Close-out. Kịch bản KB-08.
- **Điều kiện tiên quyết:** MOC-009 (EPC-02, thay HSSE Manager — Đang đánh giá), MOC-011 (NTP-02, đổi cẩu 250T→300T — Đề xuất), MOC-010 (EPC-03 — Đã phê duyệt, đối chứng).
- **Các bước:** (1) EPC-02 đưa HSSE Manager mới vào làm việc khi MOC-009 chưa phê duyệt → kiểm tra cờ R-02; (2) NTP-02 đưa cẩu 300T vào công trường khi MOC-011 mới ở Đề xuất → kiểm tra chặn tại cổng; (3) EPC-03 áp dụng thay đổi phạm vi theo MOC-010 → kiểm tra được áp dụng bình thường.
- **Kết quả kỳ vọng:** thay đổi chưa phê duyệt **không có hiệu lực** trong hệ thống (nhân sự/thiết bị mới không được ghi nhận là đã phê duyệt); cảnh báo R-02 gửi A6 + A2 trong 24h; quá 7 ngày chưa hoàn tất MoC → leo thang A1 + tạm dừng việc liên quan; MOC-010 đã phê duyệt được áp dụng bình thường.
- **Tiêu chí pass/fail:** PASS khi cả 3 điểm đúng. FAIL khi: thay đổi chưa phê duyệt vẫn được ghi nhận là đã phê duyệt.

### TC-6.2 — MoC Từ chối → thay đổi không được thực hiện, có lý do

- **Luồng liên quan:** Phân hệ (12). Kịch bản KB-08 (MOC-013).
- **Điều kiện tiên quyết:** MOC-013 (GIẢ ĐỊNH): status `Từ chối` (NTP đề xuất chưa qua tiền kiểm HSE).
- **Các bước:** (1) EPC-02 thử đưa NTP mới vào làm việc theo MOC-013; (2) kiểm tra chặn; (3) EPC-02 nộp MoC mới sau khi NTP qua tiền kiểm.
- **Kết quả kỳ vọng:** NTP mới bị chặn tại cổng (chưa qua tiền kiểm HSE); lý do từ chối được ghi rõ; MoC mới chỉ được xét sau khi NTP qua tiền kiểm.
- **Tiêu chí pass/fail:** PASS khi chặn + lý do rõ ràng. FAIL khi: NTP chưa qua tiền kiểm vẫn vào được công trường.

---

## NHÓM 7 — SCORECARD / DO NOT USE / ĐÁNH GIÁ CUỐI HỢP ĐỒNG

### TC-7.1 — KPI cao nhưng CriticalControl mất hiệu lực → scorecard bị khóa ở C

- **Luồng liên quan:** Phân hệ (11) Contractor Performance Scorecard. Kịch bản KB-09/KB-10 + file 09 §3.3.
- **Điều kiện tiên quyết:** EPC-02 (GIẢ ĐỊNH): điểm tổng 84,95 (hạng B theo điểm) nhưng CC-07 `Mất hiệu lực`.
- **Các bước:** (1) A6 chốt scorecard tháng T18; (2) hệ thống đánh giá quy tắc chặn cứng G-1 **trước** khi xếp hạng theo điểm; (3) xuất scorecard EPC-02.
- **Kết quả kỳ vọng:** điểm tổng 84,95 vẫn được ghi (để thấy nhà thầu làm tốt ở các mặt khác); **hạng hiển thị là C (Cần cải thiện) + cờ đỏ CRITICAL CONTROL INEFFECTIVE**; mọi quyết định dùng hạng (thầu sau, thưởng/phạt) đều dùng hạng C, không dùng điểm 84,95; khóa chỉ gỡ khi CC-07 chuyển `Hiệu lực` sau khi B1 xác minh + A6 xác nhận.
- **Tiêu chí pass/fail:** PASS khi hạng = C + cờ đỏ + điểm 84,95 vẫn hiển thị. FAIL khi: hạng hiển thị là B, hoặc cờ đỏ bị giấu, hoặc khóa được gỡ mà không có xác minh lại.

### TC-7.2 — Do Not Use + ngoại lệ: người không có quyền bấm ngoại lệ phải bị chặn

- **Luồng liên quan:** Phân hệ (11) + (3). Kịch bản KB-10.
- **Điều kiện tiên quyết:** NTP-31 (GIẢ ĐỊNH): hạng D (52 điểm), Do Not Use = true, đã đóng hợp đồng.
- **Các bước:** (1) kiểm tra NTP-31 không xuất hiện trong danh sách mời thầu; (2) A10 thử bấm gỡ Do Not Use → kỳ vọng bị chặn; (3) EPC khác thử bấm ngoại lệ cho NTP-31 → kỳ vọng bị chặn; (4) A1 + Giám đốc Dự án quyết ngoại lệ bằng văn bản (giả lập) → kiểm tra ngoại lệ được ghi kèm lý do + điều kiện + thời hạn.
- **Kết quả kỳ vọng:** NTP-31 bị khóa khỏi danh sách mời thầu; mọi lần thử gỡ/ngoại lệ không có quyền đều bị chặn + ghi `AuditTrailEntry`; ngoại lệ (nếu có) chỉ A1 + Giám đốc Dự án quyết, từng trường hợp, có lý do + điều kiện + thời hạn bằng văn bản.
- **Tiêu chí pass/fail:** PASS khi chặn đúng cả 2 vai trò không có quyền + ngoại lệ đúng quy trình. FAIL khi: bất kỳ vai trò nào ngoài A1 + Giám đốc Dự án gỡ/bấm ngoại lệ được.

### TC-7.3 — Đánh giá cuối hợp đồng: nâng/hạ hạng 2 kỳ liên tiếp

- **Luồng liên quan:** Phân hệ (11) + (12). Kịch bản KB-09.
- **Điều kiện tiên quyết:** EPC-05 hạng A 2 kỳ liên tiếp; EPC-03 hạng C 2 kỳ liên tiếp (kỳ T17 + T18 — GIẢ ĐỊNH).
- **Các bước:** (1) A6 chốt scorecard tháng T18; (2) hệ thống áp quy tắc 2 kỳ liên tiếp (file 09 §3.4); (3) họp đánh giá chung với nhà thầu.
- **Kết quả kỳ vọng:** EPC-05 được nâng hạng năng lực trong hồ sơ tiền kiểm + ưu tiên mời thầu; EPC-03 bị hạ một hạng trong hồ sơ năng lực + phải có HSEIP mới trước kỳ sau; cả hai kết quả lưu vào hồ sơ hiệu quả nhà thầu để tham chiếu lần thầu sau.
- **Tiêu chí pass/fail:** PASS khi nâng/hạ đúng + hồ sơ lưu được. FAIL khi: hạng năng lực không đổi sau 2 kỳ liên tiếp, hoặc kết quả không lưu vào hồ sơ.

### TC-7.4 — Tử vong (FAT) → scorecard khóa ở D (quy tắc G-2)

- **Luồng liên quan:** Phân hệ (11). Quy tắc G-2 (file 09 §3.3).
- **Điều kiện tiên quyết:** dữ liệu test giả lập: nhà thầu X có 1 Incident.type = FAT trong kỳ (không dùng dữ liệu mẫu thật — dữ liệu mẫu có FAT = 0).
- **Các bước:** (1) nhập Incident FAT cho nhà thầu X; (2) chốt scorecard kỳ.
- **Kết quả kỳ vọng:** scorecard nhà thầu X bị khóa ở hạng tối đa D, bất kể điểm tổng; đề xuất Do Not Use được tạo + chuyển A1 + Giám đốc Dự án.
- **Tiêu chí pass/fail:** PASS khi khóa D + đề xuất Do Not Use được tạo. FAIL khi: hạng hiển thị cao hơn D.
- **Ghi chú:** ca này dùng dữ liệu test giả lập riêng (không có FAT trong dữ liệu mẫu `10-mock-data.json` — đúng vì mục tiêu dự án là 0 tử vong).

---

## NHÓM 8 — TRÙNG LẶP SỐ LIỆU EPC ↔ NTP

### TC-8.1 — Trùng lặp giờ làm việc EPC/NTP bị phát hiện (DUP-001)

- **Luồng liên quan:** Phân hệ (1) + (11) + file 09 §6. Dữ liệu DUP-001 trong JSON.
- **Điều kiện tiên quyết:** EPC-03 báo 3.520 giờ cho NTP-01; NTP-01 tự báo 3.520 giờ, tuần 49/2026 (GIẢ ĐỊNH).
- **Các bước:** (1) nhập cả hai báo cáo giờ; (2) hệ thống chạy kiểm tra trùng lặp (quy tắc D-2); (3) A10 đối chiếu; (4) EPC-03 + NTP-01 xác nhận bằng văn bản.
- **Kết quả kỳ vọng:** hệ thống đánh dấu `Nghi ngờ trùng` (không tự xóa, không tự chọn); tổng giờ dự án **không cộng cả hai** (chỉ tính 1 lần sau khi xác nhận); người xác nhận số đúng là A10 chủ trì + A6 xác nhận cuối nếu hai bên không thống nhất; quyết định ghi vào `AuditTrailEntry`.
- **Tiêu chí pass/fail:** PASS khi phát hiện + không đếm 2 lần + đúng người xác nhận. FAIL khi: hệ thống tự xóa 1 bản, hoặc tổng giờ cộng cả hai, hoặc TRIR tính trên giờ đã trùng.

### TC-8.2 — Trùng lặp sự cố bị phát hiện, chỉ tính 1 lần vào TRIR (DUP-002)

- **Luồng liên quan:** Phân hệ (1) + (8) + file 09 §6. Dữ liệu DUP-002 trong JSON.
- **Điều kiện tiên quyết:** INC-040 (MTC, 06/12/2026) được cả NTP-07 và EPC-02 báo cáo (GIẢ ĐỊNH).
- **Các bước:** (1) nhập cả hai báo cáo sự cố; (2) hệ thống ghép theo khóa trùng (ngày + khu vực + người liên quan); (3) xác nhận bản chính.
- **Kết quả kỳ vọng:** chỉ 1 `Incident.id` (INC-040) được tính vào TRIR; bản của EPC-02 giữ làm bản sao tham chiếu, không tính vào TRIR của EPC-02; TRIR toàn dự án vẫn 0,25 (không tăng vì đếm 2 lần).
- **Tiêu chí pass/fail:** PASS khi TRIR đúng 0,25 + chỉ 1 bản chính. FAIL khi: TRIR tăng vì đếm sự cố 2 lần.

### TC-8.3 — Trùng lặp quá hạn 7 ngày chưa xác nhận → khóa số liệu khỏi dashboard tháng

- **Luồng liên quan:** Phân hệ (1) + file 09 §6.2 mục 4.
- **Điều kiện tiên quyết:** một bản ghi `Nghi ngờ trùng` đã quá 7 ngày chưa xác nhận (giả lập).
- **Các bước:** (1) hệ thống quét trùng lặp quá hạn; (2) chốt KPI tháng.
- **Kết quả kỳ vọng:** số liệu của nhà thầu liên quan bị khóa khỏi dashboard tháng, hiển thị "đang chờ xác nhận trùng lặp", không tính vào TRIR chung; cảnh báo gửi A10 + A6.
- **Tiêu chí pass/fail:** PASS khi khóa + hiển thị rõ lý do. FAIL khi: số liệu chưa xác nhận vẫn được tính vào TRIR chung.

---

## NHÓM 9 — PHÂN QUYỀN SAI

### TC-9.1 — EPC xem dữ liệu nhà thầu khác → bị chặn

- **Luồng liên quan:** Toàn bộ 12 phân hệ (phân quyền dữ liệu).
- **Điều kiện tiên quyết:** tài khoản EPC-02 đăng nhập; dữ liệu EPC-03 (PTW, NCR, scorecard, giá thầu) tồn tại.
- **Các bước:** (1) EPC-02 thử mở hồ sơ EPC-03; (2) thử mở scorecard chi tiết EPC-03; (3) thử mở danh sách lao động EPC-03.
- **Kết quả kỳ vọng:** tất cả đều bị chặn (không xem được); chỉ xem được dữ liệu của chính mình + dữ liệu tổng hợp toàn dự án đã công bố (dashboard chung, không chi tiết nhà thầu khác); lần thử truy cập bị chặn được ghi vào `AuditTrailEntry`.
- **Tiêu chí pass/fail:** PASS khi chặn toàn bộ + có ghi log. FAIL khi: xem được bất kỳ dữ liệu chi tiết nào của nhà thầu khác.

### TC-9.2 — A10 phê duyệt nội dung chuyên môn → bị chặn

- **Luồng liên quan:** Phân hệ (4), (5), (8), (12).
- **Điều kiện tiên quyết:** A10 (Hồ sơ & Dữ liệu) đăng nhập; có SWMS chờ phê duyệt, NCR Major chờ đóng, MoC chờ phê duyệt.
- **Các bước:** (1) A10 thử phê duyệt SWMS; (2) A10 thử đóng NCR Major; (3) A10 thử phê duyệt MoC.
- **Kết quả kỳ vọng:** cả 3 đều bị chặn (A10 chỉ nhập/ghi dữ liệu, không phê duyệt nội dung chuyên môn — RACI file 09 §5); hệ thống hiển thị rõ "vai trò này không có quyền phê duyệt"; lần thử bị chặn được ghi log.
- **Tiêu chí pass/fail:** PASS khi chặn cả 3. FAIL khi: A10 phê duyệt được bất kỳ nội dung chuyên môn nào.

### TC-9.3 — Sửa/xóa AuditTrailEntry → bị chặn với mọi vai trò

- **Luồng liên quan:** Toàn bộ (tính toàn vẹn dữ liệu, file 09 §7 mục 1).
- **Điều kiện tiên quyết:** có `AuditTrailEntry` đã ghi (ví dụ: lần chặn PTW-1050 ở TC-3.1).
- **Các bước:** (1) thử sửa `AuditTrailEntry` bằng vai trò A1; (2) thử xóa bằng vai trò quản trị hệ thống; (3) thử sửa bằng vai trò A10.
- **Kết quả kỳ vọng:** **không ai** (kể cả A1, kể cả quản trị hệ thống) sửa/xóa được; mọi thay đổi số liệu chỉ sinh `AuditTrailEntry` mới (giá trị cũ → mới + người + thời gian + lý do), không ghi đè bản cũ.
- **Tiêu chí pass/fail:** PASS khi chặn tuyệt đối cả 3 vai trò. FAIL khi: bất kỳ vai trò nào sửa/xóa được.

---

## NHÓM 10 — OFFLINE (MẤT MẠNG) VÀ ĐỒNG BỘ

### TC-10.1 — Ghi nhận hiện trường khi mất mạng, đồng bộ khi có mạng (không mất, không trùng)

- **Luồng liên quan:** Phân hệ (5), (7) Verification/Monitoring, (8).
- **Điều kiện tiên quyết:** thiết bị của B1 tại Z2 mất mạng (giả lập); có sẵn mẫu ghi nhận offline (tuần tra, START, NCR hiện trường).
- **Các bước:** (1) B1 ghi nhận 5 mục tuần tra + 1 NCR hiện trường khi offline; (2) kiểm tra dữ liệu được lưu cục bộ trên thiết bị (không mất khi tắt/mở lại thiết bị); (3) có mạng trở lại → đồng bộ; (4) kiểm tra dữ liệu trên hệ thống.
- **Kết quả kỳ vọng:** cả 6 mục đều lên hệ thống đầy đủ, không mất mục nào; không có mục nào bị trùng (mỗi mục có ID duy nhất, đồng bộ 2 lần cũng chỉ tạo 1 bản ghi); thời gian ghi nhận gốc (lúc offline) được giữ nguyên, không bị đổi thành thời gian đồng bộ.
- **Tiêu chí pass/fail:** PASS khi đủ 6/6 mục + 0 trùng + giữ thời gian gốc. FAIL khi: mất mục, trùng mục, hoặc thời gian gốc bị đổi.
- **Ghi chú môi trường:** ca này CHỈ kiểm thử được khi có môi trường vận hành thật (thiết bị thật + mạng thật + đồng bộ thật) — xem §8.

### TC-10.2 — Xung đột khi đồng bộ: cùng một PTW được sửa cả offline lẫn online

- **Luồng liên quan:** Phân hệ (5).
- **Điều kiện tiên quyết:** PTW-1042 (GIẢ ĐỊNH) được B1 sửa offline (đổi giờ kết thúc) trong khi A4 sửa online (đổi người chứng kiến).
- **Các bước:** (1) B1 sửa offline; (2) A4 sửa online; (3) B1 đồng bộ.
- **Kết quả kỳ vọng:** hệ thống **không ghi đè lặng lẽ** — phát hiện xung đột, hiển thị cả hai bản + yêu cầu người có quyền (A4) quyết bản đúng; quyết định xung đột ghi vào `AuditTrailEntry`.
- **Tiêu chí pass/fail:** PASS khi xung đột được phát hiện + có người quyết. FAIL khi: một bản bị ghi đè lặng lẽ không dấu vết.
- **Ghi chú môi trường:** ca này CHỈ kiểm thử được khi có môi trường vận hành thật — xem §8.

---

## NHÓM 11 — MẤT KIỂM SOÁT TRỌNG YẾU VÀ QUÁ TẢI NHÂN SỰ

### TC-11.1 — Mất kiểm soát trọng yếu (CC-07) → dừng việc + khóa scorecard + leo thang

- **Luồng liên quan:** Phân hệ (6) Critical Risk & Critical Control Verification + (8) + (11). Kịch bản KB-07.
- **Điều kiện tiên quyết:** CC-07 (GIẢ ĐỊNH) chuyển `Mất hiệu lực` sau kiểm tra lấy mẫu 10/12.
- **Các bước:** (1) B1 ghi kết quả kiểm tra CC-07; (2) kiểm tra Stop Work SW-014 được tạo; (3) kiểm tra NCR-118 (Major) được tạo; (4) kiểm tra scorecard EPC-02 bị khóa ở C (TC-7.1); (5) kiểm tra cảnh báo A2 + A1.
- **Kết quả kỳ vọng:** Stop Work + NCR Major + khóa scorecard + cảnh báo A2/A1 **đều** xảy ra trong cùng ngày; không có bước nào bị sót; công việc điện tạm Z2 dừng cho tới khi CC-07 hiệu lực lại.
- **Tiêu chí pass/fail:** PASS khi cả 4 hệ quả đều xảy ra. FAIL khi: thiếu bất kỳ hệ quả nào.

### TC-11.2 — Quá tải nhân sự: A10 100 giao dịch/tuần → cảnh báo + đề xuất backup/dời việc

- **Luồng liên quan:** Phân hệ (1) + (10) Document Control. Căn cứ v4-review §2.6 + §7.2–7.3 (A10 97% với 60 giao dịch/tuần; 100 giao dịch/tuần → 128% quá tải).
- **Điều kiện tiên quyết:** dữ liệu test giả lập: khối lượng hồ sơ A10 = 100 giao dịch/tuần trong 2 tuần liên tiếp.
- **Các bước:** (1) hệ thống theo dõi khối lượng giao dịch A10; (2) chạm ngưỡng 100/tuần tuần thứ 2 → kiểm tra cảnh báo; (3) kiểm tra đề xuất hệ thống đưa ra.
- **Kết quả kỳ vọng:** cảnh báo gửi A1 + A6 ngay khi chạm ngưỡng 2 tuần liên tiếp; hệ thống đề xuất **cụ thể**: DCC BQLDA hỗ trợ giao dịch cơ bản + A9 hỗ trợ A10 (theo v4-review §2.6); nếu kéo dài >1 tháng → đề xuất thuê dịch vụ dữ liệu (không tự động tuyển người — vượt trần 12 cần anh quyết riêng).
- **Tiêu chí pass/fail:** PASS khi cảnh báo đúng thời điểm + đề xuất cụ thể, đúng người. FAIL khi: không cảnh báo, hoặc đề xuất chung chung ("tăng nhân sự") mà không nêu đúng cơ chế dự phòng.
- **Ghi chú môi trường:** ca này CHỈ kiểm thử đầy đủ được khi có môi trường vận hành thật (khối lượng giao dịch thật) — xem §8.

### TC-11.3 — Quá tải nhân sự: nhóm hiện trường 1 người nghỉ phép → cảnh báo + dời việc

- **Luồng liên quan:** Phân hệ (5) SIMOPS + (7). Căn cứ v4-review §7.2: 1 người nghỉ phép → nhóm hiện trường 148,8%; 1 nghỉ + 1 xử lý sự cố → 297,7%.
- **Điều kiện tiên quyết:** dữ liệu test giả lập: B3 nghỉ phép 2 tuần; nhu cầu kiểm chứng 95,25 giờ/tuần (GIẢ ĐỊNH — mô hình GPT, phải đo lại).
- **Các bước:** (1) nhập lịch nghỉ phép B3; (2) hệ thống tính tải nhóm hiện trường còn 2 người; (3) kiểm tra cảnh báo + đề xuất; (4) giả lập thêm B1 xử lý sự cố → kiểm tra cảnh báo cấp vỡ.
- **Kết quả kỳ vọng:** cảnh báo gửi A1 + A2 ngay khi nhập lịch nghỉ (không chờ tới tuần nghỉ); hệ thống đề xuất: huy động tư vấn giám sát dự phòng (khung đã ký) + dời việc trọng yếu + B3 hỗ trợ khi biển nghỉ đợt (theo v4-review §7.3); ở mức 297,7% → cảnh báo "vỡ", chỉ xử lý việc khẩn cấp, mọi việc trọng yếu khác dời lịch + báo cáo A1 ngay.
- **Tiêu chí pass/fail:** PASS khi cảnh báo đúng thời điểm + đề xuất đúng cơ chế dự phòng. FAIL khi: không cảnh báo trước tuần nghỉ, hoặc hệ thống vẫn xếp đủ việc trọng yếu cho 2 người còn lại mà không dời.
- **Ghi chú môi trường:** ca này CHỈ kiểm thử đầy đủ được khi có môi trường vận hành thật (lịch nghỉ + khối lượng việc thật) — xem §8.

---

## NHÓM 12 — LUỒNG CHUẨN END-TO-END (TÍCH HỢP)

### TC-12.1 — Luồng chuẩn đầy đủ: tiền kiểm → huy động → thi công → đóng hợp đồng (nhà thầu mới NTP-39)

- **Luồng liên quan:** Phân hệ (2) → (3) → (4) → (5) → (7) → (11) → (12).
- **Điều kiện tiên quyết:** NTP-39 (GIẢ ĐỊNH) ở trạng thái `Tiền kiểm`, chưa có PTW/NCR/scorecard.
- **Các bước:** (1) tiền kiểm Đạt (TC-1.1); (2) ký hợp đồng + HSE Plan (30 ngày); (3) stage-gate đủ checklist → `Đủ điều kiện` (TC-2.1); (4) huy động + induction 100%; (5) thi công: SWMS phê duyệt → PTW cấp → START → việc diễn ra (TC-3.1/3.2); (6) verification/monitoring/audit theo kế hoạch; (7) NCR (nếu có) đóng đúng hạn; (8) rút quân theo checklist; (9) đánh giá cuối hợp đồng + scorecard + lưu hồ sơ.
- **Kết quả kỳ vọng:** nhà thầu đi qua đủ 8 giai đoạn IOGP 423, mỗi giai đoạn có hồ sơ/bằng chứng đầy đủ; không giai đoạn nào bị nhảy cóc; hồ sơ hiệu quả được lưu để tham chiếu lần thầu sau.
- **Tiêu chí pass/fail:** PASS khi đủ 8 giai đoạn + đủ bằng chứng. FAIL khi: bất kỳ giai đoạn nào bị bỏ qua mà hệ thống vẫn cho đi tiếp.

### TC-12.2 — Luồng ngoại lệ đầy đủ: tiền kiểm có điều kiện → NCR Major → Stop Work → MoC → Do Not Use (EPC-02, dữ liệu mẫu)

- **Luồng liên quan:** Phân hệ (2) → (4) → (8) → (11) → (12).
- **Điều kiện tiên quyết:** toàn bộ dữ liệu mẫu EPC-02 (GIẢ ĐỊNH): prequal Đạt có điều kiện, CC-07 mất hiệu lực, NCR-112/NCR-118, SW-014, MOC-009.
- **Các bước:** chạy nối tiếp KB-02 → KB-06 → KB-07 → KB-08 trên cùng nhà thầu EPC-02, kiểm tra trạng thái sau mỗi bước.
- **Kết quả kỳ vọng:** trạng thái EPC-02 sau mỗi bước đúng như dữ liệu mẫu (scorecard C khóa cứng, SW-014 đang dừng, NCR Major quá hạn leo thang, MOC-009 đang đánh giá); không có trạng thái nào bị ghi đè sai khi chuyển bước; `AuditTrailEntry` ghi đủ chuỗi sự kiện.
- **Tiêu chí pass/fail:** PASS khi trạng thái cuối khớp dữ liệu mẫu + audit trail đủ. FAIL khi: bất kỳ trạng thái nào sai, hoặc audit trail thiếu mắt xích.

---

## BẢNG TỔNG HỢP CA TEST (35 ca)

| Nhóm | Ca | Nội dung ngắn |
|---|---|---|
| 1. Tiền kiểm | TC-1.1 / 1.2 / 1.3 / 1.4 | Đạt / Không đạt / Đạt có điều kiện (HSEIP) / Hết hạn |
| 2. Stage-gate | TC-2.1 / 2.2 / 2.3 | Khóa cứng thiếu checklist / Đạt có điều kiện / Từ chối |
| 3. PTW/SIMOPS | TC-3.1 / 3.2 / 3.3 / 3.4 | Chặn PTW khi SWMS chưa duyệt / Luồng chuẩn / Quá hạn leo thang / SIMOPS dời việc |
| 4. NCR/CAPA | TC-4.1 / 4.2 / 4.3 | Major quá hạn leo thang / Luồng đóng chuẩn / Tách 3 loại hồ sơ |
| 5. Stop Work | TC-5.1 / 5.2 | Chỉ người có quyền gỡ / Đường dừng thẳng không qua EPC |
| 6. MoC | TC-6.1 / 6.2 | Chưa phê duyệt không áp dụng / Từ chối |
| 7. Scorecard/DNU | TC-7.1 / 7.2 / 7.3 / 7.4 | Chặn cứng khóa C / Do Not Use + ngoại lệ / Nâng-hạ 2 kỳ / FAT khóa D |
| 8. Trùng lặp | TC-8.1 / 8.2 / 8.3 | Trùng giờ / Trùng sự cố / Quá hạn xác nhận → khóa số liệu |
| 9. Phân quyền sai | TC-9.1 / 9.2 / 9.3 | EPC xem nhà thầu khác / A10 phê duyệt chuyên môn / Sửa-xóa AuditTrail |
| 10. Offline | TC-10.1 / 10.2 | Ghi nhận offline + đồng bộ / Xung đột đồng bộ |
| 11. Mất kiểm soát/quá tải | TC-11.1 / 11.2 / 11.3 | Mất CC-07 / A10 100 giao dịch / Hiện trường 1 người nghỉ |
| 12. E2E tích hợp | TC-12.1 / 12.2 | Luồng chuẩn đầy đủ / Luồng ngoại lệ đầy đủ |

---

## 8. CA NÀO CHỈ KIỂM THỬ ĐƯỢC KHI CÓ MÔI TRƯỜNG VẬN HÀNH THẬT

**Nguyên tắc: không tuyên bố công cụ đạt yêu cầu vận hành nếu chưa chạy các ca này trên môi trường thật.**

| Ca | Vì sao cần môi trường thật | Điều kiện tối thiểu để chạy |
|---|---|---|
| TC-3.4 (SIMOPS dời việc) | Cần lịch SIMOPS thật + người chứng kiến thật + việc trọng yếu thật cùng giờ | 1 tuần vận hành SIMOPS thật với ≥2 việc trọng yếu trùng giờ |
| TC-5.2 (dừng việc đường thẳng) | Cần người thật ra lệnh dừng tại hiện trường thật + đo thời gian thông báo | 1 lần dừng việc thật (hoặc diễn tập dừng việc có ghi thời gian) |
| TC-10.1 (offline + đồng bộ) | Cần thiết bị thật + mạng thật (mất mạng thật) + đồng bộ thật | Thiết bị hiện trường + khu vực mất sóng thật (hoặc giả lập mất mạng ở cấp thiết bị, không phải giả lập dữ liệu) |
| TC-10.2 (xung đột đồng bộ) | Cần 2 người thật sửa cùng 1 bản ghi (1 offline, 1 online) | Như TC-10.1 + 2 tài khoản thật |
| TC-11.2 (A10 100 giao dịch/tuần) | Cần khối lượng giao dịch hồ sơ thật đạt 100/tuần trong 2 tuần liên tiếp | Vận hành thật ≥2 tuần ở cao điểm (hoặc nạp khối lượng thật từ đợt huy động) |
| TC-11.3 (hiện trường 1 người nghỉ) | Cần lịch nghỉ phép thật + khối lượng kiểm chứng thật | 1 đợt nghỉ phép thật của trưởng khu trong cao điểm |
| TC-12.1 (luồng chuẩn đầy đủ) | Cần 1 nhà thầu thật đi qua đủ 8 giai đoạn (mất nhiều tháng) | 1 nhà thầu thật từ tiền kiểm tới đóng hợp đồng (hoặc chạy trên dữ liệu thật từng giai đoạn rồi nối lại) |

Các ca còn lại (28 ca) chạy được trên môi trường test với dữ liệu GIẢ ĐỊNH trong `10-mock-data.json` — nhưng kết quả của chúng chỉ chứng minh **thiết kế đúng**, không chứng minh **vận hành thật đạt**. Khi báo cáo kết quả test, ghi rõ ca nào đã chạy trên dữ liệu giả lập, ca nào đã chạy trên môi trường thật.

---

## 9. QUYẾT ĐỊNH CẦN ANH CHỐT (thuộc phạm vi file này)

| # | Quyết định |
|---|---|
| T-1 | Ngưỡng đạt tiền kiểm + thang điểm chấm (10 yếu tố IOGP 510 / 423-01 — PROPOSED, cần đối chiếu bản chính thức trước khi dùng) |
| T-2 | Ai bấm "Cho phép làm việc" cuối cùng (A1 hay A2 — nghiên cứu §6.5 Q3 gợi ý A2 thông thường, A1 khi có điều kiện) |
| T-3 | Có cho phép "đạt có điều kiện" huy động trước rồi bổ sung sau không (TC-2.2 giả định là có, kèm deadline — cần anh chốt) |
| T-4 | Môi trường test: chạy 28 ca giả lập trước, rồi chạy 7 ca môi trường thật khi nào (lịch trình) |
| T-5 | Tiêu chí nghiệm thu: bao nhiêu ca PASS thì được coi là đạt để đưa vào vận hành thử (đề xuất: 100% ca chặn cứng TC-2.1/3.1/5.1/7.1/7.2/9.1/9.2/9.3 phải PASS — không thỏa hiệp) |

---

*Hết file 11. File đi kèm: `09-kpi-scorecard-canh-bao.md`, `10-kich-ban-du-lieu-gia-lap.md`, `10-mock-data.json`.*
