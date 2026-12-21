# DONE: Records Desk (records-requests)

Built, deployed, tested on the demo site, and the submission kit is drafted. What is left needs a person: see
"Human steps left" below. Deadline: **2026-12-22 20:00 UTC**; submit by 19:30 UTC at the latest.

## Definition of done, with proof

| Requirement | Status | Proof |
|---|---|---|
| A fresh install runs the golden journey | Done | Fresh setup on a new project (PRR2, 21 Dec, 03:20–04:10 UTC): enable → reading room → 25 pages → 13 samples → letter → reply → shared search → release with publish (STATUS.md log, D28). The measured journey after a reset of PRR: [submission/proof/golden-journey-2026-12-21.txt](submission/proof/golden-journey-2026-12-21.txt) |
| `forge lint` is clean | Done | "No issues found" ([tests-and-lint.txt](submission/proof/tests-and-lint.txt)); production 3.0.0 is eligible for Runs on Atlassian ([forge-production-deploy.txt](submission/proof/forge-production-deploy.txt)) |
| Bonus: Best Agents (Rovo agent) | Working, proven | The Records Desk agent answered from live requests in Rovo chat by calling the app's Get due work action ([rovo-agent-forge-logs.txt](submission/proof/rovo-agent-forge-logs.txt); D37) |
| Bonus: Best app with Atlassian MCP | Deployed; client proof needs an admin switch | The `rovo:mcp` module serves five read-only tools; they are the same functions as the Rovo actions above. An admin must turn the tools on before an MCP client can call them (BLOCKERS.md #2) |
| UI/UX pass | Done | Real-browser pass in the signed-in Safari (D34), dialogs (D30), Rovo panel width (D37) |
| Submission kit | Drafted | [README.md](README.md), [submission/DEVPOST.md](submission/DEVPOST.md), [submission/DEMO-SCRIPT.md](submission/DEMO-SCRIPT.md), [submission/JUDGE-INSTALL.md](submission/JUDGE-INSTALL.md), [submission/ARCHITECTURE.md](submission/ARCHITECTURE.md), [submission/diagrams/](submission/diagrams/) (Mermaid, PNG, SVG), [DEMO-NUMBERS.md](DEMO-NUMBERS.md) |

## Commands and results (21 Dec 2026, UTC)

| Command | Result |
|---|---|
| `cd app && npm test` | 68 of 68 pass |
| `scripts/forge.sh lint` | No issues found |
| `scripts/deploy.sh production --approve MAJOR_VERSION_RULE` (07:02) | Production 3.0.0 deployed; eligible for Runs on Atlassian |
| `scripts/deploy.sh development --approve MAJOR_VERSION_RULE`, then `forge install --upgrade` | Development 6.0.0 on the demo site, up to date (Jira, connected to Confluence) |
| `scripts/demo-reset.sh PRR` (07:00) | 13 sample requests prepared: 18 items (11 search, 4 shared, 1 clarify, 2 published) |
| `python3 scripts/measure/journey.py <dir>` (07:01) | Six-item letter ready 1.8 s after creation; one search task for two requesters; release to both and a published page with the file attached in 7.9 s; the 3:00 am request kept apart; the next request answered with the page in 2.5 s |
| `python3 scripts/measure/arrival.py <dir>` | A request created through the JSM REST API: ready 4.4 s after creation with nothing cached (06:53), 2.7 s with its split cached (07:02) |
| `scripts/forge.sh logs -e development -s 12h` | Forge LLM split median 1.3 s (82 calls), check median 1.0 s (47 calls) ([model-timings.txt](submission/proof/model-timings.txt)) |
| `scripts/demo-reset.sh PRR` (07:09, last) | The film's starting state: 13 prepared sample requests, no letter yet |

## The demo site now

- [demo site], project **PRR** (City Records Office), reading room **PRRROOM** (25 City
  of Chicago dataset pages). Reset for the film at 07:09 UTC on 21 Dec. The received dates are relative to the day of
  the reset, so **run `scripts/demo-reset.sh PRR` again on the day of recording** (about 3 minutes).
- PRR2 is a sandbox, turned off in Records Desk.

## Human steps left

1. **Clear the CAPTCHA** ("Let's confirm you are human") in the signed-in Safari window (BLOCKERS.md #1).
2. **Turn on the MCP tools** (2 minutes, BLOCKERS.md #2), connect a client, ask one question, and keep a
   screenshot or the `forge logs` lines as proof for the Best MCP bonus.
3. **Installation link** for judges: developer console → Distribution → sharing on, the privacy and security
   answers, production environment, Jira (BLOCKERS.md #5). Paste it into README.md ("Install"),
   submission/JUDGE-INSTALL.md and the Devpost form.
4. **Record the film** from [submission/DEMO-SCRIPT.md](submission/DEMO-SCRIPT.md) (beats, shots, "Before
   recording" checklist; crop out the sidebar's other projects, the DEV badge and the avatar). Upload it to YouTube
   with the description and disclosures in the script; put the link in README.md and the Devpost form.
5. **Devpost form:** paste [submission/DEVPOST.md](submission/DEVPOST.md); insert the PNGs from
   submission/diagrams/ where it says "[insert …]"; category "Apps for Business Teams"; bonuses Best Agents and
   Best app with Atlassian MCP; add the teammate (Shiwani Mishra) and the team names in README.md "Team"; read the
   AI disclosure once and confirm it.
6. **Optional:** link PRRROOM as the PRR knowledge base (BLOCKERS.md #3).
7. **Token:** the developer API token expires around 2026-12-25; deploys and scripts stop after that.

Not done on purpose: no remote was created, nothing was pushed, published, submitted or uploaded (those are the
user's call).
