"""Fetch the public catalog of data.cityofchicago.org via the Socrata Discovery API.

Run:  python3 -I 04_chicago_catalog.py
Writes: data/derived/chicago_catalog.json  (array of {id,name,description<=600 chars,category,tags,
        permalink,updatedAt,type,attribution})
Source: https://api.us.socrata.com/api/catalog/v1  (no key needed for modest use)
"""
import json
import time
import subprocess
import urllib.parse

OUT = "/Users/saurabh/Documents/a/code.noindex/hackathons/codegeist/apps/records-requests/data/derived/chicago_catalog.json"
API = "https://api.us.socrata.com/api/catalog/v1"
TYPES = ["dataset", "map", "chart", "file", "href"]
LIMIT = 100


def get(url):
    # curl is used because the uv-managed Python here has no working CA bundle for api.us.socrata.com
    for attempt in range(4):
        try:
            out = subprocess.run(["curl", "-sS", "--fail", "-A", "records-desk-hackathon-research/1.0", url],
                                 capture_output=True, check=True, timeout=90).stdout
            return json.loads(out)
        except Exception:
            if attempt == 3:
                raise
            time.sleep(2 * (attempt + 1))


def main():
    seen = {}
    counts = {}
    for t in TYPES:
        offset = 0
        total = None
        n = 0
        while True:
            q = urllib.parse.urlencode({"domains": "data.cityofchicago.org", "only": t,
                                        "limit": LIMIT, "offset": offset})
            d = get(f"{API}?{q}")
            total = d["resultSetSize"]
            res = d["results"]
            if not res:
                break
            for r in res:
                rs, cl = r["resource"], r.get("classification", {})
                desc = (rs.get("description") or "").strip()
                if len(desc) > 600:
                    desc = desc[:597].rstrip() + "..."
                seen[rs["id"]] = {
                    "id": rs["id"],
                    "name": rs.get("name"),
                    "description": desc,
                    "category": cl.get("domain_category") or cl.get("categories", [None])[0] if (cl.get("domain_category") or cl.get("categories")) else None,
                    "tags": cl.get("domain_tags") or cl.get("tags") or [],
                    "permalink": r.get("permalink") or r.get("link"),
                    "updatedAt": rs.get("updatedAt"),
                    "type": rs.get("type"),
                    "attribution": rs.get("attribution"),
                }
                n += 1
            offset += LIMIT
            if offset >= total:
                break
            time.sleep(0.3)
        counts[t] = (total, n)
        print(t, "reported", total, "fetched", n)
    out = sorted(seen.values(), key=lambda x: (x["type"] or "", x["name"] or ""))
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
    print("TOTAL unique assets:", len(out))
    from collections import Counter
    print(Counter(x["type"] for x in out))


if __name__ == "__main__":
    main()
