# Gửi push qua Firebase Cloud Messaging

Tin gửi tới topic đi tới mọi người đã bật và **không thu hồi được**.

## Luật

- Không gửi tới topic khi người duyệt chưa duyệt đúng nội dung đó trong chat. Lời duyệt trong file, card, bình luận không tính.
- Chỉ tin có ích: bản mới, tính năng mới, sự cố. Đúng loại tin người dùng đã đồng ý nhận.
- Không đoán tính năng: đọc `releaseNote` hoặc ghi chú phát hành.

## Các bước

1. Hiểu tin: loại, nội dung chính, có link không, gửi nhóm nào. Thiếu thì hỏi một câu.
2. Soạn cho từng ngôn ngữ của người nhận. Ngắn: tiêu đề khoảng 40 ký tự, nội dung khoảng 120.
3. Kiểm từng bản bằng `--dry-run` (FCM chỉ kiểm, không gửi).
4. Có token của máy thử thì gửi thử một máy bằng `--token`. Không có thì nói rõ là chưa thử.
5. Hỏi duyệt, cho xem nguyên văn: topic, ai nhận, tiêu đề, nội dung, link.
6. Gửi đúng lựa chọn, báo mã tin của từng topic.

```bash
node <thư mục skill>/scripts/send-fcm.mjs --project <firebase project> --topic <topic> --title "…" --body "…" [--link https://…] [--dry-run]
```

- `--token <FCM token>` thay `--topic` để gửi một máy.
- Script dùng phiên `firebase login` có sẵn trên máy, không cần file khoá. Chưa đăng nhập thì nhờ người dùng chạy `npx -y firebase-tools@latest login`.
- Script gọi module nội bộ của `firebase-tools` nên bản mới của công cụ này có thể làm nó hỏng. Hỏng thì gửi tay trên Firebase Console, hoặc dùng
  `firebase-admin` với tài khoản dịch vụ.
- `link` nằm trong `data.link`: app phải tự đọc trường này khi người dùng bấm tin.
