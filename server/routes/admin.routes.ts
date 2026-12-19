import { Hono } from 'hono';
import { authMiddleware, requireRole } from '../middleware/auth.middleware';
import { 
  getAllUsers, 
  getUserById, 
  approveUser, 
  rejectUser, 
  deleteUser, 
  updateUser,
  getUserStats
} from '../controllers/admin.controller';

export const adminRoutes = new Hono();

// Apply auth middleware and admin role requirement to all admin routes
adminRoutes.use('/*', authMiddleware);
adminRoutes.use('/*', requireRole('ADMIN'));

// User stats
adminRoutes.get('/stats', getUserStats);

// User management
adminRoutes.get('/users', getAllUsers);
adminRoutes.get('/users/:id', getUserById);
adminRoutes.post('/users/:id/approve', approveUser);
adminRoutes.post('/users/:id/reject', rejectUser);
adminRoutes.put('/users/:id', updateUser);
adminRoutes.delete('/users/:id', deleteUser);