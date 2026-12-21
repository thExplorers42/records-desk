# JUDGING PLAN

> Written before the build (21 Dec, 05:33 UTC). Corrected on 21 Dec after the final review: no Forge SQL (D10), the
> setup button is "Set up with sample data", and the panel line below is what ships. README.md and DECISIONS.md win.

**Category:** Apps for Business Teams, as assigned in BRIEF.md. A public-records office is a back-office
team, and the app runs on the JSM and Confluence an office already owns.

**Bonus prizes (an entry can win at most one):**
1. **Best Agents (primary).** The `rovo:agent` "Records Desk" for records staff, a reusable `rovo:skill`
   (`records-triage`), and reusable `action` modules that any Rovo agent can call.
2. **Best app with Atlassian MCP (also entered).** The same read-only actions are exposed through `rovo:mcp`,
   with `app.rovo` metadata. An open `SKILL.md` lets third-party agents (Claude, ChatGPT, Cursor) use them.
3. **Teamwork Graph: stretch only.** A `graph:connector` that puts an agency's open-data catalog into the graph,
   so Rovo Search finds already-published datasets. Built only if everything above is done and solid.

Not targeted: Best Marketplace app (it needs a listing, which we did not do in the time available).

The tie-break order is Tech, Design, Impact, Innovation, Presentation. Judges may stop at 5 minutes, so the
golden journey runs in the first 2 minutes of the video.

## Technological Implementation (20%): "genuine, working, non-trivial when tested"

What a judge does:
1. Installs from the link.
2. Opens their service project's **Space settings → Records Desk** and clicks **Set up with sample data**. These are real City of Chicago request texts.
3. Within about a minute each request has a due date and a prepared review.

Why it is non-trivial and genuine:
- **Statutory deadline engine.**
  - Calendars and rules are data, with a citation for every rule.
  - Supports pause, restart and none for clarifications, plus extensions and acknowledgments.
  - Validated on real data: the Illinois calendar reproduces the City of Chicago's own logged due date for **74.2% of 473,433 requests**.
  - 200 real date pairs are a regression test.
- **Explainable matcher.**
  - TF-IDF cosine gated by anchors (addresses, reference numbers, years).
  - Built for a measured fact: **46% of near-identical Chicago requests ask for different records** (a different address, date or case number). A plain similarity score would wrongly merge them.
- **Bundle splitting.** Forge LLM output is accepted only when every ask quotes the request verbatim; otherwise a deterministic splitter runs. The app still works with AI off.
- **Many Atlassian surfaces, all real:**
  - JSM: requests, public replies, internal notes, statuses, Due date.
  - Jira: issue links, sub-tasks, entity properties.
  - Confluence pages.
  - A Rovo agent with skills and actions, and MCP tools.
  - Forge `trigger`, async events (queue and worker), KVS, LLM and UI Kit.
- **Correct under real conditions:**
  - Preparation is idempotent (content hash).
  - Triggers can arrive up to 3 minutes late, so the panel also prepares on open.
  - Errors are readable, and empty and loading states are designed.
  - `forge lint` is clean, unit tests pass, and the production install was walked by hand on the demo site
    (submission/proof/production-walkthrough-2026-12-21.txt).

## Design (20%): "complete, coherent product experience"

What a judge sees:
- **One calm panel in the issue's Details sidebar.** It answers the clerk's first question, "what do I do with this,
  and by when?": *"Due Tue 29 Dec 2026 · 5 business days left"*, then *"Partial answer ready"* and *"6 items: 1 already
  published, 1 partly published, 4 need a search"* (as on production). A reply is only called an answer when it answers every item.
  - Every AI-made item shows its source: the quoted sentence, the matched page or request, and why.
  - Every item can be edited or undone.
  - Nothing reaches the requester without a preview and a click.
- **A "Records Desk" page under JSM Queues** for the morning:
  - what is due soon, what is overdue, and what must be answered or extended today;
  - answers ready to send (a reply that answers every item), apart from partial answers and acknowledgements;
  - searches that several requests are waiting on (due by the earliest legal deadline);
  - look-alike requests arriving under different names.
- **A settings page** with sensible defaults and a one-click sample.
- **Confluence reading room** pages that are ordinary, readable pages.
- **Standard Atlassian language and components** (UI Kit), with no metaphors in the product UI. Empty, loading
  and error states are written for a first-time user.

## Potential Impact (20%): "credible, specific case for a real problem for a real audience"

- **The user** (USER.md): a records officer at a mid-size city, county or university that already runs JSM.
  The pain is sourced and dated:
  - MIT Technology Review, Nov 2026: AI-assisted requests are 2× longer, and 83% ask for long lists.
  - Albuquerque: +59% in a quarter.
  - Sequim, WA: 13 look-alike requests under different names.
  - Washington: about $265 per request.
- **Measured on the City of Chicago's own logs (363,559 requests):**
  - 11.4% are near-copies of a request the same department got in the previous 30 days, and about half of those
    come from a different person.
  - 13.7% of free-text requests mention a topic the city already publishes as open data. This is a keyword
    heuristic and is labelled as one.
- **The Today page shows the counts from the actual run:** due soon, overdue, to answer or extend today, answers
  ready to send, shared searches and waiting requests. There is no before/after comparison.
- **Honest positioning.** Incumbents already sell duplicate detection and deflection. We claim only the
  combination we demonstrate, natively in JSM and Confluence:
  - asks split out of bundled requests;
  - work pooled across requesters;
  - each requester's clock and reply kept separate.

## Innovation (20%): "creative, novel, different"

- **The ask, not the request, is the unit of work.** AI-drafted requests bundle many asks. Records Desk splits
  them, answers the published ones now, pools the rest with other requesters' identical asks into one search,
  and keeps each requester's statutory clock and reply separate. That last part is a legal requirement that
  generic duplicate-closers get wrong.
- **Work moves to the moment of arrival, and to the AI.** Each request is prepared as it lands; the clerk reviews
  and can take over at any step. (Pitch only: the "Skydive" idea of an agent you can take over at any moment.)
- **Release to one, publish to all, wired into JSM's own deflection.** Each release becomes a reading-room page in
  the Confluence space JSM uses as its knowledge base. The portal then suggests it to the next person before they
  file, so every release shrinks future intake.
- **Moment in the first 30 seconds:** a 3-page AI-drafted request turns into seven asks with sources. Three
  already have answers, and two join a search that two other people's requests are already waiting on.

## Presentation (20%): "end to end; problem, who, why; easy to follow"

- A story-first video under 3 minutes, using the `story-first-demo-film` skill:
  - a records officer on a Monday morning after an overnight wave of requests;
  - the pain;
  - the shift;
  - proof on the live demo site;
  - payoff.
- One golden journey end to end, with the bonus segment (Rovo agent and MCP tool call) shown live, with proof in `forge logs`.
- Real numbers only. An architecture diagram, and a README with a runnable setup.

## Evidence checklist (filled during the build)
- [ ] Fresh install on the demo site runs the golden journey with no errors
- [ ] `forge lint` clean
- [ ] `forge logs` shows Rovo actions invoked by the agent, and by an MCP client
- [ ] Unit tests pass (`npm test`)
- [ ] Demo numbers recorded from the actual run (DEMO-NUMBERS.md)
