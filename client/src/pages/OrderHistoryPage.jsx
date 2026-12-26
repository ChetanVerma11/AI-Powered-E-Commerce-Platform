import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, ChevronRight } from 'lucide-react';
import api from '../services/api';
import { formatINR, formatDate, STATUS_STYLES, FALLBACK_IMG } from '../utils/format';
import { LoadingSpinner } from '../components/LoadingSpinner';

export const OrderHistoryPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/orders')
      .then(({ data }) => setOrders(data.orders || []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner fullScreen label="Loading your orders..." />;

  return (
    <div className="container-page py-8 sm:py-12">
      <div className="mb-6 border-b border-line pb-4">
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Order History</h1>
        <p className="mt-1 text-sm text-ink-muted">{orders.length} order{orders.length === 1 ? '' : 's'} placed</p>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-surface/50 px-6 py-16 text-center">
          <Package size={34} className="mx-auto text-ink-subtle" strokeWidth={1.5} />
          <h2 className="mt-4 text-base font-semibold text-ink">No orders yet</h2>
          <p className="mt-1 text-sm text-ink-muted">Once you place an order, you can track delivery right here.</p>
          <Link to="/products" className="btn-primary mt-5">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link
              key={order._id}
              to={`/orders/${order._id}`}
              className="block rounded-2xl border border-line bg-white p-5 transition-all hover:border-line-strong hover:shadow-soft"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3.5">
                <div className="flex flex-wrap items-center gap-4 text-xs">
                  <div>
                    <span className="text-ink-subtle">Order</span>
                    <p className="font-semibold text-ink">{order.orderNumber}</p>
                  </div>
                  <div>
                    <span className="text-ink-subtle">Date</span>
                    <p className="text-ink">{formatDate(order.createdAt)}</p>
                  </div>
                  <div>
                    <span className="text-ink-subtle">Total</span>
                    <p className="price-num font-semibold text-ink">{formatINR(order.total)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                      STATUS_STYLES[order.orderStatus] || 'bg-surface text-ink'
                    }`}
                  >
                    {order.orderStatus}
                  </span>
                  <ChevronRight size={16} className="text-ink-subtle" />
                </div>
              </div>

              <div className="mt-4 flex items-center gap-3 overflow-x-auto">
                {order.products.map((it, idx) => (
                  <div key={idx} className="flex shrink-0 items-center gap-2.5">
                    <img
                      src={it.image || FALLBACK_IMG}
                      alt={it.name}
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_IMG;
                      }}
                      className="h-12 w-12 rounded-lg bg-surface object-cover"
                    />
                    <div className="max-w-[180px]">
                      <p className="truncate text-xs font-medium text-ink">{it.name}</p>
                      <p className="text-[11px] text-ink-subtle">Qty: {it.quantity}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrderHistoryPage;
