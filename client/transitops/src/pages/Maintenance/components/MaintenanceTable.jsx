import { Wrench, CheckCircle } from 'lucide-react';
import StatusBadge from '../../../components/StatusBadge';
import EmptyState from '../../../components/ui/EmptyState';
import { SortableTh } from '../../../components/ui/sorting';
import { useTableSort } from '../../../components/ui/useTableSort';
import { ShowMoreButton } from '../../../components/ui/ShowMore';
import { useVisibleCount } from '../../../components/ui/useVisibleCount';
import { formatCurrency, formatDate } from '../../../utils/format';

const MaintenanceTable = ({ logs, onClose, onView, canManage }) => {
  const accessors = {
    date: (l) => l.date,
    vehicle: (l) => l.vehicle?.name || l.vehicle?.regNo,
    serviceType: (l) => l.serviceType,
    cost: (l) => l.cost,
    status: (l) => l.status,
  };
  const { sorted, sort, toggleSort } = useTableSort(logs, accessors);
  const { visible, hasMore, remaining, showMore } = useVisibleCount(sorted, 10);

  if (logs.length === 0) {
    return (
      <EmptyState
        icon={Wrench}
        title="No Maintenance Records"
        message="Create a new service record to start tracking vehicle maintenance."
      />
    );
  }

  return (
    <div className="bg-white rounded-3xl border border-[var(--card-border)] shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px]">
          <thead>
            <tr className="border-b border-[var(--card-border)] bg-[var(--background)]/60">
              <SortableTh sortKey="date" sort={sort} onSort={toggleSort}>Date</SortableTh>
              <SortableTh sortKey="vehicle" sort={sort} onSort={toggleSort}>Vehicle</SortableTh>
              <SortableTh sortKey="serviceType" sort={sort} onSort={toggleSort}>Service Type</SortableTh>
              <SortableTh sortKey="cost" sort={sort} onSort={toggleSort} align="right">Cost</SortableTh>
              <SortableTh sortKey="status" sort={sort} onSort={toggleSort}>Status</SortableTh>
              {canManage && <th className="table-header-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--card-border)]">
            {visible.map((log) => {
              const vehicleName = log.vehicle?.name || log.vehicle?.regNo || '—';
              const vehicleReg = log.vehicle?.regNo && log.vehicle?.name ? log.vehicle.regNo : null;
              return (
                <tr
                  key={log._id}
                  onClick={() => onView?.(log)}
                  className="hover:bg-[var(--color-brand-50)]/50 transition-colors duration-150 cursor-pointer"
                >
                  <td className="table-cell">
                    <span className="text-sm text-[var(--text-secondary)] tabular-nums whitespace-nowrap">{formatDate(log.date)}</span>
                  </td>
                  <td className="table-cell">
                    <div className="min-w-0">
                      <span className="text-sm font-medium text-[var(--text-primary)] truncate block max-w-[190px]">{vehicleName}</span>
                      {vehicleReg && <span className="text-xs text-[var(--text-tertiary)] font-mono">{vehicleReg}</span>}
                    </div>
                  </td>
                  <td className="table-cell">
                    <span className="text-sm text-[var(--text-primary)]">{log.serviceType}</span>
                  </td>
                  <td className="table-cell text-right">
                    <span className="text-sm font-semibold text-[var(--text-primary)] tabular-nums whitespace-nowrap">{formatCurrency(log.cost)}</span>
                  </td>
                  <td className="table-cell">
                    <StatusBadge status={log.status} />
                  </td>
                  {canManage && (
                    <td className="table-cell text-right">
                      {log.status === 'OPEN' ? (
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); onClose(log._id); }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 hover:bg-amber-100 transition-colors focus-visible:outline-2 focus-visible:outline-amber-600"
                          title="Close this maintenance record (returns vehicle to Available)"
                        >
                          <CheckCircle className="w-3.5 h-3.5" />
                          Close
                        </button>
                      ) : (
                        <span className="text-xs text-[var(--text-tertiary)]">—</span>
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <ShowMoreButton hasMore={hasMore} remaining={remaining} shown={visible.length} total={logs.length} onShowMore={showMore} noun="records" />
    </div>
  );
};

export default MaintenanceTable;
