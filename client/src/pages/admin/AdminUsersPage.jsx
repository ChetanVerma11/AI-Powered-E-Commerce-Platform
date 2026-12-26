import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { useStore } from '../../context/StoreContext';
import { formatINR, formatDate } from '../../utils/format';
import { LoadingSpinner } from '../../components/LoadingSpinner';

export const AdminUsersPage = () => {
  const { showToast } = useStore();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api
      .get('/admin/users')
      .then(({ data }) => setUsers(data.users || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const updateUser = async (id, patch) => {
    try {
      await api.put(`/admin/users/${id}`, patch);
      showToast('User updated.');
      load();
    } catch {
      showToast('Could not update user.', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">User Management</h1>
        <p className="mt-1 text-sm text-ink-muted">{users.length} registered accounts</p>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading users..." />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-line bg-white">
          <table className="w-full min-w-[700px] text-left text-xs">
            <thead className="border-b border-line bg-surface/60 text-ink-subtle">
              <tr>
                <th className="px-4 py-3 font-medium">User</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Orders</th>
                <th className="px-4 py-3 font-medium">Total Spent</th>
                <th className="px-4 py-3 font-medium">Joined</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-surface/40">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-ink">{u.name}</p>
                    <p className="text-[11px] text-ink-subtle">{u.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={u.role}
                      onChange={(e) => updateUser(u._id, { role: e.target.value })}
                      className="rounded-md border border-line bg-white px-2 py-1 text-xs"
                    >
                      <option value="customer">customer</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                  <td className="price-num px-4 py-3 text-ink">{u.orderCount || 0}</td>
                  <td className="price-num px-4 py-3 font-medium text-ink">{formatINR(u.totalSpent || 0)}</td>
                  <td className="px-4 py-3 text-ink-muted">{formatDate(u.createdAt)}</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => updateUser(u._id, { isActive: !u.isActive })}
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                        u.isActive ? 'bg-accent-soft text-accent' : 'bg-danger-soft text-danger'
                      }`}
                    >
                      {u.isActive ? 'Active' : 'Deactivated'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminUsersPage;
