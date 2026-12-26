import React from 'react';
import { PackageSearch } from 'lucide-react';
import { ProductCard } from './ProductCard';
import { ProductGridSkeleton } from './LoadingSpinner';

export const ProductGrid = ({
  products = [],
  loading = false,
  emptyTitle = 'No products found.',
  emptyMessage = 'Try adjusting your filters or search query to discover more items.',
  showReasons = false,
}) => {
  if (loading) {
    return <ProductGridSkeleton count={8} />;
  }

  if (!products.length) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-surface/50 px-6 py-16 text-center">
        <PackageSearch size={36} className="text-ink-subtle" strokeWidth={1.5} />
        <h3 className="mt-4 text-base font-semibold text-ink">{emptyTitle}</h3>
        <p className="mt-1 max-w-md text-sm text-ink-muted">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard
          key={product._id}
          product={product}
          reasonBadge={showReasons ? product.recommendationReason || product.matchReason : null}
        />
      ))}
    </div>
  );
};

export default ProductGrid;
