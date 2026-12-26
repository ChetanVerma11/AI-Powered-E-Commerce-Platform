import express from 'express';
import { body } from 'express-validator';
import { getProductReviews, createOrUpdateReview, deleteReview } from '../controllers/reviewController.js';
import { protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = express.Router();

router.get('/product/:productId', getProductReviews);
router.post(
  '/',
  protect,
  [
    body('productId').notEmpty().withMessage('Product ID is required.'),
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5.'),
    body('comment').trim().isLength({ min: 5 }).withMessage('Please write at least 5 characters.'),
    validateRequest,
  ],
  createOrUpdateReview
);
router.delete('/:id', protect, deleteReview);

export default router;
