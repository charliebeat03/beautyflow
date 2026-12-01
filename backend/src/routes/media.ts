import {Router} from 'express';import {authMiddleware} from '../middleware/auth';import {uploadImage,imageHandler} from '../controllers/mediaController';
const r=Router();r.post('/image',authMiddleware,uploadImage.single('image'),imageHandler);export default r;
