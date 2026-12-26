import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Check, Truck, Package, MapPin, CreditCard } from 'lucide-react';
import api from '../services/api';
import { useStore } from '../context/StoreContext';
import { formatINR, formatDate, STATUS_STYLES, FALLBACK_IMG } from '../utils/format';
import { LoadingSpinner } from '../components/LoadingSpinner';

const TRACK_STAGES = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered'];

export const OrderDetailsPage = () => {
  const { id } = useParams();
  const { showToast } = useStore();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  const loadOrder = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/orders/${id}`);
      setOrder(data.order);
    } catch {
      setOrder(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrder();
  }, [id]);

  const handleCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    setCancelling(true);
    try {
      const { data } = await api.put(`/orders/${id}/cancel`);
      setOrder(data.order);
      showToast(data.message);
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not cancel order.', 'error');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen label="Loading order details..." />;

  if (!order) {
    return (
      <div className="container-page py-20 text-center">
        <p className="text-base font-medium text-ink">Order not found.</p>
        <Link to="/orders" className="btn-primary mt-4">Back to Orders</Link>
      </div>
    );
  }

  const currentStageIdx = TRACK_STAGES.indexOf(order.orderStatus);
  const canCancel = ['Pending', 'Confirmed', 'Processing'].includes(order.orderStatus);

  return (
    <div className="container-page py-8 sm:py-12">
      <Link to="/orders" className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink">
        <ArrowLeft size={14} />
        Back to Order History
      </Link>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">{order.orderNumber}</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Placed on {formatDate(order.createdAt)} · Tracking ID: <span className="font-mono text-xs text-ink">{order.trackingId}</span>
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span
            className={`rounded-full border px-3 py-1 text-xs font-semibold ${
              STATUS_STYLES[order.orderStatus] || 'bg-surface text-ink'
            }`}
          >
            {order.orderStatus}
          </span>
          {canCancel && (
            <button onClick={handleCancel} disabled={cancelling} className="btn-secondary py-1.5 text-xs text-danger hover:bg-danger-soft">
              {cancelling ? 'Cancelling...' : 'Cancel Order'}
            </button>
          )}
        </div>
      </div>

      {/* Order Tracking Stepper */}
      {order.orderStatus !== 'Cancelled' && (
        <div className="mb-8 rounded-2xl border border-line bg-white p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
              <Truck size={16} className="text-accent" />
              Delivery Tracking
            </h2>
            <span className="text-xs text-ink-muted">
              Est. delivery: <strong className="text-ink">{formatDate(order.estimatedDelivery)}</strong>
            </span>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-6">
            {TRACK_STAGES.map((stage, idx) => {
              const completed = idx <= currentStageIdx;
              return (
                <div key={stage} className="flex flex-col items-start gap-2 sm:items-center sm:text-center">
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full border text-xs font-semibold ${
                      completed
                        ? 'border-accent bg-accent text-white'
                        : 'border-line bg-surface text-ink-subtle'
                    }`}
                  >
                    {completed ? <Check size={13} /> : idx + 1}
                  </span>
                  <span className={`text-xs font-medium ${completed ? 'text-ink' : 'text-ink-subtle'}`}>
                    {stage}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <div className="rounded-2xl border border-line bg-white p-6">
            <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-ink">
              <Package size={16} className="text-accent" />
              Items ({order.products.length})
            </h2>
            <div className="divide-y divide-line">
              {order.products.map((it, idx) => (
                <div key={idx} className="flex items-center gap-4 py-4">
                  <img
                    src={it.image || FALLBACK_IMG}
                    alt={it.name}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_IMG;
                    }}
                    className="h-16 w-16 rounded-lg bg-surface object-cover"
                  />
                  <div className="flex-1">
                    <Link to={`/products/${it.slug}`} className="text-sm font-medium text-ink hover:text-accent">
                      {it.name}
                    </Link>
                    <p className="text-xs text-ink-muted">Qty: {it.quantity} · {formatINR(it.price)} each</p>
                  </div>
                  <span className="price-num text-sm font-semibold text-ink">
                    {formatINR(it.price * it.quantity)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-4">
          <div className="rounded-2xl border border-line bg-white p-5">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink">
              <MapPin size={15} className="text-accent" />
              Shipping Address
            </h3>
            <p className="text-sm font-medium text-ink">{order.shippingAddress?.fullName}</p>
            <p className="mt-1 text-xs leading-relaxed text-ink-muted">
              {order.shippingAddress?.address}, {order.shippingAddress?.city}, {order.shippingAddress?.state} — {order.shippingAddress?.pincode}
            </p>
            <p className="mt-1 text-xs text-ink-muted">Phone: {order.shippingAddress?.phone}</p>
          </div>

          <div className="rounded-2xl border border-line bg-white p-5">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink">
              <CreditCard size={15} className="text-accent" />
              Payment & Summary
            </h3>
            <p className="mb-3 text-xs text-ink-muted">
              {order.paymentMethod} · <span className="font-semibold text-ink">{order.paymentStatus}</span>
            </p>
            <dl className="space-y-2 border-t border-line pt-3 text-xs">
              <div className="flex justify-between text-ink-muted">
                <dt>Subtotal</dt>
                <dd className="price-num text-ink">{formatINR(order.subtotal)}</dd>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-accent">
                  <dt>Discount</dt>
                  <dd className="price-num">-{formatINR(order.discount)}</dd>
                </div>
              )}
              <div className="flex justify-between text-ink-muted">
                <dt>Shipping</dt>
                <dd className="price-num text-ink">{order.shipping === 0 ? 'Free' : formatINR(order.shipping)}</dd>
              </div>
              <div className="flex justify-between text-ink-muted">
                <dt>Tax (GST)</dt>
                <dd className="price-num text-ink">{formatINR(order.tax)}</dd>
              </div>
              <div className="flex justify-between border-t border-line pt-2.5 text-sm font-semibold text-ink">
                <dt>Total</dt>
                <dd className="price-num">{formatINR(order.total)}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailsPage;
