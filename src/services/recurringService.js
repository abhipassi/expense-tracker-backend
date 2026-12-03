import { RecurringTransaction } from '../models/RecurringTransaction.js';
import { findOwnedOrFail } from '../utils/ownerGuard.js';
import { advanceDate } from '../utils/dateMath.js';
import { createTransaction } from './transactionService.js';
import { ApiError } from '../utils/apiResponse.js';

export async function listRecurring(userId) {
  return RecurringTransaction.find({ userId }).sort({ nextRunAt: 1 });
}

export async function createRecurring(userId, payload) {
  const startDate = new Date(payload.startDate);
  return RecurringTransaction.create({ userId, ...payload, startDate, nextRunAt: startDate });
}

export async function setRecurringStatus(userId, id, status) {
  const recurring = await findOwnedOrFail(RecurringTransaction, id, userId, 'Recurring transaction not found');
  if (recurring.status === 'cancelled') throw new ApiError(400, 'This recurring transaction is already cancelled');
  recurring.status = status;
  await recurring.save();
  return recurring;
}

export async function updateRecurring(userId, id, payload) {
  const recurring = await findOwnedOrFail(RecurringTransaction, id, userId, 'Recurring transaction not found');
  Object.assign(recurring, payload);
  await recurring.save();
  return recurring;
}

// Atomically claims one due occurrence (advancing nextRunAt immediately) so
// two concurrent scheduler runs can never create the same occurrence twice.
async function claimNextDue() {
  const now = new Date();
  const due = await RecurringTransaction.findOne({ status: 'active', nextRunAt: { $lte: now } });
  if (!due) return null;

  const occurrenceDate = due.nextRunAt;
  const nextRunAt = advanceDate(occurrenceDate, due.frequency);
  const isExpired = due.endDate && nextRunAt > due.endDate;

  const claimed = await RecurringTransaction.findOneAndUpdate(
    { _id: due._id, status: 'active', nextRunAt: occurrenceDate },
    { $set: { nextRunAt, lastRunAt: now, ...(isExpired ? { status: 'cancelled' } : {}) } },
    { returnDocument: 'before' }
  );

  if (!claimed) return null; // another run already claimed it
  return { claimed, occurrenceDate };
}

// Processes every due recurring transaction once each. Safe to call
// repeatedly/concurrently — idempotencyKey keyed on (recurring id,
// occurrence date) means a retry after a crash can never double-create.
export async function processDueRecurringTransactions() {
  const results = [];
  for (;;) {
    const result = await claimNextDue();
    if (!result) break;
    const { claimed, occurrenceDate } = result;

    const transaction = await createTransaction(
      claimed.userId,
      {
        type: claimed.type,
        amountMinor: claimed.amountMinor,
        accountId: claimed.accountId,
        categoryId: claimed.categoryId,
        itemId: claimed.itemId,
        notes: claimed.notes,
        occurredAt: occurrenceDate,
        idempotencyKey: `recurring:${claimed._id}:${occurrenceDate.toISOString()}`,
      },
      'recurring'
    );
    results.push(transaction);
  }
  return results;
}
