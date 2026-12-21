#!/usr/bin/env bash
# Usage: scripts/forge.sh <forge args...>   (runs in app/ with the developer credentials; never prints them)
set -euo pipefail
source "$(dirname "$0")/_env.sh"  # without an env file, forge uses its own `forge login`
unset FORGE_APP_ID  # the app id comes from app/manifest.yml
cd "$(dirname "$0")/../app"
exec forge "$@"
