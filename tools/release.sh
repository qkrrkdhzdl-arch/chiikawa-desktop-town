#!/bin/sh
# 치이카와 도트마을 — 캐시 무효화 버전 올리고 커밋/푸시
set -e
cd "$(dirname "$0")/.."
STAMP="v$(date +%m%d%H%M)"
python3 - "$STAMP" <<'PY'
import re, sys
stamp = sys.argv[1]
for p in ['src/index.html', 'src/sheet.html', 'src/phone.html', 'src/mac.html']:
    try:
        s = open(p).read()
    except FileNotFoundError:
        continue
    s2 = re.sub(r'[?]v[A-Za-z0-9]+', '?' + stamp, s)
    if s2 != s:
        open(p, 'w').write(s2)
        print(p, '->', stamp)
PY
echo "$STAMP" > src/.ver
git add -A
git -c user.name="박가온" -c user.email="qkrrkdhzdl@gmail.com" commit -qm "${1:-update}" || true
git push -q origin main
echo "released $STAMP"
