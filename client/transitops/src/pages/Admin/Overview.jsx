import { useState, useEffect, useCallback } from 'react';
import { apiClient } from '../../services/api';
import { toast } from 'sonner';
import {
  Users,
  UserCheck,
  UserX,
  Clock,
  TrendingUp,
  Activity,
  RefreshCw,
  UserCog,
} from 'lucide-react';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ProgressBar from '../../components/ui/ProgressBar';
import StatCard from '../../components/dashboard/StatCard';

const AdminOverview = () => {
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchStats = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await apiClient.get('/admin/stats');
      setStats(response.data);
    } catch (err) {
      console.error('Failed to load admin stats:', err?.response?.data?.error || err.message);
      toast.error(err?.response?.data?.error || 'Failed to load admin stats');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[var(--text-primary)] tracking-tight">Admin Overview</h1>
          <p className="mt-1 text-[var(--text-secondary)]">
            System-wide user management and approval overview
          </p>
        </div>
        <button
          onClick={fetchStats}
          disabled={isLoading}
          className="btn-ghost"
          title="Refresh Data"
        >
          <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard
            icon={Users}
            label="Total Users"
            value={stats.total}
            tone="brand"
            sub="All registered accounts"
          />
          <StatCard
            icon={UserCheck}
            label="Approved"
            value={stats.approved}
            tone="green"
            sub={stats.total > 0 ? `${Math.round((stats.approved / stats.total) * 100)}% of accounts` : 'Can sign in'}
            progress={stats.total > 0 ? (stats.approved / stats.total) * 100 : 0}
          />
          <StatCard
            icon={Clock}
            label="Pending Review"
            value={stats.pending}
            tone="amber"
            sub={stats.pending > 0 ? 'Registrations waiting for a decision' : 'Inbox clear'}
          />
          <StatCard
            icon={UserX}
            label="Rejected"
            value={stats.rejected}
            tone="red"
            sub="Denied access"
          />
        </div>
      )}

      {/* Quick Actions */}
      <div className="bg-white rounded-3xl border border-[var(--card-border)] shadow-sm p-6">
        <h2 className="text-xl font-bold text-[var(--text-primary)] mb-4 flex items-center gap-2">
          <Activity className="w-5 h-5 text-[var(--color-brand-600)]" />
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <a
            href="/admin/users"
            className="flex items-center gap-3 p-4 rounded-2xl border border-[var(--card-border)] hover:bg-[var(--background)]/50 hover:border-[var(--color-brand-200)] transition-all duration-200"
          >
            <div className="w-10 h-10 rounded-xl bg-[var(--color-brand-50)] flex items-center justify-center">
              <Users className="w-5 h-5 text-[var(--color-brand-600)]" />
            </div>
            <div>
              <p className="font-semibold text-[var(--text-primary)]">Manage Users</p>
              <p className="text-sm text-[var(--text-secondary)]">Approve, reject, or remove users</p>
            </div>
          </a>
          <a
            href="/settings"
            className="flex items-center gap-3 p-4 rounded-2xl border border-[var(--card-border)] hover:bg-[var(--background)]/50 hover:border-[var(--color-brand-200)] transition-all duration-200"
          >
            <div className="w-10 h-10 rounded-xl bg-[var(--color-brand-50)] flex items-center justify-center">
              <UserCog className="w-5 h-5 text-[var(--color-brand-600)]" />
            </div>
            <div>
              <p className="font-semibold text-[var(--text-primary)]">Admin Profile</p>
              <p className="text-sm text-[var(--text-secondary)]">Update your admin account settings</p>
            </div>
          </a>
        </div>
      </div>

      {/* Approval pipeline — derived from the live user counts above */}
      {stats && (
        <div className="bg-white rounded-3xl border border-[var(--card-border)] shadow-sm p-6">
          <h2 className="text-xl font-bold text-[var(--text-primary)] mb-5 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-[var(--color-brand-600)]" />
            Registration Pipeline
          </h2>
          <div className="space-y-5">
            {[
              { label: 'Approved', value: stats.approved, tone: 'green', color: '#16a34a' },
              { label: 'Pending review', value: stats.pending, tone: 'amber', color: '#d97706' },
              { label: 'Rejected', value: stats.rejected, tone: 'red', color: '#dc2626' },
            ].map((row) => {
              const pct = stats.total > 0 ? Math.round((row.value / stats.total) * 100) : 0;
              return (
                <div key={row.label}>
                  <div className="flex items-center justify-between mb-2 text-sm">
                    <span className="font-medium text-[var(--text-primary)]">{row.label}</span>
                    <span className="tabular-nums">
                      <span className="font-bold text-[var(--text-primary)]">{row.value}</span>{' '}
                      <span className="text-[var(--text-tertiary)]">({pct}% of {stats.total})</span>
                    </span>
                  </div>
                  <ProgressBar value={pct} color={row.color} label={`${row.label} registrations`} />
                </div>
              );
            })}
          </div>
          {stats.pending > 0 && (
            <a
              href="/admin/users?status=PENDING"
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-brand-700)] hover:underline"
            >
              <Clock className="w-4 h-4" />
              Review {stats.pending} pending registration{stats.pending !== 1 ? 's' : ''} in User Management
            </a>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminOverview;