import {
  listCategoriesForUser,
  createPersonalCategory,
  updatePersonalCategory,
  archivePersonalCategory,
  setCategoryVisibility,
} from '../services/categoryService.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listCategories = asyncHandler(async (req, res) => {
  const categories = await listCategoriesForUser(req.user._id, req.query.type);
  sendSuccess(res, { data: { categories } });
});

export const createCategoryHandler = asyncHandler(async (req, res) => {
  const category = await createPersonalCategory(req.user._id, req.body);
  sendSuccess(res, { message: 'Category created', data: { category }, statusCode: 201 });
});

export const updateCategoryHandler = asyncHandler(async (req, res) => {
  const category = await updatePersonalCategory(req.user._id, req.params.id, req.body);
  sendSuccess(res, { message: 'Category updated', data: { category } });
});

export const archiveCategoryHandler = asyncHandler(async (req, res) => {
  const category = await archivePersonalCategory(req.user._id, req.params.id);
  sendSuccess(res, { message: 'Category archived', data: { category } });
});

export const setVisibilityHandler = asyncHandler(async (req, res) => {
  await setCategoryVisibility(req.user._id, req.params.id, req.body.hidden);
  sendSuccess(res, { message: 'Preference saved' });
});
