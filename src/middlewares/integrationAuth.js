import { User } from '../models/User.js';
import { verifyIntegrationToken } from '../services/integrationService.js';
import { ApiError } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// Separate from requireAuth: Apple Shortcuts authenticates with a long-lived
// Bearer token (hashed at rest, revocable, scoped), never the browser's
// session JWT. Token is read from the Authorization header, never a URL
// query param, so it never ends up in logs or browser history.
export const requireIntegrationToken = asyncHandler(async (req, res, next) => {
  const header = req.get('authorization') || '';
  const [scheme, rawToken] = header.split(' ');

  if (scheme !== 'Bearer' || !rawToken) {
    throw new ApiError(401, 'Missing or invalid Authorization header');
  }

  const token = await verifyIntegrationToken(rawToken);
  if (!token) {
    throw new ApiError(401, 'Invalid, expired or revoked token');
  }

  const user = await User.findById(token.userId);
  if (!user || user.status === 'suspended') {
    throw new ApiError(401, 'Account is not active');
  }

  req.user = user;
  req.integrationToken = token;
  next();
});
