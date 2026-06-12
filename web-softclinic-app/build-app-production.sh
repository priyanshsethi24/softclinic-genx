#!/bin/bash
# Optimized: npm install handled by build_mode_optimized.sh — do not repeat here
# Task #5577: leak guard chained after post-build; GUARD_EXIT short-circuits sonar
# on guard failure so leak detection actually fails the build (without this,
# `npm run sonar || echo ...` always returns 0 and would mask the guard's exit 1).
PRODUCT=$1; BRANCH=$2; MODE=$3; VERSION=$4
./build-modules-optimized.sh && \
node --max_old_space_size=12288 ./node_modules/@angular/cli/bin/ng build --configuration=production && \
npm run post-build && \
./build/check-no-dev-leaks.sh
GUARD_EXIT=$?
if [ "$GUARD_EXIT" -ne 0 ]; then
    echo "ERROR: build chain or dev-host leak guard failed (exit=$GUARD_EXIT)." >&2
    exit "$GUARD_EXIT"
fi
npm run sonar || echo "WARNING: Sonar scan failed (non-blocking)"
