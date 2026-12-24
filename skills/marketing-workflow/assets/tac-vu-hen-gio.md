# Tác vụ hẹn giờ mẫu

Tạo bằng tính năng hẹn giờ của Claude, sau khi người dùng đồng ý. Thay `<…>`. Prompt ngắn, trỏ về skill, để sửa skill là tác vụ đổi theo.

Tác vụ chạy lúc không có người: việc gì cần hỏi thì chỉ soạn sẵn. Tác vụ chạy trên máy cá nhân thì máy phải thức. Chạy thử bằng tay một lần trước.

## Soạn lô (hằng tuần)

```text
Soạn lô bài đăng tuần tới cho <dự án>. Gọi skill marketing-workflow, làm đúng bai-dang.md mục "A. Soạn lô".
Chỉ soạn và đưa lên trang duyệt. Không đăng, không hẹn giờ, không duyệt thay. Một bài lỗi không làm dừng cả lô.
Kết thúc: số bài đã soạn, bài nào thiếu và vì sao, link trang duyệt.
```

## Hẹn giờ bài đã duyệt (sau hạn duyệt)

```text
Hẹn giờ những bài <dự án> đã được duyệt. Gọi skill marketing-workflow, làm đúng bai-dang.md mục "C. Hẹn giờ".
Chỉ hẹn bài có lời duyệt cho đúng bản hiện tại. Trước khi bấm hẹn phải thấy đúng tên trang, chữ, ảnh, ngày giờ. Đòi đăng nhập, mã xác minh, captcha hay
giao diện lạ: dừng mạng đó, làm tiếp mạng khác. Kết thúc bằng bảng: bài, mạng, giờ đã hẹn, bài chưa hẹn được và vì sao.
```
