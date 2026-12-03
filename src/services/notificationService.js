import { Notification } from '../models/Notification.js';

export async function createNotification(userId, { type, title, body, payload }) {
  return Notification.create({ userId, type, title, body, payload });
}

export async function listNotifications(userId) {
  return Notification.find({ userId }).sort({ createdAt: -1 }).limit(50);
}

export async function markNotificationRead(userId, notificationId) {
  return Notification.findOneAndUpdate(
    { _id: notificationId, userId },
    { readAt: new Date() },
    { returnDocument: 'after' }
  );
}

// Called after an expense is saved; fires once per threshold crossed (not
// on every transaction once a threshold is already passed this month).
export async function checkBudgetThresholds(userId, budget) {
  const thresholds = [50, 80, 100];
  for (const pct of thresholds) {
    if (budget.utilizationPct >= pct) {
      const alreadyNotified = await Notification.findOne({
        userId,
        type: pct >= 100 ? 'budget_exceeded' : 'budget_threshold',
        'payload.budgetId': budget._id.toString(),
        'payload.month': budget.month,
        'payload.threshold': pct,
      });
      if (!alreadyNotified) {
        await createNotification(userId, {
          type: pct >= 100 ? 'budget_exceeded' : 'budget_threshold',
          title: pct >= 100 ? 'Budget exceeded' : `Budget ${pct}% reached`,
          body: `You've used ${budget.utilizationPct}% of your ${budget.month} budget.`,
          payload: { budgetId: budget._id.toString(), month: budget.month, threshold: pct },
        });
      }
    }
  }
}
