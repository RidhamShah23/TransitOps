import { ROLES, APPROVAL_STATUS, User } from '../models/models';
import { sign } from 'hono/jwt';
import bcrypt from 'bcryptjs';

// Self-service signup must never grant elevated roles.
// New accounts default to DISPATCHER unless explicitly given a safe role.
// ADMIN role is never allowed via self-signup.
const SELF_SIGNUP_ROLES = ['DISPATCHER', 'SAFETY_OFFICER', 'FINANCIAL_ANALYST'];
const ADMIN_EMAIL = 'dhruvi@gmail.com';

export const signup = async (c: any) => {
  try {
    const body = await c.req.json().catch(() => null);
    if (!body) return c.json({ error: 'Invalid request body' }, 400);

    const { name, email, password, role } = body;

    if (!name || typeof name !== 'string' || !name.trim()) {
      return c.json({ error: 'Name is required' }, 400);
    }
    if (!email || typeof email !== 'string' || !email.trim()) {
      return c.json({ error: 'Email is required' }, 400);
    }
    if (!password || typeof password !== 'string' || password.length < 8) {
      return c.json({ error: 'Password must be at least 8 characters' }, 400);
    }

    // Normalize email to lowercase so signup/login always match.
    const normalizedEmail = email.trim().toLowerCase();

    // Never trust a client-supplied role. Self-signup can only pick safe roles;
    // ADMIN and FLEET_MANAGER are not allowed here.
    let safeRole = SELF_SIGNUP_ROLES[0]; // DISPATCHER
    if (role && SELF_SIGNUP_ROLES.includes(role)) {
      safeRole = role;
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) return c.json({ error: 'User already exists' }, 400);

    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Determine approval status: static admin gets APPROVED, others PENDING
    const isStaticAdmin = normalizedEmail === ADMIN_EMAIL;
    const approvalStatus = isStaticAdmin ? 'APPROVED' : 'PENDING';
    const finalRole = isStaticAdmin ? 'ADMIN' : safeRole;

    const user = new User({ 
      name: name.trim(), 
      email: normalizedEmail, 
      password: hashedPassword, 
      role: finalRole,
      approvalStatus
    });
    await user.save();

    const response: any = { 
      message: 'User created successfully', 
      user: { id: user._id, name: name.trim(), email: normalizedEmail, role: finalRole, approvalStatus } 
    };

    if (!isStaticAdmin) {
      response.message = 'Account created successfully. Your account is pending admin approval. You will be able to log in once approved.';
    }

    return c.json(response, 201);
  } catch (error: any) {
    return c.json({ error: 'Something went wrong during signup' }, 500);
  }
};

export const login = async (c: any) => {
  try {
    const { email, password } = await c.req.json().catch(() => ({}));
    if (!email || !password) return c.json({ error: 'Invalid credentials' }, 401);

    const user = await User.findOne({ email: String(email).trim().toLowerCase() });
    
    if (!user) return c.json({ error: 'Invalid credentials' }, 401);

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return c.json({ error: 'Invalid credentials' }, 401);

    // Check approval status - only APPROVED users can log in (static admin is always APPROVED)
    if (user.approvalStatus !== 'APPROVED') {
      if (user.approvalStatus === 'PENDING') {
        return c.json({ error: 'Your account is pending admin approval. Please wait for approval before logging in.' }, 403);
      }
      if (user.approvalStatus === 'REJECTED') {
        return c.json({ error: 'Your account has been rejected. Please contact support.' }, 403);
      }
      return c.json({ error: 'Account not approved. Please contact admin.' }, 403);
    }

    const token = await sign(
      { userId: user._id, role: user.role }, 
      process.env.JWT_SECRET || 'transitops_super_secret',
      'HS256'
    );

    return c.json({ 
      token, 
      user: { id: user._id, name: user.name, email: user.email, role: user.role, approvalStatus: user.approvalStatus } 
    });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
};
