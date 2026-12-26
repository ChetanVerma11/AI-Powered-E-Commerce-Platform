import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import {
  asyncHandler,
  calculateCartTotals,
  generateOrderNumber,
  generateTrackingId,
} from '../utils/helpers.js';

export const createOrder = asyncHandler(async (req, res) => {
  const { shippingAddress, paymentMethod = 'Card', couponCode = '' } = req.body;

  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
  if (!cart || cart.items.length === 0) {
    return res.status(400).json({ success: false, message: 'Your cart is empty.' });
  }

  const orderItems = [];
  for (const item of cart.items) {
    const product = item.product;
    if (!product || !product.isActive) continue;
    if (product.stock < item.quantity) {
      return res.status(400).json({
        success: false,
        message: `Insufficient stock for ${product.name}. Only ${product.stock} left.`,
      });
    }
    const effPrice =
      product.discountPrice && product.discountPrice > 0 && product.discountPrice < product.price
        ? product.discountPrice
        : product.price;
    orderItems.push({
      product: product._id,
      name: product.name,
      slug: product.slug,
      image: product.images?.[0] || '',
      brand: product.brand,
      price: effPrice,
      originalPrice: product.price,
      quantity: item.quantity,
    });
  }

  if (orderItems.length === 0) {
    return res.status(400).json({ success: false, message: 'No valid items available to order.' });
  }

  const totals = calculateCartTotals(cart.items, couponCode);
  const isCOD = paymentMethod === 'COD';
  const orderNumber = generateOrderNumber();

  const order = await Order.create({
    orderNumber,
    user: req.user._id,
    products: orderItems,
    shippingAddress,
    paymentMethod,
    paymentStatus: isCOD ? 'Pending' : 'Paid',
    paymentReference: isCOD ? 'COD-DUE' : `MOCKPAY-${Date.now()}`,
    orderStatus: isCOD ? 'Pending' : 'Confirmed',
    statusHistory: [
      { status: isCOD ? 'Pending' : 'Confirmed', note: isCOD ? 'Order placed (Cash on Delivery)' : 'Payment verified (MockPay sandbox)' },
    ],
    subtotal: totals.subtotal,
    discount: totals.couponDiscount,
    shipping: totals.shipping,
    tax: totals.tax,
    total: totals.total,
    couponCode: totals.couponCode,
    trackingId: generateTrackingId(),
    estimatedDelivery: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
  });

  // Update stock & sold counts
  await Promise.all(
    orderItems.map((it) =>
      Product.findByIdAndUpdate(it.product, {
        $inc: { stock: -it.quantity, soldCount: it.quantity },
      })
    )
  );

  // Clear cart
  cart.items = [];
  await cart.save();

  res.status(201).json({
    success: true,
    message: 'Order placed successfully!',
    order,
  });
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 }).lean();
  res.json({ success: true, orders });
});

export const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email phone').lean();
  if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });

  const isOwner = String(order.user?._id || order.user) === String(req.user._id);
  if (!isOwner && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized to view this order.' });
  }

  res.json({ success: true, order });
});

export const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });

  if (String(order.user) !== String(req.user._id) && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized to cancel this order.' });
  }
  if (['Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'].includes(order.orderStatus)) {
    return res.status(400).json({ success: false, message: `Order cannot be cancelled once it is ${order.orderStatus}.` });
  }

  order.orderStatus = 'Cancelled';
  if (order.paymentStatus === 'Paid') order.paymentStatus = 'Refunded';
  order.statusHistory.push({ status: 'Cancelled', note: req.body.reason || 'Cancelled by customer' });
  await order.save();

  // Restore inventory
  await Promise.all(
    order.products.map((it) =>
      Product.findByIdAndUpdate(it.product, {
        $inc: { stock: it.quantity, soldCount: -it.quantity },
      })
    )
  );

  res.json({ success: true, message: 'Order cancelled and inventory restored.', order });
});
