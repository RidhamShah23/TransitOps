import { useState, useEffect } from 'react';
import { vehicleAPI, tripAPI } from '../../../services/api';
import Field from '../../../components/ui/Field';
import Select from '../../../components/ui/Select';
import NumberInput from '../../../components/ui/NumberInput';
import Modal from '../../../components/ui/Modal';
import FormSection from '../../../components/ui/FormSection';
import FormActions from '../../../components/ui/FormActions';

const initialFormState = {
  vehicle: '',
  trip: '',
  toll: '',
  other: '',
  maintenance: '',
};

const AddExpenseModal = ({ onClose, onSave }) => {
  const [formData, setFormData] = useState(initialFormState);
  const [errors, setErrors] = useState({});
  const [vehicles, setVehicles] = useState([]);
  const [trips, setTrips] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [vehRes, tripRes] = await Promise.all([vehicleAPI.getAll(), tripAPI.getAll()]);
        setVehicles(vehRes.data.filter((v) => v.status !== 'RETIRED'));
        setTrips(tripRes.data.filter((t) => t.status === 'COMPLETED'));
      } catch {
        // leave lists empty
      }
    };
    fetchData();
  }, []);

  const validate = () => {
    const newErrors = {};
    if (!formData.vehicle) newErrors.vehicle = 'Please select a vehicle';
    if (!formData.toll && !formData.other && !formData.maintenance) newErrors.total = 'Enter at least one amount';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    const total = (Number(formData.toll) || 0) + (Number(formData.other) || 0) + (Number(formData.maintenance) || 0);
    await onSave({
      vehicle: formData.vehicle,
      trip: formData.trip || undefined,
      toll: Number(formData.toll) || 0,
      other: Number(formData.other) || 0,
      maintenance: formData.maintenance || undefined,
      total,
    });
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Add Expense"
      footer={<FormActions onCancel={onClose} onSubmit={handleSubmit} submitLabel="Add Expense" />}
    >
      <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} className="space-y-5">
        <FormSection title="Expense details">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Vehicle" required error={errors.vehicle}>
              <Select name="vehicle" value={formData.vehicle} onChange={(e) => setFormData({ ...formData, vehicle: e.target.value })}>
                <option value="">Select a vehicle</option>
                {vehicles.map((v) => <option key={v._id} value={v._id}>{v.name} ({v.regNo})</option>)}
              </Select>
            </Field>
            <Field label="Trip (optional)">
              <Select name="trip" value={formData.trip} onChange={(e) => setFormData({ ...formData, trip: e.target.value })}>
                <option value="">None</option>
                {trips.map((t) => <option key={t._id} value={t._id}>{t.tripNo} ({t.source} → {t.destination})</option>)}
              </Select>
            </Field>
            <Field label="Toll (₹)">
              <NumberInput name="toll" min="0" value={formData.toll} onChange={(e) => setFormData({ ...formData, toll: e.target.value })} placeholder="e.g., 500" />
            </Field>
            <Field label="Other (₹)">
              <NumberInput name="other" min="0" value={formData.other} onChange={(e) => setFormData({ ...formData, other: e.target.value })} placeholder="e.g., 200" />
            </Field>
          </div>
        </FormSection>
      </form>
    </Modal>
  );
};

export default AddExpenseModal;
