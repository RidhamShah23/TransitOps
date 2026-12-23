import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { analyticsAPI } from '../../services/api';
import { toast } from 'sonner';
import {
  BarChart3,
  RefreshCw,
  Truck,
  Route,
  Users,
  Fuel,
  TrendingUp,
  DollarSign,
  AlertTriangle,
  Activity,
  Wrench,
  Download,
  Clock,
} from 'lucide-react';
import {
  PieChart, Pie, Cell, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  LineChart, Line,
} from 'recharts';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ProgressBar from '../../components/ui/ProgressBar';
import StatCard from '../../components/dashboard/StatCard';
import StatusBadge from '../../components/StatusBadge';
import { SortableTh } from '../../components/ui/sorting';
import { useTableSort } from '../../components/ui/useTableSort';
import { ShowMoreButton } from '../../components/ui/ShowMore';
import { useVisibleCount } from '../../components/ui/useVisibleCount';
import { formatCurrency, formatDate } from '../../utils/format';

const PIE_COLORS = ['#729969', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6', '#6B7280', '#10B981'];
const CHART_COLORS = ['#729969', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6', '#10B981'];

const statusLabels = {
  AVAILABLE: 'Available',
  ON_TRIP: 'On Trip',
  IN_SHOP: 'In Shop',
  RETIRED: 'Retired',
  DRAFT: 'Draft',
  DISPATCHED: 'Dispatched',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
  OFF_DUTY: 'Off Duty',
  SUSPENDED: 'Suspended',
};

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

const Analytics = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [kpis, setKpis] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [vehicleStatus, setVehicleStatus] = useState([]);
  const [tripStatus, setTripStatus] = useState([]);
  const [monthlyFuel, setMonthlyFuel] = useState([]);
  const [driverStatus, setDriverStatus] = useState([]);
  const [expenseBreakdown, setExpenseBreakdown] = useState(null);
  const { isFleetManager, isFinancialAnalyst, isAdmin } = useAuth();

  const canViewFull = isFleetManager || isFinancialAnalyst || isAdmin;

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount || 0);

  // Helper to safely fetch and return data or fallback
  const safeFetch = async (apiCall, fallback = null) => {
    try {
      const res = await apiCall;
      return res.data;
    } catch {
      return fallback;
    }
  };

  const fetchAll = useCallback(async () => {
    setIsLoading(true);
    try {
      const kpiRes = await safeFetch(analyticsAPI.getDashboardKPIs(), {});
      setKpis(kpiRes);

      if (canViewFull) {
        const [
          analyticsData,
          vehicleStatusData,
          tripStatusData,
          monthlyFuelData,
          driverStatusData,
          expenseData,
        ] = await Promise.all([
          safeFetch(analyticsAPI.getAnalytics()),
          safeFetch(analyticsAPI.getVehicleStatus(), []),
          safeFetch(analyticsAPI.getTripStatus(), []),
          safeFetch(analyticsAPI.getMonthlyFuel(), []),
          safeFetch(analyticsAPI.getDriverStatus(), []),
          safeFetch(analyticsAPI.getExpenseBreakdown()),
        ]);

        setAnalytics(analyticsData);
        setVehicleStatus(vehicleStatusData);
        setTripStatus(tripStatusData);
        
        // Format monthly fuel data
        const fuelData = (monthlyFuelData || []).map((d) => ({
          ...d,
          month: new Date(d._id.year, d._id.month - 1).toLocaleString('en-US', { month: 'short', year: '2-digit' }),
          totalFuelCost: d.totalFuelCost || 0,
          totalLiters: d.totalLiters || 0,
        }));
        setMonthlyFuel(fuelData);

        setDriverStatus(driverStatusData);
        setExpenseBreakdown(expenseData);
      }
    } catch (err) {
      console.error('Failed to load some analytics:', err?.response?.data?.error || err.message);
      toast.error(err?.response?.data?.error || 'Failed to load some analytics');
    } finally {
      setIsLoading(false);
    }
  }, [canViewFull]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  if (!canViewFull) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 rounded-2xl bg-red-100 flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-8 h-8 text-red-500" />
          </div>
          <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-2">Access Restricted</h2>
          <p className="text-[var(--text-secondary)]">
            Only Fleet Managers and Financial Analysts can access analytics.
          </p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // Prepare chart data
  const vehiclePieData = vehicleStatus.map((d) => ({
    name: statusLabels[d._id] || d._id,
    value: d.count,
    color: PIE_COLORS[['AVAILABLE', 'ON_TRIP', 'IN_SHOP', 'RETIRED'].indexOf(d._id) % PIE_COLORS.length],
  }));

  const tripPieData = tripStatus.map((d) => ({
    name: statusLabels[d._id] || d._id,
    value: d.count,
    color: PIE_COLORS[['DRAFT', 'DISPATCHED', 'COMPLETED', 'CANCELLED'].indexOf(d._id) % PIE_COLORS.length],
  }));

  const driverPieData = driverStatus.map((d) => ({
    name: statusLabels[d._id] || d._id,
    value: d.count,
    color: PIE_COLORS[['AVAILABLE', 'ON_TRIP', 'OFF_DUTY', 'SUSPENDED'].indexOf(d._id) % PIE_COLORS.length],
  }));

  // Charts label their subset honestly ("Top 10"); the full sortable tables
  // below always cover every vehicle/driver in the dataset.
  const costData = (analytics?.vehicleDetails || []).map((v) => ({
    name: v.name || v.regNo,
    cost: v.operationalCost,
    efficiency: v.fuelEfficiency || 0,
    roi: v.roi || 0,
  })).sort((a, b) => b.cost - a.cost).slice(0, 10);

  const topCostlyData = (analytics?.topCostliestVehicles || []).map((v) => ({
    name: v.name || v.regNo,
    cost: v.operationalCost,
  })).slice(0, 5);

  const expensePieData = expenseBreakdown ? [
    { name: 'Fuel', value: expenseBreakdown.fuelCost || 0, color: '#F59E0B' },
    { name: 'Toll', value: expenseBreakdown.toll || 0, color: '#3B82F6' },
    { name: 'Maintenance', value: expenseBreakdown.maintenance || 0, color: '#EF4444' },
    { name: 'Misc', value: expenseBreakdown.other || 0, color: '#8B5CF6' },
  ].filter((d) => d.value > 0) : [];

  const efficiencyData = (analytics?.vehicleDetails || [])
    .filter((v) => v.fuelEfficiency > 0)
    .sort((a, b) => b.fuelEfficiency - a.fuelEfficiency)
    .slice(0, 10)
    .map((v) => ({
      name: v.name || v.regNo,
      efficiency: v.fuelEfficiency,
    }));

  const driverTripData = (analytics?.driverDetails || [])
    .map((d) => ({ name: d.name, trips: d.completedTrips || 0, distance: d.totalDistance || 0 }))
    .sort((a, b) => b.trips - a.trips)
    .slice(0, 10);

  // CSV Export functionality
  const exportToCSV = (data, filename) => {
    if (!data || data.length === 0) {
      toast.error('No data to export');
      return;
    }
    const headers = Object.keys(data[0]);
    const csvContent = [
      headers.join(','),
      ...data.map(row => headers.map(header => {
        const value = row[header];
        // Escape commas and quotes in values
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
        // Export vehicle status, trip status, driver status
        if (analytics?.vehicleDetails) {
          exportToCSV(analytics.vehicleDetails.map(v => ({
            Vehicle: v.name || v.regNo,
            Registration: v.regNo,
            Acquisition_Cost: v.acqCost,
            Operational_Cost: v.operationalCost,
            Fuel_Efficiency_km_per_L: v.fuelEfficiency,
            ROI_Percent: v.roi,
            Total_Revenue: v.totalRevenue || 0,
          })), 'fleet_overview');
        }
        break;
      case 'vehicles':
        if (costData.length > 0) {
          exportToCSV(costData.map(v => ({
            Vehicle: v.name,
            Operational_Cost: v.cost,
            Fuel_Efficiency_km_per_L: v.efficiency,
            ROI_Percent: v.roi,
          })), 'vehicle_costs');
        }
        break;
      case 'drivers':
        if (analytics?.driverDetails?.length > 0) {
          exportToCSV(analytics.driverDetails.map((d) => ({
            Driver: d.name,
            License: d.licenseNo,
            Category: d.category,
            Status: d.status,
            Safety: d.safetyStatus,
            Completed_Trips: d.completedTrips,
            Total_Trips: d.totalTrips,
            Distance_km: d.totalDistance,
            Revenue: d.totalRevenue,
          })), 'driver_analysis');
        }
        break;
      case 'financial':
        if (analytics?.vehicleDetails) {
          exportToCSV(analytics.vehicleDetails.map(v => ({
            Vehicle: v.name || v.regNo,
            Registration: v.regNo,
            Acquisition_Cost: v.acqCost,
            Operational_Cost: v.operationalCost,
            Fuel_Efficiency_km_per_L: v.fuelEfficiency,
            ROI_Percent: v.roi,
            Total_Revenue: v.totalRevenue || 0,
          })), 'financial_analysis');
        }
        break;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[var(--text-primary)] tracking-tight">Fleet Analytics</h1>
          <p className="mt-1 text-[var(--text-secondary)]">
            Comprehensive fleet performance insights and cost analysis
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleExport}
            disabled={isLoading}
            className="btn-primary"
            title="Export current view as CSV"
          >
            <Download className="w-5 h-5" />
            Export CSV
          </button>
          <button
            onClick={fetchAll}
            disabled={isLoading}
            className="btn-ghost"
            title="Refresh"
          >
            <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      {kpis && (
        <div className="grid grid-cols-2 md:grid-cols-4 2xl:grid-cols-7 gap-4">
          <StatCard icon={Truck} label="Total Vehicles" value={kpis.totalVehicles} tone="brand" sub="Registered fleet" />
          <StatCard
            icon={Activity}
            label="Active"
            value={kpis.activeVehicles}
            tone="blue"
            sub={kpis.totalVehicles > 0 ? `${Math.round((kpis.activeVehicles / kpis.totalVehicles) * 100)}% of fleet` : 'On trip now'}
            progress={kpis.totalVehicles > 0 ? (kpis.activeVehicles / kpis.totalVehicles) * 100 : 0}
          />
          <StatCard icon={TrendingUp} label="Available" value={kpis.availableVehicles} tone="green" sub="Ready to dispatch" />
          <StatCard icon={Wrench} label="In Shop" value={kpis.inShopVehicles} tone="amber" sub="Under maintenance" />
          <StatCard icon={Route} label="Active Trips" value={kpis.activeTrips} tone="blue" sub="Dispatched now" />
          <StatCard icon={Clock} label="Pending" value={kpis.pendingTrips} tone="gray" sub="Drafts awaiting dispatch" />
          <StatCard
            icon={TrendingUp}
            label="Utilization"
            value={`${kpis.fleetUtilization}%`}
            tone="brand"
            sub="Fleet on trip share"
            progress={kpis.fleetUtilization}
          />
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-2xl bg-[var(--color-surface-100)] border border-[var(--card-border)] w-fit">
        <button
          onClick={() => setActiveTab('overview')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 ${
            activeTab === 'overview'
              ? 'bg-white text-[var(--color-brand-700)] shadow-sm'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          Overview
        </button>
        <button
          onClick={() => setActiveTab('vehicles')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 ${
            activeTab === 'vehicles'
              ? 'bg-white text-[var(--color-brand-700)] shadow-sm'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Truck className="w-4 h-4" />
          Vehicles
        </button>
        <button
          onClick={() => setActiveTab('financial')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 ${
            activeTab === 'financial'
              ? 'bg-white text-[var(--color-brand-700)] shadow-sm'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <DollarSign className="w-4 h-4" />
          Financial
        </button>
        <button
          onClick={() => setActiveTab('drivers')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 ${
            activeTab === 'drivers'
              ? 'bg-white text-[var(--color-brand-700)] shadow-sm'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Users className="w-4 h-4" />
          Drivers
        </button>
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Pie Charts Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Vehicle Status */}
            <ChartCard title="Vehicle Status" icon={Truck}>
              {vehiclePieData.length > 0 ? (
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie
                      data={vehiclePieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={90}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {vehiclePieData.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color || PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                    <Legend
                      verticalAlign="bottom"
                      height={36}
                      formatter={(value) => <span className="text-xs text-[var(--text-muted)]">{value}</span>}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <EmptyChart />
              )}
            </ChartCard>

            {/* Trip Status */}
            <ChartCard title="Trip Status" icon={Route}>
              {tripPieData.length > 0 ? (
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie
                      data={tripPieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={90}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {tripPieData.map((entry, idx) => (
                        <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                    <Legend
                      verticalAlign="bottom"
                      height={36}
                      formatter={(value) => <span className="text-xs text-[var(--text-muted)]">{value}</span>}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <EmptyChart />
              )}
            </ChartCard>

            {/* Driver Status */}
            <ChartCard title="Driver Status" icon={Users}>
              {driverPieData.length > 0 ? (
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie
                      data={driverPieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={90}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {driverPieData.map((entry, idx) => (
                        <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                    <Legend
                      verticalAlign="bottom"
                      height={36}
                      formatter={(value) => <span className="text-xs text-[var(--text-muted)]">{value}</span>}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <EmptyChart />
              )}
            </ChartCard>
          </div>

          {/* Monthly Fuel Trend */}
          <ChartCard title="Monthly Fuel Cost Trend" icon={Fuel}>
            {monthlyFuel.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={monthlyFuel}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--card)" />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'var(--text)' }} />
                  <YAxis tick={{ fontSize: 12, fill: 'var(--text)' }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="totalFuelCost"
                    name="Fuel Cost (₹)"
                    stroke="#F59E0B"
                    strokeWidth={2}
                    dot={{ fill: '#F59E0B', r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="totalLiters"
                    name="Liters"
                    stroke="#3B82F6"
                    strokeWidth={2}
                    dot={{ fill: '#3B82F6', r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChart message="No fuel data for the last 6 months" />
            )}
          </ChartCard>

          {/* Expense Breakdown */}
          <ChartCard title="Expense Breakdown" icon={DollarSign}>
            {expensePieData.some((d) => d.value > 0) ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie
                      data={expensePieData}
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {expensePieData.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-3">
                  {expensePieData.map((entry) => (
                    <div key={entry.name} className="flex items-center justify-between p-3 rounded-xl bg-[var(--background)]/50">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} />
                        <span className="text-sm font-medium text-[var(--text-main)]">{entry.name}</span>
                      </div>
                      <span className="text-sm font-bold text-[var(--text-main)]">{formatCurrency(entry.value)}</span>
                    </div>
                  ))}
                  <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--primary)]/5">
                    <span className="text-sm font-bold text-[var(--text-main)]">Total</span>
                    <span className="text-sm font-bold text-[var(--accent)]">
                      {formatCurrency(expensePieData.reduce((s, e) => s + e.value, 0))}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <EmptyChart message="No expense data available" />
            )}
          </ChartCard>
        </div>
      )}

      {activeTab === 'vehicles' && (
        <div className="space-y-6">
          {/* Operational Cost by Vehicle */}
          <ChartCard title="Top 10 Vehicles by Operational Cost" icon={Truck}>
            {costData.length > 0 ? (
              <ResponsiveContainer width="100%" height={Math.max(300, costData.length * 50)}>
                <BarChart data={costData} layout="vertical" margin={{ left: 80, right: 30 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--card)" />
                  <XAxis type="number" tick={{ fontSize: 12, fill: 'var(--text)' }} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: 'var(--text)' }} width={80} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="cost" name="Operational Cost" fill="#EF4444" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChart message="No vehicle cost data available" />
            )}
          </ChartCard>

          {/* Fuel Efficiency */}
          <ChartCard title="Top 10 Fuel Efficiency (km/L)" icon={Fuel}>
            {efficiencyData.length > 0 ? (
              <ResponsiveContainer width="100%" height={Math.max(300, efficiencyData.length * 50)}>
                <BarChart data={efficiencyData} layout="vertical" margin={{ left: 80, right: 30 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--card)" />
                  <XAxis type="number" tick={{ fontSize: 12, fill: 'var(--text)' }} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: 'var(--text)' }} width={80} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="efficiency" name="km/L" fill="#10B981" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChart message="No trip distance or fuel data to calculate efficiency" />
            )}
          </ChartCard>

          {/* Top Costliest Vehicles */}
          <ChartCard title="Top Costliest Vehicles" icon={AlertTriangle}>
            {topCostlyData.length > 0 ? (
              <div className="space-y-3">
                {topCostlyData.map((v, idx) => (
                  <div key={idx} className="flex items-center gap-4 p-3 rounded-xl bg-[var(--background)]/50">
                    <div className="w-8 h-8 rounded-lg bg-red-100 flex items-center justify-center text-sm font-bold text-red-600">
                      #{idx + 1}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-[var(--text-main)]">{v.name}</p>
                      <ProgressBar
                        value={Math.min(100, (v.cost / Math.max(...topCostlyData.map((x) => x.cost))) * 100)}
                        tone="red"
                        label={`${v.name} relative cost`}
                        className="mt-2"
                      />
                    </div>
                    <span className="text-sm font-bold text-red-500">{formatCurrency(v.cost)}</span>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyChart message="No operational cost data" />
            )}
          </ChartCard>
        </div>
      )}

      {activeTab === 'drivers' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard icon={Users} label="Total Drivers" value={(analytics?.driverDetails || []).length} tone="brand" sub="Full roster" />
            <StatCard
              icon={Route}
              label="Completed Trips"
              value={(analytics?.driverDetails || []).reduce((s, d) => s + (d.completedTrips || 0), 0)}
              tone="green"
              sub="Across all drivers"
            />
            <StatCard
              icon={Activity}
              label="Distance Covered"
              value={`${((analytics?.driverDetails || []).reduce((s, d) => s + (d.totalDistance || 0), 0)).toLocaleString('en-IN')} km`}
              tone="blue"
              sub="Completed trips"
            />
            <StatCard
              icon={AlertTriangle}
              label="Expired Licenses"
              value={(analytics?.driverDetails || []).filter((d) => new Date(d.expiry) < new Date()).length}
              tone="red"
              sub="Cannot be assigned"
            />
          </div>

          <ChartCard title="Top 10 Drivers by Completed Trips" icon={Users}>
            {driverTripData.length > 0 && driverTripData.some((d) => d.trips > 0) ? (
              <ResponsiveContainer width="100%" height={Math.max(280, driverTripData.length * 44)}>
                <BarChart data={driverTripData} layout="vertical" margin={{ left: 90, right: 30 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--card-border)" />
                  <XAxis type="number" tick={{ fontSize: 12, fill: 'var(--text-tertiary)' }} allowDecimals={false} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} width={90} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="trips" name="Completed trips" fill="#16a34a" radius={[0, 4, 4, 0]} />
                  <Bar dataKey="distance" name="Distance (km)" fill="#3b82f6" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChart message="No completed trips recorded for drivers yet" />
            )}
          </ChartCard>

          <ChartCard title="All Drivers — Trip Performance" icon={Users}>
            <DriverAnalyticsTable drivers={analytics?.driverDetails || []} />
          </ChartCard>
        </div>
      )}

      {activeTab === 'financial' && (
        <div className="space-y-6">
          {/* Overall Cost Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <StatCard icon={Activity} label="Overall Operational Cost" value={formatCurrency(analytics?.overallOperationalCost || 0)} tone="red" sub="Fuel + maintenance + expenses, all vehicles" />
            <StatCard icon={Truck} label="Total Fleet Value" value={formatCurrency((analytics?.vehicleDetails || []).reduce((s, v) => s + (v.acqCost || 0), 0))} tone="brand" sub="Sum of acquisition costs" />
            <StatCard icon={TrendingUp} label="Avg ROI" value={analytics?.vehicleDetails?.length > 0 ? `${(analytics.vehicleDetails.reduce((s, v) => s + (v.roi || 0), 0) / analytics.vehicleDetails.length).toFixed(1)}%` : '0%'} tone="violet" sub="Mean across all vehicles" />
          </div>

          {/* ROI by Vehicle */}
          <ChartCard title="ROI by Vehicle (all vehicles)" icon={TrendingUp}>
            {analytics?.vehicleDetails?.length > 0 ? (
              <ResponsiveContainer width="100%" height={Math.max(300, analytics.vehicleDetails.length * 45)}>
                <BarChart
                  data={analytics.vehicleDetails.map((v) => ({
                    name: v.name || v.regNo,
                    roi: v.roi || 0,
                  }))}
                  layout="vertical"
                  margin={{ left: 80, right: 30 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--card)" />
                  <XAxis type="number" tick={{ fontSize: 12, fill: 'var(--text)' }} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: 'var(--text)' }} width={80} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="roi" name="ROI (%)" fill="#8B5CF6" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChart message="No ROI data available" />
            )}
          </ChartCard>

          {/* Per Vehicle Details Table */}
          <ChartCard title="Vehicle-wise Cost Breakdown (all vehicles)" icon={Activity}>
            <VehicleCostTable vehicles={analytics?.vehicleDetails || []} />
          </ChartCard>
        </div>
      )}
    </div>
  );
};

/** Full-fleet vehicle cost table: sortable headers + incremental show-more. */
const VehicleCostTable = ({ vehicles }) => {
  const accessors = {
    name: (v) => v.name || v.regNo,
    regNo: (v) => v.regNo,
    type: (v) => v.type,
    region: (v) => v.region,
    acqCost: (v) => v.acqCost,
    operationalCost: (v) => v.operationalCost,
    fuelEfficiency: (v) => v.fuelEfficiency,
    roi: (v) => v.roi,
    totalRevenue: (v) => v.totalRevenue,
  };
  const { sorted, sort, toggleSort } = useTableSort(vehicles, accessors);
  const { visible, hasMore, remaining, showMore } = useVisibleCount(sorted, 10);

  if (!vehicles.length) return <EmptyChart message="No vehicle detail data" />;

  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px]">
          <thead>
            <tr className="border-b border-[var(--card-border)] bg-[var(--background)]/60">
              <SortableTh sortKey="name" sort={sort} onSort={toggleSort}>Vehicle</SortableTh>
              <SortableTh sortKey="type" sort={sort} onSort={toggleSort}>Type / Region</SortableTh>
              <SortableTh sortKey="acqCost" sort={sort} onSort={toggleSort} align="right">Acq. Cost</SortableTh>
              <SortableTh sortKey="operationalCost" sort={sort} onSort={toggleSort} align="right">Op. Cost</SortableTh>
              <SortableTh sortKey="fuelEfficiency" sort={sort} onSort={toggleSort} align="right">Fuel Eff.</SortableTh>
              <SortableTh sortKey="totalRevenue" sort={sort} onSort={toggleSort} align="right">Revenue</SortableTh>
              <SortableTh sortKey="roi" sort={sort} onSort={toggleSort} align="right">ROI</SortableTh>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--card-border)]">
            {visible.map((v) => (
              <tr key={v.vehicleId} className="hover:bg-[var(--color-brand-50)]/50 transition-colors">
                <td className="table-cell">
                  <span className="text-sm font-semibold text-[var(--text-primary)]">{v.name || v.regNo}</span>
                  <span className="block text-xs font-mono text-[var(--text-tertiary)] mt-0.5">{v.regNo}</span>
                </td>
                <td className="table-cell">
                  <span className="text-sm text-[var(--text-secondary)]">{v.type || '—'}</span>
                  {v.region && <span className="block text-xs text-[var(--text-tertiary)]">{v.region}</span>}
                </td>
                <td className="table-cell text-right text-sm text-[var(--text-secondary)] tabular-nums">{formatCurrency(v.acqCost)}</td>
                <td className="table-cell text-right text-sm font-semibold text-[var(--text-primary)] tabular-nums">{formatCurrency(v.operationalCost)}</td>
                <td className="table-cell text-right text-sm text-[var(--text-secondary)] tabular-nums">{v.fuelEfficiency ? `${v.fuelEfficiency} km/L` : '—'}</td>
                <td className="table-cell text-right text-sm text-[var(--text-secondary)] tabular-nums">{formatCurrency(v.totalRevenue)}</td>
                <td className="table-cell text-right">
                  <span className={`text-sm font-bold tabular-nums ${v.roi >= 0 ? 'text-[var(--status-success)]' : 'text-[var(--status-danger)]'}`}>
                    {v.roi}%
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ShowMoreButton hasMore={hasMore} remaining={remaining} shown={visible.length} total={vehicles.length} onShowMore={showMore} noun="vehicles" />
    </div>
  );
};

/** Full-roster driver performance table. */
const DriverAnalyticsTable = ({ drivers }) => {
  const accessors = {
    name: (d) => d.name,
    licenseNo: (d) => d.licenseNo,
    expiry: (d) => d.expiry,
    completedTrips: (d) => d.completedTrips,
    totalDistance: (d) => d.totalDistance,
    totalRevenue: (d) => d.totalRevenue,
    status: (d) => d.status,
  };
  const { sorted, sort, toggleSort } = useTableSort(drivers, accessors);
  const { visible, hasMore, remaining, showMore } = useVisibleCount(sorted, 10);

  if (!drivers.length) return <EmptyChart message="No driver data available" />;

  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px]">
          <thead>
            <tr className="border-b border-[var(--card-border)] bg-[var(--background)]/60">
              <SortableTh sortKey="name" sort={sort} onSort={toggleSort}>Driver</SortableTh>
              <SortableTh sortKey="licenseNo" sort={sort} onSort={toggleSort}>License</SortableTh>
              <SortableTh sortKey="expiry" sort={sort} onSort={toggleSort}>Expiry</SortableTh>
              <SortableTh sortKey="completedTrips" sort={sort} onSort={toggleSort} align="right">Completed</SortableTh>
              <SortableTh sortKey="totalDistance" sort={sort} onSort={toggleSort} align="right">Distance</SortableTh>
              <SortableTh sortKey="totalRevenue" sort={sort} onSort={toggleSort} align="right">Revenue</SortableTh>
              <SortableTh sortKey="status" sort={sort} onSort={toggleSort}>Status</SortableTh>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--card-border)]">
            {visible.map((d) => {
              const expired = new Date(d.expiry) < new Date();
              return (
                <tr key={d.driverId} className="hover:bg-[var(--color-brand-50)]/50 transition-colors">
                  <td className="table-cell">
                    <span className="text-sm font-semibold text-[var(--text-primary)]">{d.name}</span>
                    <span className="block text-xs text-[var(--text-tertiary)]">{d.category} · {d.safetyStatus}</span>
                  </td>
                  <td className="table-cell">
                    <code className="text-[13px] font-mono text-[var(--text-secondary)]">{d.licenseNo}</code>
                  </td>
                  <td className="table-cell">
                    <span className={`text-sm tabular-nums ${expired ? 'text-red-600 font-semibold' : 'text-[var(--text-secondary)]'}`}>
                      {formatDate(d.expiry)}{expired ? ' (expired)' : ''}
                    </span>
                  </td>
                  <td className="table-cell text-right text-sm font-semibold text-[var(--text-primary)] tabular-nums">{d.completedTrips}</td>
                  <td className="table-cell text-right text-sm text-[var(--text-secondary)] tabular-nums">{formatNumberSafe(d.totalDistance)} km</td>
                  <td className="table-cell text-right text-sm text-[var(--text-secondary)] tabular-nums">{formatCurrency(d.totalRevenue)}</td>
                  <td className="table-cell"><StatusBadge status={d.status} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <ShowMoreButton hasMore={hasMore} remaining={remaining} shown={visible.length} total={drivers.length} onShowMore={showMore} noun="drivers" />
    </div>
  );
};

const formatNumberSafe = (n) => new Intl.NumberFormat('en-IN').format(n || 0);

const KpiCard = ({ icon: Icon, label, value }) => (
  <StatCard icon={Icon} label={label} value={value} />
);

const ChartCard = ({ title, icon: Icon, children }) => (
  <div className="bg-white rounded-3xl border border-[var(--card-border)] shadow-sm p-6">
    <div className="flex items-center gap-2 mb-4">
      {Icon && <Icon className="w-5 h-5 text-[var(--color-brand-600)]" />}
      <h3 className="text-base font-semibold text-[var(--text-primary)]">{title}</h3>
    </div>
    {children}
  </div>
);

const EmptyChart = ({ message = 'No data available' }) => (
  <div className="flex items-center justify-center py-12">
    <div className="text-center">
      <BarChart3 className="w-8 h-8 text-[var(--text-quaternary)] mx-auto mb-2" />
      <p className="text-sm text-[var(--text-tertiary)]">{message}</p>
    </div>
  </div>
);

export default Analytics;
