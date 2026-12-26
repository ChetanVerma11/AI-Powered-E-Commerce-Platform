import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Check, CreditCard, MapPin, ClipboardList, ShieldCheck, ArrowRight, ArrowLeft } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { formatINR, getEffectivePrice, FALLBACK_IMG } from '../utils/format';

const STEPS = [
  { id: 1, label: 'Address', icon: MapPin },
  { id: 2, label: 'Order Summary', icon: ClipboardList },
  { id: 3, label: 'Payment', icon: CreditCard },
  { id: 4, label: 'Confirmation', icon: Check },
];

export const CheckoutPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { cart, couponCode, fetchCart, showToast } = useStore();

  const [step, setStep] = useState(1);
  const [address, setAddress] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    address: '',
    city: '',
    state: '',
    pincode: '',
  });
  const [paymentMethod, setPaymentMethod] = useState('Card');
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    const def = user?.addresses?.find((a) => a.isDefault) || user?.addresses?.[0];
    if (def) {
      setAddress({
        fullName: def.fullName || user?.name || '',
        phone: def.phone || user?.phone || '',
        address: def.street || '',
        city: def.city || '',
        state: def.state || '',
        pincode: def.pincode || '',
      });
    }
  }, [user]);

  if (!cart.items || cart.items.length === 0) {
    return (
      <div className="container-page py-20 text-center">
        <h1 className="text-xl font-semibold text-ink">Nothing to check out yet</h1>
        <p className="mt-1 text-sm text-ink-muted">Add items to your cart first.</p>
        <Link to="/products" className="btn-primary mt-5">
          Shop Products
        </Link>
      </div>
    );
  }

  const handlePlaceOrder = async () => {
    setPlacing(true);
    try {
      const { data } = await api.post('/orders', {
        shippingAddress: address,
        paymentMethod,
        couponCode,
      });
      await fetchCart('');
      showToast('Order placed successfully!');
      navigate(`/order-success/${data.order._id}`, { replace: true });
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to place order.', 'error');
    } finally {
      setPlacing(false);
    }
  };

  const canProceedAddress =
    address.fullName.trim() &&
    address.phone.trim().length >= 8 &&
    address.address.trim() &&
    address.city.trim() &&
    address.state.trim() &&
    address.pincode.trim().length >= 5;

  return (
    <div className="container-page py-8 sm:py-12">
      {/* Progress Steps */}
      <div className="mb-8 flex items-center justify-between overflow-x-auto pb-2">
        {STEPS.map((s, idx) => {
          const Icon = s.icon;
          const active = step === s.id;
          const done = step > s.id;
          return (
            <div key={s.id} className="flex flex-1 items-center">
              <button
                type="button"
                onClick={() => s.id < step && setStep(s.id)}
                className="flex items-center gap-2 shrink-0"
              >
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-full border text-xs font-semibold ${
                    done
                      ? 'border-accent bg-accent text-white'
                      : active
                      ? 'border-ink bg-ink text-white'
                      : 'border-line bg-white text-ink-subtle'
                  }`}
                >
                  {done ? <Check size={14} /> : <Icon size={14} />}
                </span>
                <span
                  className={`text-xs font-medium sm:text-sm ${
                    active || done ? 'text-ink' : 'text-ink-subtle'
                  }`}
                >
                  {s.label}
                </span>
              </button>
              {idx < STEPS.length - 1 && (
                <div className={`mx-3 h-px flex-1 ${step > s.id ? 'bg-accent' : 'bg-line'}`} />
              )}
            </div>
          );
        })}
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {/* Step 1: Address */}
          {step === 1 && (
            <div className="rounded-2xl border border-line bg-white p-6 sm:p-8">
              <h2 className="text-lg font-semibold text-ink">Shipping Address</h2>
              <p className="mt-1 text-sm text-ink-muted">Where should we deliver your order?</p>

              {user?.addresses?.length > 0 && (
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {user.addresses.map((a) => (
                    <button
                      key={a._id}
                      type="button"
                      onClick={() =>
                        setAddress({
                          fullName: a.fullName,
                          phone: a.phone,
                          address: a.street,
                          city: a.city,
                          state: a.state,
                          pincode: a.pincode,
                        })
                      }
                      className="rounded-xl border border-line bg-surface/50 p-3.5 text-left text-xs hover:border-ink"
                    >
                      <p className="font-semibold text-ink">{a.label || 'Saved'} · {a.fullName}</p>
                      <p className="mt-1 text-ink-muted">{a.street}, {a.city}, {a.state} - {a.pincode}</p>
                    </button>
                  ))}
                </div>
              )}

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-ink">Full Name</label>
                  <input
                    type="text"
                    required
                    value={address.fullName}
                    onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-ink">Phone Number</label>
                  <input
                    type="tel"
                    required
                    value={address.phone}
                    onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-medium text-ink">Street Address / Apartment</label>
                  <input
                    type="text"
                    required
                    value={address.address}
                    onChange={(e) => setAddress({ ...address, address: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-ink">City</label>
                  <input
                    type="text"
                    required
                    value={address.city}
                    onChange={(e) => setAddress({ ...address, city: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-ink">State</label>
                  <input
                    type="text"
                    required
                    value={address.state}
                    onChange={(e) => setAddress({ ...address, state: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-ink">PIN Code</label>
                  <input
                    type="text"
                    required
                    value={address.pincode}
                    onChange={(e) => setAddress({ ...address, pincode: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => setStep(2)}
                  disabled={!canProceedAddress}
                  className="btn-primary"
                >
                  Continue to Summary
                  <ArrowRight size={15} />
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Order Summary */}
          {step === 2 && (
            <div className="rounded-2xl border border-line bg-white p-6 sm:p-8">
              <h2 className="text-lg font-semibold text-ink">Review Your Order</h2>
              <div className="mt-4 rounded-xl border border-line bg-surface/50 p-4 text-sm">
                <p className="font-semibold text-ink">{address.fullName} · {address.phone}</p>
                <p className="mt-1 text-ink-muted">
                  {address.address}, {address.city}, {address.state} — {address.pincode}
                </p>
              </div>

              <div className="mt-5 divide-y divide-line">
                {cart.items.map((item) => (
                  <div key={item.product._id} className="flex items-center gap-4 py-3.5">
                    <img
                      src={item.product.images?.[0] || FALLBACK_IMG}
                      alt={item.product.name}
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_IMG;
                      }}
                      className="h-16 w-16 rounded-lg bg-surface object-cover"
                    />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-ink">{item.product.name}</p>
                      <p className="text-xs text-ink-muted">Qty: {item.quantity}</p>
                    </div>
                    <span className="price-num text-sm font-semibold text-ink">
                      {formatINR(getEffectivePrice(item.product) * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex items-center justify-between">
                <button onClick={() => setStep(1)} className="btn-secondary">
                  <ArrowLeft size={15} />
                  Back
                </button>
                <button onClick={() => setStep(3)} className="btn-primary">
                  Continue to Payment
                  <ArrowRight size={15} />
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Payment */}
          {step === 3 && (
            <div className="rounded-2xl border border-line bg-white p-6 sm:p-8">
              <h2 className="text-lg font-semibold text-ink">Payment Method</h2>
              <p className="mt-1 text-sm text-ink-muted">
                Sandbox MockPay flow active — ready to swap in Razorpay or Stripe credentials via environment config.
              </p>

              <div className="mt-5 space-y-3">
                {[
                  { id: 'Card', title: 'Credit / Debit Card', desc: 'Visa, Mastercard, RuPay (MockPay sandbox)' },
                  { id: 'UPI', title: 'UPI Instant Pay', desc: 'GPay, PhonePe, Paytm (MockPay sandbox)' },
                  { id: 'NetBanking', title: 'NetBanking', desc: 'All major Indian banks (MockPay sandbox)' },
                  { id: 'COD', title: 'Cash on Delivery', desc: 'Pay when your package arrives at your doorstep' },
                ].map((m) => (
                  <label
                    key={m.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                      paymentMethod === m.id
                        ? 'border-accent bg-accent-soft/50'
                        : 'border-line hover:border-line-strong'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === m.id}
                      onChange={() => setPaymentMethod(m.id)}
                      className="mt-1 accent-accent"
                    />
                    <div>
                      <p className="text-sm font-semibold text-ink">{m.title}</p>
                      <p className="text-xs text-ink-muted">{m.desc}</p>
                    </div>
                  </label>
                ))}
              </div>

              <div className="mt-4 flex items-center gap-2 rounded-lg bg-surface p-3 text-xs text-ink-muted">
                <ShieldCheck size={15} className="shrink-0 text-accent" />
                <span>No real card is charged in sandbox mode. Orders persist directly in MongoDB.</span>
              </div>

              <div className="mt-6 flex items-center justify-between">
                <button onClick={() => setStep(2)} className="btn-secondary">
                  <ArrowLeft size={15} />
                  Back
                </button>
                <button onClick={handlePlaceOrder} disabled={placing} className="btn-accent px-6">
                  {placing ? 'Confirming Order...' : `Pay & Place Order · ${formatINR(cart.total)}`}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Price Breakdown */}
        <div className="lg:col-span-4">
          <div className="sticky top-24 rounded-2xl border border-line bg-surface/60 p-6">
            <h3 className="text-base font-semibold text-ink">Price Details</h3>
            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between text-ink-muted">
                <dt>Subtotal ({cart.itemCount} items)</dt>
                <dd className="price-num text-ink">{formatINR(cart.subtotal)}</dd>
              </div>
              {cart.couponDiscount > 0 && (
                <div className="flex justify-between text-accent">
                  <dt>Coupon ({cart.couponCode})</dt>
                  <dd className="price-num">-{formatINR(cart.couponDiscount)}</dd>
                </div>
              )}
              <div className="flex justify-between text-ink-muted">
                <dt>Shipping</dt>
                <dd className="price-num text-ink">{cart.shipping === 0 ? 'Free' : formatINR(cart.shipping)}</dd>
              </div>
              <div className="flex justify-between text-ink-muted">
                <dt>GST (18%)</dt>
                <dd className="price-num text-ink">{formatINR(cart.tax)}</dd>
              </div>
              <div className="flex justify-between border-t border-line pt-3 text-base font-semibold text-ink">
                <dt>Total Payable</dt>
                <dd className="price-num">{formatINR(cart.total)}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
