# BLOCKERS: steps only a human can do

Each entry says what is needed, why, and how long it takes. Nothing here stops the app: it is built, deployed and
tested end to end on the demo site (see STATUS.md and DONE.md).

## 1. ✅ Browser: resolved
- The coordinator's signed-in background Safari (`../tools/look`, `shot`, `js`) is used for real screens. Atlassian's
  "Let's confirm you are human" page (about 06:29 UTC on 21 Dec, after heavy use by all threads) was cleared by the
  user at about 07:00 (HUMAN-TODO.md). If it comes back, `look` stops with BLOCKED (exit 3); a person clears it.

## 2. ✅ MCP tools: resolved
- The coordinator turned the tools on for the demo site (Atlassian Administration → Connected apps → Records Desk →
  Enable tools) on 21 Dec, before 07:17 UTC. An MCP client (apps/tools/mcp-client) signed in with OAuth, listed the
  five tools and called each one; proof in submission/proof/mcp-tools-2026-12-21.txt.
- Known platform issue, seen here too: until the person has used Records Desk once in Rovo chat, the tools that read
  Jira as the person fail over MCP (NEEDS_AUTHENTICATION_ERR; Atlassian Community thread 104088). The tools now
  answer "Records Desk cannot read Jira as you yet. Ask the Records Desk agent one question in Rovo chat, then try
  again." (D42). If the tool list fails with "not allowed to expose its tools", toggle Enable tools off and on
  (thread 103670).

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
  into README.md, submission/JUDGE-INSTALL.md and the Devpost form. Production **3.1.0** is deployed for this.
- Devpost submission, team names (README "Team", Devpost), and the YouTube upload of the film need the user's
  accounts.
