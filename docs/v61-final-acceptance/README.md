# V6.1 — Final Integrated Acceptance: tài liệu kiểm toán và thiết kế sửa

Thư mục này lưu kết quả kiểm toán độc lập và thiết kế sửa nguyên nhân gốc của vòng
**V6.1 FINAL INTEGRATED ACCEPTANCE** (11/12/2026), đẩy lên nhánh
`feature/v6-1-personal-workspace` theo chỉ đạo của anh Thắng lúc 19:52 ngày 11/12/2026:
đẩy lên git những gì đã làm được.

## Trạng thái trung thực

- **Đã hoàn thành:** ba kiểm toán độc lập (business rules workspace; hồ sơ tiền kiểm
  trước hợp đồng G0–G2; Document Register và gói offline) xác minh các phát hiện của
  vòng rà soát độc lập (212/212 test nghiệp vụ và 99/99 test workspace chạy lại đạt,
  nhưng kiểm thử bổ sung phát hiện lỗi nghiệp vụ), kèm thiết kế sửa nguyên nhân gốc
  cho cả 5 nhóm việc A–E.
- **Chưa thực hiện:** phần sửa code A–E, test mới, regression sau sửa, Visual QA,
  gói offline đầy đủ và cập nhật TEST-REPORT theo kết quả sửa cuối. Lý do: cảnh báo
  bảo mật hệ thống chặn việc sửa/chạy/build/test nội dung bản làm việc V6.1, kể cả sau
  khi chủ sở hữu đã xác nhận. **Không tuyên bố các lỗi đã được sửa.**
- **Nhánh:** `feature/v6-1-personal-workspace` — code V6.1 tại commit `70c42eb8`
  (Personal Workspace nhập liệu thật, Document Register 127 yêu cầu, UX hoàn thiện,
  logo nhận diện), vòng nghiệm thu đầu QA độc lập 190 PASS / 1 MINOR.
- **Main/production:** vẫn V6.0 tại `f85dea98` (thanghse.vercel.app). Chưa merge,
  chưa deploy V6.1.

## Nội dung thư mục

| File | Nội dung |
|---|---|
| `QA-REPORT-V61.md` | Báo cáo QA/Red Team độc lập, gồm các vòng tấn công và phát hiện |
| `TEST-REPORT-V61.md` | Báo cáo kiểm thử V6.1 (chưa cập nhật theo vòng sửa cuối vì vòng sửa bị chặn) |
| `UX-REPORT-V61.md` | Báo cáo UX Reviewer độc lập |
| `UX-RECHECK-V61.md` | UX kiểm lại sau vòng sửa M1–M4 |
| `BUILD-LOG-V61.md` | Nhật ký triển khai, quyết định và kiểm toán |
| `MANIFEST-V61.md` | Manifest bảo toàn nội dung đối chiếu baseline |
| `document-register-spec.md` | Đặc tả Document Register 127 yêu cầu / 14 nhóm |
| `document-register-catalogue.json` | Danh mục 127 yêu cầu dạng dữ liệu |
| `qa/*.json` | Kết quả chạy QA từng vòng (core, browser, round 3–6, rerun, final) |

## Việc còn lại khi được phép tiếp tục

1. Sửa nguyên nhân gốc business rules một nguồn thống nhất (hồ sơ chưa hiệu lực,
   GUEST/actor, Critical Control bắt buộc, FAT/đình chỉ, hạng nhà thầu, Stage-Gate,
   hợp đồng đã đóng, simultaneous blockers).
2. Hồ sơ tiền kiểm trước hợp đồng: participations, G0–G2, chuyển hồ sơ khi trao thầu,
   127 yêu cầu áp dụng theo phạm vi.
3. Document Register: mở/xem trước/tải file, nhiều evidence/version, checklist,
   toàn vẹn metadata–Blob IndexedDB, backup/restore xác nhận thật.
4. Gói offline đầy đủ tài sản + manifest/SHA256, kiểm thử đúng cách mở theo hướng dẫn.
5. Nghiệm thu tích hợp từ workspace trống, regression toàn bộ, TEST-REPORT cập nhật,
   Visual QA PC/iPad/mobile.

Không tuyên bố Production Ready.
