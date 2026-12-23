import { Fuel, Droplets } from 'lucide-react';
import EmptyState from '../../../components/ui/EmptyState';
import { SortableTh } from '../../../components/ui/sorting';
import { useTableSort } from '../../../components/ui/useTableSort';
import { ShowMoreButton } from '../../../components/ui/ShowMore';
import { useVisibleCount } from '../../../components/ui/useVisibleCount';
import { formatCurrency, formatDate } from '../../../utils/format';

const FuelLogTable = ({ logs, onView }) => {
  const accessors = {
    date: (l) => l.date,
    vehicle: (l) => l.vehicle?.name || l.vehicle?.regNo,
    liters: (l) => l.liters,
    fuelCost: (l) => l.fuelCost,
    rate: (l) => (l.liters > 0 ? l.fuelCost / l.liters : null),
  };
  const { sorted, sort, toggleSort } = useTableSort(logs, accessors);
  const { visible, hasMore, remaining, showMore } = useVisibleCount(sorted, 10);

  if (logs.length === 0) {
    return (
      <EmptyState
        icon={Fuel}
        title="No Fuel Logs Found"
        message="No fuel logs match the current search. Record a refuelling to start tracking consumption."
      />
    );
  }

  const totalLiters = logs.reduce((sum, l) => sum + (l.liters || 0), 0);
  const totalCost = logs.reduce((sum, l) => sum + (l.fuelCost || 0), 0);

  return (
    <div className="bg-white rounded-3xl border border-[var(--card-border)] shadow-sm overflow-hidden">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 px-6 py-4 bg-[var(--color-brand-50)]/60 border-b border-[var(--card-border)]">
        <div className="flex items-center gap-2 text-sm">
          <Droplets className="w-4 h-4 text-[var(--color-brand-700)]" />
          <span className="text-[var(--text-secondary)]">Total volume:</span>
          <span className="font-bold text-[var(--text-primary)] tabular-nums">{totalLiters.toFixed(1)} L</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-[var(--text-secondary)]">Total cost:</span>
          <span className="font-bold text-[var(--text-primary)] tabular-nums">{formatCurrency(totalCost)}</span>
        </div>
        <div className="flex items-center gap-2 text-sm ml-auto">
          <span className="text-[var(--text-tertiary)]">Avg rate:</span>
          <span className="font-semibold text-[var(--text-primary)] tabular-nums">
            {totalLiters > 0 ? `₹${(totalCost / totalLiters).toFixed(2)}/L` : '—'}
          </span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px]">
          <thead>
            <tr className="border-b border-[var(--card-border)] bg-[var(--background)]/60">
              <SortableTh sortKey="date" sort={sort} onSort={toggleSort}>Date</SortableTh>
              <SortableTh sortKey="vehicle" sort={sort} onSort={toggleSort}>Vehicle</SortableTh>
              <SortableTh sortKey="liters" sort={sort} onSort={toggleSort} align="right">Liters</SortableTh>
              <SortableTh sortKey="fuelCost" sort={sort} onSort={toggleSort} align="right">Fuel Cost</SortableTh>
              <SortableTh sortKey="rate" sort={sort} onSort={toggleSort} align="right">Rate / L</SortableTh>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--card-border)]">
            {visible.map((log) => {
              const rate = log.liters > 0 ? log.fuelCost / log.liters : 0;
              return (
                <tr
                  key={log._id}
                  onClick={() => onView?.(log)}
                  className="hover:bg-[var(--color-brand-50)]/50 transition-colors duration-150 cursor-pointer"
                >
                  <td className="table-cell">
                    <span className="text-sm text-[var(--text-primary)] tabular-nums whitespace-nowrap">{formatDate(log.date)}</span>
                  </td>
                  <td className="table-cell">
                    <div className="min-w-0">
                      <span className="text-sm font-medium text-[var(--text-primary)] truncate block max-w-[200px]">
                        {log.vehicle?.name || log.vehicle?.regNo || '—'}
                      </span>
                      {log.vehicle?.regNo && log.vehicle?.name && (
                        <span className="text-xs text-[var(--text-tertiary)] font-mono">{log.vehicle.regNo}</span>
                      )}
                    </div>
                  </td>
                  <td className="table-cell text-right">
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--text-primary)] tabular-nums">
                      <Droplets className="w-3.5 h-3.5 text-[var(--color-brand-600)]" />
                      {(log.liters || 0).toFixed(1)} L
                    </span>
                  </td>
                  <td className="table-cell text-right">
                    <span className="text-sm font-semibold text-[var(--text-primary)] tabular-nums">{formatCurrency(log.fuelCost)}</span>
                  </td>
                  <td className="table-cell text-right">
                    <span className="text-sm text-[var(--text-secondary)] tabular-nums">{log.liters > 0 ? `₹${rate.toFixed(2)}` : '—'}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <ShowMoreButton hasMore={hasMore} remaining={remaining} shown={visible.length} total={logs.length} onShowMore={showMore} noun="fuel logs" />
    </div>
  );
};

export default FuelLogTable;
