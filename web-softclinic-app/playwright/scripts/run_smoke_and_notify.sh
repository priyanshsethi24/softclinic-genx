#!/usr/bin/env bash
set -uo pipefail

# Run the smoke harness against the configured PW_BASE_URL and post the result.
#
# Required env:
#   PW_USERNAME, PW_PASSWORD   smoke account creds (typically loaded via .env)
#
# Optional env:
#   PW_BASE_URL                target URL (default in playwright.config.ts is beta)
#   SLACK_WEBHOOK_URL          if set, post a pass/fail summary to Slack
#
# Exit code mirrors playwright test's exit code (0 = pass, non-zero = fail) so a
# caller can gate further deploy steps on smoke success.

cd "$(dirname "$0")/.."

START=$(date -u +"%Y-%m-%dT%H:%M:%SZ")
HOST=${PW_BASE_URL:-"(default from playwright.config.ts)"}

set +e
npx playwright test
RC=$?
set -e

END=$(date -u +"%Y-%m-%dT%H:%M:%SZ")

if [ "$RC" -eq 0 ]; then
  STATUS="PASS"
  COLOR="good"
else
  STATUS="FAIL"
  COLOR="danger"
fi

MSG="SoftClinic smoke ${STATUS} | host=${HOST} | start=${START} | end=${END}"
echo "${MSG}"

if [ -n "${SLACK_WEBHOOK_URL:-}" ]; then
  if command -v jq >/dev/null 2>&1; then
    PAYLOAD=$(printf '{"attachments":[{"color":"%s","text":%s}]}' "${COLOR}" "$(printf '%s' "${MSG}" | jq -Rs .)")
  else
    # jq not available; do a minimal escape (newlines / quotes)
    ESC=$(printf '%s' "${MSG}" | sed 's/\\/\\\\/g; s/"/\\"/g')
    PAYLOAD=$(printf '{"attachments":[{"color":"%s","text":"%s"}]}' "${COLOR}" "${ESC}")
  fi
  curl -fsS -X POST -H 'Content-Type: application/json' -d "${PAYLOAD}" "${SLACK_WEBHOOK_URL}" \
    || echo "(Slack notify failed; continuing)"
fi

exit "${RC}"
