import { Hono } from 'hono';
import { authMiddleware, requireRole } from '../middleware/auth.middleware';
import { getMaintenanceLogs, createMaintenance, closeMaintenance } from '../controllers/maintenance.controller';

export const maintenanceRoutes = new Hono();

// Apply auth middleware
maintenanceRoutes.use('/*', authMiddleware);

// GET & POST Routes (Admin read-only, Fleet Manager full)
maintenanceRoutes.get('/', requireRole('ADMIN', 'FLEET_MANAGER'), getMaintenanceLogs);
maintenanceRoutes.post('/', requireRole('FLEET_MANAGER'), createMaintenance);

// Close Maintenance Route (Only Fleet Manager)
maintenanceRoutes.post('/:id/close', requireRole('FLEET_MANAGER'), closeMaintenance);
