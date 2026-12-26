import User from '../models/User.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import Category from '../models/Category.js';
import { asyncHandler } from '../utils/helpers.js';

export const getAdminDashboard = asyncHandler(async (_req, res) => {
  const [
    totalRevenueAgg,
    totalOrders,
    totalUsers,
    totalProducts,
    pendingOrders,
    lowStockProducts,
    recentOrders,
    recentUsers,
  ] = await Promise.all([
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'Cancelled' } } },
      { $group: { _id: null, revenue: { $sum: '$total' } } },
    ]),
    Order.countDocuments(),
    User.countDocuments({ role: 'customer' }),
    Product.countDocuments(),
    Order.countDocuments({ orderStatus: { $in: ['Pending', 'Confirmed', 'Processing'] } }),
    Product.find({ stock: { $lte: 10 }, isActive: true }).populate('category', 'name').sort({ stock: 1 }).limit(8).lean(),
    Order.find().populate('user', 'name email').sort({ createdAt: -1 }).limit(6).lean(),
    User.find({ role: 'customer' }).sort({ lastLoginAt: -1, createdAt: -1 }).select('name email createdAt lastLoginAt isActive').limit(6).lean(),
  ]);

  const totalRevenue = Math.round(totalRevenueAgg[0]?.revenue || 0);

  // Revenue & orders over time (grouped by date)
  const revenueByDate = await Order.aggregate([
    { $match: { orderStatus: { $ne: 'Cancelled' } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        revenue: { $sum: '$total' },
        orders: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
    { $limit: 14 },
  ]);

  // Top selling products
  const topProducts = await Product.find({ isActive: true })
    .populate('category', 'name')
    .sort({ soldCount: -1 })
    .limit(6)
    .select('name brand price discountPrice soldCount stock rating images category')
    .lean();

  // Category sales aggregation from orders
  const categorySalesRaw = await Order.aggregate([
    { $match: { orderStatus: { $ne: 'Cancelled' } } },
    { $unwind: '$products' },
    {
      $lookup: {
        from: 'products',
        localField: 'products.product',
        foreignField: '_id',
        as: 'prod',
      },
    },
    { $unwind: { path: '$prod', preserveNullAndEmptyArrays: true } },
    {
      $lookup: {
        from: 'categories',
        localField: 'prod.category',
        foreignField: '_id',
        as: 'cat',
      },
    },
    { $unwind: { path: '$cat', preserveNullAndEmptyArrays: true } },
    {
      $group: {
        _id: '$cat.name',
        sales: { $sum: { $multiply: ['$products.price', '$products.quantity'] } },
        units: { $sum: '$products.quantity' },
      },
    },
    { $sort: { sales: -1 } },
  ]);

  const categorySales = categorySalesRaw
    .filter((c) => c._id)
    .map((c) => ({ name: c._id, sales: Math.round(c.sales), units: c.units }));

  // Order status breakdown
  const orderStatusBreakdown = await Order.aggregate([
    { $group: { _id: '$orderStatus', count: { $sum: 1 } } },
  ]);

  res.json({
    success: true,
    stats: {
      totalRevenue,
      totalOrders,
      totalUsers,
      totalProducts,
      pendingOrders,
      lowStockCount: lowStockProducts.length,
    },
    charts: {
      revenueOverTime: revenueByDate.map((d) => ({
        date: d._id.slice(5),
        revenue: Math.round(d.revenue),
        orders: d.orders,
      })),
      categorySales,
      orderStatusBreakdown: orderStatusBreakdown.map((s) => ({ status: s._id, count: s.count })),
    },
    topProducts,
    lowStockProducts,
    recentOrders,
    recentUsers,
  });
});

export const getAdminProducts = asyncHandler(async (req, res) => {
  const { search, stockStatus } = req.query;
  const filter = {};
  if (search) {
    const r = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: r }, { brand: r }, { SKU: r }];
  }
  if (stockStatus === 'low') filter.stock = { $gt: 0, $lte: 10 };
  if (stockStatus === 'out') filter.stock = 0;

  const products = await Product.find(filter)
    .populate('category', 'name slug')
    .sort({ createdAt: -1 })
    .lean();

  res.json({ success: true, products });
});

export const getAdminOrders = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = status && status !== 'all' ? { orderStatus: status } : {};
  const orders = await Order.find(filter)
    .populate('user', 'name email phone')
    .sort({ createdAt: -1 })
    .lean();
  res.json({ success: true, orders });
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { orderStatus, paymentStatus, note } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });

  if (orderStatus) {
    order.orderStatus = orderStatus;
    order.statusHistory.push({
      status: orderStatus,
      note: note || `Status updated to ${orderStatus} by admin`,
    });
    if (orderStatus === 'Delivered' && order.paymentMethod === 'COD') {
      order.paymentStatus = 'Paid';
    }
  }
  if (paymentStatus) order.paymentStatus = paymentStatus;
  await order.save();

  res.json({ success: true, message: 'Order status updated.', order });
});

export const getAdminUsers = asyncHandler(async (_req, res) => {
  const users = await User.find().sort({ createdAt: -1 }).select('-password').lean();
  const orderStats = await Order.aggregate([
    { $match: { orderStatus: { $ne: 'Cancelled' } } },
    { $group: { _id: '$user', orderCount: { $sum: 1 }, totalSpent: { $sum: '$total' } } },
  ]);
  const map = Object.fromEntries(orderStats.map((s) => [String(s._id), s]));

  res.json({
    success: true,
    users: users.map((u) => ({
      ...u,
      orderCount: map[String(u._id)]?.orderCount || 0,
      totalSpent: Math.round(map[String(u._id)]?.totalSpent || 0),
    })),
  });
});

export const updateUserRoleOrStatus = asyncHandler(async (req, res) => {
  const { role, isActive } = req.body;
  const updates = {};
  if (role && ['customer', 'admin'].includes(role)) updates.role = role;
  if (typeof isActive === 'boolean') updates.isActive = isActive;

  const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true }).select('-password');
  if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
  res.json({ success: true, message: 'User updated.', user });
});

export const updateInventoryStock = asyncHandler(async (req, res) => {
  const { stock, featured, bestseller } = req.body;
  const updates = {};
  if (stock !== undefined) updates.stock = Math.max(0, parseInt(stock, 10) || 0);
  if (typeof featured === 'boolean') updates.featured = featured;
  if (typeof bestseller === 'boolean') updates.bestseller = bestseller;

  const product = await Product.findByIdAndUpdate(req.params.id, updates, { new: true }).populate('category', 'name');
  if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });
  res.json({ success: true, message: 'Inventory updated.', product });
});

export const getAdminCategories = asyncHandler(async (_req, res) => {
  const categories = await Category.find().sort({ displayOrder: 1, name: 1 }).lean();
  const counts = await Product.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]);
  const map = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));
  res.json({
    success: true,
    categories: categories.map((c) => ({ ...c, productCount: map[String(c._id)] || 0 })),
  });
});
