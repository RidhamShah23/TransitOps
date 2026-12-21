
import { Calendar, Droplets } from 'lucide-react';
import DataTable from '../../../components/ui/DataTable';
import ProgressBar from '../../../components/ui/ProgressBar';

const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount || 0);

const FuelLogTable = ({ logs }) => {
  const totalLiters = logs.reduce((sum, l) => sum + (l.liters || 0), 0);
  const totalCost = logs.reduce((sum, l) => sum + (l.fuelCost || 0), 0);
  const avgRate = totalLiters > 0 ? totalCost / totalLiters : 0;
  const maxLiters = logs.reduce((m, l) => Math.max(m, l.liters || 0), 0);

  const columns = [
    {
      key: 'date',
      header: 'Date',
      sortValue: (r) => new Date(r.date).getTime(),
      render: (row) => (
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-[var(--text-tertiary)]" />
          <span className="text-sm text-[var(--text-primary)]">
            {new Date(row.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
          </span>
        </div>
      ),
    },
    {
      key: 'vehicle',
      header: 'Vehicle',
      sortValue: (r) => r.vehicle?.name || '',
      render: (row) => <span className="text-sm text-[var(--text-primary)]">{row.vehicle?.name || '—'}</span>,
    },
    {
      key: 'liters',
      header: 'Liters',
      align: 'right',
      sortValue: (r) => r.liters || 0,
      render: (row) => (
        <div className="flex flex-col items-end gap-1">
          <div className="flex items-center gap-1.5">
            <Droplets className="w-4 h-4 text-[var(--color-brand-600)]" />
            <span className="text-sm font-semibold text-[var(--text-primary)] tabular-nums">{row.liters?.toFixed(1)} L</span>
          </div>
          <ProgressBar value={maxLiters > 0 ? Math.round((row.liters / maxLiters) * 100) : 0} height="sm" showValue />
        </div>
      ),
    },
    {
      key: 'fuelCost',
      header: 'Fuel Cost',
      align: 'right',
      sortValue: (r) => r.fuelCost || 0,
      render: (row) => <span className="text-sm font-semibold text-[var(--text-primary)] tabular-nums">{formatCurrency(row.fuelCost)}</span>,
    },
    {
      key: 'rate',
      header: 'Rate/L',
      align: 'right',
      sortValue: (r) => (r.liters > 0 ? r.fuelCost / r.liters : 0),
      render: (row) => {
        const rate = row.liters > 0 ? row.fuelCost / row.liters : 0;
        const belowAvg = avgRate > 0 && rate < avgRate;
        return (
          <div className="flex flex-col items-end">
            <span className={`text-sm font-semibold tabular-nums ${belowAvg ? 'text-[var(--status-success)]' : 'text-[var(--status-danger)]'}`}>
              ₹{rate.toFixed(2)}
            </span>
            <span className="text-[10px] text-[var(--text-tertiary)]">{belowAvg ? 'below avg' : 'above avg'}</span>
          </div>
        );
      },
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={logs}
      rowKey={(row) => row._id}
      emptyState={{ title: 'No fuel logs', hint: 'Record your first fuel refill to start tracking.' }}
      footerLabel={`${logs.length} fuel log${logs.length !== 1 ? 's' : ''}`}
    />
  );
};

export default FuelLogTable;
