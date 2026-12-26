import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import api from '../../services/api';
import { useStore } from '../../context/StoreContext';
import { LoadingSpinner } from '../../components/LoadingSpinner';

export const AdminProductFormPage = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useStore();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: '',
    brand: '',
    SKU: '',
    category: '',
    price: '',
    discountPrice: '',
    stock: '20',
    shortDescription: '',
    description: '',
    tags: '',
    colors: '',
    images: '',
    featured: false,
    bestseller: false,
    isNewArrival: true,
  });

  useEffect(() => {
    api.get('/categories').then(({ data }) => {
      const cats = data.categories || [];
      setCategories(cats);
      if (!isEdit && cats[0]) {
        setForm((prev) => ({ ...prev, category: prev.category || cats[0]._id }));
      }
    });

    if (isEdit) {
      api
        .get(`/products/${id}`)
        .then(({ data }) => {
          const p = data.product;
          setForm({
            name: p.name || '',
            brand: p.brand || '',
            SKU: p.SKU || '',
            category: p.category?._id || p.category || '',
            price: String(p.price ?? ''),
            discountPrice: p.discountPrice ? String(p.discountPrice) : '',
            stock: String(p.stock ?? 0),
            shortDescription: p.shortDescription || '',
            description: p.description || '',
            tags: (p.tags || []).join(', '),
            colors: (p.colors || []).join(', '),
            images: (p.images || []).join('\n'),
            featured: Boolean(p.featured),
            bestseller: Boolean(p.bestseller),
            isNewArrival: Boolean(p.isNewArrival),
          });
        })
        .catch(() => showToast('Product not found.', 'error'))
        .finally(() => setLoading(false));
    }
  }, [id, isEdit]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        discountPrice: form.discountPrice ? Number(form.discountPrice) : null,
        stock: Number(form.stock),
      };
      if (isEdit) {
        await api.put(`/products/${id}`, payload);
        showToast('Product updated.');
      } else {
        await api.post('/products', payload);
        showToast('Product created.');
      }
      navigate('/admin/products');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save product.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading product..." />;

  return (
    <div className="max-w-3xl space-y-5">
      <Link to="/admin/products" className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink">
        <ArrowLeft size={14} />
        Back to Products
      </Link>

      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">
          {isEdit ? 'Edit Product' : 'Add New Product'}
        </h1>
        <p className="mt-1 text-sm text-ink-muted">Fields marked are immediately indexed for AI search and recommendations.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-line bg-white p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-medium text-ink">Product Name *</label>
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink">Brand *</label>
            <input required value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink">SKU *</label>
            <input required value={form.SKU} onChange={(e) => setForm({ ...form, SKU: e.target.value.toUpperCase() })} placeholder="SM-ELEC-01" className="input-field" />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink">Category *</label>
            <select required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="input-field">
              {categories.map((c) => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink">Stock *</label>
            <input required type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink">MRP Price (₹) *</label>
            <input required type="number" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink">Discount Price (₹)</label>
            <input type="number" min="0" value={form.discountPrice} onChange={(e) => setForm({ ...form, discountPrice: e.target.value })} className="input-field" />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-medium text-ink">Short Description</label>
            <input value={form.shortDescription} onChange={(e) => setForm({ ...form, shortDescription: e.target.value })} className="input-field" />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-medium text-ink">Full Description *</label>
            <textarea required rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink">Tags (comma separated)</label>
            <input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="wireless, gaming, black, budget" className="input-field" />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink">Colors (comma separated)</label>
            <input value={form.colors} onChange={(e) => setForm({ ...form, colors: e.target.value })} placeholder="Black, White" className="input-field" />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-medium text-ink">Image URLs (one per line)</label>
            <textarea rows={2} value={form.images} onChange={(e) => setForm({ ...form, images: e.target.value })} placeholder="https://images.unsplash.com/..." className="input-field" />
          </div>
        </div>

        <div className="flex flex-wrap gap-6 border-t border-line pt-4 text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} className="accent-accent" />
            Featured
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={form.bestseller} onChange={(e) => setForm({ ...form, bestseller: e.target.checked })} className="accent-accent" />
            Best Seller
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={form.isNewArrival} onChange={(e) => setForm({ ...form, isNewArrival: e.target.checked })} className="accent-accent" />
            New Arrival
          </label>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Product'}
          </button>
          <Link to="/admin/products" className="btn-secondary">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
};

export default AdminProductFormPage;
