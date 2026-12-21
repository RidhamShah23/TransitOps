# TransitOps UI/UX Overhaul — Phase 0 Audit Summary

**Branch:** `ui-overhaul` (current)
**Commits:** 3 existing (Phase 2, Phase 3 backend, initial Polish)

## Confirmed Bugs (from Section 4 of the prompt)

### Filters / data

1. **Dashboard Region filter does nothing.** Vehicle model has region field (good, already in models.ts seed.ts has regions). But frontend `dashboard.jsx` hardcodes REGIONS and filter doesn't actually filter KPIs. The analyticsAPI in services/api.js doesn't forward type/status/region params to `GET /analytics/dashboard`.

2. **Fleet Type filter ignored by backend.** `vehicle.controller.ts → getVehicles` reads `status` only. Needs to also honour `type` and `region` case-insensitive exact match.

3. **Dashboard filters affect only 4 of 7 KPIs.** Active Trips, Pending, Drivers On Duty, Trip Status Overview ignore filters. Need to pass params to `GET /analytics/dashboard` and `GET /analytics/trip-status`, filter trips by `vehicle: { $in: matchingVehicleIds }`.

4. **Dashboard shows `1` when 0 vehicles.** `totalVehicles = filteredVehicles.length || 1` reuse. Need safe divisor.

5. **"Show 10 more" / pagination:** No working expander in current code. Lists render every row. Need proper pagination inside DataTable.

6. **Analytics doesn't cover every vehicle/driver.** Analytics.jsx truncates with `.slice(0,8)`, `.slice(0,5)`, `.slice(0,6)`. No per-driver analytics (only status pie chart).

7. **Analytics charts use `stroke="var(--card)"`** for grid, invisible on white card. Axis ticks use legacy `var(--text)`. Need proper tokens.

8. **Possible double-count in operational cost.** Expense aggregation + Maintenance aggregation + Expense.total can double-count maintenance costs referenced by an Expense. The controller has defensive dedupe logic already but needs validation.

### Admin / RBAC

9. **Admin "Edit user" never works.** `UserManagement.jsx` compares `editingUser?.id === user._id` — mongoose doc has `_id`, not `id`. Need Edit modal calling `adminAPI.updateUser`.

10. **Rejected users can't be re-approved / approved users can't be revoked.** Only Pending → Approve/Reject shows. Need: Pending → Approve/Reject, Rejected → Approve, Approved → Revoke (set to Rejected) with confirm dialog.

11. **Sidebar permission bugs.** 
    - Dashboard link requires `dashboard` permission (only ADMIN has) → no role sees Dashboard link
    - FLEET_MANAGER has `users` permission but route is admin-only
    - Settings needs `settings` permission, missing for Dispatcher/SafetyOfficer/FinancialAnalyst

12. **Route/role mismatches.**
    - `/fuel` and `/analytics` use `operationalRoutes` (Admin+Fleet Manager) but pages allow Financial Analysts. They can never open them.
    - `/drivers` allows Dispatcher but `Drivers.jsx canView` excludes them.
    - Admin must pass every role check on API, not only UI. ROLE_DESCRIPTIONS for Admin says "read-only"; should say "Full system access".

13. **Admin/Overview.jsx uses `<a href>`** for internal links (full page reload). Need `<Link>`. "System Status" card shows fake "Operational / Active / v1.0.0".

14. **Dead/broken files.** `components/dashboard/RecentTrips.jsx` imports `../../data/dashboardData` (doesn't exist). `components/dashboard/DashboardFilters.jsx` is static unused mock.

15. **Table.jsx default StatusBadge branch** compares `column.accessor === 'status'`; will be removed with new DataTable.

### Additional findings

- **AuthContext.jsx** has circular `useEffect` deps and `logout` not wrapped in `useCallback`. ROLE_PERMISSIONS vs Sidebar permissions mismatch.
- **API method gaps:** `analyticsAPI.getDriverAnalytics` exists in services/api.js but may not be wired in all pages. `adminAPI.getStats()` exists.
- **StatusBadge duplicated maps:** 6+ separate color maps exist instead of one config.
- **Vehicle model already has `region` field** with enum and default 'West' — good, but seed.ts already sets regions.

## Work State

**Completed:**
- Phase 1 CSS tokens rewritten (index.css — single :root, no self-referencing vars, semantic tokens, radius/shadow scale, focus-visible ring, reduced-motion MQ)
- Phase 2 shared UI components created: DataTable, StatCard, ProgressBar, StatusBadge, Modal, Drawer, ConfirmDialog, Field, TextInput, NumberInput, Select, DateInput, FormSection, FormActions, PageHeader, Tabs, SearchInput, FilterSelect, FilterBar, Avatar, EmptyState, Skeleton
- Old files deleted: StatusBadge.jsx, Table.jsx, StatCard.jsx (dashboard), VehicleStatus.jsx, RecentTrips.jsx, DashboardFilters.jsx, VehicleTable.jsx, FleetFilters.jsx
- Phase 3 backend: region field added, vehicle controller honours type/region, analytics endpoints (dashboard kpis, trip status distribution, vehicle status distribution, driver analytics, cost dedupe), admin routes updated, ADMIN added to GET role lists
- Phase 3 frontend: AuthContext ROLE_PERMISSIONS/DESCRIPTIONS updated, routePermissions.js rewritten, /fuel & /analytics use financialOperationalRoutes, Drivers canView includes isDispatcher
- Partial page rewrites: Drivers (Drivers.jsx, DriverList, DriverProfileDrawer, SafetyProfile, AddDriverModal), Fleet (Fleet.jsx, VehicleDrawer, AddVehicleModal), Dashboard (filters wired, StatCards, donut), Trips (Trips.jsx, TripTable, AddTripModal, TripDetailsModal), FuelExpenses (page + FuelLogTable + ExpensesTable + modals), Analytics (partial), Admin (partial)

**Active:**
- Mid-rewrite of remaining pages: Maintenance, Analytics full rebuild, Admin Overview/UserManagement, Navbar, Sidebar, MainLayout, Auth pages

**Blocked:**
- None strictly blocked, but need to commit current state and continue

## Next Move

1. Commit Phase 1 (index.css + old component deletions) and Phase 2 components as clean commits
2. Finish Maintenance page rewrite
3. Rewrite Fuel & Expenses pages  
4. Full Analytics rebuild
5. Admin area (Overview + UserManagement)
6. Layout: Navbar, Sidebar, MainLayout
7. Auth pages
8. Verify/build/lint
