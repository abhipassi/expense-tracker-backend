import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { PasswordResetToken } from '../models/PasswordResetToken.js';
import { sendPasswordResetEmail } from './emailService.js';
import { ApiError } from '../utils/apiResponse.js';

const SALT_ROUNDS = 12;
const RESET_TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour

function hashResetToken(rawToken) {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

export async function hashPassword(plainPassword) {
  return bcrypt.hash(plainPassword, SALT_ROUNDS);
}

export async function verifyPassword(plainPassword, passwordHash) {
  return bcrypt.compare(plainPassword, passwordHash);
}

export function signToken(user) {
  return jwt.sign({ sub: user._id.toString(), role: user.role }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  });
}

export function verifyToken(token) {
  return jwt.verify(token, env.JWT_SECRET);
}

export async function registerUser({ email, password }) {
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  const passwordHash = await hashPassword(password);
  // role is always 'user' here — never taken from client input, so a user
  // can never assign themselves admin privileges via this endpoint.
  const user = await User.create({ email, passwordHash, role: 'user' });
  return user;
}

export async function loginUser({ email, password }) {
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  if (user.status === 'suspended') {
    throw new ApiError(403, 'This account has been suspended');
  }

  const isValid = await verifyPassword(password, user.passwordHash);
  if (!isValid) {
    throw new ApiError(401, 'Invalid email or password');
  }

  user.lastLoginAt = new Date();
  await user.save();

  return user;
}

export async function changePassword({ user, currentPassword, newPassword }) {
  const isValid = await verifyPassword(currentPassword, user.passwordHash);
  if (!isValid) {
    throw new ApiError(401, 'Current password is incorrect');
  }
  user.passwordHash = await hashPassword(newPassword);
  await user.save();
}

// Always resolves without revealing whether the email exists, to avoid
// leaking which addresses are registered.
export async function requestPasswordReset({ email }) {
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) return;

  const rawToken = crypto.randomBytes(32).toString('hex');
  await PasswordResetToken.create({
    userId: user._id,
    tokenHash: hashResetToken(rawToken),
    expiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MS),
  });

  const resetUrl = `${env.FRONTEND_URL}/reset-password?token=${rawToken}`;
  await sendPasswordResetEmail({ to: user.email, resetUrl });
}

export async function resetPassword({ token, newPassword }) {
  const tokenHash = hashResetToken(token);
  const resetToken = await PasswordResetToken.findOne({ tokenHash });

  if (!resetToken || resetToken.usedAt || resetToken.expiresAt < new Date()) {
    throw new ApiError(400, 'This reset link is invalid or has expired');
  }

  const user = await User.findById(resetToken.userId);
  if (!user) {
    throw new ApiError(400, 'This reset link is invalid or has expired');
  }

  user.passwordHash = await hashPassword(newPassword);
  await user.save();

  resetToken.usedAt = new Date();
  await resetToken.save();
}
