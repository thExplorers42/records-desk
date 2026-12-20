# DECISIONS

Each entry: the decision, the reason, and what was rejected.

## 2026-12-21

**D1. Differentiate on records law, not on generic triage.**
The competition list has about 25 entries that do "triage + find duplicates + draft a reply" for Jira issues, and none for public records. A generic duplicate finder closes duplicates. In public records you cannot close a duplicate: every requester is owed their own lawful response by their own deadline. So the product shares the *work* across matching requests while keeping each request's *obligation* (clock, reply, closure) separate. That domain rule is the core of the design.
Rejected: a general "smart triage" panel, which would look like every other entry.

**D2. Forge LLM is usable on this developer account.** Spike on 2026-12-21: `@forge/llm` `chat()` with `claude-haiku-5-5` answered in 835 ms (including `list()`), 22 tokens. Response `content` is an array of text parts, not a string, so the client must handle both. Use Haiku 5.5 for extraction (cheap, $0.50 / $2.50 per 1M tokens) and Sonnet 5.5 only where wording quality matters (requester-facing drafts). The $1/hour cap for unpaid apps is far above our need.

**D3. App name "Records Desk"; one Forge app; Jira required, Confluence optional.** Calm, literal name that matches the product rules (no gimmick names in the UI). The reading room must live in Confluence because JSM's knowledge base *is* Confluence, so portal deflection comes free. Cross-product access needs multi-app compatibility (Jira required, Confluence optional). Caveat noted: multi-app apps can only be listed on Marketplace as paid apps.

**D4. Sandbox project PRR2 created** (company-managed general service project) to learn JSM behaviour through the API. PRR itself will be created by the app's own setup flow, so the judge's fresh-install path is the path I test.

**D5. Bonus targets: Best Agents first, MCP second, Teamwork Graph only as a stretch.** A submission can win at most one bonus prize (hackathon rules). Best Agents fits best: a `rovo:agent` for clerks plus reusable `rovo:skill` and `action` modules other agents can call. The same read-only actions are exposed through `rovo:mcp` (with `app.rovo` metadata, required from 5 Jan 2027) and an open SKILL.md for third-party agents, which is cheap once the actions exist.
Rejected: `rovo:agentConnector` (the "assignable" remote agent). It needs an A2A server outside Forge, or Forge Container services. Containers have no free allowance and are provisioned per install at our cost, which would mean billing on every judge's site, a Docker pipeline, and more failure modes.

**D6. Requests are worked on arrival, and the clerk can take over at any step.** A Forge `trigger` on `avi:jira:created:issue` (filtered to configured projects) feeds an async queue that prepares the request:
- splits it into asks;
- matches each ask against published records and open requests;
- sets the statutory due date;
- drafts a reply.

Trigger events can arrive up to 3 minutes late (platform behaviour), so the issue panel also prepares on open. Preparation is idempotent, keyed by a content hash.
Rejected: a Rovo agent in Automation as the main pipeline. It needs a rule set up by hand on every site, and agents run from automation cannot call CREATE/UPDATE actions.

**D7. Deadlines are computed in the app and written to Jira's own Due date field.** Each jurisdiction is data, with a citation for every rule:
- the period and day type;
- the holiday calendar;
- extensions;
- the clarification effect (none / pause / restart);
- acknowledgment.

The engine explains each step ("skips Fri 25 Dec, Christmas Day"). It is validated on real data: the Illinois calendar (federal holidays, Lincoln's Birthday and Pulaski Day) reproduces the City of Chicago's own logged due date exactly for 74.2% of 473,433 requests. A further 4.9% match the extension (10 business days) or commercial (21) rules. Tests run on 200 real pairs, 150 of which span holidays.
Rejected: JSM SLA goals as the legal clock. There is no public API to create SLA goals. Statutory business days with holiday calendars and clarification pause or restart rules don't map cleanly onto SLA calendars, and setting them up would be a manual admin step on every site. The native Due date still drives queues, JQL and filters.

**D8. Never label a request as "AI-written" or judge the requester's motive.** Records laws are generally motive-neutral, and requesters may use any tool. The product makes long, bundled and repeated requests cheap to answer. It does not police them.

**D9. A human confirms before anything reaches a requester.**
- Automatic, and reversible from the panel: the due date, internal notes and links between requests.
- Human click required: any reply, clarification or release to a requester, and publishing to the reading room.
