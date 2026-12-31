# 13 — QA & Visual Evaluation Report (Round 2)

**Ngày:** 2026-12-31  
**Phạm vi:** Ứng dụng web 2D side-scrolling 4 biome (`meadow`, `desert`, `snow`, `autumn`) sau đợt sửa lỗi [12-polish-round-1-log.md](./12-polish-round-1-log.md), chạy trên server local `http://127.0.0.1:8792` trong Orca built-in browser.  
**Verdict:** **`PASS`** — toàn bộ lỗi P0, P1 và các cải tiến P2 từ [11-qa-round-1.md](./11-qa-round-1.md) đã được khắc phục sạch sẽ.

---

## 1. Kiểm tra kỹ thuật (Console, Ảnh, Layout)

| Hạng mục | Kết quả | Chi tiết |
| --- | --- | --- |
| Console errors (đầu & cuối phiên) | **PASS (0)** | `entries: []`, không có lỗi JS hay tài nguyên lỗi |
| Toàn bộ `<img>` DOM (`1280×720` & `390×844`) | **PASS (149/149)** | `brokenCount: 0`, 100% ảnh `complete === true && naturalWidth > 0` |
| Horizontal overflow (`1280×720`) | **PASS** | `scrollWidth: 1280 <= innerWidth: 1280` |
| Nút `i` (`#btn-support`) ở `1280×720` | **PASS** | `left: 1236, right: 1266, top: 15, bottom: 45` (`inVp: true`, cách mép phải 14px) |
| Horizontal overflow (`1024×768`) | **PASS** | `scrollWidth: 1024 <= innerWidth: 1024` |
| Nút `i` (`#btn-support`) ở `1024×768` | **PASS** | `left: 984, right: 1012, top: 14, bottom: 42` (`inVp: true`, cách mép phải 12px) |
| `.key-hint` vs `.biome-dock` (`1024×768`) | **PASS** | `keyHint.bottom: 708`, `biomeDock.top: 718` (cách nhau 10px, không chồng) |
| Horizontal overflow (`390×844` mobile) | **PASS** | `scrollWidth: 390 <= innerWidth: 390` |
| Nút `i` (`#btn-support`) ở `390×844` | **PASS** | `left: 79, right: 107, top: 111, bottom: 139` (`inVp: true`, không bị cắt) |
| `.biome-dock` vs `.hud-top` (`390×844`) | **PASS** | `hudTop.bottom: 139`, `biomeDock.top: 154` (cách nhau 15px) |
| `.biome-dock` vs `.player-wrap` (`390×844`) | **PASS** | `biomeDock.bottom: 186`, `playerWrap.top: 582` (trống 396px, hết hẳn overlap) |
| `.player-wrap` vs `.touch-controls` (`390×844`) | **PASS** | `playerWrap.bottom: 754`, `touchControls.top: 772` (cách nhau 18px) |

---

## 2. Xác minh từng lỗi Round 1

| Mức | Vấn đề Round 1 | Trạng thái Round 2 | Ghi chú trực quan |
| --- | --- | --- | --- |
| **P0** | Mobile `390×844`: `.biome-dock` đè kín thân/chân nhân vật | **RESOLVED** | `.biome-dock` nằm gọn dưới `.hud-top` (15px khoảng cách) giữa vùng trời trống; nhân vật, cây, biển gỗ và cụm nút chạm hoàn toàn thông thoáng. |
| **P1** | `snow`: Khe hở ngang màu xanh đậm ~12px dưới chân dãy núi | **RESOLVED** | Khe hở 12px đã **biến mất hoàn toàn**; chân núi tuyết ăn khít liền mạch vào mặt đất tuyết. |
| **P2** | Tỉ lệ landmark `prop-big-2` quá nhỏ | **RESOLVED** | Kim tự tháp (`desert`), lâu đài băng (`snow`) và lâu đài ấm (`autumn`) giờ có tỉ lệ landmark nổi bật, cân xứng bên cạnh cây cối và biển gỗ, đứng sát mặt đất với bóng tiếp xúc AO. |
| **P2** | `autumn/tile-top.png` hơi lạnh xám-be | **RESOLVED** | Mặt trên tile đất đã ấm hơn và hòa hợp hơn với đồi cam đất & lá thu (vẫn hơi sáng nhẹ theo chất màu be cát, dễ chịu). |
| **P2** | Làm dịu viền trắng nhân vật vào `night` | **RESOLVED** | Bộ lọc tối/dịu (`brightness(0.86) contrast(0.96)`) giúp nhân vật hòa hơn vào ánh trăng. Vòng trắng baked trong PNG sprite gốc Kenney là đặc tính tài nguyên. |
| **P2** | `desert` dải màu kem phẳng ở đáy `bg-far.png` | **RESOLVED** | Hạ `background-position-y` kết hợp gradient cồn cát nhẹ giúp chuyển tiếp êm vào mặt đất, hết mảng trơn cứng. |
| **P2** | Biển gỗ chưa có vạch chữ tượng trưng | **RESOLVED** | Hai vạch sơn tối trên mặt biển gỗ nhìn rõ, dễ thương và đồng nhất ở cả 4 biome. |

---

## 3. Đánh giá trực quan từng màn hình (Screenshots)

- **`desert` / `sunset` (`1280×720`):** Kim tự tháp phía sau xương rồng và biển gỗ trông đúng tầm landmark, dải cồn cát đáy hòa mượt vào dải đất, màu hoàng hôn ấm áp và dịu mắt.
- **`snow` / `night` (`1280×720`):** Không còn khe xanh đậm dưới chân núi. Lâu đài băng cân đối giữa rừng thông tuyết, ánh trăng bạc dịu, nhân vật có độ dịu hơn dưới đêm trăng.
- **`autumn` / `sunset` (`1280×720`):** Lâu đài mái đỏ đứng vững và nổi bật, làm nền đẹp cho ong/ốc sên/nấm/ếch. Mặt đất đã ấm màu hơn rõ rệt, biển gỗ có nét gạch gỗ rõ ràng.
- **Mobile `390×844` (`meadow` / `dawn`):** Bố cục rất gọn và cân đối: `.hud-top` phía trên cùng, `.biome-dock` nổi nhẹ bên dưới trên nền mây, khoảng trời rộng thoáng ở giữa, nhân vật và cây/biển gỗ ở dưới không bị che khuất, cụm `.touch-controls` rõ ràng ở đáy.

---

## 4. Điểm số cập nhật (1–10)

| Tiêu chí | Round 1 | Round 2 | Nhận xét ngắn |
| --- | :---: | :---: | --- |
| **Visual depth & lighting polish** | 8.0 | **8.8 / 10** | Hết khe núi tuyết, hết dải kem phẳng ở sa mạc, tỉ lệ landmark tạo chiều sâu tốt hơn hẳn. |
| **Prop grounding & seam cleanliness** | 7.0 | **9.0 / 10** | Toàn bộ prop và landmark đứng sát đất có bóng tiếp xúc, biển gỗ có nét vẽ nhỏ đồng bộ, `snow` liền mạch. |
| **Character & critter rendering** | 8.0 | **8.4 / 10** | 149/149 ảnh sắc nét, 0 broken; lọc dịu ban đêm giúp hòa mắt hơn (giới hạn nhỏ duy nhất là vòng trắng baked trong PNG gốc). |
| **HUD clarity & responsiveness** | 6.5 | **9.4 / 10** | Desktop `1280×720`, laptop `1024×768` và mobile `390×844` đều sạch sẽ, 0 overflow, 0 overlap, nút `i` luôn trong viewport. |
| **Zero-combat calm mood & copy** | 9.5 | **9.5 / 10** | Giữ trọn tinh thần chữa lành, nhẹ nhàng, không áp lực. |

**Điểm trung bình tổng thể:** **9.0 / 10** (tăng từ **7.8 / 10**)

---

## 5. Ghi chú nhỏ không chặn phát hành (Optional Future Polish)

- Trên mobile `390×844`, khoảng cách dọc giữa `.biome-dock` (`bottom: 186`) và `.sign-banner` (`top: 188`) chỉ là `2px`. Khi bật banner gần biển gỗ có thể tăng thêm khoảng `6–10px` cho thoáng hơn.
- Nếu muốn thay hẳn vòng trắng quanh mũ nhân vật ở `night`/`desert`, có thể cân nhắc dùng sprite biến thể không viền mũ trong tương lai (không bắt buộc cho bản hiện tại).
