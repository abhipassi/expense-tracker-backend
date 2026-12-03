import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { verifyToken } from '../services/authService.js';
import { ApiError } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// Reads the JWT from the HttpOnly cookie (never a header/body), loads the
// current user fresh from the DB so a suspended account is rejected
// immediately even if its token hasn't expired yet.
export const requireAuth = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.[env.COOKIE_NAME];
  if (!token) {
    throw new ApiError(401, 'Authentication required');
  }

  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    throw new ApiError(401, 'Invalid or expired session');
  }

  const user = await User.findById(payload.sub);
  if (!user || user.status === 'suspended') {
    throw new ApiError(401, 'Session is no longer valid');
  }

  req.user = user;
  next();
});

// Server-side role check only — the client's view of role is never trusted.
export function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin') {
    return next(new ApiError(403, 'Admin access required'));
  }
  next();
}
