import { describe, it, expect, afterEach } from 'vitest';
import { getCookieOptions } from '../backend/src/lib/cookies';

const originalNodeEnv = process.env.NODE_ENV;
afterEach(() => {
  if (originalNodeEnv === undefined) delete process.env.NODE_ENV;
  else process.env.NODE_ENV = originalNodeEnv;
});

describe('auth cookie policy', () => {
  it('uses Secure + SameSite=None for cross-site Render production requests', () => {
    process.env.NODE_ENV = 'production';
    expect(getCookieOptions()).toMatchObject({
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      path: '/',
      maxAge: 1000 * 60 * 60 * 24 * 30
    });
  });

  it('keeps local development cookies usable without HTTPS', () => {
    process.env.NODE_ENV = 'development';
    expect(getCookieOptions()).toMatchObject({
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      path: '/'
    });
  });
});
