import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Sparkles, Search, Star, CheckCircle2, Truck, ShieldCheck, RotateCcw } from 'lucide-react';
import api from '../services/api';
import { useStore } from '../context/StoreContext';
import { ProductGrid } from '../components/ProductGrid';
import { RecommendationSection } from '../components/RecommendationSection';
import { FALLBACK_IMG } from '../utils/format';

const QUICK_AI_QUERIES = [
  'wireless headphones under ₹3000 for gaming',
  'comfortable black shoes for college under 2000',
  'laptop for coding',
  'phones under ₹20,000',
];

const TESTIMONIALS = [
  {
    name: 'Neha Deshmukh',
    role: 'Product Designer, Bengaluru',
    quote: 'Typed "minimal white sneakers under 3000 for office" and found the exact pair on the first try. No endless scrolling through irrelevant listings.',
    rating: 5,
  },
  {
    name: 'Kabir Verma',
    role: 'CS Student, Pune',
    quote: 'The AI summary on the product page honestly highlights both battery strengths and the average mic before you spend money. Super refreshing.',
    rating: 5,
  },
  {
    name: 'Ritika Joshi',
    role: 'Software Engineer, Hyderabad',
    quote: 'Comparing two wireless keyboards side-by-side took ten seconds instead of opening eight tabs. Clean design that actually feels trustworthy.',
    rating: 5,
  },
];

export const HomePage = () => {
  const navigate = useNavigate();
  const { openAssistant, showToast } = useStore();
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [bestsellers, setBestsellers] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);
  const [heroQuery, setHeroQuery] = useState('');

  useEffect(() => {
    const loadHome = async () => {
      setLoading(true);
      try {
        const [catRes, featRes, bestRes, newRes] = await Promise.all([
          api.get('/categories'),
          api.get('/products', { params: { featured: true, limit: 4 } }),
          api.get('/products', { params: { bestseller: true, limit: 4 } }),
          api.get('/products', { params: { newArrival: true, limit: 4 } }),
        ]);
        setCategories(catRes.data.categories || []);
        setFeatured(featRes.data.products || []);
        setBestsellers(bestRes.data.products || []);
        setNewArrivals(newRes.data.products || []);
      } catch {
        // sections handle empty gracefully
      } finally {
        setLoading(false);
      }
    };
    loadHome();
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const q = heroQuery.trim();
    if (!q) return;
    navigate(`/search?q=${encodeURIComponent(q)}`);
  };

  const handleNewsletter = async (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribing(true);
    try {
      const { data } = await api.post('/public/newsletter', { email: newsletterEmail.trim() });
      showToast(data.message);
      setNewsletterEmail('');
    } catch (err) {
      showToast(err.response?.data?.message || 'Please enter a valid email address.', 'error');
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <div>
      {/* Editorial Hero */}
      <section className="border-b border-line bg-surface/50">
        <div className="container-page grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:py-20">
          <div className="lg:col-span-6">
            <p className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1 text-xs font-medium text-ink-muted">
              <Sparkles size={13} className="text-accent" />
              Intelligent Retail · Built on live catalog data
            </p>
            <h1 className="text-4xl font-semibold tracking-tight text-ink sm:text-5xl lg:text-[54px] lg:leading-[1.08]">
              Shopping, Reimagined with AI.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">
              Discover products that match your needs with intelligent recommendations and your personal AI shopping assistant.
            </p>

            {/* Primary CTA Buttons */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link to="/products" className="btn-primary px-6 py-3">
                Shop Now
                <ArrowRight size={16} />
              </Link>
              <button
                onClick={() => openAssistant(null)}
                className="btn-secondary px-6 py-3"
              >
                <Sparkles size={16} className="text-accent" />
                Ask AI
              </button>
            </div>

            {/* Natural-language quick search */}
            <form onSubmit={handleHeroSearch} className="mt-7 max-w-lg">
              <div className="relative flex items-center">
                <Search size={17} className="pointer-events-none absolute left-3.5 text-ink-subtle" />
                <input
                  type="text"
                  value={heroQuery}
                  onChange={(e) => setHeroQuery(e.target.value)}
                  placeholder='Try: "wireless headphones under ₹3000 for gaming"'
                  className="w-full rounded-xl border border-line bg-white py-3 pl-10 pr-24 text-sm text-ink placeholder:text-ink-subtle shadow-card focus:border-ink"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 rounded-lg bg-accent px-3.5 py-1.5 text-xs font-medium text-white hover:bg-accent-hover"
                >
                  Search
                </button>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {QUICK_AI_QUERIES.slice(0, 3).map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => navigate(`/search?q=${encodeURIComponent(q)}`)}
                    className="rounded-full border border-line bg-white px-2.5 py-1 text-[11px] text-ink-muted transition-colors hover:border-line-strong hover:text-ink"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </form>
          </div>

          {/* Right editorial image collage */}
          <div className="grid grid-cols-2 gap-4 lg:col-span-6">
            <Link to="/products?category=electronics" className="group relative col-span-2 aspect-[16/9] overflow-hidden rounded-2xl border border-line bg-white">
              <img
                src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=80"
                alt="Curated wireless audio essentials"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between text-white">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-white/80">Everyday Audio</p>
                  <p className="mt-0.5 text-xl font-semibold">Precision sound under ₹3,000</p>
                </div>
                <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-medium text-ink">
                  Explore
                </span>
              </div>
            </Link>

            <Link to="/products?category=shoes" className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-line bg-white">
              <img
                src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80"
                alt="Everyday footwear collection"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
              <p className="absolute bottom-4 left-4 text-sm font-semibold text-white">Footwear & Runners</p>
            </Link>

            <Link to="/products?category=home-kitchen" className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-line bg-white">
              <img
                src="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=80"
                alt="Minimal home and kitchen essentials"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
              <p className="absolute bottom-4 left-4 text-sm font-semibold text-white">Home & Workspace</p>
            </Link>
          </div>
        </div>
      </section>

      {/* Value props strip */}
      <section className="border-b border-line bg-white">
        <div className="container-page grid grid-cols-2 gap-6 py-6 md:grid-cols-4">
          {[
            { icon: Truck, title: 'Free delivery over ₹999', sub: 'Pan-India tracked shipping' },
            { icon: Sparkles, title: 'Grounded AI Assistant', sub: 'Never invents fake products' },
            { icon: RotateCcw, title: '7-day easy returns', sub: 'Simple doorstep pickup' },
            { icon: ShieldCheck, title: 'Honest review insights', sub: 'Pros & cons summarized' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-start gap-3">
                <Icon size={18} className="mt-0.5 shrink-0 text-accent" strokeWidth={1.8} />
                <div>
                  <p className="text-sm font-medium text-ink">{item.title}</p>
                  <p className="text-xs text-ink-subtle">{item.sub}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Popular Categories */}
      <section className="container-page py-12 sm:py-16">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-[28px]">
              Shop by category
            </h2>
            <p className="mt-1 text-sm text-ink-muted">Explore thoughtfully curated essentials across 8 departments.</p>
          </div>
          <Link to="/categories" className="inline-flex items-center gap-1 text-sm font-medium text-ink hover:text-accent">
            All categories
            <ArrowRight size={15} />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {categories.slice(0, 8).map((cat) => (
            <Link
              key={cat._id}
              to={`/products?category=${cat.slug}`}
              className="group overflow-hidden rounded-xl border border-line bg-white transition-all hover:border-line-strong hover:shadow-soft"
            >
              <div className="aspect-[16/10] overflow-hidden bg-surface">
                <img
                  src={cat.image || FALLBACK_IMG}
                  alt={cat.name}
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_IMG;
                  }}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
              </div>
              <div className="flex items-center justify-between gap-2 px-3.5 py-3">
                <span className="truncate text-sm font-medium text-ink">{cat.name}</span>
                <span className="shrink-0 whitespace-nowrap text-xs text-ink-subtle">{cat.productCount} items</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* AI Recommended For You */}
      <div className="border-y border-line bg-surface/40">
        <div className="container-page">
          <RecommendationSection
            title="AI Recommended For You"
            limit={4}
          />
        </div>
      </div>

      {/* Featured Products */}
      <section className="container-page py-12 sm:py-16">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-[28px]">
              Featured picks
            </h2>
            <p className="mt-1 text-sm text-ink-muted">Editor-selected standouts balancing design, utility, and price.</p>
          </div>
          <Link to="/products?featured=true" className="inline-flex items-center gap-1 text-sm font-medium text-ink hover:text-accent">
            View all
            <ArrowRight size={15} />
          </Link>
        </div>
        <ProductGrid products={featured} loading={loading} />
      </section>

      {/* Special Offers Banner */}
      <section className="container-page py-4">
        <div className="grid items-center gap-6 overflow-hidden rounded-2xl border border-line bg-ink p-8 text-white sm:p-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#86DFC4]">
              Member Offer · Limited Time
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
              Save an extra 10% on your order with code SHOPMIND10
            </h2>
            <p className="mt-2 max-w-xl text-sm text-white/75">
              Or use WELCOME500 for ₹500 off orders above ₹2,500. Free tracked delivery included on every cart over ₹999.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
            <Link to="/products?onSale=true" className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-medium text-ink hover:bg-surface">
              Shop Offers
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* Trending / Best Sellers */}
      <section className="container-page py-12 sm:py-16">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-[28px]">
              Trending & best sellers
            </h2>
            <p className="mt-1 text-sm text-ink-muted">Most ordered across our customer community this month.</p>
          </div>
          <Link to="/products?sort=popular" className="inline-flex items-center gap-1 text-sm font-medium text-ink hover:text-accent">
            See all best sellers
            <ArrowRight size={15} />
          </Link>
        </div>
        <ProductGrid products={bestsellers} loading={loading} />
      </section>

      {/* New Arrivals */}
      <section className="border-t border-line bg-surface/40">
        <div className="container-page py-12 sm:py-16">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-[28px]">
                New arrivals
              </h2>
              <p className="mt-1 text-sm text-ink-muted">Freshly added releases across tech, apparel, home, and wellness.</p>
            </div>
            <Link to="/products?sort=newest" className="inline-flex items-center gap-1 text-sm font-medium text-ink hover:text-accent">
              Browse new drops
              <ArrowRight size={15} />
            </Link>
          </div>
          <ProductGrid products={newArrivals} loading={loading} />
        </div>
      </section>

      {/* AI Assistant CTA */}
      <section className="container-page py-12 sm:py-16">
        <div className="grid gap-8 rounded-2xl border border-line bg-surface p-8 sm:p-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <div className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-accent">
              <Sparkles size={14} />
              <span>Personal Shopping Assistant</span>
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              Not sure which product fits your budget or use case?
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-muted sm:text-base">
              Ask in plain English — like "I need a laptop for coding" or "Compare the best headphones under ₹3,000". ShopMind AI parses your requirements and pulls real matches directly from our inventory.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/ai-assistant" className="btn-accent">
                Open AI Assistant
                <ArrowRight size={15} />
              </Link>
              <Link to="/compare" className="btn-secondary">
                Compare Products
              </Link>
            </div>
          </div>
          <div className="space-y-2.5 lg:col-span-5">
            {QUICK_AI_QUERIES.map((q) => (
              <button
                key={q}
                onClick={() => navigate(`/search?q=${encodeURIComponent(q)}`)}
                className="flex w-full items-center justify-between rounded-xl border border-line bg-white px-4 py-3 text-left text-sm font-medium text-ink transition-colors hover:border-accent-border hover:bg-accent-soft/40"
              >
                <span>"{q}"</span>
                <ArrowRight size={15} className="shrink-0 text-accent" />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Customer Reviews */}
      <section className="border-t border-line bg-white">
        <div className="container-page py-12 sm:py-16">
          <div className="mb-8 max-w-xl">
            <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-[28px]">
              Loved by everyday shoppers
            </h2>
            <p className="mt-1 text-sm text-ink-muted">Feedback from customers using natural search, AI summaries, and side-by-side comparison.</p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="flex flex-col rounded-xl border border-line bg-surface/40 p-6">
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: t.rating }).map((_, idx) => (
                    <Star key={idx} size={14} className="fill-[#C88A1E] text-[#C88A1E]" />
                  ))}
                </div>
                <p className="mt-4 flex-1 text-sm leading-relaxed text-ink">"{t.quote}"</p>
                <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
                  <div>
                    <p className="text-sm font-semibold text-ink">{t.name}</p>
                    <p className="text-xs text-ink-subtle">{t.role}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-accent">
                    <CheckCircle2 size={12} />
                    Verified
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="border-t border-line bg-surface/60">
        <div className="container-page py-12 sm:py-14">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-lg">
              <h3 className="text-xl font-semibold tracking-tight text-ink">
                New arrivals and quiet drops, once a week.
              </h3>
              <p className="mt-1 text-sm text-ink-muted">
                No spam, no noisy popups. Unsubscribe anytime.
              </p>
            </div>
            <form onSubmit={handleNewsletter} className="flex w-full max-w-md gap-2">
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="you@example.com"
                className="input-field flex-1 bg-white"
              />
              <button type="submit" disabled={subscribing} className="btn-primary shrink-0">
                {subscribing ? 'Joining...' : 'Subscribe'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
