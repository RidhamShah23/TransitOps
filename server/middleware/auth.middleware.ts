import { verify } from 'hono/jwt';
import type { Context, Next } from 'hono';
import { User } from '../models/models';

// Authenticate User (Check JWT)
export const authMiddleware = async (c: Context, next: Next) => {
  // Skip auth for CORS preflight requests - cors() middleware handles them
  if (c.req.method === 'OPTIONS') {
    return await next();
  }

  try {
    const authHeader = c.req.header('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return c.json({ error: 'No token provided' }, 401);
    }

    const token = authHeader.split(' ')[1];
    const decoded = await verify(token, process.env.JWT_SECRET || 'transitops_super_secret', 'HS256');

    // Always validate against the live user record so removed/suspended users
    // can't keep using stale tokens, and so the role/approval always matches the DB.
    const user = await User.findById(decoded.userId).select('name email role approvalStatus');
    if (!user) {
      return c.json({ error: 'User no longer exists' }, 401);
    }

    // Check approval status - only APPROVED users can access protected routes
    if (user.approvalStatus !== 'APPROVED') {
      return c.json({ error: 'Account not approved. Please contact admin.' }, 403);
    }

    // Set user info in context for next middlewares/routes
    c.set('user', { userId: user._id.toString(), name: user.name, email: user.email, role: user.role, approvalStatus: user.approvalStatus });
    await next();
  } catch (error) {
    return c.json({ error: 'Invalid or expired token' }, 401);
  }
};

// Role Based Access Control (RBAC)
export const requireRole = (...allowedRoles: string[]) => {
  return async (c: Context, next: Next) => {
    const user = c.get('user');
    if (!user || !allowedRoles.includes(user.role)) {
      return c.json({ error: 'Access denied. Insufficient permissions.' }, 403);
    }
    await next();
  };
};

// Read-only access for ADMIN - allows GET but blocks mutations
export const adminReadOnly = async (c: Context, next: Next) => {
  const user = c.get('user');
  if (!user || user.role !== 'ADMIN') {
    return await next(); // Not admin, let other RBAC handle it
  }
  
  // Admin can only do GET requests on operational routes
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(c.req.method)) {
    return c.json({ error: 'Admin has read-only access to operational data. Cannot create, update, or delete.' }, 403);
  }
  await next();
};
