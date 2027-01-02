import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { professionalAccess } from '../middleware/professionalAccess';
import {
  createAvailabilityHandler,
  listAvailabilityHandler,
  updateAvailabilityHandler,
  deleteAvailabilityHandler,
  listMyAvailabilityHandler,
  listWeeklyScheduleHandler,
  saveWeeklyScheduleHandler,
  addDayOffHandler,
  removeDayOffHandler
} from '../controllers/availabilityController';

const router = Router();

router.post('/', authMiddleware, professionalAccess, createAvailabilityHandler);
router.get('/my/:perfilId', authMiddleware, professionalAccess, listMyAvailabilityHandler);
router.get('/weekly/:perfilId', authMiddleware, professionalAccess, listWeeklyScheduleHandler);
router.put('/weekly/:perfilId', authMiddleware, professionalAccess, saveWeeklyScheduleHandler);
router.post('/days-off/:perfilId', authMiddleware, professionalAccess, addDayOffHandler);
router.delete('/days-off/:perfilId/:fecha', authMiddleware, professionalAccess, removeDayOffHandler);
router.get('/perfil/:perfilId', listAvailabilityHandler);
router.put('/:id', authMiddleware, professionalAccess, updateAvailabilityHandler);
router.delete('/:id', authMiddleware, professionalAccess, deleteAvailabilityHandler);

export default router;
