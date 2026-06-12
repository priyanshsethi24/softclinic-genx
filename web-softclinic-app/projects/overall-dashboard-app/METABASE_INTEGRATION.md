# Metabase Dashboard Integration — Overall Dashboard Module

## Overview

The **Overall Dashboard** module integrates Metabase analytics dashboards into the SoftClinic GenX application using **static iframe embedding**. It provides two main views:

1. **360° Analysis** — A single comprehensive hospital-wide dashboard (Dashboard ID: 17)
2. **Module Dashboards** — Individual dashboards per hospital module (HR, Inventory, Lab, etc.)

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Angular Frontend                          │
│                                                              │
│  ┌──────────────────────┐    ┌───────────────────────────┐  │
│  │ OverallDashboard     │    │ MetabaseDashboard         │  │
│  │ Component            │    │ Component (standalone)    │  │
│  │ (main UI)            │    │                           │  │
│  └──────────┬───────────┘    └───────────────────────────┘  │
│             │                                                │
│  ┌──────────▼───────────┐                                   │
│  │ MetabaseDashboard    │                                   │
│  │ Service              │                                   │
│  └──────────┬───────────┘                                   │
│             │ HTTP GET                                        │
└─────────────┼───────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────┐
│              Backend API (Overall Dashboard Service)          │
│                                                              │
│  GET /api/Metabase/dashboard-url                             │
│    ?tenantId=<uuid>                                          │
│    &dashboardId=<number>                                     │
│    &source=primary|secondary                                 │
│    &facilityIds=<uuid1>,<uuid2>                              │
│                                                              │
│  Response: { "url": "https://metabase.../embed/dashboard/JWT#..." }  │
└─────────────────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────┐
│              Metabase Instance                                │
│  (https://metabase.beta.softclinicgenx.com)                  │
│                                                              │
│  - Static Embedding enabled                                  │
│  - JWT signed with shared secret                             │
│  - Dashboard rendered inside iframe                          │
└─────────────────────────────────────────────────────────────┘
```

---

## File Structure

```
projects/overall-dashboard-app/src/lib/
├── components/
│   ├── entry-component.ts                          # Router outlet wrapper
│   ├── overall-dashboard/
│   │   ├── overall-dashboard.component.ts          # Main dashboard UI logic
│   │   ├── overall-dashboard.component.html        # Template with tabs, cards, iframes
│   │   └── overall-dashboard.component.scss        # Styles
│   └── metabase-dashboard/
│       ├── metabase-dashboard.component.ts         # Standalone route-based dashboard
│       ├── metabase-dashboard.component.html       # Single iframe template
│       └── metabase-dashboard.component.scss       # Styles
├── services/
│   ├── base/
│   │   └── overall-dashboard-rest-service.ts       # Base HTTP service (extends RestService)
│   ├── metabase-dashboard.service.ts               # Metabase API integration
│   └── shared.service.ts                           # Facility/user data service
├── overall-dashboard-app.module.ts                 # Module declaration
└── overall-dashboard-app-routing.module.ts         # Routes
```

---

## How It Works

### Step 1: User Navigates to `/overall/dashboard`

The `OverallDashboardComponent` loads and:
1. Reads `TenantId` and `FacilityIds` from the JWT token (stored in localStorage)
2. Fetches facility names from the backend
3. Selects all facilities by default
4. Calls `loadOverallDashboard()` to load the 360° Analysis view

### Step 2: Frontend Requests Embed URL

The `MetabaseDashboardService.getDashboardEmbedUrl()` method makes an HTTP GET request:

```
GET /api/Metabase/dashboard-url
  ?tenantId=16913237-2140-46c7-acb4-7945eb050b5d
  &dashboardId=17
  &source=primary
  &facilityIds=4a835fae-15dc-4372-8c6d-f095ea4ff744,e9d0d2a4-6af9-422a-8016-372c58840d3f
```

### Step 3: Backend Generates JWT & Returns Embed URL

The backend:
1. Receives the request parameters
2. Creates a JWT payload with:
   - `resource.dashboard` = dashboardId
   - `params.tenant_id` = tenantId
   - `params.facility_id` = array of facilityIds
3. Signs the JWT with the Metabase embedding secret key
4. Returns the full embed URL:
   ```json
   {
     "url": "https://metabase.beta.softclinicgenx.com/embed/dashboard/eyJ...#bordered=true&titled=true"
   }
   ```

### Step 4: Frontend Renders Dashboard in iframe

The component:
1. Receives the URL
2. Sanitizes it with `DomSanitizer.bypassSecurityTrustResourceUrl()`
3. Fixes any double-slash issues in the URL
4. Binds it to an `<iframe [src]="embedUrl">` in the template

---

## Key Components

### MetabaseDashboardService

```typescript
@Injectable()
export class MetabaseDashboardService extends OverallDashboardRestService {

  getDashboardEmbedUrl(
    tenantId: string,
    dashboardId: number,
    facilityIds?: string,
    source: string = 'primary'
  ): Observable<string> {
    // Builds API URL with query params
    // Calls backend GET endpoint
    // Sanitizes response URL (fixes double-slash)
    // Returns clean embed URL string
  }

  getFacilities(): Observable<{ id: string; name: string }[]> {
    // Fetches facility list for the multi-select chips
  }
}
```

### OverallDashboardComponent

**Sections:**
- `360-analysis` — Loads dashboard ID 17 (Hospital 360° Analysis)
- `modules` — Shows module cards; clicking one loads its specific dashboard

**Facility Filter:**
- Multi-select chip buttons for each facility
- "All Facilities" toggle
- Changing selection reloads the active dashboard with new facility filter

**Module Cards Configuration:**

| Module | Dashboard ID | Source |
|--------|-------------|--------|
| Human Resource Service | 7 | primary |
| Inventory Service | 11 | primary |
| Laboratory | 10 | primary |
| Patient Service | 15 | primary |
| Complaint Management | 12 | primary |
| Appointment Service | 21 | primary |
| Pharmacy | 19 | primary |
| Assets Management | 20 | primary |
| IPD Service | 18 | primary |
| **360° Analysis** | **17** | **primary** |

---

## Adding a New Module Dashboard

### 1. Create the Dashboard in Metabase

- Log into Metabase admin
- Create a new dashboard with the required SQL queries/visualizations
- Add filter parameters: `tenant_id`, `facility_id` (if needed)
- Enable embedding for the dashboard (Admin → Embedding → Static Embedding)
- Note the dashboard ID from the URL (e.g., `/dashboard/25` → ID is 25)

### 2. Add Module Card in Frontend

In `overall-dashboard.component.ts`, add an entry to the `modules` array:

```typescript
modules: ModuleCard[] = [
  // ... existing modules ...
  {
    key: 'newmodule',                    // Unique identifier
    title: 'New Module Name',            // Display title
    icon: 'material_icon_name',          // Material icon name
    color: '#hexcolor',                  // Card accent color
    description: 'Short description',    // Card subtitle
    dashboardId: 25,                     // Metabase dashboard ID
    source: 'primary'                    // 'primary' or 'secondary' metabase instance
  },
];
```

### 3. (Optional) Add to Standalone Route Names

If using the `MetabaseDashboardComponent` route (`/overall/dashboard/:dashboardId`), add the name mapping:

```typescript
// In metabase-dashboard.component.ts
private dashboardNames: Record<string, string> = {
  // ... existing entries ...
  'primary_25': 'New Module Name',
};
```

### 4. Backend Configuration

Ensure the backend Metabase service:
- Has the dashboard ID registered/allowed
- Passes the correct filter parameters (`tenant_id`, `facility_id`) in the JWT
- The `source` parameter routes to the correct Metabase instance

---

## API Contract

### Request

```
GET {overallDashboardServiceUrl}/Metabase/dashboard-url
```

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tenantId` | UUID | Yes | Tenant identifier from JWT token |
| `dashboardId` | number | Yes | Metabase dashboard ID |
| `source` | string | Yes | `primary` or `secondary` (Metabase instance) |
| `facilityIds` | string | No | Comma-separated facility UUIDs |

### Response

```json
{
  "url": "https://metabase.beta.softclinicgenx.com/embed/dashboard/<JWT_TOKEN>#bordered=true&titled=true"
}
```

**JWT Payload Structure (decoded):**
```json
{
  "resource": { "dashboard": 17 },
  "params": {
    "tenant_id": "16913237-2140-46c7-acb4-7945eb050b5d",
    "facility_id": [
      "4a835fae-15dc-4372-8c6d-f095ea4ff744",
      "e9d0d2a4-6af9-422a-8016-372c58840d3f"
    ]
  },
  "exp": 1778235270
}
```

---

## Routing

```
/overall/dashboard              → OverallDashboardComponent (main UI with tabs)
/overall/dashboard/:dashboardId → MetabaseDashboardComponent (standalone single dashboard)
```

---

## Security Considerations

- **JWT Tokens** are generated server-side with a shared secret — never exposed to the client
- **Token Expiry** is set by the backend (typically 10 minutes)
- **Tenant Isolation** is enforced via `tenant_id` parameter locked in the JWT
- **Facility Filtering** restricts data visibility to user's assigned facilities
- **DomSanitizer** is used to safely bind external URLs to iframe `src`
- **Iframe Sandbox** attributes restrict what the embedded content can do:
  - `allow-scripts` — Metabase JS needs to execute
  - `allow-same-origin` — Required for Metabase to function
  - `allow-popups` — For drill-through links
  - `allow-forms` — For filter interactions

---

## Troubleshooting

| Issue | Cause | Fix |
|-------|-------|-----|
| Blank iframe | Double-slash in URL (`//embed`) | Service auto-fixes this; check backend URL construction |
| "Failed to load dashboard" | API returns error | Check `tenantId`, `dashboardId`, network connectivity |
| Dashboard shows no data | Wrong `tenant_id` or `facility_id` | Verify JWT params match Metabase filter names |
| Iframe blocked | CSP or X-Frame-Options | Metabase must allow embedding; check `ENABLE_EMBEDDING=true` |
| Token expired | JWT `exp` passed | Dashboard auto-refreshes on navigation; increase backend TTL if needed |
| Facility names show "Unknown" | Facility API failed | Check `/api/Facility` endpoint availability |

---

## Environment Configuration

The service URL is configured via `EnvironmentService`:

```typescript
this.baseApiUrl = this.environmentData.overallDashboardServiceUrl || 'http://localhost:5033/api';
```

Ensure the environment file (`src/environments/env.js` or equivalent) has:
```javascript
overallDashboardServiceUrl: 'http://localhost:8000/overalldashboard/api'
```

---

## Dependencies

- `pck-api` — Base REST service, EnvironmentService
- `pck-general-components` — CommonMethod (JWT token parsing), ResourceTranslationService
- `@angular/platform-browser` — DomSanitizer for iframe URL binding
- `@angular/material/icon` — Material icons for UI
- `@angular/router` — Route params for standalone dashboard view

---

## Version History

| Date | Change | Author |
|------|--------|--------|
| 2026-05-08 | Initial integration documentation | Development Team |
