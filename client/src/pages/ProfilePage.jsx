import React, { useState } from 'react';
import { Trash2, Plus } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';

export const ProfilePage = () => {
  const { user, updateUser, refreshUser } = useAuth();
  const { showToast } = useStore();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [saving, setSaving] = useState(false);

  const [newAddr, setNewAddr] = useState({
    label: 'Home',
    fullName: user?.name || '',
    phone: user?.phone || '',
    street: '',
    city: '',
    state: '',
    pincode: '',
  });
  const [addingAddr, setAddingAddr] = useState(false);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/users/profile', { name, phone });
      updateUser(data.user);
      showToast('Profile updated.');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not update profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    setAddingAddr(true);
    try {
      await api.post('/users/addresses', newAddr);
      await refreshUser();
      setNewAddr({ label: 'Home', fullName: user?.name || '', phone: user?.phone || '', street: '', city: '', state: '', pincode: '' });
      showToast('Address added.');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not save address.', 'error');
    } finally {
      setAddingAddr(false);
    }
  };

  const handleDeleteAddress = async (id) => {
    try {
      await api.delete(`/users/addresses/${id}`);
      await refreshUser();
      showToast('Address removed.');
    } catch {
      showToast('Could not remove address.', 'error');
    }
  };

  return (
    <div className="container-page max-w-4xl py-8 sm:py-12">
      <div className="mb-8 border-b border-line pb-4">
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Profile & Addresses</h1>
        <p className="mt-1 text-sm text-ink-muted">Keep your account details and saved shipping addresses up to date.</p>
      </div>

      {/* Personal Info */}
      <form onSubmit={handleSaveProfile} className="rounded-2xl border border-line bg-white p-6 space-y-4">
        <h2 className="text-base font-semibold text-ink">Personal Information</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink">Full Name</label>
            <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink">Email Address</label>
            <input type="email" disabled value={user?.email || ''} className="input-field bg-surface text-ink-muted" />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink">Phone Number</label>
            <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="input-field" />
          </div>
        </div>
        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>

      {/* Saved Addresses */}
      <div className="mt-8 rounded-2xl border border-line bg-white p-6">
        <h2 className="text-base font-semibold text-ink">Saved Addresses</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {(user?.addresses || []).map((a) => (
            <div key={a._id} className="flex items-start justify-between rounded-xl border border-line bg-surface/50 p-4 text-sm">
              <div>
                <p className="font-semibold text-ink">
                  {a.label} {a.isDefault && <span className="ml-1 text-[11px] font-medium text-accent">· Default</span>}
                </p>
                <p className="mt-1 text-xs text-ink">{a.fullName} · {a.phone}</p>
                <p className="mt-0.5 text-xs text-ink-muted">{a.street}, {a.city}, {a.state} — {a.pincode}</p>
              </div>
              <button
                onClick={() => handleDeleteAddress(a._id)}
                className="text-ink-subtle hover:text-danger"
                aria-label="Delete address"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddAddress} className="mt-6 border-t border-line pt-5 space-y-3">
          <h3 className="flex items-center gap-1.5 text-sm font-semibold text-ink">
            <Plus size={15} className="text-accent" />
            Add New Address
          </h3>
          <div className="grid gap-3 sm:grid-cols-3">
            <input placeholder="Label (Home / Office)" value={newAddr.label} onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })} className="input-field" />
            <input required placeholder="Full Name" value={newAddr.fullName} onChange={(e) => setNewAddr({ ...newAddr, fullName: e.target.value })} className="input-field" />
            <input required placeholder="Phone" value={newAddr.phone} onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })} className="input-field" />
            <input required placeholder="Street Address" value={newAddr.street} onChange={(e) => setNewAddr({ ...newAddr, street: e.target.value })} className="input-field sm:col-span-3" />
            <input required placeholder="City" value={newAddr.city} onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })} className="input-field" />
            <input required placeholder="State" value={newAddr.state} onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })} className="input-field" />
            <input required placeholder="PIN Code" value={newAddr.pincode} onChange={(e) => setNewAddr({ ...newAddr, pincode: e.target.value })} className="input-field" />
          </div>
          <button type="submit" disabled={addingAddr} className="btn-secondary">
            {addingAddr ? 'Saving...' : 'Save Address'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ProfilePage;
