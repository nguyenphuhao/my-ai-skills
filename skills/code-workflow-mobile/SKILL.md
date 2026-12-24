---
name: code-workflow-mobile
description: "Phần mobile của code-workflow: phát và gỡ OTA (live update), đẩy bản TestFlight, chạy và chụp app trên iOS Simulator, test Android trên emulator. Dùng khi người dùng nói 'phát OTA', 'rollback OTA', 'TestFlight', 'chạy trên Simulator', 'test Android', 'APK', 'emulator' trong một dự án app mobile."
---

# Mobile

Chọn một dòng, chỉ mở đúng file đó:

| Việc | Mở |
|---|---|
| Phát, gỡ bản OTA | `ota.md` |
| Đẩy bản build lên TestFlight | `testflight.md` |
| Chạy, thử, chụp app trên iPhone / iPad ảo | `ios-simulator.md` |
| Dựng APK và test trên máy Android ảo | `android-emulator.md` |

## Cấu hình cần có

Mục Mobile trong `.claude/code-workflow.md` của repo. Thiếu mục nào thì đọc repo tìm, vẫn thiếu thì hỏi, không đoán:

- Mã app (bundle id / package name), của bản thật và bản Dev.
- Lệnh build cho Simulator, đường dẫn file `.app` tạo ra.
- Lệnh build và đẩy TestFlight; nơi cất API key (chỉ ghi đường dẫn).
- Lệnh dựng APK debug, lệnh smoke test.
- Cách vào tài khoản thử trong app.
- OTA: lệnh phát, file cấu hình, cách app chọn bản, các kênh.
- Máy ảo để dành (vd. máy quay video) mà không được đụng tới.

## Luật chung

- **Một lệnh build duy nhất cho mỗi đích.** Repo nên có script lo env, ký và build number; không chạy tay từng bước, vì dễ ra bản có env rỗng hoặc ký sai.
  Repo chưa có script thì đề xuất viết một cái thành card riêng.
- Biến môi trường được nhúng lúc build: đổi env thì phải build lại. Thiếu biến thì dừng và báo, không bịa giá trị.
- **Bản Dev và bản thật là hai mã app khác nhau**, để cài cạnh nhau. Cài đè bản thật trên máy của ai thì hỏi người đó trước, nói rõ sẽ đè gì.
- Trước khi cài lên máy thật, kiểm mã app của file sắp cài.
- Luôn ghi rõ tên hoặc UDID của máy đích, không dùng `booted` hay "máy đầu tiên". Không tắt, xoá máy ảo mình không mở.
- Không in nội dung khoá, chứng chỉ, file env.
