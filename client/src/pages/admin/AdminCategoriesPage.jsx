import React, { useEffect, useState } from 'react';
import { Trash2, Plus } from 'lucide-react';
import api from '../../services/api';
import { useStore } from '../../context/StoreContext';
import { LoadingSpinner } from '../../components/LoadingSpinner';

export const AdminCategoriesPage = () => {
  const { showToast } = useStore();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: '', description: '', image: '' });
  const [creating, setCreating] = useState(false);

  const load = () => {
    setLoading(true);
    api
      .get('/admin/categories')
      .then(({ data }) => setCategories(data.categories || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      await api.post('/categories', form);
      showToast('Category added.');
      setForm({ name: '', description: '', image: '' });
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not create category.', 'error');
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete category "${name}"?`)) return;
    try {
      await api.delete(`/categories/${id}`);
      showToast('Category deleted.');
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Cannot delete category.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Category Management</h1>
        <p className="mt-1 text-sm text-ink-muted">Organize catalog departments and browsing filters.</p>
      </div>

      <form onSubmit={handleCreate} className="rounded-xl border border-line bg-white p-5 space-y-3">
        <h2 className="flex items-center gap-1.5 text-sm font-semibold text-ink">
          <Plus size={15} className="text-accent" />
          New Category
        </h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <input required placeholder="Category name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field text-xs" />
          <input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field text-xs" />
          <input placeholder="Cover Image URL" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} className="input-field text-xs" />
        </div>
        <button type="submit" disabled={creating} className="btn-primary py-2 text-xs">
          {creating ? 'Adding...' : 'Add Category'}
        </button>
      </form>

      {loading ? (
        <LoadingSpinner label="Loading categories..." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((cat) => (
            <div key={cat._id} className="rounded-xl border border-line bg-white p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-ink">{cat.name}</h3>
                  <p className="text-[11px] text-ink-subtle">{cat.slug} · {cat.productCount || 0} products</p>
                </div>
                <button
                  onClick={() => handleDelete(cat._id, cat.name)}
                  className="rounded p-1 text-ink-subtle hover:bg-danger-soft hover:text-danger"
                  title="Delete category"
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <p className="mt-2 line-clamp-2 text-xs text-ink-muted">{cat.description || 'No description'}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminCategoriesPage;
