#!/bin/bash
# Skickar upp main och väntar tills varje fil i app/ på nätet är exakt samma som i senaste commit
cd "$(dirname "$0")/.."; R=dette-kladdan/slingshot-game; U=https://dette-kladdan.github.io/slingshot-game; om=0; T=$(mktemp -d); trap 'rm -r "$T"' EXIT
[ -z "$(git status --porcelain app)" ] || { echo "app/ har ändringar som inte är committade"; exit 1; }
git push -q origin main || exit 1
for i in $(seq 1 40); do
 kvar=""
 for f in $(git ls-files app); do
  git show "HEAD:$f" >"$T/a"; p=${f#app/}; [ "$p" = index.html ] && p=""
  curl -sf -m 8 -o "$T/b" "$U/$p?x=$RANDOM$RANDOM" && cmp -s "$T/a" "$T/b" || { kvar=$f; break; }
 done
 [ -z "$kvar" ] && { echo "LIVE IDENTISK"; exit 0; }
 [ $om = 0 ] && gh api "repos/$R/actions/runs?per_page=1" --jq '.workflow_runs[0]|.head_sha+" "+(.conclusion//"")' | grep -q "$(git rev-parse HEAD) failure" && { om=1; echo "GitHub strulade, startar om"; gh api -X POST repos/$R/actions/workflows/pages.yml/dispatches -f ref=main; }
 sleep 5
done
echo "INTE LIVE ÄN, skiljer sig: $kvar"; exit 1
