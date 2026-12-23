import { Truck, Gauge, Weight, IndianRupee, MapPin, Pencil, Trash2 } from 'lucide-react';
import DetailDrawer, { DrawerSection, DetailRow } from '../ui/DetailDrawer';
import StatusBadge from '../StatusBadge';
import { formatCurrency, formatNumber, formatDate } from '../../utils/format';

const VehicleDetailsDrawer = ({ vehicle, onClose, onEdit, onDelete, canManage }) => (
  <DetailDrawer
    open={!!vehicle}
    onClose={onClose}
    title={vehicle?.name || 'Vehicle'}
    subtitle={vehicle ? `${vehicle.regNo}${vehicle.type ? ` · ${vehicle.type}` : ''}` : ''}
    badge={vehicle && <StatusBadge status={vehicle.status} />}
    footer={
      vehicle && canManage ? (
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => onEdit(vehicle)}
            className="btn-primary flex-1"
          >
            <Pencil className="w-4 h-4" /> Edit Vehicle
          </button>
          <button
            type="button"
            onClick={() => onDelete(vehicle._id)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-red-200 text-red-600 text-sm font-semibold hover:bg-red-50 transition-colors focus-visible:outline-2 focus-visible:outline-red-500"
          >
            <Trash2 className="w-4 h-4" /> Delete
          </button>
        </div>
      ) : undefined
    }
  >
    {vehicle && (
      <>
        <DrawerSection title="Vehicle" icon={Truck}>
          <DetailRow label="Registration Number" value={vehicle.regNo} />
          <DetailRow label="Name / Model" value={vehicle.name} />
          <DetailRow label="Type" value={vehicle.type} />
          <DetailRow label="Status" value={<StatusBadge status={vehicle.status} />} />
        </DrawerSection>

        <DrawerSection title="Capacity & Usage" icon={Weight}>
          <DetailRow label="Max Load Capacity" value={`${formatNumber(vehicle.capacity)} kg`} />
          <DetailRow label="Odometer" value={`${formatNumber(vehicle.odometer)} km`} />
          {vehicle.region && <DetailRow label="Region" value={vehicle.region} />}
        </DrawerSection>

        <DrawerSection title="Financial" icon={IndianRupee}>
          <DetailRow label="Acquisition Cost" value={formatCurrency(vehicle.acqCost)} />
        </DrawerSection>

        <DrawerSection title="Record" icon={MapPin}>
          <DetailRow label="Added On" value={formatDate(vehicle.createdAt)} />
          <DetailRow label="Last Updated" value={formatDate(vehicle.updatedAt)} />
        </DrawerSection>

        <p className="text-xs text-[var(--text-tertiary)] flex items-start gap-1.5">
          <Gauge className="w-3.5 h-3.5 mt-0.5 shrink-0" />
          This vehicle is {vehicle.status === 'AVAILABLE' ? 'available for dispatch selection.' : vehicle.status === 'ON_TRIP' ? 'currently on a dispatched trip.' : vehicle.status === 'IN_SHOP' ? 'in the shop and excluded from dispatch selection.' : 'retired and excluded from dispatch selection.'}
        </p>
      </>
    )}
  </DetailDrawer>
);

export default VehicleDetailsDrawer;
