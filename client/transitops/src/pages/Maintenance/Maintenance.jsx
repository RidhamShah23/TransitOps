import { useState, useEffect, useCallback } from 'react';
import { maintenanceAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'sonner';
import {
  Wrench,
  Plus,
  Search,
  Filter,
  RefreshCw,
  Clock,
  CheckCircle,
  AlertTriangle,
  Truck,
  IndianRupee,
} from 'lucide-react';
import MaintenanceTable from './components/MaintenanceTable';
import AddMaintenanceModal from './components/AddMaintenanceModal';
import MaintenanceDetailsDrawer from './components/MaintenanceDetailsDrawer';
import { formatCurrency } from '../../utils/format';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import StatCard from '../../components/dashboard/StatCard';

const Maintenance = () => {
  const [logs, setLogs] = useState([]);
  const [filteredLogs, setFilteredLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedLog, setSelectedLog] = useState(null);
  const [filters, setFilters] = useState({ status: '', search: '' });
  const { isFleetManager } = useAuth();

  // Backend restricts maintenance mutations to FLEET_MANAGER (Admin read-only).
  const canManage = isFleetManager;

  const fetchLogs = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = {};
      if (filters.status) params.status = filters.status;
      const response = await maintenanceAPI.getAll(params);
      setLogs(response.data);
    } catch (err) {
      console.error('Failed to load maintenance logs:', err?.response?.data?.error || err.message);
      toast.error(err?.response?.data?.error || 'Failed to load maintenance logs');
    } finally {
      setIsLoading(false);
    }
  }, [filters.status]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  // Apply search filter locally
  useEffect(() => {
    let result = logs;
    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        (l) =>
          l.vehicle?.name?.toLowerCase().includes(q) ||
          l.vehicle?.regNo?.toLowerCase().includes(q) ||
          l.serviceType?.toLowerCase().includes(q)
      );
    }
    setFilteredLogs(result);
  }, [logs, filters.search]);

  const handleClose = async (id) => {
    try {
      await maintenanceAPI.close(id);
      toast.success('Maintenance closed — vehicle returned to Available');
      setSelectedLog(null);
      fetchLogs();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to close maintenance');
    }
  };

  const handleAdd = async (data) => {
    try {
      await maintenanceAPI.create(data);
      toast.success('Maintenance log created');
      setShowAddModal(false);
      fetchLogs();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create maintenance');
    }
  };

  // Stats
  const stats = {
    total: logs.length,
    open: logs.filter((l) => l.status === 'OPEN').length,
    closed: logs.filter((l) => l.status === 'CLOSED').length,
    totalCost: logs.reduce((sum, l) => sum + (l.cost || 0), 0),
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[var(--text-main)] tracking-tight">Maintenance</h1>
          <p className="mt-1 text-[var(--text-muted)]">
            Track vehicle service and repair records
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchLogs}
            disabled={isLoading}
            className="p-2.5 rounded-xl border border-[var(--card-border)] bg-white hover:bg-[var(--background)] transition-all duration-200 text-[var(--text-muted)] hover:text-[var(--text-main)] shadow-sm"
            title="Refresh"
          >
            <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
          {canManage && (
            <button
              onClick={() => setShowAddModal(true)}
              className="btn-primary"
            >
              <Plus className="w-5 h-5" />
              New Service
            </button>
          )}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Total Records" value={stats.total} tone="brand" sub="All service logs" icon={Wrench} />
        <StatCard
          label="Open"
          value={stats.open}
          tone="amber"
          sub={stats.total > 0 ? `${Math.round((stats.open / stats.total) * 100)}% still in shop work` : 'Vehicles currently in shop'}
          progress={stats.total > 0 ? (stats.open / stats.total) * 100 : 0}
          icon={Clock}
        />
        <StatCard label="Closed" value={stats.closed} tone="green" sub="Completed service" icon={CheckCircle} />
        <StatCard label="Total Cost" value={formatCurrency(stats.totalCost)} tone="red" sub="Across all records" icon={IndianRupee} />
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-muted)]/40" />
          <input
            type="text"
            placeholder="Search vehicle, service type..."
            value={filters.search}
            onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
            className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-[var(--card-border)] bg-white outline-none focus:border-[var(--accent)] focus:ring-4 focus:ring-[var(--accent-soft)] transition-all duration-200"
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]/40" />
          <select
            value={filters.status}
            onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}
            className="pl-10 pr-8 py-2.5 rounded-xl border border-[var(--card-border)] bg-white outline-none focus:border-[var(--accent)] transition-all duration-200 appearance-none cursor-pointer"
          >
            <option value="">All Status</option>
            <option value="OPEN">Open</option>
            <option value="CLOSED">Closed</option>
          </select>
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <LoadingSpinner size="lg" />
        </div>
      ) : (
        <MaintenanceTable
          logs={filteredLogs}
          onClose={handleClose}
          onView={setSelectedLog}
          canManage={canManage}
        />
      )}

      {/* Maintenance detail drawer */}
      <MaintenanceDetailsDrawer
        log={selectedLog}
        onClose={() => setSelectedLog(null)}
        onCloseLog={handleClose}
        canManage={canManage}
      />

      {/* Add Modal */}
      {showAddModal && (
        <AddMaintenanceModal
          onClose={() => setShowAddModal(false)}
          onSave={handleAdd}
        />
      )}
    </div>
  );
};

export default Maintenance;
