# Records Desk: submission pack (Codegeist 2026)

Prepared 21 Dec 2026 for the Devpost form, the GitHub repo and the YouTube upload. Nothing here has been published.
Everything below is ready to paste; items marked **HUMAN** need the user's accounts or decision.

**Status at a glance:** pitch picked · category and bonuses chosen · story, images and diagrams ready ·
**VIDEO: none yet** · judge install link: **DONE** ([Install Records Desk (production)](https://developer.atlassian.com/console/install/d6488451-8ff1-424f-8813-72b963453509?signature=AYABeAu%2BZRV9BBMeqLsNQjVi6KYAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBnE6NFW3OKv%2FMjcMs9lP0EAAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDOCPavY1rxt3KqbShwIBEIA7YfOFpCfr3jC3AAWsk3vcGISRJppzjFqibp4IeMiS4nNa7YECYrzTCQSFK2P0RGC%2BtpdrewCCNOEeXM4AB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgHLwl2ASsMgrSy%2FBGywKDxjAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMg25rwSUzSn34ZLHKAgEQgDtI%2BWdJDv5brei4ci8zApQ6ThRD0dMHsbvLsdAy1LAVjhDDCYpbWYDcVV9F5mRX5Zzhd2aLRPxTg9pRwQAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAeEansp1eS%2F70EHTZyoCQjgAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAy1ab07XG4lPLEg2zUCARCAOx7bE4wpEmdMbKxLEPnSPm4emhbCz9URHFcjYgemxVSiZNbVrug%2BxAD1mZ5sAdxLTFlB42DLyePqBKEwAgAAAAAMAAAQAAAAAAAAAAAAAAAAAOACJNtR1X0uD5YkIWewpTX%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADIaOqDIfBcKgMj%2FEv7HER2POEYO7BHD9odEzdl6en2x9k%2B%2FclbUgvqtKkX7ltfHQ8UYVBOaPDblxDiHkR1PVIQIkC4%3D&product=jira&product=confluence)) ·
repo `github.com/thexplorers42/records-desk`: **PUSH-READY: yes** (history cleaned, see section 7).

---

## 1. Name and elevator pitch

**Name:** Records Desk

| # | Elevator pitch | Words | Why it might work |
|---|---|---|---|
| 1 | **Two strangers want the same footage. Search once.** | 8 | Action and consequence. One concrete detail (footage). Holds back the twist: the 3:00 am footage is different, and each requester keeps their own reply and legal clock |
| 2 | Your legal clock started before you opened it. | 8 | Puts the records officer on the spot; names the stakes, not the features |
| 3 | One letter. Six asks. Due Tuesday. | 6 | Concrete, straight from the demo letter (due Tue 29 Dec 2026, Christmas Day skipped) |
| 4 | Same corner, same night, different footage. | 6 | Teases the look-alike twist, but gives part of it away |
| 5 | Half the look-alikes ask for different records. | 7 | The 46% finding from the City's logs; true, but more fact than hook |
| 6 | Two strangers ask. One search answers both. | 7 | Clean rhythm, but no concrete detail |
| 7 | The reply's drafted before anyone opens it. | 7 | Clear outcome; less curious |

**Pick: #1, "Two strangers want the same footage. Search once."** It matches the YouTube thumbnail ("Two strangers.
Same footage." / "ONE SEARCH · TWO REPLIES") and gallery image 2. Runner-up if the user prefers the deadline angle: #2.

---

## 2. Category and bonus prizes

**Category: Apps for Business Teams.** A public-records office is a back-office team, and Records Desk runs on the
Jira Service Management and Confluence an office already owns (category assigned in BRIEF.md and JUDGING-PLAN.md).

**Bonus prizes to opt into** (an entry can win at most one; the lead goes first):

1. **Best Agents – Rovo/Assignable agents (lead).**
2. **Best app with Atlassian MCP.**

Not entered: **Teamwork Graph** (the app has no `graph:connector` and does not call the Teamwork Graph API) and
**Best Marketplace published app** (not listed or submitted for listing).

### Write-up: Best Agents (lead)

> Records Desk ships a Rovo agent for the records officer (`rovo:agent` "Records Desk"), a reusable skill
> (`rovo:skill` records-triage, with an open SKILL.md in the repo) and six `action` modules that any Rovo agent can
> call: Get due work, Find published records, Find similar requests, Explain deadline, Get request brief and Prepare
> request again. The Today page has an **Ask Records Desk in Rovo** button that opens the agent with "What's due this
> week, and what must go out today?".
>
> On the production install (21 Dec 2026) the agent answered three questions with three actions. Get due work:
> "There are 12 requests due within the next 5 business days. One request is currently overdue and must be addressed
> immediately", with that request first under "Must go out today". Find published records: named the published
> speed-camera dataset and why it matches. Explain deadline: each step of a due date, "5 business days after
> receipt → Tue 29 Dec 2026", Christmas Day skipped, citing 5 ILCS 140/3(d).
>
> Guard rails: the agent never sends anything to a requester, gives no legal advice (it quotes the configured rule
> and its citation) and never describes a requester's motives. Answers and `forge logs` lines:
> submission/proof/rovo-agent-production-2026-12-21.txt.

### Write-up: Best app with Atlassian MCP

> The five read-only actions are also MCP tools through `rovo:mcp`: `get-due-work`, `find-published`,
> `find-similar-requests`, `explain-deadline` and `get-request-brief`. A records officer can ask Claude, ChatGPT or
> Cursor "What records requests are due this week?" and get the answer from the office's own Jira Service Management
> and Confluence, with the same reasons the panel shows.
>
> On production (21 Dec 2026) an MCP client (the MCP TypeScript SDK over Streamable HTTP, signed in with OAuth) listed
> the five tools under their production names and called each one; each answered in 0.3 to 1.3 s.
> `find-similar-requests` matched the portal follow-up to the same footage ("Same intersection", "Same date", "Same
> time: 4:00–4:30 am") and kept the 3:00 am request apart ("Different times: 4:00–4:30 am / 3:00–3:30 am"). Proof:
> submission/proof/mcp-tools-production-2026-12-21.txt.
>
> **Judges: switch on the MCP tools first.** admin.atlassian.com → Apps → Sites → your site → Connected apps →
> Records Desk → View app details → "Expose tools to MCP-compatible apps" → Enable tools → Enable. Endpoint:
> `https://mcp.atlassian.com/forge/d6488451-8ff1-424f-8813-72b963453509`. If a tool answers "Records Desk cannot read
> Jira as you yet", ask the Records Desk agent one question in Rovo chat, then try again (a platform issue,
> Atlassian Community thread 104088).

---

## 3. Devpost story ("About the project")

Upload the images through the Devpost gallery first, then replace each local path below (`devpost/…png`, relative to
this file) with the image's Devpost CDN URL, so the story images also form the gallery.

```markdown
## Inspiration

"As soon as I get one or two off my desk, I get two or three more." A city clerk, February 2026
([Michigan Advance](https://michiganadvance.com/2026/02/21/process-of-foia-the-unseen-work-of-providing-government-transparency/)).
Each one has a legal clock.

## What it does

![User flow. A requester writes in by email or the portal. Records Desk sets the due date, splits the items, finds matches and drafts the reply. The records officer checks the items and sends the reply. Items already published go back to the requester as a link. Items that need a search become one search task for all the requests that want the same records; the officer releases the records, each requester gets their own reply, and Records Desk publishes them in the reading room, so the next request for them gets a link.](devpost/diagram-user-flow.png)

A public-records request arrives. Seconds later Records Desk has set the **legal due date**, every step cited;
split the letter into the **items** it asks for, each quoted; checked each against the Confluence **reading room**,
naming any gap; matched it to **other people's requests** with the reason ("Same intersection · Same date · Same
time"; a different time window blocks it); and drafted the **reply**.

Items several people want become **one search task**; one release answers each requester and can publish the
records, so the next request gets a link. A **Rovo agent** says what's due today. Nothing goes out until the records
officer clicks.

![One letter. Six asks. A legal clock. The Records Desk panel on the real six-item letter "Red light and speed camera data": Due Tue 29 Dec 2026, Illinois FOIA, 5 ILCS 140/3(d), 5 business days left, with a How? link. Partial answer ready. Six items quoted from the letter: 1. Red light camera locations, published; 2. Red light violations by camera, partly published; 3 to 6 need a search.](devpost/gallery-1-letter-prepared.png)

![Two strangers. Same footage. One search. The item dialog for "RLC video footage: Narragansett & Fullerton on Sept 16, 2019 between 4 am - 4:30 am". Outcome: Shared, the same records as PRR-150 item 1, because of the same intersection (Fullerton & Narragansett), the same date (16 Sep 2019) and the same time (4:00–4:30 am). Each requester keeps their own reply and legal clock.](devpost/gallery-2-same-records.png)

![Release once. Everyone gets their own reply. The Release to 2 requests dialog: a preview of each requester's own reply, PRR-147 and PRR-150, each naming its own item and attaching the same file, and the ticked option "Also publish in the reading room, so the next person finds these records without asking". Beside it, the Confluence reading-room page with the file: "Released: Mon 21 Dec 2026 in response to 2 requests." 9.4 s from the click.](devpost/gallery-3-release-to-each.png)

![The next request gets a link, not a wait. A new request, raised in the customer portal for the same footage, prepared 6.7 s after it arrived: Answer ready, 1 item already published, matched to the page that was just published. The officer still clicks Send.](devpost/gallery-4-next-request-answered.png)

![What must go out today? Ask Rovo. The Today page under Queues: 12 due within 5 business days, 1 overdue, answers ready to send, shared searches, waiting for requesters. Beside it, the Records Desk agent in Rovo chat: "There are 12 requests due within the next 5 business days. One request is currently overdue and must be addressed immediately", with that request under "Must go out today".](devpost/gallery-5-today-and-rovo.png)

## How we built it

![Architecture. People: the requester, the records officer and an MCP client such as Claude. On the Atlassian site: Jira Service Management (requests by email or portal), the Records Desk screens (request panel, Today page, settings), the Confluence reading room, and Rovo (agent and MCP server). In the Forge app, which runs on Atlassian: prepare on arrival (trigger, queue, worker), read-only actions, Forge LLM (Claude Haiku) and Forge KVS. Send reply and Release and publish happen only when a person clicks.](devpost/diagram-architecture.png)

One Forge app (Node.js 24) on Jira Service Management, Jira and Confluence. A trigger and an async worker prepare
each request. Forge LLM (Claude Haiku) splits letters; every item must quote the letter. Deadlines are cited data.
No outside calls.

## Challenges we ran into

- **Look-alike is not the same.** In the City of Chicago's logs (363,559 requests), 11.4% have a near-copy within
  30 days, but in 46% of those pairs a number differs: an address, a date, a ticket. Closing "duplicates" would be
  wrong half the time. Places, dates and time windows decide first, and are shown as the reason.
- **Partly published is the common case.** A dataset that "covers July 1, 2014 to the present" does not answer a
  request about 2012. Coverage is read from each dataset's description, and Forge LLM can only make a match more
  careful.
- **Our own harness hid a bug.** Forge's `ignoreSelf` drops events the app causes, so a letter sent from the setup
  page was never prepared. Walking the judge steps by hand on production found it; version 3.4.0 fixed it.

## Accomplishments that we're proud of

- Measured on production, the install judges get (21 Dec 2026): the six-item letter was ready 8.9 s after it
  arrived, nothing cached; one release answered both requesters and published the page in 9.4 s; the next request
  for that footage was answered with the page 6.7 s after it arrived.
- The deadline engine matches 74.2% of the 473,433 due dates in the City of Chicago's logs, and 200
  real date pairs are a regression test.
- One judge run makes 23 Forge LLM calls, about $0.03; Rovo and MCP make none. 72 of 72 unit tests pass and
  `forge lint` is clean.

## What's next

Link the reading room as the portal's knowledge base by default, add jurisdictions, and have practising records
officers review every rule.

## Links

- **Install for judges:** [Install Records Desk (production)](https://developer.atlassian.com/console/install/d6488451-8ff1-424f-8813-72b963453509?signature=AYABeAu%2BZRV9BBMeqLsNQjVi6KYAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBnE6NFW3OKv%2FMjcMs9lP0EAAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDOCPavY1rxt3KqbShwIBEIA7YfOFpCfr3jC3AAWsk3vcGISRJppzjFqibp4IeMiS4nNa7YECYrzTCQSFK2P0RGC%2BtpdrewCCNOEeXM4AB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgHLwl2ASsMgrSy%2FBGywKDxjAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMg25rwSUzSn34ZLHKAgEQgDtI%2BWdJDv5brei4ci8zApQ6ThRD0dMHsbvLsdAy1LAVjhDDCYpbWYDcVV9F5mRX5Zzhd2aLRPxTg9pRwQAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAeEansp1eS%2F70EHTZyoCQjgAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAy1ab07XG4lPLEg2zUCARCAOx7bE4wpEmdMbKxLEPnSPm4emhbCz9URHFcjYgemxVSiZNbVrug%2BxAD1mZ5sAdxLTFlB42DLyePqBKEwAgAAAAAMAAAQAAAAAAAAAAAAAAAAAOACJNtR1X0uD5YkIWewpTX%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADIaOqDIfBcKgMj%2FEv7HER2POEYO7BHD9odEzdl6en2x9k%2B%2FclbUgvqtKkX7ltfHQ8UYVBOaPDblxDiHkR1PVIQIkC4%3D&product=jira&product=confluence)
- **Judge steps (about 10 minutes):** https://github.com/thexplorers42/records-desk/blob/main/submission/JUDGE-INSTALL.md
- **Code (MIT):** https://github.com/thexplorers42/records-desk
- **Proof from production (answers, timings, `forge logs`):** https://github.com/thexplorers42/records-desk/tree/main/submission/proof
- **Video:** [HUMAN: YouTube link]

## How it meets the Forge requirement

Records Desk is a Forge app (`app/manifest.yml`, runtime `nodejs24.x`) on Jira Service Management, Jira, Confluence
and Rovo:

- `trigger` (request created, updated, commented) and a `consumer` on a Forge events queue prepare each request on
  arrival.
- UI Kit screens: `jira:issueContext` (the request panel), `jiraServiceManagement:queuePage` (the Today page) and
  `jira:projectSettingsPage` (one-click setup and settings).
- `jira:entityProperty` indexes the app's work for JQL: `recordsStage`, `recordsOutcome`, `recordsDue`,
  `recordsItems`, `recordsSharesWith`.
- `rovo:agent`, `rovo:skill` and six `action` modules; `rovo:mcp` exposes the five read-only actions to MCP clients.
- `llm` (Forge LLM, Claude Haiku) splits letters and checks published matches; Forge KVS holds settings and caches.
- Jira and JSM APIs set the Due date, post replies and internal notes, link requests ("Shares records") and create
  search tasks; Confluence APIs write the reading-room pages.

It stores nothing outside Atlassian and makes no outside calls. Production 3.8.0 is eligible for Runs on Atlassian.
Built during the submission period: the first commit is from 20 Dec 2026.

## Testing

Testing needs a site with Rovo: Jira Service Management, Confluence and Rovo, as site admin. Cloud developer sites
have no Rovo; a Forge demo site does (`forge site provision`). Install, then Space settings → Records Desk → **Set up
with sample data** → **Send the six-item letter now**, and open the new request. The MCP tools stay off until a site
admin switches them on (Connected apps → Records Desk → View app details → "Expose tools to MCP-compatible apps" →
Enable tools → Enable).

## Data

Request texts from the City of Chicago FOIA Request Logs and dataset descriptions from the Chicago Data Portal
(data.cityofchicago.org), under the City's Data Portal Terms of Use; requester names removed. Records Desk is not
affiliated with or endorsed by the City of Chicago. Requester labels, summaries and received dates in the sample
are ours.

## AI assistance

We built Records Desk with an AI coding agent (Claude Code), directed and reviewed by the entrant: research, code,
tests, documents and diagrams. At run time the app uses Forge LLM (Claude Haiku) to split letters into items, read
published matches and read a requester's answer to a clarification question; with the model off, rules do the same
jobs. Libraries: the Forge SDKs and React; diagrams in Mermaid. No pre-existing project code was used; the commit
history shows the build.
```

**Testing instructions field** (if the form has one, paste this):

> Needs an Atlassian Cloud site with Jira Service Management, Confluence and Rovo (a Forge demo site: `forge site
> provision`; Cloud developer sites have no Rovo). 1) Install with the link. 2) In a service project: Space settings →
> Records Desk → Set up with sample data (about a minute). 3) Send the six-item letter now, open the new request and
> read the Records Desk panel. 4) Queues → Records Desk (Today). 5) Open the 4:00 am Fullerton & Narragansett footage
> request → Create search task → attach any file → Release to 2 requests. 6) Rovo: Ask Records Desk in Rovo. MCP:
> admin.atlassian.com → Apps → Sites → your site → Connected apps → Records Desk → View app details → "Expose tools to
> MCP-compatible apps" → Enable tools → Enable. Full steps with what you should see:
> https://github.com/thexplorers42/records-desk/blob/main/submission/JUDGE-INSTALL.md

---

## 4. Built-with tags

```
atlassian-forge, forge-ui-kit, jira-service-management, jira, confluence, rovo, rovo-agents, atlassian-mcp,
forge-llm, claude-haiku, forge-kvs, forge-events, node.js, javascript, react, python, mermaid
```

All are used: `python` for the data analysis scripts (`data/scripts/`), `mermaid` for the diagrams, React through
UI Kit (`@forge/react`). Optional: `claude-code` (named in the AI disclosure).

---

## 5. Judge install

**DONE:** the installation link is [Install Records Desk (production)](https://developer.atlassian.com/console/install/d6488451-8ff1-424f-8813-72b963453509?signature=AYABeAu%2BZRV9BBMeqLsNQjVi6KYAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBnE6NFW3OKv%2FMjcMs9lP0EAAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDOCPavY1rxt3KqbShwIBEIA7YfOFpCfr3jC3AAWsk3vcGISRJppzjFqibp4IeMiS4nNa7YECYrzTCQSFK2P0RGC%2BtpdrewCCNOEeXM4AB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgHLwl2ASsMgrSy%2FBGywKDxjAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMg25rwSUzSn34ZLHKAgEQgDtI%2BWdJDv5brei4ci8zApQ6ThRD0dMHsbvLsdAy1LAVjhDDCYpbWYDcVV9F5mRX5Zzhd2aLRPxTg9pRwQAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAeEansp1eS%2F70EHTZyoCQjgAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAy1ab07XG4lPLEg2zUCARCAOx7bE4wpEmdMbKxLEPnSPm4emhbCz9URHFcjYgemxVSiZNbVrug%2BxAD1mZ5sAdxLTFlB42DLyePqBKEwAgAAAAAMAAAQAAAAAAAAAAAAAAAAAOACJNtR1X0uD5YkIWewpTX%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADIaOqDIfBcKgMj%2FEv7HER2POEYO7BHD9odEzdl6en2x9k%2B%2FclbUgvqtKkX7ltfHQ8UYVBOaPDblxDiHkR1PVIQIkC4%3D&product=jira&product=confluence), pasted into README.md, JUDGE-INSTALL.md and DEVPOST.md. The steps that made it:

**HUMAN (about 5 minutes, needs the app owner's browser login to the developer console):**

1. Open https://developer.atlassian.com/console/myapps/d6488451-8ff1-424f-8813-72b963453509/manage/distribution.
2. **Edit** → turn sharing on → answer the privacy and security questions. Answers: Records Desk stores data only in
   Atlassian (Forge KVS and Jira issue properties); it makes no calls outside Atlassian; production is eligible for
   Runs on Atlassian.
3. **Save** → choose the **production** environment and **Jira** (Confluence comes with it) → copy the installation
   link.
4. Paste the link into README.md ("Install link for judges"), submission/JUDGE-INSTALL.md ("Installation link:")
   and Devpost (Try it out, and "Install for judges" in the story). Commit, and push if the repo is already public.

Production **3.8.0** is the version the link installs, and the one the demo site runs.

---

## 6. Video

**VIDEO: none yet.** There is no `submission/film/` folder and no MP4. The film is planned shot by shot in
`submission/DEMO-SCRIPT.md` (10 beats, about 2:55; the rules allow under 5 minutes).

**DRAFT** (fill the brackets when the film exists):

**TITLE (DRAFT):** Records Desk · two strangers, the same footage, one search

**DESCRIPTION (DRAFT):**

> Two strangers ask a city for the same red-light camera footage, in different words. Records Desk prepares every
> public-records request the moment it arrives, inside Jira Service Management and Confluence: the legal due date
> with each step cited, the items it asks for, which are already published, which another requester already asked
> for, and a draft reply. A person sends every reply. Built on Atlassian Forge for Codegeist 2026, with a Rovo agent
> and MCP tools.
>
> Try it: [Install Records Desk (production)](https://developer.atlassian.com/console/install/d6488451-8ff1-424f-8813-72b963453509?signature=AYABeAu%2BZRV9BBMeqLsNQjVi6KYAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBnE6NFW3OKv%2FMjcMs9lP0EAAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDOCPavY1rxt3KqbShwIBEIA7YfOFpCfr3jC3AAWsk3vcGISRJppzjFqibp4IeMiS4nNa7YECYrzTCQSFK2P0RGC%2BtpdrewCCNOEeXM4AB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgHLwl2ASsMgrSy%2FBGywKDxjAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMg25rwSUzSn34ZLHKAgEQgDtI%2BWdJDv5brei4ci8zApQ6ThRD0dMHsbvLsdAy1LAVjhDDCYpbWYDcVV9F5mRX5Zzhd2aLRPxTg9pRwQAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAeEansp1eS%2F70EHTZyoCQjgAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAy1ab07XG4lPLEg2zUCARCAOx7bE4wpEmdMbKxLEPnSPm4emhbCz9URHFcjYgemxVSiZNbVrug%2BxAD1mZ5sAdxLTFlB42DLyePqBKEwAgAAAAAMAAAQAAAAAAAAAAAAAAAAAOACJNtR1X0uD5YkIWewpTX%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADIaOqDIfBcKgMj%2FEv7HER2POEYO7BHD9odEzdl6en2x9k%2B%2FclbUgvqtKkX7ltfHQ8UYVBOaPDblxDiHkR1PVIQIkC4%3D&product=jira&product=confluence) · Code and judge steps: https://github.com/thexplorers42/records-desk
>
> Data: request texts from the City of Chicago FOIA Request Logs and dataset descriptions from the Chicago Data
> Portal (data.cityofchicago.org), under the City's Data Portal Terms of Use; requester names removed. Records Desk
> is not affiliated with or endorsed by the City of Chicago. Requester labels, summaries and received dates are ours;
> the last request in the film is written for the demo, and the released file is a stand-in. Quote: Michigan
> Advance, 21 Feb 2026. Built with an AI coding agent (Claude Code); the app uses Forge LLM (Claude Haiku).
> [HUMAN: name the AI voice and music tools, if used. Add "waits shortened" if any wait was cut.]

**CREDITS (DRAFT):**

> Music: [HUMAN: track, artist and the exact licence line; licensed music only].
> Voice: [HUMAN: narrator, or the voice tool if synthetic].
> Screens: the Records Desk production install on a Forge demo site, 21 Dec 2026.
> Diagrams: Mermaid. Data: City of Chicago (see the description).

**Upload settings:** not made for kids; altered content: No (screen recording); thumbnail
`devpost/youtube-thumbnail-1280x720.png` (custom thumbnails need a phone-verified channel). Visibility: the Codegeist
rules say "public on YouTube", so choose **Public** (Unlisted also embeds on Devpost, but the rule text says public).
Put the link in README.md ("Demo video") and the Devpost video field.

---

## 7. Repo readiness

**Proposed repo:** `github.com/thexplorers42/records-desk` (the product name; `records-requests` is only the
working folder). README.md already links to it.

**Checks (21 Dec 2026):**

| Check | Result |
|---|---|
| Secrets in the full history of `main` (secret scan with `--rev=main`) | Clean: no `.env`, tokens, keys or credentials files; no Forge account email. One false positive (a dictionary word inside app tokens that matches an internal pattern) |
| Emails in file contents | Only the City's public role mailbox in its own dataset descriptions (public data, kept). Two likely-personal third-party addresses in `data/derived/chicago_catalog.json` were replaced with "[email removed]" in all of `main`'s history |
| Demo site host | Replaced with "[demo site]" in all of `main`'s history (it was in DONE.md, STATUS.md and BLOCKERS.md); 0 occurrences left in any blob or commit message |
| Commit identity | Author and committer are the user's own git identity (kept as instructed; the same identity was used for the earlier public repo thexplorers42/contextcon-ventureos); some commits use `noreply@example.com` |
| Local secrets files | `.dev-token` and `.dev-webtrigger` were never committed in any ref and are gitignored |
| Large files | No blob over 5 MB in `main`'s history. The bulk FOIA CSVs (up to 77.5 MB) were never on `main`; they exist only in local checkpoint refs (`refs/t3/*`) |
| `.gitignore` | Covers `node_modules`, the dev token files, and now videos and film audio (`*.mp4`, `*.mov`, `*.webm`, `*.mkv`, `*.m4v`, `submission/film/raw/`, film `.wav/.mp3/.m4a/.aac`) |
| Untracked files not ignored | None |
| README | Sets up from scratch ("Install and try it", "Run it yourself" with `forge register`, deploy and install). Added: the code link, a note that a fork's MCP endpoint ends in its own app id, a note that `demo-reset.sh`'s last step needs the team's local browser helpers (`--no-browser` skips it), and a License section |
| Licence | `LICENSE` added: MIT for the code; the City's request texts and dataset descriptions keep the City's Data Portal Terms of Use |
| Absolute paths | No `/Users/` paths in tracked files. Some dev notes mention the team's local helpers (`apps/tools/…`) and the context folder; `scripts/_env.sh` reads `RECORDS_DESK_ENV` to override it |
| Images | All committed images and the new ones in `submission/devpost/` were checked with OCR: no account ids, site host, emails or avatar initials |
| Tests after the rewrite | `cd app && npm test`: 72 pass, 0 fail |

**History rewrite (approved by the coordinator, done locally):** `git branch backup/pre-public` at the old `main`
(6b8bfc4), then `git filter-repo --refs main --replace-text …` for the site host and the two addresses. New `main`
head after the rewrite: 591988b (27 commits, the same count). The tree differs from the backup only in those lines,
and the catalog JSON still parses (1,570 entries).

**Push commands** (coordinator, after the user's yes), from the repo folder `apps/records-requests`:

```sh
gh repo create thexplorers42/records-desk --public --source . --remote origin
git push -u origin main
gh repo view thexplorers42/records-desk --json owner -q .owner.login   # must print the org, thexplorers42
```

Push **only `main`**. Never `git push --all` or `--mirror`: `backup/pre-public` and `refs/t3/*` keep the old history
(the site host, the two addresses and the bulk CSVs) and must stay local.

**PUSH-READY: yes.** `main` is clean: secrets, personal addresses and the site host are gone from its whole
history, no large files, videos are ignored, the README sets up from scratch, MIT licence added, tests pass. The
README's video link stays a placeholder until the HUMAN step in section 6.

---

## 8. Images

All in `submission/devpost/`, made from real screenshots of the production install on a Forge demo site
(21 Dec 2026; source screens in `submission/gallery/`, people's names blanked). Rendered as HTML with headless
Chrome at SCALE=1, crops with Pillow. Each was checked at about 320 px wide and with OCR.

| File | Size | Use | What it shows |
|---|---|---|---|
| `devpost-thumbnail-1500x1000.png` | 1500×1000, 458 KB | Devpost thumbnail | "Records Desk", "Public-records requests, prepared the moment they arrive.", stamp "6 ASKS. READY IN 8.9 S.", a tilted crop of the real panel |
| `youtube-thumbnail-1280x720.png` | 1280×720, 249 KB | YouTube thumbnail | "Two strangers. / Same footage.", stamp "ONE SEARCH · TWO REPLIES", a crop of the real item dialog |
| `gallery-1-letter-prepared.png` | 1400×1045 | Gallery 1 | "One letter. Six asks. A legal clock." The panel on the six-item letter |
| `gallery-2-same-records.png` | 1400×1165 | Gallery 2 | "Two strangers. Same footage. One search." The Shared item and its reasons |
| `gallery-3-release-to-each.png` | 1400×872 | Gallery 3 | "Release once. Everyone gets their own reply." The release dialog and the reading-room page |
| `gallery-4-next-request-answered.png` | 1400×1026 | Gallery 4 | "The next request gets a link, not a wait." The portal follow-up, 6.7 s |
| `gallery-5-today-and-rovo.png` | 1400×1088 | Gallery 5 | "What must go out today? Ask Rovo." The Today page and the agent's answer |
| `diagram-user-flow.png` | 1400×1944 | Story and gallery 6 | The README user flow (Mermaid) |
| `diagram-architecture.png` | 1400×2198 | Story and gallery 7 | The README architecture (Mermaid) |

The diagram sources are next to them (`diagram-*.mmd`, `mermaid-config.json`; rendered with mermaid-cli 12.2.0).
Gallery order on Devpost: 1 to 5, then the user flow, then the architecture.

---

## 9. Final checklist

**Done (local):**
- [x] This pack: pitch options and pick, category, bonus write-ups, story, tags, judge install steps, video draft.
- [x] Thumbnails, five gallery images and two diagrams in `submission/devpost/`, from real screens, checked at 320 px
  and with OCR.
- [x] History of `main` cleaned (site host, two personal addresses); backup branch kept locally; secret scan clean.
- [x] `.gitignore` for videos and film audio; MIT `LICENSE`; README code link, fork note, demo-reset note, License.
- [x] MCP enable path in README, JUDGE-INSTALL.md and DEVPOST.md aligned to "View app details → Expose tools to
  MCP-compatible apps → Enable tools → Enable".
- [x] Committed locally with explicit paths.

**HUMAN or coordinator:**
- [ ] Say yes, then create the repo and push `main` only (section 7).
- [x] **DONE:** Make the judge installation link (section 5) and paste it into README, JUDGE-INSTALL.md and Devpost.
- [ ] Record the film (DEMO-SCRIPT.md), upload it to YouTube (Public), set the thumbnail, fill the CREDITS, and put
  the link in README and Devpost.
- [ ] Devpost: name, pitch #1, story (upload the images first and swap in their CDN URLs), tags, try-it links,
  category, both bonus opt-ins with their write-ups, testing instructions, video.
- [ ] Team: names in README "Team" and on Devpost; invite the teammate and ask them to accept before the deadline.
- [ ] Confirm the AI disclosure; add the voice and music tools if the film uses AI ones.
- [ ] Before judging: after any reinstall on the demo site, switch the MCP tools on again; the developer token
  expires around 2026-12-25 (BLOCKERS.md §4).
- [ ] Optional: link the reading room as the project's knowledge base (BLOCKERS.md §3).
- [ ] Forge LLM: one judge run is 23 calls ($0.031); the $1.00 an hour cap fits about 32 runs. If Atlassian asks for
  billing details, add them (BLOCKERS.md §6).
- [ ] After submitting: no push, rename or transfer while judging is under way, unless the user asks.

---

## Number sources

| Claim | Source |
|---|---|
| Setup ready in 26 s; 13 requests, each prepared 9.6 to 64.7 s after it arrived; all 13 ready 87 s after the click | `submission/proof/production-walkthrough-2026-12-21.txt` §1 (lines 18–28) |
| Six-item letter ready 8.9 s after it arrived, nothing cached; 6 items: 1 published, 1 partly published, 4 to search; Due Tue 29 Dec 2026; 5 ILCS 140/3(d) | same file §2 (lines 37–50) |
| The `ignoreSelf` bug found on production and fixed in 3.4.0 | same file §2 (lines 31–36) |
| One release to 2 requests, with the reading-room page, in 9.4 s | same file (line 77) |
| The 3:00 am request kept apart: "Different times: 4:00–4:30 am / 3:00–3:30 am" | `submission/proof/mcp-tools-production-2026-12-21.txt` (line 299) |
| Portal follow-up prepared 6.7 s after it arrived, answered with the page | `production-walkthrough-2026-12-21.txt` (line 88) |
| 23 Forge LLM calls, $0.031 per judge run; about 32 runs an hour under the $1.00 cap; Rovo and MCP make no model calls | same file (lines 124–133); `BLOCKERS.md` §6 |
| Rovo: three questions, three actions; "There are 12 requests due within the next 5 business days. One request is currently overdue…" | `submission/proof/rovo-agent-production-2026-12-21.txt` (lines 1, 13) |
| Today page: 12 due within 5 business days, 1 overdue | `submission/gallery/5-rovo-and-today.png` (12:21 UTC, before the portal request arrived; its README: "12 due then, 13 after") |
| MCP: five tools under their production names, each answered in 0.3 to 1.3 s | `mcp-tools-production-2026-12-21.txt` (lines 28–33: 1190, 340, 304, 940, 358, 1305 ms) |
| 72 of 72 unit tests pass; `forge lint` "No issues found" | `submission/proof/tests-and-lint.txt` (lines 74–85) |
| Production 3.8.0 eligible for Runs on Atlassian | `submission/proof/forge-production-deploy.txt` (line 6) |
| 363,559 requests; 11.4% have a near-copy within 30 days; in 46% of near-copy pairs a number differs | `DATA.md` (lines 22, 29, 31); `DEMO-NUMBERS.md` (line 141) |
| Deadline engine matches 74.2% of 473,433 logged due dates (received → due pairs; 363,559 is the de-duplicated request count); 200 real date pairs in the tests | `DATA.md` (lines 38–40); `DEMO-NUMBERS.md` (line 142) |
| "Covers July 1, 2014 to the present" (partly published) | The City's description "from July 1, 2014 until present" in `app/src/sample/reading-room.js` (line 62), read by `app/src/core/coverage.js`; the item dialog's line "It covers July 1, 2014 to the present…" (`REVIEW-FINAL.md` line 51, `README.md` line 69) |
| First commit 20 Dec 2026, 23:17 UTC | `git log --reverse` (2026-12-21T04:47:34+05:30) |
| 1,570 catalog entries after the rewrite | `data/derived/chicago_catalog.json` (parsed after the rewrite) |
| Clerk quote | [Michigan Advance, 21 Feb 2026](https://michiganadvance.com/2026/02/21/process-of-foia-the-unseen-work-of-providing-government-transparency/) |
