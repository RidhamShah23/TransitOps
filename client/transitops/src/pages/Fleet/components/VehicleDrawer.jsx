import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, BarChart3 } from 'lucide-react';
import { analyticsAPI } from '../../../services/api';
import StatusBadge from '../../../components/ui/StatusBadge';

const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount || 0);

const VehicleDrawer = ({ vehicle, onClose, onEdit, onDelete, canManage }) => {
  const [details, setDetails] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await analyticsAPI.getAnalytics();
        if (!cancelled && Array.isArray(res.data?.vehicleDetails)) {
          setDetails(res.data.vehicleDetails.find((d) => d.vehicleId === vehicle._id) || null);
        }
      } catch {
        // stats are optional for the drawer
      }
    };
    load();
    return () => { cancelled = true; };
  }, [vehicle?._id]);

  if (!vehicle) return null;

  const spec = [
    { label: 'Registration', value: vehicle.regNo },
    { label: 'Vehicle', value: vehicle.name },
    { label: 'Type', value: vehicle.type },
    { label: 'Region', value: vehicle.region || '—' },
    { label: 'Capacity', value: `${vehicle.capacity ?? '—'} kg` },
    { label: 'Odometer', value: (vehicle.odometer ?? 0).toLocaleString('en-IN') },
    { label: 'Acquisition Cost', value: formatCurrency(vehicle.acqCost) },
  ];

  return createPortal(
    <div className="fixed inset-0 z-50 flex justify-end animate-fade-in" onClick={onClose}>
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Vehicle details — ${vehicle.name}`}
        className="relative bg-white w-full shadow-2xl flex flex-col"
        style={{ width: 'min(440px, 100vw)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-[var(--card-border)]">
          <h2 className="text-lg font-bold text-[var(--text-primary)]">Vehicle Details</h2>
          <button onClick={onClose} aria-label="Close" className="p-2 rounded-xl text-[var(--text-tertiary)] hover:bg-[var(--background)] transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Header */}
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-xl font-bold text-[var(--text-primary)]">{vehicle.name}</h3>
              <p className="text-sm text-[var(--text-tertiary)] font-mono">{vehicle.regNo}</p>
            </div>
            <StatusBadge status={vehicle.status} />
          </div>

          {/* Spec grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {spec.map((s) => (
              <div key={s.label} className="p-3 rounded-xl border border-[var(--card-border)] bg-[var(--background)]/40">
                <p className="text-xs text-[var(--text-tertiary)]">{s.label}</p>
                <p className="text-sm font-semibold text-[var(--text-primary)]">{s.value}</p>
              </div>
            ))}
          </div>

          {/* Operational stats (managers/admin) */}
          {canManage && (
            <div className="rounded-2xl border border-[var(--card-border)] p-5">
              <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-4 flex items-center gap-2">
                <BarChart3 className="w-4 h-4" /> Operational stats
              </h3>
              {details ? (
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between"><dt className="text-[var(--text-tertiary)]">Trips completed</dt><dd className="font-semibold">{details.tripsCompleted ?? 0}</dd></div>
                  <div className="flex justify-between"><dt className="text-[var(--text-tertiary)]">Total distance</dt><dd className="font-semibold">{((details.totalDistance || 0)).toLocaleString('en-IN')} km</dd></div>
                  <div className="flex justify-between"><dt className="text-[var(--text-tertiary)]">Fuel used</dt><dd className="font-semibold">{(details.totalLiters ?? 0).toLocaleString('en-IN')} L</dd></div>
                  <div className="flex justify-between"><dt className="text-[var(--text-tertiary)]">Fuel cost</dt><dd className="font-semibold">{formatCurrency(details.fuelCost)}</dd></div>
                  <div className="flex justify-between"><dt className="text-[var(--text-tertiary)]">Maintenance cost</dt><dd className="font-semibold">{formatCurrency(details.maintCost)}</dd></div>
                  <div className="flex justify-between"><dt className="text-[var(--text-tertiary)]">Expenses</dt><dd className="font-semibold">{formatCurrency(details.expenses)}</dd></div>
                  <div className="flex justify-between"><dt className="text-[var(--text-tertiary)]">Operational cost</dt><dd className="font-semibold">{formatCurrency(details.operationalCost ?? (details.fuelCost || 0) + (details.maintCost || 0) + (details.expenses || 0))}</dd></div>
                  <div className="flex justify-between"><dt className="text-[var(--text-tertiary)]">ROI</dt><dd className={`font-semibold ${(details.roi || 0) >= 0 ? 'text-[var(--status-success)]' : 'text-[var(--status-danger)]'}`}>{(details.roi ?? 0)}%</dd></div>
                </dl>
              ) : (
                <p className="text-sm text-[var(--text-tertiary)]">No analytics data for this vehicle.</p>
              )}
            </div>
          )}

          {/* Actions */}
          {canManage && (
            <div className="flex justify-end gap-3">
              <button
                onClick={() => { onClose(); onEdit && onEdit(vehicle); }}
                className="px-4 py-2.5 rounded-xl border-2 border-[var(--card-border)] font-semibold text-[var(--text-secondary)] hover:bg-[var(--background)] transition-colors"
              >
                Edit
              </button>
              <button
                onClick={() => { onClose(); onDelete && onDelete(vehicle._id); }}
                className="px-4 py-2.5 rounded-xl font-semibold text-white bg-gradient-to-r from-[var(--color-brand-600)] to-[var(--color-brand-700)] hover:shadow-lg transition-colors"
              >
                Delete
              </button>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};

export default VehicleDrawer;
