import React from 'react';
import { Link } from 'react-router-dom';

export const Footer = () => {
  return (
    <footer className="border-t border-line bg-surface/60">
      <div className="container-page py-12 sm:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Link to="/" className="inline-flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-ink text-xs font-bold text-white">
                S
              </span>
              <span className="text-base font-semibold tracking-tight text-ink">
                ShopMind<span className="ml-1 font-normal text-accent">AI</span>
              </span>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-ink-muted">
              A modern shopping platform built with real catalog search, practical AI assistance, and transparent product insights.
            </p>
          </div>

          <div>
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink">
              Shop
            </h4>
            <ul className="space-y-2.5 text-sm text-ink-muted">
              <li><Link to="/products" className="hover:text-ink">All Products</Link></li>
              <li><Link to="/categories" className="hover:text-ink">Categories</Link></li>
              <li><Link to="/recommendations" className="hover:text-ink">Recommended For You</Link></li>
              <li><Link to="/compare" className="hover:text-ink">Compare Products</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink">
              Account
            </h4>
            <ul className="space-y-2.5 text-sm text-ink-muted">
              <li><Link to="/dashboard" className="hover:text-ink">User Dashboard</Link></li>
              <li><Link to="/orders" className="hover:text-ink">Order History</Link></li>
              <li><Link to="/wishlist" className="hover:text-ink">Wishlist</Link></li>
              <li><Link to="/cart" className="hover:text-ink">Shopping Cart</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink">
              Company
            </h4>
            <ul className="space-y-2.5 text-sm text-ink-muted">
              <li><Link to="/ai-assistant" className="hover:text-ink">AI Shopping Assistant</Link></li>
              <li><Link to="/about" className="hover:text-ink">About ShopMind AI</Link></li>
              <li><Link to="/contact" className="hover:text-ink">Contact Support</Link></li>
              <li><Link to="/admin" className="hover:text-ink">Admin Portal</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-line pt-6 text-xs text-ink-subtle sm:flex-row">
          <p>© {new Date().getFullYear()} ShopMind AI. All rights reserved.</p>
          <p>Free shipping on orders above ₹999 · 7-day easy returns · MockPay sandbox enabled</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
