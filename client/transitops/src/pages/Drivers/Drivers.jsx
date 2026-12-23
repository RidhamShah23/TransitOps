import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { driverAPI } from '../../services/api';
import { toast } from 'sonner';
import {
  Users,
  ShieldCheck,
  Plus,
  Search,
  Filter,
  RefreshCw,
  UserPlus,
  AlertTriangle,
  TrendingUp,
  Send,
  Clock,
  ChevronDown,
} from 'lucide-react';
import DriverTable from './components/DriverTable';
import SafetyProfile from './components/SafetyProfile';
import DriverDetailsDrawer from './components/DriverDetailsDrawer';
import AddDriverModal from './components/AddDriverModal';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import StatCard from '../../components/dashboard/StatCard';
import { daysUntil } from '../../utils/format';

const TABS = [
  { id: 'drivers', label: 'Driver List', icon: Users },
  { id: 'safety', label: 'Safety Profile', icon: ShieldCheck },
];

const Drivers = () => {
  const [activeTab, setActiveTab] = useState('drivers');
  const [drivers, setDrivers] = useState([]);
  const [filteredDrivers, setFilteredDrivers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingDriver, setEditingDriver] = useState(null);
  const [selectedDriver, setSelectedDriver] = useState(null);
  const [filters, setFilters] = useState({ status: '', search: '' });
  const { isFleetManager, isSafetyOfficer, isAdmin } = useAuth();

  // Backend restricts driver mutations to FLEET_MANAGER (Admin read-only).
  const canManage = isFleetManager;
  const canView = isFleetManager || isSafetyOfficer || isAdmin;

  const fetchDrivers = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = {};
      if (filters.status) params.status = filters.status;
      const response = await driverAPI.getAll(params);
      const data = response.data;
      setDrivers(data);
    } catch (err) {
      console.error('Failed to load drivers:', err?.response?.data?.error || err.message);
      toast.error(err?.response?.data?.error || 'Failed to load drivers');
    } finally {
      setIsLoading(false);
    }
  }, [filters.status]);

  useEffect(() => {
    if (canView) fetchDrivers();
  }, [fetchDrivers, canView]);

  // Apply search filter locally
  useEffect(() => {
    let result = drivers;
    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        (d) =>
          d.name?.toLowerCase().includes(q) ||
          d.licenseNo?.toLowerCase().includes(q) ||
          d.contact?.includes(q) ||
          d.category?.toLowerCase().includes(q)
      );
    }
    setFilteredDrivers(result);
  }, [drivers, filters.search]);

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this driver?')) return;
    try {
      await driverAPI.delete(id);
      toast.success('Driver deleted successfully');
      setSelectedDriver(null);
      fetchDrivers();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to delete driver');
    }
  };

  const handleEdit = (driver) => {
    setEditingDriver(driver);
    setSelectedDriver(null);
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
      toast.error(err.response?.data?.error || 'Operation failed');
    }
  };

  // Stats from driver data
  const stats = {
    total: drivers.length,
    available: drivers.filter((d) => d.status === 'AVAILABLE').length,
    onTrip: drivers.filter((d) => d.status === 'ON_TRIP').length,
    offDuty: drivers.filter((d) => d.status === 'OFF_DUTY').length,
    suspended: drivers.filter((d) => d.status === 'SUSPENDED').length,
    goodSafety: drivers.filter((d) => d.safetyStatus === 'Good').length,
    expiredLicenses: drivers.filter((d) => new Date(d.expiry) < new Date()).length,
    expiringSoon: drivers.filter((d) => {
      const days = daysUntil(d.expiry);
      return days !== null && days >= 0 && days <= 30;
    }).length,
  };

  if (!canView) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 rounded-2xl bg-red-100 flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-8 h-8 text-red-500" />
          </div>
          <h2 className="text-2xl font-bold text-[var(--text-main)] mb-2">Access Restricted</h2>
          <p className="text-[var(--text-muted)]">
            Only Fleet Managers and Safety Officers can access this page.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in pb-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[var(--text-main)] tracking-tight">Drivers & Safety Profile</h1>
          <p className="mt-1 text-[var(--text-muted)]">
            Manage driver records, licenses, and safety compliance
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchDrivers}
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
              <UserPlus className="w-5 h-5" />
              Add Driver
            </button>
          )}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard icon={Users} label="Total Drivers" value={stats.total} tone="brand" sub="Full roster" />
        <StatCard
          icon={TrendingUp}
          label="Available"
          value={stats.available}
          tone="green"
          sub={stats.total > 0 ? `${Math.round((stats.available / stats.total) * 100)}% of roster` : 'Ready for assignment'}
          progress={stats.total > 0 ? (stats.available / stats.total) * 100 : 0}
        />
        <StatCard icon={Send} label="On Trip" value={stats.onTrip} tone="blue" sub="Currently driving" />
        <StatCard icon={Clock} label="Off Duty" value={stats.offDuty} tone="gray" sub="Not on duty" />
        <StatCard icon={ShieldCheck} label="Suspended" value={stats.suspended} tone="red" sub={stats.suspended > 0 ? 'Cannot be assigned' : 'None suspended'} />
        <StatCard
          icon={AlertTriangle}
          label="License Issues"
          value={stats.expiredLicenses}
          tone={stats.expiredLicenses > 0 ? 'red' : 'amber'}
          sub={stats.expiredLicenses > 0 ? `${stats.expiredLicenses} expired licenses` : stats.expiringSoon > 0 ? `${stats.expiringSoon} expiring ≤30 days` : 'All licenses valid'}
        />
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-2xl bg-[var(--card-border)]/50 border border-[var(--card-border)] w-fit">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 ${
                activeTab === tab.id
                  ? 'bg-white text-[var(--primary)] shadow-sm'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
          <input
            type="text"
            placeholder="Search name, license, contact..."
            value={filters.search}
            onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
            className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-[var(--card-border)] bg-white outline-none focus:border-[var(--accent)] focus:ring-4 focus:ring-[var(--accent-soft)] transition-all duration-200"
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
          <select
            value={filters.status}
            onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}
            className="pl-10 pr-9 py-2.5 rounded-xl border border-[var(--card-border)] bg-white outline-none focus:border-[var(--accent)] transition-all duration-200 appearance-none cursor-pointer text-sm"
          >
            <option value="">All Status</option>
            <option value="AVAILABLE">Available</option>
            <option value="ON_TRIP">On Trip</option>
            <option value="OFF_DUTY">Off Duty</option>
            <option value="SUSPENDED">Suspended</option>
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)] pointer-events-none" />
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <LoadingSpinner size="lg" />
        </div>
      ) : (
        <>
          {activeTab === 'drivers' && (
            <DriverTable
              drivers={filteredDrivers}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onView={setSelectedDriver}
              canManage={canManage}
            />
          )}
          {activeTab === 'safety' && (
            <SafetyProfile
              drivers={filteredDrivers}
              onSelectDriver={setSelectedDriver}
            />
          )}
        </>
      )}

      {/* Driver detail drawer (shared by List + Safety tabs) */}
      <DriverDetailsDrawer
        driver={selectedDriver}
        onClose={() => setSelectedDriver(null)}
        onEdit={handleEdit}
        onDelete={handleDelete}
        canManage={canManage}
      />

      {/* Add/Edit Modal */}
      {showAddModal && (
        <AddDriverModal
          driver={editingDriver}
          onClose={handleModalClose}
          onSave={handleSave}
        />
      )}
    </div>
  );
};

export default Drivers;