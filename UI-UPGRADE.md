# UI upgrade (production 3.9.x, 2026-12-21)

Goal: each screen is understood in one glance, looks like an established Marketplace app, and explains itself once, to
new users only. Same behaviour, data and permissions: no new scopes and no egress.

## What the kit offers, and what is used
- **Chart** (`StackBarChart`): requests by due day. A `DonutChart` was tried and dropped: its centre label is fixed and cut off.
- **`ProgressTracker`**: where a request or a search is (3–4 steps), and the setup checklist.
- **`Frame`** (own component inside UI Kit): the shared-search map. One per module, fed by bridge events, external CSS
  file and SVG only, so it needs no `permissions.content`. If it does not draw within 12 s the page shows a table.
- **`EmptyState`, `Lozenge`, `Badge`, `DynamicTable`, `Tabs`, `Popup`, `Modal`**, `xcss` tokens for light and dark.
- No Spotlight in UI Kit, so the tour is a `Modal` with a picture, one sentence and step dots.

## Screens
| Screen | The one glance | Before | Now |
|---|---|---|---|
| **Queues → One Search** | What is due when, and what to open first | Six number tiles and a table | **Next up** with one primary button, a **Due by day** chart and **Open items** bars, then tabs; shared searches drawn as a map |
| **Request panel** | How many days are left and what to do now | Text lines and a "How?" button | The clock as day boxes (days off are gaps, the due day marked), a progress tracker, one **Review reply** button, items with one colour bar; rare actions under **More** |
| **How it’s counted / item** | Why this date; why this answer | Lists of steps; fields first | The same day boxes with cited steps; the evidence first, then the fields |
| **Search task panel** | Is it ready to release, and to whom | Text and a button | Tracker (Attach files → Release → Done), files, one button, each request with its time left |
| **Space settings** | Is it on and set up | One long page with explanations | On/off and actions on top; tabs General, Reading room, Queues and filters, Example data |

## First-run tour
Three steps on the first visit to each screen, per person. Forge storage key `tour:<accountId>` holds the screen and the
date. It is marked as soon as it is shown, can be skipped, and **Take the tour** replays it.

## Removed from the UI
"Sample" and "demo" wording, repeated disclaimers and long explanations. "Not legal advice." stays as one quiet line under
the rule. The City of Chicago's required data notice sits behind **About the example data**. Provenance is in
[DATA.md](DATA.md) and the [README](README.md).

Before and after: [submission/ui-upgrade/](submission/ui-upgrade/).
