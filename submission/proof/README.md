# Proof

Plain-text evidence for the numbers in [DEMO-NUMBERS.md](../../DEMO-NUMBERS.md). No credentials or personal data:
request keys, timings, counts and Forge invocation ids only.

## Production (what judges install), 21 and 22 Dec 2026

| File | What it shows |
|---|---|
| **[rovo-shared-search-production-2026-12-22.txt](rovo-shared-search-production-2026-12-22.txt)** | **The Best Agents run:** the agent finds which requests one search can answer, keeps the 3:00 am one apart, waits for a yes and Rovo's review card, and creates one task. Transcript, log lines, and screenshots of the [plan](rovo-shared-search-plan.png), the [card](rovo-shared-search-confirm.png) and the [result](rovo-shared-search-started.png) |
| [production-walkthrough-2026-12-21.txt](production-walkthrough-2026-12-21.txt) | The judge steps walked by hand on the production install (3.2.0 to 3.7.0) in a signed-in browser. It covers one-click setup (13 requests prepared within 87 s), the six-item letter and the `ignoreSelf` bug found and fixed on the way (DECISIONS.md D50), Today, sending a reply, one search task for two requesters, release and publish (9.4 s), the 3:00 am request kept apart, a follow-up raised in the customer portal (prepared in 6.7 s), Rovo, MCP, the overdue fixes (D51), the Forge LLM call count for one judge run (23 calls, about $0.03) and every `forge logs` line |
| [rovo-agent-production-2026-12-21.txt](rovo-agent-production-2026-12-21.txt) | The Records Desk agent in Rovo chat on production: three questions, the action each called, the answers and the log lines. Screenshots: [rovo-production-find-published.png](rovo-production-find-published.png), [rovo-production-explain-deadline.png](rovo-production-explain-deadline.png) |
| [mcp-tools-production-2026-12-22.txt](mcp-tools-production-2026-12-22.txt) | The five MCP tools called again on production 3.18.0 |
| [mcp-tools-production-2026-12-21.txt](mcp-tools-production-2026-12-21.txt) | An MCP client listing and calling the five tools under their production names, the full answers, and the `forge logs` lines |
| [forge-production-deploy.txt](forge-production-deploy.txt) | Every production deploy (3.0.0 to 3.19.0), 3.19.0 eligible for Runs on Atlassian, and the install |
| [tests-and-lint.txt](tests-and-lint.txt) | `npm test` (77 of 77) and `forge lint` (no issues) |

## Development install, earlier the same day

These were made on the development install with its test harness, before production was installed on the demo site.
The flows are the same. Two things differ from production: the model check judged some of the six-item letter's
items differently there, so its counts differ, and the stage labels ("Partial answer ready" and so on, D44) came later.

| File | What it shows |
|---|---|
| [golden-journey-2026-12-21.txt](golden-journey-2026-12-21.txt) | The golden journey after a reset, driven by a script and read back through the REST API: the sample requests, the six-item letter, one search task for two requesters, release and publish, the 3:00 am request kept apart, the next request answered with the page, and a request created through the JSM API |
| [forge-logs-golden-journey-2026-12-21.txt](forge-logs-golden-journey-2026-12-21.txt) | The `forge logs` lines for that run, and the attachment error the run before it exposed (fixed in DECISIONS.md D41) |
| [golden-journey-rerun-2026-12-21.txt](golden-journey-rerun-2026-12-21.txt) | The same journey run again at 07:41 UTC after DECISIONS.md D43, with the published page read back: its "Files" line links the attached file (storage and rendered view), and the `forge logs` release lines |
| [model-timings.txt](model-timings.txt) | Every logged Forge LLM call over 12 hours, with the medians |
| [mcp-tools-2026-12-21.txt](mcp-tools-2026-12-21.txt) | The five MCP tools on the development install (names end in `_development`), and the platform issue before the first Rovo chat |
| [rovo-agent-forge-logs.txt](rovo-agent-forge-logs.txt) | The Records Desk Rovo agent calling Get due work from Rovo chat on the development install |
