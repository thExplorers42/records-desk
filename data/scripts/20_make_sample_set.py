"""Build the One Search sample set from real City of Chicago data.

Run:  python3 -I data/scripts/20_make_sample_set.py   (from the records-requests folder)

Inputs
- data/derived/chicago_foia_requests_normalized.csv  (from 02_chicago_normalize.py)
- data/derived/chicago_catalog.json                  (from 04_chicago_catalog.py)
- https://data.cityofchicago.org/api/views/<id>.json (full dataset metadata; cached in data/raw/chicago_views/)

Outputs
- app/src/sample/requests.json      sample requests: verbatim request texts, generic requester labels
- app/src/sample/reading-room.json  reading-room entries for published City datasets
- data/derived/sample_set_provenance.csv  one row per sample request: where its text came from

What is real and what is ours (also in DATA.md)
- Request descriptions are verbatim from the City's FOIA logs. The only edits: whitespace collapsed and
  mis-decoded characters (e.g. "â€¢") repaired. A text is rejected if the personal-data filter trips.
- Requester names are never read. Labels such as "Newsroom" are our generalisation of the log's
  organisation column; contact details are reserved example.com addresses.
- Summaries (the JSM "Summary" field) are written by us, because the logs only carry a description.
- Received dates are simulated: each sample is placed N business days before the day it is loaded,
  keeping the original order inside each look-alike group. The original dates are in the provenance file.
"""
import csv
import json
import os
import re
import subprocess
import sys
import time
import html

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
NORMALIZED = os.path.join(ROOT, "data/derived/chicago_foia_requests_normalized.csv")
CATALOG = os.path.join(ROOT, "data/derived/chicago_catalog.json")
VIEWS_CACHE = os.path.join(ROOT, "data/raw/chicago_views")
OUT_REQUESTS = os.path.join(ROOT, "app/src/sample/requests.json")
OUT_ROOM = os.path.join(ROOT, "app/src/sample/reading-room.json")
OUT_PROV = os.path.join(ROOT, "data/derived/sample_set_provenance.csv")

csv.field_size_limit(sys.maxsize)

# (key, dataset_id, row_in_file, requester label, our summary, business days before load day, group)
# group: requests that ask for the same or related records (for the demo narrative only; the app
# finds these on its own and the tests check that it does).
SAMPLES = [
    ("rlc-3am", "u9qt-tv7d", "7218", "Requester", "Red light camera video, Narragansett & Fullerton, 16 Sep 2019 (3:00 am)", 6, "rlc-video"),
    ("letter-6", "7avf-ek45", "8962", "Data website", "Red light and speed camera data", 5, None),
    ("rlc-4am-a", "u9qt-tv7d", "7189", "Requester", "Red light camera video, Narragansett & Fullerton, 16 Sep 2019 (4:00 am)", 4, "rlc-video"),
    ("pay-a", "7avf-ek45", "2604", "Website operator", "Camera and parking ticket payments by payment method, 2020-2025", 4, "payment-methods"),
    ("speed-2024", "7avf-ek45", "3762", "Research institute", "Speed camera tickets by camera and day, 2024", 3, None),
    ("rlc-4am-b", "u9qt-tv7d", "7142", "Requester", "Video footage request: Fullerton & Narragansett", 3, "rlc-video"),
    ("manuals", "7avf-ek45", "3888", "Resident", "Operation manuals for red light and speed camera equipment", 3, None),
    ("revenue-2025", "7avf-ek45", "2949", "Resident", "Red light and speed camera revenue, January to July 2025", 2, "revenue"),
    ("pay-b", "7avf-ek45", "2521", "Resident", "FOIA request: ticket payment methods", 2, "payment-methods"),
    ("data-sharing", "u9qt-tv7d", "2681", "Requester", "Speed camera program data sharing agreements", 2, None),
    ("revenue-tickets", "7avf-ek45", "591", "Newsroom", "Speed camera ticket revenue records", 1, "revenue"),
    ("all-fines", "7avf-ek45", "15615", "Investigator", "Red light and speed camera records", 1, None),
    ("speed-locations", "7avf-ek45", "14213", "Resident", "Speed camera locations", 0, None),
    ("traffic-counts", "u9qt-tv7d", "4768", "Requester", "Traffic counts 2016-2020", 0, None),
]

# Published City datasets for the sample reading room (Chicago Data Portal, Terms of Use apply).
ROOM = [
    "hhkd-xvj4", "4i42-qv3h", "spqx-js37", "thvf-6diy", "gc7y-n4xa", "85ca-t3if", "gzaz-isa6",
    "ygr5-vcbg", "5k2z-suxx", "rsxa-ify5", "s4vu-giwb", "4ijn-s7e5", "ydr8-5enu", "r5kz-chrr",
    "v6vf-nfxy", "y93d-d9e3", "xgse-8eg7", "msrk-w9ih", "hvv9-38ut", "zidz-sdfj", "ajtu-isnz",
    "6dvr-xwnh", "u5ai-3efk", "syp8-uezg", "6xmk-qk57",
]

PII = re.compile(
    r"@|\(\d{3}\)|\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b|\bMr\.|\bMs\.|\bMrs\.|\bDr\.|REDACTED|\bDOB\b|\bVIN\b|"
    r"\blicen[cs]e plate\b|\bplate (no|number|#)|\bSSN\b|\bsocial security\b",
    re.I,
)

MOJIBAKE = {
    "â€¢": "•", "â€™": "’", "â€œ": "“", "â€\x9d": "”", "â€“": "–", "â€”": "—", "â€˜": "‘", "Â ": " ", "Â": "",
}


def clean(text):
    for bad, good in MOJIBAKE.items():
        text = text.replace(bad, good)
    return re.sub(r"\s+", " ", text).strip()


def strip_html(s):
    s = re.sub(r"<br\s*/?>|</p>|</li>", "\n", s or "", flags=re.I)
    s = re.sub(r"<[^>]+>", "", s)
    s = html.unescape(s)
    s = re.sub(r"[ \t]+", " ", s)
    s = re.sub(r"\n\s*\n+", "\n\n", s)
    return s.strip()


def fetch_view(dataset_id):
    os.makedirs(VIEWS_CACHE, exist_ok=True)
    path = os.path.join(VIEWS_CACHE, f"{dataset_id}.json")
    if not os.path.exists(path):
        url = f"https://data.cityofchicago.org/api/views/{dataset_id}.json"
        out = subprocess.run(["curl", "-sS", "--fail", "-m", "60", "-A", "records-desk-hackathon/1.0", url],
                             capture_output=True, check=True).stdout
        with open(path, "wb") as f:
            f.write(out)
        time.sleep(0.5)
    with open(path) as f:
        return json.load(f)


COVERAGE = [
    re.compile(r"\bfrom ((?:[A-Z][a-z]+ \d{1,2}, )?(?:19|20)\d{2})\s*(?:to|until|through)\s*(?:the )?present", re.I),
    re.compile(r"\b((?:19|20)\d{2}) to present", re.I),
    re.compile(r"\bTime Period: ((?:19|20)\d{2}) to present", re.I),
    re.compile(r"\bhistorical for ((?:19|20)\d{2})", re.I),
]


def coverage_from(description):
    for rx in COVERAGE:
        m = rx.search(description)
        if m:
            year = re.search(r"(19|20)\d{2}", m.group(1)).group(0)
            if "historical for" in m.group(0).lower():
                return {"from": int(year), "to": int(year), "text": m.group(0)}
            return {"from": int(year), "to": None, "text": m.group(0)}
    return None


def main():
    wanted = {(d, r): k for (k, d, r, *_rest) in SAMPLES}
    found = {}
    with open(NORMALIZED, newline="") as f:
        for row in csv.DictReader(f):
            key = (row["dataset_id"], row["row_in_file"])
            if key in wanted:
                found[wanted[key]] = row
    missing = [k for (k, *_r) in SAMPLES if k not in found]
    if missing:
        sys.exit(f"missing sample rows: {missing}")

    catalog = {c["id"]: c for c in json.load(open(CATALOG))}
    log_names = {c["id"]: c["name"] for c in catalog.values()}

    requests, prov = [], []
    for i, (key, ds, row_no, label, summary, offset, group) in enumerate(SAMPLES, start=1):
        row = found[key]
        text = clean(row["description"])
        if PII.search(text):
            sys.exit(f"personal-data filter tripped on {key}: {text[:120]}")
        requests.append({
            "key": key,
            "summary": summary,
            "description": text,
            "requester": {
                "label": label,
                "displayName": "Member of the public" if label == "Requester" else label,
                "email": f"records-requester-{i:02d}@example.com",
            },
            "receivedBusinessDaysAgo": offset,
            "group": group,
            "source": {
                "publisher": "City of Chicago",
                "dataset": ds,
                "datasetName": log_names.get(ds, ds),
                "url": f"https://data.cityofchicago.org/d/{ds}",
                "row": int(row_no),
                "originalDateReceived": row["date_received"],
                "department": row["department"],
            },
        })
        prov.append({
            "sample": f"{i:02d}", "key": key, "dataset_id": ds, "dataset_name": log_names.get(ds, ds),
            "row_in_file": row_no, "department": row["department"], "original_date_received": row["date_received"],
            "original_date_due": row["date_due"], "requester_label": label, "summary_written_by_us": summary,
            "received_business_days_before_load": offset, "group": group or "",
        })

    room = []
    for ds in ROOM:
        view = fetch_view(ds)
        cat = catalog.get(ds, {})
        description = strip_html(view.get("description") or cat.get("description") or "")
        columns = [
            {"name": c.get("name"), "description": strip_html(c.get("description") or "")[:240]}
            for c in view.get("columns", [])
            if c.get("name") and not c.get("name", "").startswith(":")
            and not re.match(r"^(Historical Wards|Zip Codes|Community Areas|Census Tracts|Wards|Boundaries)", c.get("name", ""))
        ]
        updated = view.get("rowsUpdatedAt") or view.get("viewLastModified")
        room.append({
            "id": ds,
            "title": view.get("name") or cat.get("name"),
            "description": description[:1500],
            "url": f"https://data.cityofchicago.org/d/{ds}",
            "category": view.get("category") or cat.get("category"),
            "tags": view.get("tags") or cat.get("tags") or [],
            "columns": columns[:30],
            "coverage": coverage_from(description),
            "rowsUpdatedAt": time.strftime("%Y-%m-%d", time.gmtime(updated)) if isinstance(updated, int) else None,
            "publisher": view.get("attribution") or "City of Chicago",
            "licence": (view.get("license") or {}).get("name") or "Chicago Data Portal Terms of Use",
        })

    os.makedirs(os.path.dirname(OUT_REQUESTS), exist_ok=True)
    meta = {
        "generatedBy": "data/scripts/20_make_sample_set.py",
        "source": "City of Chicago FOIA request logs and Chicago Data Portal (data.cityofchicago.org)",
        "terms": "https://www.chicago.gov/city/en/narr/foia/data_disclaimer.html",
        "note": "Request descriptions are verbatim from the City's logs. Requester labels, summaries, contact "
                "addresses and received dates are ours. See DATA.md.",
    }
    with open(OUT_REQUESTS, "w") as f:
        json.dump({"meta": meta, "requests": requests}, f, indent=1, ensure_ascii=False)
    with open(OUT_ROOM, "w") as f:
        json.dump({"meta": meta, "entries": room}, f, indent=1, ensure_ascii=False)
    with open(OUT_PROV, "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(prov[0].keys()))
        w.writeheader()
        w.writerows(prov)
    print(f"{len(requests)} sample requests, {len(room)} reading-room entries")
    for r in room:
        print(f"  {r['id']} {r['title']!r} coverage={r['coverage']} cols={len(r['columns'])}")


if __name__ == "__main__":
    main()
