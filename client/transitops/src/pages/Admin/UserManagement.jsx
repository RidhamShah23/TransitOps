import { useState, useEffect, useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import {
  Users,
  UserCheck,
  Clock,
  UserX,
  Trash2,
  Pencil,
  Shield,
  RefreshCw,
  Check,
} from 'lucide-react';
import { adminAPI } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { ROLE_LABELS, ROLE_DESCRIPTIONS } from '../../constants/roles';
import StatCard from '../../components/ui/StatCard';
import StatusBadge from '../../components/ui/StatusBadge';
import DataTable from '../../components/ui/DataTable';
import Tabs from '../../components/ui/Tabs';
import SearchInput from '../../components/ui/SearchInput';
import FilterSelect from '../../components/ui/FilterSelect';
import FilterBar from '../../components/ui/FilterBar';
import Avatar from '../../components/ui/Avatar';
import Drawer from '../../components/ui/Drawer';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import Field from '../../components/ui/Field';
import TextInput from '../../components/ui/TextInput';
import Select from '../../components/ui/Select';
import FormActions from '../../components/ui/FormActions';

const ROLES = ['FLEET_MANAGER', 'DISPATCHER', 'SAFETY_OFFICER', 'FINANCIAL_ANALYST'];

const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [tab, setTab] = useState('all');
  const [selectedUser, setSelectedUser] = useState(null);
  const [editTarget, setEditTarget] = useState(null);
  const [confirmTarget, setConfirmTarget] = useState(null); // { type: 'delete' | 'revoke', user }
  const { isAdmin } = useAuth();

  const [searchParams] = useSearchParams();

  const fetchUsers = useCallback(async () => {
    try {
      const [statsRes, usersRes] = await Promise.all([adminAPI.getStats(), adminAPI.getUsers()]);
      setStats(statsRes.data);
      setUsers(usersRes.data);
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Failed to load users');
    }
  }, []);

  useEffect(() => {
    const id = queueMicrotask(fetchUsers);
    return () => clearTimeout(id);
  }, [fetchUsers]);

  // Deep-link from the navbar bell (?status=PENDING)
  const statusFromUrl = searchParams.get('status');
  const tabFromUrl = statusFromUrl ? statusFromUrl.toLowerCase() : null;

  const effectiveTab = tabFromUrl || tab;

  const filteredUsers = useMemo(() => {
    let result = users;
    if (effectiveTab !== 'all') result = result.filter((u) => u.approvalStatus === effectiveTab);
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter((u) => u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q));
    }
    if (roleFilter) result = result.filter((u) => u.role === roleFilter);
    if (statusFilter) result = result.filter((u) => u.approvalStatus === statusFilter);
    return result;
  }, [users, effectiveTab, searchQuery, roleFilter, statusFilter]);

  const pendingUsers = users.filter((u) => u.approvalStatus === 'PENDING');

  const handleApprove = async (userId) => {
    try {
      await adminAPI.approveUser(userId);
      toast.success('User approved');
      fetchUsers();
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Failed to approve user');
    }
  };

  const handleReject = async (userId) => {
    try {
      await adminAPI.rejectUser(userId);
      toast.success('User rejected');
      fetchUsers();
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Failed to reject user');
    }
  };

  const confirmDelete = async () => {
    if (!confirmTarget || confirmTarget.type !== 'delete') return;
    try {
      await adminAPI.deleteUser(confirmTarget.user._id);
      toast.success('User deleted');
      setConfirmTarget(null);
      fetchUsers();
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Failed to delete user');
    }
  };

  const confirmRevoke = async () => {
    if (!confirmTarget || confirmTarget.type !== 'revoke') return;
    try {
      await adminAPI.rejectUser(confirmTarget.user._id);
      toast.success('User revoked (moved to Rejected)');
      setConfirmTarget(null);
      fetchUsers();
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Failed to revoke user');
    }
  };

  const handleSaveEdit = async (data) => {
    if (!editTarget) return;
    try {
      await adminAPI.updateUser(editTarget._id, data);
      toast.success('User updated');
      setEditTarget(null);
      fetchUsers();
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Failed to update user');
    }
  };

  if (!isAdmin) return null;

  const tabDefs = [
    { key: 'all', label: 'All Users' },
    { key: 'pending', label: 'Pending' },
    { key: 'approved', label: 'Approved' },
    { key: 'rejected', label: 'Rejected' },
  ];

  const columns = [
    {
      key: 'user',
      header: 'User',
      sortValue: (r) => r.name,
      render: (row) => (
        <div className="flex items-center gap-2">
          <Avatar name={row.name} size="sm" />
          <div>
            <p className="text-sm font-medium text-[var(--text-primary)]">{row.name}</p>
            <p className="text-xs text-[var(--text-tertiary)]">{row.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      sortValue: (r) => r.role,
      render: (row) => (
        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
          row.role === 'ADMIN' ? 'bg-[var(--color-brand-50)] text-[var(--color-brand-600)]' : 'bg-[var(--color-surface-100)] text-[var(--text-tertiary)]'
        }`}>
          {row.role === 'ADMIN' && <Shield className="w-3 h-3" />}
          {ROLE_LABELS[row.role] || row.role}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortValue: (r) => r.approvalStatus || '',
      render: (row) => <StatusBadge status={row.approvalStatus} />,
    },
    {
      key: 'joined',
      header: 'Joined',
      sortValue: (r) => new Date(r.createdAt).getTime(),
      render: (row) => <span className="text-sm text-[var(--text-secondary)]">{formatDate(row.createdAt).split(',')[0]}</span>,
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">User Management</h1>
          <p className="mt-1 text-[var(--text-secondary)]">Approve, reject, edit, or remove user accounts</p>
        </div>
        <button onClick={fetchUsers} className="btn-ghost" title="Refresh">
          <RefreshCw className="w-5 h-5" />
        </button>
      </div>

      {/* StatCards */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard icon={Users} label="Total Users" value={stats.total} hint={`${stats.pending} pending`} index={0} />
          <StatCard icon={UserCheck} label="Approved" value={stats.approved} tone="success" index={1} />
          <StatCard
            icon={Clock}
            label="Pending"
            value={stats.pending}
            tone="warning"
            index={2}
            onClick={() => setTab('pending')}
          />
          <StatCard icon={UserX} label="Rejected" value={stats.rejected} tone="danger" index={3} />
        </div>
      )}

      {/* Tabs */}
      <Tabs tabs={tabDefs} active={effectiveTab} onChange={setTab} />

      {/* Pending approvals queue */}
      {pendingUsers.length > 0 && (
        <div className="bg-white rounded-2xl border border-[var(--status-warning-border)] p-5 shadow-sm">
          <h2 className="text-base font-bold text-[var(--text-primary)] mb-4 flex items-center gap-2">
            <Clock className="w-4 h-4 text-[var(--status-warning)]" /> Pending approvals ({pendingUsers.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {pendingUsers.map((u) => (
              <div key={u._id} className="flex items-center justify-between p-4 rounded-xl border border-[var(--card-border)] bg-[var(--background)]/40">
                <div className="flex items-center gap-3">
                  <Avatar name={u.name} size="sm" />
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">{u.name}</p>
                    <p className="text-xs text-[var(--text-tertiary)]">{u.email}</p>
                    <p className="text-xs text-[var(--text-tertiary)]">Requested role: {ROLE_LABELS[u.role]}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleApprove(u._id)}
                    className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[var(--color-brand-600)] to-[var(--color-brand-700)] hover:shadow-lg transition-colors"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => handleReject(u._id)}
                    className="px-4 py-2 rounded-xl text-sm font-semibold text-[var(--status-danger)] border border-[var(--status-danger-border)] hover:bg-[var(--status-danger-soft)] transition-colors"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4">
        <SearchInput value={searchQuery} onChange={setSearchQuery} placeholder="Search name, email..." />
        <FilterSelect
          label="Role"
          value={roleFilter}
          onChange={setRoleFilter}
          options={[{ value: '', label: 'All Roles' }, ...ROLES.map((r) => ({ value: r, label: ROLE_LABELS[r] })), { value: 'ADMIN', label: 'Admin' }]}
        />
        <FilterSelect
          label="Status"
          value={statusFilter}
          onChange={setStatusFilter}
          options={[{ value: '', label: 'All Status' }, { value: 'PENDING', label: 'Pending' }, { value: 'APPROVED', label: 'Approved' }, { value: 'REJECTED', label: 'Rejected' }]}
        />
      </div>
      <FilterBar
        activeFilters={[
          searchQuery ? { label: `Search: ${searchQuery}` } : null,
          roleFilter ? { label: `Role: ${roleFilter}` } : null,
          statusFilter ? { label: `Status: ${statusFilter}` } : null,
        ].filter(Boolean)}
        onClear={() => { setSearchQuery(''); setRoleFilter(''); setStatusFilter(''); }}
      />

      {/* DataTable */}
      <DataTable
        columns={columns}
        data={filteredUsers}
        rowKey={(row) => row._id}
        onRowClick={(row) => setSelectedUser(row)}
        renderActions={(row) => {
          if (row.role === 'ADMIN') return null;
          const isPending = row.approvalStatus === 'PENDING';
          const isApproved = row.approvalStatus === 'APPROVED';
          return (
            <div className="flex items-center justify-end gap-2">
              {isPending && (
                <>
                  <button onClick={() => handleApprove(row._id)} className="p-2 rounded-xl text-[var(--status-success)] hover:bg-[var(--status-success-soft)] transition-colors" title="Approve" aria-label={`Approve ${row.name}`}>
                    <Check size={16} />
                  </button>
                  <button onClick={() => handleReject(row._id)} className="p-2 rounded-xl text-[var(--status-danger)] hover:bg-[var(--status-danger-soft)] transition-colors" title="Reject" aria-label={`Reject ${row.name}`}>
                    <UserX size={16} />
                  </button>
                </>
              )}
              {!isPending && isApproved && (
                <button onClick={() => setConfirmTarget({ type: 'revoke', user: row })} className="p-2 rounded-xl text-[var(--status-danger)] hover:bg-[var(--status-danger-soft)] transition-colors" title="Revoke" aria-label={`Revoke ${row.name}`}>
                  <Trash2 size={16} />
                </button>
              )}
              <button onClick={() => setEditTarget(row)} className="p-2 rounded-xl text-[var(--color-brand-600)] hover:bg-[var(--color-brand-50)] transition-colors" title="Edit" aria-label={`Edit ${row.name}`}>
                <Pencil size={16} />
              </button>
              <button onClick={() => setConfirmTarget({ type: 'delete', user: row })} className="p-2 rounded-xl text-[var(--status-danger)] hover:bg-[var(--status-danger-soft)] transition-colors" title="Delete" aria-label={`Delete ${row.name}`}>
                <Trash2 size={16} />
              </button>
            </div>
          );
        }}
        emptyState={{ title: 'No users', hint: searchQuery || tab !== 'all' ? 'Try adjusting your search or filters.' : 'No users match the current filters.' }}
        footerLabel={`${filteredUsers.length} of ${users.length} user${users.length !== 1 ? 's' : ''}`}
      />

      {/* UserDrawer */}
      {selectedUser && (
        <Drawer open onClose={() => setSelectedUser(null)} title="User Profile">
          <div className="flex items-center gap-4">
            <Avatar name={selectedUser.name} size="lg" />
            <div>
              <h3 className="text-lg font-bold text-[var(--text-primary)]">{selectedUser.name}</h3>
              <p className="text-sm text-[var(--text-tertiary)]">{selectedUser.email}</p>
              <StatusBadge status={selectedUser.approvalStatus} />
            </div>
          </div>
          <div className="space-y-4 mt-6">
            <div className="p-4 rounded-xl border border-[var(--card-border)] bg-[var(--background)]/40 text-sm space-y-1">
              <p><span className="text-[var(--text-tertiary)]">Role:</span> {ROLE_LABELS[selectedUser.role]}</p>
              <p><span className="text-[var(--text-tertiary)]">Role description:</span> {ROLE_DESCRIPTIONS[selectedUser.role]}</p>
              <p><span className="text-[var(--text-tertiary)]">Joined:</span> {formatDate(selectedUser.createdAt).split(',')[0]}</p>
            </div>
            {selectedUser.role !== 'ADMIN' && (
              <div className="flex flex-wrap gap-2">
                {selectedUser.approvalStatus === 'PENDING' && (
                  <>
                    <button onClick={() => handleApprove(selectedUser._id)} className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[var(--color-brand-600)] to-[var(--color-brand-700)]">Approve</button>
                    <button onClick={() => handleReject(selectedUser._id)} className="px-4 py-2 rounded-xl text-sm font-semibold text-[var(--status-danger)] border border-[var(--status-danger-border)]">Reject</button>
                  </>
                )}
                {selectedUser.approvalStatus === 'APPROVED' && (
                  <button onClick={() => { setConfirmTarget({ type: 'revoke', user: selectedUser }); setSelectedUser(null); }} className="px-4 py-2 rounded-xl text-sm font-semibold text-[var(--status-danger)] border border-[var(--status-danger-border)]">Revoke</button>
                )}
                <button onClick={() => { setEditTarget(selectedUser); setSelectedUser(null); }} className="px-4 py-2 rounded-xl text-sm font-semibold text-[var(--color-brand-600)] border border-[var(--color-brand-600)]/40">Edit</button>
                <button onClick={() => { setConfirmTarget({ type: 'delete', user: selectedUser }); setSelectedUser(null); }} className="px-4 py-2 rounded-xl text-sm font-semibold text-[var(--status-danger)] border border-[var(--status-danger-border)]">Delete</button>
              </div>
            )}
          </div>
        </Drawer>
      )}

      {/* Edit user modal */}
      {editTarget && (
        <EditUserModal
          user={editTarget}
          onClose={() => setEditTarget(null)}
          onSave={handleSaveEdit}
        />
      )}

      {/* Delete / revoke confirm */}
      <ConfirmDialog
        open={!!confirmTarget}
        onClose={() => setConfirmTarget(null)}
        onConfirm={confirmTarget?.type === 'delete' ? confirmDelete : confirmRevoke}
        title={confirmTarget?.type === 'delete' ? 'Delete user' : 'Revoke user'}
        message={
          confirmTarget?.type === 'delete'
            ? `Are you sure you want to delete ${confirmTarget?.user?.name}? This cannot be undone.`
            : `Are you sure you want to revoke ${confirmTarget?.user?.name}? The account will be moved to Rejected.`
        }
        confirmLabel={confirmTarget?.type === 'delete' ? 'Delete' : 'Revoke'}
        danger
      />
    </div>
  );
};

const EditUserModal = ({ user, onClose, onSave }) => {
  const [formData, setFormData] = useState({ name: user.name || '', email: user.email || '', role: user.role || 'FLEET_MANAGER' });
  const [error, setError] = useState(null);

  const handleSubmit = async () => {
    if (!formData.name.trim()) { setError('Name is required'); return; }
    if (!/^\S+@\S+\.\S+$/.test(formData.email)) { setError('Enter a valid email'); return; }
    await onSave(formData);
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={`Edit user — ${user.name}`}
      footer={<FormActions onCancel={onClose} onSubmit={handleSubmit} submitLabel="Save Changes" />}
    >
      <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} className="space-y-4">
        <Field label="Name" required>
          <TextInput value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
        </Field>
        <Field label="Email" required>
          <TextInput type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
        </Field>
        <Field label="Role">
          <Select value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value })}>
            {ROLES.map((r) => <option key={r} value={r}>{r.replace('_', ' ')}</option>)}
          </Select>
        </Field>
        {error && <p className="text-sm text-[var(--status-danger)]">{error}</p>}
      </form>
    </Modal>
  );
};

export default UserManagement;
