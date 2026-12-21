import { useState, useEffect, useCallback, useMemo } from 'react';
import { maintenanceAPI } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { toast } from 'sonner';
import { Wrench, Clock, CheckCircle, Plus, AlertTriangle } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import StatCard from '../../components/ui/StatCard';
import SearchInput from '../../components/ui/SearchInput';
import FilterSelect from '../../components/ui/FilterSelect';
import DataTable from '../../components/ui/DataTable';
import StatusBadge from '../../components/ui/StatusBadge';
import AddMaintenanceModal from './components/AddMaintenanceModal';

const Maintenance = () => {
  const [logs, setLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const { isFleetManager, isAdmin } = useAuth();

  const canManage = isFleetManager || isAdmin;

  const fetchLogs = useCallback(async () => {
    if (!canManage) return;
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      const response = await maintenanceAPI.getAll(params);
      setLogs(response.data);
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Failed to load maintenance logs');
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter, canManage]);

  useEffect(() => {
    const id = queueMicrotask(fetchLogs);
    return () => clearTimeout(id);
  }, [fetchLogs]);

  const filteredLogs = useMemo(() => {
    let result = logs;
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (l) =>
          l.vehicle?.name?.toLowerCase().includes(q) ||
          l.vehicle?.regNo?.toLowerCase().includes(q) ||
          l.serviceType?.toLowerCase().includes(q)
      );
    }
    return result;
  }, [logs, search]);

  const stats = useMemo(() => ({
    total: logs.length,
    open: logs.filter((l) => l.status === 'OPEN').length,
    closed: logs.filter((l) => l.status === 'CLOSED').length,
    totalCost: logs.reduce((sum, l) => sum + (l.cost || 0), 0),
  }), [logs]);

  const handleClose = async (id) => {
    try {
      await maintenanceAPI.close(id);
      toast.success('Maintenance closed successfully');
      fetchLogs();
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Failed to close maintenance');
    }
  };

  const handleAdd = async (data) => {
    try {
      await maintenanceAPI.create(data);
      toast.success('Maintenance log created');
      setShowAddModal(false);
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Failed to create maintenance');
    }
  };

  if (!canManage) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 rounded-2xl bg-red-50 flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-8 h-8 text-red-500" />
          </div>
          <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-2">Access Restricted</h2>
          <p className="text-[var(--text-secondary)]">You don't have access to this page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Maintenance"
        subtitle="Track vehicle service and repair records"
        actions={
          canManage ? (
            <button onClick={() => setShowAddModal(true)} className="btn-primary">
              <Plus className="w-5 h-5" />
              New Service
            </button>
          ) : undefined
        }
      />

      {/* StatCards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={Wrench} label="Total Records" value={stats.total} hint={`${stats.open} open`} index={0} />
        <StatCard icon={Clock} label="Open" value={stats.open} tone="warning" index={1} />
        <StatCard icon={CheckCircle} label="Closed" value={stats.closed} tone="success" index={2} />
        <StatCard icon={Wrench} label="Total Cost" value={`₹${stats.totalCost.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`} tone="danger" index={3} />
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4">
        <SearchInput value={search} onChange={setSearch} placeholder="Search vehicle, service type..." />
        <FilterSelect
          label="Status"
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { value: '', label: 'All Status' },
            { value: 'OPEN', label: 'Open' },
            { value: 'CLOSED', label: 'Closed' },
          ]}
        />
      </div>

      {/* DataTable */}
      {isLoading ? (
        <div className="text-[var(--text-secondary)] py-20 text-center">Loading maintenance records…</div>
      ) : (
        <DataTable
          columns={[
            { key: 'date', header: 'Date', sortValue: (r) => new Date(r.date).getTime(), render: (row) => <span className="text-sm text-[var(--text-primary)]">{new Date(row.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span> },
            { key: 'vehicle', header: 'Vehicle', sortValue: (r) => r.vehicle?.name || '', render: (row) => <span className="text-sm text-[var(--text-primary)]">{row.vehicle?.name || '—'}</span> },
            { key: 'serviceType', header: 'Service Type', sortValue: (r) => r.serviceType || '', render: (row) => <span className="text-sm text-[var(--text-primary)]">{row.serviceType}</span> },
            { key: 'cost', header: 'Cost', align: 'right', sortValue: (r) => r.cost || 0, render: (row) => <span className="text-sm font-semibold text-[var(--text-primary)] tabular-nums">₹{(row.cost || 0).toLocaleString('en-IN')}</span> },
            { key: 'status', header: 'Status', sortValue: (r) => r.status || '', render: (row) => <StatusBadge status={row.status} /> },
          ]}
          data={filteredLogs}
          rowKey={(row) => row._id}
          renderActions={canManage ? (row) => row.status === 'OPEN' ? (
            <button
              onClick={(e) => { e.stopPropagation(); handleClose(row._id); }}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold text-[var(--status-success)] bg-[var(--status-success-soft)] hover:opacity-80 transition-colors"
            >
              Close
            </button>
          ) : undefined : undefined}
          emptyState={{ title: 'No maintenance records', hint: 'Try adjusting your search or filters.' }}
          footerLabel={`${filteredLogs.length} record${filteredLogs.length !== 1 ? 's' : ''}`}
        />
      )}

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
