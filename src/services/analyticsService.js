import mongoose from 'mongoose';
import { Transaction } from '../models/Transaction.js';
import { Account } from '../models/Account.js';
import { listAccountsWithBalances } from './accountService.js';

function dateMatch(startDate, endDate) {
  const match = {};
  if (startDate || endDate) {
    match.occurredAt = {};
    if (startDate) match.occurredAt.$gte = new Date(startDate);
    if (endDate) match.occurredAt.$lte = new Date(endDate);
  }
  return match;
}

// Single aggregation call for the dashboard's summary cards instead of one
// query per card.
export async function getDashboardSummary(userId, { startDate, endDate }) {
  const userObjectId = new mongoose.Types.ObjectId(userId);
  const match = { userId: userObjectId, type: { $in: ['income', 'expense'] }, ...dateMatch(startDate, endDate) };

  const [totals, recentTransactions, accounts] = await Promise.all([
    Transaction.aggregate([
      { $match: match },
      { $group: { _id: '$type', total: { $sum: '$amountMinor' } } },
    ]),
    Transaction.find({ userId }).sort({ occurredAt: -1 }).limit(10),
    listAccountsWithBalances(userId),
  ]);

  const incomeMinor = totals.find((t) => t._id === 'income')?.total || 0;
  const expenseMinor = totals.find((t) => t._id === 'expense')?.total || 0;
  const totalBalanceMinor = accounts.reduce((sum, a) => sum + a.balanceMinor, 0);

  return {
    incomeMinor,
    expenseMinor,
    netSavingsMinor: incomeMinor - expenseMinor,
    totalBalanceMinor,
    accounts,
    recentTransactions,
  };
}

export async function getSpendingByCategory(userId, { startDate, endDate }) {
  const match = { userId: new mongoose.Types.ObjectId(userId), type: 'expense', ...dateMatch(startDate, endDate) };
  return Transaction.aggregate([
    { $match: match },
    { $group: { _id: { categoryId: '$categoryId', name: '$categorySnapshot' }, total: { $sum: '$amountMinor' } } },
    { $sort: { total: -1 } },
    { $project: { _id: 0, categoryId: '$_id.categoryId', name: '$_id.name', total: 1 } },
  ]);
}

export async function getSpendingByItem(userId, { startDate, endDate }) {
  const match = {
    userId: new mongoose.Types.ObjectId(userId),
    type: 'expense',
    itemId: { $ne: null },
    ...dateMatch(startDate, endDate),
  };
  return Transaction.aggregate([
    { $match: match },
    { $group: { _id: { itemId: '$itemId', name: '$itemSnapshot' }, total: { $sum: '$amountMinor' }, count: { $sum: 1 } } },
    { $sort: { total: -1 } },
    { $limit: 10 },
    { $project: { _id: 0, itemId: '$_id.itemId', name: '$_id.name', total: 1, count: 1 } },
  ]);
}

export async function getSpendingByAccount(userId, { startDate, endDate }) {
  const match = { userId: new mongoose.Types.ObjectId(userId), type: 'expense', ...dateMatch(startDate, endDate) };
  const rows = await Transaction.aggregate([
    { $match: match },
    { $group: { _id: '$accountId', total: { $sum: '$amountMinor' } } },
  ]);
  const accounts = await Account.find({ _id: { $in: rows.map((r) => r._id) } }).select('name');
  const nameById = new Map(accounts.map((a) => [a._id.toString(), a.name]));
  return rows.map((r) => ({ accountId: r._id, name: nameById.get(r._id.toString()), total: r.total }));
}

// granularity 'day' | 'month'
export async function getTrends(userId, { startDate, endDate, granularity = 'day' }) {
  const match = { userId: new mongoose.Types.ObjectId(userId), type: { $in: ['income', 'expense'] }, ...dateMatch(startDate, endDate) };
  const dateFormat = granularity === 'month' ? '%Y-%m' : '%Y-%m-%d';

  return Transaction.aggregate([
    { $match: match },
    {
      $group: {
        _id: { period: { $dateToString: { format: dateFormat, date: '$occurredAt' } }, type: '$type' },
        total: { $sum: '$amountMinor' },
      },
    },
    { $sort: { '_id.period': 1 } },
  ]);
}

export async function getMonthComparison(userId, { thisMonthStart, thisMonthEnd, lastMonthStart, lastMonthEnd }) {
  const [thisMonth, lastMonth] = await Promise.all([
    getDashboardSummary(userId, { startDate: thisMonthStart, endDate: thisMonthEnd }),
    getDashboardSummary(userId, { startDate: lastMonthStart, endDate: lastMonthEnd }),
  ]);
  return {
    thisMonth: { incomeMinor: thisMonth.incomeMinor, expenseMinor: thisMonth.expenseMinor },
    lastMonth: { incomeMinor: lastMonth.incomeMinor, expenseMinor: lastMonth.expenseMinor },
  };
}
