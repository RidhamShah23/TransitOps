import { ShieldCheck, IdCard, Phone, Route, Pencil, Trash2 } from 'lucide-react';
import DetailDrawer, { DrawerSection, DetailRow } from '../../../components/ui/DetailDrawer';
import StatusBadge from '../../../components/StatusBadge';
import { formatDate, licenseState, daysUntil, initialsOf } from '../../../utils/format';

const SAFETY_META = {
  Good: { label: 'Good', segments: 3, color: '#16a34a', note: 'No safety concerns recorded' },
  Average: { label: 'Average', segments: 2, color: '#d97706', note: 'Monitor closely' },
  Poor: { label: 'Poor', segments: 1, color: '#dc2626', note: 'Needs attention' },
};

/** Segmented safety indicator — the record stores a band, not a numeric score. */
const SafetyIndicator = ({ safetyStatus }) => {
  const meta = SAFETY_META[safetyStatus] || SAFETY_META.Good;
  return (
    <div className="rounded-2xl border border-[var(--card-border)] bg-[var(--background)]/50 p-4">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold" style={{ color: meta.color }}>
          {meta.label} standing
        </span>
        <span className="text-xs text-[var(--text-tertiary)]">{meta.note}</span>
      </div>
      <div className="flex gap-1.5 mt-3" role="img" aria-label={`Safety standing: ${meta.label}`}>
        {[1, 2, 3].map((i) => (
          <span
            key={i}
            className="h-2 flex-1 rounded-full"
            style={{ backgroundColor: i <= meta.segments ? meta.color : 'var(--card-border)' }}
          />
        ))}
      </div>
    </div>
  );
};

const DriverDetailsDrawer = ({ driver, onClose, onEdit, onDelete, canManage }) => {
  const license = driver ? licenseState(driver.expiry) : null;
  const days = driver ? daysUntil(driver.expiry) : null;

  const licenseTone = license?.key === 'expired' ? 'danger' : license?.key === 'expiring' ? undefined : 'success';
  const licenseValue = driver
    ? `${formatDate(driver.expiry)} · ${license.label}${days !== null ? (days < 0 ? ` (${Math.abs(days)}d ago)` : days === 0 ? ' (today)' : ` (${days}d left)`) : ''}`
    : '—';

  return (
    <DetailDrawer
      open={!!driver}
      onClose={onClose}
      title={driver?.name || 'Driver'}
      subtitle={driver ? `${driver.category} · ${driver.licenseNo}` : ''}
      badge={driver && <StatusBadge status={driver.status} />}
      footer={
        driver && canManage ? (
          <div className="flex gap-3">
            <button type="button" onClick={() => onEdit(driver)} className="btn-primary flex-1">
              <Pencil className="w-4 h-4" /> Edit Driver
            </button>
            <button
              type="button"
              onClick={() => onDelete(driver._id)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-red-200 text-red-600 text-sm font-semibold hover:bg-red-50 transition-colors focus-visible:outline-2 focus-visible:outline-red-500"
            >
              <Trash2 className="w-4 h-4" /> Delete
            </button>
          </div>
        ) : undefined
      }
    >
      {driver && (
        <>
          {/* Identity header */}
          <div className="flex items-center gap-4">
            <div
              className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white text-lg font-bold shrink-0 ${
                driver.status === 'SUSPENDED' ? 'bg-gradient-to-br from-red-500 to-red-600' : 'bg-gradient-to-br from-[#223125] to-[#3d5244]'
              }`}
            >
              {initialsOf(driver.name)}
            </div>
            <div className="min-w-0">
              <p className="font-bold text-[var(--text-primary)] truncate">{driver.name}</p>
              <p className="text-sm text-[var(--text-secondary)]">{driver.category} license</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                <StatusBadge status={driver.status} />
                {license.key === 'expired' && (
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border bg-red-50 text-red-700 border-red-200">
                    License Expired
                  </span>
                )}
                {license.key === 'expiring' && (
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border bg-amber-50 text-amber-700 border-amber-200">
                    Expires in {days}d
                  </span>
                )}
              </div>
            </div>
          </div>

          <DrawerSection title="Safety Profile" icon={ShieldCheck}>
            <SafetyIndicator safetyStatus={driver.safetyStatus} />
            <div className="mt-4">
              <DetailRow label="Trips Completed" value={driver.tripCompleted ?? 0} />
            </div>
          </DrawerSection>

          <DrawerSection title="License & Compliance" icon={IdCard}>
            <DetailRow label="License Number" value={driver.licenseNo} />
            <DetailRow label="License Category" value={driver.category} />
            <DetailRow label="License Expiry" value={licenseValue} tone={licenseTone} />
          </DrawerSection>

          <DrawerSection title="Contact & Status" icon={Phone}>
            <DetailRow label="Contact Number" value={driver.contact} />
            <DetailRow label="Operational Status" value={<StatusBadge status={driver.status} />} />
          </DrawerSection>

          <DrawerSection title="Operations" icon={Route}>
            <DetailRow
              label="Dispatch Eligibility"
              value={
                driver.status === 'SUSPENDED'
                  ? 'Not eligible — suspended'
                  : license.key === 'expired'
                    ? 'Not eligible — license expired'
                    : driver.status === 'ON_TRIP'
                      ? 'Currently on trip'
                      : driver.status === 'AVAILABLE'
                        ? 'Eligible when available'
                        : 'Off duty'
              }
              tone={driver.status === 'SUSPENDED' || license.key === 'expired' ? 'danger' : undefined}
            />
            <DetailRow label="Record Added" value={formatDate(driver.createdAt)} />
            <DetailRow label="Last Updated" value={formatDate(driver.updatedAt)} />
          </DrawerSection>
        </>
      )}
    </DetailDrawer>
  );
};

export default DriverDetailsDrawer;
