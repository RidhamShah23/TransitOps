import { useState, useEffect } from 'react';
import { X, Save, Truck, Wrench, IndianRupee, Loader2 } from 'lucide-react';
import { vehicleAPI } from '../../../services/api';

const initialFormState = {
  vehicle: '',
  serviceType: '',
  cost: '',
  date: new Date().toISOString().split('T')[0],
};

const inputBase =
  "w-full rounded-xl border-2 outline-none transition-all duration-200 bg-white focus:ring-4 focus:ring-[var(--accent-soft)]";
const inputNormal = "border-[var(--card-border)] focus:border-[var(--accent)]";
const inputError = "border-red-400 bg-red-50/50";

const AddMaintenanceModal = ({ onClose, onSave }) => {
  const [formData, setFormData] = useState(initialFormState);
  const [errors, setErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [vehicles, setVehicles] = useState([]);

  useEffect(() => {
    const fetchVehicles = async () => {
      try {
        const res = await vehicleAPI.getAll();
        setVehicles(res.data.filter((v) => v.status !== 'RETIRED'));
      } catch (err) {
        console.error('Failed to load vehicles', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchVehicles();
  }, []);

  const validate = () => {
    const newErrors = {};
    if (!formData.vehicle) newErrors.vehicle = 'Please select a vehicle';
    if (!formData.serviceType.trim()) newErrors.serviceType = 'Service type is required';
    if (!formData.cost || Number(formData.cost) <= 0) newErrors.cost = 'Enter valid cost';
    if (!formData.date) newErrors.date = 'Select a date';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSaving(true);
    await onSave({
      vehicle: formData.vehicle,
      serviceType: formData.serviceType.trim(),
      cost: Number(formData.cost),
      date: new Date(formData.date).toISOString(),
    });
    setIsSaving(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl animate-fade-in max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-[var(--card-border)]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
              <Wrench className="w-5 h-5 text-amber-500" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[var(--text-main)]">New Service Record</h2>
              <p className="text-sm text-[var(--text-muted)] mt-0.5">Log vehicle maintenance or repair</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-[var(--background)] transition-colors text-[var(--text-muted)]">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 text-[var(--accent)] animate-spin" />
              <span className="ml-3 text-[var(--text-muted)]">Loading vehicles...</span>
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
                        {v.name} ({v.regNo}) — {v.status}
                      </option>
                    ))}
                  </select>
                </div>
                {errors.vehicle && <p className="text-xs text-red-500">{errors.vehicle}</p>}
              </div>

              {/* Service Type */}
              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-[var(--text-main)]">Service Type *</label>
                <div className="relative">
                  <Wrench className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                  <input
                    type="text"
                    name="serviceType"
                    value={formData.serviceType}
                    onChange={handleChange}
                    placeholder="e.g., Oil Change, Brake Repair"
                    className={`${inputBase} pl-10 pr-4 py-3 ${errors.serviceType ? inputError : inputNormal}`}
                  />
                </div>
                {errors.serviceType && <p className="text-xs text-red-500">{errors.serviceType}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Date */}
                <div className="space-y-1.5">
                  <label className="block text-sm font-semibold text-[var(--text-main)]">Date</label>
                  <input
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleChange}
                    className={`${inputBase} px-4 py-3 ${errors.date ? inputError : inputNormal}`}
                  />
                  {errors.date && <p className="text-xs text-red-500">{errors.date}</p>}
                </div>

                {/* Cost */}
                <div className="space-y-1.5">
                  <label className="block text-sm font-semibold text-[var(--text-main)]">Cost (₹) *</label>
                  <div className="relative">
                    <IndianRupee className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-red-400" />
                    <input
                      type="number"
                      name="cost"
                      value={formData.cost}
                      onChange={handleChange}
                      min="0"
                      placeholder="e.g., 5000"
                      className={`${inputBase} pl-10 pr-4 py-3 ${errors.cost ? inputError : inputNormal}`}
                    />
                  </div>
                  {errors.cost && <p className="text-xs text-red-500">{errors.cost}</p>}
                </div>
              </div>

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
                  className="flex-1 py-3 px-6 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold shadow-lg shadow-amber-500/20 hover:shadow-xl transition-all duration-200 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  {isSaving ? 'Saving...' : 'Create Record'}
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
};

export default AddMaintenanceModal;