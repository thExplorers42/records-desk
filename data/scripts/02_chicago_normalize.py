"""Normalize the Chicago FOIA request logs (downloaded by 01_chicago_foia_download.sh)
into one CSV with a common schema, WITHOUT requester names.

Run:  python3 -I 02_chicago_normalize.py
Reads:  data/raw/chicago_foia_logs/{csv,metadata}/
Writes: data/derived/chicago_foia_requests_normalized.csv
        data/derived/chicago_foia_datasets_summary.csv
"""
import csv
import hashlib
import json
import os
import re
import statistics
import sys
from datetime import date, datetime, timezone

ROOT = "/Users/saurabh/Documents/a/code.noindex/hackathons/codegeist/apps/records-requests/data"
RAW = os.path.join(ROOT, "raw", "chicago_foia_logs")
OUT = os.path.join(ROOT, "derived")

csv.field_size_limit(10_000_000)

# Datasets that are not canonical department logs (see datasets.md):
STRAY = {
    "xitm-ttzb": "one-off upload '20180621 Daily FOIA Report' (no description/category; looks like Water Mgmt)",
    "sf3d-hpu4": "working copy 'Streets And Sanitation UPDATE THIS VERSION(1)' (no category)",
}

DESC_COLS = ["DESCRIPTION OF REQUEST", "DESCRIPTION", "COMMENTS", "Brief Description of Records Sought",
             "Information Requested", "Summary", "REQUEST TYPE"]
ETHICS_DESC = ["DESCRIPTION OF REQUEST - STATEMENTS OF FINANCIAL INTERESTS",
               "DESCRIPTION OF REQUEST - LOBBYISTS FILINGS", "DESCRIPTION OF REQUEST - OTHER"]
RECV_COLS = ["DATE RECEIVED", "DATE REQUESTED", "RECEIVED DATE", "Date Received", "Create Date"]
DUE_COLS = ["DUE DATE", "INITIAL DUE DATE", "DATE DUE", "5-DAY RESPONSE DEADLINE", "Due Date",
            "Required Completion Date", "Date Due"]
NAME_COLS = ["REQUESTOR NAME", "REQUESTOR", "Requestor Last Name", "Requestor First Name", "Contact Name", "Name"]
ORG_COLS = ["ORGANIZATION", "AFFILIATION", "Institution", "Organization", "Company Name"]
ID_COLS = ["Request Number", "Reference No", "Foia Tracking No"]
EXTRA_COLS = ["Request Status", "Project", "Method"]

DATE_FORMATS = ["%m/%d/%Y", "%m/%d/%y", "%d-%b-%y", "%d-%b-%Y", "%Y-%m-%d", "%Y-%m-%dT%H:%M:%S.%f",
                "%Y-%m-%dT%H:%M:%S", "%m/%d/%Y %I:%M:%S %p", "%m/%d/%Y %H:%M", "%B %d, %Y", "%b %d, %Y",
                "%Y %b %d %I:%M:%S %p"]


PLAUSIBLE_MIN = date(2000, 1, 1)   # earlier dates in these logs are data-entry typos (e.g. year 0205, 1901)
PLAUSIBLE_MAX = date(2026, 12, 21)  # download date; later dates are typos (e.g. 2051, 2925, 3021)


def parse_date(s):
    s = (s or "").strip()
    if not s:
        return None
    for f in DATE_FORMATS:
        try:
            d = datetime.strptime(s, f).date()
            return d
        except ValueError:
            continue
    return None


def clean(s):
    return re.sub(r"\s+", " ", (s or "").replace("\xa0", " ")).strip()


def pick(row, cols):
    for c in cols:
        if c in row and clean(row[c]):
            return clean(row[c])
    return ""


def main():
    os.makedirs(OUT, exist_ok=True)
    meta = {}
    for fn in os.listdir(os.path.join(RAW, "metadata")):
        if fn.startswith("view_") and fn.endswith(".json"):
            with open(os.path.join(RAW, "metadata", fn), encoding="utf-8") as f:
                v = json.load(f)
            meta[v["id"]] = v

    out_rows = []
    summary = []
    for fn in sorted(os.listdir(os.path.join(RAW, "csv"))):
        if not fn.endswith(".csv"):
            continue
        dsid = fn[:-4]
        v = meta.get(dsid, {})
        name = v.get("name", dsid)
        dept = re.sub(r"^FOIA Request Log - ", "", name)
        custom = ((v.get("metadata") or {}).get("custom_fields") or {}).get("Metadata", {})
        with open(os.path.join(RAW, "csv", fn), newline="", encoding="utf-8-sig") as f:
            rdr = csv.reader(f)
            header = [h.strip() for h in next(rdr)]
            rows = [dict(zip(header, r)) for r in rdr]
        unparsed_dates = 0
        dates = []
        desc_lens = []
        n_name = 0
        descs = []
        seen_raw = {}
        n_exact_dup = 0
        for i, r in enumerate(rows):
            # exact duplicate of an earlier row in the same file (ALL raw columns identical, incl. requester
            # and dates): in several logs whole batches were appended 2x or 4x (publishing artifact)
            raw_key = tuple(clean(r.get(h)) for h in header)
            dup_rank = seen_raw.get(raw_key, 0)
            seen_raw[raw_key] = dup_rank + 1
            n_exact_dup += dup_rank > 0
            if dsid == "fhb6-wwuu":  # Ethics: 3 description columns
                parts = []
                for c, lab in zip(ETHICS_DESC, ["Statements of Financial Interests", "Lobbyist filings", "Other"]):
                    if clean(r.get(c)):
                        parts.append(f"[{lab}] {clean(r.get(c))}")
                desc = " | ".join(parts)
            else:
                desc = pick(r, DESC_COLS)
            recv_raw = pick(r, RECV_COLS)
            recv = parse_date(recv_raw)
            if recv_raw and recv is None:
                unparsed_dates += 1
            due = parse_date(pick(r, DUE_COLS))
            has_name = any(clean(r.get(c)) for c in NAME_COLS)
            name_str = " ".join(clean(r.get(c)).lower() for c in NAME_COLS if clean(r.get(c)))
            # pseudonymous requester key (lets us tell "same requester" vs "different requester" without names)
            req_key = hashlib.sha256(("chi-foia|" + re.sub(r"[^a-z]", "", name_str)).encode()).hexdigest()[:12] if name_str else ""
            n_name += has_name
            if recv:
                dates.append(recv)
            if desc:
                desc_lens.append(len(desc))
                descs.append(desc.lower())
            extra = {c: clean(r.get(c)) for c in EXTRA_COLS if clean(r.get(c))}
            out_rows.append({
                "dataset_id": dsid,
                "department": dept,
                "canonical": "0" if dsid in STRAY else "1",
                "row_in_file": i + 1,
                "request_id": pick(r, ID_COLS),
                "date_received": recv.isoformat() if recv else "",
                "date_due": due.isoformat() if due else "",
                "organization": pick(r, ORG_COLS),
                "has_requester_name": "1" if has_name else "0",
                "requester_key": req_key,
                "exact_row_dup_rank": dup_rank,
                "description": desc,
                "extra": json.dumps(extra) if extra else "",
            })
        ru = v.get("rowsUpdatedAt")
        summary.append({
            "dataset_id": dsid,
            "name": name,
            "department": dept,
            "canonical": "no: " + STRAY[dsid] if dsid in STRAY else "yes",
            "data_owner": custom.get("Data Owner", ""),
            "time_period_meta": custom.get("Time Period", ""),
            "frequency_meta": custom.get("Frequency", ""),
            "rows": len(rows),
            "columns": " | ".join(header),
            "date_received_min": min(dates).isoformat() if dates else "",
            "date_received_max": max(dates).isoformat() if dates else "",
            "unparsed_received_dates": unparsed_dates,
            "implausible_received_dates": sum(1 for d in dates if not (PLAUSIBLE_MIN <= d <= PLAUSIBLE_MAX)),
            "date_received_min_plausible": min((d for d in dates if PLAUSIBLE_MIN <= d <= PLAUSIBLE_MAX), default=""),
            "date_received_max_plausible": max((d for d in dates if PLAUSIBLE_MIN <= d <= PLAUSIBLE_MAX), default=""),
            "rows_updated_at": datetime.fromtimestamp(ru, timezone.utc).date().isoformat() if ru else "",
            "rows_with_requester_name": n_name,
            "exact_duplicate_rows": n_exact_dup,
            "rows_with_description": len(desc_lens),
            "distinct_descriptions": len(set(descs)),
            "median_desc_len_chars": int(statistics.median(desc_lens)) if desc_lens else 0,
            "license_meta": v.get("license") and v["license"].get("name") or "",
            "url": f"https://data.cityofchicago.org/d/{dsid}",
        })

    with open(os.path.join(OUT, "chicago_foia_requests_normalized.csv"), "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=list(out_rows[0].keys()))
        w.writeheader()
        w.writerows(out_rows)
    with open(os.path.join(OUT, "chicago_foia_datasets_summary.csv"), "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=list(summary[0].keys()))
        w.writeheader()
        w.writerows(summary)
    for s in sorted(summary, key=lambda s: -s["rows"]):
        print(f'{s["dataset_id"]}\t{s["rows"]}\t{s["date_received_min"]}..{s["date_received_max"]}\t'
              f'plaus {s["date_received_min_plausible"]}..{s["date_received_max_plausible"]} bad {s["implausible_received_dates"]}\t'
              f'exdup {s["exact_duplicate_rows"]}\t'
              f'upd {s["rows_updated_at"]}\tnames {s["rows_with_requester_name"]}\tdistinct {s["distinct_descriptions"]}'
              f'\tmedlen {s["median_desc_len_chars"]}\tunparsed {s["unparsed_received_dates"]}\t{s["department"]}')
    print("total rows", len(out_rows), "canonical", sum(1 for r in out_rows if r["canonical"] == "1"))


if __name__ == "__main__":
    sys.exit(main())
