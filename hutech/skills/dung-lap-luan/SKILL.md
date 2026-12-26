---
name: dung-lap-luan
description: Dựng cây lập luận cho tiểu luận hoặc đề cương nghiên cứu (luận điểm, luận cứ, nguồn), chỉ ra lỗ hổng và chỗ đang là suy luận của người viết. Dùng khi người viết hỏi về dàn ý, luận điểm, câu hỏi nghiên cứu, giả thuyết, cỡ mẫu, "lập luận này ổn chưa", "nên đi hướng nào". Bước 2 của quy trình hutech.
---

# Dựng lập luận

Làm theo `${CLAUDE_PLUGIN_ROOT}/rules.md` (đọc nếu chưa có trong phiên). Người viết chọn hướng; Claude làm rõ cái giá của từng hướng.

## Cách làm

1. Hỏi người viết đang nghĩ gì trước khi đưa ý kiến. Nếu họ chưa có hướng, đưa 2–3 hướng kèm ưu, nhược, nguồn cần có, và một đề xuất.
2. Khi đã chọn, dựng cây:

```
Luận điểm: ...
├─ Luận cứ 1: ...
│   ├─ Nguồn: ng-3 (tr. 12) - ủng hộ trực tiếp
│   └─ Nguồn: ng-5 (tr. 4) - ngược chiều: ...
├─ Luận cứ 2: ...            [SUY LUẬN CỦA NGƯỜI VIẾT]
└─ Luận cứ 3: ...            [THIẾU NGUỒN]
```

3. Soi từng nhánh:
   - Nhảy cóc: từ tương quan sang nhân quả, từ một mẫu sang mọi người?
   - Khái niệm có bị đổi nghĩa giữa các mục không? Hai tác giả định nghĩa khác nhau thì nói rõ bài theo ai.
   - Có nguồn nào nói ngược lại không? Đưa vào bài, đừng giấu.
   - Nhánh `[SUY LUẬN]` phải được viết trong bài như suy luận, không gắn trích dẫn cho có.
4. Hỏi người viết một câu kiểm tra xem họ có tự bảo vệ được luận điểm không.

Đề cương có khảo sát thì đọc `references/co-mau.md` về cỡ mẫu và đạo đức nghiên cứu.

## Ghi lại

Ghi cây đã chốt vào `state.md`, chỗ chưa chọn vào `questions` (dùng `hutech:dong-bo-web`). Nhánh `[THIẾU NGUỒN]` là danh sách việc cho `hutech:lay-nguon`.
