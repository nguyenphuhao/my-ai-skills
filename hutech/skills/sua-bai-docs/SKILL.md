---
name: sua-bai-docs
description: Đề xuất chỉnh sửa bài tiểu luận ngay trong Google Doc ở chế độ đề xuất (Suggesting), kèm lý do và bằng chứng trên website, rồi chấp nhận hoặc bác theo đúng quyết định của người viết. Dùng khi người viết nhờ sửa câu, sửa đoạn, sửa trích dẫn, sửa mục lục, xử lý comment trong Google Doc, hoặc nói "mình duyệt rồi", "sửa đi". Bước 6 của quy trình hutech.
---

# Sửa bài trên Google Docs

Làm theo `${CLAUDE_PLUGIN_ROOT}/rules.md` (đọc nếu chưa có trong phiên). Đọc `references/google-docs.md` trước lần sửa đầu tiên trong phiên.

Mỗi thay đổi sống ở hai nơi: một **đề xuất trong Google Doc** (bản gốc) và một mục `changes` trên website (thêm lý do, nguồn, bằng chứng). Người viết duyệt ở nơi nào cũng được. Khi hai nơi khác nhau, Google Doc đúng.

## 1. Đề xuất

1. Đọc Doc hiện tại. Với mỗi chỗ cần sửa, chọn cụm chữ **ngắn nhất mà chỉ xuất hiện một lần** làm `before`: cụm càng ngắn, người viết càng dễ thấy cái gì đổi. Mỗi thay đổi một ý, để họ duyệt ý này mà bác ý kia được.
2. Ghi vào Doc bằng `update_doc` với `writeControl: {"writeMode": "SUGGEST"}`. Thiếu dòng này là sửa thẳng vào bài: kiểm lại trước mỗi lần gọi.
3. Ghi từng mục vào `changes` (dùng `hutech:dong-bo-web`) với `before` và `after` **đúng y chữ đã dùng trong Doc**. Đoạn mới thì `before` để trống.
4. Đồng bộ Doc lên website (mục "Đồng bộ" bên dưới). Website tự gắn mỗi mục với đề xuất có cùng chữ. Nếu nó báo `CHƯA CÓ ĐỀ XUẤT`, chữ ở hai nơi đang khác nhau: tìm và sửa, đừng bỏ qua.
5. Báo người viết có bao nhiêu đề xuất, kèm link website và link Doc, rồi dừng chờ.

`reason` nói vấn đề của câu cũ, không khen câu mới. Giữ giọng người viết. Gắn `sourceIds`, `evidenceIds` nếu có.

## Đồng bộ

Đọc Doc bằng `read_doc` với `suggestionsViewMode: "SUGGESTIONS_INLINE"` và `commentsIncluded: true`, rồi:

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/hutech.mjs" dong-bo-doc "<id bài>" "<file kết quả>"
```

Doc dài thì Claude Code tự lưu kết quả ra file và cho biết đường dẫn: đưa thẳng đường dẫn đó, không chép lại nội dung. Doc ngắn, kết quả nằm trong phiên, thì đưa JSON qua stdin.

Đồng bộ ở ba lúc: sau khi tạo đề xuất, trước khi làm theo quyết định, và sau khi làm xong.

## 2. Làm theo quyết định

Đồng bộ trước, rồi đọc phần việc lệnh in ra:

- **CẦN CHẤP NHẬN**: gửi `acceptSuggestion` với đúng `suggestionId` đó.
- **CẦN BÁC**: gửi `rejectSuggestion`. Gồm cả mục người viết yêu cầu sửa lại; mục đó cần thêm một đề xuất mới theo `note` của họ, với `revisionOf` trỏ tới mục cũ.
- **TRẢ LỜI TRONG DOC**: người viết đã nhắn ngay trên đề xuất. Nếu họ muốn sửa lại thì chuyển mục sang `needs_revision` với `decidedVia: "chat"`, `note` là nguyên văn lời họ.
- **BỊ XOÁ**: đề xuất biến mất khỏi Doc mà không rõ duyệt hay bác. Hỏi, không đoán.
- Còn lại là chưa quyết định: không đụng tới.

Người viết duyệt bằng lời trong chat thì ghi quyết định lên website trước (`decidedVia: "chat"`, chép nguyên lời vào `note`), chỉ khi họ nói rõ mục nào.

Xong thì đồng bộ lần nữa. Website tự chuyển sang "Đã áp dụng" khi thấy đề xuất đã được chấp nhận trong Doc. Kiểm chữ mới có cùng font và cỡ với chữ xung quanh. Ghi `revisionId` vào `state.md`, báo mục nào đã vào bài.

## Doc không ghi được đề xuất

Công cụ Google Docs trong phiên không có `writeMode` thì nói cho người viết biết. Khi đó website vẫn dùng được: ghi `changes`, chờ duyệt, sửa thẳng đúng những mục `approved`, đọc lại, rồi chuyển từng mục sang `applied`.

## Comment trong Doc

Comment là lời thường, ngắn, nói vấn đề và việc cần làm. Đã kiểm chứng xong thì xoá comment do Claude tạo; còn nghi ngờ thì giữ. Đề xuất và comment của Claude hiện dưới tên người viết, vì dùng tài khoản của họ: nói trước điều này trong lần đầu. Comment của người khác chỉ trả lời hoặc xoá khi người viết yêu cầu.
