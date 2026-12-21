# BLOCKERS: steps only a human can do

Each entry says what is needed, why, and how long it takes. Nothing here stops the app: it is built, deployed and
tested end to end on the demo site (see STATUS.md and DONE.md).

## 1. Clear the "Let's confirm you are human" page in the signed-in Safari window (needed for the film)
- **Status:** the browser login is solved: the coordinator's signed-in background Safari (`../tools/look`, `shot`,
  `js`) was used for the real-browser UI pass and the Rovo agent check. After heavy use by all threads (about
  06:29 UTC on 21 Dec) Atlassian showed a CAPTCHA page; `look` now stops with BLOCKED (exit 3). Agents must not solve
  it. The coordinator knows (COORDINATION.md, 06:30).
- **How (1 minute):** in that Safari window, complete the check once.
- **Unblocks:** recording the film, and fresh screenshots for the Devpost gallery (crop out the sidebar's other
  projects and the avatar before use).

## 2. Turn on the app's MCP tools for the site (bonus target: Best app with Atlassian MCP)
- **Why:** a `rovo:mcp` module's tools are off by default for each installation; only a site or org admin can turn
  them on, in Atlassian Administration (no API).
- **How (2 minutes):** admin.atlassian.com → Apps → Sites → [demo site] → Connected apps → Records Desk →
  Details tab → scroll to the bottom: Tools → "Expose tools to MCP-compatible apps" → Enable tools → confirm.
  Then add `https://mcp.atlassian.com/forge/d6488451-8ff1-424f-8813-72b963453509` to an MCP client (for example
  Claude Code: `claude mcp add --transport http records-desk https://mcp.atlassian.com/forge/d6488451-8ff1-424f-8813-72b963453509`),
  run `/mcp` and approve the consent screen for the site.
- **Known platform bug (Atlassian community thread 104088, Nov 2026):** for apps with both Jira and Confluence scopes,
  tools that read as the user return "User consent required" over MCP until the same actions have been used once in
  a Rovo chat. Workaround: ask the Records Desk agent in Rovo one question first ("What is due this week?").
  If tool listing fails with "not allowed to expose its tools", toggle Enable tools off and on (thread 103670).
- **Unblocks:** proof that `get-due-work`, `find-published`, `find-similar-requests`, `explain-deadline` and
  `get-request-brief` answer through MCP (a screenshot or `forge logs` lines for the Devpost text).

## 3. Use the reading room as the PRR knowledge base (portal deflection, optional)
- **Why:** linking a knowledge base to a JSM project is a project-admin screen with no public API.
- **How (1 minute):** PRR → Project settings → Knowledge base → Link a space → "City Records Office reading room"
  (key PRRROOM).
- **Unblocks:** requesters see published datasets in the portal before they submit.

## 4. API token expiry
- The developer token in the context pack expires around 2026-12-25. Deploys, the harness scripts and REST checks
  stop working after that until it is replaced.

## 5. Submission (when the film is ready)
- **Installation link for judges (5 minutes, developer console, needs a browser login):** open
  https://developer.atlassian.com/console/myapps/d6488451-8ff1-424f-8813-72b963453509/manage/distribution →
  Edit → turn sharing on and answer the privacy and security questions (Records Desk stores data only in Atlassian:
  Forge storage and Jira issue properties; no external calls; production is eligible for Runs on Atlassian) →
  Save → choose the **production** environment and Jira (Confluence is added with it) → copy the installation link
  into README.md, submission/JUDGE-INSTALL.md and the Devpost form. Production **3.0.0** is deployed for this.
- Devpost submission, team names (README "Team", Devpost), and the YouTube upload of the film need the user's
  accounts.
