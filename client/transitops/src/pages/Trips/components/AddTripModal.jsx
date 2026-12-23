import { useState, useEffect } from 'react';
import { Save, MapPin, Package, Gauge, Loader2 } from 'lucide-react';
import { vehicleAPI, driverAPI } from '../../../services/api';
import Modal from '../../../components/ui/Modal';

const initialFormState = {
  source: '',
  destination: '',
  vehicle: '',
  driver: '',
  cargoWeight: '',
  plannedDistance: '',
};

const inputBase =
  "w-full rounded-xl border-2 outline-none transition-all duration-200 bg-white focus:ring-4 focus:ring-[var(--accent-soft)]";
const inputNormal = "border-[var(--card-border)] focus:border-[var(--accent)]";
const inputError = "border-red-400 bg-red-50/50";

const AddTripModal = ({ onClose, onSave }) => {
  const [formData, setFormData] = useState(initialFormState);
  const [errors, setErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [vehRes, drvRes] = await Promise.all([
          vehicleAPI.getAll(),
          driverAPI.getAll(),
        ]);
        setVehicles(vehRes.data.filter((v) => v.status === 'AVAILABLE'));
        // Business rule: expired-license drivers can never be assigned,
        // so they don't belong in the picker at all.
        setDrivers(
          drvRes.data.filter(
            (d) => d.status === 'AVAILABLE' && new Date(d.expiry) >= new Date()
          )
        );
      } catch (err) {
        console.error('Failed to load vehicles/drivers', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const validate = () => {
    const newErrors = {};
    if (!formData.source.trim()) newErrors.source = 'Source is required';
    if (!formData.destination.trim()) newErrors.destination = 'Destination is required';
    if (!formData.vehicle) newErrors.vehicle = 'Please select a vehicle';
    if (!formData.driver) newErrors.driver = 'Please select a driver';
    if (!formData.cargoWeight || Number(formData.cargoWeight) <= 0) {
      newErrors.cargoWeight = 'Enter valid cargo weight';
    }
    if (!formData.plannedDistance || Number(formData.plannedDistance) <= 0) {
      newErrors.plannedDistance = 'Enter valid distance';
    }
    
    // Business rule: Cargo weight must not exceed vehicle capacity
    if (selectedVehicle && Number(formData.cargoWeight) > selectedVehicle.capacity) {
      newErrors.cargoWeight = `Cargo weight (${formData.cargoWeight}kg) exceeds vehicle capacity (${selectedVehicle.capacity}kg)`;
    }
    
    // Business rule: Driver license must not be expired
    const selectedDriver = drivers.find((d) => d._id === formData.driver);
    if (selectedDriver && new Date(selectedDriver.expiry) < new Date()) {
      newErrors.driver = 'Selected driver has an expired license';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSaving(true);
    await onSave({
      source: formData.source.trim(),
      destination: formData.destination.trim(),
      vehicle: formData.vehicle,
      driver: formData.driver,
      cargoWeight: Number(formData.cargoWeight),
      plannedDistance: Number(formData.plannedDistance),
    });
    setIsSaving(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const selectedVehicle = vehicles.find((v) => v._id === formData.vehicle);

  return (
    <Modal
      onClose={onClose}
      icon={MapPin}
      title="Create New Trip"
      subtitle="Assign an available vehicle and driver for this route. The trip starts as a Draft."
    >
        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5" noValidate>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 text-[var(--accent)] animate-spin" />
              <span className="ml-3 text-[var(--text-muted)]">Loading available resources...</span>
            </div>
          ) : (
            <>
              {/* Route Section */}
              <div className="bg-[var(--background)]/30 rounded-2xl p-4 border border-[var(--card-border)]">
                <h3 className="text-sm font-semibold text-[var(--text-muted)] mb-3 flex items-center gap-2">
                  <MapPin className="w-4 h-4" /> Route Details
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-semibold text-[var(--text-main)] mb-1.5">Source</label>
                    <input
                      type="text"
                      name="source"
                      value={formData.source}
                      onChange={handleChange}
                      placeholder="e.g., Ahmedabad"
                      className={`${inputBase} ${errors.source ? inputError : inputNormal}`}
                    />
                    {errors.source && <p className="text-xs text-red-500">{errors.source}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[var(--text-main)] mb-1.5">Destination</label>
                    <input
                      type="text"
                      name="destination"
                      value={formData.destination}
                      onChange={handleChange}
                      placeholder="e.g., Surat"
                      className={`${inputBase} ${errors.destination ? inputError : inputNormal}`}
                    />
                    {errors.destination && <p className="text-xs text-red-500">{errors.destination}</p>}
                  </div>
                </div>
              </div>

              {/* Vehicle & Driver Section */}
              <div className="bg-[var(--background)]/30 rounded-2xl p-4 border border-[var(--card-border)]">
                <h3 className="text-sm font-semibold text-[var(--text-muted)] mb-3">Assignment</h3>
                <div className="grid grid-cols-2 gap-3">
                  {/* Vehicle Selection */}
                  <div>
                    <label className="block text-sm font-semibold text-[var(--text-main)] mb-1.5">Vehicle</label>
                    {vehicles.length === 0 ? (
                      <p className="text-sm text-red-400 bg-red-50 px-4 py-3 rounded-xl">No available vehicles</p>
                    ) : (
                      <select
                        name="vehicle"
                        value={formData.vehicle}
                        onChange={handleChange}
                        className={`${inputBase} appearance-none cursor-pointer ${errors.vehicle ? inputError : inputNormal}`}
                      >
                        <option value="">Select a vehicle</option>
                        {vehicles.map((v) => (
                          <option key={v._id} value={v._id}>
                            {v.name} ({v.regNo}) — {v.type} — {v.capacity}kg
                          </option>
                        ))}
                      </select>
                    )}
                    {errors.vehicle && <p className="text-xs text-red-500">{errors.vehicle}</p>}
                    {selectedVehicle && (
                      <div className="mt-1 flex gap-2 text-xs text-[var(--text-muted)]">
                        <span className="bg-[var(--background)] px-2 py-1 rounded-lg">Cap: {selectedVehicle.capacity}kg</span>
                        <span className="bg-[var(--background)] px-2 py-1 rounded-lg">Type: {selectedVehicle.type}</span>
                      </div>
                    )}
                  </div>

                  {/* Driver Selection */}
                  <div>
                    <label className="block text-sm font-semibold text-[var(--text-main)] mb-1.5">Driver</label>
                    {drivers.length === 0 ? (
                      <p className="text-sm text-red-400 bg-red-50 px-4 py-3 rounded-xl">No available drivers</p>
                    ) : (
                      <select
                        name="driver"
                        value={formData.driver}
                        onChange={handleChange}
                        className={`${inputBase} appearance-none cursor-pointer ${errors.driver ? inputError : inputNormal}`}
                      >
                        <option value="">Select a driver</option>
                        {drivers.map((d) => (
                          <option key={d._id} value={d._id}>
                            {d.name} — {d.licenseNo} — {d.category}
                          </option>
                        ))}
                      </select>
                    )}
                    {errors.driver && <p className="text-xs text-red-500">{errors.driver}</p>}
                  </div>
                </div>
              </div>

              {/* Load Section */}
              <div className="bg-[var(--background)]/30 rounded-2xl p-4 border border-[var(--card-border)]">
                <h3 className="text-sm font-semibold text-[var(--text-muted)] mb-3 flex items-center gap-2">
                  <Package className="w-4 h-4" /> Load & Distance
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-semibold text-[var(--text-main)] mb-1.5">Cargo Weight (kg)</label>
                    <div className="relative">
                      <Package className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                      <input
                        type="number"
                        name="cargoWeight"
                        value={formData.cargoWeight}
                        onChange={handleChange}
                        min="1"
                        placeholder="e.g., 500"
                        className={`${inputBase} ${errors.cargoWeight ? inputError : inputNormal}`}
                      />
                    </div>
                    {errors.cargoWeight && <p className="text-xs text-red-500">{errors.cargoWeight}</p>}
                    {selectedVehicle && Number(formData.cargoWeight) > selectedVehicle.capacity && (
                      <p className="mt-1 text-xs text-amber-500">⚠️ Exceeds vehicle capacity ({selectedVehicle.capacity}kg)</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[var(--text-main)] mb-1.5">Planned Distance (km)</label>
                    <div className="relative">
                      <Gauge className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                      <input
                        type="number"
                        name="plannedDistance"
                        value={formData.plannedDistance}
                        onChange={handleChange}
                        min="1"
                        placeholder="e.g., 200"
                        className={`${inputBase} ${errors.plannedDistance ? inputError : inputNormal}`}
                      />
                    </div>
                    {errors.plannedDistance && <p className="mt-1 text-xs text-red-500">{errors.plannedDistance}</p>}
                  </div>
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
                  className="btn-primary flex-1 py-3"
                >
                  {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  {isSaving ? 'Creating…' : 'Create Trip'}
                </button>
              </div>
            </>
          )}
        </form>
    </Modal>
  );
};

export default AddTripModal;