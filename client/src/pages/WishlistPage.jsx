import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import { formatINR, getEffectivePrice, FALLBACK_IMG } from '../utils/format';

export const WishlistPage = () => {
  const { isAuthenticated } = useAuth();
  const { wishlist, toggleWishlist, moveWishlistToCart } = useStore();

  if (!isAuthenticated) {
    return (
      <div className="container-page py-20 text-center">
        <Heart size={36} className="mx-auto text-ink-subtle" strokeWidth={1.5} />
        <h1 className="mt-4 text-xl font-semibold text-ink">Sign in to view your wishlist</h1>
        <Link to="/login" className="btn-primary mt-5">
          Sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="container-page py-8 sm:py-12">
      <div className="mb-6 border-b border-line pb-4">
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Wishlist</h1>
        <p className="mt-1 text-sm text-ink-muted">{wishlist.length} saved item{wishlist.length === 1 ? '' : 's'}</p>
      </div>

      {wishlist.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-surface/50 px-6 py-16 text-center">
          <Heart size={32} className="mx-auto text-ink-subtle" strokeWidth={1.5} />
          <h2 className="mt-4 text-base font-semibold text-ink">No saved items yet</h2>
          <p className="mt-1 text-sm text-ink-muted">Tap the heart icon on any product to bookmark it here.</p>
          <Link to="/products" className="btn-primary mt-5">
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {wishlist.map((p) => (
            <div key={p._id} className="flex flex-col overflow-hidden rounded-xl border border-line bg-white">
              <Link to={`/products/${p.slug}`} className="aspect-square overflow-hidden bg-surface">
                <img
                  src={p.images?.[0] || FALLBACK_IMG}
                  alt={p.name}
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_IMG;
                  }}
                  className="h-full w-full object-cover"
                />
              </Link>
              <div className="flex flex-1 flex-col p-4">
                <span className="text-[11px] font-medium uppercase tracking-wider text-ink-subtle">{p.brand}</span>
                <Link to={`/products/${p.slug}`} className="mt-0.5 line-clamp-2 text-sm font-medium text-ink hover:text-accent">
                  {p.name}
                </Link>
                <p className="price-num mt-2 text-base font-semibold text-ink">
                  {formatINR(getEffectivePrice(p))}
                </p>
                <div className="mt-auto flex gap-2 pt-4">
                  <button
                    onClick={() => moveWishlistToCart(p._id)}
                    className="btn-primary flex-1 py-2 text-xs"
                  >
                    <ShoppingBag size={13} />
                    Move to Cart
                  </button>
                  <button
                    onClick={() => toggleWishlist(p._id)}
                    className="btn-secondary px-2.5 py-2 text-ink-muted hover:text-danger"
                    aria-label="Remove from wishlist"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default WishlistPage;
