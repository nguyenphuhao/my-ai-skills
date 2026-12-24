# Lỗi gấp: chặn trước, sửa sau

Đường tắt thay cho `plan.md` khi bản đang chạy làm hỏng việc của người dùng. Chỉ dùng khi có ít nhất một dấu hiệu:

- Sản phẩm không mở được, hoặc trắng màn.
- Mất, hỏng, lộ, hoặc có nguy cơ ghi đè dữ liệu.
- Không đăng nhập, không thanh toán, hoặc không dùng được luồng chính.
- Nhiều người cùng gặp một lỗi mới sau khi phát.

Không có dấu hiệu nào thì là lỗi thường: theo mục "Việc chưa có trong bảng" ở `SKILL.md`. Không chắc thì nói rõ đang thấy gì và để người duyệt quyết.

## 1. Xác định nhanh

- Lỗi gì, bao nhiêu lần, nền nào, bắt đầu từ lúc nào; bản nào vừa phát trước đó (sổ theo dõi, lịch sử deploy).
- Bản lỗi có đổi **định dạng dữ liệu đã lưu** hoặc migration không. Có thì **không quay về code cũ** cho tới khi chắc code cũ đọc được dữ liệu
  mới: quay về có thể làm mất thêm dữ liệu. Khi đó chặn bằng công tắc, hoặc sửa tới.

## 2. Hỏi một câu, rồi chặn

Chọn cách nhẹ nhất chặn được lỗi, theo config: Cách lùi. Thứ tự ưu tiên: tắt công tắc của đúng tính năng → đưa về bản tốt gần nhất → phát bản vá.

Gửi người duyệt: chuyện gì, ảnh hưởng ai, cách chặn, người dùng sẽ mất gì trong lúc chặn. Hỏi một câu gồm cả hai việc: chặn ngay, và bắt đầu sửa
theo đường tắt này. Chưa có câu đồng ý thì không làm việc nào.

- Tắt công tắc: grep tên cờ trước để chắc nó tắt đúng chỗ lỗi.
- Rollback web / API không lùi migration. Sau rollback, nền tảng deploy có thể ngừng tự đưa bản mới lên production: khi bản sửa đã merge, kiểm
  production đã trỏ về bản đó chưa.
- App mobile: bản native đã phát không thu hồi được; OTA có thể không hạ cấp được. Xem skill `code-workflow-mobile`, file `ota.md`.
- Chặn xong thì tự kiểm lại lỗi còn không, rồi báo một dòng.
- Người dùng cần biết (mất dữ liệu, tính năng bị tắt lâu): soạn thông báo, người duyệt xem nguyên văn rồi mới gửi.
- Lộ dữ liệu hay khoá: báo ngay người phụ trách bảo mật của công ty, giữ lại log, không tự kết luận phạm vi.

## 3. Sửa

1. Tìm card của lỗi; chưa có thì tạo theo `code-workflow-add-idea`, `kind: bug`, ưu tiên cao nhất. Ghi triệu chứng, bản lỗi, đã chặn bằng gì.
2. Bỏ `plan.md`. Ghi thẳng lên card: `plan` một dòng, `criteria` (lỗi hết, và tính năng chạy lại sau khi mở chặn), một subtask, `status: coding`.
3. Làm theo `build.md`, một PR, sửa nhỏ nhất đủ hết lỗi. Không dọn dẹp, không cải tiến kèm. Bắt buộc:
   - một test đỏ trước khi sửa và xanh sau khi sửa (không viết được thì ghi lý do trong PR);
   - đủ mục 3, 4, 5 của `build.md`; đụng dữ liệu thì đủ mục 6, dù gấp tới đâu.
4. Merge và phát theo `release.md`, vẫn hỏi trước mỗi việc.

## 4. Mở chặn và khép lại

- Bản sửa đã tới người dùng: hỏi rồi bật lại công tắc đã tắt. Ghi "còn tắt cờ …" vào checkpoint cho tới khi bật.
- Ghi bản sửa vào sổ theo dõi như mọi bản phát.
- Checkpoint cuối trên card: nguyên nhân gốc, vì sao các bước kiểm không bắt được, và một việc cụ thể để lần sau bắt được (test, luật, hay card mới).
