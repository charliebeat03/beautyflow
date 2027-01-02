export function getCookieOptions() {
  const production = process.env.NODE_ENV === 'production';
  const configured = (process.env.AUTH_COOKIE_SAMESITE || '').toLowerCase();
  const sameSite: 'none' | 'lax' = configured === 'lax' ? 'lax' : (production ? 'none' : 'lax');
  return {
    httpOnly: true,
    secure: production || sameSite === 'none',
    // Keep None for the current two-origin Render deployment. Set Lax only after
    // the API is reverse-proxied through the frontend's exact same origin.
    sameSite,
    path: '/',
    maxAge: 1000 * 60 * 60 * 24 * 30
  };
}
