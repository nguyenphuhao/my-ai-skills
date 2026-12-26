---
name: kiem-chung-trich-dan
description: Đối chiếu từng câu trích dẫn trong bài với toàn văn nguồn gốc theo 4 câu hỏi (khái niệm, mẫu, chiều và độ mạnh, sơ cấp hay thứ cấp), ghi trang in và trang PDF. Dùng khi người viết hỏi "trích thế này đúng chưa", "kiểm tra trích dẫn", "nguồn có nói vậy không", "khoảng trống nghiên cứu", hoặc trước khi nộp bài. Bước 4 của quy trình hutech.
---

# Kiểm chứng trích dẫn

Làm theo `${CLAUDE_PLUGIN_ROOT}/rules.md` (đọc nếu chưa có trong phiên).

## Cách làm

1. Đọc bài, lập danh sách mọi câu có trích dẫn, kể cả câu nêu số liệu mà không trích.
2. Với từng câu, mở **toàn văn** nguồn và tìm đúng đoạn làm căn cứ. Tóm tắt (abstract) không đủ: phần kết quả thường kèm điều kiện mà tóm tắt bỏ qua.
3. Trả lời 4 câu hỏi, mỗi câu có `result` và `note`:

| Khoá | Câu hỏi | Bẫy hay gặp |
|---|---|---|
| `concept` | Cùng khái niệm? | "Áp lực học tập" không phải "kiệt sức"; "kỳ vọng" không phải "kiểm soát" |
| `population` | Cùng đối tượng, cùng loại mẫu? | Sinh viên thay cho học sinh, nước khác, mẫu lâm sàng |
| `direction` | Cùng chiều và độ mạnh? | Tương quan thô còn, mô hình đã hiệu chỉnh thì mất; viết "gây ra" cho nghiên cứu cắt ngang |
| `primary` | Sơ cấp hay thứ cấp? | Trích con số mà bài này lấy lại từ bài khác |

   `result` là `dat`, `luu_y`, `khong_dat` hoặc `chua_kiem`. Chưa có toàn văn thì là `chua_kiem`, không đoán.

4. Ghi cả **trang in** (số in trên giấy, dùng để trích) và **trang PDF** (để mở nhanh).

## Câu "khoảng trống nghiên cứu"

"Chưa có nghiên cứu nào..." là câu dễ sai nhất. Tìm lại bằng cả tiếng Việt và tiếng Anh, ghi đã tìm ở đâu, từ khoá gì, ngày nào. Thường nên viết hẹp lại: "trong phạm vi tài liệu người viết tiếp cận được...".

## Kết quả

Báo người viết theo thứ tự nặng trước: câu không đạt, câu cần lưu ý, câu chưa kiểm được, rồi số câu đạt. Mỗi câu có vấn đề kèm đoạn gốc và vị trí.

Ghi từng câu vào `evidence` (dùng `hutech:dong-bo-web`), cập nhật `citedIn` của nguồn. Muốn sửa câu trong bài thì qua `hutech:sua-bai-docs`, không sửa ngay ở bước này.
