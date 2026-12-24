# Thiết lập cho một repo

Kết quả: file `.claude/code-workflow.md` trong repo, đủ để các bước sau chạy mà không phải đoán.

1. **Đọc repo trước, chưa hỏi.** `AGENTS.md` / `CLAUDE.md`, README, file khai báo package và script, workflow CI, cấu hình deploy, mẫu PR.
   Lệnh nào lấy từ file thì chạy thử lệnh chỉ đọc hoặc test để chắc nó chạy được; đừng chạy lệnh deploy, publish hay migration.
2. Chép [assets/config.mau.md](assets/config.mau.md) thành `.claude/code-workflow.md`, điền mọi mục tìm được. Mục không áp dụng ghi `không có`.
3. **Hỏi một lượt** những gì repo không trả lời được (tối đa 4 câu, mỗi câu có phương án khuyến nghị). Thường là: ai duyệt merge và phát
   hành, Bảng việc nằm ở đâu, cách lùi khi bản mới lỗi, phần nào của dữ liệu là nguy hiểm nhất.
4. Bảng việc chưa có: dựng theo [references/bang-viec.md](references/bang-viec.md). Tạo nhãn, cột hay project trên dịch vụ chung thì hỏi trước.
5. Repo chưa có `AGENTS.md`: đề xuất tạo từ [assets/AGENTS.mau.md](assets/AGENTS.mau.md). Đã có thì không sửa, chỉ nêu mục còn thiếu.
6. Cho người dùng xem file config. Đồng ý thì commit cùng repo để cả team dùng chung. **Không ghi khoá, token hay mật khẩu vào file này**, chỉ
   ghi tên biến hoặc nơi cất.
7. Muốn kiểm vận hành tự động: xem [assets/tac-vu-hen-gio.md](assets/tac-vu-hen-gio.md). Chỉ tạo tác vụ hẹn giờ khi người dùng đồng ý.

Chạy thử bằng một card nhỏ, mức rủi ro `nhỏ`, đi hết plan → build → release trước khi dùng cho việc lớn.
