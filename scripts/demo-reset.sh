#!/usr/bin/env bash
# Usage: scripts/demo-reset.sh [PROJECT_KEY] [--no-browser]        (default: PRR)
#
# Puts the demo project back to the film's starting state on the PRODUCTION install, the way a person would:
#   1. deletes every issue in the project: requests and search tasks (irreversible; only for the demo project);
#   2. moves released-records pages in its reading room (<KEY>ROOM) to the trash; the 25 dataset pages stay;
#   3. in the shared signed-in Safari window (apps/tools), opens Project settings → One Search, clicks
#      "Check for new pages" (Reading room tab) and then "Load 13 example requests" (Example data tab; received dates 0-6 business days before today, so the
#      clocks are live on the day of recording), and waits until One Search has prepared every one (read over REST).
# With --no-browser it stops after step 2 and names the two buttons to click.
# The six-item letter is not sent: the film sends it live (Project settings → One Search → "Send a test
# request"). Needs the context-pack credentials (read by scripts/atl.sh). Prints no credentials.
set -euo pipefail
DIR="$(cd "$(dirname "$0")/.." && pwd)"
KEY="${1:-PRR}"
[ "$KEY" = "--no-browser" ] && KEY=PRR
BROWSER=1; for a in "$@"; do [ "$a" = "--no-browser" ] && BROWSER=0; done
ROOM="${KEY}ROOM"
ATL="$DIR/scripts/atl.sh"
T="$DIR/../tools"
APP=d6488451-8ff1-424f-8813-72b963453509
ENV_ID=bed46048-914c-42f5-a636-175c603fb389   # production
json() { python3 -c "import json,sys; d=json.load(sys.stdin); $1"; }

echo "1/3 Deleting the issues in ${KEY}…"
while :; do
  keys=$("$ATL" POST /rest/api/3/search/jql "{\"jql\":\"project = $KEY ORDER BY key ASC\",\"fields\":[\"summary\"],\"maxResults\":100}" \
    | json "print(' '.join(i['key'] for i in d.get('issues', [])))")
  [ -z "$keys" ] && break
  for k in $keys; do
    out=$("$ATL" DELETE "/rest/api/3/issue/$k?deleteSubtasks=true" || true)
    if [ -z "$out" ]; then echo "   $k deleted"; else echo "   $k: $out" | cut -c1-160; fi
  done
done

echo "2/3 Removing released-records pages from ${ROOM}…"
space=$("$ATL" GET "/wiki/api/v2/spaces?keys=$ROOM" | json "r=d.get('results',[]); print(r[0]['id'] if r else '')")
if [ -n "$space" ]; then
  pages=$("$ATL" GET "/wiki/api/v2/spaces/$space/pages?limit=250&body-format=storage" \
    | json "print(' '.join(p['id'] for p in d.get('results', []) if '<strong>Released:</strong>' in (p.get('body',{}).get('storage',{}).get('value') or '')))")
  for p in $pages; do "$ATL" DELETE "/wiki/api/v2/pages/$p" >/dev/null && echo "   page $p moved to the trash"; done
else
  echo "   no space $ROOM"
fi

SETTINGS="/jira/servicedesk/projects/$KEY/settings/apps/$APP/$ENV_ID"
if [ "$BROWSER" = 0 ]; then
  echo "3/3 In Project settings → One Search ($SETTINGS): click \"Check for new pages\" on the Reading room tab, then \"Load 13 example requests\" on the Example data tab."
  exit 0
fi

echo "3/3 Loading the example requests from Project settings → One Search…"
FLOW="$(mktemp)"
cat > "$FLOW" <<EOF
#!/usr/bin/env bash
set -e
"$T/look" "$SETTINGS" "$FLOW.png" 14 >/dev/null
click() { "$T/js" "var b=Array.from(document.querySelectorAll('button,[role=tab]')).find(x=>\$1.test(x.textContent.trim())); if(b && !b.disabled){b.click(); 'clicked '+b.textContent.trim()} else (b ? 'disabled' : 'missing')"; }
click '/^Skip\$/'; sleep 1   # the first-run tour, if this person has not seen it
click '/^Reading room\$/'; sleep 2
click '/^Check for new pages\$/'; sleep 15
click '/^Example data\$/'; sleep 2
click '/^Load (\\d+ example requests|the remaining \\d+ example requests)\$/'
for i in \$(seq 1 30); do
  sleep 6
  t=\$("$T/js" "var m=document.body.innerText.match(/(\\\\d+) of (\\\\d+) loaded/); m ? m[1]+' '+m[2] : (/Loading/.test(document.body.innerText) ? 'loading' : 'none')")
  echo "   page: \$t"
  set -- \$t; if [ "\${2:-}" != "" ] && [ "\$1" = "\$2" ]; then break; fi
done
EOF
chmod +x "$FLOW"
"$T/with-browser" "$FLOW"
rm -f "$FLOW" "$FLOW.png"

for i in $(seq 1 30); do
  sleep 10
  line=$("$ATL" POST /rest/api/3/search/jql "{\"jql\":\"project = $KEY AND (labels is EMPTY OR labels != records-search)\",\"fields\":[\"summary\"],\"properties\":[\"records-desk\"],\"maxResults\":100}" \
    | json "r=d.get('issues',[]); p=sum(1 for x in r if (x.get('properties') or {}).get('records-desk',{}).get('preparedAt')); print(f'{p} {len(r)}')")
  set -- $line
  echo "   prepared $1 of $2"
  if [ "$2" -gt 0 ] && [ "$1" -eq "$2" ]; then break; fi
done
# A later look-alike sends the earlier request back to the queue (D24); give those a minute to finish.
echo "   waiting a minute for look-alike requests to be prepared again…"
sleep 60
echo "Done. Send the six-item letter during the recording (Project settings → One Search)."
