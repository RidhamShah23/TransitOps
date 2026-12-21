import { useState } from 'react';
import { Package, Gauge, Calendar, User, Truck, Send, CheckCircle, Loader2, CheckCircle2 } from 'lucide-react';
import Modal from '../../../components/ui/Modal';
import StatusBadge from '../../../components/ui/StatusBadge';
import Field from '../../../components/ui/Field';
import NumberInput from '../../../components/ui/NumberInput';

const TripDetailsModal = ({ trip, onClose, onDispatch, onComplete, onCancel, isProcessing }) => {
  const [showCompleteForm, setShowCompleteForm] = useState(false);
  const [completeData, setCompleteData] = useState({
    finalOdometer: '',
    fuelConsumed: '',
    revenue: '',
  });
  const [completeErrors, setCompleteErrors] = useState({});

  if (!trip) return null;

  const vehicleName = trip.vehicle?.name || trip.vehicle?.regNo || 'Not assigned';
  const driverName = trip.driver?.name || 'Not assigned';

  const isDraft = trip.status === 'DRAFT';
  const isDispatched = trip.status === 'DISPATCHED';
  const isCompleted = trip.status === 'COMPLETED';
  const isCancelled = trip.status === 'CANCELLED';
  const canAct = !isCompleted && !isCancelled;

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

  const handleCompleteSubmit = async () => {
    if (!validateComplete()) return;
    await onComplete({
      finalOdometer: Number(completeData.finalOdometer),
      fuelConsumed: Number(completeData.fuelConsumed),
      revenue: Number(completeData.revenue),
    });
    setShowCompleteForm(false);
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={`Trip ${trip.tripNo}`}
      width={560}
      footer={
        canAct && !showCompleteForm ? (
          <div className="flex gap-3">
            {isDraft && (
              <button
                onClick={onDispatch}
                disabled={isProcessing}
                className="flex-1 py-3 px-6 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold shadow-lg shadow-amber-500/20 hover:shadow-xl transition-all duration-200 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                Dispatch Trip
              </button>
            )}
            {isDispatched && (
              <button
                onClick={() => setShowCompleteForm(true)}
                disabled={isProcessing}
                className="flex-1 py-3 px-6 rounded-xl bg-gradient-to-r from-[var(--color-brand-600)] to-[var(--color-brand-700)] text-white font-semibold shadow-lg shadow-[var(--color-brand-600)]/20 hover:shadow-xl transition-all duration-200 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                Complete Trip
              </button>
            )}
            {(isDraft || isDispatched) && (
              <button
                onClick={onCancel}
                disabled={isProcessing}
                className="py-3 px-5 rounded-xl border-2 border-[var(--card-border)] text-[var(--text-secondary)] hover:bg-[var(--background)] transition-colors"
              >
                Cancel Trip
              </button>
            )}
          </div>
        ) : undefined
      }
    >
      <div className="space-y-5">
        {/* Route */}
        <div className="bg-[var(--background)]/40 rounded-2xl p-5 border border-[var(--card-border)]">
          <div className="flex items-center gap-2 mb-4">
            <StatusBadge status={trip.status} />
          </div>
          <div className="flex items-start gap-4">
            <div className="flex flex-col items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-[var(--color-brand-600)]" />
              <div className="w-0.5 h-10 bg-gradient-to-b from-[var(--color-brand-600)] to-[var(--color-brand-700)]" />
              <div className="w-3 h-3 rounded-full bg-[var(--color-brand-700)]" />
            </div>
            <div className="flex-1 space-y-3">
              <div>
                <p className="text-xs font-semibold text-[var(--text-tertiary)] uppercase tracking-wider">From</p>
                <p className="font-semibold text-[var(--text-primary)]">{trip.source}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-[var(--text-tertiary)] uppercase tracking-wider">To</p>
                <p className="font-semibold text-[var(--text-primary)]">{trip.destination}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Assignment */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-[var(--background)]/40 rounded-2xl p-4 border border-[var(--card-border)]">
            <div className="flex items-center gap-2 mb-2">
              <Truck className="w-4 h-4 text-[var(--color-brand-600)]" />
              <p className="text-xs font-semibold text-[var(--text-tertiary)] uppercase tracking-wider">Vehicle</p>
            </div>
            <p className="font-semibold text-[var(--text-primary)]">{vehicleName}</p>
            {trip.vehicle?.regNo && <p className="text-xs text-[var(--text-tertiary)] mt-0.5">{trip.vehicle.regNo} · {trip.vehicle.type}</p>}
          </div>
          <div className="bg-[var(--background)]/40 rounded-2xl p-4 border border-[var(--card-border)]">
            <div className="flex items-center gap-2 mb-2">
              <User className="w-4 h-4 text-[var(--color-brand-600)]" />
              <p className="text-xs font-semibold text-[var(--text-tertiary)] uppercase tracking-wider">Driver</p>
            </div>
            <p className="font-semibold text-[var(--text-primary)]">{driverName}</p>
            {trip.driver?.licenseNo && <p className="text-xs text-[var(--text-tertiary)] mt-0.5">{trip.driver.licenseNo}</p>}
          </div>
        </div>

        {/* Cargo & distance */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-[var(--background)]/40 rounded-2xl p-4 border border-[var(--card-border)]">
            <div className="flex items-center gap-2 mb-2">
              <Package className="w-4 h-4 text-[var(--status-warning)]" />
              <p className="text-xs font-semibold text-[var(--text-tertiary)] uppercase tracking-wider">Cargo Weight</p>
            </div>
            <p className="text-2xl font-bold text-[var(--text-primary)]">{trip.cargoWeight} <span className="text-sm font-normal text-[var(--text-tertiary)]">kg</span></p>
          </div>
          <div className="bg-[var(--background)]/40 rounded-2xl p-4 border border-[var(--card-border)]">
            <div className="flex items-center gap-2 mb-2">
              <Gauge className="w-4 h-4 text-[var(--status-info)]" />
              <p className="text-xs font-semibold text-[var(--text-tertiary)] uppercase tracking-wider">Planned Distance</p>
            </div>
            <p className="text-2xl font-bold text-[var(--text-primary)]">{trip.plannedDistance} <span className="text-sm font-normal text-[var(--text-tertiary)]">km</span></p>
          </div>
        </div>

        {trip.createdAt && (
          <div className="flex items-center gap-2 text-sm text-[var(--text-tertiary)]">
            <Calendar className="w-4 h-4" />
            Created on {new Date(trip.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
          </div>
        )}

        {/* Complete trip form */}
        {showCompleteForm && (
          <div className="space-y-4 p-4 bg-[var(--background)]/40 rounded-2xl border border-[var(--card-border)]">
            <h4 className="font-semibold text-[var(--text-primary)] flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-[var(--status-success)]" />
              Complete Trip
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Final Odometer (km)" required error={completeErrors.finalOdometer}>
                <NumberInput
                  value={completeData.finalOdometer}
                  min={trip.vehicle?.odometer || 0}
                  onChange={(e) => setCompleteData((p) => ({ ...p, finalOdometer: e.target.value }))}
                  placeholder="e.g., 50000"
                />
              </Field>
              <Field label="Fuel Consumed (L)" required error={completeErrors.fuelConsumed}>
                <NumberInput
                  value={completeData.fuelConsumed}
                  min="0.1"
                  step="0.1"
                  onChange={(e) => setCompleteData((p) => ({ ...p, fuelConsumed: e.target.value }))}
                  placeholder="e.g., 50"
                />
              </Field>
              <Field label="Revenue (₹)" required error={completeErrors.revenue}>
                <NumberInput
                  value={completeData.revenue}
                  min="1"
                  onChange={(e) => setCompleteData((p) => ({ ...p, revenue: e.target.value }))}
                  placeholder="e.g., 25000"
                />
              </Field>
            </div>
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setShowCompleteForm(false)} className="px-4 py-2.5 rounded-xl border-2 border-[var(--card-border)] font-semibold text-[var(--text-secondary)] hover:bg-[var(--background)] transition-colors">Cancel</button>
              <button type="button" onClick={handleCompleteSubmit} className="px-4 py-2.5 rounded-xl font-semibold text-white bg-gradient-to-r from-[var(--color-brand-600)] to-[var(--color-brand-700)] hover:shadow-lg transition-colors">
                Save
              </button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};

export default TripDetailsModal;
