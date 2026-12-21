import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { vehicleAPI } from '../../services/api';
import { toast } from 'sonner';
import { Truck, RefreshCw, Plus, Pencil, Trash2 } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import StatCard from '../../components/ui/StatCard';
import SearchInput from '../../components/ui/SearchInput';
import FilterSelect from '../../components/ui/FilterSelect';
import FilterBar from '../../components/ui/FilterBar';
import DataTable from '../../components/ui/DataTable';
import StatusBadge from '../../components/ui/StatusBadge';
import VehicleDrawer from './components/VehicleDrawer';
import AddVehicleModal from '../../components/fleet/AddVehicleModal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import { Activity, Wrench, AlertTriangle } from 'lucide-react';

const REGIONS = ['North', 'South', 'East', 'West', 'Central'];
const TYPES = ['Van', 'Truck', 'Mini', 'Bus'];
const STATUSES = ['AVAILABLE', 'ON_TRIP', 'IN_SHOP', 'RETIRED'];

const Fleet = () => {
  const [vehicles, setVehicles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ status: '', type: '', region: '' });
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const { isFleetManager, isAdmin } = useAuth();

  const canManage = isFleetManager || isAdmin;

  const fetchVehicles = useCallback(async () => {
    try {
      const params = {};
      if (filters.status) params.status = filters.status;
      if (filters.type) params.type = filters.type;
      if (filters.region) params.region = filters.region;
      const response = await vehicleAPI.getAll(params);
      setVehicles(response.data);
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Failed to load vehicles');
    } finally {
      setIsLoading(false);
    }
  }, [filters.status, filters.type, filters.region]);

  useEffect(() => {
    const id = queueMicrotask(fetchVehicles);
    return () => clearTimeout(id);
  }, [fetchVehicles]);

  // Search filter is local
  const filteredVehicles = useMemo(() => {
    if (!search) return vehicles;
    const q = search.toLowerCase();
    return vehicles.filter(
      (v) => v.name?.toLowerCase().includes(q) || v.regNo?.toLowerCase().includes(q) || v.type?.toLowerCase().includes(q)
    );
  }, [vehicles, search]);

  const stats = useMemo(() => ({
    total: vehicles.length,
    onTrip: vehicles.filter((v) => v.status === 'ON_TRIP').length,
    available: vehicles.filter((v) => v.status === 'AVAILABLE').length,
    inShop: vehicles.filter((v) => v.status === 'IN_SHOP').length,
    retired: vehicles.filter((v) => v.status === 'RETIRED').length,
  }), [vehicles]);

  const activeFilterChips = [
    filters.type ? { label: `Type: ${filters.type}`, onRemove: () => setFilters((f) => ({ ...f, type: '' })) } : null,
    filters.status ? { label: `Status: ${filters.status}`, onRemove: () => setFilters((f) => ({ ...f, status: '' })) } : null,
    filters.region ? { label: `Region: ${filters.region}`, onRemove: () => setFilters((f) => ({ ...f, region: '' })) } : null,
  ].filter(Boolean);

  const handleDelete = async (id) => {
    setDeleteTarget(id);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await vehicleAPI.delete(deleteTarget);
      toast.success('Vehicle deleted successfully');
      setDeleteTarget(null);
      fetchVehicles();
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Failed to delete vehicle');
    }
  };

  const handleEdit = (vehicle) => {
    setEditingVehicle(vehicle);
    setShowAddModal(true);
  };

  const handleModalClose = () => {
    setShowAddModal(false);
    setEditingVehicle(null);
  };

  const handleSave = async (data) => {
    try {
      if (editingVehicle) {
        await vehicleAPI.update(editingVehicle._id, data);
        toast.success('Vehicle updated successfully');
      } else {
        await vehicleAPI.create(data);
        toast.success('Vehicle added successfully');
      }
      handleModalClose();
      fetchVehicles();
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Operation failed');
    }
  };

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount || 0);

  const columns = [
    {
      key: 'regNo',
      header: 'Registration',
      sortValue: (r) => r.regNo,
      render: (row) => <code className="text-sm font-mono text-[var(--text-primary)] bg-[var(--background)] px-2 py-1 rounded-lg">{row.regNo}</code>,
    },
    {
      key: 'vehicle',
      header: 'Vehicle',
      sortValue: (r) => r.name,
      render: (row) => (
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[var(--color-brand-50)] flex items-center justify-center text-xs font-bold text-[var(--color-brand-600)]">
            {row.name?.slice(0, 2).toUpperCase() || 'V'}
          </div>
          <span className="text-sm font-medium text-[var(--text-primary)]">{row.name}</span>
        </div>
      ),
    },
    { key: 'type', header: 'Type', sortValue: (r) => r.type, render: (row) => <span className="text-sm text-[var(--text-tertiary)]">{row.type}</span> },
    { key: 'region', header: 'Region', sortValue: (r) => r.region, render: (row) => <span className="text-sm text-[var(--text-tertiary)]">{row.region || '—'}</span> },
    { key: 'capacity', header: 'Capacity', align: 'right', sortValue: (r) => r.capacity || 0, render: (row) => <span className="text-sm text-[var(--text-primary)] tabular-nums">{row.capacity} kg</span> },
    { key: 'odometer', header: 'Odometer', align: 'right', sortValue: (r) => r.odometer || 0, render: (row) => <span className="text-sm text-[var(--text-secondary)] tabular-nums">{row.odometer?.toLocaleString('en-IN')}</span> },
    { key: 'acqCost', header: 'Acquisition Cost', align: 'right', sortValue: (r) => r.acqCost || 0, render: (row) => <span className="text-sm font-semibold text-[var(--text-primary)] tabular-nums">{formatCurrency(row.acqCost)}</span> },
    {
      key: 'status',
      header: 'Status',
      sortValue: (r) => r.status || '',
      render: (row) => <StatusBadge status={row.status} />,
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Vehicle Registry"
        subtitle="Manage all fleet vehicles from one place"
        actions={
          <div className="flex items-center gap-3">
            <button onClick={fetchVehicles} className="btn-ghost" title="Refresh">
              <RefreshCw className="w-5 h-5" />
            </button>
            {canManage && (
              <button onClick={() => setShowAddModal(true)} className="btn-primary">
                <Plus className="w-5 h-5" />
                Add Vehicle
              </button>
            )}
          </div>
        }
      />

      {/* StatCards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <StatCard icon={Truck} label="Total Vehicles" value={stats.total} hint={`${stats.onTrip} on trip`} index={0} />
        <StatCard icon={Activity} label="Active" value={stats.onTrip} tone="info" index={1} />
        <StatCard icon={Truck} label="Available" value={stats.available} tone="success" index={2} />
        <StatCard icon={Wrench} label="In Shop" value={stats.inShop} tone="warning" index={3} />
        <StatCard icon={AlertTriangle} label="Retired" value={stats.retired} tone="neutral" index={4} />
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4">
        <SearchInput value={search} onChange={setSearch} placeholder="Search name, registration..." />
        <FilterSelect
          label="Type"
          value={filters.type}
          onChange={(v) => setFilters((f) => ({ ...f, type: v }))}
          options={[{ value: '', label: 'All Types' }, ...TYPES.map((t) => ({ value: t, label: t }))]}
        />
        <FilterSelect
          label="Status"
          value={filters.status}
          onChange={(v) => setFilters((f) => ({ ...f, status: v }))}
          options={[{ value: '', label: 'All Status' }, ...STATUSES.map((s) => ({ value: s, label: s.replace('_', ' ') }))]}
        />
        <FilterSelect
          label="Region"
          value={filters.region}
          onChange={(v) => setFilters((f) => ({ ...f, region: v }))}
          options={[{ value: '', label: 'All Regions' }, ...REGIONS.map((r) => ({ value: r, label: r }))]}
        />
      </div>
      <FilterBar activeFilters={activeFilterChips} onClear={() => setFilters((f) => ({ ...f, type: '', status: '', region: '' }))} />

      {/* DataTable */}
      {isLoading ? (
        <div className="text-[var(--text-secondary)] py-20 text-center">Loading vehicles…</div>
      ) : (
        <DataTable
          columns={columns}
          data={filteredVehicles}
          rowKey={(row) => row._id}
          onRowClick={(row) => setSelectedVehicle(row)}
          renderActions={canManage ? (row) => (
            <div className="flex items-center justify-end gap-2">
              <button
                onClick={(e) => { e.stopPropagation(); handleEdit(row); }}
                className="p-2 rounded-xl text-[var(--color-brand-600)] hover:bg-[var(--color-brand-50)] transition-colors"
                title="Edit"
                aria-label={`Edit ${row.name}`}
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); handleDelete(row._id); }}
                className="p-2 rounded-xl text-[var(--status-danger)] hover:bg-[var(--status-danger-soft)] transition-colors"
                title="Delete"
                aria-label={`Delete ${row.name}`}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ) : undefined}
          emptyState={{ title: 'No vehicles', hint: search || filters.type || filters.status || filters.region ? 'No vehicles match the current filters.' : 'Add your first vehicle to get started.' }}
          footerLabel={`${filteredVehicles.length} vehicle${filteredVehicles.length !== 1 ? 's' : ''}`}
        />
      )}

      {/* Vehicle drawer */}
      {selectedVehicle && (
        <VehicleDrawer
          vehicle={selectedVehicle}
          onClose={() => setSelectedVehicle(null)}
          onEdit={canManage ? handleEdit : undefined}
          onDelete={canManage ? handleDelete : undefined}
          canManage={canManage}
        />
      )}

      {/* Add/Edit Modal */}
      {showAddModal && (
        <AddVehicleModal
          vehicle={editingVehicle}
          onClose={handleModalClose}
          onSave={handleSave}
        />
      )}

      {/* Delete confirmation */}
      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete vehicle"
        message="Are you sure you want to delete this vehicle? This cannot be undone."
        confirmLabel="Delete"
        danger
      />
    </div>
  );
};

export default Fleet;
