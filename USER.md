# USER: who Records Desk is for, and what it removes from their day

Sources: `research/users-market.md` (each claim carries its URL there), `research/voices.csv` (30 verbatim quotes),
and our own analysis of the City of Chicago FOIA logs (`DATA.md`).

## The person

**A public-records officer at a mid-size city, county or public university that already runs Jira Service
Management or Confluence**, usually because IT runs them for its service desk. The title varies: city clerk,
FOIA coordinator, public records officer, open records officer, records custodian. The job is often one person's
duty alongside other work.
- Ann Arbor's chief deputy clerk is "the sole person responsible for fulfilling these requests", on top of elections and 60 boards.
- Washington's advisory body describes "one staff person managing public records requests in addition to other job duties".

Who we are honestly not for (yet):
- the smallest town clerk who runs on email and a spreadsheet and has no Atlassian footprint;
- federal agencies on Atlassian Government Cloud, where, as of Sept 2025, only Atlassian support could install apps.

The evidence for Atlassian in government is IT service desks, not records offices. So the pitch is "use the JSM
you already own", not "replace your records system".

## Their day, and where it goes

A request arrives by email or web form, and a legal clock starts. In Illinois the public body must comply or deny
within **5 business days** (5 ILCS 140/3(d)). Then the officer:
1. logs it;
2. reads it and works out what is actually being asked;
3. checks whether any of it is already online;
4. notices it looks like one they had yesterday;
5. sends an acknowledgment, a clarification or an extension on time with the right citation;
6. routes it to the departments that hold the records and chases them;
7. reviews, redacts and releases;
8. closes and logs it.

Steps 1 to 5 are reading and bookkeeping that come before any record is found. Those are the steps this product removes.

| Step | Sourced effort | How the 2025–26 flood makes it worse |
|---|---|---|
| Intake and logging | Lansing, MI: one resident filed ~2,700 requests in 48 hours; a city email system crashed | Bursts of look-alike requests each start their own clock |
| Reading and scoping | AI-assisted requests to the US Dept. of Education were "twice as long" and "83% asked for long lists of records" | One request bundles 5–20 asks |
| Already public? | 75% of surveyed clerks publish records online, yet about three in four still see requests rising | People (and their chatbots) don't find what is already published |
| Same as another? | Sequim, WA: 13 apparent bot requests "from different addresses and have different names" had to be answered as usual | Copies arrive under different names, so they can't be merged legally |
| Clarify | Washington 2024: 7% of 483,861 requests needed clarification and 6% were abandoned | Each state treats the clock differently while waiting (Texas restarts, federal tolls once, Illinois doesn't pause) |
| Search, review, release | Ann Arbor: FOIA went from "a few hours of her day" to "half of her day"; Albuquerque: 47% of requests took 59% of staff time | The same records get searched for again, once per requester |

Scale:
- Federal FOIA set a record of **1,707,197 requests** in FY2025 (+13.7%).
- Washington agencies reported **$128M** spent on 483,861 requests in 2024, about **$265 a request**.
- Pennsylvania: 36% of agencies saw AI-drafted requests, and 39% couldn't tell.

## In their words

- "As soon as I get one or two off my desk, I get two or three more." (city clerk, Milan, MI)
- "What people are doing is using Chat GPT or something like that to generate a FOIL request. They can pump them out very quickly…" (county attorney, Chautauqua County, NY)
- "When a small number of complex, out-of-state requests consume such a large share of staff time, it slows our ability to respond to everyone." (City Clerk, Albuquerque)
- "Transparency isn't always about missing information. It's about helping residents find it." (clerk survey respondent)
- AI "is not a substitute for a FOIA professional's judgment on application of exemptions and foreseeable harm." (National Archives OGIS)

## What they must keep

- **Every requester is owed their own lawful response by their own deadline.** Look-alike requests can share the
  *work*, never the *obligation*: no closing one as a "duplicate" of another person's request.
- **Judgment stays human.** Nothing reaches a requester without a person reading it. No auto-denial, and no
  labelling of requests as "AI-written" (records laws are generally motive-neutral).
- **The law is local.** Deadlines, holidays, clarification and extension rules differ by jurisdiction and must be
  shown with their citation, never as legal advice.

## Steps we remove (the design brief)

| Today | With Records Desk | Atlassian piece doing the heavy lifting |
|---|---|---|
| Log the request, compute the deadline by hand | Due date set on arrival, with the steps and citation ("5 business days, skips Fri 25 Dec, 5 ILCS 140/3(d)") | JSM email channel and portal; Jira Due date; queues |
| Read a 3-page letter to find what is asked | The request is split into its asks, each quoted from the letter | Forge LLM, checked against the source text; works without it too |
| Search the website for each ask | Asks already published are matched to the page or dataset, with a drafted referral | Confluence reading room (also the JSM knowledge base) |
| Notice "I've seen this before" | Asks matching open requests are linked across requesters and names; one search task serves all of them, due by the earliest legal deadline | Jira issue links and sub-tasks |
| Write acknowledgment and clarification letters | A reply is drafted per request from the outcomes, citing the configured rule; the clerk edits and sends | JSM public reply; "Waiting for customer" |
| Answer the same release again next month | "Release to one, publish to all": released records become a reading-room page, so the portal deflects the next requester | Confluence + JSM knowledge base deflection |

What stays human: searching departments for records, reviewing and redacting, deciding exemptions, and sending
anything to a requester. Redaction is deliberately out of scope. It is crowded (Veritone, Axon, JustFOIA,
NextRequest), and a Codegeist 2025 entry already built a Forge redactor.

## Honest competitive position

- Granicus (GovQA), Casepoint/OPEXUS, Madison AI, Dekree and CivicRecordsOnline already sell duplicate detection
  and deflection to released records.
- In their public pages we found no product that:
  - splits a bundled request into separately handled asks;
  - pools the work across requesters while keeping each requester's statutory clock and reply separate;
  - runs natively in Jira Service Management and Confluence.

That combination is the claim, and we only make it to the extent the demo proves it.
