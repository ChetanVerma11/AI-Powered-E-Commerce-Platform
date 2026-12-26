import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Scale, Sparkles, X, ShoppingBag, Plus } from 'lucide-react';
import api from '../services/api';
import { useStore } from '../context/StoreContext';
import { formatINR, getEffectivePrice, FALLBACK_IMG } from '../utils/format';
import { RatingStars } from '../components/RatingStars';
import { LoadingSpinner } from '../components/LoadingSpinner';

export const ComparePage = () => {
  const navigate = useNavigate();
  const { compareIds, toggleCompare, clearCompare, addToCart } = useStore();
  const [comparison, setComparison] = useState(null);
  const [catalog, setCatalog] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedToAdd, setSelectedToAdd] = useState('');

  useEffect(() => {
    api.get('/products', { params: { limit: 48 } }).then(({ data }) => setCatalog(data.products || [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (compareIds.length < 2) {
      setComparison(null);
      return;
    }
    setLoading(true);
    api
      .post('/ai/compare', { productIds: compareIds })
      .then(({ data }) => setComparison(data))
      .catch(() => setComparison(null))
      .finally(() => setLoading(false));
  }, [compareIds]);

  const handleAddProduct = () => {
    if (selectedToAdd && !compareIds.includes(selectedToAdd)) {
      toggleCompare(selectedToAdd);
      setSelectedToAdd('');
    }
  };

  return (
    <div className="container-page py-8 sm:py-12">
      <div className="mb-8 flex flex-col gap-4 border-b border-line pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent">
            <Scale size={14} />
            Smart Product Comparison
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            Compare side-by-side
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Select 2 to 4 products to compare specs, prices, ratings, and an AI buying recommendation.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedToAdd}
            onChange={(e) => setSelectedToAdd(e.target.value)}
            className="input-field w-56 py-2 text-xs"
          >
            <option value="">Add product to compare...</option>
            {catalog
              .filter((p) => !compareIds.includes(p._id))
              .map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name} ({formatINR(getEffectivePrice(p))})
                </option>
              ))}
          </select>
          <button
            onClick={handleAddProduct}
            disabled={!selectedToAdd || compareIds.length >= 4}
            className="btn-primary py-2 text-xs"
          >
            <Plus size={14} />
            Add
          </button>
          {compareIds.length > 0 && (
            <button onClick={clearCompare} className="btn-secondary py-2 text-xs">
              Clear All
            </button>
          )}
        </div>
      </div>

      {compareIds.length < 2 ? (
        <div className="rounded-2xl border border-dashed border-line bg-surface/50 px-6 py-16 text-center">
          <Scale size={32} className="mx-auto text-ink-subtle" />
          <h2 className="mt-4 text-base font-semibold text-ink">
            Select at least {2 - compareIds.length} more product{2 - compareIds.length > 1 ? 's' : ''} to compare
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Use the selector above or click "Compare" on any product card across the store.
          </p>
          <Link to="/products" className="btn-primary mt-5">
            Browse Products
          </Link>
        </div>
      ) : loading ? (
        <LoadingSpinner label="Analyzing differences and specs..." />
      ) : comparison ? (
        <div className="space-y-8">
          {/* AI Comparison Verdict */}
          <div className="rounded-2xl border border-accent-border bg-accent-soft p-6">
            <div className="flex items-center gap-2 text-accent">
              <Sparkles size={17} />
              <h2 className="text-base font-semibold">
                {comparison.aiSummary.headline}
              </h2>
            </div>
            <p className="mt-2 max-w-4xl text-sm leading-relaxed text-ink">
              {comparison.aiSummary.verdict}
            </p>
          </div>

          {/* Comparison Table */}
          <div className="overflow-x-auto rounded-2xl border border-line bg-white">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line">
                  <th className="w-44 bg-surface/60 p-4 text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                    Product
                  </th>
                  {comparison.products.map((p) => (
                    <th key={p._id} className="relative border-l border-line p-4 align-top">
                      <button
                        onClick={() => toggleCompare(p._id)}
                        className="absolute right-3 top-3 rounded-full p-1 text-ink-subtle hover:bg-surface hover:text-ink"
                        aria-label="Remove from comparison"
                      >
                        <X size={14} />
                      </button>
                      <div className="mb-3 flex flex-wrap gap-1">
                        {String(p._id) === String(comparison.highlights.bestOverallId) && (
                          <span className="rounded bg-accent-soft px-2 py-0.5 text-[10px] font-semibold text-accent">
                            Best overall
                          </span>
                        )}
                        {String(p._id) === String(comparison.highlights.bestValueId) && (
                          <span className="rounded bg-surface px-2 py-0.5 text-[10px] font-semibold text-ink">
                            Lowest price
                          </span>
                        )}
                        {String(p._id) === String(comparison.highlights.bestRatedId) && (
                          <span className="rounded bg-[#FEF9EC] px-2 py-0.5 text-[10px] font-semibold text-[#92600A]">
                            Top rated
                          </span>
                        )}
                      </div>
                      <img
                        src={p.images?.[0] || FALLBACK_IMG}
                        alt={p.name}
                        onError={(e) => {
                          e.currentTarget.src = FALLBACK_IMG;
                        }}
                        className="h-36 w-full rounded-xl bg-surface object-cover"
                      />
                      <Link to={`/products/${p.slug}`} className="mt-3 block line-clamp-2 text-sm font-semibold text-ink hover:text-accent">
                        {p.name}
                      </Link>
                      <button
                        onClick={async () => {
                          const res = await addToCart(p._id, 1);
                          if (res?.needsAuth) navigate('/login');
                        }}
                        className="btn-primary mt-3 w-full py-2 text-xs"
                      >
                        <ShoppingBag size={13} />
                        Add to Cart
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                <tr>
                  <td className="bg-surface/60 p-4 font-medium text-ink-muted">Price</td>
                  {comparison.products.map((p) => (
                    <td key={p._id} className="border-l border-line p-4">
                      <span className="price-num text-base font-semibold text-ink">
                        {formatINR(p.effectivePrice)}
                      </span>
                      {p.discountPercent > 0 && (
                        <span className="ml-2 text-xs text-accent">-{p.discountPercent}%</span>
                      )}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="bg-surface/60 p-4 font-medium text-ink-muted">Brand</td>
                  {comparison.products.map((p) => (
                    <td key={p._id} className="border-l border-line p-4 text-ink">{p.brand}</td>
                  ))}
                </tr>
                <tr>
                  <td className="bg-surface/60 p-4 font-medium text-ink-muted">Rating & Reviews</td>
                  {comparison.products.map((p) => (
                    <td key={p._id} className="border-l border-line p-4">
                      <RatingStars rating={p.rating} reviewCount={p.reviewCount} size={13} />
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="bg-surface/60 p-4 font-medium text-ink-muted">Availability</td>
                  {comparison.products.map((p) => (
                    <td key={p._id} className="border-l border-line p-4">
                      <span className={`text-xs font-medium ${p.stock > 0 ? 'text-accent' : 'text-danger'}`}>
                        {p.stock > 0 ? `In stock (${p.stock})` : 'Out of stock'}
                      </span>
                    </td>
                  ))}
                </tr>
                {comparison.specKeys.map((key) => (
                  <tr key={key}>
                    <td className="bg-surface/60 p-4 font-medium text-ink-muted">{key}</td>
                    {comparison.products.map((p) => (
                      <td key={p._id} className="border-l border-line p-4 text-ink">
                        {p.specs?.[key] || '—'}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default ComparePage;
