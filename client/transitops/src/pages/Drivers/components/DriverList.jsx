
import { Pencil, Trash2, Calendar } from 'lucide-react';
import DataTable from '../../../components/ui/DataTable';
import StatusBadge from '../../../components/ui/StatusBadge';
import Avatar from '../../../components/ui/Avatar';

const daysLeft = (expiry) => {
  const ms = new Date(expiry).getTime() - Date.now();
  return Math.ceil(ms / 86400000);
};

const formatDate = (value) => {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

const DriverList = ({ drivers, onEdit, onDelete, canManage, onSelect }) => {
  const columns = [
    {
      key: 'driver',
      header: 'Driver',
      sortValue: (r) => r.name,
      render: (row) => (
        <div className="flex items-center gap-3">
          <Avatar name={row.name} />
          <div>
            <p className="text-sm font-semibold text-[var(--text-primary)]">{row.name}</p>
            <p className="text-xs text-[var(--text-tertiary)]">{row.category}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'licenseNo',
      header: 'License No',
      sortValue: (r) => r.licenseNo,
      render: (row) => (
        <code className="text-sm font-mono text-[var(--text-primary)]">{row.licenseNo}</code>
      ),
    },
    {
      key: 'expiry',
      header: 'License Expiry',
      sortValue: (r) => new Date(r.expiry).getTime(),
      render: (row) => {
        const d = daysLeft(row.expiry);
        const expired = d < 0;
        return (
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[var(--text-tertiary)]" />
            <span className={`text-sm ${expired ? 'text-[var(--status-danger)] font-semibold' : 'text-[var(--text-primary)]'}`}>
              {formatDate(row.expiry)}
            </span>
            {expired ? (
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[var(--status-danger-soft)] text-[var(--status-danger)]">Expired</span>
            ) : d < 30 ? (
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[var(--status-warning-soft)] text-[var(--status-warning)]">{d} days left</span>
            ) : d < 90 ? (
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[var(--status-info-soft)] text-[var(--status-info)]">{d} days left</span>
            ) : null}
          </div>
        );
      },
    },
    {
      key: 'contact',
      header: 'Contact',
      sortValue: (r) => r.contact,
      render: (row) => (
        <a href={`tel:${row.contact.replace(/[^+\d]/g, '')}`} className="text-sm text-[var(--color-brand-600)] hover:underline">
          {row.contact}
        </a>
      ),
    },
    {
      key: 'trips',
      header: 'Trips',
      align: 'right',
      sortValue: (r) => r.tripCompleted || 0,
      render: (row) => <span className="text-sm font-semibold text-[var(--text-primary)] tabular-nums">{row.tripCompleted || 0}</span>,
    },
    {
      key: 'safety',
      header: 'Safety',
      sortValue: (r) => r.safetyStatus || '',
      render: (row) => <StatusBadge status={row.safetyStatus} />,
    },
    {
      key: 'status',
      header: 'Status',
      sortValue: (r) => r.status,
      render: (row) => <StatusBadge status={row.status} />,
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={drivers}
      rowKey={(row) => row._id}
      onRowClick={onSelect ? (row) => onSelect(row) : undefined}
      renderActions={canManage ? (row) => (
        <div className="flex items-center justify-end gap-2">
          <button
            onClick={(e) => { e.stopPropagation(); onEdit(row); }}
            className="p-2 rounded-xl text-[var(--color-brand-600)] hover:bg-[var(--color-brand-50)] transition-colors"
            title="Edit"
            aria-label={`Edit ${row.name}`}
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(row._id); }}
            className="p-2 rounded-xl text-[var(--status-danger)] hover:bg-[var(--status-danger-soft)] transition-colors"
            title="Delete"
            aria-label={`Delete ${row.name}`}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ) : undefined}
      emptyState={{ title: 'No drivers', hint: 'Try adjusting your search or filters.' }}
      footerLabel={`${drivers.length} driver${drivers.length !== 1 ? 's' : ''}`}
    />
  );
};

export default DriverList;
