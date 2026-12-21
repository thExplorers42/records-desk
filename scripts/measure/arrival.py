"""A request that arrives the way a person's does: created through the JSM REST API as the developer account,
so the Jira trigger (not the harness) queues it. Prints one line; no credentials.
Usage, from the repository root: python3 scripts/measure/arrival.py <output-dir>   (service desk 25 and request
type 421 are the demo site's PRR ids; change them for another site)."""
import json, subprocess, sys, time, datetime as dt
R = sys.argv[1]
def run(*a):
    return subprocess.run(a, capture_output=True, text=True, timeout=120).stdout
body = {'serviceDeskId': '25', 'requestTypeId': '421', 'requestFieldValues': {
    'summary': 'RLC video footage, Narragansett & Fullerton (3 am)',
    'description': 'RLC video footage: Narragansett & Fullerton on Sept 16, 2019 between 3 am - 3:30 am'}}
r = json.loads(run('scripts/atl.sh', 'POST', '/rest/servicedeskapi/request', json.dumps(body)))
key = r.get('issueKey')
if not key: raise SystemExit(f'create failed: {str(r)[:300]}')
t = time.time()
while time.time() - t < 150:
    j = json.loads(run('scripts/atl.sh', 'GET', f'/rest/api/3/issue/{key}?fields=created&properties=records-desk'))
    st = (j.get('properties') or {}).get('records-desk') or {}
    if st.get('preparedAt'): break
    time.sleep(1)
else:
    raise SystemExit(f'{key} not prepared after 150 s')
c = dt.datetime.strptime(j['fields']['created'], '%Y-%m-%dT%H:%M:%S.%f%z')
p = dt.datetime.fromisoformat(st['preparedAt'].replace('Z', '+00:00'))
a = (st.get('asks') or [{}])[0]; sh = a.get('shared') or a.get('source') or {}
line = (f'{key} (created through the JSM REST API as a person; trigger → queue → worker): prepared '
        f'{round((p - c).total_seconds(), 1)} s after creation; method {st.get("method")}; item 1: {a.get("outcome")} | {a.get("why")} | '
        f'same records as {sh.get("issueKey") or sh.get("title")}: ' + '; '.join(x['text'] for x in sh.get('reasons') or []))
print(line)
open(f'{R}/arrival.txt', 'w').write(line + '\n')
