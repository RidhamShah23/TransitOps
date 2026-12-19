import { useState, useEffect, useCallback } from 'react';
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
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [editingUser, setEditingUser] = useState(null);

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
      const response = await adminAPI.rejectUser(userId);
      toast.success('User rejected');
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to reject user');
    }
  };

  const handleDelete = async (userId, userName) => {
    if (!confirm(`Are you sure you want to delete ${userName}? This action cannot be undone.`)) return;
    try {
      await adminAPI.deleteUser(userId);
      toast.success('User deleted successfully');
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to delete user');
    }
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
        />
        <StatCard
          icon={UserCheck}
          label="Approved"
          value={users.filter(u => u.approvalStatus === 'APPROVED').length}
        />
        <StatCard
          icon={Clock}
          label="Pending"
          value={users.filter(u => u.approvalStatus === 'PENDING').length}
        />
        <StatCard
          icon={UserX}
          label="Rejected"
          value={users.filter(u => u.approvalStatus === 'REJECTED').length}
        />
      </div>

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
              <tr className="border-b border-[var(--card-border)] bg-[var(--background)]/50">
                <th className="table-header">User</th>
                <th className="table-header">Role</th>
                <th className="table-header">Status</th>
                <th className="table-header">Created</th>
                <th className="table-header-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--card-border)]">
              {filteredUsers.length === 0 ? (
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
                filteredUsers.map((user) => {
                  const config = statusConfig[user.approvalStatus] || statusConfig.PENDING;
                  const StatusIcon = config.icon;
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
                        <span className={`badge ${config.className}`}>
                          <StatusIcon className="w-3 h-3" />
                          {config.label}
                        </span>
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
                                    onClick={() => handleReject(user._id)}
                                    className="p-2 rounded-xl text-[var(--status-danger)] hover:bg-[var(--status-danger-soft)] transition-colors"
                                    title="Reject"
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
                                  onClick={() => handleDelete(user._id, user.name)}
                                  className="p-2 rounded-xl text-[var(--status-danger)] hover:bg-[var(--status-danger-soft)] transition-colors"
                                  title="Delete"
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
        <div className="px-6 py-3 border-t border-[var(--card-border)] bg-[var(--background)]/30 text-sm text-[var(--text-tertiary)]">
          Showing {filteredUsers.length} of {users.length} user{users.length !== 1 ? 's' : ''}
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ icon: Icon, label, value }) => (
  <div className="kpi-card">
    <div className="flex items-center justify-between mb-3">
      <p className="kpi-label">{label}</p>
      <div className="kpi-icon-badge">
        <Icon className="w-5 h-5 text-[var(--color-brand-600)]" />
      </div>
    </div>
    <div className="flex flex-col">
      <p className="kpi-value tabular-nums">{value}</p>
    </div>
  </div>
);

export default AdminUserManagement;