import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import {
  createReservationHandler,
  getReservationHandler,
  listMyReservationsHandler,
  cancelReservationHandler,
  manageProfessionalReservationHandler
} from '../controllers/reservationController';

const router = Router();

router.post('/', authMiddleware, createReservationHandler);
router.get('/:id', authMiddleware, getReservationHandler);
router.get('/', authMiddleware, listMyReservationsHandler);
router.post('/:id/cancel', authMiddleware, cancelReservationHandler);
router.post('/:id/manage', authMiddleware, manageProfessionalReservationHandler);

export default router;
