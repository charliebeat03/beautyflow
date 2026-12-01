import { describe, it, expect } from 'vitest';
import { hashPassword, comparePassword } from '../backend/src/lib/password';

describe('password utils', () => {
  it('hashes and compares password', async () => {
    const pw = 'Password123!';
    const hash = await hashPassword(pw, 4);
    expect(typeof hash).toBe('string');
    const ok = await comparePassword(pw, hash);
    expect(ok).toBe(true);
  });
});
