# One Search: public-records requests, prepared the moment they arrive

**Five people ask and the city searches once.**

One Search is a Forge app for Jira Service Management and Confluence. When a public-records request arrives, it
sets the legal due date, splits the request into the items it asks for, finds the items that are already published
or that another requester is already waiting for, and drafts the reply. The records officer checks it and sends it.

```mermaid
%%{init: {'look': 'classic', 'theme': 'base', 'themeVariables': {'background': '#FFFFFF', 'fontFamily': 'Atlassian Sans, Segoe UI, Helvetica Neue, Helvetica, Arial', 'fontSize': '15px', 'primaryColor': '#F8F8F8', 'primaryTextColor': '#292A2E', 'primaryBorderColor': '#6B6E76', 'secondaryColor': '#E9F2FE', 'secondaryTextColor': '#292A2E', 'secondaryBorderColor': '#1868DB', 'tertiaryColor': '#FFFFFF', 'tertiaryTextColor': '#292A2E', 'tertiaryBorderColor': '#DDDEE1', 'lineColor': '#6B6E76', 'textColor': '#292A2E', 'edgeLabelBackground': '#FFFFFF', 'clusterBkg': '#FFFFFF', 'clusterBorder': '#DDDEE1', 'titleColor': '#292A2E', 'actorBkg': '#E9F2FE', 'actorBorder': '#1868DB', 'actorTextColor': '#292A2E', 'signalColor': '#6B6E76', 'signalTextColor': '#6B6E76', 'labelBoxBkgColor': '#F8F8F8', 'labelBoxBorderColor': '#6B6E76', 'labelTextColor': '#292A2E', 'loopTextColor': '#6B6E76', 'noteBkgColor': '#EFFFD6', 'noteBorderColor': '#6A9A23', 'noteTextColor': '#292A2E', 'sequenceNumberColor': '#FFFFFF', 'transitionColor': '#6B6E76', 'transitionLabelColor': '#292A2E', 'stateLabelColor': '#292A2E'}}}%%
flowchart LR
    A["`**Requester**
    writes in by email or the portal`"]
    B["`**One Search**
    sets the due date, splits the items, finds matches, drafts the reply`"]
    C["`**Records officer**
    checks the items and sends the reply`"]
    D["`**Requester**
    gets a link to the published records`"]
    E["`**One Search**
    makes one search task for all the requests that want the same records`"]
    F["`**Records officer**
    releases the records, and each requester gets their own reply`"]
    G["`**One Search**
    publishes them in the reading room`"]
    A --> B --> C
    C -->|"already published"| D
    C -->|"needs a search"| E
    E --> F --> G
    G -.->|"the next request for them"| D
    classDef person fill:#E9F2FE,stroke:#1868DB,color:#292A2E,rx:8px,ry:8px
    classDef app fill:#F8F8F8,stroke:#6B6E76,color:#292A2E,rx:8px,ry:8px
    classDef search fill:#F8EEFE,stroke:#AF59E1,stroke-width:2px,color:#292A2E,rx:8px,ry:8px
    classDef published fill:#EFFFD6,stroke:#6A9A23,color:#292A2E,rx:8px,ry:8px
    class A,C,D,F person
    class B app
    class E search
    class G published
```

**Why items, not requests.** One letter can ask for six different records. One may already be published, one may be
the same as another person's request, and one may need a search. One Search handles each item on its own, and every
requester still gets their own reply on their own legal clock.

- **Demo video:** _link added when the video is published_
- **Install link for judges:** [Install One Search (production)](https://developer.atlassian.com/console/install/d6488451-8ff1-424f-8813-72b963453509?signature=AYABeAu%2BZRV9BBMeqLsNQjVi6KYAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBnE6NFW3OKv%2FMjcMs9lP0EAAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDOCPavY1rxt3KqbShwIBEIA7YfOFpCfr3jC3AAWsk3vcGISRJppzjFqibp4IeMiS4nNa7YECYrzTCQSFK2P0RGC%2BtpdrewCCNOEeXM4AB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgHLwl2ASsMgrSy%2FBGywKDxjAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMg25rwSUzSn34ZLHKAgEQgDtI%2BWdJDv5brei4ci8zApQ6ThRD0dMHsbvLsdAy1LAVjhDDCYpbWYDcVV9F5mRX5Zzhd2aLRPxTg9pRwQAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAeEansp1eS%2F70EHTZyoCQjgAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAy1ab07XG4lPLEg2zUCARCAOx7bE4wpEmdMbKxLEPnSPm4emhbCz9URHFcjYgemxVSiZNbVrug%2BxAD1mZ5sAdxLTFlB42DLyePqBKEwAgAAAAAMAAAQAAAAAAAAAAAAAAAAAOACJNtR1X0uD5YkIWewpTX%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADIaOqDIfBcKgMj%2FEv7HER2POEYO7BHD9odEzdl6en2x9k%2B%2FclbUgvqtKkX7ltfHQ8UYVBOaPDblxDiHkR1PVIQIkC4%3D&product=jira&product=confluence) (see [Install and try it](#install-and-try-it))
- **Usage guide, end to end:** [USAGE-E2E.md](USAGE-E2E.md) (install, every screen, Rovo, MCP, automation, reset, limits, troubleshooting)
- **Code:** https://github.com/thexplorers42/records-desk (MIT licence, see [License](#license))
- **Category:** Apps for Business Teams. **Bonus:** [Best Agents](#bonus-best-agents)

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

![The One Search agent in Rovo: two plans, the review card, and the one task it created](submission/devpost/gallery-5-today-and-rovo.png)

That is a real run on production (22 Dec 2026, 01:00 UTC; 35 s from the agent's first lookup to the task). The transcript, screenshots and
`forge logs` lines are in [rovo-shared-search-production-2026-12-22.txt](submission/proof/rovo-shared-search-production-2026-12-22.txt).

**What is built:** the agent (`rovo:agent`), two skills (`rovo:skill`: [shared-search](app/skills/shared-search/SKILL.md) and
[records-triage](app/skills/records-triage/SKILL.md)) and eight actions that other Rovo agents can use too. Seven of them read or
prepare; only `start-search` creates something.

**Guard rails:** `start-search` accepts only a plan this person was shown in the last 30 minutes, word for word, and only once. It
refuses if the requests changed since. The agent never sends anything to a requester: replies and releases are a person's click.

## The problem

A records office must answer every request by a legal deadline, and requests are rising, getting longer, and arriving
as copies:

- US federal agencies received **1,707,197** FOIA requests in FY2025, a record (+13.7%), and ended the year with a
  backlog of **339,671** ([DOJ Office of Information Policy, FY2025 summary](https://www.justice.gov/oip/media/1450791/dl)).
- Washington State agencies logged **465,228** requests in 2025 and spent **1,644,855** staff hours on them, about
  **$129M** ([JLARC 2025](https://leg.wa.gov/jlarc/reports/PublicRecordsData/printExec26.pdf)).
- At least **29%** of requests to the US Department of Education were AI-assisted. They were twice as long, and 83%
  asked for long lists of records
  ([MIT Technology Review, 25 Nov 2026](https://technologyreview.com/2026/11/25/1149702/ai-is-straining-americas-open-records-systems)).
- In the City of Chicago's own request logs (**363,559** requests, our analysis), **11.4%** have a near-copy within
  30 days. In **46%** of those near-copy pairs a number differs (an address, a date, a ticket), so they ask for
  different records. A plain duplicate check would merge them wrongly.

We built it for a records officer at a city, county or university that already runs Jira Service Management, often
doing this job alongside other work. More in [USER.md](USER.md).

## What it does

| When | One Search | The records officer |
|---|---|---|
| A request arrives by email or the portal | Sets Jira's **Due date** from the office's rule, skipping weekends, public holidays and office closures, and shows each step with its citation | Can correct the received date, or extend once with the legal notice |
| | Splits a long letter into its **items**, each quoted from the letter | Can edit any item or change its outcome |
| | Checks each item against the **reading room** (Confluence) and says why it matches, or which part it does not cover ("It covers July 1, 2014 to the present, so earlier records are not in it.") | Decides |
| | Finds open requests that want the **same records**, whoever sent them, with the reason (same intersection, same date, same time). A different address, date or time window blocks the match | Decides |
| | Drafts a specific **question** for an item that is too broad to search | Edits and sends it |
| | Drafts **one reply** per request: links for published items, the question, and what happens next | Reviews it and clicks **Send reply** |
| Records must be gathered | **Create search task**: one task for every request waiting for the same records, due on the earliest legal date | Gathers the records and attaches them |
| The records are ready | **Release**: each waiting requester gets their own reply with the files. Optionally, a **reading-room page** is published | Clicks Release |
| The search finds nothing | **No records found**: each waiting requester gets their own reply that says so. Nothing is published | Reads the replies, clicks Send |
| The next request for them | Matches it to the published page, so the reply is a link | Sends it |
| Every morning | **Queues → One Search**: what is overdue, what must be answered or extended today, which replies are full answers and which only acknowledge; tabs due soon, to send, waiting, shared, asked again, answered | Works down the list |
| Any time | **Rovo**: the One Search agent finds which requests one search can answer, and starts that search after a yes. It also answers what is due and why. Five read-only tools work in any **MCP** client | Asks, and confirms |

Nothing reaches a requester until a person clicks. There are no "AI-written" labels and no judgments of motive:
look-alike requests are shown as information, never as a reason to refuse.

## How it works

```mermaid
%%{init: {'look': 'classic', 'theme': 'base', 'themeVariables': {'background': '#FFFFFF', 'fontFamily': 'Atlassian Sans, Segoe UI, Helvetica Neue, Helvetica, Arial', 'fontSize': '15px', 'primaryColor': '#F8F8F8', 'primaryTextColor': '#292A2E', 'primaryBorderColor': '#6B6E76', 'secondaryColor': '#E9F2FE', 'secondaryTextColor': '#292A2E', 'secondaryBorderColor': '#1868DB', 'tertiaryColor': '#FFFFFF', 'tertiaryTextColor': '#292A2E', 'tertiaryBorderColor': '#DDDEE1', 'lineColor': '#6B6E76', 'textColor': '#292A2E', 'edgeLabelBackground': '#FFFFFF', 'clusterBkg': '#FFFFFF', 'clusterBorder': '#DDDEE1', 'titleColor': '#292A2E', 'actorBkg': '#E9F2FE', 'actorBorder': '#1868DB', 'actorTextColor': '#292A2E', 'signalColor': '#6B6E76', 'signalTextColor': '#6B6E76', 'labelBoxBkgColor': '#F8F8F8', 'labelBoxBorderColor': '#6B6E76', 'labelTextColor': '#292A2E', 'loopTextColor': '#6B6E76', 'noteBkgColor': '#EFFFD6', 'noteBorderColor': '#6A9A23', 'noteTextColor': '#292A2E', 'sequenceNumberColor': '#FFFFFF', 'transitionColor': '#6B6E76', 'transitionLabelColor': '#292A2E', 'stateLabelColor': '#292A2E'}}}%%
flowchart LR
    subgraph PEOPLE["People"]
        EXT(["`**MCP client**
        for example Claude`"])
        OFF(["`**Records officer**`"])
        REQ(["`**Requester**`"])
    end
    subgraph SITE["Atlassian site"]
        ROVO["`**Rovo**
        agent and MCP server`"]
        UI["`**One Search screens**
        request panel, Today page, settings`"]
        ROOM["`**Confluence**
        reading room`"]
        ISSUE["`**Jira Service Management**
        request by email or portal`"]
    end
    subgraph FORGE["Forge app, runs on Atlassian"]
        ACT["`**Actions**
        find, plan, start a search`"]
        PREP["`**Prepare on arrival**
        trigger, queue, worker`"]
        LLM["`**Forge LLM**
        Claude Haiku`"]
        KVS["`**Forge KVS**
        settings, caches`"]
    end
    EXT <-->|"calls tools"| ROVO
    OFF <-->|"asks"| ROVO
    OFF <-->|"reviews"| UI
    REQ <-->|"request in,<br/>replies out"| ISSUE
    UI ==>|"Release and publish:<br/>a person clicks"| ROOM
    UI ==>|"Send reply:<br/>a person clicks"| ISSUE
    ROVO <--> ACT
    ACT -.->|"reads, and starts a search<br/>once a person confirms"| SITE
    ROOM -->|"published records"| PREP
    ISSUE <-->|"due date, items,<br/>reply draft"| PREP
    PREP <-->|"split and check"| LLM
    PREP <--> KVS
    classDef person fill:#E9F2FE,stroke:#1868DB,color:#292A2E,rx:8px,ry:8px
    classDef app fill:#F8F8F8,stroke:#6B6E76,color:#292A2E,rx:8px,ry:8px
    classDef published fill:#EFFFD6,stroke:#6A9A23,color:#292A2E,rx:8px,ry:8px
    class EXT,OFF,REQ,UI person
    class ACT,PREP,LLM,KVS,ROVO,ISSUE app
    class ROOM published
```

Everything runs on Atlassian. The app makes no outside calls, and the production version is eligible for
[Runs on Atlassian](https://go.atlassian.com/runs-on-atlassian) (`forge eligibility`).

1. **Prepare on arrival.** A Forge `trigger` on new, edited and commented requests puts each one on an async events
   queue, and a worker (`consumer`) prepares it:
   - the **deadline engine** computes the due date from the jurisdiction's rule and writes Jira's Due date;
   - **Forge LLM** splits the letter into items. The split is kept only if every item quotes the letter;
     otherwise a rule-based splitter runs, so the app also works with AI turned off;
   - **matching** compares each item with the reading room and with the items of open requests (TF-IDF over words
     and phrases, gated by places, dates, times and reference numbers). Forge LLM then reads each published match
     and can only make it more careful ("answers", "partly", "no"), with its reason;
   - each item gets an **outcome**: Published, Shared, Search or Clarify. One Search then drafts one reply, adds
     an internal note, links look-alike requests with a "Shares records" link, and stores its state in an issue
     property that JQL can search (`recordsStage`, `recordsOutcome`, `recordsDue`, `recordsItems`, `recordsSharesWith`).
2. **The screens** are UI Kit: the One Search panel on each request, the Today page under Queues, and the settings
   page under Space settings (Project settings on sites that still say "project").
3. **Rovo and MCP.** A Rovo agent with two skills ([`shared-search`](app/skills/shared-search/SKILL.md) and
   [`records-triage`](app/skills/records-triage/SKILL.md)) and eight actions. Five read-only actions are also MCP tools through `rovo:mcp`: `get-due-work`, `find-published`,
   `find-similar-requests`, `explain-deadline` and `get-request-brief`.

### What happens to each item

```mermaid
%%{init: {'look': 'classic', 'theme': 'base', 'themeVariables': {'background': '#FFFFFF', 'fontFamily': 'Atlassian Sans, Segoe UI, Helvetica Neue, Helvetica, Arial', 'fontSize': '15px', 'primaryColor': '#F8F8F8', 'primaryTextColor': '#292A2E', 'primaryBorderColor': '#6B6E76', 'secondaryColor': '#E9F2FE', 'secondaryTextColor': '#292A2E', 'secondaryBorderColor': '#1868DB', 'tertiaryColor': '#FFFFFF', 'tertiaryTextColor': '#292A2E', 'tertiaryBorderColor': '#DDDEE1', 'lineColor': '#6B6E76', 'textColor': '#292A2E', 'edgeLabelBackground': '#FFFFFF', 'clusterBkg': '#FFFFFF', 'clusterBorder': '#DDDEE1', 'titleColor': '#292A2E', 'actorBkg': '#E9F2FE', 'actorBorder': '#1868DB', 'actorTextColor': '#292A2E', 'signalColor': '#6B6E76', 'signalTextColor': '#6B6E76', 'labelBoxBkgColor': '#F8F8F8', 'labelBoxBorderColor': '#6B6E76', 'labelTextColor': '#292A2E', 'loopTextColor': '#6B6E76', 'noteBkgColor': '#EFFFD6', 'noteBorderColor': '#6A9A23', 'noteTextColor': '#292A2E', 'sequenceNumberColor': '#FFFFFF', 'transitionColor': '#6B6E76', 'transitionLabelColor': '#292A2E', 'stateLabelColor': '#292A2E'}}}%%
stateDiagram-v2
    direction LR
    state check <<choice>>
    [*] --> check: an item of a request
    check --> Published: found in the reading room
    check --> Shared: another request wants the same records
    check --> Search: records must be gathered
    check --> Clarify: too broad to search
    Clarify --> check: the requester answers
    Published --> Done: reply sent with the link
    Shared --> Done: records released to every requester
    Search --> Done: records released
    Done --> [*]
    classDef app fill:#F8F8F8,stroke:#6B6E76,color:#292A2E,rx:8px,ry:8px
    classDef search fill:#F8EEFE,stroke:#AF59E1,stroke-width:2px,color:#292A2E,rx:8px,ry:8px
    classDef published fill:#EFFFD6,stroke:#6A9A23,color:#292A2E,rx:8px,ry:8px
    class Clarify,Search,Done app
    class Shared search
    class Published published
```

### Atlassian pieces

| Piece | What One Search uses it for |
|---|---|
| Jira Service Management | Requests by email and portal, public replies, internal notes, "Waiting for customer", the queue page (`jiraServiceManagement:queuePage`) |
| Jira | Due date, issue links ("Shares records"), search tasks, issue properties indexed for JQL (`jira:entityProperty`), the request panel (`jira:issueContext`), the settings page (`jira:projectSettingsPage`) |
| Confluence | The reading room: one page per published dataset or released set of records |
| Rovo | The One Search agent (`rovo:agent`), the `shared-search` and `records-triage` skills (`rovo:skill`), eight actions (`action`) |
| MCP | Five read-only tools (`rovo:mcp`) |
| Forge platform | `trigger`, async events (`consumer`), Forge LLM (`llm`, Claude Haiku), KVS, UI Kit |

### The deadline engine

- Ten jurisdictions are data, each rule with its citation: Illinois FOIA, US FOIA, Texas PIA, Washington PRA, New
  York FOIL, California CPRA, New Mexico IPRA, Florida, the UK FOI Act and India's RTI Act. A rule sets the deadline
  days and day type, the extension, what a clarification does to the clock (nothing, pause or restart), and the
  holiday calendar.
- Checked on real data: under the Illinois calendar, the engine reproduces the City of Chicago's own logged due date
  ("5 business days") for **74.2% of 473,433** logged requests. 200 real date pairs are a regression test. Most of
  the rest fit the 10-day extension or the 21-day commercial deadline ([DATA.md](DATA.md)).
- One Search gives no legal advice: replies use neutral wording and cite the configured rule.

## Install and try it

**You need** an Atlassian Cloud site with Jira Service Management, Confluence and Rovo, and site admin rights. Cloud
developer sites do not have Rovo; a Forge demo site does (`forge site provision`).

1. **Install** from the installation link and choose your site.
2. In a Jira Service Management project, open **Space settings → One Search** and click **Set up with example
   data**. In about a minute it turns One Search on for the project, creates the reading room (a Confluence space
   called `<project key>ROOM`), adds 25 datasets the City of Chicago publishes, and loads 13 real requests from the
   City's FOIA logs. One Search prepares each one as it arrives.
3. Click **Send a test request**, then open the new request. The **One Search** panel in its details shows
   the due date (**How it’s counted** shows each step and its citation), the six items with their outcomes and sources, and the
   reply.
   Click **Review reply** to see exactly what the requester will get.
4. Open **Queues → One Search** in the project sidebar: the Today page.
5. Open one of the two video-footage requests for Fullerton and Narragansett at 4:00 am (its item says **Shared**).
   Click **Create search task**, attach any file to the new task, open the task and click **Release to 2 requests**.
   Tick "Publish in the reading room" and click **Release**. Each requester gets their own reply, and the
   footage request for 3:00 am stays open: it asks for different records.
6. **Rovo:** best tried before step 5, while both shared searches are open. On the Today page click **Ask One Search**. The
   agent answers "Which requests can one search answer?". Reply "Yes, start the red light video search.", then choose
   **Confirm selected** on Rovo's review card. The new task is the one step 5 releases.
7. **MCP (optional):** a site admin turns the tools on in Atlassian Administration: **Apps → Sites → your site →
   Connected apps → One Search → View app details → Expose tools to MCP-compatible apps → Enable tools →
   Enable**. Then add
   the server to an MCP client, for example Claude Code:
   ```sh
   claude mcp add --transport http records-desk https://mcp.atlassian.com/forge/d6488451-8ff1-424f-8813-72b963453509
   ```
   Run `/mcp` and approve access for your site. If a tool answers "One Search cannot read Jira as you yet", ask the
   One Search agent one question in Rovo chat first (step 6), then try again (a platform issue, Atlassian Community
   thread 104088). If the tool list fails with "not allowed to expose its tools", turn Enable tools off and on.

Your own requests work the same way: send one by email or the portal and open it a minute later. Space settings →
One Search also sets the jurisdiction, the office's time zone and closure days, and turns the model's help off.

## Measured on production

The judge steps, walked by hand in a signed-in browser on the demo site on 21 Dec 2026, on the production install
that judges get (3.2.0 to 3.7.0). The walkthrough and every `forge logs` line are in
[submission/proof/production-walkthrough-2026-12-21.txt](submission/proof/production-walkthrough-2026-12-21.txt);
[DEMO-NUMBERS.md](DEMO-NUMBERS.md) lists every number with its source.

| Step | Result |
|---|---|
| One-click setup | 13 real requests loaded; each prepared 10 to 65 s after it arrived, in arrival order; all 13 ready 87 s after the click |
| The six-item letter, nothing cached | Ready 8.9 s after it arrived. 6 items: 1 already published, 1 partly published, 4 to search. Due Tue 29 Dec 2026, Christmas Day skipped |
| Two requesters, the same footage | One search task for both, due on the earlier of their two legal dates |
| Release and publish | Each requester got their own reply with the file, and the reading-room page was published with the file attached: 9.4 s |
| The 3:00 am request for the same intersection | Kept apart: "Different times: 4:00–4:30 am / 3:00–3:30 am" |
| The next request for that footage, raised in the customer portal | Ready 6.7 s after it arrived, answered with the page |
| Rovo agent and MCP | The agent answered three questions with three actions; an MCP client called all five tools under their production names |
| Forge LLM for one judge run | 23 calls, about $0.03 (split median 1.3 s, check median 1.1 s); Rovo and MCP make none |
| The agent starts a shared search (3.18.0, 22 Dec) | 35 s from its first lookup to the task; one task for two requests after **Confirm selected** |
| Unit tests, `forge lint`, production 3.19.0 | 77 of 77 pass; no issues; eligible for Runs on Atlassian |

## Run it yourself

You need Node.js 24, the Forge CLI (`npm install -g @forge/cli`, then `forge login`) and a site as above.

```sh
cd app
npm ci
npm test                      # unit tests: deadlines (with 200 real Chicago date pairs), splitter, matcher, letters
forge register                # gives your copy its own app id in manifest.yml
forge lint
forge deploy -e development
forge install -e development --site <your-site>.atlassian.net --product jira
```

The installation is for the site: it connects to Jira and, where the site has it, Confluence (the manifest lists
Confluence as an optional product). Without Confluence, published records are kept in the app's own storage.
Then follow [Install and try it](#install-and-try-it) from step 2. For your own copy, the MCP endpoint ends in your
app id (the uuid at the end of `app.id` in `app/manifest.yml` after `forge register`), not the one shown above.

The scripts in `scripts/` help during development. They read credentials from an env file named by
`RECORDS_DESK_ENV` (`FORGE_EMAIL`, `FORGE_API_TOKEN`, `FORGE_TEST_SITE`) and never print them.

| Script | What it does |
|---|---|
| `scripts/deploy.sh development\|production` | Development adds a token-guarded web trigger (the harness, `app/src/dev.js`) for that deploy only; production deploys `app/manifest.yml` as committed, then checks Runs on Atlassian eligibility |
| `scripts/dev.sh <op> '<json>'` | Calls the harness: load samples, send the letter, prepare, run a screen's resolver, call an action |
| `scripts/demo-reset.sh PRR` | Puts a demo project back to the film's starting state (deletes its requests and released pages, then loads the samples again). Its last step clicks through a signed-in browser with the team's local helper scripts, which are not in this repository; with `--no-browser` it stops before that step and names the two buttons to click |
| `scripts/measure/journey.py <dir>`, `arrival.py <dir>` | Run the golden journey and one real arrival, and write the measured transcript ([DEMO-NUMBERS.md](DEMO-NUMBERS.md)) |
| `scripts/render-ui.mjs` | Draws every screen from real resolver responses, for checking layouts without a browser |
| `data/scripts/` | Downloads and analyses the City of Chicago logs and builds the sample set ([DATA.md](DATA.md)) |

## What is real and what is ours

- **Real:** the 14 request texts (13 samples and the six-item letter) are verbatim from the City of Chicago's FOIA
  logs (one stray leading "f" removed from the letter, see DATA.md); the 25 reading-room datasets are the City's own metadata; the statutes and citations are from primary sources.
- **Ours:** the requester labels ("Newsroom", "Resident"), the JSM summary lines,
  the contact addresses (`records-requester-NN@example.com`, never delivered), and the received dates, which are
  set 0 to 6 business days before loading so the clocks are live.
- **In the demo film:** the follow-up request for the released footage is written for the film (in the log's style,
  not a logged request), and the released file is a stand-in.

## Data sources and licences

| Source | Licence or terms | Used for |
|---|---|---|
| [City of Chicago FOIA request logs](https://www.chicago.gov/city/en/dataset/foia_request_logs_by_dept.html) (47 department logs, 2010–2026) | [Chicago Data Portal Terms of Use](https://www.chicago.gov/city/en/narr/foia/data_disclaimer.html): attribution and the disclaimer below | The sample requests; the near-copy and due-date measurements |
| Chicago Data Portal catalog and the metadata of 25 datasets | Same terms | The sample reading room |
| Statutes and official guidance (Illinois, US, Texas, Washington, New York, California, New Mexico, Florida, UK, India) | Public law; US federal works have no copyright | Jurisdiction rules and citations |
| DOJ OIP FY2025 FOIA summary; Washington JLARC 2025; MIT Technology Review | Cited, not redistributed | The numbers in "The problem" |

> Request texts and dataset descriptions: City of Chicago FOIA Request Logs and Chicago Data Portal
> (data.cityofchicago.org), published by the City of Chicago under the Data Portal Terms of Use
> (https://www.chicago.gov/city/en/narr/foia/data_disclaimer.html). Requester names were removed. One Search is an
> independent hackathon project, not affiliated with or endorsed by the City of Chicago.
>
> This site provides applications using data that has been modified for use from its original source,
> www.cityofchicago.org, the official website of the City of Chicago. The City of Chicago makes no claims as to the
> content, accuracy, timeliness, or completeness of any of the data provided at this site. The data provided at this
> site is subject to change at any time. It is understood that the data provided at this site is being used at
> one's own risk.

Requester names are dropped when the logs are read. Bulk request text stays out of the repository: the scripts in
`data/scripts/` regenerate it. Every source and measurement is in [DATA.md](DATA.md).

## Limits

- **Not built, on purpose:** redaction, fees and payments, exemption decisions, searching department systems,
  requester identity checks, bot blocking, and anything that sends to a requester without a click.
- **Portal deflection** (requesters seeing a published page before they submit) needs a project admin to link the
  reading-room space as the project's knowledge base. There is no API for it.
- **Model help varies a little.** Two runs can split one letter into a different number of items, and the check of a
  borderline match can differ: on the development install the six-item letter once had three items "partly
  published" where production found one. The check can only make a match more careful, so a difference there keeps
  a match back; it never invents one. One Search reuses a request's results while its text is unchanged (cached for
  30 days), every item quotes the letter, and the officer can edit any item.
- **Government Cloud:** as of September 2025, only Atlassian support could install apps on Atlassian Government
  Cloud, so One Search is for commercial cloud sites today.

## Repository layout

```
app/                Forge app: manifest.yml, src/, test/, skills/ (shared-search, records-triage)
  src/core/         pure logic: deadlines, calendars, jurisdictions, split, match, coverage, outcomes, letters, views
  src/forge/        Atlassian calls: Jira, JSM, Confluence, Forge LLM, settings, the pipeline, actions
  src/frontend/     UI Kit screens: request panel, Today page, settings
  src/sample/       the sample requests and reading-room entries (built by data/scripts)
data/scripts/       download, analysis and sample-set scripts
research/           sources, statutes and notes
scripts/            deploy, harness, demo reset, REST helpers, local screen renders, measure/ (the measured journey)
submission/         Devpost text, demo script, judge install steps, diagrams, proof
```

Planning notes: [USER.md](USER.md) (who it is for), [DATA.md](DATA.md) (data and measurements),
[SPEC.md](SPEC.md), [JUDGING-PLAN.md](JUDGING-PLAN.md), [DECISIONS.md](DECISIONS.md).

## AI assistance

We built One Search with an AI coding agent (Claude Code), directed and reviewed by the entrant: research, code,
tests, documents and diagrams. The app itself uses Forge LLM (Claude Haiku) to split letters into items, to read
published matches, and to read a requester's answer to a clarification question. Libraries: the Forge SDKs and React.
No pre-existing project code was used. The commit history shows the build, from the first commit on 20 Dec 2026
at 23:17 UTC.

## Team

_Names added at submission._

## License

The code is MIT licensed ([LICENSE](LICENSE)). The City of Chicago request texts and dataset descriptions keep the
City's Data Portal Terms of Use (see [Data sources and licences](#data-sources-and-licences)).
