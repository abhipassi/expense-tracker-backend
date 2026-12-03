import { connectDB, disconnectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { hashPassword } from '../services/authService.js';

// Creates the first admin account from env vars. Never hardcode credentials;
// run with ADMIN_EMAIL / ADMIN_PASSWORD set in .env.
async function run() {
  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
    console.error('ADMIN_EMAIL and ADMIN_PASSWORD must be set to seed the admin account.');
    process.exit(1);
  }

  await connectDB();

  const email = process.env.ADMIN_EMAIL.toLowerCase();
  const existing = await User.findOne({ email });
  if (existing) {
    console.log(`An account for ${email} already exists (role: ${existing.role}). Nothing to do.`);
    await disconnectDB();
    return;
  }

  const passwordHash = await hashPassword(process.env.ADMIN_PASSWORD);
  await User.create({ email, passwordHash, role: 'admin', status: 'active' });

  console.log(`Admin account created for ${email}.`);
  await disconnectDB();
}

run().catch((err) => {
  console.error('Failed to seed admin:', err);
  process.exit(1);
});
