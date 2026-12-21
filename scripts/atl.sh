#!/usr/bin/env bash
# Usage: scripts/atl.sh METHOD /path [json-body]
# Calls the site's REST API as the developer account (basic auth from the env file, see scripts/_env.sh).
# Never prints credentials. Body may be inline JSON or @file.
set -euo pipefail
source "$(dirname "$0")/_env.sh"; need_site_credentials
METHOD="$1"; PATH_="$2"; BODY="${3:-}"
SITE="${FORGE_TEST_SITE#https://}"; SITE="${SITE%/}"
ARGS=(-sS -X "$METHOD" -u "$FORGE_EMAIL:$FORGE_API_TOKEN" -H "Accept: application/json" -H "X-ExperimentalApi: opt-in")
if [ -n "$BODY" ]; then ARGS+=(-H "Content-Type: application/json" --data-binary "$BODY"); fi
curl "${ARGS[@]}" "https://$SITE$PATH_"
