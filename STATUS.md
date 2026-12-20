# STATUS: records-requests ("Records Desk")

**Phase:** 1–2 (research: user, data, statutes). Paused 2026-12-21 for an account switch; resume from "Next" below.
**What works:**
- Data: 47 City of Chicago "FOIA Request Log" datasets downloaded and normalised (363,559 unique rows after exact-row dedup). Scripts: `data/scripts/01–03`. Measured (see `data/derived/chicago_analysis_stats.json`):
  - In free-text departments, 11.4% of requests are near-duplicates (token Jaccard ≥ 0.8) of a request the same department received in the previous 30 days (7.9% when both texts have ≥ 5 tokens). About half come from a different requester.
  - 13.7% of requests in free-text departments mention a topic that already has a public dataset on the Chicago Data Portal. This is a keyword heuristic and the caveat must be kept.
- Core matcher: `app/src/core/text.js` (boilerplate stopwords, addresses, reference numbers, dates, contact scrubbing) and `app/src/core/similarity.js` (TF-IDF cosine gated by anchors, with readable reasons). `npm test` passes 11/11 on real Chicago request wording.
- Forge app registered (`app/manifest.yml`, id `d6488451-…`). The LLM spike is deployed to development and installed on the demo site: Haiku 5.5 answered in 835 ms.
- PRR2 sandbox JSM project created through the REST API: service desk 20, request types 371/372/373, queues 331–333. PRR itself is not created yet, because the app's setup flow should create or adopt it.

**Lost in the last cutoff:** the user/market research thread and the statute research thread wrote nothing to disk, so both must be re-run. The dataset thread completed (`data/`).

**Next (in order):**
1. Read `apps/WATCH.md`, which covers the buddy-thread duty.
2. Re-run the research as background `delegate_task` children, each writing into `research/`:
   - (A) Users, market and competitors: job titles; a day in the life; pain quotes with URLs (r/foia, r/LocalGovernment, IIMC/NFOIC, news, MIT TR 2026-11-25, Albuquerque); GovQA, NextRequest, JustFOIA and FOIAXpress features and pricing (do they dedupe, deflect, split?); real public-sector or university use of JSM/Confluence. Output: `research/users-market.md`.
   - (B) Statutes table with official citations, for federal FOIA, IL FOIA, TX PIA, CA CPRA, NY FOIL, WA PRA, FL Ch.119, NM IPRA and UK FOIA. For each: deadline (calendar or business days), acknowledgment, extensions, whether clarification pauses, resets or doesn't affect the clock, "already online → point to it" provisions (IL 5 ILCS 140/8.5?), repeat/commercial requester rules (IL 3.1, 3.6; UK s.14), and the federal "rule of 3" (5 U.S.C. 552(a)(2)(D)). Output: `research/statutes.md` + `statutes.json`.
   - (C) Data sources: licence/terms for the Chicago Data Portal; Chicago dataset catalog (for the reading-room "already published" index); FOIA.gov annual report figures (latest FY) for impact numbers. Output: `research/data-sources.md`.
3. Meanwhile, technical discovery in the docs pack (`rg` in `codegeist-context/atlassian-forge/`):
   - "assignable" Rovo agents (the bonus says "Rovo/Assignable agents"): can the agent be the assignee for routine requests, so that reassigning a request means taking it over?
   - `rovo:mcp`
   - JSM modules (`queuePage`, portal modules)
   - Forge custom fields and JQL search
   - Forge SQL vs KVS for the match index
   - `avi:jira:created:issue` trigger and async queue
   - Forge LLM billing behaviour on judges' sites
   - whether any SLA-config API exists (if not, compute deadlines in-app and write Due date)
   - linking a Confluence KB to a service project (likely UI-only, which would make it a human setup step)
4. Write USER.md, DATA.md, JUDGING-PLAN.md and SPEC.md, then build.

**Blockers:** none.

## Draft design direction (to confirm after research; not yet in DECISIONS.md)
- **Unit of work = the record ask, not the request.** AI-drafted requests bundle many asks. Split each request into asks on arrival, so already-public asks can be answered at once (partial/rolling response) and shared asks can be worked once.
- **Worked on arrival; clerk approves or takes over.** The moment a request lands (portal or email), the app:
  - splits it into asks;
  - matches each ask against released records (reading room), open requests (shared work) and published datasets;
  - computes the statutory due date with its citation;
  - drafts the reply.

  The clerk opens a request that is already prepared. Each AI step shows its source and can be edited and undone.
- **Shared work, separate obligations (D1).** Duplicates are linked, never closed. Each requester keeps their own clock, reply and closure.
- **Release to one, publish to all.** Released records go to the Confluence reading room, which is also the JSM knowledge base, so the native portal deflection answers the next requester before they file.
- **Templates for legal letters, LLM for language judgement.** Letters (acknowledgment, already online, release, extension) come from jurisdiction templates with statute citations. The LLM only splits requests, summarises long ones and writes the clarification questions. A deterministic fallback runs when the LLM is unavailable.
- **Bonus targets (tentative):**
  - Best Agents: a Rovo agent for clerks, plus reusable actions; possibly an assignable agent for routine requests.
  - MCP: tools such as "is this already public?", "similar requests" and "what's due".
  - Teamwork Graph: only if natural. The candidate is a `graph:connector` for the agency's open-data catalog; evaluate it.
- **Category:** Business Teams (government records offices, universities, public hospitals).
- **Legal hooks to verify:**
  - IL 5 ILCS 140/8.5: a record published online can be answered by pointing to it.
  - Federal 552(a)(2)(D): records requested 3+ times go to the reading room.
  - TX PIA: a clarification request resets the clock (City of Dallas v. Abbott).
  - IL 3.1 and 3.6: commercial and recurrent requesters.

## Log
- 2026-12-21: read SHARED-BRIEF, BRIEF and the context pack. Competition check found no public-records entries, but about 25 generic "triage + duplicates + draft reply" entries. So the product must be specific to records law (shared work with separate legal obligations), not generic dedupe.
- 2026-12-21: LLM spike OK; PRR2 sandbox created; Chicago data pipeline and analysis done; matcher written and tested (11/11).
- 2026-12-21: resumed on a new account, rebuilt context from disk, and paused again for an account rebalance before re-launching the research.
