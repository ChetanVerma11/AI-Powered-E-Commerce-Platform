import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  IndianRupee,
  ShoppingCart,
  Users,
  Package,
  Clock,
  AlertTriangle,
  ArrowRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import api from '../../services/api';
import { formatINR, formatDate, STATUS_STYLES } from '../../utils/format';
import { LoadingSpinner } from '../../components/LoadingSpinner';

export const AdminDashboardPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/dashboard')
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner fullScreen label="Loading admin overview..." />;
  if (!data) return <div className="p-8 text-sm text-danger">Unable to load dashboard statistics.</div>;

  const { stats, charts, topProducts, lowStockProducts, recentOrders, recentUsers } = data;

  const kpis = [
    { label: 'Total Revenue', value: formatINR(stats.totalRevenue), icon: IndianRupee },
    { label: 'Total Orders', value: stats.totalOrders, icon: ShoppingCart },
    { label: 'Customers', value: stats.totalUsers, icon: Users },
    { label: 'Products', value: stats.totalProducts, icon: Package },
    { label: 'Pending Orders', value: stats.pendingOrders, icon: Clock },
    { label: 'Low Stock Alerts', value: stats.lowStockCount, icon: AlertTriangle, warn: stats.lowStockCount > 0 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Dashboard Overview</h1>
          <p className="mt-1 text-sm text-ink-muted">Live store performance powered directly by MongoDB.</p>
        </div>
        <Link to="/admin/products/new" className="btn-primary py-2 text-xs">
          + Add Product
        </Link>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="rounded-xl border border-line bg-white p-4">
              <div className="flex items-center justify-between text-ink-subtle">
                <span className="text-[11px] font-medium">{k.label}</span>
                <Icon size={15} className={k.warn ? 'text-warn' : ''} />
              </div>
              <p className={`price-num mt-2 text-xl font-semibold ${k.warn ? 'text-warn' : 'text-ink'}`}>
                {k.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-line bg-white p-5 lg:col-span-7">
          <h2 className="mb-4 text-sm font-semibold text-ink">Revenue Over Time</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={charts.revenueOverTime}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0F5C4D" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#0F5C4D" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ECEBE4" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#8A8982' }} />
                <YAxis tick={{ fontSize: 11, fill: '#8A8982' }} />
                <Tooltip formatter={(val) => formatINR(val)} />
                <Area type="monotone" dataKey="revenue" stroke="#0F5C4D" strokeWidth={2} fill="url(#revGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-line bg-white p-5 lg:col-span-5">
          <h2 className="mb-4 text-sm font-semibold text-ink">Sales by Category</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.categorySales} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#ECEBE4" />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#8A8982' }} />
                <YAxis type="category" dataKey="name" width={90} tick={{ fontSize: 11, fill: '#57564F' }} />
                <Tooltip formatter={(val) => formatINR(val)} />
                <Bar dataKey="sales" fill="#141413" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Tables */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-line bg-white p-5 lg:col-span-7">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-ink">Recent Orders</h2>
            <Link to="/admin/orders" className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline">
              Manage <ArrowRight size={12} />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-line text-ink-subtle">
                <tr>
                  <th className="py-2 font-medium">Order</th>
                  <th className="py-2 font-medium">Customer</th>
                  <th className="py-2 font-medium">Status</th>
                  <th className="py-2 text-right font-medium">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {recentOrders.map((o) => (
                  <tr key={o._id}>
                    <td className="py-2.5 font-medium text-ink">{o.orderNumber}</td>
                    <td className="py-2.5 text-ink-muted">{o.user?.name || 'Customer'}</td>
                    <td className="py-2.5">
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${STATUS_STYLES[o.orderStatus] || ''}`}>
                        {o.orderStatus}
                      </span>
                    </td>
                    <td className="price-num py-2.5 text-right font-semibold text-ink">{formatINR(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-xl border border-line bg-white p-5 lg:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-ink">Low Stock Products</h2>
            <Link to="/admin/inventory" className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline">
              Restock <ArrowRight size={12} />
            </Link>
          </div>
          {lowStockProducts.length === 0 ? (
            <p className="py-6 text-center text-xs text-ink-muted">All products are comfortably stocked.</p>
          ) : (
            <ul className="divide-y divide-line text-xs">
              {lowStockProducts.map((p) => (
                <li key={p._id} className="flex items-center justify-between py-2.5">
                  <div className="min-w-0 pr-3">
                    <p className="truncate font-medium text-ink">{p.name}</p>
                    <p className="text-ink-subtle">{p.category?.name} · {p.SKU}</p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-0.5 font-semibold ${p.stock === 0 ? 'bg-danger-soft text-danger' : 'bg-warn-soft text-warn'}`}>
                    {p.stock} left
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Top Products & Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-line bg-white p-5 lg:col-span-7">
          <h2 className="mb-3 text-sm font-semibold text-ink">Top Selling Products</h2>
          <div className="divide-y divide-line text-xs">
            {topProducts.map((p) => (
              <div key={p._id} className="flex items-center justify-between py-2.5">
                <div className="min-w-0">
                  <p className="truncate font-medium text-ink">{p.name}</p>
                  <p className="text-ink-subtle">{p.brand} · {p.category?.name}</p>
                </div>
                <div className="text-right shrink-0 pl-3">
                  <p className="price-num font-semibold text-ink">{p.soldCount} sold</p>
                  <p className="text-ink-subtle">{formatINR(p.discountPrice || p.price)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-line bg-white p-5 lg:col-span-5">
          <h2 className="mb-3 text-sm font-semibold text-ink">Recent Customer Activity</h2>
          <ul className="divide-y divide-line text-xs">
            {recentUsers.map((u) => (
              <li key={u._id} className="flex items-center justify-between py-2.5">
                <div>
                  <p className="font-medium text-ink">{u.name}</p>
                  <p className="text-ink-subtle">{u.email}</p>
                </div>
                <span className="text-ink-subtle">
                  {formatDate(u.lastLoginAt || u.createdAt)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
