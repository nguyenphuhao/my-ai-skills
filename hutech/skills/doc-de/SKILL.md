---
name: doc-de
description: Đọc đề tiểu luận, yêu cầu, hạn nộp, thang điểm, bài mẫu và slide giảng viên, rồi lập danh sách yêu cầu và câu cần hỏi giảng viên. Dùng khi người viết đưa đề bài, hỏi "đề yêu cầu gì", "hạn nộp khi nào", "trình bày thế nào", hoặc bắt đầu một bài mới. Bước 1 của quy trình hutech.
---

# Đọc đề

Làm theo `${CLAUDE_PLUGIN_ROOT}/rules.md` (đọc nếu chưa có trong phiên).

## Tìm tài liệu

Nếu phiên có MCP của web lớp, tìm công cụ theo tên cuối: `han_nop`, `mon_hoc`, `tim_tai_lieu`, `doc_tai_lieu`, `tai_tai_lieu`. Lấy: đề, hướng dẫn trình bày, bài mẫu, slide liên quan. Không có MCP thì xin người viết đưa file.

Đọc hết từng tài liệu. Bản chữ trích thiếu hoặc lỗi thì tải file gốc về đọc. Phần không đọc được thì nói rõ trang nào.

## Kết quả đưa người viết

1. **Yêu cầu bắt buộc:** mỗi dòng kèm vị trí (tài liệu, trang/mục). Gồm nội dung, cấu trúc, độ dài, chuẩn trích dẫn, trình bày, cách nộp.
2. **Hạn nộp**, và nguồn của hạn đó. Hai nơi ghi khác nhau thì nêu cả hai.
3. **Quy định về dùng AI.** Không thấy thì ghi "đề không nói", không suy ra là được phép.
4. **Chỗ đề mâu thuẫn, thiếu hoặc có lỗi:** soạn sẵn thành câu hỏi gửi giảng viên.
5. **Khác biệt giữa bài mẫu và đề:** đề được ưu tiên, bài mẫu chỉ để tham khảo.

Không đoán tiêu chí chấm. Suy ra từ thang điểm thì ghi rõ là suy ra.

## Đề có khảo sát

Đề yêu cầu cỡ mẫu thì đọc `${CLAUDE_PLUGIN_ROOT}/skills/dung-lap-luan/references/co-mau.md`.

## Ghi lại

Dùng `hutech:dong-bo-web`: cập nhật `dueDate`, `assignment`, `aiPolicy`; mỗi câu hỏi cho giảng viên là một mục trong `questions` với `askedTo: "giang-vien"`.
