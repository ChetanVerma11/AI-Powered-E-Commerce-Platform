import express from 'express';
import { getWishlist, toggleWishlist, removeFromWishlist, moveToCart } from '../controllers/wishlistController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

router.get('/', getWishlist);
router.post('/toggle', toggleWishlist);
router.post('/:productId/move-to-cart', moveToCart);
router.delete('/:productId', removeFromWishlist);

export default router;
