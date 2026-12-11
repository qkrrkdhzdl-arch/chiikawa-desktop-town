#!/bin/sh
# 치이카와 도트마을 — 캐시 무효화 버전 올리고 커밋/푸시
set -e
cd "$(dirname "$0")/.."
STAMP="v$(date +%m%d%H%M)"
if [ -f src/.ver ]; then OLD=$(cat src/.ver); else OLD=""; fi
sed -i "s/${OLD}/${STAMP}/g" src/index.html src/sheet.html 2>/dev/null || true
if [ -n "$OLD" ]; then
  grep -q "$STAMP" src/index.html || { sed -i "s/?v=[a-z0-9]*/?v=${STAMP}/g" src/index.html; }
fi
echo "$STAMP" > src/.ver
git add -A
git -c user.name="박가온" -c user.email="qkrrkdhzdl@gmail.com" commit -qm "${1:-update}" || true
git push -q origin main
echo "released $STAMP"
