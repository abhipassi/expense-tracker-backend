import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema(
  {
    // null = global default category managed by admins
    ownerUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    type: { type: String, enum: ['expense', 'income'], required: true },
    name: { type: String, required: true, trim: true },
    nameLower: { type: String, required: true }, // for case-insensitive uniqueness
    icon: { type: String, default: 'tag' },
    color: { type: String, default: '#6366f1' },
    order: { type: Number, default: 0 },
    isArchived: { type: Boolean, default: false },
  },
  { timestamps: true }
);

categorySchema.pre('validate', function setNameLower() {
  if (this.name) this.nameLower = this.name.toLowerCase().trim();
});

// Duplicate prevention scoped to (owner, type, name) — case-insensitive.
categorySchema.index({ ownerUserId: 1, type: 1, nameLower: 1 }, { unique: true });

export const Category = mongoose.model('Category', categorySchema);
