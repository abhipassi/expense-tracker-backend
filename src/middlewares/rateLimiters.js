import rateLimit from 'express-rate-limit';

// In-memory limiter: fine for a single dev/small production process.
// NOTE: if this backend is ever scaled to multiple instances, swap the store
// for a shared one (e.g. a Mongo- or Redis-backed store) so limits apply
// across all instances instead of per-process. Documented in docs/SECURITY.md.
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many attempts. Please try again later.' },
});

export const integrationRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Please slow down.' },
});
