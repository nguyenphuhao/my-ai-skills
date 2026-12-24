# Bài đăng theo lô

Nhịp gợi ý, đổi ở config: soạn lô một lần mỗi tuần → người duyệt xem trong ngày → hẹn giờ những bài đã duyệt → đọc số liệu một hai lần mỗi tuần để chỉnh lô sau.

Mỗi bài cần giữ: mã (`YYYY-MM-DD` hoặc `YYYY-MM-DD-<slug>`), giờ đăng, chữ cho từng kênh, file, nguồn tính năng, trạng thái (`chờ duyệt`, `đã duyệt`, `cần sửa`,
`đã hẹn`, `đã đăng`, `lỗi`), góp ý, link sau khi đăng.

## A. Soạn lô

1. Đọc số liệu và chiến lược lần trước, đọc góp ý cho lô sau. Áp dụng trong khuôn khổ luật của skill.
2. Chọn chủ đề, không trùng 4 tuần gần nhất, không nói tính năng chưa phát hành. Ngày đã có bài thì không soạn lại.
3. Mở nguồn sự thật của từng chủ đề. **Mọi tính năng, tên nút, bước bấm trong bài phải có trong đó.** Không thấy thì không nói.
4. Viết chữ theo giọng ở config:
   - câu đầu là một tình huống quen thuộc với người đọc, không phải tên sản phẩm;
   - kể một cách làm cụ thể, bằng câu nói đời thường; đọc to lên phải giống đang nói với bạn;
   - chỉnh theo từng kênh thay vì chép y nguyên; đổi dạng bài và cách mở giữa hai ngày liền nhau;
   - có đủ khối link.
5. Dựng ảnh bằng hệ thống thiết kế của dự án, không tự chế font, màu, bố cục. Ảnh giao diện là ảnh chụp thật; phần nào ghép thì nói với người duyệt.
   **Mở xem ảnh** trước khi dùng: chữ không tràn, không che hình, đúng khổ của kênh.
6. Xong bài nào đưa lên nơi chờ duyệt bài đó. Một bài lỗi thì bỏ bài đó, làm tiếp, báo lý do.
7. Báo: danh sách ngày + tiêu đề, bài thiếu, link trang duyệt, hạn duyệt.

## B. Sửa theo góp ý

Chỉ sửa bài đang ở `cần sửa`, đúng theo góp ý, rồi đưa về `chờ duyệt`. Góp ý đòi nói điều không đúng sự thật hoặc không làm được: trả lời lý do, giữ nguyên bài.
Bài đã hẹn giờ thì phải gỡ lịch trước khi sửa. Góp ý ở bài đã đăng là bài học cho lô sau.

## C. Hẹn giờ

1. Chỉ lấy bài có lời duyệt cho đúng bản hiện tại và còn kịp giờ. Đọc lại trạng thái **ngay trước mỗi bài**: người duyệt có thể vừa đổi ý.
2. Xem danh sách đã hẹn của kênh để khỏi trùng. File gửi đi phải đúng là file đã duyệt (so SHA-256 khi có thể).
3. Hẹn giờ bằng công cụ của kênh, đúng chữ, đúng file, đúng giờ, đúng múi giờ. Không thấy chỗ hẹn giờ thì dừng, không bấm đăng ngay.
4. **Trước khi bấm hẹn: chụp màn hình, kiểm tên trang, chữ, ảnh, ngày giờ.** Sai một thứ thì dừng.
5. Thấy bài trong danh sách đã hẹn rồi mới ghi `đã hẹn`, ghi ngay sau từng kênh. Bị chặn thì ghi `lỗi` kèm việc người dùng cần làm.
6. Thay bản mới cho bài đã hẹn: hẹn bản mới trước, thấy nó trong danh sách rồi mới gỡ bản cũ. Ưu tiên chuyển về nháp; chỉ có nút xoá hẳn thì hỏi trước.

Bẫy hay gặp: dán link có `https://` làm sinh thẻ xem trước chen vào bài; gõ `@` hoặc `#` bị ô gợi ý chèn chữ khác, nên dán cả khối; ô soạn cần chờ xem trước hiện đủ.

## D. Số liệu và chiến lược

1. Xác nhận bài đã lên thật, ghi link.
2. Đọc số của kênh và từng bài trong cùng một khoảng ngày để so được với lần trước. Số không thấy thì **để trống**, không ước lượng; không cộng số của các
   kênh tính khác nhau. Video: lấy thêm tỉ lệ giữ người xem.
3. So theo chủ đề, dạng bài, câu mở, giờ đăng. Ít bài hoặc ít lượt xem thì nói rõ là chưa đủ để kết luận.
4. Ghi tóm tắt tối đa 5 câu và 3–5 việc cụ thể cho lô sau. Đây là đề xuất: đổi lịch, giọng hay luật thì hỏi người duyệt, không tự sửa skill.
