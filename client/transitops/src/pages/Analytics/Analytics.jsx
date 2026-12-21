import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { analyticsAPI } from '../../services/api';
import { toast } from 'sonner';
import {
  Truck, Route, Users, Fuel, TrendingUp, Activity, Wrench, Clock,
  Download, DollarSign,
} from 'lucide-react';
import {
  PieChart, Pie, Cell, ResponsiveContainer,
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
} from 'recharts';
import StatCard from '../../components/ui/StatCard';
import StatusBadge from '../../components/ui/StatusBadge';
import DataTable from '../../components/ui/DataTable';
import Tabs from '../../components/ui/Tabs';
import EmptyState from '../../components/ui/EmptyState';

const STATUS_COLORS = {
  AVAILABLE: '#16a34a',
  ON_TRIP: '#3b82f6',
  IN_SHOP: '#f59e0b',
  RETIRED: '#71717a',
  DRAFT: '#71717a',
  DISPATCHED: '#3b82f6',
  COMPLETED: '#16a34a',
  CANCELLED: '#ef4444',
  OFF_DUTY: '#71717a',
  SUSPENDED: '#ef4444',
};
const GRID_STROKE = '#e4e4e7';
const NEUTRAL = '#71717a';
const AXIS_TICK = { fontSize: 12, fill: 'var(--text-secondary)' };

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white rounded-xl shadow-lg border border-[var(--card-border)] p-3 text-sm">
        <p className="font-semibold text-[var(--text-primary)] mb-1">{label || payload[0].name}</p>
        {payload.map((entry, idx) => (
          <p key={idx} style={{ color: entry.color }} className="font-medium">
            {entry.name}: {typeof entry.value === 'number' ? entry.value.toLocaleString('en-IN') : entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const Donut = ({ data }) => (
  <ResponsiveContainer width="100%" height={220}>
    <PieChart>
      <Pie
        data={data}
        cx="50%"
        cy="50%"
        innerRadius={55}
        outerRadius={85}
        paddingAngle={2}
        dataKey="value"
      >
        {data.map((entry, idx) => (
          <Cell key={idx} fill={STATUS_COLORS[entry.name] || NEUTRAL} />
        ))}
      </Pie>
      <Tooltip content={<CustomTooltip />} />
      <Legend
        verticalAlign="bottom"
        height={30}
        formatter={(value) => <span className="text-xs text-[var(--text-secondary)]">{value}</span>}
      />
    </PieChart>
  </ResponsiveContainer>
);

const ChartCard = ({ title, icon: Icon, children, action }) => (
  <div className="bg-white rounded-2xl border border-[var(--card-border)] shadow-sm p-5">
    <div className="flex items-center justify-between mb-4">
      <h3 className="text-base font-bold text-[var(--text-primary)] flex items-center gap-2">
        {Icon && <Icon className="w-4 h-4" />}
        {title}
      </h3>
      {action}
    </div>
    {children}
  </div>
);

const Analytics = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [kpis, setKpis] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [vehicleStatus, setVehicleStatus] = useState([]);
  const [tripStatus, setTripStatus] = useState([]);
  const [driverStatus, setDriverStatus] = useState([]);
  const [driverAnalytics, setDriverAnalytics] = useState([]);
  const [monthlyFuel, setMonthlyFuel] = useState([]);
  const [expenseBreakdown, setExpenseBreakdown] = useState(null);
  const [showAllTop, setShowAllTop] = useState(false);
  const { isFleetManager, isFinancialAnalyst, isAdmin } = useAuth();

  const canViewFull = isFleetManager || isFinancialAnalyst || isAdmin;

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount || 0);

  const safeFetch = async (apiCall, fallback = null) => {
    try {
      const res = await apiCall;
      return res.data;
    } catch {
      return fallback;
    }
  };

  const fetchAll = useCallback(async () => {
    try {
      const [
        kpiRes,
        analyticsData,
        vehicleStatusData,
        tripStatusData,
        driverStatusData,
        driverAnalyticsData,
        monthlyFuelData,
        expenseData,
      ] = await Promise.all([
        safeFetch(analyticsAPI.getDashboardKPIs(), {}),
        safeFetch(analyticsAPI.getAnalytics(), null),
        safeFetch(analyticsAPI.getVehicleStatus(), []),
        safeFetch(analyticsAPI.getTripStatus(), []),
        safeFetch(analyticsAPI.getDriverStatus(), []),
        safeFetch(analyticsAPI.getDriverAnalytics(), []),
        safeFetch(analyticsAPI.getMonthlyFuel(), []),
        safeFetch(analyticsAPI.getExpenseBreakdown(), null),
      ]);
      setKpis(kpiRes);
      setAnalytics(analyticsData);
      setVehicleStatus(vehicleStatusData);
      setTripStatus(tripStatusData);
      setDriverStatus(driverStatusData);
      setDriverAnalytics(driverAnalyticsData);
      setMonthlyFuel((monthlyFuelData || []).map((d) => ({
        ...d,
        month: new Date(d._id.year, d._id.month - 1).toLocaleString('en-US', { month: 'short', year: '2-digit' }),
        totalFuelCost: d.totalFuelCost || 0,
        totalLiters: d.totalLiters || 0,
      })));
      setExpenseBreakdown(expenseData);
    } catch {
      // partial failures are tolerated
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const id = queueMicrotask(fetchAll);
    return () => clearTimeout(id);
  }, [fetchAll]);

  if (!canViewFull) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center max-w-md">
          <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-2">Access Restricted</h2>
          <p className="text-[var(--text-secondary)]">Only Fleet Managers and Financial Analysts can access analytics.</p>
        </div>
      </div>
    );
  }

  // ---------- derived data ----------
  const vehiclePieData = vehicleStatus.map((d) => ({ name: d._id, value: d.count }));
  const tripPieData = tripStatus.map((d) => ({ name: d._id, value: d.count }));
  const driverPieData = driverStatus.map((d) => ({ name: d._id, value: d.count }));

  const costData = (analytics?.vehicleDetails || []).slice().sort((a, b) => b.operationalCost - a.operationalCost);
  const topCostly = costData.slice(0, showAllTop ? costData.length : 5);


  const exportToCSV = (data, filename) => {
    if (!data || data.length === 0) {
      toast.error('No data to export');
      return;
    }
    const headers = Object.keys(data[0]);
    const csvContent = [
      headers.join(','),
      ...data.map((row) => headers.map((header) => {
        const value = row[header];
        if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
          return `"${value.replace(/"/g, '""')}"`;
        }
        return value;
      }).join(','))
    ].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${filename}_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    toast.success(`${filename} exported successfully`);
  };

  const handleExport = () => {
    switch (activeTab) {
      case 'overview':
        exportToCSV([
          ...vehicleStatus.map((v) => ({ Status: v._id, Count: v.count })),
          ...tripStatus.map((t) => ({ Status: t._id, Count: t.count })),
          ...driverStatus.map((d) => ({ Status: d._id, Count: d.count })),
        ], 'analytics_overview');
        break;
      case 'vehicles':
        exportToCSV(costData.map((v) => ({
          Vehicle: v.name || v.regNo,
          Type: v.type || '',
          Region: v.region || '',
          Status: v.status || '',
          TripsCompleted: v.tripsCompleted || 0,
          Distance_km: v.totalDistance || 0,
          Fuel_L: v.totalLiters || 0,
          km_per_L: v.fuelEfficiency || 0,
          Operational_Cost: v.operationalCost || 0,
          ROI_Percent: v.roi || 0,
        })), 'vehicles');
        break;
      case 'drivers':
        exportToCSV(driverAnalytics.map((d) => ({
          Driver: d.name,
          LicenseNo: d.licenseNo,
          Status: d.status,
          SafetyStatus: d.safetyStatus,
          TotalTrips: d.totalTrips || 0,
          CompletedTrips: d.completedTrips || 0,
          CancelledTrips: d.cancelledTrips || 0,
          TotalDistance_km: d.totalDistance || 0,
          TotalRevenue: d.totalRevenue || 0,
        })), 'drivers');
        break;
      case 'financial':
        exportToCSV((analytics?.vehicleDetails || []).map((v) => ({
          Vehicle: v.name || v.regNo,
          Operational_Cost: v.operationalCost || 0,
          Acquisition_Cost: v.acqCost || 0,
          ROI_Percent: v.roi || 0,
        })), 'financial');
        break;
    }
  };

  if (isLoading) {
    return <div className="text-[var(--text-secondary)] py-20 text-center">Loading analytics…</div>;
  }

  const vehicleColumns = [
    { key: 'vehicle', header: 'Vehicle', sortValue: (r) => r.name || r.regNo, render: (r) => <span className="text-sm font-medium text-[var(--text-primary)]">{r.name || r.regNo}</span> },
    { key: 'type', header: 'Type', sortValue: (r) => r.type || '', render: (r) => <span className="text-sm text-[var(--text-secondary)]">{r.type || '—'}</span> },
    { key: 'region', header: 'Region', sortValue: (r) => r.region || '', render: (r) => <span className="text-sm text-[var(--text-secondary)]">{r.region || '—'}</span> },
    { key: 'status', header: 'Status', sortValue: (r) => r.status || '', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'trips', header: 'Trips Completed', align: 'right', sortValue: (r) => r.tripsCompleted || 0, render: (r) => <span className="text-sm text-[var(--text-primary)] tabular-nums">{r.tripsCompleted || 0}</span> },
    { key: 'distance', header: 'Distance (km)', align: 'right', sortValue: (r) => r.totalDistance || 0, render: (r) => <span className="text-sm text-[var(--text-primary)] tabular-nums">{r.totalDistance || 0}</span> },
    { key: 'fuel', header: 'Fuel (L)', align: 'right', sortValue: (r) => r.totalLiters || 0, render: (r) => <span className="text-sm text-[var(--text-primary)] tabular-nums">{r.totalLiters || 0}</span> },
    { key: 'efficiency', header: 'km/L', align: 'right', sortValue: (r) => r.fuelEfficiency || 0, render: (r) => <span className="text-sm text-[var(--text-primary)] tabular-nums">{r.fuelEfficiency || 0}</span> },
    { key: 'cost', header: 'Op. Cost', align: 'right', sortValue: (r) => r.operationalCost || 0, render: (r) => <span className="text-sm font-semibold text-[var(--text-primary)] tabular-nums">{formatCurrency(r.operationalCost || 0)}</span> },
    { key: 'roi', header: 'ROI', align: 'right', sortValue: (r) => r.roi || 0, render: (r) => <span className={`text-sm font-semibold tabular-nums ${(r.roi || 0) >= 0 ? 'text-[var(--status-success)]' : 'text-[var(--status-danger)]'}`}>{r.roi ?? '—'}</span> },
  ];

  const driverColumns = [
    { key: 'name', header: 'Driver', sortValue: (r) => r.name, render: (r) => <span className="text-sm font-medium text-[var(--text-primary)]">{r.name}</span> },
    { key: 'licenseNo', header: 'License No', sortValue: (r) => r.licenseNo, render: (r) => <span className="text-sm font-mono text-[var(--text-secondary)]">{r.licenseNo}</span> },
    { key: 'status', header: 'Status', sortValue: (r) => r.status || '', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'safetyStatus', header: 'Safety', sortValue: (r) => r.safetyStatus || '', render: (r) => <StatusBadge status={r.safetyStatus} /> },
    { key: 'totalTrips', header: 'Trips', align: 'right', sortValue: (r) => r.totalTrips || 0, render: (r) => <span className="text-sm text-[var(--text-primary)] tabular-nums">{r.totalTrips || 0}</span> },
    { key: 'completed', header: 'Completed', align: 'right', sortValue: (r) => r.completedTrips || 0, render: (r) => <span className="text-sm text-[var(--text-primary)] tabular-nums">{r.completedTrips || 0}</span> },
    { key: 'cancelled', header: 'Cancelled', align: 'right', sortValue: (r) => r.cancelledTrips || 0, render: (r) => <span className="text-sm text-[var(--text-primary)] tabular-nums">{r.cancelledTrips || 0}</span> },
    { key: 'distance', header: 'Distance (km)', align: 'right', sortValue: (r) => r.totalDistance || 0, render: (r) => <span className="text-sm text-[var(--text-primary)] tabular-nums">{r.totalDistance || 0}</span> },
    { key: 'revenue', header: 'Revenue', align: 'right', sortValue: (r) => r.totalRevenue || 0, render: (r) => <span className="text-sm font-semibold text-[var(--text-primary)] tabular-nums">{formatCurrency(r.totalRevenue || 0)}</span> },
  ];

  const tabs = [
    { key: 'overview', label: 'Overview' },
    { key: 'vehicles', label: 'Vehicles' },
    { key: 'drivers', label: 'Drivers' },
    { key: 'financial', label: 'Financial' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">Fleet Analytics</h1>
          <p className="mt-1 text-[var(--text-secondary)]">Comprehensive fleet performance insights and cost analysis</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleExport} className="btn-ghost" title="Export current view as CSV">
            <Download className="w-5 h-5" />
            Export CSV
          </button>
        </div>
      </div>

      <Tabs tabs={tabs} active={activeTab} onChange={setActiveTab} />

      {/* Overview tab */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* KPI row */}
          {kpis && (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
              <StatCard icon={Truck} label="Total Vehicles" value={kpis.totalVehicles} hint={`${kpis.inShopVehicles || 0} in shop`} index={0} />
              <StatCard icon={Activity} label="Active Vehicles" value={kpis.activeVehicles} tone="info" index={1} />
              <StatCard icon={Wrench} label="In Shop" value={kpis.inShopVehicles} tone="warning" index={2} />
              <StatCard icon={Route} label="Active Trips" value={kpis.activeTrips} tone="info" index={3} />
              <StatCard icon={Clock} label="Pending Trips" value={kpis.pendingTrips} tone="warning" index={4} />
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <ChartCard title="Vehicle Status" icon={Truck}>
              {vehiclePieData.length > 0 ? <Donut data={vehiclePieData} /> : <EmptyState title="No data" hint="No vehicle status data." />}
            </ChartCard>
            <ChartCard title="Trip Status" icon={Route}>
              {tripPieData.length > 0 ? <Donut data={tripPieData} /> : <EmptyState title="No data" hint="No trip status data." />}
            </ChartCard>
            <ChartCard title="Driver Status" icon={Users}>
              {driverPieData.length > 0 ? <Donut data={driverPieData} /> : <EmptyState title="No data" hint="No driver status data." />}
            </ChartCard>
          </div>

          {/* Monthly fuel trend (dual axis) */}
          <ChartCard title="Monthly Fuel Trend (cost vs liters)" icon={Fuel}>
            {monthlyFuel.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={monthlyFuel}>
                  <CartesianGrid stroke={GRID_STROKE} strokeDasharray="3 3" />
                  <XAxis dataKey="month" tick={AXIS_TICK} />
                  <YAxis yAxisId="cost" tick={AXIS_TICK} />
                  <YAxis yAxisId="liters" orientation="right" tick={AXIS_TICK} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Line yAxisId="cost" type="monotone" dataKey="totalFuelCost" name="Fuel Cost (₹)" stroke="#f59e0b" strokeWidth={2} dot={{ r: 4 }} />
                  <Line yAxisId="liters" type="monotone" dataKey="totalLiters" name="Liters" stroke="#3b82f6" strokeWidth={2} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState title="No fuel data" hint="No fuel logs in the last 6 months." />
            )}
          </ChartCard>

          {/* Expense breakdown */}
          <ChartCard title="Expense Breakdown" icon={DollarSign}>
            {expenseBreakdown ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={[
                      { name: 'Fuel', value: expenseBreakdown.fuelCost || 0 },
                      { name: 'Toll', value: expenseBreakdown.toll || 0 },
                      { name: 'Misc', value: expenseBreakdown.other || 0 },
                    ].filter((d) => d.value > 0)} dataKey="value" nameKey="name">
                      {[{ name: 'Fuel', color: '#f59e0b' }, { name: 'Toll', color: '#3b82f6' }, { name: 'Misc', color: '#8b5cf6' }].map((c) => (
                        <Cell key={c.name} fill={c.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-2">
                  {[{ name: 'Fuel', value: expenseBreakdown.fuelCost || 0 }, { name: 'Toll', value: expenseBreakdown.toll || 0 }, { name: 'Misc', value: expenseBreakdown.other || 0 }].map((d) => (
                    <div key={d.name} className="flex items-center justify-between p-2 rounded-xl bg-[var(--background)]/50 text-sm">
                      <span className="text-[var(--text-secondary)]">{d.name}</span>
                      <span className="font-semibold text-[var(--text-primary)]">{formatCurrency(d.value)}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <EmptyState title="No expense data" hint="No expense records found." />
            )}
          </ChartCard>
        </div>
      )}

      {/* Vehicles tab */}
      {activeTab === 'vehicles' && (
        <div className="space-y-6">
          <ChartCard title="Operational Cost by Vehicle" icon={Truck}>
            {topCostly.length > 0 ? (
              <ResponsiveContainer width="100%" height={Math.max(280, topCostly.length * 46)}>
                <BarChart data={topCostly} layout="vertical" margin={{ left: 90, right: 30 }}>
                  <CartesianGrid stroke={GRID_STROKE} strokeDasharray="3 3" />
                  <XAxis type="number" tick={AXIS_TICK} />
                  <YAxis type="category" dataKey="name" tick={AXIS_TICK} width={90} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="operationalCost" name="Operational Cost" fill="#ef4444" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState title="No data" hint="No vehicle cost data." />
            )}
          </ChartCard>
          {costData.length > costData.slice(0, 5).length && (
            <button onClick={() => setShowAllTop((v) => !v)} className="btn-ghost text-sm">
              {showAllTop ? 'Show top 5' : `Show all (${costData.length})`}
            </button>
          )}
          <DataTable
            columns={vehicleColumns}
            data={costData}
            rowKey={(row) => row.vehicleId || row.regNo}
            emptyState={{ title: 'No vehicles', hint: 'No vehicle analytics available.' }}
            footerLabel={`${costData.length} vehicle${costData.length !== 1 ? 's' : ''}`}
          />
        </div>
      )}

      {/* Drivers tab */}
      {activeTab === 'drivers' && (
        <div className="space-y-6">
          <DataTable
            columns={driverColumns}
            data={driverAnalytics}
            rowKey={(row) => row.driverId}
            emptyState={{ title: 'No drivers', hint: 'No driver analytics available.' }}
            footerLabel={`${driverAnalytics.length} driver${driverAnalytics.length !== 1 ? 's' : ''}`}
          />
          <ChartCard title="Leaderboard (top 5 by total trips)" icon={Users}>
            {driverAnalytics.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={driverAnalytics.slice(0, 5)}>
                  <CartesianGrid stroke={GRID_STROKE} strokeDasharray="3 3" />
                  <XAxis dataKey="name" tick={AXIS_TICK} interval={0} angle={-15} textAnchor="end" height={50} />
                  <YAxis tick={AXIS_TICK} allowDecimals={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="totalTrips" name="Total Trips" fill="#8b5cf6" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState title="No data" hint="No driver analytics available." />
            )}
          </ChartCard>
        </div>
      )}

      {/* Financial tab */}
      {activeTab === 'financial' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <StatCard icon={Activity} label="Overall Operational Cost" value={formatCurrency(analytics?.overallOperationalCost || 0)} index={0} />
            <StatCard icon={Truck} label="Total Fleet Value" value={formatCurrency((analytics?.vehicleDetails || []).reduce((s, v) => s + (v.acqCost || 0), 0))} index={1} />
            <StatCard icon={TrendingUp} label="Avg ROI" value={analytics?.vehicleDetails?.length > 0 ? `${(analytics.vehicleDetails.reduce((s, v) => s + (v.roi || 0), 0) / analytics.vehicleDetails.length).toFixed(1)}%` : '0%'} index={2} />
          </div>

          {/* ROI by vehicle (all vehicles) */}
          <ChartCard title="ROI by Vehicle" icon={TrendingUp}>
            {analytics?.vehicleDetails?.length > 0 ? (
              <ResponsiveContainer width="100%" height={Math.max(280, (analytics.vehicleDetails || []).length * 46)}>
                <BarChart data={analytics.vehicleDetails.map((v) => ({ name: v.name || v.regNo, roi: v.roi || 0 }))} layout="vertical" margin={{ left: 90, right: 30 }}>
                  <CartesianGrid stroke={GRID_STROKE} strokeDasharray="3 3" />
                  <XAxis type="number" tick={AXIS_TICK} />
                  <YAxis type="category" dataKey="name" tick={AXIS_TICK} width={90} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="roi" name="ROI (%)" fill="#8b5cf6" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState title="No data" hint="No ROI data available." />
            )}
          </ChartCard>

          {/* Cost composition per vehicle (stacked bar in a table) */}
          <ChartCard title="Cost Composition per Vehicle" icon={Activity}>
            {analytics?.vehicleDetails?.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-[var(--card-border)] bg-[var(--background)]/50">
                      <th className="table-header">Vehicle</th>
                      <th className="table-header">Fuel</th>
                      <th className="table-header">Maintenance</th>
                      <th className="table-header">Other Expenses</th>
                      <th className="table-header-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--card-border)]">
                    {(analytics.vehicleDetails || []).map((v) => {
                      const fuel = v.fuelCost || 0;
                      const maint = v.maintCost || 0;
                      const other = v.expenses || 0;
                      const total = v.operationalCost || (fuel + maint + other);
                      return (
                        <tr key={v.vehicleId} className="hover:bg-[var(--background)]/40 transition-colors">
                          <td className="table-cell"><span className="text-sm font-medium text-[var(--text-primary)]">{v.name || v.regNo}</span></td>
                          <td className="table-cell text-sm" style={{ width: '22%' }}><div className="flex h-2 rounded-full overflow-hidden"><div style={{ width: total > 0 ? `${(fuel / total) * 100}%` : 0, backgroundColor: '#f59e0b' }} /></div>{formatCurrency(fuel)}</td>
                          <td className="table-cell text-sm" style={{ width: '22%' }}><div className="flex h-2 rounded-full overflow-hidden"><div style={{ width: total > 0 ? `${(maint / total) * 100}%` : 0, backgroundColor: '#ef4444' }} /></div>{formatCurrency(maint)}</td>
                          <td className="table-cell text-sm" style={{ width: '22%' }}><div className="flex h-2 rounded-full overflow-hidden"><div style={{ width: total > 0 ? `${(other / total) * 100}%` : 0, backgroundColor: '#3b82f6' }} /></div>{formatCurrency(other)}</td>
                          <td className="table-cell text-right text-sm font-bold text-[var(--text-primary)] tabular-nums">{formatCurrency(total)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState title="No data" hint="No vehicle cost data." />
            )}
          </ChartCard>
        </div>
      )}
    </div>
  );
};

export default Analytics;
