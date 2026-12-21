# Records Desk: data sources, licences and measured numbers

Researched 2026-12-21. Every figure carries a URL. Items I could not confirm are marked **UNVERIFIED**.
Numbers I computed myself are marked **(computed)** with the script that produced them. This is research, not legal advice.

Files produced by this pass:
- `data/derived/chicago_catalog.json` (1,570 catalog assets)
- `data/derived/chicago_request_to_dataset_examples.csv` (30 request-to-dataset pairs)
- `research/reading-room-candidates.csv` (39 candidate entries)
- scripts `data/scripts/04_chicago_catalog.py`, `05_chicago_request_to_dataset.py`, `05_wa_jlarc_summary.py`

---

## 1. Licences and attribution

### What the portal says

**Per-dataset licence field (local metadata, all 47 FOIA-log datasets).** I read `licenseId` and `license` in every `data/raw/chicago_foia_logs/metadata/view_*.json`:

| `license` field | Datasets |
|---|---|
| `{"name": "See Terms of Use"}`, `licenseId: SEE_TERMS_OF_USE` | 5: `5ztz-espx` (Planning and Development), `8gyi-fawp` (Treasurer), `9hg4-5wbw` (Housing), `mmws-fang` (Assets, Information & Services), `p4j4-pzyn` (Water) |
| empty (no licence set) | 42 |

None carries a Creative Commons, ODbL or public-domain licence. All 47 have `attribution` = "City of Chicago", except City Clerk ("Office of the Chicago City Clerk"), Chicago Public Library, Public Building Commission, Police ("Chicago Police Department") and the two stray uploads (empty).
Of 26 non-FOIA datasets I spot-checked through `https://data.cityofchicago.org/api/views/<id>.json` (the ones in the reading-room list), 23 say "See Terms of Use" and 3 are empty (`y93d-d9e3`, `53t8-wyrc`, `zidz-sdfj`).

**Portal Terms of Use** (the page the portal footer links to): https://www.chicago.gov/city/en/narr/foia/data_disclaimer.html . The footer link on the portal FAQ page is `http://www.cityofchicago.org/city/en/narr/foia/data_disclaimer.html`, per https://data.cityofchicago.org/stories/s/Data-Portal-FAQ/iy9c-7e89/ . Operative text, quoted verbatim:

> "The City of Chicago (“City”) voluntarily provides the data on this website as a service to the public. The City makes no warranty, representation, or guaranty as to the content, accuracy, timeliness, or completeness of any of the data provided at this website. The City makes this data available on an “as is” basis …"

> "Any user of this website providing any software application, or other secondary or derivative application using data supplied at this website shall do the following: Include the following disclaimer at the site where the software application, or other secondary or derivative application can be accessed or downloaded: “This site provides applications using data that has been modified for use from its original source, www.cityofchicago.org, the official website of the City of Chicago. The City of Chicago makes no claims as to the content, accuracy, timeliness, or completeness of any of the data provided at this site. The data provided at this site is subject to change at any time. It is understood that the data provided at this site is being used at one’s own risk.” Comply with any additional Terms of Use set forth by the City agency or department providing data used by the software application … including, without limitation, requirements to include additional citations or disclaimers at the site where the application can be accessed or downloaded."

> "The City may require a user of this data to terminate any and all display, distribution or other use of any or all of the data provided at this website for any reason including, without limitation, violation of these Terms of Use or other terms as defined by City agencies or departments contributing data to this website."

> "The City reserves the right to claim or seek to protect any patent, copyright, trademark, or other intellectual property rights in any of the information … If the City claims or seeks to protect any intellectual property rights … then this website will so indicate on the webpage on or from which such information … [is] accessed."

> Indemnity: "To the fullest extent permitted by law, any user of the data provided at this website shall indemnify and hold harmless the City from any claim, loss, damage, injury, or liability of any kind … that arises directly or indirectly, in whole or in part, from that user’s use of this data, including any secondary or derivative use of the information provided herein."

**Portal FAQ** (https://data.cityofchicago.org/stories/s/Data-Portal-FAQ/iy9c-7e89/):
- "May I use the data in a dataset for a specific purpose? Probably. … the whole point of the Data Portal is to provide public data for a wide variety of uses so most normal uses will be fine and are encouraged."
- "commercial uses, including those that charge for access, must comply with the Terms of Use, of course. However, they are not restricted merely by being commercial."
- "Can you give any interpretation of or exceptions to the Terms of Use? No. And if we did so, including on this page, you could not rely on it for legal purposes, anyway."
- "Totally apart from what may or may not be required, is it a best practice to make it as clear as possible what data originated from a dataset (and when) and what is your own interpretation, transformation, or other derivative product? Yes."
- API: "There is no particular set limit on how often you may make API calls … please be thoughtful and reasonable."

**The City says FOIA requests are public.** https://www.chicago.gov/city/en/progs/foia.html : "Please note that all FOIA requests are posted online. When you submit a FOIA request, your name and information about the request will be made available on the City's website."

### Conclusion: may we reuse the request texts?

**Yes, with conditions** (my reading; the City declines to interpret its terms, so this is not legal advice):
1. The City publishes the logs itself, states that requests are posted online, and the FAQ says normal uses are "encouraged". No term prohibits redistribution, display in a video, or a public GitHub repo.
2. The ToU is a disclaimer-and-attribution regime, **not an open licence**. Do not call the data "CC-BY" or "open licence". There is no explicit grant, and the City can demand that use stops.
3. Our app is a "secondary or derivative application", so the **mandatory disclaimer above must appear verbatim** on every public surface (README, demo site or Marketplace listing, video description, reading-room footer). Say the data was modified (we dropped requester names, normalised text and de-duplicated).
4. Requester names are published by the City, but we drop them anyway. The request text itself can hold personal data: in the earlier analysis, 1,595 of 357,232 descriptions contain an email, 2,252 a phone number, and about 7,485 look like they name a person (`data/derived/chicago_analysis_stats.json`, key `pii`). Some texts also hold home addresses. Only publish rows that passed the PII filter (see section 2) and a human read.
5. The indemnity clause is broad. Keep the demo non-commercial and do not present the City as a partner.
6. GitHub repo advice: commit only a small, filtered sample plus the download script, not the 480k-row files.

### Attribution wording (copy as is)

> Request texts and dataset descriptions: City of Chicago FOIA Request Logs and Chicago Data Portal (data.cityofchicago.org), published by the City of Chicago under the Data Portal Terms of Use (https://www.chicago.gov/city/en/narr/foia/data_disclaimer.html). Requester names were removed. Records Desk is an independent hackathon project, not affiliated with or endorsed by the City of Chicago.
>
> This site provides applications using data that has been modified for use from its original source, www.cityofchicago.org, the official website of the City of Chicago. The City of Chicago makes no claims as to the content, accuracy, timeliness, or completeness of any of the data provided at this site. The data provided at this site is subject to change at any time. It is understood that the data provided at this site is being used at one’s own risk.

(The second paragraph is the City's required text. The "not affiliated" sentence is my addition.)

### Other sources used in the demo

- US federal documents and statistics: no copyright in works of the US Government, 17 U.S.C. 105 ("Copyright protection under this title is not available for any work of the United States Government"), https://www.law.cornell.edu/uscode/text/17/105 . Third-party material inside a federal file can still be protected, and FOIA releases can contain redacted personal data.
- MuckRock and NextRequest: restrictive or silent on reuse, see section 5.

---

## 2. Already-published index (Chicago Data Portal)

### Method
- Source: Socrata Discovery API, `https://api.us.socrata.com/api/catalog/v1?domains=data.cityofchicago.org&only=<type>&limit=100&offset=…`, paged to the end for each type. Script: `data/scripts/04_chicago_catalog.py` (uses curl because the uv-managed Python has no CA bundle for that host).
- Output: `data/derived/chicago_catalog.json`, array of `{id, name, description (≤600 chars), category, tags, permalink, updatedAt, type, attribution}`.

### Counts (fetched 2026-12-21)
| Type | Count |
|---|---|
| dataset | 928 |
| map | 339 |
| chart | 155 |
| file | 144 |
| href | 4 |
| **Total unique assets** | **1,570** |

- 45 assets are in category FOIA (the request logs). Excluding those leaves 882 usable "already public" datasets (883 assets in non-FOIA categories, minus one uncategorised log).
- 380 of the 928 datasets were updated in the 365 days before 2026-12-21 (by catalog `updatedAt`).
- Top dataset categories: Education 214, Administration & Finance 171, Health & Human Services 99, Transportation 88, Community & Economic Development 87.
- The Discovery API does not return a licence field. Per-dataset licence is available from `/api/views/<id>.json` only (see section 1).

### Request-to-dataset overlap (HEURISTIC, rough)
Script `data/scripts/05_chicago_request_to_dataset.py`. Population: 357,232 canonical, exact-row-deduplicated requests that have a description, from `chicago_foia_requests_normalized.csv`. For each dataset name I keep its distinctive stems (stopwords, years, "historical", "deprecated" dropped; stemmed), usable for 837 of the 882 datasets (≥2 stems).
- **Strict match**: all stems present in the request and an adjacent name bigram occurs as a phrase.
- **Loose match**: strict, or (≥3 stems, ≥75% present, adjacent bigram).

| | Requests | Share of 357,232 |
|---|---|---|
| Strict match to at least one dataset name | **5,498** | 1.54% |
| Loose match | 8,117 | 2.27% |

Most-matched datasets (strict, best match per request): 311 Service Requests 1,286; Building Permits 912; Business Licenses 735; Food Inspections 571; Building Violations 371; Ordinance Violations 201; Special Events 181; Business Owners 141; Red Light Camera Violations 121; Public Chauffeurs - Historical 75.
Share by department (strict): Cultural Affairs & Special Events 23.8% (117 of 491); 311 19.4% (315 of 1,625); Health 12.4% (713 of 5,768); Business Affairs & Consumer Protection 9.0% (1,565 of 17,305); City Clerk 7.5%; Water 6.9%; Planning and Development 3.5%; Finance 2.7%.

**How to read this next to the earlier topic-pattern heuristic** (`03_chicago_analysis.py`): that one found 17,118 requests (4.79%; 13.71% inside free-text departments) touching topics that have public lookups (contracts, business licences, 311, salaries, permits, cameras, food inspections, budget, TIF…). So the honest band is **about 1.5% (dataset-name match) to 4.8% (topic match) of all logged requests**, or up to roughly 14% in the departments whose logs hold free text. Neither is a measured count.

### Caveats
- Name overlap is not proof that the dataset answers the request. The request may need other years, other fields, or one specific record. Example: one logged request asks for 2020 life-expectancy data and cites the portal dataset, which stops at 2010.
- Generic names ("311 Service Requests", "Building Permits") also match requests for a single record at a single address, which an open dataset covers only in bulk.
- 45 of the 882 datasets have fewer than two distinctive name words and were not matched (e.g. "Arrests", "Wards").
- Maps and charts were not matched because they duplicate parent datasets.
- The logs run 2010 to 2026 but the portal changes. Some matched datasets are deprecated or one-off (for example "Grocery Stores - 2013").

### Examples file
`data/derived/chicago_request_to_dataset_examples.csv`: 30 pairs (request text ≤300 chars, matched dataset, permalink, dataset `updatedAt`, department, source log, date received).
Selection: strict matches only; automatic filter rejecting emails, phones, street-address patterns, titles ("Mr.", "Attorney"), "[REDACTED]", DOB/VIN/plate words and capitalised name-like pairs; 3-per-dataset pool; then I read the pool and picked 30 by hand, dropping vague ones and requests naming a business or person. I also excluded the "Current Employee Names, Salaries" dataset because the dataset itself lists employee names. The datasets' temporal coverage was not checked pair by pair.

---

## 3. Federal numbers (FOIA)

Source: DOJ Office of Information Policy, **"2025 Annual FOIA Report Summary"** (Summary of Annual FOIA Reports for Fiscal Year 2025), https://www.justice.gov/oip/media/1450791/dl (PDF, 25 pages; page numbers below are the printed ones). Announcement: https://www.justice.gov/oip/blog/summary-fiscal-year-2025-annual-foia-reports-published (2 July 2026). Underlying data: https://www.foia.gov/data.html . The report says "In Fiscal Year 2025, 117 agencies were subject to the FOIA" (p.2). FY2025 = 1 Oct 2024 to 30 Sep 2025.

| Measure | FY 2025 | Page |
|---|---|---|
| Requests received | **1,707,197** (record; +13.7%, +205,765 vs FY2024) | 3 |
| Requests processed | **1,635,055** (about +9%) | 6 |
| Backlog at year end | **339,671** (+27% vs FY2024). "Backlogged" = pending beyond 20 working days (30 with unusual circumstances) | 11 |
| Total estimated cost of FOIA activities | **$661,394,858.43**: processing $610,670,216.34 (92.33%), litigation $50,724,642.09 (7.67%) | 21 |
| Fees collected | $2,511,193.04 (0.38% of cost) | 21 |
| Full-time FOIA staff (FTE) | **4,823.17** (includes part-time shares of staff time) | 21 |
| Average processing time, simple track | 48.96 days (FY2024: 44) | 14 |
| Processed requests closed after substantive review | 50.44% (824,767); of those 93.72% (772,999) full or partial release | 8–9 |
| Disposition of all processed | Partial grant/partial denial 37.74%; no records 29.73%; full grant 9.54%; improper 8.04%; duplicate 3.24%; full denial 3.17%; request withdrawn 1.77%; not reasonably described 1.21% | 8 |
| (a)(2) proactive disclosures posted | 253,302,092 records, +0.78% (the "frequently requested records" category is one of four) | 23 |
| Five largest agencies share of requests | 84% | 3 |

Derived by me, **(computed)** from the report's own totals and charts (staff and cost chart values, p.21–22): FY2024 had 5,628.46 FTE and $723.4M total cost, so FY2025 shows requests +13.7% with FTE and cost both down. Cost per request received: about $387 in FY2025 ($661.4M / 1,707,197) versus about $482 in FY2024 ($723.4M / 1,501,432).
The report is internally loose about the processed growth: the introduction says "approximately 10% more requests (+135,790)", while p.6 says "nearly 9%".
Duplicates are already counted as a disposition: 3.24% of processed federal requests were closed as "Duplicate" (p.8). That is a real number for the duplicate-detection pitch.

---

## 4. State and local numbers

### Washington State (JLARC), the best measured data found

Sources: JLARC "2025 Public Records Reporting", briefing report, December 2026, executive summary https://leg.wa.gov/jlarc/reports/PublicRecordsData/printExec26.pdf ; previous year (2024 data, December 2025) https://leg.wa.gov/jlarc/reports/2025/PubRecordsData/default.html ; full agency-level dataset (Excel) `https://jlarc.azureedge.net/publicrecordsreporting/2025%20JLARC%20Public%20Records%20Full%20Dataset.xlsx` . Reporting duty: RCW 40.14.026 (agencies that spent $100,000 or more must report). **Self-reported, unaudited** ("JLARC staff compile the data but do not independently verify the information submitted"). Different agencies report each year, so years are not comparable.

2025 data (calendar year 2025):
- JLARC contacted 2,318 agencies; 529 responded; **238 submitted data** (196 required, 42 optional); 291 said they were below the threshold; 1,789 did not respond. (printExec26.pdf)
- **465,228 requests received**; 247,961 (53%) closed within five days; average 26 days to closure; **$129 million** spent. (printExec26.pdf)
- From the full dataset **(computed, script `05_wa_jlarc_summary.py`)**: estimated staff hours **1,644,855** (about 3.5 hours per request received); total estimated cost $128,822,047 (about $277 per request received); expenses recovered from requesters $1,461,676 (about 1.1% of cost); requests that needed clarification 37,816 (8%); abandoned 30,871; denied in full 12,907; partially denied 121,809 (26%); requests closed by 31 Dec 416,059 per the Baseline sheet (my reading: the difference from 465,228 was still open or carried over).
- Requester types (computed from Metric 7): individuals 191,384 (41%); other 57,432; law firms 50,011; anonymous 41,240; governments 39,695; organisations 33,818; insurers 33,457; media 9,131.
- Top agencies by requests received (computed): South Sound 911 38,721 requests / 14,172 h / $1.07M; **Seattle 33,238 / 114,828 h / $13.17M**; Department of Licensing 26,558 / 46,049 h / $2.86M; Washington State Patrol 19,545 / 71,996 h / $4.83M; Spokane 15,193 / 20,925 h / $1.36M; Snohomish County (centralised) 13,610 / 63,037 h / $3.87M; Dept. of Children, Youth and Families 11,163 / 68,586 h / $7.17M.
- By category (requests / cost): cities and towns 196,597 / $37.5M; state agencies 105,460 / $47.1M; counties 92,840 / $25.1M; special districts 60,261 / $8.1M; school districts 5,585 / $6.0M; higher education 4,066 / $3.8M; legislature 419 / $1.1M.

2024 data for comparison (same JLARC series): 236 agencies reported **483,861 requests**, 57% closed within five days, 24 days average, $128 million; estimated "more than $127 million and 1.7 million hours" ("Time and cost" section); 35,373 (7%) needed clarification; 14,440 (3%) denied in full; 121,877 (25%) partially denied; 28,268 (6%) abandoned; individuals 39% of requesters. Source: the 2025-dated briefing page above.

### Illinois (where Chicago sits)
- Illinois Attorney General **Public Access Counselor annual report for 2025** (published March 2026): "**6,080 formal requests for review**" in 2025 (5,592 alleging FOIA violations, 488 Open Meetings Act), "an average of 506 requests each month", the PAC's busiest year; plus an estimated 8 to 12 hotline questions per business day and about 700 written inquiries; 16 binding opinions. Report: https://illinoisattorneygeneral.gov/Page-Attachments/FOIAPAC/PAC-ANNUAL-REPORTS/2026PublicAccessCounselorReport.pdf (printed p.4, "Complaint Statistics"); press release https://illinoisattorneygeneral.gov/news/story/attorney-general-raoul-issues-2025-public-access-report-during-sunshine-week . **This measures disputes about FOIA responses, not total request volume.**
- Chicago's own volume is measurable from its logs: 363,559 canonical rows after exact-row de-duplication, roughly 21,000 to 35,000 rows a year from 2011 to 2024 (30,749 in 2024; `data/derived/chicago_analysis_stats.json`, key `rows_per_year`). Chicago takes FOIA requests through a GovQA portal ("Chicago Public Records", https://chicagops.govqa.us/WEBAPP/_rs/(S(4j4s5k2f1nnoepvuldjcapvi))/SupportHome.aspx , found in web search; the City's portal entry point is https://www.chicago.gov/publicrecords).

### Texas
- Texas OAG open-records ruling volume: the primary OAG pages (`www2.texasattorneygeneral.gov/open/pia/reports/…`) failed TLS from this Mac (hostname mismatch) and the decision database needs a login page, so I have **no primary figure**.
- Third-party analysis of the OAG's Public Information Act Decision Database (localinsights.ai, updated 11 Aug 2026), https://localinsights.ai/when-texas-says-no/ : 426,021 rulings from 2015 to 4 Aug 2026; 45,357 rulings in 2025 (42,597 in 2024, 26,786 in 2015); full release in about 4.6% of rulings and some or full withholding in 93.9%. **UNVERIFIED** against the OAG source. These are AG decisions on contested requests, not request volume.
- Texas OAG also publishes the dataset "Open Records Requests" on data.texas.gov (`qg9j-uw8s`, agency-submitted monthly reports 1999 to 2025, last data update 2 Sep 2025), https://data.texas.gov/dataset/Open-Records-Requests/qg9j-uw8s . Its licence field reads "Public Domain U.S. Government" (terms link usa.gov/government-works), an odd label for a state agency (**UNVERIFIED**). The columns are counts by request category, estimates of requests for rulings, monies received and personnel cost. 2025 is incomplete (453 monthly reports) and units such as `numestrequestruling` are fractional, so I do not recommend quoting totals from it.

### Not found / gaps
- Chicago's own response-time or cost figures: not published in the logs (see section 6).
- No Atlassian-specific public-sector evidence was in scope of this pass.

---

## 5. Reading-room content options and recommendation

Full list with licence per row: `research/reading-room-candidates.csv` (39 entries).

| Option | What it offers | Terms and risks | Verdict |
|---|---|---|---|
| **A. City of Chicago: request texts (logs) as inbound requests, Chicago Data Portal datasets as the "already public" reading room** | 47 logs with 363,559 deduplicated requests; 882 non-FOIA datasets and 1,525 non-FOIA catalog assets with stable permalinks and descriptions | One regime (Data Portal ToU, section 1). Same city, so a request and its public answer are coherent. No personal data once names are dropped and PII is filtered. Datasets are proactive publications, not documents released after a request, so label them so | **Best single option** |
| B. NextRequest public portals | Real "already released" experience. https://recordsrequest.lacity.org/requests shows "Explore 68466 requests … search past requests"; https://spbca.nextrequest.com/ says "All previous requests and responsive documents are viewable here online" | Portals sit behind Cloudflare (HTTP 403 to scripts). NextRequest Terms (Wayback copy, https://web.archive.org/web/2025/https://www.civicplus.com/foia-request-management/terms-of-service/ ; live page blocked, so **current text UNVERIFIED**): documents "are the sole responsibility of the Agency", users "retain your rights to any User Content", no reuse grant. Request texts are user-owned and often name people | Do not bundle. Use for a competitor screenshot only |
| C. MuckRock | Crowd-filed requests plus released documents, API at https://www.muckrock.com/api_v2/ | API doc (https://help.muckrock.com/API-19ef8892696381e88627c50e4ee90ed4): 15 requests per minute, and "Abuse or attempts at circumvention of the rate limits is a terms of service violation". Terms (Wayback copy, **UNVERIFIED if current**, https://web.archive.org/web/2025/https://www.muckrock.com/terms/): licence excludes "any derivative use of any MuckRock Service or its contents; or any use of data mining, robots, or similar data gathering and extraction tools", and received content is for "personal use only". The site itself is Cloudflare-blocked to scripts | Do not use as content |
| D. Federal FOIA libraries | FBI Vault (https://vault.fbi.gov/, "released either as proactive disclosures or as frequently requested FBI records", about 6,700 documents), CIA Reading Room (https://www.cia.gov/readingroom/), DHS (https://www.dhs.gov/foia-library), State (https://foia.state.gov/), NARA (https://www.archives.gov/foia/electronic-reading-room) | Federal works are not copyrightable (17 U.S.C. 105), but files contain third-party material and personal data about private individuals, especially the FBI Vault | Good as a secondary "released after FOIA" document set (one or two non-personal collections) |
| E. Chicago "frequently requested records" | https://www.chicago.gov/city/en/progs/foia.html has a "Most Popular FOIA Requests" table: Building Permits; Liquor License Moratorium Areas; Restaurant License Inspection Status; Boot and Tow Information; Red Light Camera Information; Contracts and Payments; Business Licenses; Restaurant Inspection Results; City Council, Plan Commission, Community Development Commission, Landmarks and Development Fund meeting minutes | City web page, no licence statement found (**UNVERIFIED**). Link and cite, do not copy | Use as proof the City already redirects frequent requests to public lookups. Also useful: https://www.chicago.gov/city/en/dataset/foia_request_logs_by_dept.html |

### Recommendation
Build the demo on **City of Chicago**: the request texts as inbound requests, and the Data Portal's datasets (plus the City's own "Most Popular FOIA Requests" lookups) as the "already public" reading room, because
1. it is one coherent set with a single, quotable terms page and a ready attribution;
2. the overlap is real and measurable (about 1.5% to 4.8% of requests, up to about 24% in some departments, section 2);
3. 882 non-FOIA datasets (380 of all 928 datasets were refreshed in the last year) with permalinks give the reading room enough breadth for 20 to 40 entries without personal data.
Add two or three federal items (FOIA.gov report data, the OIP FY2025 summary) only for the statistics panel, and optionally one CIA or DHS collection to show a real released-document entry. Keep MuckRock and NextRequest out of the product.
Honest framing for the video: the Chicago reading room consists of proactively published datasets, which is exactly what "answer the request by pointing to what is already public" means. NextRequest already sells the same "search past requests" idea, so we differ by clustering duplicates and drafting the answer, not by being first at "published requests".
Reading-room rows to show at dataset level only (addresses or names inside): Building Permits, Business Licenses, Active Shared Housing Registrations, 311 Service Requests, Debarred Firms, Taxi Medallion Transfers. Flagged in the CSV `notes` column.

---

## 6. Outcome columns in the Chicago logs

I checked every column header in `data/raw/chicago_foia_logs/csv/*.csv` (47 files) for status, response, outcome, disposition, denial, release and similar words.

**Result: no dataset has an "already public / publicly available" outcome. Per-department counts of that outcome: none can be produced.** Only three files have any outcome-like column:

1. **Cultural Affairs & Special Events** (`ikdf-ernx`, 492 rows, received 2023-01-13 to 2026-11-30) has a real `Request Status` column:

| Request Status | Rows | Share |
|---|---|---|
| Full Release | 182 | 37.0% |
| No Records Exist | 126 | 25.6% |
| Partial Release | 106 | 21.5% |
| Burdensome | 48 | 9.8% |
| Exemption Denial | 10 | 2.0% |
| Not Public Records Request | 7 | 1.4% |
| Time Extension | 5 | 1.0% |
| In Progress | 4 | 0.8% |
| Duplicate | 2 | 0.4% |
| No Response from Requestor | 1 | 0.2% |
| Withdrawn | 1 | 0.2% |

   No value means "already available". The nearest are "Not Public Records Request" (7) and "No Records Exist" (126). Only 2 of 492 `Summary` texts mention "publicly available", "available online", "already posted/published", "on the city/data portal" or "data portal". A Duplicate status exists (2 rows, 0.4%).
2. **Streets & Sanitation working copy** (`sf3d-hpu4`, titled "…UPDATE THIS VERSION(1)", 30,634 rows, requests received 2014 to 2018, one stray upload in the 47) has `DATE RESPONDED TO` (29,762 filled) and three free-text note columns: `RESP/ DOCS` (802 non-empty, e.g. "Recurrent requester" 293, "redactions"/"redacted" about 320, "for commercial purpose(s)" about 55), `5-DAY EXT` and `CLARIFICATION/ DENIAL` (111 non-empty). None of the notes marks a request as already public. **(computed)** Over the 29,672 rows with a plausible received-to-responded gap: median 4 days, mean 5.3 days, 68% responded within 5 days, 86% within 7 days. This is a real response-time measure, but it is an unofficial working copy, one department, and includes date typos, so use it as colour only.
3. `9pd8-s9t4` (Police Board) has `5-DAY RESPONSE DEADLINE`, which is a due date, not an outcome. `ngnv-dvxx` (Public Building Commission) has `Method` and `Project`, also not outcomes.

Implications for the pitch: there is no ground-truth label for "already public" in Chicago's logs, so the 1.5% to 4.8% band in section 2 stays a heuristic. The only measured outcome mix (Cultural Affairs) shows 25.6% "No Records Exist", 9.8% "Burdensome", and 0.4% "Duplicate"; the federal report's 3.24% "Duplicate" and 29.73% "No Records" (section 3) are the better government-wide benchmarks.

---

## Open items and UNVERIFIED list
- Current text of the MuckRock and NextRequest terms (both pages Cloudflare-blocked; I used archived copies).
- Texas OAG primary ruling counts (OAG site failed TLS); the 45,357 figure is third-party.
- Texas data.texas.gov licence label ("Public Domain U.S. Government") for a state dataset.
- Licence of the City's chicago.gov web pages, the WA JLARC report and dataset (no statement found).
- Whether each matched Chicago dataset covers the years and fields a given request asks for.
- Chicago agency-level terms: none beyond "City of Chicago" attribution appeared in the 47 metadata files, but I did not check every one of the 1,570 catalog assets.
