import { env } from './src/config/env.js';
import { connectDB } from './src/config/db.js';
import app from './src/app.js';
import { startRecurringTransactionsJob } from './src/jobs/recurringTransactionsJob.js';

async function start() {
  await connectDB();
  startRecurringTransactionsJob();
  app.listen(env.PORT, () => {
    console.log(`Server listening on http://localhost:${env.PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
