import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import api from '../services/api';
import { ProductGrid } from './ProductGrid';
import { useAuth } from '../context/AuthContext';

export const RecommendationSection = ({
  title = 'Recommended for you',
  subtitle,
  limit = 4,
  productId = null,
  showAllLink = true,
}) => {
  const { isAuthenticated } = useAuth();
  const [data, setData] = useState({ products: [], reason: '', mode: 'trending' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get('/ai/recommendations', {
          params: { limit, ...(productId ? { productId } : {}) },
        });
        if (active) {
          setData({
            products: res.data.products || [],
            reason: res.data.reason || '',
            mode: res.data.mode || 'trending',
          });
        }
      } catch {
        if (active) setError('Unable to load recommendations right now.');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [limit, productId, isAuthenticated]);

  if (error) {
    return (
      <section className="py-12">
        <div className="rounded-xl border border-line bg-surface/50 px-5 py-8 text-center text-sm text-ink-muted">
          {error}
        </div>
      </section>
    );
  }

  return (
    <section className="py-12 sm:py-16">
      <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <div className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-accent">
            <Sparkles size={13} />
            <span>
              {data.mode === 'personalized'
                ? 'Personalized Picks'
                : data.mode === 'similar'
                ? 'Similar Items'
                : 'Trending Recommendations'}
            </span>
          </div>
          <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-[28px]">
            {title}
          </h2>
          {(subtitle || data.reason) && (
            <p className="mt-1 text-sm text-ink-muted">{subtitle || data.reason}</p>
          )}
        </div>
        {showAllLink && (
          <Link
            to="/recommendations"
            className="inline-flex items-center gap-1 text-sm font-medium text-ink transition-colors hover:text-accent"
          >
            View all picks
            <ArrowRight size={15} />
          </Link>
        )}
      </div>

      <ProductGrid products={data.products} loading={loading} showReasons />
    </section>
  );
};

export default RecommendationSection;
