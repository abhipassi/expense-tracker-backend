import {
  getDashboardSummary,
  getSpendingByCategory,
  getSpendingByItem,
  getSpendingByAccount,
  getTrends,
  getMonthComparison,
} from '../services/analyticsService.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const dashboardHandler = asyncHandler(async (req, res) => {
  const summary = await getDashboardSummary(req.user._id, req.query);
  sendSuccess(res, { data: summary });
});

export const byCategoryHandler = asyncHandler(async (req, res) => {
  const rows = await getSpendingByCategory(req.user._id, req.query);
  sendSuccess(res, { data: { rows } });
});

export const byItemHandler = asyncHandler(async (req, res) => {
  const rows = await getSpendingByItem(req.user._id, req.query);
  sendSuccess(res, { data: { rows } });
});

export const byAccountHandler = asyncHandler(async (req, res) => {
  const rows = await getSpendingByAccount(req.user._id, req.query);
  sendSuccess(res, { data: { rows } });
});

export const trendsHandler = asyncHandler(async (req, res) => {
  const rows = await getTrends(req.user._id, req.query);
  sendSuccess(res, { data: { rows } });
});

export const comparisonHandler = asyncHandler(async (req, res) => {
  const now = new Date();
  const thisMonthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const thisMonthEnd = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));
  const lastMonthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1));
  const lastMonthEnd = thisMonthStart;

  const comparison = await getMonthComparison(req.user._id, {
    thisMonthStart,
    thisMonthEnd,
    lastMonthStart,
    lastMonthEnd,
  });
  sendSuccess(res, { data: comparison });
});
