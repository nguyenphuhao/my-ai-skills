# Thêm ý tưởng vào Bảng việc

Người dùng nói ý tưởng ngắn và tự nhiên. Việc của bạn là biến mỗi ý thành một card ở cột `idea`, đủ ngữ cảnh để người làm sau bắt đầu được ngay.
Ở đây **không code**: chỉ đọc code để ghi chú, rồi ghi card.

Bảng việc nằm ở đâu: config: Bảng việc. Trường của card và cách đặt vào GitHub Issues, Jira, Linear: [references/bang-viec.md](references/bang-viec.md).
Repo chưa có file cấu hình mà người dùng chỉ muốn ghi ý: hỏi một câu ghi card ở đâu, chưa cần thiết lập cả quy trình.

## Các bước cho mỗi ý

1. **Dò code liên quan**, chỉ vài lệnh grep, để ghi được đường dẫn file và tên hàm. Ghi đúng những gì đã thấy, không đoán tên file.
2. **Tìm card trùng.** Chồng lấn với card đã có thì ghi trong `aiNotes` và đề xuất cách gom. Chưa tự gộp khi chưa được đồng ý.
3. **Tạo card:**
   - `title`: một dòng, nói rõ kết quả mong muốn.
   - `kind`: `bug` khi thứ đang có bị sai hoặc hỏng ("bị", "chưa đúng", "đè lên", "nhấp nháy"); `feature` cho tính năng mới; `improve` cho việc làm
     tốt hơn thứ đã có.
   - `status`: `idea`. `priority`: mức giữa, trừ khi người dùng nói khác. `area`: phần của sản phẩm.
   - `description`: mở đầu bằng **nguyên lời người dùng** trong ngoặc kép, không sửa lỗi gõ; rồi "Code liên quan:"; rồi "Làm rõ:" nếu có. Bug thì thêm
     cách tái hiện, kết quả thấy và kết quả mong đợi, trong phạm vi đã biết.
   - `aiNotes`, gạch đầu dòng ngắn: card chồng lấn, rủi ro hoặc giới hạn kỹ thuật, cách làm gợi ý, câu hỏi cần chốt khi lên plan.
4. **Trả lời ngắn:** tên card, link, loại, điểm đáng lưu ý nhất. Cuối cùng hỏi còn ý nào nữa không (khi đi từ mục "Việc chưa có trong bảng" thì
   dùng câu hỏi ở mục đó).

Người dùng sửa cách hiểu thì cập nhật card ngay, giữ nguyên lời gốc.

## Gộp thành epic

- Đọc trạng thái từng card trước khi gộp.
- Card còn ở `idea`: chép đủ `description` và `aiNotes` vào epic dưới tiêu đề "Gộp từ …", kiểm nội dung đã nằm trong epic, rồi mới đóng card cũ kèm link
  tới epic. Đóng, không xoá.
- Card đã có plan, PR hoặc người đang làm: giữ riêng, epic chỉ trỏ tới.

## Không làm

- Không đặt `approved` hay `version`, không tự chuyển card khỏi `idea`.
- Không code, không mở PR.
- Hỏi tối đa một câu, chỉ khi không ghi nổi card mà không hỏi. Câu còn lại đưa vào `aiNotes`.
- Không ghi khoá, dữ liệu khách hàng hay thông tin cá nhân vào card.
