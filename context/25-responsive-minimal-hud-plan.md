# 25 — Minimal Icon-First HUD & Responsive Plan (Desktop / iPad / Mobile)

## 2026-12-31 13:55 — Audit & Test Results

### User Feedback
- Giao diện hiện tại có quá nhiều nút bấm cùng lúc.
- Các lựa chọn như **thời tiết** (`weather`) và **phong cảnh / vùng đất** (`biome`) chỉ cần hiển thị **icon** gọn gàng thay vì nhãn chữ dài.
- Cần đánh giá diện tích bị chiếm trên mobile, iPad và desktop, rồi lên kế hoạch cải thiện cho tất cả thiết bị.

### Live Browser Measurements (Orca Browser)

| Viewport | Thiết bị đại diện | Số nút hiện cùng lúc | Top HUD | Dock (Biome + Weather) | Touch Controls | Tổng chiều cao UI | Vấn đề chính |
| --- | --- | ---: | --- | --- | --- | ---: | --- |
| `1280×720` | Desktop / Laptop | **20** (12 top + 8 dock) | 1 hàng (`35px`, `6.5%`) | 1 hàng (`36px`, rộng `641px`) | Ẩn | `~11.5%` | Quá nhiều nhãn chữ trên màn hình, mất chất "dạo bước yên bình". |
| `1024×768` | iPad ngang | **20** | **2 hàng** (`70px`, `10.7%`) | 1 hàng (`36px`, `641px`) | Ẩn | `~15.4%` | Top bar bị gãy thành 2 hàng lệch nhau. |
| `768×1024` | iPad dọc (touch) | **24** (12 top + 8 dock + 4 touch) | **2 hàng** (`70px`, `8.0%`) | **2 hàng** (`81px`, rộng `384px`) | Hiện (`~72px`) | `~22.9%` | Quá nhiều nút ở cả cạnh trên lẫn cạnh dưới. |
| `390×844` | iPhone 15 | **24** | **4 hàng** (`134px`, `16.9%`) | **2 hàng** ở trên (`63px`, đáy `217px`) | Hiện (`72px`, `8.5%`) | **`34.3%`** | **6 hàng pill** ở nửa trên, che mặt trời và mây; tốn > 1/3 màn hình. |
| `375×667` | iPhone SE | **24** | **4 hàng** (`134px`) | **2 hàng** ở trên (`63px`, đáy `217px`) | Hiện (`72px`, `10.8%`) | **`43.4%`** | Gần một nửa màn hình là nút bấm, che kín bầu trời phía trên. |

### Root Cause
1. Toàn bộ 12 nút trên `.hud-top` và 8 nút trong `.dock-stack` đều hiển thị chữ đầy đủ (`white-space: nowrap`) ở mọi kích thước màn hình.
2. Không có gom nhóm (progressive disclosure) cho các công cụ phụ (`Chuyện ngắn`, `Buông bỏ`, `Dịu mắt`, `Cảm xúc`, `Thông tin`, `Ngôn ngữ`).
3. Trên mobile (`max-width: 760px`), `.dock-stack` bị đẩy lên trên ngay dưới `.hud-top` 4 hàng, tạo thành khối 6 hàng pill đè trực tiếp lên bầu trời, mặt trời và mây.
4. Trên iPad (`768×1024` & `1024×768`), chưa có bố cục icon-only riêng nên cả `.hud-top` và `.dock-stack` đều bị gãy 2 hàng.

## Proposed Redesign Plan (Icon-First + Progressive Disclosure)

### 1. Nguyên tắc thiết kế
- **Tối đa không gian cảnh vật**: Trên mọi thiết bị, ít nhất **88–92%** màn hình phải dành cho thế giới 2D.
- **Icon-first với `aria-label` & `title`**: Các nhóm chọn nhanh (`Thời gian`, `Vùng đất`, `Thời tiết`) dùng icon SVG/emoji sắc nét, tối giản, có trạng thái `is-active` nổi bật và `tooltip` khi hover trên desktop.
- **Progressive Disclosure (Ẩn công cụ phụ vào ngăn gọn)**: Tách rõ 2 nhóm:
  - **Nhóm thường dùng (hiện trực tiếp)**: Tự dạo, Âm thanh, Thời gian (icon), Vùng đất (icon), Thời tiết (icon), Nút mở rộng Menu (`☰` / `⋯`).
  - **Nhóm phụ (gọn trong popover Menu / More)**: Nhịp thở, Cảm xúc, Chuyện ngắn, Buông bỏ, Dịu mắt, Ngôn ngữ (`VI/EN`), Thông tin hỗ trợ (`i`).
- **Giữ nguyên 100% logic JS**: Giữ nguyên ID (`#btn-audio`, `#btn-breath`, `#btn-story`, `#btn-release`, `#btn-mood`, `#btn-soft`, `#btn-support`, `#btn-lang`, `#btn-autowalk`) và `data-time-btn` / `data-biome-btn` / `data-weather-btn`; chỉ thêm 1 nút toggle `#btn-menu` cho drawer/popover trên iPad & mobile (và tùy chọn trên desktop).

### 2. Bộ icon đề xuất (không cần tải thêm asset ngoài)
Dùng **inline SVG nét mảnh đồng bộ (`stroke-width: 1.8`, `18×18px`)** để đẹp sắc nét trên cả Retina iOS/iPadOS lẫn Windows/Android (không bị lệch font emoji giữa hệ điều hành):
- **Khung giờ (`time`)**:
  - Bình minh (`dawn`): Mặt trời mọc 🌅 (SVG sunrise)
  - Hoàng hôn (`sunset`): Mặt trời lặn 🌇 (SVG sunset)
  - Đêm trăng (`night`): Trăng lưỡi liềm 🌙 (SVG moon)
- **Vùng đất (`biome`)**:
  - Thảo nguyên (`meadow`): Lá/cỏ (SVG sprout/leaf)
  - Sa mạc (`desert`): Xương rồng/cồn cát (SVG cactus/dunes)
  - Núi tuyết (`snow`): Núi tuyết (SVG mountain + snow cap)
  - Rừng thu (`autumn`): Lá phong/cây thu (SVG maple leaf)
- **Thời tiết (`weather`)**:
  - Quang (`clear`): Mặt trời (SVG sun)
  - Mưa nhẹ (`rain`): Đám mây mưa (SVG cloud-rain)
  - Gió lá (`windy`): Luồng gió (SVG wind)
  - Sương mù (`mist`): Sương mù (SVG fog lines)
- **Công cụ trên Top Bar**:
  - Tự dạo: Play/Pause icon
  - Âm thanh: Loa icon
  - Nhịp thở: Vòng tròn/phổi icon
  - Menu phụ: Grid/Sliders hoặc `⋯`

### 3. Bố cục tối ưu theo từng thiết bị

| Thiết bị | Top Bar (1 hàng duy nhất!) | Bottom Dock | Menu / Panel phụ | Chiều cao UI ước tính |
| --- | --- | --- | --- | ---: |
| **Desktop (`> 1120px`)** | Trái: Logo nhỏ + 3 icon giờ. Phải: Tự dạo, Âm thanh, Nhịp thở, Cảm xúc (icon), Chuyện ngắn (icon), Buông bỏ (icon), Dịu mắt (icon), `i`, `VI`. *(Giảm từ 12 pill chữ dài → thanh 1 hàng thanh thoát).* | 1 pill dock duy nhất ở giữa dưới gồm **4 icon vùng đất · dấu ngăn · 4 icon thời tiết** (rộng ~`300px` thay vì `641px`!). Hover hiện tooltip tên. | Popover mở ngay dưới nút tương ứng. | **`~10%`** (gọn hơn ~50% chiều rộng dock) |
| **iPad (`768px – 1120px`)** | **1 hàng duy nhất (`~44px`)**: Trái: chấm logo + 3 icon giờ. Phải: Tự dạo (icon), Âm thanh (icon), Nhịp thở (icon), Cảm xúc (emoji), Menu `⋯` (chứa Chuyện ngắn, Buông bỏ, Dịu mắt, `VI`, `i`). | 1 pill icon dock gọn ở giữa dưới (giữa 2 cụm nút touch khi iPad ở chế độ chạm): `4 icon vùng đất · 4 icon thời tiết` (~`300px`, vừa khít giữa 2 bên nút `◀ ▶` và `☾ ↑`!). | Popover Menu `⋯` thả xuống góc phải trên. | **`~12–13%`** (giảm từ `22.9%`) |
| **Mobile (`< 768px`)** | **1 hàng duy nhất (`~44px`, đáy `52px`)**: Trái: 3 icon giờ gọn (hoặc nút đổi giờ icon duy nhất). Phải: Tự dạo (icon), Âm thanh (icon), Cảm xúc (emoji), Menu `⋯` (chứa Nhịp thở, Chuyện ngắn, Buông bỏ, Dịu mắt, `VI`, `i`). | **1 thanh icon mỏng gọn** ngay phía dưới top bar (hoặc gộp 2 nút pill tròn `🌿` + `☀️` mở popover chọn nhanh 4 cảnh / 4 thời tiết, để **bầu trời sạch 100%**!). Đề xuất tốt nhất: 1 thanh icon **1 hàng** sát giữa cạnh dưới trên nút touch, hoặc **2 nút pill nổi `Cảnh` / `Thời tiết`** mở mini-bar. | Bottom sheet / popover gọn cho `Menu ⋯`, `Nhịp thở`, `Chuyện ngắn`, `Buông bỏ`, `Cảm xúc`. | **`~14–16%`** (giảm từ **`34.3%`–`43.4%`**!) |

### 4. Điểm nhấn UX trên Mobile & iPad
- **Chạm tay dễ dàng (Touch target)**: Icon button trên touch có kích thước tối thiểu `36–40px` (hit area rộng, không sát mép).
- **Tránh che mặt trời/mây**: Không bao giờ xếp 6 hàng pill ở nửa trên màn hình nữa. Trên mobile, top bar tối đa `1 hàng` (`<= 52px`).
- **Tự động đóng gọn**: Khi chọn vùng đất / thời tiết / công cụ từ menu phụ, menu có thể đóng hoặc giữ phản hồi thị giác rõ ràng (`is-active` + tooltip/nhãn nhỏ thoáng qua 1.5s ở vị trí an toàn như "Rừng thu · Mưa nhẹ").
- **Hỗ trợ cả 2 ngôn ngữ VI/EN**: Mọi icon đều có `aria-label` và `title` cập nhật theo `i18n` trong `app.js`.
- **An toàn `env(safe-area-inset-*)`**: Đảm bảo trên iPhone có notch/Dynamic Island và home indicator.

### 5. Checklist thực hiện (sau khi user duyệt)
1. **CSS & Icons (`index.html`, `styles.css`)**: Thêm bộ SVG icon mảnh đồng bộ cho time / biome / weather / actions; thêm nút `#btn-menu` và popover `#panel-menu`.
2. **Responsive breakpoints**: Tách rõ `> 1120px` (desktop), `768–1120px` (iPad ngang/dọc), `< 768px` (mobile), cộng thêm `< 420px` (iPhone SE/mini).
3. **JS nhỏ gọn (`app.js`)**: Wire `#btn-menu` (mở/đóng như các `.hud-panel` khác, hỗ trợ Escape & outside click) và cập nhật `title`/`aria-label` song ngữ cho nút icon + tùy chọn toast ngắn khi đổi cảnh/thời tiết trên mobile.
4. **Kiểm thử trực quan bằng Orca Browser**: Chụp lại ảnh và đo `%` chiều cao UI ở đủ 5 viewport (`1280×720`, `1024×768`, `768×1024`, `390×844`, `375×667`), đảm bảo 0 overflow, 0 overlap, bầu trời thoáng đãng.

## 2026-12-31 13:57 — Implementation & Verification Log (Kiểu A)

User selected **Kiểu A** (1 hàng 8 icon mỏng: `4 vùng đất · dấu ngăn · 4 thời tiết` nằm gọn ngay phía trên cụm nút chạm trên mobile, và căn giữa giữa 2 cụm nút chạm trên iPad dọc).

### Changes Made
- `index.html`:
  - Chuyển `.time-pills`, `.biome-dock`, `.weather-dock`, `#btn-audio`, `#btn-autowalk`, `#btn-menu` sang inline SVG nét mảnh đồng bộ (`stroke-width: 1.85`), giữ nguyên `data-i18n-aria` và `data-i18n-title` song ngữ VI/EN.
  - Gộp `.biome-dock` + `.weather-dock` vào 1 pill duy nhất `.unified-dock` có `.dock-divider`.
  - Gom `Nhịp thở`, `Chuyện ngắn`, `Buông bỏ`, `Dịu mắt`, `Hỗ trợ`, `VI/EN` vào popover `#panel-menu` (mở từ nút `⋯` `#btn-menu`). Giữ nguyên toàn bộ ID & event listener gốc.
  - Thêm `#scene-toast` hiển thị nhãn thoáng qua (`1.7s`) khi đổi vùng đất, thời tiết hoặc khung giờ.
  - Bump cache-busting query string: `styles.css?v=20261231h`, `app.js?v=20261231i`.
- `styles.css`:
  - Thêm style `.ui-icon`, `.icon-only-btn`, `.unified-dock`, `.dock-divider`, `.panel-menu` (lưới 2×2 + footer), `.scene-toast`.
  - Responsive rules đảm bảo `.hud-top` **luôn 1 hàng duy nhất (`flex-wrap: nowrap`)** trên Desktop, iPad ngang/dọc, iPhone 15 và iPhone SE (`<= 380px`).
  - Trên mobile (`<= 760px`), `.brand-name` ẩn (chỉ giữ chấm xanh nhỏ), `.dock-stack` cố định ở dưới ngay trên cụm `.touch-controls` với khoảng thở `16px`.
- `app.js`:
  - Bổ sung i18n `menuAria`, `supportShort` cho `vi` và `en`.
  - Đăng ký `panelMenu` vào mảng `panels` để hỗ trợ đóng mở tự động, click ngoài.
  - Thêm `showSceneToast()` khi người dùng bấm chọn thời tiết, vùng đất, hoặc khung giờ.

### Before vs After Measurements (Orca Browser)

| Viewport | Top HUD (Trước → Sau) | Dock (Trước → Sau) | Overlap / Overflow | Console Errors |
| --- | --- | --- | --- | --- |
| `1280×720` (Desktop) | `35px` (`6.5%`, 12 nút chữ) → **`38px` (icon gọn)** | rộng `641px` → **`309px` (`-52%`)** | None | `0` |
| `1024×768` (iPad ngang) | `70px` (2 hàng) → **`38px` (1 hàng, `-46%`)** | rộng `641px` → **`309px`** | None | `0` |
| `768×1024` (iPad dọc) | `70px` (2 hàng) → **`38px` (1 hàng, `-46%`)** | `81px` (2 hàng) → **`44px` (1 hàng giữa touch)** | None | `0` |
| `390×844` (iPhone 15) | **`217px` (6 hàng ở trên!) → `46px` (`5.5%`, `-79%`)** | 2 hàng che trời → **`44px` (1 hàng dưới, cách touch `16px`)** | None | `0` |
| `375×667` (iPhone SE) | **`217px` (`32.6%`) → `46px` (`6.9%`, `-79%`)** | 2 hàng che trời → **`40px` (`277px` rộng, cách touch `16px`)** | None | `0` |

### Remaining Check
- Chưa commit/push Git; sẵn sàng nếu user muốn đẩy lên GitHub Pages hoặc tinh chỉnh thêm.
