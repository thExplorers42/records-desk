# One Search: end-to-end usage

**Who uses it, and for what.** A records officer at a city, county or university that runs Jira Service Management.
One Search prepares every public-records request the moment it arrives (the legal due date, each item asked for,
what is already published, which other requests want the same records) and drafts the reply; the officer checks it and
sends it.

**How this guide was checked.** Every step below was done by hand in a signed-in browser on the **production**
install on the demo site, on 21 Dec 2026 (times are UTC), and read back over REST and with `forge logs -e production`.
The first walk ran on production 3.2.0 to 3.7.0 and is logged line by line in
[submission/proof/production-walkthrough-2026-12-21.txt](submission/proof/production-walkthrough-2026-12-21.txt);
the second walk, for this guide, ran on 3.7.0 and, from 16:40, on 3.8.0, and is in
[submission/proof/usage-walk-production-2026-12-21.txt](submission/proof/usage-walk-production-2026-12-21.txt).
Pictures are production screenshots with the account's name, email and avatar removed. During the second walk the
shared browser window could not take pictures, so those steps show the text copied from the screen instead.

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

**Contents:** [1. Install](#1-install) ·
[2. Every screen, in the order you meet it](#2-every-screen-in-the-order-you-meet-it) ·
[3. The Rovo agent](#3-the-rovo-agent) · [4. MCP](#4-mcp) ·
[5. What happens without anyone clicking](#5-what-happens-without-anyone-clicking) ·
[6. Reset and demo data](#6-reset-and-demo-data) · [7. Limits and known gaps](#7-limits-and-known-gaps) ·
[8. Troubleshooting](#8-troubleshooting)

## 1. Install

### What your site needs

- An Atlassian Cloud site with **Jira Service Management**, **Confluence** and **Rovo**, where you are a site admin.
  Cloud developer sites do not include Rovo; a Forge demo site does (`forge site provision`). The demo site used here
  is one.
- A Jira Service Management project (a service space). One Search acts only in projects you turn it on for.
- Confluence holds the reading room. On a site without it, setup step 2 reads "Keep published records in One
  Search (Confluence is not on this site)." (that path was not tried on the demo site, which has Confluence).

### Install the app

**Judges:** open the installation link, choose your site and approve. The link is made by the app owner in the
Atlassian developer console (Distribution → sharing on → the **production** environment → Jira). It is
[Install One Search (production)](https://developer.atlassian.com/console/install/d6488451-8ff1-424f-8813-72b963453509?signature=AYABeAu%2BZRV9BBMeqLsNQjVi6KYAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBnE6NFW3OKv%2FMjcMs9lP0EAAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDOCPavY1rxt3KqbShwIBEIA7YfOFpCfr3jC3AAWsk3vcGISRJppzjFqibp4IeMiS4nNa7YECYrzTCQSFK2P0RGC%2BtpdrewCCNOEeXM4AB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgHLwl2ASsMgrSy%2FBGywKDxjAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMg25rwSUzSn34ZLHKAgEQgDtI%2BWdJDv5brei4ci8zApQ6ThRD0dMHsbvLsdAy1LAVjhDDCYpbWYDcVV9F5mRX5Zzhd2aLRPxTg9pRwQAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAeEansp1eS%2F70EHTZyoCQjgAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAy1ab07XG4lPLEg2zUCARCAOx7bE4wpEmdMbKxLEPnSPm4emhbCz9URHFcjYgemxVSiZNbVrug%2BxAD1mZ5sAdxLTFlB42DLyePqBKEwAgAAAAAMAAAQAAAAAAAAAAAAAAAAAOACJNtR1X0uD5YkIWewpTX%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADIaOqDIfBcKgMj%2FEv7HER2POEYO7BHD9odEzdl6en2x9k%2B%2FclbUgvqtKkX7ltfHQ8UYVBOaPDblxDiHkR1PVIQIkC4%3D&product=jira&product=confluence); it is in the README ("Install link for judges") and
[submission/JUDGE-INSTALL.md](submission/JUDGE-INSTALL.md), and it installs the production version
(3.8.0 at the time of writing). On the demo site the production installation shows **Jira + Confluence** in
`forge install list`.

Why each permission is there is in [submission/JUDGE-INSTALL.md](submission/JUDGE-INSTALL.md) ("Why these
permissions") and [submission/ARCHITECTURE.md](submission/ARCHITECTURE.md). One Search makes no calls outside
Atlassian, and production is eligible for Runs on Atlassian (`forge eligibility -e production`).

**Developers:** to deploy your own copy, see [README → Run it yourself](README.md#run-it-yourself) (`forge register`,
`forge deploy`, `forge install`).

### First run: set up with example data

1. Open your service project → **Space settings → One Search** (sites that still say "project" call it Project
   settings).
2. Click **Set up with example data**. A checklist runs:
   1. "Turn One Search on for PRR."
   2. "Create the reading room: a Confluence space, PRRROOM, for everything the office has published."
   3. "Add 25 datasets the City of Chicago publishes, so requests have something to match."
   4. "Load 13 requests from the City's FOIA logs. One Search prepares each one as it arrives."

   On production it read **Ready** 26 s after the click (11:34:42 → 11:35:08), and all 13 requests were prepared
   87 s after the click, each 10 to 65 s after it arrived.

   ![Space settings → One Search → Example data after setup: 13 of 13 loaded, and "Send a test request"](submission/usage/01-setup-ready.png)

3. Click **Send a test request**. A 14th request arrives (summary "Red light and speed camera data") and is
   prepared like any other: 8.9 s after it arrived with nothing cached (PRR-160, 11:46), 6.4 s after the click when
   the model's reading came from the cache (PRR-163, 12:43).

What setup creates:

| Where | What |
|---|---|
| Jira project | A project property that turns One Search on (the panel and the queue page appear only where it is set) |
| Jira | The "Shares records" issue link type (once per site) |
| Confluence | The space `PRRROOM` ("City Records Office reading room") with 25 dataset pages |
| JSM | 13 requests, raised on behalf of 13 portal customers with reserved `example.com` addresses (never delivered) |
| Each request | Jira's **Due date** set to the legal due date; an internal note "One Search prepared this request. Due Thu 24 Dec 2026 (Illinois FOIA, 5 ILCS 140/3(d)). The due date field was set to match. 1 item: 1 needs a search. A reply is drafted in the One Search panel. Nothing has been sent to the requester." (PRR-154); look-alike requests linked with "shares records with" |

### Turn on the MCP tools (optional)

A site admin opens **admin.atlassian.com → Apps → Sites → your site → Connected apps → One Search → View app
details → Expose tools to MCP-compatible apps → Enable tools → Enable**. On the demo site this switch was turned on at
12:25:50 (with `apps/tools/mcp-enable`, which clicks the same switch); a reinstall turns it off again. Section 4 has
the endpoint and the tools.

## 2. Every screen, in the order you meet it

### 2.1 Space settings → One Search

The page you set up from. The switch ("On: new requests are prepared as they arrive"), **Prepare open requests again**
and **Take the tour** are at the top. Before setup, a checklist with one **Set up with example data** button follows.

| Tab | What is there |
|---|---|
| General | **Law**: the jurisdiction and its response time, clarification and extension rules, with **Read the statute**. **Office**: name (signs every reply), time zone, office closures. **AI assistance**: on, or rules only |
| Reading room | The Confluence space and its number of published records, **Check for new pages** |
| Queues and filters | JQL lines to build JSM queues and filters (section 2.13) |
| Example data | "13 of 13 loaded" (when some are missing, a button loads the rest), **Add published datasets**, **Send a test request**, **About the example data** (sources and the City's notice) |

The jurisdiction list has ten laws: Illinois FOIA, US federal FOIA, Texas PIA, Washington PRA, UK FOIA, New York
FOIL, California CPRA, New Mexico IPRA, Florida Ch. 119 and India RTI. All but Illinois and the UK carry a "check
this rule applies to your office" flag.

### 2.2 Queues → One Search (the Today page)

In the project sidebar under **Queues**. It shows only in projects where One Search is on: the "SDL" project on the
same site has no One Search entry (checked 11:5x).

![Today on production: Next up, open requests by due day, then the tabs](submission/usage/02-today.png)

- The header names the day, the office and the law, with **Ask One Search**, **Refresh** and **Take the tour**.
- **Next up**: the earliest request with a reply waiting, and one button that opens it.
- **Open requests by due day**: blue has a reply to send, grey is in progress.
- Tabs: **Open** (every open request, by due date), **Shared searches** and **Answered** (ready to resolve in Jira).
- **Shared searches** draws each shared search as a map: the requests on the left, the one search they wait for on the right.
- Each row: the request key (opens it), what was asked for and its items ("2 partly published · 3 to search"), the due
  date with the time left ("1 business day overdue"), and what is ready next ("Partial answer ready").
- **Ask One Search** opens Rovo chat with the agent and the question "Which requests can one search answer?" (section 3). **Refresh** reloads the counts.

### 2.3 A request: the One Search panel

Open any request. The **One Search** panel is in the request's details column (expand it if it is collapsed).

![The six-item letter's panel on production: due date with How it’s counted, "Partial answer ready", six items with their outcomes](submission/gallery/1-letter-prepared.png)

From top to bottom (the six-item letter, PRR-163):

- **Due date**: "Due Tue 29 Dec 2026", "5 business days left", and one box for each day that counts. Weekends and
  holidays are gaps, with the holiday named. Below: Illinois FOIA · 5 ILCS 140/3(d) · **How it’s counted**.
- **What is ready**: "Partial answer ready", what the reply does, and **Review reply**. The other stages are "Answer
  ready" (every item is published), "Acknowledgement ready" (nothing published yet), "Question ready" (an item is too
  broad), "Searching" (after the reply) and "Waiting" (after a question).
- **Items**: one bar for the whole letter, then one row per item with its outcome: Published, Partly published, Shared,
  Search or Clarify. Click a row to open the item (2.5).
- **Extend** (only while an extension is still allowed) and **More**: Prepare again, Stop for this request, Take the tour.

The first time a person opens a request, the Today page or the settings, a three-step tour explains that screen. It
never opens again by itself; **Take the tour** replays it.

### 2.4 How it’s counted (how the due date was calculated)

Click **How it’s counted** next to the due date. On PRR-163 at 16:06:

> **Due Tue 29 Dec 2026** · 5 business days left, and the same day boxes as the panel
> Received Mon 21 Dec 2026.
> 5 business days after receipt → Tue 29 Dec 2026. Skips Fri 25 Dec 2026 (Christmas Day). 5 ILCS 140/3(d)
> **Change received date** · Handled as: **Standard request** · Read Illinois FOIA · **Done**

**Change received date** recalculates the due date from a date you pick; **Handled as** switches the request to
another track of the same law (for Illinois: Commercial purpose, 21 working days, 5 ILCS 140/3.1(a); Recurrent
requester, 21 business days, 5 ILCS 140/3.2(a)). *Not clicked by hand on production for this guide:* these two
controls are covered by the automated tests only.

### 2.5 An item

Click an item row. The dialog shows the item in the requester's words, what One Search reads it as (editable), the
outcome (editable) and why.

![Item 1 of PRR-195: Shared, the same records as PRR-198 with the reasons; PRR-194 is related but at a different time](submission/usage/04-item-dialog.png)

- **In the requester's words**: the exact quote from the letter.
- **Records asked for**: a text box. Changing the wording checks it again against published records and open requests.
- **Outcome**: Published, Search, Shared, Clarify, or Done, with the reason ("The same records as PRR-150 item 1.").
- The evidence: **Same records as** (with "Same intersection: Fullerton & Narragansett", "Same date: 16 Sep 2019",
  "Same time: 4:00–4:30 am"), **Partly published** ("Red Light Camera Violations. It covers July 1, 2014 to the
  present, so earlier records are not in it." "Has the fields asked for: VIOLATIONS", marked **AI-checked**), **Related, not the same**.
- **Search task** → **Create search task**, "Shared by every open request for these records." (2.7)
- **Close**, or **Save** after a change.

### 2.6 Review reply

Click **Review reply** in the panel.

![The reply to the six-item letter, ready to send: a link for the published item, the partly published item and what happens next](submission/usage/05-reply-dialog.png)

- "Sent as a public reply in your name, by email and in the portal."
- The reply is editable. **Save draft** keeps your edits without sending; **Cancel** sends nothing.
- "The item answered with a link is marked done when you send this."
- **Send reply** (PRR-160, 11:53:54): a public comment in your name on the request; Jira Service Management notifies
  the requester as it does for any public reply. The panel then reads "Searching · Last sent Mon 21 Dec 2026", and the
  published item is Done: "Referred to Red Light Camera Locations on Mon 21 Dec 2026."
- If the reply asks a question (an item is Clarify), the dialog also says what that does to the clock: under
  Illinois FOIA "the due date does not change while you wait"; sending it moves the request to **Waiting for
  customer** (2.10).

### 2.7 Two requesters, the same records: one search task

PRR-147 and PRR-150 ask for the same red-light camera footage in different words. Each panel says **Shared**, with
the reasons (picture in 2.5). The 3:00 am request for the same corner (PRR-146) is kept apart: "Different times:
4:00–4:30 am / 3:00–3:30 am".

In the item dialog click **Create search task** (PRR-147, 11:54:46). One Search creates **PRR-161**:

![A search task: the records to gather, the attached file, Release to 2 requests, and the two waiting requests](submission/usage/06-search-task.png)

- a Task in the same project, summary "Search: Red light camera footage, Narragansett and Fullerton, 16 Sep 2019,
  4:00–4:30 am", label `records-desk-search`;
- its description names the records and each waiting request with its own due date, and ends "Attach the records to
  this task, then open One Search on this task and choose Release.";
- linked to both requests ("Shares records"), and **due on the earliest legal date** among them (Tue 22 Dec 2026);
- its One Search panel shows "Shared search", "Due Tue 22 Dec 2026: the earliest date among the requests waiting on
  it.", "2 requests need these records" with each one's time left, and **Files**.

### 2.8 Release to each requester, publish for all

Attach the records to the task (any file; Jira's own attachment button). In the task's One Search panel click
**Release to 2 requests**.

![Release: a preview of each requester's own reply, and "Publish in the reading room"](submission/gallery/2-release-to-each.png)

- The dialog previews each requester's reply, each naming that requester's own item. "Each requester gets their own
  reply with the attached files. Nothing else in their request changes."
- Tick **Publish in the reading room**; the page title
  is editable.
- **Release** (12:08:27; done 9.4 s later): each request gets a public reply with the files attached, and its item
  becomes Done ("Released on Mon 21 Dec 2026 and published."); a Confluence page is created in `PRRROOM` with the
  files attached, and the reading room is re-read so the next request can match it. The task's panel then says
  "Every request has these records."

**If the search finds nothing**, attach no file and click **No records found** in the same panel. The dialog shows each
requester's reply ("We searched for the records in item 1 of your request (…) and did not find any."); **Send 2 replies**
posts them, marks the items Done and closes the task. Nothing is published. The reply is not a denial and cites no
exemption. Checked on production 3.19.0, 22 Dec 2026.

![The reading-room page One Search published, with the released file](submission/gallery/3-reading-room-page.png)

The requests stay open: the Answered tab on the Today page lists them for you to resolve in Jira.

### 2.9 The next request for the same records (customer portal)

In the project's customer portal, **Submit a request or incident**. "Raise this request on behalf of" defaults to you
(an agent can pick a customer instead).

![The portal form: summary and details of a new request for the same footage (the "on behalf of" name is removed here)](submission/usage/08-portal-form.png)

Submitted 12:25:37 as PRR-162, prepared 6.7 s later: its one item is **Already published**, matched to the page from
2.8 with "Same intersection", "Same date", "Same time", and the reply links the page.

![PRR-162's panel: Answer ready, the item already published in the page released minutes earlier](submission/gallery/4-next-request-answered.png)

### 2.10 A request that is too broad: the question, and the requester's answer

On 3.8.0 at 16:45:04 a request was submitted in the portal with the same text as sample PRR-156 (summary "Red light and
speed camera records"). It became PRR-164 and was prepared at 16:45:10 (the text matched a request already checked,
so the cached result was used and no model call was made): due Tue 29 Dec 2026, one item, "All red light camera and
speed camera violation fines and records", outcome **Needs clarification**, with this question drafted in the panel:

> Could you tell us the time period you are interested in, such as a specific year or range of dates, and whether you
> want citations, fine payment records, camera images, or something else?

and this internal note on the request:

> One Search prepared this request. Due Tue 29 Dec 2026 (Illinois FOIA, 5 ILCS 140/3(d)). The due date field was
> set to match. 1 item: 1 needs clarification. A reply is drafted in the One Search panel. Nothing has been sent to
> the requester.

A public comment from the requester's portal account at 16:47:17 was recorded as the requester's reply within 3 s
(internal note "The requester replied on Mon 21 Dec 2026.", no model call, because no question was waiting).

*Not walked on production for this guide:* sending the question (**Send reply**; the code moves the request to
**Waiting for customer** when the workflow has that status) and the requester's answer to it being read into the
item. The walk was stopped before those steps when the shared browser had to be handed back.

### 2.11 Extend the deadline

**Extend** is in the panel while an extension is still allowed (Illinois: once, with notice sent within the original
5 business days; the button is gone once the due date has passed). On PRR-154 (due Thu 24 Dec 2026) at 16:12:

> **Extend the deadline**
> Tell the requester why you need more time and the date they will get a response. Send it within 5 business days of
> receipt.
> 5 ILCS 140/3(e)-(f)
> Reason [the records must be collected from another office]
> **New due date: Mon 4 Jan 2027**
> [the notice, editable]
> Sent as a public reply in your name.
> Cancel · **Send notice**

**Send notice** (16:12:42) posted this public reply in the account's name:

> Hello,
> We need more time to respond to your request because the records must be collected from another office. We will
> respond by Mon 4 Jan 2027 (5 ILCS 140/3(e)-(f)).
> Kind regards,
> Records office

Jira's Due date field changed from 2026-12-24 to 2027-01-04 (read over REST), the flag said "Extension sent. Due Mon 4
Jan 2027.", and the panel: "Due Mon 4 Jan 2027 · 8 business days left · Originally Thu 24 Dec 2026", stage
"Searching", no Extend button. The new date skips Christmas Day and New Year's Day.

On 3.7.0 the panel straight after the extension also said "The Due date field says 2026-12-24; the legal due date is
2027-01-04." although Jira already held 2027-01-04; it went away on reload. 3.8.0 (deployed 16:40) draws the panel
from the date Jira now holds. That fix is covered by the tests; it was *not* clicked again on production.

The signature is the office name from Space settings → Office ("Records office" until one is saved).

### 2.12 Stop, turn on again, prepare again

- **Stop** (PRR-152, 16:13:21): "One Search stopped for this request." The panel shrinks to "One Search is not
  preparing this request." and **Turn on for this request**; edits to the request no longer re-prepare it.
- **Turn on for this request** (16:13:31): "One Search is preparing this request again." It was prepared again at
  16:13:35, from the cache. On 3.7.0 the panel footer kept saying "Prepared 5 hours ago" until
  the page was reloaded; 3.8.0 shows "updating…" until the new preparation is done (tests only; not clicked again
  on production).
- **Prepare again** re-reads the request now: PRR-146 at 12:45:29, prepared 2.3 s later.
- **Prepare open requests again** (Space settings) does the same for every open request, for example after
  changing the jurisdiction, the time zone or the office closures.

### 2.13 Queues and filters (JQL)

One Search indexes its state on each request, so JSM queues and Jira filters can use it. Run over REST at 16:29 on
the demo project:

| JQL (with `project = PRR AND`) | Meaning | Requests |
|---|---|---|
| `recordsStage = ready` | a reply is ready to review and send | 12 |
| `recordsStage = waiting` | waiting for a requester's answer | 0 |
| `recordsOutcome = shared` | shares a search with another request | 2 (PRR-148, PRR-153) |
| `recordsOutcome = published` | has items already published | 4 |
| `recordsDue <= 5d` | legal due date within 5 days (calendar days, as JQL counts) | 8 |
| `recordsItems >= 5` | long letters | 2 (PRR-149, PRR-163) |

`recordsSharesWith` holds the keys of look-alike requests.

## 3. The Rovo agent

Open it from the Today page (**Ask One Search**) or from Rovo chat (choose the **One Search** agent). It answers from your requests
through eight actions; Rovo's own model writes the answer, so it uses none of the app's Forge LLM quota.

**Start one search for several requests** (checked on production 3.18.0, 22 Dec 2026):
1. The button asks "Which requests can one search answer?". The agent lists each group of requests that want the same records, with
   due dates, and says which look-alikes stay apart and why. This only reads.
2. Reply "Yes, start the red light video search.". Rovo shows a **Please review** card with the requests and the records.
3. **Confirm selected** creates one search task, due on the earliest date and linked to every request. **Cancel** creates nothing.
4. Open the task, attach the records and choose **Release** (section 2.8).

![Rovo: two plans, the review card, and the one task it created](submission/devpost/gallery-5-today-and-rovo.png)

A plan belongs to the person who saw it, lasts 30 minutes and works once. If the requests change in between, the agent has to plan
again. Transcript and log lines: [rovo-shared-search-production-2026-12-22.txt](submission/proof/rovo-shared-search-production-2026-12-22.txt).

| Also ask | Action it calls | What came back on production |
|---|---|---|
| "What's due this week, and what must go out today?" | Get due work | The overdue request first, then each request due this week with its due date, items and what is ready |
| "Is speed camera violation data already published?" | Find published records | "Yes, speed camera violation data is already published: Speed Camera Violations …", with related datasets |
| "Why is PRR-160 due on that date?" | Explain deadline | Received Mon 21 Dec 2026; 5 business days → Tue 29 Dec 2026; skips Christmas Day; 5 ILCS 140/3(d) |
| "Prepare PRR-152 again" | Prepare request again | *Not asked on production for this guide* |

![Rovo: "Is speed camera violation data already published?"](submission/proof/rovo-production-find-published.png)

**What needs a person.** Six actions only read. **Start one shared search** creates a task, after Rovo's card. **Prepare request
again** re-reads a request and sends nothing; whether Rovo asks before it runs was *not checked*. Nothing the agent does reaches a
requester: replies, questions, extension notices and releases are always a person's click in Jira. Agents started by automation rules
cannot run the start or prepare actions (Atlassian runs only read actions there).

The three other answers and their log lines: [rovo-agent-production-2026-12-21.txt](submission/proof/rovo-agent-production-2026-12-21.txt).

## 4. MCP

- **Endpoint:** `https://mcp.atlassian.com/forge/d6488451-8ff1-424f-8813-72b963453509` (Atlassian's MCP gateway for
  Forge apps). Turn the tools on first (section 1).
- **Tools** (production names, read-only): `get-due-work`, `find-published`, `find-similar-requests`,
  `explain-deadline`, `get-request-brief`. Listed again at 16:30 on production.
- **Add it to a client**, for example Claude Code:
  ```sh
  claude mcp add --transport http records-desk https://mcp.atlassian.com/forge/d6488451-8ff1-424f-8813-72b963453509
  ```
  then `/mcp` and approve access for your site.

**Example.** "Why is PRR-154 due on 4 January?" → `explain-deadline {"issueKey":"PRR-154"}`, called at 16:30 after
the extension in 2.11. The real answer:

```json
{
  "ok": true,
  "request": "PRR-154",
  "law": "Illinois FOIA (5 ILCS 140)",
  "due": "Mon 4 Jan 2027",
  "clock": "running",
  "steps": [
    "Received Thu 17 Dec 2026.",
    "5 business days after receipt → Thu 24 Dec 2026. [5 ILCS 140/3(d)]",
    "Extension noticed Mon 21 Dec 2026: 5 business days more from the due date → Mon 4 Jan 2027. [5 ILCS 140/3(e)-(f)]"
  ]
}
```

And "What records requests are due this week?" → `get-due-work {"projectKey":"PRR"}` at 12:55:51: "13 requests are
due within 5 business days. 1 is overdue. 3 can be answered in full now with published records. 8 have only a partial
answer or an acknowledgement ready: their searches still have to be done by the due date. 1 has a question for the
requester ready. 2 answered requests are not counted: every item has its answer, so they can be resolved in Jira."
All five tools and their answers: [submission/proof/mcp-tools-production-2026-12-21.txt](submission/proof/mcp-tools-production-2026-12-21.txt).

## 5. What happens without anyone clicking

| When | What One Search does |
|---|---|
| A request is created in an enabled project (portal, email, agent view or API) | A Forge trigger puts it on a queue; a worker prepares it: due date, Due date field, items, matches, reply draft, internal note, "Shares records" links. Measured on production: 6.7 to 65 s after arrival |
| Its summary or description is edited | Prepared again (other field changes are ignored; an unchanged text and received date is skipped) |
| A public comment arrives from the requester | Recorded as the requester's reply. If a question was sent, the answer is read into the item it clarifies and that item is checked again, then an internal note says what changed. Nothing is sent (2.10) |
| A look-alike request arrives after another | The earlier request is prepared again, so both show the shared search (PRR-150 → PRR-147, 11:35:21) |
| A request's panel is opened before it was prepared | It is prepared then ("Preparing this request: due date, items and matches…") |
| Every day | Nothing runs on a schedule. Days left, overdue and "to answer or extend today" are worked out when a screen, the agent or a tool asks, from today's date in the office's time zone |

**ignoreSelf.** The trigger is set to `ignoreSelf: true`, so Jira events caused by the app's own calls never come
back to it. That is what stops One Search from reading its own reply as the requester's answer. Everything the app
itself does to a request therefore saves its state or queues its own job instead of waiting for an event: loading the
samples, the six-item letter (queued its own job from 3.4.0, after the first production walk found it unprepared),
Prepare again (panel and Rovo), the received date, the track, Stop and Turn on, Send reply, Extend, Create search task
and Release. A person's request or comment, from the portal, email or the agent view, is a person's event, so the
trigger runs.

One Search changes Jira workflow in one place only: sending a question moves the request to **Waiting for customer**
(when the workflow has that status). It adds no validators, conditions or automation rules.

## 6. Reset and demo data

**Your own site, in the browser.** Delete the requests (and search tasks) you no longer want in Jira, and the released
pages in the reading room if you like. Then open Space settings → One Search: the sample requests that were deleted
are forgotten, and **Load 13 example requests** (or **Load the remaining N example requests**) loads them again, with
received dates 0 to 6 business days before today so the clocks are live. (This is how the code behaves; the reload by hand was not walked on production for this
guide.)

**The demo site, scripted.** `scripts/demo-reset.sh PRR` (needs the REST credentials in the env file named by
`RECORDS_DESK_ENV`; its browser step uses the team's local helper scripts, and `--no-browser` stops before it):

| Step | Touches |
|---|---|
| 1 | Deletes **every issue in the project**: requests and search tasks (irreversible; only for a demo project) |
| 2 | Moves released-records pages in `<KEY>ROOM` to the Confluence trash (pages containing "Released:"); the 25 dataset pages stay |
| 3 | In Space settings → One Search clicks **Check for new pages** (the reading room is re-read, so the trashed pages stop matching) and **Load 13 example requests**, then waits until every request is prepared and a minute more for look-alikes |

It leaves alone: the settings (law, office, time zone, closures, model help), the reading-room space and its dataset
pages, the "Shares records" link type, the portal customers, and the model results cached in the app's storage
(30 days), so the reload makes no new model calls. It does not send the six-item letter.

*Not run after this guide's walk.* The walk left these changes on the demo site: PRR-154 carries the extension
from 2.11 (due Mon 4 Jan 2027), and PRR-152 was stopped and turned on again (it is on). PRR-164 from 2.10 was deleted
over REST. Running `scripts/demo-reset.sh PRR` when the shared browser is free returns the demo site to the 13
samples.

## 7. Limits and known gaps

- **Forge LLM quota, shared by every installation.** An app that is not a paid Marketplace app may spend $1.00 an hour
  on the Forge LLM across all its installations. One judge run (setup, the letter, one portal request) used 23 calls,
  34,939 input and 5,502 output tokens, about $0.031 at Haiku prices: about 32 runs an hour across all judges.
  Results are cached per installation for 30 days, so re-preparing an unchanged request costs nothing. Past the cap,
  requests are still prepared, by rules. The
  Rovo agent and the MCP tools make no Forge LLM calls.
- **The model varies a little.** The same six-item letter read "1 already published, 1 partly published, 4 need a
  search" on production and "1 already published, 3 partly published, 2 need a search" once on development: the check
  of a borderline match differed. The check can only make a match more careful; every item quotes the letter; the
  officer can edit any item.
- **Dates.** The received date is the day the request was created in Jira, in the office's time zone (America/Chicago
  on the demo site). A letter that arrived earlier by post needs **Change received date**. Public holidays are built
  in per jurisdiction; office closures must be added by hand. `recordsDue <= 5d` in JQL counts calendar days, the
  Today page counts business days. Against the City of Chicago's own logs, the Illinois calendar reproduces the logged
  due date for 74.2% of 473,433 logged requests ([DEMO-NUMBERS.md](DEMO-NUMBERS.md)).
- **Extensions.** Illinois allows one, noticed within the original 5 business days. After the due date has passed
  the panel offers none.
- **Sample data is Illinois.** The other nine jurisdictions are data with citations and tests, but nine of them carry
  a "check this rule applies to your office" flag and were not walked on the demo site.
- **Portal deflection** (requesters seeing a published page before they submit) needs a project admin to link the
  reading-room space as the project's knowledge base by hand; there is no API for it.
- **Email requests** arrive through the same "created" event as portal requests; the demo site's email channel was not
  used in these walks.
- **Installation link** (section 1): [Install One Search (production)](https://developer.atlassian.com/console/install/d6488451-8ff1-424f-8813-72b963453509?signature=AYABeAu%2BZRV9BBMeqLsNQjVi6KYAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBnE6NFW3OKv%2FMjcMs9lP0EAAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDOCPavY1rxt3KqbShwIBEIA7YfOFpCfr3jC3AAWsk3vcGISRJppzjFqibp4IeMiS4nNa7YECYrzTCQSFK2P0RGC%2BtpdrewCCNOEeXM4AB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgHLwl2ASsMgrSy%2FBGywKDxjAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMg25rwSUzSn34ZLHKAgEQgDtI%2BWdJDv5brei4ci8zApQ6ThRD0dMHsbvLsdAy1LAVjhDDCYpbWYDcVV9F5mRX5Zzhd2aLRPxTg9pRwQAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAeEansp1eS%2F70EHTZyoCQjgAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAy1ab07XG4lPLEg2zUCARCAOx7bE4wpEmdMbKxLEPnSPm4emhbCz9URHFcjYgemxVSiZNbVrug%2BxAD1mZ5sAdxLTFlB42DLyePqBKEwAgAAAAAMAAAQAAAAAAAAAAAAAAAAAOACJNtR1X0uD5YkIWewpTX%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADIaOqDIfBcKgMj%2FEv7HER2POEYO7BHD9odEzdl6en2x9k%2B%2FclbUgvqtKkX7ltfHQ8UYVBOaPDblxDiHkR1PVIQIkC4%3D&product=jira&product=confluence).
- **MCP:** the Enable tools switch resets on a reinstall; one platform issue is in section 8.
- **Not built, on purpose:** redaction, fees, exemption decisions, searching department systems, identity checks, and
  anything that sends to a requester without a click.
- **Government Cloud:** as of September 2025 only Atlassian support could install apps there, so One Search is for
  commercial cloud sites.

## 8. Troubleshooting

| Problem | Fix |
|---|---|
| **No One Search panel, or no Queues → One Search** | One Search is off for this project. Space settings → One Search → turn on "On: new requests are prepared as they arrive" (or run Set up with example data). The panel and the queue page appear only where it is on |
| **A new request still shows "Preparing this request…", or never got a panel** | Forge can deliver the "created" event late. Open the panel again after a minute (it also prepares a request when opened), or click **Prepare again**. If the request was stopped, the panel says so: **Turn on for this request** |
| **Items look roughly split (read by rules, not by AI)** | AI assistance is off (Space settings → One Search → General), or the hourly Forge LLM limit shared by all installations was reached. Wait for the next hour, then **Prepare again** (or **Prepare open requests again**) |
| **The MCP client lists no tools ("not allowed to expose its tools"), or a tool answers "One Search cannot read Jira as you yet"** | Turn the tools on (section 1); after a reinstall, turn Enable tools off and on. For the second message, ask the One Search agent one question in Rovo chat, then try again (a platform issue, Atlassian Community thread 104088) |
| **No reading room, or a new Confluence page does not match** | Setup step 2 creates `<KEY>ROOM`; on a site without Confluence the records stay in the app. After adding or removing pages, click **Check for new pages**, then **Prepare open requests again** |
| **"The Due date field says …; the legal due date is …"** | Someone changed Jira's Due date by hand, so One Search no longer overwrites it and shows both. Set the field back, or keep yours. "The Due date field could not be set" means the Due date field is not on the request's screens: add it |
