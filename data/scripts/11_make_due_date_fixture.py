"""Build a small regression fixture of real City of Chicago (received, due) date pairs.

Picks logged requests whose due date is exactly 5 Illinois business days after receipt
(federal holidays + Lincoln's Birthday + Casimir Pulaski Day), preferring windows that span
a holiday, so the JS calendar is tested on the hard cases. Dates and dataset ids only: no text.

Output: app/test/fixtures/chicago_il_due_dates.json
Run: python3 -I data/scripts/11_make_due_date_fixture.py
"""
import csv
import datetime as dt
import importlib.util
import json
import pathlib
import random

ROOT = pathlib.Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("chk", ROOT / "scripts" / "10_chicago_due_date_check.py")
chk = importlib.util.module_from_spec(spec)
spec.loader.exec_module(chk)
csv.field_size_limit(10**8)
H = {y: chk.holidays(y, ["lincoln", "pulaski"]) for y in range(2009, 2028)}
td = dt.timedelta


def add5(a):
    d, k = a, 0
    while k < 5:
        d += td(days=1)
        if d.weekday() < 5 and d not in H[d.year]:
            k += 1
    return d


def spans_holiday(a, b):
    d = a
    while d < b:
        d += td(days=1)
        if d in H[d.year]:
            return True
    return False


holiday_cases, plain_cases, seen = [], [], set()
with open(chk.SRC, newline="") as f:
    for r in csv.DictReader(f):
        try:
            a, b = dt.date.fromisoformat(r["date_received"]), dt.date.fromisoformat(r["date_due"])
        except ValueError:
            continue
        if not (2011 <= a.year <= 2026) or add5(a) != b or (a, b) in seen:
            continue
        seen.add((a, b))
        (holiday_cases if spans_holiday(a, b) else plain_cases).append(
            {"received": a.isoformat(), "due": b.isoformat(), "dataset": r["dataset_id"]})
random.seed(7)
cases = random.sample(holiday_cases, min(150, len(holiday_cases))) + random.sample(plain_cases, 50)
cases.sort(key=lambda c: c["received"])
out = ROOT.parent / "app" / "test" / "fixtures" / "chicago_il_due_dates.json"
out.write_text(json.dumps({"source": "City of Chicago FOIA Request Logs (data.cityofchicago.org), received/due dates only",
                           "rule": "5 business days after receipt, 5 ILCS 140/3(d)", "cases": cases}, indent=0))
print(len(cases), "cases;", len(holiday_cases), "distinct holiday-spanning pairs available")
