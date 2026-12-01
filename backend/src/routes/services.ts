import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { professionalAccess } from '../middleware/professionalAccess';
import {
  createServiceHandler,
  listServicesHandler,
  updateServiceHandler,
  deactivateServiceHandler,
  getPublicServiceHandler
} from '../controllers/servicesController';

const router = Router();

router.post('/', authMiddleware, professionalAccess, createServiceHandler);
router.get('/perfil/:perfilId', listServicesHandler);
router.get('/:id', getPublicServiceHandler);
router.put('/:id', authMiddleware, professionalAccess, updateServiceHandler);
router.delete('/:id', authMiddleware, professionalAccess, deactivateServiceHandler);

export default router;
