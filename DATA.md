# DATA: what One Search runs on

Everything in the demo comes from real public sources. Where we made something up (requester labels, summaries,
received dates), it is listed under **What is ours** below and labelled in the product.
Research notes with every URL and quote: `research/data-sources.md`. Licences are our reading and not legal advice.

## Sources at a glance

| Source | Licence / terms | What we use it for | Where |
|---|---|---|---|
| **City of Chicago FOIA request logs**: 47 datasets, one per department, 2010–2026 ([index](https://www.chicago.gov/city/en/dataset/foia_request_logs_by_dept.html)) | [Chicago Data Portal Terms of Use](https://www.chicago.gov/city/en/narr/foia/data_disclaimer.html). Attribution and a disclaimer are required; this is not an open licence | The sample requests (verbatim texts); near-duplicate and "already public" measurements; due-date validation | `data/scripts/01–03, 05, 10, 11, 20` |
| **Chicago Data Portal catalog** (1,570 assets, 928 datasets) and full metadata for 25 datasets | Same Terms of Use. 23 of the 26 we checked say "See Terms of Use"; 3 have no licence field | The sample reading room: published datasets that answer common requests | `data/scripts/04, 20` → `app/src/sample/reading-room.json` |
| **Statutes and official guidance** (Illinois FOIA, US FOIA, Texas PIA, Washington PRA, UK FOIA, others) | Statutes are public law. US federal works have no copyright ([17 U.S.C. 105](https://www.law.cornell.edu/uscode/text/17/105)) | Jurisdiction rules: deadlines, extensions, clarification effects, citations | `research/statutes.md` → `app/src/core/jurisdictions.js` |
| **DOJ OIP FY2025 summary of annual FOIA reports** ([PDF](https://www.justice.gov/oip/media/1450791/dl)) | US government work, no copyright | Pitch numbers: volume, backlog, cost, duplicate closures | README, video |
| **Washington JLARC 2025 public records reporting** ([summary](https://leg.wa.gov/jlarc/reports/PublicRecordsData/printExec26.pdf), [full dataset](https://jlarc.azureedge.net/publicrecordsreporting/2025%20JLARC%20Public%20Records%20Full%20Dataset.xlsx)) | No licence statement found; cited, not redistributed | Pitch numbers: requests, staff hours, cost per request | README, video |
| **Illinois Attorney General PAC annual report 2025** ([PDF](https://illinoisattorneygeneral.gov/Page-Attachments/FOIAPAC/PAC-ANNUAL-REPORTS/2026PublicAccessCounselorReport.pdf)) | Cited, not redistributed | Context: 6,080 requests for review in 2025 (disputes, not volume) | README |

## 1. City of Chicago FOIA request logs

- **Obtained.** All 47 logs, downloaded as CSV with metadata on 2026-12-21 (`01_chicago_foia_download.sh`).
  - 480,386 rows in all files; 445,723 in canonical department logs.
  - 363,559 rows remain after removing exact-row duplicates.
- **Transformed** (`02_chicago_normalize.py`):
  - One schema: department, request id, dates, organisation, description.
  - Requester names are **dropped**. Only a truncated SHA-256 hash of the normalised name is kept, used to tell
    "same requester" from "different".
  - Dates are parsed; implausible dates are flagged.
- **Measured** (`03_chicago_analysis.py` → `data/derived/chicago_analysis_stats.json`):
  - **Near-duplicates.** 11.4% of requests in free-text departments have a near-copy within 30 days.
    - Of the hits, 6,835 come from the same requester and 6,538 from a different one.
    - In 46% of near-copy pairs the numbers differ (an address, a ticket, a year), so they ask for different
      records. One Search uses this: a number or time-window conflict blocks a "same records" verdict.
  - **Already published.** This is a heuristic band, not a measurement: 1.5% (dataset-name match) to 4.8% (topic
    match) of all logged requests; up to about 24% in some departments (`05_chicago_request_to_dataset.py`).
    None of the 47 logs records an "already public" outcome, so there is no ground truth.
  - **Personal data in the text.** Of 357,232 descriptions, 1,595 contain an email address, 2,252 a phone number and
    about 7,485 look like they name a person. This is why requester-side text is never copied into a public page.
- **Due dates** (`10_chicago_due_date_check.py`). This checks One Search's deadline engine against 473,433 logged
  (received, due) pairs.
  - 74.2% match "5 business days" exactly under the Illinois calendar: federal holidays plus Lincoln's Birthday
    and Casimir Pulaski Day. With weekends only the match is 61.4%; with federal holidays only, 71.8%.
  - Of the rest, 2.8% fit the 10-day extension, 2.1% the 21-day commercial or recurrent-requester deadline, and
    6.0% were logged as due on the day received.
  - `11_make_due_date_fixture.py` extracts 200 real (received, due) pairs into
    `app/test/fixtures/chicago_il_due_dates.json`. It contains no text and no personal data. A regression test
    reproduces all 200.

## 2. Chicago Data Portal (the sample reading room)

- **Catalog** (`04_chicago_catalog.py`, Socrata Discovery API): 1,570 assets → `data/derived/chicago_catalog.json`
  (id, name, description ≤600 chars, category, tags, permalink, updated).
- **Reading-room entries** (`20_make_sample_set.py`): 25 datasets chosen because people ask for them by FOIA.
  - They cover traffic cameras, traffic counts, crashes, towing, contracts, payments, food inspections, permits,
    licences, 311 and others.
  - Full metadata comes from `https://data.cityofchicago.org/api/views/<id>.json`, cached under `data/raw/`:
    the full description, column names with descriptions, the last update and the publisher.
  - The coverage period is read from the description where it is stated, e.g. "from July 1, 2014 until present".
    This lets the product say "partly published" honestly when an ask needs years the dataset doesn't have.
  - Output: `app/src/sample/reading-room.json`.
- **In the product:** **Set up reading room** creates one Confluence page per entry, with:
  - the description and the columns;
  - a link to the City's dataset;
  - the publisher;
  - the City's required disclaimer.
  These are proactively published datasets, not documents released after a request, and each page says so.

## 3. The sample set (what **Load 13 example requests** creates)

`app/src/sample/requests.json`, built by `20_make_sample_set.py`. Provenance per request:
`data/derived/sample_set_provenance.csv` (source dataset, row, original received and due dates).

**Real:**
- **14 request descriptions, verbatim** from the Finance and Transportation logs, 2016–2026. One edit: the six-item
  letter (Finance row 8962) starts "f1. A list…" in the log; the stray "f" was removed (noted in the sample's `source.edit`).
  - The only edits: whitespace collapsed and mis-decoded characters repaired.
  - A text is rejected if the personal-data filter finds an email, phone number, title plus name, plate, VIN or
    "[REDACTED]".
- **They include:**
  - a real six-part letter about red-light and speed camera data;
  - two different requesters asking for the same ticket-payment records 9 days apart;
  - four requests for red-light camera video of one intersection on one night, filed within a week. Two
    different requesters asked for the same 4:00–4:30 am window, one with the street names reversed; another
    asked for 3:00–3:30 am, which is different footage;
  - requests already answered by published datasets (speed camera locations, daily violations by camera, traffic
    counts);
  - a request too broad to search ("All Red Light Camera and Speed Camera Violation Fines & Records.").

**What is ours** (disclosed here and in the README; the product shows these like any customer's records):
- **Requester labels.** "Newsroom", "Resident", "Research institute" and so on are our generalisation of the log's
  organisation column. We never read requester names. Contact addresses are `records-requester-NN@example.com`
  (reserved domain, never delivered).
- **Summaries.** The JSM Summary line is written by us, because the logs only hold a description. Look-alike
  requests get deliberately different summaries, so matching has to rely on the text.
- **Received dates are simulated.** Each request is placed 0–6 business days before the day it is loaded, so the
  clocks are live during a demo. The original order inside each look-alike group is kept; the original gaps (up to 9
  days) are compressed. The original dates are in the provenance file.
- **Reading-room pages** are our layout of the City's metadata. Released-records pages created during the demo
  contain only what the clerk attaches.

## 4. Statutes and jurisdiction rules

Researched from primary sources (statute text and official guidance) in `research/statutes.md`, with a
machine-readable `research/statutes.json`. The app's `jurisdictions.js` encodes each rule as data:
- deadline days and day type;
- extension;
- what a clarification does (nothing, pause, or restart);
- acknowledgment;
- holiday calendar;
- the citation for every step.

The Illinois rule is checked against the City's own due dates (section 1). The other jurisdictions are checked by
unit tests built from the statute text, not against agency data.

## 5. Numbers used in the pitch (all cited)

| Number | Source |
|---|---|
| 1,707,197 federal FOIA requests in FY2025 (record; +13.7%); backlog 339,671 (+27%); $661.4M total cost; 4,823 FTE | DOJ OIP FY2025 summary, pp. 3, 11, 21 |
| 3.24% of processed federal requests closed as "Duplicate"; 29.73% "No records" | same, p. 8 |
| Washington, 2025: 465,228 requests, 1,644,855 staff hours (about 3.5 hours each), about $129M (about $277 per request); 8% needed clarification | JLARC 2025 summary + full dataset (`05_wa_jlarc_summary.py`) |
| Chicago: 363,559 logged requests; 11.4% near-copies within 30 days; 74.2% of due dates = 5 business days under the Illinois calendar | Our analysis of the City's logs (sections 1–2) |
| Requests to the US Dept. of Education at least 29% AI-assisted, twice as long, 83% asking for long lists | MIT Technology Review, 2026-11-25 (`research/users-market.md`) |

## Attribution (shown in the README, the video description and every reading-room page)

> Request texts and dataset descriptions: City of Chicago FOIA Request Logs and Chicago Data Portal
> (data.cityofchicago.org), published by the City of Chicago under the Data Portal Terms of Use
> (https://www.chicago.gov/city/en/narr/foia/data_disclaimer.html). Requester names were removed. One Search is an
> independent hackathon project, not affiliated with or endorsed by the City of Chicago.
>
> This site provides applications using data that has been modified for use from its original source,
> www.cityofchicago.org, the official website of the City of Chicago. The City of Chicago makes no claims as to the
> content, accuracy, timeliness, or completeness of any of the data provided at this site. The data provided at this
> site is subject to change at any time. It is understood that the data provided at this site is being used at
> one's own risk.

The second paragraph is the City's required wording, quoted verbatim.

## Not used, and why

- **MuckRock.** Its terms exclude derivative use and data mining, and the site is bot-walled.
- **NextRequest portals.** Request texts belong to the requesters and the terms grant no reuse right. We use only a
  screenshot for the competitor comparison.
- **Texas OAG ruling counts.** The primary site was unreachable, and the third-party figure is unverified.
- **Seeded fake requests.** None. Every request text is real.

## Reproducing

```sh
cd data/scripts
./01_chicago_foia_download.sh               # 47 logs + metadata → data/raw (gitignored)
python3 -I 02_chicago_normalize.py          # → data/derived/chicago_foia_requests_normalized.csv (gitignored)
python3 -I 03_chicago_analysis.py           # near-duplicates, already-public heuristic, PII counts
python3 -I 04_chicago_catalog.py            # catalog
python3 -I 05_chicago_request_to_dataset.py # dataset-name overlap
python3 -I 10_chicago_due_date_check.py     # due-date validation
python3 -I 11_make_due_date_fixture.py      # 200-pair test fixture
python3 -I 20_make_sample_set.py            # sample requests + reading room for the app
```

The repo commits only small derived files. Bulk request text (the normalised CSV, the near-duplicate pairs and the
match lists) is regenerated by the scripts and kept out of git, because it still contains personal data the City
published.
