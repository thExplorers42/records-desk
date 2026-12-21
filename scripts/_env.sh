# Sourced by the scripts here. Loads the developer credentials without printing them.
# RECORDS_DESK_ENV names an env file with FORGE_EMAIL, FORGE_API_TOKEN and FORGE_TEST_SITE (https://<site>.atlassian.net).
# Default: the hackathon context pack beside this repo (../../codegeist-context/.env). Never commit that file.
RECORDS_DESK_ENV="${RECORDS_DESK_ENV:-$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)/codegeist-context/.env}"
if [ -f "$RECORDS_DESK_ENV" ]; then set -a; source "$RECORDS_DESK_ENV"; set +a; fi
need_site_credentials() {
  : "${FORGE_EMAIL:?set RECORDS_DESK_ENV to an env file with FORGE_EMAIL, FORGE_API_TOKEN and FORGE_TEST_SITE}"
  : "${FORGE_API_TOKEN:?set RECORDS_DESK_ENV to an env file with FORGE_EMAIL, FORGE_API_TOKEN and FORGE_TEST_SITE}"
  : "${FORGE_TEST_SITE:?set RECORDS_DESK_ENV to an env file with FORGE_EMAIL, FORGE_API_TOKEN and FORGE_TEST_SITE}"
}
