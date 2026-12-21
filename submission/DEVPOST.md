# Devpost submission text: Records Desk

Paste these fields into the Devpost form. The items marked *(human)* are filled in at submission time.

Devpost does not render Mermaid. Where a diagram appears below, insert the matching PNG from `submission/diagrams/`
(`user-flow.png`, `architecture.png`, `item-states.png`) with the editor's image button. Add the first two to the
image gallery as well, followed by the five screenshots in `submission/gallery/` (in order; captions in its
README.md).

- **Project name:** Records Desk
- **Tagline:** Every public-records request prepared the moment it arrives, in the Jira Service Management you
  already run. You check it and send it.
- **Category:** Apps for Business Teams (public-records offices of cities, counties and universities)
- **Bonus prizes:** Best Agents; Best app with Atlassian MCP
- **Video:** *(human: YouTube link)*
- **Install link:** *(human: the distribution link)*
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

## What it does

[insert user-flow.png]

When a request arrives by email or the portal, Records Desk prepares it in seconds:

- **The legal due date** goes into Jira's Due date field, with each step and its citation: "5 business days after
  receipt → Tue 29 Dec 2026. Skips Fri 25 Dec 2026 (Christmas Day). (5 ILCS 140/3(d))". Ten jurisdictions are
  built in as data, including what a clarification does to the clock (nothing, pause or restart).
- **The items.** A long letter is split into the items it asks for, each quoted from the letter.
- **Already published?** Each item is checked against the office's reading room in Confluence. Records Desk says why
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
- **Ask in Rovo:** "What's due this week, and what can I send today?"

Nothing reaches a requester without a person's click. Records Desk gives no legal advice, never labels a request as
"AI-written", and never treats a look-alike request as a reason to refuse.

[insert item-states.png]

**Measured on the demo site** (a scripted run of the journey on 21 Dec 2026; transcript and `forge logs` in the
repository's submission/proof folder):

- A request created through the service desk API was ready 4.4 s after it was created, with nothing cached.
- The six-item letter was ready in 1.8 s (its model answers were cached; the model's split alone takes 2.5–2.8 s
  uncached): 1 item already published, 3 partly published with the gap named, 2 to search. Due Tue 29 Dec 2026,
  Christmas Day skipped.
- Two requesters asked for the same footage: one search task. One release: each got their own reply with the file,
  and the reading-room page was published with the file attached, in 7.9 s.
- The 3:00 am request for the same corner stayed separate. The next request for the 4:00 am footage was answered with
  the page, 2.5 s after it arrived.
- Forge LLM over 12 hours of logs: split median 1.3 s (82 calls), check median 1.0 s (47 calls). 68 of 68 unit tests
  pass; `forge lint` is clean; the production version is eligible for Runs on Atlassian.

## How we built it (technology requirement)

[insert architecture.png]

Records Desk is one Forge app (Node.js 24 runtime) on Jira Service Management, Jira and Confluence, with Rovo.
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
- **Rovo:** an agent, a skill and six actions; five read-only actions are also MCP tools (`rovo:mcp`).
- **Forge KVS:** settings and caches.
- **Tests:** 68 unit tests (`npm test`), `forge lint` clean, and the golden journey run on the demo site by script
  (`submission/proof/`).

## Bonus: Best Agents

The **Records Desk** agent (`rovo:agent`) works for the records officer in Rovo chat, with a reusable skill
(`rovo:skill` records-triage, an open [SKILL.md](../app/skills/records-triage/SKILL.md)) and six actions that any
Rovo agent can use:

| Action | What it answers |
|---|---|
| Get due work | Requests due in the next N business days, with due dates, items and what is ready to send |
| Find published records | Whether records are already in the reading room, with the link and why |
| Find similar requests | Open requests that want the same records, and the reason (place, date, wording) |
| Explain deadline | How one request's due date was calculated, step by step, with citations |
| Get request brief | One request's items, outcomes, linked requests and reply status |
| Prepare request again | Recompute a request's due date, items and matches |

The **Today** page has an **Ask Records Desk in Rovo** button that opens Rovo chat with the agent and asks "What's due
this week, and what can I send today?". On the demo site the agent called **Get due work** and answered from the real
requests ("There are 13 requests due within the next 5 business days, and all of them have a reply ready to review
and send."). Proof: `forge logs` lines for the action, in `submission/proof/rovo-agent-forge-logs.txt`.

**Guard rails:** the agent never sends anything to a requester, gives no legal advice (it quotes the configured rule
and its citation), and never describes a requester's motives.

## Bonus: Best app with Atlassian MCP

The same five read-only tools are exposed to MCP clients through `rovo:mcp`: `get-due-work`, `find-published`,
`find-similar-requests`, `explain-deadline` and `get-request-brief`. A records officer can ask Claude, ChatGPT or
Cursor "What records requests are due this week?" or "Is the speed camera data already published?", and the answer
comes from the office's own Jira Service Management and Confluence, with the same reasons the panel shows.

**Checked on the demo site (21 Dec 2026).** An MCP client (the MCP TypeScript SDK over Streamable HTTP, signed in
with OAuth) listed the five tools and called each one:
- `get-due-work`: "14 requests due within 5 business days; 14 have a reply ready to review and send."
- `explain-deadline`: the six-item letter's due date (Tue 29 Dec 2026), with both steps and the Illinois citation.
- `find-similar-requests`: kept the 3:00 am footage request apart from the two 4:00 am ones, with the reason
  "Different times: 3:00–3:30 am / 4:00–4:30 am".

The full answers and the matching `forge logs` lines are in `submission/proof/mcp-tools-2026-12-21.txt`. The demo
site runs the development installation, so its tool names end in `_development`.

**Judges:** the MCP tools are off by default on each site. An admin enables them in admin.atlassian.com under
Apps › Sites › your site › Connected apps › Records Desk › Details › Tools › Expose tools to MCP-compatible apps ›
Enable tools. The endpoint is `https://mcp.atlassian.com/forge/d6488451-8ff1-424f-8813-72b963453509`. A tool may
answer "Records Desk cannot read Jira as you yet". If it does, ask the Records Desk agent one question in Rovo chat,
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
2. In a service project: Project settings → Records Desk → **Set up with sample data**, then **Send the six-item
   letter now**.
3. Open the new request and read the Records Desk panel; then Queues → Records Desk.

Full steps, with what you should see at each one: `submission/JUDGE-INSTALL.md`.

**Data:** request texts from the City of Chicago FOIA Request Logs and dataset descriptions from the Chicago Data
Portal (data.cityofchicago.org), under the City's Data Portal Terms of Use; requester names removed. Records Desk is
not affiliated with or endorsed by the City of Chicago. Requester labels, summaries and received dates in the sample
are ours. In the film, the last request is written for the demo and the released file is a stand-in.

## AI assistance

*(human: review and adjust)* We built Records Desk with an AI coding agent (Claude Code), directed and reviewed by the
entrant: research, code, tests, documents and diagrams. The app uses Forge LLM (Claude Haiku) at run time, as
described above. Libraries: the Forge SDKs and React; diagrams are written in Mermaid and exported with mermaid-cli.
No pre-existing project code was used. The commit history shows the build.
