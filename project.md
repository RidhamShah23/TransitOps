# TransitOps — Project Documentation (PPT-Ready)

> **Smart Transport Operations Platform** — a centralized fleet-management web app that
> replaces spreadsheets, logbooks, and phone calls for vehicle, driver, trip,
> maintenance, fuel, and expense operations — with business rules enforced by the
> system instead of left to memory.

*Use this document to build your PPT: every section below maps 1:1 to slides
(the “Suggested slide” tags). Speaker notes are included at the end (§18).*

---

## 0. At a Glance — the 30-second pitch *(Slide 1–2: Title + Problem)*

| | |
|---|---|
| **Project** | TransitOps — Smart Transport Operations Platform |
| **Problem** | Transport fleets run on spreadsheets & calls: double-booked vehicles, drivers dispatched on expired licences, missed maintenance, and trip costs that surface weeks late — if at all. |
| **Solution** | One role-based platform covering the full transport lifecycle — registration → driver compliance → trip dispatch → maintenance → fuel/expenses → analytics — with validation enforced server-side at every step. |
| **Users** | 5 roles: Administrator, Fleet Manager, Dispatcher, Safety Officer, Financial Analyst |
| **Stack** | React 19 + Vite + Tailwind CSS 4 · Hono + TypeScript · MongoDB (Mongoose) · JWT + bcrypt · Bun |
| **Scale of build** | 10 frontend pages · 41 API endpoints · 7 data collections · ~6,700 lines of page/component code |

**One-line pitch for the room:**
> “TransitOps turns daily fleet chaos into a single system of record — where an
> invalid booking is *blocked*, not discovered later.”

---

## 1. Problem Statement *(Slide 2–3)*

Transport operations fail in predictable, expensive ways:

1. **Double-booked assets** — the same truck promised to two trips.
2. **Compliance blind spots** — a driver’s licence expires quietly; nobody notices until dispatch.
3. **Invisible downtime** — a vehicle in the workshop still appears “available” in a sheet.
4. **Untrusted numbers** — fuel and maintenance costs are reconstructed at month-end, so pricing and ROI decisions are guesswork.
5. **No accountability** — with five kinds of users (admin, fleet, dispatch, safety, finance), a spreadsheet can’t enforce who may change what.

**Design goal:** every rule that *should* be checked by a careful human gets
checked by the system — at data-entry time, with a clear error message.

---

## 2. Solution Overview *(Slide 3–4)*

- **Single source of truth** for vehicles, drivers, trips, maintenance, fuel logs, and expenses.
- **Lifecycle-driven statuses** — dispatching a trip flips vehicle + driver to *On Trip*; completing/cancelling releases them; opening maintenance sends the vehicle *In Shop*. Statuses are computed by events, not typed by hand.
- **Server-enforced validation** — capacity, licence expiry, availability, and odometer sanity are checked in the API (`server/controllers/`), so even a modified client can’t break the rules.
- **Live analytics** — KPIs, utilization, fuel efficiency, operational cost, and vehicle ROI are aggregated from the same records, over the *complete* dataset, with CSV export.
- **Role-based access (RBAC)** on both layers: route guards + sidebar filtering in the UI, and `requireRole` middleware on every API route.

---

## 3. User Roles & Access Control *(Slide 4–5)*

Five roles (`server/models/models.ts` → `ROLES`). Self-signup can only create
Dispatcher / Safety Officer / Financial Analyst accounts — **never Admin or
Fleet Manager** — and every new account starts `PENDING` until an Admin approves it.

| Role | Owns | Can do (backend truth) | Cannot do |
|---|---|---|---|
| **ADMIN** | Governance | Read-only view of all operational data; full user management (approve / reject / edit / delete); system stats | Create/edit/delete vehicles, drivers, trips, maintenance, fuel, expenses (read-only by design) |
| **FLEET_MANAGER** | Fleet assets | Vehicle & driver CRUD; create/close maintenance; trip create + dispatch/complete/cancel; fuel & expense entry; full analytics & dashboard filters | User administration |
| **DISPATCHER** | Trips | Create trips; dispatch / complete / cancel; view vehicles & drivers (needed for assignment pickers); dashboard | Edit fleet/drivers, maintenance, fuel, analytics |
| **SAFETY_OFFICER** | Compliance | View drivers + Safety Profile (licence expiry, safety standing); view trips; dashboard | Mutations of any kind; fuel & analytics |
| **FINANCIAL_ANALYST** | Money | Fuel logs & expenses (read + create); full analytics; vehicle read; dashboard | Drivers, trips, maintenance |
| *(all roles)* | Self-service | Dashboard, Settings (own profile + password) | — |

**Access-chart for your PPT:**

```
                ┌─────────────┐
ADMIN     ──────▶│  Read-only   │  + user approvals, system stats
                │  oversight   │
FLEET_MGR ──────▶│  Vehicles · Drivers · Maintenance · Trips · Fuel · Analytics (full)
DISPATCHER ─────▶│  Trips (create/lifecycle) + vehicle/driver read-only pickers
SAFETY_OFF. ────▶│  Drivers/Safety (read) · Trips (read)
FINANCE ────────▶│  Fuel · Expenses · Analytics
```

**Page access (frontend guards mirror the backend):**
Dashboard = all roles · Fleet = Admin + Fleet Manager · Drivers = Admin/Fleet/
Safety (+ Dispatcher read for pickers) · Trips = Admin/Fleet/Dispatcher/Safety ·
Maintenance = Admin + Fleet · Fuel & Analytics = Admin/Fleet/Finance ·
Admin pages = Admin only · Settings = all authenticated.

---

## 4. Feature Tour — Module by Module *(Slides 5–10)*

### 4.1 Authentication & Admin Approval *(Slide 5)*
- Sign-up (role-restricted, password-strength meter) → account created as `PENDING`.
- Login only succeeds for `APPROVED` users; pending/rejected get a clear 403 message.
- JWT (HS256) issued on login; passwords hashed with **bcrypt (cost 10)**.
- **Security highlight:** the auth middleware re-validates the token against the
  *live* user record on every request — a deleted/unapproved user’s old token stops working immediately.
- Admin → **Overview**: total/approved/pending/rejected counts + registration pipeline bars.
- Admin → **User Management**: searchable, filterable, sortable user table; approve / reject / edit role / delete — with confirmation dialogs for destructive actions, and guards that protect the Admin account and prevent self-deletion.

### 4.2 Dashboard *(Slide 6)*
- 7 KPI cards: Total Vehicles, Active (On Trip), Available, In Maintenance,
  Active Trips, Pending Trips, Drivers On Duty — each with a supporting sub-label
  (“55% of fleet”) and, where meaningful, a progress bar.
- **Fleet Utilization strip:** `% of vehicles currently on trip` with a premium gradient progress bar.
- **Trip Status Overview** and **Vehicle Status** distribution panels with counts + percentages.
- **Server-side filters:** vehicle type · status · region combine freely; dropdown
  options are derived from real vehicle data (`Vehicle.distinct`), and the KPI
  numbers (including trip counts scoped to the filtered vehicles) reflect the
  filtered slice. Clear-filters restores the whole fleet.

### 4.3 Fleet — Vehicle Registry *(Slide 6)*
- CRUD for vehicles: registration number (unique, auto-uppercased), name/model,
  type, max load capacity (kg), odometer, acquisition cost, **region**, status.
- Stat cards (total / active / available / in-shop / retired), search, type & status filters.
- Sortable columns, “Show 10 more” incremental loading, row-click → detail drawer
  (identity, capacity & usage, financial, record timestamps).
- Actions column (Edit/Delete) visible only to Fleet Managers; buttons stop
  propagation so they never trigger the row-click drawer.

### 4.4 Drivers & Safety Profile *(Slide 7)*
- Two tabs: **Driver List** and **Safety Profile**.
- Driver fields: name, licence number (unique), category, expiry, contact,
  trips completed, safety standing (Good / Average / Poor), operational status.
- Licence compliance at a glance: expired / expiring-within-30-days badges, days-left logic.
- Safety Profile tab: stat cards for safe drivers, needs-attention, expired
  licences, total trips — each with a progress bar — plus a licence-compliance
  alert banner and a sortable compliance table; row-click opens the full driver
  drawer (identity header, segmented safety indicator, dispatch eligibility).
- Expired-licence and suspended drivers are excluded from the trip-assignment picker.

### 4.5 Trips — the operational core *(Slide 8)*
- Tabs: All / Active / Completed / Drafts; search by trip no., route, vehicle, driver.
- Create (→ `DRAFT`) with vehicle + driver pickers pre-filtered to eligible resources.
- Row-click → trip details modal showing route, vehicle, driver, cargo, distance,
  and — after completion — the completion record (final odometer, fuel consumed, revenue).
- Lifecycle actions (Dispatcher/Fleet Manager only): **Dispatch**, **Complete**
  (enter final odometer + fuel + revenue), **Cancel** — each with inline validation.

### 4.6 Maintenance *(Slide 8)*
- Records: vehicle, service type, cost, date, status `OPEN/CLOSED`.
- Opening a record flips the vehicle to **In Shop**; closing returns it to
  **Available** (unless Retired). Duplicate open records and records for retired
  vehicles are rejected by the API.
- Sortable table + “Close” action (with tooltip explaining the status flip), row-click drawer.

### 4.7 Fuel & Expenses *(Slide 9)*
- **Fuel Logs:** vehicle, date, litres, fuel cost; derived rate ₹/L; summary strip
  (total volume, total cost, average rate).
- **Other Expenses:** vehicle, optional linked trip, toll, other charges, and an
  optional linked maintenance record — **total is auto-computed** server-side
  (toll + other + linked maintenance cost).
- Both tables sortable with incremental “show more”; row-click opens a record drawer
  (refuelling details / expense breakdown).

### 4.8 Analytics & Reports *(Slide 9–10)*
Four tabs — **Overview · Vehicles · Financial · Drivers**:
- Status-distribution pie charts (vehicle / trip / driver), monthly fuel trend (last 6 months).
- “Top 10 vehicles by operational cost” bar chart; top-5 costliest ranking list with relative-cost bars.
- Fuel-efficiency (km/L) chart; ROI-by-vehicle chart (all vehicles).
- Expense-breakdown pie: Fuel · Toll · Maintenance · Misc.
- **Full-dataset tables** (sortable + show-more): per-vehicle cost/efficiency/ROI and per-driver trips/distance/revenue analytics.
- **CSV export per tab** (client-generated from the same payload):
  `fleet_overview`, `vehicle_costs`, `financial_analysis`, `driver_analysis`.

### 4.9 Settings *(Slide 10)*
- Profile tab: update name/email (real `PUT /auth/profile`, duplicate-email checked).
- Security tab: change password (verifies current password with bcrypt, ≥ 8 chars)
  with a live strength meter.
- Admins additionally see quick links to User Management & System Overview.

---

## 5. Signature Workflow — “From booking to revenue” *(Slide 10–11, also your demo script)*

1. **Fleet Manager** registers *Van-05* (capacity 500 kg, status Available) and a driver with a valid licence.
2. **Dispatcher** creates a trip: cargo 450 kg on Van-05 → system checks `450 ≤ 500` ✔, vehicle/driver Available ✔, licence valid ✔ → trip is `DRAFT`.
3. **Dispatch** → trip `DISPATCHED`; vehicle and driver flip to **On Trip** automatically.
4. **Complete** with final odometer, fuel consumed, revenue → odometer rolls forward, both resources return to **Available**, trip shows its completion record.
5. **Maintenance** opened (e.g. Oil Change) → vehicle flips to **In Shop** and leaves the dispatch pool; closing restores it.
6. **Fuel log + expenses** recorded → **Analytics** instantly reflects efficiency, operational cost, and ROI.

> Every arrow above is an API-enforced transition, not a UI decoration.

---

## 6. Business Rules — the “system-enforced” slide *(Slide 11)*

| # | Rule | Enforced where |
|---|---|---|
| BR-01 | Vehicle registration number and driver licence number are unique | `vehicle.controller.ts`, `driver.controller.ts` (+ unique indexes) |
| BR-02 | Only `AVAILABLE` vehicles/drivers can be assigned or dispatched | `createTrip`, `dispatchTrip` |
| BR-03 | Expired licence ⇒ cannot be assigned *or* dispatched (checked twice) | `createTrip`, `dispatchTrip` |
| BR-04 | Cargo weight ≤ vehicle capacity | `createTrip` |
| BR-05 | Dispatch flips vehicle + driver to `ON_TRIP` | `dispatchTrip` |
| BR-06 | Complete flips both back to `AVAILABLE` and updates odometer; final odometer ≥ current odometer | `completeTrip` |
| BR-07 | Cancelling a dispatched trip releases vehicle + driver | `cancelTrip` |
| BR-08 | No maintenance for `RETIRED` vehicles; no duplicate `OPEN` record per vehicle; open ⇒ vehicle `IN_SHOP` | `createMaintenance` |
| BR-09 | Closing maintenance restores vehicle to `AVAILABLE` unless `RETIRED` | `closeMaintenance` |
| BR-10 | Expense total is computed server-side (toll + other + linked maintenance) — clients can’t fake totals | `addExpense` |
| BR-11 | Only `APPROVED` users can log in or call protected APIs; self-signup can never grant Admin/Fleet Manager | `auth.controller.ts`, `auth.middleware.ts` |
| BR-12 | Admin is read-only on operational data; mutations are role-scoped per route | `requireRole(...)` in routes |

---

## 7. Status Lifecycles *(Slide 12 — great visual slide)*

```
TRIP:     DRAFT ──dispatch──▶ DISPATCHED ──complete──▶ COMPLETED
                                  │
                                  └──cancel──▶ CANCELLED        (DRAFT can also be cancelled)

VEHICLE:  AVAILABLE ⇄ ON_TRIP (trip dispatch/complete/cancel)
          AVAILABLE ⇄ IN_SHOP (maintenance open/close)
          AVAILABLE / IN_SHOP ──▶ RETIRED

DRIVER:   AVAILABLE ⇄ ON_TRIP (trip events) · AVAILABLE ⇄ OFF_DUTY / SUSPENDED (manual)

MAINTENANCE: OPEN ──close──▶ CLOSED
USER:     PENDING ──admin──▶ APPROVED / REJECTED
```

---

## 8. Architecture *(Slide 13)*

```mermaid
flowchart LR
    subgraph Client["React + Vite (5173)"]
        P[Pages: Dashboard · Fleet · Drivers · Trips<br/>Maintenance · Fuel · Analytics · Admin · Settings]
        UI[Shared UI kit: Modal · Drawer · Sort · ShowMore · ProgressBar]
        AC[AuthContext — JWT + role state]
        APIc[services/api.js — axios]
        P --> UI & APIc
        AC --> P
    end
    subgraph Server["Hono API · TypeScript (3000)"]
        M[authMiddleware — verify JWT<br/>+ re-check live user/approval<br/>+ requireRole RBAC]
        R[Routes — 8 files, 41 endpoints]
        C[Controllers — validation + <br/>lifecycle transitions]
        DB[(MongoDB via Mongoose — 7 collections)]
        M --> R --> C --> DB
    end
    APIc -->|REST + Bearer JWT| M
```

**Layering (backend):** `routes → middleware (auth/RBAC) → controllers → models → MongoDB`.
**Layering (frontend):** `pages → components/ui kit → services/api (axios)`, with
`AuthContext` + `ProtectedRoute` mirroring the backend guards so the sidebar only
links to pages a role may open. *Never trust the UI — both layers enforce.*

Key design decisions to mention:
- **Event-driven statuses:** vehicle/driver status is a *consequence* of trip/maintenance events, updated in the same controller flows — no manual status juggling, no stale “available” trucks.
- **Optional `region` on Vehicle** (added during refinement): region filtering uses real data (`distinct`), and older vehicles without a region simply don’t appear in region-filtered views.
- **Complete-dataset analytics:** `/analytics` aggregates *all* vehicles/drivers; chart subsets are labelled honestly (“Top 10”) while tables always cover everyone.

---

## 9. Tech Stack *(Slide 14)*

| Layer | Technology | Version / notes |
|---|---|---|
| Frontend | React + React DOM | 19.2 |
| Build/dev | Vite (`@vitejs/plugin-react`) | 8.1 |
| Styling | Tailwind CSS (`@tailwindcss/vite`) + CSS design tokens | 4.3 |
| Routing | React Router | 7.18 |
| Charts | Recharts | 3.9 |
| HTTP client | Axios (+ interceptors: Bearer token, 401 → logout event) | 1.18 |
| Icons / toasts | lucide-react · sonner | 1.24 · latest |
| State | React Context (`AuthContext`) for auth; `useState` per page | — |
| Backend runtime | Hono on `@hono/node-server`, run with **Bun/tsx** | hono 4.12 |
| Language | TypeScript (server), JavaScript/JSX (client) | — |
| Database/ODM | MongoDB via Mongoose | mongoose 9.13 |
| Auth/crypto | `jsonwebtoken` HS256 + `bcryptjs` (cost 10) | — |
| Tooling | ESLint 10 (react-hooks, react-refresh) · Bun package manager | — |

---

## 10. Data Model *(Slide 15)*

7 Mongoose collections (`server/models/models.ts`). Enums:
roles `ADMIN/FLEET_MANAGER/DISPATCHER/SAFETY_OFFICER/FINANCIAL_ANALYST` ·
approval `PENDING/APPROVED/REJECTED` ·
vehicle `AVAILABLE/ON_TRIP/IN_SHOP/RETIRED` ·
driver `AVAILABLE/ON_TRIP/OFF_DUTY/SUSPENDED` ·
trip `DRAFT/DISPATCHED/COMPLETED/CANCELLED` · maintenance `OPEN/CLOSED`.

| Collection | Key fields |
|---|---|
| **User** | `name`, `email` (unique), `password` (bcrypt hash — never returned), `role`, `approvalStatus` (default PENDING) + timestamps |
| **Vehicle** | `regNo` (unique, uppercased), `name`, `type`, `capacity` (kg), `odometer`, `acqCost`, `region?` (optional), `status` |
| **Driver** | `name`, `licenseNo` (unique), `category`, `expiry`, `contact`, `tripCompleted`, `safetyStatus` (Good/Average/Poor), `status` |
| **Trip** | `tripNo` (unique, generated `TRP-…`), `source`, `destination`, `vehicle→`, `driver→`, `cargoWeight`, `plannedDistance`, completion: `finalOdometer?`, `fuelConsumed?`, `revenue?`, `status` |
| **Maintenance** | `vehicle→`, `serviceType`, `cost`, `date`, `status OPEN/CLOSED` |
| **FuelLog** | `vehicle→`, `date`, `liters`, `fuelCost` |
| **Expense** | `vehicle→`, `trip→?`, `toll`, `other`, `maintenance→?`, `total` (server-computed), `status` |

Relationships: Trip → Vehicle + Driver · Maintenance/FuelLog/Expense → Vehicle ·
Expense → Trip/Maintenance (optional links). Lists use Mongoose `populate` so the
UI always shows names, never raw ObjectIds.

---

## 11. API Reference — 41 endpoints *(Slide 16, appendix material)*

Base: `http://localhost:3000/api` · Auth: `Authorization: Bearer <JWT>` (except signup/login).

| Area | Endpoints |
|---|---|
| **Auth** `/auth` | `POST /signup` · `POST /login` · `PUT /profile` · `POST /change-password` |
| **Vehicles** `/vehicles` | `GET /` (?status&type&region) · `GET /:id` · `POST /` · `PUT /:id` · `DELETE /:id` *(mutations: Fleet Manager)* |
| **Drivers** `/drivers` | `GET /` (?status) · `GET /:id` · `POST /` · `PUT /:id` · `DELETE /:id` *(mutations: Fleet Manager)* |
| **Trips** `/trips` | `GET /` (?status) · `GET /:id` · `POST /` · `POST /:id/dispatch` · `POST /:id/complete` · `POST /:id/cancel` *(create/lifecycle: Dispatcher, Fleet Manager)* |
| **Maintenance** `/maintenance` | `GET /` (?status) · `POST /` · `POST /:id/close` *(Fleet Manager)* |
| **Fuel & Expenses** `/expenses` | `GET /fuel` · `POST /fuel` · `GET /` · `POST /` *(Fleet Manager, Financial Analyst)* |
| **Analytics** `/analytics` | `GET /dashboard` (?type&status&region — all roles) · `GET /` (full analytics) · `GET /vehicle-status` · `GET /trip-status` (all roles) · `GET /monthly-fuel` · `GET /driver-status` · `GET /expense-breakdown` |
| **Admin** `/admin` | `GET /stats` · `GET /users` · `GET /users/:id` · `POST /users/:id/approve` · `POST /users/:id/reject` · `PUT /users/:id` · `DELETE /users/:id` *(Admin only)* |

---

## 12. Analytics Formulas *(Slide 16)*

Computed in `server/controllers/analytics.controller.ts` from the live collections:

| Metric | Formula |
|---|---|
| Fleet Utilization % | `Vehicles ON_TRIP ÷ Total vehicles × 100` (on the filtered slice when dashboard filters are set) |
| Fuel Efficiency (km/L) | `Σ(plannedDistance of COMPLETED trips) ÷ Σ(fuel litres)` per vehicle |
| Operational Cost (per vehicle) | `fuelCost + maintenanceCost + otherExpensesTotal` |
| Vehicle ROI % | `(Revenue − (Maintenance + Fuel)) ÷ Acquisition Cost × 100` (negative until revenue arrives — shown honestly) |
| Expense breakdown | Fuel (all FuelLogs) · Toll · Misc/Other · Maintenance (derived remainder of expense totals) |
| Monthly fuel trend | Sum of fuel cost & litres grouped by month, last 6 months |

Dashboard KPIs are **filtered server-side** (`?type&status&region=`): vehicle KPIs
respect the slice, trip counts are scoped to the slice’s vehicles (Drivers On Duty
stays fleet-wide since drivers carry no region/type), and the status breakdown
always sums consistently inside the scope.

---

## 13. UI/UX Design System *(Slide 17)*

Not a redesign-for-its-own-sake — a shared component kit in `components/ui/`
so every module behaves identically:

- **`useTableSort` + `SortableTh`** — click header: ascending → descending → default;
  numbers numeric, dates chronological, strings natural (“Van-2” < “Van-10”),
  empty values always last; screen-reader `aria-sort`.
- **`useVisibleCount` + `ShowMoreButton`** — “Show 10 more” incremental expansion
  over the filtered+sorted array (no duplicates, resets on filter/search/sort,
  hides with “All records loaded” at the end). Replaces the old broken “More 10 Rows”.
- **`Modal` / `DetailDrawer`** — Escape + backdrop close, body scroll lock, initial
  focus; row-click opens a sectioned detail drawer/modal on every table.
- **Action buttons** stop propagation (never trigger row-click) and live in a
  right-aligned Actions column (`.table-header-right` — fixed so header and
  buttons share the same right edge).
- **`ProgressBar`** (latest polish) — subtle `color-mix` gradient fills in the
  existing semantic colours, inset neutral track, uniform 8px height, 700 ms
  animation — all disabled under `prefers-reduced-motion` — used by Fleet
  Utilization, Trip/Vehicle Status, all StatCards, safety stats, admin pipeline,
  cost rankings, and both password-strength meters.
- **`StatCard`** (tone-icon, value, supporting sub-label, optional progress),
  **`StatusBadge`** (every status, humanised), **`EmptyState`**, **`LoadingSpinner`**,
  **`format.js`** (INR currency, dates, licence state, initials).
- **Responsive shell** — off-canvas sidebar with hamburger on mobile, tables scroll
  horizontally inside their cards; desktop layout unchanged.
- **Design tokens** (`index.css`): brand emerald `#16a34a/#15803d`, zinc surfaces,
  Inter + JetBrains Mono tabular numerals, Sonner toasts, Lucide icons throughout.
- **Action visibility follows permission:** e.g. Admin sees no Edit/Delete buttons
  anywhere (the backend would reject them) — the UI never offers what the API forbids.

---

## 14. Engineering Highlights — hard bugs we found & fixed *(Slide 17–18, great Q&A material)*

| # | Problem | Root cause → Fix |
|---|---|---|
| 1 | **Region filter did nothing** (hardcoded mock list) | Added real `region` field to Vehicle; filters now go to the API (`?region=`) and dropdown options come from `Vehicle.distinct('region')`; bogus regions correctly return zeroed KPIs. |
| 2 | **“More 10 Rows” broken** | Implemented `useVisibleCount`: content-signature reset (length + first/last ids) so inline arrays from parents don’t fight the show-more state; sort hook simplified to avoid ref-in-render lint issues. |
| 3 | **Analytics silently truncated** (charts sliced at 5, no driver view) | Backend already returned everything — charts are now honestly “Top 10”, tables cover **all** vehicles/drivers (sortable + show-more), added `driverDetails` aggregation and the missing maintenance slice in the expense breakdown. |
| 4 | **Role 403 mismatches** | Fleet Manager got 403 on Trips GET; Dispatcher couldn’t load drivers for the trip picker; Financial Analyst was blocked from Fuel/Analytics. Aligned route `requireRole` lists + frontend guards (`financialRoutes`) with the intended permissions. |
| 5 | **Admin saw buttons the API rejects** | `canManage` gating per page (Fleet Mgr for fleet/drivers/maintenance; Dispatcher/Fleet Mgr for trips; Fleet Mgr/Finance for fuel) — Admin is read-only in UI *and* API. |
| 6 | **Settings faked success** | Was calling an Admin-only endpoint + pretending the password changed. Added real self-service `PUT /auth/profile` and `POST /auth/change-password` (current-password verified); removed the phone field that had no backing data. |
| 7 | **Trip details hid the completion record** | Details modal now shows final odometer / fuel / revenue; expired-licence drivers filtered out of the picker (backend still rejects them). Also fixed a hooks-order violation (`useState` after early return). |
| 8 | **Add-Expense died for Financial Analysts** | Optional trip list fetch is now `Promise.allSettled` so a forbidden/failed optional fetch can’t break the form. |
| 9 | **Actions header misaligned** | `.table-header` overrode `text-right`; switched all Actions headers to `.table-header-right` and verified header/button share the exact right edge in headless Chromium. |
| 10 | **Cyclic CSS tokens** silently broke text colours app-wide | Re-pointed `--text-*` aliases to concrete values. |

---

## 15. Security Summary *(Slide 18)*

- Passwords: **bcrypt**, cost 10; hashes never leave the server (`select('-password')`).
- Sessions: **JWT HS256** (`{userId, role}`), verified on every protected route.
- **Live-record check:** middleware loads the user from MongoDB per request and
  requires `approvalStatus === 'APPROVED'` — revoked accounts die immediately.
- **Privilege-escalation guards:** self-signup role is allow-listed server-side
  (client-supplied `ADMIN`/`FLEET_MANAGER` is ignored); Admin account cannot be
  modified/deleted via the API; users cannot delete themselves.
- **Defense in depth:** frontend route guards + sidebar permissions are cosmetic —
  every API route re-checks `requireRole`. CORS locked to the dev origins.
- *Known trade-off (honest limitation):* token is kept in `localStorage`
  (standard for this stack level). Production hardening → httpOnly cookies.

---

## 16. Demo Data & Login Credentials *(Slide 19 — for your live demo)*

Seeded with `bun run seed` (demo database **clears** existing collections):

| Email | Password | Role |
|---|---|---|
| `dhruvi@gmail.com` | `12348765` | **ADMIN** |
| `admin@transitops.com` | `password123` | Fleet Manager |
| `dispatcher@transitops.com` | `password123` | Dispatcher |
| `safety@transitops.com` | `password123` | Safety Officer |
| `finance@transitops.com` | `password123` | Financial Analyst |

Seed dataset: **10 vehicles** (Truck/Van/Mini/Bus across West/Central/North/South
regions), **8 drivers**, **10 trips**, **6 maintenance records**, **10 fuel logs**,
**5 expenses** — enough to exercise every status, filter, chart, and lifecycle.

**Suggested 3-minute demo path:** login as Fleet Manager → Dashboard (filter by
Region = West, watch KPIs change) → Trips → create + dispatch a trip (status flips
visible) → Maintenance → open a record (vehicle → In Shop) → Analytics → Vehicles
tab (Top-10 cost chart + full table, Export CSV) → logout → login as Admin →
approve a pending user. *(Bonus: sign up a new account to show the PENDING → approve flow.)*

---

## 17. Setup & Run *(Appendix)*

**Prerequisites:** Bun + a MongoDB instance (local or Atlas).

```bash
# 1) Backend  (server/.env needs MONGO_URL and JWT_SECRET)
cd server && bun install
bun run seed        # optional demo data — WARNING: clears all collections
bun run dev         # tsx watch index.ts  →  http://localhost:3000

# 2) Frontend
cd client/transitops && bun install
bun run dev         # Vite → http://localhost:5173   (VITE_API_URL defaults to http://localhost:3000/api)

# 3) One-command dev (root):  bun run dev   # concurrently: server + client
# 4) Production client build: cd client/transitops && bun run build
```

| Env var | Where | Purpose |
|---|---|---|
| `MONGO_URL` | `server/.env` | MongoDB connection string (required; server exits without it) |
| `JWT_SECRET` | `server/.env` | Token signing secret (dev fallback exists — set a real one in production) |
| `VITE_API_URL` | `client/transitops/.env` | API base URL (optional, has a localhost default) |

**Project layout:**
```
client/transitops/src/   pages/ (10) · components/ui kit · components/{fleet,dashboard,layout,Auth}
                         context/AuthContext.jsx · services/api.js · utils/format.js · layouts/MainLayout.jsx
server/                  index.ts (Hono app) · routes/ (8) · controllers/ (8) · models/models.ts
                         middleware/auth.middleware.ts · config/db.ts · seed.ts
```

---

## 18. Verification, Limitations & Future Scope *(Slides 19–20)*

**Verified during development**
- `bun run build` passes; server TypeScript error count unchanged vs. baseline
  (49 pre-existing, **none in touched files**); ESLint improved vs. the original
  baseline (remaining findings are pre-existing patterns in untouched code).
- Live API smoke tests: login, dashboard KPIs unfiltered / `region=West` /
  `region=Bogus` (→ zeros), vehicle type filter, full analytics payload,
  previously-403 role reads now 200, wrong-current-password 400, profile update 200.
- Headless-Chromium passes over every affected screen: computed 8px progress
  heights, gradients, 700 ms transitions, `prefers-reduced-motion` disables
  animation, mobile dashboard has no horizontal overflow, Actions header/button
  right edges align exactly.

**Honest limitations**
- No automated test suite yet (verification was build + lint + live/headless smoke tests).
- Client-side “show 10 more” suits current dataset sizes; very large fleets should move to server pagination.
- Trip number generation (`TRP-` + timestamp slice) is simple and collision-resistant enough for this scale, not a distributed allocator.
- Token in `localStorage` (see §15).

**Future scope (not implemented — say so if asked)**
GPS/live vehicle tracking · maintenance scheduling reminders & licence-expiry
alerts/notifications · server-side pagination & sorting · email-based password
reset · audit log of status changes · multi-depot/branch scoping · export to
PDF/Excel · PWA/offline for drivers in the field.

---

## 19. Slide-by-Slide PPT Outline *(copy this structure)*

| # | Slide | Content (from this doc) | Visual idea |
|---|---|---|---|
| 1 | Title | TransitOps — Smart Transport Operations Platform + team names | Logo + tagline |
| 2 | Problem | §1 pain points | Spreadsheet vs reality photo/icons |
| 3 | Solution | §2 pitch + lifecycle idea | Booking→Revenue strip (§5) |
| 4 | Users & Roles | §3 matrix + access chart | 5 role cards |
| 5 | Auth & Admin | §4.1 approval flow, live-token check | Pipeline bars screenshot |
| 6 | Dashboard + Fleet | §4.2–4.3 KPIs, region filter, utilization bar | Dashboard screenshot |
| 7 | Drivers & Safety | §4.4 licence compliance | Safety Profile screenshot |
| 8 | Trips & Maintenance | §4.5–4.6 lifecycles | Lifecycle diagram (§7) |
| 9 | Fuel, Expenses & Analytics | §4.7–4.8 formulas + CSV | Analytics charts screenshot |
| 10 | Settings | §4.9 self-service profile/security | — |
| 11 | Business Rules | §6 table (pick top 6) | Shield/checklist graphic |
| 12 | Status Lifecycles | §7 diagram | Mermaid/state diagram |
| 13 | Architecture | §8 diagram + layering decisions | Architecture flowchart |
| 14 | Tech Stack | §9 table | Stack badges |
| 15 | Data Model | §10 collections + enums | ER-style boxes |
| 16 | Analytics Formulas | §12 table | Formula cards + chart |
| 17 | UX Highlights | §13 kit + §14 before/after fixes | Sorting/show-more/progress-bar close-ups |
| 18 | Security | §15 bullets | Lock/RBAC graphic |
| 19 | Live Demo | §16 demo path + credentials | Screen-share |
| 20 | Challenges, Limitations, Future | §14 + §18 | Roadmap arrow |
| 21 | Thank You / Q&A | Recap of the one-line pitch | — |

**Speaker notes (30-second closers per section)**
- *Problem:* “Sheets don’t enforce anything — TransitOps makes the rules automatic.”
- *Roles:* “Five hats, one login — and the API, not just the UI, enforces who can do what.”
- *Workflow:* “Watch a booking become revenue: every status flip is the system’s doing.”
- *Analytics:* “Every number traces back to a trip, a litre, or a rupee you entered — full dataset, exportable to CSV.”
- *Hard bugs:* “Our proudest fixes: a region filter that actually uses regions, analytics that stops hiding vehicles, and role permissions that match on both sides of the wire.”
- *Close:* “TransitOps — book valid, dispatch safe, measure everything. Thank you!”

---

*Sources: `server/models/models.ts`, `server/routes/*`, `server/controllers/*`,
`client/transitops/src/{pages,components,context,services}`, `server/seed.ts`,
package.json files. Generated for presentation use — pair with live screenshots
of Dashboard, Trips, and Analytics for maximum impact.*
