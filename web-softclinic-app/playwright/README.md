# SoftClinic Playwright Smoke Harness

Post-deploy smoke harness for SoftClinic GenX. Logs in once, then verifies every frontend module route + every backend microservice gateway + the public/anonymous pages, all in one suite. Each microservice failure is isolated to its own test (5xx assertions are scoped by URL prefix), so a single broken service does not cascade to "everything is broken" in the report.

## Quick start

```bash
cp .env.example .env   # then edit PW_USERNAME / PW_PASSWORD
npm ci
npx playwright install chromium
npx playwright test
```

Open `playwright-report/index.html` to see the run report.

## Coverage

### Auth (1 spec)
- `tests/global.setup.ts` — logs in once, handles `/user/changepassword` "Remind Me Later" detour, saves `.auth/user.json`.

### Login + Dashboard (`tests/smoke/00–01`)
- Stored auth lands on a non-login route; reload survives.
- Dashboard renders without 5xx; sidebar nav visible.

### Per-module route smoke (`tests/smoke/02–20`)
Each frontend module is hit at its top-level route, and 5xx responses are filtered to that module's owning backend prefix so unrelated cross-cutting failures (e.g. notification poll) only flag once.

| Spec | Route | Backend prefix |
|---|---|---|
| `02-patient` | `/patient` | `/patient/api` |
| `03-appointment` | `/appointment` | `/cpoe/api` |
| `04-accounts` | `/accounts` | `/accounts/api` |
| `05-cpoe` | `/cpoe` | `/cpoe/api` |
| `06-pharmacy` | `/pharmacy` | `/pharmacy/api` |
| `07-laboratory` | `/laboratory` | `/laboratory/api` |
| `08-hr` | `/hr` | `/hr/api` |
| `09-inventory` | `/inventory` | `/inventory/api` |
| `10-insurance` | `/insurance` | `/insurance/api` |
| `11-ipd` | `/ipdservice` | `/ipd_service/api` |
| `12-utility` | `/utility` | `/utility/api` |
| `13-reports` | `/reports` | `/report/api` |
| `14-queuemanagement` | `/queuemanagement` | `/queuemanagement/api` |
| `15-maintenance` | `/maintenancemanagement` | `/maintenancemanagement/api` |
| `16-patient-relationship` | `/patient-relationship-management` | `/patientrelationship/api` |
| `17-notification` | `/notification` | `/notification/api` |
| `18-generalmaster` | `/generalmaster` | `/generalmaster/api` |
| `19-user` | `/user` | `/user/api` |
| `20-labintegration` | `/labintegration` | `/labintegration/api` |

All 19 module specs share a single helper: [`tests/utils/route-smoke.ts`](tests/utils/route-smoke.ts).

### Backend gateway health (`tests/api/backend-health.spec.ts`)
Direct GET against each microservice's `/api/` root. Asserts `status < 500` (so 401/404 still pass — proof the gateway routes the request and the service is up). Covers 22 in-cluster microservices plus the cloud-hosted license service at `lic.softclinicgenx.com`.

### Public / anonymous pages (`tests/public/public-pages.spec.ts`)
Bypasses storageState. Verifies:
- `/login` form fields visible
- `/forgetpassword` and `/Registration` render without 5xx
- Invalid credentials are rejected (no 5xx, stays on `/login`)

### Deep checks
- `tests/deep/version-and-assets.spec.ts` — `/version.json`, `/environments/env.js`, top-level static assets respond `< 500`.
- `tests/deep/post-login.spec.ts` — `/` redirects to `/dashboard/home`; sidebar exposes interactive nav elements; i18n / `assets/*.json` files load without 5xx; header is rendered.

The setup project runs first; the chromium project depends on it and reuses the saved storage state. Public-page tests override storageState in-spec so they exercise the anonymous flow.

## Environment

`.env` (gitignored — copy from `.env.example`):

```
PW_BASE_URL=https://beta.softclinicgenx.com
PW_USERNAME=...
PW_PASSWORD=...
```

`PW_BASE_URL` falls back to `https://beta.softclinicgenx.com` if unset.

## Build-server integration

See `scripts/DEPLOY_SCRIPT_PATCH.md` for wiring the harness into the deploy pipeline. One-time install via `scripts/install_on_build_server.sh`; per-deploy run via `scripts/run_smoke_and_notify.sh` (optional Slack notification on `SLACK_WEBHOOK_URL`).
