# Metabase Dashboards - Deployment Guide

## What This Project Is

A .NET 8 backend API that:
1. Generates JWT embed URLs for Metabase dashboards
2. Runs an ETL pipeline that syncs data from 17+ PostgreSQL source databases into one `sofclinic_analytics` database
3. Schedules ETL sync every 30 minutes via Hangfire

It requires **2 Metabase instances** running via Docker alongside the backend API.

## What Gets Deployed

There are **3 separate services** to deploy. All 3 must be running:

```
Service 1: Metabase 1 (Docker)  → port 16055 → Primary dashboards
Service 2: Metabase 2 (Docker)  → port 16054 → Secondary dashboards
Service 3: Backend API (.NET 8) → port 5033  → JWT, ETL, APIs
```

## Server Details

- **Server IP**: 20.197.20.79
- **Metabase 1**: http://20.197.20.79:16055
- **Metabase 2**: http://20.197.20.79:16054
- **Backend API**: http://20.197.20.79:5033

---

## DEPLOYMENT INSTRUCTIONS

### Prerequisites on Server

1. Docker & Docker Compose installed
2. .NET 8 runtime installed
3. PostgreSQL running with all source databases accessible
4. These 2 databases must exist (create if not):
   ```sql
   CREATE DATABASE sofclinic_analytics;
   CREATE DATABASE hangfire_etl;
   ```

---

### STEP 1: Deploy Metabase (Docker)

#### 1.1 Files needed on server

Copy these to the server at `/path/to/project/`:

```
/path/to/project/
├── docker-compose.yml
└── metabase-data/
    ├── metabase.db/
    │   └── metabase.db.mv.db       ← Primary Metabase database (contains all dashboards)
    └── metabase.db1/
        └── metabase.db1.mv.db      ← Secondary Metabase database (contains all dashboards)
```

**IMPORTANT**: The `metabase-data/` folder contains all dashboards, saved questions, and configurations. Without this folder, Metabase will start fresh with no dashboards.

#### 1.2 Copy files to server

```bash
scp -i <SSH_KEY> docker-compose.yml <USER>@20.197.20.79:/path/to/project/
scp -i <SSH_KEY> -r metabase-data/ <USER>@20.197.20.79:/path/to/project/
```

#### 1.3 docker-compose.yml content

This is the exact file to use:

```yaml
version: '3.8'

services:
  metabase_1:
    image: metabase/metabase:latest
    container_name: metabase_1
    volumes:
      - ./metabase-data:/metabase-data
    environment:
      - MB_DB_FILE=/metabase-data/metabase.db
    restart: always
    ports:
      - "16055:3000"

  metabase_2:
    image: metabase/metabase:latest
    container_name: metabase_2
    volumes:
      - ./metabase-data:/metabase-data
    environment:
      - MB_DB_FILE=/metabase-data/metabase.db1
    restart: always
    ports:
      - "16054:3000"
```

**What this does**:
- `metabase_1` reads `metabase-data/metabase.db/metabase.db.mv.db` and serves on port 16055
- `metabase_2` reads `metabase-data/metabase.db1/metabase.db1.mv.db` and serves on port 16054
- Both auto-restart on crash

#### 1.4 Start Metabase

```bash
ssh -i <SSH_KEY> <USER>@20.197.20.79
cd /path/to/project
docker compose up -d
```

#### 1.5 Verify

Open in browser:
- http://20.197.20.79:16055 → Should show Metabase login (not setup wizard)
- http://20.197.20.79:16054 → Should show Metabase login (not setup wizard)

If it shows setup wizard instead of login, the `metabase-data/` folder was not copied correctly.

#### 1.6 Update Metabase Database Connection

After Metabase starts, login and update the database connection:
1. Go to **Admin** (gear icon) → **Databases**
2. Click on `sofclinic_analytics` database
3. Change **Host** from `localhost` to the PostgreSQL server IP
4. Click **Save**
5. Click **Sync database schema now**

Do this for both Metabase instances.

---

### STEP 2: Configure appsettings.json

The `appsettings.json` file controls everything. There are **3 sections** to update for server deployment:

#### 2.1 MetabaseSources — Update SiteUrl

Change `localhost` to server IP:

```
BEFORE (local):  "SiteUrl": "http://localhost:16055"
AFTER (server):  "SiteUrl": "http://20.197.20.79:16055"

BEFORE (local):  "SiteUrl": "http://localhost:16054"
AFTER (server):  "SiteUrl": "http://20.197.20.79:16054"
```

**DO NOT change** `EmbedSecret`, `FilteredDashboards`, `Dashboards`, `DashboardTenantIdParam`, `DashboardFacilityIdParam`, or `ExcludeFacilityDashboards`. These are Metabase-specific and must match the Metabase configuration.

#### 2.2 ConnectionStrings — Update Host

```
BEFORE: "Host=localhost;Port=5432;Database=commonmodules;..."
AFTER:  "Host=<DB_SERVER_IP>;Port=5432;Database=commonmodules;..."
```

Update both:
- `CommonModuleDB`
- `HangfireDB`

#### 2.3 ETL Section — Update All ConnectionStrings

The `Etl` section has:
- `AnalyticsConnectionString` — Update `Host=localhost` to DB server IP
- `DatabaseSources` array — Each source has a `ConnectionString`. Update `Host=localhost` in ALL of them.

There are 17+ database sources. Every single `ConnectionString` must point to the correct PostgreSQL server.

**DO NOT change** the `Query` field in any source. These are carefully crafted SQL queries with specific JOINs and column mappings.

#### 2.4 EmbedSecret — How to get it

If deploying to a new Metabase instance:
1. Login to Metabase → **Admin** → **Settings** → **Embedding**
2. Enable **Static embedding**
3. Copy the **Embedding secret key**
4. Replace the `EmbedSecret` value in appsettings.json for that source

Each Metabase instance has its own unique EmbedSecret.

---

### STEP 3: Build Backend API

```bash
# On your local machine or CI/CD
cd metabase-dashboards
dotnet publish -c Release -o ./publish
```

This creates a `publish/` folder with all compiled files.

---

### STEP 4: Deploy Backend API

#### 4.1 Copy to server

```bash
scp -i <SSH_KEY> -r publish/ <USER>@20.197.20.79:/path/to/project/
scp -i <SSH_KEY> appsettings.json <USER>@20.197.20.79:/path/to/project/publish/
```

**IMPORTANT**: Copy the updated `appsettings.json` (with server IPs) into the `publish/` folder on the server. It must be next to `MetabaseApi.dll`.

#### 4.2 Run on server

```bash
ssh -i <SSH_KEY> <USER>@20.197.20.79
cd /path/to/project/publish

# For staging
ASPNETCORE_ENVIRONMENT=Staging dotnet MetabaseApi.dll

# For production
ASPNETCORE_ENVIRONMENT=Production dotnet MetabaseApi.dll
```

#### 4.3 What happens on startup

1. Creates `public` schema in `sofclinic_analytics` if not exists
2. Creates `etl_sync_log` table
3. For each of the 30+ database sources:
   - Connects to source database
   - Detects columns from the SQL query
   - Creates table in `sofclinic_analytics` (or recreates if columns changed)
4. Triggers first ETL sync in background (extracts data from all sources)
5. Registers Hangfire recurring job (syncs every 30 minutes)
6. Starts listening on port 5033

---

### STEP 5: Verify Everything

```bash
# Check Metabase 1
curl -s http://20.197.20.79:16055/api/health

# Check Metabase 2
curl -s http://20.197.20.79:16054/api/health

# Check Backend API
curl -s http://20.197.20.79:5033/api/etl/status

# Trigger manual ETL sync
curl -X POST http://20.197.20.79:5033/api/etl/sync

# Check facilities API
curl -s http://20.197.20.79:5033/api/facility

# Get embed URL for a dashboard
curl "http://20.197.20.79:5033/api/metabase/dashboard-url?source=primary&dashboardId=4&tenantId=<TENANT_ID>&facilityIds=<FACILITY_ID>"
```

---

## ENVIRONMENT-SPECIFIC CONFIGURATION

| Environment | appsettings file used | How to set |
|---|---|---|
| Local development | `appsettings.json` only | `dotnet run` (default) |
| Staging | `appsettings.json` + `appsettings.Staging.json` | `ASPNETCORE_ENVIRONMENT=Staging` |
| Production | `appsettings.json` + `appsettings.Production.json` | `ASPNETCORE_ENVIRONMENT=Production` |

The environment-specific file **overrides** values from `appsettings.json`. So put server-specific values (IPs, passwords) in `appsettings.Staging.json` or `appsettings.Production.json`.

---

## COMMON ISSUES AND FIXES

| Problem | Cause | Fix |
|---|---|---|
| Metabase shows setup wizard | `metabase-data/` folder not copied | Re-copy `metabase-data/` folder to server |
| Dashboard embed shows blank | Wrong `EmbedSecret` | Get correct secret from Metabase Admin → Settings → Embedding |
| Dashboard returns 400 error | Parameter name mismatch | Check `DashboardTenantIdParam` / `DashboardFacilityIdParam` in appsettings |
| ETL tables not created | Database `sofclinic_analytics` doesn't exist | Run `CREATE DATABASE sofclinic_analytics;` |
| ETL sync fails | Wrong `ConnectionString` host | Update `Host=localhost` to actual DB server IP |
| Metabase shows old columns | Schema cache | Metabase Admin → Databases → Sync database schema now |
| Port already in use | Previous process running | `kill $(lsof -t -i:<PORT>)` then restart |
| Analytics table missing columns | Query changed but old table exists | Drop table: `DROP TABLE IF EXISTS public.<table>;` then restart |

---

## API ENDPOINTS

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/metabase/dashboard-url` | Generate JWT embed URL |
| GET | `/api/facility` | List all facilities |
| POST | `/api/etl/sync` | Trigger full ETL sync |
| POST | `/api/etl/sync/{sourceName}` | Trigger single source sync |
| GET | `/api/etl/status` | Get ETL sync status |
| GET | `/swagger` | API documentation |
| GET | `/hangfire` | ETL job scheduler dashboard |

---

## DOCKER COMMANDS

```bash
# Start both Metabase instances
docker compose up -d

# Stop both
docker compose down

# Restart both
docker compose restart

# View logs
docker compose logs -f

# View specific container logs
docker compose logs -f metabase_1

# Check running containers
docker compose ps
```

---

## LOCAL DEVELOPMENT

```bash
# Start single Metabase on port 3000 (host network mode)
docker compose -f docker-compose.local.yml up -d

# Run backend API
dotnet run
# API at http://localhost:5033
# Metabase at http://localhost:3000
```
