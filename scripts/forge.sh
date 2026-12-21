#!/usr/bin/env bash
# Usage: scripts/forge.sh <forge args...>   (runs in app/ with the developer credentials; never prints them)
set -euo pipefail
set -a; source /Users/saurabh/Documents/a/code.noindex/hackathons/codegeist/codegeist-context/.env; set +a
unset FORGE_APP_ID  # the app id comes from app/manifest.yml
cd "$(dirname "$0")/../app"
exec forge "$@"
