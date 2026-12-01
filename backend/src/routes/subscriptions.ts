import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import {
  listPlansHandler,
  getPlanHandler,
  createSubscriptionHandler,
  getMySubscriptionHandler,
  renewSubscriptionHandler,
  cancelSubscriptionHandler,
  subscriptionHistoryHandler
} from '../controllers/subscriptionController';

const router = Router();

router.get('/plans', listPlansHandler);
router.get('/history', authMiddleware, subscriptionHistoryHandler);
router.get('/plans/:id', getPlanHandler);
router.post('/subscribe', authMiddleware, createSubscriptionHandler);
router.get('/my', authMiddleware, getMySubscriptionHandler);
router.post('/renew', authMiddleware, renewSubscriptionHandler);
router.put('/cancel/:id', authMiddleware, cancelSubscriptionHandler);

export default router;
