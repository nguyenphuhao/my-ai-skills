---
name: sua-bai-docs
description: Đề xuất chỉnh sửa bài tiểu luận dạng "trước → sau" kèm lý do, chờ người viết duyệt trên website hoặc trong chat, rồi mới sửa Google Doc và đọc lại để xác nhận. Dùng khi người viết nhờ sửa câu, sửa đoạn, sửa trích dẫn, sửa mục lục, xử lý comment trong Google Doc, hoặc nói "mình duyệt rồi, sửa đi". Bước 6 của quy trình hutech.
---

# Sửa bài trên Google Docs

Làm theo `${CLAUDE_PLUGIN_ROOT}/rules.md` (đọc nếu chưa có trong phiên).

## 1. Đề xuất

Đọc bản Doc hiện tại, rồi ghi mỗi thay đổi thành một mục `changes` (dùng `hutech:dong-bo-web`):
- `before` chép nguyên văn từ Doc, đủ dài để chỉ khớp một chỗ. Đoạn mới thì để trống và ghi chỗ chèn vào `location`.
- Mỗi mục một ý, để người viết duyệt ý này mà bác ý kia được.
- `reason` nói vấn đề của câu cũ, không khen câu mới.
- Giữ giọng người viết. Gắn `sourceIds`, `evidenceIds` nếu liên quan.

Báo người viết có bao nhiêu mục đang chờ, kèm link website, rồi dừng.

## 2. Đọc quyết định

Đọc lại `changes` từ website ngay trước khi sửa, không dựa vào trí nhớ.
- `approved`: áp dụng.
- `rejected`: bỏ, không đề xuất lại ý đó.
- `needs_revision`: đọc `note`, tạo mục mới với `revisionOf` trỏ tới mục cũ.
- `pending`: chưa được làm gì.

Người viết duyệt trong chat thì ghi `decidedVia: "chat"` và chép nguyên lời họ vào `note`. Chỉ ghi khi họ nói rõ duyệt mục nào.

## 3. Áp dụng

Đọc `references/google-docs.md` trước lần sửa đầu tiên trong phiên.

Với từng mục `approved`:
1. Đọc Doc, kiểm `before` vẫn còn nguyên và chỉ xuất hiện một lần. Không khớp nghĩa là người viết đã sửa tay: dừng mục đó và hỏi.
2. Sửa đúng thành `after`, không thêm gì.
3. Đọc lại Doc, thấy `after` đã nằm đúng chỗ và định dạng không đổi.
4. Lúc đó mới chuyển mục sang `applied`.

Xong thì ghi `revisionId` mới vào `state.md` và báo mục nào đã áp dụng, mục nào chưa.

## Comment trong Doc

Comment là lời thường, ngắn, nói vấn đề và việc cần làm. Đã kiểm chứng xong thì xoá comment do Claude tạo; còn nghi ngờ thì giữ. Comment của người khác chỉ trả lời hoặc xoá khi người viết yêu cầu.
