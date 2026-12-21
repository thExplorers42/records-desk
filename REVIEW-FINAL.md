# Records Desk: final judge-style review (Codegeist 2026)

> **Status, 21 Dec 2026, 13:10 UTC:** the review below is kept as written. Since then production replaced development
> on the demo site and was walked by hand (submission/proof/production-walkthrough-2026-12-21.txt), and the fixes
> listed here are in (DECISIONS.md D44–D52), except the installation link and the film, which are the coordinator's
> (DONE.md "Steps left"), and a timed manual "before" for the letter, which was not measured, so it is not claimed.

Reviewer: an independent pass, read cold, the way a Devpost judge would read it. Date: 21 Dec 2026 (deadline 22 Dec, 20:00 UTC).
Read: `codegeist-context/JUDGING.md`, `codegeist-context/hackathon/hackathon.md`, `apps/SHARED-BRIEF.md`, `apps/FINISH-PLAN.md`; the app's README, DONE, STATUS, BLOCKERS, BRIEF, JUDGING-PLAN, USER, SPEC, DATA (skim), DECISIONS (skim), DEMO-NUMBERS, all of `submission/` (DEVPOST, DEMO-SCRIPT, JUDGE-INSTALL, proof/, gallery/) and `app/manifest.yml`; a skim of `app/src` (`index.js`, `forge/api.js`, `forge/setup.js`, `sample/requests.json`); `.dev/ui/*.txt` and `.dev/real/*`. I ran `npm test`: 68 of 68 pass.

## Verdict in one paragraph

This is an honest, well-grounded entry, and its quality is above what an unnamed panel usually sees in Business Teams. It has a precise reframing ("the request isn't the unit of work; the ask is"), a measured finding that justifies the design (11.4% near-copies in 363,559 Chicago requests, and in 46% of those pairs a number differs, so a duplicate-closer would be wrong half the time), verbatim real request texts, and a deadline engine checked against 473,433 logged due dates. The build is native and non-trivial: a trigger, a queue and a worker; Forge LLM gated by quote-checking, with a rule-based fallback; anchor-gated TF-IDF; JQL-indexed properties; a Confluence reading room; and a Rovo agent plus `rovo:mcp`. The bonus surfaces were actually called by real clients, which most entries cannot show. What holds it back is what a judge can verify. **The production version has never been installed anywhere.** The MCP proof says so itself (`submission/proof/mcp-tools-2026-12-21.txt:4`), and the fresh-install test, the journey, the gallery and the Rovo/MCP proof all ran on the **development** install. **There is no install link and no film.** The product's own triage signal is also blunt: every request reads "Reply ready", including those that need a search, and the panel's summary line contradicts the pitch's headline numbers. Fix the production install, the link and the film, and it can place in its category.

## Scores (1–5, 20% each; tie-break order Tech > Design > Impact > Innovation > Presentation)

| Criterion | Score now | Ceiling with the fixes |
|---|---|---|
| Technological Implementation | **4** | 5 |
| Design | **4** | 5 |
| Potential Impact | **4** | 4–5 |
| Innovation / Idea | **4** | 4–5 |
| Presentation | **3** (no film, no link; the script and the README are a 4–5 on paper) | 5 |

### 1. Technological Implementation: 4

**What a judge sees.**
- `app/manifest.yml`: a trigger on created/updated/commented issues (l.20–29), an async `consumer` (l.30–33), an issue panel scoped by a project property (`entityPropertyExists`, l.44–47), five JQL search aliases (l.49–68), a JSM queue page, a project settings page, a Rovo agent with a skill and 6 actions, `rovo:mcp` with 5 read-only tools, and Forge LLM.
- `index.js:16–34`: events from projects that are not enabled are dropped before any work, and only content changes re-queue. The worker splits long batches into new jobs before the timeout (l.50–58) and rethrows only on 429/5xx, so the queue retries transient errors. This is careful engineering.
- The production manifest carries no web trigger. `scripts/deploy.sh` injects the dev harness for development only and refuses a production deploy that has one. The CRA Desk review flagged exactly this kind of test plumbing; here it is already handled.
- Proof files are concrete: a journey transcript read back through REST, `forge logs` lines with invocation ids, 5 MCP tools listed and called with full answers, model timings over 82 + 47 calls, and Runs-on-Atlassian eligibility for production 3.1.0.

**What holds it below 5.**
- **Production 3.1.0 is not installed on any site.** `mcp-tools-2026-12-21.txt:4`: "Production 3.0.0 has the same rovo:mcp module; it is not installed on this site." The PRR2 "fresh install" (DONE.md l.10) was the development environment. Judges get production. Production-only differences have never been exercised: tool names without `_development`, the first-use consent, the Confluence connection prompt on install, and the scopes approval.
- **The measured journey is driven by the dev harness as the app user** (`golden-journey-rerun…txt:5`, "Development environment (dev harness)"; `forge/api.js:8–13` forces `asApp`). Only one release was made by a person in the browser (`PRR-115`, 07:31, in the same proof file). The person path (`asUser`: Send reply, Release, Extend) has no proof file of its own.
- The headline "ready in 1.8 s" (README l.228, DEVPOST l.81) is a **cached** run. It is disclosed, but a skeptical judge reads leading with the cached number as cherry-picking. The honest number is the one beside it: 4.4 s uncached through the JSM API (README l.227).
- The scopes are broad for what a judge sees (`manifest.yml:253–271`: `manage:jira-configuration`, `manage:jira-project`, `manage:servicedesk-customer`, `write:confluence-space`). They are needed for one-click setup (link type, space, sample customers), but nothing explains them.

**Fixes to reach 5.**
1. Install production through the distribution link on a clean site (a second `forge site provision` site, or PRR2 after uninstalling development). Walk JUDGE-INSTALL.md by hand, as a stranger would, including Rovo and MCP against the **production** tool names. Save it as `submission/proof/production-install-<date>.txt` with `forge logs -e production` lines.
2. Add one proof file for the person path: a reply sent and a release made from the browser, with the `forge logs` lines. One screenshot pair is enough.
3. Lead with the uncached number everywhere (4.4 s). Keep the cached 1.8 s as a footnote or drop it.
4. Add a three-line "Why these permissions" to JUDGE-INSTALL.md (setup creates the "Shares records" link type, the reading-room space and the sample customers).

### 2. Design: 4

**What a judge sees.**
- `submission/gallery/1-letter-prepared.png`: the panel answers "what and by when" at once ("Due Tue 29 Dec 2026", "5 business days left", "Illinois FOIA · 5 ILCS 140/3(d)", **How?**, then "Reply ready" with one primary button, then the items with lozenges). It is native UI Kit and calm.
- `2-release-to-each.png`: the best screen. It shows two personal letters previewed side by side, "Nothing else in their request changes", and an opt-in publish checkbox that says why it exists. The human gate is visible and honest.
- `.dev/ui/settings-fresh.txt`: one-click setup with a 4-step checklist, the City's disclaimer, the law stated in plain sentences with citations, and JQL examples. This is a good first-run experience.
- Item dialog (`.dev/real/m31-item.txt`): the requester's words, the outcome, why, coverage ("It covers July 1, 2014 to the present…"), and "Checked … by the Forge LLM". Every AI result has a source.

**What holds it below 5.**
- **"Reply ready" on everything.** The Today page reads "12 due within 5 business days / 12 replies ready to send" (`5-rovo-and-today.png`). The Rovo answer says "all of them have a reply ready" and, for an overdue request, "Ready to send: Yes (1 item needs a search)". When 100% of requests are "ready", the tile stops meaning anything. A records officer will also read "ready" as "the answer is ready", when most of these drafts are holding replies. Illinois requires compliance or denial within 5 business days, so a holding reply is not a response. The product's most important signal is muddled.
- **The panel's summary line contradicts the pitch.** The panel says "6 items: 1 already published, 5 need a search" (gallery 1). README l.228, DEVPOST l.81–82 and the film script (beat 4) all say "1 published, 3 partly published, 2 to search". Partly published sits under a **Search** lozenge with a grey sub-line. The differentiator (the named gap) is invisible at a glance.
- **Every gallery image shows the development install**: the "DEV" badge (gallery 1, 4; disclosed in `gallery/README.md`), "raised this request **via API**" (gallery 1, 4), and Jira's "Agent sessions" panel. "Via API" tells a judge the demo requests were scripted, not emailed. The pitch says "by email or the portal".
- **The verbatim letter starts with "f1."** (`sample/requests.json`, `letter-6`; gallery 1). It is faithful to the log, but a judge reads it as a typo on the hero screen.
- **Possible UI outside PRR:** `jiraServiceManagement:queuePage` (`manifest.yml:69–75`) has no display condition, unlike the panel. Every JSM project on a judge's site will likely get a "Records Desk" queue entry that says "Records Desk is off for this project" (`.dev/ui/today-off.txt`). The empty state is calm, but it is still clutter on other teams' projects (the coordinator's SHARED-BRIEF note). DECISIONS D15 covers the panel only. Nothing shows this was checked in the browser on another app's project.
- **Demo strings baked into production:** the agent's conversation starter "Has anyone else asked for red light camera video at Fullerton and Narragansett?" (`manifest.yml:105`) ships to every customer.

**Fixes to reach 5.**
1. Split the stage: **"Answer ready"** (every item is published or clarified) vs **"Acknowledgement ready"** (items still need a search). Make the Today tile count answers only, and add "extension notice due today" where the rule allows one. This is one change in `core/view.js` / `core/state.js` plus the label strings. The Rovo and MCP answers follow automatically.
2. Make the panel summary line "1 published · 3 partly published · 2 to search", and give partly published items their own lozenge ("Partly published", subtle) instead of "Search".
3. Re-take gallery 1, 2, 4 and 5 on the **production** install (no DEV badge), with a request that arrived by **email or the portal**, not via API (send one from a plus-addressed variant or create it in the portal as a customer). Collapse "Agent sessions" in the crop.
4. Strip the stray leading "f" from the letter (note it in DATA.md as the only edit), or pick a crop that starts at "1.".
5. Open another team's JSM project (SDL or AVR2) in the browser and check the queue sidebar. If the queue page shows there and the pack docs list a display condition for `jiraServiceManagement:queuePage`, add the same `entityPropertyExists` condition. If not, keep the empty state and note it in DECISIONS.
6. Replace the Fullerton conversation starter with a generic one ("Is anything already published that answers PRR-12?") or something rule-based.

### 3. Potential Impact: 4

**What a judge sees.** A named job (FOIA coordinator, city clerk, records custodian) with real, dated voices (Milan MI, Ann Arbor, Albuquerque, Sequim WA, Chautauqua County; USER.md l.40–61). Scale numbers come from DOJ OIP, JLARC and MIT Technology Review. A legal constraint shapes the design ("look-alike requests can share the work, never the obligation", USER.md l.66). The "not for" list is honest (smallest towns; Gov Cloud). The competitive position is stated in USER.md l.83–91.

**What holds it below 5.**
- **"Do records offices run JSM?"** USER.md l.18–19 admits the evidence is IT service desks, not records offices. A judge will ask this, and nothing on the Devpost page answers it.
- **No measured "before".** All the timings are the app's. There is no stopwatch number for an officer reading the six-item letter, checking the data portal and drafting the reply by hand.
- **The flood framing is not in the demo.** The pitch opens with AI-drafted bulk requests (BRIEF.md; DEVPOST l.25–27), but every demo request is an older human-written Chicago request, and nothing shows a burst. That is honest, but the link from "AI flood" to "what is demonstrated" is implied, not shown.

**Fixes.**
1. Add one sentence and one citation to DEVPOST "Inspiration": who already runs JSM/Confluence in local government or universities (a public case study or a procurement record). If none can be found, say plainly "for offices whose IT already runs JSM".
2. Time a person doing the six-item letter by hand once (read, check data.cityofchicago.org, draft). Put that one number beside 4.4 s, and only if it was really measured.
3. Do not add a burst feature. Instead, change the DEVPOST hook so the AI stat supports "letters are getting longer and bundled", which the six-item letter does demonstrate.

### 4. Innovation / Idea: 4

**What a judge sees.** "The request isn't the unit of work. The ask is." It is a real reframing, and it produces a moment a judge has not seen: two strangers' requests pooled into one search, while the 3:00 am request is kept apart with "Different times: 3:00–3:30 am / 4:00–4:30 am". Then "Release to each, publish for all" closes the loop, so the next request is answered with a link. The partial-coverage reasoning ("It covers July 1, 2014 to the present, so earlier records are not in it") is unusually specific.

**What holds it below 5.** GovQA, NextRequest and others already sell duplicate detection and deflection (USER.md l.85). A judge who knows the space will discount "dedupe + reading room" unless the difference is stated. DEVPOST never says it.

**Fixes.**
1. Add two sentences to DEVPOST "Inspiration" (no competitor names): "Records systems already flag duplicates and point to published records. Records Desk works at the level of each item in a request: it pools the search across requesters while each keeps their own reply and legal clock, and it says which part of a published dataset does not cover the ask."
2. In the film, get to the twist sooner. Beat 5 at 1:05 is acceptable, but the one-line hook at 0:00–0:12 could show the 3:00/4:00 am pair on the Today "Asked again" tab instead of the counts.

### 5. Presentation: 3 now

**What a judge sees.** The README passes the 10-second test: a one-line pitch, then a 7-box user-flow diagram, the "why items" paragraph, an architecture diagram in "How it works", and an item state diagram. `submission/diagrams/` has PNG and SVG exports. DEMO-SCRIPT.md is story-first and disciplined: a person, a moment, a real quote, the twist at 1:05, the payoff, the bonus beat at 2:25, and honest disclosures (the staged follow-up request, the stand-in file).

**What holds it below 5.**
- No film, no install link (README l.38–39, JUDGE-INSTALL l.14, DEVPOST l.15–16), no team names (README l.336), and an unreviewed AI disclosure (DEVPOST l.226, "*(human: review and adjust)*").
- The numbers drift between documents: the Rovo answer is "13 requests" (DEVPOST l.139), MCP "14 requests" (l.154), the gallery shows 12. Each is true for its run, but side by side they look careless. Label each with its time, or quote only one.
- The film script relies on `scripts/dev.sh sendFollowUp` (DEMO-SCRIPT "Before recording" 6), a harness call into the dev install. If the film is shot on production, the follow-up must be created in the portal.

**Fixes.**
1. Record the film on the production install (fix 1 under Tech), under 3:00, from DEMO-SCRIPT.md. Create the follow-up request in the portal as a customer, which also shows "via portal".
2. Fill every placeholder. Reconcile or timestamp the 12/13/14 counts.
3. Use the re-taken production gallery (Design fix 3).

## Honesty, slop and test-plumbing checks

- **Made-up data:** none found. The request texts are verbatim with row-level provenance (`sample/requests.json` `source.row`). The 25 datasets are the City's metadata. The synthetic parts (requester labels, summaries, received dates, the follow-up request, the stand-in `.txt` file) are labelled in README l.265–273, the gallery README and the DEVPOST "Data" note. This is exemplary.
- **Test plumbing in production:** none in the manifest. `src/dev.js` is still bundled but not wired; that is acceptable. The `runAsApp` override in `forge/api.js` is scoped to an AsyncLocalStorage chain that only the harness enters.
- **UI on other projects:** the panel is scoped. The queue page probably is not (Design fix 5). The trigger exits early for projects that are not enabled.
- **Stale internal claims a judge could read in the repo:**
  - JUDGING-PLAN.md l.41 and SPEC.md l.62/72 say **Forge SQL**, which was rejected in DECISIONS D10.
  - JUDGING-PLAN.md l.52 shows a panel line ("7 asks: 3 already published · 2 shared · 1 search · 1 to clarify") that is not what ships.
  - JUDGING-PLAN.md l.23 says "Load sample requests"; the UI says "Set up with sample data".
  - JUDGING-PLAN.md l.80 promises "before/after counts" in the demo; there are none.
  Fix them or add a "superseded, see DECISIONS" line at the top of SPEC and JUDGING-PLAN.
- **Unverified claim:** DECISIONS D3 and JUDGING-PLAN l.14 say a multi-product app "could only be listed as paid". It has no source. It does not matter for the submission, but don't repeat it on Devpost.
- **MCP caveat for judges:** the NEEDS_AUTHENTICATION workaround (use the agent in Rovo first) is documented in three places. That is good. It is still the likeliest thing to make a judge's MCP test fail, so keep it in step 1 of the MCP section, not under "Known issues".

## Award eligibility and strategy

**Category: Apps for Business Teams. Keep it.** Specialized Industries names healthcare, finance, manufacturing and automotive. Government is not on that list, and the product is a back-office service team on JSM + Confluence. Software Teams does not fit.

**Only one bonus can be won (SHARED-BRIEF §1). Lead with Best Agents; enter MCP too.**

| Bonus | Eligible? | Proof in `submission/proof/` | Judgement |
|---|---|---|---|
| **Best Agents** (lead) | Yes: `rovo:agent`, a reusable `rovo:skill` (`app/skills/records-triage/SKILL.md`), 6 `action`s, and an in-product "Ask Records Desk in Rovo" button on the Today page | `rovo-agent-forge-logs.txt`: 3 log lines, **all `get-due-work`**, on development; screenshot `gallery/5` and `.dev/real/rovo2-answer.txt` | It fits the persona best: a city clerk uses Rovo in Jira, not Claude Code. The proof is thin, though: one action, no screenshot of a second question, and no production run. **Add:** a production Rovo session asking "Is speed camera violation data already published?" and "Why is PRR-n due on that date?", with the `find-published` / `explain-deadline` log lines and one screenshot each. Put the Rovo beat on film with the answer's request keys visible. |
| **Best app with Atlassian MCP** (also entered) | Yes: `rovo:mcp` with 5 read-only tools, plus the open SKILL.md (the rules mention skill.md files) | `mcp-tools-2026-12-21.txt`: **the strongest proof in the pack**. A real OAuth client listed and called all five tools, with full answers and logs, and the auth failure recorded honestly. | The proof is stronger than for Agents, but the use case is weaker for this user. A records officer asking Claude Desktop is plausible; a third-party agent consuming "is this already public?" (BRIEF.md l.38) is the better MCP story and isn't shown. If the coordinator wants portfolio spread (CRA Desk leads MCP), Agents is the right lead here. |
| **Best Teamwork Graph** | Not built (JUDGING-PLAN l.11–12 "stretch") | none | **Skip.** An open-data-catalog `graph:connector` would be genuine (Rovo Search finding published datasets), but it cannot be built and proven well in the time left. |
| **Best Marketplace** | Not eligible without a listing or review ticket | none | **Skip.** The Marketplace polish already done (`app.rovo` metadata, Runs on Atlassian eligibility) still helps Design. |

## "Best imaginable" pass (for a records officer, standard Atlassian UI, no forced features)

What would make this the 10× version, in the order a real officer would feel it:
1. **"What must leave today to stay lawful"** as the first screen, not "replies ready". Sort the Today page by legal action due: answers that can go now; extension notices that must go today (Illinois 3(e) needs written notice within the original 5 days); clarifications. This reuses the deadline engine and Extend, and is mostly a re-labelling of `view.js`. **This one fits the time left** (Design fix 1).
2. **Real intake on film:** a request that arrives by **email** into JSM and is prepared before the officer opens it. This is the product's promise, and today every visible request says "via API".
3. **Route the search to the department that holds the records.** In USER.md this step ("routes it to the departments … and chases them", step 6) is the biggest time sink left. "Create search task" could take an assignee/team and an internal due date one business day before the legal date. Small, native (Jira assignee and Due date), but post-deadline unless it is trivial.
4. **Portal deflection on by default:** linking the reading room as the JSM knowledge base (BLOCKERS #3, manual because no API exists). Leave it as a documented one-minute step. Don't fake it.
5. **The burst view:** the brief's "500 AI requests overnight" would justify a "this week's look-alikes" grouping on the Today page. The "Asked again" tab is already that. Name it in the film; don't build more.

Nothing here calls for a new dashboard, a new agent or Teamwork Graph before the deadline.

## Ranked fixes

### P0: must do before submitting
1. **Install production 3.1.0 from a real distribution link on a clean site and walk JUDGE-INSTALL.md by hand**: setup, letter, release and publish, the follow-up via the **portal**, Rovo, and MCP against production tool names. Save `submission/proof/production-install-*.txt` with `forge logs -e production`. Fix anything that differs from development. → Tech (stage-1 "works when tested").
2. **Generate the installation link** (BLOCKERS #5) and paste it into README l.39, JUDGE-INSTALL l.14 and DEVPOST l.16. → Stage 1 pass/fail.
3. **Best Agents proof on production:** a Rovo chat exercising `find-published` and `explain-deadline` as well as `get-due-work`, with log lines and two screenshots added to `submission/proof/`. Make Agents the lead bonus write-up. → Best Agents.
4. **Record and upload the film** from DEMO-SCRIPT.md on the production install (no DEV badge, no harness call for the follow-up). → Presentation.

### P1: should do (a few hours, before filming if possible)
5. **Fix the triage signal:** "Answer ready" vs "Acknowledgement ready" in the panel, Today tile, Rovo and MCP; "Today" counts answers only. → Design, Impact.
6. **Panel summary line and lozenge for partly published** ("1 published · 3 partly published · 2 to search"), so the product says what the pitch says. → Design, Presentation.
7. **Check the queue page on another team's JSM project** in the browser; scope it if the module supports a display condition, else record the decision. → Design ("UI leaking").
8. **Re-take the gallery on production** with an email or portal request, no DEV badge, the "f1." fixed, "Agent sessions" cropped. → Presentation, Design.
9. **Lead with the uncached 4.4 s**; timestamp or reconcile the 12/13/14 counts in DEVPOST l.139/154 and gallery 5. → Honesty.
10. **Two DEVPOST sentences on the difference from existing records systems**, and one on JSM use in government/universities (cited, or honestly scoped). → Innovation, Impact.

### P2: nice to have
11. Replace the Fullerton conversation starter (`manifest.yml:105`) with a generic one. → Design (no demo strings in production).
12. Mark SPEC.md and JUDGING-PLAN.md as superseded where they say Forge SQL, the 7-ask summary line, "Load sample requests", the before/after counts and the "paid only" Marketplace claim. → Honesty in the repo.
13. "Why these permissions" note in JUDGE-INSTALL.md. → Tech (perception), Marketplace readiness.
14. Fill the README "Team" section and review the AI disclosure (DEVPOST l.226). → Presentation.
15. One measured manual "before" time for the six-item letter, only if actually timed. → Impact.
