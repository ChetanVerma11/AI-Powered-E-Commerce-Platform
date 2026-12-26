import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingBag, Eye, Scale, Check } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR, getEffectivePrice, getDiscountPercent, FALLBACK_IMG } from '../utils/format';
import { RatingStars } from './RatingStars';
import { Modal } from './Modal';

export const ProductCard = ({ product, reasonBadge = null }) => {
  const navigate = useNavigate();
  const { addToCart, isInWishlist, toggleWishlist, compareIds, toggleCompare } = useStore();
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const [adding, setAdding] = useState(false);

  if (!product) return null;

  const effectivePrice = getEffectivePrice(product);
  const discountPct = getDiscountPercent(product);
  const saved = isInWishlist(product._id);
  const comparing = compareIds.includes(product._id);
  const outOfStock = product.stock <= 0;

  const handleAdd = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) return;
    setAdding(true);
    const res = await addToCart(product._id, 1);
    setAdding(false);
    if (res?.needsAuth) navigate('/login');
  };

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const res = await toggleWishlist(product._id);
    if (res?.needsAuth) navigate('/login');
  };

  const handleCompare = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleCompare(product._id);
  };

  return (
    <>
      <article className="group relative flex flex-col overflow-hidden rounded-xl border border-line bg-white transition-all duration-200 hover:border-line-strong hover:shadow-soft">
        <Link to={`/products/${product.slug}`} className="relative block aspect-square overflow-hidden bg-surface">
          <img
            src={product.images?.[0] || FALLBACK_IMG}
            alt={product.name}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.src = FALLBACK_IMG;
            }}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />

          <div className="absolute left-3 top-3 flex flex-col gap-1.5">
            {discountPct > 0 && (
              <span className="inline-flex items-center rounded-md bg-white/95 px-2 py-0.5 text-[11px] font-semibold text-accent border border-line">
                {discountPct}% off
              </span>
            )}
            {outOfStock && (
              <span className="inline-flex items-center rounded-md bg-ink/85 px-2 py-0.5 text-[11px] font-medium text-white">
                Out of stock
              </span>
            )}
          </div>

          <div className="absolute right-3 top-3 flex flex-col gap-1.5">
            <button
              onClick={handleWishlist}
              className={`flex h-8 w-8 items-center justify-center rounded-full border bg-white/95 transition-colors ${
                saved ? 'border-danger/30 text-danger' : 'border-line text-ink-muted hover:text-ink'
              }`}
              aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
              title={saved ? 'Saved in wishlist' : 'Save to wishlist'}
            >
              <Heart size={15} className={saved ? 'fill-current' : ''} />
            </button>
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setQuickViewOpen(true);
              }}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-line bg-white/95 text-ink-muted opacity-0 transition-all group-hover:opacity-100 hover:text-ink max-sm:opacity-100"
              aria-label="Quick view"
              title="Quick view"
            >
              <Eye size={15} />
            </button>
          </div>
        </Link>

        <div className="flex flex-1 flex-col p-3.5 sm:p-4">
          <div className="mb-1 flex items-center justify-between gap-2">
            <span className="truncate text-[11px] font-medium uppercase tracking-wider text-ink-subtle">
              {product.brand}
            </span>
            <button
              type="button"
              onClick={handleCompare}
              className={`inline-flex shrink-0 items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium transition-colors ${
                comparing ? 'bg-accent-soft text-accent' : 'text-ink-subtle hover:bg-surface hover:text-ink'
              }`}
              title="Compare product"
            >
              {comparing ? <Check size={11} /> : <Scale size={11} />}
              Compare
            </button>
          </div>

          <Link
            to={`/products/${product.slug}`}
            className="line-clamp-2 text-sm font-medium leading-snug text-ink transition-colors hover:text-accent"
          >
            {product.name}
          </Link>

          <div className="mt-1.5">
            <RatingStars rating={product.rating} reviewCount={product.reviewCount} size={12} />
          </div>

          {reasonBadge && (
            <p className="mt-2 line-clamp-1 rounded-md bg-accent-soft px-2 py-1 text-[11px] font-medium text-accent">
              {reasonBadge}
            </p>
          )}

          <div className="mt-auto flex items-center justify-between gap-2 pt-3">
            <div className="flex flex-col">
              <span className="price-num text-base font-semibold text-ink">
                {formatINR(effectivePrice)}
              </span>
              {discountPct > 0 && (
                <span className="price-num text-xs text-ink-subtle line-through">
                  {formatINR(product.price)}
                </span>
              )}
            </div>

            <button
              onClick={handleAdd}
              disabled={outOfStock || adding}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-ink bg-ink px-3 text-xs font-medium text-white transition-colors hover:bg-[#2a2a27] disabled:border-line disabled:bg-surface disabled:text-ink-subtle"
            >
              <ShoppingBag size={13} />
              <span>{adding ? 'Adding' : outOfStock ? 'Sold out' : 'Add'}</span>
            </button>
          </div>
        </div>
      </article>

      <Modal open={quickViewOpen} onClose={() => setQuickViewOpen(false)} title="Quick View">
        <div className="grid gap-6 sm:grid-cols-2">
          <div className="aspect-square overflow-hidden rounded-xl bg-surface">
            <img
              src={product.images?.[0] || FALLBACK_IMG}
              alt={product.name}
              onError={(e) => {
                e.currentTarget.src = FALLBACK_IMG;
              }}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="flex flex-col">
            <p className="text-xs font-medium uppercase tracking-wider text-ink-subtle">
              {product.brand}
            </p>
            <h4 className="mt-1 text-lg font-semibold leading-snug text-ink">{product.name}</h4>
            <div className="mt-2">
              <RatingStars rating={product.rating} reviewCount={product.reviewCount} />
            </div>
            <div className="mt-3 flex items-baseline gap-2.5">
              <span className="price-num text-2xl font-semibold text-ink">
                {formatINR(effectivePrice)}
              </span>
              {discountPct > 0 && (
                <>
                  <span className="price-num text-sm text-ink-subtle line-through">
                    {formatINR(product.price)}
                  </span>
                  <span className="text-xs font-semibold text-accent">{discountPct}% off</span>
                </>
              )}
            </div>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              {product.shortDescription || product.description}
            </p>
            <p className="mt-3 text-xs text-ink-muted">
              Availability:{' '}
              <span className={outOfStock ? 'font-medium text-danger' : 'font-medium text-accent'}>
                {outOfStock ? 'Out of stock' : `${product.stock} in stock`}
              </span>
            </p>
            <div className="mt-auto flex flex-col gap-2 pt-5">
              <button onClick={handleAdd} disabled={outOfStock || adding} className="btn-primary w-full">
                <ShoppingBag size={16} />
                {outOfStock ? 'Out of Stock' : adding ? 'Adding...' : 'Add to Cart'}
              </button>
              <Link
                to={`/products/${product.slug}`}
                onClick={() => setQuickViewOpen(false)}
                className="btn-secondary w-full"
              >
                View Full Details & AI Summary
              </Link>
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default ProductCard;
