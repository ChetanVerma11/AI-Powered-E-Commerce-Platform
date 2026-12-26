import Product from '../models/Product.js';
import Category from '../models/Category.js';
import Review from '../models/Review.js';
import Order from '../models/Order.js';
import Wishlist from '../models/Wishlist.js';
import Cart from '../models/Cart.js';
import User from '../models/User.js';
import SearchHistory from '../models/SearchHistory.js';
import Recommendation from '../models/Recommendation.js';
import Conversation from '../models/Conversation.js';
import { formatINR } from '../utils/helpers.js';

// ---------------------------------------------------------------------------
// 1. Optional External LLM Adapter (OpenAI-compatible REST endpoint)
// ---------------------------------------------------------------------------
const hasLLM = () => Boolean(process.env.AI_API_KEY && process.env.AI_API_KEY.trim().length > 10);

const callLLM = async (messages, { temperature = 0.3, maxTokens = 500, jsonMode = false } = {}) => {
  if (!hasLLM()) return null;

  const baseUrl = (process.env.AI_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '');
  const model = process.env.AI_MODEL || 'gpt-4o-mini';

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);

    const body = {
      model,
      messages,
      temperature,
      max_tokens: maxTokens,
    };
    if (jsonMode) {
      body.response_format = { type: 'json_object' };
    }

    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.AI_API_KEY.trim()}`,
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      console.warn(`[ai] Provider returned HTTP ${res.status}, falling back to local engine.`);
      return null;
    }

    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content;
    return content ? content.trim() : null;
  } catch (err) {
    console.warn(`[ai] LLM call failed (${err.message}), using local intelligent engine.`);
    return null;
  }
};

export const getAIProviderStatus = () => ({
  configured: hasLLM(),
  provider: hasLLM() ? process.env.AI_MODEL || 'external-llm' : 'local-nlp-engine',
  mode: hasLLM() ? 'hybrid-llm' : 'deterministic-local',
});

// ---------------------------------------------------------------------------
// 2. Local Sentiment Lexicon
// ---------------------------------------------------------------------------
const POSITIVE_WORDS = [
  'great', 'amazing', 'excellent', 'love', 'loved', 'awesome', 'good', 'best', 'comfortable',
  'smooth', 'fast', 'durable', 'quality', 'worth', 'solid', 'crisp', 'sharp', 'lightweight',
  'battery', 'long-lasting', 'stylish', 'premium', 'clean', 'soft', 'quiet', 'reliable',
  'value', 'superb', 'impressive', 'happy', 'perfect', 'recommend', 'bright', 'sturdy',
  'fitting', 'breathable', 'warm', 'clear', 'balanced', 'punchy', 'responsive', 'spacious',
];

const NEGATIVE_WORDS = [
  'bad', 'poor', 'worst', 'terrible', 'disappointed', 'disappointing', 'weak', 'slow',
  'heavy', 'tight', 'small', 'cheap', 'broken', 'defect', 'defective', 'blurry', 'noisy',
  'loud', 'overheating', 'drain', 'expensive', 'overpriced', 'plastic', 'average', 'mediocre',
  'stiff', 'loose', 'smell', 'scratch', 'scratches', 'lag', 'issue', 'problem', 'delay',
  'mic', 'microphone', 'heating', 'bulky', 'dim', 'thin',
];

export const analyzeSentimentLocal = (text = '', rating = 4) => {
  const tokens = String(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

  let pos = 0;
  let neg = 0;
  for (let i = 0; i < tokens.length; i += 1) {
    const t = tokens[i];
    const prev = tokens[i - 1];
    const negated = prev === 'not' || prev === 'no' || prev === 'never' || prev === "wasn't" || prev === "isn't";
    if (POSITIVE_WORDS.includes(t)) {
      if (negated) neg += 1;
      else pos += 1;
    } else if (NEGATIVE_WORDS.includes(t)) {
      if (negated) pos += 0.5;
      else neg += 1;
    }
  }

  const ratingBias = (Number(rating) - 3) * 0.65;
  const rawScore = (pos - neg + ratingBias) / Math.max(2, pos + neg + 2);
  const normalized = Math.max(0, Math.min(1, 0.5 + rawScore * 0.5));

  if (rating >= 4 && normalized >= 0.48) return { label: 'positive', score: Number(normalized.toFixed(2)) };
  if (rating <= 2 || normalized < 0.38) return { label: 'negative', score: Number(normalized.toFixed(2)) };
  return { label: 'neutral', score: Number(normalized.toFixed(2)) };
};

// ---------------------------------------------------------------------------
// 3. Natural Language Shopping Query Parser
// ---------------------------------------------------------------------------
const CATEGORY_SYNONYMS = {
  electronics: [
    'electronic', 'electronics', 'phone', 'phones', 'smartphone', 'smartphones', 'mobile', 'laptop',
    'laptops', 'headphone', 'headphones', 'earphone', 'earbuds', 'earbud', 'tws', 'headset',
    'speaker', 'speakers', 'smartwatch', 'watch', 'tablet', 'camera', 'monitor', 'keyboard',
    'mouse', 'audio', 'charger', 'powerbank', 'gadget', 'tech',
  ],
  fashion: [
    'fashion', 'shirt', 't-shirt', 'tshirt', 'tee', 'jacket', 'hoodie', 'jeans', 'trouser',
    'trousers', 'pants', 'dress', 'kurta', 'sweater', 'coat', 'apparel', 'clothing', 'wear',
    'outfit', 'denim', 'linen', 'cotton', 'overshirt', 'blazer',
  ],
  shoes: [
    'shoe', 'shoes', 'sneaker', 'sneakers', 'boot', 'boots', 'runner', 'running shoe',
    'loafer', 'loafers', 'sandal', 'footwear', 'trainer', 'trainers', 'kicks', 'slip-on',
  ],
  accessories: [
    'accessory', 'accessories', 'bag', 'backpack', 'wallet', 'belt', 'sunglasses', 'glasses',
    'cap', 'hat', 'watch strap', 'sleeve', 'laptop bag', 'tote', 'crossbody', 'travel bag',
    'bottle', 'flask', 'towel',
  ],
  'home-kitchen': [
    'home', 'kitchen', 'coffee', 'maker', 'kettle', 'lamp', 'desk lamp', 'blender', 'mixer',
    'air purifier', 'purifier', 'cookware', 'pan', 'mug', 'bottle', 'diffuser', 'pillow',
    'bedsheet', 'organizer', 'vacuum', 'appliance',
  ],
  beauty: [
    'beauty', 'skincare', 'skin', 'serum', 'cream', 'moisturizer', 'cleanser', 'sunscreen',
    'face wash', 'shampoo', 'hair', 'perfume', 'fragrance', 'grooming', 'lip balm', 'vitamin c',
  ],
  books: [
    'book', 'books', 'novel', 'reading', 'read', 'biography', 'self-help', 'finance', 'coding book',
    'programming', 'psychology', 'habit', 'fiction', 'non-fiction', 'paperback', 'hardcover',
  ],
  fitness: [
    'fitness', 'gym', 'workout', 'yoga', 'mat', 'dumbbell', 'dumbbells', 'resistance', 'band',
    'protein', 'skipping', 'rope', 'foam roller', 'kettlebell', 'exercise', 'training', 'sport',
  ],
};

const COLOR_LIST = [
  'black', 'white', 'grey', 'gray', 'blue', 'navy', 'green', 'olive', 'brown', 'tan',
  'beige', 'cream', 'silver', 'gold', 'red', 'maroon', 'pink', 'orange', 'yellow', 'charcoal',
];

const USE_CASES = [
  { key: 'gaming', words: ['gaming', 'game', 'gamer', 'esports', 'rtx', 'low latency'] },
  { key: 'coding', words: ['coding', 'programming', 'developer', 'dev', 'software', 'work', 'productivity'] },
  { key: 'college', words: ['college', 'student', 'campus', 'school', 'university', 'daily'] },
  { key: 'running', words: ['running', 'jogging', 'marathon', 'sprint', 'cardio'] },
  { key: 'office', words: ['office', 'formal', 'meeting', 'business', 'professional', 'desk'] },
  { key: 'travel', words: ['travel', 'trip', 'flight', 'commute', 'commuting', 'tour'] },
  { key: 'workout', words: ['gym', 'workout', 'training', 'lifting', 'yoga', 'fitness'] },
  { key: 'gifting', words: ['gift', 'gifting', 'present', 'birthday'] },
  { key: 'reading', words: ['study', 'reading', 'learning'] },
];

const ATTRIBUTES = [
  'wireless', 'bluetooth', 'anc', 'noise cancelling', 'noise-cancelling', 'comfortable',
  'lightweight', 'waterproof', 'breathable', 'leather', 'cotton', 'linen', 'organic',
  'minimalist', 'portable', 'fast charging', 'mechanical', 'ergonomic', 'stainless',
  'polarized', 'matte', 'ceramic', 'vegan', 'durable', 'affordable', 'budget', 'premium',
];

const STOP_WORDS = new Set([
  'i', 'me', 'my', 'need', 'want', 'show', 'find', 'give', 'suggest', 'recommend', 'looking',
  'for', 'a', 'an', 'the', 'with', 'without', 'in', 'on', 'at', 'to', 'of', 'under', 'below',
  'above', 'over', 'less', 'than', 'more', 'between', 'and', 'or', 'around', 'about', 'rs',
  'inr', 'rupees', 'rupee', 'price', 'budget', 'best', 'good', 'great', 'nice', 'top', 'cheap',
  'some', 'any', 'me', 'please', 'can', 'you', 'which', 'what', 'are', 'is', 'that', 'this',
  'these', 'two', 'buy', 'worth', 'should', 'products', 'product', 'items', 'item', 'something',
]);

const parseAmount = (str) => {
  if (!str) return null;
  const cleaned = String(str).toLowerCase().replace(/[,₹\s]/g, '');
  if (cleaned.endsWith('k')) {
    const num = parseFloat(cleaned.slice(0, -1));
    return Number.isFinite(num) ? Math.round(num * 1000) : null;
  }
  const num = parseFloat(cleaned);
  return Number.isFinite(num) ? Math.round(num) : null;
};

export const parseShoppingQuery = (rawQuery = '', categories = [], brands = []) => {
  const query = String(rawQuery || '').trim();
  const lower = query.toLowerCase();

  let minPrice = null;
  let maxPrice = null;

  // Between X and Y
  const betweenMatch = lower.match(/between\s+(?:₹|rs\.?|inr)?\s*([\d,]+(?:\.\d+)?k?)\s+(?:and|to|-)\s+(?:₹|rs\.?|inr)?\s*([\d,]+(?:\.\d+)?k?)/i);
  if (betweenMatch) {
    minPrice = parseAmount(betweenMatch[1]);
    maxPrice = parseAmount(betweenMatch[2]);
  } else {
    // Under / below / less than / upto / max / within
    const maxMatch = lower.match(/(?:under|below|less than|upto|up to|max|maximum|within|budget of|budget)\s*(?:₹|rs\.?|inr)?\s*([\d,]+(?:\.\d+)?k?)/i);
    if (maxMatch) maxPrice = parseAmount(maxMatch[1]);

    // Above / over / more than / min / starting
    const minMatch = lower.match(/(?:above|over|more than|min|minimum|starting from|at least)\s*(?:₹|rs\.?|inr)?\s*([\d,]+(?:\.\d+)?k?)/i);
    if (minMatch) minPrice = parseAmount(minMatch[1]);

    // Around X -> +/- 25%
    if (maxPrice === null && minPrice === null) {
      const aroundMatch = lower.match(/(?:around|about|approx|near)\s*(?:₹|rs\.?|inr)?\s*([\d,]+(?:\.\d+)?k?)/i);
      if (aroundMatch) {
        const val = parseAmount(aroundMatch[1]);
        if (val) {
          minPrice = Math.round(val * 0.7);
          maxPrice = Math.round(val * 1.25);
        }
      }
    }
  }

  // Category detection
  let matchedCategory = null;
  let bestCatHits = 0;
  for (const [slug, words] of Object.entries(CATEGORY_SYNONYMS)) {
    let hits = 0;
    for (const w of words) {
      const regex = new RegExp(`\\b${w.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')}\\b`, 'i');
      if (regex.test(lower)) hits += w.includes(' ') ? 2 : 1;
    }
    if (hits > bestCatHits) {
      bestCatHits = hits;
      matchedCategory = slug;
    }
  }

  const categoryObj = matchedCategory
    ? categories.find((c) => c.slug === matchedCategory)
    : categories.find((c) => lower.includes(c.name.toLowerCase()));

  // Brand detection
  const matchedBrand = brands.find((b) => lower.includes(b.toLowerCase())) || null;

  // Color detection
  const matchedColor = COLOR_LIST.find((c) => new RegExp(`\\b${c}\\b`, 'i').test(lower)) || null;

  // Use-case detection
  const matchedUseCases = [];
  for (const uc of USE_CASES) {
    if (uc.words.some((w) => lower.includes(w))) {
      matchedUseCases.push(uc.key);
    }
  }

  // Attribute detection
  const matchedAttributes = ATTRIBUTES.filter((attr) => lower.includes(attr));

  // Sort intent
  let sortBy = 'relevance';
  if (/(cheapest|lowest price|budget|affordable|low price)/i.test(lower)) sortBy = 'price_asc';
  else if (/(premium|expensive|high end|flagship|luxury)/i.test(lower)) sortBy = 'price_desc';
  else if (/(best rated|top rated|highest rated|popular|bestseller|best)/i.test(lower)) sortBy = 'rating';
  else if (/(new|latest|newest|fresh)/i.test(lower)) sortBy = 'newest';

  // Extract meaningful residual keywords
  const stripped = lower
    .replace(/between\s+(?:₹|rs\.?|inr)?\s*[\d,]+(?:\.\d+)?k?\s+(?:and|to|-)\s+(?:₹|rs\.?|inr)?\s*[\d,]+(?:\.\d+)?k?/gi, ' ')
    .replace(/(?:under|below|less than|upto|up to|max|maximum|within|above|over|more than|around|about)\s*(?:₹|rs\.?|inr)?\s*[\d,]+(?:\.\d+)?k?/gi, ' ')
    .replace(/[^a-z0-9\s-]/g, ' ');

  const keywords = [...new Set(stripped.split(/\s+/).filter((w) => w.length >= 2 && !STOP_WORDS.has(w) && !/^\d+$/.test(w)))];

  // Clean filter display object
  const filters = {};
  if (categoryObj) filters.category = categoryObj.name;
  if (matchedBrand) filters.brand = matchedBrand;
  if (matchedColor) filters.color = matchedColor[0].toUpperCase() + matchedColor.slice(1);
  if (matchedUseCases.length) filters.useCase = matchedUseCases.map((u) => u[0].toUpperCase() + u.slice(1)).join(', ');
  if (maxPrice !== null) filters.maxPrice = maxPrice;
  if (minPrice !== null) filters.minPrice = minPrice;
  if (matchedAttributes.length) filters.preferences = matchedAttributes.slice(0, 3);

  return {
    rawQuery: query,
    categorySlug: categoryObj?.slug || null,
    categoryId: categoryObj?._id || null,
    categoryName: categoryObj?.name || null,
    brand: matchedBrand,
    color: matchedColor,
    useCases: matchedUseCases,
    attributes: matchedAttributes,
    minPrice,
    maxPrice,
    sortBy,
    keywords,
    displayFilters: filters,
  };
};

// Score a single product against parsed query intent
const scoreProductForIntent = (product, parsed) => {
  const effPrice = product.discountPrice && product.discountPrice > 0 && product.discountPrice < product.price
    ? product.discountPrice
    : product.price;

  let score = 0;
  const reasons = [];

  if (parsed.categoryId && String(product.category?._id || product.category) === String(parsed.categoryId)) {
    score += 35;
  }

  if (parsed.brand && product.brand.toLowerCase() === parsed.brand.toLowerCase()) {
    score += 30;
    reasons.push(`by ${product.brand}`);
  }

  const haystack = `${product.name} ${product.shortDescription || ''} ${product.description || ''} ${(product.tags || []).join(' ')} ${(product.colors || []).join(' ')} ${product.brand}`.toLowerCase();

  // Specific product type nouns boost strongly
  const strongHits = [];
  for (const kw of parsed.keywords) {
    if (product.name.toLowerCase().includes(kw)) {
      score += 18;
      strongHits.push(kw);
    } else if ((product.tags || []).some((t) => t.includes(kw))) {
      score += 14;
      strongHits.push(kw);
    } else if (haystack.includes(kw)) {
      score += 6;
    }
  }

  if (parsed.color) {
    const hasColor =
      (product.colors || []).some((c) => c.toLowerCase().includes(parsed.color)) ||
      haystack.includes(parsed.color);
    if (hasColor) {
      score += 16;
      reasons.push(`in ${parsed.color}`);
    }
  }

  for (const uc of parsed.useCases) {
    if (haystack.includes(uc)) {
      score += 16;
      reasons.push(`suited for ${uc}`);
    }
  }

  for (const attr of parsed.attributes) {
    if (haystack.includes(attr)) {
      score += 10;
      if (reasons.length < 3) reasons.push(attr);
    }
  }

  // Budget scoring
  if (parsed.maxPrice !== null) {
    if (effPrice <= parsed.maxPrice) {
      score += 22;
      reasons.push(`within ${formatINR(parsed.maxPrice)}`);
    } else {
      const overRatio = (effPrice - parsed.maxPrice) / parsed.maxPrice;
      if (overRatio <= 0.15) score -= 5;
      else score -= 45;
    }
  }
  if (parsed.minPrice !== null) {
    if (effPrice >= parsed.minPrice) score += 10;
    else score -= 25;
  }

  // Quality boost
  score += (product.rating || 0) * 2.5;
  if (product.bestseller) score += 4;
  if (product.stock > 0) score += 3;
  else score -= 20;

  let reason = '';
  if (reasons.length > 0) {
    reason = `Strong match: ${[...new Set(reasons)].slice(0, 2).join(', ')}`;
  } else if (product.rating >= 4.5) {
    reason = `Top-rated (${product.rating.toFixed(1)}★) in ${product.category?.name || 'its category'}`;
  } else {
    reason = `Matches your "${parsed.rawQuery.slice(0, 32)}" search`;
  }

  return { score, reason, strongHitCount: strongHits.length, effPrice };
};

// ---------------------------------------------------------------------------
// 4. AI Natural Language Search
// ---------------------------------------------------------------------------
export const executeNaturalLanguageSearch = async (rawQuery, userId = null, limit = 16) => {
  const [categories, brands] = await Promise.all([
    Category.find({ isActive: true }).lean(),
    Product.distinct('brand', { isActive: true }),
  ]);

  const parsed = parseShoppingQuery(rawQuery, categories, brands);

  // Pull candidate products (relaxed filter first so we score intelligently)
  const mongoFilter = { isActive: true };
  if (parsed.categoryId) {
    mongoFilter.category = parsed.categoryId;
  }

  let candidates = await Product.find(mongoFilter).populate('category', 'name slug').lean();

  // If category filter was too restrictive, expand to all active products
  if (candidates.length === 0) {
    candidates = await Product.find({ isActive: true }).populate('category', 'name slug').lean();
  }

  let scored = candidates
    .map((p) => {
      const s = scoreProductForIntent(p, parsed);
      return { product: p, ...s };
    })
    .filter((entry) => entry.score > 12);

  // Strictly enforce maxPrice when enough matching items exist
  if (parsed.maxPrice !== null) {
    const withinBudget = scored.filter((e) => e.effPrice <= parsed.maxPrice);
    if (withinBudget.length > 0) {
      scored = withinBudget;
    }
  }

  // Fallback across entire catalog if category constraint prevented keyword hits
  if (scored.length === 0 && parsed.categoryId) {
    const all = await Product.find({ isActive: true }).populate('category', 'name slug').lean();
    scored = all
      .map((p) => ({ product: p, ...scoreProductForIntent(p, parsed) }))
      .filter((entry) => entry.score > 10);
  }

  // Sorting
  if (parsed.sortBy === 'price_asc') {
    scored.sort((a, b) => a.effPrice - b.effPrice || b.score - a.score);
  } else if (parsed.sortBy === 'price_desc') {
    scored.sort((a, b) => b.effPrice - a.effPrice || b.score - a.score);
  } else if (parsed.sortBy === 'rating') {
    scored.sort((a, b) => (b.product.rating || 0) - (a.product.rating || 0) || b.score - a.score);
  } else if (parsed.sortBy === 'newest') {
    scored.sort((a, b) => new Date(b.product.createdAt) - new Date(a.product.createdAt));
  } else {
    scored.sort((a, b) => b.score - a.score || (b.product.rating || 0) - (a.product.rating || 0));
  }

  const budgetExceededNote =
    parsed.maxPrice !== null &&
    scored.length > 0 &&
    scored.every((e) => e.effPrice > parsed.maxPrice);

  const results = scored.slice(0, limit).map((e) => ({
    ...e.product,
    matchScore: Math.min(99, Math.max(45, Math.round(e.score))),
    matchReason: e.reason,
  }));

  // Persist search history
  if (rawQuery && rawQuery.trim().length > 1) {
    SearchHistory.create({
      user: userId || null,
      query: rawQuery.trim(),
      parsedFilters: parsed.displayFilters,
      isAiSearch: true,
      resultCount: results.length,
    }).catch(() => {});
  }

  const filterParts = [];
  if (parsed.categoryName) filterParts.push(`category ${parsed.categoryName}`);
  if (parsed.color) filterParts.push(`color ${parsed.color}`);
  if (parsed.useCases.length) filterParts.push(`use case ${parsed.useCases.join('/')}`);
  if (parsed.maxPrice !== null) filterParts.push(`budget under ${formatINR(parsed.maxPrice)}`);
  if (parsed.minPrice !== null) filterParts.push(`above ${formatINR(parsed.minPrice)}`);

  let summary = '';
  if (results.length === 0) {
    summary = `No exact products matched "${rawQuery}". Try relaxing your budget or exploring related categories.`;
  } else if (budgetExceededNote) {
    summary = `No exact items under ${formatINR(parsed.maxPrice)} — showing the closest alternatives starting from ${formatINR(Math.min(...results.map((r) => r.discountPrice || r.price)))}.`;
  } else if (filterParts.length > 0) {
    summary = `Found ${results.length} matching product${results.length === 1 ? '' : 's'} using ${filterParts.join(', ')}.`;
  } else {
    summary = `Found ${results.length} relevant product${results.length === 1 ? '' : 's'} ranked by relevance and customer ratings.`;
  }

  return {
    query: rawQuery,
    parsedFilters: parsed.displayFilters,
    sortBy: parsed.sortBy,
    summary,
    products: results,
    provider: getAIProviderStatus(),
  };
};

// ---------------------------------------------------------------------------
// 5. AI Review Sentiment Analysis
// ---------------------------------------------------------------------------
const ASPECT_KEYWORDS = {
  'Battery life': ['battery', 'charge', 'charging', 'backup', 'hours'],
  'Comfort & fit': ['comfort', 'comfortable', 'fit', 'fitting', 'soft', 'ergonomic', 'cushion', 'lightweight'],
  'Build quality': ['build', 'quality', 'sturdy', 'durable', 'solid', 'premium', 'material', 'finish'],
  'Sound quality': ['sound', 'audio', 'bass', 'clarity', 'crisp', 'treble', 'anc', 'noise'],
  'Value for money': ['value', 'worth', 'price', 'budget', 'affordable', 'deal', 'money'],
  'Design & look': ['design', 'look', 'looks', 'stylish', 'sleek', 'clean', 'minimal', 'color'],
  'Performance': ['fast', 'speed', 'smooth', 'performance', 'responsive', 'powerful', 'display', 'screen'],
  'Microphone': ['mic', 'microphone', 'call', 'calls', 'voice'],
  'Packaging & delivery': ['delivery', 'packaging', 'shipping', 'box', 'arrived'],
  'Sizing': ['size', 'sizing', 'tight', 'loose', 'small', 'large'],
  'Weight': ['heavy', 'bulky', 'weight', 'thick'],
  'Heat / noise': ['heat', 'heating', 'hot', 'loud', 'fan', 'noisy'],
};

export const analyzeProductReviews = async (product, reviews = []) => {
  if (!reviews || reviews.length === 0) {
    return {
      overallSentiment: 'Positive (early)',
      positivePercent: 0,
      neutralPercent: 0,
      negativePercent: 0,
      totalAnalyzed: 0,
      appreciatedFeatures: product.tags?.slice(0, 3).map((t) => t[0].toUpperCase() + t.slice(1)) || ['Quality'],
      commonComplaints: [],
      pros: ['Clean feature set for its price range', 'Backed by brand warranty'],
      cons: ['No verified customer reviews yet — be the first to review'],
      recommendedFor: `Shoppers looking for a reliable ${product.category?.name || 'item'} around ${formatINR(product.discountPrice || product.price)}.`,
      summary: 'No customer reviews have been posted yet. Once buyers share feedback, AI review insights will highlight real pros and cons automatically.',
      provider: 'local-nlp-engine',
    };
  }

  let positive = 0;
  let neutral = 0;
  let negative = 0;
  const aspectPos = {};
  const aspectNeg = {};

  for (const r of reviews) {
    const sent = r.sentiment?.label || analyzeSentimentLocal(r.comment, r.rating).label;
    if (sent === 'positive') positive += 1;
    else if (sent === 'negative') negative += 1;
    else neutral += 1;

    const sentences = `${r.title || ''}. ${r.comment || ''}`
      .toLowerCase()
      .split(/[.!?;]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const negCue = /\b(could be|slightly better|needs improvement|average|weak|poor|mediocre|wish|disappoint|tight|heavy|bulky|drain|issue|problem|not great|lacks|missing|scratch|stiff|noisy)\b/;

    for (const sentence of sentences) {
      const isComplaintSentence = negCue.test(sentence);
      for (const [aspect, words] of Object.entries(ASPECT_KEYWORDS)) {
        if (words.some((w) => sentence.includes(w))) {
          if (isComplaintSentence || r.rating <= 2) {
            aspectNeg[aspect] = (aspectNeg[aspect] || 0) + 1;
          } else if (r.rating >= 4) {
            aspectPos[aspect] = (aspectPos[aspect] || 0) + 1;
          }
        }
      }
    }
  }

  const total = reviews.length;
  const posPct = Math.round((positive / total) * 100);
  const negPct = Math.round((negative / total) * 100);
  const neuPct = Math.max(0, 100 - posPct - negPct);

  const overallSentiment =
    posPct >= 70 ? 'Mostly Positive' : posPct >= 50 ? 'Positive' : negPct >= 40 ? 'Mixed / Cautious' : 'Balanced';

  const appreciatedFeatures = Object.entries(aspectPos)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([k]) => k);

  const commonComplaints = Object.entries(aspectNeg)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([k]) => k);

  const pros =
    appreciatedFeatures.length > 0
      ? appreciatedFeatures.map((f) => `Buyers praise ${f.toLowerCase()}`)
      : ['Consistent satisfaction across ratings', 'Good overall value for the price'];

  const cons =
    commonComplaints.length > 0
      ? commonComplaints.map((c) => `Some reviewers note ${c.toLowerCase()} could be improved`)
      : ['No recurring complaints reported so far'];

  const summaryParts = [];
  if (appreciatedFeatures.length > 0) {
    summaryParts.push(`Most customers appreciate the ${appreciatedFeatures.slice(0, 2).join(' and ').toLowerCase()}.`);
  } else {
    summaryParts.push(`Overall customer sentiment is ${overallSentiment.toLowerCase()} (${posPct}% positive).`);
  }
  if (commonComplaints.length > 0) {
    summaryParts.push(`A few users mentioned that ${commonComplaints[0].toLowerCase()} could be better.`);
  }

  let summary = summaryParts.join(' ');
  let provider = 'local-nlp-engine';

  if (hasLLM()) {
    const llmReply = await callLLM(
      [
        {
          role: 'system',
          content: 'Summarize e-commerce customer reviews in 2 concise, neutral sentences mentioning what buyers like and any common complaint. No hype, no markdown.',
        },
        {
          role: 'user',
          content: `Product: ${product.name}\nReviews:\n${reviews
            .slice(0, 12)
            .map((r) => `- (${r.rating}/5) ${r.comment}`)
            .join('\n')}`,
        },
      ],
      { maxTokens: 120, temperature: 0.25 }
    );
    if (llmReply) {
      summary = llmReply;
      provider = process.env.AI_MODEL || 'external-llm';
    }
  }

  return {
    overallSentiment,
    positivePercent: posPct,
    neutralPercent: neuPct,
    negativePercent: negPct,
    totalAnalyzed: total,
    appreciatedFeatures: appreciatedFeatures.length ? appreciatedFeatures : ['Value for money', 'Build quality'],
    commonComplaints,
    pros,
    cons,
    recommendedFor: `${product.shortDescription || `Buyers prioritizing ${(appreciatedFeatures[0] || 'overall quality').toLowerCase()}`}`,
    summary,
    provider,
  };
};

// ---------------------------------------------------------------------------
// 6. AI Product Summary
// ---------------------------------------------------------------------------
export const generateProductSummary = async (product, reviews = [], forceRefresh = false) => {
  if (
    !forceRefresh &&
    product.aiSummaryCache &&
    product.aiSummaryCache.bestFor &&
    product.aiSummaryCache.reviewCountAtGen === reviews.length
  ) {
    return {
      ...product.aiSummaryCache,
      cached: true,
      provider: getAIProviderStatus().provider,
    };
  }

  const reviewInsights = await analyzeProductReviews(product, reviews);
  const effPrice = product.discountPrice && product.discountPrice > 0 && product.discountPrice < product.price
    ? product.discountPrice
    : product.price;
  const specsObj = product.specifications instanceof Map
    ? Object.fromEntries(product.specifications)
    : product.specifications || {};
  const specEntries = Object.entries(specsObj).slice(0, 4);

  let bestFor = `${(product.tags || []).slice(0, 2).join(' & ') || product.category?.name || 'Everyday'} shoppers looking for reliable performance under ${formatINR(Math.ceil(effPrice / 500) * 500)}.`;
  bestFor = bestFor[0].toUpperCase() + bestFor.slice(1);

  const advantages = [
    ...specEntries.slice(0, 2).map(([k, v]) => `${k}: ${v}`),
    ...(product.rating >= 4.4 ? [`Strong ${product.rating.toFixed(1)}★ rating from ${product.reviewCount} buyers`] : []),
    ...(product.discountPrice && product.discountPrice < product.price
      ? [`Saves ${formatINR(product.price - product.discountPrice)} (${Math.round(((product.price - product.discountPrice) / product.price) * 100)}% off MRP)`]
      : []),
    ...(reviewInsights.appreciatedFeatures.length
      ? [`Frequently praised for ${reviewInsights.appreciatedFeatures.slice(0, 2).join(' and ').toLowerCase()}`]
      : []),
  ].slice(0, 4);

  const drawbacks =
    reviewInsights.commonComplaints.length > 0
      ? reviewInsights.commonComplaints.map((c) => `${c} receives occasional critique in customer feedback`)
      : [
          product.stock <= 5
            ? 'Limited stock remaining — may sell out quickly'
            : 'No major drawbacks flagged by verified customers so far',
        ];

  const whoShouldBuy = `Ideal for buyers comparing options around ${formatINR(effPrice)} who value ${(reviewInsights.appreciatedFeatures[0] || 'build quality').toLowerCase()} and dependable brand support from ${product.brand}.`;

  let summaryObj = { bestFor, advantages, drawbacks, whoShouldBuy };
  let provider = 'local-nlp-engine';

  if (hasLLM()) {
    const llmText = await callLLM(
      [
        {
          role: 'system',
          content: 'Respond strictly in JSON with keys: bestFor (string), advantages (array of 3-4 short strings), drawbacks (array of 1-3 short strings), whoShouldBuy (string). Be factual and grounded only in the given product data.',
        },
        {
          role: 'user',
          content: JSON.stringify({
            name: product.name,
            brand: product.brand,
            price: effPrice,
            mrp: product.price,
            rating: product.rating,
            description: product.description,
            specifications: specsObj,
            reviewHighlights: reviewInsights.summary,
          }),
        },
      ],
      { jsonMode: true, maxTokens: 320 }
    );
    if (llmText) {
      try {
        const parsed = JSON.parse(llmText);
        if (parsed.bestFor && Array.isArray(parsed.advantages)) {
          summaryObj = {
            bestFor: parsed.bestFor,
            advantages: parsed.advantages.slice(0, 4),
            drawbacks: Array.isArray(parsed.drawbacks) ? parsed.drawbacks.slice(0, 3) : drawbacks,
            whoShouldBuy: parsed.whoShouldBuy || whoShouldBuy,
          };
          provider = process.env.AI_MODEL || 'external-llm';
        }
      } catch {
        // Fallback already populated
      }
    }
  }

  // Save cache asynchronously
  Product.findByIdAndUpdate(product._id, {
    aiSummaryCache: {
      ...summaryObj,
      generatedAt: new Date(),
      reviewCountAtGen: reviews.length,
    },
  }).catch(() => {});

  return {
    ...summaryObj,
    generatedAt: new Date(),
    cached: false,
    provider,
  };
};

// ---------------------------------------------------------------------------
// 7. Personalized AI Recommendation Engine
// ---------------------------------------------------------------------------
export const getPersonalizedRecommendations = async (userId = null, { limit = 8, productId = null } = {}) => {
  const allProducts = await Product.find({ isActive: true }).populate('category', 'name slug').lean();

  // Mode A: Similar products for a Product Details page
  if (productId) {
    const target = allProducts.find((p) => String(p._id) === String(productId));
    if (!target) return { mode: 'popular', reason: 'Popular picks across our catalog', products: allProducts.slice(0, limit) };

    const targetPrice = target.discountPrice || target.price;
    const scored = allProducts
      .filter((p) => String(p._id) !== String(productId))
      .map((p) => {
        let score = 0;
        if (String(p.category?._id) === String(target.category?._id)) score += 45;
        if (p.brand === target.brand) score += 15;
        const sharedTags = (p.tags || []).filter((t) => (target.tags || []).includes(t));
        score += sharedTags.length * 10;
        const pPrice = p.discountPrice || p.price;
        const priceDiffRatio = Math.abs(pPrice - targetPrice) / Math.max(1, targetPrice);
        if (priceDiffRatio <= 0.35) score += 15;
        score += (p.rating || 0) * 3;
        return {
          ...p,
          recommendationReason:
            sharedTags.length > 0
              ? `Similar style & features (${sharedTags.slice(0, 2).join(', ')})`
              : String(p.category?._id) === String(target.category?._id)
              ? `Popular alternative in ${target.category?.name}`
              : 'Complements your selection',
          matchScore: Math.min(98, Math.round(score)),
        };
      })
      .sort((a, b) => b.matchScore - a.matchScore);

    return {
      mode: 'similar',
      reason: `Based on ${target.name}`,
      products: scored.slice(0, limit),
    };
  }

  // Mode B: Personalized for authenticated customer
  if (userId) {
    const [user, orders, wishlist, cart] = await Promise.all([
      User.findById(userId).populate({ path: 'browsingHistory.product', select: 'category brand tags price discountPrice' }).lean(),
      Order.find({ user: userId }).sort({ createdAt: -1 }).limit(10).lean(),
      Wishlist.findOne({ user: userId }).populate('products', 'category brand tags').lean(),
      Cart.findOne({ user: userId }).populate('items.product', 'category brand tags').lean(),
    ]);

    const categoryAffinity = {};
    const brandAffinity = {};
    const tagAffinity = {};
    const seenIds = new Set();
    const purchasedIds = new Set();

    const bump = (productObj, weight) => {
      if (!productObj) return;
      const catId = String(productObj.category?._id || productObj.category || '');
      if (catId) categoryAffinity[catId] = (categoryAffinity[catId] || 0) + weight;
      if (productObj.brand) brandAffinity[productObj.brand] = (brandAffinity[productObj.brand] || 0) + weight * 0.8;
      for (const t of productObj.tags || []) {
        tagAffinity[t] = (tagAffinity[t] || 0) + weight * 0.6;
      }
    };

    for (const h of (user?.browsingHistory || []).slice(-15)) {
      if (h.product) {
        bump(h.product, 3);
        seenIds.add(String(h.product._id));
      }
    }
    for (const w of wishlist?.products || []) {
      bump(w, 6);
      seenIds.add(String(w._id));
    }
    for (const ci of cart?.items || []) {
      bump(ci.product, 5);
      seenIds.add(String(ci.product?._id));
    }
    for (const o of orders || []) {
      for (const item of o.products || []) {
        purchasedIds.add(String(item.product));
        const matched = allProducts.find((p) => String(p._id) === String(item.product));
        if (matched) bump(matched, 7);
      }
    }

    const hasSignals = Object.keys(categoryAffinity).length > 0;
    if (hasSignals) {
      const scored = allProducts
        .filter((p) => !purchasedIds.has(String(p._id)))
        .map((p) => {
          const catId = String(p.category?._id || '');
          let score = 0;
          let reason = 'Trending pick with strong customer ratings';

          if (categoryAffinity[catId]) {
            score += Math.min(45, categoryAffinity[catId] * 4);
            reason = `Matches your interest in ${p.category?.name}`;
          }
          if (brandAffinity[p.brand]) {
            score += Math.min(20, brandAffinity[p.brand] * 3);
            reason = `From ${p.brand}, a brand you've explored`;
          }
          const matchedTags = (p.tags || []).filter((t) => tagAffinity[t]);
          if (matchedTags.length > 0) {
            score += Math.min(25, matchedTags.length * 6);
          }
          if (seenIds.has(String(p._id))) score += 6; // gentle nudge for reconsidered items
          score += (p.rating || 0) * 3.5 + (p.bestseller ? 6 : 0) + (p.featured ? 4 : 0);

          return {
            ...p,
            recommendationReason: reason,
            matchScore: Math.min(99, Math.max(55, Math.round(score))),
          };
        })
        .sort((a, b) => b.matchScore - a.matchScore);

      const picks = scored.slice(0, limit);

      // Persist snapshot
      Recommendation.findOneAndUpdate(
        { user: userId },
        {
          user: userId,
          products: picks.map((p) => ({ product: p._id, score: p.matchScore, reason: p.recommendationReason })),
          context: 'personalized',
          generatedAt: new Date(),
        },
        { upsert: true, new: true }
      ).catch(() => {});

      return {
        mode: 'personalized',
        reason: 'Tailored from your browsing history, wishlist, and order preferences',
        products: picks,
      };
    }
  }

  // Mode C: Guest / cold-start trending diverse picks
  const sorted = [...allProducts].sort(
    (a, b) => (b.bestseller ? 12 : 0) + (b.rating || 0) * 10 + (b.soldCount || 0) * 0.1 - ((a.bestseller ? 12 : 0) + (a.rating || 0) * 10 + (a.soldCount || 0) * 0.1)
  );
  const picked = [];
  const catCount = {};
  for (const p of sorted) {
    const cid = String(p.category?._id || '');
    if ((catCount[cid] || 0) < 2) {
      picked.push({
        ...p,
        recommendationReason: p.bestseller ? 'Popular bestseller' : `Top-rated in ${p.category?.name}`,
        matchScore: Math.min(96, Math.round((p.rating || 4.2) * 19)),
      });
      catCount[cid] = (catCount[cid] || 0) + 1;
    }
    if (picked.length >= limit) break;
  }

  return {
    mode: 'trending',
    reason: 'Trending high-rated picks across popular categories',
    products: picked,
  };
};

// ---------------------------------------------------------------------------
// 8. Smart Product Comparison
// ---------------------------------------------------------------------------
export const compareProducts = async (productIds = []) => {
  const uniqueIds = [...new Set(productIds.filter(Boolean))].slice(0, 4);
  if (uniqueIds.length < 2) {
    const err = new Error('Please select at least 2 products to compare.');
    err.statusCode = 400;
    throw err;
  }

  const products = await Product.find({ _id: { $in: uniqueIds }, isActive: true })
    .populate('category', 'name slug')
    .lean();

  if (products.length < 2) {
    const err = new Error('At least 2 valid products are required for comparison.');
    err.statusCode = 404;
    throw err;
  }

  const specKeys = new Set();
  const formatted = products.map((p) => {
    const specs = p.specifications instanceof Map ? Object.fromEntries(p.specifications) : p.specifications || {};
    Object.keys(specs).forEach((k) => specKeys.add(k));
    const effPrice = p.discountPrice && p.discountPrice > 0 && p.discountPrice < p.price ? p.discountPrice : p.price;
    const discountPct = p.discountPrice && p.discountPrice < p.price ? Math.round(((p.price - p.discountPrice) / p.price) * 100) : 0;
    return {
      ...p,
      effectivePrice: effPrice,
      discountPercent: discountPct,
      specs,
      valueIndex: Number((((p.rating || 4) / Math.max(100, effPrice)) * 10000).toFixed(2)),
    };
  });

  const bestRated = [...formatted].sort((a, b) => (b.rating || 0) - (a.rating || 0) || (b.reviewCount || 0) - (a.reviewCount || 0))[0];
  const lowestPrice = [...formatted].sort((a, b) => a.effectivePrice - b.effectivePrice)[0];
  const bestOverall = [...formatted].sort(
    (a, b) =>
      (b.rating || 0) * 18 + b.discountPercent * 0.4 + (b.stock > 0 ? 5 : -20) -
      ((a.rating || 0) * 18 + a.discountPercent * 0.4 + (a.stock > 0 ? 5 : -20))
  )[0];

  const priceSpread = Math.max(...formatted.map((p) => p.effectivePrice)) - Math.min(...formatted.map((p) => p.effectivePrice));

  let verdict = `If you want the strongest overall balance, go with ${bestOverall.name} (${bestOverall.rating.toFixed(1)}★ at ${formatINR(bestOverall.effectivePrice)}).`;
  if (lowestPrice._id.toString() !== bestOverall._id.toString()) {
    verdict += ` On a tighter budget, ${lowestPrice.name} saves ${formatINR(priceSpread)} while still delivering reliable value.`;
  }
  if (bestRated._id.toString() !== bestOverall._id.toString()) {
    verdict += ` For highest customer satisfaction, ${bestRated.name} leads with ${bestRated.rating.toFixed(1)}★ across ${bestRated.reviewCount} reviews.`;
  }

  let provider = 'local-nlp-engine';
  if (hasLLM()) {
    const llmText = await callLLM(
      [
        {
          role: 'system',
          content: 'You are an objective shopping advisor. In 2-3 clear plain-English sentences, answer "Which one should I buy?" comparing these exact products. No bullet spam, no hype.',
        },
        {
          role: 'user',
          content: JSON.stringify(
            formatted.map((p) => ({
              name: p.name,
              brand: p.brand,
              price: p.effectivePrice,
              rating: p.rating,
              reviews: p.reviewCount,
              specs: p.specs,
            }))
          ),
        },
      ],
      { maxTokens: 160, temperature: 0.25 }
    );
    if (llmText) {
      verdict = llmText;
      provider = process.env.AI_MODEL || 'external-llm';
    }
  }

  return {
    products: formatted,
    specKeys: [...specKeys],
    highlights: {
      bestOverallId: bestOverall._id,
      bestValueId: lowestPrice._id,
      bestRatedId: bestRated._id,
    },
    aiSummary: {
      headline: 'Which one should I buy?',
      verdict,
      bestOverallName: bestOverall.name,
      bestValueName: lowestPrice.name,
      bestRatedName: bestRated.name,
      priceSpread,
      provider,
    },
  };
};

// ---------------------------------------------------------------------------
// 9. Grounded AI Shopping Assistant Chat
// ---------------------------------------------------------------------------
export const chatWithAssistant = async ({ message, sessionId = 'default', userId = null, contextProductId = null }) => {
  const userMessage = String(message || '').trim();
  if (!userMessage) {
    const err = new Error('Please enter a message for the shopping assistant.');
    err.statusCode = 400;
    throw err;
  }

  let conversation = await Conversation.findOne({ sessionId });
  if (!conversation) {
    conversation = new Conversation({
      user: userId || null,
      sessionId,
      title: userMessage.slice(0, 48),
      messages: [],
    });
  } else if (userId && !conversation.user) {
    conversation.user = userId;
  }

  const lower = userMessage.toLowerCase();
  let replyText = '';
  let recommended = [];
  let parsedIntent = null;

  // Intent 1: Product worthiness / question about active product context
  if (contextProductId && /(worth|good|should i buy|review|pros|cons|tell me about|summary)/i.test(lower)) {
    const product = await Product.findById(contextProductId).populate('category', 'name slug').lean();
    if (product) {
      const reviews = await Review.find({ product: product._id }).lean();
      const summary = await generateProductSummary(product, reviews);
      const effPrice = product.discountPrice || product.price;
      replyText = `Here is a quick take on **${product.name}** (${formatINR(effPrice)}, ${product.rating.toFixed(1)}★):\n\nBest for: ${summary.bestFor}\nKey strengths: ${summary.advantages.slice(0, 2).join('; ')}.\nKeep in mind: ${summary.drawbacks[0] || 'No recurring issues reported.'}`;
      recommended = [{ product, reason: 'Currently viewing' }];
      parsedIntent = { intent: 'product_evaluation', product: product.name };
    }
  }

  // Intent 2: Compare intent
  if (!replyText && /\bcompare\b/i.test(lower)) {
    const lastAssistant = [...conversation.messages].reverse().find((m) => m.recommendedProducts?.length >= 2);
    if (lastAssistant) {
      const ids = lastAssistant.recommendedProducts.slice(0, 3).map((r) => r.product);
      const comp = await compareProducts(ids);
      replyText = `${comp.aiSummary.verdict}\n\nYou can also open the side-by-side comparison table to inspect every spec.`;
      recommended = comp.products.map((p) => ({
        product: p,
        reason:
          String(p._id) === String(comp.highlights.bestOverallId)
            ? 'Best overall balance'
            : String(p._id) === String(comp.highlights.bestValueId)
            ? 'Lowest price option'
            : 'Highest rated',
      }));
      parsedIntent = { intent: 'comparison', count: comp.products.length };
    } else {
      const searchRes = await executeNaturalLanguageSearch(userMessage.replace(/compare/gi, ''), userId, 3);
      if (searchRes.products.length >= 2) {
        const comp = await compareProducts(searchRes.products.slice(0, 2).map((p) => p._id));
        replyText = comp.aiSummary.verdict;
        recommended = comp.products.map((p) => ({ product: p, reason: 'Matched for comparison' }));
        parsedIntent = { intent: 'comparison', filters: searchRes.parsedFilters };
      }
    }
  }

  // Intent 3: General discovery / budget / category / use-case query
  if (!replyText) {
    const searchRes = await executeNaturalLanguageSearch(userMessage, userId, 4);
    parsedIntent = { intent: 'product_search', filters: searchRes.parsedFilters };

    if (searchRes.products.length > 0) {
      recommended = searchRes.products.map((p) => ({
        product: p,
        reason: p.matchReason || `${p.rating.toFixed(1)}★ rated option`,
      }));
      replyText = searchRes.summary;
      if (searchRes.products.length >= 2) {
        const cheapest = [...searchRes.products].sort(
          (a, b) => (a.discountPrice || a.price) - (b.discountPrice || b.price)
        )[0];
        replyText += ` Best value pick here is ${cheapest.name} at ${formatINR(cheapest.discountPrice || cheapest.price)}.`;
      }
    } else {
      const popular = await getPersonalizedRecommendations(userId, { limit: 4 });
      recommended = popular.products.map((p) => ({
        product: p,
        reason: p.recommendationReason,
      }));
      replyText = `I couldn't find an exact match for "${userMessage}". Here are popular alternatives from our catalog that you might like.`;
    }
  }

  // Optional LLM phrasing refinement — strictly grounded to the DB products fetched above
  if (hasLLM() && recommended.length > 0) {
    const groundedList = recommended.map((r) => ({
      name: r.product.name,
      brand: r.product.brand,
      price: r.product.discountPrice || r.product.price,
      rating: r.product.rating,
      reason: r.reason,
    }));
    const llmReply = await callLLM(
      [
        {
          role: 'system',
          content:
            'You are ShopMind AI, a concise, helpful retail shopping assistant. Answer in 2-3 natural sentences using ONLY the exact products provided in the JSON list below. Never invent new products or fake prices. Do not use exaggerated hype.',
        },
        {
          role: 'user',
          content: `Customer asked: "${userMessage}"\nAvailable matching products:\n${JSON.stringify(groundedList)}`,
        },
      ],
      { maxTokens: 160, temperature: 0.3 }
    );
    if (llmReply) {
      replyText = llmReply;
    }
  }

  conversation.messages.push(
    { role: 'user', content: userMessage },
    {
      role: 'assistant',
      content: replyText,
      parsedIntent,
      recommendedProducts: recommended.map((r) => ({
        product: r.product._id,
        reason: r.reason,
      })),
    }
  );
  // Keep latest 30 messages
  if (conversation.messages.length > 30) {
    conversation.messages = conversation.messages.slice(-30);
  }
  await conversation.save();

  return {
    sessionId: conversation.sessionId,
    reply: replyText,
    parsedIntent,
    recommendedProducts: recommended.map((r) => ({
      product: r.product,
      reason: r.reason,
    })),
    provider: getAIProviderStatus(),
  };
};
