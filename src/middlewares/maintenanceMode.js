import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { SystemSettings } from '../models/SystemSettings.js';
import { verifyToken } from '../services/authService.js';
import { ApiError } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// Checked on every request except health checks and auth routes. Auth
// routes must stay reachable — otherwise an admin whose session has
// expired could never log back in to turn maintenance mode back off. A
// non-admin can still register/log in during maintenance, but every other
// route still blocks them, so this doesn't weaken anything.
export const enforceMaintenanceMode = asyncHandler(async (req, res, next) => {
  if (req.path.startsWith('/api/v1/auth')) return next();

  const settings = await SystemSettings.findById('singleton').lean();
  if (!settings?.maintenanceMode) return next();

  const token = req.cookies?.[env.COOKIE_NAME];
  if (token) {
    try {
      const payload = verifyToken(token);
      const user = await User.findById(payload.sub);
      if (user?.role === 'admin') return next();
    } catch {
      // falls through to the maintenance response below
    }
  }

  throw new ApiError(503, 'The app is temporarily down for maintenance. Please check back soon.');
});
