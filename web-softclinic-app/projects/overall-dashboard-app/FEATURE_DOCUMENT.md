# Overall Dashboard — Metabase Integration Feature Document

## Feature Summary

The **Overall Dashboard** module provides embedded Metabase analytics dashboards within the SoftClinic GenX application. It allows hospital administrators to view comprehensive analytics across all hospital modules without leaving the application.

---

## What Was Built

### Frontend (Angular)

**Module:** `overall-dashboard-app`  
**Route:** `/overall/dashboard`

#### UI Sections

1. **360° Analysis Tab**
   - Displays a single hospital-wide analytics dashboard (Metabase Dashboard ID: 17)
   - Shows all key metrics across departments in one view
   - Facility multi-select filter allows viewing data for specific hospital branches

2. **Module Dashboards Tab**
   - Displays a grid of clickable module cards (HR, Inventory, Lab, Pharmacy, etc.)
   - Clicking a card opens that module's dedicated Metabase dashboard
   - Back button returns to the module grid
   - Same facility multi-select filter applies to module dashboards

#### Facility Filter Feature
- Reads the logged-in user's assigned facility IDs from the JWT token
- Fetches facility names from the backend to display readable labels
- All facilities are selected by default
- User can toggle individual facilities or select/deselect all
- Changing the selection reloads the dashboard with updated facility filter

#### Dashboard Embedding
- The frontend receives a signed embed URL from the backend
- The URL is loaded inside an iframe
- The iframe is sandboxed for security (allows scripts, same-origin, popups, forms)
- A loading spinner shows while the dashboard is being fetched
- Error state is displayed if the API call fails

#### Module Cards Configured

| Module | Metabase Dashboard ID |
|--------|----------------------|
| Human Resource Service | 7 |
| Inventory Service | 11 |
| Laboratory | 10 |
| Patient Service | 15 |
| Complaint Management | 12 |
| Appointment Service | 21 |
| Pharmacy | 19 |
| Assets Management | 20 |
| IPD Service | 18 |
| 360° Analysis (Hospital-wide) | 17 |

---

### Backend (Overall Dashboard Service)

**Service:** Overall Dashboard Microservice  
**Endpoint:** `GET /api/Metabase/dashboard-url`

#### What the Backend Does

1. **Receives Request** with parameters:
   - `tenantId` — identifies which hospital/tenant is requesting
   - `dashboardId` — which Metabase dashboard to embed
   - `source` — which Metabase instance to use (`primary` or `secondary`)
   - `facilityIds` — comma-separated list of facility UUIDs to filter data

2. **Generates a JWT Token** containing:
   - The dashboard resource (which dashboard to show)
   - Locked parameters (tenant_id, facility_id) so users cannot tamper with filters
   - Expiration time (token is short-lived for security)

3. **Signs the JWT** using a shared secret key configured between the backend and Metabase instance

4. **Constructs the Embed URL** in the format:
   ```
   https://metabase.beta.softclinicgenx.com/embed/dashboard/<JWT_TOKEN>#bordered=true&titled=true
   ```

5. **Returns the URL** to the frontend as a JSON response

#### Facility API

**Endpoint:** `GET /api/Facility`

- Returns a list of all facilities with their IDs and names
- Used by the frontend to display readable facility names in the filter chips

---

## How the Flow Works End-to-End

1. **User logs in** → JWT token contains `TenantId` and `FacilityIds`
2. **User navigates** to `/overall/dashboard`
3. **Frontend extracts** tenant and facility info from the token
4. **Frontend calls** backend API with tenantId, dashboardId, facilityIds
5. **Backend generates** a signed JWT embedding token with locked parameters
6. **Backend returns** the full Metabase embed URL
7. **Frontend sanitizes** the URL and loads it in an iframe
8. **Metabase verifies** the JWT signature and renders the dashboard
9. **Dashboard displays** data filtered by tenant and selected facilities
10. **User changes facility filter** → steps 4-9 repeat with new facilityIds

---

## Metabase Configuration (Required on Metabase Admin)

1. **Enable Static Embedding** — Admin → Embedding → Static Embedding → Enabled
2. **Set Embedding Secret Key** — Same key must be configured in the backend service
3. **Enable Embedding per Dashboard** — Each dashboard must have embedding turned on individually
4. **Configure Filter Parameters** — Each dashboard should have `tenant_id` and `facility_id` as locked or enabled parameters
5. **Dashboard SQL Queries** — Must include `WHERE tenant_id = {{tenant_id}}` and `facility_id` filters

---

## Security Model

| Layer | Protection |
|-------|-----------|
| JWT Token | Signed server-side; cannot be forged by frontend |
| Tenant Isolation | `tenant_id` is locked in JWT; users can only see their own data |
| Facility Filtering | `facility_id` is locked in JWT; restricted to user's assigned facilities |
| Token Expiry | Short-lived tokens (typically 10 minutes); prevents replay attacks |
| Iframe Sandbox | Restricts embedded content capabilities |
| No Direct DB Access | Frontend never connects to Metabase DB; only views rendered dashboards |

---

## How to Add a New Module Dashboard

### On Metabase Side
1. Create a new dashboard in Metabase with required charts/queries
2. Add `tenant_id` and `facility_id` as filter parameters to the dashboard
3. Enable embedding for that dashboard in Metabase admin
4. Note the dashboard ID from the Metabase URL

### On Backend Side
1. No changes needed — the backend dynamically generates embed URLs for any dashboard ID passed to it
2. Ensure the dashboard's filter parameter names match what the backend sends in the JWT (`tenant_id`, `facility_id`)

### On Frontend Side
1. Add a new entry to the `modules` array in `overall-dashboard.component.ts` with:
   - A unique key
   - Display title
   - Material icon name
   - Accent color
   - Description text
   - The Metabase dashboard ID
   - The source (`primary` or `secondary`)

---

## Known Issues & Fixes Applied

| Issue | Root Cause | Fix Applied |
|-------|-----------|-------------|
| Double slash in embed URL (`//embed`) | Backend URL concatenation | Frontend regex sanitization strips extra slashes |
| Dashboard not loading in iframe | Missing iframe permissions | Added `sandbox` and `allowfullscreen` attributes |
| Wrong dashboard showing in 360° tab | Hardcoded wrong dashboard ID | Updated to correct ID (17) |

---

## Environment Requirements

- **Backend Service URL** must be configured in the Angular environment config
- **Metabase Instance** must be accessible from the user's browser (iframe loads directly from Metabase)
- **CORS** — Metabase must allow being embedded in iframes from the application's domain
- **Network** — User's browser must be able to reach both the backend API and the Metabase instance

---

## Summary

This feature provides a unified analytics experience by embedding Metabase dashboards directly into the SoftClinic GenX application. The backend handles secure token generation, while the frontend manages the UI, facility filtering, and iframe rendering. Adding new dashboards requires only creating them in Metabase and adding a configuration entry in the frontend.
