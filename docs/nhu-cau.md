# Nhu cầu học tập (chốt ngày 2026-11-15)

## Người học

- Tư duy hình ảnh tốt hơn ngôn từ; thích ví dụ trực quan, có chuyển động.
- Học chủ yếu trên máy tính, dùng **claude.ai chat**.
- Mục tiêu: **hiểu và ứng dụng** kiến thức, không tập trung thi cử.
- Môn đang học (ví dụ): Tâm lý học phát triển — mục tiêu bài: định nghĩa khái niệm tâm lý học phát triển; nhận dạng và phân loại các yếu tố của tâm lý học phát triển.

## Nhu cầu 1 — Mentor bảng trắng

- Người học đưa outline bài (mục tiêu + nội dung); Claude đóng vai mentor.
- Nhịp buổi học:
  1. **THE WHY**: vì sao bài này tồn tại, vì sao có các phần này, chúng liên hệ với nhau thế nào.
  2. Đi qua **từng phần**.
  3. Mỗi phần: hình trên bảng trắng dạng **animation tự chạy**, ví dụ đời thật.
  4. Sau mỗi phần: mentor **hỏi trong chat**, người học trả lời rồi mới sang phần tiếp.
- Nội dung theo kiến thức chung; khi các tác giả/trường phái định nghĩa hoặc phân loại khác nhau → nói rõ, không chọn ngầm.

## Nhu cầu 2 — Nối và ôn bài cũ

- Bài mới thường cần kiến thức bài cũ; người học hay quên.
- Khi bài mới nhắc tới kiến thức cũ → ôn luôn: **hỏi người học nhớ lại trước**, rồi mới giảng lại.
- Sổ tay học tập lưu trong một **artifact trên claude.ai** (đã thử: chat mới đọc được artifact qua link): đầu buổi người học dán link sổ tay; cuối buổi mentor xuất bản sổ tay đã cập nhật. (Trước đó chọn Notion, đã bỏ.)

## Quyết định kỹ thuật

- Repo GitHub là nơi lưu bản gốc skill.
- Cần thêm script đóng gói skill thành `.zip` để upload lên claude.ai; giữ `install.sh` cho Claude Code.
- Hạn chế đã biết: trên claude.ai, Claude không tự xem được animation đã render → người học báo lỗi hiển thị để sửa.
