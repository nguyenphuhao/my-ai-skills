# my-ai-skills

Kho skill cá nhân dùng với Claude Code. Mỗi skill là một thư mục trong `skills/`, được symlink vào `~/.claude/skills/` để Claude Code tự nạp.

## Cấu trúc

```
skills/
  <ten-skill>/
    SKILL.md          # bắt buộc: frontmatter (name, description) + hướng dẫn
    references/       # tuỳ chọn: tài liệu dài, Claude chỉ đọc khi cần
    scripts/          # tuỳ chọn: script skill gọi tới
    assets/           # tuỳ chọn: template, file mẫu
templates/SKILL.md    # mẫu khi tạo skill mới (không bị nạp như skill)
scripts/
  install.sh          # symlink từng skill vào ~/.claude/skills
  new-skill.sh        # tạo skill mới từ template
  validate.py         # kiểm tra frontmatter của mọi skill
```

## Cài lên một máy

```bash
git clone <url-repo> ~/my-ai-skills
```

```bash
~/my-ai-skills/scripts/install.sh
```

Script symlink **từng** skill (không đè cả thư mục `~/.claude/skills`), nên skill cài từ nguồn khác vẫn giữ nguyên. Nếu đã có thư mục trùng tên mà không phải symlink, script bỏ qua và báo — không xoá. Chạy lại sau mỗi lần thêm skill mới; sửa skill có sẵn thì không cần chạy lại vì là symlink.

## Tạo skill mới

```bash
scripts/new-skill.sh ten-skill
```

Sau đó sửa `skills/ten-skill/SKILL.md`, chạy `python3 scripts/validate.py`, rồi `scripts/install.sh`.

## Quy ước

- Tên skill: chữ thường, số, dấu gạch ngang; trùng tên thư mục.
- `description` là thứ Claude đọc để quyết định có dùng skill hay không: viết rõ skill **làm gì** và **khi nào dùng** (từ khoá người dùng hay nói).
- Giữ `SKILL.md` ngắn gọn; nội dung dài tách ra `references/` và trỏ tới từ `SKILL.md`.
- Không commit secret/API key vào skill.
- Mỗi skill một commit rõ ràng (`feat(ten-skill): ...`, `fix(ten-skill): ...`).

## Hai bộ quy trình

Hai skill độc lập, cài riêng từng cái được. Mỗi skill có một bảng điều phối và chỉ mở đúng file của việc đang làm.

| Skill | Việc | File cấu hình trong repo dự án |
|---|---|---|
| `code-workflow` | Ý tưởng → plan → từng PR → merge → phát hành → theo dõi; lỗi gấp, kiểm vận hành, mobile (OTA, TestFlight, Simulator, Android) | `.claude/code-workflow.md` |
| `marketing-workflow` | Bài đăng theo lô, video, thương hiệu, bài nhóm, push | `.claude/marketing-workflow.md` |

**Dùng cho một dự án:** cài bằng `scripts/install.sh`, hoặc chép thư mục skill cần dùng vào `.claude/skills/` của repo dự án để cả team có chung. Rồi mở
Claude Code trong repo đó và gõ:

```text
/code-workflow thiết lập cho repo này
```

```text
/marketing-workflow thiết lập cho sản phẩm này
```

Claude đọc repo, hỏi phần còn thiếu, rồi tạo file cấu hình chứa mọi thứ riêng của dự án. Skill không chứa thông tin của dự án nào.

Dự án phải tự có: lệnh test, cách chạy với dữ liệu thử, script build mobile nếu có app, và nơi đọc log lỗi nếu dùng kiểm vận hành.

## Plugin `hutech`

Quy trình 7 bước làm tiểu luận (`/hutech:tieu-luan`) kèm website chạy trên máy để duyệt từng thay đổi trước khi sửa bài. Đây là plugin nên cài khác với các skill trong `skills/`: xem [hutech/README.md](hutech/README.md).
