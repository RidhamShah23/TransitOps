import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Users, UserCheck, Clock, UserX, ArrowRight, ShieldCheck, RefreshCw } from 'lucide-react';
import { adminAPI } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { ROLE_LABELS } from '../../constants/roles';
import StatCard from '../../components/ui/StatCard';
import StatusBadge from '../../components/ui/StatusBadge';
import DataTable from '../../components/ui/DataTable';
import Avatar from '../../components/ui/Avatar';

const AdminOverview = () => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const { isAdmin } = useAuth();

  const fetchData = useCallback(async () => {
    try {
      const [statsRes, usersRes] = await Promise.all([adminAPI.getStats(), adminAPI.getUsers()]);
      setStats(statsRes.data);
      setUsers(usersRes.data);
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Failed to load admin data');
    }
  }, []);

  useEffect(() => {
    const id = queueMicrotask(fetchData);
    return () => clearTimeout(id);
  }, [fetchData]);

  if (!isAdmin) return null;

  const pending = users.filter((u) => u.approvalStatus === 'PENDING').slice(0, 5);

  const roleCounts = {};
  users.forEach((u) => {
    roleCounts[u.role] = (roleCounts[u.role] || 0) + 1;
  });

  const recentSignups = [...users].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 6);

  const columns = [
    { key: 'user', header: 'User', render: (row) => (
      <div className="flex items-center gap-2">
        <Avatar name={row.name} size="sm" />
        <div>
          <p className="text-sm font-medium text-[var(--text-primary)]">{row.name}</p>
          <p className="text-xs text-[var(--text-tertiary)]">{row.email}</p>
        </div>
      </div>
    )},
    { key: 'role', header: 'Role', render: (row) => <span className="text-sm text-[var(--text-secondary)]">{ROLE_LABELS[row.role]}</span> },
    { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.approvalStatus} /> },
    { key: 'joined', header: 'Joined', render: (row) => <span className="text-sm text-[var(--text-secondary)]">{new Date(row.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span> },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">Admin Overview</h1>
          <p className="mt-1 text-[var(--text-secondary)]">System-wide user management and approval overview</p>
        </div>
        <button onClick={fetchData} className="btn-ghost" title="Refresh">
          <RefreshCw className="w-5 h-5" />
        </button>
      </div>

      {/* StatCards */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard icon={Users} label="Total Users" value={stats.total} hint={`${stats.pending} pending`} index={0} />
          <StatCard icon={UserCheck} label="Approved" value={stats.approved} tone="success" index={1} />
          <StatCard icon={Clock} label="Pending" value={stats.pending} tone="warning" index={2} />
          <StatCard icon={UserX} label="Rejected" value={stats.rejected} tone="danger" index={3} />
        </div>
      )}

      {/* Quick actions (Links) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link to="/admin/users" className="flex items-center gap-3 p-4 rounded-2xl border border-[var(--card-border)] hover:bg-[var(--background)]/50 hover:border-[var(--color-brand-600)] transition-all duration-200">
          <div className="w-10 h-10 rounded-xl bg-[var(--color-brand-50)] flex items-center justify-center">
            <Users className="w-5 h-5 text-[var(--color-brand-600)]" />
          </div>
          <div>
            <p className="font-semibold text-[var(--text-primary)]">Manage Users</p>
            <p className="text-sm text-[var(--text-secondary)]">Approve, reject, or remove users</p>
          </div>
          <ArrowRight className="ml-auto w-4 h-4 text-[var(--text-tertiary)]" />
        </Link>
        <Link to="/settings" className="flex items-center gap-3 p-4 rounded-2xl border border-[var(--card-border)] hover:bg-[var(--background)]/50 hover:border-[var(--color-brand-600)] transition-all duration-200">
          <div className="w-10 h-10 rounded-xl bg-[var(--color-brand-50)] flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 text-[var(--color-brand-600)]" />
          </div>
          <div>
            <p className="font-semibold text-[var(--text-primary)]">Admin Profile</p>
            <p className="text-sm text-[var(--text-secondary)]">Update your admin account settings</p>
          </div>
          <ArrowRight className="ml-auto w-4 h-4 text-[var(--text-tertiary)]" />
        </Link>
      </div>

      {/* Pending approvals widget */}
      <div className="bg-white rounded-2xl border border-[var(--card-border)] shadow-sm p-6">
        <h2 className="text-lg font-bold text-[var(--text-primary)] mb-4">Pending approvals</h2>
        {pending.length === 0 ? (
          <p className="text-sm text-[var(--text-tertiary)]">No pending approvals.</p>
        ) : (
          <ul className="space-y-2">
            {pending.map((u) => (
              <li key={u._id} className="flex items-center justify-between p-3 rounded-xl border border-[var(--card-border)] bg-[var(--background)]/40">
                <div className="flex items-center gap-3">
                  <Avatar name={u.name} size="sm" />
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">{u.name}</p>
                    <p className="text-xs text-[var(--text-tertiary)]">{u.email} · {ROLE_LABELS[u.role]}</p>
                  </div>
                </div>
                <span className="text-xs text-[var(--text-tertiary)]">
                  {u.createdAt ? new Date(u.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Recent signups */}
      <div className="bg-white rounded-2xl border border-[var(--card-border)] shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--card-border)]">
          <h2 className="text-lg font-bold text-[var(--text-primary)]">Recent signups</h2>
        </div>
        <DataTable
          columns={columns}
          data={recentSignups}
          rowKey={(row) => row._id}
          emptyState={{ title: 'No users', hint: 'No users have signed up yet.' }}
          footerLabel={`${recentSignups.length} user${recentSignups.length !== 1 ? 's' : ''}`}
        />
      </div>
    </div>
  );
};

export default AdminOverview;
