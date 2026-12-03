import { AuditLog } from '../models/AuditLog.js';

export async function recordAuditLog({ adminId, action, resourceType, resourceId, metadata }) {
  await AuditLog.create({ adminId, action, resourceType, resourceId, metadata });
}

export async function listAuditLogs({ page = 1, limit = 50 }) {
  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    AuditLog.find().sort({ createdAt: -1 }).skip(skip).limit(limit).populate('adminId', 'email'),
    AuditLog.countDocuments(),
  ]);
  return { items, total, page: Number(page), limit: Number(limit) };
}
