import {
  createTransaction,
  updateTransaction,
  deleteTransaction,
  duplicateTransaction,
  listTransactions,
} from '../services/transactionService.js';
import { checkBudgetsForExpense } from '../services/budgetService.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listTransactionsHandler = asyncHandler(async (req, res) => {
  const result = await listTransactions(req.user._id, req.query);
  const { items, ...meta } = result;
  sendSuccess(res, { data: { transactions: items }, meta });
});

export const createTransactionHandler = asyncHandler(async (req, res) => {
  const transaction = await createTransaction(req.user._id, req.body, 'web');
  if (transaction.type === 'expense') {
    // Best-effort — a notification failure should never fail the transaction.
    checkBudgetsForExpense(req.user._id, transaction).catch((err) => console.error('Budget check failed:', err));
  }
  sendSuccess(res, { message: 'Transaction saved', data: { transaction }, statusCode: 201 });
});

export const updateTransactionHandler = asyncHandler(async (req, res) => {
  const transaction = await updateTransaction(req.user._id, req.params.id, req.body);
  sendSuccess(res, { message: 'Transaction updated', data: { transaction } });
});

export const deleteTransactionHandler = asyncHandler(async (req, res) => {
  await deleteTransaction(req.user._id, req.params.id);
  sendSuccess(res, { message: 'Transaction deleted' });
});

export const duplicateTransactionHandler = asyncHandler(async (req, res) => {
  const transaction = await duplicateTransaction(req.user._id, req.params.id);
  sendSuccess(res, { message: 'Transaction duplicated', data: { transaction }, statusCode: 201 });
});
