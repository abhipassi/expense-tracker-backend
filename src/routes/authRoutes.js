import { Router } from 'express';
import {
  register,
  login,
  logout,
  getMe,
  forgotPassword,
  resetPasswordHandler,
  changePasswordHandler,
} from '../controllers/authController.js';
import { requireAuth } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { verifyCsrfToken } from '../middlewares/csrf.js';
import { authRateLimiter } from '../middlewares/rateLimiters.js';
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
} from '../validators/authValidators.js';

const router = Router();

router.post('/register', authRateLimiter, validate(registerSchema), register);
router.post('/login', authRateLimiter, validate(loginSchema), login);
router.post('/logout', verifyCsrfToken, logout);
router.get('/me', requireAuth, getMe);
router.post('/forgot-password', authRateLimiter, validate(forgotPasswordSchema), forgotPassword);
router.post('/reset-password', authRateLimiter, validate(resetPasswordSchema), resetPasswordHandler);
router.post(
  '/change-password',
  requireAuth,
  verifyCsrfToken,
  validate(changePasswordSchema),
  changePasswordHandler
);

export default router;
