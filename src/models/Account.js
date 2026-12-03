import mongoose from 'mongoose';

const accountSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['cash', 'bank', 'credit_card', 'wallet', 'savings', 'other'],
      required: true,
    },
    currency: { type: String, default: 'INR' },
    openingBalanceMinor: { type: Number, default: 0 },
    icon: { type: String, default: 'wallet' },
    color: { type: String, default: '#6366f1' },
    isArchived: { type: Boolean, default: false },
  },
  { timestamps: true }
);

accountSchema.index({ userId: 1, isArchived: 1 });

export const Account = mongoose.model('Account', accountSchema);
