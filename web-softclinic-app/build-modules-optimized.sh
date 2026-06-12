#!/bin/bash
set -e
rm -rf dist

# Pre-step: Compile all third-party libs with ngcc ONCE before any ng build
# This prevents parallel ng builds from fighting over .ngcc_lock_file
echo "=== Pre-compiling ngcc entries ==="
if [ -f node_modules/.package-lock.json ] || [ -d node_modules ]; then
    npx ngcc --properties es2015 --create-ivy-entry-points 2>/dev/null || \
    npx ngcc 2>/dev/null || \
    echo "WARNING: ngcc pre-compilation had issues (non-fatal)"
fi
echo "=== ngcc done ==="

# Phase 1: Sequential — all libraries that other libs/apps depend on
# Order matches original build-modules.sh dependency chain exactly
ng build pck-calendarview-app
ng build common-module-service-app
ng build common-service-app
ng build patient-service-app
ng build accounting-billing-service-app
ng build insurance-service-app
ng build ipdservice-app
ng build pharmacy-service-app
# queue-management-app is required by cpoe-service-app on branches that integrate it.
# On branches without it, angular.json has no such project — skip so ng build doesn't fail.
if node -e 'process.exit(require("./angular.json").projects["queue-management-app"]?0:1)' 2>/dev/null; then
    ng build queue-management-app
fi
ng build cpoe-service-app
ng build hr-service-app
ng build inventory-service-app
ng build asset-management-app

# Phase 2: Leaf apps with no cross-dependencies — safe to parallelize
# Capped at P3 to stay within RAM limits (~1.5GB each)
printf '%s\n' \
    lab-service-app \
    softcath-nic-app \
    user-service-app \
    notification-service-app \
    utility-service-app \
    dashboard-app \
    labintegration-app \
    maintenance-management-service-app \
    complaint-service-app \
    | xargs -P3 -I{} sh -c 'echo "Building {}..." && ng build "$@" && echo "Done: {}" || { echo "FAILED: {}"; exit 1; }' _ {}
echo "All Phase 2 modules built successfully"

# Phase 3: depends on Phase 2 outputs (lab-service-app + cpoe-service-app dist must be fully written).
# Sequential — avoids ngcc lock contention and timing races.
echo "=== Phase 3: reportviewer-app (depends on lab-service-app) ==="
ng build reportviewer-app && echo "Done: reportviewer-app" || { echo "FAILED: reportviewer-app"; exit 1; }
echo "All modules built successfully"
