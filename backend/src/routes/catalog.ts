import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { professionalAccess } from '../middleware/professionalAccess';
import {
  createCatalogHandler,
  addImageHandler,
  listCatalogHandler,
  listMyCatalogHandler,
  updateCatalogHandler,
  deleteCatalogHandler,
  deleteCatalogImageHandler
} from '../controllers/catalogController';

const router = Router();

// Private owner workspace must be registered before public profile routes.
router.get('/mine', authMiddleware, professionalAccess, listMyCatalogHandler);
router.get('/perfil/:perfilId', listCatalogHandler);
router.post('/', authMiddleware, professionalAccess, createCatalogHandler);
router.post('/:catalogoId/images', authMiddleware, professionalAccess, addImageHandler);
router.put('/:catalogoId', authMiddleware, professionalAccess, updateCatalogHandler);
router.delete('/:catalogoId', authMiddleware, professionalAccess, deleteCatalogHandler);
router.delete('/images/:imageId', authMiddleware, professionalAccess, deleteCatalogImageHandler);

export default router;
