import { useState, useEffect, useCallback, useMemo } from 'react';
import { analyticsAPI, vehicleAPI } from '../../services/api';
import { toast } from 'sonner';
import {
  TrendingUp,
  Truck,
  Route,
  Users,
  Wrench,
  Clock,
  RefreshCw,
  MapPin,
  CheckCircle,
  Send,
  XCircle,
  Activity,
  Filter,
  ChevronDown,
} from 'lucide-react';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import StatCard from '../../components/dashboard/StatCard';

const VEHICLE_TYPES = ['Van', 'Truck', 'Mini', 'Bus'];
const VEHICLE_STATUSES = ['AVAILABLE', 'ON_TRIP', 'IN_SHOP', 'RETIRED'];
const REGIONS = ['North', 'South', 'East', 'West', 'Central']; // Mock regions - could be added to vehicle model

const Dashboard = () => {
  const [kpis, setKpis] = useState(null);
  const [tripStatusDistribution, setTripStatus] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filters, setFilters] = useState({ type: '', status: '', region: '' });
  const [allVehicles, setAllVehicles] = useState([]);

  const fetchDashboardData = useCallback(async () => {
    setIsLoading(true);
    try {
      // Fetch KPIs - available to all authenticated users
      const kpiRes = await analyticsAPI.getDashboardKPIs();
      setKpis(kpiRes.data);

      // Fetch all vehicles for local filtering
      const vehRes = await vehicleAPI.getAll();
      setAllVehicles(vehRes.data);

      // Fetch trip status distribution
      try {
        const tripRes = await analyticsAPI.getTripStatus();
        console.log('Trip status data:', tripRes.data);
        setTripStatus(tripRes.data || []);
      } catch (tripErr) {
        console.error('Trip status fetch failed:', tripErr?.response?.data?.error || tripErr.message);
        setTripStatus([]);
      }
    } catch (err) {
      console.error('Dashboard fetch error:', err?.response?.data?.error || err.message);
      toast.error(err?.response?.data?.error || 'Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // Filter vehicles locally based on selected filters (always called for hook consistency)
  const filteredVehicles = useMemo(() => {
    return allVehicles.filter((v) => {
      if (filters.type && v.type !== filters.type) return false;
      if (filters.status && v.status !== filters.status) return false;
      // Region filter would need a region field on vehicle model
      return true;
    });
  }, [allVehicles, filters]);

  // Calculate filtered stats
  const totalVehicles = filteredVehicles.length || 1;
  const availableVehicles = filteredVehicles.filter(v => v.status === 'AVAILABLE').length;
  const activeVehicles = filteredVehicles.filter(v => v.status === 'ON_TRIP').length;
  const inShopVehicles = filteredVehicles.filter(v => v.status === 'IN_SHOP').length;
  const retiredVehicles = filteredVehicles.filter(v => v.status === 'RETIRED').length;
  const fleetUtilization = totalVehicles > 0 ? Math.round((activeVehicles / totalVehicles) * 100) : 0;

  const vehicleStats = [
    { name: 'Available', value: availableVehicles, color: '#10B981', percentage: Math.round((availableVehicles / totalVehicles) * 100) },
    { name: 'On Trip', value: activeVehicles, color: '#3B82F6', percentage: Math.round((activeVehicles / totalVehicles) * 100) },
    { name: 'In Shop', value: inShopVehicles, color: '#F59E0B', percentage: Math.round((inShopVehicles / totalVehicles) * 100) },
    { name: 'Retired', value: retiredVehicles, color: '#6B7280', percentage: Math.round((retiredVehicles / totalVehicles) * 100) },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const tripStatusLabels = {
    DRAFT: { label: 'Draft', color: '#6B7280', icon: Clock },
    DISPATCHED: { label: 'Active', color: '#3B82F6', icon: Send },
    COMPLETED: { label: 'Completed', color: '#10B981', icon: CheckCircle },
    CANCELLED: { label: 'Cancelled', color: '#EF4444', icon: XCircle },
  };

  // Build trip status summary from distribution data
  const tripStatusSummary = tripStatusDistribution.length > 0
    ? tripStatusDistribution.map((t) => ({
        _id: t._id,
        status: t._id,
        count: t.count,
      }))
    : [];

  // Status colors using actual color values (avoids CSS variable issues in inline styles)
  const statusColors = {
    DRAFT: { label: 'Draft', color: '#71717a', bg: '#f4f4f5', icon: Clock },
    DISPATCHED: { label: 'Active', color: '#3b82f6', bg: '#dbeafe', icon: Send },
    COMPLETED: { label: 'Completed', color: '#22c55e', bg: '#dcfce7', icon: CheckCircle },
    CANCELLED: { label: 'Cancelled', color: '#ef4444', bg: '#fef2f2', icon: XCircle },
  };

  const vehicleStatusColors = {
    Available: { color: '#22c55e', bg: '#dcfce7' },
    'On Trip': { color: '#3b82f6', bg: '#dbeafe' },
    'In Shop': { color: '#f59e0b', bg: '#fef3c7' },
    Retired: { color: '#71717a', bg: '#f4f4f5' },
  };

  return (
    <div className="space-y-8 animate-fade-in pb-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[var(--text-primary)] tracking-tight">Dashboard</h1>
          <p className="mt-1 text-[var(--text-secondary)]">
            Real-time fleet overview and key metrics
          </p>
        </div>
        <button
          onClick={fetchDashboardData}
          disabled={isLoading}
          className="btn-ghost"
          title="Refresh Data"
        >
          <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4 p-4 bg-white rounded-2xl border border-[var(--card-border)] shadow-sm">
        <div className="relative">
          <Filter className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)]" />
          <select
            value={filters.type}
            onChange={(e) => setFilters((f) => ({ ...f, type: e.target.value }))}
            className="select-base pl-10 pr-9 py-2.5 text-sm text-[var(--text-primary)]"
          >
            <option value="">All Vehicle Types</option>
            {VEHICLE_TYPES.map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)] pointer-events-none" />
        </div>
        <div className="relative">
          <Filter className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)]" />
          <select
            value={filters.status}
            onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}
            className="select-base pl-10 pr-9 py-2.5 text-sm text-[var(--text-primary)]"
          >
            <option value="">All Status</option>
            {VEHICLE_STATUSES.map((status) => (
              <option key={status} value={status}>{status.replace('_', ' ')}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)] pointer-events-none" />
        </div>
        <div className="relative">
          <Filter className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)]" />
          <select
            value={filters.region}
            onChange={(e) => setFilters((f) => ({ ...f, region: e.target.value }))}
            className="select-base pl-10 pr-9 py-2.5 text-sm text-[var(--text-primary)]"
          >
            <option value="">All Regions</option>
            {REGIONS.map((region) => (
              <option key={region} value={region}>{region}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)] pointer-events-none" />
        </div>
        {(filters.type || filters.status || filters.region) && (
          <button
            onClick={() => setFilters({ type: '', status: '', region: '' })}
            className="px-4 py-2.5 rounded-xl text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--background)] transition-colors"
          >
            Clear Filters
          </button>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
        <StatCard icon={Truck} label="Total Vehicles" value={totalVehicles} />
        <StatCard icon={Activity} label="Active" value={activeVehicles} />
        <StatCard icon={TrendingUp} label="Available" value={availableVehicles} />
        <StatCard icon={Wrench} label="In Shop" value={inShopVehicles} />
        <StatCard icon={Route} label="Active Trips" value={kpis?.activeTrips || 0} />
        <StatCard icon={Clock} label="Pending" value={kpis?.pendingTrips || 0} />
        <StatCard icon={TrendingUp} label="Utilization" value={`${fleetUtilization}%`} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Trip Status Distribution */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-[var(--card-border)] shadow-sm p-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold text-[var(--text-primary)] flex items-center gap-3">
              <Route className="w-6 h-6 text-[var(--color-brand-600)]" />
              Trip Status Overview
            </h2>
          </div>

          {tripStatusSummary.length > 0 ? (
            <div className="space-y-6">
              {tripStatusSummary.map((item) => {
                const config = statusColors[item._id] || { label: item._id, color: 'var(--text-tertiary)', bg: 'var(--color-surface-100)', icon: MapPin };
                const Icon = config.icon;
                const total = tripStatusSummary.reduce((s, i) => s + i.count, 0) || 1;
                const percentage = Math.round((item.count / total) * 100);

                return (
                  <div key={item._id} className="group flex items-center gap-4 p-4 rounded-2xl bg-[var(--background)] hover:bg-white hover:shadow-md hover:border-[var(--card-border)] transition-all duration-300">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: config.bg }}>
                      <Icon className="w-6 h-6" style={{ color: config.color }} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-semibold text-[var(--text-primary)]">{config.label}</span>
                        <span className="text-sm font-bold text-[var(--color-brand-600)]">{item.count} trips</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-[var(--card-border)] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-700 ease-out"
                          style={{ width: `${percentage}%`, backgroundColor: config.color }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex items-center justify-center py-16 text-center">
              <div className="space-y-3">
                <Route className="w-12 h-12 text-[var(--text-quaternary)] mx-auto" />
                <p className="text-lg font-medium text-[var(--text-tertiary)]">No trip data available</p>
              </div>
            </div>
          )}
        </div>

        {/* Vehicle Distribution */}
        <div className="bg-white rounded-3xl border border-[var(--card-border)] shadow-sm p-8">
          <h2 className="text-xl font-bold text-[var(--text-primary)] mb-8 flex items-center gap-3">
            <Truck className="w-6 h-6 text-[var(--color-brand-600)]" />
            Vehicle Status
          </h2>

          <div className="space-y-8">
            {vehicleStats.map((item) => {
              const config = vehicleStatusColors[item.name] || { color: 'var(--text-tertiary)', bg: 'var(--color-surface-100)' };
              return (
                <div key={item.name}>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: config.color }} />
                      <span className="text-sm font-semibold text-[var(--text-primary)]">{item.name}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm font-bold">
                      <span className="text-[var(--text-primary)] tabular-nums">{item.value}</span>
                      <span className="text-[var(--text-tertiary)] font-normal">({item.percentage}%)</span>
                    </div>
                  </div>
                  <div className="h-3 rounded-full bg-[var(--card-border)] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-1000 ease-out shadow-sm"
                      style={{ width: `${item.percentage}%`, backgroundColor: config.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Driver Counter Card */}
          <div className="mt-10 pt-8 border-t border-[var(--card-border)]">
            <div className="flex items-center justify-between px-4 py-4 rounded-2xl bg-[var(--background)]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm">
                  <Users className="w-5 h-5 text-[var(--color-brand-600)]" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Drivers On Duty</p>
                  <p className="text-lg font-extrabold text-[var(--text-primary)] leading-tight">{kpis?.driversOnDuty || 0}</p>
                </div>
              </div>
              <div className="text-xs font-bold text-[var(--status-success)] bg-[var(--status-success-soft)] px-2 py-1 rounded-lg">
                LIVE
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;