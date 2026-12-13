# RACI + Authority Matrix V2.0 (Giai đoạn 1)

Nguyên tắc: deny-by-default. Thao tác chưa khai vai trong
`ACTION_ROLES`/`OPS_ROLES` (ws-core.js) thì không ai thực hiện được.
Authority Matrix trong app sinh từ chính các export đó (views.js) — một
nguồn sự thật, không chép tay. Phân cấp ký mới theo năng lực/loại việc/
rủi ro/khu vực/ca/custody: **PENDING APPROVAL**, chưa mã hoá thành quyền thật.

R = Responsible (thực hiện), A = Accountable (chịu trách nhiệm/phê duyệt),
C = Consulted, I = Informed. Ô ghi PENDING = chưa xác nhận thẩm quyền.

| Hoạt động | Ban HSSE | Ban thi công | Nhà thầu | Ghi chú |
|---|---|---|---|---|
| Hệ HSSE thống nhất, tiêu chuẩn | A/R | C | I (tuân thủ) | Một hệ cho gói trực tiếp |
| Lập SWMS/JSA | C | C | R | Người lập khác người phê duyệt |
| Phê duyệt SWMS (trực tiếp) | A (khóa HSSE) | A (khóa thi công) | I | Hai khóa; cấp ký theo rủi ro PENDING |
| Phê duyệt SWMS (Mode 2) | C (kiểm chứng) | I | A/R (EPC) | Giữ cho gói EPC độc lập |
| EA sẵn sàng phạm vi | A (điều kiện HSSE) | C | R (chuẩn bị tổ đội/thiết bị/CC) | Cấp ký theo phân cấp PENDING; hiện A1/A2/A4 mô phỏng |
| Cấp PTW việc cụ thể | A (tập trung) | C (mặt bằng/giao diện) | R đề nghị + nhận | Issuer theo loại việc/khu vực/ca PENDING; Mode 2 EPC cấp |
| Điều phối SIMOPS | A điều kiện an toàn | A/R điều phối giao diện | R | Custody chi tiết PENDING |
| Giám sát trực tiếp tổ đội | I/C kiểm chứng | C | A/R line management | Không chuyển việc nhà thầu lên Ban HSSE |
| Kiểm chứng Critical Control | A/R | C | R duy trì | Bằng chứng mã biên bản bắt buộc |
| Đình chỉ việc không an toàn | A/R | C | I, khắc phục | Mọi người được dừng việc nguy hiểm |
| Gỡ Stop Work / khởi động lại | A theo ma trận PENDING | C | R khắc phục | Hiện giữ A1 / A2 có ủy quyền văn bản (mô phỏng) |
| Induction tập trung + cấp thẻ | A/R | I | R cử người | Điểm đạt/hiệu lực PENDING |
| Kiểm tra/kiểm toán, NCR/CAPA | A/R | C | R khắc phục | Thang phát hiện/hạn PENDING |
| Scorecard theo kỳ | A/R | C | I | Thang điểm/hệ quả PENDING; tách Operational KPI |
| Operational KPI hằng ngày | R | R | R dữ liệu nguồn | Không trộn Scorecard |
| Ứng cứu khẩn cấp OSC/IC | PENDING | PENDING | R ứng phó ban đầu | Trực 24/7 PENDING |
| An ninh / SEC | PENDING | C | I | Chỉ huy SEC PENDING |

## Authority Matrix trong code (hiện trạng Giai đoạn 1)

- `ACTION_ROLES` / `OPS_ROLES` / `CHECKER_ROLES` (ws-core.js): giữ nguyên
  deny-by-default của V6.1; Giai đoạn 1 **không tự cấp thêm quyền thật** theo
  cấp bậc. Đường PTW tập trung gói trực tiếp trong `issuePTW` (rules.js) chỉ
  là **mô phỏng** với vai mô phỏng A1/A2/A4/B-khu vực và `issuerTier:
  PENDING APPROVAL` trên từng bản ghi — không phải phân cấp thẩm quyền đã
  duyệt; Mode 2 vẫn EPC cấp, nhà thầu gói trực tiếp không tự cấp.
- `GOVERNANCE_V7` (ws-core.js, export): hằng số mô hình V2.0 — mô hình mặc
  định, Mode 2, PTW tập trung PENDING, SWMS hai khóa, SIMOPS, PA1 12 +
  tham số 1:50/1:10 chưa phải định mức, danh sách PENDING APPROVAL.
- Mọi bản ghi PTW tạo/ghi nhận/restore: `simulation: true`,
  `authorityStatus: PENDING APPROVAL…` — không phải giấy phép thật.
