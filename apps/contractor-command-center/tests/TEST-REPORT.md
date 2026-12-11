# TEST-REPORT — V6.1 Mobilization & Compliance Control + Final Release Blocker

Kết quả chạy thật ngày **11/12/2026** trên bản làm việc V6.1 (baseline main
`2884edb5`). Báo cáo demo cũ (212/38) đã thay thế bằng số liệu vòng này.
Không tuyên bố Production Ready.

## Tổng kết

| Bộ test | PASS | FAIL | BLOCKED | NOT RUN |
|---|---|---|---|---|
| Huy động + blocker (`test-mobilization-v61.js`) | 41 | 0 | 0 | 0 |
| Workspace (`test-workspace-v61.js`) | 99 | 0 | 0 | 0 |
| KPI/Rules Present (`test-kpi-rules.js`) | 212 | 0 | 0 | 0 |
| Smoke UI (`smoke.js`) | 39 | 0 | 0 | 0 |
| E2E workspace (`e2e-workspace-v61.js`) | 32 | 0 | 0 | 0 |
| App chính (`source/test_app.js`) | PASS | 0 | 0 | 0 |
| Visual QA PC/iPad dọc/ngang/mobile + file:// | 9 ảnh, 0 lỗi JS, không tràn ngang mobile | 0 | 0 | 0 |
| `source/validate_content.py` | — | — | 1 | 0 |
| iPad/iPhone/Safari thật | — | — | — | 1 |
| `/api/chat` production câu hỏi thật | — | — | — | 1 |
| Mở .xls bằng Excel thật | — | — | — | 1 |
| Đính kèm >10MB IndexedDB thiết bị thật | — | — | — | 1 |

`validate_content.py` BLOCKED trên bản làm việc rút gọn (thiếu thư mục
`assets/forms/...` trong working copy, không phải lỗi vòng này); gói offline
đóng từ tài sản đã đối chiếu số lượng/kích thước với main.

## Phạm vi đã kiểm chứng

- **Business rules một nguồn (Present + Workspace):** GUEST bị chặn mọi
  mutator + confirmReadiness/authorizeExecution kể cả khai actor A1; vai
  thường khai actor khác vai mô phỏng bị chặn spoof (chỉ A1 quản trị ghi
  nhận thay vai); thiếu actor không mặc định A2. Hồ sơ effectiveFrom tương
  lai không tính đạt; phiên bản mới bị reject không mất satisfied của bản
  cũ còn hiệu lực; reviewer sai thẩm quyền bị chặn; checklist còn tiêu chí
  bắt buộc chưa Đạt thì không kết luận Đạt.
- **Critical Control:** bắt buộc chưa xác minh/chờ xác minh/suy giảm không
  biện pháp bù đã xác minh chặn bắt đầu việc (authorize + canStart + G4);
  CC khác loại không gỡ chặn sai; suy giảm có biện pháp bù văn bản + người
  xác minh A4 thì mở.
- **FAT/grade/đình chỉ:** FAT lịch sử đã đóng không tự đình chỉ toàn bộ;
  FAT đang mở giữ phạm vi liên quan; đình chỉ toàn bộ cần quyết định
  A1/GĐDA/contract-authority + lý do, gỡ cần bằng chứng; grade D chặn thầu
  mới, không tự cấm việc đang thực hiện; hợp đồng đóng/DNU không authorize;
  không authorize lặp; gate không hợp lệ không ready; simultaneous
  blockers hiển thị đầy đủ.
- **Tiền kiểm trước hợp đồng:** participations[] + subject
  package/participation/contract; hồ sơ G0–G2 sinh theo phạm vi gói thầu;
  trao thầu bị chặn khi tiền kiểm chưa Đạt; chuyển hồ sơ sang hợp đồng giữ
  nguyên ID/version/history/attachment; 127 yêu cầu là danh mục mẫu áp
  dụng theo loại nhà thầu/phạm vi (EPC 124/127 trong ca kiểm), LAW giữ
  nguyên, phân biệt LAW/CONTRACT/PROJECT REQUIREMENT; migration
  schemaRev=2 grandfather dữ liệu cũ.
- **Huy động bốn cấp:** checklist từng lao động theo chức danh/công việc
  (hàn ≠ điện), từng thiết bị theo loại (kiểm định pháp định/kiểm tra nội
  bộ/hiệu chuẩn/bảo trì), từng công việc; ma trận nhân sự/thiết bị màu +
  bấm người mở hồ sơ thiếu; bảo hiểm đối chiếu từng người; thiết bị hết
  hạn kiểm định chặn riêng thiết bị đó; đổi chức danh/công việc phát sinh
  yêu cầu mới; hai hợp đồng một pháp nhân không lẫn; chưa xác nhận phạm
  vi/danh sách thì không kết luận đủ hồ sơ; dashboard đếm áp dụng/đã xác
  minh/thiếu/không đạt/chưa hiệu lực/hết hạn/sắp hết hạn + đủ điều kiện
  theo đợt; xuất danh sách cần bổ sung + bộ biểu mẫu Excel gửi nhà thầu;
  nhập hàng loạt xem trước/ánh xạ/trùng/lỗi.
- **Tài liệu/đính kèm:** mở/xem trước PDF-ảnh (allowlist chống XSS)/tải
  gốc; nhiều evidence/version; checklist theo loại hồ sơ + kết quả từng
  tiêu chí; attachment metadata + SHA-256; nộp file lưu IndexedDB + đọc
  lại kiểm chứng hash trước khi ghi nhận đã nộp (lưu lỗi không báo đã
  nộp/đã lưu, rollback trạng thái); backup đối chiếu metadata–Blob,
  thiếu/lệch hash thì không xuất/không khôi phục, restore rollback giữ
  dữ liệu hiện tại.
- **Offline FULL:** 302 file, 236,6 MB, zip 208,1 MB; manifest SHA-256
  từng file; 254/258 đường dẫn nội bộ được tham chiếu có trong gói; 4 ref
  thiếu là ảnh hero/texture + Toolkit ZIP ở repo ngoài (có fallback
  gradient/link remote, ghi rõ trong manifest); training-docs nhúng vào
  index khi build để mở file://; AI ghi rõ cần mạng; ẩn trình xem
  PowerPoint đám mây khi offline; mở file:// đúng hướng dẫn đã kiểm thử
  bằng Chromium headless (trang chính + CCC, 0 lỗi JS).

## Expected cũ đã sửa kèm lý do

- Reviewer kết luận hồ sơ phải đúng thẩm quyền catalogue (trước đây A6
  kết luận mọi hồ sơ): helper test chọn reviewer theo yêu cầu.
- Đạt có điều kiện bắt buộc phạm vi + hạn đóng (trước chỉ kế hoạch).
- FAT đang mở: giữ phạm vi thay vì đình chỉ toàn bộ; lifecycle Tạm đình
  chỉ: đình chỉ toàn bộ (expected cũ ghi Tạm dừng có điều kiện là sai).
- Grade D: chặn thầu mới thay vì cấm việc đang thực hiện.
- CC Chưa xác minh/Suy giảm: không hạ eligibility tổng thể nhưng chặn
  bắt đầu việc; CC thay thế phải cùng loại kiểm soát.
- Báo cáo 8 → 11 loại (thêm 3 báo cáo huy động).
- App chính: nhãn bài giảng riêng theo quy trình khi trainingDocs nhúng
  cho offline; tiêu đề mục 02 dài hơn tương ứng.

## Giới hạn còn lại

- Vai trò là mô phỏng thẩm quyền single-user, không phải phân quyền thật;
  A1 quản trị workspace ghi nhận thay vai được (ghi audit).
- Nghĩa vụ LAW trong checklist huy động ghi nguồn cần xác minh văn
  bản/hiệu lực/đối tượng áp dụng trước khi áp dụng chính thức.
- Chưa kiểm chứng thiết bị thật, Excel thật, /api/chat production.
