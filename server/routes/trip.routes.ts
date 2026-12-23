import { Hono } from 'hono';
import { authMiddleware, requireRole } from '../middleware/auth.middleware';
import { 
  getTrips, 
  getTripById, 
  createTrip, 
  dispatchTrip, 
  completeTrip, 
  cancelTrip 
} from '../controllers/trip.controller';

export const tripRoutes = new Hono();

// Apply auth middleware to all trip routes
tripRoutes.use('/*', authMiddleware);

// GET routes (Admin read-only; Dispatcher, Safety Officer & Fleet Manager can view —
// the Trips page route guard already admits Fleet Managers, who were 403ing here)
tripRoutes.get('/', requireRole('ADMIN', 'DISPATCHER', 'SAFETY_OFFICER', 'FLEET_MANAGER'), getTrips);
tripRoutes.get('/:id', requireRole('ADMIN', 'DISPATCHER', 'SAFETY_OFFICER', 'FLEET_MANAGER'), getTripById);

// POST & Status Change Routes (Dispatcher & Fleet Manager can do this)
tripRoutes.post('/', requireRole('DISPATCHER', 'FLEET_MANAGER'), createTrip);
tripRoutes.post('/:id/dispatch', requireRole('DISPATCHER', 'FLEET_MANAGER'), dispatchTrip);
tripRoutes.post('/:id/complete', requireRole('DISPATCHER', 'FLEET_MANAGER'), completeTrip);
tripRoutes.post('/:id/cancel', requireRole('DISPATCHER', 'FLEET_MANAGER'), cancelTrip);
