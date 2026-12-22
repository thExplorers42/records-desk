# DEMO-NUMBERS: every number we show, and where it comes from

Every number in the README, the Devpost text and the film is either measured on the demo site (sections 1–5, each
with its proof file) or cited from a source (section 6, details in [DATA.md](DATA.md)). Nothing is estimated. The
README, the Devpost text and the film quote the production numbers (sections 1–3): production is what judges install.

## 1. Production, walked by hand (21 Dec 2026, 11:34–12:55 UTC)

How it was run: the production install (3.2.0 to 3.7.0) on the demo site, project PRR, Illinois FOIA rule. Every
step was a click in a signed-in browser, read back with REST and `forge logs -e production`. There is no harness in
production. Proof: [submission/proof/production-walkthrough-2026-12-21.txt](submission/proof/production-walkthrough-2026-12-21.txt)
(§ below = its steps).

| What | Measured | § |
|---|---|---|
| One-click setup | Ready in 26 s; 13 requests created in 17 s; each prepared 9.6 to 64.7 s after it was created, in arrival order; all 13 prepared **87 s** after the click | 1 |
| The six-item letter, nothing cached | Prepared **8.9 s** after it was created (model split 3.5 s, check 1.3 s): 6 items, 1 already published, 1 partly published, 4 need a search. Due Tue 29 Dec 2026, Christmas Day skipped, 5 ILCS 140/3(d) | 2 |
| The same letter sent again, from the cache | Prepared 6.4 s after the click, with no model calls | 12 |
| The Today page at 11:53 | 14 due within 5 business days, 1 overdue, 0 to answer or extend today, 2 answers ready to send, 2 shared searches, 0 waiting for requesters | 3 |
| Two requesters, the same footage | 1 search task for both, due 22 Dec, the earlier of their two legal dates | 5 |
| Release and publish | **2 requesters** each got their own reply with the file; the reading-room page was published with the file attached; **9.4 s** from the click to the log line | 7 |
| The 3:00 am request for the same intersection | Stays a separate search: "Different times: 4:00–4:30 am / 3:00–3:30 am" | 5, 8 |
| The next request, raised in the customer portal | Prepared **6.7 s** after it was created (split 1.3 s, check 0.8 s): Already published, matched to the page from the release | 9 |
| Prepare again | Prepared again 2.3 s after the click | 12 |
| Model call times | Split: median 1.3 s, 1.0 to 3.5 s (15 calls). Check: median 1.1 s, 0.75 to 1.7 s (8 calls) | log lines |

**Forge LLM cost of one judge run** (counted from the log lines; the six-item letter, setup and one portal request):
23 calls (15 splits, 8 checks), 34,939 input and 5,502 output tokens, **$0.031** at Claude Haiku 5.5 prices ($0.50 and
$2.50 per million tokens). An app not sold on Marketplace may spend $1.00 an hour across all its installations, so
about 32 judge runs an hour fit. Rovo and MCP make no model calls. Results are cached per installation for 30 days.

## 2. The Rovo agent on production

**One shared search (22 Dec 2026, 01:00 UTC, 3.18.0):** two plans found, the 3:00 am request kept apart, one yes, Rovo's review card,
one task for two requests. 01:00:18 first lookup, 01:00:45 card on screen, 01:00:53 `start-search` ok (3.7 s). Proof:
[rovo-shared-search-production-2026-12-22.txt](submission/proof/rovo-shared-search-production-2026-12-22.txt).

### Earlier questions (21 Dec 2026, 12:21–12:25 UTC)

Proof, with the answers, two screenshots and the log lines:
[submission/proof/rovo-agent-production-2026-12-21.txt](submission/proof/rovo-agent-production-2026-12-21.txt).

| Question | Action (time in the app) | Answer |
|---|---|---|
| "What's due this week, and what must go out today?" (the Today page's button) | Get due work (1.2 s) | "There are 12 requests due within the next 5 business days. One request is currently overdue and must be addressed immediately." The overdue request first, then the week |
| "Is speed camera violation data already published?" | Find published records (0.8 s) | Yes: Speed Camera Violations, with why; two related datasets |
| "Why is PRR-160 due on that date?" | Explain deadline (0.4 s) | Received Mon 21 Dec 2026; 5 business days → Tue 29 Dec 2026, skipping Christmas Day; 5 ILCS 140/3(d) |

## 3. The MCP tools on production (21 Dec 2026, 12:26 and 12:55 UTC)

An MCP client (OAuth, Streamable HTTP) listed the five tools under their production names and called each one. Proof:
[submission/proof/mcp-tools-production-2026-12-21.txt](submission/proof/mcp-tools-production-2026-12-21.txt).

| Tool | Answer |
|---|---|
| get-due-work (PRR), on 3.7.0 at 12:55 | "13 requests are due within 5 business days. 1 is overdue. 3 can be answered in full now with published records. 8 have only a partial answer or an acknowledgement ready: their searches still have to be done by the due date. 1 has a question for the requester ready. 2 answered requests are not counted…" |
| find-published ("speed camera violations by camera and day") | "1 published source may answer this.": Speed Camera Violations |
| explain-deadline (the six-item letter) | Due Tue 29 Dec 2026; 2 steps, with 5 ILCS 140/3(d) |
| find-similar-requests (the 4:00 am footage request) | The portal request asks for the same records; the 3:00 am request is related, with "Different times" |
| get-request-brief (the six-item letter, after its reply was sent) | Searching; item 1 Done, item 2 Partly published, items 3 to 6 Search |

Each call took 0.3 to 1.3 s in the app (`forge logs`).

## 4. Earlier the same day, on the development install

These runs used the development install and its harness, before production was installed on the demo site. They are
kept as the record; the numbers above replace them. The model check judged some of the letter's items differently
there (3 partly published), and the stage labels came later (DECISIONS.md D44).

### 4.1 The golden journey, by script (07:01 UTC)

How it was run: `scripts/demo-reset.sh PRR`, then `python3 scripts/measure/journey.py <dir>` (drives the journey
through the development harness and reads the results back through the REST API) and
`python3 scripts/measure/arrival.py <dir>` (one request created through the JSM REST API). Development environment (the production code plus the harness),
project PRR, Illinois FOIA rule. Transcript:
[submission/proof/golden-journey-2026-12-21.txt](submission/proof/golden-journey-2026-12-21.txt) (§ below = its
sections). Logs: [submission/proof/forge-logs-golden-journey-2026-12-21.txt](submission/proof/forge-logs-golden-journey-2026-12-21.txt).

| What | Measured | § |
|---|---|---|
| The 13 sample requests after the reset | 18 items: 11 need a search, 4 share records (2 pairs), 1 needs clarifying, 2 already published | 1 |
| The Today page after the reset | 13 open, 13 due within 5 business days (1 of them overdue), 13 with a reply ready to send, 2 shared searches | 1 |
| The six-item letter is ready | **1.8 s** after it was created (its model answers were cached from earlier runs) | 2 |
| The six-item letter's model split, without the cache | 2.5 s and 2.8 s, 6 items each time | 9 |
| What the letter becomes | 6 items: 1 already published, 3 partly published (each names what is missing), 2 need a search. Due Tue 29 Dec 2026: 5 business days, Christmas Day skipped, 5 ILCS 140/3(d) | 2 |
| Two requesters, the same footage | 1 search task for both, created in 2.7 s, titled "Search: Red light camera video footage, Fullerton & Narragansett, 16 Sep 2019, 4:00–4:30 am", due on the earlier request's date | 3 |
| Release and publish | **2 requesters** each got their own reply with the file; the reading-room page was published with the file attached; the task moved to Done. 7.9 s | 4 |
| The 3:00 am request for the same intersection | Stays a separate search: "Different times: 3:00–3:30 am / 4:00–4:30 am" | 5 |
| The next request for the released footage | Ready **2.5 s** after it was created, answered with the page: "Same intersection: Fullerton & Narragansett; Same date: 16 Sep 2019; Same time: 4:00–4:30 am" | 6 |
| A request created through the JSM REST API as a person (the trigger path, not the harness) | Ready **4.4 s** after it was created with nothing cached (06:53 UTC; model split 1.3 s); 2.7 s when its split was cached (07:02 UTC) | 8 |

Earlier runs the same morning gave the same results (letter ready in 1.8 s and 3.8 s; the follow-up in 2.4 s).
The run before D41 published the page without the file attached; the logs show the error, and the fix. A second run
at 07:41 UTC, after D43, gave the letter in 1.9 s, the search task in 2.8 s, release and publish in 6.9 s and the
next request in 2.3 s, and the page's "Files" line links the attached file
([golden-journey-rerun-2026-12-21.txt](submission/proof/golden-journey-rerun-2026-12-21.txt)).

### 4.2 Model call times (Forge LLM, Claude Haiku)

From 12 hours of `forge logs` (01:07–07:03 UTC on 21 Dec 2026). Only uncached calls are logged.
Proof: [submission/proof/model-timings.txt](submission/proof/model-timings.txt).

| Call | Calls | Median | Slowest |
|---|---|---|---|
| Split a request into items (all) | 82 | 1.3 s | 3.6 s |
| Split a one-item request | 63 | 1.3 s | |
| Split a six-item request | 9 | 2.9 s | |
| Check whether a published source answers an item | 47 | 1.0 s | 4.1 s |

### 4.3 The Rovo agent

Asked "What's due this week, and what can I send today?" (the Today page's **Ask Rovo** button), the
One Search agent called the app's Get due work action and answered: "There
are 13 requests due within the next 5 business days, and all of them have a reply ready to review and send." The
action ran 3 times in 0.8–1.2 s. Proof: [submission/proof/rovo-agent-forge-logs.txt](submission/proof/rovo-agent-forge-logs.txt).

### 4.4 The MCP tools (07:28 UTC)

An MCP client (OAuth, Streamable HTTP) listed the five tools and called each one. Proof, with the full answers and the
`forge logs` lines: [submission/proof/mcp-tools-2026-12-21.txt](submission/proof/mcp-tools-2026-12-21.txt).

| Tool | Answer |
|---|---|
| get-due-work (PRR) | "14 requests due within 5 business days; 14 have a reply ready to review and send." (13 sample requests and the six-item letter) |
| find-published ("speed camera violations by camera and day") | "1 published source may answer this.": Speed Camera Violations |
| explain-deadline (the six-item letter) | Due Tue 29 Dec 2026; 2 steps, with 5 ILCS 140/3(d) |
| find-similar-requests (the 3:00 am footage request) | No request for the same records; the two 4:00 am requests are related, with "Different times: 3:00–3:30 am / 4:00–4:30 am" |
| get-request-brief (the six-item letter) | 6 items: 1 Published, 5 Search |

Each call took 0.3–1.2 s in the app (`forge logs`).

## 5. Build checks

| Check | Result | Proof |
|---|---|---|
| Unit tests (`cd app && npm test`) | 76 of 76 pass | [tests-and-lint.txt](submission/proof/tests-and-lint.txt) |
| `forge lint` | No issues found | same |
| Production 3.19.0, `forge eligibility` | Eligible for Runs on Atlassian | [forge-production-deploy.txt](submission/proof/forge-production-deploy.txt) |

## 6. Cited numbers

| Number | Source |
|---|---|
| 1,707,197 federal FOIA requests in FY2025, a record (+13.7%); backlog 339,671 | DOJ Office of Information Policy, FY2025 summary (DATA.md §5) |
| Washington State, 2025: 465,228 requests, 1,644,855 staff hours, about $129M | JLARC 2025 (DATA.md §5) |
| At least 29% of requests to the US Department of Education AI-assisted; twice as long; 83% asking for long lists | MIT Technology Review, 25 Nov 2026 (DATA.md §5) |
| City of Chicago logs: 363,559 requests; 11.4% have a near-copy within 30 days; in 46% of near-copy pairs a number differs | Our analysis of the City's logs (DATA.md §1) |
| 74.2% of 473,433 logged due dates are "5 business days" under the Illinois calendar; 200 real date pairs in the tests | Our analysis (DATA.md §1) |
| "As soon as I get one or two off my desk, I get two or three more." (Milan, Michigan, city clerk) | Michigan Advance, 21 Feb 2026 (submission/DEMO-SCRIPT.md) |
