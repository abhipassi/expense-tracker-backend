import { Router } from 'express';
import { listItems, createItemHandler, archiveItemHandler } from '../controllers/categoryItemController.js';
import { requireAuth } from '../middlewares/auth.js';
import { verifyCsrfToken } from '../middlewares/csrf.js';
import { validate } from '../middlewares/validate.js';
import { listItemsSchema, createItemSchema, itemIdParamSchema } from '../validators/categoryItemValidators.js';

const router = Router();

router.use(requireAuth);

router.get('/by-category/:categoryId', validate(listItemsSchema), listItems);
router.post('/', verifyCsrfToken, validate(createItemSchema), createItemHandler);
router.delete('/:id', verifyCsrfToken, validate(itemIdParamSchema), archiveItemHandler);

export default router;
