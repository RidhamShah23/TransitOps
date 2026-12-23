import { Wrench, CheckCircle } from 'lucide-react';
import DetailDrawer, { DrawerSection, DetailRow } from '../../../components/ui/DetailDrawer';
import StatusBadge from '../../../components/StatusBadge';
import { formatCurrency, formatDate } from '../../../utils/format';

const MaintenanceDetailsDrawer = ({ log, onClose, onCloseLog, canManage }) => (
  <DetailDrawer
    open={!!log}
    onClose={onClose}
    title={log?.serviceType || 'Maintenance'}
    subtitle={log ? `${log.vehicle?.name || ''}${log.vehicle?.regNo ? ` · ${log.vehicle.regNo}` : ''}` : ''}
    badge={log && <StatusBadge status={log.status} />}
    footer={
      log && canManage && log.status === 'OPEN' ? (
        <button
          type="button"
          onClick={() => onCloseLog(log._id)}
          className="btn-primary w-full py-3"
        >
          <CheckCircle className="w-4 h-4" /> Close Record — Return Vehicle to Available
        </button>
      ) : undefined
    }
  >
    {log && (
      <>
        <DrawerSection title="Service" icon={Wrench}>
          <DetailRow label="Service Type" value={log.serviceType} />
          <DetailRow label="Date" value={formatDate(log.date)} />
          <DetailRow label="Cost" value={formatCurrency(log.cost)} />
          <DetailRow label="Status" value={<StatusBadge status={log.status} />} />
        </DrawerSection>
        <DrawerSection title="Vehicle" icon={Wrench}>
          <DetailRow label="Vehicle" value={log.vehicle?.name || '—'} />
          <DetailRow label="Registration" value={log.vehicle?.regNo || '—'} />
          <DetailRow label="Vehicle Type" value={log.vehicle?.type || '—'} />
        </DrawerSection>
        <DrawerSection title="Record" icon={Wrench}>
          <DetailRow label="Created" value={formatDate(log.createdAt)} />
          <DetailRow label="Last Updated" value={formatDate(log.updatedAt)} />
        </DrawerSection>
        <p className="text-xs text-[var(--text-tertiary)]">
          {log.status === 'OPEN'
            ? 'This record is open: the vehicle is In Shop and excluded from dispatch selection until the record is closed.'
            : 'This record is closed and the vehicle has been returned to availability (unless retired).'}
        </p>
      </>
    )}
  </DetailDrawer>
);

export default MaintenanceDetailsDrawer;
