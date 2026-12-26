import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import { asyncHandler, calculateCartTotals } from '../utils/helpers.js';

const getPopulatedCart = async (userId, couponCode = '') => {
  let cart = await Cart.findOne({ user: userId }).populate({
    path: 'items.product',
    populate: { path: 'category', select: 'name slug' },
  });
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }
  // Drop any deleted products
  const validItems = cart.items.filter((i) => i.product && i.product.isActive);
  if (validItems.length !== cart.items.length) {
    cart.items = validItems;
    await cart.save();
  }
  const totals = calculateCartTotals(cart.items, couponCode);
  return {
    items: cart.items,
    itemCount: cart.items.reduce((sum, i) => sum + i.quantity, 0),
    ...totals,
  };
};

export const getCart = asyncHandler(async (req, res) => {
  const data = await getPopulatedCart(req.user._id, req.query.coupon);
  res.json({ success: true, cart: data });
});

export const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const qty = Math.max(1, Math.min(20, parseInt(quantity, 10) || 1));

  const product = await Product.findById(productId);
  if (!product || !product.isActive) {
    return res.status(404).json({ success: false, message: 'Product not found.' });
  }
  if (product.stock < 1) {
    return res.status(400).json({ success: false, message: 'This product is currently out of stock.' });
  }

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    cart = new Cart({ user: req.user._id, items: [] });
  }

  const idx = cart.items.findIndex((i) => String(i.product) === String(productId));
  if (idx >= 0) {
    cart.items[idx].quantity = Math.min(product.stock, Math.min(20, cart.items[idx].quantity + qty));
  } else {
    cart.items.push({ product: productId, quantity: Math.min(product.stock, qty) });
  }
  await cart.save();

  const data = await getPopulatedCart(req.user._id);
  res.json({ success: true, message: `${product.name} added to cart.`, cart: data });
});

export const updateCartItem = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const qty = parseInt(req.body.quantity, 10);

  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) return res.status(404).json({ success: false, message: 'Cart not found.' });

  if (!qty || qty <= 0) {
    cart.items = cart.items.filter((i) => String(i.product) !== String(productId));
  } else {
    const product = await Product.findById(productId);
    const maxQty = product ? Math.max(1, Math.min(20, product.stock)) : 10;
    const item = cart.items.find((i) => String(i.product) === String(productId));
    if (item) item.quantity = Math.min(maxQty, qty);
  }
  await cart.save();

  const data = await getPopulatedCart(req.user._id, req.body.coupon);
  res.json({ success: true, cart: data });
});

export const removeFromCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (cart) {
    cart.items = cart.items.filter((i) => String(i.product) !== String(req.params.productId));
    await cart.save();
  }
  const data = await getPopulatedCart(req.user._id);
  res.json({ success: true, message: 'Item removed from cart.', cart: data });
});

export const clearCart = asyncHandler(async (req, res) => {
  await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] }, { upsert: true });
  const data = await getPopulatedCart(req.user._id);
  res.json({ success: true, message: 'Cart cleared.', cart: data });
});
