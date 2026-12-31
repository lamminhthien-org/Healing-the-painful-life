# 07 — 2D Side-Scrolling World Implementation Log

**Timestamp:** 2026-12-31 12:14 (+07:00)

## 1. Tổng quan thay đổi
Thay thế hoàn toàn `index.html`, `styles.css`, và `app.js` bằng **thế giới game 2D cuộn ngang yên bình (zero-combat)** mang cảm giác Mario/Sonic nhẹ nhàng, sử dụng 100% tài nguyên PNG thật từ Kenney (CC0) trong `assets/world/`.

- **Không `<canvas>`, không vẽ đồ họa bằng code**: toàn bộ nhân vật, nền đồi, mặt cỏ, đất, cây, bụi cỏ, nấm, biển gỗ, mây và ngôi sao đều là `<img>` / CSS `background-image`.
- **Không CDN / thư viện ngoài / font ngoài**: 100% vanilla HTML/CSS/JS, chạy offline hoàn toàn, `lang="vi"`.
- **Không chiến đấu, không quái vật, không điểm số, không áp lực thời gian**.

## 2. Kiến trúc World Engine (`app.js`)
- **Seamless circular world wrap**: `WORLD_WIDTH = 3600px`, hàm `mod()` và `wrappedDelta()` tính khoảng cách ngắn nhất qua mép nối `0 ↔ 3600` để nhân vật đi trái/phải vô tận không bị cụt đường hay giật hình.
- **Vòng lặp `requestAnimationFrame` có clamp delta-time (`MAX_DT = 0.05s`)**:
  - Đi bộ: `195 px/s`, chạy nhẹ (`Shift`): `320 px/s`, tự dạo (`Tự dạo`): `118 px/s`, damping mượt khi bắt đầu/dừng.
  - Nhảy mềm: `JUMP_VELOCITY = 510 px/s`, `GRAVITY = 1350 px/s²`, kèm bóng dưới chân thu nhỏ theo độ cao và hiệu ứng squash-stretch nhẹ khi tiếp đất.
- **Tốc độ Parallax nhiều lớp**:
  - Bầu trời (`sky-layer`), sao lấp lánh CSS (`sky-stars`) và mặt trời/mặt trăng chuyển màu mượt theo 3 khung giờ: `dawn` (**Bình minh**), `sunset` (**Hoàng hôn**), `night` (**Đêm trăng**).
  - Mây trôi (`prop-cloud-1.png`, `prop-cloud-2.png`): `0.08×` camera + tốc độ trôi riêng từng đám mây.
  - Đồi nền (`bg-hills.png`): `0.18×` camera qua `background-position-x`, dùng CSS `mask-image` phía trên và `filter` theo khung giờ để hoà mượt vào nền trời bình minh / hoàng hôn / đêm trăng.
  - Hàng cây xa (`prop-tree.png`): `0.62×` camera tạo chiều sâu nhẹ.
  - Đạo cụ mặt đất (`prop-tree.png`, `prop-bush.png`, `prop-flower.png`, `prop-sign.png`): `1.0×` camera, đặt sát mép trên dải cỏ (`--ground-height`).
  - Mặt đất lặp liền mạch (`tile-grass-top.png` + `tile-dirt.png`): `1.0×` camera.
- **Chu kỳ sprite nhân vật**:
  - Preload cả 5 frame (`player-idle.png`, `player-walk-1.png`, `player-walk-2.png`, `player-jump.png`, `player-rest.png`) để không chớp hình.
  - Đổi frame bước chân mỗi `0.19s` khi đi bộ (`0.12s` khi chạy nhẹ), lật hướng bằng `scaleX(-1)`, `player-jump.png` trên không, `player-rest.png` kèm chữ `z` nhẹ khi nghỉ (`S` / `↓` / `☾`).
- **Biển gỗ thông điệp (`SIGNPOSTS`)**:
  - 8 biển gỗ rải đều quanh `3600px` với câu nói dịu dàng tiếng Việt.
  - Kích hoạt theo khoảng cách vòng tròn (`SIGN_TRIGGER_DIST = 148px`), làm nổi sáng nhẹ biển gỗ đang đứng gần và hiện banner mềm mại ở vùng trời phía trên.
- **Ngôi sao lơ lửng (`STARS_DATA`) — không tính điểm**:
  - 10 ngôi sao nhấp nhô hình sin ở cả tầm đi bộ và tầm nhảy.
  - Chạm vào tạo vòng sáng radial CSS (`star-burst`) + tiếng chuông gió ngũ cung Web Audio API, sau `12000ms` tự hiện lại êm ái.

## 3. Quyết định UX & Kỹ thuật
- Giữ HUD tối giản dạng pill mờ góc trên để **~90%+ màn hình là thế giới 2D thoáng sáng**:
  - Trái: badge `Dạo bước yên bình` + chọn khung giờ (`Bình minh` / `Hoàng hôn` / `Đêm trăng`).
  - Phải: `Tự dạo`, `Âm thanh` (4 slider Web Audio: `Gió nhẹ`, `Mưa khẽ`, `Sóng xa`, `Nền ấm` + Tắt/Bật tiếng, khởi tạo lazy sau thao tác người dùng), `Nhịp thở` (quả cầu thở CSS `4-4-6` / `4-6`), `Buông bỏ` (viết nỗi nặng lòng rồi thả thành đốm sáng bay lên trời, không lưu/không gửi mạng), `Dịu mắt`, nút hỗ trợ kín đáo `i`.
- Đóng mọi popover bằng `Escape` hoặc click ra ngoài.
- Hỗ trợ cảm ứng mobile (`◀`, `▶`, `↑`, `☾`) ở `@media (max-width: 900px), (pointer: coarse)` và tôn trọng `prefers-reduced-motion`.
- Xử lý nền trời xanh đục sẵn trong `bg-hills.png` bằng `mask-image` chuyển mờ dần từ trên xuống để cả 3 khung giờ (nhất là Hoàng hôn và Đêm trăng) không bị vệt sáng lạc tông phía sau đồi.

## 4. Kiểm tra cú pháp & tài nguyên
- `node --check app.js`: **PASS (`SYNTAX_OK`)**
- Đối chiếu toàn bộ 15 file PNG trong `index.html`, `styles.css`, `app.js` với `assets/world/`: **15/15 OK** (không thiếu đường dẫn nào).

## 5. Nâng cấp Chiều sâu, Sinh vật nền & Ánh sáng 2D (2026-12-31)
- **Đa lớp Parallax & Phối cảnh khí quyển (Aerial Perspective)**:
  - `bg-cloud-layer.png` (`0.06×` + trôi nhẹ tự động)
  - `bg-mountains.png` (`0.12×`, phối màu sương núi theo `dawn` / `sunset` / `night`)
  - `mist-band--far` (dải sương mờ tách núi và đồi lớn)
  - `bg-hills-large.png` (`0.22×`)
  - `bg-forest.png` (`0.29×`, mask mờ dần ở đỉnh vào lớp sương)
  - `mist-band--mid` (dải sương mờ tách rừng thông và đồi gần)
  - `bg-hills.png` (`0.36×`)
  - Hàng cây xa `prop-tree.png` (`0.64×`) + `mist-band--near` (ánh sáng phản xạ nhẹ sát đường cỏ)
- **Sinh vật nền yên bình (zero collision, zero damage)**:
  - 4 chú **ốc sên** (`critter-snail-1/2.png`, 2-frame `0.42s`, bò qua lại kèm lật hướng & bóng AO)
  - 5 chú **ong** (`critter-bee-1/2.png`, 2-frame đập cánh `0.11s`, lượn sóng hình sin gần bụi cỏ/nấm)
  - 3 chú **ếch** (`critter-frog-1/2.png`, ngồi yên và thỉnh thoảng nhảy nhẹ kèm bóng AO thu nhỏ theo độ cao)
- **Hiệu ứng ánh sáng 2D GPU-friendly (thuần CSS, không `<canvas>`)**:
  - **Volumetric God Rays**: 4 chùm tia nắng/trăng xiên nhẹ thở đều theo khung giờ (`dawn` vàng ấm, `sunset` hổ phách-hồng, `night` bạc-xanh).
  - **Global Illumination / Rim Glow**: vầng tán xạ lớn quanh mặt trời/mặt trăng, đường viền sáng sát mép cỏ (`ground-rim-light`), và `drop-shadow` rim-light trên nhân vật, cây, sinh vật.
  - **Ambient Occlusion (AO)**: bóng tiếp xúc elip mềm dưới nhân vật (co/mờ động khi nhảy), từng cây/bụi cỏ/nấm/biển gỗ, ốc sên/ếch, cùng dải bóng seam giữa cỏ và đất (`ground-seam-ao`) và bóng nhẹ phía trên HUD (`hud-top-ao`).
  - **Hạt khí quyển (`ambient-motes`)**: 18 hạt bụi nắng/phấn hoa bay lơ lửng ban ngày (`dawn`/`sunset`), chuyển thành đom đóm vàng phát sáng dịu trong đêm (`night`).
  - **Cinema Vignette** nhẹ ở 4 góc hướng ánh nhìn vào trung tâm thế giới.
- **Kiểm tra sau nâng cấp**:
  - `node --check app.js`: **PASS (`SYNTAX_OK`)**
  - Kiểm tra toàn bộ đường dẫn `assets/world/*.png`: **25/25 OK**
