import { MapPin, Eye } from 'lucide-react';
import StatusBadge from '../../../components/StatusBadge';
import EmptyState from '../../../components/ui/EmptyState';
import { SortableTh } from '../../../components/ui/sorting';
import { useTableSort } from '../../../components/ui/useTableSort';
import { ShowMoreButton } from '../../../components/ui/ShowMore';
import { useVisibleCount } from '../../../components/ui/useVisibleCount';
import { formatNumber } from '../../../utils/format';

const TripTable = ({ trips, onViewDetails }) => {
  const accessors = {
    tripNo: (t) => t.tripNo,
    route: (t) => `${t.source} ${t.destination}`,
    vehicle: (t) => t.vehicle?.name || t.vehicle?.regNo,
    driver: (t) => t.driver?.name,
    cargoWeight: (t) => t.cargoWeight,
    plannedDistance: (t) => t.plannedDistance,
    status: (t) => t.status,
    createdAt: (t) => t.createdAt,
  };
  const { sorted, sort, toggleSort } = useTableSort(trips, accessors);
  const { visible, hasMore, remaining, showMore } = useVisibleCount(sorted, 10);

  if (trips.length === 0) {
    return (
      <EmptyState
        icon={MapPin}
        title="No Trips Found"
        message="No trips match the current filters. Create a trip to get started."
      />
    );
  }

  return (
    <div className="bg-white rounded-3xl border border-[var(--card-border)] shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[920px]">
          <thead>
            <tr className="border-b border-[var(--card-border)] bg-[var(--background)]/60">
              <SortableTh sortKey="tripNo" sort={sort} onSort={toggleSort}>Trip No</SortableTh>
              <SortableTh sortKey="route" sort={sort} onSort={toggleSort}>Route</SortableTh>
              <SortableTh sortKey="vehicle" sort={sort} onSort={toggleSort}>Vehicle</SortableTh>
              <SortableTh sortKey="driver" sort={sort} onSort={toggleSort}>Driver</SortableTh>
              <SortableTh sortKey="cargoWeight" sort={sort} onSort={toggleSort} align="right">Cargo</SortableTh>
              <SortableTh sortKey="plannedDistance" sort={sort} onSort={toggleSort} align="right">Distance</SortableTh>
              <SortableTh sortKey="status" sort={sort} onSort={toggleSort}>Status</SortableTh>
              <th className="table-header-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--card-border)]">
            {visible.map((trip) => {
              const vehicleName = trip.vehicle?.name || trip.vehicle?.regNo || '—';
              const vehicleReg = trip.vehicle?.regNo && trip.vehicle?.name ? trip.vehicle.regNo : null;
              const driverName = trip.driver?.name || '—';
              return (
                <tr
                  key={trip._id}
                  onClick={() => onViewDetails(trip)}
                  className="hover:bg-[var(--color-brand-50)]/50 transition-colors duration-150 cursor-pointer"
                >
                  <td className="table-cell">
                    <code className="text-[13px] font-mono font-bold text-[var(--text-primary)] bg-[var(--background)] border border-[var(--card-border)] px-2.5 py-1 rounded-lg whitespace-nowrap">
                      {trip.tripNo}
                    </code>
                  </td>
                  <td className="table-cell">
                    <span className="text-sm font-medium text-[var(--text-primary)] whitespace-nowrap" title={`${trip.source} → ${trip.destination}`}>
                      {trip.source} <span className="text-[var(--text-tertiary)]">→</span> {trip.destination}
                    </span>
                  </td>
                  <td className="table-cell">
                    <div className="min-w-0">
                      <span className="text-sm font-medium text-[var(--text-primary)] truncate block max-w-[170px]">{vehicleName}</span>
                      {vehicleReg && <span className="text-xs text-[var(--text-tertiary)] font-mono">{vehicleReg}</span>}
                    </div>
                  </td>
                  <td className="table-cell">
                    <span className="text-sm text-[var(--text-secondary)] whitespace-nowrap">{driverName}</span>
                  </td>
                  <td className="table-cell text-right">
                    <span className="text-sm text-[var(--text-secondary)] tabular-nums whitespace-nowrap">{formatNumber(trip.cargoWeight)} kg</span>
                  </td>
                  <td className="table-cell text-right">
                    <span className="text-sm text-[var(--text-secondary)] tabular-nums whitespace-nowrap">{formatNumber(trip.plannedDistance)} km</span>
                  </td>
                  <td className="table-cell">
                    <StatusBadge status={trip.status} />
                  </td>
                  <td className="table-cell text-right">
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); onViewDetails(trip); }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[var(--color-brand-700)] bg-[var(--color-brand-50)] border border-[var(--color-brand-100)] hover:bg-[var(--color-brand-100)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                      title="View trip details"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Details
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <ShowMoreButton hasMore={hasMore} remaining={remaining} shown={visible.length} total={trips.length} onShowMore={showMore} noun="trips" />
    </div>
  );
};

export default TripTable;
