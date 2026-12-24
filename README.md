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

## Bộ code-workflow

Quy trình làm phần mềm với Claude: ý tưởng → plan → từng PR → merge → phát hành → theo dõi, có người duyệt ở các điểm quan trọng.

| Skill | Việc |
|---|---|
| `code-workflow` | Skill chính: bảng điều phối, plan, build, release, lỗi gấp, kiểm vận hành |
| `code-workflow-add-idea` | Ghi ý tưởng, bug thành card trên Bảng việc |
| `code-workflow-mobile` | Tuỳ chọn: OTA, TestFlight, iOS Simulator, Android emulator |
| `code-workflow-marketing` | Tuỳ chọn: bài đăng, video, thương hiệu, push |

**Dùng cho một dự án:** cài bằng `scripts/install.sh`, hoặc chép các thư mục `skills/code-workflow*` vào `.claude/skills/` của repo dự án để cả team có chung.
Các thư mục phải nằm cạnh nhau. Rồi mở Claude Code trong repo đó và gõ:

```text
/code-workflow thiết lập cho repo này
```

Claude đọc repo, hỏi phần còn thiếu, rồi tạo `.claude/code-workflow.md` chứa mọi thứ riêng của dự án (lệnh, người duyệt, Bảng việc, cách phát hành, cách lùi).
Skill không chứa thông tin của dự án nào. Sau đó:

```text
/code-workflow làm epic <tên hoặc link card>
```

Dự án phải tự có: lệnh test, cách chạy với dữ liệu thử, script build mobile nếu dùng phần mobile, và nơi đọc log lỗi nếu dùng kiểm vận hành.
