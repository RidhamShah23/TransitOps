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
          <StatCard icon={Users} label="Total Users" value={stats.total} />
          <StatCard icon={UserCheck} label="Approved" value={stats.approved} />
          <StatCard icon={Clock} label="Pending" value={stats.pending} />
          <StatCard icon={UserX} label="Rejected" value={stats.rejected} />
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

      {/* System Info */}
      <div className="bg-white rounded-3xl border border-[var(--card-border)] shadow-sm p-6">
        <h2 className="text-xl font-bold text-[var(--text-primary)] mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-[var(--color-brand-600)]" />
          System Status
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
          <div className="p-4 rounded-2xl bg-[var(--color-brand-50)]">
            <p className="text-2xl font-bold text-[var(--color-brand-600)]">Operational</p>
            <p className="text-sm text-[var(--text-secondary)] mt-1">Platform Status</p>
          </div>
          <div className="p-4 rounded-2xl bg-[var(--status-success-soft)]">
            <p className="text-2xl font-bold text-[var(--status-success)]">Active</p>
            <p className="text-sm text-[var(--text-secondary)] mt-1">Database</p>
          </div>
          <div className="p-4 rounded-2xl bg-[var(--color-brand-50)]">
            <p className="text-2xl font-bold text-[var(--color-brand-600)]">v1.0.0</p>
            <p className="text-sm text-[var(--text-secondary)] mt-1">Version</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminOverview;