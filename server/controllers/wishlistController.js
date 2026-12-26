import Wishlist from '../models/Wishlist.js';
import Product from '../models/Product.js';
import Cart from '../models/Cart.js';
import { asyncHandler } from '../utils/helpers.js';

const loadWishlist = async (userId) => {
  let wl = await Wishlist.findOne({ user: userId }).populate({
    path: 'products',
    populate: { path: 'category', select: 'name slug' },
  });
  if (!wl) {
    wl = await Wishlist.create({ user: userId, products: [] });
  }
  return wl.products.filter((p) => p && p.isActive);
};

export const getWishlist = asyncHandler(async (req, res) => {
  const products = await loadWishlist(req.user._id);
  res.json({ success: true, products, count: products.length });
});

export const toggleWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  const product = await Product.findById(productId);
  if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });

  let wl = await Wishlist.findOne({ user: req.user._id });
  if (!wl) wl = new Wishlist({ user: req.user._id, products: [] });

  const exists = wl.products.some((id) => String(id) === String(productId));
  if (exists) {
    wl.products = wl.products.filter((id) => String(id) !== String(productId));
  } else {
    wl.products.push(productId);
  }
  await wl.save();

  const products = await loadWishlist(req.user._id);
  res.json({
    success: true,
    added: !exists,
    message: exists ? 'Removed from wishlist.' : 'Saved to wishlist.',
    products,
    count: products.length,
  });
});

export const removeFromWishlist = asyncHandler(async (req, res) => {
  await Wishlist.findOneAndUpdate(
    { user: req.user._id },
    { $pull: { products: req.params.productId } }
  );
  const products = await loadWishlist(req.user._id);
  res.json({ success: true, message: 'Removed from wishlist.', products, count: products.length });
});

export const moveToCart = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const product = await Product.findById(productId);
  if (!product || product.stock < 1) {
    return res.status(400).json({ success: false, message: 'Product is out of stock.' });
  }

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) cart = new Cart({ user: req.user._id, items: [] });
  const existing = cart.items.find((i) => String(i.product) === String(productId));
  if (existing) existing.quantity = Math.min(product.stock, existing.quantity + 1);
  else cart.items.push({ product: productId, quantity: 1 });
  await cart.save();

  await Wishlist.findOneAndUpdate({ user: req.user._id }, { $pull: { products: productId } });
  const products = await loadWishlist(req.user._id);
  res.json({ success: true, message: 'Moved to cart.', products, count: products.length });
});
