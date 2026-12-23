import { useState, useEffect } from 'react';
import { Save, IndianRupee, Truck, MapPin, Wrench, Receipt, Loader2 } from 'lucide-react';
import { vehicleAPI, tripAPI } from '../../../services/api';
import Modal from '../../../components/ui/Modal';

const initialFormState = {
  vehicle: '',
  trip: '',
  toll: '',
  other: '',
  maintenance: '',
};

const inputBase =
  "w-full rounded-xl border-2 outline-none transition-all duration-200 bg-white focus:ring-4 focus:ring-[var(--accent-soft)]";
const inputNormal = "border-[var(--card-border)] focus:border-[var(--accent)]";
const inputError = "border-red-400 bg-red-50/50";

const AddExpenseModal = ({ onClose, onSave }) => {
  const [formData, setFormData] = useState(initialFormState);
  const [errors, setErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [vehicles, setVehicles] = useState([]);
  const [trips, setTrips] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      // Vehicles are essential; the optional trip list must not block the
      // form for roles that cannot read trips (e.g. Financial Analyst).
      const [vehResult, tripResult] = await Promise.allSettled([
        vehicleAPI.getAll(),
        tripAPI.getAll(),
      ]);
      if (vehResult.status === 'fulfilled') setVehicles(vehResult.value.data);
      else console.error('Failed to load vehicles', vehResult.reason);
      if (tripResult.status === 'fulfilled') {
        setTrips(tripResult.value.data.filter((t) => t.status === 'COMPLETED' || t.status === 'DISPATCHED'));
      }
      setIsLoading(false);
    };
    fetchData();
  }, []);

  const validate = () => {
    const newErrors = {};
    if (!formData.vehicle) newErrors.vehicle = 'Please select a vehicle';
    if ((!formData.toll || Number(formData.toll) <= 0) && (!formData.other || Number(formData.other) <= 0)) {
      newErrors.toll = 'Enter at least toll or other expense';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSaving(true);
    await onSave({
      vehicle: formData.vehicle,
      trip: formData.trip || undefined,
      toll: Number(formData.toll) || 0,
      other: Number(formData.other) || 0,
    });
    setIsSaving(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const estimatedTotal = (Number(formData.toll) || 0) + (Number(formData.other) || 0);

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount || 0);

  return (
    <Modal onClose={onClose} icon={Receipt} title="Add Expense" subtitle="Record toll or miscellaneous trip expenses">
        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4" noValidate>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 text-[var(--accent)] animate-spin" />
              <span className="ml-3 text-[var(--text-muted)]">Loading data...</span>
            </div>
          ) : (
            <>
              {/* Vehicle */}
              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-[var(--text-main)]">Vehicle *</label>
                <div className="relative">
                  <Truck className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                  <select
                    name="vehicle"
                    value={formData.vehicle}
                    onChange={handleChange}
                    className={`${inputBase} pl-10 pr-4 py-3 appearance-none cursor-pointer ${errors.vehicle ? inputError : inputNormal}`}
                  >
                    <option value="">Select a vehicle</option>
                    {vehicles.map((v) => (
                      <option key={v._id} value={v._id}>
                        {v.name} ({v.regNo})
                      </option>
                    ))}
                  </select>
                </div>
                {errors.vehicle && <p className="text-xs text-red-500">{errors.vehicle}</p>}
              </div>

              {/* Trip (Optional) */}
              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-[var(--text-main)]">
                  Trip <span className="text-[var(--text-muted)] font-normal">(optional)</span>
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                  <select
                    name="trip"
                    value={formData.trip}
                    onChange={handleChange}
                    className={`${inputBase} pl-10 pr-4 py-3 appearance-none cursor-pointer ${inputNormal}`}
                  >
                    <option value="">No trip linked</option>
                    {trips.map((t) => (
                      <option key={t._id} value={t._id}>
                        {t.tripNo} — {t.source} → {t.destination}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Amounts */}
              <div className="bg-[var(--background)]/30 rounded-2xl p-4 border border-[var(--card-border)] space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">Toll Amount</label>
                    <div className="relative">
                      <IndianRupee className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-500" />
                      <input
                        type="number"
                        name="toll"
                        value={formData.toll}
                        onChange={handleChange}
                        min="0"
                        placeholder="0"
                        className={`${inputBase} pl-10 pr-4 py-2.5 ${errors.toll ? inputError : inputNormal}`}
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">Other</label>
                    <div className="relative">
                      <Wrench className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-500" />
                      <input
                        type="number"
                        name="other"
                        value={formData.other}
                        onChange={handleChange}
                        min="0"
                        placeholder="0"
                        className={`${inputBase} pl-10 pr-4 py-2.5 ${errors.other ? inputError : inputNormal}`}
                      />
                    </div>
                  </div>
                </div>
                {errors.toll && <p className="text-xs text-red-500">{errors.toll}</p>}
              </div>

              {/* Estimated Total */}
              {estimatedTotal > 0 && (
                <div className="flex items-center justify-between px-4 py-3 rounded-2xl bg-red-50 border border-red-100">
                  <span className="text-sm font-medium text-red-700">Estimated Total</span>
                  <span className="text-lg font-extrabold text-red-700">{formatCurrency(estimatedTotal)}</span>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-3 px-6 rounded-xl border-2 border-[var(--card-border)] font-semibold text-[var(--text-muted)] hover:bg-[var(--background)] transition-all duration-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving || isLoading}
                  className="btn-primary flex-1 py-3"
                >
                  {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  {isSaving ? 'Saving…' : 'Add Expense'}
                </button>
              </div>
            </>
          )}
        </form>
    </Modal>
  );
};

export default AddExpenseModal;