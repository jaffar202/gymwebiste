import React, { useEffect, useState, useCallback } from 'react';
import {
  Search,
  Trash2,
  UserCheck,
  UserX,
  Shield,
  Users,
} from 'lucide-react';
import AdminLayout from '../../components/AdminLayout.jsx';
import { adminAPI } from '../../api/index.js';
import { useToast } from '../../contexts/ToastContext.jsx';
import Button from '../../components/ui/Button.jsx';
import {
  ConfirmModal, SkeletonRows, EmptyState, StatusBadge, inputBaseClasses
} from '../../components/ui/Primitives.jsx';

export default function UserManagement() {
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [actionLoading, setActionLoading] = useState({});

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminAPI.getUsers();
      setUsers(
        Array.isArray(res?.users)
          ? res.users
          : Array.isArray(res?.data?.users)
          ? res.data.users
          : []
      );
    } catch (err) {
      toast.error(err.message || 'Failed to load user directory.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const setUserActionLoading = (id, val) =>
    setActionLoading((prev) => ({ ...prev, [id]: val }));

  const handleToggleStatus = async (user) => {
    setUserActionLoading(user._id, 'status');
    try {
      const res = await adminAPI.toggleUserStatus(user._id);
      const updatedUser = res?.user;
      setUsers((prev) =>
        prev.map((u) =>
          u._id === user._id
            ? updatedUser || { ...u, isActive: !(u.isActive !== false) }
            : u
        )
      );
      toast.success(res?.message || 'Account status updated.');
    } catch (err) {
      toast.error(err.message || 'Unable to update user status.');
    } finally {
      setUserActionLoading(user._id, null);
    }
  };

  const handleChangeRole = async (user) => {
    const newRole = user.role === 'admin' ? 'user' : 'admin';
    setUserActionLoading(user._id, 'role');
    try {
      const res = await adminAPI.updateUserRole(user._id, { role: newRole });
      const updatedUser = res?.user;
      setUsers((prev) =>
        prev.map((u) => (u._id === user._id ? updatedUser || { ...u, role: newRole } : u))
      );
      toast.success(res?.message || `Role updated to ${newRole}.`);
    } catch (err) {
      toast.error(err.message || 'Unable to change user role.');
    } finally {
      setUserActionLoading(user._id, null);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    const userId = confirmDelete._id;
    setUserActionLoading(userId, 'delete');
    try {
      const res = await adminAPI.deleteUser(userId);
      setUsers((prev) => prev.filter((u) => u._id !== userId));
      toast.success(res?.message || 'User account deleted.');
      setConfirmDelete(null);
    } catch (err) {
      toast.error(err.message || 'Unable to delete account.');
    } finally {
      setUserActionLoading(userId, null);
    }
  };

  const filtered = users.filter((u) => {
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      u.name?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      u.username?.toLowerCase().includes(q);
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <AdminLayout
      title="User Management"
      subtitle="Search registered athletes, toggle account status, adjust permission roles, and manage access."
    >
      <div className="space-y-6">
        {/* Controls Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-card rounded-2xl p-4 sm:px-6">

          <div className="relative flex-1 max-w-md">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A1A1AA]" />
            <input
              type="text"
              placeholder="Search name, username, or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={`${inputBaseClasses} pl-10`}
            />
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-1 bg-[#111411] border border-[#292F29] p-1 rounded-xl">
              {['all', 'admin', 'user'].map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setRoleFilter(role)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    roleFilter === role
                      ? 'bg-[#B6FF00] text-[#080A08]'
                      : 'text-[#A1A1AA] hover:text-white'
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
            <StatusBadge tone="neutral">{filtered.length} Total</StatusBadge>
          </div>
        </div>

        {/* Users Table */}
        {loading ? (
          <SkeletonRows count={5} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No matching user records"
            description="No accounts matched your search query or selected role filter."
            actionLabel={search || roleFilter !== 'all' ? 'Reset Filters' : undefined}
            onAction={
              search || roleFilter !== 'all'
                ? () => {
                    setSearch('');
                    setRoleFilter('all');
                  }
                : undefined
            }
          />
        ) : (
          <div className="bg-[#111411] border border-[#292F29] rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-[#292F29] bg-[#080A08]">
                    {['User', 'Role', 'Status', 'Joined', 'Actions'].map((h) => (
                      <th
                        key={h}
                        className={`px-5 py-3.5 text-[#A1A1AA] text-[10px] font-bold uppercase tracking-wider ${
                          h === 'Actions' ? 'text-right' : 'text-left'
                        }`}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#292F29]">
                  {filtered.map((u) => {
                    const active = u.isActive !== false;
                    return (
                      <tr key={u._id} className="hover:bg-[#171C17] transition-colors">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl gradient-lime-pure flex items-center justify-center text-[#080A08] font-space-grotesk font-extrabold text-xs shrink-0">
                              {(u.name || u.username || 'U')[0].toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <p className="text-white font-semibold whitespace-nowrap">
                                {u.name || u.username}
                              </p>
                              <p className="text-[11px] text-[#A1A1AA] truncate">{u.email}</p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <StatusBadge tone={u.role === 'admin' ? 'lime' : 'neutral'}>
                            {u.role}
                          </StatusBadge>
                        </td>

                        <td className="px-5 py-4">
                          <StatusBadge tone={active ? 'success' : 'neutral'}>
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                active ? 'bg-[#B6FF00]' : 'bg-[#A1A1AA]'
                              }`}
                            />
                            {active ? 'Active' : 'Inactive'}
                          </StatusBadge>
                        </td>

                        <td className="px-5 py-4 text-[#A1A1AA] whitespace-nowrap">
                          {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              loading={actionLoading[u._id] === 'status'}
                              onClick={() => handleToggleStatus(u)}
                            >
                              {active ? <UserCheck size={12} /> : <UserX size={12} />}
                              Toggle Status
                            </Button>

                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              loading={actionLoading[u._id] === 'role'}
                              onClick={() => handleChangeRole(u)}
                            >
                              <Shield size={12} />
                              Change Role
                            </Button>

                            <Button
                              type="button"
                              variant="danger"
                              size="sm"
                              aria-label="Delete user"
                              onClick={() => setConfirmDelete(u)}
                            >
                              <Trash2 size={13} />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        open={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        onConfirm={handleDelete}
        loading={confirmDelete ? actionLoading[confirmDelete._id] === 'delete' : false}
        title="Delete Account"
        confirmText="Delete Account"
        message={`Permanently remove ${confirmDelete?.name || 'this user'} and all associated workout, nutrition, and progress logs? This cannot be undone.`}
      />
    </AdminLayout>
  );
}
