# Bước 3: merge và phát hành theo mức rủi ro

Cùng session với `plan.md` và `build.md`. Người duyệt quyết ở đây, mức độ tuỳ rủi ro của PR (ghi trong body PR).

## Merge một PR

Điều kiện chung: CI xanh, review độc lập đã xử lý xong, mục 4 của `build.md` không còn lỗi. Repo đòi review của người khác thì vẫn phải có.

| Mức rủi ro | Hỏi người duyệt thế nào |
|---|---|
| `nhỏ` | Một câu: "Merge PR <số> (<tóm tắt một dòng>)?" |
| `giao diện` | Gửi ảnh chụp các màn đổi + link PR hoặc bản preview |
| `dữ liệu` | Đưa bản chạy được (preview, staging, bản cài thử) và checklist ngắn: mỗi dòng một thao tác + kết quả mong đợi. Kèm cách lùi |

- Được đồng ý trong chat rồi mới merge, theo config: Cách merge. Nhánh chính tự deploy production thì nói rõ điều đó trong câu hỏi.
- Bị báo lỗi: sửa trên cùng nhánh theo `build.md` (mục 2 tới 7), rồi hỏi lại. Ý mới ngoài epic: đề xuất card.
- Sau merge, ghi card: subtask `done`, link PR, `testNotes` (đã test, chưa test, giả định, dồn thử tay); tích các dòng `criteria` PR này đã đạt, để
  trống dòng `(thử tay)` chưa thử; thêm checkpoint `PR <số> merged <sha> · tiêu chí X/Y · dồn thử tay: …`.
- Còn PR: quay lại `build.md` mục 1, cắt từ nhánh chính mới.

## Phát hành epic (hết PR)

1. Gom mọi dòng `criteria` còn trống thành **một checklist thử tay**. Dòng trống mà không phải việc thử tay thì chưa xong: quay lại PR nhận nó.
2. Chuyển epic sang `review`, gửi người duyệt checklist kèm quyết định đáng xem. Mục được báo đạt thì tích `criteria`.
3. Mọi dòng đã tích và người duyệt đặt `approved`: ghi `releaseNote` (một câu cho người dùng đọc), chuyển `status: release`.
4. Phát hành theo config: Phát hành, hỏi trước mỗi lần phát. Nói rõ: ai nhận, mang thêm gì ngoài epic, lùi bằng cách nào, chưa thử ở đâu.
   App mobile: [mobile/mobile.md](mobile/mobile.md). Báo người dùng có bản mới: skill `marketing-workflow` nếu có cài, không thì soạn sẵn cho người duyệt tự gửi.
5. Kiểm sau khi phát: mở bản thật, thấy đúng version và luồng chính chạy.
6. Ghi sổ theo dõi (mục dưới), epic `done`, checkpoint cuối.

## Ghi sổ theo dõi

Làm ngay khi bản tới người dùng thật (bản beta / nội bộ không ghi). Lượt kiểm vận hành (`van-hanh.md`) đọc sổ này để theo dõi 24 giờ đầu và nhìn
lại sau 7 ngày. Dự án không chạy kiểm vận hành thì bỏ mục này.

Thêm một mục vào mảng trong `releases.json` ở config: Thư mục trạng thái (chưa có file thì tạo `[]`; giữ nguyên các mục khác):

```json
{ "card": "<id card>", "title": "<tên epic>", "kind": "web | api | ota | store", "version": "<tên bản>", "at": "<ISO, lúc tới người dùng>",
  "baseline": ["<signature lỗi đang có trước khi phát>"], "found": [], "day1": null }
```

- `baseline`: chữ ký các lỗi trong log 24 giờ trước lúc phát, tính như mục "Chữ ký lỗi" của `van-hanh.md`. Không đọc được log thì ghi `null`,
  không ghi `[]`: rỗng nghĩa là "trước đó không có lỗi nào".
- Phát xong mà thấy dấu hiệu lỗi gấp: sang `loi-gap.md`.

## Luật

- Claude không đặt `approved`: đó là quyền của người duyệt.
- Chỉ chuyển `done` khi đã tới người dùng thật.
