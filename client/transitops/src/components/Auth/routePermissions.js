import { ROLES } from '../../context/AuthContext';

// Role-based route helpers
export const adminRoutes = [ROLES.ADMIN];
export const fleetManagerRoutes = [ROLES.FLEET_MANAGER];
export const dispatcherRoutes = [ROLES.DISPATCHER, ROLES.FLEET_MANAGER];
export const safetyOfficerRoutes = [ROLES.SAFETY_OFFICER, ROLES.FLEET_MANAGER];
export const financialAnalystRoutes = [ROLES.FINANCIAL_ANALYST, ROLES.FLEET_MANAGER];

// Admin + Fleet Manager can access all operational pages
export const operationalRoutes = [ROLES.ADMIN, ROLES.FLEET_MANAGER];
export const operationalViewRoutes = [ROLES.ADMIN, ROLES.FLEET_MANAGER, ROLES.DISPATCHER, ROLES.SAFETY_OFFICER];

export const allAuthenticatedRoutes = [ROLES.ADMIN, ROLES.FLEET_MANAGER, ROLES.DISPATCHER, ROLES.SAFETY_OFFICER, ROLES.FINANCIAL_ANALYST];