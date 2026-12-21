import { useState, useEffect } from 'react';
import { vehicleAPI } from '../../../services/api';
import Field from '../../../components/ui/Field';
import Select from '../../../components/ui/Select';
import NumberInput from '../../../components/ui/NumberInput';
import DateInput from '../../../components/ui/DateInput';
import TextInput from '../../../components/ui/TextInput';
import Modal from '../../../components/ui/Modal';
import FormSection from '../../../components/ui/FormSection';
import FormActions from '../../../components/ui/FormActions';

const initialFormState = {
  vehicle: '',
  serviceType: '',
  cost: '',
  date: new Date().toISOString().split('T')[0],
};

const AddMaintenanceModal = ({ onClose, onSave }) => {
  const [formData, setFormData] = useState(initialFormState);
  const [errors, setErrors] = useState({});
  const [vehicles, setVehicles] = useState([]);

  useEffect(() => {
    const fetchVehicles = async () => {
      try {
        const res = await vehicleAPI.getAll();
        setVehicles(res.data.filter((v) => v.status !== 'RETIRED'));
      } catch {
        // leave list empty
      }
    };
    fetchVehicles();
  }, []);

  const validate = () => {
    const newErrors = {};
    if (!formData.vehicle) newErrors.vehicle = 'Please select a vehicle';
    if (!formData.serviceType.trim()) newErrors.serviceType = 'Service type is required';
    if (!formData.cost || Number(formData.cost) < 0) newErrors.cost = 'Enter a valid cost';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    await onSave({
      vehicle: formData.vehicle,
      serviceType: formData.serviceType.trim(),
      cost: Number(formData.cost) || 0,
      date: new Date(formData.date).toISOString(),
    });
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="New Maintenance Record"
      footer={<FormActions onCancel={onClose} onSubmit={handleSubmit} submitLabel="Create Record" />}
    >
      <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} className="space-y-5">
        <FormSection title="Service details">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Vehicle" required error={errors.vehicle}>
              <Select name="vehicle" value={formData.vehicle} onChange={(e) => setFormData({ ...formData, vehicle: e.target.value })}>
                <option value="">Select a vehicle</option>
                {vehicles.map((v) => (
                  <option key={v._id} value={v._id}>{v.name} ({v.regNo})</option>
                ))}
              </Select>
            </Field>
            <Field label="Service Type" required error={errors.serviceType}>
              <TextInput name="serviceType" value={formData.serviceType} onChange={(e) => setFormData({ ...formData, serviceType: e.target.value })} placeholder="e.g., Oil Change" />
            </Field>
            <Field label="Cost (₹)">
              <NumberInput name="cost" min="0" value={formData.cost} onChange={(e) => setFormData({ ...formData, cost: e.target.value })} placeholder="e.g., 5000" />
            </Field>
            <Field label="Date">
              <DateInput name="date" value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} />
            </Field>
          </div>
        </FormSection>
      </form>
    </Modal>
  );
};

export default AddMaintenanceModal;
