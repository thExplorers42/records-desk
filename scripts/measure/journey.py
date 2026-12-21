"""The golden journey on the demo site, measured. Prints a transcript (no credentials, no personal data).

Run from the repository root, after `scripts/demo-reset.sh PRR` (needs the development deploy):
    python3 scripts/measure/journey.py <output-dir>
Writes <output-dir>/journey.txt. Then `python3 scripts/measure/arrival.py <output-dir>` sends one request the way a
person does (JSM REST API, so the Jira trigger queues it).
"""
import json, os, subprocess, sys, time, datetime as dt
R = sys.argv[1]
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = []
def say(*a):
    line = ' '.join(str(x) for x in a); print(line, flush=True); OUT.append(line)
def run(*a, timeout=180):
    return subprocess.run(a, capture_output=True, text=True, timeout=timeout).stdout
def dev(op, args):
    d = json.loads(run('scripts/dev.sh', op, json.dumps(args)))
    if not d.get('ok'): raise SystemExit(f'{op} failed: {d.get("error")}')
    return d
def issue(key):
    return json.loads(run('scripts/atl.sh', 'GET', f'/rest/api/3/issue/{key}?fields=created,summary,duedate,status&properties=records-desk'))
def wait_prepared(key, limit=150):
    t = time.time()
    while time.time() - t < limit:
        j = issue(key); st = (j.get('properties') or {}).get('records-desk') or {}
        if st.get('preparedAt'):
            c = dt.datetime.strptime(j['fields']['created'], '%Y-%m-%dT%H:%M:%S.%f%z')
            p = dt.datetime.fromisoformat(st['preparedAt'].replace('Z', '+00:00'))
            return j, st, round((p - c).total_seconds(), 1)
        time.sleep(1)
    raise SystemExit(f'{key} not prepared after {limit} s')
def reasons(src):
    return '; '.join(r['text'] for r in (src or {}).get('reasons') or [])

say('# Records Desk golden journey on the demo site, measured', dt.datetime.now(dt.timezone.utc).strftime('%Y-%m-%d %H:%M UTC'))
say('# Development environment (dev harness), project PRR, Illinois FOIA rule. Produced by a script; no credentials.')
say()
today = dev('today', {'projectKey': 'PRR'})['result']
say('## 1. After the demo reset: 13 sample requests prepared')
say('Today counts:', json.dumps(today.get('counts')))
reqs = dev('open', {'projectKey': 'PRR'})['result']
tot = {}; items = 0
for x in sorted(reqs, key=lambda x: int(x['key'].split('-')[1])):
    c = x.get('counts') or {}
    for k, v in c.items(): tot[k] = tot.get(k, 0) + v
    items += sum(c.values())
    say(f"  {x['key']} due {x['due']} | {json.dumps(c)} | shares records with {x.get('links') or '-'} | {x['summary']}")
say(f'Requests: {len(reqs)}. Items: {items}. Outcomes: {json.dumps(tot)}')
by_summary = {x['summary']: x['key'] for x in reqs}
say()

say('## 2. The six-item letter arrives (sent by the harness, queued as the trigger queues an arrival)')
t0 = time.time()
k = dev('sendLetter', {'projectKey': 'PRR'})['result']['key']
j, st, secs = wait_prepared(k)
say(f'{k} "{j["fields"]["summary"]}": created {j["fields"]["created"]}, prepared {st["preparedAt"]}: {secs} s after creation; method {st.get("method")}')
say(f'Due date (Jira field): {j["fields"].get("duedate")}; rule {st.get("jurisdiction")}')
for step in (st.get('deadline') or {}).get('steps') or []:
    say('   step:', (step.get('text') or json.dumps(step)[:160]) + (f" ({step['citation']})" if step.get('citation') else ''))
for a in st.get('asks') or []:
    src = a.get('source') or a.get('partial') or {}
    say(f"  item {a['n']}: {a['outcome']} | {a.get('label')} | {a.get('why')} | {src.get('title') or ''} | {reasons(src)}")
letter = k
panel = dev('panel', {'key': letter})['result']
reply = (panel.get('reply') or {}).get('text') if isinstance(panel.get('reply'), dict) else panel.get('reply')
say('Reply draft (first lines):')
for line in str(reply or '').split('\n')[:14]: say('   |', line)
say()

say('## 3. Two requesters, the same footage: one search task')
k4 = by_summary['Red light camera video, Narragansett & Fullerton, 16 Sep 2019 (4:00 am)']
k4b = by_summary['Video footage request: Fullerton & Narragansett']
k3 = by_summary['Red light camera video, Narragansett & Fullerton, 16 Sep 2019 (3:00 am)']
st4 = issue(k4)['properties']['records-desk']; a4 = st4['asks'][0]
say(f'{k4} item 1: {a4["outcome"]} | {a4.get("why")}')
sh = a4.get('shared') or {}
say(f'   same records as {sh.get("issueKey")} item {sh.get("n")} ({sh.get("verdict")}): {reasons(sh)}')
for rel in a4.get('related') or []:
    if rel.get('kind') == 'request': say(f'   related {rel.get("issueKey")} item {rel.get("n")} ({rel.get("verdict")}): {reasons(rel)}')
r = dev('createSearchTask', {'key': k4, 'askId': a4['id']})
task = r['result']['taskKey']
tj = issue(task)
say(f'Create search task: {task} "{tj["fields"]["summary"]}", due {tj["fields"].get("duedate")} ({r["ms"]} ms)')
say()

say('## 4. Release to both requesters, and publish')
stand_in = os.path.join(HERE, 'red-light-camera-video-fullerton-narragansett-2019-09-16-0400.txt')  # a stand-in for the footage
att = json.loads(run('scripts/attach.sh', task, stand_in))
say('Attached (stand-in file):', ', '.join(x.get('filename') for x in att))
v = dev('panel', {'key': task})['result']
say('Waiting requests:', ', '.join(f"{w['issueKey']} ({w.get('daysLabel')})" for w in v.get('waiting') or []))
for p in v.get('previews') or []:
    say(f'  preview for {p["issueKey"]}:', p['text'].split('\n\n')[1][:200] if '\n\n' in p['text'] else p['text'][:200])
rel = dev('release', {'key': task, 'publish': True})
rv = rel['result']
say(f'Release: {rv.get("message")} ({rel["ms"]} ms). Page: "{(rv.get("page") or {}).get("title")}"')
pid = (rv.get('page') or {}).get('id')
if pid:
    atts = json.loads(run('scripts/atl.sh', 'GET', f'/wiki/api/v2/pages/{pid}/attachments'))
    say('Files attached to the reading-room page:', ', '.join(x.get('title', '?') for x in atts.get('results', [])) or 'none')
say()

say('## 5. Different records stay apart: the 3:00 am request')
p3 = dev('prepare', {'key': k3, 'force': True})['result']['state']
a3 = p3['asks'][0]
cand = [x for x in (a3.get('related') or []) if x.get('kind') == 'page']
say(f'{k3} item 1: {a3["outcome"]} | {a3.get("why")} | released page: {reasons(cand[0]) if cand else "-"}')
say()

say('## 6. The next request for the same footage (written for the film, sent by the harness)')
kf = dev('sendFollowUp', {'projectKey': 'PRR'})['result']['key']
j, st, secs = wait_prepared(kf)
af = st['asks'][0]; src = af.get('source') or {}
say(f'{kf}: prepared {secs} s after creation | item 1: {af["outcome"]} | {af.get("why")} | {reasons(src)}')
say()

today = dev('today', {'projectKey': 'PRR'})['result']
say('## 7. Today after the journey')
say('Today counts:', json.dumps(today.get('counts')))
open(f'{R}/journey.txt', 'w').write('\n'.join(OUT) + '\n')
