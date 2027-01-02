import express from 'express';
import * as controller from '../controllers/authController';
import { loginLimiter, authLimiter } from '../middleware/rateLimit';
import { authMiddleware } from '../middleware/auth';

const router = express.Router();

router.post('/auth/register', authLimiter, controller.register);
router.post('/auth/password/forgot', authLimiter, controller.requestPasswordReset);
router.post('/auth/email/change-request', authMiddleware, authLimiter, controller.requestEmailChange);
router.post('/auth/email/confirm', authLimiter, controller.confirmEmailChange);
router.post('/auth/password/reset', authLimiter, controller.resetPassword);
router.post('/auth/login', loginLimiter, controller.login);
router.post('/auth/refresh', authLimiter, controller.refresh);
router.post('/auth/logout', controller.logout);
router.get('/auth/me', authMiddleware, controller.me);
router.get('/auth/socket-token', authMiddleware, controller.socketToken);
router.patch('/auth/me', authMiddleware, controller.updateMyAccount);
router.put('/auth/me/avatar', authMiddleware, controller.updateMyAvatar);
router.delete('/auth/account', authMiddleware, controller.deleteAccount);

export default router;
