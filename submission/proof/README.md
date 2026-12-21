# Proof

Plain-text evidence for the numbers in [DEMO-NUMBERS.md](../../DEMO-NUMBERS.md). No credentials or personal data:
request keys, timings, counts and Forge invocation ids only.

| File | What it shows |
|---|---|
| [golden-journey-2026-12-21.txt](golden-journey-2026-12-21.txt) | The golden journey on the demo site after a reset, driven by a script and read back through the REST API: the sample requests, the six-item letter, one search task for two requesters, release and publish, the 3:00 am request kept apart, the next request answered with the page, and a request created through the JSM API |
| [forge-logs-golden-journey-2026-12-21.txt](forge-logs-golden-journey-2026-12-21.txt) | The `forge logs` lines for that run, and the attachment error the run before it exposed (fixed in DECISIONS.md D41) |
| [model-timings.txt](model-timings.txt) | Every logged Forge LLM call over 12 hours, with the medians |
| [rovo-agent-forge-logs.txt](rovo-agent-forge-logs.txt) | The Records Desk Rovo agent calling the app's Get due work action from Rovo chat on the demo site |
| [tests-and-lint.txt](tests-and-lint.txt) | `npm test` (68 of 68) and `forge lint` (no issues) |
| [forge-production-deploy.txt](forge-production-deploy.txt) | Production 3.0.0 deployed and eligible for Runs on Atlassian |
