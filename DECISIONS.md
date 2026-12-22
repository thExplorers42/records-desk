# DECISIONS

Each entry: the decision, the reason, and what was rejected.

## 2026-12-21

**D1. Differentiate on records law, not on generic triage.**
The competition list has about 25 entries that do "triage + find duplicates + draft a reply" for Jira issues, and none for public records. A generic duplicate finder closes duplicates. In public records you cannot close a duplicate: every requester is owed their own lawful response by their own deadline. So the product shares the *work* across matching requests while keeping each request's *obligation* (clock, reply, closure) separate. That domain rule is the core of the design.
Rejected: a general "smart triage" panel, which would look like every other entry.

**D2. Forge LLM is usable on this developer account.** Spike on 2026-12-21: `@forge/llm` `chat()` with `claude-haiku-5-5` answered in 835 ms (including `list()`), 22 tokens. Response `content` is an array of text parts, not a string, so the client must handle both. Use Haiku 5.5 for extraction (cheap, $0.50 / $2.50 per 1M tokens) and Sonnet 5.5 only where wording quality matters (requester-facing drafts). The $1/hour cap for unpaid apps is far above our need.

**D3. App name "Records Desk"; one Forge app; Jira required, Confluence optional.** Calm, literal name that matches the product rules (no gimmick names in the UI). The reading room must live in Confluence because JSM's knowledge base *is* Confluence, so portal deflection comes free. Cross-product access needs multi-app compatibility (Jira required, Confluence optional). (An earlier note here said multi-app apps can only be listed as paid; it had no source and is withdrawn. Marketplace is not targeted.)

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

**D44. A reply is called an answer only when it answers every item.** The final review found "Reply ready" on every
request, including ones where nothing could be answered yet; a records officer reads "ready" as "the answer is ready",
and under Illinois FOIA a holding reply is not a response (comply, deny or extend within 5 business days,
5 ILCS 140/3(d)-(e)). The stage key stays `ready` (JQL `recordsStage = ready` keeps working), but its label now says what
the waiting reply does (`replyKind` in core/state.js): **Answer ready** (every open item is published and linked),
**Partial answer ready** (some items, or parts of them, are linked; the rest need a search), **Acknowledgement ready**
(nothing is published yet; it says when the office will respond) or **Question ready** (it only asks the requester to
narrow the request). The next-step line says what is still owed by the due date and offers the extension notice while the
rule still allows one. The Today page counts only full answers ("answers ready to send") and adds "to answer or extend
today": requests due today with records still to find, where the extension notice must go before the original due date
passes (5 ILCS 140/3(e)-(f)). The Rovo/MCP `get-due-work` result has `next`, `answersEveryItem` and `dueToday`, and its
summary never counts an acknowledgement as an answer. Rejected: renaming the stage keys (breaks saved JQL filters).

**D45. Partly published items are counted and labelled as such.** The panel said "6 items: 1 already published, 5 need
a search" while the pitch said "1 published, 3 partly published, 2 to search". Items to search where part is already
published now count apart (`itemCounts`, `summaryLine` in core/outcomes.js, shared by the panel, the Today page, the
internal note and Rovo), and their lozenge reads "Partly published" with the source and "the rest needs a search". The
six-item letter now reads "6 items: 1 already published, 3 partly published, 2 need a search", as the pitch says.

**D46. The Today queue page shows only in projects where Records Desk is on.** `jiraServiceManagement:queuePage` now has
the panel's display condition (`entityPropertyExists` on the project property `records-desk-project`, which turning a
project on sets and turning it off deletes). The module docs do not list `displayConditions` for the queue page, but the
manifest schema accepts it (`forge lint` clean); it is checked in the browser on another team's service project.
Before, every service project on a site got a "Records Desk" queue entry that only said it was off.

**D47. Production replaces development on the demo site; the reset works without the harness.** Judges install
production, so production is what the demo site runs now: development was uninstalled and production installed for
Jira and Confluence (21 Dec, 11:20 UTC), then set up from Space settings → Records Desk with one click, as a judge does.
Production has no web trigger, so `scripts/demo-reset.sh` now deletes the requests and released pages over REST and
clicks "Check for new pages" and "Load 13 sample requests" on the settings page in the shared browser.

**D48. Forge LLM quota: one judge run costs about three cents, so sample results are not pre-seeded.** The quota is
$1.00 an hour across every installation of the app (docs: forge-llms-api-pricing.md). Haiku 5.5 costs $0.50 / $2.50 per
million input / output tokens. Counted exactly on production (21 Dec, from `forge logs -e production`; DEMO-NUMBERS.md
section 1): setup made 13 splits and 6 checks, the six-item letter 1 and 1, the portal follow-up 1 and 1. That is 23
calls, 34,939 input and 5,502 output tokens, $0.031, so the cap covers about 32 judge runs an hour. Rovo and MCP make
no model calls, and the letter sent again and Prepare again made none (the cache). Several judges in the same hour stay
far below the cap, so the condition for building demo data from stored results does not hold. Pre-seeding was also
rejected on cost: the check cache is keyed by each site's own Confluence page ids, so seeding would need re-keying per
site to save three cents. If the quota is ever reached, every step falls back to the rules, and the panel footer says
"items read by rules, not the Forge LLM". Forge LLM has no free allowance, so the developer account must keep billing
in place through judging (BLOCKERS.md #6).

**D49. The six-item letter's stray "f" is removed.** The logged text starts "f1. A list of all red light camera
locations"; on the hero screen it reads as our typo. The "f" is removed and the edit is recorded in the sample's
`source.edit` and DATA.md; nothing else in any request text was changed.

**D50. The settings page's six-item letter queues its own preparation.** In the production walkthrough (21 Dec, 11:37
UTC) the letter sent from Space settings → Records Desk was never prepared. The app creates that request (as the person,
through the JSM API), so Jira's event for it is self-generated, and the trigger's `ignoreSelf` filter drops every event
an app's own API call causes (Forge docs, events-reference/product_events). The development harness had hidden this:
it queued the letter itself. `sendSampleLetter` now queues the same job the trigger queues for a request that a person
or an email sends; portal and email requests still arrive through the trigger. Fixed in production 3.4.0. The panel
footer now also says "items read by rules, not the Forge LLM" when a request was read without the model (AI turned
off, or the hourly Forge LLM quota reached), instead of saying nothing.
Every other place where the app itself writes to a request was checked against the same trap: loading the samples,
"Prepare again" (panel and Rovo), received date, track, turning a request off and on, sending a reply or an extension
notice, and releasing records each queue their own job or save the request's state directly, so none waits for the
trigger. The app's own comments, due-date edits and transitions are dropped by `ignoreSelf` on purpose: that is what
stops the app from reading its own reply as the requester's answer.

**D51. An overdue request is not told "by the due date", and is not offered an extension.** Walking production showed
PRR-146 (1 business day overdue) saying "1 item still needs a search by the due date", and offering **Extend**. Illinois
lets a public body extend by 5 business days only with a written notice sent within the original 5 business days
(5 ILCS 140/3(e)-(f)); the deadline engine already refused a late extension, so the button led to an error. Fixed in
two steps: 3.6.0 (12:41 UTC) drops "by the due date" once the date has passed, in the panel and in the Rovo/MCP summary
(an overdue request is counted only as overdue); 3.7.0 (12:47 UTC) hides Extend in the panel and on the Today page once
the date has passed, for any rule whose notice must go by the original due date (`extension.noticeBy`). Rules without
that limit keep the button. Checked on production: PRR-146's buttons are "Review and send reply, Prepare again, Stop";
a request with 5 business days left still has Extend. Two unit tests cover it (72 in all).

**D52. The gallery and the Rovo and MCP proof are re-taken on production.** The final review asked for proof on the
install judges get. The gallery's five images now show production (no DEV badge), the six-item letter's counts as
production gives them (1 already published, 1 partly published, 4 need a search), and a follow-up raised in the
customer portal ("via Portal", with the signed-in account's name and picture blanked). The letter in image 1 still
says "via API": the settings button sends it through the JSM API, and the caption says so. To re-take it, the earlier
letter (PRR-160) was deleted so the new one (PRR-163) would not be matched to it as the same records; PRR-163's reply
is left unsent. The Rovo agent answered three questions with three different actions, and an MCP client called all
five tools under their production names; both are in submission/proof/. Image 1 is cropped above Jira's own "Agent
sessions" box; image 4 still shows it, because the panel's buttons sit level with it and a crop above it would cut the
item. The Today table wraps request keys and dates when Rovo chat is open beside it. It stays legible, so it is left
as it is.

## D53 (2026-12-21 16:40 UTC): the panel shows what Jira holds straight after an action
Found while walking production for USAGE-E2E.md (3.7.0): after **Extend** on PRR-154 the panel warned "The Due date
field says 2026-12-24; the legal due date is 2027-01-04." although Jira already held 2027-01-04 (the view was drawn
from the issue read before the write), and after **Turn on for this request** the footer kept "Prepared 5 hours ago"
(the result lacked the `preparing` flag, so the panel did not wait for the new preparation). Fix: syncDueDate puts the
written date on the issue object it was given; mutate() returns `preparing`. Tests 72/72, forge lint clean, production
3.8.0 deployed 16:40. Not clicked again on production (the walk was stopped at the user's request at 16:55).

## D54 (2026-12-21 23:10 UTC): new screens, a first-run tour, and the name "One Search"
The user asked for a UI that reads in one glance and looks like an established app, and renamed the app to **One Search**.
What changed per screen is in UI-UPGRADE.md. Choices worth keeping:
- **Charts only where they beat a sentence:** due-by-day and open items on the Today page. The shared-search map is our own
  component in UI Kit's `Frame`, with a table as fallback.
- **The tour is stored per account** (`tour:<accountId>` in Forge storage) and marked when shown, so nobody sees it twice.
- **Seeded requests carry plain requester labels** ("Newsroom", not "Newsroom (sample 07)"). Provenance is in README and DATA.
- **Rename:** titles, agent, MCP server and copy in the manifest, and the registered name through the GraphQL API
  (`updateAppDetails`). Repo, app ID, project keys, module keys and storage keys keep "records-desk", so installs, data and
  the MCP switch are untouched. Older entries and proof files keep the old name because they record what was on screen.
- The development install no longer exists on the demo site, so development proves only the build; screens were checked on
  production (3.9.0, then 3.10.0 with the new name).

## D55 (2026-12-21 23:41 UTC): the polish pass removes more than it adds
The user set a gate: nothing messy, unfinished or haphazard. Production 3.12.0 drops the open-items chart, three of six
tabs, two table columns, the panel's progress tracker and the settings page's fact boxes, because each repeated something
already on the screen. "Asked again" went with them: look-alike pairs show in the request panel and in Shared searches.
Details in UI-UPGRADE.md. No new scopes, no reinstall.

## D56 (2026-12-22 01:20 UTC): the agent starts a shared search, and Rovo's own card is the confirmation
The user chose Best Agents as the one bonus. The agent now does the app's core job in chat: overlaps, a plan, a yes, one task.
- **Two actions, not one.** `plan-search` reads; `start-search` creates and is declared a create action, so Rovo shows its review card.
  Checked on production: a card for `start-search`, none for the read actions.
- **The card must be readable.** Its first version showed a plan ID, which nobody can check. It now names the requests and the records.
  The app compares both with the plan it showed that person (30 minutes, one use) and refuses anything else.
- **MCP stays read-only** (five tools), so no other client can create a task.
- The film shows this run in its first minute. Proof: submission/proof/rovo-shared-search-production-2026-12-22.txt.

## D57 (2026-12-22 02:00 UTC): a search that finds nothing has its own ending
With no file attached, Release told people "the records are ready" and could publish an empty page. Production 3.19.0:
no file, no Release (the server refuses too). The task offers **No records found** and shows each reply before it is sent.
The reply only says that nothing was found: it is not a denial letter. With a file attached the screen is unchanged.
Checked on production in PRR2 (one search for two requests, and one release with a file); test items deleted, PRR untouched.
A request made in Jira without a request type cannot receive released files (Jira's customer API answers 404).
