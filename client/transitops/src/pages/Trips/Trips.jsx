import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { tripAPI } from '../../services/api';
import { toast } from 'sonner';
import { Route, Plus, AlertTriangle, RefreshCw } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import StatCard from '../../components/ui/StatCard';
import Tabs from '../../components/ui/Tabs';
import SearchInput from '../../components/ui/SearchInput';
import FilterSelect from '../../components/ui/FilterSelect';
import TripTable from './components/TripTable';
import AddTripModal from './components/AddTripModal';
import TripDetailsModal from './components/TripDetailsModal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';

const TRIP_TABS = [
  { key: 'all', label: 'All Trips' },
  { key: 'active', label: 'Active' },
  { key: 'completed', label: 'Completed' },
  { key: 'draft', label: 'Drafts' },
];

const Trips = () => {
  const [activeTab, setActiveTab] = useState('all');
  const [trips, setTrips] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [filters, setFilters] = useState({ status: '', search: '' });
  const [cancelTarget, setCancelTarget] = useState(null);
  const { isDispatcher, isFleetManager, isSafetyOfficer, isAdmin } = useAuth();

  const canManage = isDispatcher || isFleetManager || isAdmin;
  const canView = canManage || isSafetyOfficer;

  const fetchTrips = useCallback(async () => {
    try {
      const params = {};
      if (filters.status) params.status = filters.status;
      const response = await tripAPI.getAll(params);
      setTrips(response.data);
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Failed to load trips');
    } finally {
      setIsLoading(false);
    }
  }, [filters.status]);

  useEffect(() => {
    if (canView) {
      const id = queueMicrotask(() => fetchTrips());
      return () => clearTimeout(id);
    }
  }, [fetchTrips, canView]);

  // Tab + search filtering (useMemo)
  const filteredTrips = useMemo(() => {
    let result = trips;
    if (activeTab === 'active') result = result.filter((t) => t.status === 'DISPATCHED');
    else if (activeTab === 'completed') result = result.filter((t) => t.status === 'COMPLETED');
    else if (activeTab === 'draft') result = result.filter((t) => t.status === 'DRAFT');
    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        (t) =>
          t.tripNo?.toLowerCase().includes(q) ||
          t.source?.toLowerCase().includes(q) ||
          t.destination?.toLowerCase().includes(q) ||
          t.vehicle?.name?.toLowerCase().includes(q) ||
          t.vehicle?.regNo?.toLowerCase().includes(q) ||
          t.driver?.name?.toLowerCase().includes(q)
      );
    }
    return result;
  }, [trips, filters.search, activeTab]);

  const stats = useMemo(() => ({
    total: trips.length,
    dispatched: trips.filter((t) => t.status === 'DISPATCHED').length,
    completed: trips.filter((t) => t.status === 'COMPLETED').length,
    draft: trips.filter((t) => t.status === 'DRAFT').length,
    cancelled: trips.filter((t) => t.status === 'CANCELLED').length,
  }), [trips]);

  const handleCreate = async (data) => {
    try {
      await tripAPI.create(data);
      toast.success('Trip created successfully');
      setShowAddModal(false);
      fetchTrips();
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Failed to create trip');
    }
  };

  const handleDispatch = async () => {
    if (!selectedTrip) return;
    setIsProcessing(true);
    try {
      await tripAPI.dispatch(selectedTrip._id);
      toast.success('Trip dispatched successfully!');
      setSelectedTrip(null);
      fetchTrips();
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Failed to dispatch trip');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleComplete = async (completionData) => {
    if (!selectedTrip) return;
    setIsProcessing(true);
    try {
      await tripAPI.complete(selectedTrip._id, completionData);
      toast.success('Trip completed successfully!');
      setSelectedTrip(null);
      fetchTrips();
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Failed to complete trip');
    } finally {
      setIsProcessing(false);
    }
  };

  const confirmCancel = async () => {
    if (!cancelTarget) return;
    try {
      await tripAPI.cancel(cancelTarget._id);
      toast.success('Trip cancelled');
      setCancelTarget(null);
      fetchTrips();
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Failed to cancel trip');
    }
  };

  if (!canView) {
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
        title="Trips Management"
        subtitle="Create, dispatch, and manage all fleet trips"
        actions={
          <div className="flex items-center gap-3">
            <button onClick={fetchTrips} className="btn-ghost" title="Refresh">
              <RefreshCw className="w-5 h-5" />
            </button>
            {canManage && (
              <button onClick={() => setShowAddModal(true)} className="btn-primary">
                <Plus className="w-5 h-5" />
                New Trip
              </button>
            )}
          </div>
        }
      />

      {/* StatCards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <StatCard icon={Route} label="Total Trips" value={stats.total} hint={`${stats.draft} drafts`} index={0} />
        <StatCard icon={Route} label="Active" value={stats.dispatched} tone="info" index={1} />
        <StatCard icon={Route} label="Completed" value={stats.completed} tone="success" index={2} />
        <StatCard icon={Route} label="Drafts" value={stats.draft} tone="warning" index={3} />
        <StatCard icon={Route} label="Cancelled" value={stats.cancelled} tone="danger" index={4} />
      </div>

      {/* Tabs */}
      <Tabs tabs={TRIP_TABS} active={activeTab} onChange={setActiveTab} />

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4">
        <SearchInput
          value={filters.search}
          onChange={(v) => setFilters((f) => ({ ...f, search: v }))}
          placeholder="Search trip no, route, vehicle, driver..."
        />
        <FilterSelect
          label="Status"
          value={filters.status}
          onChange={(v) => setFilters((f) => ({ ...f, status: v }))}
          options={[
            { value: '', label: 'All Status' },
            { value: 'DRAFT', label: 'Draft' },
            { value: 'DISPATCHED', label: 'Dispatched' },
            { value: 'COMPLETED', label: 'Completed' },
            { value: 'CANCELLED', label: 'Cancelled' },
          ]}
        />
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="text-[var(--text-secondary)] py-20 text-center">Loading trips…</div>
      ) : (
        <TripTable trips={filteredTrips} onViewDetails={setSelectedTrip} canManage={canManage} />
      )}

      {showAddModal && (
        <AddTripModal onClose={() => setShowAddModal(false)} onSave={handleCreate} />
      )}

      {selectedTrip && (
        <TripDetailsModal
          trip={selectedTrip}
          onClose={() => setSelectedTrip(null)}
          onDispatch={handleDispatch}
          onComplete={handleComplete}
          onCancel={async () => setCancelTarget(selectedTrip._id)}
          isProcessing={isProcessing}
        />
      )}

      <ConfirmDialog
        open={!!cancelTarget}
        onClose={() => setCancelTarget(null)}
        onConfirm={confirmCancel}
        title="Cancel trip"
        message="Are you sure you want to cancel this trip? This cannot be undone."
        confirmLabel="Cancel Trip"
        danger
      />
    </div>
  );
};

export default Trips;
