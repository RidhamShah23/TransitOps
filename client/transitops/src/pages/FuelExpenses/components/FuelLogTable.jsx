import { Fuel, Calendar, Droplets, IndianRupee, Truck } from 'lucide-react';

const FuelLogTable = ({ logs }) => {
  if (logs.length === 0) {
    return (
      <div className="bg-white rounded-3xl border border-[var(--card-border)] shadow-sm p-12 text-center">
        <div className="w-14 h-14 rounded-2xl bg-[var(--color-brand-50)] flex items-center justify-center mx-auto mb-4">
          <Fuel className="w-7 h-7 text-[var(--color-brand-600)]" />
        </div>
        <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-1">No Fuel Logs Found</h3>
        <p className="text-sm text-[var(--text-secondary)]">
          {logs.length === 0
            ? 'Record your first fuel refill to start tracking.'
            : 'Try adjusting your search or filters.'}
        </p>
      </div>
    );
  }

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);

  const totalLiters = logs.reduce((sum, l) => sum + (l.liters || 0), 0);
  const totalCost = logs.reduce((sum, l) => sum + (l.fuelCost || 0), 0);

  return (
    <div className="bg-white rounded-3xl border border-[var(--card-border)] shadow-sm overflow-hidden">
      {/* Summary bar */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 px-6 py-4 bg-[var(--color-brand-50)]/50 border-b border-[var(--card-border)]">
        <div className="flex items-center gap-2 text-sm">
          <Droplets className="w-4 h-4 text-[var(--color-brand-600)]" />
          <span className="text-[var(--text-secondary)]">Total:</span>
          <span className="font-semibold text-[var(--text-primary)] tabular-nums">{totalLiters.toFixed(1)} L</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <IndianRupee className="w-4 h-4 text-[var(--color-brand-600)]" />
          <span className="text-[var(--text-secondary)]">Cost:</span>
          <span className="font-semibold text-[var(--text-primary)] tabular-nums">{formatCurrency(totalCost)}</span>
        </div>
        <div className="flex items-center gap-2 text-sm ml-auto">
          <span className="text-[var(--text-tertiary)]">Avg Rate:</span>
          <span className="font-semibold text-[var(--text-primary)] tabular-nums">
            {totalLiters > 0 ? `₹${(totalCost / totalLiters).toFixed(2)}/L` : '—'}
          </span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-[var(--card-border)] bg-[var(--background)]/50">
              <th className="table-header">Date</th>
              <th className="table-header">Vehicle</th>
              <th className="table-header-right">Liters</th>
              <th className="table-header-right">Fuel Cost</th>
              <th className="table-header-right">Rate/L</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--card-border)]">
            {logs.map((log) => {
              const rate = log.liters > 0 ? (log.fuelCost / log.liters) : 0;
              return (
                <tr
                  key={log._id}
                  className="hover:bg-[var(--background)]/40 transition-colors duration-150 group"
                >
                  <td className="table-cell">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-[var(--text-tertiary)]" />
                      <span className="text-sm text-[var(--text-primary)]">
                        {new Date(log.date).toLocaleDateString('en-GB', {
                          day: '2-digit', month: 'short', year: 'numeric',
                        })}
                      </span>
                    </div>
                  </td>
                  <td className="table-cell">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-[var(--color-brand-50)] flex items-center justify-center text-xs font-bold text-[var(--color-brand-600)]">
                        <Truck className="w-4 h-4" />
                      </div>
                      <span className="text-sm font-medium text-[var(--text-primary)]">
                        {log.vehicle?.name || log.vehicle?.regNo || '—'}
                      </span>
                    </div>
                  </td>
                  <td className="table-cell text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <Droplets className="w-4 h-4 text-[var(--color-brand-600)]" />
                      <span className="text-sm font-semibold text-[var(--text-primary)] tabular-nums">{log.liters?.toFixed(1)}</span>
                    </div>
                  </td>
                  <td className="table-cell text-right">
                    <span className="text-sm font-semibold text-[var(--text-primary)] tabular-nums">{formatCurrency(log.fuelCost)}</span>
                  </td>
                  <td className="table-cell text-right">
                    <span className="text-sm text-[var(--text-tertiary)] tabular-nums">₹{rate.toFixed(2)}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="px-6 py-3 border-t border-[var(--card-border)] bg-[var(--background)]/30 text-sm text-[var(--text-tertiary)]">
        Showing {logs.length} fuel log{logs.length !== 1 ? 's' : ''}
      </div>
    </div>
  );
};

export default FuelLogTable;