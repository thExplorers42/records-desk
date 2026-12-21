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

**D10. Matching runs inside the app, deterministic first; no Forge SQL.** Published sources (reading-room pages) and the asks of open requests are matched in memory: anchor-gated TF-IDF with background IDF learned from 357,232 real Chicago requests, coverage checks for periods, and readable reasons for every verdict. Sources are cached in KVS (chunked, refreshed hourly, after a release and on demand). Open asks come from JQL over the issue property.
Rejected: Forge SQL (another schema to migrate on every install, for data Jira and Confluence already hold) and Rovo search as the matcher (not callable from a Forge function, and not explainable).

**D11. The reading room is a Confluence space, one page per published dataset or released record.** Clerks and requesters read the same pages; a JSM project can use the space as its knowledge base, so portal deflection comes from Atlassian, not from us. Without Confluence the app keeps the sources in KVS only.

**D12. Model help is bounded, and rules guard what rules do well.** Forge LLM (Claude Haiku 5.5) does three narrow jobs, each checked:
- **Split** a letter into asks that stand alone. Every quote must appear in the letter; for a numbered letter the model must cover every item, or the app's own splitter is used. A model's "specific" cannot overrule the breadth rule (an "All … Fines & Records" ask with no period and no kind of record still gets a question).
- **Check** each "already published" match against the source's description and fields. The answer can only make a verdict more careful (published → partly → related), and the requester reads the app's own sentence built from the model's short "missing" phrase. On the six-item letter this turned two wrong "published" answers (tickets by speed band, from a dataset of daily totals) into "partly published: it does not include a split by speed band".
- **Read a requester's answer** into the item it clarifies, using only details from the request and the answer. The clerk reviews; nothing is sent.
Model output is cached by content hash; if the model is off, slow or wrong, the deterministic path runs.

**D13. Anything a requester sees is sent as the clerk (`asUser`) after a click; automatic work runs as the app.** The requester's reply comes from a person, and Jira's history shows who sent what.

**D14. A token-guarded development web trigger runs the backend end to end without a browser.** It is how the golden journey was tested on the demo site (prepare, reply, search task, release, extension, clarification loop, actions). It answers only when the `DEV_TOKEN` variable is set and is removed before the production deploy (a web trigger also removes "Runs on Atlassian" eligibility).

**D15. Records Desk appears only where it is turned on.** The panel's display condition is a project property set when a project is enabled, so other projects on the site never see it.

**D16. Queues use JQL, not a custom index.** A `jira:entityProperty` index exposes `recordsStage`, `recordsOutcome`, `recordsDue`, `recordsItems` and `recordsSharesWith` (verified on the demo site), so clerks build JSM queues and filters with Jira's own tools.

**D17. Demo project PRR ("City Records Office") was created over REST** as a company-managed general service project, then set up through the app's own settings flow (enable, reading room, sample requests). D4's plan to create it from the app was dropped: creating projects needs admin scopes the product should not ask for. The fresh-install test uses a new project the same way a judge would.

**D18. Look-alike requests share one search; each keeps its own clock and reply.** Matching uses the requester's own words as well as the model's restatement, because a restatement can drop an anchor ("Narragansett & Fullerton" became "Narragansett and Fullerton"). When both requests are prepared again, both show "shared"; the group, not a leader, is the unit of work.

**D19. Release does not comment on the search task.** A comment just before closing the task triggered the site's "reopen on comment" automation. The release is recorded on the task property and history, and on each request through its reply.

**D20. The committed manifest is the production manifest.** `app/manifest.yml` has no web trigger. `scripts/deploy.sh development` adds the D14 harness for that deploy only and restores the file afterwards; `scripts/deploy.sh production` refuses a manifest with a web trigger, deploys, and runs `forge eligibility`. Production 2.0.0 is eligible for Runs on Atlassian (verified 2026-12-21 04:20 UTC). Development stays ineligible, since it carries the harness.

**D21. Answered requests leave "Due soon" and "Overdue" on the Today page.** Once every item has its answer, the statutory clock no longer drives the clerk's day. Those requests move to an "Answered" tab, which tells the clerk to resolve them in Jira.

**D22. Released pages say what period they cover.** A release page gets a "Covers: 2020 to 2025" line, taken from the request's own period. The next request that asks for an earlier year is then marked "partly published" with the gap stated, not "published".

**D23. The requester's clarification reply is read by the model, not retyped by the clerk.** When a requester answers a clarification question, the model rewrites only the items that were waiting for clarification, quoting the answer. Each rewritten item is checked again (published, shared or search), and the internal note shows what each item said before and after.

**D24. A look-alike's arrival prepares the earlier request again.** The first of two look-alike requests is prepared before the second exists, so its item reads "search". When the second arrives and shares the search, the first is queued for preparation again (`refresh`: unchanged text is no reason to skip, but a stopped request stays stopped, and items a clerk edited or closed are kept). Both then show the shared search. The second round finds nothing new, so it stops there (unit test, and `forge logs` on PRR2-6 → PRR2-3).

**D25. The PRR2 sandbox is turned off in Records Desk.** It holds the same sample requests as PRR, and look-alikes are found across every project where Records Desk is on, so re-preparing PRR linked its requests to their PRR2 copies (seven links, removed). Matching across projects stays a feature, for offices with more than one intake project.

**D26. A shared item keeps what is already published.** When an item shares a search with another request and part of it is published, the reply still links the published part and says the rest is being gathered.

**D27. A clarified item keeps its new wording when the request is prepared again.** Found by re-preparing after D24: a full preparation rebuilt items from the original letter, so the requester's answer was lost and the item asked for clarification again. The rewritten item is now rebuilt like `recheckAsk` builds it (new wording, original quote, none of the model's reading of the old wording), and matched again on that wording. Verified live: a broad request, the question sent, the requester's answer read into the item, then two forced preparations; the item stayed a search.

**D28. Setup with sample data is one click, in short steps.** The settings page runs: turn on, create the reading room, add the 25 datasets (8 pages per call), and load the 13 requests (4 per call), with progress. Each call stays well inside the 25-second limit for calls from the UI. The fresh-install test had used the web-trigger harness, which allows 55 seconds, so it would not have caught a timeout.

**D29. An answered request says whether it was answered on time.** The due-date lozenge shows "Answered on time" or "Answered late" instead of a countdown, and Extend is no longer offered. An overdue request's next step says it is overdue.

**D30. Dialogs reviewed from local renders; four fixes.** (1) Why a record or request matched is shown as phrases spelled the way the requester wrote them ("Words in common: parking tickets issued, milwaukee avenue"), not word stems ("issu"). A phrase never jumps a dropped word. (2) The extension notice is written on the server from the reason as it stands when Send is pressed, unless the clerk edited the notice; a reason typed as a sentence ("The records are stored off site.") is fitted after "because" without changing names. (3) The received date is changed through a "Change received date" button: a dialog focuses its first field, and an always-present date field opened its calendar over the explanation. (4) Letters previewed in the Release dialog keep their paragraphs.

**D31. A released page is matched on its place, date and time.** A reading-room page made by a release ("Red light camera video, Fullerton and Narragansett, 16 Sep 2019, 4:00-4:30 am") answers a later ask only if the address or intersection, the date and the time window agree. If any of them differ, the page is shown as related, and the difference comes first among the reasons ("Different times: 3:00–3:30 am / 4:00–4:30 am"). The dates in a page title say when, not what: they are left out when deciding the record type. "Video", "footage" and "recording" are one record type. "Between 4:00 and 4:30 a.m." and "at Narragansett and Fullerton" are read like the other forms.

**D32. "Same records" without a place or date needs both asks to cover each other.** Two asks with no address, date or reference in common are only "the same" if each one has at least half of the other's weighted words. Found on a forced re-prepare: "speed camera ticket revenue" was taken as the same records as "speed camera locations" (one-sided cover 0.36). The real pairs in the sample set all pass: payment methods 1.0, contracts 0.65.

**D33. A demo can be reset, and the film's follow-up request is staged.** `scripts/demo-reset.sh PRR` deletes the project's requests and the released pages, then loads the 13 sample requests again. Sample requests that were deleted can be loaded again. The film ends with a new request for footage that has just been released. No such request is in the real log (the third real requester asked for 3:00–3:30), so it is written for the demo and sent by a harness-only operation (`sendFollowUp`). It is disclosed in the film's upload text and in the README.

**D34. Real-browser pass on the signed-in demo site: four fixes.** (1) Item rows in the panel were filled grey: a UI Kit Pressable is grey by default in Jira. They are now clear until hovered. (2) Every UI Kit Text is a paragraph, and Jira gives each paragraph a 12 px top margin, so a row's subtitle sat as far from its title as from the next row. The row texts are now spans, which is also the valid content of a button. (3) The Answered tab counted down a clock that no longer runs ("Due today" in red). It now says "Answered on time" or "Answered late", as the panel does. (4) On a weekend, "overdue" counted the due day itself: on Sunday, a request due on Thursday showed "2 business days overdue". Overdue now counts the working days after the due date, up to and including today.

**D35. A published source is named once, with its address beside it.** The letter said "This is already published: Red Light Camera Locations." and then "Red Light Camera Locations: https://…". The plain-text letter now puts the address on the line under the sentence. The Jira comment links the title inside the sentence. A long ask that lists its details ("…, including. - Name … - Date …") is titled by its lead-in ("…, including…").

**D36. An item that refers back stays one ask, in its own terms.** Found on the real site: "6. The same data requested above, except for speed camera tickets" was restated as "Speed camera data: the same items requested for red light cameras, …". The model check then counted the red light dataset as part of the answer. The split rule now says that such an item is one ask, restated in its own terms, naming only its own subject. "Write it out in its own terms" on its own made the model split the item into four speed camera asks (9 items instead of the requester's 6), which breaks the requester's numbering. The check rule adds that a source about a different program, place or kind of record does not answer an item. Cache versions: split v6, check v3. All 14 sample texts were re-split and reviewed.

**D37. The Rovo agent checked on the real site; two fixes.** "Ask Records Desk in Rovo" on the Today page opens Rovo chat with the Records Desk agent and its question. The agent called the app's Get due work action and answered from the live requests. (1) The action counted answered requests as due: 15, where the Today page said 13. Answered requests are now listed apart, as requests to resolve. (2) With the Rovo panel open, the Today page is about 600 px wide, and the tab labels were cut ("Ready to sen…"). Two labels are shorter ("To send", "Shared"), the header wraps, a date in the current year is shown without the year, and the request column is wider. Answered requests under "Asked again" say "Answered on time" instead of a due date.

**D38. Requests the harness sends are queued like arrivals.** Measuring the demo showed the six-item letter sent by
`scripts/dev.sh sendLetter` was never prepared: the harness runs as the app, and the trigger's `ignoreSelf` drops the
app's own events (on purpose, so the app's own edits do not loop). The harness now queues the same "prepare" message
the trigger queues for a request a person or an email sends. The settings page's "Send the six-item letter now" runs
as the user, so the trigger fires as for any request; that path is unchanged.

**D39. A match with released records says what agrees, and names the records.** On the live site the film's
follow-up request matched the released footage page, but the reasons said only "It covers 2019 only." and "Words in
common". (1) A released page's match now lists what agrees first ("Same intersection: Fullerton & Narragansett",
"Same date: 16 Sep 2019", "Same time: 4:00–4:30 am"), from the same helper that explains request-to-request matches;
the coverage note is dropped when a date already agrees, and street names are not repeated as words in common.
(2) A search task, and the page published from it, is titled with the place, date and time its item names ("Red
light camera video footage, Fullerton & Narragansett, 16 Sep 2019, 4:00–4:30 am"), not just "Red light camera video
footage", so the reading room and the next requester's reply say which records. (3) "Fullerton Ave and Narragansett
Ave" (both sides named as streets, no "at") is read as an intersection, and "16 Sep 2019" (the app's own date format)
as a date. Tests cover each.

**D40. Submission kit.** The README opens with the one-line pitch and a user-flow diagram, and "How it works" has the
architecture diagram (Mermaid, rendered and checked with mermaid-cli 12.2; node labels use Mermaid markdown strings,
which wrap the same way in any font, so GitHub's rendering matches the exported PNGs). The scripts no longer contain
local paths: credentials come from an env file named by `RECORDS_DESK_ENV`, and the data scripts find their folders
relative to themselves. Every number in the README, Devpost text and film comes from DATA.md (sourced) or from the
measured run in DEMO-NUMBERS.md.

**D41. Released files are attached to the reading-room page.** The measured run's logs showed "Attach files to page
failed (401): scope does not match": the published page listed the files but did not carry them, because the
manifest had no Confluence attachment scope. Added `read:content-details:confluence` and `write:attachment:confluence`
(the granular scopes the attachment endpoint requires), deployed with the major-version approval, and upgraded the
site installation (`forge install --upgrade`; on another site, an admin approves the update in Manage apps).
`scripts/deploy.sh` now passes extra flags (such as `--approve MAJOR_VERSION_RULE`) to
`forge deploy`. The measured journey now checks the page's attachments.

**D42. MCP checked from a real client; tool errors say what to do.** With the tools turned on, an MCP client listed
the five tools and called each one on the demo site. Before the first Rovo chat after the 6.0.0 upgrade, the four
that read Jira as the person failed with NEEDS_AUTHENTICATION_ERR, and the tool said "could not answer that just
now. Try again in a moment", which was wrong advice. After one question in Rovo chat, all five answered. A tool now
says "Records Desk cannot read Jira as you yet. Ask the Records Desk agent one question in Rovo chat, then try
again." We did not fall back to reading as the app: a records office's requests hold personal data, and a tool must
not show anyone a request they could not open in Jira. Each action's log line now also names the caller's context
fields (names only, never values), so the logs show which calls came from Rovo chat and which from an MCP client.

**D43. The reading-room page links the released files.** In the real-browser check, the published page named the
file as plain text, so a reader saw the name but had to find the attachment themselves. The page's "Files" line now
links each name to the attachment (Confluence's own `ac:link` to `ri:attachment`), so one click opens it. If
attaching fails, the page is saved again with plain names and the log says why, so a page never links a file that is
not there. Tests cover both bodies.
