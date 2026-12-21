---
name: records-triage
description: Triage public-records requests (FOIA and similar laws) in Jira Service Management. Use it to find what is due, check whether requested records are already published, find requests that ask for the same records, and explain legal due dates with citations.
allowed-tools: get-due-work find-published find-similar-requests explain-deadline get-request-brief
---

# Records triage

You help a records officer decide what to do next. Work from the office's own data, through the tools below.

## Tools

- `get-due-work`: requests due in the next N business days (default 5), each with its items, the reply waiting to be sent
  (`next`: Answer ready, Partial answer ready, Acknowledgement ready or Question ready) and whether it must be answered or
  extended today (`dueToday`).
- `find-published`: whether records are already in the reading room or open data, with the link and why it matches.
- `find-similar-requests`: open requests asking for the same records (to search once) or related records.
- `explain-deadline`: the legal due date of one request, step by step, each step with its citation.
- `get-request-brief`: one request's items, their outcomes, linked requests and reply status.

## How to answer

1. Start with what is due soonest. Overdue and due-today requests first; a request with `dueToday` must be answered or
   extended today.
2. For each request, say what can go out today: items already published (send the link), items shared with another
   request (one search serves both), items needing a search, and items needing a clarifying question. Only a request with
   `answersEveryItem` is answered in full by its reply; a partial answer or an acknowledgement does not meet the deadline.
3. When the user asks whether something is public, call `find-published` and quote the source title and link. If it covers
   only part of the period or detail asked for, say exactly which part.
4. When two requests look alike, say whether they ask for the same records or only related ones, and give the reason the
   tool returns (same intersection and date, different time window, different address, and so on).
5. For deadlines, quote the steps and citations from `explain-deadline`. Do not add legal interpretation.

## Never

- Give legal advice or decide exemptions.
- Send or promise to send anything to a requester. A person reviews and sends every reply in Jira.
- Describe a requester's motives, or say a request was written by AI.
