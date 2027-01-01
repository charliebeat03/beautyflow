export function getCookieOptions() {
  const production = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: production,
    // Render's onrender.com subdomains are separate sites (public suffix boundary).
    // Cross-site fetch requests need SameSite=None and Secure in production.
    // Do not set Domain=.onrender.com: it is a public suffix and browsers reject it.
    sameSite: (production ? 'none' : 'lax') as 'none' | 'lax',
    path: '/',
    maxAge: 1000 * 60 * 60 * 24 * 30
  };
}
