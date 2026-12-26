import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  Heart,
  Sparkles,
  Truck,
  ShieldCheck,
  RotateCcw,
  Check,
  AlertCircle,
  Scale,
  Plus,
  Minus,
  ThumbsUp,
  ThumbsDown,
  ChevronRight,
  Star,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import {
  formatINR,
  getEffectivePrice,
  getDiscountPercent,
  formatDate,
  FALLBACK_IMG,
} from '../utils/format';
import { RatingStars } from '../components/RatingStars';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ProductGrid } from '../components/ProductGrid';

export const ProductDetailsPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addToCart, isInWishlist, toggleWishlist, compareIds, toggleCompare, openAssistant, showToast } = useStore();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [related, setRelated] = useState([]);
  const [frequentlyBought, setFrequentlyBought] = useState([]);
  const [aiSummary, setAiSummary] = useState(null);
  const [reviewInsights, setReviewInsights] = useState(null);
  const [loading, setLoading] = useState(true);
  const [aiLoading, setAiLoading] = useState(false);
  const [error, setError] = useState('');

  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadProduct = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/products/${slug}`);
      setProduct(data.product);
      setReviews(data.reviews || []);
      setRelated(data.related || []);
      setFrequentlyBought(data.frequentlyBought || []);
      setSelectedImage(0);
      setQuantity(1);

      if (isAuthenticated && data.product?._id) {
        api.post('/users/browsing-history', { productId: data.product._id }).catch(() => {});
      }

      if (data.product?._id) {
        setAiLoading(true);
        Promise.all([
          api.get(`/ai/summary/${data.product._id}`),
          api.get(`/ai/review-insights/${data.product._id}`),
        ])
          .then(([sumRes, insRes]) => {
            setAiSummary(sumRes.data.summary);
            setReviewInsights(insRes.data.insights);
          })
          .catch(() => {})
          .finally(() => setAiLoading(false));
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Product not found.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProduct();
    window.scrollTo(0, 0);
  }, [slug]);

  const handleAddToCart = async (goCheckout = false) => {
    if (!product || product.stock <= 0) return;
    const res = await addToCart(product._id, quantity);
    if (res?.needsAuth) {
      navigate('/login');
      return;
    }
    if (res?.ok && goCheckout) {
      navigate('/cart');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      showToast('Please sign in to write a review.', 'info');
      navigate('/login');
      return;
    }
    setSubmittingReview(true);
    try {
      await api.post('/reviews', {
        productId: product._id,
        rating: reviewRating,
        title: reviewTitle,
        comment: reviewComment,
      });
      showToast('Thank you! Your review has been posted.');
      setReviewTitle('');
      setReviewComment('');
      setReviewRating(5);
      await loadProduct();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not post review.', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen label="Loading product details..." />;

  if (error || !product) {
    return (
      <div className="container-page py-20 text-center">
        <h2 className="text-xl font-semibold text-ink">{error || 'Product not found.'}</h2>
        <Link to="/products" className="btn-primary mt-5">
          Browse All Products
        </Link>
      </div>
    );
  }

  const effPrice = getEffectivePrice(product);
  const discountPct = getDiscountPercent(product);
  const saved = isInWishlist(product._id);
  const comparing = compareIds.includes(product._id);
  const images = product.images?.length ? product.images : [FALLBACK_IMG];
  const specsObj = product.specifications || {};
  const specEntries = Object.entries(specsObj);

  return (
    <div className="container-page py-6 sm:py-10">
      {/* Breadcrumb */}
      <nav className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-ink-muted">
        <Link to="/" className="hover:text-ink">Home</Link>
        <ChevronRight size={13} />
        <Link to="/products" className="hover:text-ink">Shop</Link>
        {product.category && (
          <>
            <ChevronRight size={13} />
            <Link to={`/products?category=${product.category.slug}`} className="hover:text-ink">
              {product.category.name}
            </Link>
          </>
        )}
        <ChevronRight size={13} />
        <span className="truncate text-ink">{product.name}</span>
      </nav>

      {/* Main Product Grid */}
      <div className="grid gap-10 lg:grid-cols-12">
        {/* Image Gallery */}
        <div className="lg:col-span-6">
          <div className="aspect-square overflow-hidden rounded-2xl border border-line bg-surface">
            <img
              src={images[selectedImage] || FALLBACK_IMG}
              alt={product.name}
              onError={(e) => {
                e.currentTarget.src = FALLBACK_IMG;
              }}
              className="h-full w-full object-cover"
            />
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border transition-colors ${
                    i === selectedImage ? 'border-ink' : 'border-line hover:border-line-strong'
                  }`}
                >
                  <img
                    src={img}
                    alt={`${product.name} view ${i + 1}`}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_IMG;
                    }}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="lg:col-span-6">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
              {product.brand}
            </span>
            <span className="text-xs text-ink-subtle">SKU: {product.SKU}</span>
          </div>

          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            {product.name}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-4">
            <RatingStars rating={product.rating} reviewCount={product.reviewCount} size={15} />
            <span className="text-xs text-ink-subtle">·</span>
            <span
              className={`text-xs font-semibold ${
                product.stock === 0
                  ? 'text-danger'
                  : product.stock <= 5
                  ? 'text-warn'
                  : 'text-accent'
              }`}
            >
              {product.stock === 0
                ? 'Out of stock'
                : product.stock <= 5
                ? `Only ${product.stock} left in stock`
                : 'In stock & ready to ship'}
            </span>
          </div>

          {/* Pricing */}
          <div className="mt-5 flex items-baseline gap-3 border-y border-line py-4">
            <span className="price-num text-3xl font-semibold text-ink">
              {formatINR(effPrice)}
            </span>
            {discountPct > 0 && (
              <>
                <span className="price-num text-base text-ink-subtle line-through">
                  {formatINR(product.price)}
                </span>
                <span className="rounded-md bg-accent-soft px-2 py-0.5 text-xs font-semibold text-accent">
                  Save {discountPct}%
                </span>
              </>
            )}
            <span className="ml-auto text-xs text-ink-subtle">Inclusive of taxes</span>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-ink-muted">
            {product.description}
          </p>

          {/* Color options display */}
          {product.colors?.length > 0 && (
            <div className="mt-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                Available Finishes
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {product.colors.map((c) => (
                  <span
                    key={c}
                    className="rounded-lg border border-line bg-surface px-3 py-1 text-xs font-medium text-ink"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Quantity + Actions */}
          <div className="mt-6 space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex h-11 items-center rounded-lg border border-line bg-white">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="flex h-full w-10 items-center justify-center text-ink-muted hover:bg-surface"
                  aria-label="Decrease quantity"
                >
                  <Minus size={15} />
                </button>
                <span className="price-num w-10 text-center text-sm font-semibold">{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => Math.min(product.stock || 1, q + 1))}
                  className="flex h-full w-10 items-center justify-center text-ink-muted hover:bg-surface"
                  aria-label="Increase quantity"
                >
                  <Plus size={15} />
                </button>
              </div>

              <button
                onClick={() => handleAddToCart(false)}
                disabled={product.stock === 0}
                className="btn-primary h-11 flex-1 min-w-[160px]"
              >
                <ShoppingBag size={16} />
                {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
              </button>

              <button
                onClick={async () => {
                  const res = await toggleWishlist(product._id);
                  if (res?.needsAuth) navigate('/login');
                }}
                className={`flex h-11 w-11 items-center justify-center rounded-lg border transition-colors ${
                  saved
                    ? 'border-danger/30 bg-danger-soft text-danger'
                    : 'border-line bg-white text-ink-muted hover:bg-surface hover:text-ink'
                }`}
                aria-label="Toggle wishlist"
              >
                <Heart size={18} className={saved ? 'fill-current' : ''} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => handleAddToCart(true)}
                disabled={product.stock === 0}
                className="btn-accent h-11"
              >
                Buy Now
              </button>
              <button
                onClick={() => toggleCompare(product._id)}
                className="btn-secondary h-11"
              >
                {comparing ? <Check size={16} className="text-accent" /> : <Scale size={16} />}
                {comparing ? 'In Compare' : 'Compare'}
              </button>
            </div>
          </div>

          {/* Delivery & assurance */}
          <div className="mt-6 grid gap-3 rounded-xl border border-line bg-surface/60 p-4 text-xs text-ink-muted sm:grid-cols-3">
            <div className="flex items-start gap-2">
              <Truck size={15} className="mt-0.5 shrink-0 text-accent" />
              <span>Free delivery above ₹999 (3–5 days)</span>
            </div>
            <div className="flex items-start gap-2">
              <RotateCcw size={15} className="mt-0.5 shrink-0 text-accent" />
              <span>7-day hassle-free returns</span>
            </div>
            <div className="flex items-start gap-2">
              <ShieldCheck size={15} className="mt-0.5 shrink-0 text-accent" />
              <span>1-year brand warranty support</span>
            </div>
          </div>

          {/* Quick AI Assistant trigger */}
          <button
            onClick={() => openAssistant(product)}
            className="mt-4 flex w-full items-center justify-between rounded-xl border border-accent-border bg-accent-soft px-4 py-3 text-left text-sm font-medium text-accent transition-colors hover:bg-[#e1efe9]"
          >
            <span className="inline-flex items-center gap-2">
              <Sparkles size={15} />
              Ask ShopMind AI: "Is this worth buying for me?"
            </span>
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* AI Summary Section */}
      <section className="mt-12 rounded-2xl border border-line bg-surface/50 p-6 sm:p-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-soft text-accent">
              <Sparkles size={16} />
            </span>
            <div>
              <h2 className="text-lg font-semibold text-ink">AI Summary</h2>
              <p className="text-xs text-ink-subtle">Synthesized from product specifications and verified customer reviews</p>
            </div>
          </div>
          {aiSummary?.provider && (
            <span className="rounded-full border border-line bg-white px-2.5 py-0.5 text-[11px] font-medium text-ink-muted">
              Engine: {aiSummary.provider}
            </span>
          )}
        </div>

        {aiLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-28 skeleton" />
            ))}
          </div>
        ) : aiSummary ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-line bg-white p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-accent">Best for</p>
              <p className="mt-2 text-sm leading-relaxed text-ink">{aiSummary.bestFor}</p>
            </div>
            <div className="rounded-xl border border-line bg-white p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-accent">Main advantages</p>
              <ul className="mt-2 space-y-1.5 text-sm text-ink">
                {(aiSummary.advantages || []).map((a, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <Check size={14} className="mt-1 shrink-0 text-accent" />
                    <span>{a}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-line bg-white p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-warn">Possible drawbacks</p>
              <ul className="mt-2 space-y-1.5 text-sm text-ink">
                {(aiSummary.drawbacks || []).map((d, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <AlertCircle size={14} className="mt-1 shrink-0 text-warn" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-line bg-white p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">Who should buy it</p>
              <p className="mt-2 text-sm leading-relaxed text-ink">{aiSummary.whoShouldBuy}</p>
            </div>
          </div>
        ) : null}
      </section>

      {/* Specifications */}
      {specEntries.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-xl font-semibold text-ink">Specifications</h2>
          <div className="overflow-hidden rounded-xl border border-line bg-white">
            <dl className="divide-y divide-line">
              {specEntries.map(([k, v]) => (
                <div key={k} className="grid grid-cols-1 gap-1 px-5 py-3.5 text-sm sm:grid-cols-3">
                  <dt className="font-medium text-ink-muted">{k}</dt>
                  <dd className="text-ink sm:col-span-2">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}

      {/* AI Review Insights + Customer Reviews */}
      <section className="mt-12 border-t border-line pt-12">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Left: AI Review Insights */}
          <div className="space-y-5 lg:col-span-5">
            <h2 className="text-xl font-semibold text-ink">AI Review Insights</h2>
            {reviewInsights && (
              <div className="rounded-2xl border border-line bg-white p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-ink-subtle">Overall Sentiment</p>
                    <p className="text-lg font-semibold text-ink">{reviewInsights.overallSentiment}</p>
                  </div>
                  <span className="rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent">
                    {reviewInsights.positivePercent}% positive
                  </span>
                </div>

                {/* Sentiment Bar */}
                {reviewInsights.totalAnalyzed > 0 && (
                  <div className="space-y-1.5">
                    <div className="flex h-2 w-full overflow-hidden rounded-full bg-surface-alt">
                      <div className="bg-accent" style={{ width: `${reviewInsights.positivePercent}%` }} />
                      <div className="bg-[#D0CFC7]" style={{ width: `${reviewInsights.neutralPercent}%` }} />
                      <div className="bg-danger/80" style={{ width: `${reviewInsights.negativePercent}%` }} />
                    </div>
                    <div className="flex justify-between text-[11px] text-ink-subtle">
                      <span>Positive {reviewInsights.positivePercent}%</span>
                      <span>Neutral {reviewInsights.neutralPercent}%</span>
                      <span>Negative {reviewInsights.negativePercent}%</span>
                    </div>
                  </div>
                )}

                <p className="rounded-lg bg-surface p-3.5 text-sm leading-relaxed text-ink">
                  "{reviewInsights.summary}"
                </p>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-accent">
                      <ThumbsUp size={13} />
                      Appreciated features
                    </p>
                    <ul className="space-y-1 text-xs text-ink-muted">
                      {(reviewInsights.appreciatedFeatures || []).map((f) => (
                        <li key={f}>• {f}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-warn">
                      <ThumbsDown size={13} />
                      Common complaints
                    </p>
                    <ul className="space-y-1 text-xs text-ink-muted">
                      {reviewInsights.commonComplaints?.length ? (
                        reviewInsights.commonComplaints.map((c) => <li key={c}>• {c}</li>)
                      ) : (
                        <li>• None recurring so far</li>
                      )}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* Write a Review Form */}
            <form onSubmit={handleReviewSubmit} className="rounded-2xl border border-line bg-surface/50 p-5 space-y-3">
              <h3 className="text-sm font-semibold text-ink">Write a review</h3>
              <div>
                <label className="mb-1 block text-xs text-ink-muted">Your rating</label>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="p-0.5"
                    >
                      <Star
                        size={20}
                        className={
                          star <= reviewRating
                            ? 'fill-[#C88A1E] text-[#C88A1E]'
                            : 'text-line-strong'
                        }
                      />
                    </button>
                  ))}
                </div>
              </div>
              <input
                type="text"
                value={reviewTitle}
                onChange={(e) => setReviewTitle(e.target.value)}
                placeholder="Short headline (optional)"
                className="input-field bg-white"
              />
              <textarea
                rows={3}
                required
                minLength={5}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share what you liked or what could be better..."
                className="input-field bg-white"
              />
              <button type="submit" disabled={submittingReview} className="btn-primary w-full">
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          </div>

          {/* Right: Reviews List */}
          <div className="lg:col-span-7">
            <h2 className="mb-5 text-xl font-semibold text-ink">
              Customer Reviews ({reviews.length})
            </h2>
            {reviews.length === 0 ? (
              <div className="rounded-xl border border-dashed border-line p-10 text-center text-sm text-ink-muted">
                No reviews yet. Be the first to share your experience.
              </div>
            ) : (
              <div className="space-y-4">
                {reviews.map((r) => (
                  <article key={r._id} className="rounded-xl border border-line bg-white p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-surface text-xs font-semibold text-ink">
                          {r.user?.name?.[0]?.toUpperCase() || 'C'}
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-ink">{r.user?.name || 'Customer'}</p>
                          <p className="text-[11px] text-ink-subtle">
                            {formatDate(r.createdAt)}
                            {r.verifiedPurchase ? ' · Verified Purchase' : ''}
                          </p>
                        </div>
                      </div>
                      <RatingStars rating={r.rating} size={13} showValue={false} />
                    </div>
                    {r.title && <h4 className="mt-3 text-sm font-semibold text-ink">{r.title}</h4>}
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{r.comment}</p>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 text-2xl font-semibold tracking-tight text-ink">Related Products</h2>
          <ProductGrid products={related} />
        </section>
      )}

      {/* Frequently Bought Together */}
      {frequentlyBought.length > 0 && (
        <section className="mt-16 border-t border-line pt-12">
          <h2 className="mb-6 text-2xl font-semibold tracking-tight text-ink">Frequently Bought Together</h2>
          <ProductGrid products={frequentlyBought} />
        </section>
      )}
    </div>
  );
};

export default ProductDetailsPage;
