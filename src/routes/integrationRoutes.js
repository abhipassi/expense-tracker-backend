import { Router } from 'express';
import {
  createTokenHandler,
  listTokensHandler,
  revokeTokenHandler,
  verifyHandler,
  shortcutCategoriesHandler,
  shortcutItemsHandler,
  shortcutAccountsHandler,
  shortcutCreateTransactionHandler,
} from '../controllers/integrationController.js';
import { requireAuth } from '../middlewares/auth.js';
import { requireIntegrationToken } from '../middlewares/integrationAuth.js';
import { verifyCsrfToken } from '../middlewares/csrf.js';
import { validate } from '../middlewares/validate.js';
import { integrationRateLimiter } from '../middlewares/rateLimiters.js';
import {
  createTokenSchema,
  tokenIdParamSchema,
  shortcutItemsParamSchema,
  shortcutTransactionSchema,
} from '../validators/integrationValidators.js';

const router = Router();

// Token management: browser session only.
router.post('/tokens', requireAuth, verifyCsrfToken, validate(createTokenSchema), createTokenHandler);
router.get('/tokens', requireAuth, listTokensHandler);
router.delete('/tokens/:id', requireAuth, verifyCsrfToken, validate(tokenIdParamSchema), revokeTokenHandler);

// Shortcut-facing: Bearer integration token only, rate-limited separately.
router.use(integrationRateLimiter);
router.get('/verify', requireIntegrationToken, verifyHandler);
router.get('/categories', requireIntegrationToken, shortcutCategoriesHandler);
router.get('/categories/:categoryId/items', requireIntegrationToken, validate(shortcutItemsParamSchema), shortcutItemsHandler);
router.get('/accounts', requireIntegrationToken, shortcutAccountsHandler);
router.post('/transactions', requireIntegrationToken, validate(shortcutTransactionSchema), shortcutCreateTransactionHandler);

export default router;
