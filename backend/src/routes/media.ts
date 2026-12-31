import {Router} from 'express';import {authMiddleware} from '../middleware/auth';import {mediaLimiter} from '../middleware/rateLimit';import {uploadImage,imageHandler} from '../controllers/mediaController';
const r=Router();r.post('/image',authMiddleware,mediaLimiter,uploadImage.single('image'),imageHandler);export default r;
