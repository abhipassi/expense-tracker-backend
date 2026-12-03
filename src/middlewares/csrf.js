import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { ApiError } from '../utils/apiResponse.js';

const CSRF_COOKIE_NAME = 'csrf_token';
const CSRF_HEADER_NAME = 'x-csrf-token';

// Double-submit cookie pattern: a readable (non-HttpOnly) cookie carries a
// token the frontend must echo back in a header on state-changing requests.
// A cross-site page can trigger the cookie-authenticated request, but it
// cannot read the cookie's value to also set the header.
export function issueCsrfToken(res) {
  const token = crypto.randomBytes(32).toString('hex');
  res.cookie(CSRF_COOKIE_NAME, token, {
    httpOnly: false,
    secure: env.isProduction,
    sameSite: 'lax',
    path: '/',
  });
  return token;
}

export function verifyCsrfToken(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();

  const cookieToken = req.cookies?.[CSRF_COOKIE_NAME];
  const headerToken = req.get(CSRF_HEADER_NAME);

  if (!cookieToken || !headerToken || cookieToken !== headerToken) {
    return next(new ApiError(403, 'CSRF token missing or invalid'));
  }

  next();
}
