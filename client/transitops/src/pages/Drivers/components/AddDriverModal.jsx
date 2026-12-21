import { useState } from 'react';
import { User } from 'lucide-react';
import Field from '../../../components/ui/Field';
import TextInput from '../../../components/ui/TextInput';
import NumberInput from '../../../components/ui/NumberInput';
import Select from '../../../components/ui/Select';
import DateInput from '../../../components/ui/DateInput';
import FormSection from '../../../components/ui/FormSection';
import FormActions from '../../../components/ui/FormActions';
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

const CATEGORIES = ['Heavy Vehicle', 'Medium Vehicle', 'Light Vehicle'];
const STATUSES = ['AVAILABLE', 'ON_TRIP', 'OFF_DUTY', 'SUSPENDED'];

const initialFormFromDriver = (driver) => ({
  name: driver.name || '',
  licenseNo: driver.licenseNo || '',
  category: driver.category || '',
  expiry: driver.expiry ? new Date(driver.expiry).toISOString().split('T')[0] : '',
  contact: driver.contact || '',
  tripCompleted: driver.tripCompleted || 0,
  safetyStatus: driver.safetyStatus || 'Good',
  status: driver.status || 'AVAILABLE',
});

const AddDriverModal = ({ driver, onClose, onSave }) => {
  const [formData, setFormData] = useState(() => (driver ? initialFormFromDriver(driver) : initialFormState));
  const [errors, setErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const isEditing = !!driver;

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.licenseNo.trim()) newErrors.licenseNo = 'License number is required';
    if (!formData.category.trim()) newErrors.category = 'Category is required';
    if (!formData.expiry) newErrors.expiry = 'Expiry date is required';
    if (!formData.contact.trim()) newErrors.contact = 'Contact is required';
    else if (!/^[\d\s+\-()]{7,15}$/.test(formData.contact)) newErrors.contact = 'Enter a valid phone number';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setIsSaving(true);
    await onSave({
      ...formData,
      expiry: new Date(formData.expiry).toISOString(),
      tripCompleted: Number(formData.tripCompleted) || 0,
    });
    setIsSaving(false);
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={isEditing ? 'Edit Driver' : 'Add New Driver'}
      footer={<FormActions onCancel={onClose} onSubmit={handleSubmit} submitLabel={isEditing ? 'Update Driver' : 'Add Driver'} saving={isSaving} />}
    >
      <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} className="space-y-5">
        <FormSection title="Driver details" icon={<User className="w-4 h-4" />}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Full Name" required error={errors.name}>
              <TextInput name="name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="John Doe" />
            </Field>
            <Field label="License Number" required error={errors.licenseNo}>
              <TextInput name="licenseNo" value={formData.licenseNo} onChange={(e) => setFormData({ ...formData, licenseNo: e.target.value })} placeholder="GJ01 2024 12345" />
            </Field>
            <Field label="Category" required error={errors.category}>
              <Select name="category" value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })}>
                <option value="">Select category</option>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </Select>
            </Field>
            <Field label="Contact Number" required error={errors.contact}>
              <TextInput name="contact" value={formData.contact} onChange={(e) => setFormData({ ...formData, contact: e.target.value })} placeholder="+91 98765 43210" />
            </Field>
            <Field label="License Expiry" required error={errors.expiry}>
              <DateInput name="expiry" value={formData.expiry} onChange={(e) => setFormData({ ...formData, expiry: e.target.value })} />
            </Field>
            <Field label="Trips Completed">
              <NumberInput name="tripCompleted" min={0} value={formData.tripCompleted} onChange={(e) => setFormData({ ...formData, tripCompleted: e.target.value })} />
            </Field>
          </div>
        </FormSection>

        <FormSection title="Status">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Status">
              <Select name="status" value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })}>
                {STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
              </Select>
            </Field>
            <Field label="Safety Status">
              <div className="flex gap-2">
                {['Good', 'Average', 'Poor'].map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setFormData({ ...formData, safetyStatus: status })}
                    className={`flex-1 py-2.5 rounded-xl border-2 text-sm font-semibold transition-all ${
                      formData.safetyStatus === status
                        ? status === 'Good' ? 'border-[var(--status-success)] bg-[var(--status-success-soft)] text-[var(--status-success)]'
                        : status === 'Average' ? 'border-[var(--status-warning)] bg-[var(--status-warning-soft)] text-[var(--status-warning)]'
                        : 'border-[var(--status-danger)] bg-[var(--status-danger-soft)] text-[var(--status-danger)]'
                        : 'border-[var(--card-border)] text-[var(--text-secondary)] hover:border-[var(--accent)]/40'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </Field>
          </div>
        </FormSection>
      </form>
    </Modal>
  );
};

export default AddDriverModal;
