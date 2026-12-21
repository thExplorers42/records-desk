#!/usr/bin/env bash
# Usage: scripts/attach.sh ISSUE-KEY /path/to/file   (attaches a file as the developer account; never prints credentials)
set -euo pipefail
set -a; source /Users/saurabh/Documents/a/code.noindex/hackathons/codegeist/codegeist-context/.env; set +a
SITE="${FORGE_TEST_SITE#https://}"; SITE="${SITE%/}"
curl -sS -X POST -u "$FORGE_EMAIL:$FORGE_API_TOKEN" -H "X-Atlassian-Token: no-check" -F "file=@$2" "https://$SITE/rest/api/3/issue/$1/attachments"
