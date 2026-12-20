"""Check an Illinois FOIA deadline calendar against the City of Chicago's own logged due dates.

Input : data/derived/chicago_foia_requests_normalized.csv (from 02_chicago_normalize.py)
Output: data/derived/chicago_due_date_validation.json

For every logged request with a received date and a due date (2010-2026, gap <= 120 days),
count the business days between them under several holiday calendars, and classify the gap
against the Illinois FOIA rules: 5 business days (5 ILCS 140/3(d)), +5 extension (3(e)),
21 business days for commercial / recurrent requesters (3.1, 3.2).

Run: python3 -I data/scripts/10_chicago_due_date_check.py
"""
import collections
import csv
import datetime as dt
import json
import pathlib

csv.field_size_limit(10**8)
ROOT = pathlib.Path(__file__).resolve().parents[1]
SRC = ROOT / "derived" / "chicago_foia_requests_normalized.csv"
OUT = ROOT / "derived" / "chicago_due_date_validation.json"
D, td = dt.date, dt.timedelta


def nth_weekday(y, m, wd, n):
    """nth weekday (0=Mon) of a month; n=-1 means the last one."""
    if n > 0:
        d = D(y, m, 1)
        d += td(days=(wd - d.weekday()) % 7)
        return d + td(weeks=n - 1)
    d = (D(y, m + 1, 1) - td(days=1)) if m < 12 else D(y, 12, 31)
    return d - td(days=(d.weekday() - wd) % 7)


def observed(d):
    if d.weekday() == 5:
        return d - td(days=1)
    if d.weekday() == 6:
        return d + td(days=1)
    return d


def holidays(y, extra):
    h = {observed(D(y, 1, 1)), nth_weekday(y, 1, 0, 3), nth_weekday(y, 2, 0, 3), nth_weekday(y, 5, 0, -1),
         observed(D(y, 7, 4)), nth_weekday(y, 9, 0, 1), nth_weekday(y, 10, 0, 2), observed(D(y, 11, 11)),
         nth_weekday(y, 11, 3, 4), observed(D(y, 12, 25))}
    if y >= 2021:
        h.add(observed(D(y, 6, 19)))  # Juneteenth (federal from 2021)
    if "lincoln" in extra:
        h.add(observed(D(y, 2, 12)))  # Lincoln's Birthday (Illinois)
    if "pulaski" in extra:
        h.add(nth_weekday(y, 3, 0, 1))  # Casimir Pulaski Day (Illinois)
    if "dayafter" in extra:
        h.add(nth_weekday(y, 11, 3, 4) + td(days=1))
    return h


CALENDARS = {
    "weekends_only": None,
    "us_federal": [],
    "us_federal+lincoln+pulaski": ["lincoln", "pulaski"],
    "us_federal+lincoln+pulaski+day_after_thanksgiving": ["lincoln", "pulaski", "dayafter"],
}


def business_gap(a, b, hol):
    if b < a:
        return None
    n, d = 0, a
    while d < b:
        d += td(days=1)
        if d.weekday() < 5 and (hol is None or d not in hol.get(d.year, ())):
            n += 1
    return n


def main():
    rows = []
    with open(SRC, newline="") as f:
        for r in csv.DictReader(f):
            try:
                a, b = D.fromisoformat(r["date_received"]), D.fromisoformat(r["date_due"])
            except ValueError:
                continue
            if 2010 <= a.year <= 2026 and 0 <= (b - a).days <= 120:
                rows.append((a, b))
    n = len(rows)
    result = {"rows": n, "source": str(SRC.relative_to(ROOT.parent)), "calendars": {}}
    for name, extra in CALENDARS.items():
        hol = None if extra is None else {y: holidays(y, extra) for y in range(2009, 2028)}
        gaps = collections.Counter(business_gap(a, b, hol) for a, b in rows)
        buckets = collections.Counter()
        for g, c in gaps.items():
            key = ("5 business days (3(d))" if g == 5 else "10 business days (3(d) + 3(e) extension)" if g == 10
                   else "21 business days (3.1 commercial / 3.2 recurrent)" if g == 21
                   else "0 (due logged on day received)" if g == 0
                   else "off by one business day" if g in (4, 6) else "other")
            buckets[key] += c
        result["calendars"][name] = {k: {"count": v, "share": round(v / n, 4)} for k, v in buckets.most_common()}
    OUT.write_text(json.dumps(result, indent=1))
    best = result["calendars"]["us_federal+lincoln+pulaski"]
    print(f"rows={n}")
    for k, v in best.items():
        print(f"  {k:52s} {v['count']:7d} {v['share']:.1%}")


if __name__ == "__main__":
    main()
