# IPAD-PREVIEW-PLAN — Mở demo trực tiếp trên iPad

> **PHƯƠNG ÁN — chưa triển khai, chỉ thực hiện khi Owner cho phép.**
> File này chỉ là kế hoạch. Chưa tạo preview/deploy/dịch vụ nào, chưa đẩy code
> đi đâu. Mọi phương án dưới đây đều cần Owner (anh Thắng) cho phép rõ ràng
> trước khi làm, và phải giữ chi phí **0đ**.

## Trạng thái kiểm chứng hiện tại

- **iPad thật: NOT RUN** — chưa có thiết bị để kiểm chứng cảm ứng, hiệu năng
  Safari, xoay màn hình, bàn phím ảo.
- Đã kiểm chứng bằng viewport giả lập Chromium headless: **1024×768** (iPad
  ngang) và **768×1024** (iPad dọc) — 6 route không tràn ngang, touch target
  ≥44px qua CSS (`tests/TEST-REPORT.md`, smoke S30). Viewport giả lập KHÔNG
  thay thế kiểm chứng trên thiết bị thật.
- Demo là web tĩnh thuần (HTML/CSS/vanilla JS, không build, không URL ngoài,
  không đăng nhập). Dữ liệu giả lập lưu ở `localStorage` của trình duyệt trên
  chính thiết bị (`ccc-demo-v1`); không gửi dữ liệu đi đâu.

## Phương án A — Vercel preview từ nhánh demo (khuyên dùng nếu được phép)

- **Cách làm:** deploy thư mục demo (`index.html` ở gốc thư mục) thành 1
  Vercel preview deployment riêng từ nhánh `feature/contractor-command-center-demo`
  (thư mục `apps/contractor-command-center/`), lấy URL preview mở trên iPad
  bằng Safari, thêm vào màn hình chính (Add to Home Screen) nếu muốn.
- **Điều kiện cần Owner cho phép:** cho phép push nhánh + tạo preview
  deployment trên tài khoản Vercel của Owner; xác nhận URL preview được chia sẻ
  cho ai (preview URL ai có link cũng mở được nếu không bật protection).
- **Chi phí:** 0đ (gói Hobby/preview miễn phí; không mua domain, không nâng cấp).
- **Rủi ro/lưu ý:** dữ liệu vẫn là giả lập, không đăng nhập, không dữ liệu
  thật nên lộ link không lộ dữ liệu thật — nhưng nội dung demo (kịch bản phỏng
  vấn) có thể bị người có link xem; cân nhắc Vercel Deployment Protection nếu
  gói hiện tại hỗ trợ miễn phí. Cần mạng khi tải lần đầu; sau khi tải, thao tác
  chạy local nhưng reload khi mất mạng có thể không tải lại được (chưa có
  service worker/offline cache). `localStorage` riêng theo Safari trên iPad —
  bấm **Reset Demo** trước buổi phỏng vấn để về trạng thái chuẩn.
- **Các bước khi được phép:** (1) Owner duyệt → coordinator push nhánh demo;
  (2) tạo preview deployment chỉ từ thư mục demo, không gắn domain production;
  (3) mở URL trên iPad thật, chạy checklist kiểm chứng thiết bị thật (6 route
  dọc/ngang, Present 7 bước, chạm nút bước 5, Reset, xoay màn hình);
  (4) ghi kết quả vào `tests/TEST-REPORT.md` thay dòng NOT RUN;
  (5) sau phỏng vấn: xóa preview deployment nếu Owner yêu cầu.

## Phương án B — Hosting tĩnh miễn phí khác (GitHub Pages / Netlify Drop / Cloudflare Pages)

- **Cách làm:** đưa thư mục demo lên 1 hosting tĩnh miễn phí (VD GitHub Pages
  từ nhánh demo, hoặc kéo-thả thư mục/ZIP vào Netlify Drop), mở URL trên iPad.
- **Điều kiện cần Owner cho phép:** cho phép tạo site/dịch vụ mới + đưa code
  demo lên đó; xác nhận mức công khai (GitHub Pages thường công khai).
- **Chi phí:** 0đ (gói miễn phí; không mua domain/gói trả phí).
- **Rủi ro/lưu ý:** như phương án A về link công khai và cần mạng lần đầu;
  thêm rủi ro tạo thêm tài khoản/dịch vụ phải quản lý và xóa sau này. Ưu tiên
  thấp hơn A vì Owner đã có Vercel.
- **Các bước khi được phép:** (1) Owner duyệt chọn nền tảng; (2) deploy thư
  mục demo (loại trừ `tests/screenshots/`); (3) kiểm chứng iPad thật như A;
  (4) xóa site sau khi dùng xong nếu Owner yêu cầu.

## Phương án C — Mở file local trên iPad, không hosting (offline hoàn toàn)

- **Cách làm:** chép gói `contractor-command-center-demo.zip` (hoặc thư mục đã
  giải nén) vào iPad qua AirDrop/iCloud Drive/USB, giải nén bằng app Files,
  mở `index.html` bằng Safari hoặc ứng dụng đọc file/HTML viewer hỗ trợ
  JavaScript và thư mục con (`css/`, `js/` phải đi kèm nguyên cấu trúc).
- **Điều kiện cần Owner cho phép:** chỉ cần Owner tự chép file lên iPad của
  mình — không cần tạo dịch vụ, không push/deploy. Đây là phương án duy nhất
  không cần phê duyệt triển khai, nhưng vẫn chờ Owner quyết chọn.
- **Chi phí:** 0đ.
- **Rủi ro/lưu ý:** Safari iOS mở file local qua Files có thể hạn chế
  `localStorage`/điều hướng hash tùy phiên bản iOS — **chưa kiểm chứng trên
  iPad thật (NOT RUN)**; nếu `localStorage` bị chặn, Reset/Import/Export và
  lưu trạng thái phiên có thể không bền qua lần mở lại. Ứng dụng HTML viewer
  bên thứ ba: chỉ dùng app uy tín, không cấp quyền thừa. Ưu điểm: offline
  100%, không lộ link, không phụ thuộc mạng phòng phỏng vấn.
- **Các bước khi được phép:** (1) chép ZIP lên iPad, giải nén giữ nguyên cấu
  trúc thư mục; (2) mở `index.html`, chạy checklist: dashboard render, 6 route,
  Present bước 4–5 bấm được, Reset Demo, đóng/mở lại còn trạng thái không;
  (3) nếu file local lỗi `localStorage` thì quay về phương án A.

## Phương án D — Server local trong cùng mạng Wi-Fi (dự phòng)

- **Cách làm:** máy tính chạy `python3 -m http.server` trong thư mục demo,
  iPad cùng Wi-Fi mở `http://<IP-máy-tính>:<port>/`.
- **Điều kiện cần Owner cho phép:** Owner cho phép mở server local trong mạng
  nhà/văn phòng trong lúc luyện tập; không mở ra internet (không port-forward).
- **Chi phí:** 0đ.
- **Rủi ro/lưu ý:** chỉ dùng được khi có máy tính + cùng mạng; không phù hợp
  mang vào phòng phỏng vấn một mình với iPad. Server local nghe trên LAN —
  tắt ngay sau khi dùng. Dữ liệu vẫn giả lập, không đăng nhập.
- **Các bước khi được phép:** (1) chạy server, ghi IP/port; (2) mở trên iPad,
  kiểm chứng nhanh; (3) tắt server (kill theo PID) sau khi xong.

## Khuyến nghị (chờ Owner quyết)

1. **Luyện tập + mang đi phỏng vấn:** phương án C nếu kiểm chứng iPad thật
   đạt (offline, an toàn nhất); không đạt thì A.
2. **Chia sẻ link xem trước:** phương án A (Vercel preview), xóa preview sau
   phỏng vấn nếu Owner yêu cầu.
3. Trước buổi phỏng vấn trên bất kỳ phương án nào: mở demo → **Reset Demo** →
   vai trò A1, ngôn ngữ VI → diễn thử trọn 7 bước trên chính iPad đó.

Created by Nguyễn Bá Thắng · DEMO — DỮ LIỆU GIẢ ĐỊNH.
