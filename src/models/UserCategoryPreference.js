import mongoose from 'mongoose';

// Lets a user hide/reorder a global category without duplicating it into
// their own account.
const userCategoryPreferenceSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    hidden: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

userCategoryPreferenceSchema.index({ userId: 1, categoryId: 1 }, { unique: true });

export const UserCategoryPreference = mongoose.model(
  'UserCategoryPreference',
  userCategoryPreferenceSchema
);
