import {Router} from 'express';
import {authMiddleware} from '../middleware/auth';
import * as controller from '../controllers/professionalClientsController';
const router=Router();
router.get('/',authMiddleware,controller.listClients);
router.post('/notes',authMiddleware,controller.addNote);
router.delete('/notes/:noteId',authMiddleware,controller.deleteNote);
export default router;
