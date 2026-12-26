import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { useStore } from '../../context/StoreContext';
import { LoadingSpinner } from '../../components/LoadingSpinner';

export const AdminInventoryPage = () => {
  const { showToast } = useStore();
  const [products, setProducts] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [stockDrafts, setStockDrafts] = useState({});

  const load = (st = filter) => {
    setLoading(true);
    api
      .get('/admin/products', { params: st !== 'all' ? { stockStatus: st } : {} })
      .then(({ data }) => {
        const list = data.products || [];
        setProducts(list);
        setStockDrafts(Object.fromEntries(list.map((p) => [p._id, p.stock])));
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load(filter);
  }, [filter]);

  const saveStock = async (id) => {
    try {
      await api.put(`/admin/inventory/${id}`, { stock: Number(stockDrafts[id]) });
      showToast('Stock quantity updated.');
      load(filter);
    } catch {
      showToast('Failed to update stock.', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Inventory Management</h1>
          <p className="mt-1 text-sm text-ink-muted">Monitor low-stock alerts and adjust warehouse counts.</p>
        </div>
        <div className="flex gap-2">
          {[
            { id: 'all', label: 'All' },
            { id: 'low', label: 'Low Stock (≤10)' },
            { id: 'out', label: 'Out of Stock' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                filter === tab.id
                  ? 'border-ink bg-ink text-white'
                  : 'border-line bg-white text-ink-muted hover:bg-surface'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading inventory..." />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-line bg-white">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead className="border-b border-line bg-surface/60 text-ink-subtle">
              <tr>
                <th className="px-4 py-3 font-medium">SKU</th>
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Units Sold</th>
                <th className="px-4 py-3 font-medium">Current Stock</th>
                <th className="px-4 py-3 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {products.map((p) => (
                <tr key={p._id} className="hover:bg-surface/40">
                  <td className="px-4 py-3 font-mono text-[11px] text-ink-muted">{p.SKU}</td>
                  <td className="px-4 py-3 font-medium text-ink">{p.name}</td>
                  <td className="px-4 py-3 text-ink-muted">{p.category?.name || '—'}</td>
                  <td className="price-num px-4 py-3 text-ink-muted">{p.soldCount || 0}</td>
                  <td className="px-4 py-3">
                    <input
                      type="number"
                      min="0"
                      value={stockDrafts[p._id] ?? p.stock}
                      onChange={(e) => setStockDrafts({ ...stockDrafts, [p._id]: e.target.value })}
                      className="price-num w-20 rounded-md border border-line px-2 py-1 text-xs"
                    />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => saveStock(p._id)} className="btn-secondary py-1 px-3 text-xs">
                      Update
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

export default AdminInventoryPage;
