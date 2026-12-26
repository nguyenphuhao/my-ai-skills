# Kỹ thuật sửa Google Docs

Tên yêu cầu dưới đây theo Google Docs API `batchUpdate`, dùng qua công cụ `update_doc` của MCP Google Docs. Xem mô tả công cụ trong phiên trước, vì tham số có thể khác.

## Đề xuất
- `writeControl: {"writeMode": "SUGGEST"}` biến mọi yêu cầu trong batch thành đề xuất. Mỗi yêu cầu `replaceAllText` thành một đề xuất riêng, nên gộp nhiều thay đổi vào một batch được.
- Thêm câu mới: `insertText` ở chế độ đề xuất.
- `acceptSuggestion` và `rejectSuggestion` nhận `suggestionId` (dạng `suggest.xxxx`), không kèm `writeMode`.
- Trạng thái đọc lại ở `suggestions[].status`: `OPEN`, `ACCEPTED`, `REJECTED`.
- Chữ được chấp nhận giữ font và cỡ của đoạn. Vẫn nên kiểm lại sau khi chấp nhận.
- Không đề xuất được thay đổi cho header, footer và định dạng trang: các việc đó hỏi người viết rồi mới sửa thẳng.

## Sửa chữ
- Đọc Doc, lấy `revisionId`. Mọi batch dùng chỉ số phải kèm `writeControl.requiredRevisionId`, để không ghi đè khi người viết đang gõ.
- Chỉ số tính theo đơn vị UTF-16. Nhiều lần chèn trong một batch thì làm chỉ số **lớn trước**, để các chỉ số nhỏ không bị xê dịch.
- Sửa câu: `replaceAllText` khớp nguyên câu, `matchCase: true`. Lệnh này thay **mọi** chỗ khớp, nên kiểm trước là chỉ có một.
- Chữ chèn vào chỗ placeholder thừa kế kiểu của placeholder (đỏ, đậm): đặt lại text style sau khi thay.

## Comment
- `insertComment` (range + content) và `deleteComment` chạy được. Không có `updateComment`: muốn đổi thì xoá rồi tạo lại.

## Mục lục
- Tiêu đề "MỤC LỤC" không để kiểu Heading, nếu không nó tự chui vào mục lục.
- Font, cỡ, đậm của mục lục chỉnh bằng `updateTextStyle`; dòng thừa xoá bằng `deleteContentRange`.
- Bấm làm mới mục lục trong Docs có thể làm mất định dạng: làm mới xong thì kiểm lại.

## APA 7 (khi đề yêu cầu)
- Danh mục xếp theo họ tác giả; cùng tác giả đầu thì xét tác giả thứ hai.
- Tên ghi đúng như in trên từng bài.
- Với trích dẫn dạng kể (tác giả nằm trong câu), nhắc lại trong cùng đoạn thì bỏ năm được. Trích trong ngoặc thì luôn giữ năm.
- Không chắc một trường hợp thì tra apastyle.apa.org, không đoán.

## Thử nghiệm
Muốn thử một cách sửa mới thì tạo bản sao của Doc và thử trên đó, không thử trên bài thật.
