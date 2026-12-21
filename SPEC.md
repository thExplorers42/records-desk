# SPEC: Records Desk

> Written before the build (21 Dec, 05:33 UTC). Where it differs from what shipped, DECISIONS.md and the code win:
> there is no Forge SQL (D10), and the panel's wording is in README.md. Stale lines are corrected below.

A thin Forge layer on Jira Service Management and Confluence. It prepares every public-records request the moment
it arrives, and the records officer reviews, edits and sends.

## Golden journey (what the demo shows)

1. **Arrival.** A request arrives by email or the JSM portal. It might be a long, numbered, AI-drafted letter with
   seven asks, received the week before Christmas.
2. **Prepared on arrival (automatic, reversible).** Within about a minute:
   - **Due date** is set in Jira's Due date field. The steps are shown: "5 business days after receipt; skips Fri
     25 Dec (Christmas Day); 5 ILCS 140/3(d)".
   - **Asks.** The letter is split into its asks, each quoted from the letter.
   - **Matches.** Each ask is checked against:
     - the reading room (Confluence) and published datasets, giving "already published" with the page, the link and why;
     - open requests, giving "same records as PRR-12 and PRR-19", linked across requesters and names.
   - **Outcomes.** Each ask gets one:
     - *already published*;
     - *shared* (joins an existing search);
     - *search* (needs records gathered);
     - *clarify* (too broad: a question is drafted).
   - **Reply draft.** One reply to this requester, assembled from the outcomes, with referral links and the
     clarification question, using neutral template wording plus the configured citation.
   - **Note and record.** One internal note in Activity summarises what was done. An issue property records the
     state so queues and JQL can use it.
3. **Review (human).** The clerk opens the request. The Records Desk panel's first line answers "what and by when".
   They fix one ask's outcome, edit the question, open **Review and send**, see the exact public reply, and send it.
4. **Shared work.** On a *search* ask, **Create search task** makes one sub-task. Its due date is the earliest legal
   due date of every request waiting on it, and it is linked to the other requests that need the same records.
5. **Release.** On the search task the clerk attaches the records and clicks **Release**. Records Desk then:
   - shows one preview per waiting request, each on its own clock;
   - posts each requester their own reply;
   - offers **Publish to reading room**, which creates a Confluence page.
6. **Deflection.** A new requester types the same thing in the portal. JSM's own knowledge-base suggestions show
   the reading-room page, and they don't need to file.
7. **Agent and MCP.**
   - In Rovo Chat, the clerk asks the Records Desk agent "what's due this week and what can I send today?" and
     "is the 2024 snow removal contract already public?".
   - An outside MCP client (Claude) calls the same tools.

## Screens

| Where | Module | Content |
|---|---|---|
| Request → Details sidebar | `jira:issueContext` "Records Desk" with a status lozenge (dynamic properties) | Due line with "How this was calculated", one-line summary, asks list (outcome lozenge, source), reply draft → **Review and send** modal, **Ask for clarification**, **Extend**, **Create search task**, **Stop preparing** |
| JSM Queues → Apps → Records Desk | `jiraServiceManagement:queuePage` | Today: due soon, ready to send, searches with waiting requests, look-alike requests in the last 7 days |
| Space settings → Records Desk | `jira:projectSettingsPage` | Jurisdiction (rules with citations), office closure dates, reading-room space, AI on/off, **Set up with sample data**, **Prepare open requests** |
| Portal → request | `jiraServiceManagement:portalRequestDetailPanel` (stretch) | The requester sees the statutory due date and the rule. Never unreviewed AI output |
| Confluence | native pages | Reading room: one page per released record set or published dataset |
| Rovo Chat | `rovo:agent` + `rovo:skill` + `action` | Records Desk agent for records staff |
| MCP clients | `rovo:mcp` | The same read-only tools |

## Atlassian pieces used (native first)

- **JSM:** portal, email channel, request types, queues, customers, public replies, internal notes,
  "Waiting for customer", the knowledge base linked to the reading-room space (portal deflection).
- **Jira:** Due date, issue links (a "Shares records" link type created at setup, falling back to "Relates"),
  sub-tasks (search tasks), entity properties (JQL-searchable state), labels.
- **Confluence:** the reading-room space and pages. Search uses CQL.
- **Rovo:** agent, skill and actions. MCP via `rovo:mcp`.
- **Forge:** `trigger` (`avi:jira:created:issue`, plus updates for clarification replies), `consumer` and async
  events queue, KVS (settings, the published-source cache and the model cache; no Forge SQL, D10), `@forge/llm`
  (split, match check and clarify, with quote check and fallback), UI Kit.

## Data model

- **Request** (JSM issue). It carries the legal obligation: its own due date, reply and closure. Records Desk
  state lives in issue property `records-desk`:
  `{ version, hash, jurisdiction, received, deadline: {due, state, steps[]}, events[], asks[], reply, preparedAt, stopped }`.
- **Ask.** `{ id, n, text, quote, outcome: published|shared|search|clarify|done, sources[], question?, searchTask?, edited }`.
- **Source.** `{ kind: page|dataset|request, title, url|key, why[], score }`.
- **Index:** none (D10). Matching runs in memory: published sources are cached in KVS and refreshed from the reading
  room; the asks of open requests are read with JQL over the indexed issue property.
- **Settings** (KVS): projects, jurisdiction id, closures, reading-room space, AI enabled.

## Rules the product follows

- Automatic and reversible: due date, internal note, issue property, links between requests.
- Human click: any reply, clarification or release to a requester, creating search tasks, publishing to the
  reading room, extensions.
- No legal advice. Templates use neutral wording and cite the configured rule. Jurisdictions are data with citations.
- No "AI-written" labels and no motive judgments. Look-alike detection is shown as information, never as a denial.
- Every AI output shows its source and can be edited or undone. The app works with AI off.

## Not built (on purpose)

- Redaction, fee estimates and payments.
- Exemption decisions.
- Searching department systems.
- Requester identity checks.
- Bot blocking.
- Atlassian Government Cloud.
- Multi-agency routing.
- Marketplace listing.
- Anything that sends to a requester without a click.
