import express from 'express';
import { body } from 'express-validator';
import {
  getProducts,
  getSearchSuggestions,
  getProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/productController.js';
import { protect, authorize } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = express.Router();

router.get('/', getProducts);
router.get('/suggestions', getSearchSuggestions);
router.get('/:slug', getProductBySlug);

router.post(
  '/',
  protect,
  authorize('admin'),
  [
    body('name').trim().notEmpty().withMessage('Product name is required.'),
    body('price').isFloat({ min: 0 }).withMessage('Valid price is required.'),
    body('category').notEmpty().withMessage('Category is required.'),
    body('brand').trim().notEmpty().withMessage('Brand is required.'),
    validateRequest,
  ],
  createProduct
);
router.put('/:id', protect, authorize('admin'), updateProduct);
router.delete('/:id', protect, authorize('admin'), deleteProduct);

export default router;
