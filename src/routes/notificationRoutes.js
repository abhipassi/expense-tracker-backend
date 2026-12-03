import { Router } from 'express';
import { listNotifications, markNotificationRead } from '../services/notificationService.js';
import { requireAuth } from '../middlewares/auth.js';
import { verifyCsrfToken } from '../middlewares/csrf.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
router.use(requireAuth);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const notifications = await listNotifications(req.user._id);
    sendSuccess(res, { data: { notifications } });
  })
);

router.patch(
  '/:id/read',
  verifyCsrfToken,
  asyncHandler(async (req, res) => {
    const notification = await markNotificationRead(req.user._id, req.params.id);
    sendSuccess(res, { message: 'Marked as read', data: { notification } });
  })
);

export default router;
