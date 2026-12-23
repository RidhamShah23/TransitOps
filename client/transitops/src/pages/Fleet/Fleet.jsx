import { useState, useEffect, useCallback } from 'react';
import { vehicleAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'sonner';
import {
  Truck,
  RefreshCw,
  Plus,
  Search,
  AlertTriangle,
  Wrench,
  Activity,
  TrendingUp,
} from 'lucide-react';
import VehicleTable from '../../components/fleet/VehicleTable';
import FleetFilters from '../../components/fleet/FleetFilters';
import AddVehicleModal from '../../components/fleet/AddVehicleModal';
import VehicleDetailsDrawer from '../../components/fleet/VehicleDetailsDrawer';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import StatCard from '../../components/dashboard/StatCard';

const Fleet = () => {
  const [vehicles, setVehicles] = useState([]);
  const [filteredVehicles, setFilteredVehicles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [filters, setFilters] = useState({ status: '', type: '', search: '' });
  const { isFleetManager } = useAuth();

  // Backend only allows FLEET_MANAGER to mutate vehicles (Admin is read-only
  // on operational data), so the UI must not offer those actions to Admin.
  const canManage = isFleetManager;

  const fetchVehicles = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = {};
      if (filters.status) params.status = filters.status;
      if (filters.type) params.type = filters.type;
      const response = await vehicleAPI.getAll(params);
      setVehicles(response.data);
    } catch (err) {
      console.error('Failed to load vehicles:', err?.response?.data?.error || err.message);
      toast.error(err?.response?.data?.error || 'Failed to load vehicles');
    } finally {
      setIsLoading(false);
    }
  }, [filters.status, filters.type]);

  useEffect(() => {
    fetchVehicles();
  }, [fetchVehicles]);

  // Apply search filter locally
  useEffect(() => {
    let result = vehicles;
    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        (v) =>
          v.name?.toLowerCase().includes(q) ||
          v.regNo?.toLowerCase().includes(q) ||
          v.type?.toLowerCase().includes(q) ||
          v.region?.toLowerCase().includes(q)
      );
    }
    setFilteredVehicles(result);
  }, [vehicles, filters.search]);

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this vehicle?')) return;
    try {
      await vehicleAPI.delete(id);
      toast.success('Vehicle deleted successfully');
      setSelectedVehicle(null);
      fetchVehicles();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to delete vehicle');
    }
  };

  const handleEdit = (vehicle) => {
    setEditingVehicle(vehicle);
    setSelectedVehicle(null);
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
      toast.error(err.response?.data?.error || 'Operation failed');
    }
  };

  // Stats from vehicle data
  const stats = {
    total: vehicles.length,
    active: vehicles.filter((v) => v.status === 'ON_TRIP').length,
    available: vehicles.filter((v) => v.status === 'AVAILABLE').length,
    inShop: vehicles.filter((v) => v.status === 'IN_SHOP').length,
    retired: vehicles.filter((v) => v.status === 'RETIRED').length,
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[var(--text-primary)] tracking-tight">Vehicle Registry</h1>
          <p className="mt-1 text-[var(--text-secondary)]">
            Manage all fleet vehicles from one place
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchVehicles}
            disabled={isLoading}
            className="btn-ghost"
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
              Add Vehicle
            </button>
          )}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <StatCard icon={Truck} label="Total Vehicles" value={stats.total} tone="brand" sub="Registered fleet" />
        <StatCard
          icon={Activity}
          label="Active"
          value={stats.active}
          tone="blue"
          sub={stats.total > 0 ? `${Math.round((stats.active / stats.total) * 100)}% of fleet` : 'Currently on trip'}
          progress={stats.total > 0 ? (stats.active / stats.total) * 100 : 0}
        />
        <StatCard
          icon={TrendingUp}
          label="Available"
          value={stats.available}
          tone="green"
          sub={stats.total > 0 ? `${Math.round((stats.available / stats.total) * 100)}% of fleet` : 'Ready to dispatch'}
          progress={stats.total > 0 ? (stats.available / stats.total) * 100 : 0}
        />
        <StatCard icon={Wrench} label="In Shop" value={stats.inShop} tone="amber" sub={stats.inShop > 0 ? 'Under maintenance' : 'None in maintenance'} />
        <StatCard icon={AlertTriangle} label="Retired" value={stats.retired} tone="gray" sub="Out of service" />
      </div>

      {/* Filters */}
      <FleetFilters
        filters={filters}
        onFilterChange={setFilters}
      />

      {/* Content */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <LoadingSpinner size="lg" />
        </div>
      ) : (
        <VehicleTable
          vehicles={filteredVehicles}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onView={setSelectedVehicle}
          canManage={canManage}
        />
      )}

      {/* Vehicle detail drawer */}
      <VehicleDetailsDrawer
        vehicle={selectedVehicle}
        onClose={() => setSelectedVehicle(null)}
        onEdit={handleEdit}
        onDelete={handleDelete}
        canManage={canManage}
      />

      {/* Add/Edit Modal */}
      {showAddModal && (
        <AddVehicleModal
          vehicle={editingVehicle}
          onClose={handleModalClose}
          onSave={handleSave}
        />
      )}
    </div>
  );
};

export default Fleet;
