import { useState } from 'react';
import { Truck, Save, Loader2, IdCard, Cog, BadgeIndianRupee } from 'lucide-react';
import Modal from '../ui/Modal';

const initialFormState = {
  regNo: '',
  name: '',
  type: '',
  capacity: '',
  odometer: 0,
  acqCost: '',
  region: '',
  status: 'AVAILABLE',
};

const fieldClass = (hasError) =>
  `w-full px-4 py-2.5 rounded-xl border bg-white outline-none transition-all duration-200 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-quaternary)] focus:border-[var(--accent)] focus:ring-4 focus:ring-[var(--accent-soft)] disabled:opacity-60 ${
    hasError ? 'border-red-400 bg-red-50/50' : 'border-[var(--card-border)]'
  }`;

const Section = ({ icon: Icon, title, hint, children }) => (
  <section className="rounded-2xl border border-[var(--card-border)] bg-[var(--background)]/40 p-4 sm:p-5">
    <h3 className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
      <Icon className="w-4 h-4 text-[var(--color-brand-700)]" /> {title}
    </h3>
    {hint && <p className="text-xs text-[var(--text-tertiary)] mt-1 mb-4">{hint}</p>}
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-3">{children}</div>
  </section>
);

const Field = ({ label, required, error, children, className = '' }) => (
  <div className={className}>
    <label className="block text-sm font-semibold text-[var(--text-primary)] mb-1.5">
      {label} {required && <span className="text-red-500" aria-hidden="true">*</span>}
    </label>
    {children}
    {error && (
      <p role="alert" className="mt-1.5 text-xs font-medium text-red-600">
        {error}
      </p>
    )}
  </div>
);

const AddVehicleModal = ({ vehicle, onClose, onSave }) => {
  // Modal mounts fresh on each open, so initialize from the prop directly.
  const [formData, setFormData] = useState(() =>
    vehicle
      ? {
          regNo: vehicle.regNo || '',
          name: vehicle.name || '',
          type: vehicle.type || '',
          capacity: vehicle.capacity || '',
          odometer: vehicle.odometer || 0,
          acqCost: vehicle.acqCost || '',
          region: vehicle.region || '',
          status: vehicle.status || 'AVAILABLE',
        }
      : initialFormState
  );
  const [errors, setErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const isEditing = !!vehicle;

  const validate = () => {
    const newErrors = {};
    if (!formData.regNo.trim()) newErrors.regNo = 'Registration number is required';
    if (!formData.name.trim()) newErrors.name = 'Vehicle name is required';
    if (!formData.type.trim()) newErrors.type = 'Type is required';
    if (!formData.capacity || Number(formData.capacity) <= 0) newErrors.capacity = 'Enter a valid capacity';
    if (!formData.acqCost || Number(formData.acqCost) <= 0) newErrors.acqCost = 'Enter a valid acquisition cost';
    if (Number(formData.odometer) < 0) newErrors.odometer = 'Odometer cannot be negative';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSaving || !validate()) return;
    setIsSaving(true);
    try {
      await onSave({
        ...formData,
        regNo: formData.regNo.trim().toUpperCase(),
        name: formData.name.trim(),
        region: formData.region.trim() || undefined,
        capacity: Number(formData.capacity),
        odometer: Number(formData.odometer),
        acqCost: Number(formData.acqCost),
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  return (
    <Modal
      onClose={onClose}
      icon={Truck}
      title={isEditing ? 'Edit Vehicle' : 'Add New Vehicle'}
      subtitle={isEditing ? `Update ${vehicle.regNo}` : 'Register a vehicle into the fleet'}
      footer={
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="btn-secondary flex-1 justify-center"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="vehicle-form"
            disabled={isSaving}
            className="btn-primary flex-1"
          >
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {isSaving ? 'Saving…' : isEditing ? 'Update Vehicle' : 'Add Vehicle'}
          </button>
        </div>
      }
    >
      <form id="vehicle-form" onSubmit={handleSubmit} className="p-6 space-y-5" noValidate>
        <Section icon={IdCard} title="Vehicle Identity" hint="Registration numbers are unique across the fleet.">
          <Field label="Registration No" required error={errors.regNo}>
            <input
              type="text"
              name="regNo"
              value={formData.regNo}
              onChange={handleChange}
              placeholder="e.g. GJ01AB1234"
              disabled={isEditing}
              className={`${fieldClass(errors.regNo)} uppercase font-mono`}
            />
            {isEditing && <p className="text-[11px] text-[var(--text-tertiary)] mt-1">Registration cannot be changed after creation.</p>}
          </Field>
          <Field label="Vehicle Name / Model" required error={errors.name}>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g. TATA TRUCK-01"
              className={fieldClass(errors.name)}
            />
          </Field>
          <Field label="Type" required error={errors.type}>
            <select name="type" value={formData.type} onChange={handleChange} className={`${fieldClass(errors.type)} appearance-none cursor-pointer`}>
              <option value="">Select type</option>
              <option value="Van">Van</option>
              <option value="Truck">Truck</option>
              <option value="Mini">Mini</option>
              <option value="Bus">Bus</option>
            </select>
          </Field>
          <Field label="Region" error={errors.region}>
            <input
              type="text"
              name="region"
              value={formData.region}
              onChange={handleChange}
              placeholder="e.g. West"
              className={fieldClass(errors.region)}
            />
            <p className="text-[11px] text-[var(--text-tertiary)] mt-1">Used by the dashboard Region filter. Optional.</p>
          </Field>
        </Section>

        <Section icon={Cog} title="Capacity & Usage">
          <Field label="Max Load Capacity (kg)" required error={errors.capacity}>
            <input type="number" name="capacity" value={formData.capacity} onChange={handleChange} min="1" placeholder="e.g. 5000" className={fieldClass(errors.capacity)} />
          </Field>
          <Field label="Odometer (km)" error={errors.odometer}>
            <input type="number" name="odometer" value={formData.odometer} onChange={handleChange} min="0" placeholder="e.g. 0" className={fieldClass(errors.odometer)} />
          </Field>
        </Section>

        <Section icon={BadgeIndianRupee} title="Cost & Status">
          <Field label="Acquisition Cost (₹)" required error={errors.acqCost}>
            <input type="number" name="acqCost" value={formData.acqCost} onChange={handleChange} min="1" placeholder="e.g. 2450000" className={fieldClass(errors.acqCost)} />
          </Field>
          <Field label="Status">
            <select name="status" value={formData.status} onChange={handleChange} className={`${fieldClass()} appearance-none cursor-pointer`}>
              <option value="AVAILABLE">Available</option>
              <option value="ON_TRIP">On Trip</option>
              <option value="IN_SHOP">In Shop</option>
              <option value="RETIRED">Retired</option>
            </select>
            <p className="text-[11px] text-[var(--text-tertiary)] mt-1">Trip and maintenance actions keep this in sync automatically.</p>
          </Field>
        </Section>
      </form>
    </Modal>
  );
};

export default AddVehicleModal;
