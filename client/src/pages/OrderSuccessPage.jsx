import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle2, Package, ArrowRight } from 'lucide-react';
import api from '../services/api';
import { formatINR, formatDate } from '../utils/format';
import { LoadingSpinner } from '../components/LoadingSpinner';

export const OrderSuccessPage = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/orders/${id}`)
      .then(({ data }) => setOrder(data.order))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingSpinner fullScreen label="Loading order confirmation..." />;

  return (
    <div className="container-page flex min-h-[70vh] items-center justify-center py-12">
      <div className="w-full max-w-lg rounded-2xl border border-line bg-white p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-accent-soft text-accent">
          <CheckCircle2 size={28} />
        </div>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-ink">
          Order Confirmed
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          Thank you for shopping with ShopMind AI. Your order has been saved and is being prepared for dispatch.
        </p>

        {order && (
          <div className="mt-6 space-y-2.5 rounded-xl border border-line bg-surface/60 p-4 text-left text-sm">
            <div className="flex justify-between">
              <span className="text-ink-muted">Order Number</span>
              <span className="font-semibold text-ink">{order.orderNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-muted">Tracking ID</span>
              <span className="font-mono text-xs text-ink">{order.trackingId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-muted">Estimated Delivery</span>
              <span className="text-ink">{formatDate(order.estimatedDelivery)}</span>
            </div>
            <div className="flex justify-between border-t border-line pt-2.5 font-semibold">
              <span className="text-ink">Total</span>
              <span className="price-num text-ink">{formatINR(order.total)}</span>
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
          {order && (
            <Link to={`/orders/${order._id}`} className="btn-primary flex-1">
              <Package size={15} />
              Track Order
            </Link>
          )}
          <Link to="/products" className="btn-secondary flex-1">
            Continue Shopping
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccessPage;
