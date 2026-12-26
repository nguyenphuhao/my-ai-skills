#!/usr/bin/env python3
"""Kiểm tra bản PDF trước khi nộp: số trang, số chữ từng mục, placeholder, trích dẫn và danh mục.

Kết quả so khớp trích dẫn là gợi ý để đọc lại, không phải kết luận.
"""
import argparse
import re
import subprocess
import sys
import unicodedata
from pathlib import Path

PLACEHOLDER = re.compile(
    r"\[[^\]\n]{0,80}(?:điền|bổ sung|cần|todo|tên|xx)[^\]\n]{0,80}\]|\bTODO\b|\bTBD\b|X{3,}|\?{3,}|…{2,}|_{4,}|lorem ipsum"
    r"|Error! (?:Bookmark|Reference)[^\n]*", re.I)
# Google Docs xuất PDF kèm các ký tự ẩn này, làm tiêu đề trông giống mà không khớp
HIDDEN = re.compile("[\u200b-\u200d\u2060\ufeff\u00ad]")
YEAR = r"(?:19|20)\d{2}[a-z]?"


def norm(s):
    return re.sub(r"\s+", " ", unicodedata.normalize("NFC", s)).strip().lower()


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--pdf", required=True, type=Path)
    ap.add_argument("--muc", action="append", default=[], help="tiêu đề mục, đúng thứ tự trong bài (lặp lại được)")
    ap.add_argument("--danh-muc", default="TÀI LIỆU THAM KHẢO", help="tiêu đề danh mục tài liệu")
    a = ap.parse_args()

    raw = subprocess.run(["pdftotext", "-layout", str(a.pdf), "-"], check=True, capture_output=True).stdout.decode("utf-8", "replace")
    raw = unicodedata.normalize("NFC", HIDDEN.sub("", raw))
    pages = raw.split("\f")
    if pages and not pages[-1].strip():
        pages.pop()
    if not any(p.strip() for p in pages):
        sys.exit("PDF không có lớp chữ, không kiểm được.")
    rows = [(i, line) for i, p in enumerate(pages, 1) for line in p.splitlines()]
    print(f"Tổng số trang PDF: {len(pages)}")

    # Tiêu đề: lấy lần xuất hiện CUỐI, vì lần đầu thường nằm trong mục lục
    def locate(title, after=-1):
        hits = [n for n, (_, l) in enumerate(rows) if n > after and norm(l) == norm(title)]
        return hits[-1] if hits else None

    refs_at = locate(a.danh_muc)
    if refs_at is None:
        refs_at = locate("DANH MỤC " + a.danh_muc)
    marks = [(t, locate(t)) for t in a.muc]
    for t, n in marks:
        if n is None:
            print(f"KHÔNG THẤY MỤC: {t}")
    found = sorted([(n, t) for t, n in marks if n is not None] + ([(refs_at, a.danh_muc)] if refs_at is not None else []))
    found = list(dict.fromkeys(found))
    if found:
        print("\nMục | trang PDF | số chữ (đếm theo khoảng trắng, không tính tiêu đề và số trang)")
    for k, (n, t) in enumerate(found):
        end = found[k + 1][0] if k + 1 < len(found) else len(rows)
        body = [l for _, l in rows[n + 1:end] if not re.fullmatch(r"\s*\d{1,3}\s*", l)]
        last = max((p for p, l in rows[n:end] if l.strip()), default=rows[n][0])
        print(f"{t} | {rows[n][0]}–{last} | {sum(len(l.split()) for l in body)}")

    print("\nPlaceholder còn sót:")
    ph = [(p, m.group(0)) for p, l in rows for m in PLACEHOLDER.finditer(l)]
    print("\n".join(f"  trang {p}: {t}" for p, t in ph) or "  không thấy")

    print("\nTrích dẫn và danh mục (cần đọc lại bằng mắt):")
    if refs_at is None:
        print(f"  KHÔNG THẤY danh mục '{a.danh_muc}'")
        return
    body = re.sub(r"\s+", " ", " ".join(l for _, l in rows[:refs_at]))
    refs_end = min((n for n, _ in found if n > refs_at), default=len(rows))
    ref_text = re.sub(r"\s+", " ", " ".join(l for _, l in rows[refs_at + 1:refs_end]))

    listed = set(re.findall(r"\[(\d{1,3})\]", ref_text))
    if listed:  # kiểu đánh số: [1], [1, tr. 5], [1; 3]
        used = {n for g in re.findall(r"\[(\d{1,3}[^\]]*)\]", body)
                for part in g.split(";") for n in re.findall(r"^\s*(\d{1,3})\b", part)}
        order = lambda xs: ", ".join(f"[{x}]" for x in sorted(xs, key=int)) or "không"
        print(f"  Kiểu đánh số, danh mục có {len(listed)} tài liệu.")
        print("  Trích trong bài nhưng không có trong danh mục: " + order(used - listed))
        print("  Có trong danh mục nhưng chưa thấy trích: " + order(listed - used))
        return
    cites = set()
    for group in re.findall(rf"\(([^()]*?{YEAR}[^()]*)\)", body):
        for part in group.split(";"):
            m = re.match(rf"\s*(?:xem |theo |trích theo |see )?(\D+?),?\s*({YEAR})", part, re.I)
            if m and re.search(r"\w", m.group(1)):
                cites.add((m.group(1).strip(" ,"), m.group(2)))
    for m in re.finditer(rf"([^\W\d_][\w.'-]*(?: (?:và|&|and|cộng sự|et al\.|[^\W\d_a-z][\w.'-]*))*)\s*\(({YEAR})", body):
        cites.add((m.group(1), m.group(2)))

    def in_refs(who, year):
        names = [w for w in re.findall(r"[^\W\d_][\w'-]+", who) if w[0].isupper()]
        return any(re.search(rf"\b{re.escape(w)}\b[^()]{{0,300}}\({year}", ref_text) for w in names)

    missing = sorted(c for c in cites if not in_refs(*c))
    print(f"  Tìm được {len(cites)} trích dẫn trong bài.")
    print("  Trích trong bài nhưng chưa khớp danh mục: " + ("; ".join(f"{w}, {y}" for w, y in missing) or "không"))
    entries = re.findall(rf"([^\W\d_][\w'-]+)[^()]{{0,300}}?\(({YEAR})", ref_text)
    cited_years = {(w.lower(), y) for who, y in cites for w in re.findall(r"[^\W\d_][\w'-]+", who)}
    unused = [f"{w}, {y}" for w, y in entries if (w.lower(), y) not in cited_years]
    print("  Có trong danh mục nhưng chưa thấy trích: " + ("; ".join(unused) or "không"))


if __name__ == "__main__":
    main()
