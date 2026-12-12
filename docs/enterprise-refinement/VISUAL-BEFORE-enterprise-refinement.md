# VISUAL QA — BEFORE · HSE PMU Command LNG (Enterprise Refinement)

> Senior Enterprise UX/UI Designer — chụp + đánh giá thị giác, **không sửa code sản phẩm**.
> Baseline: bản làm việc V6.1 tại `repo/index.html` (main `c1f99bca` đang live), CCC nhúng iframe `apps/contractor-command-center/index.html`.
> Ngày chụp: 11/12/2026. Mockup Owner: chưa có — đánh giá theo chuẩn enterprise console (Linear/Stripe/Atlassian-grade: kỷ luật token, mật độ có kiểm soát, 1 accent, hierarchy bằng cỡ chữ/khoảng trắng chứ không bằng màu).

## 1. Phương pháp & phạm vi chụp

- Phục vụ repo qua `python3 -m http.server` cục bộ (để iframe CCC nạp), Chromium headless `chromium-1255`, điều khiển qua CDP (`enterprise/visual-before.js`), deviceScaleFactor = 1, ẩn scrollbar. Server + Chrome kill theo PID sau khi chụp.
- Khổ/chiều cao viewport: **1920×1080, 1440×900, 1280×800, 1180×820, 820×1180, 390×844** (390 bật mobile emulation).
- Hash deep-link `#/<view>`; orgchart bấm tab "Sơ đồ A — Ban HSE" rồi cuộn mindmap vào khung (`orgchart-chart-*`); CCC bấm nút "▶ Trình diễn" trong iframe (`ccc-present-*`, vào được ở cả 6 khổ).
- Full-page (`captureBeyondViewport`) cho 8 màn ở 1440 (`*-1440-full.png`); còn lại viewport — chiều cao hợp lý để đọc được chữ khi soi.
- Kèm đo DOM thật (`shots-before/metrics.json`): `scrollWidth/scrollHeight`, phần tử tràn phải, font-size phổ biến, số button/badge/card trong DOM. **0 lỗi JS** trong suốt lượt chụp.
- Đã mở xem trực tiếp (read image) 23 ảnh chính: dashboard 1920/1440/1280/1180/820/390, orgchart 1440/820, orgchart-chart 1920/1440/390, ccc 1920/1440/820/390, ccc-present 1440/390, raci/criticalrisk/gates/training/nsrplibrary 1440+390.

### Danh sách ảnh — 48 PNG, ~12 MB, tại `enterprise/shots-before/`

| Nhóm | Ảnh |
|---|---|
| dashboard ×6 + full | `dashboard-{1920,1440,1280,1180,820,390}.png`, `dashboard-1440-full.png` |
| orgchart ×6 + full | `orgchart-{1920,1440,1280,1180,820,390}.png`, `orgchart-1440-full.png` |
| orgchart tab chart ×6 | `orgchart-chart-{1920,1440,1280,1180,820,390}.png` |
| ccc workspace trống ×6 + full | `ccc-{1920,1440,1280,1180,820,390}.png`, `ccc-1440-full.png` |
| ccc Present Mode ×6 | `ccc-present-{1920,1440,1280,1180,820,390}.png` |
| raci / criticalrisk / gates / training / nsrplibrary ×2 + full | `{raci,criticalrisk,gates,training,nsrplibrary}-{1440,390}.png` + `{...}-1440-full.png` |
| Số đo | `metrics.json`, `run.log` |

### Số đo nền (trích `metrics.json`)

| Màn | scrollHeight 1440 | scrollHeight 390 | Tràn ngang thật |
|---|---|---|---|
| dashboard | 1.703 | 3.472 | không |
| orgchart | 4.826 | 8.285 | **mindmap UL right = 2.741 @1440; 3.221 @1920; 1.657 @390** (cuộn ngang trong khung) |
| ccc | 900 (=viewport, iframe cuộn riêng) | 844 | không (ngoài) |
| raci | 2.332 | 3.720 | **bảng RACI right = 907 @390** |
| criticalrisk | 4.047 | 6.181 | không |
| gates | 3.266 | 6.834 | không |
| training | 2.465 | 5.490 | không |
| nsrplibrary | 7.287 | 9.826 | **bảng tài liệu right = 717 @390** |

CSS tĩnh (đếm trực tiếp): khối `<style>` chính của `index.html` chứa **120 mã hex khác nhau**, 35 `box-shadow`, 30 `gradient`; border-radius dùng ít nhất 12 giá trị (3/6/7/8/9/10/11/12/14/15/99px/50%); font-size khai báo dày nhất 12px (57 lần), 11px (53), 13px (33), 10px (27) — tức thang chữ thực tế nằm ở 10–14px. CCC `css/app.css` (72 KB) có thêm 35 hex riêng, thang chữ 11,5/12,5/15,5px lệch nửa pixel so với app chính.

Tương phản các cặp chủ đạo (tính WCAG): `#e8f2fc` trên `#081622` = 16,2:1; `#a9c3d1` = 9,9:1; `#7e9cb0` = 6,3:1; `#f4b63a` trên navy = 10,1:1; chữ `#221303` trên amber = 10,0:1. **Tương phản không phải vấn đề** — vấn đề là phân bổ màu và mật độ.

## 2. Verdict tổng

App **không vỡ layout** ở bất kỳ khổ nào (không tràn ngang cấp trang, CCC/Present vào được mọi khổ) và nhận diện navy `#081622` + amber `#f4b63a` + Manrope/Space Grotesk nhất quán ở mức khung. Nhưng ở chuẩn enterprise, bề mặt hiện tại đọc như **"AI-generated dashboard"** vì 5 dấu hiệu lặp khắp nơi: (1) mỗi card một màu cầu vồng, (2) gradient cam→teal ở viền hero, (3) card lồng card 2–3 lớp ở mọi màn, (4) badge/pill/eyebrow chữ hoa giãn cách ở mọi khối, (5) hero + header lặp lại cùng một thông tin ở mọi trang con. Ba lỗi nặng nhất cần sửa trước mọi tinh chỉnh khác:

1. **CRITICAL — Mindmap orgchart không đọc được ở mọi khổ**: cây rộng 1.657–3.221px bị nhét vào khung 338–1.568px, node gốc A1 dính sát mép phải, node bị cắt cả hai phía, giữa khung trống ~40% diện tích. Đây là màn "sơ đồ tổ chức" mà sơ đồ không xem được nếu không vuốt ngang mù.
2. **CRITICAL — CCC có 2 header + 3 pill amber hét cùng lúc** (thanh module ngoài + topbar trong + pill "WORKSPACE", pill "KHÔNG GIAN LÀM VIỆC CÁ NHÂN", nút Trình diễn/VI amber): ở 390px, ~35% viewport đầu là chrome điều hướng trước khi thấy nội dung.
3. **HIGH — Hệ màu mất kỷ luật**: 9 KPI dashboard dùng 7 màu (cyan, xanh dương, tím, đỏ, amber, xanh lá…), legend mindmap 5 màu, thanh phân bổ criticalrisk 5 màu pastel — màu không còn mã hoá ý nghĩa, chỉ trang trí; cộng 120 hex trong CSS chính.

## 3. Lỗi hệ thống (toàn app)

### G1 · CRITICAL — Card lồng card 2–3 lớp ở mọi màn
Quan sát: dashboard hero = card → card schematic → khung SVG; orgchart = panel → callout → bảng; CCC = panel "Hành động tiếp theo" chứa input + nút, panel "Thiết lập dự án" chứa 7 input; gates = card G0 chứa 2 sub-card "01 Câu hỏi / 02 Bằng chứng"; training = panel → callout viền amber → bullet. Mỗi lớp thêm viền + nền lệch nửa tông + padding 16–24px, nên nội dung thật bị đẩy sâu, trang dài 3.266–7.287px @1440.
**Sửa đo được:** tối đa 1 lớp card/màn hình khối; khối con dùng divider `1px #1b2f42` + padding-block 16px thay cho card. Panel: `background:#0c1d2e; border:1px solid #1b2f42; radius:12px; padding:20px`. Bỏ nền/viền của mọi `.callout` lồng trong panel, chỉ giữ thanh trái 3px amber khi là cảnh báo.

### G2 · HIGH — Cầu vồng KPI / màu trang trí không mã hoá
Quan sát: dashboard 9 thẻ "Phạm vi hệ thống" mỗi thẻ một màu số + viền trên cùng màu (35 cyan, 59 cyan, 12 xanh dương, 59 tím, 44 đỏ, 132 đỏ, 7 amber, 7 amber, 100 xanh lá); criticalrisk thanh phân bổ 5 đoạn pastel (xanh/tím/amber/teal/xám) + chấm legend tương ứng; mindmap legend 5 màu; raci badge R amber / A xanh / C-I tím.
**Sửa:** số KPI mặc định `#e8f2fc`; chỉ 2 màu ngữ nghĩa: amber `#f4b63a` = cần chú ý/CTA, đỏ `#f87171` = rủi ro/stop. Bỏ viền-trên màu của KPI card, bỏ icon-chip màu. Thanh phân bổ: 1 màu `#2b4258` + đoạn lớn nhất amber, nhãn số trực tiếp. Legend mindmap: bỏ mã màu theo họ, phân biệt bằng nhãn chữ + độ đậm viền.

### G3 · HIGH — Gradient + glow = vẻ AI-generated
Quan sát: viền trên hero dashboard gradient cam→vàng→teal; CTA amber gradient + bóng phát sáng; nút robot "Trợ lý AI" cam tròn phát sáng góc phải trên mọi màn; logo shield có ảnh chân dung.
**Sửa:** bỏ gradient viền hero (thay `border-top:2px solid #f4b63a` hoặc bỏ hẳn); CTA phẳng `#f4b63a`, `box-shadow:none`; FAB trợ lý thu về nút icon 36×36 trong topbar, bỏ glow. Giữ logo/chân dung (nhận diện Owner) nhưng giảm chiều cao khối brand sidebar từ ~120px xuống 64px.

### G4 · HIGH — Header trang con lặp + "Giới thiệu ▸" ở mọi màn
Quan sát: raci/criticalrisk/gates/training/nsrplibrary/orgchart đều mở đầu bằng cùng một khối: eyebrow "⌘ Tổng quan / ENGLISH KICKER", icon-chip, H1, phụ đề 1 dòng, link amber "Giới thiệu ▸", và hộp 3 số liệu bên phải + dòng "Phạm vi tham chiếu · Không phải trạng thái dự án". Khối này cao ~180px @1440 (~20% viewport) trước nội dung; training còn chồng thêm H1 "Trung tâm đào tạo" + 6 tab pill phía trên khối đó (2 header). Số liệu trong hộp lặp lại ngay bên dưới (criticalrisk: 44/132/16 xuất hiện 2 lần trong cùng viewport).
**Sửa:** header trang con gọn 1 hàng: breadcrumb 12px + H1 24px/1.2 + phụ đề 13px, tổng ≤96px; bỏ hộp 3 số (số đã có trong nội dung) hoặc thu thành 1 dòng meta phải; bỏ "Giới thiệu ▸" (đưa vào phụ đề); training bỏ H1 cấp trên, giữ tab làm điều hướng duy nhất.

### G5 · HIGH — Eyebrow/badge/pill tràn lan, chữ hoa giãn cách quá tay
Quan sát: mọi khối có eyebrow uppercase letter-spacing rộng ("SYSTEM COVERAGE", "HSSE ORGANIZATION & BUDGET", "TRONG MỤC NÀY", "PROJECT ASSURANCE MAP"…), node mindmap meta uppercase giãn cách tới mức vỡ dòng ("BAN HSE · 12 NGƯỜI CAO ĐIỂM · BÁO CÁO GIÁM ĐỐC DỰ ÁN" 3 dòng trong node 260px), tab điều hướng dạng pill bo tròn lớn (orgchart/training/nsrplibrary), chip "59 kết quả", badge mã P1-02… DOM: training 163 phần tử badge/chip, raci 90, nsrplibrary 70 (gồm phần ẩn).
**Sửa:** eyebrow chỉ ở cấp trang, 11px, letter-spacing 0,08em, màu `#7e9cb0`; bỏ eyebrow cấp section. Tab: underline tab (text 14px, padding 10px 2px, gạch chân 2px amber khi active) thay pill. Node meta: sentence-case 12px, letter-spacing 0. Badge chỉ cho trạng thái thật (Đạt/Chưa đạt/Quá hạn), không cho mã/nhãn tĩnh.

### G6 · MEDIUM — Thang chữ dồn 10–14px, hierarchy yếu
Quan sát: body thực tế 13–14px, meta 11–12px, eyebrow 10–11px; H1 trang con ~30px nhưng H2 section chỉ ~17–19px, khoảng cách H1→body không đủ bậc; số KPI 34–40px át nhãn 13px. Ở 390px font body nhảy 16px (đo DOM) nhưng meta vẫn 11px — chênh lệch tăng.
**Sửa — thang cố định:** Display 28/1.15 (Space Grotesk 600), H2 18/1.3, H3 15/1.35, Body 14/1.55, Small 13/1.5, Meta 12/1.45 màu `#a9c3d1`, cấm <12px cho chữ đọc (chỉ số trục biểu đồ được 11px). Số KPI 28px tabular-nums.

### G7 · MEDIUM — Sidebar: nhóm thu gọn gây khoảng chết; rail 820 vỡ nhãn
Quan sát: @1440 sidebar 248px nhưng chỉ 3 mục của nhóm đang mở, 4 nhóm còn lại là dòng tiêu đề + ▸, nửa dưới sidebar trống tới hộp "KHUNG QUẢN TRỊ ĐỀ XUẤT" ghim đáy. @820 rail ~88px: nhãn nhóm vỡ từng từ ("TỔNG / QUAN", "ĐIỀU / HÀNH / DỰ ÁN", "HỆ / THỐNG / QUẢN / TRỊ") và mục con thu thành icon + nhãn 10px ("Pháp lý", "Sơ đồ HSSE", "RACI"). Topbar @820 còn một nút pill trống không nhãn (nút "Đọc tập trung" mất chữ).
**Sửa:** sidebar 232px, mở sẵn tất cả nhóm (16 mục vừa 1 màn 900px nếu item cao 36px), bỏ accordion; hoặc giữ accordion nhưng item 36px + nhóm cách nhau 20px. Breakpoint rail: ≤1024 ẩn sidebar thành drawer (như 390), **không** dùng rail nhãn vỡ; nếu giữ rail thì 64px icon-only + tooltip, cấm nhãn chữ. Kiểm tra nút topbar mất nhãn @820.

### G8 · MEDIUM — Topbar quá nhiều nút, 3 kiểu nút cùng hàng
Quan sát: Tìm nhanh (input giả) + Trình chiếu (viền amber) + theme (icon) + Đọc tập trung (nền) + fullscreen (icon) + Trợ lý AI (pill viền cam) + robot tròn cam = 7 phần tử, 4 kiểu thị giác. @390 topbar còn Menu + search + theme + fullscreen + robot, tiêu đề trang bị cắt "SƠ ĐỒ TỔ CH…", "VAI TRÒ & T…", "CRITICAL RI…".
**Sửa:** topbar còn: breadcrumb/trang hiện tại (trái) — Tìm nhanh (⌘K) + Trình chiếu + menu ⋯ gộp theme/fullscreen/đọc tập trung/trợ lý. @390: bỏ tiêu đề lặp trong topbar (H1 đã có trong trang), chỉ Menu + Tìm + ⋯.

### G9 · MEDIUM — Radius/shadow không token hoá
Quan sát: radius 6/7/8/9/10/11/12/14/15/99px lẫn lộn (card 12–14, input 8–10, chip 6, pill 99, node 12); bóng đổ nhiều cấp độ mờ khác nhau trên nền tối gần như không thấy nhưng làm viền "bẩn".
**Sửa:** 3 mức duy nhất — `--r-sm:6px` (chip/input nhỏ), `--r-md:10px` (button/input/card con), `--r-lg:14px` (panel/modal); pill 999px chỉ cho badge trạng thái. Bỏ box-shadow trên nền tối, phân lớp bằng nền: `--bg:#081622; --surface:#0c1d2e; --surface-2:#102335; --border:#1b2f42; --border-strong:#2b4258`.

### G10 · LOW — Nhất quán thuật ngữ Anh/Việt lẫn lộn trong nhãn thị giác
Quan sát: "SYSTEM COVERAGE / Phạm vi hệ thống", "Critical Risks/Critical Controls" cạnh "Nhóm pháp lý", "Workspace/Passport 360°/Document Register" trong sidebar CCC, "Risk Register CSV", "Gate Map/Gate Register". Không sai chuyên môn nhưng làm bề mặt trông như ghép từ nhiều template.
**Sửa:** quy tắc 1 dòng: nhãn điều hướng + tiêu đề = tiếng Việt; thuật ngữ chuẩn ngành giữ tiếng Anh kèm nghĩa lần đầu (Critical Control, PTW, NCR). Eyebrow tiếng Anh bỏ hẳn (G5).

## 4. Theo màn hình

### 4.1 Dashboard (`dashboard-*`)
- **HIGH — Hero chiếm ~45% viewport @1440/1920 nhưng nội dung mỏng**: trái là H1 2 dòng + CTA + "Giới thiệu", dưới trống ~120px; phải là card schematic lồng card, chữ trong SVG ("ASSET LIFECYCLE", "HSE ASSURANCE · DESIGN → OPERATIONS", nhãn TIẾP NHẬN/KHO LNG…) ở 1440 đã nhỏ ~9–10px, @390 **không đọc được** (schematic thu còn ~300px rộng). Hero @390 ăn trọn viewport đầu — KPI đầu tiên không thấy nếu không cuộn.
  *Sửa:* hero cao tối đa 320px @≥1280, 240px @390; schematic bỏ khung card ngoài, nhãn SVG tối thiểu 11px ở khổ đích, @390 thay schematic bằng 1 dòng chuỗi "Tiếp nhận → Kho LNG → Tái hoá khí → Phát điện → Lưới điện" dạng text. Bỏ khoảng trống dưới CTA bằng cách đưa 3 số liệu chính (12 người · 39,5 tỷ · 59 tài liệu) vào hero thay hộp phải.
- **HIGH — Lưới KPI 9 thẻ**: hàng 6 + hàng 3 để trống nửa hàng dưới @1440/1920; mỗi thẻ icon-chip + mũi tên → + số to + nhãn, cao ~132px cho 1 con số. @1180/1280 lưới 3 cột × 3 hàng đều hơn nhưng thẻ vẫn rỗng ruột (số + nhãn chiếm 40% chiều cao thẻ).
  *Sửa:* 9 thẻ → bảng chỉ số 1 panel, lưới 3×3 ô chia bằng divider, mỗi ô cao 76px: nhãn 12px trên, số 28px dưới, bỏ icon/mũi tên/màu. Hoặc giữ card nhưng cao 96px, padding 16px.
- **MEDIUM — "Chi tiết ▸" là một thanh panel rỗng** full-width dưới KPI, trông như lỗi render. *Sửa:* text-link 13px amber, không nền/viền.
- **MEDIUM — Sidebar brand + "CREATED BY: NGUYỄN THẮNG" pill + hộp LNG NGHI SƠN** chiếm ~280px chiều cao trước menu. *Sửa:* brand 64px, bỏ pill created-by khỏi sidebar (đã có ở footer/CCC), hộp dự án thu 1 dòng.

### 4.2 Orgchart + tab chart (`orgchart-*`, `orgchart-chart-*`)
- **CRITICAL — Mindmap không fit khung ở mọi khổ**: container 1.568×601 @1920 nhưng cây rộng 3.221px; @1440 khung 1.088, cây 2.741; @390 khung 338, cây 1.657. Node A1 (gốc) nằm sát mép phải, các node con bị cắt ở mép trái ("…ó Trưởng ban HSE") và mép phải (Z1/Z2 cắt), vùng giữa-trên trống lớn vì gốc lệch phải, đường nối 1px màu mờ gần như mất trên nền. Người xem không biết phải vuốt ngang (chỉ có dòng chữ nhỏ "Vuốt ngang để xem đủ cây →" ở đáy @1920). Node cao không đều, node Z1 trống nửa dưới, meta uppercase giãn cách vỡ 3 dòng.
  *Sửa đo được:* cây phải **fit-to-width mặc định** ở ≥1180 (scale-to-fit, node tối thiểu 168×64, chữ node 13px, meta 12px sentence-case); gốc A1 căn giữa trên; connector 1,5px `#2b4258`, góc vuông bo 8px; thêm minimap hoặc nút zoom +/−/fit góc khung; @390 chuyển cây thành danh sách cây dọc (indent 16px/cấp, node full-width cao 56px) thay vì mindmap ngang. Tiêu chí nghiệm thu: ở 1440 thấy đủ A1 + toàn bộ node cấp 2 không cuộn ngang.
- **HIGH — Trước khi tới sơ đồ phải qua 3 khối**: 5 tab pill + header trang + panel "Chọn phương án" (đoạn văn 3 dòng + 2 nút) + panel mindmap mở đầu bằng 2 đoạn giải thích + legend. Sơ đồ thật bắt đầu dưới fold @1440.
  *Sửa:* gộp chọn phương án thành segmented control 1 hàng cạnh tab; đoạn giải thích thu vào tooltip/accordion "Về sơ đồ này"; legend 1 hàng 12px ngay trên khung cây.
- **MEDIUM — Tab pill @390 vỡ 2 hàng, mỗi pill cao ~52px**, chiếm 110px. *Sửa:* tab underline cuộn ngang 1 hàng (G5).
- **MEDIUM — Hộp số header "12 / 5 / 39,5 tỷ"** nhãn phụ vỡ dòng ("Nhân sự Ban HSE (cao điểm)" 2 dòng, "VND · 36 tháng + dự phòng 10%" 2 dòng) làm hộp cao lệch. *Sửa:* theo G4, bỏ hộp.

### 4.3 CCC workspace trống (`ccc-*`)
- **CRITICAL — Hai header chồng nhau**: thanh module ngoài ("← Thoát module · Điều hành dự án / Contractor Command Center" + pill WORKSPACE + "Mở toàn màn hình") rồi topbar trong (logo + tên + pill amber 2 dòng + Created by + VI/EN + select vai trò + Trình diễn + Backup/Khôi phục @1920). @390: thanh ngoài + tên + hàng VI/EN/select/Trình diễn + pill amber full-width + Created by + Menu/Workspace = ~300px chrome/844px viewport.
  *Sửa:* khi nhúng iframe, ẩn thanh module ngoài hoặc thu thành 1 nút "← Tổng quan" 32px góc trái trong topbar CCC; pill trạng thái dữ liệu thu thành chấm + text 12px "Dữ liệu trên thiết bị" cạnh tên, **không nền amber**; VI/EN thành text-toggle; chỉ nút Trình diễn giữ amber. Mục tiêu: chrome ≤112px @1440, ≤128px @390.
- **HIGH — Banner cảnh báo kem/vàng nhạt** ("Dữ liệu trên thiết bị này (IndexedDB…)") là khối sáng nhất màn hình, át cả CTA; lặp ý với pill amber phía trên và dòng phụ đề dưới H1 (3 lần nói "dữ liệu trên thiết bị" trong 1 viewport).
  *Sửa:* banner thành dòng info nền `#102335`, viền trái 3px amber, chữ 13px `#c2d7e3`, 2 dòng tối đa, có nút đóng (nhớ trạng thái); xoá pill + rút phụ đề còn "Bắt đầu từ trống — nhập dữ liệu thật của dự án."
- **HIGH — Form "Thiết lập dự án" 5–7 cột @1440/1920**: input rộng ~220px nhưng nhãn dài vỡ dòng lệch hàng ("Định biên HSSE thực tế (do người dùng nhập)" 2 dòng đẩy input xuống thấp hơn hàng), 7 input trống trắng (nền tối, viền sáng) trông như bảng tính chưa điền; nút "Lưu thiết lập dự án" teal `#0e7c86` là màu thứ 3 ngoài hệ navy/amber.
  *Sửa:* lưới form tối đa 3 cột @≥1280, 2 cột @820, 1 cột @390; nhãn 12px trên input, input cao 40px, `align-items:start` + nhãn `min-height:32px` để hàng thẳng; nút lưu amber (primary duy nhất) hoặc navy viền — bỏ teal khỏi toàn CCC.
- **MEDIUM — "Hành động tiếp theo" là danh sách đánh số có link xanh** trong panel, dưới là ô tìm kiếm full-width + nút "Tìm trong workspace" nằm riêng hàng trái. *Sửa:* 5 bước thành checklist hàng ngang/stepper nhỏ; ô tìm + nút cùng hàng (input flex-1, nút 40px), hoặc bỏ ô tìm ở trang trống (chưa có dữ liệu để tìm).
- **MEDIUM — Sidebar CCC 2 dòng/mục** (tên + mô tả 11px) × ~13 mục + 2 tiêu đề nhóm = rất dài, mục "Hiện trường/Khắc phục" mô tả vỡ 2–3 dòng. *Sửa:* 1 dòng/mục 36px, mô tả thành tooltip; nhóm cách nhau 16px.
- **LOW — Thẻ số 0/N/A @1920** ("0 Nhà thầu đã đăng ký Xem →") hàng loạt số 0 chiếm diện tích khi workspace trống. *Sửa:* trạng thái trống gộp 1 panel "Chưa có dữ liệu — bắt đầu bằng Đăng ký nhà thầu" + CTA, ẩn lưới số 0.

### 4.4 CCC Present Mode (`ccc-present-*`)
- Màn **sạch nhất app**: 1 cột căn giữa ~1.160px, stepper 7 bước rõ, thẻ số 4 cột, cảnh báo list. Giữ cấu trúc này làm chuẩn cho các màn khác.
- **HIGH — 4 nút điều khiển trình diễn** (Tạm dừng / Diễn lại từ đầu / Khôi phục dữ liệu gốc / Kết thúc) nằm trên stepper, chữ dài, nút đỏ viền — cạnh tranh với nội dung bước 1; @390 thành lưới 2×2 cao ~120px trước nội dung.
  *Sửa:* gộp vào menu "⋯ Trình diễn" góc phải, chỉ giữ "Kết thúc" text-link; @390 stepper chỉ hiện số (ẩn nhãn bước, nhãn hiện ở tiêu đề "Bước 1/7 — …").
- **MEDIUM — Stepper nhãn bước vỡ dòng không đều** ("Phát hiện kiểm soát mất hiệu lực" 2 dòng, "Dừng việc — khắc phục — khôi phục" 2 dòng, các nhãn khác 1 dòng) làm hàng nhãn lệch baseline. *Sửa:* nhãn tối đa 2 từ ("Tổng quan", "Huy động", "Thi công", "Mất hiệu lực", "Khắc phục", "Scorecard", "Bộ máy") hoặc `min-height:32px` căn trên.
- **MEDIUM — Thẻ cảnh báo viền đỏ hàng loạt** (4/8 thẻ viền hồng) + số đỏ: đỏ mất tính khẩn cấp. *Sửa:* viền thẻ mặc định `#1b2f42`, chỉ số đỏ + chấm đỏ 8px cạnh nhãn cho thẻ vi phạm ngưỡng.
- **LOW — Footer present** chữ 11–12px dài 2 dòng + "Created by" lặp. *Sửa:* 1 dòng meta 12px.

### 4.5 RACI (`raci-*`)
- **HIGH — Bảng RACI @390 rộng 907px** trong khung 390 (cuộn ngang, không dấu hiệu). *Sửa:* @≤768 bảng thành card theo hàng mục (tên mục + 4 chip R/A/C/I), hoặc cột đầu sticky + bóng mép phải báo cuộn.
- **MEDIUM — Khối định nghĩa R/A/C-I** 3 cột nhưng C/I gộp 1 cột lệch nhịp (R, A, C/I), badge màu khác nhau, dưới là callout xám-nâu khác tông nền. *Sửa:* 4 ô đều nhau chia divider, ký tự R/A/C/I 20px Space Grotesk amber/xám, bỏ badge màu, callout theo G1.
- **MEDIUM — Sơ đồ phân công**: select full-width ~820px, hộp "Hạng mục quản trị" căn giữa nhưng 4 cột A/R/C/I bên dưới thẻ lồng thẻ (chip chữ cái + hàng tên + ký tự lặp phải). *Sửa:* select rộng 420px; hàng tên bỏ ký tự lặp ở phải; cột dùng divider thay card.

### 4.6 Critical Risk (`criticalrisk-*`)
- **HIGH — Trùng số 2 lần trong 1 viewport** (header 44/132/16 rồi panel ngay dưới lặp 44/132/16 cỡ lớn hơn). *Sửa:* bỏ hộp số header (G4).
- **MEDIUM — Thanh phân bổ pastel 5 màu** không nhãn số trên đoạn, phải dò legend 2 cột bên dưới (thẻ legend lại là card có mũi tên). *Sửa:* G2 — 1 màu + nhãn "An toàn thi công · 12" trực tiếp dưới đoạn, bỏ card legend.
- **MEDIUM — Hàng nút lọc** "Tất cả 44 rủi ro" amber đặc + 2 nút viền, rồi accordion hàng dài; tổng 124 button trong DOM. *Sửa:* segmented control 1 hàng, đếm số trong nhãn tab.
- **LOW — Thanh "Yêu thích mục này / Đọc tập trung / CR01 · …"** trên header là chrome lạ chỉ màn này có. *Sửa:* đưa vào menu ⋯ topbar (G8), nhất quán mọi màn.

### 4.7 Gates (`gates-*`)
- **MEDIUM — Gate map 7 mốc** @1440 đẹp và rõ (điểm sáng), nhưng nhãn dưới mốc vỡ 2 dòng không đều, chữ 12px; @390 lưới 3 cột × 3 hàng mất đường nối ngang — không còn cảm giác tuyến tính G0→G6. *Sửa:* @390 timeline dọc (chấm + đường dọc trái, nhãn phải); @1440 nhãn `min-height:32px`.
- **MEDIUM — Card G0/G1 lồng 2 sub-card đánh số** "01 · CÂU HỎI PHẢI TRẢ LỜI / 02 · BẰNG CHỨNG" eyebrow giãn cách. *Sửa:* G1 — divider + nhãn 12px sentence-case.
- **LOW — "Go / Hold" trong hộp số header** vỡ 2 dòng làm hộp cao hơn 2 ô số. *Sửa:* bỏ hộp (G4).

### 4.8 Training (`training-*`)
- **HIGH — Hai header + 6 tab pill** trước nội dung (H1 "Trung tâm đào tạo" + đoạn mô tả + 6 pill + header trang con + hộp số). @390 6 pill vỡ thành 5 hàng cao ~300px — nội dung đầu tiên ở dưới fold.
  *Sửa:* 1 H1 + tab underline cuộn ngang; bỏ header trang con khi đã ở tab "Tổng quan học tập".
- **MEDIUM — Callout trạng thái viền amber + chữ amber đậm 2 dòng** ("Trạng thái: Bản dự thảo… Người soạn: Nguyễn Bá Thắng · 12/2026") hét hơn H2. *Sửa:* dòng meta 13px, amber chỉ ở từ "Bản dự thảo".
- **MEDIUM — Bullet nguyên tắc** hàng dài full-width ~1.080px @1440 (dòng >140 ký tự). *Sửa:* cột chữ tối đa 760px cho văn bản dài toàn app.

### 4.9 NSRP Library (`nsrplibrary-*`)
- **HIGH — Bảng tài liệu**: cột "Mã QT" hẹp làm "LNG-0001" vỡ 2 dòng, cột "Mã gốc" mono vỡ "S-000-1654- / 0001V_0_0010", link "Đọc HTML ↗" vỡ dòng, cột "Chi tiết" 2 nút xếp dọc ("Xem →" + "Bài giảng riêng" vỡ 2 dòng) làm mỗi hàng cao ~110px — 59 tài liệu = trang 7.287px. @390 bảng rộng 717px cuộn ngang.
  *Sửa:* cột mã `white-space:nowrap` + rút gọn mã gốc còn "…-0001V" (title đầy đủ khi hover); hàng cao mục tiêu 56px; 1 nút "Xem" + menu ⋯ cho "Bài giảng"; @390 card list (mã + tên + meta 1 dòng).
- **MEDIUM — Thanh lọc** (input + select + chip "59 kết quả") nằm trong panel riêng lồng panel danh mục. *Sửa:* 1 hàng lọc không panel, chip kết quả thành text 13px phải.
- **LOW — Sidebar mục active** "Thư viện quy trình thi công" vỡ 2 dòng, cao gấp đôi mục khác. *Sửa:* nhãn sidebar rút "Thư viện quy trình" (tên đầy đủ ở H1).

## 5. Theo khổ màn hình

| Khổ | Nhận định |
|---|---|
| 1920 | Nội dung không có max-width rõ: CCC form 7 cột, thẻ số kéo dài; dashboard hero trống trái nhiều nhất; mindmap vẫn tràn (3.221px). Cần content max-width 1.440px căn giữa (CCC/Present đã ~1.160–1.440, app chính chưa). |
| 1440 | Khổ "chuẩn" hiện tại — mọi lỗi hệ thống thấy rõ nhất; header trang con + hero đẩy nội dung chính xuống dưới fold ở orgchart/training. |
| 1280 | Gần như 1440 thu nhỏ, KPI 3 cột đều hơn; schematic hero chữ bắt đầu khó đọc. Không lỗi riêng. |
| 1180 | Sidebar đầy đủ vẫn giữ, nội dung ~900px: KPI 3 cột ổn; CCC topbar bắt đầu chật (pill 2 dòng). Nên là breakpoint chuyển sidebar → drawer ở ≤1180 thay vì giữ 248px. |
| 820 | **Khổ yếu nhất**: rail sidebar nhãn vỡ từng từ, nút topbar trống nhãn, tab pill orgchart vỡ hàng, CCC chrome 3 hàng. iPad dọc là thiết bị trình diễn thật — phải sửa breakpoint này trước. |
| 390 | Không tràn cấp trang (tốt), nhưng: tiêu đề topbar bị cắt mọi màn; tab pill vỡ nhiều hàng (training 5 hàng); bảng raci/nsrplibrary cuộn ngang không dấu hiệu; mindmap vô dụng; hero dashboard ăn trọn viewport; bottom tab bar 5 mục chữ 12px không icon — chạm được nhưng khó phân biệt trạng thái active (chỉ đậm màu). |

## 6. Backlog sửa — thứ tự ưu tiên, tiêu chí nghiệm thu đo được

**P0 (chặn enterprise-grade):**
1. Mindmap fit-to-width + gốc căn giữa + zoom/fit; @390 cây dọc. *Nghiệm thu: orgchart-chart-1440 thấy đủ cấp 2 không cuộn ngang; node chữ ≥13px.*
2. CCC 1 header khi nhúng iframe; pill amber → text meta; banner cảnh báo thu gọn/đóng được. *Nghiệm thu: chrome CCC ≤112px @1440, ≤128px @390; chỉ 1 phần tử nền amber/viewport.*
3. Bỏ cầu vồng KPI/legend/thanh phân bổ → số `#e8f2fc`, amber CTA, đỏ rủi ro. *Nghiệm thu: dashboard-1440 chỉ còn navy/amber/đỏ ngữ nghĩa; đếm hex trong CSS chính ≤40.*
4. Header trang con ≤96px, bỏ hộp 3 số + "Giới thiệu ▸" + eyebrow section. *Nghiệm thu: nội dung chính của raci/gates/training bắt đầu trong 200px đầu @1440.*

**P1:**
5. Card 1 lớp (G1) + token nền/viền/radius (G9) áp toàn app + CCC dùng chung token (bỏ teal, bỏ thang 11,5/12,5px).
6. Breakpoint ≤1180 sidebar drawer, xoá rail 820; sửa nút topbar mất nhãn @820; topbar gộp ⋯ (G8).
7. Tab pill → underline tab cuộn ngang; bảng @390 → card list (raci, nsrplibrary); hàng bảng thư viện ≤56px.
8. Hero dashboard ≤320px, schematic nhãn ≥11px / thay text @390; KPI panel divider 76px/ô.

**P2:**
9. Thang chữ G6, cột văn bản ≤760px, stepper present nhãn ngắn, thẻ đỏ present chỉ chấm + số, trạng thái trống CCC gộp 1 panel, thuật ngữ G10.

## 7. Điểm giữ nguyên (đừng sửa mất)

- Tương phản chữ/nền tốt (meta 6,3–9,9:1), navy/amber nhận diện rõ, Manrope/Space Grotesk hợp ngành.
- Không tràn ngang cấp trang ở mọi khổ; bottom tab bar mobile có mặt; Present Mode cấu trúc 1 cột là chuẩn mực nội bộ.
- Gate map @1440, stepper present, hộp số header (khi đứng riêng) là các khối sạch — vấn đề là lặp lại, không phải bản thân khối.

---
*Ảnh: `enterprise/shots-before/` (48 PNG + `metrics.json`). Script chụp tái lập: `enterprise/visual-before.js` (chạy lại cho vòng After để so cùng điều kiện). Không sửa code sản phẩm trong vòng này.*
