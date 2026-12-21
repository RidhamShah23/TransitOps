import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { driverAPI } from '../../services/api';
import { toast } from 'sonner';
import { Users, TrendingUp, Send, Clock, Ban, ShieldCheck, UserPlus, RefreshCw } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import StatCard from '../../components/ui/StatCard';
import Tabs from '../../components/ui/Tabs';
import SearchInput from '../../components/ui/SearchInput';
import FilterSelect from '../../components/ui/FilterSelect';
import DriverList from './components/DriverList';
import DriverSafetyProfile from './components/SafetyProfile';
import DriverProfileDrawer from './components/DriverProfileDrawer';
import AddDriverModal from './components/AddDriverModal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';

const TABS = [
  { key: 'drivers', label: 'Driver List', icon: Users },
  { key: 'safety', label: 'Safety Profile', icon: ShieldCheck },
];

const Drivers = () => {
  const [activeTab, setActiveTab] = useState('drivers');
  const [drivers, setDrivers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingDriver, setEditingDriver] = useState(null);
  const [filters, setFilters] = useState({ status: '', search: '' });
  const [selectedDriver, setSelectedDriver] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const { isFleetManager, isSafetyOfficer, isDispatcher, isAdmin } = useAuth();

  const canManage = isFleetManager || isAdmin;
  const canView = isFleetManager || isSafetyOfficer || isDispatcher || isAdmin;

  const fetchDrivers = useCallback(async () => {
    try {
      const params = {};
      if (filters.status) params.status = filters.status;
      const response = await driverAPI.getAll(params);
      setDrivers(response.data);
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Failed to load drivers');
    } finally {
      setIsLoading(false);
    }
  }, [filters.status]);

  useEffect(() => {
    if (canView) {
      const id = queueMicrotask(() => fetchDrivers());
      return () => clearTimeout(id);
    }
  }, [fetchDrivers, canView]);

  // Search filter is local; status is sent to the backend
  const filteredDrivers = useMemo(() => {
    if (!filters.search) return drivers;
    const q = filters.search.toLowerCase();
    return drivers.filter(
      (d) =>
        d.name?.toLowerCase().includes(q) ||
        d.licenseNo?.toLowerCase().includes(q) ||
        d.contact?.includes(q) ||
        d.category?.toLowerCase().includes(q)
    );
  }, [drivers, filters.search]);

  const stats = useMemo(() => ({
    total: drivers.length,
    available: drivers.filter((d) => d.status === 'AVAILABLE').length,
    onTrip: drivers.filter((d) => d.status === 'ON_TRIP').length,
    offDuty: drivers.filter((d) => d.status === 'OFF_DUTY').length,
    suspended: drivers.filter((d) => d.status === 'SUSPENDED').length,
    safe: drivers.filter((d) => d.safetyStatus === 'Good' || d.safetyStatus === 'Average').length,
  }), [drivers]);

  const handleDelete = async (id) => {
    setDeleteTarget(id);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await driverAPI.delete(deleteTarget);
      toast.success('Driver deleted successfully');
      setDeleteTarget(null);
      fetchDrivers();
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Failed to delete driver');
    }
  };

  const handleEdit = (driver) => {
    setEditingDriver(driver);
    setShowAddModal(true);
  };

  const handleModalClose = () => {
    setShowAddModal(false);
    setEditingDriver(null);
  };

  const handleSave = async (data) => {
    try {
      if (editingDriver) {
        await driverAPI.update(editingDriver._id, data);
        toast.success('Driver updated successfully');
      } else {
        await driverAPI.create(data);
        toast.success('Driver added successfully');
      }
      handleModalClose();
      fetchDrivers();
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Operation failed');
    }
  };

  if (!canView) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center max-w-md">
          <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-2">Access Restricted</h2>
          <p className="text-[var(--text-secondary)]">You don't have access to this page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Drivers & Safety Profile"
        subtitle="Manage driver records, licenses, and safety compliance"
        actions={
          <div className="flex items-center gap-3">
            <button onClick={fetchDrivers} disabled={isLoading} className="btn-ghost" title="Refresh">
              <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
            {canManage && (
              <button onClick={() => setShowAddModal(true)} className="btn-primary">
                <UserPlus className="w-5 h-5" />
                Add Driver
              </button>
            )}
          </div>
        }
      />

      {/* StatCards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatCard icon={Users} label="Total Drivers" value={stats.total} hint={`${stats.safe} safe`} index={0} />
        <StatCard icon={TrendingUp} label="Available" value={stats.available} index={1} />
        <StatCard icon={Send} label="On Trip" value={stats.onTrip} index={2} />
        <StatCard icon={Clock} label="Off Duty" value={stats.offDuty} index={3} />
        <StatCard icon={Ban} label="Suspended" value={stats.suspended} tone="danger" index={4} />
        <StatCard icon={ShieldCheck} label="Safe Status" value={stats.safe} tone="success" index={5} />
      </div>

      {/* Tabs */}
      <Tabs
        tabs={TABS}
        active={activeTab}
        onChange={setActiveTab}
      />

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4">
        <SearchInput
          value={filters.search}
          onChange={(v) => setFilters((f) => ({ ...f, search: v }))}
          placeholder="Search name, license, contact..."
        />
        <FilterSelect
          label="Status"
          value={filters.status}
          onChange={(v) => setFilters((f) => ({ ...f, status: v }))}
          options={[
            { value: '', label: 'All Status' },
            { value: 'AVAILABLE', label: 'Available' },
            { value: 'ON_TRIP', label: 'On Trip' },
            { value: 'OFF_DUTY', label: 'Off Duty' },
            { value: 'SUSPENDED', label: 'Suspended' },
          ]}
        />
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="text-[var(--text-secondary)]">Loading drivers…</div>
        </div>
      ) : (
        <>
          {activeTab === 'drivers' && (
            <DriverList
              drivers={filteredDrivers}
              onEdit={canManage ? handleEdit : undefined}
              onDelete={canManage ? handleDelete : undefined}
              canManage={canManage}
              onSelect={setSelectedDriver}
            />
          )}
          {activeTab === 'safety' && (
            <DriverSafetyProfile
              drivers={filteredDrivers}
              onEdit={canManage ? handleEdit : undefined}
              onDelete={handleDelete}
              canManage={canManage}
            />
          )}
        </>
      )}

      {/* Driver profile drawer */}
      {selectedDriver && (
        <DriverProfileDrawer
          driver={selectedDriver}
          onClose={() => setSelectedDriver(null)}
          onEdit={canManage ? handleEdit : undefined}
          canManage={canManage}
        />
      )}

      {/* Add/Edit Modal */}
      {showAddModal && (
        <AddDriverModal
          driver={editingDriver}
          onClose={handleModalClose}
          onSave={handleSave}
        />
      )}

      {/* Delete confirmation */}
      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete driver"
        message="Are you sure you want to delete this driver? This cannot be undone."
        confirmLabel="Delete"
        danger
      />
    </div>
  );
};

export default Drivers;
