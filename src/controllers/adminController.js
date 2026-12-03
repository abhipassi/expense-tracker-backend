import {
  getAdminDashboardStats,
  listUsers,
  setUserStatus,
  createGlobalCategory,
  archiveGlobalCategory,
  createGlobalCategoryItem,
  listAnnouncements,
  createAnnouncement,
  publishAnnouncement,
  getSystemSettings,
  updateSystemSettings,
} from '../services/adminService.js';
import { recordAuditLog, listAuditLogs } from '../services/auditLogService.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const dashboardStatsHandler = asyncHandler(async (req, res) => {
  const stats = await getAdminDashboardStats();
  sendSuccess(res, { data: stats });
});

export const listUsersHandler = asyncHandler(async (req, res) => {
  const result = await listUsers(req.query);
  sendSuccess(res, { data: { users: result.items }, meta: { total: result.total, page: result.page, limit: result.limit } });
});

export const setUserStatusHandler = asyncHandler(async (req, res) => {
  const user = await setUserStatus(req.params.id, req.body.status, req.user._id);
  await recordAuditLog({
    adminId: req.user._id,
    action: `user.${req.body.status}`,
    resourceType: 'User',
    resourceId: req.params.id,
    metadata: { email: user.email },
  });
  sendSuccess(res, { message: `User ${req.body.status}`, data: { user } });
});

export const createGlobalCategoryHandler = asyncHandler(async (req, res) => {
  const category = await createGlobalCategory(req.body);
  await recordAuditLog({ adminId: req.user._id, action: 'category.create', resourceType: 'Category', resourceId: category._id, metadata: { name: category.name } });
  sendSuccess(res, { message: 'Global category created', data: { category }, statusCode: 201 });
});

export const archiveGlobalCategoryHandler = asyncHandler(async (req, res) => {
  const category = await archiveGlobalCategory(req.params.id);
  await recordAuditLog({ adminId: req.user._id, action: 'category.archive', resourceType: 'Category', resourceId: category._id });
  sendSuccess(res, { message: 'Global category archived', data: { category } });
});

export const createGlobalItemHandler = asyncHandler(async (req, res) => {
  const item = await createGlobalCategoryItem(req.body);
  await recordAuditLog({ adminId: req.user._id, action: 'categoryItem.create', resourceType: 'CategoryItem', resourceId: item._id });
  sendSuccess(res, { message: 'Global item created', data: { item }, statusCode: 201 });
});

export const listAnnouncementsHandler = asyncHandler(async (req, res) => {
  const announcements = await listAnnouncements();
  sendSuccess(res, { data: { announcements } });
});

export const createAnnouncementHandler = asyncHandler(async (req, res) => {
  const announcement = await createAnnouncement(req.user._id, req.body);
  await recordAuditLog({ adminId: req.user._id, action: 'announcement.create', resourceType: 'Announcement', resourceId: announcement._id });
  sendSuccess(res, { message: 'Announcement created', data: { announcement }, statusCode: 201 });
});

export const publishAnnouncementHandler = asyncHandler(async (req, res) => {
  const announcement = await publishAnnouncement(req.params.id, req.body.publish);
  await recordAuditLog({
    adminId: req.user._id,
    action: req.body.publish ? 'announcement.publish' : 'announcement.unpublish',
    resourceType: 'Announcement',
    resourceId: announcement._id,
  });
  sendSuccess(res, { message: 'Announcement updated', data: { announcement } });
});

export const getSettingsHandler = asyncHandler(async (req, res) => {
  const settings = await getSystemSettings();
  sendSuccess(res, { data: { settings } });
});

export const updateSettingsHandler = asyncHandler(async (req, res) => {
  const settings = await updateSystemSettings(req.body);
  await recordAuditLog({ adminId: req.user._id, action: 'settings.update', resourceType: 'SystemSettings', metadata: req.body });
  sendSuccess(res, { message: 'Settings updated', data: { settings } });
});

export const listAuditLogsHandler = asyncHandler(async (req, res) => {
  const result = await listAuditLogs(req.query);
  sendSuccess(res, { data: { logs: result.items }, meta: { total: result.total, page: result.page, limit: result.limit } });
});
