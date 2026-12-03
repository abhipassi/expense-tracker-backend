import { Router } from 'express';
import { listBudgets, createBudgetHandler, updateBudgetHandler, deleteBudgetHandler } from '../controllers/budgetController.js';
import { requireAuth } from '../middlewares/auth.js';
import { verifyCsrfToken } from '../middlewares/csrf.js';
import { validate } from '../middlewares/validate.js';
import { listBudgetsSchema, createBudgetSchema, updateBudgetSchema, budgetIdParamSchema } from '../validators/budgetValidators.js';

const router = Router();
router.use(requireAuth);

router.get('/', validate(listBudgetsSchema), listBudgets);
router.post('/', verifyCsrfToken, validate(createBudgetSchema), createBudgetHandler);
router.patch('/:id', verifyCsrfToken, validate(updateBudgetSchema), updateBudgetHandler);
router.delete('/:id', verifyCsrfToken, validate(budgetIdParamSchema), deleteBudgetHandler);

export default router;
