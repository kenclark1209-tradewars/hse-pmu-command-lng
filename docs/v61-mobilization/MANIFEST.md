# MANIFEST BẢO TOÀN NỘI DUNG — V6.1 Mobilization Control (11/12/2026)

Baseline main `2884edb5`. Vòng này không sửa `source/content.json`,
`source/training-docs.json`, catalogue 127 yêu cầu hay nội dung 59 quy trình;
chỉ sửa logic/giao diện CCC + offline (nhúng training-docs khi build).

- content.json SHA-256: `7a5b767b3d733077e69679cb77b8991607edc21c26573ae185495d0835abf5e4`
- training-docs.json SHA-256: `8d90bbe4d3f9503ee871462f2dfbb037ad8bb4d6467acda1c8c14280e3ea1eb7`
- Quy trình BQLDA trong content: 35
- Tài liệu đào tạo theo quy trình: 59 + chung 6
- Toàn văn quy trình HTML: 59 file
- Catalogue Document Register: 127 yêu cầu / 14 nhóm (LAW 18 / CONTRACT 103 / PROPOSED 6) — test workspace khẳng định.
- Trang chủ giữ thứ tự hero → Phạm vi hệ thống 9 thẻ → Việc của bạn hôm nay (E2E E26).
- Logo anh Thắng sidebar/hero mobile/favicon giữ nguyên (test_app PASS).
- UI/UX V6: 5 không gian, CCC trong Điều hành dự án, navy #081622 — không đổi.

## Gói offline FULL

- 302 file, 236.638.928 bytes, zip 208.096.031 bytes.
- Manifest SHA-256 từng file nằm trong gói (`MANIFEST-OFFLINE.json`).
- 254/258 đường dẫn nội bộ được tham chiếu có trong gói; 4 ref thiếu là
  ảnh hero/texture + Toolkit ZIP ở repo ngoài (fallback gradient/link).
