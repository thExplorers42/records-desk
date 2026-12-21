# Records Desk: install and test (about 10 minutes)

## What you need

- An Atlassian Cloud site with **Jira Service Management**, **Confluence** and **Rovo**, where you are a site admin.
  Cloud developer sites do not include Rovo. A Forge demo site does: `forge site provision`.
- A Jira Service Management project (any service project). Records Desk only acts in projects you turn it on for.

## 1. Install

Open the installation link, choose your site and approve. The installation connects to Jira and to Confluence on the
same site.

Installation link: _added when the app is shared_

## 2. Set up with sample data (one click)

1. Open your service project → **Project settings → Records Desk**.
2. Click **Set up with sample data**. A checklist shows each step as it runs (about a minute):
   - Records Desk is turned on for the project;
   - the reading room is created: a Confluence space called `<project key>ROOM`;
   - 25 datasets the City of Chicago publishes are added to it;
   - 13 real requests from the City's FOIA logs are loaded. Records Desk prepares each one as it arrives.
3. When it says **Ready**, click **Send the six-item letter now**.

## 3. The golden journey

| Step | Where | What you should see |
|---|---|---|
| 1 | **Queues → Records Desk** (project sidebar) | Today: counts for due soon, overdue, replies ready, waiting and shared searches; tabs Due soon, To send, Waiting, Shared, Asked again, Answered |
| 2 | Open the new six-item letter (summary "Red light and speed camera data", or the newest request) | The **Records Desk** panel in the request's details: the due date with **How?** (each step with its citation, 5 ILCS 140/3(d) for Illinois), six items quoted from the letter, and for each its outcome and source. One item is already published (Red Light Camera Locations); some are partly published with the gap stated ("It covers July 1, 2014 to the present, so earlier records are not in it.") |
| 3 | **Review and send reply** | The exact reply the requester will get: the published item with its link, and what happens next. Click **Send reply** to post it as a public reply |
| 4 | Open the request "Red light camera video, Narragansett & Fullerton, 16 Sep 2019 (4:00 am)" | Its item is **Shared**: another requester asked for the same footage under a different name and wording. The panel shows why ("Same intersection", "Same date", "Same time") and links both requests ("shares records with") |
| 5 | Click **Create search task** | One task for both requests, due on the earlier of their two legal dates, linked to both |
| 6 | Attach any file to the task, open the task's Records Desk panel and click **Release to 2 requests** | A preview of each requester's own reply. Tick **Also publish in the reading room**, then **Release**. Both requests get their reply with the file, and a page with the file attached appears in the reading room |
| 7 | Open the request for the same corner at **3:00 am** | Still needs a search: "Different times: 3:00–3:30 am / 4:00–4:30 am". Different records are never merged |
| 8 | Create a new request in the portal asking for the red light camera video at Fullerton and Narragansett on 16 Sep 2019, 4:00–4:30 am | A few seconds later its item is **Published**, matched to the page from step 6 ("Same intersection", "Same date", "Same time"), and the reply links it |

Records Desk never sends anything by itself: every reply, question, extension notice and release is a click.

## 4. Rovo agent (Best Agents)

- On the Today page click **Ask Records Desk in Rovo**, or open Rovo chat and choose the **Records Desk** agent.
- Ask: "What's due this week, and what can I send today?" The agent calls the app's **Get due work** action and
  answers from your requests, with keys, due dates and what is ready to send.
- Also try: "Is speed camera violation data already published?" (Find published records) and "Why is PRR-12 due on
  that date?" with one of your request keys (Explain deadline).

## 5. MCP tools (optional)

1. A site admin turns the tools on: **admin.atlassian.com → Apps → Sites → your site → Connected apps → Records Desk →
   Details → Tools → Expose tools to MCP-compatible apps → Enable tools**.
2. Add the server to an MCP client. Claude Code:
   ```sh
   claude mcp add --transport http records-desk https://mcp.atlassian.com/forge/d6488451-8ff1-424f-8813-72b963453509
   ```
   Then run `/mcp` and approve access for your site.
3. Ask the client "What records requests are due this week?" It calls `get-due-work`. The other tools are
   `find-published`, `find-similar-requests`, `explain-deadline` and `get-request-brief`; all are read-only.

Known platform issues: if a tool answers "Records Desk cannot read Jira as you yet", ask the Records Desk agent one
question in Rovo chat first (section 4), then try again (Atlassian Community thread 104088). If the tool list fails with "not allowed to
expose its tools", turn Enable tools off and on.

## Troubleshooting

- **A new request has no Records Desk panel content yet.** Forge can deliver the "created" event a little late. Open
  the panel again after a minute; it also prepares the request when opened.
- **No Records Desk panel at all.** Turn Records Desk on in Project settings → Records Desk (the panel appears only
  in projects where it is on).
- **No Confluence on the site.** Records Desk keeps the published datasets in its own storage and says so on the
  settings page; everything else works.
