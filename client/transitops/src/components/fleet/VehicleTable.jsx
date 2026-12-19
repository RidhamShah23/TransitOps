import { Pencil, Trash2, Truck, Gauge, Weight } from 'lucide-react';

// Status badge configs using design system tokens
const statusConfig = {
  AVAILABLE: { label: 'Available', className: 'badge-success' },
  ON_TRIP: { label: 'On Trip', className: 'badge-info' },
  IN_SHOP: { label: 'In Shop', className: 'badge-warning' },
  RETIRED: { label: 'Retired', className: 'bg-[var(--color-surface-100)] text-[var(--text-tertiary)] border border-[var(--card-border)]' },
};

const VehicleTable = ({ vehicles, onEdit, onDelete, canManage }) => {
  if (vehicles.length === 0) {
    return (
      <div className="bg-white rounded-3xl border border-[var(--card-border)] shadow-sm p-12 text-center">
        <div className="w-14 h-14 rounded-2xl bg-[var(--color-brand-50)] flex items-center justify-center mx-auto mb-4">
          <Truck className="w-7 h-7 text-[var(--color-brand-600)]" />
        </div>
        <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-1">No Vehicles Found</h3>
        <p className="text-sm text-[var(--text-secondary)]">
          {vehicles.length === 0
            ? 'Add your first vehicle to get started.'
            : 'Try adjusting your search or filters.'}
        </p>
      </div>
    );
  }

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount || 0);

  return (
    <div className="bg-white rounded-3xl border border-[var(--card-border)] shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-[var(--card-border)] bg-[var(--background)]/50">
              <th className="table-header">Registration</th>
              <th className="table-header">Vehicle</th>
              <th className="table-header">Type</th>
              <th className="table-header-right">Capacity</th>
              <th className="table-header-right">Odometer</th>
              <th className="table-header-right">Cost</th>
              <th className="table-header">Status</th>
              {canManage && (
                <th className="table-header-right">Actions</th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--card-border)]">
            {vehicles.map((vehicle) => {
              const config = statusConfig[vehicle.status] || statusConfig.RETIRED;
              return (
                <tr
                  key={vehicle._id}
                  className="hover:bg-[var(--background)]/40 transition-colors duration-150 group"
                >
                  <td className="table-cell">
                    <code className="text-sm font-mono text-[var(--text-primary)] bg-[var(--background)] px-2 py-1 rounded-lg font-semibold">
                      {vehicle.regNo}
                    </code>
                  </td>
                  <td className="table-cell">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-[var(--color-brand-50)] flex items-center justify-center text-xs font-bold text-[var(--color-brand-600)]">
                        {vehicle.name?.slice(0, 2).toUpperCase() || 'V'}
                      </div>
                      <span className="text-sm font-medium text-[var(--text-primary)]">{vehicle.name}</span>
                    </div>
                  </td>
                  <td className="table-cell">
                    <span className="text-sm text-[var(--text-tertiary)]">{vehicle.type}</span>
                  </td>
                  <td className="table-cell text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <Weight className="w-4 h-4 text-[var(--text-tertiary)]" />
                      <span className="text-sm font-medium text-[var(--text-primary)] tabular-nums">{vehicle.capacity} kg</span>
                    </div>
                  </td>
                  <td className="table-cell text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <Gauge className="w-4 h-4 text-[var(--text-tertiary)]" />
                      <span className="text-sm text-[var(--text-secondary)] tabular-nums">{vehicle.odometer?.toLocaleString('en-IN')}</span>
                    </div>
                  </td>
                  <td className="table-cell text-right">
                    <span className="text-sm font-semibold text-[var(--text-primary)] tabular-nums">{formatCurrency(vehicle.acqCost)}</span>
                  </td>
                  <td className="table-cell">
                    <span className={`badge ${config.className}`}>
                      {config.label || vehicle.status?.replace('_', ' ')}
                    </span>
                  </td>
                  {canManage && (
                    <td className="table-cell text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => onEdit(vehicle)}
                          className="p-2 rounded-xl text-[var(--color-brand-600)] hover:bg-[var(--color-brand-50)] transition-all duration-200"
                          title="Edit"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onDelete(vehicle._id)}
                          className="p-2 rounded-xl text-[var(--status-danger)] hover:bg-[var(--status-danger-soft)] transition-all duration-200"
                          title="Delete"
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
      <div className="px-6 py-3 border-t border-[var(--card-border)] bg-[var(--background)]/30 text-sm text-[var(--text-tertiary)]">
        Showing {vehicles.length} vehicle{vehicles.length !== 1 ? 's' : ''}
      </div>
    </div>
  );
};

export default VehicleTable;
