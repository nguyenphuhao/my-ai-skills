#!/usr/bin/env bash
# Tạo skill mới từ templates/SKILL.md
set -euo pipefail

name="${1:-}"
if ! [[ "$name" =~ ^[a-z0-9]+(-[a-z0-9]+)*$ ]]; then
  echo "Cách dùng: $0 ten-skill  (chữ thường, số, gạch ngang)" >&2
  exit 1
fi

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
dir="$REPO_DIR/skills/$name"
[ -e "$dir" ] && { echo "Đã tồn tại: $dir" >&2; exit 1; }

mkdir -p "$dir"
sed "s/__NAME__/$name/g" "$REPO_DIR/templates/SKILL.md" > "$dir/SKILL.md"
echo "Đã tạo $dir/SKILL.md"
