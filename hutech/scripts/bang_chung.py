#!/usr/bin/env python3
"""Ảnh một trang PDF với cụm từ được tô: vàng = chỗ trích, xanh = chỗ cần lưu ý.

Cần pdftotext, pdftoppm (poppler) và Pillow. Không tìm thấy cụm từ thì báo lỗi, không tạo ảnh.
"""
import argparse
import re
import subprocess
import sys
import tempfile
import unicodedata
import xml.etree.ElementTree as ET
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

DPI = 200
STYLE = {"vang": ((255, 214, 0, 110), (232, 89, 12)), "xanh": ((80, 150, 255, 90), (31, 79, 184))}
QUOTES = str.maketrans({"“": '"', "”": '"', "‘": "'", "’": "'", "–": "-", "—": "-", "−": "-"})


HIDDEN = re.compile("[\u200b-\u200d\u2060\ufeff\u00ad]")


def norm(s):
    s = HIDDEN.sub("", s)
    s = unicodedata.normalize("NFKC", s).translate(QUOTES).lower()
    return re.sub(r"^[^\w%]+|[^\w%]+$", "", s)


def words_on_page(pdf, page):
    out = subprocess.run(
        ["pdftotext", "-f", str(page), "-l", str(page), "-bbox-layout", str(pdf), "-"],
        check=True, capture_output=True).stdout.decode("utf-8", "replace")
    # Ký tự điều khiển trong PDF làm hỏng XML
    out = re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f]", "", out)
    root = ET.fromstring(out)
    ns = {"x": "http://www.w3.org/1999/xhtml"}
    words = [(norm(w.text or ""), tuple(float(w.get(k)) for k in ("xMin", "yMin", "xMax", "yMax")))
             for w in root.iterfind(".//x:word", ns)]
    return [w for w in words if w[0]]


def find(words, phrase):
    target = [t for t in (norm(x) for x in phrase.split()) if t]
    if not target:
        sys.exit("Cụm từ rỗng")
    texts = [w[0] for w in words]
    hits = [i for i in range(len(texts) - len(target) + 1) if texts[i:i + len(target)] == target]
    return [[w[1] for w in words[i:i + len(target)]] for i in hits]


def lines(boxes):
    """Gộp các từ cùng dòng thành một khung."""
    rows = []
    for b in boxes:
        r = rows[-1] if rows else None
        if r and abs((b[1] + b[3]) / 2 - (r[1] + r[3]) / 2) < (r[3] - r[1]) / 2 and b[0] >= r[0]:
            rows[-1] = [min(r[0], b[0]), min(r[1], b[1]), max(r[2], b[2]), max(r[3], b[3])]
        else:
            rows.append(list(b))
    return rows


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--pdf", required=True, type=Path)
    ap.add_argument("--trang-pdf", required=True, type=int)
    ap.add_argument("--trang-in", default="", help="số trang in trên giấy")
    ap.add_argument("--vang", action="append", default=[], help="cụm từ được trích (lặp lại được)")
    ap.add_argument("--xanh", action="append", default=[], help="cụm từ cần lưu ý (lặp lại được)")
    ap.add_argument("--chu-thich", default="", help="vd: Tác giả (năm)")
    ap.add_argument("--ca-trang", action="store_true", help="không cắt quanh chỗ tô")
    ap.add_argument("--ra", required=True, type=Path)
    a = ap.parse_args()
    if not (a.vang or a.xanh):
        ap.error("cần ít nhất một --vang hoặc --xanh")

    words = words_on_page(a.pdf, a.trang_pdf)
    if not words:
        sys.exit(f"Trang PDF {a.trang_pdf} không có lớp chữ (có thể là bản quét).")
    marks = []
    for color in ("vang", "xanh"):
        for phrase in getattr(a, color):
            hits = find(words, phrase)
            if not hits:
                sys.exit(f"KHÔNG TÌM THẤY trên trang PDF {a.trang_pdf}: {phrase!r}")
            if len(hits) > 1:
                print(f"Lưu ý: {phrase!r} xuất hiện {len(hits)} lần, tô tất cả.", file=sys.stderr)
            marks += [(color, row) for h in hits for row in lines(h)]

    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(["pdftoppm", "-f", str(a.trang_pdf), "-l", str(a.trang_pdf), "-r", str(DPI),
                        "-png", "-singlefile", str(a.pdf), f"{tmp}/p"], check=True)
        img = Image.open(f"{tmp}/p.png").convert("RGBA")

    k = DPI / 72
    layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)
    boxes = []
    for color, (x0, y0, x1, y1) in marks:
        box = (x0 * k - 4, y0 * k - 3, x1 * k + 4, y1 * k + 3)
        fill, edge = STYLE[color]
        draw.rectangle(box, fill=fill, outline=edge + (255,), width=3)
        boxes.append(box)
    img = Image.alpha_composite(img, layer).convert("RGB")

    if not a.ca_trang:
        top = max(0, int(min(b[1] for b in boxes)) - 260)
        bottom = min(img.height, int(max(b[3] for b in boxes)) + 260)
        img = img.crop((0, top, img.width, bottom))

    where = " · ".join(x for x in (a.chu_thich, a.trang_in and f"trang in {a.trang_in}", f"trang PDF {a.trang_pdf}") if x)
    out = Image.new("RGB", (img.width, img.height + 60), (250, 248, 243))
    out.paste(img, (0, 60))
    font = ImageFont.load_default(size=26)
    for f in ("/System/Library/Fonts/Supplemental/Arial.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"):
        if Path(f).exists():
            font = ImageFont.truetype(f, 26)
            break
    ImageDraw.Draw(out).text((24, 14), where, fill=(60, 52, 44), font=font)
    a.ra.parent.mkdir(parents=True, exist_ok=True)
    out.save(a.ra)
    print(a.ra)


if __name__ == "__main__":
    main()
