import User from '../models/User.js';
import Order from '../models/Order.js';
import Wishlist from '../models/Wishlist.js';
import { asyncHandler } from '../utils/helpers.js';

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, preferences } = req.body;
  const user = await User.findById(req.user._id);
  if (name) user.name = name.trim();
  if (phone !== undefined) user.phone = String(phone).trim();
  if (preferences) {
    user.preferences = {
      ...user.preferences?.toObject?.(),
      ...preferences,
    };
  }
  await user.save();
  res.json({ success: true, message: 'Profile updated.', user: user.toSafeJSON() });
});

export const addAddress = asyncHandler(async (req, res) => {
  const { label, fullName, phone, street, city, state, pincode, isDefault } = req.body;
  const user = await User.findById(req.user._id);
  if (isDefault) {
    user.addresses.forEach((a) => {
      a.isDefault = false;
    });
  }
  user.addresses.push({ label: label || 'Home', fullName, phone, street, city, state, pincode, isDefault: Boolean(isDefault || user.addresses.length === 0) });
  await user.save();
  res.status(201).json({ success: true, message: 'Address saved.', addresses: user.addresses });
});

export const deleteAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  user.addresses = user.addresses.filter((a) => String(a._id) !== req.params.addressId);
  await user.save();
  res.json({ success: true, message: 'Address removed.', addresses: user.addresses });
});

export const getDashboardSummary = asyncHandler(async (req, res) => {
  const [orders, wishlist, user] = await Promise.all([
    Order.find({ user: req.user._id }).sort({ createdAt: -1 }).lean(),
    Wishlist.findOne({ user: req.user._id }).populate('products', 'name slug price discountPrice images brand rating').lean(),
    User.findById(req.user._id)
      .populate({
        path: 'browsingHistory.product',
        select: 'name slug price discountPrice images brand rating reviewCount stock',
      })
      .select('name email phone addresses preferences browsingHistory createdAt')
      .lean(),
  ]);

  const totalSpent = orders
    .filter((o) => o.orderStatus !== 'Cancelled')
    .reduce((sum, o) => sum + (o.total || 0), 0);
  const activeOrders = orders.filter((o) => !['Delivered', 'Cancelled'].includes(o.orderStatus)).length;

  const recentlyViewed = (user?.browsingHistory || [])
    .slice(-6)
    .reverse()
    .map((h) => h.product)
    .filter(Boolean);

  res.json({
    success: true,
    stats: {
      totalOrders: orders.length,
      activeOrders,
      totalSpent: Math.round(totalSpent),
      wishlistCount: wishlist?.products?.length || 0,
      savedAddresses: user?.addresses?.length || 0,
    },
    recentOrders: orders.slice(0, 5),
    recentlyViewed,
  });
});

export const trackProductView = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  if (!productId) return res.json({ success: true });

  const user = await User.findById(req.user._id);
  user.browsingHistory = (user.browsingHistory || []).filter((h) => String(h.product) !== String(productId));
  user.browsingHistory.push({ product: productId, viewedAt: new Date() });
  if (user.browsingHistory.length > 30) {
    user.browsingHistory = user.browsingHistory.slice(-30);
  }
  await user.save({ validateBeforeSave: false });
  res.json({ success: true });
});
