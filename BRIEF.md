# Idea brief: Public records request flood (FOIA and state open-records laws)
- **Folder:** apps/records-requests
- **Assigned Jira project keys:** PRR (plus PRR2 if needed)
- **Likely category:** Business Teams (government, and any public-facing records office such as universities or public hospitals). Decide.

## The pain
Records offices are being flooded by AI-drafted and commercial bulk requests, each with a statutory response deadline.
- Albuquerque requests rose 59% year on year.
- MIT Technology Review (Nov 2026) reports AI-drafted bulk requests taking "up to 20 hours a week" in one county. One clerk's few hours a week became half her day.

Evidence: /Users/saurabh/Documents/a/code.noindex/hackathons/codegeist/codegeist-context/research/round3/c-business-teams/SUMMARY.md and voices.csv. Verify and extend with your own sources, e.g.:
- r/foia
- records-officer forums
- state statutes for deadlines (e.g. Texas PIA, California CPRA, federal FOIA's 20 working days)

Dedicated tools exist (GovQA, NextRequest). Know them and be honest about how we differ.

## Pitch line (video only)
"AI wrote 500 records requests overnight. Our AI reads them, merges the copies, answers the ones already public, and leaves the clerk the few that need a human."

## Starting direction
**Reimagined:** AI handles the AI-written flood. Clerks handle judgment.
1. **The public files** through a JSM portal or email.
2. **Duplicates merge.** Near-duplicate requests cluster into one case with one answer.
3. **Already released? Answer it immediately** from the reading room (Confluence) of previously released records.
4. **Scope gets clarified early.** The agent drafts a clarification to the requester ("Did you mean…?") before staff time is spent. A human sends it.
5. **Each request has a statutory clock** (JSM SLA) per jurisdiction.
6. **Release to one, publish to all.** Released records go into the reading room, so the next identical request answers itself.
7. **A Rovo agent and MCP tools** for clerks.

## Real data leads
- Many agencies publish their request logs and portals (NextRequest portals are often public, and some cities publish logs on open-data portals). Find real request texts and logs with clear licences or public-records status.
- FOIA.gov annual report data.
- Verify everything. Avoid personal data in demos: redact or choose datasets without PII.

## Award fit
- **Category:** Business Teams.
- **Bonus:** Best Agents, or MCP (e.g. an outside AI asking "is this already public?").

## Watch out
- Judges may doubt governments use Atlassian. Find real evidence of public-sector or university use of JSM/Confluence, or frame the audience honestly.
- Never give legal advice. Deadlines are configurable per jurisdiction, with cited sources.
