import { Hono } from 'hono';
import { authMiddleware, requireRole } from '../middleware/auth.middleware';
import { 
  getVehicles, 
  getVehicleById, 
  createVehicle, 
  updateVehicle, 
  deleteVehicle 
} from '../controllers/vehicle.controller';

export const vehicleRoutes = new Hono();

// Apply auth middleware to all vehicle routes
vehicleRoutes.use('/*', authMiddleware);

// GET routes (Admin read-only, Fleet Manager full, Dispatcher/Financial view)
vehicleRoutes.get('/', requireRole('ADMIN', 'FLEET_MANAGER', 'DISPATCHER', 'FINANCIAL_ANALYST'), getVehicles);
vehicleRoutes.get('/:id', requireRole('ADMIN', 'FLEET_MANAGER', 'DISPATCHER', 'FINANCIAL_ANALYST'), getVehicleById);

// POST, PUT, DELETE (Only Fleet Manager can do this)
vehicleRoutes.post('/', requireRole('FLEET_MANAGER'), createVehicle);
vehicleRoutes.put('/:id', requireRole('FLEET_MANAGER'), updateVehicle);
vehicleRoutes.delete('/:id', requireRole('FLEET_MANAGER'), deleteVehicle);
