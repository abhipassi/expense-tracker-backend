import { Router } from 'express';
import {
  listRecurringHandler,
  createRecurringHandler,
  updateRecurringHandler,
  pauseRecurringHandler,
  resumeRecurringHandler,
  cancelRecurringHandler,
} from '../controllers/recurringController.js';
import { requireAuth } from '../middlewares/auth.js';
import { verifyCsrfToken } from '../middlewares/csrf.js';
import { validate } from '../middlewares/validate.js';
import { createRecurringSchema, updateRecurringSchema, recurringIdParamSchema } from '../validators/recurringValidators.js';

const router = Router();
router.use(requireAuth);

router.get('/', listRecurringHandler);
router.post('/', verifyCsrfToken, validate(createRecurringSchema), createRecurringHandler);
router.patch('/:id', verifyCsrfToken, validate(updateRecurringSchema), updateRecurringHandler);
router.post('/:id/pause', verifyCsrfToken, validate(recurringIdParamSchema), pauseRecurringHandler);
router.post('/:id/resume', verifyCsrfToken, validate(recurringIdParamSchema), resumeRecurringHandler);
router.post('/:id/cancel', verifyCsrfToken, validate(recurringIdParamSchema), cancelRecurringHandler);

export default router;
