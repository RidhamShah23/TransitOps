import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import { authAPI } from '../services/api';
import { ROLES, ROLE_PERMISSIONS } from '../constants/roles';
import { AuthContext } from './AuthContext';

const readStoredSession = () => {
  try {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    if (token && user) {
      return { token, user: JSON.parse(user) };
    }
  } catch {
    // Invalid stored data, ignore
  }
  return null;
};

export const AuthProvider = ({ children }) => {
  const [initial] = useState(readStoredSession);
  const [user, setUser] = useState(initial ? initial.user : null);
  const [token, setToken] = useState(initial ? initial.token : null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  }, []);

  // Listen for auth:unauthorized events from axios interceptor
  useEffect(() => {
    const handleUnauthorized = () => {
      toast.error('Session expired. Please login again.');
      logout();
    };
    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, [logout]);

  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const response = await authAPI.login({ email, password });
      const { token, user } = response.data;
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      setToken(token);
      setUser(user);
      return { success: true, user };
    } catch (err) {
      const message = err.response?.data?.error || 'Login failed. Please try again.';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  };

  const signup = async (name, email, password, role) => {
    setLoading(true);
    setError(null);
    try {
      const response = await authAPI.signup({ name, email, password, role });
      const { user } = response.data;
      // Don't auto-login or store token - user needs approval first
      return { success: true, user, message: response.data.message };
    } catch (err) {
      const message = err.response?.data?.error || 'Signup failed. Please try again.';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  };

  const hasRole = (...roles) => {
    if (!user) return false;
    return roles.includes(user.role);
  };

  const hasAnyRole = (...roles) => {
    if (!user) return false;
    return roles.some((role) => user.role === role);
  };

  const hasPermission = (permission) => {
    if (!user) return false;
    const permissions = ROLE_PERMISSIONS[user.role] || [];
    return permissions.includes(permission);
  };

  const isAdmin = user?.role === ROLES.ADMIN;
  const isFleetManager = user?.role === ROLES.FLEET_MANAGER;
  const isDispatcher = user?.role === ROLES.DISPATCHER;
  const isSafetyOfficer = user?.role === ROLES.SAFETY_OFFICER;
  const isFinancialAnalyst = user?.role === ROLES.FINANCIAL_ANALYST;

  const value = {
    user,
    token,
    loading,
    error,
    login,
    signup,
    logout,
    hasRole,
    hasAnyRole,
    hasPermission,
    isAdmin,
    isFleetManager,
    isDispatcher,
    isSafetyOfficer,
    isFinancialAnalyst,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
