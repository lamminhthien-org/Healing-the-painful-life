# 10 — Biomes Integration Log (4 vùng đất 2D)

## Tóm tắt
Tích hợp 4 vùng đất (biomes) khác biệt, dịu mắt và chuyển đổi tức thì qua thuộc tính `body[data-biome]`:
1. **`meadow` (Thảo nguyên)** — bộ tài nguyên `assets/world/` (đồi cỏ, rừng thông, núi xa, bụi cây, nấm đỏ, ốc sên/ong/ếch, phấn hoa / đom đóm đêm).
2. **`desert` (Sa mạc)** — bộ tài nguyên `assets/biomes/desert/` (`tile-top.png`, `tile-fill.png`, `prop-big-1.png` cọ, `prop-big-2.png` kim tự tháp, `prop-bush.png` bụi cam, `prop-small.png` xương rồng, `bg-far.png`). Bầu trời & sương mù màu hổ phách ấm nhẹ, hạt cát vàng lướt ngang dịu dàng.
3. **`snow` (Núi tuyết)** — bộ tài nguyên `assets/biomes/snow/` (`tile-top.png`, `tile-fill.png`, `prop-big-1.png` thông tuyết, `prop-big-2.png` lâu đài đá lạnh, `prop-bush.png` ụ tuyết, `prop-small.png` đá băng, `bg-far.png` dãy núi tuyết trong suốt). Tông xanh băng/bạc dịu, bông tuyết trắng rơi chậm theo đường chéo.
4. **`autumn` (Rừng thu)** — bộ tài nguyên `assets/biomes/autumn/` (`tile-top.png`, `tile-fill.png`, `prop-big-1.png` cây cam, `prop-big-2.png` lâu đài ấm, `prop-bush.png` bụi cam, `prop-small.png` nấm hổ phách, `bg-far.png`). Tông caramel/mật ong/đào ấm, lá thu vàng-cam xoay rơi chậm.

## Các bugfix đã được bảo toàn nguyên vẹn
- **Nhân vật chính:** Giữ nguyên `.player-sprite-wrap[data-pose]` với 5 thẻ `<img>` pre-mounted (`loading="eager"`), không mutate `playerImg.src`.
- **Critters:** Giữ nguyên 2-frame pre-mounted stacks (`data-frame="0"|"1"`), không mutate `critter.img.src`. Ẩn mượt bằng CSS opacity trên `desert` và `snow`.
- **Responsive `.hud-top`:** Giữ nguyên `min-width: 0; max-width: 100%; flex-wrap: wrap; white-space: nowrap` để nút `i` không bị cắt ở `1024px`, `1280px`, `1440px`, và `390px`.

## Thay đổi chi tiết

### `index.html`
- Thêm `data-biome="meadow"` mặc định trên `<body>`.
- Thêm 9 thẻ `<link rel="preload" as="image">` cho `tile-top.png`, `tile-fill.png`, và `bg-far.png` của 3 biome mới (`desert`, `snow`, `autumn`).
- Thêm lớp parallax `<div class="parallax-strip bg-biome-far" id="bg-biome-far">`.
- Thêm thanh chuyển vùng đất `.biome-dock` phía dưới giữa màn hình (`Thảo nguyên` · `Sa mạc` · `Núi tuyết` · `Rừng thu`).

### `styles.css`
- Chuyển `.ground-grass` và `.ground-dirt` sang dùng biến CSS `--ground-top-img` và `--ground-fill-img`.
- Định nghĩa bảng màu bầu trời, ánh sáng, mist bands, god rays, ground/prop filters và ambient particles cho đủ **4 biome × 3 khung giờ (`dawn`, `sunset`, `night`) = 12 tổ hợp**.
- Áp dụng `mask-image: linear-gradient(to top, black 45%, transparent 92%)` cho `bg-far.png` của `desert` và `autumn` (ảnh opaque `1024x1024`) để bầu trời động, mặt trời/mặt trăng và tia nắng xuyên qua tự nhiên; giữ `snow/bg-far.png` trong suốt sắc nét không mask.
- Pre-mounted `.biome-prop` (`.biome-prop--meadow|desert|snow|autumn`) với `object-fit: contain; object-position: bottom center;` để các prop khác tỉ lệ khung hình luôn đứng sát mặt đất, chuyển đổi bằng CSS `opacity`/`visibility` (không flicker, không mutate `src`).
- Thêm hiệu ứng hạt theo từng vùng: `moteSandDrift` (cát vàng), `moteSnowFall` (tuyết rơi), `moteLeafFall` (lá thu xoay rơi).
- Căn vị trí `.biome-dock` gọn gàng phía trên cụm nút cảm ứng ở màn hình nhỏ (`<= 900px` / `<= 760px` / `pointer: coarse`), và đẩy `.key-hint` lên `bottom: 60px` ở `<= 1120px` để tránh chồng lấn ở `1024px`.
- Bổ sung hỗ trợ `prefers-reduced-motion` cho các transition mới.

### `app.js`
- Thêm `BIOME_KEYS`, `BIOME_PROP_ASSETS`, và `BIOME_SIGNPOSTS` (8 lời nhắn tiếng Việt dịu dàng, thành thật cho mỗi biome).
- Cập nhật `farTreeEls` và `midPropEls` pre-mount đủ 4 biến thể ảnh biome (`loading="eager"`).
- Tăng `MOTES_COUNT` từ `18` lên `26` cho hiệu ứng tuyết/lá thu dày vừa phải mà vẫn nhẹ.
- Thêm parallax scroll cho `bgBiomeFar` (`0.14x`).
- Nối sự kiện click `.biome-btn` để cập nhật `document.body.dataset.biome`, trạng thái `aria-pressed`, và làm mới ngay câu chữ biển gỗ nếu người chơi đang đứng gần biển.

## Kiểm tra
- `node --check app.js` — **OK**.
- Quét toàn bộ tham chiếu `assets/world/*.png` và `assets/biomes/*/*.png` trong `index.html`, `styles.css`, `app.js` — **46/46 tồn tại trên đĩa (0 missing)**.
- Không có `playerImg.src =`, không có `critter.img.src =`, không có thẻ `<canvas>`.
