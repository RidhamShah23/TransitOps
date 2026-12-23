import { useState, useEffect, useCallback, useMemo } from 'react';
import { analyticsAPI } from '../../services/api';
import { toast } from 'sonner';
import {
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
  TrendingUp,
  Archive,
} from 'lucide-react';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import StatCard from '../../components/dashboard/StatCard';
import ProgressBar from '../../components/ui/ProgressBar';
import EmptyState from '../../components/ui/EmptyState';

const VEHICLE_STATUSES = ['AVAILABLE', 'ON_TRIP', 'IN_SHOP', 'RETIRED'];

const TRIP_STATUS_META = {
  DRAFT: { label: 'Draft', color: '#71717a', bg: '#f4f4f5', icon: Clock, tone: 'gray' },
  DISPATCHED: { label: 'Active', color: '#2563eb', bg: '#dbeafe', icon: Send, tone: 'blue' },
  COMPLETED: { label: 'Completed', color: '#16a34a', bg: '#dcfce7', icon: CheckCircle, tone: 'green' },
  CANCELLED: { label: 'Cancelled', color: '#dc2626', bg: '#fef2f2', icon: XCircle, tone: 'red' },
};

const VEHICLE_STATUS_META = [
  { key: 'availableVehicles', name: 'Available', color: '#16a34a', tone: 'green' },
  { key: 'activeVehicles', name: 'On Trip', color: '#2563eb', tone: 'blue' },
  { key: 'inShopVehicles', name: 'In Shop', color: '#d97706', tone: 'amber' },
  { key: 'retiredVehicles', name: 'Retired', color: '#71717a', tone: 'gray' },
];

const Dashboard = () => {
  const [kpis, setKpis] = useState(null);
  const [tripStatusDistribution, setTripStatus] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filters, setFilters] = useState({ type: '', status: '', region: '' });

  // All dashboard numbers come from the KPI endpoint, which applies the
  // selected type/status/region filters server-side. Region and type options
  // are the distinct values actually present on vehicles (not hardcoded).
  const fetchDashboardData = useCallback(async () => {
    setIsLoading(true);
    const params = {};
    if (filters.type) params.type = filters.type;
    if (filters.status) params.status = filters.status;
    if (filters.region) params.region = filters.region;
    try {
      const kpiRes = await analyticsAPI.getDashboardKPIs(params);
      setKpis(kpiRes.data);
    } catch (err) {
      console.error('Dashboard KPI fetch error:', err?.response?.data?.error || err.message);
      toast.error(err?.response?.data?.error || 'Failed to load dashboard data');
    }
    try {
      const tripRes = await analyticsAPI.getTripStatus();
      setTripStatus(Array.isArray(tripRes.data) ? tripRes.data : []);
    } catch {
      setTripStatus([]);
    } finally {
      setIsLoading(false);
    }
  }, [filters.type, filters.status, filters.region]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const totalVehicles = kpis?.totalVehicles || 0;
  const activeVehicles = kpis?.activeVehicles || 0;
  const availableVehicles = kpis?.availableVehicles || 0;
  const inShopVehicles = kpis?.inShopVehicles || 0;
  const fleetUtilization = kpis?.fleetUtilization || 0;

  const vehicleStats = useMemo(
    () =>
      VEHICLE_STATUS_META.map((s) => {
        const value = kpis?.[s.key] || 0;
        return {
          ...s,
          value,
          percentage: totalVehicles > 0 ? Math.round((value / totalVehicles) * 100) : 0,
        };
      }),
    [kpis, totalVehicles]
  );

  const hasActiveFilters = Boolean(filters.type || filters.status || filters.region);

  const tripTotal = tripStatusDistribution.reduce((sum, t) => sum + (t.count || 0), 0);

  const renderFilterSelect = (label, value, onChange, options, allLabel) => (
    <div className="relative">
      <Filter className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)] pointer-events-none" />
      <select
        aria-label={label}
        value={value}
        onChange={onChange}
        className="select-base pl-10 pr-9 py-2.5 text-sm text-[var(--text-primary)] min-w-[170px]"
      >
        <option value="">{allLabel}</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)] pointer-events-none" />
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-in pb-8">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tracking-tight">Dashboard</h1>
          <p className="mt-1 text-sm sm:text-base text-[var(--text-secondary)]">
            Real-time fleet overview{hasActiveFilters ? ' for the filtered fleet slice' : ' across the whole fleet'}
          </p>
        </div>
        <button
          onClick={fetchDashboardData}
          disabled={isLoading}
          className="btn-ghost"
          title="Refresh Data"
          aria-label="Refresh dashboard data"
        >
          <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 p-4 bg-white rounded-2xl border border-[var(--card-border)] shadow-sm">
        {renderFilterSelect(
          'Vehicle type',
          filters.type,
          (e) => setFilters((f) => ({ ...f, type: e.target.value })),
          (kpis?.vehicleTypes || []).map((t) => ({ value: t, label: t })),
          'All Vehicle Types'
        )}
        {renderFilterSelect(
          'Vehicle status',
          filters.status,
          (e) => setFilters((f) => ({ ...f, status: e.target.value })),
          VEHICLE_STATUSES.map((s) => ({ value: s, label: s.replace('_', ' ') })),
          'All Status'
        )}
        {renderFilterSelect(
          'Region',
          filters.region,
          (e) => setFilters((f) => ({ ...f, region: e.target.value })),
          (kpis?.regions || []).map((r) => ({ value: r, label: r })),
          'All Regions'
        )}
        {hasActiveFilters && (
          <button
            onClick={() => setFilters({ type: '', status: '', region: '' })}
            className="px-4 py-2.5 rounded-xl text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--background)] transition-colors"
          >
            Clear Filters
          </button>
        )}
        {!(kpis?.regions?.length) && !hasActiveFilters && (
          <p className="text-xs text-[var(--text-tertiary)] flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5" />
            No regions assigned to vehicles yet — add a region in Fleet to enable region filtering.
          </p>
        )}
      </div>

      {isLoading && !kpis ? (
        <div className="flex items-center justify-center py-24">
          <LoadingSpinner size="lg" />
        </div>
      ) : (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 2xl:grid-cols-7 gap-4">
            <StatCard
              icon={Truck}
              label="Total Vehicles"
              value={totalVehicles}
              tone="brand"
              sub={hasActiveFilters ? 'Matching current filters' : 'Entire registered fleet'}
            />
            <StatCard
              icon={Activity}
              label="Active Vehicles"
              value={activeVehicles}
              tone="blue"
              sub={totalVehicles > 0 ? `On trip now · ${Math.round((activeVehicles / totalVehicles) * 100)}% of fleet` : 'On trip now'}
              progress={totalVehicles > 0 ? (activeVehicles / totalVehicles) * 100 : 0}
            />
            <StatCard
              icon={TrendingUp}
              label="Available Vehicles"
              value={availableVehicles}
              tone="green"
              sub={totalVehicles > 0 ? `Ready to dispatch · ${Math.round((availableVehicles / totalVehicles) * 100)}% of fleet` : 'Ready to dispatch'}
            />
            <StatCard
              icon={Wrench}
              label="In Maintenance"
              value={inShopVehicles}
              tone="amber"
              sub={inShopVehicles > 0 ? 'Currently in the shop' : 'None in the shop'}
            />
            <StatCard
              icon={Route}
              label="Active Trips"
              value={kpis?.activeTrips || 0}
              tone="blue"
              sub="Dispatched and underway"
            />
            <StatCard
              icon={Clock}
              label="Pending Trips"
              value={kpis?.pendingTrips || 0}
              tone="gray"
              sub="Drafts awaiting dispatch"
            />
            <StatCard
              icon={Users}
              label="Drivers On Duty"
              value={kpis?.driversOnDuty || 0}
              tone="violet"
              sub="Fleet-wide · currently on trip"
            />
          </div>

          {/* Utilization strip */}
          <div className="bg-white rounded-2xl border border-[var(--card-border)] shadow-sm px-6 py-5 flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex items-center gap-3 sm:w-64 shrink-0">
              <div className="w-10 h-10 rounded-xl bg-[var(--color-brand-50)] flex items-center justify-center">
                <Activity className="w-5 h-5 text-[var(--color-brand-700)]" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">Fleet Utilization</p>
                <p className="text-xs text-[var(--text-tertiary)]">
                  {activeVehicles} of {totalVehicles} vehicles on trip
                </p>
              </div>
            </div>
            <div className="flex-1 flex items-center gap-3">
              <ProgressBar value={fleetUtilization} tone="brand" label="Fleet utilization" className="flex-1" />
              <span className="text-lg font-extrabold tabular-nums text-[var(--color-brand-700)]">{fleetUtilization}%</span>
            </div>
          </div>

          {totalVehicles === 0 && hasActiveFilters && (
            <EmptyState
              icon={Archive}
              title="No vehicles match these filters"
              message="Try clearing one or more filters to see the full fleet again."
              action={
                <button
                  onClick={() => setFilters({ type: '', status: '', region: '' })}
                  className="btn-primary"
                >
                  Clear Filters
                </button>
              }
            />
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Trip Status Distribution */}
            <div className="lg:col-span-2 bg-white rounded-3xl border border-[var(--card-border)] shadow-sm p-6 sm:p-8">
              <h2 className="text-lg font-bold text-[var(--text-primary)] flex items-center gap-2.5 mb-6">
                <Route className="w-5 h-5 text-[var(--color-brand-600)]" />
                Trip Status Overview
                <span className="text-xs font-medium text-[var(--text-tertiary)]">fleet-wide</span>
              </h2>

              {tripStatusDistribution.length > 0 && tripTotal > 0 ? (
                <div className="space-y-2">
                  {tripStatusDistribution.map((item) => {
                    const config = TRIP_STATUS_META[item._id] || {
                      label: item._id,
                      color: '#71717a',
                      bg: '#f4f4f5',
                      icon: MapPin,
                      tone: 'gray',
                    };
                    const Icon = config.icon;
                    const percentage = Math.round((item.count / tripTotal) * 100);
                    return (
                      <div
                        key={item._id}
                        className="flex items-center gap-4 p-4 rounded-2xl bg-[var(--background)]/60 border border-transparent hover:bg-white hover:border-[var(--card-border)] hover:shadow-sm transition-all"
                      >
                        <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: config.bg }}>
                          <Icon className="w-5 h-5" style={{ color: config.color }} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-semibold text-[var(--text-primary)]">{config.label}</span>
                            <span className="text-sm tabular-nums">
                              <span className="font-bold text-[var(--text-primary)]">{item.count}</span>{' '}
                              <span className="text-[var(--text-tertiary)]">trips · {percentage}%</span>
                            </span>
                          </div>
                          <ProgressBar value={percentage} color={config.color} label={`${config.label} trips`} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <Route className="w-11 h-11 text-[var(--text-quaternary)] mb-3" />
                  <p className="font-medium text-[var(--text-secondary)]">No trips recorded yet</p>
                  <p className="text-sm text-[var(--text-tertiary)] mt-1">Trip status will appear here once trips are created.</p>
                </div>
              )}
            </div>

            {/* Vehicle Distribution */}
            <div className="bg-white rounded-3xl border border-[var(--card-border)] shadow-sm p-6 sm:p-8">
              <h2 className="text-lg font-bold text-[var(--text-primary)] mb-6 flex items-center gap-2.5">
                <Truck className="w-5 h-5 text-[var(--color-brand-600)]" />
                Vehicle Status
              </h2>

              <div className="space-y-5">
                {vehicleStats.map((item) => (
                  <div key={item.name}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="flex items-center gap-2 text-sm font-medium text-[var(--text-primary)]">
                        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                        {item.name}
                      </span>
                      <span className="text-sm tabular-nums">
                        <span className="font-bold text-[var(--text-primary)]">{item.value}</span>{' '}
                        <span className="text-[var(--text-tertiary)]">({item.percentage}%)</span>
                      </span>
                    </div>
                    <ProgressBar value={item.percentage} color={item.color} label={`${item.name} share`} />
                  </div>
                ))}
              </div>

              <div className="mt-8 pt-6 border-t border-[var(--card-border)]">
                <div className="flex items-center justify-between px-4 py-3.5 rounded-2xl bg-[var(--background)]/70">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center shadow-sm">
                      <Users className="w-4.5 h-4.5 text-[var(--color-brand-600)]" />
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Drivers On Duty</p>
                      <p className="text-base font-extrabold text-[var(--text-primary)] leading-tight tabular-nums">
                        {kpis?.driversOnDuty || 0}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[var(--status-success)] bg-[var(--status-success-soft)] px-2.5 py-1 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                    LIVE
                  </span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
