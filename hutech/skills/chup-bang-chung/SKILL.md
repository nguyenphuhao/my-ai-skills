---
name: chup-bang-chung
description: Tạo ảnh trang PDF của nguồn có tô vàng chỗ được trích và tô xanh chỗ cần lưu ý, để người viết nhìn tận mắt câu gốc trên website duyệt bài. Dùng khi người viết nói "cho xem chỗ đó trong bài gốc", "chụp bằng chứng", "đánh dấu trong PDF", hoặc sau khi kiểm chứng trích dẫn. Bước 5 của quy trình hutech.
---

# Chụp bằng chứng

Làm theo `${CLAUDE_PLUGIN_ROOT}/rules.md` (đọc nếu chưa có trong phiên).

## Tạo ảnh

Thư mục dữ liệu là trường `dataDir` của `hutech.mjs get health` (Bước 0 cũng in ra). Ảnh lưu vào `<dataDir>/<id bài>/evidence/`.

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/hutech.mjs" bang-chung \
  --pdf "/đường/dẫn/nguồn.pdf" --trang-pdf 7 --trang-in 215 \
  --vang "cụm từ được trích, chép đúng từ trang" \
  --xanh "cụm từ cần lưu ý" \
  --chu-thich "Tác giả (năm)" \
  --ra "<dataDir>/<id bài>/evidence/ng-3-tr215.png"
```

- `--vang` và `--xanh` lặp lại được. Mặc định cắt quanh chỗ tô; `--ca-trang` để giữ cả trang.
- Tên ảnh chỉ gồm chữ không dấu, số, `.`, `_`, `-`.
- Thiếu Pillow hoặc poppler thì dùng `hutech:cai-dat`.

## Khi báo KHÔNG TÌM THẤY

Script so từng từ theo đúng thứ tự PDF lưu. Xem thứ tự đó bằng `pdftotext -f N -l N -bbox-layout file.pdf -`, vì:
- bảng thường được đọc theo cột, nên một hàng nhìn liền mạch lại không liền trong PDF: tô từng ô;
- từ bị ngắt dòng bằng gạch nối thành hai từ: tách thành hai cụm;
- lớp chữ bị hỏng (`pdftotext` ra ký tự lạ dù nhìn trên màn hình vẫn đúng) hoặc trang quét không có lớp chữ: báo người viết, không tự vẽ khung áng chừng.

Không tìm thấy cũng có thể nghĩa là **câu trích không có trên trang đó**. Kiểm tra khả năng này trước khi đổi cụm từ cho khớp.

## Sau khi tạo

Mở ảnh ra xem: đúng câu, đúng trang, chữ đọc được. Rồi thêm vào `images` của mục `evidence` tương ứng (dùng `hutech:dong-bo-web`): `path` là tên file, kèm `printedPage`, `pdfPage`, `caption`.
