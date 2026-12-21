# STATUS: records-requests ("Records Desk")

**Phase:** 6 (test hard) is nearly done and 7 (UI pass) is under way, using local renders of the real screens (see
"UI review" below) until a browser can sign in to the demo site (BLOCKERS.md #1). Phase 8 (submission kit) is next.
Deadline: 2026-12-22 20:00 UTC.

## Where things are
- **Demo site:** [demo site]
  - JSM project **PRR** "City Records Office" (id 10215, service desk 25), on in Records Desk.
  - Reading room: Confluence space **PRRROOM** (25 real City of Chicago dataset pages, with the City's disclaimer).
  - PRR-1…13: the real sample requests. PRR-15: the six-item letter (prepared on arrival). PRR-14: a released shared
    search (PRR-2 + PRR-5). PRR-12: answered with a link. Test requests PRR-16 and PRR-17 were deleted.
  - **PRR2**: the fresh-install sandbox (PRR2ROOM). Turned **off** in Records Desk (D25) so it does not match PRR.
- **App:** Forge app "Records Desk".
  - development: installed on the demo site (Jira + Confluence), carries the dev harness (D14, D20).
  - production: 2.0.0, no web trigger, **eligible for Runs on Atlassian** (`forge eligibility`, D20). Not installed
    anywhere yet; judges install it from the distribution link (BLOCKERS.md #5).
- **Scripts:**
  - `scripts/deploy.sh development|production`: deploy (development adds the harness for that deploy only).
  - `scripts/dev.sh <op> '<json>'`: the token-guarded harness (ops in `app/src/dev.js`, including `resolve`).
  - `scripts/atl.sh`: REST as the developer. `scripts/forge.sh`: forge with the context-pack credentials.
  - `scripts/render-ui.mjs`: renders every screen from real resolver responses (capture, then render).
  - `scripts/preview/shoot.mjs`, `sheet.mjs`: draw renders with Atlaskit in headless Chrome (`npm --prefix scripts/preview install` once).

## What works (verified on the demo site, with `forge logs`)
- **Arrival:** trigger → queue → preparation (model split ~1.3 s, model check of published matches ~1–2 s): items,
  due date (Jira Due date set), matches, outcomes, draft reply, internal note, links between look-alike requests.
  A later look-alike prepares the earlier request again so both show the shared search (D24).
- **Outcomes on the samples:** published (speed camera locations, traffic counts); shared (two payment-method
  requests); clarify ("All … Fines & Records"); search; partly published with the gap explained.
- **Clerk actions:** send reply; clarification (question sent, requester's answer read into the item by the model,
  item checked again, and the rewrite survives later preparations, D27); extension (citation, Due date moved,
  once); shared search task (linked to every waiting request, due on the earliest date); release (files to each
  request with its own message; optional reading-room page with a "Covers" line).
- **Fresh install** (PRR2, earlier today): enable → reading room → 25 pages → 13 samples → letter → reply → shared
  search → release with publish. Setup is now one click on the settings page, in short calls (D28).
- **JQL:** `recordsStage`, `recordsOutcome` (incl. `shared`), `recordsDue <= 5d`, `recordsItems`, `recordsSharesWith`.
- **Rovo / MCP actions:** get-due-work, find-published, find-similar-requests, explain-deadline, get-request-brief,
  prepare-request answer through the harness. Agent chat and MCP client proof need BLOCKERS #1 and #2.
- **Tests:** `cd app && npm test` → 62/62. `forge lint` clean.

## UI review (local renders of the real screens)
Done: settings first run (one-click setup, progress, next step), Today (Answered tab, shared searches not yet
started), panel states (letter, shared, clarify, clarified, published, answered, released, extended, overdue,
search task, preparing, off, error). Fixed: centred row text, squeezed lozenges, duplicate "also asked" line,
"1 hours ago", countdown on answered requests, Extend on answered requests, gap lists without "or", the placeholder
date in the closure picker. Next: the modals (reply, item, extension, release, "How?").

## Next
1. Finish the UI pass on the modals; capture renders for the README.
2. Phase 8: README (judge install steps incl. MCP, attribution), Devpost text, story-first 3-minute demo script,
   architecture diagram, DEMO-NUMBERS.md from the actual run. Then a demo reset plan for the film.
3. DONE.md with proof and the human steps left.
4. Buddy check on SDL (WATCH.md) every ~45 minutes.

## Blockers
See BLOCKERS.md: browser login for real screenshots and the film (#1), MCP admin switch (#2), knowledge-base link
(#3), token expiry around 2026-12-25 (#4), submission accounts and the distribution link (#5).

## Log
- 2026-12-21: briefs read; competition check; LLM spike; PRR2 sandbox; Chicago data pipeline and matcher.
- 2026-12-21 (yog): research A/B/C done (`research/`); deadline engine, calendars, splitter; USER, DATA,
  JUDGING-PLAN, SPEC; decisions D1–D9.
- 2026-12-21 00:00–01:15 UTC: Forge app built and deployed; PRR created and loaded. yog hit its limit at 01:15.
- 2026-12-21 03:20–04:10 UTC: model check of published matches; look-alike matching on the requester's words;
  clarification answers read into items; release/automation fix; fresh install on PRR2; D10–D19.
- 2026-12-21 04:10–05:00 UTC: Today "Answered" tab; production deploy (Runs on Atlassian eligible); look-alike
  refresh; local screen renders; one-click setup; clarified items survive preparation; D20–D29. SDL buddy resumed
  automatically at 04:40 on shi.
