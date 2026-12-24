# Chạy app trên iOS Simulator

1. Có công cụ điều khiển Simulator (`mcp__Claude_Code_iOS_Simulator__control`) thì gọi `attach` trước, `device` là tên hoặc UDID máy test. Không có thì dùng
   `xcrun simctl` với UDID lấy từ `xcrun simctl list devices available`.
2. Build bằng lệnh ở config: Mobile, chạy nền. Sửa code rồi thì build lại; app đang mở có thể cũ hơn code.
3. Cài và mở đúng file `.app` lệnh build in ra.
4. Vào bằng tài khoản thử (config: Chạy thử), không đăng nhập tài khoản thật.
5. App có OTA: chắc app đang chạy code vừa build, không phải gói OTA đã tải trước đó. Xoá gói đó trên máy test nếu cần.
6. Đọc màn hình bằng `inspect` trước; chỉ chụp ảnh khi cần xem màu, hình, bố cục. Lấy toạ độ từ kết quả đọc, không đoán.

Simulator không thay được máy thật cho: bút cảm ứng, camera, push, hiệu năng, mua trong app. Ghi các mục đó là "dồn thử tay".

Worktree mới thường thiếu file env và thư mục native vì chúng nằm trong `.gitignore`: triệu chứng là app mở được nhưng đăng nhập và gọi API đều hỏng.
