import express from 'express';
import { body } from 'express-validator';
import { createOrder, getMyOrders, getOrderById, cancelOrder } from '../controllers/orderController.js';
import { protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = express.Router();
router.use(protect);

router.get('/', getMyOrders);
router.post(
  '/',
  [
    body('shippingAddress.fullName').trim().notEmpty().withMessage('Full name is required.'),
    body('shippingAddress.phone').trim().notEmpty().withMessage('Phone number is required.'),
    body('shippingAddress.address').trim().notEmpty().withMessage('Shipping address is required.'),
    body('shippingAddress.city').trim().notEmpty().withMessage('City is required.'),
    body('shippingAddress.state').trim().notEmpty().withMessage('State is required.'),
    body('shippingAddress.pincode').trim().notEmpty().withMessage('PIN code is required.'),
    validateRequest,
  ],
  createOrder
);
router.get('/:id', getOrderById);
router.put('/:id/cancel', cancelOrder);

export default router;
