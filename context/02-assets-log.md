# 02 — Assets Provenance & Verification Log

**Timestamp:** 2026-12-31 11:54 (+07:00)

Tất cả 3 ảnh nền đều là **ảnh chụp thật tải trực tiếp từ Unsplash CDN (`images.unsplash.com`)** theo giấy phép [Unsplash License](https://unsplash.com/license) (miễn phí sử dụng, không watermark, không tạo bằng AI/code).

---

## 1. Danh sách tài nguyên đã cài đặt

Thư mục đích: `assets/images/`

| Filename | Dimensions | Final Size | Format | Source / License |
| :--- | :--- | :--- | :--- | :--- |
| `scene-ocean-night.jpg` | `1920 × 1052` (landscape) | `114,993 bytes` (~112 KB) | Progressive JPEG, 8-bit RGB | Unsplash (`photo-1508412013795-d2938d6cae4b`) — Unsplash License |
| `scene-forest-lake.jpg` | `1920 × 1284` (landscape) | `267,376 bytes` (~261 KB) | Progressive JPEG, 8-bit RGB | Unsplash (`photo-1779378027650-3930e4d9f429`) — Unsplash License |
| `scene-rain-window.jpg` | `1920 × 1280` (landscape) | `114,557 bytes` (~112 KB) | Progressive JPEG, 8-bit RGB | Unsplash (`photo-1673247732826-2b3e78f4b2db`) — Unsplash License |

**Tổng dung lượng ảnh:** `496,926 bytes` (~485 KB) — tối ưu tốt, tải nhanh trên cả desktop lẫn di động.

---

## 2. Chi tiết từng file

### `assets/images/scene-ocean-night.jpg`
- **Source page:** Unsplash (photo ID `1508412013795-d2938d6cae4b`; [unsplash.com](https://unsplash.com))
- **Direct download URL:** `https://images.unsplash.com/photo-1508412013795-d2938d6cae4b?fm=jpg&w=1920&q=80`
- **Creator / License:** Unsplash contributor / Unsplash License (free to use, no attribution required, no watermark).
- **Dimensions & Size:** `1920 × 1052` px, `114,993 bytes` (~112 KB).
- **Visual check:** Đêm biển/mặt nước tối yên bình với bầu trời đầy sao lưa thưa, ánh trăng tròn phản chiếu thành dải sáng dịu trên mặt nước phẳng lặng, viền đồi tối giản ở tiền cảnh. Không watermark, không chữ, độ tương phản nền tối rất lý tưởng cho vòng tròn nhịp thở và chữ trắng dịu.

### `assets/images/scene-forest-lake.jpg`
- **Source page:** Unsplash (photo ID `1779378027650-3930e4d9f429`; [unsplash.com](https://unsplash.com))
- **Direct download URL:** `https://images.unsplash.com/photo-1779378027650-3930e4d9f429?fm=jpg&w=1920&q=80`
- **Creator / License:** Scott Goodwill (theo kết quả tìm kiếm Unsplash) / Unsplash License.
- **Dimensions & Size:** `1920 × 1284` px, `267,376 bytes` (~261 KB).
- **Visual check:** Hồ nước tĩnh lặng buổi sớm phủ sương mỏng, phản chiếu rừng thông và dãy núi phía xa dưới ánh nắng bình minh vàng dịu. Không watermark, không chữ, đúng tinh thần tĩnh tại và chữa lành.

### `assets/images/scene-rain-window.jpg`
- **Source page:** Unsplash (photo ID `1673247732826-2b3e78f4b2db`; [unsplash.com](https://unsplash.com))
- **Direct download URL:** `https://images.unsplash.com/photo-1673247732826-2b3e78f4b2db?fm=jpg&w=1920&q=80`
- **Creator / License:** Unsplash contributor / Unsplash License.
- **Dimensions & Size:** `1920 × 1280` px, `114,557 bytes` (~112 KB).
- **Visual check:** Giọt mưa đọng sắc nét trên kính tối màu với bokeh đèn vàng hổ phách ấm áp (điểm nhẹ ánh xanh dịu phía dưới phải). Không watermark, không chữ, tạo cảm giác trú ẩn ấm cúng vào đêm mưa.

---

## 3. Quá trình sàng lọc & lý do lựa chọn (Alternatives & Reasoning)

Đã tải về và kiểm tra nhanh bằng `sips` + xem ảnh trực quan (`read_file`) 9 ứng viên từ Unsplash (tất cả đều trả về HTTP 200):

- **Ocean night:**
  - `photo-1632768190052-3610ce76eb8a` (`1920 × 2880`) — loại vì ảnh dọc (portrait).
  - `photo-1627172868409-5e2b53a6c7fe` (`1920 × 2631`) — loại vì ảnh dọc (portrait).
  - `photo-1574723507225-6d4bdb5707be` (`1920 × 1285`) — đẹp, có bãi biển và mây sáng, nhưng có hàng ghế biển nhỏ ở sát đáy và nền trời hơi rối hơn.
  - **Chọn:** `photo-1508412013795-d2938d6cae4b` (`1920 × 1052`) — tĩnh lặng, tối giản, dịu mắt nhất khi mở vào ban đêm.

- **Forest lake:**
  - `photo-1737860607588-0a8a9fc32cb3` (`1920 × 1037`) — sương mờ đẹp nhưng tông xám lạnh, thiếu ánh nắng sớm dịu.
  - `photo-1757137911040-c9d81879b212` (`1920 × 1327`) — nắng xuyên sương qua rừng rất đẹp nhưng không thấy mặt hồ.
  - **Chọn:** `photo-1779378027650-3930e4d9f429` (`1920 × 1284`) — hội đủ cả mặt hồ tĩnh lặng, sương sớm, rừng thông và ánh bình minh ấm.

- **Rain window:**
  - `photo-1792149117605-47c74ec36dc4` (`1920 × 1282`) — ấm cúng, nền kính mờ xám nâu nhạt và giọt mưa dịu hơn.
  - **Chọn:** `photo-1673247732826-2b3e78f4b2db` (`1920 × 1280`) — nền tối sâu, giọt mưa sắc nét và bokeh vàng hổ phách tương phản tốt hơn cho giao diện ban đêm.

- **Tối ưu dung lượng:** Cả 3 file được yêu cầu trực tiếp từ CDN ở chiều rộng `1920px`, JPEG progressive `q=80`, dung lượng đều nằm trong khoảng `112–261 KB` (thấp hơn rất nhiều so với ngưỡng `800 KB`), nên không cần nén lại bằng `sips` để giữ độ nét tốt nhất.
- **Dọn dẹp:** Đã xóa toàn bộ file tạm ứng viên `/tmp/healing_cand_*.jpg`. Không chỉnh sửa `index.html`, `styles.css` hay `app.js`.


## Companion Assets (Added 2026-12-31 11:57 +07:00)

- **`assets/images/companion-capybara-sleep.png`** (dùng mặc định trong app)
  - Source repo: `https://github.com/JuKaCo/capibara-pet-for-VSC`
  - Direct raw URL: `https://raw.githubusercontent.com/JuKaCo/capibara-pet-for-VSC/main/media/fur/cream/sleep_sheet.png`
  - License: **MIT License**
  - Format / Size: `84 × 42` RGBA transparent PNG sprite sheet (2 frames `42 × 42`), **529 bytes**.
  - Reason selected: Nhỏ gọn cực nhẹ, nét vẽ dễ thương & thư thái, màu kem (`cream`) nổi dịu trên nền tối ban đêm.
- **`assets/images/companion-capybara-sleep-chocolate.png`** (biến thể dự phòng)
  - Direct raw URL: `https://raw.githubusercontent.com/JuKaCo/capibara-pet-for-VSC/main/media/fur/chocolate/sleep_sheet.png`
  - License: **MIT License**, `84 × 42` PNG, **508 bytes**.
- **Candidates rejected**:
  - Wikimedia `File:Capybara.svg` (256 KB): Kiểm tra trực quan thấy ánh mắt hơi dữ, bị cắt mép phải, không hợp không khí dịu nhẹ.
  - `docs/capybara.gif` (310 KB): Là ảnh banner cả khung cảnh hồ ban ngày, không phải nhân vật tách nền.


---

## 2D Cartoon World Assets (`assets/world/`, Added 2026-12-31 12:13 +07:00)

Thay thế toàn bộ ảnh nền tĩnh trước đó (`assets/images/` đã được gỡ bỏ) bằng bộ **2D flat-vector cartoon platformer** đồng bộ theo phong cách tươi sáng, bình yên kiểu Mario từ **Kenney.nl** (`Platformer Pack Redux` và `Background Elements Redux`), giấy phép **Creative Commons Zero (CC0 1.0 Universal — Public Domain)**, tải trực tiếp từ mirror GitHub công khai `ETdoFresh/kenney.nl`.

- **Total files:** 15 PNGs
- **Total payload:** `79,809 bytes` (~78 KB; `100K` on disk)
- **License:** CC0 1.0 (`http://creativecommons.org/publicdomain/zero/1.0/`) — xác minh trực tiếp qua `License.txt` của cả hai pack.

| Filename | Dimensions | Size (bytes) | Transparency | Pack / Source Path |
| :--- | :--- | ---: | :--- | :--- |
| `player-idle.png` | `128 × 256` | `6,583` | RGBA | `platformer-pack-redux-360-assets/PNG/Players/128x256/Yellow/alienYellow_stand.png` |
| `player-walk-1.png` | `128 × 256` | `6,697` | RGBA | `platformer-pack-redux-360-assets/PNG/Players/128x256/Yellow/alienYellow_walk1.png` |
| `player-walk-2.png` | `128 × 256` | `6,635` | RGBA | `platformer-pack-redux-360-assets/PNG/Players/128x256/Yellow/alienYellow_walk2.png` |
| `player-jump.png` | `128 × 256` | `6,666` | RGBA | `platformer-pack-redux-360-assets/PNG/Players/128x256/Yellow/alienYellow_jump.png` |
| `player-rest.png` | `128 × 256` | `6,590` | RGBA | `platformer-pack-redux-360-assets/PNG/Players/128x256/Yellow/alienYellow_duck.png` |
| `tile-grass-top.png` | `128 × 128` | `3,788` | opaque RGB (tile) | `platformer-pack-redux-360-assets/PNG/Ground/Grass/grassMid.png` |
| `tile-dirt.png` | `128 × 128` | `3,337` | opaque RGB (tile) | `platformer-pack-redux-360-assets/PNG/Ground/Grass/grassCenter.png` |
| `prop-bush.png` | `128 × 128` | `2,570` | RGBA | `platformer-pack-redux-360-assets/PNG/Tiles/bush.png` |
| `prop-tree.png` | `94 × 204` | `2,743` | indexed (`tRNS`) | `background-elements-redux/PNG/Default/tree.png` |
| `prop-flower.png` | `128 × 128` | `2,185` | RGBA | `platformer-pack-redux-360-assets/PNG/Tiles/mushroomRed.png` |
| `prop-sign.png` | `128 × 128` | `1,589` | RGBA | `platformer-pack-redux-360-assets/PNG/Tiles/sign.png` |
| `prop-cloud-1.png` | `203 × 121` | `2,104` | indexed (`tRNS`) | `background-elements-redux/PNG/Default/cloud1.png` |
| `prop-cloud-2.png` | `196 × 156` | `2,331` | indexed (`tRNS`) | `background-elements-redux/PNG/Default/cloud2.png` |
| `prop-star.png` | `128 × 128` | `1,616` | RGBA | `platformer-pack-redux-360-assets/PNG/Items/star.png` |
| `bg-hills.png` | `1024 × 1024` | `23,375` | RGBA | `platformer-pack-redux-360-assets/PNG/Backgrounds/colored_grass.png` |

- **Base raw URL:** `https://raw.githubusercontent.com/ETdoFresh/kenney.nl/master/<Source Path>`
- **Lý do chọn biến thể:**
  - **Nhân vật `Yellow` (`alienYellow_*`):** Đôi mắt khép nhẹ và nụ cười hiền hòa, tông vàng ấm nổi bật rõ trên cỏ xanh và trời xanh (tư thế `duck` trông như đang thở ra nhẹ nhàng); tự nhiên và hợp không khí chữa lành hơn `Beige` (kính visor), `Pink` (một mắt), `Blue` (3 mắt, mặt trung tính).
  - **`prop-flower.png` dùng `mushroomRed.png`:** Đúng tinh thần Mario tươi sáng và thân thiện hơn `plantPurple.png` (dạng hình học sắc cạnh).
  - **`prop-tree.png` dùng `tree.png`:** Rõ nét hơn `treeSmall_green1.png` (`20 × 43` quá nhỏ).
  - **Ghi chú kỹ thuật cho dev:** Toàn bộ sprite nhân vật đều chung canvas `128 × 256` nên không bị giật baseline khi chuyển frame; các ảnh mây/cây (`prop-cloud-1.png`, `prop-cloud-2.png`, `prop-tree.png`) dùng PNG colormap kèm chunk `tRNS` (trong suốt chuẩn khi trình duyệt render).
- **Xác minh:** Đã chạy `file`, kiểm tra header + `tRNS`/RGBA chunk của toàn bộ 15 file, xem trực quan các asset chính (`player-idle.png`, `player-walk-1.png`, `player-rest.png`, `tile-grass-top.png`, `tile-dirt.png`, `prop-sign.png`, `prop-bush.png`, `prop-flower.png`, `prop-tree.png`, `prop-cloud-1.png`, `prop-star.png`, `bg-hills.png`), và xóa sạch thư mục tạm `/tmp/kenney_check/`.
- **Phạm vi:** Không chỉnh sửa `index.html`, `styles.css`, hay `app.js`.


## Extra Depth Parallax Layers & Peaceful Critters (Added 2026-12-31 12:16 +07:00)

Downloaded from Kenney CC0 1.0 mirror (`https://raw.githubusercontent.com/ETdoFresh/kenney.nl/master/`) into `assets/world/`:

| Filename | Dimensions | Size | Source Path |
| :--- | :--- | ---: | :--- |
| `bg-mountains.png` | `1024×400` | `~5.1 KB` | `background-elements-redux/Backgrounds/Elements/mountains.png` |
| `bg-hills-large.png` | `1024×400` | `~5.1 KB` | `background-elements-redux/Backgrounds/Elements/hillsLarge.png` |
| `bg-cloud-layer.png` | `1024×400` | `~4.2 KB` | `background-elements-redux/Backgrounds/Elements/cloudLayer1.png` |
| `bg-forest.png` | `1024×1024` | `~20 KB` | `background-elements-redux/Backgrounds/backgroundForest.png` |
| `critter-snail-1.png` | `128×128` | `~4.4 KB` | `platformer-pack-redux-360-assets/PNG/Enemies/snail.png` |
| `critter-snail-2.png` | `128×128` | `~4.5 KB` | `platformer-pack-redux-360-assets/PNG/Enemies/snail_move.png` |
| `critter-bee-1.png` | `128×128` | `~4.5 KB` | `platformer-pack-redux-360-assets/PNG/Enemies/bee.png` |
| `critter-bee-2.png` | `128×128` | `~4.0 KB` | `platformer-pack-redux-360-assets/PNG/Enemies/bee_move.png` |
| `critter-frog-1.png` | `128×128` | `~3.9 KB` | `platformer-pack-redux-360-assets/PNG/Enemies/frog.png` |
| `critter-frog-2.png` | `128×128` | `~4.3 KB` | `platformer-pack-redux-360-assets/PNG/Enemies/frog_move.png` |
