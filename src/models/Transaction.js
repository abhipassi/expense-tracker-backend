import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, enum: ['expense', 'income', 'transfer'], required: true },
    amountMinor: { type: Number, required: true, min: 1 },
    currency: { type: String, default: 'INR' },

    // Expense/income only
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', default: null },
    categorySnapshot: { type: String, default: null },
    itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'CategoryItem', default: null },
    itemSnapshot: { type: String, default: null },
    accountId: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true },

    // Transfer only
    toAccountId: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', default: null },

    occurredAt: { type: Date, required: true, default: Date.now },
    notes: { type: String, default: '', trim: true },
    source: {
      type: String,
      enum: ['web', 'pwa', 'shortcut', 'recurring'],
      default: 'web',
    },
    // No default: a sparse unique index only excludes documents where the
    // field is entirely absent, not ones explicitly set to null.
    idempotencyKey: { type: String },
  },
  { timestamps: true }
);

transactionSchema.index({ userId: 1, occurredAt: -1 });
transactionSchema.index({ userId: 1, categoryId: 1 });
transactionSchema.index({ userId: 1, accountId: 1 });
// `sparse` on a compound index only excludes docs missing ALL indexed
// fields — since userId is always present, that would never exclude
// anything. A partial index filtered on idempotencyKey actually existing
// is what we need: only transactions that set a key are compared.
transactionSchema.index(
  { userId: 1, idempotencyKey: 1 },
  { unique: true, partialFilterExpression: { idempotencyKey: { $exists: true } } }
);

export const Transaction = mongoose.model('Transaction', transactionSchema);
