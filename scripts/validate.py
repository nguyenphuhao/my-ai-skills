#!/usr/bin/env python3
"""Kiểm tra frontmatter của mọi skills/*/SKILL.md và skill trong plugin. Thoát mã 1 nếu có lỗi."""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NAME_RE = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")
errors = []


def parse_frontmatter(text):
    if not text.startswith("---\n"):
        return None
    end = text.find("\n---", 4)
    if end == -1:
        return None
    fields = {}
    for line in text[4:end].splitlines():
        m = re.match(r"^([A-Za-z0-9_-]+):\s*(.*)$", line)
        if m:
            fields[m.group(1)] = m.group(2).strip().strip("\"'")
    return fields


SKILL_ROOTS = [ROOT / "skills", ROOT / "hutech" / "skills"]
skill_dirs = sorted(p for root in SKILL_ROOTS for p in root.iterdir() if p.is_dir())
for d in skill_dirs:
    f = d / "SKILL.md"
    if not f.exists():
        errors.append(f"{d.name}: thiếu SKILL.md")
        continue
    fm = parse_frontmatter(f.read_text(encoding="utf-8"))
    if fm is None:
        errors.append(f"{d.name}: SKILL.md không có frontmatter ---")
        continue
    name, desc = fm.get("name", ""), fm.get("description", "")
    if name != d.name:
        errors.append(f"{d.name}: name '{name}' không khớp tên thư mục")
    if not NAME_RE.match(name) or len(name) > 64:
        errors.append(f"{d.name}: name phải là chữ thường/số/gạch ngang, ≤64 ký tự")
    if not desc:
        errors.append(f"{d.name}: thiếu description")
    elif len(desc) > 1024:
        errors.append(f"{d.name}: description dài {len(desc)} ký tự (>1024)")
    elif desc.startswith("TODO"):
        errors.append(f"{d.name}: description vẫn là TODO")

for e in errors:
    print("ERROR", e)
print(f"{len(skill_dirs)} skill, {len(errors)} lỗi")
sys.exit(1 if errors else 0)
