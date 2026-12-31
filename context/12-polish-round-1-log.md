# 12 — Polish & Bugfix Log (Round 1)

**Ngày:** 2026-12-31  
**Cơ sở:** Các mục P0, P1, P2 từ [11-qa-round-1.md](./11-qa-round-1.md).

## 1. Các bản sửa lỗi & tinh chỉnh đã thực hiện

### P0 — Mobile `390×844` `.biome-dock` đè lên nhân vật chính
- **File:** `styles.css` (`@media (max-width: 760px)`).
- **Thay đổi:**
  - Chuyển `.biome-dock` lên vùng trời trống ngay dưới `.hud-top`:
    `top: calc(max(8px, env(safe-area-inset-top)) + 146px); bottom: auto;`
  - Đẩy `.sign-banner` xuống `top: calc(max(8px, env(safe-area-inset-top)) + 190px);` để không chồng lên `.hud-top` và `.biome-dock`.
  - Đẩy `.hud-panel` xuống `top: calc(max(8px, env(safe-area-inset-top)) + 148px);` để mở bảng điều khiển gọn gàng ngay dưới `.hud-top`.
- **Kết quả:** Nhân vật, mặt đất, biển gỗ và cụm nút chạm `.touch-controls` ở đáy màn hình có toàn bộ khoảng trống tự nhiên, không còn overlap.

### P1 — Khe hở ngang màu xanh đậm ~12px dưới chân dãy núi `snow`
- **File:** `styles.css` (`body[data-biome="snow"] .bg-biome-far`).
- **Thay đổi:**
  - Đổi `bottom: calc(var(--ground-height) + 12px);` thành `bottom: calc(var(--ground-height) - 8px);`.
  - Tăng nhẹ chiều cao hiển thị từ `360px` lên `380px` (giữ đúng tỉ lệ gốc `1024×400` → `background-size: 973px 380px`) để đỉnh núi vẫn nổi bật cân đối sau khi hạ chân núi xuống ăn khít mặt tuyết.
- **Đối chiếu:** `desert` và `autumn` đều kế thừa `bottom: calc(var(--ground-height) - 8px);` từ `.bg-biome-far`.

### P2 — Tỉ lệ landmark `prop-big-2`, màu sắc & hoàn thiện mỹ thuật
1. **Tăng tỉ lệ landmark `prop-big-2` (`desert` kim tự tháp, `snow` lâu đài băng, `autumn` lâu đài ấm):**
   - Kiểm tra kích thước thật: `desert/prop-big-2.png` (`204×200`), `snow/prop-big-2.png` (`108×85`), `autumn/prop-big-2.png` (`108×85`). Trước đó bị gói trong khung `farTree` hẹp (`60–74px`), khiến landmark nhỏ hơn cả biển gỗ `78×78px`.
   - `styles.css`: Áp dụng `transform-origin: bottom center` và phóng tỉ lệ riêng theo biome:
     - `desert`: `scale(2.45)` (mobile `scale(1.85)`), `opacity: 0.86`.
     - `snow`: `scale(2.65)` (mobile `scale(1.95)`), `opacity: 0.88`.
     - `autumn`: `scale(2.65)` (mobile `scale(1.95)`), `opacity: 0.88`.
   - `app.js`: Thêm `.prop-ao.prop-ao--landmark` vào `farTreeEls` (chỉ hiển thị khi rời `meadow`) để bóng tiếp xúc dưới chân kim tự tháp và lâu đài cân xứng với kích thước mới.
2. **Làm ấm mặt đất `autumn/tile-top.png`:**
   - `styles.css`: Thêm `body[data-biome="autumn"] .ground-grass { filter: sepia(0.34) saturate(1.24) hue-rotate(-14deg) brightness(0.97); }` để tiệp màu vàng-nâu ấm của lá thu và lớp đất phía dưới.
3. **Làm dịu viền mũ trắng của nhân vật vào ban đêm (`night`):**
   - `styles.css`: Thêm `html[data-time="night"] .player-sprite { filter: brightness(0.86) contrast(0.96) var(--player-rim); }`.
4. **Giảm dải màu kem phẳng ở đáy `desert/bg-far.png`:**
   - `styles.css`: Hạ `background-position-y: calc(100% + 56px);` (mobile `calc(100% + 36px)`) và thêm gradient cạnh cồn cát nhẹ (`body[data-biome="desert"] .bg-biome-far::after`) giúp chuyển tiếp liền mạch vào nền cát.
5. **Điểm nhấn dòng chữ gỗ nhỏ trên biển chỉ đường:**
   - `app.js`: Gắn thêm class `world-prop-wrap--sign` cho wrapper biển gỗ.
   - `styles.css`: Thêm hai vạch gỗ sơn tối nhỏ qua `::before`/`::after` căn đúng mặt bảng của `prop-sign.png` (`top: 30%`, `width: 68%` và `top: 45%`, `width: 46%`).

## 2. Bảo toàn các bản sửa lỗi trước đó & kiểm tra kỹ thuật
- Giữ nguyên pre-mounted player frames (`data-pose`), không đổi `playerImg.src`.
- Giữ nguyên pre-mounted critter frames (`data-frame`), không đổi `critter.img.src`.
- Giữ nguyên pre-mounted biome props (`.biome-prop`), không đổi `img.src`.
- Không ảnh hưởng layout nút `i` (`#btn-support`) ở top HUD.
- Zero `<canvas>`, zero external dependencies.
- Kiểm tra cú pháp: `node --check app.js` pass sạch (exit code 0).
