import { Router } from 'express';
import {
  listTransactionsHandler,
  createTransactionHandler,
  updateTransactionHandler,
  deleteTransactionHandler,
  duplicateTransactionHandler,
} from '../controllers/transactionController.js';
import { requireAuth } from '../middlewares/auth.js';
import { verifyCsrfToken } from '../middlewares/csrf.js';
import { validate } from '../middlewares/validate.js';
import {
  createTransactionSchema,
  updateTransactionSchema,
  transactionIdParamSchema,
  listTransactionsSchema,
} from '../validators/transactionValidators.js';

const router = Router();

router.use(requireAuth);

router.get('/', validate(listTransactionsSchema), listTransactionsHandler);
router.post('/', verifyCsrfToken, validate(createTransactionSchema), createTransactionHandler);
router.patch('/:id', verifyCsrfToken, validate(updateTransactionSchema), updateTransactionHandler);
router.delete('/:id', verifyCsrfToken, validate(transactionIdParamSchema), deleteTransactionHandler);
router.post('/:id/duplicate', verifyCsrfToken, validate(transactionIdParamSchema), duplicateTransactionHandler);

export default router;
