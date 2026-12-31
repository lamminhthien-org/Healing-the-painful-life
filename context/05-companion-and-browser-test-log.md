# 05 — Companion Feature & Browser Visual Test Log

**Timestamp:** 2026-12-31 12:00 (+07:00)

## 1. Tính năng Bạn đồng hành (`Bầu bạn`)
- Đã thêm `.pet-stage` ở góc dưới bên trái (không che khu vực trung tâm hay bảng điều khiển), giữ nguyên hiển thị khi bấm **Ẩn giao diện** để người dùng có thể ngồi yên với cảnh sắc và bạn đồng hành.
- Trong tab **Đồng hành** có thêm bộ chọn 3 chế độ:
  - **Capybara** (mặc định): dùng sprite sheet tải từ nguồn MIT (`assets/images/companion-capybara-sleep.png`, **529 bytes**), chuyển động ngủ 2 frame siêu nhẹ bằng CSS `steps(2, end)` kết hợp quầng sáng ấm áp.
  - **Đom đóm**: đốm sáng CSS dịu nhẹ bay chậm và nhấp nháy nhẹ nhàng.
  - **Tắt**: chỉ giữ cảnh sắc thiên nhiên.
- Vẫn tuân thủ hoàn toàn nguyên tắc **không dùng Canvas / đồ họa sinh bằng code**.

## 2. Kiểm tra trực quan trên Orca Embedded Browser
Đã chạy static server cục bộ (`http://127.0.0.1:8787`) và mở bằng `orca browser`:

- **Console errors**: `No console entries` (0 lỗi JS, 0 lỗi tải tài nguyên) xuyên suốt mọi thao tác.
- **Tài nguyên ảnh nền**:
  - `scene-ocean-night.jpg` (`1920×1052`, `complete: true`) — Ánh trăng và mặt biển đêm dịu mắt, capybara ngủ màu kem nổi rõ.
  - `scene-forest-lake.jpg` (`1920×1284`, `complete: true`) — Sương mờ mặt hồ bình minh rất sắc nét, chữ tiếng Việt dễ đọc.
  - `scene-rain-window.jpg` (`1920×1280`, `complete: true`) — Hạt mưa trên kính với bokeh vàng ấm, tạo cảm giác an toàn.
- **Tương tác đã test**:
  - Chuyển cảnh mượt giữa **Đêm biển** → **Hồ rừng** → **Mưa bên cửa**.
  - Bật âm thanh nhanh (`Âm thanh` → `Đang phát`).
  - Mở tab **Đồng hành**, chuyển đổi **Capybara** ↔ **Đom đóm**.
  - Mở tab **Nhịp thở**, bật vòng tròn nhịp thở (`Hít vào...` → `Giữ nhẹ...` đúng nhịp `4-4-6`).
- **Responsive Mobile (`390×844`)**: Thanh dock dưới gọn gàng thành 2 hàng (3 nút cảnh + 4 nút công cụ), top bar tự ẩn nhãn text chỉ giữ icon sắc nét, vòng tròn nhịp thở căn giữa cân đối.
- Đã tắt local HTTP server tạm sau khi test xong.
