# DEMO-NUMBERS: every number we show, and where it comes from

Every number in the README, the Devpost text and the film is either measured on the demo site (sections 1–5, with
the proof file) or cited from a source (section 6, details in [DATA.md](DATA.md)). Nothing is estimated.

## 1. The golden journey, measured on the demo site (21 Dec 2026, 07:01 UTC)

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

## 2. Model call times on the demo site (Forge LLM, Claude Haiku)

From 12 hours of `forge logs` (01:07–07:03 UTC on 21 Dec 2026). Only uncached calls are logged.
Proof: [submission/proof/model-timings.txt](submission/proof/model-timings.txt).

| Call | Calls | Median | Slowest |
|---|---|---|---|
| Split a request into items (all) | 82 | 1.3 s | 3.6 s |
| Split a one-item request | 63 | 1.3 s | |
| Split a six-item request | 9 | 2.9 s | |
| Check whether a published source answers an item | 47 | 1.0 s | 4.1 s |

## 3. The Rovo agent, live on the demo site (21 Dec 2026)

Asked "What's due this week, and what can I send today?" (the Today page's **Ask Records Desk in Rovo** button), the
Records Desk agent called the app's Get due work action and answered: "There
are 13 requests due within the next 5 business days, and all of them have a reply ready to review and send." The
action ran 3 times in 0.8–1.2 s. Proof: [submission/proof/rovo-agent-forge-logs.txt](submission/proof/rovo-agent-forge-logs.txt).

## 4. The MCP tools, called from an MCP client on the demo site (21 Dec 2026, 07:28 UTC)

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
| Unit tests (`cd app && npm test`) | 68 of 68 pass | [tests-and-lint.txt](submission/proof/tests-and-lint.txt) |
| `forge lint` | No issues found | same |
| Production 3.1.0, `forge eligibility` | Eligible for Runs on Atlassian | [forge-production-deploy.txt](submission/proof/forge-production-deploy.txt) |

## 6. Cited numbers

| Number | Source |
|---|---|
| 1,707,197 federal FOIA requests in FY2025, a record (+13.7%); backlog 339,671 | DOJ Office of Information Policy, FY2025 summary (DATA.md §5) |
| Washington State, 2025: 465,228 requests, 1,644,855 staff hours, about $129M | JLARC 2025 (DATA.md §5) |
| At least 29% of requests to the US Department of Education AI-assisted; twice as long; 83% asking for long lists | MIT Technology Review, 25 Nov 2026 (DATA.md §5) |
| City of Chicago logs: 363,559 requests; 11.4% have a near-copy within 30 days; in 46% of near-copy pairs a number differs | Our analysis of the City's logs (DATA.md §1) |
| 74.2% of 473,433 logged due dates are "5 business days" under the Illinois calendar; 200 real date pairs in the tests | Our analysis (DATA.md §1) |
| "As soon as I get one or two off my desk, I get two or three more." (Milan, Michigan, city clerk) | Michigan Advance, 21 Feb 2026 (submission/DEMO-SCRIPT.md) |
