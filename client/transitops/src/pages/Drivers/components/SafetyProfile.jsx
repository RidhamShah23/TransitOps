import { useState } from 'react';
import { ShieldCheck, AlertTriangle, Clock, Timer, Ban, TrendingUp } from 'lucide-react';
import StatCard from '../../../components/ui/StatCard';
import DataTable from '../../../components/ui/DataTable';
import StatusBadge from '../../../components/ui/StatusBadge';
import Avatar from '../../../components/ui/Avatar';
import DriverProfileDrawer from './DriverProfileDrawer';

const daysLeft = (expiry) => Math.ceil((new Date(expiry).getTime() - Date.now()) / 86400000);

const licenceState = (driver) => {
  const d = daysLeft(driver.expiry);
  if (d < 0) return { label: 'Expired', tone: 'danger' };
  if (d < 30) return { label: `${d}d left`, tone: 'warning' };
  if (d < 90) return { label: `${d}d left`, tone: 'info' };
  return { label: 'Valid', tone: 'success' };
};

const DriverSafetyProfile = ({ drivers, onEdit, canManage, onSelectDriver }) => {
  const [selectedId, setSelectedId] = useState(null);
  const selectedDriver = drivers.find((d) => d._id === selectedId) || null;

  const total = drivers.length;
  const safeCount = drivers.filter((d) => d.safetyStatus === 'Good' || d.safetyStatus === 'Average').length;
  const needsAttention = drivers.filter((d) => d.safetyStatus === 'Poor').length;
  const expiredLicenses = drivers.filter((d) => daysLeft(d.expiry) < 0).length;
  const expiringSoon = drivers.filter((d) => daysLeft(d.expiry) >= 0 && daysLeft(d.expiry) < 30).length;
  const suspended = drivers.filter((d) => d.status === 'SUSPENDED').length;
  const totalTrips = drivers.reduce((s, d) => s + (d.tripCompleted || 0), 0);

  const columns = [
    {
      key: 'driver',
      header: 'Driver',
      sortValue: (r) => r.name,
      render: (row) => (
        <div className="flex items-center gap-3">
          <Avatar name={row.name} />
          <div>
            <p className="text-sm font-semibold text-[var(--text-primary)]">{row.name}</p>
            <p className="text-xs text-[var(--text-tertiary)]">{row.category}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'safetyStatus',
      header: 'Safety Status',
      sortValue: (r) => r.safetyStatus || '',
      render: (row) => <StatusBadge status={row.safetyStatus} />,
    },
    {
      key: 'licence',
      header: 'Licence Validity',
      sortValue: (r) => new Date(r.expiry).getTime(),
      render: (row) => {
        const state = licenceState(row);
        return (
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${
            state.tone === 'danger'
              ? 'bg-[var(--status-danger-soft)] text-[var(--status-danger)] border-[var(--status-danger-border)]'
              : state.tone === 'warning'
              ? 'bg-[var(--status-warning-soft)] text-[var(--status-warning)] border-[var(--status-warning-border)]'
              : state.tone === 'info'
              ? 'bg-[var(--status-info-soft)] text-[var(--status-info)] border-[var(--status-info-border)]'
              : 'bg-[var(--status-success-soft)] text-[var(--status-success)] border-[var(--status-success-border)]'
          }`}>
            {state.label}
          </span>
        );
      },
    },
    {
      key: 'trips',
      header: 'Trips',
      align: 'right',
      sortValue: (r) => r.tripCompleted || 0,
      render: (row) => <span className="text-sm font-semibold text-[var(--text-primary)] tabular-nums">{row.tripCompleted || 0}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      sortValue: (r) => r.status || '',
      render: (row) => <StatusBadge status={row.status} />,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top summary StatCards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <StatCard
          icon={ShieldCheck}
          label="Safe Drivers"
          value={safeCount}
          tone="success"
          progress={total > 0 ? Math.round((safeCount / total) * 100) : 0}
          hint={`${total ? Math.round((safeCount / total) * 100) : 0}% of drivers`}
          index={0}
        />
        <StatCard
          icon={AlertTriangle}
          label="Needs Attention"
          value={needsAttention}
          tone="danger"
          hint="Poor safety rating"
          index={1}
        />
        <StatCard
          icon={Clock}
          label="Expired Licenses"
          value={expiredLicenses}
          tone="danger"
          hint="License no longer valid"
          index={2}
        />
        <StatCard
          icon={Timer}
          label="Expiring in 30 Days"
          value={expiringSoon}
          tone="warning"
          hint="Renewal recommended"
          index={3}
        />
        <StatCard
          icon={Ban}
          label="Suspended"
          value={suspended}
          tone="neutral"
          hint="Driver suspended"
          index={4}
        />
        <StatCard
          icon={TrendingUp}
          label="Total Trips"
          value={totalTrips}
          tone="brand"
          hint="Trips completed by drivers"
          index={5}
        />
      </div>

      {/* Compliance table (sortable via header clicks) */}
      <div className="bg-white rounded-2xl border border-[var(--card-border)] shadow-sm overflow-hidden">
        <DataTable
          columns={columns}
          data={drivers}
          rowKey={(row) => row._id}
          onRowClick={onSelectDriver ? (row) => onSelectDriver(row) : undefined}
          emptyState={{ title: 'No drivers', hint: 'Try adjusting your search or filters.' }}
          footerLabel={`${drivers.length} driver${drivers.length !== 1 ? 's' : ''}`}
        />
      </div>

      {/* Selected driver details (row click) */}
      {selectedDriver && (
        <DriverProfileDrawer
          driver={selectedDriver}
          onClose={() => setSelectedId(null)}
          onEdit={canManage ? onEdit : undefined}
          canManage={canManage}
        />
      )}
    </div>
  );
};

export default DriverSafetyProfile;
