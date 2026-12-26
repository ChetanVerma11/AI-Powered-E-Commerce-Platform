import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import api from '../../services/api';
import { useStore } from '../../context/StoreContext';
import { formatINR, FALLBACK_IMG } from '../../utils/format';
import { LoadingSpinner } from '../../components/LoadingSpinner';

export const AdminProductsPage = () => {
  const { showToast } = useStore();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const load = async (q = '') => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/products', { params: q ? { search: q } : {} });
      setProducts(data.products || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}" permanently?`)) return;
    try {
      await api.delete(`/products/${id}`);
      showToast('Product deleted.');
      load(search);
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed.', 'error');
    }
  };

  const toggleFeatured = async (p) => {
    try {
      await api.put(`/admin/inventory/${p._id}`, { featured: !p.featured });
      showToast(p.featured ? 'Removed from featured.' : 'Marked as featured.');
      load(search);
    } catch {
      showToast('Could not update flag.', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Product Management</h1>
          <p className="mt-0.5 text-sm text-ink-muted">{products.length} total products</p>
        </div>
        <Link to="/admin/products/new" className="btn-primary py-2 text-xs">
          <Plus size={15} />
          Add Product
        </Link>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          load(search);
        }}
        className="flex max-w-md gap-2"
      >
        <div className="relative flex-1">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-subtle" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, brand, SKU..."
            className="input-field bg-white py-2 pl-9 text-xs"
          />
        </div>
        <button type="submit" className="btn-secondary py-2 text-xs">Search</button>
      </form>

      {loading ? (
        <LoadingSpinner label="Loading products..." />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-line bg-white">
          <table className="w-full min-w-[760px] text-left text-xs">
            <thead className="border-b border-line bg-surface/60 text-ink-subtle">
              <tr>
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Price</th>
                <th className="px-4 py-3 font-medium">Stock</th>
                <th className="px-4 py-3 font-medium">Featured</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {products.map((p) => (
                <tr key={p._id} className="hover:bg-surface/40">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={p.images?.[0] || FALLBACK_IMG}
                        alt={p.name}
                        onError={(e) => {
                          e.currentTarget.src = FALLBACK_IMG;
                        }}
                        className="h-10 w-10 rounded-md bg-surface object-cover"
                      />
                      <div className="min-w-0">
                        <p className="max-w-[240px] truncate font-medium text-ink">{p.name}</p>
                        <p className="text-[11px] text-ink-subtle">{p.brand} · {p.SKU}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-ink-muted">{p.category?.name || '—'}</td>
                  <td className="price-num px-4 py-3">
                    <span className="font-semibold text-ink">{formatINR(p.discountPrice || p.price)}</span>
                    {p.discountPrice && (
                      <span className="ml-1.5 text-ink-subtle line-through">{formatINR(p.price)}</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-0.5 font-medium ${p.stock === 0 ? 'bg-danger-soft text-danger' : p.stock <= 10 ? 'bg-warn-soft text-warn' : 'bg-accent-soft text-accent'}`}>
                      {p.stock}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => toggleFeatured(p)}
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                        p.featured ? 'border-accent-border bg-accent-soft text-accent' : 'border-line text-ink-subtle'
                      }`}
                    >
                      {p.featured ? 'Featured' : 'Standard'}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <Link
                        to={`/admin/products/${p._id}/edit`}
                        className="rounded-lg border border-line p-1.5 text-ink-muted hover:bg-surface hover:text-ink"
                        title="Edit"
                      >
                        <Pencil size={14} />
                      </Link>
                      <button
                        onClick={() => handleDelete(p._id, p.name)}
                        className="rounded-lg border border-line p-1.5 text-ink-muted hover:bg-danger-soft hover:text-danger"
                        title="Delete"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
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

export default AdminProductsPage;
