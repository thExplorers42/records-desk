# STATUS: records-requests ("One Search")

**2026-12-22 01:30 UTC. Renamed by the user from Records Desk to One Search; repo, app ID and project keys unchanged.**
- **Production 3.19.0**: every screen checked on real screenshots; 77 of 77 tests pass, `forge lint` clean, eligible for Runs on
  Atlassian, no scope change since the install. MCP tools are on (five listed).
- **Bonus: Best Agents.** The agent run is proven on production (submission/proof/rovo-shared-search-production-2026-12-22.txt, D56).
- **Images:** gallery, usage and after-screenshots retaken with the new design and name.
- **Demo project PRR is reset and ready to film:** 13 examples and the six-item letter (PRR-194 to PRR-207), all prepared, both shared
  searches "Not started".
- **Left for a person:** film from submission/SHOOT-SCRIPT.md, upload it, submit the Devpost form.

Everything below was written before the rename.

---

**DONE (2026-12-21 16:58 UTC): USAGE-E2E.md written** from the production walks (3.7.0, then 3.8.0 from 16:40); steps
not walked by hand are marked "not verified" in it. Demo site after the walk: PRR-154 carries the walk's extension (due
Mon 4 Jan 2027), PRR-152 was stopped and turned on again (on), the walk's portal request PRR-164 was deleted over REST.
**Left for the coordinator:** `scripts/demo-reset.sh PRR` when the shared browser is free (needs the lock; not run,
the user asked to finish by 17:05). Browser lock: none held by this thread.

**Phase:** done (DONE.md). The final review's fixes (REVIEW-FINAL.md) are in, production 3.7.0 replaced the
development install on the demo site, and the judge steps were walked by hand on it. Left: the install link, the film
and the second-site install (the coordinator's, COORDINATION.md), and the Devpost form (a person). Deadline:
2026-12-22 20:00 UTC.

## Where things are
- **Demo site:** [demo site]
  - JSM project **PRR** "City Records Office" (id 10215, service desk 25), on in Records Desk. It holds the production
    walkthrough: samples PRR-146 to PRR-158, search task PRR-161, portal follow-up PRR-162 and the six-item letter
    PRR-163 (both replies unsent). Reset to the film's starting state with `scripts/demo-reset.sh PRR` on the day of
    recording (works on production, D47).
  - Reading room: Confluence space **PRRROOM** (25 real City of Chicago dataset pages, and the page released in the
    walkthrough).
  - **PRR2**: the fresh-install sandbox (PRR2ROOM), turned **off** in Records Desk (D25) so it does not match PRR.
- **App:** Forge app "Records Desk" (app id d6488451-8ff1-424f-8813-72b963453509).
  - production **3.7.0** is installed on the demo site (installation 8d0ff045…, Jira + Confluence, Up-to-date), no web
    trigger, `forge lint` clean, **eligible for Runs on Atlassian**; MCP tools turned on (after a reinstall:
    `apps/tools/mcp-enable "Records Desk"`). Judges install it from the distribution link (BLOCKERS.md #5).
  - development 6.x is no longer installed on the demo site (it carries the dev harness, D14, D20).
- **Submission kit:** README.md, submission/ (DEVPOST.md, DEMO-SCRIPT.md, JUDGE-INSTALL.md, ARCHITECTURE.md,
  diagrams/, gallery/ with five production screenshots, proof/ with the production walkthrough, Rovo and MCP proof),
  DEMO-NUMBERS.md.
- **Scripts:** `scripts/deploy.sh development|production [flags]`, `scripts/dev.sh <op> '<json>'` (harness, development
  only), `scripts/demo-reset.sh PRR`, `scripts/atl.sh` (REST as the developer), `scripts/forge.sh` (forge with the
  credentials named by `RECORDS_DESK_ENV`), `scripts/attach.sh`, `scripts/gallery/galcrop.swift` (crops and blanks
  gallery images).

## What works (verified on production on the demo site, with `forge logs -e production`)
- **Arrival:** Jira trigger → Forge queue → worker: items, due date (Jira Due date set), matches, outcomes, draft
  reply, internal note, links between look-alike requests. Setup's 13 samples prepared within 87 s; the six-item
  letter 8.9 s uncached; a portal request 6.7 s (submission/proof/production-walkthrough-2026-12-21.txt).
- **App-initiated paths (`ignoreSelf`):** samples, the six-item letter (fixed in 3.4.0, D50), Prepare again and
  look-alikes queue their own jobs; every other app write saves state directly.
- **Clerk actions, as a person in the browser:** send reply; shared search task; release to each requester with the
  file and publish to the reading room (9.4 s); extension only while the law allows it (D51).
- **Stages:** Answer ready / Partial answer ready / Acknowledgement ready / Question ready (D44); overdue requests say
  so and are not told "by the due date" (D51).
- **Rovo agent:** three questions, three actions on production (submission/proof/rovo-agent-production-2026-12-21.txt).
- **MCP:** five tools listed and called under their production names
  (submission/proof/mcp-tools-production-2026-12-21.txt).
- **Forge LLM:** 23 calls, $0.031 per judge run, about 32 runs an hour under the cap (D48); rules fallback if capped.
- **JQL:** `recordsStage`, `recordsOutcome`, `recordsDue <= 5d`, `recordsItems`, `recordsSharesWith`.
- **Tests:** `cd app && npm test` → 72/72. `forge lint` clean.

## Next
- Coordinator: installation link (BLOCKERS.md #5), the film from submission/DEMO-SCRIPT.md on production (run
  `scripts/demo-reset.sh PRR` first), second-site install.
- Person: the Devpost form, team names, confirm the AI disclosure (DONE.md "Steps left").

## Blockers
See BLOCKERS.md. Resolved: the CAPTCHA page (#1) and the MCP switch (#2, turned on again after the production
install). Open: the knowledge-base link (#3, optional), token expiry around 2026-12-25 (#4), the distribution link and
the submission accounts (#5); Forge LLM billing needs nothing now (#6).

## Log
- 2026-12-21: briefs read; competition check; LLM spike; PRR2 sandbox; Chicago data pipeline and matcher.
- 2026-12-21 (yog): research A/B/C done (`research/`); deadline engine, calendars, splitter; USER, DATA,
  JUDGING-PLAN, SPEC; decisions D1–D9.
- 2026-12-21 00:00–01:15 UTC: Forge app built and deployed; PRR created and loaded. yog hit its limit at 01:15.
- 2026-12-21 03:20–04:10 UTC: model check of published matches; look-alike matching on the requester's words;
  clarification answers read into items; release/automation fix; fresh install on PRR2; D10–D19.
- 2026-12-21 04:10–05:00 UTC: Today "Answered" tab; production deploy (Runs on Atlassian eligible); look-alike
  refresh; local screen renders; one-click setup; clarified items survive preparation; D20–D29.
- 2026-12-21 05:00–06:30 UTC: real-browser UI pass in the signed-in Safari; Rovo agent checked live; D30–D37.
- 2026-12-21 06:30–07:30 UTC: measured runs; harness arrivals queued (D38); match reasons and search-task titles
  (D39); submission kit and diagrams (D40); released files attached to the reading-room page (D41); production
  3.0.0.
- 2026-12-21 07:15–08:00 UTC: MCP tools listed and called from a real client, tool errors say what to do (D42);
  real-browser release checked; reading-room page links its files (D43); gallery in submission/gallery/;
  production 3.1.0 (eligible for Runs on Atlassian).
- 2026-12-21, after 08:00 UTC: final judge-style review (REVIEW-FINAL.md). Fixes: stage labels (D44), partly
  published counted and labelled (D45), the Today page scoped to projects where Records Desk is on (D46), the
  conversation starter made generic, the letter's stray "f" (D49), stale planning lines corrected, Forge LLM quota
  decision (D48).
- 2026-12-21 11:14–12:30 UTC (mon): production 3.2.0 installed in place of development (D47); judge steps walked by
  hand; the six-item letter was never prepared (`ignoreSelf`), fixed in 3.4.0 (D50); 3.5.0; Rovo (three actions) and
  MCP (five tools) on production.
- 2026-12-21 12:34–13:10 UTC (yog, after mon's 5-hour limit): overdue wording (3.6.0) and no Extend after the due date
  (3.7.0), D51; letter re-sent and Prepare again checked (both from the cache, no model calls); gallery and proof
  re-taken on production (D52); exact Forge LLM count from the production logs (23 calls, $0.031, D48); README,
  DEVPOST, DEMO-NUMBERS, JUDGE-INSTALL ("Why these permissions"), JUDGING-PLAN, SPEC, BLOCKERS and DONE updated;
  72/72 tests, lint clean; committed locally.
