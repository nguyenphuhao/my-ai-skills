---
name: lay-nguon
description: Tìm và tải toàn văn bài báo, sách, báo cáo làm nguồn cho tiểu luận, ưu tiên nguồn sơ cấp, lưu lên thư mục Sources trên Google Drive và ghi thông tin nguồn. Dùng khi người viết nói "tìm nguồn", "tìm nghiên cứu về...", "tải bài này", "bài này có thật không", hoặc khi một luận cứ còn thiếu nguồn. Bước 3 của quy trình hutech.
---

# Lấy nguồn

Làm theo `${CLAUDE_PLUGIN_ROOT}/rules.md` (đọc nếu chưa có trong phiên).

Một nguồn chỉ được ghi vào danh sách khi đã mở được trang của nó và tên tác giả, năm, tên bài khớp. Nhớ mang máng có một nghiên cứu như vậy thì đi tìm, không ghi.

## Tìm

- Nguồn sơ cấp trước. Bài tổng quan dùng để lần ra bài gốc, rồi đọc bài gốc.
- Tìm cả nghiên cứu cho kết quả ngược, và nghiên cứu trên mẫu gần với đề tài (cùng nước, cùng lứa tuổi).
- Báo người viết danh sách ngắn kèm link và một dòng "vì sao hợp", để họ chọn trước khi tải nhiều.

## Tải toàn văn

1. Thử tải trực tiếp: `curl -L -o <file> <url>`, rồi `file <file>` phải ra "PDF document".
2. Shell bị chặn thì dùng Claude in Chrome: mở trang bài trong tab mới, chạy JavaScript trong chính trang đó:

```js
const r = await fetch(PDF_URL, { credentials: 'include' });
const b = await r.blob();
const head = new TextDecoder().decode(await b.slice(0, 5).arrayBuffer());
if (head !== '%PDF-') throw new Error('Không phải PDF: ' + head);
const a = document.createElement('a');
a.href = URL.createObjectURL(b);
a.download = 'ten-file.pdf';
a.click();
```

File nằm trong `~/Downloads`, có khi mang tên tạm `.com.google.Chrome.XXXX`: kiểm tra đúng file rồi mới đổi tên và chuyển đi.

3. **Gặp CAPTCHA hoặc paywall thì dừng, không vượt.** Tìm bản tác giả tự đăng: trang ResearchGate của tác giả, kho lưu trữ của trường, phụ lục luận án. Vẫn không có thì báo người viết tìm qua thư viện trường.

File quá lớn để tải lên: `qpdf --compress-streams=y --object-streams=generate vao.pdf ra.pdf`.

## Lưu

- Tên file: `Tác giả - Năm - Tên bài.pdf`.
- Tải lên thư mục Sources (ID trong thông tin bài) bằng công cụ `create_file` của Google Drive: `parentId` là thư mục Sources, `disableConversionToGoogleType: true` để giữ nguyên PDF. Công cụ nhận tham chiếu file thì truyền `base64Content` dạng `sha256:<hex>:<đường dẫn tuyệt đối>`; không thì theo đúng mô tả của công cụ trong phiên.
- Ghi vào `sources` bằng `hutech:dong-bo-web`. `fullTextRead` chỉ là `true` khi đã đọc toàn văn, không phải khi mới tải hay mới đọc tóm tắt.

Tên tác giả ghi đúng như in trên bài: bài tiếng Việt giữ dấu, bài tiếng Anh giữ cách viết không dấu.
