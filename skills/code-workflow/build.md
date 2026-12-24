# Bước 2: làm và tự kiểm một PR

Cùng session với `plan.md`. Mỗi PR trong `subtasks` đi hết các mục dưới, rồi sang `release.md` để quyết merge. Còn PR thì quay lại mục 1.
Phần kiểm do máy làm, phần soát do một lượt dùng thử và một lượt review độc lập.

## 1. Bắt đầu PR

- Cắt nhánh (config: Quy ước nhánh) từ nhánh chính vừa fetch, đã có PR trước nếu có.
- Bảng việc: epic `coding`, subtask `doing`.
- Đọc bản thiết kế của PR nếu có, rồi grep đúng code sẽ sửa.

## 2. Code

- Đúng thiết kế và plan: đủ mục, đúng chữ, đúng thứ tự, mọi mục chạy thật. Không nút mờ, không "Sắp có": mục chưa chạy thì không hiện.
- Theo quy ước trong `AGENTS.md` / `CLAUDE.md` và phong cách của file đang sửa.
- Viết test cùng code. Lỗi từng lọt tới người dùng mà tái hiện được bằng test thì thêm test cho nó.
- Lỗi cũ trên nhánh chính: sửa nếu chặn PR (ghi là lỗi cũ), không thì đề xuất card riêng.
- Giả định tự quyết: ghi rõ trong body PR, không giấu.

## 3. Kiểm bằng máy

Mọi lệnh ở config: Lệnh kiểm phải xanh. Trong lúc làm có thể chạy riêng phần đang sửa, trước khi push chạy đủ.
Test đỏ mà nghi không do PR: chạy lại đúng test đó trên nhánh chính rồi mới kết luận.

## 4. Dùng thử như người dùng (chỉ phần PR đổi)

- Dùng tài khoản và dữ liệu thử (config: Chạy thử). Không dùng tài khoản thật, không trỏ vào dữ liệu production.
- Đi luồng chính từ đầu tới cuối và tự hỏi: lần đầu có hiểu không, mấy bước, có phản hồi không, chữ có nói sai sự thật không, có đúng thiết
  kế không. Thêm khổ màn hình khác khi PR đổi layout; trạng thái xấu (mất mạng, rỗng, đang tải) khi PR đụng tới.
- Đọc giao diện bằng công cụ đọc trang trước, chỉ chụp ảnh ở chỗ cần nhìn. Chụp **một ảnh mỗi màn đổi** để đính vào PR.
- PR không có giao diện (API, thư viện, job): gọi thật một lần với đầu vào hợp lệ và một lần với đầu vào sai, ghi kết quả vào PR.
- Không thử được ở đây: ghi "dồn thử tay", không cố thử, không nói đã thử.

## 5. Review độc lập

Chạy skill `code-review` (mức `medium`) trên diff của nhánh: một lượt đọc bằng bối cảnh mới. Sửa mọi lỗi thật nó tìm ra, rồi chạy lại mục 3 và
phần liên quan của mục 4. Lỗi nó báo mà không đúng thì ghi lý do vào body PR.

## 6. Cổng dữ liệu (chỉ PR mức `dữ liệu`)

- Có test đọc dữ liệu **định dạng cũ** (bản người dùng đang có) bằng code mới, ghi rồi đọc lại không mất gì. Thiếu thì viết.
- Thay đổi không đảo ngược được (xoá, ghi đè, đổi khoá, bỏ cột) phải có đường lùi hoặc bản sao trước khi ghi.
- Migration: chạy thử trên DB thử, và code đang chạy ở production vẫn sống được với schema mới trong lúc deploy.
- Phân quyền, thanh toán: có test cho trường hợp bị từ chối, không chỉ trường hợp thành công.
- Ghi mục "Cổng dữ liệu" trong body PR: đổi gì, test nào chứng minh, cách lùi.
- Đụng vùng nguy hiểm thì theo mức này, dù epic được gắn mức thấp hơn.

## 7. Mở PR

- Commit theo config: Quy ước commit, chỉ add file mình sửa. Không commit file env, file sinh ra lúc build, cấu hình riêng của máy.
- Push, mở PR theo mẫu PR của repo nếu có. Body: subtask, đã làm, lệch có chủ ý, giả định, đã test, dồn thử tay, ảnh chụp, **mức rủi ro**,
  mục Cổng dữ liệu nếu có.
- Chờ CI xanh. CI đỏ: sửa, push lại.
- Sang `release.md`, mục "Merge một PR".

## Luật

- Không dừng giữa chừng để báo tiến độ: chỉ kết thúc lượt khi chờ người duyệt hoặc bị chặn thật.
- Sửa cùng một lỗi hai lần không xong: dừng vá, tìm nguyên nhân gốc hoặc đổi cách.
- Ghi Bảng việc bị từ chối vì xung đột: đọc lại rồi ghi, không ghi đè.
