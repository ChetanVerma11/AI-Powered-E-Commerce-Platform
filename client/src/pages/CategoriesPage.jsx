import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import api from '../services/api';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { FALLBACK_IMG } from '../utils/format';

export const CategoriesPage = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/categories')
      .then(({ data }) => setCategories(data.categories || []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner fullScreen label="Loading categories..." />;

  return (
    <div className="container-page py-10 sm:py-14">
      <div className="mb-8 max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight text-ink">Categories</h1>
        <p className="mt-2 text-sm text-ink-muted">
          Browse our full catalog by department, or ask the AI assistant to narrow picks by budget and use case.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map((cat) => (
          <Link
            key={cat._id}
            to={`/products?category=${cat.slug}`}
            className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-white transition-all hover:border-line-strong hover:shadow-soft"
          >
            <div className="aspect-[4/3] overflow-hidden bg-surface">
              <img
                src={cat.image || FALLBACK_IMG}
                alt={cat.name}
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_IMG;
                }}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              />
            </div>
            <div className="flex flex-1 flex-col p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-ink">{cat.name}</h2>
                <span className="rounded-full bg-surface px-2.5 py-0.5 text-xs font-medium text-ink-muted">
                  {cat.productCount || 0}
                </span>
              </div>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-muted">
                {cat.description}
              </p>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-accent">
                Browse {cat.name}
                <ArrowRight size={13} />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default CategoriesPage;
