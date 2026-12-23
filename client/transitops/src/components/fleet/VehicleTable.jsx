import { Pencil, Trash2, Truck } from 'lucide-react';
import StatusBadge from '../StatusBadge';
import EmptyState from '../ui/EmptyState';
import { SortableTh } from '../ui/sorting';
import { useTableSort } from '../ui/useTableSort';
import { ShowMoreButton } from '../ui/ShowMore';
import { useVisibleCount } from '../ui/useVisibleCount';
import { formatCurrency, formatNumber } from '../../utils/format';

const VehicleTable = ({ vehicles, onEdit, onDelete, onView, canManage }) => {
  const accessors = {
    regNo: (v) => v.regNo,
    name: (v) => v.name,
    type: (v) => v.type,
    capacity: (v) => v.capacity,
    odometer: (v) => v.odometer,
    acqCost: (v) => v.acqCost,
    status: (v) => v.status,
  };
  const { sorted, sort, toggleSort } = useTableSort(vehicles, accessors);
  const { visible, hasMore, remaining, showMore } = useVisibleCount(sorted, 10);

  if (vehicles.length === 0) {
    return (
      <EmptyState
        icon={Truck}
        title="No Vehicles Found"
        message="No vehicles match the current filters. Add a vehicle or clear the filters to see the fleet."
      />
    );
  }

  return (
    <div className="bg-white rounded-3xl border border-[var(--card-border)] shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px]">
          <thead>
            <tr className="border-b border-[var(--card-border)] bg-[var(--background)]/60">
              <SortableTh sortKey="regNo" sort={sort} onSort={toggleSort}>Registration</SortableTh>
              <SortableTh sortKey="name" sort={sort} onSort={toggleSort}>Vehicle</SortableTh>
              <SortableTh sortKey="type" sort={sort} onSort={toggleSort}>Type</SortableTh>
              <SortableTh sortKey="capacity" sort={sort} onSort={toggleSort} align="right">Capacity</SortableTh>
              <SortableTh sortKey="odometer" sort={sort} onSort={toggleSort} align="right">Odometer</SortableTh>
              <SortableTh sortKey="acqCost" sort={sort} onSort={toggleSort} align="right">Acquisition Cost</SortableTh>
              <SortableTh sortKey="status" sort={sort} onSort={toggleSort}>Status</SortableTh>
              {canManage && <th className="table-header-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--card-border)]">
            {visible.map((vehicle) => (
              <tr
                key={vehicle._id}
                onClick={() => onView?.(vehicle)}
                className="hover:bg-[var(--color-brand-50)]/50 transition-colors duration-150 cursor-pointer"
              >
                <td className="table-cell">
                  <code className="text-[13px] font-mono font-bold tracking-wide text-[var(--text-primary)] bg-[var(--background)] border border-[var(--card-border)] px-2.5 py-1 rounded-lg whitespace-nowrap">
                    {vehicle.regNo}
                  </code>
                  {vehicle.region && (
                    <p className="text-[11px] text-[var(--text-tertiary)] mt-1.5 pl-0.5">{vehicle.region} region</p>
                  )}
                </td>
                <td className="table-cell">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-[var(--color-brand-50)] border border-[var(--color-brand-100)] flex items-center justify-center text-[11px] font-bold text-[var(--color-brand-700)] shrink-0">
                      {(vehicle.name || 'V').slice(0, 2).toUpperCase()}
                    </div>
                    <span className="text-sm font-semibold text-[var(--text-primary)] truncate">{vehicle.name}</span>
                  </div>
                </td>
                <td className="table-cell">
                  <span className="text-sm text-[var(--text-secondary)]">{vehicle.type}</span>
                </td>
                <td className="table-cell text-right">
                  <span className="text-sm font-medium text-[var(--text-primary)] tabular-nums whitespace-nowrap">
                    {formatNumber(vehicle.capacity)} kg
                  </span>
                </td>
                <td className="table-cell text-right">
                  <span className="text-sm text-[var(--text-secondary)] tabular-nums whitespace-nowrap">
                    {formatNumber(vehicle.odometer)} km
                  </span>
                </td>
                <td className="table-cell text-right">
                  <span className="text-sm font-semibold text-[var(--text-primary)] tabular-nums whitespace-nowrap">
                    {formatCurrency(vehicle.acqCost)}
                  </span>
                </td>
                <td className="table-cell">
                  <StatusBadge status={vehicle.status} />
                </td>
                {canManage && (
                  <td className="table-cell text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); onEdit(vehicle); }}
                        className="p-2 rounded-lg text-[var(--color-brand-700)] hover:bg-[var(--color-brand-50)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                        title="Edit vehicle"
                        aria-label={`Edit ${vehicle.name}`}
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); onDelete(vehicle._id); }}
                        className="p-2 rounded-lg text-[var(--status-danger)] hover:bg-[var(--status-danger-soft)] transition-colors focus-visible:outline-2 focus-visible:outline-red-500"
                        title="Delete vehicle"
                        aria-label={`Delete ${vehicle.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ShowMoreButton hasMore={hasMore} remaining={remaining} shown={visible.length} total={vehicles.length} onShowMore={showMore} noun="vehicles" />
    </div>
  );
};

export default VehicleTable;
