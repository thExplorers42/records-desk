# One Search: architecture

One Forge app on Jira Service Management, Jira and Confluence, with Rovo. It stores nothing outside Atlassian and
makes no outside calls. The production version is eligible for Runs on Atlassian (`forge eligibility -e production`).

## Overview

```mermaid
%%{init: {'look': 'classic', 'theme': 'base', 'themeVariables': {'background': '#FFFFFF', 'fontFamily': 'Atlassian Sans, Segoe UI, Helvetica Neue, Helvetica, Arial', 'fontSize': '15px', 'primaryColor': '#F8F8F8', 'primaryTextColor': '#292A2E', 'primaryBorderColor': '#6B6E76', 'secondaryColor': '#E9F2FE', 'secondaryTextColor': '#292A2E', 'secondaryBorderColor': '#1868DB', 'tertiaryColor': '#FFFFFF', 'tertiaryTextColor': '#292A2E', 'tertiaryBorderColor': '#DDDEE1', 'lineColor': '#6B6E76', 'textColor': '#292A2E', 'edgeLabelBackground': '#FFFFFF', 'clusterBkg': '#FFFFFF', 'clusterBorder': '#DDDEE1', 'titleColor': '#292A2E', 'actorBkg': '#E9F2FE', 'actorBorder': '#1868DB', 'actorTextColor': '#292A2E', 'signalColor': '#6B6E76', 'signalTextColor': '#6B6E76', 'labelBoxBkgColor': '#F8F8F8', 'labelBoxBorderColor': '#6B6E76', 'labelTextColor': '#292A2E', 'loopTextColor': '#6B6E76', 'noteBkgColor': '#EFFFD6', 'noteBorderColor': '#6A9A23', 'noteTextColor': '#292A2E', 'sequenceNumberColor': '#FFFFFF', 'transitionColor': '#6B6E76', 'transitionLabelColor': '#292A2E', 'stateLabelColor': '#292A2E'}}}%%
flowchart LR
    subgraph PEOPLE["People"]
        EXT(["`**MCP client**
        for example Claude`"])
        OFF(["`**Records officer**`"])
        REQ(["`**Requester**`"])
    end
    subgraph SITE["Atlassian site"]
        ROVO["`**Rovo**
        agent and MCP server`"]
        UI["`**One Search screens**
        request panel, Today page, settings`"]
        ROOM["`**Confluence**
        reading room`"]
        ISSUE["`**Jira Service Management**
        request by email or portal`"]
    end
    subgraph FORGE["Forge app, runs on Atlassian"]
        ACT["`**Actions**
        find, plan, start a search`"]
        PREP["`**Prepare on arrival**
        trigger, queue, worker`"]
        LLM["`**Forge LLM**
        Claude Haiku`"]
        KVS["`**Forge KVS**
        settings, caches`"]
    end
    EXT <-->|"calls tools"| ROVO
    OFF <-->|"asks"| ROVO
    OFF <-->|"reviews"| UI
    REQ <-->|"request in,<br/>replies out"| ISSUE
    UI ==>|"Release and publish:<br/>a person clicks"| ROOM
    UI ==>|"Send reply:<br/>a person clicks"| ISSUE
    ROVO <--> ACT
    ACT -.->|"reads, and starts a search<br/>once a person confirms"| SITE
    ROOM -->|"published records"| PREP
    ISSUE <-->|"due date, items,<br/>reply draft"| PREP
    PREP <-->|"split and check"| LLM
    PREP <--> KVS
    classDef person fill:#E9F2FE,stroke:#1868DB,color:#292A2E,rx:8px,ry:8px
    classDef app fill:#F8F8F8,stroke:#6B6E76,color:#292A2E,rx:8px,ry:8px
    classDef published fill:#EFFFD6,stroke:#6A9A23,color:#292A2E,rx:8px,ry:8px
    class EXT,OFF,REQ,UI person
    class ACT,PREP,LLM,KVS,ROVO,ISSUE app
    class ROOM published
```

Thick arrows are the only ways anything reaches a requester or the public: a person clicks **Send reply** or
**Release**.

## Prepare on arrival

```mermaid
%%{init: {'look': 'classic', 'theme': 'base', 'themeVariables': {'background': '#FFFFFF', 'fontFamily': 'Atlassian Sans, Segoe UI, Helvetica Neue, Helvetica, Arial', 'fontSize': '15px', 'primaryColor': '#F8F8F8', 'primaryTextColor': '#292A2E', 'primaryBorderColor': '#6B6E76', 'secondaryColor': '#E9F2FE', 'secondaryTextColor': '#292A2E', 'secondaryBorderColor': '#1868DB', 'tertiaryColor': '#FFFFFF', 'tertiaryTextColor': '#292A2E', 'tertiaryBorderColor': '#DDDEE1', 'lineColor': '#6B6E76', 'textColor': '#292A2E', 'edgeLabelBackground': '#FFFFFF', 'clusterBkg': '#FFFFFF', 'clusterBorder': '#DDDEE1', 'titleColor': '#292A2E', 'actorBkg': '#E9F2FE', 'actorBorder': '#1868DB', 'actorTextColor': '#292A2E', 'signalColor': '#6B6E76', 'signalTextColor': '#6B6E76', 'labelBoxBkgColor': '#F8F8F8', 'labelBoxBorderColor': '#6B6E76', 'labelTextColor': '#292A2E', 'loopTextColor': '#6B6E76', 'noteBkgColor': '#EFFFD6', 'noteBorderColor': '#6A9A23', 'noteTextColor': '#292A2E', 'sequenceNumberColor': '#FFFFFF', 'transitionColor': '#6B6E76', 'transitionLabelColor': '#292A2E', 'stateLabelColor': '#292A2E'}}}%%
sequenceDiagram
    autonumber
    actor R as Requester
    participant J as Jira Service Management
    participant Q as Trigger and queue
    participant W as Worker
    participant L as Forge LLM
    participant K as Reading room index
    actor O as Records officer
    R->>J: Request by email or portal
    J->>Q: Issue created
    Q->>W: Prepare this request
    W->>W: Due date from the jurisdiction rule
    W->>L: Split the letter into items
    alt every item quotes the letter
        L-->>W: Items
    else the model is off, slow or wrong
        W->>W: Rule-based split
    end
    W->>K: Published records, cached from Confluence
    W->>W: Match items to records and to open requests
    W->>L: Check each published match
    L-->>W: answers, partly or no, with the reason
    W->>J: Due date, links, internal note, state and reply draft
    O->>J: Opens the request and reviews the panel
    O->>J: Send reply, a person clicks
    J-->>R: Public reply by email
```

- **Idempotent.** The state stores a hash of the request text; the same text is not prepared twice. An edit to the
  summary or description, or a requester's answer in a comment, prepares it again. Items the officer edited, and
  items already answered, are kept.
- **Late events.** Forge can deliver an issue event late, so the panel also queues preparation when it is opened.
- **The model only helps.** A split is accepted only when every item quotes the letter. A model check can only make
  a published match more careful. With AI turned off in settings, everything still works.
- **Look-alikes.** When a new request matches an earlier one, the earlier one is prepared again, so both show the
  shared search.

## Release to each, publish for all

```mermaid
%%{init: {'look': 'classic', 'theme': 'base', 'themeVariables': {'background': '#FFFFFF', 'fontFamily': 'Atlassian Sans, Segoe UI, Helvetica Neue, Helvetica, Arial', 'fontSize': '15px', 'primaryColor': '#F8F8F8', 'primaryTextColor': '#292A2E', 'primaryBorderColor': '#6B6E76', 'secondaryColor': '#E9F2FE', 'secondaryTextColor': '#292A2E', 'secondaryBorderColor': '#1868DB', 'tertiaryColor': '#FFFFFF', 'tertiaryTextColor': '#292A2E', 'tertiaryBorderColor': '#DDDEE1', 'lineColor': '#6B6E76', 'textColor': '#292A2E', 'edgeLabelBackground': '#FFFFFF', 'clusterBkg': '#FFFFFF', 'clusterBorder': '#DDDEE1', 'titleColor': '#292A2E', 'actorBkg': '#E9F2FE', 'actorBorder': '#1868DB', 'actorTextColor': '#292A2E', 'signalColor': '#6B6E76', 'signalTextColor': '#6B6E76', 'labelBoxBkgColor': '#F8F8F8', 'labelBoxBorderColor': '#6B6E76', 'labelTextColor': '#292A2E', 'loopTextColor': '#6B6E76', 'noteBkgColor': '#EFFFD6', 'noteBorderColor': '#6A9A23', 'noteTextColor': '#292A2E', 'sequenceNumberColor': '#FFFFFF', 'transitionColor': '#6B6E76', 'transitionLabelColor': '#292A2E', 'stateLabelColor': '#292A2E'}}}%%
sequenceDiagram
    autonumber
    actor O as Records officer
    participant P as One Search panel
    participant J as Jira
    participant C as Confluence reading room
    actor A as Requester A
    actor B as Requester B
    O->>P: Create search task on a shared item
    P->>J: One task, due on the earliest legal date, linked to every waiting request
    O->>J: Attaches the records to the task
    O->>P: Release to 2 requests, with Publish
    P->>J: Request A gets its own reply with the files
    J-->>A: Email with the files
    P->>J: Request B gets its own reply with the files
    J-->>B: Email with the files
    P->>C: A page for the released records
    Note right of C: The next request for<br/>these records gets a<br/>link to this page
```

## Where the data lives

| What | Where |
|---|---|
| A request's state: received date, deadline steps, items, outcomes, sources and reasons, reply draft, what was sent | Jira issue property `records-desk` on the request |
| JQL fields: `recordsStage`, `recordsOutcome`, `recordsDue`, `recordsItems`, `recordsSharesWith` | `jira:entityProperty` index of that property |
| A search task's waiting requests and release record | Issue property on the task |
| "One Search is on for this project" | Project property `records-desk-project` (also the panel's display condition) |
| Settings per project (jurisdiction, time zone, closures, reading room, AI on/off) | Forge KVS |
| A shared-search plan the agent showed (one person, one use, 30 minutes) | Forge KVS |
| The reading room index (published records, in chunks), model split and check caches, the link type id | Forge KVS |
| Published datasets and released records | Confluence pages in the reading-room space |
| Requester messages | JSM public replies; the app's notes are internal notes |

## Modules

| Module | Key | Purpose |
|---|---|---|
| `trigger` | `request-events` | Issue created, updated, commented (`ignoreSelf`) → queue |
| `consumer` | `prepare-consumer` | Queue `records-desk-prepare` → `prepareWorker` (300 s timeout) |
| `jira:issueContext` | `records-desk-panel` | The One Search panel on each request and search task |
| `jiraServiceManagement:queuePage` | `records-desk-today` | Today: overdue, to answer or extend today, answers ready, due soon, shared searches, waiting; shown only in projects where One Search is on (display condition on the project property) |
| `jira:projectSettingsPage` | `records-desk-settings` | One-click setup with sample data; jurisdiction, time zone, closures, reading room, AI |
| `jira:entityProperty` | `records-desk-index` | JQL aliases over the request state |
| `rovo:agent` | `records-desk-agent` | The One Search agent |
| `rovo:skill` | `shared-search` | Find requests one search can answer, plan it, start it on request (`app/skills/shared-search/SKILL.md`) |
| `rovo:skill` | `records-triage` | Reusable triage skill (`app/skills/records-triage/SKILL.md`) |
| `action` | eight keys | `plan-search` (read), `start-search` (create: Rovo asks the person to confirm), `get-due-work`, `find-published`, `find-similar-requests`, `explain-deadline`, `get-request-brief`, `prepare-request` |
| `rovo:mcp` | `records-desk-mcp` | The five read-only actions as MCP tools |
| `llm` | `records-llm` | Forge LLM, Claude models |

## Permissions

| Scope | Why |
|---|---|
| `read:jira-work`, `write:jira-work` | Read requests; set Due date; comments, links, issue properties; create search tasks |
| `read:jira-user` | Show who a request is from |
| `manage:jira-configuration` | Create the "Shares records" issue link type once |
| `manage:jira-project` | The project property that turns One Search on for a project |
| `read:servicedesk-request`, `write:servicedesk-request` | Request types; public replies with attachments; the sample requests |
| `manage:servicedesk-customer` | Sample requesters (reserved `example.com` addresses, never delivered) |
| `storage:app` | Forge KVS |
| `read:space:confluence`, `write:confluence-space` | Find or create the reading-room space |
| `read:page:confluence`, `write:page:confluence`, `read:confluence-content.summary`, `search:confluence` | Read and publish reading-room pages |
| `read:content-details:confluence`, `write:attachment:confluence` | Attach the released files to the reading-room page |

## Code layout

- `app/src/core/`: pure logic with unit tests: deadlines and calendars, jurisdictions, the splitter, matching
  (TF-IDF with anchors), coverage periods, outcomes, letters, view models.
- `app/src/forge/`: everything that calls Atlassian: Jira, JSM, Confluence, Forge LLM, settings, the preparation
  pipeline, the clerk's actions, the Rovo actions.
- `app/src/frontend/`: the three UI Kit screens.
- `app/src/dev.js`: the development harness (a token-guarded web trigger added only by `scripts/deploy.sh development`;
  production has none).

Design decisions and what we rejected (Forge SQL, an external agent server, Rovo search as the matcher) are in
[DECISIONS.md](../DECISIONS.md).
