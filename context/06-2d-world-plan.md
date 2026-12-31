# 06 — Peaceful 2D Side-Scrolling World Plan

**Timestamp:** 2026-12-31 12:11 (+07:00)

## 1. Ý tưởng cốt lõi
Chuyển từ chỉ xem ảnh nền tĩnh sang trải nghiệm **thế giới game 2D cuộn ngang (side-scrolling)** mang cảm giác thân thuộc như Mario / Sonic — **nhưng hoàn toàn yên bình**:
- **Không** quái vật, **không** đánh đấm, **không** máu/mạng, **không** game over, **không** đếm điểm hay áp lực thời gian.
- Chỉ là **đi dạo, chạy nhẹ, nhảy vui, dừng lại nghỉ hoặc uống cà phê/nằm ngủ** cùng chú capybara xuyên qua những vùng cảnh thiên nhiên parallax nhiều lớp.

## 2. Nguyên tắc kỹ thuật (giữ đúng ràng buộc)
- **Không dùng code vẽ đồ họa nặng / không Canvas procedural**: Toàn bộ nhân vật, nền trời, núi, cây, mặt đất đều **tải từ nguồn asset game 2D mở miễn phí** (MIT / CC0):
  - **Nhân vật**: Có sẵn sprite sheet MIT từ `JuKaCo/capibara-pet-for-VSC`:
    - `walk_sheet.png`, `run_sheet.png`, `jump_sheet.png`, `sleep_sheet.png`, `coffee_sheet.png`, `celebrate_sheet.png`
    - Bạn chim condor bay phía trên (nếu muốn): `media/condor/fly_sheet.png`, `sunbathe_sheet.png`
  - **Cảnh parallax & mặt đất**: Tải các layer PNG CC0/MIT (bầu trời, mây, núi xa, đồi, hàng cây, mặt cỏ/đường đất) từ OpenGameArt / Kenney.nl / GitHub MIT.
- **Render mượt 60fps siêu nhẹ**: Dùng DOM/CSS GPU-composited (`transform: translate3d(...)`, `image-rendering: pixelated`, `steps(...)`).
- **Tích hợp nhẹ nhàng với bộ công cụ thư giãn hiện có**: Vẫn giữ âm thanh Web Audio API, vòng tròn nhịp thở, chế độ dịu mắt, và thông điệp ngắn dọc đường (ví dụ mỗi đoạn đi xa sẽ gặp một biển gỗ/đèn lồng nhỏ có câu nói dịu dàng).

## 3. Điều khiển đơn giản (cả máy tính & điện thoại)
- `← / →` hoặc `A / D`: đi bộ trái / phải (giữ `Shift` để chạy bon bon kiểu Sonic nhẹ).
- `Space` / `↑` / `W`: nhảy nhẹ vui mắt (không phạt khi rớt).
- `S` / `↓`: nằm ngủ nghỉ hoặc ngồi uống tách trà/cà phê ấm.
- Trên điện thoại: cụm nút chạm mờ tối giản ở 2 góc dưới (`◀`, `▶`, `↑`, `☾`).
- Chế độ **Tự dạo (Auto-walk)**: bật lên để chỉ cần ngồi ngắm thế giới trôi qua như màn hình nền sống.

## 4. Điểm nhấn không khí (tuỳ chọn theo sở thích)
- Nhặt những **đom đóm / lá vàng / ngôi sao** lơ lửng dọc đường (chỉ phát sáng và tạo tiếng chuông gió rất khẽ — không ép buộc, không tính điểm kỷ lục).
- Đổi khung giờ / bối cảnh: Bình minh hồ rừng, Chiều hoàng hôn đồng cỏ, Đêm trăng bờ biển.

## 5. Quyết định đã xác nhận (2026-12-31 12:12 +07:00)
1. **Thay thế hoàn toàn `index.html`** bằng Thế giới 2D cuộn ngang yên bình.
2. **Phong cách đồ họa**: **Cartoon / Vector phẳng sáng kiểu Mario**, tải bộ tài nguyên CC0 miễn phí từ **Kenney.nl** (hoặc mirror CC0/MIT trên GitHub / OpenGameArt). Không vẽ đồ họa nặng bằng code / Canvas procedural.
3. **Tính năng đã chọn đầy đủ cả 4**:
   - **Tự dạo (Auto-walk)** khi người dùng mệt chỉ muốn ngồi ngắm cảnh.
   - **Đom đóm / ngôi sao lơ lửng** chạm vào phát sáng + chuông gió nhẹ Web Audio (không tính điểm).
   - **Biển gỗ / đèn lồng dọc đường** hiện câu nói ngắn dịu dàng khi đi ngang qua.
   - **Đổi khung giờ**: Bình minh / Hoàng hôn / Đêm trăng.
4. Giữ lại gọn gàng các tiện ích thư giãn: Bộ trộn âm thanh nền Web Audio API, Vòng tròn nhịp thở (`4-4-6` / `4-6`), Gửi đi nỗi nặng lòng (`Buông bỏ`), nút Dịu mắt và nút Hỗ trợ kín đáo (`i`).
