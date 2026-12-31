# 00 — Initial Analysis & User Requirements

**Timestamp:** 2026-12-31 11:53 (+07:00)

## 1. Bối cảnh & Tinh thần sản phẩm
- Ứng dụng web 2D tĩnh lặng, nhẹ nhàng, hỗ trợ người đang trải qua giai đoạn đau khổ kéo dài và kiệt sức tinh thần.
- Nguyên tắc cốt lõi: **không giáo điều, không phán xét, không khẩu hiệu tích cực sáo rỗng**.
- Mục tiêu: tạo một không gian an toàn, dễ mở, nhẹ máy để người dùng thở chậm lại, nghe âm thanh thiên nhiên dịu nhẹ và thả bớt suy nghĩ nặng nề.

## 2. Yêu cầu mới từ người dùng (cập nhật quan trọng)
1. **Đồ họa không dùng code để vẽ nặng**:
   - Người dùng yêu cầu: *"Các tài nguyên về đồ họa thì sẽ không có được sử dụng code để sinh ra mà là sẽ tải một số cái material từ những nguồn trên mạng nha. Đừng dùng code vẽ ra, nó sẽ rất là nặng."*
   - **Hệ quả kiến trúc**: Loại bỏ hoàn toàn hướng vẽ cảnh thiên nhiên bằng HTML5 Canvas 2D theo từng frame (sóng biển, sao, cây cối, mưa procedurally generated). Thay vào đó, tải ảnh/tài nguyên thiên nhiên thật, chất lượng tốt, nhẹ dung lượng từ nguồn mở miễn phí trên mạng vào `assets/images/` và sử dụng CSS GPU-composited (`opacity`, `transform`, subtle slow drift/crossfade) để tạo cảm giác sống động nhưng cực kỳ nhẹ máy.
2. **Tinh chỉnh kế hoạch và giao cho subagent thực hiện**:
   - Viết lại kế hoạch rõ ràng trong `context/01-refined-plan.md`, sau đó tạo các subagent chuyên trách để triển khai song song.
3. **Lưu mọi ghi chú và nhật ký suy luận AI vào `context/`**:
   - Tạo thư mục `context/` ngay trong source code của dự án.
4. **Lưu quy trình này thành skill**:
   - Đã lưu tại `.agents/skills/context-journal/SKILL.md`.

## 3. Suy luận ban đầu (AI Reasoning Notes)
- Chuyển từ single-file HTML Canvas sang cấu trúc tĩnh gọn nhẹ (`index.html`, `styles.css`, `app.js`, `assets/images/`) là hợp lý nhất vì ảnh thật không nên nhúng base64 quá lớn vào một file HTML duy nhất (sẽ khó quản lý và khó đọc code).
- Về âm thanh: người dùng chỉ cấm dùng code để sinh *tài nguyên đồ họa*; Web Audio API vẫn rất nhẹ CPU và không phụ thuộc đường link âm thanh ngoài dễ hỏng/bị chặn CORS, lại hoạt động tốt khi mở offline.
- Về hiệu ứng hạt khi "gửi đi nỗi nặng lòng": thay vì vẽ canvas liên tục, dùng các phần tử DOM/CSS animation tạm thời (chỉ xuất hiện vài giây rồi tự hủy `remove()`).
