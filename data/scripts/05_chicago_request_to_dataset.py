"""Rough HEURISTIC: how many Chicago FOIA request texts mention a dataset that is already on the
Chicago Data Portal, judged only by keyword overlap with dataset NAMES.

Run:  python3 -I 05_chicago_request_to_dataset.py
Reads:  data/derived/chicago_catalog.json, data/derived/chicago_foia_requests_normalized.csv
Writes: data/derived/chicago_request_to_dataset_examples.csv  (30 examples: auto PII filter + manual review)
        scratch dir: stats json + review pool (not kept in the repo)

Method (deliberately simple, not a classifier):
  * requests = canonical department logs, first occurrence of each exact row, non-empty description
  * dataset name -> distinctive stems (drop stopwords, years, 'historical', 'deprecated', 'map', 'chicago'...)
  * STRICT match  = >=2 distinctive stems, ALL present in the request, and an adjacent name bigram occurs
                    in the request as a phrase
  * LOOSE match   = STRICT, or >=3 stems and >=75% of them present
  * FOIA-log datasets themselves are excluded from the catalog side; 'map'/'chart' assets are ignored
    (they duplicate their parent datasets).
Examples exclude any request that looks like it holds a name, e-mail, phone or street address.
"""
import csv
import json
import random
import re
from collections import Counter, defaultdict

ROOT = "/Users/saurabh/Documents/a/code.noindex/hackathons/codegeist/apps/records-requests/data/derived"
csv.field_size_limit(10_000_000)
SCRATCH = "/private/tmp/claude-501/-Users-saurabh-Documents-a-code-noindex-hackathons-codegeist/b1c1ca11-ecf5-4972-b3e6-e779b12d53d0/scratchpad"

STOP = set("""a an the and or of for in on to by at with from as is are be per vs via not all any
chicago city cook county illinois data dataset datasets current historical deprecated deprecated map maps
version part summary list report reports program programs information info updated new old other
by year years month monthly daily weekly annual
""".split())


PICKED_KEYS = [
    "ybhx-inqb:11877:ajtu-isnz",
    "ybhx-inqb:8140:6dvr-xwnh",
    "ybhx-inqb:11758:6u8z-aubf",
    "4h87-zdcp:3575:naz8-j4nc",
    "4h87-zdcp:3341:4ijn-s7e5",
    "4h87-zdcp:4020:6xmk-qk57",
    "7avf-ek45:14213:4i42-qv3h",
    "7avf-ek45:10055:hhkd-xvj4",
    "7avf-ek45:16954:thvf-6diy",
    "7avf-ek45:16643:spqx-js37",
    "ybhx-inqb:2549:r5kz-chrr",
    "5ztz-espx:9226:ydr8-5enu",
    "5ztz-espx:4865:zidz-sdfj",
    "u9qt-tv7d:4768:gc7y-n4xa",
    "u9qt-tv7d:5228:hvv9-38ut",
    "u9qt-tv7d:9393:hgdw-64h3",
    "4nng-j9hd:625:53t8-wyrc",
    "4nng-j9hd:86:fg6s-gzvg",
    "4nng-j9hd:180:syp8-uezg",
    "72qm-3bwf:3077:xgse-8eg7",
    "7zkx-3pp7:1539:msrk-w9ih",
    "bcyv-67qk:4776:y93d-d9e3",
    "72qm-3bwf:798:qfyy-956j",
    "j2p9-gdf5:415:v6vf-nfxy",
    "7zkx-3pp7:313:7as2-ds3y",
    "u9qt-tv7d:8062:u5ai-3efk",
    "4h87-zdcp:1690:qjr3-bm53",
    "7avf-ek45:9140:hhkd-xvj4",
    "j2p9-gdf5:922:kc9i-wq85",
    "72qm-3bwf:2693:53t8-wyrc",
]  # request_log_dataset:row_in_file:catalog_id, hand-picked after reading the review pool


def stem(w):
    w = w.lower()
    for suf in ("ies", "es", "s"):
        if w.endswith(suf) and len(w) > len(suf) + 2:
            return w[: -len(suf)] + ("y" if suf == "ies" else "")
    return w


def words(text):
    return re.findall(r"[a-z0-9]+", text.lower())


def name_tokens(name):
    seq = []
    for w in words(name):
        if w in STOP or re.fullmatch(r"\d+(st|nd|rd|th)?|sy\d+|\d{2,4}", w) or len(w) < 3:
            continue
        seq.append(stem(w))
    return seq


def main():
    cat = json.load(open(f"{ROOT}/chicago_catalog.json", encoding="utf-8"))
    ds = [c for c in cat if c["type"] == "dataset" and c["category"] != "FOIA"
          and not (c["name"] or "").lower().startswith("foia request log")]
    entries = []
    for c in ds:
        toks = name_tokens(c["name"])
        # drop duplicates while keeping order
        toks = [t for i, t in enumerate(toks) if t not in toks[:i]]
        if len(toks) < 2:
            continue
        entries.append({**c, "toks": toks, "bigrams": {(toks[i], toks[i + 1]) for i in range(len(toks) - 1)}})
    print("catalog datasets (non-FOIA):", len(ds), "usable (>=2 distinctive stems):", len(entries))

    # inverted index stem -> entries
    inv = defaultdict(list)
    for e in entries:
        for t in set(e["toks"]):
            inv[t].append(e)

    reqs = []
    with open(f"{ROOT}/chicago_foia_requests_normalized.csv", encoding="utf-8") as f:
        for r in csv.DictReader(f):
            if r["canonical"] == "1" and r["exact_row_dup_rank"] == "0" and r["description"].strip():
                reqs.append(r)
    print("requests with description:", len(reqs))

    strict, loose = 0, 0
    per_dataset = Counter()
    per_dept_strict = Counter()
    per_dept_all = Counter()
    cands = []
    for r in reqs:
        txt = r["description"]
        ws = [stem(w) for w in words(txt)]
        wset = set(ws)
        bg = set(zip(ws, ws[1:]))
        per_dept_all[r["department"]] += 1
        hits = {}
        seen_e = set()
        for w in wset:
            for e in inv.get(w, ()):
                if e["id"] in seen_e:
                    continue
                seen_e.add(e["id"])
                n = len(e["toks"])
                present = sum(1 for t in e["toks"] if t in wset)
                adj = bool(e["bigrams"] & bg)
                if present == n and adj:
                    hits[e["id"]] = ("strict", e, n)
                elif n >= 3 and present / n >= 0.75 and adj:
                    hits[e["id"]] = ("loose", e, n)
        if not hits:
            continue
        kinds = {k for k, _, _ in hits.values()}
        loose += 1
        if "strict" in kinds:
            strict += 1
            per_dept_strict[r["department"]] += 1
            # best = most distinctive stems, then most recently updated
            best = max((h for h in hits.values() if h[0] == "strict"),
                       key=lambda h: (h[2], h[1]["updatedAt"] or ""))
            per_dataset[best[1]["name"]] += 1
            cands.append((r, best[1], best[2]))
    stats = {
        "method": "heuristic keyword overlap on dataset names (see script docstring)",
        "requests_with_description": len(reqs),
        "catalog_datasets_non_foia": len(ds),
        "catalog_datasets_usable": len(entries),
        "requests_strict_match": strict,
        "requests_loose_match": loose,
        "strict_pct": round(100 * strict / len(reqs), 2),
        "loose_pct": round(100 * loose / len(reqs), 2),
        "top_matched_datasets": per_dataset.most_common(15),
        "strict_by_department_top": [(d, n, per_dept_all[d], round(100 * n / per_dept_all[d], 1))
                                     for d, n in per_dept_strict.most_common(12)],
    }
    json.dump(stats, open(f"{SCRATCH}/chicago_request_to_dataset_stats.json", "w"), indent=1)
    print(json.dumps(stats, indent=1))

    # ---------- examples ----------
    email = re.compile(r"[\w.+-]+@[\w-]+\.[\w.]+")
    phone = re.compile(r"(\+?1[ .-]?)?\(?\b\d{3}\)?[ .-]?\d{3}[ .-]?\d{4}\b")
    street = re.compile(r"\b\d{1,5}\s+(?:[NSEW]\.?\s+)?[A-Za-z0-9.']+(?:\s+[A-Za-z.']+){0,2}\s+"
                        r"(?:st|street|ave|avenue|blvd|boulevard|rd|road|dr|drive|ct|court|pl|place|ln|lane|pkwy|way|ter|terrace)\b\.?",
                        re.I)
    bare_addr = re.compile(r"\b\d{3,5}\s+(?:north|south|east|west|n|s|e|w)\.?\s+[A-Za-z]", re.I)
    title = re.compile(r"\b(?:mr|mrs|ms|miss|dr|attorney|atty|sgt|officer|alderman|ald)\.?\s+[A-Z]", re.I)
    # two capitalised words in a row inside a sentence (possible person name) -> reject
    capcap = re.compile(r"(?<![.!?]\s)(?<!^)\b[A-Z][a-z]{2,}\s+(?:[A-Z]\.?\s+)?[A-Z][a-z]{2,}\b")
    ok_caps = re.compile(r"\b(?:Chicago|Police|Department|Public|Health|Business|Affairs|Consumer|Protection|Zoning|"
                         r"Building|Buildings|Transportation|Finance|Water|Management|Streets|Sanitation|Fire|Law|"
                         r"Planning|Development|Procurement|Services|City|Council|Clerk|Mayor|Office|Board|Ethics|"
                         r"Cultural|Affairs|Special|Events|Human|Resources|Relations|Aviation|Housing|Family|"
                         r"Support|Library|Animal|Care|Control|Budget|Fleet|Facility|Innovation|Technology)\b")

    def pii_like(t):
        if email.search(t) or phone.search(t) or street.search(t) or bare_addr.search(t) or title.search(t):
            return True
        if "[REDACTED]" in t.upper() or re.search(r"\b(?:ssn|dob|date of birth|license plate|vin)\b", t, re.I):
            return True
        stripped = ok_caps.sub("", t)
        stripped = re.sub(r"\b(?:Request|Records|Copies|Copy|Please|Provide|Requesting|Any|All|The|I|Would|Like|For|Of|"
                          r"And|In|On|To|From|Dear|Hello|FOIA|Freedom|Information|Act|Section|Illinois|Cook|County|"
                          r"Document|Documents|Data|List|Report|Reports|Permit|Permits|License|Licenses)\b", "", stripped)
        return bool(capcap.search(stripped))

    random.seed(20261221)
    SIGNAL = re.compile(r"\b(list of|data|dataset|database|statistics|count of|number of|schedule|shapefile|csv|"
                        r"spreadsheet|inventory|locations?|inspections?|salar|permits?|violations?|trips|counts|surveillance|"
                        r"registry|registrations?|contracts?|budget)\b", re.I)
    pool_all = []
    per_ds = Counter()
    random.shuffle(cands)
    for r, e, n in cands:
        t = " ".join(r["description"].split())
        if not (25 <= len(t) <= 300) or pii_like(t) or not SIGNAL.search(t):
            continue
        if per_ds[e["id"]] >= 3:
            continue
        per_ds[e["id"]] += 1
        pool_all.append((r, e, t))
    with open(f"{SCRATCH}/review_pool.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["key", "department", "dataset_name", "request_text"])
        for r, e, t in pool_all:
            w.writerow([f'{r["dataset_id"]}:{r["row_in_file"]}:{e["id"]}', r["department"], e["name"], t])
    print("review pool:", len(pool_all))

    # ---- final: hand-picked keys (request dataset_id:row_in_file:catalog_id) after reading the pool ----
    picked = {}
    for r, e, n in cands:  # index every candidate so picks can be resolved
        picked[f'{r["dataset_id"]}:{r["row_in_file"]}:{e["id"]}'] = (r, e)
    keys = PICKED_KEYS
    if keys:
        with open(f"{ROOT}/chicago_request_to_dataset_examples.csv", "w", newline="", encoding="utf-8") as f:
            w = csv.writer(f)
            w.writerow(["request_text", "request_department", "request_log_dataset", "request_date_received",
                        "matched_dataset_name", "matched_dataset_permalink", "matched_dataset_updated_at", "match_basis"])
            for k in keys:
                r, e = picked[k]
                t = " ".join(r["description"].split())
                w.writerow([t, r["department"], r["dataset_id"], r["date_received"], e["name"], e["permalink"],
                            e["updatedAt"], "heuristic: all distinctive name words + adjacent phrase present"])
        print("wrote", len(keys), "examples")


if __name__ == "__main__":
    main()
