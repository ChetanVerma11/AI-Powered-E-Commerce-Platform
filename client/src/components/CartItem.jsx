import React from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { formatINR, getEffectivePrice, FALLBACK_IMG } from '../utils/format';

export const CartItem = ({ item, onUpdateQty, onRemove }) => {
  const product = item.product;
  if (!product) return null;

  const effPrice = getEffectivePrice(product);
  const lineTotal = effPrice * item.quantity;

  return (
    <div className="flex gap-4 border-b border-line py-5 last:border-b-0">
      <Link
        to={`/products/${product.slug}`}
        className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-surface sm:h-28 sm:w-28"
      >
        <img
          src={product.images?.[0] || FALLBACK_IMG}
          alt={product.name}
          onError={(e) => {
            e.currentTarget.src = FALLBACK_IMG;
          }}
          className="h-full w-full object-cover"
        />
      </Link>

      <div className="flex flex-1 flex-col justify-between gap-2">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wider text-ink-subtle">
              {product.brand}
            </p>
            <Link
              to={`/products/${product.slug}`}
              className="mt-0.5 line-clamp-2 text-sm font-medium text-ink hover:text-accent sm:text-base"
            >
              {product.name}
            </Link>
            <p className="mt-1 text-xs text-ink-muted">
              {product.stock > 5 ? 'In stock' : `Only ${product.stock} left`}
            </p>
          </div>
          <div className="text-right">
            <p className="price-num text-sm font-semibold text-ink sm:text-base">
              {formatINR(lineTotal)}
            </p>
            {product.discountPrice && product.discountPrice < product.price && (
              <p className="price-num text-xs text-ink-subtle line-through">
                {formatINR(product.price * item.quantity)}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="inline-flex items-center rounded-lg border border-line bg-white">
            <button
              onClick={() => onUpdateQty(product._id, item.quantity - 1)}
              className="flex h-8 w-8 items-center justify-center text-ink-muted hover:bg-surface hover:text-ink"
              aria-label="Decrease quantity"
            >
              <Minus size={14} />
            </button>
            <span className="price-num w-8 text-center text-sm font-medium text-ink">
              {item.quantity}
            </span>
            <button
              onClick={() => onUpdateQty(product._id, item.quantity + 1)}
              disabled={item.quantity >= product.stock}
              className="flex h-8 w-8 items-center justify-center text-ink-muted hover:bg-surface hover:text-ink disabled:opacity-40"
              aria-label="Increase quantity"
            >
              <Plus size={14} />
            </button>
          </div>

          <button
            onClick={() => onRemove(product._id)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted transition-colors hover:text-danger"
          >
            <Trash2 size={14} />
            Remove
          </button>
        </div>
      </div>
    </div>
  );
};

export default CartItem;
