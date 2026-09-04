import { useState, useEffect, useCallback } from 'react';
import { analyticsAPI } from '../../services/api';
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
} from 'lucide-react';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import StatCard from '../../components/dashboard/StatCard';

const Dashboard = () => {
  const [kpis, setKpis] = useState(null);
  const [tripStatusDistribution, setTripStatus] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchDashboardData = useCallback(async () => {
    setIsLoading(true);
    try {
      // Only fetch KPIs - these are available to all authenticated users
      const kpiRes = await analyticsAPI.getDashboardKPIs();
      setKpis(kpiRes.data);

      // Optional: fetch trip/vehicle status analytics (may fail for some roles, silently handled)
      try {
        const tripRes = await analyticsAPI.getTripStatus();
        setTripStatus(tripRes.data || []);
      } catch {}
    } catch (err) {
      console.error('Dashboard fetch error:', err?.response?.data?.error || err.message);
      // Show the actual error from server if available
      toast.error(err?.response?.data?.error || 'Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // Calculate status percentages for vehicle status chart
  const totalVehicles = kpis?.totalVehicles || 1;
  const vehicleStats = [
    { name: 'Available', value: kpis?.availableVehicles || 0, color: '#10B981', percentage: Math.round(((kpis?.availableVehicles || 0) / totalVehicles) * 100) },
    { name: 'On Trip', value: kpis?.activeVehicles || 0, color: '#3B82F6', percentage: Math.round(((kpis?.activeVehicles || 0) / totalVehicles) * 100) },
    { name: 'In Shop', value: kpis?.inShopVehicles || 0, color: '#F59E0B', percentage: Math.round(((kpis?.inShopVehicles || 0) / totalVehicles) * 100) },
    { name: 'Retired', value: Math.max(0, totalVehicles - (kpis?.availableVehicles || 0) - (kpis?.activeVehicles || 0) - (kpis?.inShopVehicles || 0)), color: '#6B7280', percentage: 0 },
  ];
  // Recalculate retired percentage
  vehicleStats[3].percentage = Math.round(((vehicleStats[3].value) / totalVehicles) * 100);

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

  return (
    <div className="space-y-8 animate-fade-in pb-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[var(--text-main)] tracking-tight">Dashboard</h1>
          <p className="mt-1 text-[var(--text-muted)]">
            Real-time fleet overview and key metrics
          </p>
        </div>
        <button
          onClick={fetchDashboardData}
          disabled={isLoading}
          className="p-2.5 rounded-xl border border-[var(--card-border)] bg-white hover:bg-[var(--background)] transition-all duration-200 text-[var(--text-muted)] hover:text-[var(--text-main)] shadow-sm"
          title="Refresh Data"
        >
          <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
        <StatCard icon={Truck} label="Total Vehicles" value={kpis?.totalVehicles || 0} color="#64748b" />
        <StatCard icon={Activity} label="Active" value={kpis?.activeVehicles || 0} color="#3b82f6" />
        <StatCard icon={TrendingUp} label="Available" value={kpis?.availableVehicles || 0} color="#10b981" />
        <StatCard icon={Wrench} label="In Shop" value={kpis?.inShopVehicles || 0} color="#f59e0b" />
        <StatCard icon={Route} label="Active Trips" value={kpis?.activeTrips || 0} color="#3b82f6" />
        <StatCard icon={Clock} label="Pending" value={kpis?.pendingTrips || 0} color="#8b5cf6" />
        <StatCard icon={TrendingUp} label="Utilization" value={`${kpis?.fleetUtilization || 0}%`} color="#10b981" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Trip Status Distribution */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-[var(--card-border)] shadow-sm p-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold text-[var(--text-main)] flex items-center gap-3">
              <Route className="w-6 h-6 text-[var(--accent)]" />
              Trip Status Overview
            </h2>
          </div>

          {tripStatusSummary.length > 0 ? (
            <div className="space-y-6">
              {tripStatusSummary.map((item) => {
                const config = tripStatusLabels[item._id] || { label: item._id, color: '#6B7280', icon: MapPin };
                const Icon = config.icon;
                const total = tripStatusSummary.reduce((s, i) => s + i.count, 0) || 1;
                const percentage = Math.round((item.count / total) * 100);

                return (
                  <div key={item._id} className="group flex items-center gap-4 p-4 rounded-2xl bg-[var(--background)] hover:bg-white hover:shadow-md hover:border-[var(--card-border)] transition-all duration-300">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center transition-colors" style={{ backgroundColor: `${config.color}15` }}>
                      <Icon className="w-6 h-6" style={{ color: config.color }} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-semibold text-[var(--text-main)]">{config.label}</span>
                        <span className="text-sm font-bold text-[var(--accent)]">{item.count} trips</span>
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
                <Route className="w-12 h-12 text-[var(--text-muted)]/20 mx-auto" />
                <p className="text-lg font-medium text-[var(--text-muted)]">No trip data available</p>
              </div>
            </div>
          )}
        </div>

        {/* Vehicle Distribution */}
        <div className="bg-white rounded-3xl border border-[var(--card-border)] shadow-sm p-8">
          <h2 className="text-xl font-bold text-[var(--text-main)] mb-8 flex items-center gap-3">
            <Truck className="w-6 h-6 text-[var(--accent)]" />
            Vehicle Status
          </h2>

          <div className="space-y-8">
            {vehicleStats.map((item) => (
              <div key={item.name}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full shadow-sm" style={{ backgroundColor: item.color }} />
                    <span className="text-sm font-semibold text-[var(--text-main)]">{item.name}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm font-bold">
                    <span className="text-[var(--text-main)]">{item.value}</span>
                    <span className="text-[var(--text-muted)] font-normal">({item.percentage}%)</span>
                  </div>
                </div>
                <div className="h-3 rounded-full bg-[var(--card-border)] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-1000 ease-out shadow-sm"
                    style={{ width: `${item.percentage}%`, backgroundColor: item.color }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Driver Counter Card */}
          <div className="mt-10 pt-8 border-t border-[var(--card-border)]">
            <div className="flex items-center justify-between px-4 py-4 rounded-2xl bg-[var(--background)]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm">
                  <Users className="w-5 h-5 text-[var(--accent)]" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">Drivers On Duty</p>
                  <p className="text-lg font-extrabold text-[var(--text-main)] leading-tight">{kpis?.driversOnDuty || 0}</p>
                </div>
              </div>
              <div className="text-xs font-bold text-[#16a34a] bg-[#dcfce7] px-2 py-1 rounded-lg">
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