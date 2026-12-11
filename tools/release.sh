#!/bin/sh
# 치이카와 도트마을 — 캐시 무효화 버전 올리고 커밋/푸시
set -e
cd "$(dirname "$0")/.."
STAMP="v$(date +%m%d%H%M)"
sed -i -E "s/\?v=[A-Za-z0-9]+/?v=${STAMP}/g" src/index.html src/sheet.html src/phone.html 2>/dev/null || true
echo "$STAMP" > src/.ver
git add -A
git -c user.name="박가온" -c user.email="qkrrkdhzdl@gmail.com" commit -qm "${1:-update}" || true
git push -q origin main
echo "released $STAMP"
