import 'dotenv/config';
import { connectDB, disconnectDB } from '../config/db.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import Review from '../models/Review.js';
import Order from '../models/Order.js';
import Wishlist from '../models/Wishlist.js';
import { seedCategories, seedProducts, seedReviewTemplates, seedReviewsByCategory } from './seedData.js';
import { analyzeSentimentLocal } from '../services/aiService.js';
import { generateOrderNumber, generateTrackingId } from './helpers.js';

export const runSeed = async ({ forceReset = false } = {}) => {
  const existingProducts = await Product.countDocuments();
  if (existingProducts > 0 && !forceReset) {
    console.log(`[seed] Database already contains ${existingProducts} products. Skipping seed.`);
    return { skipped: true };
  }

  console.log('[seed] Seeding ShopMind AI database...');

  if (forceReset) {
    await Promise.all([
      Category.deleteMany({}),
      Product.deleteMany({}),
      Review.deleteMany({}),
      Order.deleteMany({}),
      Wishlist.deleteMany({}),
      User.deleteMany({ email: { $in: ['admin@shopmind.ai', 'demo@shopmind.ai', 'priya@example.com', 'rohan@example.com', 'ananya@example.com'] } }),
    ]);
  }

  // 1. Categories
  const categoryMap = {};
  for (const cat of seedCategories) {
    const doc = await Category.findOneAndUpdate(
      { slug: cat.slug },
      cat,
      { upsert: true, new: true }
    );
    categoryMap[cat.slug] = doc;
  }

  // 2. Users (passwords read from env or clear local-dev defaults)
  const adminPassword = process.env.DEMO_ADMIN_PASSWORD || 'Admin@12345';
  const demoPassword = process.env.DEMO_CUSTOMER_PASSWORD || 'Demo@12345';

  let adminUser = await User.findOne({ email: 'admin@shopmind.ai' });
  if (!adminUser) {
    adminUser = await User.create({
      name: 'ShopMind Admin',
      email: 'admin@shopmind.ai',
      password: adminPassword,
      role: 'admin',
      phone: '+91 98000 00001',
    });
  }

  let demoUser = await User.findOne({ email: 'demo@shopmind.ai' });
  if (!demoUser) {
    demoUser = await User.create({
      name: 'Aarav Mehta',
      email: 'demo@shopmind.ai',
      password: demoPassword,
      role: 'customer',
      phone: '+91 98765 43210',
      addresses: [
        {
          label: 'Home',
          fullName: 'Aarav Mehta',
          phone: '9876543210',
          street: '42 Indiranagar 100 Feet Road, Apt 3B',
          city: 'Bengaluru',
          state: 'Karnataka',
          pincode: '560038',
          isDefault: true,
        },
      ],
      preferences: {
        favoriteCategories: ['electronics', 'shoes', 'accessories'],
        newsletterSubscribed: true,
      },
    });
  }

  const sampleBuyers = [];
  const buyersMeta = [
    { name: 'Priya Nair', email: 'priya@example.com', city: 'Mumbai', state: 'Maharashtra', pincode: '400050' },
    { name: 'Rohan Kulkarni', email: 'rohan@example.com', city: 'Pune', state: 'Maharashtra', pincode: '411004' },
    { name: 'Ananya Sharma', email: 'ananya@example.com', city: 'Delhi', state: 'Delhi', pincode: '110016' },
  ];
  for (const b of buyersMeta) {
    let u = await User.findOne({ email: b.email });
    if (!u) {
      u = await User.create({
        name: b.name,
        email: b.email,
        password: demoPassword,
        role: 'customer',
        phone: '+91 98111 22334',
        addresses: [
          {
            label: 'Home',
            fullName: b.name,
            phone: '9811122334',
            street: '18 MG Road, Sector 4',
            city: b.city,
            state: b.state,
            pincode: b.pincode,
            isDefault: true,
          },
        ],
      });
    }
    sampleBuyers.push(u);
  }

  // 3. Products
  const createdProducts = [];
  for (const p of seedProducts) {
    const category = categoryMap[p.categorySlug];
    if (!category) continue;
    const { categorySlug, ...rest } = p;
    const doc = await Product.findOneAndUpdate(
      { SKU: rest.SKU },
      { ...rest, category: category._id },
      { upsert: true, new: true }
    );
    createdProducts.push(doc);
  }

  // 4. Seed Reviews matched to each product's category
  const allReviewers = [demoUser, ...sampleBuyers];
  const categorySlugById = Object.fromEntries(
    Object.entries(categoryMap).map(([slug, doc]) => [String(doc._id), slug])
  );
  let reviewTotal = 0;
  for (let i = 0; i < createdProducts.length; i += 1) {
    const product = createdProducts[i];
    const catSlug = categorySlugById[String(product.category)] || '';
    const pool = seedReviewsByCategory[catSlug] || seedReviewTemplates;
    const reviewCountForProduct = Math.min(pool.length, i < 16 ? 3 : 2);
    let ratingSum = 0;
    let actualCount = 0;

    for (let j = 0; j < reviewCountForProduct; j += 1) {
      const reviewer = allReviewers[(i + j) % allReviewers.length];
      const tpl = pool[(j + (i % 2)) % pool.length];
      const sentiment = analyzeSentimentLocal(tpl.comment, tpl.rating);

      try {
        await Review.updateOne(
          { product: product._id, user: reviewer._id },
          {
            $setOnInsert: {
              product: product._id,
              user: reviewer._id,
              rating: tpl.rating,
              title: tpl.title,
              comment: tpl.comment,
              verifiedPurchase: true,
              sentiment,
              helpfulCount: Math.floor(Math.random() * 14) + 1,
            },
          },
          { upsert: true }
        );
        ratingSum += tpl.rating;
        actualCount += 1;
        reviewTotal += 1;
      } catch {
        // Ignore duplicate
      }
    }

    if (actualCount > 0) {
      // Blend realistic review count with average rating
      const avg = Number((ratingSum / actualCount).toFixed(1));
      await Product.findByIdAndUpdate(product._id, {
        rating: avg,
        reviewCount: actualCount,
      });
    }
  }

  // 5. Demo user browsing history & wishlist for immediate personalized AI recs
  const browsedIds = createdProducts.slice(0, 5).map((p) => ({
    product: p._id,
    viewedAt: new Date(Date.now() - Math.random() * 1000 * 60 * 60 * 48),
  }));
  await User.findByIdAndUpdate(demoUser._id, { browsingHistory: browsedIds });
  await Wishlist.findOneAndUpdate(
    { user: demoUser._id },
    { user: demoUser._id, products: [createdProducts[1]._id, createdProducts[10]._id, createdProducts[15]._id] },
    { upsert: true }
  );

  // 6. Seed historical Orders across past 45 days for rich Admin Analytics & Order Tracking
  const existingOrders = await Order.countDocuments();
  if (existingOrders === 0) {
    const statuses = ['Delivered', 'Delivered', 'Delivered', 'Shipped', 'Out for Delivery', 'Processing', 'Confirmed', 'Pending', 'Delivered', 'Delivered', 'Delivered', 'Cancelled'];
    const methods = ['UPI', 'Card', 'NetBanking', 'COD'];

    for (let i = 0; i < 16; i += 1) {
      const buyer = allReviewers[i % allReviewers.length];
      const p1 = createdProducts[(i * 3) % createdProducts.length];
      const p2 = createdProducts[(i * 3 + 5) % createdProducts.length];
      const status = statuses[i % statuses.length];
      const daysAgo = (16 - i) * 3;
      const createdAt = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);

      const items = [p1, ...(i % 2 === 0 ? [p2] : [])].map((prod) => ({
        product: prod._id,
        name: prod.name,
        slug: prod.slug,
        image: prod.images[0] || '',
        brand: prod.brand,
        price: prod.discountPrice || prod.price,
        originalPrice: prod.price,
        quantity: 1 + (i % 2 === 0 && prod === p1 ? 1 : 0),
      }));

      const subtotal = items.reduce((s, it) => s + it.price * it.quantity, 0);
      const shipping = subtotal >= 999 ? 0 : 99;
      const tax = Math.round(subtotal * 0.18);
      const total = subtotal + shipping + tax;
      const addr = buyer.addresses[0] || {
        fullName: buyer.name,
        phone: '9876543210',
        street: '100 Feet Road, Indiranagar',
        city: 'Bengaluru',
        state: 'Karnataka',
        pincode: '560038',
      };

      await Order.create({
        orderNumber: generateOrderNumber(),
        user: buyer._id,
        products: items,
        shippingAddress: {
          fullName: addr.fullName,
          phone: addr.phone,
          address: addr.street,
          city: addr.city,
          state: addr.state,
          pincode: addr.pincode,
        },
        paymentMethod: methods[i % methods.length],
        paymentStatus: status === 'Cancelled' ? 'Refunded' : status === 'Pending' && methods[i % methods.length] === 'COD' ? 'Pending' : 'Paid',
        paymentReference: `PAY-${100000 + i * 73}`,
        orderStatus: status,
        statusHistory: [
          { status: 'Pending', note: 'Order received', updatedAt: createdAt },
          ...(status !== 'Pending' ? [{ status, note: `Updated to ${status}`, updatedAt: new Date(createdAt.getTime() + 86400000) }] : []),
        ],
        subtotal,
        discount: 0,
        shipping,
        tax,
        total,
        trackingId: generateTrackingId(),
        estimatedDelivery: new Date(createdAt.getTime() + 5 * 86400000),
        createdAt,
        updatedAt: createdAt,
      });
    }
  }

  console.log(`[seed] Done! ${Object.keys(categoryMap).length} categories, ${createdProducts.length} products, ${reviewTotal} reviews seeded.`);
  return {
    skipped: false,
    categories: Object.keys(categoryMap).length,
    products: createdProducts.length,
    reviews: reviewTotal,
  };
};

// Allow standalone execution: `npm run seed`
const isDirectRun = process.argv[1] && process.argv[1].endsWith('seed.js');
if (isDirectRun) {
  const forceReset = process.argv.includes('--reset');
  connectDB()
    .then(() => runSeed({ forceReset }))
    .then(() => disconnectDB())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[seed] Failed:', err);
      process.exit(1);
    });
}
