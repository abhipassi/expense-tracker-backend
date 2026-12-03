import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

// Configurable email provider: uses real SMTP when credentials are set,
// otherwise logs to the console so local dev works without an email account.
const transporter = env.SMTP_HOST
  ? nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
    })
  : null;

export async function sendPasswordResetEmail({ to, resetUrl }) {
  const subject = 'Reset your Expense Tracker password';
  const text = `We received a request to reset your password. This link expires in 1 hour:\n\n${resetUrl}\n\nIf you did not request this, you can ignore this email.`;

  if (!transporter) {
    console.log(`[email:dev] To: ${to} | Subject: ${subject}\n${text}`);
    return;
  }

  await transporter.sendMail({ from: env.EMAIL_FROM, to, subject, text });
}
