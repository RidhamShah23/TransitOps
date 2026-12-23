import { humanizeStatus } from '../utils/format';

const tones = {
  AVAILABLE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  COMPLETED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  APPROVED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  ON_TRIP: 'bg-blue-50 text-blue-700 border-blue-200',
  DISPATCHED: 'bg-blue-50 text-blue-700 border-blue-200',
  IN_SHOP: 'bg-amber-50 text-amber-700 border-amber-200',
  OPEN: 'bg-amber-50 text-amber-700 border-amber-200',
  PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
  DRAFT: 'bg-slate-50 text-slate-600 border-slate-200',
  OFF_DUTY: 'bg-slate-50 text-slate-600 border-slate-200',
  RETIRED: 'bg-slate-100 text-slate-500 border-slate-200',
  CLOSED: 'bg-slate-50 text-slate-600 border-slate-200',
  CANCELLED: 'bg-red-50 text-red-700 border-red-200',
  SUSPENDED: 'bg-red-50 text-red-700 border-red-200',
  REJECTED: 'bg-red-50 text-red-700 border-red-200',
};

const StatusBadge = ({ status, label }) => {
  if (!status) return null;
  const colorClass = tones[status] || 'bg-gray-50 text-gray-700 border-gray-200';
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold border whitespace-nowrap ${colorClass}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current shrink-0" />
      {label || humanizeStatus(status)}
    </span>
  );
};

export default StatusBadge;
