# Cấu hình code-workflow

Chép file này thành `.claude/code-workflow.md` trong repo rồi điền. Mục không áp dụng ghi `không có`.
Không ghi khoá, token, mật khẩu: chỉ ghi tên biến hoặc nơi cất.

## Dự án
- Tên, một câu mô tả:
- Người dùng là ai:
- Repo, nhánh chính:
- Ngôn ngữ trả lời, viết card, commit:

## Người duyệt
- Merge PR thường:
- PR mức `dữ liệu`:
- Phát hành, rollback:
- Trả lời khách, thông báo tới người dùng:

## Bảng việc
- Công cụ và link:
- Cách đọc / ghi (lệnh hoặc connector):

## Thiết kế
- Nơi để bản thiết kế, khổ màn hình phải có:

## Quy ước nhánh
- Ví dụ: `feat/<card>-prN-<slug>`

## Quy ước commit
- Ví dụ: `<mã card> PRN: <nội dung>`

## Lệnh kiểm
- Cài đặt:
- Typecheck / lint:
- Test:
- Build:

## Chạy thử
- Lệnh chạy trên máy và địa chỉ:
- Tài khoản / dữ liệu thử (ghi nơi cất, không ghi mật khẩu):
- Bản preview / staging:

## Vùng nguy hiểm
Đụng vào là mức rủi ro `dữ liệu`.
- Đường dẫn (migration, đồng bộ, thanh toán, phân quyền, native…):

## Cách merge
- Ví dụ: `gh pr merge <số> --squash`
- Merge vào nhánh chính có tự deploy production không:

## Phát hành
- Web / API:
- Mobile:
- Cách kiểm bản đang chạy:

## Cách lùi
- Công tắc tính năng (tên cờ, nơi tắt):
- Đưa về bản trước:
- Điều không lùi được:

## Nguồn vận hành
- Log lỗi:
- Lịch sử deploy:
- Issue / phản hồi người dùng:

## Script gom lỗi
- Lệnh, hoặc mã nhóm của công cụ theo dõi lỗi:

## Thư mục trạng thái
- Ví dụ: `~/.code-workflow/<tên dự án>/`

## Kênh báo
- Nơi nhận báo cáo vận hành:

## Mobile
Dự án không có app mobile thì ghi `không có`.
- Mã app (bản thật, bản Dev):
- Lệnh build Simulator, đường dẫn file `.app`:
- Lệnh đẩy TestFlight, nơi cất API key (chỉ đường dẫn):
- Lệnh dựng APK debug, lệnh smoke test:
- OTA: lệnh phát, file cấu hình, các kênh, cách app chọn bản:
- Máy ảo không được đụng tới:
