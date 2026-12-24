# Test Android trên máy ảo

Dùng để chạy lại trên máy những gì CI làm: khi CI hết phút, khi cần gỡ lỗi, hoặc trước khi đẩy PR.

Script [scripts/android-emu.sh](scripts/android-emu.sh) quản lý một máy ảo riêng cho test, viết cho Mac Apple Silicon. Cần Android SDK có
`cmdline-tools/latest`, và JDK mà dự án dùng.

```bash
scripts/android-emu.sh setup   # tải gói SDK, tạo máy ảo (giấy phép SDK: để người dùng tự đồng ý)
scripts/android-emu.sh boot    # mở máy sạch: XOÁ dữ liệu máy ảo test này, chạy lại trước mỗi lần smoke
scripts/android-emu.sh stop
```

Đổi máy bằng biến môi trường: `EMU_AVD`, `EMU_PORT`, `EMU_API`, `EMU_DEVICE`, `EMU_GPU`. Script chỉ đụng máy ảo ở cổng của nó.

## Các bước

1. CI thường test commit gộp của PR với nhánh chính. Muốn giống CI thì tạo worktree tạm từ nhánh chính, merge PR vào, test ở đó, xong gỡ worktree.
2. Chạy lệnh kiểm, dựng APK debug, `boot`, rồi smoke test, theo lệnh ở config: Mobile. Lệnh adb nhắm đúng máy: `ANDROID_SERIAL=emulator-<cổng>`.
3. Đạt là lệnh smoke thoát mã 0. Chạy nền thì giữ mã thoát của chính lệnh đó, đừng để `echo` cuối dòng che mất.

## Bẫy hay gặp

- Các bước smoke dùng chung một app: bước trước để lại trạng thái làm bước sau đỏ dù app đúng. Đọc log trước khi kết luận app lỗi.
- Test đỏ: chạy lại đúng test đó trên nhánh chính trước khi kết luận là do PR.
- `connectedAndroidTest` gỡ app sau khi chạy: **không** chạy trên máy thật đang có dữ liệu.
- Trước `adb install` lên máy thật: xem mã app bằng `aapt2 dump packagename <apk>`.
- Bản release bật R8 có thể lỗi ở chỗ bản debug không lỗi: thử cả bản release trước khi phát.
