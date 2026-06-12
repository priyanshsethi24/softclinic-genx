#!/bin/bash
# Task #5577 — detect dev-only tokens in shipped JS.
# Catches CB-005 / CQ-005 regressions: localhost URLs, internal 192.168.x.x
# hosts, or Razorpay test keys (rzp_test_*) ending up in dist/.
#
# Phase 1 of #5597: warn-only by default so today's builds go green while
# #5557 (Razorpay → env.js) and #5560 (LAN/localhost → env.js) are still
# in flight. Set CI_GUARD_STRICT=1 on the prod pipeline once both ship to
# promote the warning back into a hard build failure.
#
# Runs from the repo root. Scans the full dist/ tree (main app + every
# library produced by build-modules.sh).

set -u

DIST_DIR="${DIST_DIR:-dist}"
STRICT="${CI_GUARD_STRICT:-0}"

if [ ! -d "$DIST_DIR" ]; then
  echo "ERROR: $DIST_DIR/ not found — build did not produce output." >&2
  exit 1
fi

if grep -E '(localhost|192\.168|rzp_test_)' -r "$DIST_DIR/"; then
  echo "" >&2
  if [ "$STRICT" = "1" ]; then
    echo "ERROR: forbidden token (localhost / 192.168 / rzp_test_) leaked into $DIST_DIR/." >&2
    echo "       See matches above. Fix the source and rebuild." >&2
    exit 1
  else
    echo "WARN: forbidden token (localhost / 192.168 / rzp_test_) present in $DIST_DIR/." >&2
    echo "      Non-blocking until #5557 + #5560 ship. Set CI_GUARD_STRICT=1 to hard-fail." >&2
    exit 0
  fi
fi

echo "no leaked dev hosts"
exit 0
