import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import {
  createPaymentHandler,
  getPaymentHandler,
  listMyPaymentsHandler,
  listPendingPaymentsHandler,
  listAllPaymentsHandler,
  approvePaymentHandler,
  rejectPaymentHandler
} from '../controllers/paymentController';

const router = Router();

router.post('/', authMiddleware, createPaymentHandler);
router.get('/', authMiddleware, listMyPaymentsHandler);

// Admin routes must be declared before the generic /:id route.
router.get('/admin/pending', authMiddleware, listPendingPaymentsHandler);
router.get('/admin/all', authMiddleware, listAllPaymentsHandler);
router.post('/admin/:id/approve', authMiddleware, approvePaymentHandler);
router.post('/admin/:id/reject', authMiddleware, rejectPaymentHandler);
router.get('/:id', authMiddleware, getPaymentHandler);

export default router;
