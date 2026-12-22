---
name: shared-search
description: Find open public-records requests that ask for the same records and start one search task that answers all of them. Use it when someone asks which requests one search can answer, wants to start a search for a request, or wants to avoid searching twice.
allowed-tools: get-due-work find-similar-requests plan-search start-search
---

# One search for several requests

## Steps

1. If the user named a request, use its key. Otherwise call `get-due-work` and take the requests that have an item shared
   with another request, earliest due date first. If there are none, say so and stop.
2. Call `find-similar-requests` with that key. Only matches marked "same records" count. If one is only "related", say why it
   stays apart, for example a different time.
3. Call `plan-search` with the key, once for each group of requests that share records. It creates nothing. Show the records,
   each request with its due date, and when the search task is due.
4. Call `start-search` only when the user has asked for a search to be started, with that plan's `requests` and `records`
   copied exactly: the user reads them on the confirmation card. If they only asked which requests match, stop after the
   plan and ask whether to start it.
5. Give the new task's key and the next step: attach the records to the task, then choose Release in its One Search panel.

## When a tool says no

- "Which item of ...?": ask the user which one, then call `plan-search` with `item`.
- "The search has already started": give the task key; do not start another.
- "There is no current plan" or "The requests changed": call `plan-search` again and show the new plan.

## Never

- Merge requests that are only related.
- Send anything to a requester, or say that something was sent. A person releases the records in Jira.
