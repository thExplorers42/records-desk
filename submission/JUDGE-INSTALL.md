# One Search: install and test (about 10 minutes)

## What you need

- An Atlassian Cloud site with **Jira Service Management**, **Confluence** and **Rovo**, where you are a site admin.
  Cloud developer sites do not include Rovo. A Forge demo site does: `forge site provision`.
- A Jira Service Management project (any service project). One Search only acts in projects you turn it on for.

## 1. Install

Open the installation link, choose your site and approve. The installation connects to Jira and to Confluence on the
same site.

Installation link: [Install One Search (production)](https://developer.atlassian.com/console/install/d6488451-8ff1-424f-8813-72b963453509?signature=AYABeAu%2BZRV9BBMeqLsNQjVi6KYAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBnE6NFW3OKv%2FMjcMs9lP0EAAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDOCPavY1rxt3KqbShwIBEIA7YfOFpCfr3jC3AAWsk3vcGISRJppzjFqibp4IeMiS4nNa7YECYrzTCQSFK2P0RGC%2BtpdrewCCNOEeXM4AB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgHLwl2ASsMgrSy%2FBGywKDxjAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMg25rwSUzSn34ZLHKAgEQgDtI%2BWdJDv5brei4ci8zApQ6ThRD0dMHsbvLsdAy1LAVjhDDCYpbWYDcVV9F5mRX5Zzhd2aLRPxTg9pRwQAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAeEansp1eS%2F70EHTZyoCQjgAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAy1ab07XG4lPLEg2zUCARCAOx7bE4wpEmdMbKxLEPnSPm4emhbCz9URHFcjYgemxVSiZNbVrug%2BxAD1mZ5sAdxLTFlB42DLyePqBKEwAgAAAAAMAAAQAAAAAAAAAAAAAAAAAOACJNtR1X0uD5YkIWewpTX%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADIaOqDIfBcKgMj%2FEv7HER2POEYO7BHD9odEzdl6en2x9k%2B%2FclbUgvqtKkX7ltfHQ8UYVBOaPDblxDiHkR1PVIQIkC4%3D&product=jira&product=confluence)

**Why these permissions.** Most are for reading and answering requests. Four are there for one-click setup:
`manage:jira-configuration` creates the "Shares records" issue link type once, `manage:jira-project` stores the
project property that turns One Search on for a project, `manage:servicedesk-customer` adds the sample requesters
(reserved `example.com` addresses, never delivered), and `write:confluence-space` creates the reading-room space.
One Search makes no calls outside Atlassian. Every scope is listed with its use in
[ARCHITECTURE.md](ARCHITECTURE.md).

## 2. Set up with example data (one click)

1. Open your service space (service project) → **Space settings → One Search**. Sites that still say "project"
   call it Project settings.
2. Click **Set up with example data**. A checklist shows each step as it runs (about a minute):
   - One Search is turned on for the project;
   - the reading room is created: a Confluence space called `<project key>ROOM`;
   - 25 datasets the City of Chicago publishes are added to it;
   - 13 real requests from the City's FOIA logs are loaded. One Search prepares each one as it arrives.
3. When it says **Ready**, click **Send a test request**.

## 3. The golden journey

| Step | Where | What you should see |
|---|---|---|
| 1 | **Queues → One Search** (project sidebar; it shows only in projects where One Search is on) | Today: **Next up**, open requests by due day; tabs Open, Shared searches, Answered. Only a reply that answers every item counts as an answer; the rest are partial answers or acknowledgements |
| 2 | Open the new six-item letter (summary "Red light and speed camera data", or the newest request) | The **One Search** panel in the request's details: the due date with **How it’s counted** (each step with its citation, 5 ILCS 140/3(d) for Illinois), six items quoted from the letter, and for each its outcome and source. One item is already published (Red Light Camera Locations); at least one is partly published, with the gap stated ("It covers July 1, 2014 to the present, so earlier records are not in it."); the rest need a search. Above the items: **Partial answer ready** |
| 3 | **Review reply** | The exact reply the requester will get: the published item with its link, and what happens next. Click **Send reply** to post it as a public reply |
| 4 | Open the request "Red light camera video, Narragansett & Fullerton, 16 Sep 2019 (4:00 am)" | Its item is **Shared**: another requester asked for the same footage under a different name and wording. The panel shows why ("Same intersection", "Same date", "Same time") and Jira links both requests ("shares records with") |
| 5 | Click item 1, then **Create search task** (or let the agent do it: section 4) | One task for both requests, due on the earlier of their two legal dates, linked to both |
| 6 | Attach any file to the task, open the task's One Search panel and click **Release to 2 requests** | A preview of each requester's own reply. Tick **Publish in the reading room**, then **Release**. Both requests get their reply with the file, and a page with the file attached appears in the reading room |
| 7 | In the 4:00 am request, look at item 1 again, then open the request for the same corner at **3:00 am** | The 4:00 am item lists the other one under **Related, not the same**: "Different times: 4:00–4:30 am / 3:00–3:30 am". The 3:00 am request still needs its own search. Different records are never merged |
| 8 | Create a new request in the portal asking for the red light camera video at Fullerton and Narragansett on 16 Sep 2019, 4:00–4:30 am | A few seconds later its item is **Published**, matched to the page from step 6 ("Same intersection", "Same date", "Same time"), and the reply links it |

One Search never sends anything by itself: every reply, question, extension notice and release is a click.

## 4. Rovo agent (our bonus entry: Best Agents)

Best tried **instead of step 5 above**, while both shared searches are still "Not started".

1. **Queues → One Search → Ask One Search**. Rovo opens and asks "Which requests can one search answer?" After about 30 s the agent
   answers with the groups that share records, each request's due date, and the 3:00 am request kept apart. Nothing is created.
2. Reply "Yes, start the red light video search." Rovo shows a **Please review** card: the two requests and the records.
3. Choose **Confirm selected**. The agent answers with the key of one new search task. Open it and continue with step 6 above.

Rovo words its own answers, so yours will differ a little. If you choose **Cancel**, nothing is created. Also try "What's due this
week, and what must go out today?", "Is speed camera violation data already published?" and "Why is PRR-12 due on that date?" with
one of your request keys.

## 5. MCP tools (optional)

1. A site admin turns the tools on: **admin.atlassian.com → Apps → Sites → your site → Connected apps → One Search →
   View app details → Expose tools to MCP-compatible apps → Enable tools → Enable**.
2. Add the server to an MCP client. Claude Code:
   ```sh
   claude mcp add --transport http records-desk https://mcp.atlassian.com/forge/d6488451-8ff1-424f-8813-72b963453509
   ```
   Then run `/mcp` and approve access for your site.
3. Ask the client "What records requests are due this week?" It calls `get-due-work`. The other tools are
   `find-published`, `find-similar-requests`, `explain-deadline` and `get-request-brief`; all are read-only.

Known platform issues: if a tool answers "One Search cannot read Jira as you yet", ask the One Search agent one
question in Rovo chat first (section 4), then try again (Atlassian Community thread 104088). If the tool list fails with "not allowed to
expose its tools", turn Enable tools off and on.

## Troubleshooting

- **A new request has no One Search panel content yet.** Forge can deliver the "created" event a little late. Open
  the panel again after a minute; it also prepares the request when opened.
- **No One Search panel at all.** Turn One Search on in Space settings → One Search (the panel appears only
  in projects where it is on).
- **No Confluence on the site.** One Search keeps the published datasets in its own storage and says so on the
  settings page; everything else works.
