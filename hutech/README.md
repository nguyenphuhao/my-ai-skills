# Plugin `hutech` và website duyệt tiểu luận

Claude đọc đề, tìm nguồn, đối chiếu trích dẫn và **đề xuất** sửa bài. Đề xuất hiện ngay trong Google Doc ở chế độ Suggesting và trên website kèm lý do, bằng chứng. Người viết duyệt ở nơi nào cũng được; chữ gốc giữ nguyên tới khi được chấp nhận.

```
hutech/                  # gốc plugin
  skills/                # 10 skill
  rules.md               # quy tắc gốc
  hooks/  scripts/
  web/                   # website Next.js chạy trên máy

~/hutech-tieu-luan/      # tài liệu của bạn, chỉ nằm trên máy bạn
  data/  rules.md  .venv/
```

## Cài đặt (macOS)

```bash
claude plugin marketplace add nguyenphuhao/my-ai-skills
```

```bash
claude plugin install hutech@my-ai-skills
```

Mở phiên Claude Code mới rồi gõ lệnh dưới. Skill kiểm tra Node (≥ 20.9), pnpm, poppler, qpdf, Python, hỏi trước khi cài thứ còn thiếu, rồi cài website:

```text
/hutech:cai-dat
```

Sau mỗi lần cập nhật plugin, chạy lại `/hutech:cai-dat`. Tài liệu trong `~/hutech-tieu-luan/` không bị ảnh hưởng.

Google Docs, Google Drive, web lớp và Claude in Chrome là các kết nối riêng, bật trong Claude trước khi dùng.

**Phát triển plugin:** thêm marketplace bằng đường dẫn thư mục clone (`claude plugin marketplace add "$PWD"`), khi đó Claude Code đọc file tại chỗ.

## Dùng

Trong Claude Code:

```text
/hutech:tieu-luan
```

Skill tự bật website ở http://localhost:3939, nhắc bài đang ở đâu rồi làm tiếp.

Website hiện bài như trang Google Docs, thẻ duyệt nằm ở lề phải cạnh chỗ sửa; Bằng chứng, Nguồn, Tiến độ mở ở cột bên cạnh. Duyệt trên website thì quyết định được đưa vào Google Doc khi Claude làm tiếp, vì website không tự gọi Google.

Phím tắt: `A` duyệt, `E` trả lời để Claude sửa lại, `R` bác, `U` hoàn tác, `J`/`K` chuyển đề xuất.

| Bước | Skill | Việc |
|---|---|---|
| 1 | `doc-de` | Đọc đề, hạn nộp, quy định |
| 2 | `dung-lap-luan` | Cây lập luận |
| 3 | `lay-nguon` | Tìm và tải toàn văn |
| 4 | `kiem-chung-trich-dan` | Đối chiếu trích dẫn theo 4 câu hỏi |
| 5 | `chup-bang-chung` | Ảnh trang gốc có tô màu |
| 6 | `sua-bai-docs` | Đề xuất trong Doc, chờ duyệt, chấp nhận hoặc bác |
| 7 | `kiem-tra-nop` | Kiểm tra trước khi nộp |
| | `cai-dat`, `dong-bo-web` | Hỗ trợ |

## Dữ liệu

```
~/hutech-tieu-luan/data/
  essays.json          # { activeEssayId, essays: [id] }
  <id bài>/
    essay.json         # môn, đề, docId, hạn nộp, bước hiện tại, quy định dùng AI
    state.md           # trạng thái để nạp lại sau compact
    document.json      # bản sao Google Doc và trạng thái các đề xuất
    changes.json       # thay đổi: before, after, reason, status, note, decidedVia, revisionOf, suggestionId
    sources.json       # nguồn
    evidence.json      # câu trích, 4 câu hỏi, ảnh
    evidence/          # ảnh PNG
    questions.json     # câu hỏi đang mở
```

Skill và website đều ghi qua API của website, xếp hàng từng lần ghi, nên không đè lên nhau. Schema nằm ở `web/lib/schema.ts`. Tự sao lưu `~/hutech-tieu-luan/` nếu muốn giữ lâu dài. Đổi chỗ lưu bằng biến môi trường `HUTECH_HOME`.

## Sau khi phiên bị compact

Hook `SessionStart` nạp lại `rules.md` và `state.md` cho những phiên đã dùng skill `hutech`. Phần nạp vào tối đa 10.000 ký tự, nên giữ `rules.md` dưới 6.000 và `state.md` dưới 2.500.

## Kiểm thử

```bash
cd hutech/web && pnpm test
```
