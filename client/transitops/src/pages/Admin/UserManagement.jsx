import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { adminAPI } from '../../services/api';
import { toast } from 'sonner';
import {
  Users,
  UserCheck,
  UserX,
  Trash2,
  Edit,
  RefreshCw,
  Search,
  ChevronDown,
  Shield,
  AlertCircle,
  Clock,
} from 'lucide-react';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import StatCard from '../../components/dashboard/StatCard';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/ui/Modal';
import { SortableTh } from '../../components/ui/sorting';
import { useTableSort } from '../../components/ui/useTableSort';
import { ShowMoreButton } from '../../components/ui/ShowMore';
import { useVisibleCount } from '../../components/ui/useVisibleCount';

const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
};

const statusConfig = {
  APPROVED: { label: 'Approved', className: 'badge-success', icon: UserCheck },
  PENDING: { label: 'Pending', className: 'badge-warning', icon: Clock },
  REJECTED: { label: 'Rejected', className: 'badge-danger', icon: UserX },
};

const AdminUserManagement = () => {
  const [searchParams] = useSearchParams();
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  // Honour ?status=PENDING deep links (e.g. from the Admin overview inbox card).
  const [statusFilter, setStatusFilter] = useState(() => {
    const s = searchParams.get('status');
    return ['APPROVED', 'PENDING', 'REJECTED'].includes(s) ? s : '';
  });
  const [editingUser, setEditingUser] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null); // { type: 'reject'|'delete', user }

  const fetchUsers = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await adminAPI.getUsers();
      setUsers(response.data);
    } catch (err) {
      console.error('Failed to load users:', err?.response?.data?.error || err.message);
      toast.error(err?.response?.data?.error || 'Failed to load users');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const filteredUsers = users.filter((u) => {
    const matchesSearch = u.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = !roleFilter || u.role === roleFilter;
    const matchesStatus = !statusFilter || u.approvalStatus === statusFilter;
    return matchesSearch && matchesRole && matchesStatus;
  });

  const { sorted: sortedUsers, sort, toggleSort } = useTableSort(filteredUsers, {
    name: (u) => u.name,
    role: (u) => u.role,
    approvalStatus: (u) => u.approvalStatus,
    createdAt: (u) => u.createdAt,
  });
  const { visible: visibleUsers, hasMore, remaining, showMore } = useVisibleCount(sortedUsers, 10);

  const handleApprove = async (userId) => {
    try {
      const response = await adminAPI.approveUser(userId);
      toast.success('User approved successfully');
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to approve user');
    }
  };

  const handleReject = async (userId) => {
    try {
      await adminAPI.rejectUser(userId);
      toast.success('User rejected');
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to reject user');
    }
  };

  const handleDelete = async (userId) => {
    try {
      await adminAPI.deleteUser(userId);
      toast.success('User deleted successfully');
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to delete user');
    }
  };

  const executeConfirm = async () => {
    if (!confirmAction) return;
    const { type, user } = confirmAction;
    setConfirmAction(null);
    if (type === 'reject') await handleReject(user._id);
    else await handleDelete(user._id);
  };

  const handleSaveEdit = async (userId, data) => {
    try {
      await adminAPI.updateUser(userId, data);
      toast.success('User updated successfully');
      setEditingUser(null);
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update user');
    }
  };

  const handleCancelEdit = () => {
    setEditingUser(null);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[var(--text-primary)] tracking-tight">User Management</h1>
          <p className="mt-1 text-[var(--text-secondary)]">
            Approve, reject, edit, or remove user accounts
          </p>
        </div>
        <button
          onClick={fetchUsers}
          disabled={isLoading}
          className="btn-ghost"
          title="Refresh"
        >
          <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          icon={Users}
          label="Total Users"
          value={users.length}
          tone="brand"
          sub="All registered accounts"
        />
        <StatCard
          icon={UserCheck}
          label="Approved"
          value={users.filter(u => u.approvalStatus === 'APPROVED').length}
          tone="green"
          sub={users.length ? `${Math.round((users.filter(u => u.approvalStatus === 'APPROVED').length / users.length) * 100)}% of accounts` : 'Can sign in'}
          progress={users.length ? (users.filter(u => u.approvalStatus === 'APPROVED').length / users.length) * 100 : 0}
        />
        <StatCard
          icon={Clock}
          label="Pending"
          value={users.filter(u => u.approvalStatus === 'PENDING').length}
          tone="amber"
          sub="Awaiting your review"
        />
        <StatCard
          icon={UserX}
          label="Rejected"
          value={users.filter(u => u.approvalStatus === 'REJECTED').length}
          tone="red"
          sub="Denied access"
        />
      </div>

      {users.some(u => u.approvalStatus === 'PENDING') && (
        <button
          type="button"
          onClick={() => setStatusFilter('PENDING')}
          className="w-full flex items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-3.5 text-left hover:bg-amber-100/70 transition-colors"
        >
          <span className="flex items-center gap-2.5 text-sm font-semibold text-amber-800">
            <Clock className="w-4 h-4 shrink-0" />
            {users.filter(u => u.approvalStatus === 'PENDING').length} registration{users.filter(u => u.approvalStatus === 'PENDING').length !== 1 ? 's' : ''} awaiting review
          </span>
          <span className="text-sm font-bold text-amber-800">Review pending →</span>
        </button>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4 p-4 bg-white rounded-2xl border border-[var(--card-border)] shadow-sm">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)]" />
          <input
            type="text"
            placeholder="Search name, email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-base pl-11 pr-4 py-2.5"
          />
        </div>
        <div className="relative">
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)] pointer-events-none" />
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="select-base pl-10 pr-9 py-2.5 text-sm text-[var(--text-primary)]"
          >
            <option value="">All Roles</option>
            <option value="ADMIN">Admin</option>
            <option value="FLEET_MANAGER">Fleet Manager</option>
            <option value="DISPATCHER">Dispatcher</option>
            <option value="SAFETY_OFFICER">Safety Officer</option>
            <option value="FINANCIAL_ANALYST">Financial Analyst</option>
          </select>
        </div>
        <div className="relative">
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)] pointer-events-none" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="select-base pl-10 pr-9 py-2.5 text-sm text-[var(--text-primary)]"
          >
            <option value="">All Status</option>
            <option value="APPROVED">Approved</option>
            <option value="PENDING">Pending</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-3xl border border-[var(--card-border)] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[var(--card-border)] bg-[var(--background)]/60">
                <SortableTh sortKey="name" sort={sort} onSort={toggleSort}>User</SortableTh>
                <SortableTh sortKey="role" sort={sort} onSort={toggleSort}>Role</SortableTh>
                <SortableTh sortKey="approvalStatus" sort={sort} onSort={toggleSort}>Status</SortableTh>
                <SortableTh sortKey="createdAt" sort={sort} onSort={toggleSort}>Created</SortableTh>
                <th className="table-header-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--card-border)]">
              {visibleUsers.length === 0 ? (
                <tr>
                  <td className="px-6 py-12 text-center" colSpan={5}>
                    <div className="space-y-3">
                      <Users className="w-12 h-12 text-[var(--text-quaternary)] mx-auto" />
                      <p className="text-lg font-medium text-[var(--text-secondary)]">No users found</p>
                      <p className="text-sm text-[var(--text-tertiary)]">
                        {searchQuery || roleFilter || statusFilter
                          ? 'Try adjusting your search or filters.'
                          : 'No users registered yet.'}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                visibleUsers.map((user) => {
                  const config = statusConfig[user.approvalStatus] || statusConfig.PENDING;
                  const isAdmin = user.role === 'ADMIN';
                  const isEditing = editingUser?.id === user._id;

                  return (
                    <tr key={user._id} className="hover:bg-[var(--background)]/40 transition-colors duration-150">
                      <td className="table-cell">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editingUser.name}
                            onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })}
                            className="input-base w-48 text-sm"
                            autoFocus
                          />
                        ) : (
                          <div>
                            <p className="font-medium text-[var(--text-primary)]">{user.name}</p>
                            <p className="text-sm text-[var(--text-tertiary)]">{user.email}</p>
                          </div>
                        )}
                      </td>
                      <td className="table-cell">
                        {isEditing ? (
                          <select
                            value={editingUser.role}
                            onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value })}
                            className="select-base text-sm"
                          >
                            <option value="FLEET_MANAGER">Fleet Manager</option>
                            <option value="DISPATCHER">Dispatcher</option>
                            <option value="SAFETY_OFFICER">Safety Officer</option>
                            <option value="FINANCIAL_ANALYST">Financial Analyst</option>
                          </select>
                        ) : (
                          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
                            isAdmin ? 'bg-[var(--color-brand-50)] text-[var(--color-brand-600)]' : 'bg-[var(--color-surface-100)] text-[var(--text-tertiary)]'
                          }`}>
                            {isAdmin && <Shield className="w-3 h-3" />}
                            {user.role.replace('_', ' ')}
                          </span>
                        )}
                      </td>
                      <td className="table-cell">
                        <StatusBadge status={user.approvalStatus} label={config.label} />
                      </td>
                      <td className="table-cell text-[var(--text-tertiary)]">
                        {formatDate(user.createdAt)}
                      </td>
                      <td className="table-cell text-right">
                        <div className="flex items-center justify-end gap-2">
                          {isEditing ? (
                            <>
                              <button
                                onClick={() => handleSaveEdit(user._id, editingUser)}
                                className="p-2 rounded-xl text-[var(--color-brand-600)] hover:bg-[var(--color-brand-50)] transition-colors"
                                title="Save"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={handleCancelEdit}
                                className="p-2 rounded-xl text-[var(--text-tertiary)] hover:bg-[var(--background)] transition-colors"
                                title="Cancel"
                              >
                                <UserX className="w-4 h-4" />
                              </button>
                            </>
                          ) : (
                            <>
                              {!isAdmin && user.approvalStatus === 'PENDING' && (
                                <>
                                  <button
                                    onClick={() => handleApprove(user._id)}
                                    className="p-2 rounded-xl text-[var(--status-success)] hover:bg-[var(--status-success-soft)] transition-colors"
                                    title="Approve"
                                  >
                                    <UserCheck className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={() => setConfirmAction({ type: 'reject', user })}
                                    className="p-2 rounded-xl text-[var(--status-danger)] hover:bg-[var(--status-danger-soft)] transition-colors"
                                    title="Reject registration"
                                    aria-label={`Reject ${user.name}`}
                                  >
                                    <UserX className="w-4 h-4" />
                                  </button>
                                </>
                              )}
                              {!isAdmin && user.approvalStatus !== 'PENDING' && (
                                <button
                                  onClick={() => setEditingUser({ ...user })}
                                  className="p-2 rounded-xl text-[var(--color-brand-600)] hover:bg-[var(--color-brand-50)] transition-colors"
                                  title="Edit"
                                >
                                  <Edit className="w-4 h-4" />
                                </button>
                              )}
                              {!isAdmin && (
                                <button
                                  onClick={() => setConfirmAction({ type: 'delete', user })}
                                  className="p-2 rounded-xl text-[var(--status-danger)] hover:bg-[var(--status-danger-soft)] transition-colors"
                                  title="Remove user"
                                  aria-label={`Remove ${user.name}`}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <ShowMoreButton
          hasMore={hasMore}
          remaining={remaining}
          shown={visibleUsers.length}
          total={filteredUsers.length}
          onShowMore={showMore}
          noun={filteredUsers.length === users.length ? 'users' : 'matching users'}
        />
      </div>

      {/* Confirmation for destructive actions */}
      {confirmAction && (
        <Modal
          onClose={() => setConfirmAction(null)}
          icon={AlertCircle}
          title={confirmAction.type === 'reject' ? 'Reject Registration?' : 'Remove User?'}
          subtitle={
            confirmAction.type === 'reject'
              ? `${confirmAction.user.name} (${confirmAction.user.email}) will be marked rejected and will not be able to sign in.`
              : `${confirmAction.user.name} (${confirmAction.user.email}) will be permanently deleted. This cannot be undone.`
          }
          maxWidth="max-w-md"
          footer={
            <div className="flex gap-3">
              <button type="button" onClick={() => setConfirmAction(null)} className="btn-secondary flex-1 justify-center">
                Cancel
              </button>
              <button
                type="button"
                onClick={executeConfirm}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-500 transition-colors focus-visible:outline-2 focus-visible:outline-red-600"
              >
                {confirmAction.type === 'reject' ? 'Reject User' : 'Remove User'}
              </button>
            </div>
          }
        >
          <p className="px-6 py-5 text-sm text-[var(--text-secondary)]">
            {confirmAction.type === 'reject'
              ? 'You can approve this account later from the user list if the details are corrected.'
              : 'Removing a user immediately revokes their access, including any active session token.'}
          </p>
        </Modal>
      )}
    </div>
  );
};

export default AdminUserManagement;