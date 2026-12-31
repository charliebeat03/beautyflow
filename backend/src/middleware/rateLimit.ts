import rateLimit from 'express-rate-limit';

export const authLimiter = rateLimit({ windowMs: 15*60*1000, max: 30, standardHeaders: true, legacyHeaders: false });

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5,
  message: { success: false, message: 'Too many login attempts. Try again later.' },
  standardHeaders: true,
  legacyHeaders: false
});


export const mediaLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 12,
  keyGenerator: (req) => req.user?.id || 'anonymous',
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Has alcanzado el límite temporal de imágenes. Inténtalo más tarde.' }
});
