import { User } from '../models/models';
import bcrypt from 'bcryptjs';

// GET ALL USERS (Admin only)
export const getAllUsers = async (c: any) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    return c.json(users);
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
};

// GET USER BY ID (Admin only)
export const getUserById = async (c: any) => {
  try {
    const user = await User.findById(c.req.param('id')).select('-password');
    if (!user) return c.json({ error: 'User not found' }, 404);
    return c.json(user);
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
};

// APPROVE USER (Admin only)
export const approveUser = async (c: any) => {
  try {
    const user = await User.findById(c.req.param('id'));
    if (!user) return c.json({ error: 'User not found' }, 404);
    
    if (user.role === 'ADMIN') {
      return c.json({ error: 'Cannot modify admin account' }, 400);
    }
    
    user.approvalStatus = 'APPROVED';
    await user.save();
    
    return c.json({ message: 'User approved successfully', user: { id: user._id, name: user.name, email: user.email, role: user.role, approvalStatus: user.approvalStatus } });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
};

// REJECT USER (Admin only)
export const rejectUser = async (c: any) => {
  try {
    const user = await User.findById(c.req.param('id'));
    if (!user) return c.json({ error: 'User not found' }, 404);
    
    if (user.role === 'ADMIN') {
      return c.json({ error: 'Cannot modify admin account' }, 400);
    }
    
    user.approvalStatus = 'REJECTED';
    await user.save();
    
    return c.json({ message: 'User rejected successfully', user: { id: user._id, name: user.name, email: user.email, role: user.role, approvalStatus: user.approvalStatus } });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
};

// DELETE USER (Admin only)
export const deleteUser = async (c: any) => {
  try {
    const currentUserId = c.get('user')?.userId;
    const targetUserId = c.req.param('id');
    
    if (currentUserId === targetUserId) {
      return c.json({ error: 'Cannot delete your own account' }, 400);
    }
    
    const user = await User.findById(targetUserId);
    if (!user) return c.json({ error: 'User not found' }, 404);
    
    if (user.role === 'ADMIN') {
      return c.json({ error: 'Cannot delete admin account' }, 400);
    }
    
    await User.findByIdAndDelete(targetUserId);
    return c.json({ message: 'User deleted successfully' });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
};

// UPDATE USER (Admin only - can edit name, email, role, contact)
export const updateUser = async (c: any) => {
  try {
    const targetUserId = c.req.param('id');
    const body = await c.req.json();
    
    const user = await User.findById(targetUserId);
    if (!user) return c.json({ error: 'User not found' }, 404);
    
    if (user.role === 'ADMIN') {
      return c.json({ error: 'Cannot modify admin account' }, 400);
    }
    
    // Prevent email collision
    if (body.email && body.email !== user.email) {
      const existing = await User.findOne({ email: body.email.toLowerCase() });
      if (existing) return c.json({ error: 'Email already in use' }, 400);
      user.email = body.email.toLowerCase();
    }
    
    if (body.name) user.name = body.name.trim();
    if (body.role && ['FLEET_MANAGER', 'DISPATCHER', 'SAFETY_OFFICER', 'FINANCIAL_ANALYST'].includes(body.role)) {
      user.role = body.role;
    }
    
    await user.save();
    
    return c.json({ 
      message: 'User updated successfully', 
      user: { id: user._id, name: user.name, email: user.email, role: user.role, approvalStatus: user.approvalStatus } 
    });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
};

// GET USER STATS (Admin only)
export const getUserStats = async (c: any) => {
  try {
    const [total, approved, pending, rejected] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ approvalStatus: 'APPROVED' }),
      User.countDocuments({ approvalStatus: 'PENDING' }),
      User.countDocuments({ approvalStatus: 'REJECTED' }),
    ]);
    
    return c.json({ total, approved, pending, rejected });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
};