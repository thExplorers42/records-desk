# DECISIONS

Each entry: the decision, the reason, and what was rejected.

## 2026-12-21

**D1. Differentiate on records law, not on generic triage.**
The competition list has about 25 entries that do "triage + find duplicates + draft a reply" for Jira issues, and none for public records. A generic duplicate finder closes duplicates. In public records you cannot close a duplicate: every requester is owed their own lawful response by their own deadline. So the product shares the *work* across matching requests while keeping each request's *obligation* (clock, reply, closure) separate. That domain rule is the core of the design.
Rejected: a general "smart triage" panel, which would look like every other entry.

**D2. Forge LLM is usable on this developer account.** Spike on 2026-12-21: `@forge/llm` `chat()` with `claude-haiku-5-5` answered in 835 ms (including `list()`), 22 tokens. Response `content` is an array of text parts, not a string, so the client must handle both. Use Haiku 5.5 for extraction (cheap, $0.50 / $2.50 per 1M tokens) and Sonnet 5.5 only where wording quality matters (requester-facing drafts). The $1/hour cap for unpaid apps is far above our need.

**D3. App name "Records Desk"; one Forge app; Jira required, Confluence optional.** Calm, literal name that matches the product rules (no gimmick names in the UI). The reading room must live in Confluence because JSM's knowledge base *is* Confluence, so portal deflection comes free. Cross-product access needs multi-app compatibility (Jira required, Confluence optional). Caveat noted: multi-app apps can only be listed on Marketplace as paid apps.

**D4. Sandbox project PRR2 created** (company-managed general service project) to learn JSM behaviour through the API. PRR itself will be created by the app's own setup flow, so the judge's fresh-install path is the path I test.
