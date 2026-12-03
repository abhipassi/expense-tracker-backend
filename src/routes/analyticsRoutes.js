import { Router } from 'express';
import {
  dashboardHandler,
  byCategoryHandler,
  byItemHandler,
  byAccountHandler,
  trendsHandler,
  comparisonHandler,
} from '../controllers/analyticsController.js';
import { requireAuth } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { dateRangeSchema, trendsSchema } from '../validators/analyticsValidators.js';

const router = Router();
router.use(requireAuth);

router.get('/dashboard', validate(dateRangeSchema), dashboardHandler);
router.get('/by-category', validate(dateRangeSchema), byCategoryHandler);
router.get('/by-item', validate(dateRangeSchema), byItemHandler);
router.get('/by-account', validate(dateRangeSchema), byAccountHandler);
router.get('/trends', validate(trendsSchema), trendsHandler);
router.get('/comparison', comparisonHandler);

export default router;
