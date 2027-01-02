import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import * as controller from '../controllers/professionalRequestController';

const router = Router();
router.post('/', authMiddleware, controller.createRequestHandler);
router.post('/submit', authMiddleware, controller.submitMyRequestHandler);
router.get('/my', authMiddleware, controller.getMyRequestHandler);
router.get('/admin/pending', authMiddleware, controller.listPendingRequestsHandler);
router.post('/admin/:id/approve', authMiddleware, controller.approveRequestHandler);
router.post('/admin/:id/reject', authMiddleware, controller.rejectRequestHandler);
export default router;
