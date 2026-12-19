import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth, ROLE_LABELS, ROLE_ICONS } from '../../context/AuthContext';
import { Settings, LogOut, ChevronRight } from 'lucide-react';

const TITLES = {
  '/dashboard': 'Dashboard',
  '/fleet': 'Fleet Management',
  '/drivers': 'Drivers & Safety',
  '/trips': 'Trip Operations',
  '/maintenance': 'Maintenance',
  '/fuel': 'Fuel & Expenses',
  '/analytics': 'Analytics & Reports',
  '/settings': 'Settings',
};

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  const initials = user.name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const RoleIcon = ROLE_ICONS[user.role];
  const title = TITLES[location.pathname] || 'TransitOps';

  return (
    <header className="h-18 bg-white/80 backdrop-blur border-b border-[var(--card-border)] flex items-center justify-between px-8 sticky top-0 z-30">
      <div className="flex items-center gap-2">
        <span className="text-sm font-semibold text-[var(--color-brand-700)]">TransitOps</span>
        <ChevronRight className="w-4 h-4 text-[var(--text-tertiary)]/50" />
        <h2 className="text-lg font-semibold text-[var(--text-primary)]">{title}</h2>
      </div>

      <div className="flex items-center gap-3">
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[var(--accent-soft)] text-[#15803d] text-sm font-medium">
          <RoleIcon className="w-4 h-4" strokeWidth={1.75} />
          {ROLE_LABELS[user.role]}
        </span>

        <Link
          to="/settings"
          className="p-2 rounded-xl text-[var(--text-muted)] hover:bg-[var(--card-border)]/40 hover:text-[var(--text-main)] transition-all duration-200"
          title="Settings"
        >
          <Settings className="w-5 h-5" strokeWidth={1.5} />
        </Link>

        <div className="h-8 w-px bg-[var(--card-border)]" />

        <div className="flex items-center gap-3 pl-1">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#16a34a] to-[#15803d] flex items-center justify-center text-white font-semibold text-sm shadow-md shadow-[#16a34a]/20">
            {initials}
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-sm font-semibold text-[var(--text-main)] leading-tight">{user.name}</p>
            <p className="text-xs text-[var(--text-muted)]">{user.email}</p>
          </div>
          <button
            onClick={handleLogout}
            className="p-2 rounded-xl text-[var(--text-muted)] hover:bg-red-50 hover:text-red-500 transition-all duration-200"
            title="Logout"
          >
            <LogOut className="w-4.5 h-4.5" strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;