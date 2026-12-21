
import { MapPin } from 'lucide-react';
import DataTable from '../../../components/ui/DataTable';

const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount || 0);

const ExpensesTable = ({ expenses }) => {
  const columns = [
    {
      key: 'vehicle',
      header: 'Vehicle',
      sortValue: (r) => r.vehicle?.name || '',
      render: (row) => <span className="text-sm text-[var(--text-primary)]">{row.vehicle?.name || '—'}</span>,
    },
    {
      key: 'trip',
      header: 'Trip',
      sortValue: (r) => r.trip?.tripNo || '',
      render: (row) => (row.trip ? (
        <div className="flex items-center gap-1.5">
          <MapPin className="w-4 h-4 text-[var(--text-tertiary)] shrink-0" />
          <span className="text-sm text-[var(--text-secondary)] truncate max-w-[160px]" title={`${row.trip.tripNo} ${row.trip.source ?? ''}→${row.trip.destination ?? ''}`}>
            {row.trip.tripNo || '—'}
          </span>
        </div>
      ) : <span className="text-sm text-[var(--text-quaternary)]">—</span>),
    },
    {
      key: 'toll',
      header: 'Toll',
      align: 'right',
      sortValue: (r) => r.toll || 0,
      render: (row) => <span className="text-sm text-[var(--text-primary)] tabular-nums">{row.toll > 0 ? formatCurrency(row.toll) : '—'}</span>,
    },
    {
      key: 'other',
      header: 'Other',
      align: 'right',
      sortValue: (r) => r.other || 0,
      render: (row) => <span className="text-sm text-[var(--text-primary)] tabular-nums">{row.other > 0 ? formatCurrency(row.other) : '—'}</span>,
    },
    {
      key: 'maintenance',
      header: 'Maintenance',
      align: 'right',
      sortValue: (r) => Math.max(0, r.total - (r.toll || 0) - (r.other || 0)),
      render: (row) => {
        const maint = Math.max(0, (row.total || 0) - (row.toll || 0) - (row.other || 0));
        if (maint <= 0) return <span className="text-sm text-[var(--text-quaternary)]">—</span>;
        return (
          <span className="text-sm font-medium text-[var(--text-primary)] tabular-nums">{formatCurrency(maint)}</span>
        );
      },
    },
    {
      key: 'total',
      header: 'Total',
      align: 'right',
      sortValue: (r) => r.total || 0,
      render: (row) => {
        const parts = [
          { value: row.toll || 0, color: '#ef4444', label: 'Toll' },
          { value: row.other || 0, color: '#f59e0b', label: 'Other' },
          { value: Math.max(0, (row.total || 0) - (row.toll || 0) - (row.other || 0)), color: '#3b82f6', label: 'Maintenance' },
        ].filter((p) => p.value > 0);
        const total = row.total || 0;
        return (
          <div className="flex flex-col items-end gap-1">
            <span className="text-sm font-bold text-[var(--color-brand-600)] tabular-nums">{formatCurrency(total)}</span>
            {total > 0 && (
              <div className="w-16 h-1.5 rounded-full overflow-hidden flex">
                {parts.map((p) => (
                  <div key={p.label} style={{ width: `${(p.value / total) * 100}%`, backgroundColor: p.color }} title={`${p.label}: ${formatCurrency(p.value)}`} />
                ))}
              </div>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={expenses}
      rowKey={(row) => row._id}
      emptyState={{ title: 'No expenses', hint: 'Add toll, maintenance, or miscellaneous expenses to start tracking.' }}
      footerLabel={`${expenses.length} expense${expenses.length !== 1 ? 's' : ''}`}
    />
  );
};

export default ExpensesTable;
