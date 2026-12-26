import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Sparkles, Search, SlidersHorizontal } from 'lucide-react';
import api from '../services/api';
import { ProductGrid } from '../components/ProductGrid';
import { formatINR, saveRecentSearchLocal } from '../utils/format';

const EXAMPLE_QUERIES = [
  'comfortable black shoes for college under 2000',
  'wireless headphones under ₹3000 for gaming',
  'phones under ₹20,000',
  'laptop for coding',
  'minimalist backpack for travel',
  'best products under ₹1000',
];

export const SearchResultsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const [input, setInput] = useState(initialQuery);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const runSearch = async (queryText) => {
    const q = String(queryText || '').trim();
    if (!q) {
      setResult(null);
      return;
    }
    saveRecentSearchLocal(q);
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/ai/search', { query: q, limit: 20 });
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to execute search right now.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setInput(initialQuery);
    if (initialQuery) runSearch(initialQuery);
  }, [initialQuery]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    setSearchParams({ q: input.trim() });
  };

  const parsedEntries = result?.parsedFilters ? Object.entries(result.parsedFilters) : [];

  return (
    <div className="container-page py-8 sm:py-12">
      {/* Search Header */}
      <div className="mx-auto max-w-3xl text-center">
        <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent">
          <Sparkles size={14} />
          Natural-Language AI Search
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          Describe what you want to buy
        </h1>
        <form onSubmit={handleSubmit} className="mt-5 flex items-center gap-2">
          <div className="relative flex-1">
            <Search size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-subtle" />
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder='e.g. "comfortable black shoes for college under 2000"'
              className="input-field py-3 pl-11"
            />
          </div>
          <button type="submit" disabled={loading} className="btn-accent py-3 px-6 shrink-0">
            {loading ? 'Searching...' : 'Search'}
          </button>
        </form>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {EXAMPLE_QUERIES.map((ex) => (
            <button
              key={ex}
              onClick={() => setSearchParams({ q: ex })}
              className="rounded-full border border-line bg-white px-3 py-1 text-xs text-ink-muted transition-colors hover:border-accent-border hover:text-ink"
            >
              {ex}
            </button>
          ))}
        </div>
      </div>

      {/* Parsed Intent Filters */}
      {result && (
        <div className="mt-10 rounded-xl border border-line bg-surface/60 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="flex items-center gap-2 text-sm font-medium text-ink">
                <SlidersHorizontal size={15} className="text-accent" />
                {result.summary}
              </p>
            </div>
            {parsedEntries.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {parsedEntries.map(([key, val]) => (
                  <span
                    key={key}
                    className="rounded-full border border-accent-border bg-white px-3 py-1 text-xs font-medium text-ink"
                  >
                    <span className="capitalize text-ink-subtle">{key.replace(/([A-Z])/g, ' $1')}:</span>{' '}
                    <span className="font-semibold text-accent">
                      {Array.isArray(val)
                        ? val.join(', ')
                        : key.toLowerCase().includes('price')
                        ? formatINR(val)
                        : String(val)}
                    </span>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Results */}
      <div className="mt-8">
        {error ? (
          <div className="rounded-xl border border-[#FECDCA] bg-danger-soft p-6 text-center text-sm text-danger">
            {error}
          </div>
        ) : initialQuery ? (
          <ProductGrid
            products={result?.products || []}
            loading={loading}
            showReasons
            emptyTitle="No matching products found."
            emptyMessage="Try phrasing your request differently or adjusting your target price."
          />
        ) : (
          <div className="rounded-2xl border border-dashed border-line bg-surface/40 px-6 py-16 text-center">
            <Sparkles size={28} className="mx-auto text-accent" />
            <p className="mt-3 text-sm font-medium text-ink">
              Enter a natural-language query above to extract category, budget, color, and use case filters automatically.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchResultsPage;
