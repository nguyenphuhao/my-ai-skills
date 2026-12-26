---
name: cai-dat
description: Cài đặt hoặc sửa môi trường cho plugin hutech trên macOS - Homebrew, Node, pnpm, git, poppler, qpdf, Python với Pillow, website duyệt bài và chính plugin. Dùng khi dùng hutech lần đầu, chuyển sang máy mới, website không chạy, hoặc báo thiếu pdftotext, qpdf, Pillow, pnpm.
---

# Cài đặt (macOS)

Cài phần mềm là thay đổi máy của người dùng: **trước mỗi lần cài, in đúng lệnh sẽ chạy, nói nó cài gì, và chờ đồng ý.** Thứ gì có rồi thì bỏ qua.

## 1. Kiểm tra

```bash
for c in brew git node pnpm pdftotext pdftoppm qpdf python3; do printf '%-10s ' "$c"; command -v "$c" || echo THIẾU; done; node -v
```

## 2. Cài thứ còn thiếu

| Thiếu | Lệnh |
|---|---|
| Homebrew | Lệnh ở https://brew.sh. Cần mật khẩu máy, nên người dùng tự chạy trong Terminal |
| git | `brew install git` |
| Node (cần ≥ 20.9) | `brew install node` |
| pnpm | `brew install pnpm` |
| poppler (`pdftotext`, `pdftoppm`) | `brew install poppler` |
| qpdf | `brew install qpdf` |
| Python 3 | `brew install python` |

Người dùng đang quản lý Node bằng nvm, fnm, volta thì cài Node qua công cụ đó.

## 3. Website và Python

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/hutech.mjs" cai-dat
```

Lệnh này chạy `pnpm install` cho website trong plugin và tạo Python venv có Pillow ở thư mục tài liệu. Chạy lại được nhiều lần. **Plugin cập nhật phiên bản mới thì phải chạy lại**, vì Claude Code thay cả thư mục plugin.

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/hutech.mjs" start
```

Website chạy ở http://localhost:3939. Cổng bận thì tìm chương trình đang giữ (`lsof -nP -iTCP:3939 -sTCP:LISTEN`) và hỏi người dùng, không tự tắt.

## 4. Tài liệu nằm ở đâu

Mọi thứ của người dùng nằm ở `~/hutech-tieu-luan/` trên máy họ: `data/` (bài, nguồn, ảnh bằng chứng), `rules.md` (nếu họ đã sửa quy tắc), `.venv/`. Không có gì trong đó được gửi đi hay nằm trong plugin; cập nhật hoặc gỡ plugin không đụng tới. Muốn để chỗ khác thì đặt biến môi trường `HUTECH_HOME` trước khi mở Claude Code. Nhắc người dùng tự sao lưu thư mục này.

## 5. Kiểm tra lại

Báo từng dòng: `hutech.mjs start` có lên không, `hutech.mjs bang-chung --help` có chạy không, `claude plugin list` có `hutech` không. Nhắc thêm: Google Docs, Google Drive, web lớp và Claude in Chrome là kết nối riêng, người dùng tự bật.
