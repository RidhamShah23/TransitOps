import { Receipt, MapPin } from 'lucide-react';
import EmptyState from '../../../components/ui/EmptyState';
import { SortableTh } from '../../../components/ui/sorting';
import { useTableSort } from '../../../components/ui/useTableSort';
import { ShowMoreButton } from '../../../components/ui/ShowMore';
import { useVisibleCount } from '../../../components/ui/useVisibleCount';
import { formatCurrency } from '../../../utils/format';

const ExpensesTable = ({ expenses, onView }) => {
  const maintenanceOf = (e) => Math.max(0, (e.total || 0) - (e.toll || 0) - (e.other || 0));
  const accessors = {
    vehicle: (e) => e.vehicle?.name || e.vehicle?.regNo,
    trip: (e) => e.trip?.tripNo || '',
    toll: (e) => e.toll,
    other: (e) => e.other,
    maintenance: maintenanceOf,
    total: (e) => e.total,
    date: (e) => e.createdAt,
  };
  const { sorted, sort, toggleSort } = useTableSort(expenses, accessors);
  const { visible, hasMore, remaining, showMore } = useVisibleCount(sorted, 10);

  if (expenses.length === 0) {
    return (
      <EmptyState
        icon={Receipt}
        title="No Expenses Found"
        message="No expenses match the current search. Add toll or miscellaneous expenses to start tracking."
      />
    );
  }

  const grandTotal = expenses.reduce((sum, e) => sum + (e.total || 0), 0);
  const totalToll = expenses.reduce((sum, e) => sum + (e.toll || 0), 0);
  const totalOther = expenses.reduce((sum, e) => sum + (e.other || 0), 0);
  const totalMaintenance = expenses.reduce((sum, e) => sum + maintenanceOf(e), 0);

  return (
    <div className="bg-white rounded-3xl border border-[var(--card-border)] shadow-sm overflow-hidden">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 px-6 py-4 bg-[var(--background)]/70 border-b border-[var(--card-border)] text-sm">
        <div className="flex items-center gap-2">
          <Receipt className="w-4 h-4 text-[var(--color-brand-700)]" />
          <span className="text-[var(--text-secondary)]">Total:</span>
          <span className="font-bold text-[var(--text-primary)] tabular-nums">{formatCurrency(grandTotal)}</span>
        </div>
        <span className="text-[var(--text-tertiary)]">Toll <span className="font-semibold text-[var(--text-primary)] tabular-nums">{formatCurrency(totalToll)}</span></span>
        <span className="text-[var(--text-tertiary)]">Other <span className="font-semibold text-[var(--text-primary)] tabular-nums">{formatCurrency(totalOther)}</span></span>
        <span className="text-[var(--text-tertiary)]">Maintenance <span className="font-semibold text-[var(--text-primary)] tabular-nums">{formatCurrency(totalMaintenance)}</span></span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px]">
          <thead>
            <tr className="border-b border-[var(--card-border)] bg-[var(--background)]/60">
              <SortableTh sortKey="vehicle" sort={sort} onSort={toggleSort}>Vehicle</SortableTh>
              <SortableTh sortKey="trip" sort={sort} onSort={toggleSort}>Trip</SortableTh>
              <SortableTh sortKey="toll" sort={sort} onSort={toggleSort} align="right">Toll</SortableTh>
              <SortableTh sortKey="other" sort={sort} onSort={toggleSort} align="right">Other</SortableTh>
              <SortableTh sortKey="maintenance" sort={sort} onSort={toggleSort} align="right">Maintenance</SortableTh>
              <SortableTh sortKey="total" sort={sort} onSort={toggleSort} align="right">Total</SortableTh>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--card-border)]">
            {visible.map((exp) => {
              const maintenanceCost = maintenanceOf(exp);
              return (
                <tr
                  key={exp._id}
                  onClick={() => onView?.(exp)}
                  className="hover:bg-[var(--color-brand-50)]/50 transition-colors duration-150 cursor-pointer"
                >
                  <td className="table-cell">
                    <div className="min-w-0">
                      <span className="text-sm font-medium text-[var(--text-primary)] truncate block max-w-[190px]">
                        {exp.vehicle?.name || exp.vehicle?.regNo || '—'}
                      </span>
                      {exp.vehicle?.regNo && exp.vehicle?.name && (
                        <span className="text-xs text-[var(--text-tertiary)] font-mono">{exp.vehicle.regNo}</span>
                      )}
                    </div>
                  </td>
                  <td className="table-cell">
                    {exp.trip ? (
                      <span className="inline-flex items-center gap-1.5 text-sm text-[var(--text-secondary)] whitespace-nowrap">
                        <MapPin className="w-3.5 h-3.5 text-[var(--text-tertiary)] shrink-0" />
                        <span className="font-mono text-[13px] font-semibold text-[var(--text-primary)]">{exp.trip.tripNo}</span>
                        <span className="truncate max-w-[150px]">{exp.trip.source} → {exp.trip.destination}</span>
                      </span>
                    ) : (
                      <span className="text-sm text-[var(--text-quaternary)]">Not linked</span>
                    )}
                  </td>
                  <td className="table-cell text-right">
                    <span className="text-sm text-[var(--text-secondary)] tabular-nums">{exp.toll > 0 ? formatCurrency(exp.toll) : '—'}</span>
                  </td>
                  <td className="table-cell text-right">
                    <span className="text-sm text-[var(--text-secondary)] tabular-nums">{exp.other > 0 ? formatCurrency(exp.other) : '—'}</span>
                  </td>
                  <td className="table-cell text-right">
                    <span className="text-sm text-[var(--text-secondary)] tabular-nums">{maintenanceCost > 0 ? formatCurrency(maintenanceCost) : '—'}</span>
                  </td>
                  <td className="table-cell text-right">
                    <span className="text-sm font-bold text-[var(--text-primary)] tabular-nums">{formatCurrency(exp.total)}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <ShowMoreButton hasMore={hasMore} remaining={remaining} shown={visible.length} total={expenses.length} onShowMore={showMore} noun="expenses" />
    </div>
  );
};

export default ExpensesTable;
