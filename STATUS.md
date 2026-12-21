# STATUS: records-requests ("Records Desk")

**Phase:** 8 (submission kit) is done; DONE.md has the proof and the human steps left. Phases 1–7 are done,
including the real-browser UI pass in the signed-in Safari and the Rovo agent check. Deadline: 2026-12-22 20:00 UTC.

## Where things are
- **Demo site:** [demo site]
  - JSM project **PRR** "City Records Office" (id 10215, service desk 25), on in Records Desk. Reset to the film's
    starting state with `scripts/demo-reset.sh PRR`: 13 real sample requests, prepared; the six-item letter is sent
    live during the film.
  - Reading room: Confluence space **PRRROOM** (25 real City of Chicago dataset pages, with the City's disclaimer).
  - **PRR2**: the fresh-install sandbox (PRR2ROOM), turned **off** in Records Desk (D25) so it does not match PRR.
- **App:** Forge app "Records Desk" (app id d6488451-8ff1-424f-8813-72b963453509).
  - development 6.x: installed on the demo site (Jira, connected to Confluence), carries the dev harness (D14, D20).
  - production **3.1.0**: no web trigger, `forge lint` clean, **eligible for Runs on Atlassian**
    (submission/proof/forge-production-deploy.txt). Judges install it from the distribution link (BLOCKERS.md #5).
- **Submission kit:** README.md (pitch, user-flow diagram, architecture diagram, install, measured numbers, data
  licences), submission/ (DEVPOST.md, DEMO-SCRIPT.md, JUDGE-INSTALL.md, ARCHITECTURE.md, diagrams/ as Mermaid +
  PNG + SVG, proof/), DEMO-NUMBERS.md.
- **Scripts:** `scripts/deploy.sh development|production [flags]`, `scripts/dev.sh <op> '<json>'` (harness),
  `scripts/demo-reset.sh PRR`, `scripts/atl.sh` (REST as the developer), `scripts/forge.sh` (forge with the
  credentials named by `RECORDS_DESK_ENV`), `scripts/attach.sh`.

## What works (verified on the demo site, with `forge logs`)
- **Arrival:** Jira trigger → Forge queue → worker: items, due date (Jira Due date set), matches, outcomes, draft
  reply, internal note, links between look-alike requests. Measured in DEMO-NUMBERS.md.
- **Clerk actions:** send reply; clarification; extension; shared search task (one task for every request that wants
  the same records); release (each requester gets their own reply with the files; optional reading-room page with
  the files attached and linked, D41, D43).
- **Rovo agent:** answered "what is due" from the live requests through the Get due work action (D37; proof in
  submission/proof/rovo-agent-forge-logs.txt).
- **MCP:** five read-only tools, listed and called from an MCP client on the demo site (D42; proof in
  submission/proof/mcp-tools-2026-12-21.txt). The endpoint serves the development install.
- **JQL:** `recordsStage`, `recordsOutcome`, `recordsDue <= 5d`, `recordsItems`, `recordsSharesWith`.
- **Tests:** `cd app && npm test` → 68/68. `forge lint` clean.

## Blockers
See BLOCKERS.md. Resolved: the CAPTCHA page (#1, cleared by the user) and the MCP admin switch (#2). Open: the
knowledge-base link (#3, optional), token expiry around 2026-12-25 (#4), the distribution link and the submission
accounts (#5).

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
