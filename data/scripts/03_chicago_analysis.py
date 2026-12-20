"""Light analysis of the normalized Chicago FOIA request logs.

Run:  python3 -I 03_chicago_analysis.py
Reads:  data/derived/chicago_foia_requests_normalized.csv  (from 02_chicago_normalize.py)
Writes: data/derived/chicago_near_dup_pairs.csv
        data/derived/chicago_already_public_matches.csv
        data/derived/chicago_analysis_stats.json
        data/derived/chicago_example_candidates.txt   (for manual picking of clean examples)

Method (near-duplicates), exactly:
  * canonical department logs only (45 datasets in the portal's FOIA category; the 2 stray copies are excluded)
  * drop rows that are exact copies of an earlier row in the same file (all raw columns identical,
    incl. requester and dates) -> publishing artifacts (some logs were appended 2x / 4x)
  * keep rows with a non-empty description and a plausible received date (2000-01-01 .. 2026-12-21)
  * text -> lowercase, every non [a-z0-9] char -> space, split on whitespace, take the token SET
  * a request is a "near-duplicate" if some EARLIER request in the SAME department, received at most
    30 days before it (same day allowed, earlier in file order), has token-set Jaccard >= 0.8
  * departments with > 20,000 such rows: a random sample of 2,000 query rows (seed 42) is checked
    against the full 30-day window; the rate is extrapolated
  * reported twice: all texts, and texts with >= 5 distinct tokens on both sides (short category labels
    such as "Fire report" or "Arrest Reports|" otherwise match trivially)
"""
import csv
import json
import os
import random
import re
import statistics
from collections import Counter, defaultdict, deque
from datetime import date, timedelta

ROOT = "/Users/saurabh/Documents/a/code.noindex/hackathons/codegeist/apps/records-requests/data"
DER = os.path.join(ROOT, "derived")
csv.field_size_limit(10_000_000)

PMIN, PMAX = date(2000, 1, 1), date(2026, 12, 21)
JACC = 0.8
WINDOW = 30
BIG = 20000
SAMPLE = 2000
MIN_TOK = 5

# ---- "already on the Chicago Data Portal" keyword heuristics (pattern -> portal dataset) ----
# HEURISTIC ONLY: a keyword hit means the request is *about* a topic that has a public portal dataset,
# not that the dataset fully answers it (many want the underlying documents, not the table row).
PUBLIC_PATTERNS = [
    ("salaries / employee names & titles", r"\bsalar(y|ies)\b|\bpayroll\b|\bemployee (names|list|roster)\b|\bposition titles?\b", "xzkq-xp2w"),
    ("building permits", r"\bbuilding permits?\b|\bpermit (history|records?)\b", "ydr8-5enu"),
    ("building violations", r"\bbuilding (code )?violations?\b", "22u3-xenr"),
    ("business licenses", r"\bbusiness licen[cs]es?\b|\bliquor licen[cs]es?\b", "r5kz-chrr"),
    ("contracts", r"\bcontracts?\b", "rsxa-ify5"),
    ("vendor payments", r"\bvendor payments?\b|\bpayments? (made )?to (the )?(vendor|contractor|compan)|\bchecks? (issued|paid)\b", "s4vu-giwb"),
    ("lobbyists", r"\blobbyists?\b|\blobbying\b", "lobbyist datasets"),
    ("food inspections", r"\b(food|restaurant|health) inspections?\b", "4ijn-s7e5"),
    ("311 service requests", r"\b311\b|\bservice requests?\b", "v6vf-nfxy"),
    ("crime statistics", r"\bcrime (data|statistics|stats)\b|\bcrimes? (statistics|data)\b", "ijzp-q8t2"),
    ("towed / relocated vehicles", r"\btowed vehicles?\b|\brelocated vehicles?\b", "ygr5-vcbg"),
    ("budget", r"\bbudget\b|\bappropriations?\b", "budget ordinance datasets"),
    ("red-light / speed cameras", r"\bred[- ]light\b|\bspeed cameras?\b", "spqx-js37 / hhkd-xvj4"),
    ("traffic crashes", r"\btraffic crash(es)?\b|\bcrash data\b", "85ca-t3if"),
    ("CDOT / street-use permits", r"\b(street|right[- ]of[- ]way|driveway|sidewalk|curb cut|parkway) permits?\b", "pubx-yq2d"),
    ("environmental permits/inspections/complaints", r"\benvironmental (permits?|inspections?|complaints?)\b", "ir7v-8mc8 / i9rk-duva / fypr-ksnz"),
    ("vacant & abandoned buildings", r"\bvacant (and abandoned )?buildings?\b", "kc9i-wq85"),
    ("TIF", r"\btif\b|\btax increment financing\b", "TIF datasets"),
    ("taxi / rideshare trips", r"\btaxi (trips?|data)\b|\btransportation network (provider|compan)\w*\b|\brideshare (trips?|data)\b", "wrvz-psew / m6dm-c72p"),
]

FIRST_NAMES = set("""james john robert michael william david richard joseph thomas charles christopher daniel matthew
anthony mark donald steven paul andrew joshua kenneth kevin brian george timothy ronald edward jason jeffrey ryan
jacob gary nicholas eric jonathan stephen larry justin scott brandon benjamin samuel gregory alexander frank patrick
raymond jack dennis jerry tyler aaron jose adam nathan henry douglas zachary peter kyle ethan walter noah jeremy
christian keith roger terry gerald harold sean austin carl arthur lawrence dylan jesse jordan bryan billy joe bruce
gabriel logan albert willie alan juan wayne elijah randy roy vincent ralph eugene russell bobby mason philip louis
mary patricia jennifer linda elizabeth barbara susan jessica sarah karen lisa nancy betty margaret sandra ashley
kimberly emily donna michelle carol amanda dorothy melissa deborah stephanie rebecca sharon laura cynthia kathleen amy
angela shirley anna brenda pamela emma nicole helen samantha katherine christine debra rachel carolyn janet catherine
maria heather diane ruth julie olivia joyce virginia victoria kelly lauren christina joan evelyn judith megan andrea
cheryl hannah jacqueline martha gloria teresa ann sara madison frances kathryn janice jean abigail alice judy sophia
grace denise amber doris marilyn danielle beverly isabella theresa diana natalie brittany charlotte marie kayla alexis
lori tanya latoya keisha tiffany crystal monica erica yolanda""".split())
NAME_RE = re.compile(r"\b(?:Mr|Mrs|Ms|Miss|Dr|Officer|P\.?O|Det|Detective|Sgt|Sergeant|Lt|Lieutenant|Capt|Captain)\.?\s+[A-Z][a-z]+")
CAP2_RE = re.compile(r"\b([A-Z][a-z]+)\s+(?:[A-Z]\.?\s+)?([A-Z][a-z]{2,})\b")
EMAIL_RE = re.compile(r"[\w.+-]+@[\w-]+\.[\w.]+")
PHONE_RE = re.compile(r"\(?\b\d{3}\)?[-. ]\d{3}[-. ]\d{4}\b")


def likely_names_person(text):
    if NAME_RE.search(text):
        return True
    for m in CAP2_RE.finditer(text):
        if m.group(1).lower() in FIRST_NAMES:
            return True
    return False


def nums(s):
    """numeric tokens (addresses, dates, case/spec numbers): equal sets => probably the same records,
    different sets => probably a templated request with a different parameter"""
    return frozenset(t for t in re.sub(r"[^a-z0-9]+", " ", s.lower()).split() if any(ch.isdigit() for ch in t))


def toks(s):
    return frozenset(re.sub(r"[^a-z0-9]+", " ", s.lower()).split())


def main():
    with open(os.path.join(DER, "chicago_foia_requests_normalized.csv"), newline="", encoding="utf-8") as f:
        allrows = list(csv.DictReader(f))
    canon = [r for r in allrows if r["canonical"] == "1"]
    stats = {"rows_all_files": len(allrows), "rows_canonical": len(canon)}
    uniq = [r for r in canon if r["exact_row_dup_rank"] == "0"]
    stats["rows_canonical_after_exact_row_dedup"] = len(uniq)

    # ---- per-department stats
    by_dept = defaultdict(list)
    for r in canon:
        by_dept[r["department"]].append(r)
    dept_stats = {}
    for d, rs in by_dept.items():
        u = [r for r in rs if r["exact_row_dup_rank"] == "0"]
        descs = [r["description"] for r in u if r["description"]]
        dates = [date.fromisoformat(r["date_received"]) for r in u if r["date_received"]]
        dates = [x for x in dates if PMIN <= x <= PMAX]
        distinct_ratio = len(set(x.lower() for x in descs)) / len(descs) if descs else 0
        med = statistics.median(len(x) for x in descs) if descs else 0
        dept_stats[d] = {
            "dataset_id": rs[0]["dataset_id"], "rows": len(rs), "rows_unique": len(u),
            "with_description": len(descs), "distinct_ratio": round(distinct_ratio, 3),
            "median_len": med, "free_text": distinct_ratio >= 0.5 and med >= 25,
            "min_date": min(dates).isoformat() if dates else "", "max_date": max(dates).isoformat() if dates else "",
            "with_requester_name": sum(r["has_requester_name"] == "1" for r in rs),
        }
    stats["departments"] = dept_stats
    free_depts = {d for d, s in dept_stats.items() if s["free_text"]}
    stats["free_text_departments"] = sorted(free_depts)

    all_descs = [r["description"] for r in uniq if r["description"]]
    ft_descs = [r["description"] for r in uniq if r["description"] and r["department"] in free_depts]
    stats["median_desc_len_all_unique"] = statistics.median(len(x) for x in all_descs)
    stats["median_desc_len_free_text_depts"] = statistics.median(len(x) for x in ft_descs)
    stats["median_desc_tokens_free_text_depts"] = statistics.median(len(x.split()) for x in ft_descs)
    alld = [date.fromisoformat(r["date_received"]) for r in canon if r["date_received"]]
    alld = [x for x in alld if PMIN <= x <= PMAX]
    stats["date_range_plausible"] = [min(alld).isoformat(), max(alld).isoformat()]
    yc = Counter(x.year for x in alld)
    stats["rows_per_year"] = dict(sorted(yc.items()))

    # ---- PII heuristics on description text (unique canonical rows)
    stats["pii"] = {
        "rows_with_requester_name_canonical": sum(r["has_requester_name"] == "1" for r in canon),
        "desc_with_email": sum(bool(EMAIL_RE.search(x)) for x in all_descs),
        "desc_with_phone": sum(bool(PHONE_RE.search(x)) for x in all_descs),
        "desc_likely_naming_a_person_heuristic": sum(likely_names_person(x) for x in all_descs),
        "desc_total": len(all_descs),
    }

    # ---- near-duplicate detection
    rng = random.Random(42)
    nd = {}
    pairs_out = []
    for d in sorted(by_dept):
        rs = [r for r in by_dept[d] if r["exact_row_dup_rank"] == "0" and r["description"] and r["date_received"]]
        rs = [r for r in rs if PMIN <= date.fromisoformat(r["date_received"]) <= PMAX]
        rs.sort(key=lambda r: (r["date_received"], int(r["row_in_file"])))
        n = len(rs)
        if n == 0:
            continue
        T = [toks(r["description"]) for r in rs]
        D = [date.fromisoformat(r["date_received"]).toordinal() for r in rs]
        sampled = n > BIG
        query_idx = sorted(rng.sample(range(n), SAMPLE)) if sampled else range(n)
        hits = hits5 = q5 = exact = same_req = diff_req = unknown_req = 0
        start = 0
        for i in query_idx:
            # move window start (rows are sorted by date)
            while D[start] < D[i] - WINDOW:
                start += 1
            ti = T[i]
            li = len(ti)
            best, bj = 0.0, -1
            if li:
                lo, hi = li * JACC, li / JACC
                for j in range(start, i):
                    tj = T[j]
                    lj = len(tj)
                    if lj < lo or lj > hi:
                        continue
                    inter = len(ti & tj)
                    jac = inter / (li + lj - inter)
                    if jac > best:
                        best, bj = jac, j
                        if jac == 1.0:
                            break
            is5 = li >= MIN_TOK
            q5 += is5
            if best >= JACC:
                hits += 1
                if is5 and len(T[bj]) >= MIN_TOK:
                    hits5 += 1
                if rs[i]["description"].lower() == rs[bj]["description"].lower():
                    exact += 1
                ki, kj = rs[i]["requester_key"], rs[bj]["requester_key"]
                if ki and kj:
                    if ki == kj:
                        same_req += 1
                    else:
                        diff_req += 1
                else:
                    unknown_req += 1
                if d in free_depts and is5 and len(T[bj]) >= MIN_TOK:
                    num_eq = nums(rs[i]["description"]) == nums(rs[bj]["description"])
                    pairs_out.append({
                        "numbers_match": "1" if num_eq else "0",
                        "department": d, "jaccard": round(best, 3),
                        "days_apart": D[i] - D[bj],
                        "same_requester": "" if not (ki and kj) else ("1" if ki == kj else "0"),
                        "same_organization": "1" if rs[i]["organization"] and rs[i]["organization"].lower() == rs[bj]["organization"].lower() else "0",
                        "earlier_date": rs[bj]["date_received"], "later_date": rs[i]["date_received"],
                        "earlier_text": rs[bj]["description"], "later_text": rs[i]["description"],
                        "earlier_row": rs[bj]["row_in_file"], "later_row": rs[i]["row_in_file"],
                        "dataset_id": rs[i]["dataset_id"],
                    })
        nq = len(query_idx)
        nd[d] = {"rows_checked_pool": n, "queries": nq, "sampled": sampled, "near_dup": hits,
                 "rate": round(hits / nq, 4) if nq else 0, "queries_ge5tok": q5, "near_dup_ge5tok": hits5,
                 "rate_ge5tok": round(hits5 / q5, 4) if q5 else 0, "exact_text": exact,
                 "same_requester": same_req, "different_requester": diff_req, "requester_unknown": unknown_req,
                 "free_text": d in free_depts}
    stats["near_dup"] = nd

    def agg(filter_fn):
        # extrapolate sampled departments by pool size
        est = est5 = pool = pool5 = 0.0
        for d, s in nd.items():
            if not filter_fn(d):
                continue
            pool += s["rows_checked_pool"]
            est += s["rate"] * s["rows_checked_pool"]
            # >=5-token pool estimate: scale by the share of >=5-token queries
            share5 = s["queries_ge5tok"] / s["queries"] if s["queries"] else 0
            p5 = s["rows_checked_pool"] * share5
            pool5 += p5
            est5 += s["rate_ge5tok"] * p5
        return {"pool": int(pool), "est_near_dups": int(round(est)), "rate": round(est / pool, 4) if pool else 0,
                "pool_ge5tok": int(round(pool5)), "est_near_dups_ge5tok": int(round(est5)),
                "rate_ge5tok": round(est5 / pool5, 4) if pool5 else 0}
    stats["near_dup_overall_all_depts"] = agg(lambda d: True)
    stats["near_dup_overall_free_text_depts"] = agg(lambda d: d in free_depts)
    ft = [s for d, s in nd.items() if d in free_depts]
    tot_hits = sum(s["near_dup_ge5tok"] for s in ft)
    stats["near_dup_free_text_requester_split_all_hits"] = {
        "same_requester": sum(s["same_requester"] for s in ft), "different_requester": sum(s["different_requester"] for s in ft),
        "unknown": sum(s["requester_unknown"] for s in ft), "exact_text": sum(s["exact_text"] for s in ft),
        "hits": sum(s["near_dup"] for s in ft), "hits_ge5tok": tot_hits}

    stats["near_dup_free_text_ge5tok_pairs_breakdown"] = {
        "pairs": len(pairs_out),
        "numbers_match (likely same records)": sum(p["numbers_match"] == "1" for p in pairs_out),
        "numbers_differ (likely templated request, different address/date/case)": sum(p["numbers_match"] == "0" for p in pairs_out),
        "numbers_match_and_different_requester": sum(p["numbers_match"] == "1" and p["same_requester"] == "0" for p in pairs_out),
        "numbers_match_and_same_requester": sum(p["numbers_match"] == "1" and p["same_requester"] == "1" for p in pairs_out),
        "exact_same_text": sum(p["earlier_text"].lower() == p["later_text"].lower() for p in pairs_out),
    }
    with open(os.path.join(DER, "chicago_near_dup_pairs.csv"), "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=list(pairs_out[0].keys()))
        w.writeheader()
        w.writerows(pairs_out)

    # ---- already-public heuristic
    comp = [(lab, re.compile(p, re.I), ds) for lab, p, ds in PUBLIC_PATTERNS]
    per_pat = Counter()
    per_pat_ft = Counter()
    any_hit = any_hit_ft = 0
    dept_hits = Counter()
    match_rows = []
    pool_ft = 0
    for r in uniq:
        t = r["description"]
        if not t:
            continue
        isft = r["department"] in free_depts
        pool_ft += isft
        labs = [lab for lab, rx, ds in comp if rx.search(t)]
        if labs:
            any_hit += 1
            dept_hits[r["department"]] += 1
            any_hit_ft += isft
            for lab in labs:
                per_pat[lab] += 1
                per_pat_ft[lab] += isft
            match_rows.append({"dataset_id": r["dataset_id"], "department": r["department"], "row_in_file": r["row_in_file"],
                               "date_received": r["date_received"], "patterns": "; ".join(labs), "description": t})
    stats["already_public_heuristic"] = {
        "pool_unique_with_text": len(all_descs), "any_match": any_hit, "rate": round(any_hit / len(all_descs), 4),
        "pool_free_text_depts": pool_ft, "any_match_free_text_depts": any_hit_ft,
        "rate_free_text_depts": round(any_hit_ft / pool_ft, 4) if pool_ft else 0,
        "per_pattern": dict(per_pat.most_common()), "per_pattern_free_text_depts": dict(per_pat_ft.most_common()),
        "top_departments": dict(dept_hits.most_common(12)),
        "without_contracts_pattern": sum(1 for m in match_rows if m["patterns"] != "contracts"),
    }
    with open(os.path.join(DER, "chicago_already_public_matches.csv"), "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=list(match_rows[0].keys()))
        w.writeheader()
        w.writerows(match_rows)

    # ---- candidate clean examples (manual review picks the final 15)
    gov = re.compile(r"\b(contracts?|budget|polic(y|ies)|procedures?|data|database|spreadsheet|list of|audit|expenditures?|"
                     r"grants?|permits?|vendors?|bids?|rfp|proposals?|invoices?|payments?|ordinance|training|org(anizational)? chart|"
                     r"fleet|inspections?|licen[cs]es?|revenue|fees|fines|program|staffing|overtime|complaints)\b", re.I)
    cands = [r for r in uniq if r["department"] in free_depts and 60 <= len(r["description"]) <= 330
             and gov.search(r["description"]) and not likely_names_person(r["description"])
             and not EMAIL_RE.search(r["description"]) and not PHONE_RE.search(r["description"])
             and not re.search(r"\b\d{2,5} [NSEW]\.? ", r["description"])  # skip street addresses
             and not re.search(r"\b(my|me|mine|I was|myself)\b", r["description"])]
    rng2 = random.Random(7)
    pick = rng2.sample(cands, min(120, len(cands)))
    with open(os.path.join(DER, "chicago_example_candidates.txt"), "w", encoding="utf-8") as f:
        for r in pick:
            f.write(f'{r["dataset_id"]}\t{r["row_in_file"]}\t{r["department"]}\t{r["date_received"]}\t{r["description"]}\n')
    stats["clean_example_candidates"] = len(cands)

    with open(os.path.join(DER, "chicago_analysis_stats.json"), "w", encoding="utf-8") as f:
        json.dump(stats, f, indent=1, default=str)
    s = dict(stats)
    s.pop("departments")
    s.pop("near_dup")
    print(json.dumps(s, indent=1, default=str))
    print("\nNEAR-DUP by department (pool, queries, rate, rate_ge5tok, same/diff/unknown requester, free_text):")
    for d, x in sorted(nd.items(), key=lambda kv: -kv[1]["rows_checked_pool"]):
        print(f'  {d[:45]:45s} pool={x["rows_checked_pool"]:6d} q={x["queries"]:6d}{"*" if x["sampled"] else " "} '
              f'rate={x["rate"]:.3f} rate5={x["rate_ge5tok"]:.3f} same={x["same_requester"]} diff={x["different_requester"]} '
              f'unk={x["requester_unknown"]} exact={x["exact_text"]} ft={int(x["free_text"])}')


if __name__ == "__main__":
    main()
