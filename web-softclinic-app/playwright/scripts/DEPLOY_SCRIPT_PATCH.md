# Deploy-Script Patch — Wire Smoke Harness Into Beta Deploy

After the deploy step succeeds (build + push + service restart), run the smoke harness against the freshly-deployed beta and gate any further auto-promotion on the result.

## Suggested patch

Append at the end of the build server's deploy script, after the deploy step has reported success:

```bash
( cd "$REPO_ROOT/playwright" \
  && SLACK_WEBHOOK_URL="${SLACK_DEPLOY_WEBHOOK:-}" \
  ./scripts/run_smoke_and_notify.sh ) \
  || { echo "Smoke FAILED — leaving beta in last-deployed state for manual triage."; exit 1; }
```

`$REPO_ROOT` should resolve to the cloned `web-softclinic-app/` directory. Adjust the path if your build script uses a different variable.

## Exit-code semantics

- `0` — smoke passed; safe to proceed with any post-deploy steps (notifications, promotion, etc.)
- non-zero — smoke failed; **do NOT auto-promote past beta**. Leave the failure in place so on-call can investigate via the Playwright HTML report at `playwright/playwright-report/index.html`

## Pre-requisites

One-time on the build server:

```bash
cd "$REPO_ROOT/playwright"
./scripts/install_on_build_server.sh
```

Persistent env (kept out of git via `.env`):

- `PW_USERNAME` — smoke account username
- `PW_PASSWORD` — smoke account password
- `PW_BASE_URL` — defaults to `https://beta.softclinicgenx.com`; override per environment if needed
- `SLACK_DEPLOY_WEBHOOK` — optional; webhook URL for the deploy channel

## Re-running manually

```bash
cd playwright
./scripts/run_smoke_and_notify.sh
```

The HTML report is regenerated at `playwright-report/index.html` after each run.
