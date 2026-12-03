import { Router } from 'express';
import { env } from '../config/env.js';
import { processDueRecurringTransactions } from '../services/recurringService.js';
import { sendSuccess, ApiError } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

// For deployments where the backend can sleep (most free tiers), an
// external scheduler (e.g. cron-job.org, GitHub Actions) can hit this to
// trigger catch-up processing instead of relying on node-cron alone.
// Protected by a shared secret header, not user auth — there is no user.
router.post(
  '/process-recurring',
  asyncHandler(async (req, res) => {
    if (!env.JOB_SECRET || req.get('x-job-secret') !== env.JOB_SECRET) {
      throw new ApiError(401, 'Invalid job secret');
    }
    const created = await processDueRecurringTransactions();
    sendSuccess(res, { message: `Processed ${created.length} recurring transaction(s)` });
  })
);

export default router;
