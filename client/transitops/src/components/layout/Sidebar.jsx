import { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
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
  Shield,
} from 'lucide-react';

const menuItems = [
  { section: 'Overview', items: [{ name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard', permissions: ['dashboard'] }] },
  {
    section: 'Operations',
    items: [
      { name: 'Fleet', icon: Truck, path: '/fleet', permissions: ['vehicles'] },
      { name: 'Drivers', icon: Users, path: '/drivers', permissions: ['drivers'] },
      { name: 'Trips', icon: Route, path: '/trips', permissions: ['trips'] },
      { name: 'Maintenance', icon: Wrench, path: '/maintenance', permissions: ['maintenance'] },
    ],
  },
  {
    section: 'Insights',
    items: [
      { name: 'Fuel & Expenses', icon: Fuel, path: '/fuel', permissions: ['expenses', 'fuel'] },
      { name: 'Analytics', icon: BarChart3, path: '/analytics', permissions: ['analytics', 'reports'] },
    ],
  },
  {
    section: 'Admin',
    items: [
      { name: 'User Management', icon: Users, path: '/admin/users', permissions: ['users'] },
      { name: 'System Overview', icon: Shield, path: '/admin/overview', permissions: ['dashboard'] },
    ],
  },
  { section: 'Account', items: [{ name: 'Settings', icon: Settings, path: '/settings', permissions: ['settings'] }] },
];

const Sidebar = ({ open, onClose }) => {
  const { user, logout, hasPermission, isAdmin } = useAuth();
  const location = useLocation();
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    if (user?.role === 'ADMIN') {
      adminAPI.getStats()
        .then((res) => { if (!cancelled) setPendingCount(res.data?.pending || 0); })
        .catch(() => {});
    }
    return () => { cancelled = true; };
  }, [user?.role]);

  const initials = user?.name
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  // Filter menu items based on user permissions
  const getVisibleSections = () => {
    if (!user) return [];
    return menuItems
      .map((section) => ({
        ...section,
        items: section.items.filter((item) => item.permissions.some((perm) => hasPermission(perm))),
      }))
      .filter((section) => section.items.length > 0);
  };

  const visibleSections = getVisibleSections();

  return (
    <>
      {open && <div className="fixed inset-0 bg-black/40 z-30 lg:hidden" onClick={onClose} />}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-[var(--color-surface-900)] text-white flex flex-col flex-shrink-0 transform transition-transform duration-300 ease-out ${
          open ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0`}
      >
        {/* Logo */}
        <div className="px-6 pt-8 pb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--color-brand-600)] to-[var(--color-brand-700)] flex items-center justify-center shadow-lg shadow-[var(--color-brand-600)]/20">
              <Truck className="w-5 h-5 text-white" strokeWidth={1.75} />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight leading-none text-white">TransitOps</h1>
              <p className="text-[11px] text-white/60 mt-0.5">Fleet Command Center</p>
            </div>
          </div>
        </div>

        {/* Menu */}
        <nav className="flex-1 overflow-y-auto px-3 space-y-5 pb-4">
          {visibleSections.map((section) => (
            <div key={section.section}>
              <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.15em] text-white/50">
                {section.section}
              </p>
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname.startsWith(item.path);
                  return (
                    <NavLink
                      key={item.name}
                      to={item.path}
                      onClick={onClose}
                      className={({ isActive: active }) =>
                        `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 relative ${
                          active
                            ? 'bg-gradient-to-r from-[var(--color-brand-600)]/20 to-transparent text-white border-l-[3px] border-[var(--color-brand-600)]'
                            : 'text-white/70 hover:text-white hover:bg-white/5'
                        }`
                      }
                    >
                      <span
                        className={`flex items-center justify-center w-8 h-8 rounded-lg transition-all duration-200 ${
                          isActive
                            ? 'bg-[var(--color-brand-600)] text-white shadow-md shadow-[var(--color-brand-600)]/25'
                            : 'bg-white/5 text-white/60 group-hover:bg-white/10 group-hover:text-white'
                        }`}
                      >
                        <Icon size={16} strokeWidth={1.75} />
                      </span>
                      <span className="flex-1">{item.name}</span>
                      {item.name === 'User Management' && isAdmin && (
                        <span className="px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-[var(--color-brand-600)] text-white">
                          {pendingCount}
                        </span>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* User Card */}
        {user && (
          <div className="p-3 border-t border-white/10">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[var(--color-brand-600)] to-[var(--color-brand-700)] flex items-center justify-center text-white font-semibold text-xs flex-shrink-0">
                {initials}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">{user.name}</p>
                <p className="text-[11px] text-white/60 truncate">{ROLE_LABELS[user.role]}</p>
              </div>
              <button
                onClick={logout}
                className="p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors"
                title="Logout"
              >
                <LogOut size={15} />
              </button>
            </div>
          </div>
        )}
      </aside>
    </>
  );
};

export default Sidebar;
