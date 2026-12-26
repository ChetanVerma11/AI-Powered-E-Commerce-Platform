import React, { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import api from '../../services/api';
import { formatINR } from '../../utils/format';
import { LoadingSpinner } from '../../components/LoadingSpinner';

const PIE_COLORS = ['#0F5C4D', '#141413', '#5C8F82', '#8A8982', '#C88A1E', '#B42318', '#3B82F6'];

export const AdminAnalyticsPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/dashboard')
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Crunching live store analytics..." />;
  if (!data) return null;

  const { charts, topProducts } = data;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Analytics</h1>
        <p className="mt-1 text-sm text-ink-muted">Revenue trends, order throughput, category share, and top SKUs.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-line bg-white p-5">
          <h2 className="mb-4 text-sm font-semibold text-ink">Revenue Over Time</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={charts.revenueOverTime}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ECEBE4" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#8A8982' }} />
                <YAxis tick={{ fontSize: 11, fill: '#8A8982' }} />
                <Tooltip formatter={(val) => formatINR(val)} />
                <Line type="monotone" dataKey="revenue" stroke="#0F5C4D" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-line bg-white p-5">
          <h2 className="mb-4 text-sm font-semibold text-ink">Orders Over Time</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.revenueOverTime}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ECEBE4" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#8A8982' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#8A8982' }} />
                <Tooltip />
                <Bar dataKey="orders" fill="#141413" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-line bg-white p-5">
          <h2 className="mb-4 text-sm font-semibold text-ink">Category Sales Breakdown</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts.categorySales}
                  dataKey="sales"
                  nameKey="name"
                  outerRadius={95}
                  label={(e) => e.name}
                >
                  {charts.categorySales.map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(val) => formatINR(val)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-line bg-white p-5">
          <h2 className="mb-4 text-sm font-semibold text-ink">Top Products (Units Sold)</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topProducts.map((p) => ({ name: p.name.slice(0, 18), sold: p.soldCount }))} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#ECEBE4" />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#8A8982' }} />
                <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 11, fill: '#57564F' }} />
                <Tooltip />
                <Bar dataKey="sold" fill="#0F5C4D" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAnalyticsPage;
