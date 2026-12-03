import mongoose from 'mongoose';

const recurringTransactionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, enum: ['expense', 'income'], required: true },
    amountMinor: { type: Number, required: true, min: 1 },
    accountId: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true },
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'CategoryItem', default: null },
    notes: { type: String, default: '' },
    frequency: { type: String, enum: ['daily', 'weekly', 'monthly', 'yearly'], required: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, default: null },
    nextRunAt: { type: Date, required: true, index: true },
    status: { type: String, enum: ['active', 'paused', 'cancelled'], default: 'active' },
    lastRunAt: { type: Date, default: null },
  },
  { timestamps: true }
);

recurringTransactionSchema.index({ status: 1, nextRunAt: 1 });

export const RecurringTransaction = mongoose.model('RecurringTransaction', recurringTransactionSchema);
