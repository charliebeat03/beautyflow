import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import {
  createRatingHandler,
  getRatingHandler,
  listRatingsHandler,
  getProfessionalStatsHandler,
  getProfessionalStatsByProfileHandler,
  updateRatingHandler
} from '../controllers/ratingsController';

const router = Router();

router.post('/', authMiddleware, createRatingHandler);
router.get('/profile/:perfil_id/stats', getProfessionalStatsByProfileHandler);
router.get('/professional/:profesional_id/stats', getProfessionalStatsHandler);
router.get('/professional/:profesional_id', listRatingsHandler);
router.get('/:id', authMiddleware, getRatingHandler);
router.patch('/:id', authMiddleware, updateRatingHandler);

export default router;
