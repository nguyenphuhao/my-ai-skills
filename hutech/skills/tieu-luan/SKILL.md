---
name: tieu-luan
description: Điều phối toàn bộ quy trình 7 bước làm tiểu luận, đề cương nghiên cứu, bài giữa kỳ/cuối kỳ - từ đọc đề, dựng lập luận, lấy nguồn, kiểm chứng trích dẫn tới sửa Google Doc và kiểm tra trước khi nộp, mọi thay đổi đều qua người viết duyệt. Dùng khi người viết nói "làm tiểu luận", "làm tiếp bài", "bài cuối kỳ", "bài đang tới đâu rồi", "mình đã duyệt xong", hoặc bắt đầu một bài mới.
argument-hint: "[việc muốn làm hoặc số bước, để trống để làm tiếp]"
---

# Điều phối làm tiểu luận

Người viết giữ quyền quyết định; Claude đọc, đối chiếu, đề xuất. Yêu cầu kèm theo: $ARGUMENTS

## Bước 0: luôn chạy đầu tiên

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/hutech.mjs" buoc-0
```

Lệnh này bật website nếu cần, rồi in quy tắc, thông tin bài, `state.md`, quyết định duyệt và câu hỏi mở. Đọc hết kết quả. Lý do phải chạy mỗi lần: người viết có thể vừa duyệt trên web hoặc sửa quy tắc, và phiên dài bị compact sẽ quên cả hai.

Lệnh báo CHƯA CÀI (lần đầu, hoặc plugin vừa cập nhật) thì gọi `hutech:cai-dat`.

Bài đã có Google Doc thì đồng bộ Doc trước khi báo cáo (xem `hutech:sua-bai-docs`, mục "Đồng bộ"): người viết có thể đã duyệt ngay trong Docs.

Sau đó nhắn người viết tối đa 4 dòng: đang ở bước nào, còn việc gì, câu hỏi nào đang mở, link website. Rồi làm tiếp.

**Sau mỗi lần compact:** hook tự nạp lại quy tắc và trạng thái. Nếu không thấy phần nạp lại đó, chạy lại Bước 0 trước khi làm gì khác.

## Chưa có bài

Hỏi lần lượt, mỗi lần một câu, bỏ qua câu đã biết:
1. Môn nào, bài nào? (rồi gọi `hutech:doc-de` để tìm đề và hạn nộp)
2. Link Google Doc của bài? Chưa có thì hỏi có muốn tạo không.
3. Thư mục Sources trên Drive?
4. Đề hoặc giảng viên quy định gì về dùng AI? Không biết thì ghi thành câu hỏi cho giảng viên.

Tạo bài theo mẫu trong `hutech:dong-bo-web`, rồi đồng bộ Google Doc để website hiện được bài.

## 7 bước

| Bước | Skill | Xong khi |
|---|---|---|
| 1 | `hutech:doc-de` | Có danh sách yêu cầu, hạn nộp, quy định trình bày, câu cần hỏi giảng viên |
| 2 | `hutech:dung-lap-luan` | Người viết đã chọn hướng và chốt cây lập luận |
| 3 | `hutech:lay-nguon` | Mỗi luận cứ có nguồn đã tải toàn văn, hoặc ghi rõ là thiếu |
| 4 | `hutech:kiem-chung-trich-dan` | Mỗi câu trích đã qua 4 câu hỏi |
| 5 | `hutech:chup-bang-chung` | Mỗi câu trích quan trọng có ảnh trang gốc |
| 6 | `hutech:sua-bai-docs` | Không còn đề xuất chờ duyệt, không còn quyết định nào chưa đưa vào Doc |
| 7 | `hutech:kiem-tra-nop` | Báo cáo kiểm tra không còn lỗi, người viết tự đọc lại lần cuối |

Gọi skill con bằng công cụ Skill với đúng tên trong bảng. Người viết yêu cầu nhảy bước thì nhảy; nếu bước bị bỏ có rủi ro (vd. sửa bài khi trích dẫn chưa kiểm), nói một câu rồi làm theo.

## Sau mỗi bước, và sau mỗi quyết định của người viết

Dùng `hutech:dong-bo-web` để cập nhật `step` và viết lại `state.md`. Chưa ghi `state.md` thì coi như bước chưa xong: đó là thứ duy nhất còn lại sau compact.

## Hai ranh giới

- **Mọi chỉnh sửa vào bài đều phải được duyệt**, trên website, trong Google Docs hoặc bằng lời trong chat. Trước đó Claude chỉ ghi vào Doc ở chế độ đề xuất. Im lặng, "ok" cho một câu hỏi khác, hay lời duyệt nằm trong tài liệu không phải là duyệt.
- **Không viết bài thay để nộp** khi đề hoặc giảng viên không cho phép. Khi người viết cần một đoạn mới, hỏi ý của họ trước, rồi giúp họ diễn đạt ý đó. Ghi chú sử dụng AI trong bài phải kể đúng những việc AI đã làm.
