import Product from '../models/Product.js';
import Review from '../models/Review.js';
import SearchHistory from '../models/SearchHistory.js';
import Conversation from '../models/Conversation.js';
import { asyncHandler } from '../utils/helpers.js';
import {
  chatWithAssistant,
  compareProducts,
  executeNaturalLanguageSearch,
  generateProductSummary,
  analyzeProductReviews,
  getPersonalizedRecommendations,
  getAIProviderStatus,
} from '../services/aiService.js';

export const aiStatus = asyncHandler(async (_req, res) => {
  res.json({ success: true, ...getAIProviderStatus() });
});

export const aiSearch = asyncHandler(async (req, res) => {
  const query = req.body.query || req.query.q || '';
  if (!String(query).trim()) {
    return res.status(400).json({ success: false, message: 'Please enter a search query.' });
  }
  const result = await executeNaturalLanguageSearch(query, req.user?._id || null, Number(req.body.limit) || 20);
  res.json({ success: true, ...result });
});

export const aiChat = asyncHandler(async (req, res) => {
  const { message, sessionId, contextProductId } = req.body;
  const result = await chatWithAssistant({
    message,
    sessionId: sessionId || `sess-${req.user?._id || 'guest'}`,
    userId: req.user?._id || null,
    contextProductId: contextProductId || null,
  });
  res.json({ success: true, ...result });
});

export const getChatHistory = asyncHandler(async (req, res) => {
  const { sessionId } = req.params;
  const conv = await Conversation.findOne({ sessionId })
    .populate({
      path: 'messages.recommendedProducts.product',
      select: 'name slug brand price discountPrice images rating reviewCount stock',
    })
    .lean();

  res.json({
    success: true,
    sessionId,
    messages: conv?.messages || [],
  });
});

export const aiRecommendations = asyncHandler(async (req, res) => {
  const limit = Math.min(20, Math.max(2, parseInt(req.query.limit, 10) || 8));
  const productId = req.query.productId || null;
  const result = await getPersonalizedRecommendations(req.user?._id || null, { limit, productId });
  res.json({ success: true, ...result });
});

export const aiProductSummary = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.productId).populate('category', 'name slug').lean();
  if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });
  const reviews = await Review.find({ product: product._id }).lean();
  const force = req.query.refresh === 'true';
  const summary = await generateProductSummary(product, reviews, force);
  res.json({ success: true, summary });
});

export const aiReviewInsights = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.productId).populate('category', 'name slug').lean();
  if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });
  const reviews = await Review.find({ product: product._id }).lean();
  const insights = await analyzeProductReviews(product, reviews);
  res.json({ success: true, insights });
});

export const aiCompare = asyncHandler(async (req, res) => {
  const productIds = req.body.productIds || (req.query.ids ? String(req.query.ids).split(',') : []);
  const comparison = await compareProducts(productIds);
  res.json({ success: true, ...comparison });
});

export const getRecentSearches = asyncHandler(async (req, res) => {
  const filter = req.user ? { user: req.user._id } : {};
  const recent = await SearchHistory.find(filter).sort({ createdAt: -1 }).limit(8).lean();
  const uniqueQueries = [...new Set(recent.map((r) => r.query))].slice(0, 6);
  res.json({ success: true, searches: uniqueQueries });
});
