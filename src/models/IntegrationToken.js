import mongoose from 'mongoose';

const integrationTokenSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true },
    tokenHash: { type: String, required: true, unique: true },
    // Only used for createTransaction via the integrations API for now.
    scopes: { type: [String], default: ['transactions:write'] },
    lastUsedAt: { type: Date, default: null },
    expiresAt: { type: Date, default: null },
    revokedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

integrationTokenSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.tokenHash;
    return ret;
  },
});

export const IntegrationToken = mongoose.model('IntegrationToken', integrationTokenSchema);
