# STATUS: records-requests ("Records Desk")

**Phase:** 5 (build) is done on the backend: the golden journey runs end to end on the demo site. Next is phase 6
(tests and a fresh install), then phase 7 (UI pass), which needs a browser login (BLOCKERS.md #1).

## Where things are
- **Demo site:** [demo site]
  - JSM project **PRR** "City Records Office" (id 10215, service desk 25), enabled in Records Desk.
  - Reading room: Confluence space **PRRROOM** (25 real City of Chicago dataset pages, with the City's disclaimer).
  - Requests PRR-1…13 are the real sample requests; PRR-15 is the six-item letter (sent live, prepared on arrival);
    PRR-14 is a released shared search; PRR-16 is a test request for the clarification loop (title starts "TEST").
  - PRR2 is the older sandbox; not used by the app.
- **App:** Forge app "Records Desk", development environment, installed on the site (Jira + Confluence).
- **Harness:** `scripts/dev.sh <op> '<json>'` calls the token-guarded dev web trigger (ops in `app/src/dev.js`);
  `scripts/atl.sh` calls REST as the developer; `scripts/forge.sh` runs forge with the context-pack credentials.

## What works (verified on the demo site, with `forge logs`)
- **Arrival:** a request created by a person fires the trigger → queue → preparation (model split ~1.3 s, check of
  published matches ~1–2 s): items, due date (Jira Due date field set), matches, outcomes, draft reply, internal note,
  links between look-alike requests.
- **Outcomes on the real samples:** published (speed camera locations, traffic counts), shared (two payment-method
  requests; two red-light-video requests, despite the model rewording the intersection), clarify ("All … Fines &
  Records"), search, partly published with the gap explained (six-item letter: "It does not include a split by speed
  band"; "It covers July 1, 2014 to the present, so earlier records are not in it").
- **Clerk actions:** send reply (public comment as the clerk, published items marked done); clarification (question
  sent, requester's answer recorded, the model rewrites the item from the answer and it is checked again); extension
  (notice with citation, Due date moved, only once); shared search task (one Task linked to every waiting request,
  due on the earliest date); release (files attached to each request with its own message, task closed).
- **JQL:** `recordsStage`, `recordsOutcome`, `recordsDue`, `recordsItems`, `recordsSharesWith` all return the
  expected requests.
- **Rovo / MCP actions:** get-due-work, find-published, find-similar-requests, explain-deadline,
  get-request-brief and prepare-request all answer through the harness.
- **Tests:** `cd app && npm test` → 45/45. `forge lint` clean.

## Next
1. Phase 6: tests for `state.js`, `view.js`, `pageToSource`, `textToAdf`; a fresh install on a new JSM project
   (enable → reading room → samples → golden journey); remove the dev harness before the production deploy.
2. Phase 7: UI pass on the panel, Today page and settings (needs BLOCKERS #1).
3. Phase 8: README with judge install steps (including MCP), Devpost text, 3-minute story-first demo script,
   architecture diagram. Then DONE.md.
4. Buddy check on SDL (WATCH.md): SDL waits for shi's reset at 04:40 UTC; resume it then if nobody has.

## Blockers
See BLOCKERS.md: browser login for the UI pass (#1), MCP admin switch (#2), knowledge-base link (#3), token expiry
around 2026-12-25 (#4).

## Log
- 2026-12-21: briefs read; competition check; LLM spike; PRR2 sandbox; Chicago data pipeline and matcher.
- 2026-12-21 (yog): research A/B/C done (`research/`); deadline engine, calendars, splitter; USER, DATA,
  JUDGING-PLAN, SPEC; decisions D1–D9.
- 2026-12-21 00:00–01:15 UTC: Forge app built (manifest, pipeline, panel, Today, settings, Rovo agent, MCP,
  reading room, sample loader, harness); deployed; PRR created and loaded. yog hit its limit at 01:15.
- 2026-12-21 03:20–04:30 UTC: model check of published matches; look-alike matching on the requester's words;
  breadth rule kept against the model; clarification answers read into items; release/automation fix; extension
  wording; decisions D10–D19; BLOCKERS.md.
