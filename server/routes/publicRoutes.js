import express from 'express';
import { body } from 'express-validator';
import { submitContact, subscribeNewsletter } from '../controllers/publicController.js';
import { validateRequest } from '../middleware/validate.js';

const router = express.Router();

router.post(
  '/contact',
  [
    body('name').trim().notEmpty().withMessage('Name is required.'),
    body('email').isEmail().withMessage('Valid email is required.'),
    body('subject').trim().notEmpty().withMessage('Subject is required.'),
    body('message').trim().isLength({ min: 10 }).withMessage('Message must be at least 10 characters.'),
    validateRequest,
  ],
  submitContact
);

router.post(
  '/newsletter',
  [body('email').isEmail().withMessage('Please enter a valid email address.'), validateRequest],
  subscribeNewsletter
);

export default router;
