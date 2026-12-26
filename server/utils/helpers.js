import jwt from 'jsonwebtoken';

export const getJwtSecret = () => {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length >= 16) {
    return process.env.JWT_SECRET;
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET must be set in production environment');
  }
  return 'shopmind-ai-local-dev-secret-change-in-production';
};

export const generateToken = (userId, role) => {
  return jwt.sign({ id: userId, role }, getJwtSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

export const slugify = (text = '') =>
  String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');

export const generateOrderNumber = () => {
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `SM-${datePart}-${rand}`;
};

export const generateTrackingId = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = 'TRK';
  for (let i = 0; i < 9; i += 1) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
};

export const calculateCartTotals = (items = [], couponCode = '') => {
  let subtotal = 0;
  let originalSubtotal = 0;

  for (const item of items) {
    const product = item.product;
    if (!product) continue;
    const qty = Number(item.quantity) || 1;
    const orig = Number(product.price) || 0;
    const eff =
      product.discountPrice && product.discountPrice > 0 && product.discountPrice < orig
        ? Number(product.discountPrice)
        : orig;
    originalSubtotal += orig * qty;
    subtotal += eff * qty;
  }

  const productDiscount = Math.max(0, originalSubtotal - subtotal);
  let couponDiscount = 0;
  const code = String(couponCode || '').trim().toUpperCase();
  if (code === 'SHOPMIND10') {
    couponDiscount = Math.round(subtotal * 0.1);
  } else if (code === 'WELCOME500' && subtotal >= 2500) {
    couponDiscount = 500;
  } else if (code === 'FIRST15' && subtotal >= 1500) {
    couponDiscount = Math.min(1500, Math.round(subtotal * 0.15));
  }

  const afterCoupon = Math.max(0, subtotal - couponDiscount);
  const shipping = afterCoupon === 0 || afterCoupon >= 999 ? 0 : 99;
  const tax = Math.round(afterCoupon * 0.18 * 100) / 100; // 18% GST representation
  const total = Math.round((afterCoupon + shipping + tax) * 100) / 100;

  return {
    originalSubtotal: Math.round(originalSubtotal * 100) / 100,
    subtotal: Math.round(subtotal * 100) / 100,
    productDiscount: Math.round(productDiscount * 100) / 100,
    couponDiscount: Math.round(couponDiscount * 100) / 100,
    discount: Math.round((productDiscount + couponDiscount) * 100) / 100,
    couponCode: couponDiscount > 0 ? code : '',
    shipping,
    tax,
    total,
  };
};

export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

export const formatINR = (num) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(num) || 0);
};
