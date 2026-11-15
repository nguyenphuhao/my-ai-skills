#!/usr/bin/env bash
# Symlink từng skill trong ./skills vào ~/.claude/skills (hoặc $CLAUDE_SKILLS_DIR).
set -euo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TARGET_DIR="${CLAUDE_SKILLS_DIR:-$HOME/.claude/skills}"
mkdir -p "$TARGET_DIR"

for skill in "$REPO_DIR"/skills/*/; do
  [ -f "$skill/SKILL.md" ] || continue
  name="$(basename "$skill")"
  dest="$TARGET_DIR/$name"
  src="${skill%/}"

  if [ -L "$dest" ]; then
    ln -sfn "$src" "$dest"
    echo "updated  $name"
  elif [ -e "$dest" ]; then
    echo "SKIPPED  $name ($dest đã tồn tại và không phải symlink — xử lý tay)" >&2
  else
    ln -s "$src" "$dest"
    echo "linked   $name"
  fi
done

# Báo các symlink trỏ vào repo này nhưng skill đã bị xoá
for link in "$TARGET_DIR"/*; do
  [ -L "$link" ] || continue
  t="$(readlink "$link")"
  case "$t" in "$REPO_DIR"/*) [ -e "$t" ] || echo "STALE    $(basename "$link") (skill đã xoá, có thể rm $link)";; esac
done
