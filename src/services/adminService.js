import { User } from '../models/User.js';
import { Transaction } from '../models/Transaction.js';
import { IntegrationToken } from '../models/IntegrationToken.js';
import { Category } from '../models/Category.js';
import { CategoryItem } from '../models/CategoryItem.js';
import { Announcement } from '../models/Announcement.js';
import { SystemSettings } from '../models/SystemSettings.js';
import { escapeRegex } from '../utils/escapeRegex.js';
import { ApiError } from '../utils/apiResponse.js';

// Aggregate, non-sensitive platform stats only — never personal transaction
// content.
export async function getAdminDashboardStats() {
  const [totalUsers, activeUsers, suspendedUsers, totalTransactions, activeIntegrations] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ status: 'active' }),
    User.countDocuments({ status: 'suspended' }),
    Transaction.estimatedDocumentCount(),
    IntegrationToken.countDocuments({ revokedAt: null }),
  ]);
  return { totalUsers, activeUsers, suspendedUsers, totalTransactions, activeIntegrations };
}

export async function listUsers({ page = 1, limit = 20, status, search }) {
  const query = {};
  if (status) query.status = status;
  if (search) query.email = new RegExp(escapeRegex(search), 'i');

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    User.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(query),
  ]);
  return { items, total, page: Number(page), limit: Number(limit) };
}

export async function setUserStatus(userId, status, actingAdminId) {
  if (userId === String(actingAdminId)) {
    throw new ApiError(400, 'You cannot change your own account status');
  }
  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, 'User not found');
  if (user.role === 'admin') throw new ApiError(400, 'Cannot change status of an admin account');

  user.status = status;
  await user.save();
  return user;
}

// Global categories (ownerUserId: null) only — admin-managed.
export async function createGlobalCategory(payload) {
  const existing = await Category.findOne({
    ownerUserId: null,
    type: payload.type,
    nameLower: payload.name.toLowerCase().trim(),
  });
  if (existing) throw new ApiError(409, 'A global category with this name already exists');
  return Category.create({ ownerUserId: null, ...payload });
}

export async function archiveGlobalCategory(categoryId) {
  const category = await Category.findOne({ _id: categoryId, ownerUserId: null });
  if (!category) throw new ApiError(404, 'Global category not found');
  category.isArchived = true;
  await category.save();
  return category;
}

export async function createGlobalCategoryItem({ categoryId, name }) {
  const existing = await CategoryItem.findOne({ categoryId, ownerUserId: null, nameLower: name.toLowerCase().trim() });
  if (existing) return existing;
  return CategoryItem.create({ categoryId, ownerUserId: null, name });
}

export async function listAnnouncements() {
  return Announcement.find().sort({ createdAt: -1 });
}

export async function createAnnouncement(adminId, payload) {
  return Announcement.create({ ...payload, createdBy: adminId });
}

export async function publishAnnouncement(id, publish) {
  const announcement = await Announcement.findById(id);
  if (!announcement) throw new ApiError(404, 'Announcement not found');
  announcement.publishedAt = publish ? new Date() : null;
  await announcement.save();
  return announcement;
}

export async function getActiveAnnouncementsForUsers() {
  const now = new Date();
  return Announcement.find({
    publishedAt: { $ne: null, $lte: now },
    $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }],
  }).sort({ publishedAt: -1 });
}

export async function getSystemSettings() {
  return SystemSettings.findOneAndUpdate(
    { _id: 'singleton' },
    {},
    { upsert: true, returnDocument: 'after', setDefaultOptions: true }
  );
}

export async function updateSystemSettings(payload) {
  return SystemSettings.findOneAndUpdate({ _id: 'singleton' }, payload, {
    upsert: true,
    returnDocument: 'after',
    setDefaultOptions: true,
  });
}
