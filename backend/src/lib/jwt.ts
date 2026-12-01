import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

const ACCESS_EXPIRES = '15m';
const REFRESH_EXPIRES = '30d';

function getAccessSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET not set');
  return secret;
}

function getRefreshSecret() {
  const secret = process.env.JWT_REFRESH_SECRET;
  if (!secret) throw new Error('JWT_REFRESH_SECRET not set');
  return secret;
}

export function signAccessToken(payload: object) {
  return jwt.sign(payload, getAccessSecret(), { expiresIn: ACCESS_EXPIRES });
}

export function signRefreshToken(payload: object) {
  return jwt.sign(payload, getRefreshSecret(), { expiresIn: REFRESH_EXPIRES });
}

export function verifyAccessToken(token: string) {
  return jwt.verify(token, getAccessSecret()) as any;
}

export function verifyRefreshToken(token: string) {
  return jwt.verify(token, getRefreshSecret()) as any;
}

export function decodeToken(token: string) {
  return jwt.decode(token) as any;
}

export function getTokenExpiryIso(token: string): string | null {
  try {
    const decoded: any = decodeToken(token);
    if (decoded && decoded.exp) return new Date(decoded.exp * 1000).toISOString();
    return null;
  } catch {
    return null;
  }
}
