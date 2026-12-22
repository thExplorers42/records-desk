# One Search: submission pack (Codegeist 2026)

> The form is filled from the shorter final texts (story, captions, answers) prepared for it on 22 Dec. This pack is the longer source.

Prepared 21 Dec 2026 for the Devpost form, the GitHub repo and the YouTube upload. Nothing here has been published.
Everything below is ready to paste; items marked **HUMAN** need the user's accounts or decision.

**Status at a glance:** pitch picked · category and bonus chosen · story, images and diagrams ready ·
**VIDEO: none yet** · judge install link: **DONE** ([Install One Search (production)](https://developer.atlassian.com/console/install/d6488451-8ff1-424f-8813-72b963453509?signature=AYABeAu%2BZRV9BBMeqLsNQjVi6KYAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBnE6NFW3OKv%2FMjcMs9lP0EAAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDOCPavY1rxt3KqbShwIBEIA7YfOFpCfr3jC3AAWsk3vcGISRJppzjFqibp4IeMiS4nNa7YECYrzTCQSFK2P0RGC%2BtpdrewCCNOEeXM4AB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgHLwl2ASsMgrSy%2FBGywKDxjAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMg25rwSUzSn34ZLHKAgEQgDtI%2BWdJDv5brei4ci8zApQ6ThRD0dMHsbvLsdAy1LAVjhDDCYpbWYDcVV9F5mRX5Zzhd2aLRPxTg9pRwQAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAeEansp1eS%2F70EHTZyoCQjgAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAy1ab07XG4lPLEg2zUCARCAOx7bE4wpEmdMbKxLEPnSPm4emhbCz9URHFcjYgemxVSiZNbVrug%2BxAD1mZ5sAdxLTFlB42DLyePqBKEwAgAAAAAMAAAQAAAAAAAAAAAAAAAAAOACJNtR1X0uD5YkIWewpTX%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADIaOqDIfBcKgMj%2FEv7HER2POEYO7BHD9odEzdl6en2x9k%2B%2FclbUgvqtKkX7ltfHQ8UYVBOaPDblxDiHkR1PVIQIkC4%3D&product=jira&product=confluence)) ·
repo `github.com/thexplorers42/records-desk`: **PUSH-READY: yes** (history cleaned, see section 7).

---

## 1. Name and elevator pitch

**Name:** One Search

**Elevator pitch (final, chosen by the user):** Five people ask and the city searches once.

---

## 2. Category and bonus prizes

**Category: Apps for Business Teams.** A public-records office is a back-office team, and One Search runs on the
Jira Service Management and Confluence an office already owns (category assigned in BRIEF.md and JUDGING-PLAN.md).

**Bonus prize to opt into** (the form takes one): **Best Agents – Rovo/Assignable agents.**

Not entered: **Best app with Atlassian MCP** (the tools exist and work, but the form takes one bonus), **Teamwork Graph** (the app has no `graph:connector` and does not call the Teamwork Graph API) and
**Best Marketplace published app** (not listed or submitted for listing).

### Write-up: Best Agents

> Two people ask a city for the same camera footage, in different words. The records officer clicks **Ask One Search**, and the
> One Search agent in Rovo answers "Which requests can one search answer?" It finds the two that match, and keeps a third apart:
> "PRR-180 is related but asks for a different time (3:00–3:30 am), so it requires a separate search." The officer types "Yes,
> start the red light video search." Rovo shows a review card with the two requests and the records. After **Confirm selected**
> there is one task: "The search task PRR-193 has been started and now covers both PRR-181 and PRR-184."
>
> That is a real run on our production install (22 Dec 2026), 35 s from the agent's first lookup to the task.
>
> It is built from one `rovo:agent`, two `rovo:skill` modules (shared-search and records-triage) and eight `action` modules that
> other Rovo agents can use: Plan a shared search, Start one shared search, Get due work, Find similar requests, Find published
> records, Explain deadline, Get request brief and Prepare request again.
>
> Guard rails: a search starts only from a plan that person was shown in the last 30 minutes, word for word, and only once. The
> agent never sends anything to a requester, gives no legal advice and never judges a requester's motives. Transcript, screenshots
> and `forge logs`: submission/proof/rovo-shared-search-production-2026-12-22.txt.

### Also true: the same tools over Atlassian MCP (not the bonus entry)

> The five read-only actions are also MCP tools through `rovo:mcp`: `get-due-work`, `find-published`,
> `find-similar-requests`, `explain-deadline` and `get-request-brief`. A records officer can ask Claude, ChatGPT or
> Cursor "What records requests are due this week?" and get the answer from the office's own Jira Service Management
> and Confluence, with the same reasons the panel shows.
>
> On production (21 Dec 2026) an MCP client (the MCP TypeScript SDK over Streamable HTTP, signed in with OAuth) listed
> the five tools under their production names and called each one; each answered in 0.3 to 1.3 s.
> `find-similar-requests` matched the portal follow-up to the same footage ("Same intersection", "Same date", "Same
> time: 4:00–4:30 am") and kept the 3:00 am request apart ("Different times: 4:00–4:30 am / 3:00–3:30 am"). Proof:
> submission/proof/mcp-tools-production-2026-12-21.txt.
>
> **Judges: switch on the MCP tools first.** admin.atlassian.com → Apps → Sites → your site → Connected apps →
> One Search → View app details → "Expose tools to MCP-compatible apps" → Enable tools → Enable. Endpoint:
> `https://mcp.atlassian.com/forge/d6488451-8ff1-424f-8813-72b963453509`. If a tool answers "One Search cannot read
> Jira as you yet", ask the One Search agent one question in Rovo chat, then try again (a platform issue,
> Atlassian Community thread 104088).

---

## 3. Devpost story ("About the project")

Upload the images first, then replace each path (relative to this file) with its Devpost URL.

```markdown
## Inspiration

"As soon as I get one or two off my desk, I get two or three more." [A city clerk](https://michiganadvance.com/2026/02/21/process-of-foia-the-unseen-work-of-providing-government-transparency/), on public-records requests. Each one has a legal deadline.

## What it does

Two people ask a city for the same camera footage, in different words. Staff ask Rovo which requests one search can answer. They say yes, confirm, and there is one task.

![Three views of the One Search agent in Rovo: two plans, with the 3:00 am request kept apart; the review card naming two requests and the records; and the new search task that covers both.](devpost/gallery-5-today-and-rovo.png)

It shows why two requests match, and why one an hour earlier doesn't.

![The item dialog: the same records as another request because the intersection, date and time match. A third request is related, but at a different time.](devpost/gallery-2-same-records.png)

One release sends each person their own reply. If the search finds nothing, **No records found** tells each of them that instead.

![Release to 2 requests: a preview of each person's reply with the file, and a tick to publish it in the reading room.](devpost/gallery-3-release-to-each.png)

The next person gets a link.

![A new request for the same footage: Answer ready, already published.](devpost/gallery-4-next-request-answered.png)

Long letters are split, checked against what's published, and given a counted due date.

![A six-item letter: due Tue 29 Dec 2026, Christmas Day skipped, each item with its outcome.](devpost/gallery-1-letter-prepared.png)

Nothing goes out until a person clicks.

## How we built it

One Forge app on Jira Service Management, Confluence and Rovo. The agent plans a search; Rovo asks before it creates anything. Forge LLM splits the letters, and cited rules count the dates. Nothing leaves Atlassian.

![Architecture: people, the Atlassian site, and the Forge app that runs on Atlassian.](devpost/diagram-architecture.png)

## What's next

More states' deadline rules, checked with real records offices.

## Links

- [Install One Search](https://developer.atlassian.com/console/install/d6488451-8ff1-424f-8813-72b963453509?signature=AYABeAu%2BZRV9BBMeqLsNQjVi6KYAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBnE6NFW3OKv%2FMjcMs9lP0EAAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDOCPavY1rxt3KqbShwIBEIA7YfOFpCfr3jC3AAWsk3vcGISRJppzjFqibp4IeMiS4nNa7YECYrzTCQSFK2P0RGC%2BtpdrewCCNOEeXM4AB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgHLwl2ASsMgrSy%2FBGywKDxjAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMg25rwSUzSn34ZLHKAgEQgDtI%2BWdJDv5brei4ci8zApQ6ThRD0dMHsbvLsdAy1LAVjhDDCYpbWYDcVV9F5mRX5Zzhd2aLRPxTg9pRwQAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAeEansp1eS%2F70EHTZyoCQjgAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAy1ab07XG4lPLEg2zUCARCAOx7bE4wpEmdMbKxLEPnSPm4emhbCz9URHFcjYgemxVSiZNbVrug%2BxAD1mZ5sAdxLTFlB42DLyePqBKEwAgAAAAAMAAAQAAAAAAAAAAAAAAAAAOACJNtR1X0uD5YkIWewpTX%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADIaOqDIfBcKgMj%2FEv7HER2POEYO7BHD9odEzdl6en2x9k%2B%2FclbUgvqtKkX7ltfHQ8UYVBOaPDblxDiHkR1PVIQIkC4%3D&product=jira&product=confluence)
- [Judge guide](https://github.com/thexplorers42/records-desk/blob/main/submission/JUDGE-INSTALL.md)
- [Code](https://github.com/thexplorers42/records-desk)

The requests come from the City of Chicago's public logs, names removed. The last request and the released file are stand-ins. Not affiliated with the City of Chicago.
```

**Testing instructions field** (if the form has one, paste this):

> Needs an Atlassian Cloud site with Jira Service Management, Confluence and Rovo (a Forge demo site: `forge site
> provision`; Cloud developer sites have no Rovo). 1) Install with the link. 2) In a service project: Space settings →
> One Search → Set up with example data (about a minute). 3) Send a test request, open the new request and
> read the One Search panel. 4) Queues → One Search (Today). 5) Open the 4:00 am Fullerton & Narragansett footage
> request → Create search task → attach any file → Release to 2 requests. 6) Rovo (try it before step 5): Queues → One Search → Ask One Search → reply "Yes, start the red light video search." →
> Confirm selected. MCP:
> admin.atlassian.com → Apps → Sites → your site → Connected apps → One Search → View app details → "Expose tools to
> MCP-compatible apps" → Enable tools → Enable. Full steps with what you should see:
> https://github.com/thexplorers42/records-desk/blob/main/submission/JUDGE-INSTALL.md

---

## 4. Built-with tags

```
atlassian-forge, forge-ui-kit, jira-service-management, jira, confluence, rovo, rovo-agents, atlassian-mcp,
forge-llm, claude-haiku, forge-kvs, forge-events, node.js, javascript, react, python, mermaid
```

All are used: `python` for the data analysis scripts (`data/scripts/`), `mermaid` for the diagrams, React through
UI Kit (`@forge/react`). Optional: `claude-code` (named in the AI disclosure).

---

## 5. Judge install

**DONE:** the installation link is [Install One Search (production)](https://developer.atlassian.com/console/install/d6488451-8ff1-424f-8813-72b963453509?signature=AYABeAu%2BZRV9BBMeqLsNQjVi6KYAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBnE6NFW3OKv%2FMjcMs9lP0EAAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDOCPavY1rxt3KqbShwIBEIA7YfOFpCfr3jC3AAWsk3vcGISRJppzjFqibp4IeMiS4nNa7YECYrzTCQSFK2P0RGC%2BtpdrewCCNOEeXM4AB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgHLwl2ASsMgrSy%2FBGywKDxjAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMg25rwSUzSn34ZLHKAgEQgDtI%2BWdJDv5brei4ci8zApQ6ThRD0dMHsbvLsdAy1LAVjhDDCYpbWYDcVV9F5mRX5Zzhd2aLRPxTg9pRwQAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAeEansp1eS%2F70EHTZyoCQjgAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAy1ab07XG4lPLEg2zUCARCAOx7bE4wpEmdMbKxLEPnSPm4emhbCz9URHFcjYgemxVSiZNbVrug%2BxAD1mZ5sAdxLTFlB42DLyePqBKEwAgAAAAAMAAAQAAAAAAAAAAAAAAAAAOACJNtR1X0uD5YkIWewpTX%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADIaOqDIfBcKgMj%2FEv7HER2POEYO7BHD9odEzdl6en2x9k%2B%2FclbUgvqtKkX7ltfHQ8UYVBOaPDblxDiHkR1PVIQIkC4%3D&product=jira&product=confluence), pasted into README.md, JUDGE-INSTALL.md and DEVPOST.md. The steps that made it:

**HUMAN (about 5 minutes, needs the app owner's browser login to the developer console):**

1. Open https://developer.atlassian.com/console/myapps/d6488451-8ff1-424f-8813-72b963453509/manage/distribution.
2. **Edit** → turn sharing on → answer the privacy and security questions. Answers: One Search stores data only in
   Atlassian (Forge KVS and Jira issue properties); it makes no calls outside Atlassian; production is eligible for
   Runs on Atlassian.
3. **Save** → choose the **production** environment and **Jira** (Confluence comes with it) → copy the installation
   link.
4. Paste the link into README.md ("Install link for judges"), submission/JUDGE-INSTALL.md ("Installation link:")
   and Devpost (Try it out, and "Install for judges" in the story). Commit, and push if the repo is already public.

Production **3.19.0** is the version the link installs, and the one the demo site runs.

---

## 6. Video

**VIDEO: none yet.** There is no `submission/film/` folder and no MP4. The film is planned shot by shot in
`submission/SHOOT-SCRIPT.md` (10 shots, about 2:50; the rules allow under 5 minutes).

**DRAFT** (fill the brackets when the film exists):

**TITLE (DRAFT):** One Search · two strangers, the same footage, one search

**DESCRIPTION (DRAFT):**

> Two strangers ask a city for the same red-light camera footage, in different words. One Search prepares every
> public-records request the moment it arrives, inside Jira Service Management and Confluence: the legal due date
> with each step cited, the items it asks for, which are already published, which another requester already asked
> for, and a draft reply. A person sends every reply. Built on Atlassian Forge for Codegeist 2026, with a Rovo agent
> and MCP tools.
>
> Try it: [Install One Search (production)](https://developer.atlassian.com/console/install/d6488451-8ff1-424f-8813-72b963453509?signature=AYABeAu%2BZRV9BBMeqLsNQjVi6KYAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBnE6NFW3OKv%2FMjcMs9lP0EAAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDOCPavY1rxt3KqbShwIBEIA7YfOFpCfr3jC3AAWsk3vcGISRJppzjFqibp4IeMiS4nNa7YECYrzTCQSFK2P0RGC%2BtpdrewCCNOEeXM4AB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgHLwl2ASsMgrSy%2FBGywKDxjAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMg25rwSUzSn34ZLHKAgEQgDtI%2BWdJDv5brei4ci8zApQ6ThRD0dMHsbvLsdAy1LAVjhDDCYpbWYDcVV9F5mRX5Zzhd2aLRPxTg9pRwQAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAeEansp1eS%2F70EHTZyoCQjgAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAy1ab07XG4lPLEg2zUCARCAOx7bE4wpEmdMbKxLEPnSPm4emhbCz9URHFcjYgemxVSiZNbVrug%2BxAD1mZ5sAdxLTFlB42DLyePqBKEwAgAAAAAMAAAQAAAAAAAAAAAAAAAAAOACJNtR1X0uD5YkIWewpTX%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADIaOqDIfBcKgMj%2FEv7HER2POEYO7BHD9odEzdl6en2x9k%2B%2FclbUgvqtKkX7ltfHQ8UYVBOaPDblxDiHkR1PVIQIkC4%3D&product=jira&product=confluence) · Code and judge steps: https://github.com/thexplorers42/records-desk
>
> Data: request texts from the City of Chicago FOIA Request Logs and dataset descriptions from the Chicago Data
> Portal (data.cityofchicago.org), under the City's Data Portal Terms of Use; requester names removed. One Search
> is not affiliated with or endorsed by the City of Chicago. Requester labels, summaries and received dates are ours;
> the last request in the film is written for the demo, and the released file is a stand-in. Quote: Michigan
> Advance, 21 Feb 2026. Built with an AI coding agent (Claude Code); the app uses Forge LLM (Claude Haiku).
> [HUMAN: name the AI voice and music tools, if used. Add "waits shortened" if any wait was cut.]

**CREDITS (DRAFT):**

> Music: [HUMAN: track, artist and the exact licence line; licensed music only].
> Voice: [HUMAN: narrator, or the voice tool if synthetic].
> Screens: the One Search production install on a Forge demo site, 21 Dec 2026.
> Diagrams: Mermaid. Data: City of Chicago (see the description).

**Upload settings:** not made for kids; altered content: No (screen recording); thumbnail
`devpost/youtube-thumbnail-1280x720.png` (custom thumbnails need a phone-verified channel). Visibility: the Codegeist
rules say "public on YouTube", so choose **Public** (Unlisted also embeds on Devpost, but the rule text says public).
Put the link in README.md ("Demo video") and the Devpost video field.

---

## 7. Repo readiness

**Proposed repo:** `github.com/thexplorers42/records-desk` (the product name; `records-requests` is only the
working folder). README.md already links to it.

**Checks (21 Dec 2026):**

| Check | Result |
|---|---|
| Secrets in the full history of `main` (secret scan with `--rev=main`) | Clean: no `.env`, tokens, keys or credentials files; no Forge account email. One false positive (a dictionary word inside app tokens that matches an internal pattern) |
| Emails in file contents | Only the City's public role mailbox in its own dataset descriptions (public data, kept). Two likely-personal third-party addresses in `data/derived/chicago_catalog.json` were replaced with "[email removed]" in all of `main`'s history |
| Demo site host | Replaced with "[demo site]" in all of `main`'s history (it was in DONE.md, STATUS.md and BLOCKERS.md); 0 occurrences left in any blob or commit message |
| Commit identity | Author and committer are the user's own git identity (kept as instructed; the same identity was used for the earlier public repo thexplorers42/contextcon-ventureos); some commits use `noreply@example.com` |
| Local secrets files | `.dev-token` and `.dev-webtrigger` were never committed in any ref and are gitignored |
| Large files | No blob over 5 MB in `main`'s history. The bulk FOIA CSVs (up to 77.5 MB) were never on `main`; they exist only in local checkpoint refs (`refs/t3/*`) |
| `.gitignore` | Covers `node_modules`, the dev token files, and now videos and film audio (`*.mp4`, `*.mov`, `*.webm`, `*.mkv`, `*.m4v`, `submission/film/raw/`, film `.wav/.mp3/.m4a/.aac`) |
| Untracked files not ignored | None |
| README | Sets up from scratch ("Install and try it", "Run it yourself" with `forge register`, deploy and install). Added: the code link, a note that a fork's MCP endpoint ends in its own app id, a note that `demo-reset.sh`'s last step needs the team's local browser helpers (`--no-browser` skips it), and a License section |
| Licence | `LICENSE` added: MIT for the code; the City's request texts and dataset descriptions keep the City's Data Portal Terms of Use |
| Absolute paths | No `/Users/` paths in tracked files. Some dev notes mention the team's local helpers (`apps/tools/…`) and the context folder; `scripts/_env.sh` reads `RECORDS_DESK_ENV` to override it |
| Images | All committed images and the new ones in `submission/devpost/` were checked with OCR: no account ids, site host, emails or avatar initials |
| Tests after the rewrite | `cd app && npm test`: 72 pass, 0 fail |

**History rewrite (approved by the coordinator, done locally):** `git branch backup/pre-public` at the old `main`
(6b8bfc4), then `git filter-repo --refs main --replace-text …` for the site host and the two addresses. New `main`
head after the rewrite: 591988b (27 commits, the same count). The tree differs from the backup only in those lines,
and the catalog JSON still parses (1,570 entries).

**Push commands** (coordinator, after the user's yes), from the repo folder `apps/records-requests`:

```sh
gh repo create thexplorers42/records-desk --public --source . --remote origin
git push -u origin main
gh repo view thexplorers42/records-desk --json owner -q .owner.login   # must print the org, thexplorers42
```

Push **only `main`**. Never `git push --all` or `--mirror`: `backup/pre-public` and `refs/t3/*` keep the old history
(the site host, the two addresses and the bulk CSVs) and must stay local.

**PUSH-READY: yes.** `main` is clean: secrets, personal addresses and the site host are gone from its whole
history, no large files, videos are ignored, the README sets up from scratch, MIT licence added, tests pass. The
README's video link stays a placeholder until the HUMAN step in section 6.

---

## 8. Images

All in `submission/devpost/`, made from real screenshots of the production install on a Forge demo site
(gallery images retaken 22 Dec 2026; source screens in `submission/gallery/` and `submission/usage/`, people's names and the
site address blanked). Rendered with `scripts/preview/cards.mjs`.

| File | Size | Use | What it shows |
|---|---|---|---|
| `devpost-thumbnail-1500x1000.png` | 1500×1000, 458 KB | Devpost thumbnail | "One Search", "Public-records requests, prepared the moment they arrive.", stamp "6 ASKS. READY IN 8.9 S.", a tilted crop of the real panel |
| `youtube-thumbnail-1280x720.png` | 1280×720, 249 KB | YouTube thumbnail | "Two strangers. / Same footage.", stamp "ONE SEARCH · TWO REPLIES", a crop of the real item dialog |
| `gallery-1-letter-prepared.png` | 1400×1201 | Gallery 1 | "One letter. Six asks. A legal clock." The panel on the six-item letter |
| `gallery-2-same-records.png` | 1400×1420 | Gallery 2 | "Two strangers. Same footage. One search." The Shared item and its reasons |
| `gallery-3-release-to-each.png` | 1400×1274 | Gallery 3 | "Release once. Everyone gets their own reply." The release dialog |
| `gallery-4-next-request-answered.png` | 1400×1061 | Gallery 4 | "The next request gets a link, not a wait." The portal follow-up, 6.7 s |
| `gallery-5-today-and-rovo.png` | 1400×900 | Gallery 5 | "Ask which requests one search can answer. Say yes. One task." The agent's plans, the review card and the task |
| `diagram-user-flow.png` | 1400×1944 | Story and gallery 6 | The README user flow (Mermaid) |
| `diagram-architecture.png` | 1400×2198 | Story and gallery 7 | The README architecture (Mermaid) |

The diagram sources are next to them (`diagram-*.mmd`, `mermaid-config.json`; rendered with mermaid-cli 12.2.0).
Gallery order on Devpost: 1 to 5, then the user flow, then the architecture.

---

## 9. Final checklist

**Done (local):**
- [x] This pack: pitch options and pick, category, bonus write-ups, story, tags, judge install steps, video draft.
- [x] Thumbnails, five gallery images and two diagrams in `submission/devpost/`, from real screens, checked at 320 px
  and with OCR.
- [x] History of `main` cleaned (site host, two personal addresses); backup branch kept locally; secret scan clean.
- [x] `.gitignore` for videos and film audio; MIT `LICENSE`; README code link, fork note, demo-reset note, License.
- [x] MCP enable path in README, JUDGE-INSTALL.md and DEVPOST.md aligned to "View app details → Expose tools to
  MCP-compatible apps → Enable tools → Enable".
- [x] Committed locally with explicit paths.

**HUMAN or coordinator:**
- [ ] Say yes, then create the repo and push `main` only (section 7).
- [x] **DONE:** Make the judge installation link (section 5) and paste it into README, JUDGE-INSTALL.md and Devpost.
- [ ] Record the film (SHOOT-SCRIPT.md), upload it to YouTube (Public), set the thumbnail, fill the CREDITS, and put
  the link in README and Devpost.
- [ ] Devpost: name, pitch, story (upload the images first and swap in their CDN URLs), tags, try-it links,
  category, the Best Agents opt-in with its write-up, testing instructions, video.
- [ ] Team: names in README "Team" and on Devpost; invite the teammate and ask them to accept before the deadline.
- [ ] Confirm the AI disclosure; add the voice and music tools if the film uses AI ones.
- [ ] Before judging: after any reinstall on the demo site, switch the MCP tools on again; the developer token
  expires around 2026-12-25 (BLOCKERS.md §4).
- [ ] Optional: link the reading room as the project's knowledge base (BLOCKERS.md §3).
- [ ] Forge LLM: one judge run is 23 calls ($0.031); the $1.00 an hour cap fits about 32 runs. If Atlassian asks for
  billing details, add them (BLOCKERS.md §6).
- [ ] After submitting: no push, rename or transfer while judging is under way, unless the user asks.

---

## Number sources

| Claim | Source |
|---|---|
| Setup ready in 26 s; 13 requests, each prepared 9.6 to 64.7 s after it arrived; all 13 ready 87 s after the click | `submission/proof/production-walkthrough-2026-12-21.txt` §1 (lines 18–28) |
| Six-item letter ready 8.9 s after it arrived, nothing cached; 6 items: 1 published, 1 partly published, 4 to search; Due Tue 29 Dec 2026; 5 ILCS 140/3(d) | same file §2 (lines 37–50) |
| The `ignoreSelf` bug found on production and fixed in 3.4.0 | same file §2 (lines 31–36) |
| One release to 2 requests, with the reading-room page, in 9.4 s | same file (line 77) |
| The 3:00 am request kept apart: "Different times: 4:00–4:30 am / 3:00–3:30 am" | `submission/proof/mcp-tools-production-2026-12-21.txt` (line 299) |
| Portal follow-up prepared 6.7 s after it arrived, answered with the page | `production-walkthrough-2026-12-21.txt` (line 88) |
| 23 Forge LLM calls, $0.031 per judge run; about 32 runs an hour under the $1.00 cap; Rovo and MCP make no model calls | same file (lines 124–133); `BLOCKERS.md` §6 |
| Rovo: overlaps, review card, one task (PRR-193 for PRR-181 and PRR-184), 35 s from first lookup to task | `submission/proof/rovo-shared-search-production-2026-12-22.txt` |
| MCP: five tools under their production names, each answered in 0.3 to 1.3 s | `mcp-tools-production-2026-12-21.txt` (lines 28–33: 1190, 340, 304, 940, 358, 1305 ms) |
| 77 of 77 unit tests pass; `forge lint` "No issues found" | `submission/proof/tests-and-lint.txt`  |
| Production 3.19.0 eligible for Runs on Atlassian | `submission/proof/forge-production-deploy.txt` (line 6) |
| 363,559 requests; 11.4% have a near-copy within 30 days; in 46% of near-copy pairs a number differs | `DATA.md` (lines 22, 29, 31); `DEMO-NUMBERS.md` (line 141) |
| Deadline engine matches 74.2% of 473,433 logged due dates (received → due pairs; 363,559 is the de-duplicated request count); 200 real date pairs in the tests | `DATA.md` (lines 38–40); `DEMO-NUMBERS.md` (line 142) |
| "Covers July 1, 2014 to the present" (partly published) | The City's description "from July 1, 2014 until present" in `app/src/sample/reading-room.js` (line 62), read by `app/src/core/coverage.js`; the item dialog's line "It covers July 1, 2014 to the present…" (`REVIEW-FINAL.md` line 51, `README.md` line 69) |
| First commit 20 Dec 2026, 23:17 UTC | `git log --reverse` (2026-12-21T04:47:34+05:30) |
| 1,570 catalog entries after the rewrite | `data/derived/chicago_catalog.json` (parsed after the rewrite) |
| Clerk quote | [Michigan Advance, 21 Feb 2026](https://michiganadvance.com/2026/02/21/process-of-foia-the-unseen-work-of-providing-government-transparency/) |
