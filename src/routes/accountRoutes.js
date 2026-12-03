import { Router } from 'express';
import {
  listAccounts,
  createAccountHandler,
  updateAccountHandler,
  archiveAccountHandler,
} from '../controllers/accountController.js';
import { requireAuth } from '../middlewares/auth.js';
import { verifyCsrfToken } from '../middlewares/csrf.js';
import { validate } from '../middlewares/validate.js';
import { createAccountSchema, updateAccountSchema, accountIdParamSchema } from '../validators/accountValidators.js';

const router = Router();

router.use(requireAuth);

router.get('/', listAccounts);
router.post('/', verifyCsrfToken, validate(createAccountSchema), createAccountHandler);
router.patch('/:id', verifyCsrfToken, validate(updateAccountSchema), updateAccountHandler);
router.delete('/:id', verifyCsrfToken, validate(accountIdParamSchema), archiveAccountHandler);

export default router;
