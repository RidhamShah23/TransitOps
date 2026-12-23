import { Hono } from 'hono';
import { authMiddleware, requireRole } from '../middleware/auth.middleware';
import { 
  getDrivers, 
  getDriverById, 
  createDriver, 
  updateDriver, 
  deleteDriver 
} from '../controllers/driver.controller';

export const driverRoutes = new Hono();

// Apply auth middleware to all driver routes
driverRoutes.use('/*', authMiddleware);

// GET routes (Admin read-only; Fleet Manager, Safety Officer & Dispatcher can view —
// Dispatchers need the read-only driver list for the trip assignment picker.
// Mutations below remain FLEET_MANAGER-only.)
driverRoutes.get('/', requireRole('ADMIN', 'FLEET_MANAGER', 'SAFETY_OFFICER', 'DISPATCHER'), getDrivers);
driverRoutes.get('/:id', requireRole('ADMIN', 'FLEET_MANAGER', 'SAFETY_OFFICER', 'DISPATCHER'), getDriverById);

// POST, PUT, DELETE (Only Fleet Manager can do this)
driverRoutes.post('/', requireRole('FLEET_MANAGER'), createDriver);
driverRoutes.put('/:id', requireRole('FLEET_MANAGER'), updateDriver);
driverRoutes.delete('/:id', requireRole('FLEET_MANAGER'), deleteDriver);
