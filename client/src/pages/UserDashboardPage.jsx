import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, Heart, Sparkles, User, ArrowRight, ShoppingBag } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatINR, formatDate, STATUS_STYLES } from '../utils/format';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ProductGrid } from '../components/ProductGrid';
import { RecommendationSection } from '../components/RecommendationSection';

export const UserDashboardPage = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/users/dashboard')
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner fullScreen label="Loading your dashboard..." />;

  const stats = data?.stats || {};

  return (
    <div className="container-page py-8 sm:py-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            Hello, {user?.name?.split(' ')[0]}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">Track your orders, manage saved items, and discover tailored picks.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/profile" className="btn-secondary py-2 text-xs">
            <User size={14} />
            Manage Profile
          </Link>
          <Link to="/ai-assistant" className="btn-accent py-2 text-xs">
            <Sparkles size={14} />
            Ask AI
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: 'Total Orders', value: stats.totalOrders || 0, icon: Package, to: '/orders' },
          { label: 'Active Shipments', value: stats.activeOrders || 0, icon: ShoppingBag, to: '/orders' },
          { label: 'Total Spent', value: formatINR(stats.totalSpent || 0), icon: ShoppingBag, to: '/orders' },
          { label: 'Wishlist Items', value: stats.wishlistCount || 0, icon: Heart, to: '/wishlist' },
        ].map((s) => {
          const Icon = s.icon;
          return (
            <Link
              key={s.label}
              to={s.to}
              className="rounded-xl border border-line bg-white p-5 transition-colors hover:border-line-strong"
            >
              <div className="flex items-center justify-between text-ink-subtle">
                <span className="text-xs font-medium">{s.label}</span>
                <Icon size={16} />
              </div>
              <p className="price-num mt-2 text-2xl font-semibold text-ink">{s.value}</p>
            </Link>
          );
        })}
      </div>

      {/* Recent Orders */}
      <section className="mt-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-ink">Recent Orders</h2>
          <Link to="/orders" className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline">
            View all orders
            <ArrowRight size={13} />
          </Link>
        </div>
        {data?.recentOrders?.length > 0 ? (
          <div className="overflow-x-auto rounded-xl border border-line bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-surface/60 text-xs text-ink-subtle">
                <tr>
                  <th className="px-4 py-3 font-medium">Order</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Items</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 text-right font-medium">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.recentOrders.map((o) => (
                  <tr key={o._id} className="hover:bg-surface/40">
                    <td className="px-4 py-3 font-medium">
                      <Link to={`/orders/${o._id}`} className="text-ink hover:text-accent">
                        {o.orderNumber}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-xs text-ink-muted">{formatDate(o.createdAt)}</td>
                    <td className="px-4 py-3 text-xs text-ink-muted">{o.products.length}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${STATUS_STYLES[o.orderStatus] || ''}`}>
                        {o.orderStatus}
                      </span>
                    </td>
                    <td className="price-num px-4 py-3 text-right font-semibold text-ink">{formatINR(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-line p-8 text-center text-sm text-ink-muted">
            No orders yet. Start browsing to see your order history here.
          </div>
        )}
      </section>

      {/* Recently Viewed */}
      {data?.recentlyViewed?.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-5 text-lg font-semibold text-ink">Recently Viewed</h2>
          <ProductGrid products={data.recentlyViewed.slice(0, 4)} />
        </section>
      )}

      {/* Personalized AI Picks */}
      <RecommendationSection title="Picked For You" limit={4} />
    </div>
  );
};

export default UserDashboardPage;
