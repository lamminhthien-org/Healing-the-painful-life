# 09 — Nhật ký sửa lỗi (Live GitHub Pages)

## Các lỗi được báo cáo

1. **Nhân vật hiện biểu tượng ảnh vỡ và alt text (`Nhân vật đang dạo bước`)**
   - **Nguyên nhân gốc**: `app.js` thay đổi trực tiếp `playerSprite.src` khi chuyển tư thế (`idle`, `walk-1`, `walk-2`, `jump`, `rest`), và tương tự thay đổi `img.src` cho các sinh vật nền (`snail`, `bee`, `frog`). Trên mạng thực tế / GitHub Pages, khi frame mới chưa kịp cache hoặc đang swap giữa chừng, trình duyệt có thể hiển thị icon ảnh lỗi và alt text.
   - **Cách sửa**:
     - Gắn sẵn toàn bộ 5 thẻ `<img>` của nhân vật vào trong `.player-sprite-wrap[data-pose="idle"]` trong `index.html` với `loading="eager"`, `decoding="async"`, xếp chồng tuyệt đối (`position: absolute; inset: 0`).
     - Chuyển tư thế hoàn toàn bằng CSS (`opacity` / `visibility`) thông qua thuộc tính `data-pose` (`idle` | `walk-1` | `walk-2` | `jump` | `rest`), không còn mutate `img.src`.
     - Áp dụng cùng cơ chế pre-mounted frame stacking (`data-frame="0" | "1"`) cho toàn bộ `snail`, `bee`, `frog` trong `app.js` và `styles.css`.
     - Giữ `alt="Nhân vật đang dạo bước"` trên frame `idle` và `alt=""` + `aria-hidden="true"` trên các frame còn lại để tránh lặp alt text.
     - Đã đối chiếu chính xác tên file và chữ hoa/thường của 25 tài nguyên `assets/world/*.png` trong `index.html`, `styles.css`, `app.js` với ổ đĩa: 25/25 khớp, 0 thiếu, 0 dư.

2. **Nút thông tin `i` ở góc trên bên phải bị cắt khỏi mép phải màn hình**
   - **Nguyên nhân gốc**: Tại màn hình laptop/trung bình (khoảng `1024px` trở xuống), hai nhóm `.hud-left` và `.hud-right` có tổng độ rộng sát hoặc vượt viewport, thiếu `min-width: 0; max-width: 100%` trên `.hud-group`, thiếu `white-space: nowrap; flex: 0 0 auto` trên nút và chưa co gọn hợp lý ở breakpoint `<= 1120px`.
   - **Cách sửa**:
     - Thêm `min-width: 0; max-width: 100%` cho `.hud-group`, `flex-wrap: wrap; max-width: 100%` cho `.time-pills`, `white-space: nowrap; flex: 0 0 auto` cho `.brand-pill` / `.pill-btn`, `flex: 0 0 30px` cho `.pill-icon`.
     - Căn phải gọn gàng cho `.hud-right` trên desktop (`justify-content: flex-end; margin-left: auto`) và căn trái khi xuống dòng trên mobile (`<= 760px`).
     - Thêm breakpoint `@media (max-width: 1120px)` để thu gọn nhẹ khoảng cách/padding của top HUD, đảm bảo mọi nút (bao gồm `i`) nằm trọn trong viewport ở `1024px`, `1280px`, `1440px` và `390px`.

## Xác minh

- `node --check app.js` — PASS (không lỗi cú pháp).
- Kiểm tra đường dẫn tài nguyên `assets/world/*.png` trên `index.html`, `styles.css`, `app.js` — PASS (`Checked unique assets: 25, Missing: 0, Unused on disk: []`).
- Chưa chạy kiểm tra screenshot trình duyệt trong phiên sửa lỗi này (cần kiểm tra lại trực quan trên `1024px`, `1280px`, `1440px`, `390px` sau khi deploy hoặc mở local server).
