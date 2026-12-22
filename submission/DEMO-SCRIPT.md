# Demo film: story brief, script and shot list (One Search)

> **Film from [SHOOT-SCRIPT.md](SHOOT-SCRIPT.md).** This is the earlier plan, kept for its story notes. The shots changed: the Rovo
> agent run now comes in the first minute, and some labels below are from before the redesign.

The film for Devpost: under 3:00, story first, recorded on the demo site by a person (or by the video step in the
finish plan). Nothing is uploaded by the agent. Written with the story-first-demo-film method; hand it to the
recording and editing step (hackathon-demo-video).

**Project in one line (checked against the code):** One Search is a Forge app for Jira Service Management and
Confluence. When a public-records request arrives, it sets the legal due date with the statute's steps, splits the
request into the items it asks for, matches each item to the published records in a Confluence reading room and to
other requesters' open requests, and drafts the reply. A person sends every reply. One search can serve every
requester who wants the same records, each with their own reply and clock, and released records are published so
the next request is answered with a link. A Rovo agent and MCP tools answer "what's due" from the office's own
requests.

## The six answers

1. **Whose moment?** A records officer at a city records office, Monday morning the week before Christmas. They do
   this job alongside other duties. Overnight the pile grew again, and every request carries its own legal clock:
   five business days in Illinois. The feeling: the pile grows faster than anyone can read it.
2. **Why do today's options fail them?** A ticket system treats a request as one ticket. But a long AI-drafted letter
   is six jobs in one ticket, a copy of yesterday's request arrives under another name and starts from scratch, and
   "close as duplicate" is not allowed: every requester is owed their own answer by their own deadline.
3. **The one reframing insight:** "The request isn't the unit of work. The ask is." One Search splits the letter,
   answers what is already published, pools what other people already asked for into one search, and still gives
   each requester their own reply on their own clock.
4. **What makes it real?**
   - Real request texts, verbatim from the City of Chicago's FOIA logs; the reading room holds the City's own datasets.
   - The Illinois rule with its citation (5 ILCS 140/3(d)), Christmas Day skipped.
   - A real voice: "As soon as I get one or two off my desk, I get two or three more." (a city clerk in Milan,
     Michigan; [Michigan Advance, 21 Feb 2026](https://michiganadvance.com/2026/02/21/process-of-foia-the-unseen-work-of-providing-government-transparency/)).
   - One measured fact from the City's logs: 11.4% of requests have a near-copy within 30 days, and in 46% of those
     pairs a number differs, so they ask for different records (DATA.md).
   - Timings measured on the demo site (DEMO-NUMBERS.md): the six-item letter was prepared seconds after it arrived.
5. **The one strong example, start to finish:** the six-item letter about red-light and speed cameras.
   1. It arrives; the panel is already filled: due date (skips Christmas, with the statute), six items quoted from
      the letter.
   2. One item is already published, one is partly published with the gap stated, four need a search.
   3. The officer reads the drafted reply and sends it.
   4. **Twist (middle third):** two strangers asked for the same red-light video in different words: shared. A
      third asked for half an hour earlier: different footage, kept apart.
   5. One search task for both, due on the earlier deadline; one release, two replies; published to the reading room.
   6. **Payoff:** the next person who asks for that footage gets a link, already prepared.
6. **How does the person end?** By late morning the replies that could go out have gone out, and what is left is
   the work that needs a person. Closing line: "The pile is the app's job now. The judgment is still theirs."

## Choices

- **Hook shape:** a lived moment with a real quote, over the real Today page. The twist (look-alike requests that
  are, and are not, the same records) is held for the middle third (about 1:05).
- **Register and music:** calm competence turning into relief. Soft piano or warm pads, about 80 bpm, no drums;
  drop the music for one beat before "And some that look the same aren't." Licensed music only (for example the
  YouTube Audio Library); log the licence in AUDIT.md.
- **Voice:** female, mid-depth, warm and unhurried, plain US English. A peer of the officer, not an announcer: the
  people in our research (Ann Arbor's chief deputy clerk, whose FOIA work went from "a few hours of her day" to "half
  of her day") are the people we built for.
- **Narration share:** about half. The product's own words carry the proof (the due-date steps, "Same intersection",
  "Different times", "Released to 2 requests and published."), so hold on them and keep the lines short.
- **Tech in the story:** only in the Rovo beat, by name: the One Search agent in Rovo, and the same tools over MCP.
  Everything else (Forge triggers, queues, Forge LLM) belongs in the Devpost text.
- **Nearest reference:** the Maga demo: one person, one real job, the product doing it in real time.
- **Real-world footage:** none needed; the product is the world. Optional: a single still of a stack of paper
  letters for the first two seconds (stock, licensed), or none.
- **Length:** 2:45 to 2:55. The release-and-publish loop is the payoff and cannot be cut.

## Beats → shots

| # | Time | Beat | Line (voice-over) | Picture (real screen) | Sound |
|---|---|---|---|---|---|
| 1 | 0:00–0:12 | Moment | "As soon as I get one or two off my desk, I get two or three more." A city clerk said that this year. It's the week before Christmas, and every one of these has a legal clock. | **Queues → One Search** (Today): the counts "due within 5 business days" and "overdue"; slow push-in on the overdue card | Music in, soft |
| 2 | 0:12–0:25 | Failure | This morning, one more. A numbered letter, six different asks. To a ticket system that's one ticket. To the office it's six jobs, and the clock is already running. | Space settings → One Search → **Send a test request**; then the new request's description (the real letter), scrolling | Click |
| 3 | 0:25–0:45 | Insight | The request isn't the unit of work. The ask is. One Search read this one the moment it arrived. | The **One Search** panel already filled: due date, six items with lozenges. Then **How it’s counted**: "5 business days after receipt → Tue 29 Dec 2026. Skips Fri 25 Dec 2026 (Christmas Day)." with 5 ILCS 140/3(d) | Hold on the dialog |
| 4 | 0:45–1:05 | Proof | One item is already published. One is partly published, and it says what's missing. Four need a real search. The reply is drafted; the officer reads it, and sends it. | Open item 2: "Partly published… It covers July 1, 2014 to the present, so earlier records are not in it." Then **Review reply** (the reply with the link) → **Send reply** → the flag | Send click |
| 5 | 1:05–1:25 | Twist, part 1 | Copies don't look like copies. Two strangers asked for the same footage, in different words. | Today → **Asked again** tab; open "Red light camera video, Narragansett & Fullerton, 16 Sep 2019 (4:00 am)": item **Shared**, "Same intersection: Fullerton & Narragansett", "Same date: 16 Sep 2019", "Same time: 4:00–4:30 am", linked to "Video footage request: Fullerton & Narragansett" | Music drops for one beat |
| 6 | 1:25–1:40 | Twist, part 2 | And some that look the same aren't. Half an hour earlier is different footage. Every requester is still owed their own answer, by their own deadline. | Open the 3:00 am request: "Different times: 3:00–3:30 am / 4:00–4:30 am"; it stays "needs a search" | Music back |
| 7 | 1:40–2:05 | One search, two answers | So it's one search, due on the earlier deadline. One release, and each requester gets their own reply. Then it's published, for everyone. | **Create search task** → the task "Search: Red light camera video footage, Fullerton & Narragansett, 16 Sep 2019, 4:00–4:30 am" with its due date; attach the file; **Release to 2 requests** → the two previews → tick "Publish in the reading room" → **Release** → "Released to 2 requests and published." Then the Confluence page | Release click |
| 8 | 2:05–2:25 | Payoff | The next time someone asks for it, the answer already exists. The reply is a link. | The new request (the follow-up) opened: item **Published**, "Already published: Red light camera video footage, Fullerton & Narragansett, 16 Sep 2019, 4:00–4:30 am." with "Same intersection / Same date / Same time"; Review reply shows the link | Soft lift |
| 9 | 2:25–2:45 | Ask | And when they'd rather just ask, the One Search agent in Rovo answers from the office's own requests. The same tools work in any MCP client. | Today → **Ask Rovo** → the question "What's due this week, and what must go out today?" → the agent's answer with request keys. Optional 3 s: Claude Code calling `get-due-work` over MCP | Typing |
| 10 | 2:45–2:55 | Close | The pile is the app's job now. The judgment is still theirs. | Today page, fewer to send; then the name card over the real page: "One Search · for the Jira Service Management you already run" | Music resolves |

## Shots to record (in order, on one take where possible)

1. Today page at rest (counts and the Due soon tab).
2. Settings page: the click on **Send a test request**.
3. The letter's request: description, then the One Search panel (wait for it if it is still preparing; cut the wait).
4. **How it’s counted** dialog; item 2 dialog; **Review reply** dialog; **Send reply** and the flag.
5. Today → **Asked again**; the 4:00 am request's panel and its item dialog (reasons).
6. The 3:00 am request's item dialog ("Different times").
7. **Create search task**; the task; attaching the file; **Release to 2 requests** dialog with both previews; the
   publish tick; **Release** and the flag; the Confluence reading-room page.
8. The follow-up request's panel and item dialog; its reply preview.
9. Rovo chat from **Ask Rovo**, the answer. Optional: an MCP client calling `get-due-work`.

## Before recording

1. `scripts/demo-reset.sh PRR` (about 5 minutes): deletes PRR's requests and released pages over REST, then, in the
   shared browser, presses **Check for new pages** and **Load 13 example requests** on Space settings → One Search
   (received dates 0–6 business days before today) and waits until every request is prepared. The demo site runs the
   production install, so there is no development harness.
2. If Atlassian shows "Let's confirm you are human", a person solves it.
3. For the MCP shot only: the tools are on for the production install (after any reinstall, run
   `apps/tools/mcp-enable "One Search"`); connect an MCP client to the endpoint in JUDGE-INSTALL.md.
4. Use a 1440×900 window. The project sidebar also lists other teams' apps on this shared site: frame the main area,
   or crop in the edit.
5. Have a small file ready to attach as the released footage (a stand-in, for example
   `red-light-camera-video-fullerton-narragansett-2019-09-16-0400.txt`).
6. During the take: send the letter from the settings page (beat 2). After the release (beat 7), create the
   follow-up in the customer portal (PRR's portal → the records request type), as a judge does in JUDGE-INSTALL.md
   step 8. Summary "Red light camera video, Fullerton & Narragansett"; description "Requesting the red light camera
   video for Fullerton Ave and Narragansett Ave on September 16, 2019, between 4:00 and 4:30 AM, for an insurance
   claim."

## Disclosures (in the upload text, the Devpost story and AUDIT.md; never in the film)

- **AI voice and music:** if the voice-over is synthetic or the music is generated, say so and name the tools.
- **Sample data:** the request texts are real City of Chicago FOIA log entries, re-sent on the demo site by the app's
  sample loader. Requester labels ("Requester (sample 03)", "Data website (sample 02)") and summaries are ours, and
  the received dates are set 0–6 business days before the recording day so the clocks are live.
- **Staged:** the follow-up request (beat 8) is written for the film in the log's style, not a logged request; the
  released file is a stand-in, not the City's footage.
- **Speed-ups:** any wait for preparation is cut; say "waits shortened" if so.
- The quote in beat 1 is from a city clerk in Milan, Michigan (Michigan Advance, 21 Feb 2026).

## Upload description (draft)

> One Search prepares every public-records request the moment it arrives, inside Jira Service Management and
> Confluence: the legal due date with the statute's steps, the items the request asks for, which are already
> published, which another requester already asked for, and a draft reply. A person sends every reply. Built on
> Atlassian Forge for Codegeist 2026, with a Rovo agent and MCP tools.
>
> Data: request texts from the City of Chicago FOIA Request Logs and dataset descriptions from the Chicago Data
> Portal (data.cityofchicago.org), under the City's Data Portal Terms of Use; requester names removed. One Search is
> not affiliated with or endorsed by the City of Chicago. Requester labels, summaries and received dates are ours;
> the last request in the film is written for the demo, and the released file is a stand-in. Quote: Michigan
> Advance, 21 Feb 2026. [Add: AI voice and music tools, if used.]

## Stranger test (fill after the cut)

- Problem felt within about 10 s?
- One repeatable line? ("The request isn't the unit of work. The ask is.")
- One example seen through to the payoff (the next request answered with a link)?
- Twist still a surprise at about 1:05?
- Not yet listened to by a human:
