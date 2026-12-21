import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { ROLE_LABELS } from '../../constants/roles';
import { adminAPI } from '../../services/api';
import {
  LayoutDashboard,
  Truck,
  Users,
  Route,
  Wrench,
  Fuel,
  BarChart3,
  Settings,
  LogOut,
  Bell,
  Menu,
  ChevronRight,
  Shield,
} from 'lucide-react';

const ROUTE_META = {
  '/dashboard': { title: 'Dashboard', subtitle: 'Fleet overview and key metrics', icon: LayoutDashboard },
  '/fleet': { title: 'Fleet Management', subtitle: 'Manage the vehicle registry', icon: Truck },
  '/drivers': { title: 'Drivers & Safety', subtitle: 'Driver records and safety compliance', icon: Users },
  '/trips': { title: 'Trip Operations', subtitle: 'Create, dispatch and complete trips', icon: Route },
  '/maintenance': { title: 'Maintenance', subtitle: 'Vehicle service and repair records', icon: Wrench },
  '/fuel': { title: 'Fuel & Expenses', subtitle: 'Fuel consumption and costs', icon: Fuel },
  '/analytics': { title: 'Analytics & Reports', subtitle: 'Operational and financial insights', icon: BarChart3 },
  '/settings': { title: 'Settings', subtitle: 'Profile and security', icon: Settings },
  '/admin/users': { title: 'User Management', subtitle: 'Approve, edit and remove users', icon: Users },
  '/admin/overview': { title: 'Admin Overview', subtitle: 'System-wide user management', icon: Shield },
};

const Navbar = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const menuRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    if (user?.role === 'ADMIN') {
      adminAPI.getStats()
        .then((res) => { if (!cancelled) setPendingCount(res.data?.pending || 0); })
        .catch(() => {});
    }
    return () => { cancelled = true; };
  }, [user?.role]);

  // Click-outside + Esc to close the user menu
  useEffect(() => {
    if (!menuOpen) return;
    const onClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    const onKey = (e) => { if (e.key === 'Escape') setMenuOpen(false); };
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  if (!user) return null;

  const path = location.pathname;
  const meta = ROUTE_META[path] || { title: 'TransitOps', subtitle: '', icon: null };
  const Icon = meta.icon;
  const today = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  const segments = path.split('/').filter(Boolean);

  const initials = user.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="h-18 bg-white/80 backdrop-blur border-b border-[var(--card-border)] flex items-center justify-between px-4 lg:px-8 sticky top-0 z-30 shadow-sm">
      <div className="flex items-center gap-3 min-w-0">
        {/* Mobile menu button */}
        <button onClick={onMenuClick} aria-label="Open menu" className="lg:hidden p-2 rounded-xl text-[var(--text-secondary)] hover:bg-[var(--background)] transition-colors">
          <Menu className="w-5 h-5" />
        </button>
        {Icon && (
          <div className="w-10 h-10 rounded-xl bg-[var(--color-brand-50)] flex items-center justify-center text-[var(--color-brand-600)] shrink-0">
            <Icon className="w-5 h-5" strokeWidth={1.75} />
          </div>
        )}
        <div className="min-w-0">
          <h2 className="text-lg font-semibold text-[var(--text-primary)] truncate">{meta.title}</h2>
          <p className="text-xs text-[var(--text-tertiary)] truncate hidden sm:block">{meta.subtitle}</p>
        </div>
        {/* Breadcrumb for nested pages */}
        {segments.length > 1 && (
          <div className="hidden md:flex items-center gap-1 text-sm text-[var(--text-tertiary)] min-w-0">
            <span>TransitOps</span>
            {segments.map((s, i) => (
              <React.Fragment key={i}>
                <ChevronRight className="w-3.5 h-3.5" />
                <span className={i === segments.length - 1 ? 'font-medium text-[var(--text-primary)]' : ''}>{s}</span>
              </React.Fragment>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center gap-3">
        {/* Date chip */}
        <span className="hidden lg:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[var(--color-surface-100)] text-xs font-medium text-[var(--text-secondary)]">
          {today}
        </span>

        {/* Admin pending approvals bell (admin only) */}
        {user.role === 'ADMIN' && (
          <Link
            to="/admin/users?status=PENDING"
            aria-label={`Pending approvals: ${pendingCount}`}
            className="relative p-2 rounded-xl text-[var(--text-secondary)] hover:bg-[var(--background)] transition-colors"
            title="Pending approvals"
          >
            <Bell className="w-5 h-5" strokeWidth={1.75} />
            {pendingCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[var(--status-danger)] text-white text-[10px] font-bold flex items-center justify-center">
                {pendingCount}
              </span>
            )}
          </Link>
        )}

        {/* User menu */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen((o) => !o)}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            className="flex items-center gap-2.5 px-2 py-1.5 rounded-xl hover:bg-[var(--background)] transition-colors"
          >
            <div className="relative">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[var(--color-brand-600)] to-[var(--color-brand-700)] flex items-center justify-center text-white font-semibold text-sm shadow-md shadow-[var(--color-brand-600)]/20">
                {initials}
              </div>
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[var(--status-success)] border-2 border-white" title="Online" />
            </div>
            <div className="hidden sm:block text-left leading-tight">
              <p className="text-sm font-semibold text-[var(--text-primary)]">{user.name}</p>
              <p className="text-xs text-[var(--text-tertiary)]">{user.email}</p>
            </div>
          </button>
          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-56 bg-white rounded-2xl border border-[var(--card-border)] shadow-2xl py-2 animate-fade-in z-50"
            >
              <div className="px-4 py-2 border-b border-[var(--card-border)]">
                <p className="text-sm font-semibold text-[var(--text-primary)]">{user.name}</p>
                <p className="text-xs text-[var(--text-tertiary)]">{user.email}</p>
                <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[var(--color-brand-50)] text-[var(--color-brand-600)]">
                  {ROLE_LABELS[user.role]}
                </span>
              </div>
              <Link
                to="/settings"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 px-4 py-2 text-sm text-[var(--text-secondary)] hover:bg-[var(--background)] transition-colors"
              >
                <Settings className="w-4 h-4" /> Settings
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 w-full px-4 py-2 text-sm text-[var(--text-secondary)] hover:bg-[var(--background)] transition-colors text-left"
              >
                <LogOut className="w-4 h-4" /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
