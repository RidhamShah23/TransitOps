// Single status config map for vehicles, drivers, trips, maintenance,
// approval and safety statuses.
const STATUS_CONFIG = {
  // Vehicles
  AVAILABLE: { label: 'Available', tone: 'success' },
  ON_TRIP: { label: 'On Trip', tone: 'info' },
  IN_SHOP: { label: 'In Shop', tone: 'warning' },
  RETIRED: { label: 'Retired', tone: 'neutral' },
  // Drivers
  OFF_DUTY: { label: 'Off Duty', tone: 'neutral' },
  SUSPENDED: { label: 'Suspended', tone: 'danger' },
  // Trips
  DRAFT: { label: 'Draft', tone: 'neutral' },
  DISPATCHED: { label: 'Dispatched', tone: 'info' },
  COMPLETED: { label: 'Completed', tone: 'success' },
  CANCELLED: { label: 'Cancelled', tone: 'danger' },
  // Maintenance
  OPEN: { label: 'Open', tone: 'warning' },
  CLOSED: { label: 'Closed', tone: 'neutral' },
  // Approval
  PENDING: { label: 'Pending', tone: 'warning' },
  APPROVED: { label: 'Approved', tone: 'success' },
  REJECTED: { label: 'Rejected', tone: 'danger' },
  // Safety
  Good: { label: 'Good', tone: 'success' },
  Average: { label: 'Average', tone: 'warning' },
  Fair: { label: 'Fair', tone: 'warning' },
  Poor: { label: 'Poor', tone: 'danger' },
};

const TONE_CLASSES = {
  success: {
    dot: 'var(--status-success)',
    text: 'var(--status-success)',
    bg: 'var(--status-success-soft)',
    border: 'var(--status-success-border)',
  },
  info: {
    dot: 'var(--status-info)',
    text: 'var(--status-info)',
    bg: 'var(--status-info-soft)',
    border: 'var(--status-info-border)',
  },
  warning: {
    dot: 'var(--status-warning)',
    text: 'var(--status-warning)',
    bg: 'var(--status-warning-soft)',
    border: 'var(--status-warning-border)',
  },
  danger: {
    dot: 'var(--status-danger)',
    text: 'var(--status-danger)',
    bg: 'var(--status-danger-soft)',
    border: 'var(--status-danger-border)',
  },
  neutral: {
    dot: 'var(--status-neutral)',
    text: 'var(--status-neutral)',
    bg: 'var(--status-neutral-soft)',
    border: 'var(--status-neutral-border)',
  },
};

const StatusBadge = ({ status, label, className = '' }) => {
  const config = STATUS_CONFIG[status] || { label: status, tone: 'neutral' };
  const tone = TONE_CLASSES[config.tone] || TONE_CLASSES.neutral;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${className}`}
      style={{ backgroundColor: tone.bg, color: tone.text, borderColor: tone.border }}
    >
      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: tone.dot }} aria-hidden />
      {label || config.label}
    </span>
  );
};

export default StatusBadge;
