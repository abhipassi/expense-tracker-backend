import mongoose from 'mongoose';

const budgetSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    scope: { type: String, enum: ['overall', 'category'], required: true },
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', default: null },
    month: { type: String, required: true }, // 'YYYY-MM'
    limitMinor: { type: Number, required: true, min: 1 },
  },
  { timestamps: true }
);

budgetSchema.index({ userId: 1, scope: 1, categoryId: 1, month: 1 }, { unique: true });

export const Budget = mongoose.model('Budget', budgetSchema);
