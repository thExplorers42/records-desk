# DONE: Records Desk (records-requests)

Built, deployed, tested on the demo site, and the submission kit is drafted. What is left needs a person: see
"Human steps left" below. Deadline: **2026-12-22 20:00 UTC**; submit by 19:30 UTC at the latest.

## Definition of done, with proof

| Requirement | Status | Proof |
|---|---|---|
| A fresh install runs the golden journey | Done | Fresh setup on a new project (PRR2, 21 Dec, 03:20–04:10 UTC): enable → reading room → 25 pages → 13 samples → letter → reply → shared search → release with publish (STATUS.md log, D28). The measured journey after a reset of PRR: [submission/proof/golden-journey-2026-12-21.txt](submission/proof/golden-journey-2026-12-21.txt), and a second run after D43 with the page's linked file read back: [golden-journey-rerun-2026-12-21.txt](submission/proof/golden-journey-rerun-2026-12-21.txt) |
| `forge lint` is clean | Done | "No issues found" ([tests-and-lint.txt](submission/proof/tests-and-lint.txt)); production 3.1.0 is eligible for Runs on Atlassian ([forge-production-deploy.txt](submission/proof/forge-production-deploy.txt)) |
| Bonus: Best Agents (Rovo agent) | Working, proven | The Records Desk agent answered from live requests in Rovo chat by calling the app's Get due work action ([rovo-agent-forge-logs.txt](submission/proof/rovo-agent-forge-logs.txt); D37) |
| Bonus: Best app with Atlassian MCP | Working, proven | An MCP client signed in with OAuth, listed the five tools and called each one on the demo site; full answers and `forge logs` lines in [mcp-tools-2026-12-21.txt](submission/proof/mcp-tools-2026-12-21.txt) (D42) |
| UI/UX pass | Done | Real-browser pass in the signed-in Safari (D34), dialogs (D30), Rovo panel width (D37) |
| Submission kit | Drafted | [README.md](README.md), [submission/DEVPOST.md](submission/DEVPOST.md), [submission/DEMO-SCRIPT.md](submission/DEMO-SCRIPT.md), [submission/JUDGE-INSTALL.md](submission/JUDGE-INSTALL.md), [submission/ARCHITECTURE.md](submission/ARCHITECTURE.md), [submission/diagrams/](submission/diagrams/) (Mermaid, PNG, SVG), [submission/gallery/](submission/gallery/) (five screenshots with captions), [DEMO-NUMBERS.md](DEMO-NUMBERS.md) |

## Commands and results (21 Dec 2026, UTC)

| Command | Result |
|---|---|
| `cd app && npm test` | 68 of 68 pass |
| `scripts/forge.sh lint` | No issues found |
| `scripts/deploy.sh production --approve MAJOR_VERSION_RULE` (07:02) | Production 3.0.0 deployed; eligible for Runs on Atlassian |
| `scripts/deploy.sh development --approve MAJOR_VERSION_RULE`, then `forge install --upgrade` | Development 6 on the demo site, up to date (Jira, connected to Confluence); later deploys of 6.x needed no upgrade |
| `scripts/demo-reset.sh PRR` (07:00) | 13 sample requests prepared: 18 items (11 search, 4 shared, 1 clarify, 2 published) |
| `python3 scripts/measure/journey.py <dir>` (07:01) | Six-item letter ready 1.8 s after creation; one search task for two requesters; release to both and a published page with the file attached in 7.9 s; the 3:00 am request kept apart; the next request answered with the page in 2.5 s |
| `python3 scripts/measure/arrival.py <dir>` | A request created through the JSM REST API: ready 4.4 s after creation with nothing cached (06:53), 2.7 s with its split cached (07:02) |
| `node apps/tools/mcp-client/client.mjs <endpoint> list`, then each tool (07:28) | Five tools listed; each answered in 0.3–1.2 s ([mcp-tools-2026-12-21.txt](submission/proof/mcp-tools-2026-12-21.txt)) |
| `scripts/demo-reset.sh PRR`, then `journey.py` again (07:41) | Letter ready 1.9 s; release and publish 6.9 s; the page links its file (D43); next request answered in 2.3 s ([golden-journey-rerun-2026-12-21.txt](submission/proof/golden-journey-rerun-2026-12-21.txt)) |
| `scripts/deploy.sh production` (07:44) | Production 3.1.0 deployed (D42, D43); eligible for Runs on Atlassian |
| `scripts/forge.sh logs -e development -s 12h` | Forge LLM split median 1.3 s (82 calls), check median 1.0 s (47 calls) ([model-timings.txt](submission/proof/model-timings.txt)) |
| `scripts/demo-reset.sh PRR` (08:23, last) | The film's starting state: 13 prepared sample requests (PRR-133 to PRR-145), no letter yet; Today shows 13 due, 1 overdue, 13 ready, 2 shared searches |

## The demo site now

- [demo site], project **PRR** (City Records Office), reading room **PRRROOM** (25 City
  of Chicago dataset pages). Reset for the film at 08:23 UTC on 21 Dec. The received dates are relative to the day of
  the reset, so **run `scripts/demo-reset.sh PRR` again on the day of recording** (about 3 minutes).
- PRR2 is a sandbox, turned off in Records Desk.

## Human steps left

1. **Installation link** for judges: developer console → Distribution → sharing on, the privacy and security
   answers, production environment, Jira (BLOCKERS.md #5). Paste it into README.md ("Install"),
   submission/JUDGE-INSTALL.md and the Devpost form.
2. **Record the film** from [submission/DEMO-SCRIPT.md](submission/DEMO-SCRIPT.md) (beats, shots, "Before
   recording" checklist; crop out the sidebar's other projects, the DEV badge and the avatar). Upload it to YouTube
   with the description and disclosures in the script; put the link in README.md and the Devpost form.
3. **Devpost form:** paste [submission/DEVPOST.md](submission/DEVPOST.md); insert the PNGs from
   submission/diagrams/ where it says "[insert …]" and add the gallery images from submission/gallery/; category "Apps for Business Teams"; bonuses Best Agents and
   Best app with Atlassian MCP; add the teammate (Shiwani Mishra) and the team names in README.md "Team"; read the
   AI disclosure once and confirm it.
4. **Optional:** link PRRROOM as the PRR knowledge base (BLOCKERS.md #3).
5. **Token:** the developer API token expires around 2026-12-25; deploys and scripts stop after that.

Not done on purpose: no remote was created, nothing was pushed, published, submitted or uploaded (those are the
user's call).
