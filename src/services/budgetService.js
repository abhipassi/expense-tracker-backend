import { Budget } from '../models/Budget.js';
import { Transaction } from '../models/Transaction.js';
import { findOwnedOrFail } from '../utils/ownerGuard.js';
import { ApiError } from '../utils/apiResponse.js';
import { checkBudgetThresholds } from './notificationService.js';

function monthRange(month) {
  const [year, m] = month.split('-').map(Number);
  const start = new Date(Date.UTC(year, m - 1, 1));
  const end = new Date(Date.UTC(year, m, 1));
  return { start, end };
}

async function computeSpent(userId, { categoryId, month }) {
  const { start, end } = monthRange(month);
  const match = { userId, type: 'expense', occurredAt: { $gte: start, $lt: end } };
  if (categoryId) match.categoryId = categoryId;

  const [row] = await Transaction.aggregate([
    { $match: match },
    { $group: { _id: null, total: { $sum: '$amountMinor' } } },
  ]);
  return row?.total || 0;
}

export async function listBudgetsWithUtilization(userId, month) {
  const budgets = await Budget.find({ userId, month });
  return Promise.all(
    budgets.map(async (budget) => {
      const spentMinor = await computeSpent(userId, { categoryId: budget.categoryId, month: budget.month });
      return {
        ...budget.toJSON(),
        spentMinor,
        remainingMinor: budget.limitMinor - spentMinor,
        utilizationPct: Math.round((spentMinor / budget.limitMinor) * 100),
      };
    })
  );
}

export async function createBudget(userId, payload) {
  if (payload.scope === 'category' && !payload.categoryId) {
    throw new ApiError(400, 'categoryId is required for a category-scoped budget');
  }
  try {
    return await Budget.create({ userId, categoryId: null, ...payload });
  } catch (err) {
    if (err.code === 11000) throw new ApiError(409, 'A budget for this scope and month already exists');
    throw err;
  }
}

export async function updateBudget(userId, budgetId, payload) {
  const budget = await findOwnedOrFail(Budget, budgetId, userId, 'Budget not found');
  Object.assign(budget, payload);
  await budget.save();
  return budget;
}

export async function deleteBudget(userId, budgetId) {
  const budget = await findOwnedOrFail(Budget, budgetId, userId, 'Budget not found');
  await budget.deleteOne();
}

// Best-effort: called after an expense is saved, to fire threshold
// notifications for any overall/category budget it affects this month.
export async function checkBudgetsForExpense(userId, transaction) {
  const month = transaction.occurredAt.toISOString().slice(0, 7);
  const budgets = await Budget.find({
    userId,
    month,
    $or: [{ scope: 'overall' }, { categoryId: transaction.categoryId }],
  });

  for (const budget of budgets) {
    const spentMinor = await computeSpent(userId, { categoryId: budget.categoryId, month });
    await checkBudgetThresholds(userId, {
      _id: budget._id,
      month: budget.month,
      utilizationPct: Math.round((spentMinor / budget.limitMinor) * 100),
    });
  }
}
