import React from 'react';
import { RotateCcw } from 'lucide-react';

export const FilterSidebar = ({
  categories = [],
  brands = [],
  filters,
  onChange,
  onReset,
}) => {
  const toggleBrand = (brand) => {
    const current = filters.brand ? filters.brand.split(',').filter(Boolean) : [];
    const next = current.includes(brand)
      ? current.filter((b) => b !== brand)
      : [...current, brand];
    onChange({ brand: next.join(','), page: 1 });
  };

  const selectedBrands = filters.brand ? filters.brand.split(',').filter(Boolean) : [];

  return (
    <aside className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-ink">Filters</h3>
        <button
          onClick={onReset}
          className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted hover:text-ink"
        >
          <RotateCcw size={12} />
          Reset
        </button>
      </div>

      {/* Category */}
      <div className="border-t border-line pt-4">
        <h4 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-ink-subtle">
          Category
        </h4>
        <div className="space-y-1">
          <button
            onClick={() => onChange({ category: 'all', page: 1 })}
            className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-sm transition-colors ${
              !filters.category || filters.category === 'all'
                ? 'bg-surface font-medium text-ink'
                : 'text-ink-muted hover:bg-surface/60 hover:text-ink'
            }`}
          >
            <span>All Categories</span>
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              onClick={() => onChange({ category: cat.slug, page: 1 })}
              className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-sm transition-colors ${
                filters.category === cat.slug
                  ? 'bg-accent-soft font-medium text-accent'
                  : 'text-ink-muted hover:bg-surface/60 hover:text-ink'
              }`}
            >
              <span>{cat.name}</span>
              <span className="text-xs text-ink-subtle">{cat.productCount || 0}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div className="border-t border-line pt-4">
        <h4 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-ink-subtle">
          Price Range (₹)
        </h4>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min="0"
            placeholder="Min"
            value={filters.minPrice || ''}
            onChange={(e) => onChange({ minPrice: e.target.value, page: 1 })}
            className="input-field py-2 text-xs"
          />
          <input
            type="number"
            min="0"
            placeholder="Max"
            value={filters.maxPrice || ''}
            onChange={(e) => onChange({ maxPrice: e.target.value, page: 1 })}
            className="input-field py-2 text-xs"
          />
        </div>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {[1000, 2000, 5000, 20000].map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => onChange({ minPrice: '', maxPrice: String(val), page: 1 })}
              className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                String(filters.maxPrice) === String(val)
                  ? 'border-accent bg-accent-soft text-accent'
                  : 'border-line text-ink-muted hover:border-line-strong'
              }`}
            >
              Under ₹{val.toLocaleString('en-IN')}
            </button>
          ))}
        </div>
      </div>

      {/* Rating */}
      <div className="border-t border-line pt-4">
        <h4 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-ink-subtle">
          Minimum Rating
        </h4>
        <div className="space-y-1.5">
          {[4.5, 4, 3].map((r) => (
            <label key={r} className="flex cursor-pointer items-center gap-2 text-sm text-ink-muted">
              <input
                type="radio"
                name="minRating"
                checked={Number(filters.minRating) === r}
                onChange={() => onChange({ minRating: String(r), page: 1 })}
                className="accent-accent"
              />
              <span>{r}★ & above</span>
            </label>
          ))}
          {filters.minRating && (
            <button
              onClick={() => onChange({ minRating: '', page: 1 })}
              className="text-xs text-accent hover:underline"
            >
              Clear rating
            </button>
          )}
        </div>
      </div>

      {/* Brands */}
      {brands.length > 0 && (
        <div className="border-t border-line pt-4">
          <h4 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-ink-subtle">
            Brands
          </h4>
          <div className="max-h-48 space-y-1.5 overflow-y-auto pr-1">
            {brands.map((brand) => (
              <label key={brand} className="flex cursor-pointer items-center gap-2 text-sm text-ink-muted hover:text-ink">
                <input
                  type="checkbox"
                  checked={selectedBrands.includes(brand)}
                  onChange={() => toggleBrand(brand)}
                  className="rounded border-line accent-accent"
                />
                <span>{brand}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Availability */}
      <div className="border-t border-line pt-4">
        <label className="flex cursor-pointer items-center gap-2 text-sm text-ink">
          <input
            type="checkbox"
            checked={filters.inStock === 'true'}
            onChange={(e) => onChange({ inStock: e.target.checked ? 'true' : '', page: 1 })}
            className="rounded border-line accent-accent"
          />
          <span>In stock only</span>
        </label>
      </div>
    </aside>
  );
};

export default FilterSidebar;
