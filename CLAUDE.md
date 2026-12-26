# Hướng dẫn cho Claude khi làm việc trong repo này

- Đây là kho skill cá nhân. Mỗi skill nằm ở `skills/<ten-skill>/SKILL.md`.
- Tạo skill mới bằng `scripts/new-skill.sh <ten-skill>`, không tự tạo cấu trúc khác.
- Ngoại lệ: `hutech/` là một plugin, khai báo ở `.claude-plugin/marketplace.json`. Skill của nó nằm ở `hutech/skills/`, website ở `hutech/web/`. Plugin phải chạy được khi cài thẳng từ repo; tài liệu người dùng nằm ở `~/hutech-tieu-luan/`, không bao giờ đưa vào repo. Sửa plugin thì tăng `version` trong `hutech/.claude-plugin/plugin.json`.
- Sau khi thêm/sửa skill: chạy `python3 scripts/validate.py` và phải pass.
- Không sửa skill khác ngoài skill đang được yêu cầu.
- Không đưa secret, token, thông tin cá nhân vào skill.
