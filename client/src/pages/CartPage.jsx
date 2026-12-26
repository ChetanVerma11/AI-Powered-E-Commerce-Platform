import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, ArrowRight, Trash2, Tag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import { CartItem } from '../components/CartItem';
import { formatINR } from '../utils/format';

export const CartPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { cart, updateCartQuantity, removeFromCart, clearCart, applyCoupon, couponCode } = useStore();
  const [couponInput, setCouponInput] = useState(couponCode || '');

  if (!isAuthenticated) {
    return (
      <div className="container-page py-20 text-center">
        <ShoppingBag size={36} className="mx-auto text-ink-subtle" strokeWidth={1.5} />
        <h1 className="mt-4 text-xl font-semibold text-ink">Sign in to view your cart</h1>
        <p className="mt-1 text-sm text-ink-muted">Your cart stays synced across every device.</p>
        <Link to="/login" className="btn-primary mt-5">
          Sign in
        </Link>
      </div>
    );
  }

  if (!cart.items || cart.items.length === 0) {
    return (
      <div className="container-page py-20 text-center">
        <ShoppingBag size={36} className="mx-auto text-ink-subtle" strokeWidth={1.5} />
        <h1 className="mt-4 text-xl font-semibold text-ink">Your cart is empty.</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Explore curated products or ask ShopMind AI to help you find something specific.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/products" className="btn-primary">
            Start Shopping
          </Link>
          <Link to="/ai-assistant" className="btn-secondary">
            Ask AI Assistant
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-8 sm:py-12">
      <div className="mb-6 flex items-end justify-between border-b border-line pb-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Shopping Cart</h1>
          <p className="mt-1 text-sm text-ink-muted">{cart.itemCount} item{cart.itemCount === 1 ? '' : 's'} in your cart</p>
        </div>
        <button
          onClick={clearCart}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-danger"
        >
          <Trash2 size={14} />
          Clear cart
        </button>
      </div>

      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="rounded-2xl border border-line bg-white px-5">
            {cart.items.map((item) => (
              <CartItem
                key={item.product._id}
                item={item}
                onUpdateQty={updateCartQuantity}
                onRemove={removeFromCart}
              />
            ))}
          </div>
        </div>

        <div className="lg:col-span-4">
          <div className="sticky top-24 rounded-2xl border border-line bg-surface/60 p-6">
            <h2 className="text-base font-semibold text-ink">Order Summary</h2>

            {/* Coupon */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                applyCoupon(couponInput);
              }}
              className="mt-4 flex gap-2"
            >
              <div className="relative flex-1">
                <Tag size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-subtle" />
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="Promo code"
                  className="input-field bg-white py-2 pl-8 text-xs uppercase"
                />
              </div>
              <button type="submit" className="btn-secondary py-2 text-xs">
                Apply
              </button>
            </form>
            <p className="mt-1.5 text-[11px] text-ink-subtle">
              Try <span className="font-medium text-ink">SHOPMIND10</span> or <span className="font-medium text-ink">WELCOME500</span>
            </p>

            {/* Totals */}
            <dl className="mt-5 space-y-2.5 border-t border-line pt-4 text-sm">
              <div className="flex justify-between text-ink-muted">
                <dt>Subtotal</dt>
                <dd className="price-num text-ink">{formatINR(cart.subtotal)}</dd>
              </div>
              {cart.productDiscount > 0 && (
                <div className="flex justify-between text-accent">
                  <dt>Product savings</dt>
                  <dd className="price-num">-{formatINR(cart.productDiscount)}</dd>
                </div>
              )}
              {cart.couponDiscount > 0 && (
                <div className="flex justify-between text-accent">
                  <dt>Coupon ({cart.couponCode})</dt>
                  <dd className="price-num">-{formatINR(cart.couponDiscount)}</dd>
                </div>
              )}
              <div className="flex justify-between text-ink-muted">
                <dt>Shipping</dt>
                <dd className="price-num text-ink">
                  {cart.shipping === 0 ? 'Free' : formatINR(cart.shipping)}
                </dd>
              </div>
              <div className="flex justify-between text-ink-muted">
                <dt>Estimated GST (18%)</dt>
                <dd className="price-num text-ink">{formatINR(cart.tax)}</dd>
              </div>
              <div className="flex justify-between border-t border-line pt-3 text-base font-semibold text-ink">
                <dt>Total</dt>
                <dd className="price-num">{formatINR(cart.total)}</dd>
              </div>
            </dl>

            <button
              onClick={() => navigate('/checkout')}
              className="btn-primary mt-6 w-full py-3"
            >
              Proceed to Checkout
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
