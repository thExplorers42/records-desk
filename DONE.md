# DONE: Records Desk (records-requests)

Built and deployed to production (3.7.0), which replaced the development install on the demo site. The judge steps
were walked by hand on it. The submission kit is drafted. What is left needs a person or the coordinator: see "Steps
left" below. Deadline: **2026-12-22 20:00 UTC**; submit by 19:30 UTC at the latest.

## Definition of done, with proof

| Requirement | Status | Proof |
|---|---|---|
| A fresh install runs the golden journey | Done, on production | Production installed on the demo site in place of development (21 Dec, about 11:20 UTC), then walked by hand in a signed-in browser: one-click setup, the six-item letter, Today, send a reply, one search task for two requesters, release and publish, the 3:00 am request kept apart, and a follow-up raised in the customer portal ([production-walkthrough-2026-12-21.txt](submission/proof/production-walkthrough-2026-12-21.txt)). One real bug was found and fixed on the way (the `ignoreSelf` trap, D50). Earlier: a fresh setup on PRR2 with the development install (D28) |
| `forge lint` is clean | Done | "No issues found" ([tests-and-lint.txt](submission/proof/tests-and-lint.txt)); production 3.7.0 is eligible for Runs on Atlassian ([forge-production-deploy.txt](submission/proof/forge-production-deploy.txt)) |
| Bonus: Best Agents (Rovo agent) | Working on production | Three questions in Rovo chat, three actions (Get due work, Find published records, Explain deadline), each with its `forge logs` line, and two screenshots ([rovo-agent-production-2026-12-21.txt](submission/proof/rovo-agent-production-2026-12-21.txt)) |
| Bonus: Best app with Atlassian MCP | Working on production | An MCP client listed the five tools under their production names and called each one; full answers and `forge logs` lines ([mcp-tools-production-2026-12-21.txt](submission/proof/mcp-tools-production-2026-12-21.txt)) |
| UI pass | Done | Real-browser pass (D34), stage labels (D44), partly published shown as such (D45), the Today page only in projects where Records Desk is on (D46), overdue wording and no late Extend (D51), production gallery (D52) |
| Submission kit | Drafted | [README.md](README.md), [submission/DEVPOST.md](submission/DEVPOST.md), [submission/DEMO-SCRIPT.md](submission/DEMO-SCRIPT.md), [submission/JUDGE-INSTALL.md](submission/JUDGE-INSTALL.md), [submission/ARCHITECTURE.md](submission/ARCHITECTURE.md), [submission/diagrams/](submission/diagrams/) (Mermaid, PNG, SVG), [submission/gallery/](submission/gallery/) (five production screenshots with captions), [DEMO-NUMBERS.md](DEMO-NUMBERS.md) |

## The SHARED-BRIEF checks

| Check | Result |
|---|---|
| Production tested before done | Yes: the walkthrough above, the gallery and the Rovo and MCP proof are all from production |
| `ignoreSelf` | Every path where the app creates or changes a request was checked (walkthrough, "ignoreSelf" section). The six-item letter relied on the trigger and was never prepared; fixed in 3.4.0 (D50). Setup samples, Prepare again and look-alikes queue their own jobs (all seen prepared in the logs) |
| Forge LLM quota | One judge run: 23 calls, $0.031, counted from the production logs, so about 32 runs fit in the $1-an-hour cap. Rovo and MCP make none. Kept live, not pre-seeded (D48); billing in BLOCKERS.md #6 |
| Pages leaking into other projects | The panel and the Today page show only where Records Desk is on (D15, D46); checked on another team's project (SDL) |
| Statuses that are always "ready" | Gone: Answer ready, Partial answer ready, Acknowledgement ready, Question ready; only a full answer counts as an answer (D44) |
| Pitch numbers vs the UI | README, Devpost and DEMO-NUMBERS quote the production numbers (1 published, 1 partly published, 4 to search) |
| Dates in January judging | Due dates come from rules, not dates in code: 30 Dec 2026 + 5 business days = Thu 7 Jan 2027 (1 Jan skipped); 14 Jan 2027 + 5 = Fri 22 Jan 2027 (Martin Luther King Jr. Day skipped). The one dated rule is intentional: California's switch to business days on 1 Jan 2027 (a unit test) |
| Stale planning claims | SPEC.md and JUDGING-PLAN.md carry a note and were corrected where a judge could be misled |

## Commands and results (21 Dec 2026, UTC)

| Command | Result |
|---|---|
| `cd app && npm test` | 72 of 72 pass |
| `scripts/forge.sh lint` | No issues found |
| `scripts/deploy.sh production` (11:14 to 12:47) | 3.2.0 to 3.7.0 deployed; `forge eligibility -e production`: 3.7.0 eligible for Runs on Atlassian |
| `forge install` (production) on the demo site, development removed | `forge install list`: production, Jira + Confluence, Up-to-date |
| Space settings → Records Desk → **Set up with sample data**, by hand (11:34) | Ready in 26 s; 13 requests prepared within 87 s of the click |
| **Send the six-item letter now** (11:46, on 3.4.0) | Prepared 8.9 s after it arrived, nothing cached: 1 already published, 1 partly published, 4 need a search |
| **Send reply**, **Create search task**, **Release to 2 requests** with publish (11:53 to 12:08) | One task for two requesters; each got their own reply with the file; the page published with the file attached in 9.4 s |
| A request raised in the customer portal (12:25) | Prepared 6.7 s after it arrived: Already published, matched to that page |
| Rovo chat, three questions (12:21 to 12:25) | Get due work, Find published records, Explain deadline |
| `apps/tools/mcp-enable "Records Desk"`, then `node apps/tools/mcp-client/client.mjs <endpoint> list` and each tool (12:25 to 12:55) | Five tools under production names; each answered in 0.3 to 1.3 s |
| `scripts/forge.sh logs -e production` | Every line is in the walkthrough; 23 Forge LLM calls for one judge run |

The earlier runs on the development install (scripted journey, model timings over 12 hours, the first Rovo and MCP
checks) are kept in DEMO-NUMBERS.md §4 and submission/proof/.

## The demo site now

- [demo site] runs **production 3.7.0** (Jira, connected to Confluence), with the MCP tools
  turned on. After any reinstall, run `apps/tools/mcp-enable "Records Desk"` again.
- Project **PRR** (City Records Office) holds the production walkthrough: the 13 samples (PRR-146 to PRR-158; PRR-147
  and PRR-150 answered by the release), the search task PRR-161 (Done), the portal follow-up PRR-162 (Answer ready,
  not sent) and the six-item letter PRR-163 (Partial answer ready, not sent; it is gallery image 1). The reading room
  **PRRROOM** has the 25 City of Chicago dataset pages and the released page.
- **Before filming, run `scripts/demo-reset.sh PRR` on the day of recording** (about 3 minutes; it works on
  production, D47). Received dates are relative to the day of the reset.
- PRR2 is a sandbox, turned off in Records Desk.

## Steps left

For the coordinator (COORDINATION.md: the film, the install link and the second-site install are the coordinator's):
1. **Installation link** for judges: developer console → Distribution → sharing on, the privacy and security
   answers, production environment, Jira (BLOCKERS.md #5). Paste it into README.md ("Install"),
   submission/JUDGE-INSTALL.md and the Devpost form.
2. **Film** from [submission/DEMO-SCRIPT.md](submission/DEMO-SCRIPT.md) on production, with the follow-up raised in
   the customer portal. Upload it to YouTube with the description and disclosures in the script; put the link in
   README.md and the Devpost form.
3. **Second-site install** from the installation link, if wanted.

For a person:
4. **Devpost form:** paste [submission/DEVPOST.md](submission/DEVPOST.md); insert the PNGs from submission/diagrams/
   where it says "[insert …]" and add the gallery images from submission/gallery/; category "Apps for Business
   Teams"; bonuses Best Agents (lead) and Best app with Atlassian MCP; add the teammate (Shiwani Mishra) and the team
   names in README.md "Team"; read the AI disclosure once and confirm it.
5. **Optional:** link PRRROOM as the PRR knowledge base (BLOCKERS.md #3).
6. **Token:** the developer API token expires around 2026-12-25; deploys and scripts stop after that.
7. **Forge LLM billing:** nothing to do now; keep billing in place through judging (BLOCKERS.md #6).

Not done on purpose: no remote was created, nothing was pushed, published, submitted or uploaded (those are the
user's call).
