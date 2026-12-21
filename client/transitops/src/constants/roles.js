import { LayoutDashboard, Navigation, ShieldCheck, BarChart3 } from 'lucide-react';

export const ROLES = {
  ADMIN: 'ADMIN',
  FLEET_MANAGER: 'FLEET_MANAGER',
  DISPATCHER: 'DISPATCHER',
  SAFETY_OFFICER: 'SAFETY_OFFICER',
  FINANCIAL_ANALYST: 'FINANCIAL_ANALYST',
};

export const ROLE_LABELS = {
  ADMIN: 'Administrator',
  FLEET_MANAGER: 'Fleet Manager',
  DISPATCHER: 'Dispatcher',
  SAFETY_OFFICER: 'Safety Officer',
  FINANCIAL_ANALYST: 'Financial Analyst',
};

export const ROLE_DESCRIPTIONS = {
  ADMIN: 'Full system access: users, approvals and all operations',
  FLEET_MANAGER: 'Full fleet oversight - vehicles, drivers, trips, maintenance, and analytics',
  DISPATCHER: 'Trip dispatching, driver assignment, vehicle allocation, and route management',
  SAFETY_OFFICER: 'Safety compliance, incident reporting, driver safety monitoring, and audits',
  FINANCIAL_ANALYST: 'Financial analytics, cost tracking, fuel expenses, and budget reporting',
};

export const ROLE_ICONS = {
  ADMIN: LayoutDashboard,
  FLEET_MANAGER: LayoutDashboard,
  DISPATCHER: Navigation,
  SAFETY_OFFICER: ShieldCheck,
  FINANCIAL_ANALYST: BarChart3,
};

export const ROLE_PERMISSIONS = {
  ADMIN: ['dashboard', 'vehicles', 'drivers', 'trips', 'maintenance', 'fuel', 'expenses', 'analytics', 'users', 'settings'],
  FLEET_MANAGER: ['dashboard', 'vehicles', 'drivers', 'trips', 'maintenance', 'fuel', 'expenses', 'analytics', 'settings'],
  DISPATCHER: ['dashboard', 'drivers', 'trips', 'settings'],
  SAFETY_OFFICER: ['dashboard', 'drivers', 'trips', 'settings'],
  FINANCIAL_ANALYST: ['dashboard', 'fuel', 'expenses', 'analytics', 'settings'],
};
