# Phát / gỡ OTA

Áp dụng cho app nhận bản JS mới mà không qua cửa hàng (EAS Update, Capacitor live update, công cụ tự viết). Tên lệnh lấy ở config: Mobile.
OTA chỉ đổi phần web / JS. Phần native đổi thì phải ra bản mới trên cửa hàng.

## Điều phải biết về cơ chế của dự án

Đọc tài liệu hoặc code rồi trả lời được cả bốn câu trước lần phát đầu tiên, ghi vào config:

1. App chọn bản mới theo gì: mốc giờ, số phiên bản, hay "bản cuối cùng của kênh"? So theo mốc giờ thì gói dựng từ code cũ hôm nay vẫn **đè lên** bản app
   mới hơn.
2. Gói có khai mức native tối thiểu không, và app có từ chối gói không hợp không? Không có thì gói gọi hàm native mới sẽ làm hỏng app cũ.
3. Bản lỗi thì app có tự quay về không? Có hạ cấp được không, hay phải phát bản mới hơn chứa code cũ?
4. App tải lúc nào, dùng lúc nào? Thường là tải ở lần mở đầu, dùng ở lần mở sau.

## 1. Biết người dùng đang ở bản nào (làm lại ngay trước lúc phát)

- Bản đang bán trên cửa hàng. API tra cứu công khai có thể trễ vài giờ; lệch với nguồn khác thì xem thẳng App Store Connect / Play Console.
- Bản đang duyệt hoặc ở kênh beta: có thể lên cửa hàng bất cứ lúc nào, nên luôn tính cả nó.
- Phân bố phiên bản trên máy thật, nếu có số liệu.

## 2. Chọn nền

- Mặc định: nhánh chính mới nhất, khi mọi thứ trên đó đã sẵn sàng tới người dùng.
- Chỉ đưa một thay đổi nhỏ: cắt nhánh từ **đúng commit của bản đang bán**, rồi cherry-pick. Không lấy nền của bản cũ hơn.
- Nền khác nhánh chính: kiểm lại câu 1 ở trên để gói không đè lên bản app mới hơn.

## 3. Thử trước khi hỏi

1. Lệnh kiểm xanh **trên nhánh sẽ build**, không chỉ trên nhánh chính.
2. Build thử không phát (dry run) nếu công cụ có.
3. Lập bảng: từng bản app đang có người dùng, gồm cả bản beta mới nhất → nhận hay không nhận gói này, vì sao.

## 4. Hỏi người duyệt

Nói rõ: máy nào nhận, máy nào không, gói mang thêm gì ngoài việc đang làm, thay gói nào, đã thử ở đâu, chưa thử ở đâu. Đồng ý phát beta không phải là
đồng ý phát bản chung: hỏi từng lần.

## 5. Phát

1. Phát lên kênh beta hoặc tải gói lên mà chưa máy nào nhận.
2. Cài **đúng gói vừa tải lên** vào máy ảo có cùng mức native, mở lại app, xác nhận đang chạy đúng tên gói và luồng chính ổn. Không đạt thì dừng.
3. Mở cho người dùng. Cấu hình nằm trong repo thì đi qua một PR riêng, diff chỉ có mục OTA.
4. Đọc lại cấu hình trên production, tải lại gói và so mã băm nếu có.
5. Ghi sổ theo dõi (`release.md` của skill `code-workflow`).

## 6. Gỡ

- Hỏi trước, rồi trả cấu hình cũ về. Việc này thường chỉ chặn máy **chưa** tải; máy đã tải cần một gói mới hơn chứa code tốt.
- App hỏng tới mức không mở được có thể không nhận được gói mới: nói thật điều này.
- Không bảo người dùng xoá app để gỡ: dữ liệu chưa đồng bộ có thể mất.
