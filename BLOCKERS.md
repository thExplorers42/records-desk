# BLOCKERS: steps only a human can do

Each entry says what is needed, why, and how long it takes. Nothing here stops the backend: it is built and tested
end to end on the demo site through the development harness (see STATUS.md).

## 1. Log in to the demo site once in a browser the agent can use (needed for the UI pass and the film)
- **Why:** the panel, Today page, settings page and Rovo agent are UI Kit screens inside Jira. The agent has an API
  token, which cannot sign in to a browser. The Playwright MCP profile is held by another agent ("Browser is already
  in use"), and the T3 preview browser shows the Atlassian login page.
- **How (2 minutes):** in T3 Code's preview browser, open [demo site] and sign in with the
  developer account. The session is kept, so this is needed once.
- **Unblocks:** Phase 7 (UI pass), Rovo agent chat proof, screenshots and the demo film.

## 2. Turn on the app's MCP tools for the site (bonus target: MCP)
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
  `get-request-brief` answer through MCP.

## 3. Use the reading room as the PRR knowledge base (portal deflection)
- **Why:** linking a knowledge base to a JSM project is a project-admin screen with no public API.
- **How (1 minute):** PRR → Project settings → Knowledge base → Link a space → "City Records Office reading room"
  (key PRRROOM).
- **Unblocks:** requesters see published datasets in the portal before they submit.

## 4. API token expiry
- The developer token in the context pack expires around 2026-12-25. Deploys, the harness scripts and REST checks
  stop working after that until it is replaced.

## 5. Submission (when the kit is ready)
- **Installation link for judges (5 minutes, developer console, needs a browser login):** open
  https://developer.atlassian.com/console/myapps/d6488451-8ff1-424f-8813-72b963453509/manage/distribution →
  Edit → turn sharing on and answer the privacy and security questions (Records Desk stores data only in Atlassian:
  Forge storage and Jira issue properties; no external calls; production is eligible for Runs on Atlassian) →
  Save → choose the **production** environment and Jira (Confluence is added with it) → copy the installation link
  into README.md and the Devpost form. Production 2.0.0 is already deployed for this.
- Devpost submission and the YouTube upload of the demo film need the user's accounts.
