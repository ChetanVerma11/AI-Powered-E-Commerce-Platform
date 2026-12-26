import Review from '../models/Review.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import { asyncHandler } from '../utils/helpers.js';
import { analyzeSentimentLocal } from '../services/aiService.js';

const refreshProductRating = async (productId) => {
  const agg = await Review.aggregate([
    { $match: { product: productId } },
    { $group: { _id: '$product', avgRating: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  if (agg.length > 0) {
    await Product.findByIdAndUpdate(productId, {
      rating: Number(agg[0].avgRating.toFixed(1)),
      reviewCount: agg[0].count,
    });
  } else {
    await Product.findByIdAndUpdate(productId, { rating: 0, reviewCount: 0 });
  }
};

export const getProductReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ product: req.params.productId })
    .populate('user', 'name')
    .sort({ createdAt: -1 })
    .lean();
  res.json({ success: true, reviews });
});

export const createOrUpdateReview = asyncHandler(async (req, res) => {
  const { productId, rating, title, comment } = req.body;
  const product = await Product.findById(productId);
  if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });

  const hasOrdered = await Order.exists({
    user: req.user._id,
    'products.product': product._id,
    orderStatus: { $ne: 'Cancelled' },
  });

  const sentiment = analyzeSentimentLocal(`${title || ''} ${comment}`, Number(rating));

  const review = await Review.findOneAndUpdate(
    { product: product._id, user: req.user._id },
    {
      rating: Number(rating),
      title: title || '',
      comment,
      verifiedPurchase: Boolean(hasOrdered),
      sentiment,
    },
    { upsert: true, new: true, runValidators: true }
  ).populate('user', 'name');

  await refreshProductRating(product._id);
  res.status(201).json({ success: true, message: 'Review saved.', review });
});

export const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) return res.status(404).json({ success: false, message: 'Review not found.' });

  if (String(review.user) !== String(req.user._id) && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized to delete this review.' });
  }

  const productId = review.product;
  await review.deleteOne();
  await refreshProductRating(productId);
  res.json({ success: true, message: 'Review removed.' });
});
