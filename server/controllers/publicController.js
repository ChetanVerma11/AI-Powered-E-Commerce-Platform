import ContactMessage from '../models/ContactMessage.js';
import Newsletter from '../models/Newsletter.js';
import { asyncHandler } from '../utils/helpers.js';

export const submitContact = asyncHandler(async (req, res) => {
  const { name, email, subject, message } = req.body;
  const entry = await ContactMessage.create({ name, email, subject, message });
  res.status(201).json({
    success: true,
    message: 'Thanks for reaching out! Our team will respond within 24 hours.',
    id: entry._id,
  });
});

export const subscribeNewsletter = asyncHandler(async (req, res) => {
  const { email } = req.body;
  await Newsletter.findOneAndUpdate(
    { email: email.toLowerCase() },
    { email: email.toLowerCase(), active: true },
    { upsert: true, new: true }
  );
  res.status(201).json({
    success: true,
    message: 'Subscribed! You will receive new drops and member offers.',
  });
});
