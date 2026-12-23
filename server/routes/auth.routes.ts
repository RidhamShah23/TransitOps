import { Hono } from 'hono';
import { signup, login, updateProfile, changePassword } from '../controllers/auth.controller';
import { authMiddleware } from '../middleware/auth.middleware';

export const authRoutes = new Hono();

authRoutes.post('/signup', signup);
authRoutes.post('/login', login);

// Self-service account endpoints (Settings) — authenticated + approved only,
// enforced by authMiddleware which validates against the live user record.
authRoutes.put('/profile', authMiddleware, updateProfile);
authRoutes.post('/change-password', authMiddleware, changePassword);
