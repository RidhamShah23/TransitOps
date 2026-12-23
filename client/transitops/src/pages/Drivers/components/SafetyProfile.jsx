import { ShieldCheck, AlertTriangle, Clock, Award, Route } from 'lucide-react';
import StatusBadge from '../../../components/StatusBadge';
import EmptyState from '../../../components/ui/EmptyState';
import ProgressBar from '../../../components/ui/ProgressBar';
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

const SafetyStat = ({ icon: Icon, label, value, total, tone }) => {
  const pct = total ? Math.round((value / total) * 100) : 0;
  return (
    <div className="bg-white rounded-2xl p-5 border border-[var(--card-border)] shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-3">
        <span className="kpi-label">{label}</span>
        <div className="p-2 rounded-xl bg-[var(--color-brand-50)]">
          <Icon className="w-4.5 h-4.5 text-[var(--color-brand-700)]" />
        </div>
      </div>
      <p className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)] tabular-nums">{value}</p>
      {total !== undefined && (
        <div className="mt-3">
          <ProgressBar value={pct} tone={tone} label={label} />
          <p className="text-[11px] text-[var(--text-tertiary)] mt-1.5 tabular-nums">{pct}% of {total} drivers</p>
        </div>
      )}
    </div>
  );
};

const SafetyProfile = ({ drivers, onSelectDriver }) => {
  const accessors = {
    name: (d) => d.name,
    licenseNo: (d) => d.licenseNo,
    tripCompleted: (d) => d.tripCompleted,
    safetyStatus: (d) => SAFETY_ORDER[d.safetyStatus] ?? 0,
    status: (d) => d.status,
    expiry: (d) => d.expiry,
  };
  const { sorted, sort, toggleSort } = useTableSort(drivers, accessors);
  const { visible, hasMore, remaining, showMore } = useVisibleCount(sorted, 10);

  const total = drivers.length;
  const good = drivers.filter((d) => d.safetyStatus === 'Good').length;
  const needsAttention = drivers.filter((d) => d.safetyStatus !== 'Good').length;
  const expired = drivers.filter((d) => licenseState(d.expiry).key === 'expired').length;
  const expiringSoon = drivers.filter((d) => licenseState(d.expiry).key === 'expiring').length;
  const totalTrips = drivers.reduce((sum, d) => sum + (d.tripCompleted || 0), 0);

  if (total === 0) {
    return <EmptyState icon={ShieldCheck} title="No drivers to assess" message="Safety compliance will appear here once drivers are added." />;
  }

  return (
    <div className="space-y-6">
      {/* Safety overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <SafetyStat icon={ShieldCheck} label="Safe Drivers" value={good} total={total} tone="green" />
        <SafetyStat icon={AlertTriangle} label="Needs Attention" value={needsAttention} total={total} tone={needsAttention > 0 ? 'red' : 'green'} />
        <SafetyStat icon={Clock} label="Expired Licenses" value={expired} total={total} tone={expired > 0 ? 'red' : 'green'} />
        <SafetyStat icon={Route} label="Total Trips Completed" value={totalTrips} tone="blue" />
      </div>

      {(expired > 0 || expiringSoon > 0) && (
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-3.5 text-sm">
          <span className="inline-flex items-center gap-2 font-semibold text-amber-800">
            <AlertTriangle className="w-4 h-4" /> License compliance
          </span>
          {expired > 0 && <span className="text-amber-800 tabular-nums">{expired} expired — cannot be assigned to trips</span>}
          {expiringSoon > 0 && <span className="text-amber-800 tabular-nums">{expiringSoon} expiring within 30 days</span>}
        </div>
      )}

      {/* Compliance table with column-header sorting */}
      <div className="bg-white rounded-3xl border border-[var(--card-border)] shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--card-border)] flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-bold text-[var(--text-primary)] flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[var(--color-brand-700)]" />
            Driver Safety Compliance
          </h3>
          <p className="text-xs text-[var(--text-tertiary)]">Click a column heading to sort · click a row for the full profile</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px]">
            <thead>
              <tr className="border-b border-[var(--card-border)] bg-[var(--background)]/60">
                <SortableTh sortKey="name" sort={sort} onSort={toggleSort}>Driver</SortableTh>
                <SortableTh sortKey="licenseNo" sort={sort} onSort={toggleSort}>License</SortableTh>
                <SortableTh sortKey="tripCompleted" sort={sort} onSort={toggleSort} align="right">Trips</SortableTh>
                <SortableTh sortKey="safetyStatus" sort={sort} onSort={toggleSort}>Safety Status</SortableTh>
                <SortableTh sortKey="status" sort={sort} onSort={toggleSort}>Status</SortableTh>
                <SortableTh sortKey="expiry" sort={sort} onSort={toggleSort}>License Expiry</SortableTh>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--card-border)]">
              {visible.map((driver) => {
                const license = licenseState(driver.expiry);
                return (
                  <tr
                    key={driver._id}
                    onClick={() => onSelectDriver?.(driver)}
                    className="cursor-pointer transition-colors hover:bg-[var(--color-brand-50)]/50"
                  >
                    <td className="table-cell">
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center text-white font-semibold text-xs shrink-0 ${
                            driver.safetyStatus === 'Poor' ? 'bg-red-500' : driver.safetyStatus === 'Average' ? 'bg-amber-500' : 'bg-emerald-600'
                          }`}
                        >
                          {initialsOf(driver.name)}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[var(--text-primary)] truncate">{driver.name}</p>
                          <p className="text-xs text-[var(--text-tertiary)]">{driver.category}</p>
                        </div>
                      </div>
                    </td>
                    <td className="table-cell">
                      <code className="text-[13px] font-mono text-[var(--text-secondary)] bg-[var(--background)] border border-[var(--card-border)] px-2.5 py-1 rounded-lg whitespace-nowrap">
                        {driver.licenseNo}
                      </code>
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
                    <td className="table-cell">
                      <span className={`text-sm tabular-nums whitespace-nowrap ${license.key === 'expired' ? 'text-red-600 font-semibold' : license.key === 'expiring' ? 'text-amber-700 font-semibold' : 'text-[var(--text-secondary)]'}`}>
                        {formatDate(driver.expiry)}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <ShowMoreButton hasMore={hasMore} remaining={remaining} shown={visible.length} total={total} onShowMore={showMore} noun="drivers" />
      </div>
    </div>
  );
};

export default SafetyProfile;
