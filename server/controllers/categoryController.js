import Category from '../models/Category.js';
import Product from '../models/Product.js';
import { asyncHandler, slugify } from '../utils/helpers.js';

export const getCategories = asyncHandler(async (_req, res) => {
  const categories = await Category.find({ isActive: true }).sort({ displayOrder: 1, name: 1 }).lean();
  const counts = await Product.aggregate([
    { $match: { isActive: true } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
  ]);
  const countMap = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));

  res.json({
    success: true,
    categories: categories.map((cat) => ({
      ...cat,
      productCount: countMap[String(cat._id)] || 0,
    })),
  });
});

export const createCategory = asyncHandler(async (req, res) => {
  const { name, description, image, icon, displayOrder } = req.body;
  const slug = slugify(name);
  const category = await Category.create({ name, slug, description, image, icon, displayOrder: Number(displayOrder) || 0 });
  res.status(201).json({ success: true, message: 'Category created.', category });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const updates = { ...req.body };
  if (updates.name && !updates.slug) updates.slug = slugify(updates.name);
  const category = await Category.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
  if (!category) return res.status(404).json({ success: false, message: 'Category not found.' });
  res.json({ success: true, message: 'Category updated.', category });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const inUse = await Product.countDocuments({ category: req.params.id });
  if (inUse > 0) {
    return res.status(400).json({
      success: false,
      message: `Cannot delete category with ${inUse} assigned products. Reassign products first.`,
    });
  }
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) return res.status(404).json({ success: false, message: 'Category not found.' });
  res.json({ success: true, message: 'Category deleted.' });
});
