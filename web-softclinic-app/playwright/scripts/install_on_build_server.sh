#!/usr/bin/env bash
set -euo pipefail

# One-time install of the SoftClinic Playwright smoke harness on a build server.
# Run from inside the playwright/ directory after the repo is cloned.

cd "$(dirname "$0")/.."

if [ ! -f .env ]; then
  echo "WARNING: .env is missing. Copy .env.example to .env and fill in PW_USERNAME / PW_PASSWORD."
fi

npm ci

# Only chromium is exercised by the smoke (no firefox / webkit)
npx playwright install --with-deps chromium

npx playwright --version
echo "Playwright harness ready."
