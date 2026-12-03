import { Router } from 'express';
import {
  dashboardStatsHandler,
  listUsersHandler,
  setUserStatusHandler,
  createGlobalCategoryHandler,
  archiveGlobalCategoryHandler,
  createGlobalItemHandler,
  listAnnouncementsHandler,
  createAnnouncementHandler,
  publishAnnouncementHandler,
  getSettingsHandler,
  updateSettingsHandler,
  listAuditLogsHandler,
} from '../controllers/adminController.js';
import { requireAuth, requireAdmin } from '../middlewares/auth.js';
import { verifyCsrfToken } from '../middlewares/csrf.js';
import { validate } from '../middlewares/validate.js';
import {
  listUsersSchema,
  setUserStatusSchema,
  createGlobalCategorySchema,
  createGlobalItemSchema,
  idParamSchema,
  createAnnouncementSchema,
  publishAnnouncementSchema,
  updateSettingsSchema,
  listAuditLogsSchema,
} from '../validators/adminValidators.js';

const router = Router();
router.use(requireAuth, requireAdmin);

router.get('/dashboard', dashboardStatsHandler);

router.get('/users', validate(listUsersSchema), listUsersHandler);
router.patch('/users/:id/status', verifyCsrfToken, validate(setUserStatusSchema), setUserStatusHandler);

router.post('/categories', verifyCsrfToken, validate(createGlobalCategorySchema), createGlobalCategoryHandler);
router.delete('/categories/:id', verifyCsrfToken, validate(idParamSchema), archiveGlobalCategoryHandler);
router.post('/category-items', verifyCsrfToken, validate(createGlobalItemSchema), createGlobalItemHandler);

router.get('/announcements', listAnnouncementsHandler);
router.post('/announcements', verifyCsrfToken, validate(createAnnouncementSchema), createAnnouncementHandler);
router.patch('/announcements/:id/publish', verifyCsrfToken, validate(publishAnnouncementSchema), publishAnnouncementHandler);

router.get('/settings', getSettingsHandler);
router.patch('/settings', verifyCsrfToken, validate(updateSettingsSchema), updateSettingsHandler);

router.get('/audit-logs', validate(listAuditLogsSchema), listAuditLogsHandler);

export default router;
