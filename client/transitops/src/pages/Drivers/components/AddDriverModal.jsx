import { useState } from 'react';
import { Save, Loader2, UserPlus } from 'lucide-react';
import Modal from '../../../components/ui/Modal';

const initialFormState = {
  name: '',
  licenseNo: '',
  category: '',
  expiry: '',
  contact: '',
  tripCompleted: 0,
  safetyStatus: 'Good',
  status: 'AVAILABLE',
};

const inputBase =
  "w-full rounded-xl border-2 outline-none transition-all duration-200 bg-[var(--background)]/50 focus:ring-4 focus-ring-[var(--accent-soft)]";
const inputNormal = "border-[var(--card-border)] focus:border-[var(--accent)]";
const inputError = "border-red-400 bg-red-50/50";

const AddDriverModal = ({ driver, onClose, onSave }) => {
  // Modal mounts fresh on each open, so initialize from the prop directly.
  const [formData, setFormData] = useState(() =>
    driver
      ? {
          name: driver.name || '',
          licenseNo: driver.licenseNo || '',
          category: driver.category || '',
          expiry: driver.expiry ? new Date(driver.expiry).toISOString().split('T')[0] : '',
          contact: driver.contact || '',
          tripCompleted: driver.tripCompleted || 0,
          safetyStatus: driver.safetyStatus || 'Good',
          status: driver.status || 'AVAILABLE',
        }
      : initialFormState
  );
  const [errors, setErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const isEditing = !!driver;

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.licenseNo.trim()) newErrors.licenseNo = 'License number is required';
    if (!formData.category.trim()) newErrors.category = 'Category is required';
    if (!formData.expiry) newErrors.expiry = 'Expiry date is required';
    else if (!formData.expiry) newErrors.expiry = 'Expiry date is required';
    if (!formData.contact.trim()) newErrors.contact = 'Contact is required';
    else if (!/^[\d\s+\-()]{7,15}$/.test(formData.contact)) newErrors.contact = 'Enter a valid phone number';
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
        expiry: new Date(formData.expiry).toISOString(),
        tripCompleted: Number(formData.tripCompleted),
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
      icon={UserPlus}
      title={isEditing ? 'Edit Driver' : 'Add New Driver'}
      subtitle={isEditing ? 'Update driver information' : 'Enter the details of the new driver'}
    >
        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4" noValidate>
          <div className="grid grid-cols-2 gap-4">
            {/* Name */}
            <div className="col-span-2">
              <label className="block text-sm font-semibold text-[var(--text-main)] mb-1.5">Full Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className={`${inputBase} ${errors.name ? inputError : inputNormal}`}
                placeholder="John Doe"
              />
              {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
            </div>

            {/* License No */}
            <div>
              <label className="block text-sm font-semibold text-[var(--text-main)] mb-1.5">License Number</label>
              <input
                type="text"
                name="licenseNo"
                value={formData.licenseNo}
                onChange={handleChange}
                className={`${inputBase} ${errors.licenseNo ? inputError : inputNormal}`}
                placeholder="GJ01 2024 12345"
              />
              {errors.licenseNo && <p className="mt-1 text-xs text-red-500">{errors.licenseNo}</p>}
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-semibold text-[var(--text-main)] mb-1.5">Category</label>
              <input
                type="text"
                name="category"
                value={formData.category}
                onChange={handleChange}
                className={`${inputBase} ${errors.category ? inputError : inputNormal}`}
                placeholder="Heavy Vehicle"
              />
              {errors.category && <p className="mt-1 text-xs text-red-500">{errors.category}</p>}
            </div>

            {/* Contact */}
            <div>
              <label className="block text-sm font-semibold text-[var(--text-main)] mb-1.5">Contact Number</label>
              <input
                type="text"
                name="contact"
                value={formData.contact}
                onChange={handleChange}
                className={`${inputBase} ${errors.contact ? inputError : inputNormal}`}
                placeholder="+91 98765 43210"
              />
              {errors.contact && <p className="mt-1 text-xs text-red-500">{errors.contact}</p>}
            </div>

            {/* Expiry */}
            <div>
              <label className="block text-sm font-semibold text-[var(--text-main)] mb-1.5">License Expiry</label>
              <input
                type="date"
                name="expiry"
                value={formData.expiry}
                onChange={handleChange}
                className={`${inputBase} ${errors.expiry ? inputError : inputNormal}`}
              />
              {errors.expiry && <p className="mt-1 text-xs text-red-500">{errors.expiry}</p>}
            </div>

            {/* Status */}
            <div>
              <label className="block text-sm font-semibold text-[var(--text-main)] mb-1.5">Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className={`${inputBase} appearance-none cursor-pointer ${errors.status ? inputError : inputNormal}`}
              >
                <option value="AVAILABLE">Available</option>
                <option value="ON_TRIP">On Trip</option>
                <option value="OFF_DUTY">Off Duty</option>
                <option value="SUSPENDED">Suspended</option>
              </select>
            </div>

            {/* Safety Status */}
            <div className="col-span-2">
              <label className="block text-sm font-semibold text-[var(--text-main)] mb-1.5">Safety Status</label>
              <div className="flex gap-3">
                {['Good', 'Average', 'Poor'].map((status) => (
                  <label
                    key={status}
                    className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-2xl border cursor-pointer transition-all duration-200 ${
                      formData.safetyStatus === status
                        ? status === 'Good'
                          ? 'border-green-400 bg-green-50'
                          : status === 'Average'
                          ? 'border-yellow-400 bg-yellow-50'
                          : 'border-red-400 bg-red-50'
                        : 'border-[var(--card-border)] hover:border-[var(--accent)]/40'
                    }`}
                  >
                    <input
                      type="radio"
                      name="safetyStatus"
                      value={status}
                      checked={formData.safetyStatus === status}
                      onChange={handleChange}
                      className="sr-only"
                    />
                    <span className={`w-2.5 h-2.5 rounded-full ${
                      status === 'Good' ? 'bg-green-500' : status === 'Average' ? 'bg-yellow-500' : 'bg-red-500'
                    }`} />
                    <span className="text-sm font-medium">{status}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Trip Completed */}
            <div className="col-span-2">
              <label className="block text-sm font-semibold text-[var(--text-main)] mb-1.5">Trips Completed</label>
              <input
                type="number"
                name="tripCompleted"
                value={formData.tripCompleted}
                onChange={handleChange}
                min="0"
                className={`${inputBase} ${errors.tripCompleted ? inputError : inputNormal}`}
              />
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
              disabled={isSaving}
              className="btn-primary flex-1"
            >
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {isSaving ? 'Saving…' : isEditing ? 'Update Driver' : 'Add Driver'}
            </button>
          </div>
        </form>
    </Modal>
  );
};

export default AddDriverModal;