import express from 'express';
import { body } from 'express-validator';
import {
  updateProfile,
  addAddress,
  deleteAddress,
  getDashboardSummary,
  trackProductView,
} from '../controllers/userController.js';
import { protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = express.Router();
router.use(protect);

router.get('/dashboard', getDashboardSummary);
router.put('/profile', updateProfile);
router.post(
  '/addresses',
  [
    body('fullName').trim().notEmpty().withMessage('Full name is required.'),
    body('phone').trim().isLength({ min: 8 }).withMessage('Valid phone number is required.'),
    body('street').trim().notEmpty().withMessage('Street address is required.'),
    body('city').trim().notEmpty().withMessage('City is required.'),
    body('state').trim().notEmpty().withMessage('State is required.'),
    body('pincode').trim().isLength({ min: 5 }).withMessage('Valid PIN code is required.'),
    validateRequest,
  ],
  addAddress
);
router.delete('/addresses/:addressId', deleteAddress);
router.post('/browsing-history', trackProductView);

export default router;
