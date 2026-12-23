import { useState } from 'react';
import { X, MapPin, Package, Gauge, Calendar, User, Truck, Send, CheckCircle, XCircle, Loader2, Gauge as GaugeIcon, DollarSign, Fuel, ClipboardCheck } from 'lucide-react';
import { useEscapeClose } from '../../../components/ui/useEscapeClose';
import { formatCurrency, formatNumber } from '../../../utils/format';

const statusConfig = {
  DRAFT: {
    label: 'Draft',
    color: 'bg-[var(--status-warning)/15] text-[var(--status-warning)] border-[var(--status-warning)/30]',
    dot: 'bg-[var(--status-warning)]',
    icon: Package,
  },
  DISPATCHED: {
    label: 'Dispatched',
    color: 'bg-[var(--status-info)/15] text-[var(--status-info)] border-[var(--status-info)/30]',
    dot: 'bg-[var(--status-info)]',
    icon: Send,
  },
  COMPLETED: {
    label: 'Completed',
    color: 'bg-[var(--status-success)/15] text-[var(--status-success)] border-[var(--status-success)/30]',
    dot: 'bg-[var(--status-success)]',
    icon: CheckCircle,
  },
  CANCELLED: {
    label: 'Cancelled',
    color: 'bg-[var(--status-danger)/15] text-[var(--status-danger)] border-[var(--status-danger)/30]',
    dot: 'bg-[var(--status-danger)]',
    icon: XCircle,
  },
};

const TripDetailsModal = ({ trip, onClose, onDispatch, onComplete, onCancel, isProcessing, canManage = true }) => {
  // Hooks must run unconditionally, before any early return.
  const [showCompleteForm, setShowCompleteForm] = useState(false);
  const [completeData, setCompleteData] = useState({
    finalOdometer: '',
    fuelConsumed: '',
    revenue: '',
  });
  const [completeErrors, setCompleteErrors] = useState({});
  useEscapeClose(onClose, !!trip);

  if (!trip) return null;

  const StatusIcon = statusConfig[trip.status]?.icon || Package;
  const vehicleName = trip.vehicle?.name || trip.vehicle?.regNo || 'Not assigned';
  const driverName = trip.driver?.name || 'Not assigned';

  const isDraft = trip.status === 'DRAFT';
  const isDispatched = trip.status === 'DISPATCHED';
  const isCompleted = trip.status === 'COMPLETED';
  const isCancelled = trip.status === 'CANCELLED';
  // Lifecycle actions are backend-restricted (DISPATCHER/FLEET_MANAGER).
  const canAct = canManage && !isCompleted && !isCancelled;

  const validateComplete = () => {
    const errors = {};
    const currentOdometer = trip.vehicle?.odometer || 0;
    
    if (!completeData.finalOdometer || Number(completeData.finalOdometer) <= 0) {
      errors.finalOdometer = 'Final odometer is required';
    } else if (Number(completeData.finalOdometer) < currentOdometer) {
      errors.finalOdometer = `Final odometer cannot be less than current (${currentOdometer.toLocaleString()} km)`;
    }
    
    if (!completeData.fuelConsumed || Number(completeData.fuelConsumed) <= 0) {
      errors.fuelConsumed = 'Fuel consumed is required';
    }
    
    if (!completeData.revenue || Number(completeData.revenue) <= 0) {
      errors.revenue = 'Revenue is required';
    }
    
    setCompleteErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCompleteSubmit = async (e) => {
    e.preventDefault();
    if (!validateComplete()) return;
    
    await onComplete({
      finalOdometer: Number(completeData.finalOdometer),
      fuelConsumed: Number(completeData.fuelConsumed),
      revenue: Number(completeData.revenue),
    });
    setShowCompleteForm(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl animate-fade-in max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-[var(--card-border)]">
          <div className="flex items-center gap-3">
            <code className="text-lg font-mono font-bold text-[var(--text-main)] bg-[var(--background)] px-3 py-1.5 rounded-xl">
              {trip.tripNo}
            </code>
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${statusConfig[trip.status]?.color}`}>
              <StatusIcon className="w-3.5 h-3.5" />
              {statusConfig[trip.status]?.label}
            </span>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-[var(--background)] transition-colors text-[var(--text-muted)]">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          {/* Route Map */}
          <div className="bg-[var(--background)]/30 rounded-2xl p-5 border border-[var(--card-border)]">
            <div className="flex items-start gap-4">
              <div className="flex flex-col items-center gap-1">
                <div className="w-3 h-3 rounded-full bg-[var(--accent)]" />
                <div className="w-0.5 h-10 bg-gradient-to-b from-[var(--accent)] to-[var(--primary)]" />
                <div className="w-3 h-3 rounded-full bg-[var(--primary)]" />
              </div>
              <div className="flex-1 space-y-4">
                <div>
                  <p className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">Source</p>
                  <div className="flex items-center gap-2 mt-1">
                    <MapPin className="w-4 h-4 text-[var(--accent)]" />
                    <p className="font-semibold text-[var(--text)]">{trip.source}</p>
                  </div>
                </div>
                <div>
                  <p className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">Destination</p>
                  <div className="flex items-center gap-2 mt-1">
                    <MapPin className="w-4 h-4 text-blue-500" />
                    <p className="font-semibold text-[var(--text)]">{trip.destination}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Assignment Details */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-[var(--background)]/30 rounded-2xl p-4 border border-[var(--card-border)]">
              <div className="flex items-center gap-2 mb-2">
                <Truck className="w-4 h-4 text-[var(--accent)]" />
                <p className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">Vehicle</p>
              </div>
              <p className="font-semibold text-[var(--text)]">{vehicleName}</p>
              {trip.vehicle?.regNo && (
                <p className="text-xs text-[var(--text-muted)] mt-0.5">{trip.vehicle.regNo} · {trip.vehicle.type}</p>
              )}
            </div>
            <div className="bg-[var(--background)]/30 rounded-2xl p-4 border border-[var(--card-border)]">
              <div className="flex items-center gap-2 mb-2">
                <User className="w-4 h-4 text-[var(--accent)]" />
                <p className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">Driver</p>
              </div>
              <p className="font-semibold text-[var(--text)]">{driverName}</p>
              {trip.driver?.licenseNo && (
                <p className="text-xs text-[var(--text-muted)] mt-0.5">{trip.driver.licenseNo}</p>
              )}
            </div>
          </div>

          {/* Load & Distance */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-[var(--background)]/30 rounded-2xl p-4 border border-[var(--card-border)]">
              <div className="flex items-center gap-2 mb-2">
                <Package className="w-4 h-4 text-amber-500" />
                <p className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">Cargo Weight</p>
              </div>
              <p className="text-2xl font-bold text-[var(--text-main)]">{trip.cargoWeight} <span className="text-sm font-normal text-[var(--text-muted)]/50">kg</span></p>
            </div>
            <div className="bg-[var(--background)]/30 rounded-2xl p-4 border border-[var(--card-border)]">
              <div className="flex items-center gap-2 mb-2">
                <Gauge className="w-4 h-4 text-blue-500" />
                <p className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">Planned Distance</p>
              </div>
              <p className="text-2xl font-bold text-[var(--text-main)]">{trip.plannedDistance} <span className="text-sm font-normal text-[var(--text-muted)]/50">km</span></p>
            </div>
          </div>

          {/* Completion outcomes (recorded on completion) */}
          {isCompleted && (
            <div className="rounded-2xl p-5 border border-emerald-200 bg-emerald-50/60">
              <h4 className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)] mb-3">
                <ClipboardCheck className="w-4 h-4 text-emerald-600" /> Completion Record
              </h4>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div>
                  <p className="text-lg font-extrabold tabular-nums text-[var(--text-primary)]">
                    {trip.finalOdometer != null ? `${formatNumber(trip.finalOdometer)}` : '—'}
                    <span className="text-xs font-medium text-[var(--text-tertiary)]"> km</span>
                  </p>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-tertiary)] mt-0.5">Final Odometer</p>
                </div>
                <div>
                  <p className="text-lg font-extrabold tabular-nums text-[var(--text-primary)]">
                    {trip.fuelConsumed != null ? `${trip.fuelConsumed}` : '—'}
                    <span className="text-xs font-medium text-[var(--text-tertiary)]"> L</span>
                  </p>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-tertiary)] mt-0.5">Fuel Consumed</p>
                </div>
                <div>
                  <p className="text-lg font-extrabold tabular-nums text-[var(--text-primary)]">
                    {trip.revenue != null ? formatCurrency(trip.revenue) : '—'}
                  </p>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-tertiary)] mt-0.5">Revenue</p>
                </div>
              </div>
            </div>
          )}

          {/* Created At */}
          {trip.createdAt && (
            <div className="flex items-center gap-2 text-sm text-[var(--text-muted)]/50">
              <Calendar className="w-4 h-4" />
              Created on {new Date(trip.createdAt).toLocaleDateString('en-GB', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </div>
          )}

          {/* Complete Trip Form */}
          {showCompleteForm && (
            <form onSubmit={handleCompleteSubmit} className="space-y-4 p-4 bg-[var(--background)]/30 rounded-2xl border border-[var(--card-border)]">
              <h4 className="font-semibold text-[var(--text-main)] flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-[var(--status-success)]" />
                Complete Trip
              </h4>
              <p className="text-xs text-[var(--text-muted)]">Enter final trip details</p>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-[var(--text-main)] mb-1.5">Final Odometer (km) *</label>
                  <div className="relative">
                    <GaugeIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                    <input
                      type="number"
                      value={completeData.finalOdometer}
                      onChange={(e) => setCompleteData(prev => ({ ...prev, finalOdometer: e.target.value }))}
                      min={trip.vehicle?.odometer || 0}
                      placeholder="e.g., 50000"
                      className={`w-full pl-10 pr-4 py-3 rounded-xl border-2 outline-none transition-all duration-200 ${
                        completeErrors.finalOdometer ? 'border-red-400 bg-red-50/50' : 'border-[var(--card-border)] bg-white focus:border-[var(--accent)] focus:ring-4 focus:ring-[var(--accent-soft)]'
                      }`}
                    />
                  </div>
                  {completeErrors.finalOdometer && <p className="mt-1 text-xs text-red-500">{completeErrors.finalOdometer}</p>}
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-[var(--text-main)] mb-1.5">Fuel Consumed (L) *</label>
                  <div className="relative">
                    <Fuel className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                    <input
                      type="number"
                      value={completeData.fuelConsumed}
                      onChange={(e) => setCompleteData(prev => ({ ...prev, fuelConsumed: e.target.value }))}
                      min="0.1"
                      step="0.1"
                      placeholder="e.g., 50"
                      className={`w-full pl-10 pr-4 py-3 rounded-xl border-2 outline-none transition-all duration-200 ${
                        completeErrors.fuelConsumed ? 'border-red-400 bg-red-50/50' : 'border-[var(--card-border)] bg-white focus:border-[var(--accent)] focus:ring-4 focus:ring-[var(--accent-soft)]'
                      }`}
                    />
                  </div>
                  {completeErrors.fuelConsumed && <p className="mt-1 text-xs text-red-500">{completeErrors.fuelConsumed}</p>}
                </div>
                
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-[var(--text-main)] mb-1.5">Revenue (₹) *</label>
                  <div className="relative">
                    <DollarSign className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                    <input
                      type="number"
                      value={completeData.revenue}
                      onChange={(e) => setCompleteData(prev => ({ ...prev, revenue: e.target.value }))}
                      min="1"
                      placeholder="e.g., 25000"
                      className={`w-full pl-10 pr-4 py-3 rounded-xl border-2 outline-none transition-all duration-200 ${
                        completeErrors.revenue ? 'border-red-400 bg-red-50/50' : 'border-[var(--card-border)] bg-white focus:border-[var(--accent)] focus:ring-4 focus:ring-[var(--accent-soft)]'
                      }`}
                    />
                  </div>
                  {completeErrors.revenue && <p className="mt-1 text-xs text-red-500">{completeErrors.revenue}</p>}
                </div>
              </div>
              
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCompleteForm(false)}
                  className="flex-1 py-3 px-6 rounded-xl border-2 border-[var(--card-border)] font-semibold text-[var(--text-muted)] hover:bg-[var(--background)] transition-all duration-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="btn-primary flex-1 py-3"
                >
                  {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                  {isProcessing ? 'Completing...' : 'Complete Trip'}
                </button>
              </div>
            </form>
          )}

          {/* Action Buttons */}
          {canAct && !showCompleteForm && (
            <div className="flex gap-3 pt-2 border-t border-[var(--card-border)]">
              {isDraft && (
                <button
                  onClick={onDispatch}
                  disabled={isProcessing}
                  className="btn-primary flex-1 py-3"
                >
                  {isProcessing ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  Dispatch Trip
                </button>
              )}
              {isDispatched && (
                <button
                  onClick={() => setShowCompleteForm(true)}
                  disabled={isProcessing}
                  className="flex-1 py-3 px-6 rounded-xl bg-gradient-to-r from-[var(--primary)] to-[var(--primary)]/90 text-white font-semibold shadow-lg shadow-[var(--primary)]/20 hover:shadow-xl transition-all duration-200 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isProcessing ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <CheckCircle className="w-4 h-4" />
                  )}
                  Complete Trip
                </button>
              )}
              {(isDraft || isDispatched) && (
                <button
                  onClick={onCancel}
                  disabled={isProcessing}
                  className="py-3 px-6 rounded-xl border-2 border-[var(--card-border)] text-[var(--text-muted)] hover:bg-[var(--background)] transition-all duration-200 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isProcessing ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <XCircle className="w-4 h-4" />
                  )}
                  Cancel
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TripDetailsModal;