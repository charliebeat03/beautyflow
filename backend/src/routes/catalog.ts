import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { professionalAccess } from '../middleware/professionalAccess';
import { createCatalogHandler, addImageHandler, listCatalogHandler } from '../controllers/catalogController';

const router = Router();

router.post('/', authMiddleware, professionalAccess, createCatalogHandler);
router.post('/:catalogoId/images', authMiddleware, professionalAccess, addImageHandler);
router.get('/perfil/:perfilId', listCatalogHandler);

export default router;
