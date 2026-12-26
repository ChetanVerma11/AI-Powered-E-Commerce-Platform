import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Product name is required'], trim: true, maxlength: 160 },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    description: { type: String, required: [true, 'Description is required'] },
    shortDescription: { type: String, default: '', maxlength: 300 },
    price: { type: Number, required: [true, 'Price is required'], min: 0 },
    discountPrice: { type: Number, default: null, min: 0 },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    brand: { type: String, required: true, trim: true, index: true },
    images: [{ type: String }],
    rating: { type: Number, default: 0, min: 0, max: 5, index: true },
    reviewCount: { type: Number, default: 0, min: 0 },
    stock: { type: Number, required: true, default: 0, min: 0, index: true },
    SKU: { type: String, required: true, unique: true, uppercase: true, trim: true },
    tags: [{ type: String, lowercase: true, trim: true }],
    colors: [{ type: String, trim: true }],
    specifications: {
      type: Map,
      of: String,
      default: {},
    },
    featured: { type: Boolean, default: false, index: true },
    bestseller: { type: Boolean, default: false, index: true },
    isNewArrival: { type: Boolean, default: false },
    soldCount: { type: Number, default: 0, min: 0 },
    isActive: { type: Boolean, default: true, index: true },
    aiSummaryCache: {
      bestFor: { type: String },
      advantages: [{ type: String }],
      drawbacks: [{ type: String }],
      whoShouldBuy: { type: String },
      generatedAt: { type: Date },
      reviewCountAtGen: { type: Number },
    },
  },
  { timestamps: true }
);

productSchema.index({
  name: 'text',
  description: 'text',
  shortDescription: 'text',
  brand: 'text',
  tags: 'text',
});
productSchema.index({ price: 1, discountPrice: 1 });
productSchema.index({ soldCount: -1, rating: -1 });

productSchema.virtual('effectivePrice').get(function () {
  return this.discountPrice && this.discountPrice > 0 && this.discountPrice < this.price
    ? this.discountPrice
    : this.price;
});

productSchema.set('toJSON', { virtuals: true });
productSchema.set('toObject', { virtuals: true });

export default mongoose.model('Product', productSchema);
