import {
  listAccountsWithBalances,
  createAccount,
  updateAccount,
  archiveAccount,
} from '../services/accountService.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listAccounts = asyncHandler(async (req, res) => {
  const accounts = await listAccountsWithBalances(req.user._id);
  sendSuccess(res, { data: { accounts } });
});

export const createAccountHandler = asyncHandler(async (req, res) => {
  const account = await createAccount(req.user._id, req.body);
  sendSuccess(res, { message: 'Account created', data: { account }, statusCode: 201 });
});

export const updateAccountHandler = asyncHandler(async (req, res) => {
  const account = await updateAccount(req.user._id, req.params.id, req.body);
  sendSuccess(res, { message: 'Account updated', data: { account } });
});

export const archiveAccountHandler = asyncHandler(async (req, res) => {
  const account = await archiveAccount(req.user._id, req.params.id);
  sendSuccess(res, { message: 'Account archived', data: { account } });
});
