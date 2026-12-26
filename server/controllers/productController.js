import Product from '../models/Product.js';
import Category from '../models/Category.js';
import Review from '../models/Review.js';
import { asyncHandler, slugify } from '../utils/helpers.js';

export const getProducts = asyncHandler(async (req, res) => {
  const {
    search,
    category,
    brand,
    minPrice,
    maxPrice,
    minRating,
    inStock,
    featured,
    bestseller,
    newArrival,
    onSale,
    sort = 'popular',
    page = 1,
    limit = 12,
  } = req.query;

  const filter = { isActive: true };

  if (search && search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: regex }, { brand: regex }, { shortDescription: regex }, { tags: regex }];
  }

  if (category && category !== 'all') {
    const cat = await Category.findOne({ $or: [{ slug: category }, ...(category.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: category }] : [])] });
    if (cat) filter.category = cat._id;
    else return res.json({ success: true, products: [], pagination: { page: 1, pages: 0, total: 0 }, brands: [] });
  }

  if (brand && brand !== 'all') {
    const brandList = String(brand).split(',').map((b) => b.trim()).filter(Boolean);
    if (brandList.length > 0) filter.brand = { $in: brandList };
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    const priceCond = {};
    if (minPrice !== undefined && minPrice !== '') priceCond.$gte = Number(minPrice);
    if (maxPrice !== undefined && maxPrice !== '') priceCond.$lte = Number(maxPrice);
    if (Object.keys(priceCond).length > 0) {
      filter.$and = filter.$and || [];
      filter.$and.push({
        $or: [
          { discountPrice: { $ne: null, ...priceCond } },
          { discountPrice: null, price: priceCond },
        ],
      });
    }
  }

  if (minRating && Number(minRating) > 0) {
    filter.rating = { $gte: Number(minRating) };
  }

  if (inStock === 'true') {
    filter.stock = { $gt: 0 };
  }

  if (featured === 'true') filter.featured = true;
  if (bestseller === 'true') filter.bestseller = true;
  if (newArrival === 'true') filter.isNewArrival = true;
  if (onSale === 'true') {
    filter.discountPrice = { $ne: null, $gt: 0 };
  }

  let sortSpec = { soldCount: -1, rating: -1 };
  switch (sort) {
    case 'price_asc':
      sortSpec = { discountPrice: 1, price: 1 };
      break;
    case 'price_desc':
      sortSpec = { discountPrice: -1, price: -1 };
      break;
    case 'rating':
      sortSpec = { rating: -1, reviewCount: -1 };
      break;
    case 'newest':
      sortSpec = { createdAt: -1 };
      break;
    case 'popular':
    default:
      sortSpec = { bestseller: -1, soldCount: -1, rating: -1 };
      break;
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(48, Math.max(1, parseInt(limit, 10) || 12));
  const skip = (pageNum - 1) * limitNum;

  const [products, total, brands] = await Promise.all([
    Product.find(filter).populate('category', 'name slug').sort(sortSpec).skip(skip).limit(limitNum).lean(),
    Product.countDocuments(filter),
    Product.distinct('brand', { isActive: true }),
  ]);

  res.json({
    success: true,
    products,
    brands: brands.sort(),
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      pages: Math.ceil(total / limitNum),
    },
  });
});

export const getSearchSuggestions = asyncHandler(async (req, res) => {
  const q = String(req.query.q || '').trim();
  if (!q) {
    const popular = await Product.find({ isActive: true, bestseller: true })
      .select('name slug brand price discountPrice images')
      .limit(5)
      .lean();
    return res.json({
      success: true,
      products: popular,
      suggestions: [
        'wireless headphones under ₹3000 for gaming',
        'comfortable black shoes for college under 2000',
        'laptop for coding',
        'phones under ₹20,000',
      ],
    });
  }

  const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  const products = await Product.find({
    isActive: true,
    $or: [{ name: regex }, { brand: regex }, { tags: regex }],
  })
    .select('name slug brand price discountPrice images rating')
    .limit(6)
    .lean();

  const smartPrompts = [
    `${q} under ₹2,000`,
    `Best ${q} with top ratings`,
    `Budget ${q} for daily use`,
    `Compare top ${q} options`,
  ];

  res.json({ success: true, products, suggestions: smartPrompts });
});

export const getProductBySlug = asyncHandler(async (req, res) => {
  const param = req.params.slug;
  const query = param.match(/^[0-9a-fA-F]{24}$/) ? { _id: param } : { slug: param };
  const product = await Product.findOne(query).populate('category', 'name slug description').lean();

  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found.' });
  }

  const [reviews, related, frequentlyBought] = await Promise.all([
    Review.find({ product: product._id }).populate('user', 'name').sort({ createdAt: -1 }).lean(),
    Product.find({ isActive: true, category: product.category?._id, _id: { $ne: product._id } })
      .populate('category', 'name slug')
      .sort({ rating: -1 })
      .limit(4)
      .lean(),
    Product.find({ isActive: true, category: { $ne: product.category?._id }, bestseller: true })
      .populate('category', 'name slug')
      .sort({ soldCount: -1 })
      .limit(3)
      .lean(),
  ]);

  res.json({
    success: true,
    product,
    reviews,
    related,
    frequentlyBought,
  });
});

export const createProduct = asyncHandler(async (req, res) => {
  const data = { ...req.body };
  if (!data.slug) data.slug = `${slugify(data.name)}-${Math.floor(100 + Math.random() * 900)}`;
  if (!data.SKU) data.SKU = `SM-${Date.now().toString().slice(-6)}`;
  if (typeof data.tags === 'string') {
    data.tags = data.tags.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean);
  }
  if (typeof data.colors === 'string') {
    data.colors = data.colors.split(',').map((c) => c.trim()).filter(Boolean);
  }
  if (typeof data.images === 'string') {
    data.images = data.images.split('\n').map((u) => u.trim()).filter(Boolean);
  }

  const product = await Product.create(data);
  const populated = await Product.findById(product._id).populate('category', 'name slug');
  res.status(201).json({ success: true, message: 'Product created successfully.', product: populated });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const data = { ...req.body };
  if (typeof data.tags === 'string') {
    data.tags = data.tags.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean);
  }
  if (typeof data.colors === 'string') {
    data.colors = data.colors.split(',').map((c) => c.trim()).filter(Boolean);
  }
  if (typeof data.images === 'string') {
    data.images = data.images.split('\n').map((u) => u.trim()).filter(Boolean);
  }

  const product = await Product.findByIdAndUpdate(req.params.id, data, {
    new: true,
    runValidators: true,
  }).populate('category', 'name slug');

  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found.' });
  }
  res.json({ success: true, message: 'Product updated successfully.', product });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found.' });
  }
  await Review.deleteMany({ product: req.params.id });
  res.json({ success: true, message: 'Product deleted successfully.' });
});
