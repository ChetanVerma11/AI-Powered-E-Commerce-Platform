import mongoose from 'mongoose';

const searchHistorySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    query: { type: String, required: true, trim: true },
    parsedFilters: { type: mongoose.Schema.Types.Mixed, default: {} },
    isAiSearch: { type: Boolean, default: false },
    resultCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

searchHistorySchema.index({ createdAt: -1 });
searchHistorySchema.index({ query: 1 });

export default mongoose.model('SearchHistory', searchHistorySchema);
