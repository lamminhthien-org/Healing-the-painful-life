# 01 — Refined Implementation Plan

**Timestamp:** 2026-12-31 11:54 (+07:00)

## 1. Kiến trúc tổng thể
Ứng dụng web tĩnh thuần (Vanilla HTML/CSS/JS, không framework nặng, không build step) sử dụng **tài nguyên hình ảnh tải từ nguồn mở trên mạng** và **chuyển động CSS nhẹ nhàng GPU-accelerated**.

```text
Healing-the-painful-life/
├── index.html
├── styles.css
├── app.js
├── assets/
│   └── images/
│       ├── scene-ocean-night.jpg    # Đêm biển yên bình (ánh trăng / biển đêm)
│       ├── scene-forest-lake.jpg    # Hồ nước trong rừng sáng sớm (sương mờ / ánh nắng)
│       └── scene-rain-window.jpg    # Mưa rơi bên khung cửa ấm áp
├── context/
│   ├── README.md
│   ├── 00-initial-analysis.md
│   ├── 01-refined-plan.md
│   ├── 02-assets-log.md
│   ├── 03-implementation-log.md
│   └── 04-verification-log.md
└── .agents/
    └── skills/
        └── context-journal/
            └── SKILL.md
```

## 2. Ba không gian cảnh sắc (ảnh thật tải từ mạng)
- Chuyển cảnh mượt bằng CSS `opacity` crossfade (`1.4s ease`) — không vẽ lại bằng Canvas.
- Chuyển động siêu nhẹ (slow ambient Ken Burns `scale(1.0) -> scale(1.06)` trong ~45s) có hỗ trợ `prefers-reduced-motion`.
- Lớp phủ màu/vignette dịu mắt bằng CSS gradient tĩnh để chữ dễ đọc và không chói vào ban đêm.
- Đảm bảo 3 file ảnh tối ưu dung lượng (mỗi ảnh nên ≤ ~400–800 KB, độ phân giải ~1600–1920px ngang, không watermark, giấy phép mở như Unsplash/Pexels/Wikimedia Commons).

## 3. Tính năng chính (nhẹ, không gây áp lực)
1. **Chuyển đổi 3 bối cảnh**:
   - Đêm biển yên bình (`ocean`)
   - Hồ rừng sáng sớm (`forest`)
   - Mưa bên khung cửa (`rain`)
2. **Vòng tròn nhịp thở đồng bộ**:
   - Quả cầu ánh sáng CSS (chỉ animate `transform` & `opacity`), hai chế độ `4-4-6` và `4-6`, bật/tắt tùy ý, không đếm điểm hay chuỗi ngày.
3. **Gửi đi nỗi nặng lòng (Tương tác buông bỏ)**:
   - Ô nhập ngắn tùy chọn, khi bấm nút, câu chữ và vài đốm sáng CSS nhẹ bay lên rồi tan biến (`DOM` tạm thời, tự dọn sau animation).
   - Không lưu trữ, không gửi dữ liệu ra ngoài (privacy-first 100% local).
4. **Thông điệp đồng hành tối giản**:
   - Hiện thưa thớt ở góc màn hình khi người dùng bật, giọng văn chân thành, thực tế, tiếng Việt tự nhiên.
5. **Bộ trộn âm thanh nền (Web Audio API)**:
   - 4 thanh trượt độc lập: Sóng biển, Mưa nhẹ, Gió lùa, Drone ấm áp.
   - Nút bật/tắt âm thanh nhanh (mute/unmute mượt bằng `setTargetAtTime`).
   - Lưu ý: chỉ khởi tạo `AudioContext` sau tương tác người dùng để tuân thủ autoplay policy của trình duyệt.
6. **Chế độ màn hình tối dịu mắt (Dim / Night mode)** và nút ẩn gọn bảng điều khiển (`Hide UI`) để toàn màn hình chỉ còn cảnh sắc.
7. **Tương tác chạm nhẹ**: Chạm/click lên nền tạo một vòng sóng CSS rất mờ rồi tự tắt (không dùng Canvas loop).
8. **Nhắc hỗ trợ an toàn tinh tế**: Một nút/liên kết nhỏ kín đáo ở phần thông tin (không đập vào mắt hay gây hoảng) gợi ý tìm đến người thân hoặc chuyên gia nếu thấy quá sức chịu đựng.

## 4. Phân công subagent
1. **Asset Downloader Subagent (`self`)**:
   - Tìm và tải 3 ảnh nền chất lượng tốt, đúng chủ đề, không watermark từ nguồn miễn phí hợp pháp (Unsplash / Pexels / Wikimedia Commons).
   - Tối ưu dung lượng ảnh (nếu cần dùng `sips` có sẵn trên macOS để resize về max 1920px & nén JPEG chất lượng hợp lý).
   - Xác minh file là ảnh hợp lệ (`file`, kích thước, byte size) và ghi đầy đủ nguồn/giấy phép vào `context/02-assets-log.md`.
2. **Frontend Builder Subagent (`self`)**:
   - Xây dựng `index.html`, `styles.css`, `app.js` theo đúng đường dẫn `assets/images/scene-*.jpg`.
   - Đảm bảo responsive trên cả desktop & mobile, không lỗi console, không có code procedural canvas drawing nào.
   - Ghi lại toàn bộ quyết định kỹ thuật & suy luận trong `context/03-implementation-log.md`.
3. **Orchestrator (mình)**:
   - Kiểm tra file thực tế sau khi 2 subagent hoàn thành, test chạy static server cục bộ, rà soát JS syntax/HTML/assets và cập nhật `context/04-verification-log.md`.
