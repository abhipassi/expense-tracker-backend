import { listBudgetsWithUtilization, createBudget, updateBudget, deleteBudget } from '../services/budgetService.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listBudgets = asyncHandler(async (req, res) => {
  const budgets = await listBudgetsWithUtilization(req.user._id, req.query.month);
  sendSuccess(res, { data: { budgets } });
});

export const createBudgetHandler = asyncHandler(async (req, res) => {
  const budget = await createBudget(req.user._id, req.body);
  sendSuccess(res, { message: 'Budget created', data: { budget }, statusCode: 201 });
});

export const updateBudgetHandler = asyncHandler(async (req, res) => {
  const budget = await updateBudget(req.user._id, req.params.id, req.body);
  sendSuccess(res, { message: 'Budget updated', data: { budget } });
});

export const deleteBudgetHandler = asyncHandler(async (req, res) => {
  await deleteBudget(req.user._id, req.params.id);
  sendSuccess(res, { message: 'Budget deleted' });
});
