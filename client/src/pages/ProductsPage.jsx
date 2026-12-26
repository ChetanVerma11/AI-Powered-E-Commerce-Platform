import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { SlidersHorizontal, X, Sparkles, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '../services/api';
import { ProductGrid } from '../components/ProductGrid';
import { FilterSidebar } from '../components/FilterSidebar';

export const ProductsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const filters = {
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || 'all',
    brand: searchParams.get('brand') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    minRating: searchParams.get('minRating') || '',
    inStock: searchParams.get('inStock') || '',
    featured: searchParams.get('featured') || '',
    onSale: searchParams.get('onSale') || '',
    sort: searchParams.get('sort') || 'popular',
    page: parseInt(searchParams.get('page') || '1', 10),
  };

  const updateFilters = useCallback(
    (patch) => {
      const next = new URLSearchParams(searchParams);
      Object.entries(patch).forEach(([k, v]) => {
        if (!v || v === 'all') next.delete(k);
        else next.set(k, String(v));
      });
      setSearchParams(next);
    },
    [searchParams, setSearchParams]
  );

  const resetFilters = () => setSearchParams({});

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data.categories || [])).catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    const loadProducts = async () => {
      setLoading(true);
      setError('');
      try {
        const params = { limit: 12 };
        Object.entries(filters).forEach(([k, v]) => {
          if (v && v !== 'all') params[k] = v;
        });
        const { data } = await api.get('/products', { params });
        if (active) {
          setProducts(data.products || []);
          setBrands(data.brands || []);
          setPagination(data.pagination || { page: 1, pages: 1, total: 0 });
        }
      } catch {
        if (active) setError('Unable to load products. Please try again.');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadProducts();
    return () => {
      active = false;
    };
  }, [searchParams]);

  const activeCategoryName =
    filters.category !== 'all'
      ? categories.find((c) => c.slug === filters.category)?.name || filters.category
      : 'All Products';

  return (
    <div className="container-page py-8 sm:py-10">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 border-b border-line pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            {filters.onSale === 'true'
              ? 'Special Offers'
              : filters.featured === 'true'
              ? 'Featured Picks'
              : activeCategoryName}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            {loading ? 'Loading catalog...' : `${pagination.total} product${pagination.total === 1 ? '' : 's'} available`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link to="/search" className="btn-secondary py-2 text-xs">
            <Sparkles size={14} className="text-accent" />
            Try AI Search
          </Link>

          <button
            onClick={() => setMobileFilterOpen(true)}
            className="btn-secondary py-2 text-xs lg:hidden"
          >
            <SlidersHorizontal size={14} />
            Filters
          </button>

          <select
            value={filters.sort}
            onChange={(e) => updateFilters({ sort: e.target.value, page: 1 })}
            className="input-field w-auto py-2 pr-8 text-xs font-medium"
            aria-label="Sort products"
          >
            <option value="popular">Sort: Popularity</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
            <option value="newest">Newest Arrivals</option>
          </select>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        {/* Desktop Sidebar */}
        <div className="hidden lg:block">
          <div className="sticky top-24">
            <FilterSidebar
              categories={categories}
              brands={brands}
              filters={filters}
              onChange={updateFilters}
              onReset={resetFilters}
            />
          </div>
        </div>

        {/* Product Results */}
        <div>
          {error ? (
            <div className="rounded-xl border border-[#FECDCA] bg-danger-soft p-6 text-center text-sm text-danger">
              {error}
            </div>
          ) : (
            <ProductGrid
              products={products}
              loading={loading}
              emptyTitle="No products match these filters."
              emptyMessage="Try clearing a filter or searching in plain English with our AI Search."
            />
          )}

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-2">
              <button
                onClick={() => updateFilters({ page: Math.max(1, pagination.page - 1) })}
                disabled={pagination.page <= 1}
                className="btn-secondary px-3 py-2 text-xs"
              >
                <ChevronLeft size={15} />
                Prev
              </button>
              <div className="flex items-center gap-1">
                {Array.from({ length: pagination.pages }).map((_, idx) => {
                  const p = idx + 1;
                  return (
                    <button
                      key={p}
                      onClick={() => updateFilters({ page: p })}
                      className={`price-num h-9 w-9 rounded-lg text-xs font-medium transition-colors ${
                        p === pagination.page
                          ? 'bg-ink text-white'
                          : 'border border-line bg-white text-ink hover:bg-surface'
                      }`}
                    >
                      {p}
                    </button>
                  );
                })}
              </div>
              <button
                onClick={() => updateFilters({ page: Math.min(pagination.pages, pagination.page + 1) })}
                disabled={pagination.page >= pagination.pages}
                className="btn-secondary px-3 py-2 text-xs"
              >
                Next
                <ChevronRight size={15} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      {mobileFilterOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-start bg-black/30 lg:hidden"
          onClick={() => setMobileFilterOpen(false)}
        >
          <div
            className="h-full w-80 max-w-[85vw] overflow-y-auto bg-white p-5 shadow-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between border-b border-line pb-3">
              <h3 className="text-base font-semibold text-ink">Filter Products</h3>
              <button onClick={() => setMobileFilterOpen(false)} className="text-ink-muted">
                <X size={20} />
              </button>
            </div>
            <FilterSidebar
              categories={categories}
              brands={brands}
              filters={filters}
              onChange={(patch) => {
                updateFilters(patch);
              }}
              onReset={() => {
                resetFilters();
                setMobileFilterOpen(false);
              }}
            />
            <button
              onClick={() => setMobileFilterOpen(false)}
              className="btn-primary mt-6 w-full"
            >
              Show {pagination.total} Results
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductsPage;
