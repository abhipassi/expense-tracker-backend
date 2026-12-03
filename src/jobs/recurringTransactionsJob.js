import cron from 'node-cron';
import { processDueRecurringTransactions } from '../services/recurringService.js';

// Runs hourly. Only meaningful on an always-running server — if deployed on
// infra that sleeps (most free tiers), this never fires while asleep, so
// `processDueRecurringTransactions` must also be triggerable via the
// external-scheduler endpoint below for catch-up processing. See
// docs/SCHEDULED_JOBS.md.
export function startRecurringTransactionsJob() {
  cron.schedule('0 * * * *', async () => {
    try {
      const created = await processDueRecurringTransactions();
      if (created.length) console.log(`Recurring job: created ${created.length} transaction(s).`);
    } catch (err) {
      console.error('Recurring job failed:', err);
    }
  });
}
