#!/usr/bin/env bash
# Usage: scripts/demo-reset.sh [PROJECT_KEY]        (default: PRR)
#
# Puts the demo project back to the film's starting state:
#   1. deletes every issue in the project: requests and search tasks (irreversible; only for the demo project);
#   2. moves released-records pages in its reading room (<KEY>ROOM) to the trash; the 25 dataset pages stay;
#   3. loads the 13 sample requests again, with received dates 0-6 business days before today, so the clocks are
#      live on the day of recording, and waits until Records Desk has prepared every one.
# The six-item letter is not sent: the film sends it live (Project settings → Records Desk → "Send the six-item
# letter now", or `scripts/dev.sh sendLetter '{"projectKey":"PRR"}'`).
#
# Needs the development deploy (it carries the harness: `scripts/deploy.sh development`) and the context-pack
# credentials (read by scripts/atl.sh). Prints no credentials.
set -euo pipefail
DIR="$(cd "$(dirname "$0")/.." && pwd)"
KEY="${1:-PRR}"
ROOM="${KEY}ROOM"
ATL="$DIR/scripts/atl.sh"
DEV="$DIR/scripts/dev.sh"
json() { python3 -c "import json,sys; d=json.load(sys.stdin); $1"; }

echo "1/3 Deleting the issues in ${KEY}…"
keys=$("$ATL" POST /rest/api/3/search/jql "{\"jql\":\"project = $KEY ORDER BY key ASC\",\"fields\":[\"summary\"],\"maxResults\":100}" \
  | json "print(' '.join(i['key'] for i in d.get('issues', [])))")
for k in $keys; do
  out=$("$ATL" DELETE "/rest/api/3/issue/$k?deleteSubtasks=true" || true)
  if [ -z "$out" ]; then echo "   $k deleted"; else echo "   $k: $out" | cut -c1-160; fi
done

echo "2/3 Removing released-records pages from ${ROOM}…"
space=$("$ATL" GET "/wiki/api/v2/spaces?keys=$ROOM" | json "r=d.get('results',[]); print(r[0]['id'] if r else '')")
if [ -n "$space" ]; then
  pages=$("$ATL" GET "/wiki/api/v2/spaces/$space/pages?limit=250&body-format=storage" \
    | json "print(' '.join(p['id'] for p in d.get('results', []) if '<strong>Released:</strong>' in (p.get('body',{}).get('storage',{}).get('value') or '')))")
  for p in $pages; do "$ATL" DELETE "/wiki/api/v2/pages/$p" >/dev/null && echo "   page $p moved to the trash"; done
  "$DEV" refreshRoom "{\"projectKey\":\"$KEY\"}" | json "r=d.get('result') or []; print('   reading room:', len(r), 'pages')"
else
  echo "   no space $ROOM"
fi

echo "3/3 Loading the sample requests…"
"$DEV" loadSample "{\"projectKey\":\"$KEY\"}" | json "r=d.get('result') or {}; print('  ', r.get('message') or d.get('error'), ' '.join(r.get('keys') or []))"
for i in $(seq 1 30); do
  sleep 10
  line=$("$DEV" open "{\"projectKey\":\"$KEY\"}" | json "r=d.get('result') or []; p=sum(1 for x in r if x.get('prepared')); print(f'{p} {len(r)}')")
  set -- $line
  echo "   prepared $1 of $2"
  if [ "$2" -gt 0 ] && [ "$1" -eq "$2" ]; then break; fi
done
# A later look-alike sends the earlier request back to the queue (D24); give those a minute to finish.
echo "   waiting a minute for look-alike requests to be prepared again…"
sleep 60
"$DEV" today "{\"projectKey\":\"$KEY\"}" | json "r=d.get('result') or {}; print('   Today:', r.get('counts'))"
echo "Done. Send the six-item letter during the recording."
