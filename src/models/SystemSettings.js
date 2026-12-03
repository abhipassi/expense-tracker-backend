import mongoose from 'mongoose';

// Singleton document (_id fixed) — always upserted/read by that fixed id.
const systemSettingsSchema = new mongoose.Schema(
  {
    _id: { type: String, default: 'singleton' },
    appName: { type: String, default: 'Expense Tracker' },
    registrationEnabled: { type: Boolean, default: true },
    maintenanceMode: { type: Boolean, default: false },
    supportEmail: { type: String, default: '' },
    defaultCurrency: { type: String, default: 'INR' },
    defaultTimezone: { type: String, default: 'Asia/Kolkata' },
  },
  { timestamps: true }
);

export const SystemSettings = mongoose.model('SystemSettings', systemSettingsSchema);
