# Bản TestFlight

Đẩy build là việc ra ngoài (lên App Store Connect, tới máy tester): chỉ chạy khi được yêu cầu trong chat.

## Chuẩn bị một lần (người dùng tự làm)

- Tạo app trên App Store Connect đúng mã app, tạo nhóm tester nội bộ và bật tự phát build mới cho nhóm.
- Tạo App Store Connect API key, cất **ngoài repo**, ghi đường dẫn vào config. File `.p8` chỉ tải được một lần, là bí mật: không commit, không gửi qua chat.
  Lộ thì thu hồi và tạo key mới. Claude không tạo key thay.
- Muốn thử nhánh đang làm cạnh bản thật: tạo thêm app Dev, mã app riêng.

## Các bước

1. Kiểm trước, chưa build: có đủ key không (chỉ `ls`), phiên bản Xcode, `git status`. Còn thay đổi chưa commit thì nói rõ là bản build không khớp commit nào.
2. Chưa rõ bản Dev hay bản thật thì hỏi: bản thật đè lên bản App Store trên máy tester.
3. Chạy lệnh ở config, chạy nền.
4. Thành công: báo version và build number. App Store Connect cần thêm thời gian xử lý trước khi tester cài được; lần đầu của một version có thể phải trả
   lời câu hỏi về mã hoá trên trang build, việc này người dùng tự làm.

## Quy tắc

- Build number sinh tự động và luôn tăng (vd. giờ UTC), truyền qua dòng lệnh, không sửa file trong git.
- Không tự nâng version. Gặp lỗi "version đã phát hành" thì báo và đề xuất, chờ đồng ý.

## Lỗi hay gặp

| Triệu chứng | Nguyên nhân thường gặp |
|---|---|
| Version đã phát hành | Version này đã được duyệt, không nhận build mới: nâng version |
| Build number trùng | Chạy hai lần quá sát nhau |
| Cloud signing permission error | API key không đủ quyền để tự tạo chứng chỉ |
| Bị từ chối vì SDK cũ | Xcode cũ hơn mức Apple yêu cầu |
| Lỗi provisioning profile, App Group | Quyền chưa gắn cho mã app hoặc extension trên trang Apple Developer |
