import { useState, useEffect } from 'react';

import { vehicleAPI, driverAPI } from '../../../services/api';
import Field from '../../../components/ui/Field';
import TextInput from '../../../components/ui/TextInput';
import NumberInput from '../../../components/ui/NumberInput';
import Select from '../../../components/ui/Select';
import Modal from '../../../components/ui/Modal';
import FormSection from '../../../components/ui/FormSection';
import FormActions from '../../../components/ui/FormActions';

const initialFormState = {
  source: '',
  destination: '',
  vehicle: '',
  driver: '',
  cargoWeight: '',
  plannedDistance: '',
};

const AddTripModal = ({ onClose, onSave }) => {
  const [formData, setFormData] = useState(initialFormState);
  const [errors, setErrors] = useState({});
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [vehRes, drvRes] = await Promise.all([vehicleAPI.getAll(), driverAPI.getAll()]);
        setVehicles(vehRes.data.filter((v) => v.status === 'AVAILABLE'));
        setDrivers(drvRes.data.filter((d) => d.status === 'AVAILABLE'));
      } catch {
        // leave lists empty; validation will surface the error
      }
    };
    fetchData();
  }, []);

  const selectedVehicle = vehicles.find((v) => v._id === formData.vehicle);
  const selectedDriver = drivers.find((d) => d._id === formData.driver);

  const validate = () => {
    const newErrors = {};
    if (!formData.source.trim()) newErrors.source = 'Source is required';
    if (!formData.destination.trim()) newErrors.destination = 'Destination is required';
    if (!formData.vehicle) newErrors.vehicle = 'Please select a vehicle';
    if (!formData.driver) newErrors.driver = 'Please select a driver';
    if (!formData.cargoWeight || Number(formData.cargoWeight) <= 0) newErrors.cargoWeight = 'Enter valid cargo weight';
    if (!formData.plannedDistance || Number(formData.plannedDistance) <= 0) newErrors.plannedDistance = 'Enter valid distance';

    // Business rule: Cargo weight must not exceed vehicle capacity
    if (selectedVehicle && Number(formData.cargoWeight) > selectedVehicle.capacity) {
      newErrors.cargoWeight = `Cargo weight (${formData.cargoWeight}kg) exceeds vehicle capacity (${selectedVehicle.capacity}kg)`;
    }
    // Business rule: Driver license must not be expired
    if (selectedDriver && new Date(selectedDriver.expiry) < new Date()) {
      newErrors.driver = 'Selected driver has an expired license';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    await onSave({
      source: formData.source.trim(),
      destination: formData.destination.trim(),
      vehicle: formData.vehicle,
      driver: formData.driver,
      cargoWeight: Number(formData.cargoWeight),
      plannedDistance: Number(formData.plannedDistance),
    });
  };

  const cargoExceeds = selectedVehicle && Number(formData.cargoWeight) > selectedVehicle.capacity;

  return (
    <Modal
      open
      onClose={onClose}
      title="Create New Trip"
      footer={<FormActions onCancel={onClose} onSubmit={handleSubmit} submitLabel="Create Trip" />}
    >
      <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} className="space-y-5">
        <FormSection title="Route Details">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Source" required error={errors.source}>
              <TextInput name="source" value={formData.source} onChange={(e) => setFormData({ ...formData, source: e.target.value })} placeholder="e.g., Ahmedabad" />
            </Field>
            <Field label="Destination" required error={errors.destination}>
              <TextInput name="destination" value={formData.destination} onChange={(e) => setFormData({ ...formData, destination: e.target.value })} placeholder="e.g., Surat" />
            </Field>
          </div>
        </FormSection>

        <FormSection title="Assignment">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Vehicle" required error={errors.vehicle}>
              <Select name="vehicle" value={formData.vehicle} onChange={(e) => setFormData({ ...formData, vehicle: e.target.value })}>
                <option value="">Select a vehicle</option>
                {vehicles.map((v) => (
                  <option key={v._id} value={v._id}>{v.name} ({v.regNo}) — {v.type} — {v.capacity}kg</option>
                ))}
              </Select>
            </Field>
            <Field label="Driver" required error={errors.driver}>
              <Select name="driver" value={formData.driver} onChange={(e) => setFormData({ ...formData, driver: e.target.value })}>
                <option value="">Select a driver</option>
                {drivers.map((d) => (
                  <option key={d._id} value={d._id}>{d.name} — {d.category}</option>
                ))}
              </Select>
            </Field>
          </div>
          {selectedVehicle && (
            <p className="text-xs text-[var(--text-tertiary)]">Capacity: {selectedVehicle.capacity} kg</p>
          )}
          {selectedDriver && new Date(selectedDriver.expiry) < new Date() && (
            <p className="text-xs text-[var(--status-danger)]">Selected driver has an expired license.</p>
          )}
        </FormSection>

        <FormSection title="Load & Distance">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Cargo Weight (kg)" required error={errors.cargoWeight}>
              <NumberInput name="cargoWeight" min="1" value={formData.cargoWeight} onChange={(e) => setFormData({ ...formData, cargoWeight: e.target.value })} placeholder="e.g., 500" />
            </Field>
            <Field label="Planned Distance (km)" required error={errors.plannedDistance}>
              <NumberInput name="plannedDistance" min="1" value={formData.plannedDistance} onChange={(e) => setFormData({ ...formData, plannedDistance: e.target.value })} placeholder="e.g., 200" />
            </Field>
          </div>
          {cargoExceeds && (
            <p className="text-xs text-[var(--status-danger)]">Cargo weight exceeds vehicle capacity ({selectedVehicle?.capacity} kg).</p>
          )}
        </FormSection>
      </form>
    </Modal>
  );
};

export default AddTripModal;
