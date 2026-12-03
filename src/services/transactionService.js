import { Transaction } from '../models/Transaction.js';
import { Account } from '../models/Account.js';
import { Category } from '../models/Category.js';
import { CategoryItem } from '../models/CategoryItem.js';
import { findOwnedOrFail } from '../utils/ownerGuard.js';
import { escapeRegex } from '../utils/escapeRegex.js';
import { ApiError } from '../utils/apiResponse.js';

async function resolveCategorySnapshot(userId, categoryId) {
  const category = await Category.findOne({
    _id: categoryId,
    $or: [{ ownerUserId: null }, { ownerUserId: userId }],
  });
  if (!category) throw new ApiError(400, 'Selected category is invalid');
  return category.name;
}

async function resolveItemSnapshot(userId, categoryId, itemId) {
  const item = await CategoryItem.findOne({
    _id: itemId,
    categoryId,
    $or: [{ ownerUserId: null }, { ownerUserId: userId }],
  });
  if (!item) throw new ApiError(400, 'Selected item does not belong to this category');
  return item.name;
}

async function assertAccountOwned(userId, accountId) {
  const account = await Account.findOne({ _id: accountId, userId });
  if (!account) throw new ApiError(400, 'Selected account is invalid');
  return account;
}

// The single entry point for creating a transaction, used by the web app,
// the PWA offline sync, and (later) the Apple Shortcuts integration — no
// duplicated business logic between them.
export async function createTransaction(userId, payload, source = 'web') {
  const { type, amountMinor, accountId, toAccountId, categoryId, itemId, notes, occurredAt, idempotencyKey } = payload;

  if (idempotencyKey) {
    const existing = await Transaction.findOne({ userId, idempotencyKey });
    if (existing) return existing;
  }

  await assertAccountOwned(userId, accountId);

  const doc = {
    userId,
    type,
    amountMinor,
    accountId,
    notes: notes || '',
    occurredAt: occurredAt ? new Date(occurredAt) : new Date(),
    source,
    ...(idempotencyKey ? { idempotencyKey } : {}),
  };

  if (type === 'transfer') {
    if (!toAccountId) throw new ApiError(400, 'A destination account is required for transfers');
    if (toAccountId === accountId) throw new ApiError(400, 'Source and destination accounts must differ');
    await assertAccountOwned(userId, toAccountId);
    doc.toAccountId = toAccountId;
  } else {
    if (!categoryId) throw new ApiError(400, 'Category is required');
    doc.categoryId = categoryId;
    doc.categorySnapshot = await resolveCategorySnapshot(userId, categoryId);
    if (itemId) {
      doc.itemId = itemId;
      doc.itemSnapshot = await resolveItemSnapshot(userId, categoryId, itemId);
    }
  }

  try {
    return await Transaction.create(doc);
  } catch (err) {
    // A race on the same idempotency key hits the unique index — return the
    // winner's document instead of erroring the retry.
    if (err.code === 11000 && idempotencyKey) {
      const existing = await Transaction.findOne({ userId, idempotencyKey });
      if (existing) return existing;
    }
    throw err;
  }
}

export async function updateTransaction(userId, transactionId, payload) {
  const transaction = await findOwnedOrFail(Transaction, transactionId, userId, 'Transaction not found');

  if (payload.accountId) await assertAccountOwned(userId, payload.accountId);
  // Without this, a user could PATCH one of their own transfer
  // transactions to point `toAccountId` at another user's account —
  // ownership was never re-checked here, so that account's derived balance
  // (computeAccountBalance() matches on toAccountId alone, with no userId
  // filter) would silently include an amount the attacker fully controls.
  if (payload.toAccountId) await assertAccountOwned(userId, payload.toAccountId);
  if (payload.categoryId) {
    transaction.categorySnapshot = await resolveCategorySnapshot(userId, payload.categoryId);
  }
  if (payload.itemId) {
    transaction.itemSnapshot = await resolveItemSnapshot(
      userId,
      payload.categoryId || transaction.categoryId,
      payload.itemId
    );
  }

  Object.assign(transaction, {
    ...payload,
    occurredAt: payload.occurredAt ? new Date(payload.occurredAt) : transaction.occurredAt,
  });
  await transaction.save();
  return transaction;
}

export async function deleteTransaction(userId, transactionId) {
  const transaction = await findOwnedOrFail(Transaction, transactionId, userId, 'Transaction not found');
  await transaction.deleteOne();
  return transaction;
}

export async function duplicateTransaction(userId, transactionId) {
  const original = await findOwnedOrFail(Transaction, transactionId, userId, 'Transaction not found');
  const { type, amountMinor, accountId, toAccountId, categoryId, itemId, notes } = original;
  return createTransaction(
    userId,
    { type, amountMinor, accountId, toAccountId, categoryId, itemId, notes, occurredAt: new Date() },
    'web'
  );
}

export async function listTransactions(userId, filters) {
  const {
    page = 1,
    limit = 20,
    sortBy = 'occurredAt',
    sortDir = 'desc',
    type,
    categoryId,
    itemId,
    accountId,
    startDate,
    endDate,
    search,
  } = filters;

  const query = { userId };
  if (type) query.type = type;
  if (categoryId) query.categoryId = categoryId;
  if (itemId) query.itemId = itemId;
  if (accountId) query.$or = [{ accountId }, { toAccountId: accountId }];
  if (startDate || endDate) {
    query.occurredAt = {};
    if (startDate) query.occurredAt.$gte = new Date(startDate);
    if (endDate) query.occurredAt.$lte = new Date(endDate);
  }
  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    query.$and = [
      ...(query.$and || []),
      { $or: [{ notes: pattern }, { categorySnapshot: pattern }, { itemSnapshot: pattern }] },
    ];
  }

  const skip = (page - 1) * limit;
  const sort = { [sortBy]: sortDir === 'asc' ? 1 : -1 };

  const [items, total] = await Promise.all([
    Transaction.find(query).sort(sort).skip(skip).limit(limit),
    Transaction.countDocuments(query),
  ]);

  return { items, total, page: Number(page), limit: Number(limit), totalPages: Math.ceil(total / limit) };
}
