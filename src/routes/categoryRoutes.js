import { Router } from 'express';
import {
  listCategories,
  createCategoryHandler,
  updateCategoryHandler,
  archiveCategoryHandler,
  setVisibilityHandler,
} from '../controllers/categoryController.js';
import { requireAuth } from '../middlewares/auth.js';
import { verifyCsrfToken } from '../middlewares/csrf.js';
import { validate } from '../middlewares/validate.js';
import {
  listCategoriesSchema,
  createCategorySchema,
  updateCategorySchema,
  categoryIdParamSchema,
  setVisibilitySchema,
} from '../validators/categoryValidators.js';

const router = Router();

router.use(requireAuth);

router.get('/', validate(listCategoriesSchema), listCategories);
router.post('/', verifyCsrfToken, validate(createCategorySchema), createCategoryHandler);
router.patch('/:id', verifyCsrfToken, validate(updateCategorySchema), updateCategoryHandler);
router.delete('/:id', verifyCsrfToken, validate(categoryIdParamSchema), archiveCategoryHandler);
router.patch('/:id/visibility', verifyCsrfToken, validate(setVisibilitySchema), setVisibilityHandler);

export default router;
