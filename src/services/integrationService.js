import crypto from 'node:crypto';
import { IntegrationToken } from '../models/IntegrationToken.js';
import { findOwnedOrFail } from '../utils/ownerGuard.js';

function hashToken(rawToken) {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

// Returns the raw token exactly once — only its hash is ever stored.
export async function createIntegrationToken(userId, { name, expiresAt }) {
  const rawToken = `exp_${crypto.randomBytes(32).toString('hex')}`;
  const token = await IntegrationToken.create({
    userId,
    name,
    tokenHash: hashToken(rawToken),
    expiresAt: expiresAt || null,
  });
  return { token, rawToken };
}

export async function listIntegrationTokens(userId) {
  const tokens = await IntegrationToken.find({ userId }).select('-tokenHash').sort({ createdAt: -1 });
  return tokens;
}

export async function revokeIntegrationToken(userId, tokenId) {
  const token = await findOwnedOrFail(IntegrationToken, tokenId, userId, 'Token not found');
  token.revokedAt = new Date();
  await token.save();
  return token;
}

// Used by the Bearer-auth middleware — never exposed directly.
export async function verifyIntegrationToken(rawToken) {
  const tokenHash = hashToken(rawToken);
  const token = await IntegrationToken.findOne({ tokenHash });
  if (!token) return null;
  if (token.revokedAt) return null;
  if (token.expiresAt && token.expiresAt < new Date()) return null;

  token.lastUsedAt = new Date();
  await token.save();
  return token;
}
