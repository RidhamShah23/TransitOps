import { Pencil, Trash2, Award } from 'lucide-react';
import StatusBadge from '../../../components/StatusBadge';
import EmptyState from '../../../components/ui/EmptyState';
import { SortableTh } from '../../../components/ui/sorting';
import { useTableSort } from '../../../components/ui/useTableSort';
import { ShowMoreButton } from '../../../components/ui/ShowMore';
import { useVisibleCount } from '../../../components/ui/useVisibleCount';
import { formatDate, licenseState, initialsOf } from '../../../utils/format';

const SAFETY_ORDER = { Good: 0, Average: 1, Poor: 2 };

const safetyBadgeClass = (s) =>
  s === 'Poor'
    ? 'bg-red-50 text-red-700 border-red-200'
    : s === 'Average'
      ? 'bg-amber-50 text-amber-700 border-amber-200'
      : 'bg-emerald-50 text-emerald-700 border-emerald-200';

const DriverTable = ({ drivers, onEdit, onDelete, onView, canManage }) => {
  const accessors = {
    name: (d) => d.name,
    licenseNo: (d) => d.licenseNo,
    category: (d) => d.category,
    expiry: (d) => d.expiry,
    contact: (d) => d.contact,
    tripCompleted: (d) => d.tripCompleted,
    safetyStatus: (d) => SAFETY_ORDER[d.safetyStatus] ?? 0,
    status: (d) => d.status,
  };
  const { sorted, sort, toggleSort } = useTableSort(drivers, accessors);
  const { visible, hasMore, remaining, showMore } = useVisibleCount(sorted, 10);

  if (drivers.length === 0) {
    return (
      <EmptyState
        icon={Award}
        title="No Drivers Found"
        message="No drivers match the current filters. Add a driver or clear the filters to see the roster."
      />
    );
  }

  return (
    <div className="bg-white rounded-3xl border border-[var(--card-border)] shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px]">
          <thead>
            <tr className="border-b border-[var(--card-border)] bg-[var(--background)]/60">
              <SortableTh sortKey="name" sort={sort} onSort={toggleSort}>Driver</SortableTh>
              <SortableTh sortKey="licenseNo" sort={sort} onSort={toggleSort}>License No</SortableTh>
              <SortableTh sortKey="category" sort={sort} onSort={toggleSort}>Category</SortableTh>
              <SortableTh sortKey="expiry" sort={sort} onSort={toggleSort}>License Expiry</SortableTh>
              <SortableTh sortKey="contact" sort={sort} onSort={toggleSort}>Contact</SortableTh>
              <SortableTh sortKey="tripCompleted" sort={sort} onSort={toggleSort} align="right">Trips</SortableTh>
              <SortableTh sortKey="safetyStatus" sort={sort} onSort={toggleSort}>Safety</SortableTh>
              <SortableTh sortKey="status" sort={sort} onSort={toggleSort}>Status</SortableTh>
              {canManage && <th className="table-header-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--card-border)]">
            {visible.map((driver) => {
              const license = licenseState(driver.expiry);
              return (
                <tr
                  key={driver._id}
                  onClick={() => onView?.(driver)}
                  className="hover:bg-[var(--color-brand-50)]/50 transition-colors duration-150 cursor-pointer"
                >
                  <td className="table-cell">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center text-white font-semibold text-xs shrink-0 ${
                          driver.status === 'SUSPENDED' ? 'bg-gradient-to-br from-red-500 to-red-600' : 'bg-gradient-to-br from-[#223125] to-[#3d5244]'
                        }`}
                      >
                        {initialsOf(driver.name)}
                      </div>
                      <span className="text-sm font-semibold text-[var(--text-primary)] truncate">{driver.name}</span>
                    </div>
                  </td>
                  <td className="table-cell">
                    <code className="text-[13px] font-mono text-[var(--text-secondary)] bg-[var(--background)] border border-[var(--card-border)] px-2.5 py-1 rounded-lg whitespace-nowrap">
                      {driver.licenseNo}
                    </code>
                  </td>
                  <td className="table-cell">
                    <span className="text-sm text-[var(--text-secondary)]">{driver.category}</span>
                  </td>
                  <td className="table-cell">
                    <div className="flex items-center gap-2 whitespace-nowrap">
                      <span
                        className={`text-sm tabular-nums ${
                          license.key === 'expired' ? 'text-red-600 font-semibold' : license.key === 'expiring' ? 'text-amber-700 font-semibold' : 'text-[var(--text-secondary)]'
                        }`}
                      >
                        {formatDate(driver.expiry)}
                      </span>
                      {license.key === 'expired' && (
                        <span className="text-[10px] font-bold uppercase tracking-wide text-red-700 bg-red-50 border border-red-200 px-1.5 py-0.5 rounded-full">Expired</span>
                      )}
                      {license.key === 'expiring' && (
                        <span className="text-[10px] font-bold uppercase tracking-wide text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded-full">≤30d</span>
                      )}
                    </div>
                  </td>
                  <td className="table-cell">
                    <span className="text-sm text-[var(--text-secondary)] whitespace-nowrap">{driver.contact}</span>
                  </td>
                  <td className="table-cell text-right">
                    <span className="text-sm font-semibold text-[var(--text-primary)] tabular-nums">{driver.tripCompleted ?? 0}</span>
                  </td>
                  <td className="table-cell">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border whitespace-nowrap ${safetyBadgeClass(driver.safetyStatus)}`}>
                      <Award className="w-3 h-3" />
                      {driver.safetyStatus}
                    </span>
                  </td>
                  <td className="table-cell">
                    <StatusBadge status={driver.status} />
                  </td>
                  {canManage && (
                    <td className="table-cell text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); onEdit(driver); }}
                          className="p-2 rounded-lg text-[var(--color-brand-700)] hover:bg-[var(--color-brand-50)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                          title="Edit driver"
                          aria-label={`Edit ${driver.name}`}
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); onDelete(driver._id); }}
                          className="p-2 rounded-lg text-[var(--status-danger)] hover:bg-[var(--status-danger-soft)] transition-colors focus-visible:outline-2 focus-visible:outline-red-500"
                          title="Delete driver"
                          aria-label={`Delete ${driver.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  )}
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

export default DriverTable;
