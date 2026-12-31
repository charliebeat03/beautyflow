import {Router} from 'express';
import {authMiddleware} from '../middleware/auth';
import {listFlagsHandler,listBetaFlagsHandler,createTesterFeedbackHandler} from '../controllers/testersController';

const r=Router();
r.get('/',authMiddleware,listFlagsHandler);
r.get('/beta',authMiddleware,listBetaFlagsHandler);
r.get('/tester/features',authMiddleware,listFlagsHandler);
r.post('/tester/feedback',authMiddleware,createTesterFeedbackHandler);
export default r;
