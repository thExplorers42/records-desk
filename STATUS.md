# STATUS: records-requests ("Records Desk")

**Phase:** 5 (build) started. USER.md, JUDGING-PLAN.md and SPEC.md are written. DATA.md is waiting on research C
(licences and catalog) and the statutes are waiting on research B. Both are running as background children.

## What works
- **Data.** 47 City of Chicago FOIA request logs, 363,559 unique requests (`data/`).
  - 11.4% are near-copies within 30 days (about half from a different requester).
  - 46% of near-copy pairs differ in a number, so they are different records.
  - 13.7% mention an already-published topic (heuristic).
  - Due-date check: the Illinois calendar reproduces 74.2% of 473,433 logged due dates (`data/scripts/10_*`).
- **Core engines in `app/src/core`, 25/25 tests passing:**
  - `text.js` + `similarity.js`: anchor-gated TF-IDF matcher.
  - `calendar.js`: holiday rules as data (US federal, Illinois, Washington, all of the UK, calendar days).
  - `deadlines.js`: generic engine for pause, restart, extension and acknowledgment, with step-by-step explanations
    and citations. Regression test on 200 real Chicago (received, due) pairs.
  - `split.js`: bundled letter → asks, with instruction and signature stripping and a quote check for LLM output.
- **Forge app** registered (`app/manifest.yml`). The LLM spike earlier answered in 835 ms.
- **PRR2** sandbox JSM project on the demo site (classic general service project).

## Next
1. Build the Forge app (order from SPEC.md):
   - settings page plus SQL schema;
   - arrival pipeline (trigger → queue → prepare);
   - issue context panel with Review and send;
   - reading room (Confluence connection, space, seed pages, index);
   - shared work (links, search tasks, release);
   - clarification and extension events;
   - queue page;
   - LLM split and clarify;
   - Rovo agent, skill, actions and MCP;
   - sample loader.
2. When research B and C land: write DATA.md, `jurisdictions.js` from `research/statutes.json`, and letter templates.
3. Buddy check on SDL at the end of each phase and every ~45 minutes (WATCH.md).

## Blockers
None. Human steps will be logged in BLOCKERS.md (e.g. enabling MCP tools in admin, linking the knowledge base in JSM).

## Log
- 2026-12-21: read SHARED-BRIEF, BRIEF and the context pack. Competition check found no public-records entries but
  about 25 generic "triage + duplicates + draft reply" entries.
- 2026-12-21: LLM spike OK; PRR2 sandbox created; Chicago data pipeline, analysis and matcher (11/11 tests).
- 2026-12-21 (yog account): research re-run as three children. Research A is done (`research/users-market.md`):
  incumbents already sell duplicate detection and deflection, so the claim is the combination of asks, pooled
  work and separate clocks, natively in JSM. Deadline engine, calendar, splitter and real-data validation built.
  USER.md, JUDGING-PLAN.md and SPEC.md written. Decisions D5–D9 recorded.
