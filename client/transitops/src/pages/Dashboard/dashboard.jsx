import { useState, useEffect, useCallback, useMemo } from 'react';
import { analyticsAPI, vehicleAPI } from '../../services/api';
import { toast } from 'sonner';
import { Truck, Activity, CheckCircle, Clock, Users, Route, RefreshCw, Filter } from 'lucide-react';
import StatCard from '../../components/ui/StatCard';
import ProgressBar from '../../components/ui/ProgressBar';
import FilterBar from '../../components/ui/FilterBar';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';

const Dashboard = () => {
  const [kpis, setKpis] = useState(null);
  const [tripStatus, setTripStatus] = useState([]);
  const [vehicleStatus, setVehicleStatus] = useState([]);
  const [allVehicles, setAllVehicles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filters, setFilters] = useState({ type: '', status: '', region: '' });

  // Region options come from the data
  const regionOptions = useMemo(() => {
    const set = new Set();
    allVehicles.forEach((v) => { if (v.region) set.add(v.region); });
    return Array.from(set).sort();
  }, [allVehicles]);

  const fetchDashboardData = useCallback(async () => {
    try {
      // Load all vehicles first (for region options)
      const vehRes = await vehicleAPI.getAll();
      setAllVehicles(vehRes.data);

      // KPIs + distributions honour the current filters (server-side)
      const kpiRes = await analyticsAPI.getDashboardKPIs(filters);
      setKpis(kpiRes.data);

      const tripRes = await analyticsAPI.getTripStatus(filters);
      setTripStatus(Array.isArray(tripRes.data) ? tripRes.data : []);

      const vsRes = await analyticsAPI.getVehicleStatus(filters);
      setVehicleStatus(Array.isArray(vsRes.data) ? vsRes.data : []);
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const id = queueMicrotask(fetchDashboardData);
    return () => clearTimeout(id);
  }, [fetchDashboardData]);

  const totalVehicles = kpis?.totalVehicles ?? 0;
  const inShopPct = totalVehicles > 0 ? Math.round(((kpis?.inShopVehicles || 0) / totalVehicles) * 100) : 0;

  const activeFilterChips = [
    filters.type ? { label: `Type: ${filters.type}`, onRemove: () => setFilters((f) => ({ ...f, type: '' })) } : null,
    filters.status ? { label: `Status: ${filters.status}`, onRemove: () => setFilters((f) => ({ ...f, status: '' })) } : null,
    filters.region ? { label: `Region: ${filters.region}`, onRemove: () => setFilters((f) => ({ ...f, region: '' })) } : null,
  ].filter(Boolean);

  // Trip status overview rows
  const tripStatusRows = tripStatus.map((t) => ({
    status: t._id,
    count: t.count,
  }));

  // Vehicle status donut data
  const vehicleStatusData = vehicleStatus.map((v) => ({ name: v._id, value: v.count }));

  if (isLoading) {
    return <div className="text-[var(--text-secondary)] py-20 text-center">Loading dashboard…</div>;
  }

  return (
    <div className="space-y-8 animate-fade-in pb-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">Dashboard</h1>
          <p className="mt-1 text-[var(--text-secondary)]">Real-time fleet overview and key metrics</p>
        </div>
        <button onClick={fetchDashboardData} className="btn-ghost" title="Refresh">
          <RefreshCw className="w-5 h-5" />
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
            {[...new Set(allVehicles.map((v) => v.type).filter(Boolean))].map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div className="relative">
          <Filter className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)]" />
          <select
            value={filters.status}
            onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}
            className="select-base pl-10 pr-9 py-2.5 text-sm text-[var(--text-primary)]"
          >
            <option value="">All Status</option>
            {['AVAILABLE', 'ON_TRIP', 'IN_SHOP', 'RETIRED'].map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
          </select>
        </div>
        <div className="relative">
          <Filter className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)]" />
          <select
            value={filters.region}
            onChange={(e) => setFilters((f) => ({ ...f, region: e.target.value }))}
            className="select-base pl-10 pr-9 py-2.5 text-sm text-[var(--text-primary)]"
          >
            <option value="">All Regions</option>
            {regionOptions.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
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
      <FilterBar activeFilters={activeFilterChips} onClear={() => setFilters({ type: '', status: '', region: '' })} />

      {/* KPI Cards (StatCard redesign) */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
        <StatCard
          icon={Truck}
          label="Total Vehicles"
          value={totalVehicles}
          hint={`${kpis?.inShopVehicles || 0} in shop`}
          progress={totalVehicles > 0 ? Math.round(((kpis?.inShopVehicles || 0) / totalVehicles) * 100) : 0}
          tone="brand"
          index={0}
        />
        <StatCard
          icon={Activity}
          label="Active"
          value={kpis?.activeVehicles || 0}
          hint="On trip"
          tone="info"
          index={1}
        />
        <StatCard
          icon={CheckCircle}
          label="Available"
          value={kpis?.availableVehicles || 0}
          tone="success"
          index={2}
        />
        <StatCard
          icon={Clock}
          label="In Shop"
          value={kpis?.inShopVehicles || 0}
          tone="warning"
          progress={inShopPct}
          hint={`${inShopPct}% of fleet`}
          index={3}
        />
        <StatCard
          icon={Route}
          label="Active Trips"
          value={kpis?.activeTrips || 0}
          tone="info"
          index={4}
        />
        <StatCard
          icon={Clock}
          label="Pending Trips"
          value={kpis?.pendingTrips || 0}
          tone="warning"
          index={5}
        />
        <StatCard
          icon={Users}
          label="Drivers On Duty"
          value={kpis?.driversOnDuty || 0}
          tone="brand"
          index={6}
        />
        <StatCard
          icon={Activity}
          label="Fleet Utilization"
          value={`${kpis?.fleetUtilization ?? 0}%`}
          progress={kpis?.fleetUtilization ?? 0}
          tone={((kpis?.fleetUtilization ?? 0) >= 70) ? 'success' : ((kpis?.fleetUtilization ?? 0) >= 40) ? 'warning' : 'danger'}
          hint="Active vehicles / total"
          index={7}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Trip Status Overview */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-[var(--card-border)] shadow-sm p-6">
          <h2 className="text-lg font-bold text-[var(--text-primary)] mb-6 flex items-center gap-3">
            <Route className="w-5 h-5 text-[var(--color-brand-600)]" />
            Trip Status Overview
          </h2>
          {tripStatusRows.length > 0 ? (
            <div className="space-y-5">
              {tripStatusRows.map((item) => {
                const total = tripStatusRows.reduce((s, i) => s + i.count, 0) || 1;
                const percentage = Math.round((item.count / total) * 100);
                return (
                  <div key={item.status}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-semibold text-[var(--text-primary)]">{item.status.replace('_', ' ')}</span>
                      <span className="text-sm font-bold text-[var(--text-primary)] tabular-nums">{item.count} trips</span>
                    </div>
                    <ProgressBar value={percentage} height="sm" showValue />
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-[var(--text-tertiary)]">No trip data available.</p>
          )}
        </div>

        {/* Vehicle Status donut */}
        <div className="bg-white rounded-2xl border border-[var(--card-border)] shadow-sm p-6">
          <h2 className="text-lg font-bold text-[var(--text-primary)] mb-6 flex items-center gap-3">
            <Truck className="w-5 h-5 text-[var(--color-brand-600)]" />
            Vehicle Status
          </h2>
          {vehicleStatusData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={vehicleStatusData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={2}>
                    {vehicleStatusData.map((entry) => (
                      <Cell key={entry.name} fill={STATUS_DOT_COLORS[entry.name]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid var(--card-border)' }} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-4 space-y-2">
                {vehicleStatusData.map((entry) => (
                  <div key={entry.name} className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 text-[var(--text-secondary)]">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: STATUS_DOT_COLORS[entry.name] }} />
                      {entry.name.replace('_', ' ')}
                    </span>
                    <span className="font-semibold text-[var(--text-primary)] tabular-nums">{entry.value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="text-sm text-[var(--text-tertiary)]">No vehicle status data.</p>
          )}
        </div>
      </div>
    </div>
  );
};

const STATUS_DOT_COLORS = {
  AVAILABLE: '#22c55e',
  ON_TRIP: '#3b82f6',
  IN_SHOP: '#f59e0b',
  RETIRED: '#71717a',
};

export default Dashboard;
