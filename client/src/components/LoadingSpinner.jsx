import React from 'react';

export const LoadingSpinner = ({ label = 'Loading...', fullScreen = false }) => {
  const inner = (
    <div className="flex flex-col items-center justify-center gap-3 py-12">
      <div className="h-7 w-7 animate-spin rounded-full border-2 border-line border-t-ink" />
      {label && <p className="text-sm text-ink-muted">{label}</p>}
    </div>
  );
  if (fullScreen) {
    return <div className="flex min-h-[60vh] items-center justify-center">{inner}</div>;
  }
  return inner;
};

export const ProductCardSkeleton = () => (
  <div className="overflow-hidden rounded-xl border border-line bg-white">
    <div className="aspect-[4/4] w-full skeleton rounded-none" />
    <div className="space-y-2.5 p-4">
      <div className="h-3 w-16 skeleton" />
      <div className="h-4 w-4/5 skeleton" />
      <div className="h-3 w-24 skeleton" />
      <div className="flex items-center justify-between pt-2">
        <div className="h-5 w-20 skeleton" />
        <div className="h-8 w-20 skeleton" />
      </div>
    </div>
  </div>
);

export const ProductGridSkeleton = ({ count = 8 }) => (
  <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
    {Array.from({ length: count }).map((_, i) => (
      <ProductCardSkeleton key={i} />
    ))}
  </div>
);
