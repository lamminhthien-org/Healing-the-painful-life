# 11 — QA & Visual Evaluation Report (Round 1)

**Ngày:** 2026-12-31  
**Phạm vi:** Ứng dụng web 2D side-scrolling 4 biome (`meadow`, `desert`, `snow`, `autumn`) chạy trên server local `http://127.0.0.1:8791` trong Orca built-in browser.  
**Verdict:** **`NEEDS_POLISH`** (chưa PASS vì có 1 lỗi overlap nghiêm trọng trên mobile `390×844` và 1 lỗi khe hở nền tuyết ở `snow` + một vài điểm chỉnh mỹ thuật dễ khắc phục nhanh).

---

## 1. Kiểm tra kỹ thuật (Console, Ảnh, Layout)

| Hạng mục | Kết quả | Chi tiết |
| --- | --- | --- |
| Console errors | **PASS (0)** | `entries: []`, không có warning/error JS hoặc resource lỗi |
| Toàn bộ `<img>` DOM | **PASS (149/149)** | `brokenCount: 0`, tất cả `complete === true && naturalWidth > 0` |
| Ảnh nhân vật chính | **PASS (5/5)** | `playerImgsBroken: 0` |
| Ảnh critters | **PASS (24/24)** | `critterImgsBroken: 0` |
| Horizontal overflow (`1280×720`) | **PASS** | `scrollWidth: 1280 <= innerWidth: 1280` |
| Nút `i` (`#btn-support`) ở `1280×720` | **PASS** | `left: 1236, right: 1266, top: 15, bottom: 45` (cách mép phải 14px) |
| Horizontal overflow (`1024×768`) | **PASS** | `scrollWidth: 1024 <= innerWidth: 1024` |
| Nút `i` (`#btn-support`) ở `1024×768` | **PASS** | `left: 984, right: 1012, top: 14, bottom: 42` (cách mép phải 12px) |
| `.key-hint` vs `.biome-dock` (`1024×768`) | **PASS** | `keyRect.bottom: 708`, `dockRect.top: 718` (cách nhau 10px, không chồng) |
| Horizontal overflow (`390×844` mobile) | **PASS** | `scrollWidth: 390 <= innerWidth: 390` |
| Nút `i` (`#btn-support`) ở `390×844` | **PASS** | `left: 79, right: 107, top: 111, bottom: 139` (không bị cắt) |
| `.biome-dock` vs `.touch-controls` (`390×844`) | **PASS** | `dock.bottom: 764`, `touch.top: 772` (cách nhau 8px) |
| `.biome-dock` vs `.player-wrap` (`390×844`) | **FAIL (P0)** | `dock.top: 732, bottom: 764` đè trực tiếp lên phần thân và chân nhân vật (`player.bottom: 754`), chỉ thấy đầu/mắt nhân vật nhô lên |

---

## 2. Đánh giá trực quan từng tổ hợp màn hình (Screenshots)

### `meadow` (Thảo nguyên) — `dawn` (1280×720)
- **Điểm mạnh:** Bầu trời sáng dịu, god rays xiên nhẹ, dãy núi mờ hậu cảnh, cỏ xanh mượt, ốc sên/ong/ếch dễ thương và đều sắc nét. HUD trên cùng rất gọn gàng.
- **Điểm cần chỉnh:** Các cột trụ xanh bo tròn ở lớp đồi giữa hơi phẳng/hình học; biển gỗ chưa có họa tiết gỗ nhẹ nên trông hơi trơn khi chưa lại gần.

### `desert` (Sa mạc) — `sunset` (1280×720)
- **Điểm mạnh:** Bảng màu hoàng hôn tím-hồng-đào chuyển sang cồn cát hổ phách rất ấm áp, có chiều sâu, cọ và xương rồng đứng sát mặt đất.
- **Điểm cần chỉnh:**
  - Phần nền cát ngay phía dưới đường chân trời của `bg-far.png` hơi phẳng/trơn một màu kem nhạt.
  - Công trình kim tự tháp `prop-big-2.png` ở lớp gần bị thu nhỏ quá mức (nhỏ hơn cả biển gỗ và cây cọ), trông như đạo cụ tí hon thay vì landmark.

### `snow` (Núi tuyết) — `night` (1280×720)
- **Điểm mạnh:** Ánh trăng bạc, tia sáng lạnh dịu, bông tuyết rơi chậm, thông phủ tuyết, HUD kính tối cực kỳ hài hòa và êm mắt.
- **Lỗi (P1):** Xuất hiện **khe hở ngang màu xanh đậm ~12px** giữa chân dãy núi `snow/bg-far.png` và mặt đất tuyết. Nguyên nhân xác định tại `styles.css:474`: `body[data-biome="snow"] .bg-biome-far { bottom: calc(var(--ground-height) + 12px); }`.
- **Điểm cần chỉnh:** Lâu đài băng `prop-big-2.png` cũng bị scale hơi nhỏ so với biển gỗ và cây thông. Mặt trăng có độ sáng khá gắt khi đè sau đám mây xám.

### `autumn` (Rừng thu) — `sunset` (1280×720)
- **Điểm mạnh:** Tông màu cam đất/mật ong và cây bạch dương rất đồng bộ từ tiền cảnh đến hậu cảnh, lá thu rơi tự nhiên, mặt trời lấp ló sau tán cây phải rất thơ.
- **Điểm cần chỉnh:** Mặt trên tile đất (`autumn/tile-top.png`) có màu xám-be hơi lạnh so với tông nâu-cam ấm của đất và lá thu phía trên. Lâu đài ấm `prop-big-2.png` cũng hơi nhỏ.

### Laptop `1024×768` (`autumn` / `sunset`)
- Toàn bộ top bar nằm gọn 1 hàng, nút `i` hiển thị trọn vẹn.
- `.key-hint` xếp tầng gọn gàng ngay phía trên `.biome-dock`, không va chạm.

### Mobile `390×844` (`meadow` / `dawn`)
- **Lỗi (P0):** `.biome-dock` nằm ngay sát trên mặt cỏ (`top: 732, bottom: 764`) và **che khuất toàn bộ phần thân, tay, chân của nhân vật chính**. Trong khi đó vùng bầu trời phía trên có khoảng trống rất lớn (~450px).

---

## 3. Điểm số đánh giá trung thực (1–10)

| Tiêu chí | Điểm | Nhận xét ngắn |
| --- | :---: | --- |
| **Visual depth & lighting polish** (aerial perspective, god rays, AO, rim glow, biome atmosphere) | **8.0 / 10** | Bầu trời, god rays, sương mù và hạt theo từng vùng rất dịu mắt, đặc biệt `snow/night` và `autumn/sunset`. Mất điểm nhẹ do dải màu phẳng ở `desert` và khe hở 12px ở `snow`. |
| **Prop grounding & seam cleanliness** (flush grounding, không floating/crop/baked skybox) | **7.0 / 10** | Các prop đặt sát mặt đất tốt, không có hộp skybox cứng; tuy nhiên `snow` có khe hở 12px dưới chân núi (`+ 12px`), `autumn/tile-top.png` hơi lệch tông xám-be, và `prop-big-2` ở 3 biome mới hơi nhỏ. |
| **Character & critter rendering** (0 broken img, silhouette rõ, animation mượt) | **8.0 / 10** | 100% ảnh load tốt (0 broken), animation/critters mượt và rõ silhouette. Lưu ý mũ bảo hiểm trắng *baked* sẵn trong sprite Kenney (`player-idle.png`) tạo viền trắng hơi gắt trên nền `snow/night` và `autumn/desert` — không phải lỗi CSS. |
| **HUD clarity & responsiveness** (không clip/overlap ở 1280/1024/390) | **6.5 / 10** | Desktop `1280×720` và laptop `1024×768` đạt **9.5/10** (rất gọn, nút `i` an toàn). Bị kéo điểm mạnh do lỗi **P0 trên mobile `390×844`**: `.biome-dock` che kín thân/chân nhân vật. |
| **Zero-combat calm mood & copy** | **9.5 / 10** | Không khí rất yên bình, không áp lực, tiếng Việt mộc mạc và chữa lành. |

**Điểm trung bình tổng thể:** **7.8 / 10**

---

## 4. Danh sách lỗi & cải tiến ưu tiên (Actionable Fixes)

### P0 — Phải sửa trước khi PASS
1. **Mobile `390×844`: `.biome-dock` che khuất nhân vật chính**
   - *Hiện trạng:* `styles.css:1780` đặt `--ground-height: 92px`, còn `styles.css:1813` đặt `.biome-dock` ở `bottom: calc(max(18px, env(safe-area-inset-bottom)) + 62px)` → đè thẳng lên ngực và chân nhân vật (`player.bottom: 754`).
   - *Cách sửa gợi ý:* Trên `@media (max-width: 760px)`, chuyển `.biome-dock` lên vùng trời trống ngay dưới `.hud-top` (ví dụ `top: calc(max(8px, env(safe-area-inset-top)) + 144px); bottom: auto;`) **hoặc** tăng `--ground-height` lên `~150px` trên mobile để nhân vật đứng hẳn phía trên `.biome-dock` và `.touch-controls`. Cách chuyển lên dưới `.hud-top` giúp giữ đất cân đối và tận dụng khoảng trời trống ~450px.

### P1 — Nên sửa ngay cùng đợt
2. **`snow`: Khe hở màu xanh đậm ~12px dưới chân dãy núi**
   - *Vị trí:* `styles.css:474` (`body[data-biome="snow"] .bg-biome-far`).
   - *Cách sửa:* Đổi `bottom: calc(var(--ground-height) + 12px);` thành `bottom: calc(var(--ground-height) - 4px);` (hoặc `- 8px` giống `desert`/`autumn`) để chân núi ăn khít xuống mặt tuyết.

### P2 — Cải thiện thẩm mỹ & độ hoàn thiện
3. **Tỉ lệ landmark `prop-big-2` (`desert` kim tự tháp, `snow` lâu đài băng, `autumn` lâu đài ấm):** Hiện nhỏ hơn cả biển gỗ và cây cối. Tăng chiều cao hiển thị của các landmark này (hoặc gán class modifier riêng) để chúng tạo điểm nhấn hậu cảnh đúng chất.
4. **`autumn` tile mặt trên hơi lạnh:** Áp thêm nhẹ `sepia`/`hue-rotate` filter cho `.ground-grass` trên `body[data-biome="autumn"]` để mặt đất tiệp màu vàng-nâu ấm của rừng thu.
5. **Làm dịu độ gắt của viền mũ trắng trên nhân vật khi ở `night` / `desert`:** Vì vòng trắng nằm sẵn trong PNG (`player-idle.png`), có thể thêm filter nhẹ theo thời điểm (`filter: brightness(0.92) saturate(0.95)`) ở chế độ `night` để nhân vật hòa quyện hơn với ánh trăng.
6. **Gợi ý nhỏ cho biển gỗ:** Thêm một vài đường vân/chữ mờ tượng trưng nhỏ trên mặt gỗ để không tạo cảm giác hình chữ nhật trống khi chưa đứng gần.
7. **`desert` lớp nền dưới cồn cát:** Hạ nhẹ `bg-biome-far` hoặc thêm một lớp gradient/cồn cát mờ ngay trên mặt đất để vùng giữa không bị trơn một màu kem nhạt.
