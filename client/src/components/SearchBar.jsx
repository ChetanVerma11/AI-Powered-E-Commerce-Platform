import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Sparkles, Clock, ArrowUpRight, X } from 'lucide-react';
import api from '../services/api';
import {
  formatINR,
  getEffectivePrice,
  getRecentSearchesLocal,
  saveRecentSearchLocal,
  FALLBACK_IMG,
} from '../utils/format';

export const SearchBar = ({ placeholder = 'Search or try "shoes under ₹2000"...', className = '', onAfterSubmit }) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [matchedProducts, setMatchedProducts] = useState([]);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    setRecent(getRecentSearchesLocal());
  }, [open]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/products/suggestions', { params: { q: query } });
        setMatchedProducts(data.products || []);
        setSuggestions(data.suggestions || []);
      } catch {
        // ignore suggestion fetch errors
      } finally {
        setLoading(false);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [query, open]);

  const submitSearch = (val) => {
    const trimmed = String(val || query).trim();
    if (!trimmed) return;
    saveRecentSearchLocal(trimmed);
    setOpen(false);
    setQuery(trimmed);
    navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    if (onAfterSubmit) onAfterSubmit();
  };

  return (
    <div ref={wrapRef} className={`relative w-full ${className}`}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitSearch(query);
        }}
        className="relative flex items-center"
      >
        <Search size={17} className="pointer-events-none absolute left-3.5 text-ink-subtle" />
        <input
          type="text"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          placeholder={placeholder}
          className="w-full rounded-lg border border-line bg-surface py-2 pl-10 pr-20 text-sm text-ink placeholder:text-ink-subtle transition-colors focus:border-ink focus:bg-white"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            className="absolute right-12 p-1 text-ink-subtle hover:text-ink"
            aria-label="Clear search"
          >
            <X size={15} />
          </button>
        )}
        <button
          type="submit"
          className="absolute right-1.5 inline-flex items-center gap-1 rounded-md bg-white px-2 py-1 text-xs font-medium text-accent border border-line hover:bg-accent-soft transition-colors"
          title="AI natural-language search"
        >
          <Sparkles size={12} />
          AI
        </button>
      </form>

      {open && (
        <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 overflow-hidden rounded-xl border border-line bg-white shadow-pop">
          {recent.length > 0 && !query && (
            <div className="border-b border-line p-3">
              <p className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
                Recent searches
              </p>
              <div className="flex flex-wrap gap-1.5">
                {recent.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => submitSearch(item)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1 text-xs text-ink-muted hover:border-line-strong hover:text-ink"
                  >
                    <Clock size={12} />
                    {item}
                  </button>
                ))}
              </div>
            </div>
          )}

          {suggestions.length > 0 && (
            <div className="border-b border-line p-2">
              <p className="mb-1 px-2.5 pt-1 text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
                {query ? 'Smart AI search prompts' : 'Popular natural-language searches'}
              </p>
              {suggestions.slice(0, 4).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => submitSearch(s)}
                  className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm text-ink hover:bg-surface"
                >
                  <span className="flex items-center gap-2">
                    <Sparkles size={13} className="shrink-0 text-accent" />
                    {s}
                  </span>
                  <ArrowUpRight size={14} className="text-ink-subtle" />
                </button>
              ))}
            </div>
          )}

          <div className="p-2">
            <p className="mb-1 px-2.5 pt-1 text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
              {loading ? 'Searching catalog...' : query ? 'Matching products' : 'Trending now'}
            </p>
            {matchedProducts.length === 0 && !loading ? (
              <p className="px-2.5 py-3 text-xs text-ink-muted">
                Press Enter to run an AI-powered search for "{query}".
              </p>
            ) : (
              matchedProducts.slice(0, 5).map((p) => (
                <button
                  key={p._id}
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    navigate(`/products/${p.slug}`);
                    if (onAfterSubmit) onAfterSubmit();
                  }}
                  className="flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-surface"
                >
                  <img
                    src={p.images?.[0] || FALLBACK_IMG}
                    alt={p.name}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_IMG;
                    }}
                    className="h-10 w-10 rounded-md bg-surface object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink">{p.name}</p>
                    <p className="text-xs text-ink-subtle">{p.brand}</p>
                  </div>
                  <span className="price-num text-sm font-semibold text-ink">
                    {formatINR(getEffectivePrice(p))}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchBar;
