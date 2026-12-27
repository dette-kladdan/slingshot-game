#!/bin/bash
# Syntax, filkoll, röktest och apptest. Skriver bara ut det som gick fel, och sist "rök 0" och "app 0", "verkstad 0" och "provflygning 0" när allt är bra
cd "$(dirname "$0")/.."; T=$(mktemp -d)
for f in app/js/*.js app/sw.js tools/*.js; do node --check "$f" || exit 1; done
node tools/file-check.js || exit 1
(timeout 120 node tools/smoke-test.js >"$T/a" 2>&1; echo "rök $?" >>"$T/a") & (timeout 90 node tools/app-test.js >"$T/b" 2>&1; echo "app $?" >>"$T/b") & (timeout 90 node tools/shop-test.js >"$T/c" 2>&1; echo "verkstad $?" >>"$T/c") & (timeout 100 node tools/cruise-test.js >"$T/d" 2>&1; echo "provflygning $?" >>"$T/d") & wait
grep -hv "^OK" "$T/a" "$T/b" "$T/c" "$T/d" | cut -c1-900; r=$(cat "$T/a" "$T/b" "$T/c" "$T/d" | grep -c "^rök 0$\|^app 0$\|^verkstad 0$\|^provflygning 0$"); rm -r "$T"; [ "$r" = 4 ]
