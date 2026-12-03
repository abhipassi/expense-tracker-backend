import { env } from '../config/env.js';
import {
  registerUser,
  loginUser,
  signToken,
  changePassword,
  requestPasswordReset,
  resetPassword,
} from '../services/authService.js';
import { issueCsrfToken } from '../middlewares/csrf.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function setSessionCookie(res, token) {
  res.cookie(env.COOKIE_NAME, token, {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: 'lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

export const register = asyncHandler(async (req, res) => {
  const user = await registerUser(req.body);
  const token = signToken(user);
  setSessionCookie(res, token);
  issueCsrfToken(res);
  sendSuccess(res, { message: 'Account created successfully', data: { user }, statusCode: 201 });
});

export const login = asyncHandler(async (req, res) => {
  const user = await loginUser(req.body);
  const token = signToken(user);
  setSessionCookie(res, token);
  issueCsrfToken(res);
  sendSuccess(res, { message: 'Logged in successfully', data: { user } });
});

export const logout = asyncHandler(async (req, res) => {
  res.clearCookie(env.COOKIE_NAME, { path: '/' });
  res.clearCookie('csrf_token', { path: '/' });
  sendSuccess(res, { message: 'Logged out successfully' });
});

export const getMe = asyncHandler(async (req, res) => {
  sendSuccess(res, { data: { user: req.user } });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  await requestPasswordReset(req.body);
  sendSuccess(res, { message: 'If that email is registered, a reset link has been sent' });
});

export const resetPasswordHandler = asyncHandler(async (req, res) => {
  await resetPassword(req.body);
  sendSuccess(res, { message: 'Password has been reset. Please log in.' });
});

export const changePasswordHandler = asyncHandler(async (req, res) => {
  await changePassword({ user: req.user, ...req.body });
  sendSuccess(res, { message: 'Password changed successfully' });
});
