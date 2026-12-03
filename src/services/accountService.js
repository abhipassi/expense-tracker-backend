import mongoose from 'mongoose';
import { Account } from '../models/Account.js';
import { Transaction } from '../models/Transaction.js';
import { findOwnedOrFail } from '../utils/ownerGuard.js';

// Balance is derived from transactions rather than stored, to avoid sync
// bugs — simplest reliable approach until aggregation proves too slow.
// `userId` is required here, not just `accountId`: these aggregations match
// on accountId/toAccountId alone, so without it a transaction belonging to
// a *different* user that happens to reference this account (which should
// never be possible — see assertAccountOwned — but would otherwise be the
// only thing standing between a bug there and a corrupted balance here)
// would silently count towards it. Defense in depth, not the only guard.
export async function computeAccountBalance(accountId, userId) {
  const id = new mongoose.Types.ObjectId(accountId);

  const [incoming, outgoing, transfersIn, transfersOut] = await Promise.all([
    Transaction.aggregate([
      { $match: { accountId: id, userId, type: 'income' } },
      { $group: { _id: null, total: { $sum: '$amountMinor' } } },
    ]),
    Transaction.aggregate([
      { $match: { accountId: id, userId, type: 'expense' } },
      { $group: { _id: null, total: { $sum: '$amountMinor' } } },
    ]),
    Transaction.aggregate([
      { $match: { toAccountId: id, userId, type: 'transfer' } },
      { $group: { _id: null, total: { $sum: '$amountMinor' } } },
    ]),
    Transaction.aggregate([
      { $match: { accountId: id, userId, type: 'transfer' } },
      { $group: { _id: null, total: { $sum: '$amountMinor' } } },
    ]),
  ]);

  const sum = (rows) => rows[0]?.total || 0;
  return sum(incoming) + sum(transfersIn) - sum(outgoing) - sum(transfersOut);
}

export async function listAccountsWithBalances(userId) {
  const accounts = await Account.find({ userId }).sort({ createdAt: 1 });
  return Promise.all(
    accounts.map(async (account) => ({
      ...account.toJSON(),
      balanceMinor: account.openingBalanceMinor + (await computeAccountBalance(account._id, userId)),
    }))
  );
}

export async function createAccount(userId, payload) {
  return Account.create({ userId, ...payload });
}

export async function updateAccount(userId, accountId, payload) {
  const account = await findOwnedOrFail(Account, accountId, userId, 'Account not found');
  Object.assign(account, payload);
  await account.save();
  return account;
}

export async function archiveAccount(userId, accountId) {
  const account = await findOwnedOrFail(Account, accountId, userId, 'Account not found');
  account.isArchived = true;
  await account.save();
  return account;
}
