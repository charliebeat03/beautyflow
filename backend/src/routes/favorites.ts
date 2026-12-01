import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import {
  addToFavoritesHandler,
  removeFromFavoritesHandler,
  listMyFavoritesHandler,
  checkFavoriteHandler,
  getFavoritesCountHandler
} from '../controllers/favoritesController';

const router = Router();

router.post('/', authMiddleware, addToFavoritesHandler);
router.delete('/:perfil_id', authMiddleware, removeFromFavoritesHandler);
router.get('/check/:perfil_id', authMiddleware, checkFavoriteHandler);
router.get('/count/:perfil_id', getFavoritesCountHandler);
router.get('/', authMiddleware, listMyFavoritesHandler);

export default router;
