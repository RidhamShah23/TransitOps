
import { MapPin, Package, Gauge } from 'lucide-react';
import DataTable from '../../../components/ui/DataTable';
import StatusBadge from '../../../components/ui/StatusBadge';

const TripTable = ({ trips, onViewDetails, canManage }) => {
  const columns = [
    {
      key: 'tripNo',
      header: 'Trip No',
      sortValue: (r) => r.tripNo,
      render: (row) => <code className="text-sm font-mono text-[var(--text-primary)] bg-[var(--background)] px-2 py-1 rounded-lg">{row.tripNo}</code>,
    },
    {
      key: 'route',
      header: 'Route',
      sortValue: (r) => `${r.source} → ${r.destination}`,
      render: (row) => (
        <div className="flex items-center gap-2 max-w-[180px]">
          <MapPin className="w-4 h-4 text-[var(--text-tertiary)] shrink-0" />
          <span className="text-sm text-[var(--text-primary)] truncate" title={`${row.source} → ${row.destination}`}>
            {row.source} → {row.destination}
          </span>
        </div>
      ),
    },
    {
      key: 'vehicle',
      header: 'Vehicle',
      sortValue: (r) => r.vehicle?.name || '',
      render: (row) => (
        <span className="text-sm text-[var(--text-primary)]">{row.vehicle?.name || '—'}</span>
      ),
    },
    {
      key: 'driver',
      header: 'Driver',
      sortValue: (r) => r.driver?.name || '',
      render: (row) => <span className="text-sm text-[var(--text-secondary)]">{row.driver?.name || '—'}</span>,
    },
    {
      key: 'cargoWeight',
      header: 'Cargo',
      align: 'right',
      sortValue: (r) => r.cargoWeight || 0,
      render: (row) => (
        <div className="flex items-center justify-end gap-1.5">
          <Package className="w-4 h-4 text-[var(--text-tertiary)]" />
          <span className="text-sm text-[var(--text-primary)] tabular-nums">{row.cargoWeight} kg</span>
        </div>
      ),
    },
    {
      key: 'plannedDistance',
      header: 'Distance',
      align: 'right',
      sortValue: (r) => r.plannedDistance || 0,
      render: (row) => (
        <div className="flex items-center justify-end gap-1.5">
          <Gauge className="w-4 h-4 text-[var(--text-tertiary)]" />
          <span className="text-sm text-[var(--text-primary)] tabular-nums">{row.plannedDistance} km</span>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortValue: (r) => r.status || '',
      render: (row) => <StatusBadge status={row.status} />,
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={trips}
      rowKey={(row) => row._id}
      onRowClick={onViewDetails}
      renderActions={canManage ? (row) => (
        <div className="flex items-center justify-end gap-2">
          {(row.status === 'DRAFT') && (
            <button
              onClick={(e) => { e.stopPropagation(); onViewDetails(row); }}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 transition-colors"
              title="Dispatch"
            >
              Dispatch
            </button>
          )}
          {(row.status === 'DRAFT' || row.status === 'DISPATCHED') && (
            <button
              onClick={(e) => { e.stopPropagation(); onViewDetails(row); }}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold text-red-500 bg-red-50 hover:bg-red-100 transition-colors"
              title="Cancel"
            >
              Cancel
            </button>
          )}
        </div>
      ) : undefined}
      emptyState={{ title: 'No trips', hint: 'Try adjusting your search or filters.' }}
      footerLabel={`${trips.length} trip${trips.length !== 1 ? 's' : ''}`}
    />
  );
};

export default TripTable;
