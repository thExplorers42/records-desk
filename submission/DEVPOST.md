# Devpost submission text: One Search

Paste these fields into the Devpost form. The items marked *(human)* are filled in at submission time.

> This is the long version. The paste-ready, trimmed story, pitch options, bonus write-ups, images and checklist are
> in [SUBMIT-PACK.md](SUBMIT-PACK.md); use that one for the form.

Devpost does not render Mermaid. Where a diagram appears below, insert the matching PNG from `submission/diagrams/`
(`user-flow.png`, `architecture.png`, `item-states.png`) with the editor's image button. Add the first two to the
image gallery as well, followed by the five screenshots in `submission/gallery/` (in order; captions in its
README.md).

- **Project name:** One Search
- **Tagline:** Every public-records request prepared the moment it arrives, in the Jira Service Management you
  already run. You check it and send it.
- **Category:** Apps for Business Teams (public-records offices of cities, counties and universities)
- **Bonus prize:** Best Agents (the form takes one)
- **Video:** *(human: YouTube link)*
- **Install link:** [Install One Search (production)](https://developer.atlassian.com/console/install/d6488451-8ff1-424f-8813-72b963453509?signature=AYABeAu%2BZRV9BBMeqLsNQjVi6KYAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBnE6NFW3OKv%2FMjcMs9lP0EAAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDOCPavY1rxt3KqbShwIBEIA7YfOFpCfr3jC3AAWsk3vcGISRJppzjFqibp4IeMiS4nNa7YECYrzTCQSFK2P0RGC%2BtpdrewCCNOEeXM4AB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgHLwl2ASsMgrSy%2FBGywKDxjAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMg25rwSUzSn34ZLHKAgEQgDtI%2BWdJDv5brei4ci8zApQ6ThRD0dMHsbvLsdAy1LAVjhDDCYpbWYDcVV9F5mRX5Zzhd2aLRPxTg9pRwQAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAeEansp1eS%2F70EHTZyoCQjgAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAy1ab07XG4lPLEg2zUCARCAOx7bE4wpEmdMbKxLEPnSPm4emhbCz9URHFcjYgemxVSiZNbVrug%2BxAD1mZ5sAdxLTFlB42DLyePqBKEwAgAAAAAMAAAQAAAAAAAAAAAAAAAAAOACJNtR1X0uD5YkIWewpTX%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADIaOqDIfBcKgMj%2FEv7HER2POEYO7BHD9odEzdl6en2x9k%2B%2FclbUgvqtKkX7ltfHQ8UYVBOaPDblxDiHkR1PVIQIkC4%3D&product=jira&product=confluence)
- **Repository:** *(human: link, if published)*

---

## Inspiration

"As soon as I get one or two off my desk, I get two or three more." A city clerk in Milan, Michigan said that in
February ([Michigan Advance](https://michiganadvance.com/2026/02/21/process-of-foia-the-unseen-work-of-providing-government-transparency/)).
Public-records requests are rising, and more of them are written with AI: at least 29% of requests to the US
Department of Education were AI-assisted, twice as long as others, and 83% asked for long lists of records
([MIT Technology Review, 25 Nov 2026](https://technologyreview.com/2026/11/25/1149702/ai-is-straining-americas-open-records-systems)).
US federal agencies received a record 1,707,197 FOIA requests in FY2025 ([DOJ OIP](https://www.justice.gov/oip/media/1450791/dl)),
and Washington State agencies spent 1,644,855 staff hours on 465,228 requests in 2025 ([JLARC](https://leg.wa.gov/jlarc/reports/PublicRecordsData/printExec26.pdf)).

Every request carries a legal deadline, and the person answering it is often doing this alongside other work. Before
anyone can look for a single record, they have to log the request, work out the deadline, read a long letter to find
what it actually asks for, check whether any of it is already online, and notice that it looks like one from
yesterday. We wanted those steps done before the officer opens the request.

We read the City of Chicago's own request logs (363,559 requests) to see what that work looks like. 11.4% of requests
have a near-copy within 30 days, often from a different person. But in 46% of those near-copy pairs a number differs
(an address, a date, a ticket), so they ask for different records. A tool that closes "duplicates" would be wrong
half the time, and it would also break the law: every requester is owed their own answer by their own deadline.

**The insight: the request isn't the unit of work. The ask is.**

Records systems already flag duplicates and point to published records. One Search works at the level of each item
in a request: it pools the search across requesters while each keeps their own reply and legal clock, and it says
which part of a published dataset does not cover the ask.

It is for offices whose IT already runs Jira Service Management, as some counties and universities do: a county
of 18 departments moved its service desk to JSM ([partner case study](https://buzzclan.com/atlassian/case-study/county-government-jira-service-management-migration/)),
and Syracuse and Brown run their help portals on it ([Syracuse](https://support.atlassian.syr.edu/servicedesk/customer/portal/387),
[Brown](https://www.help.brown.edu/servicedesk/customer/portal/322/article/4446781783)). Today that is IT support,
not records work; One Search brings the records work into the JSM they already pay for.

## What it does

[insert user-flow.png]

When a request arrives by email or the portal, One Search prepares it in seconds:

- **The legal due date** goes into Jira's Due date field, with each step and its citation: "5 business days after
  receipt → Tue 29 Dec 2026. Skips Fri 25 Dec 2026 (Christmas Day). (5 ILCS 140/3(d))". Ten jurisdictions are
  built in as data, including what a clarification does to the clock (nothing, pause or restart).
- **The items.** A long letter is split into the items it asks for, each quoted from the letter.
- **Already published?** Each item is checked against the office's reading room in Confluence. One Search says why
  it matches, or what part is missing: "Part of this is already published: Red Light Camera Violations. It covers
  July 1, 2014 to the present, so earlier records are not in it."
- **Asked before?** Items are matched with other requesters' open requests, with the reason: "Same intersection:
  Fullerton & Narragansett · Same date: 16 Sep 2019 · Same time: 4:00–4:30 am". A different address, date or time
  window blocks the match: "Different times: 3:00–3:30 am / 4:00–4:30 am".
- **A reply** is drafted per request: links for published items, a specific question for an item too broad to
  search, and what happens next. The officer reviews it and clicks **Send reply**.

Then the work moves at the officer's pace:

- **One search for everyone who asked.** **Create search task** makes one task for every request waiting for the same
  records, due on the earliest of their legal dates.
- **Release to each, publish for all.** **Release** gives each waiting requester their own reply with the files, and
  can publish the records as a reading-room page. The next request for them is answered with a link.
- **Today**, under Queues: what is due soon, what can be sent, who we are waiting for, shared searches, look-alike
  requests, and what was answered.
- **Ask in Rovo:** "Which requests can one search answer?" The agent finds the overlaps, and starts one task after your yes.

Nothing reaches a requester without a person's click. One Search gives no legal advice, never labels a request as
"AI-written", and never treats a look-alike request as a reason to refuse.

[insert item-states.png]

**Measured on production**, the version judges install. We walked the judge steps by hand in a browser on the demo
site on 21 Dec 2026. Times, answers and `forge logs` lines are in the repository's submission/proof folder.

- One-click setup loaded 13 real requests from the City's logs. Each was prepared 10 to 65 s after it arrived, in
  arrival order; all 13 were ready 87 s after the click.
- The six-item letter was ready 8.9 s after it arrived, with nothing cached: 1 item already published, 1 partly
  published with the gap named, 4 to search. Due Tue 29 Dec 2026, Christmas Day skipped.
- Two requesters asked for the same footage: one search task. One release gave each their own reply with the file
  and published the reading-room page with the file attached, in 9.4 s.
- The 3:00 am request for the same corner stayed separate. The next request for the 4:00 am footage, raised in the
  customer portal, was answered with the page 6.7 s after it arrived.
- One judge run makes 23 Forge LLM calls, about $0.03 (split median 1.3 s, check median 1.1 s). Rovo and MCP make
  none. 76 of 76 unit tests pass; `forge lint` is clean; production 3.18.0 is eligible for Runs on Atlassian.

## How we built it (technology requirement)

[insert architecture.png]

One Search is one Forge app (Node.js 24 runtime) on Jira Service Management, Jira and Confluence, with Rovo.
It stores nothing outside Atlassian and makes no outside calls; the production version is eligible for Runs on
Atlassian.

- **Prepare on arrival.** A Forge `trigger` (issue created, updated and commented) puts each request on an async
  events queue; a `consumer` worker prepares it. Preparation is idempotent (a content hash), and the panel also
  prepares a request when it is opened, in case an event arrives late.
- **Deadline engine.** Jurisdictions, holiday calendars, extensions and clarification effects are data with a
  citation for every rule. Under the Illinois calendar it reproduces the City of Chicago's own logged due date for
  74.2% of 473,433 logged requests, and 200 real date pairs are a regression test.
- **Forge LLM (Claude Haiku, temperature 0)** splits a letter into items. A split is kept only if every item quotes
  the letter; otherwise a rule-based splitter runs, so the app works with AI off. Forge LLM also reads each published
  match and can only make it more careful ("answers", "partly", "no"), and reads a requester's answer to a
  clarification question into the item.
- **Matching** is explainable: TF-IDF over words and phrases, gated by anchors (places, dates, times, reference
  numbers). It was built around the 46% finding above: wording decides only when the anchors agree.
- **Jira and JSM:** Due date, public replies and internal notes, a "Shares records" issue link type, search tasks,
  "Waiting for customer", and an issue property indexed for JQL (`recordsStage`, `recordsOutcome`, `recordsDue`,
  `recordsItems`, `recordsSharesWith`), so ordinary filters and queues can use the app's work.
- **Confluence:** the reading room, one page per published dataset or released set of records.
- **UI Kit:** the request panel (`jira:issueContext`), the Today page (`jiraServiceManagement:queuePage`) and the
  settings page (`jira:projectSettingsPage`) with one-click setup and sample data.
- **Rovo:** an agent, two skills and eight actions; five read-only actions are also MCP tools (`rovo:mcp`).
- **Forge KVS:** settings and caches.
- **Tests:** 76 unit tests (`npm test`), `forge lint` clean, and the judge steps walked by hand on the production
  install (`submission/proof/`).

## Bonus: Best Agents

Two people ask for the same camera footage in different words. The records officer clicks **Ask One Search** on the Today page, and
the agent in Rovo is asked: "Which requests can one search answer?"

1. **It finds the overlaps.** The agent reads the office's due requests and answers with two plans: one search for the ticket
   payment records (two requests), one for the red light footage (two requests), each with its due date.
2. **It keeps a look-alike apart.** "PRR-180 is related but asks for a different time (3:00–3:30 am), so it requires a separate
   search."
3. **It waits for a person.** The officer types "Yes, start the red light video search." Rovo shows a review card naming the two
   requests and the records. Nothing exists until **Confirm selected**.
4. **One task.** "The search task PRR-193 has been started and now covers both PRR-181 and PRR-184", due on the earlier of the two
   legal dates.

![The One Search agent in Rovo: two plans, the review card, and the one task it created](devpost/gallery-5-today-and-rovo.png)

That is a real run on production (22 Dec 2026, 01:00 UTC; 35 s from the agent's first lookup to the task). The transcript, screenshots and
`forge logs` lines are in [rovo-shared-search-production-2026-12-22.txt](proof/rovo-shared-search-production-2026-12-22.txt).

**What is built:** the agent (`rovo:agent`), two skills (`rovo:skill`: [shared-search](../app/skills/shared-search/SKILL.md) and
[records-triage](../app/skills/records-triage/SKILL.md)) and eight actions that other Rovo agents can use too. Seven of them read or
prepare; only `start-search` creates something.

**Guard rails:** `start-search` accepts only a plan this person was shown in the last 30 minutes, word for word, and only once. It
refuses if the requests changed since. The agent never sends anything to a requester: replies and releases are a person's click.

| Action | What it does |
|---|---|
| Plan a shared search | The records, the requests one search would answer, and when the task would be due. Creates nothing |
| Start one shared search | Creates that one task, after Rovo's review card |
| Get due work | Requests due in the next days, and what must be answered or extended today |
| Find similar requests | Open requests that want the same records, and why (place, date, time, wording) |
| Find published records | Whether records are already in the reading room, with the link and why |
| Explain deadline | How a due date was counted, step by step, with citations |
| Get request brief | One request's items, outcomes, linked requests and reply status |
| Prepare request again | Recomputes a request's due date, items and matches |

An earlier run (21 Dec 2026) checked Get due work, Find published records and Explain deadline the same way:
`submission/proof/rovo-agent-production-2026-12-21.txt`.

## Also: the same tools over Atlassian MCP

The same five read-only tools are exposed to MCP clients through `rovo:mcp`: `get-due-work`, `find-published`,
`find-similar-requests`, `explain-deadline` and `get-request-brief`. A records officer can ask Claude, ChatGPT or
Cursor "What records requests are due this week?" or "Is the speed camera data already published?", and the answer
comes from the office's own Jira Service Management and Confluence, with the same reasons the panel shows.

**Checked on production (21 Dec 2026).** An MCP client (the MCP TypeScript SDK over Streamable HTTP, signed in with
OAuth) listed the five tools under their production names and called each one:
- `get-due-work` (12:55 UTC): "13 requests are due within 5 business days. 1 is overdue. 3 can be answered in full
  now with published records. 8 have only a partial answer or an acknowledgement ready: their searches still have to
  be done by the due date. 1 has a question for the requester ready."
- `explain-deadline`: the six-item letter's due date, "5 business days after receipt → Tue 29 Dec 2026. Skips Fri 25
  Dec 2026 (Christmas Day). [5 ILCS 140/3(d)]".
- `find-similar-requests`: found the portal follow-up as the same records ("Same intersection", "Same date", "Same
  time: 4:00–4:30 am") and kept the 3:00 am request apart: "Different times: 4:00–4:30 am / 3:00–3:30 am".

The full answers and the matching `forge logs` lines are in `submission/proof/mcp-tools-production-2026-12-21.txt`.

**Judges:** the MCP tools are off by default on each site. An admin enables them in admin.atlassian.com under
Apps › Sites › your site › Connected apps › One Search › View app details › Expose tools to MCP-compatible apps ›
Enable tools › Enable. The endpoint is `https://mcp.atlassian.com/forge/d6488451-8ff1-424f-8813-72b963453509`. A tool may
answer "One Search cannot read Jira as you yet". If it does, ask the One Search agent one question in Rovo chat,
then try again. This is a platform issue we hit too: tools that read Jira as the person fail over MCP until the app
has been used once in Rovo chat.

## Challenges we ran into

- **Look-alike is not the same.** In the City's log, four requests for red-light video at one intersection on one
  night arrived within a week: two for 4:00–4:30 am (one with the street names reversed) and two for 3:00–3:30 am.
  Wording alone merges all four. We made places, dates and time windows decide first, and show them as the reason.
- **Partly published is the common case.** A dataset that "covers July 1, 2014 to the present" does not answer a
  request from 2012, and a violations dataset does not answer a question about fines paid. Coverage periods are read
  from each dataset's description, and Forge LLM can only make a match more careful.
- **Items that refer back.** "6. The same data requested above, except for speed camera tickets" must stay one item
  about speed cameras, not be split into copies of the red-light items.
- **Weekends and holidays in both directions.** A Thursday due date seen on Sunday is one business day overdue, not
  two; Christmas Day is skipped going forward.

## Accomplishments that we're proud of

- The deadline engine agrees with the City of Chicago's own logged due dates for 74.2% of 473,433 requests, and the
  rest are mostly extensions and the 21-day commercial rule.
- Every request text in the demo is a real request from the City's logs, and every dataset in the reading room is
  the City's own.
- One letter becomes six items with sources in seconds, and the officer still decides everything.

## What we learned

- Records offices do not need another portal; they need the reading done before they start. Putting the work in
  the JSM and Confluence they already own made the product small.
- Explaining a match ("Same time: 4:00–4:30 am") matters as much as making it: it is what lets a person trust it.

## What's next

- Link the reading room as the JSM knowledge base by default, so the portal suggests published records before a
  requester files (today a project admin links it by hand).
- More jurisdictions, and a review of each rule by a practising records officer.
- Redaction and fees stay out of scope on purpose; exemption decisions stay with people.

## Built with

Atlassian Forge, Jira Service Management, Jira, Confluence, Rovo (agent, skill, actions), Atlassian MCP (`rovo:mcp`),
Forge LLM (Claude Haiku), Forge KVS, UI Kit, Node.js, React, Mermaid. Data: City of Chicago FOIA Request Logs and
Chicago Data Portal.

## Try it

1. Install with the link on a site that has Jira Service Management, Confluence and Rovo (a Forge demo site has Rovo:
   `forge site provision`).
2. In a service project: Space settings → One Search → **Set up with example data**, then **Send a
   test request**.
3. Open the new request and read the One Search panel; then Queues → One Search.

Full steps, with what you should see at each one: `submission/JUDGE-INSTALL.md`.

**Data:** request texts from the City of Chicago FOIA Request Logs and dataset descriptions from the Chicago Data
Portal (data.cityofchicago.org), under the City's Data Portal Terms of Use; requester names removed. One Search is
not affiliated with or endorsed by the City of Chicago. Requester labels, summaries and received dates in the sample
are ours. In the film, the last request is written for the demo and the released file is a stand-in.

## AI assistance

We built One Search with an AI coding agent (Claude Code), directed and reviewed by the
entrant: research, code, tests, documents and diagrams. The app uses Forge LLM (Claude Haiku) at run time, as
described above. Libraries: the Forge SDKs and React; diagrams are written in Mermaid and exported with mermaid-cli.
No pre-existing project code was used. The commit history shows the build.
