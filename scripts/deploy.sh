#!/usr/bin/env bash
# Usage: scripts/deploy.sh development|production [extra forge deploy flags, e.g. --approve MAJOR_VERSION_RULE]
#   development  adds the token-guarded development harness (src/dev.js, a web trigger) for this deploy only;
#                app/manifest.yml itself never changes.
#   production   deploys app/manifest.yml as committed (no web trigger), then checks Runs on Atlassian eligibility.
set -euo pipefail
ENV="${1:?usage: scripts/deploy.sh development|production}"
shift
DIR="$(cd "$(dirname "$0")/.." && pwd)"
M="$DIR/app/manifest.yml"
case "$ENV" in
  development)
    BACKUP="$(mktemp)"; cp "$M" "$BACKUP"
    trap 'cp "$BACKUP" "$M"; rm -f "$BACKUP"' EXIT
    python3 - "$M" <<'PY'
import sys
p = sys.argv[1]; s = open(p).read()
mod_anchor = "  llm:\n"
fn_anchor = "    - key: actionPrepare\n      handler: index.actionPrepare\n"
assert "webtrigger" not in s, "manifest.yml already has a web trigger"
assert s.count(mod_anchor) == 1 and s.count(fn_anchor) == 1, "manifest anchors moved; update scripts/deploy.sh"
s = s.replace(mod_anchor, "  webtrigger:\n    - key: records-desk-dev\n      function: devHarness\n" + mod_anchor)
s = s.replace(fn_anchor, fn_anchor + "    - key: devHarness\n      handler: dev.devHarness\n")
open(p, "w").write(s)
PY
    "$DIR/scripts/forge.sh" deploy -e development --non-interactive "$@"
    ;;
  production)
    if grep -q "webtrigger" "$M"; then echo "app/manifest.yml has a web trigger; production must not." >&2; exit 1; fi
    "$DIR/scripts/forge.sh" lint
    "$DIR/scripts/forge.sh" deploy -e production --non-interactive "$@"
    "$DIR/scripts/forge.sh" eligibility -e production --non-interactive
    ;;
  *) echo "unknown environment: $ENV (use development or production)" >&2; exit 2 ;;
esac
