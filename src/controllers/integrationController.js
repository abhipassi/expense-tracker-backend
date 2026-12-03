import { createIntegrationToken, listIntegrationTokens, revokeIntegrationToken } from '../services/integrationService.js';
import { listCategoriesForUser } from '../services/categoryService.js';
import { listItemsForCategory } from '../services/categoryItemService.js';
import { listAccountsWithBalances } from '../services/accountService.js';
import { createTransaction } from '../services/transactionService.js';
import { checkBudgetsForExpense } from '../services/budgetService.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// --- Token management (browser session auth) ---

export const createTokenHandler = asyncHandler(async (req, res) => {
  const { token, rawToken } = await createIntegrationToken(req.user._id, req.body);
  // The raw token is only ever shown here, once.
  sendSuccess(res, { message: 'Token created', data: { token, rawToken }, statusCode: 201 });
});

export const listTokensHandler = asyncHandler(async (req, res) => {
  const tokens = await listIntegrationTokens(req.user._id);
  sendSuccess(res, { data: { tokens } });
});

export const revokeTokenHandler = asyncHandler(async (req, res) => {
  await revokeIntegrationToken(req.user._id, req.params.id);
  sendSuccess(res, { message: 'Token revoked' });
});

// --- Shortcut-facing (Bearer integration token auth) ---
// Kept deliberately simple/flat for easy parsing inside Shortcuts actions.

export const verifyHandler = asyncHandler(async (req, res) => {
  sendSuccess(res, { message: 'Token is valid', data: { email: req.user.email } });
});

export const shortcutCategoriesHandler = asyncHandler(async (req, res) => {
  const categories = await listCategoriesForUser(req.user._id, 'expense');
  sendSuccess(res, { data: { categories: categories.map((c) => ({ id: c._id, name: c.name })) } });
});

export const shortcutItemsHandler = asyncHandler(async (req, res) => {
  const { defaultItems, personalItems, recentItems } = await listItemsForCategory(req.user._id, req.params.categoryId);
  const items = [...recentItems, ...defaultItems, ...personalItems].map((i) => ({ id: i._id, name: i.name }));
  const unique = Array.from(new Map(items.map((i) => [i.id.toString(), i])).values());
  sendSuccess(res, { data: { items: unique } });
});

export const shortcutAccountsHandler = asyncHandler(async (req, res) => {
  const accounts = await listAccountsWithBalances(req.user._id);
  sendSuccess(res, { data: { accounts: accounts.map((a) => ({ id: a._id, name: a.name })) } });
});

export const shortcutCreateTransactionHandler = asyncHandler(async (req, res) => {
  const transaction = await createTransaction(req.user._id, req.body, 'shortcut');
  if (transaction.type === 'expense') {
    checkBudgetsForExpense(req.user._id, transaction).catch((err) => console.error('Budget check failed:', err));
  }
  sendSuccess(res, { message: 'Expense logged', data: { transaction }, statusCode: 201 });
});
