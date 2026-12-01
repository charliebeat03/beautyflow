import express from 'express';
import { listFlagsHandler, setFlagHandler } from '../controllers/testersController';
import { authMiddleware } from '../middleware/auth';

const router = express.Router();

// List all flags (any authenticated user)
router.get('/', authMiddleware, listFlagsHandler);

// Enable/disable a flag: POST /:key?enable=true
router.post('/:key', authMiddleware, setFlagHandler);

export default router;
