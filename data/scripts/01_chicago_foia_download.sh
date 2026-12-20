#!/usr/bin/env bash
# Download every Chicago Data Portal "FOIA Request Log - <Department>" dataset (Socrata).
# 1) catalog query (Socrata Discovery API), 2) per-dataset view metadata, 3) full CSV export.
# NOTE: the old SODA1 export /api/views/<id>/rows.csv?accessType=DOWNLOAD now returns
#       410 Gone ("feature_deprecated", SODA1 removed Dec 2026). The SODA3 full export
#       /api/v3/views/<id>/export.csv needs no app token for public datasets.
set -euo pipefail
RAW=/Users/saurabh/Documents/a/code.noindex/hackathons/codegeist/apps/records-requests/data/raw/chicago_foia_logs
mkdir -p "$RAW/csv" "$RAW/metadata"
UA="records-requests-research/0.1 (hackathon data research)"
# Catalog: all assets in the portal's FOIA category, plus a keyword search (catches 2 stray FOIA datasets outside the category)
curl -sS -m 120 -A "$UA" 'https://api.us.socrata.com/api/catalog/v1?domains=data.cityofchicago.org&search_context=data.cityofchicago.org&categories=FOIA&limit=200' -o "$RAW/metadata/catalog_category_FOIA.json"
curl -sS -m 120 -A "$UA" 'https://api.us.socrata.com/api/catalog/v1?domains=data.cityofchicago.org&q=FOIA&limit=200' -o "$RAW/metadata/catalog_q_FOIA.json"
IDS=$( (jq -r '.results[] | select(.resource.type=="dataset") | .resource.id' "$RAW/metadata/catalog_category_FOIA.json"; \
        jq -r '.results[] | select(.resource.type=="dataset") | select(.resource.name|test("FOIA";"i")) | .resource.id' "$RAW/metadata/catalog_q_FOIA.json") | sort -u)
for id in $IDS; do
  curl -sS -m 120 -A "$UA" --fail "https://data.cityofchicago.org/api/views/$id.json" -o "$RAW/metadata/view_$id.json" || echo "WARN metadata $id"
  if ! curl -sS -m 600 -A "$UA" --fail "https://data.cityofchicago.org/api/v3/views/$id/export.csv" -o "$RAW/csv/$id.csv"; then
    echo "WARN v3 export failed for $id, trying SODA2"
    curl -sS -m 600 -A "$UA" --fail "https://data.cityofchicago.org/resource/$id.csv?\$limit=200000&\$order=:id" -o "$RAW/csv/$id.csv" || echo "FAIL $id"
  fi
  echo "$id $(wc -c < "$RAW/csv/$id.csv") bytes"
  sleep 0.3
done
