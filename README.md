# claude-skills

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
git clone <url-repo> ~/claude-skills
```

```bash
~/claude-skills/scripts/install.sh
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
