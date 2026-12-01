import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import {
  listProvinciasHandler,
  listMunicipiosHandler,
  listCategoriasHandler,
  searchProfessionalsHandler
} from '../controllers/directoryController';

const router = Router();

router.get('/provincias', listProvinciasHandler);
router.get('/municipios/:provincia_id', listMunicipiosHandler);
router.get('/categorias', listCategoriasHandler);
router.get('/search', searchProfessionalsHandler);

export default router;
