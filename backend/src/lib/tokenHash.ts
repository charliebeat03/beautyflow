import crypto from 'crypto';

export function hashRefreshToken(token: string): string {
  const key = process.env.REFRESH_TOKEN_HASH_SECRET || process.env.JWT_REFRESH_SECRET;
  if (!key) throw new Error('REFRESH_TOKEN_HASH_SECRET or JWT_REFRESH_SECRET must be configured');
  return crypto.createHmac('sha256', key).update(token).digest('hex');
}
