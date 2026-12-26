import React, { useState } from 'react';
import { Mail, MapPin, Clock, CheckCircle2 } from 'lucide-react';
import api from '../services/api';
import { useStore } from '../context/StoreContext';

export const ContactPage = () => {
  const { showToast } = useStore();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/public/contact', form);
      showToast(data.message);
      setSent(true);
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not send message.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-page py-12 sm:py-16">
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-accent">Contact Us</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink">
            Questions about an order or product?
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted">
            Reach out to our support team anytime. Messages are stored directly in our backend system and reviewed within 24 hours.
          </p>

          <div className="mt-8 space-y-4">
            {[
              { icon: Mail, label: 'Email', value: 'support@shopmind.ai' },
              { icon: MapPin, label: 'Office', value: '100 Feet Road, Indiranagar, Bengaluru 560038' },
              { icon: Clock, label: 'Support Hours', value: 'Mon – Sat, 9:00 AM to 7:00 PM IST' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-accent">
                    <Icon size={16} />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-ink-subtle">{item.label}</p>
                    <p className="text-sm font-medium text-ink">{item.value}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-line bg-white p-6 sm:p-8">
            {sent ? (
              <div className="py-10 text-center">
                <CheckCircle2 size={36} className="mx-auto text-accent" />
                <h2 className="mt-3 text-lg font-semibold text-ink">Message received</h2>
                <p className="mt-1 text-sm text-ink-muted">We'll reply to your email shortly.</p>
                <button onClick={() => setSent(false)} className="btn-secondary mt-5">
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-ink">Your name</label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-ink">Email</label>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="input-field"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-ink">Subject</label>
                  <input
                    type="text"
                    required
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-ink">Message</label>
                  <textarea
                    rows={5}
                    required
                    minLength={10}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="input-field"
                  />
                </div>
                <button type="submit" disabled={loading} className="btn-primary">
                  {loading ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;
