const colors = {
  AVAILABLE: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  ON_TRIP: 'bg-blue-100 text-blue-700 border-blue-200',
  IN_SHOP: 'bg-amber-100 text-amber-700 border-amber-200',
  RETIRED: 'bg-slate-100 text-slate-600 border-slate-200',
  COMPLETED: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  DRAFT: 'bg-slate-100 text-slate-600 border-slate-200',
  DISPATCHED: 'bg-blue-100 text-blue-700 border-blue-200',
  SUSPENDED: 'bg-red-100 text-red-700 border-red-200',
  OFF_DUTY: 'bg-slate-100 text-slate-600 border-slate-200',
};

const StatusBadge = ({ status }) => {
  const colorClass = colors[status] || 'bg-gray-100 text-gray-700 border-gray-200';
  
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold border ${colorClass}`}
    >
      <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
};

export default StatusBadge;