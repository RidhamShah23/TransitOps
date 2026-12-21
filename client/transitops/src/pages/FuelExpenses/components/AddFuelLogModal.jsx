import { useState, useEffect } from 'react';
import { vehicleAPI } from '../../../services/api';
import Field from '../../../components/ui/Field';
import Select from '../../../components/ui/Select';
import NumberInput from '../../../components/ui/NumberInput';
import DateInput from '../../../components/ui/DateInput';
import Modal from '../../../components/ui/Modal';
import FormSection from '../../../components/ui/FormSection';
import FormActions from '../../../components/ui/FormActions';

const initialFormState = {
  vehicle: '',
  liters: '',
  fuelCost: '',
  date: new Date().toISOString().split('T')[0],
};

const AddFuelLogModal = ({ onClose, onSave }) => {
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
    if (!formData.liters || Number(formData.liters) <= 0) newErrors.liters = 'Enter valid liters';
    if (!formData.fuelCost || Number(formData.fuelCost) <= 0) newErrors.fuelCost = 'Enter valid cost';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    await onSave({
      vehicle: formData.vehicle,
      liters: Number(formData.liters),
      fuelCost: Number(formData.fuelCost),
      date: new Date(formData.date).toISOString(),
    });
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Add Fuel Log"
      footer={<FormActions onCancel={onClose} onSubmit={handleSubmit} submitLabel="Add Fuel Log" />}
    >
      <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} className="space-y-5">
        <FormSection title="Fuel details">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Vehicle" required error={errors.vehicle}>
              <Select name="vehicle" value={formData.vehicle} onChange={(e) => setFormData({ ...formData, vehicle: e.target.value })}>
                <option value="">Select a vehicle</option>
                {vehicles.map((v) => <option key={v._id} value={v._id}>{v.name} ({v.regNo})</option>)}
              </Select>
            </Field>
            <Field label="Date">
              <DateInput name="date" value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} />
            </Field>
            <Field label="Liters" required error={errors.liters}>
              <NumberInput name="liters" min="0.1" step="0.1" value={formData.liters} onChange={(e) => setFormData({ ...formData, liters: e.target.value })} placeholder="e.g., 45" />
            </Field>
            <Field label="Fuel Cost (₹)" required error={errors.fuelCost}>
              <NumberInput name="fuelCost" min="1" value={formData.fuelCost} onChange={(e) => setFormData({ ...formData, fuelCost: e.target.value })} placeholder="e.g., 4500" />
            </Field>
          </div>
        </FormSection>
      </form>
    </Modal>
  );
};

export default AddFuelLogModal;
