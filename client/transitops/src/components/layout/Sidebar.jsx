import { NavLink, useLocation } from 'react-router-dom';
import { useAuth, ROLE_LABELS } from '../../context/AuthContext';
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
} from 'lucide-react';

const menuItems = [
  {
    section: 'Overview',
    items: [{ name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' }],
  },
  {
    section: 'Operations',
    items: [
      { name: 'Fleet', icon: Truck, path: '/fleet' },
      { name: 'Drivers', icon: Users, path: '/drivers' },
      { name: 'Trips', icon: Route, path: '/trips' },
      { name: 'Maintenance', icon: Wrench, path: '/maintenance' },
    ],
  },
  {
    section: 'Insights',
    items: [
      { name: 'Fuel & Expenses', icon: Fuel, path: '/fuel' },
      { name: 'Analytics', icon: BarChart3, path: '/analytics' },
    ],
  },
  {
    section: 'Account',
    items: [{ name: 'Settings', icon: Settings, path: '/settings' }],
  },
];

const Sidebar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const initials = user?.name
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <aside className="w-64 bg-[#18271d] text-white flex flex-col flex-shrink-0">
      {/* Logo */}
      <div className="px-6 pt-8 pb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#16a34a] to-[#15803d] flex items-center justify-center shadow-lg shadow-[#16a34a]/20">
            <Truck className="w-5 h-5 text-white" strokeWidth={1.75} />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight leading-none text-white!">
              TransitOps
            </h1>
            <p className="text-[11px] text-white/40 mt-0.5">Fleet Command Center</p>
          </div>
        </div>
      </div>

      {/* Menu */}
      <nav className="flex-1 overflow-y-auto px-3 space-y-5 pb-4">
        {menuItems.map((section) => (
          <div key={section.section}>
            <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.15em] text-white/30">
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
                    className={({ isActive: active }) =>
                      `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 relative ${
                        active
                          ? 'bg-gradient-to-r from-[#16a34a]/20 to-transparent text-white border-l-[3px] border-[#16a34a]'
                          : 'text-white/50 hover:text-white hover:bg-white/5'
                      }`
                    }
                  >
                    <span
                      className={`flex items-center justify-center w-8 h-8 rounded-lg transition-all duration-200 ${
                        isActive
                          ? 'bg-[#16a34a] text-white shadow-md shadow-[#16a34a]/25'
                          : 'bg-white/5 text-white/50 group-hover:bg-white/10 group-hover:text-white'
                      }`}
                    >
                      <Icon size={16} strokeWidth={1.75} />
                    </span>
                    <span>{item.name}</span>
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
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#16a34a] to-[#15803d] flex items-center justify-center text-white font-semibold text-xs flex-shrink-0">
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user.name}</p>
              <p className="text-[11px] text-white/40 truncate">{ROLE_LABELS[user.role]}</p>
            </div>
            <button
              onClick={logout}
              className="p-1.5 rounded-lg text-white/40 hover:text-red-400 hover:bg-red-400/10 transition-colors"
              title="Logout"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;
