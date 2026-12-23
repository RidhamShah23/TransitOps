import { Hono } from 'hono';
import { authMiddleware, requireRole } from '../middleware/auth.middleware';
import { 
  getDashboardKPIs, 
  getAnalytics,
  getVehicleStatusDistribution,
  getTripStatusDistribution,
  getMonthlyFuelTrend,
  getDriverStatusDistribution,
  getExpenseBreakdown
} from '../controllers/analytics.controller';

export const analyticsRoutes = new Hono();

// Apply auth middleware
analyticsRoutes.use('/*', authMiddleware);

// Dashboard KPIs (All roles can view dashboard, including Admin)
analyticsRoutes.get('/dashboard', requireRole('ADMIN', 'FLEET_MANAGER', 'DISPATCHER', 'SAFETY_OFFICER', 'FINANCIAL_ANALYST'), getDashboardKPIs);

// Financial Analytics (Admin read-only, Fleet Manager & Financial Analyst)
analyticsRoutes.get('/', requireRole('ADMIN', 'FLEET_MANAGER', 'FINANCIAL_ANALYST'), getAnalytics);

// Distribution & Trend Endpoints (Admin read-only)
analyticsRoutes.get('/vehicle-status', requireRole('ADMIN', 'FLEET_MANAGER', 'FINANCIAL_ANALYST'), getVehicleStatusDistribution);
// Trip distribution feeds the Dashboard, which every authenticated role can open.
analyticsRoutes.get('/trip-status', requireRole('ADMIN', 'FLEET_MANAGER', 'FINANCIAL_ANALYST', 'DISPATCHER', 'SAFETY_OFFICER'), getTripStatusDistribution);
analyticsRoutes.get('/monthly-fuel', requireRole('ADMIN', 'FLEET_MANAGER', 'FINANCIAL_ANALYST'), getMonthlyFuelTrend);
analyticsRoutes.get('/driver-status', requireRole('ADMIN', 'FLEET_MANAGER', 'FINANCIAL_ANALYST'), getDriverStatusDistribution);
analyticsRoutes.get('/expense-breakdown', requireRole('ADMIN', 'FLEET_MANAGER', 'FINANCIAL_ANALYST'), getExpenseBreakdown);
