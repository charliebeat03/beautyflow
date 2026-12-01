import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { professionalAccess } from '../middleware/professionalAccess';
import {
  createAvailabilityHandler,
  listAvailabilityHandler,
  updateAvailabilityHandler,
  deleteAvailabilityHandler
} from '../controllers/availabilityController';

const router = Router();

router.post('/', authMiddleware, professionalAccess, createAvailabilityHandler);
router.get('/perfil/:perfilId', listAvailabilityHandler);
router.put('/:id', authMiddleware, professionalAccess, updateAvailabilityHandler);
router.delete('/:id', authMiddleware, professionalAccess, deleteAvailabilityHandler);

export default router;
