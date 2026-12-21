"""Summarise the Washington JLARC 2025 public-records full dataset (agency level, self-reported, unaudited).

Run:  uv run --with openpyxl python -I 05_wa_jlarc_summary.py <path/to/2025.xlsx>
Source file: https://jlarc.azureedge.net/publicrecordsreporting/2025%20JLARC%20Public%20Records%20Full%20Dataset.xlsx
Prints totals and top agencies; nothing is written into the repo.
"""
import sys
import openpyxl

wb = openpyxl.load_workbook(sys.argv[1], read_only=True, data_only=True)


def rows(sheet, header_marker="Year"):
    ws = wb[sheet]
    hdr = None
    for r in ws.iter_rows(values_only=True):
        if hdr is None:
            if r and r[0] == header_marker:
                hdr = [str(c).replace("\n", " ").strip() if c else "" for c in r]
            continue
        if r and r[0] == 2025:
            yield dict(zip(hdr, r))


def num(v):
    return float(v) if isinstance(v, (int, float)) else 0.0


base = list(rows("Baseline"))
recv_key = [k for k in base[0] if k.startswith("Total Requests Received")][0]
closed_key = [k for k in base[0] if k.startswith("Total Requests Closed")][0]
print("agencies in Baseline 2025:", len(base))
print("requests received:", int(sum(num(r[recv_key]) for r in base)))
print("requests closed:", int(sum(num(r[closed_key]) for r in base)))

m10 = list(rows("Metric 10"))
hk = [k for k in m10[0] if k.startswith("Estimated staff hours")][0]
print("total est. staff hours:", int(sum(num(r[hk]) for r in m10)))
m11 = list(rows("Metric 11"))
ck = [k for k in m11[0] if k.startswith("Total estimated cost")][0]
print("total est. cost $:", int(sum(num(r[ck]) for r in m11)))
m15 = list(rows("Metric 15"))
rk = [k for k in m15[0] if k.startswith("Expenses Recovered ($)")][0]
print("expenses recovered $:", int(sum(num(r[rk]) for r in m15)))
m6 = list(rows("Metric 6"))
k6 = [k for k in m6[0] if k.startswith("Number of requests abandoned")][0]
print("abandoned:", int(sum(num(r[k6]) for r in m6)))
m4 = list(rows("Metric 4"))
k4 = [k for k in m4[0] if k.startswith("Number of requests requiring clarification")][0]
print("needed clarification:", int(sum(num(r[k4]) for r in m4)))
m5 = list(rows("Metric 5"))
print("denied in full:", int(sum(num(r["Denied In Full"]) for r in m5)),
      "denied partial:", int(sum(num(r["Denied Partial"]) for r in m5)))
m7 = list(rows("Metric 7"))
from collections import Counter
rt = Counter()
for r in m7:
    rt[r["Requester Type"]] += num(r["Number of requests received"])
print("requester types:", [(k, int(v)) for k, v in rt.most_common(8)])

# per-agency table: requests, hours, cost
cost = {r["Agency Name"]: r for r in m11}
hours = {r["Agency Name"]: r for r in m10}
top = sorted(base, key=lambda r: -num(r[recv_key]))[:10]
print("\nTop 10 agencies by requests received (2025):")
for r in top:
    n = r["Agency Name"]
    print(f'  {n} [{r["Agency Category"]}]: received={int(num(r[recv_key])):,} '
          f'hours={int(num(hours[n][hk])) if n in hours else None} '
          f'cost=${int(num(cost[n][ck])) if n in cost else None:,}')
by_cat = Counter()
cat_cost = Counter()
for r in base:
    by_cat[r["Agency Category"]] += num(r[recv_key])
for r in m11:
    cat_cost[r["Agency Category"]] += num(r[ck])
print("\nBy category: requests / cost")
for k, v in by_cat.most_common():
    print(f"  {k}: {int(v):,} / ${int(cat_cost[k]):,}")
