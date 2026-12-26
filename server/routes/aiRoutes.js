import express from 'express';
import {
  aiStatus,
  aiSearch,
  aiChat,
  getChatHistory,
  aiRecommendations,
  aiProductSummary,
  aiReviewInsights,
  aiCompare,
  getRecentSearches,
} from '../controllers/aiController.js';
import { optionalAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/status', aiStatus);
router.post('/search', optionalAuth, aiSearch);
router.post('/chat', optionalAuth, aiChat);
router.get('/chat/:sessionId', optionalAuth, getChatHistory);
router.get('/recommendations', optionalAuth, aiRecommendations);
router.get('/summary/:productId', aiProductSummary);
router.get('/review-insights/:productId', aiReviewInsights);
router.post('/compare', aiCompare);
router.get('/compare', aiCompare);
router.get('/recent-searches', optionalAuth, getRecentSearches);

export default router;
