#!/usr/bin/env bash
set -euo pipefail
src="$(cd "$(dirname "$0")/.." && pwd)/skills/cae"
found=0
for d in "$HOME/.agents/skills" "$HOME/.claude/skills" "$HOME/.copilot/skills"; do
  [ -d "$d" ] || continue
  ln -sfn "$src" "$d/cae"
  echo "linked $d/cae"
  found=1
done
if [ "$found" = 0 ]; then
  mkdir -p "$HOME/.agents/skills"
  ln -sfn "$src" "$HOME/.agents/skills/cae"
  echo "linked $HOME/.agents/skills/cae"
fi
