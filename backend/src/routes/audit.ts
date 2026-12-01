import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import {
  listAuditLogsHandler,
  getAuditLogHandler,
  listUserAuditLogsHandler,
  listActionAuditLogsHandler
} from '../controllers/auditController';

const router = Router();

// Admin only routes
router.get('/', authMiddleware, listAuditLogsHandler);
router.get('/user/:usuario_id', authMiddleware, listUserAuditLogsHandler);
router.get('/action/:accion', authMiddleware, listActionAuditLogsHandler);
router.get('/:id', authMiddleware, getAuditLogHandler);

export default router;
