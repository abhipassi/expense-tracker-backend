import mongoose from 'mongoose';

const categoryItemSchema = new mongoose.Schema(
  {
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    // null = global default item managed by admins
    ownerUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    name: { type: String, required: true, trim: true },
    nameLower: { type: String, required: true },
    isArchived: { type: Boolean, default: false },
  },
  { timestamps: true }
);

categoryItemSchema.pre('validate', function setNameLower() {
  if (this.name) this.nameLower = this.name.toLowerCase().trim();
});

categoryItemSchema.index({ categoryId: 1, ownerUserId: 1, nameLower: 1 }, { unique: true });

export const CategoryItem = mongoose.model('CategoryItem', categoryItemSchema);
