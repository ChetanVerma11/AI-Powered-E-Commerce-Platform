import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { useStore } from '../../context/StoreContext';
import { formatINR, formatDate, STATUS_STYLES } from '../../utils/format';
import { LoadingSpinner } from '../../components/LoadingSpinner';

const ALL_STATUSES = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'];

export const AdminOrdersPage = () => {
  const { showToast } = useStore();
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const load = (st = statusFilter) => {
    setLoading(true);
    api
      .get('/admin/orders', { params: st !== 'all' ? { status: st } : {} })
      .then(({ data }) => setOrders(data.orders || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load(statusFilter);
  }, [statusFilter]);

  const handleStatusChange = async (orderId, orderStatus) => {
    try {
      await api.put(`/admin/orders/${orderId}/status`, { orderStatus });
      showToast(`Order marked ${orderStatus}.`);
      load(statusFilter);
    } catch {
      showToast('Failed to update order status.', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Order Management</h1>
          <p className="mt-1 text-sm text-ink-muted">{orders.length} order{orders.length === 1 ? '' : 's'}</p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field w-44 bg-white py-2 text-xs"
        >
          <option value="all">All Statuses</option>
          {ALL_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading orders..." />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-line bg-white">
          <table className="w-full min-w-[760px] text-left text-xs">
            <thead className="border-b border-line bg-surface/60 text-ink-subtle">
              <tr>
                <th className="px-4 py-3 font-medium">Order</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Payment</th>
                <th className="px-4 py-3 font-medium">Total</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Update Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {orders.map((o) => (
                <tr key={o._id} className="hover:bg-surface/40">
                  <td className="px-4 py-3 font-semibold text-ink">{o.orderNumber}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-ink">{o.user?.name || o.shippingAddress?.fullName}</p>
                    <p className="text-[11px] text-ink-subtle">{o.user?.email}</p>
                  </td>
                  <td className="px-4 py-3 text-ink-muted">{formatDate(o.createdAt)}</td>
                  <td className="px-4 py-3 text-ink-muted">{o.paymentMethod} · {o.paymentStatus}</td>
                  <td className="price-num px-4 py-3 font-semibold text-ink">{formatINR(o.total)}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${STATUS_STYLES[o.orderStatus] || ''}`}>
                      {o.orderStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={o.orderStatus}
                      onChange={(e) => handleStatusChange(o._id, e.target.value)}
                      className="rounded-md border border-line bg-white px-2 py-1 text-xs"
                    >
                      {ALL_STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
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

export default AdminOrdersPage;
