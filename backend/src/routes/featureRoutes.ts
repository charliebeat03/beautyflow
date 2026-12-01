import {Router} from 'express';import {authMiddleware} from '../middleware/auth';import {listFlagsHandler,listBetaFlagsHandler,createTesterFeedbackHandler} from '../controllers/testersController';
const r=Router();
r.get('/',listFlagsHandler);
r.get('/beta',listBetaFlagsHandler);
r.get('/tester/features',authMiddleware,listFlagsHandler);
r.post('/tester/feedback',authMiddleware,createTesterFeedbackHandler);
export default r;
