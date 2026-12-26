import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, CreditCard, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/format';

export const PaymentPage = () => {
  const { cart } = useStore();
  return (
    <div className="container-page flex min-h-[65vh] items-center justify-center py-12">
      <div className="w-full max-w-lg rounded-2xl border border-line bg-white p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent-soft text-accent">
          <CreditCard size={22} />
        </div>
        <h1 className="mt-4 text-2xl font-semibold text-ink">Secure Payment Gateway</h1>
        <p className="mt-2 text-sm text-ink-muted">
          ShopMind AI uses a clean MockPay sandbox designed for drop-in Razorpay or Stripe integration via backend environment variables.
        </p>
        <div className="mt-6 rounded-xl border border-line bg-surface/60 p-4 text-sm">
          <div className="flex justify-between">
            <span className="text-ink-muted">Current Cart Total</span>
            <span className="price-num font-semibold text-ink">{formatINR(cart.total)}</span>
          </div>
        </div>
        <div className="mt-4 flex items-center justify-center gap-1.5 text-xs text-accent">
          <ShieldCheck size={14} />
          <span>256-bit encrypted checkout workflow</span>
        </div>
        <Link to="/checkout" className="btn-primary mt-6 w-full">
          Continue to Checkout Step
          <ArrowRight size={15} />
        </Link>
      </div>
    </div>
  );
};

export default PaymentPage;
