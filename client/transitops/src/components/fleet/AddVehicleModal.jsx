import { useState } from 'react';
import { Truck } from 'lucide-react';
import Field from '../ui/Field';
import TextInput from '../ui/TextInput';
import NumberInput from '../ui/NumberInput';
import Select from '../ui/Select';
import Modal from '../ui/Modal';
import FormSection from '../ui/FormSection';
import FormActions from '../ui/FormActions';

const REGIONS = ['North', 'South', 'East', 'West', 'Central'];
const TYPES = ['Van', 'Truck', 'Mini', 'Bus'];
const STATUSES = ['AVAILABLE', 'ON_TRIP', 'IN_SHOP', 'RETIRED'];

const initialFormState = {
  regNo: '',
  name: '',
  type: '',
  region: 'West',
  capacity: '',
  odometer: 0,
  acqCost: '',
  status: 'AVAILABLE',
};

const initialFormFromVehicle = (vehicle) => ({
  regNo: vehicle.regNo || '',
  name: vehicle.name || '',
  type: vehicle.type || '',
  region: vehicle.region || 'West',
  capacity: vehicle.capacity || '',
  odometer: vehicle.odometer || 0,
  acqCost: vehicle.acqCost || '',
  status: vehicle.status || 'AVAILABLE',
});

const AddVehicleModal = ({ vehicle, onClose, onSave }) => {
  const [formData, setFormData] = useState(() => (vehicle ? initialFormFromVehicle(vehicle) : initialFormState));
  const [errors, setErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const isEditing = !!vehicle;

  const validate = () => {
    const newErrors = {};
    if (!formData.regNo.trim()) newErrors.regNo = 'Registration number is required';
    if (!formData.name.trim()) newErrors.name = 'Vehicle name is required';
    if (!formData.type.trim()) newErrors.type = 'Type is required';
    if (!formData.capacity || Number(formData.capacity) <= 0) newErrors.capacity = 'Enter valid capacity';
    if (!formData.acqCost || Number(formData.acqCost) <= 0) newErrors.acqCost = 'Enter valid cost';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setIsSaving(true);
    await onSave({
      ...formData,
      regNo: formData.regNo.toUpperCase(),
      capacity: Number(formData.capacity),
      odometer: Number(formData.odometer) || 0,
      acqCost: Number(formData.acqCost),
    });
    setIsSaving(false);
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={isEditing ? 'Edit Vehicle' : 'Add New Vehicle'}
      footer={<FormActions onCancel={onClose} onSubmit={handleSubmit} submitLabel={isEditing ? 'Update Vehicle' : 'Add Vehicle'} saving={isSaving} />}
    >
      <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} className="space-y-5">
        <FormSection title="Vehicle details" icon={<Truck className="w-4 h-4" />}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Registration No" required error={errors.regNo}>
              <TextInput name="regNo" value={formData.regNo} onChange={(e) => setFormData({ ...formData, regNo: e.target.value })} placeholder="e.g., GJ01AB1234" disabled={isEditing} />
            </Field>
            <Field label="Vehicle Name" required error={errors.name}>
              <TextInput name="name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="e.g., VAN-05" />
            </Field>
            <Field label="Type" required error={errors.type}>
              <Select name="type" value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })}>
                <option value="">Select type</option>
                {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </Select>
            </Field>
            <Field label="Region">
              <Select name="region" value={formData.region} onChange={(e) => setFormData({ ...formData, region: e.target.value })}>
                {REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
              </Select>
            </Field>
            <Field label="Capacity (kg)" required error={errors.capacity}>
              <NumberInput name="capacity" min={1} value={formData.capacity} onChange={(e) => setFormData({ ...formData, capacity: e.target.value })} placeholder="e.g., 500" />
            </Field>
            <Field label="Odometer (km)">
              <NumberInput name="odometer" min={0} value={formData.odometer} onChange={(e) => setFormData({ ...formData, odometer: e.target.value })} />
            </Field>
            <Field label="Acquisition Cost (₹)" required error={errors.acqCost}>
              <NumberInput name="acqCost" min={1} value={formData.acqCost} onChange={(e) => setFormData({ ...formData, acqCost: e.target.value })} placeholder="e.g., 500000" />
            </Field>
            <Field label="Status">
              <Select name="status" value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })}>
                {STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
              </Select>
            </Field>
          </div>
        </FormSection>
      </form>
    </Modal>
  );
};

export default AddVehicleModal;
