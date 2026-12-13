# Contractor Command Center V7 — Governance Model (OWNER DECISION V2.0, 13/12/2026)

Trạng thái: Giai đoạn 1. Baseline nghiên cứu:
`hse-governance-model-gap-analysis-2026-12-13.md` + 2 phụ lục (ngoài repo).
Mọi thẩm quyền chưa được anh Thắng xác nhận ghi **PENDING APPROVAL** — hệ thống
không tự mặc định thẩm quyền mới, không mặc định A1 ký mọi thứ.

## 1. Mô hình mặc định

- Gói quản lý trực tiếp mặc định: **Chủ đầu tư kiêm Tổng thầu**, quản lý trực
  tiếp nhà thầu phụ trong **một hệ HSSE thống nhất** (không hai HSE-MS nối
  bằng Bridging Document như giả định Mode 2 cũ).
- Nhà thầu giữ **line management / giám sát trực tiếp** tổ đội của mình.
  Ban HSSE không làm thay việc nhà thầu, không chuyển việc nhà thầu lên Ban HSSE.
- **Mode 2 giữ nguyên cho gói EPC độc lập** (EPC cấp PTW, phê duyệt SWMS của
  mình, chủ đầu tư kiểm chứng). **Không tự chuyển dữ liệu cũ** sang mô hình
  trực tiếp; chuyển đổi từng gói cần quyết định riêng.

## 2. Phân vai ba bên

| Bên | Sở hữu / chịu trách nhiệm |
|---|---|
| Ban HSSE | Hệ HSSE thống nhất, kiểm soát tiêu chuẩn, kiểm chứng, giám sát tuân thủ, đình chỉ việc không an toàn |
| Ban thi công | Tổ chức thi công, mặt bằng, tiến độ, điều phối giao diện (kể cả SIMOPS) |
| Nhà thầu | Thực thi, line management, giám sát trực tiếp, lập SWMS/JSA, cử tổ đội + giám sát đủ điều kiện |

## 3. Phân cấp ký

- Ký theo **năng lực / loại việc / rủi ro / khu vực / ca / custody**, không
  theo cấp bậc thuần túy, không mặc định A1 ký mọi thứ.
- Phân cấp cụ thể (issuer PTW, cấp ký SWMS, khởi động lại sau đình chỉ,
  custody SIMOPS): **PENDING APPROVAL** (mục 7). Tới khi duyệt, app chỉ
  **mô phỏng/ghi nhận**, không phát hành giấy phép thật; mọi bản ghi PTW
  mang `simulation: true` + `authorityStatus: PENDING APPROVAL…`.

## 4. EA / PTW / SWMS / SIMOPS

- **EA (Execution Authorization)** = điều kiện sẵn sàng **phạm vi** gói việc:
  hồ sơ G4, phạm vi/khu vực, tổ đội + giám sát trực tiếp đạt
  `workerCompliance` đầy đủ, thiết bị đạt `equipmentCompliance` đầy đủ,
  quan hệ hợp đồng của từng người/thiết bị/CC, SWMS đúng phạm vi, bằng chứng
  Critical Control Có hiệu lực. Thiếu bất kỳ điều kiện bắt buộc nào: chặn kèm
  lý do cụ thể (`authorizeExecution`, ws-core.js).
  - Giám sát trực tiếp phải có **căn cứ năng lực giám sát** (`supervisorCompetence`):
    chức danh/vai trò giám sát-quản lý tuyến **và** căn cứ bổ nhiệm/năng lực
    kiểm chứng được (MOB-W-SUP quyết định bổ nhiệm + CV đã đạt, hoặc mã quyết
    định bổ nhiệm có cấu trúc, hoặc chứng chỉ đào tạo giám sát còn hiệu lực
    đã xác minh). Đủ compliance lao động phổ thông không thay căn cứ này.
    Chuẩn năng lực chi tiết theo loại việc/rủi ro + tỉ lệ 1:10: PENDING APPROVAL.
  - **Cổng nghĩa vụ**: nhiệm vụ nghĩa vụ đã sinh, đúng phạm vi hợp đồng/project,
    chặn `WORK_START`, đã tới hạn hoặc không hạn cứng mà chưa xác minh thì
    chặn EA kèm danh sách; tương tự `PTW_ISSUE` chặn `issuePTW` +
    `addOperational('ptw')`. Workspace chưa sinh nhiệm vụ thì cổng nghĩa vụ
    không chặn (gate hồ sơ/tổ đội/SWMS/CC vẫn chặn) — không bịa nhiệm vụ tại
    cổng. Bằng chứng nộp nghĩa vụ phải là mã có cấu trúc như chuẩn P0.
- **PTW** = kiểm soát **việc cụ thể** theo ca/việc, tập trung một cơ quan cấp
  phép cho mỗi khu vực/giai đoạn. EA không thay PTW, PTW không phê duyệt
  trùng lặp điều kiện phạm vi của EA.
  - Gói trực tiếp: `issuePTW` (rules.js) là đường cấp PTW tập trung **mô
    phỏng** phía chủ đầu tư kiêm tổng thầu (vai mô phỏng A1/A2/A4/B-khu vực;
    nhà thầu/EPC là phía nhận việc, không tự cấp). Bản ghi mang
    `simulation: true`, `authorityStatus: PENDING APPROVAL…` và
    `issuerTier: PENDING APPROVAL…` — phân cấp issuer chưa duyệt, không phải
    giấy phép thật, không mặc định A1 ký mọi thứ như thẩm quyền thật.
    Điều kiện: SWMS hai khóa, tổ đội + giám sát đủ năng lực, thiết bị, CC Có
    hiệu lực kèm bằng chứng, mã bằng chứng JSA/tổ đội/thiết bị, cổng nghĩa
    vụ `PTW_ISSUE`, Stop Work/SIMOPS/ERW/gate như P0.
  - Mode 2 giữ nguyên: EPC cấp PTW, chủ đầu tư không cấp thay.
  - Restore/import: `authorityStatus` PTW tự phong (kể cả "CHÍNH THỨC") bị
    ghi đè về PENDING APPROVAL/mô phỏng; EA ma/thiếu điều kiện thật bị loại
    kèm repair; SWMS/CC/nghĩa vụ/ủy quyền/cờ xác minh tự phong bị hạ trạng
    thái (`normalizeWorkspaceState`, ws-core.js).
- **SWMS hai khóa**: Ban thi công + Ban HSSE (hai khóa khác nhau) cho gói
  quản lý trực tiếp; người lập khác người phê duyệt. Mode 2 giữ EPC phê duyệt.
- **SIMOPS**: Ban thi công điều phối giao diện; Ban HSSE quản trị điều kiện
  an toàn; custody theo đơn vị được ủy quyền (chi tiết PENDING APPROVAL).
- Bằng chứng: checkbox xác nhận và PTW ID đơn thuần **không** thay bằng chứng.
  JSA/START, tổ đội/chứng chỉ, thiết bị, kế hoạch PTW, LOTO đều cần mã biên
  bản có cấu trúc và/hoặc bản ghi thật đúng hợp đồng/khu vực
  (`g4JobCheck`/`issuePTW`, rules.js). Mọi đường nhập/ghi nhận/sửa/import/
  restore PTW qua cùng validation (`addOperational`, ws-core.js; form
  ws-views.js + views.js + present.js).

## 5. Nhân sự

- PA1 **12 người nòng cốt** + nguồn lực linh hoạt theo giai đoạn/khu vực/ca.
- Lớp HSSE của nhà thầu được giữ. Tỉ lệ **1:50** (HSSE nhà thầu) và **1:10**
  (giám sát) là **tham số cấu hình tham chiếu, chưa phải định mức** —
  áp dụng chính thức cần PENDING APPROVAL. Không dùng hai tỉ lệ này để suy
  ra định biên Ban HSSE như lập luận 1:250/1:130 cũ.

## 6. Scorecard tách Operational KPI

- **Scorecard**: đánh giá nhà thầu theo kỳ (năng lực, tuân thủ, hệ quả hợp
  đồng — thang điểm/hệ quả PENDING APPROVAL).
- **Operational KPI**: vận hành hằng ngày (PTW mở, NCR quá hạn, Stop Work,
  kiểm chứng tới hạn…). Không trộn hai thang đo; điểm Scorecard không tự
  quyết Do Not Use/đình chỉ — quyết định thuộc cấp có thẩm quyền bằng văn bản.

## 7. PENDING APPROVAL (chưa xác nhận — không tự mặc định)

1. Danh mục gói thuộc kiêm tổng thầu + giao diện gói EPC ngoài.
2. Phân cấp issuer PTW theo loại việc/rủi ro/khu vực/ca + trực đêm/cuối tuần.
3. Hiệu lực/gia hạn PTW, LOTO, thử khí, PTW điện (quy trình LNG-0200 viết mới).
4. Ma trận khởi động lại sau đình chỉ PTW/Stop Work.
5. Danh mục SWMS life-critical, cấp ký hai khóa theo rủi ro, SLA phê duyệt.
6. Ma trận SIMOPS thi công–thi công và custody chi tiết.
7. Ngưỡng tiền kiểm + ngoại lệ trao thầu.
8. Thang điểm Scorecard và hệ quả hợp đồng.
9. Điểm đạt/hiệu lực induction; chuẩn năng lực + dữ liệu cá nhân/sức khỏe.
10. Phê duyệt thiết bị, phí thẻ, sinh trắc; kiểm tra rượu/ma túy.
11. Thang phát hiện/hạn khắc phục/tần suất kiểm toán.
12. OSC/IC + trực khẩn cấp 24/7; chỉ huy SEC + thẩm quyền khám xét.
13. Chủ trì Ủy ban HSSE/họp SIMOPS.
14. Tái ban hành LNG-0250 bắt buộc theo hợp đồng; thứ tự viết mới 7 tài liệu thiếu.
15. Thẩm quyền buộc rời dự án/kháng nghị; khen thưởng HSSE.
16. Định mức nhân sự HSSE/giám sát từ tham số 1:50, 1:10.

## 8. Mâu thuẫn thẩm quyền đã rà soát (Gap Analysis) — xử lý Giai đoạn 1

| Mâu thuẫn cũ | Xử lý |
|---|---|
| Rule chỉ EPC cấp PTW, Ban HSSE bị chặn cấp thay (mọi gói) | Mode 2 giữ cho EPC độc lập; gói trực tiếp: `issuePTW` cấp PTW tập trung **mô phỏng** phía CĐT kiêm tổng thầu, phân cấp PENDING APPROVAL ghi trên từng bản ghi (`issuerTier`), nhà thầu không tự cấp |
| EPC tự phê duyệt SWMS, CĐT chỉ kiểm tra | Gói trực tiếp: SWMS hai khóa thi công + HSSE, thiếu khóa chặn EA/PTW; Mode 2 giữ nguyên |
| EA và PTW chồng lấn điều kiện | EA = sẵn sàng phạm vi, PTW = việc cụ thể; G4-3 đạt bằng PTW thật hoặc mã kế hoạch PTW |
| Checkbox/PTW ID thay bằng chứng G4 | Loại bỏ ở g4JobCheck/issuePTW/reissue/EA + form nhập; bằng chứng mã có cấu trúc + bản ghi thật |
| Ghi nhận PTW bằng checkbox swmsApproved | swmsApproved chỉ suy ra từ SWMS thật; restore hạ cờ/trạng thái tự phong, ghi đè authorityStatus về PENDING APPROVAL, loại EA ma/thiếu điều kiện + ghi repair |
| A1 mặc định ký/kết luận mọi thứ | Authority Matrix giữ deny-by-default theo hành động; phân cấp mới PENDING, không tự cấp quyền theo cấp bậc |
| Scorecard chấm bằng % kiểm chứng của CĐT (assurance) | Tách Scorecard khỏi Operational KPI (mục 6); trọng số/hệ quả PENDING APPROVAL |
| Định biên suy từ lớp EPC 1:50 | PA1 12 nòng cốt + linh hoạt; 1:50/1:10 chỉ là tham số tham chiếu |
