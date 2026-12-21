#!/usr/bin/env bash
# Usage: scripts/dev.sh <op> '<json args>'   Calls the development harness web trigger (src/dev.js). Never prints the token.
set -euo pipefail
DIR="$(cd "$(dirname "$0")/.." && pwd)"
URL="$(cat "$DIR/.dev-webtrigger")"
TOKEN="$(cat "$DIR/.dev-token")"
OP="$1"; ARGS="${2:-{\}}"
curl -sS -m 60 -X POST -H "Content-Type: application/json" -H "x-dev-token: $TOKEN" --data-binary "{\"op\":\"$OP\",\"args\":$ARGS}" "$URL"
