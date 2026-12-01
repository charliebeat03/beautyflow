import express from 'express';
import * as ctrl from '../controllers/profileController';
import { authMiddleware } from '../middleware/auth';
import { professionalAccess } from '../middleware/professionalAccess';

const router = express.Router();

router.post('/professional-profile', authMiddleware, ctrl.createProfile);
router.get('/professional-profile/me', authMiddleware, ctrl.getMyProfile);
router.get('/professional-profile/slug/:slug', ctrl.getProfileBySlug);
router.get('/professional-profile/search', ctrl.searchProfiles);
router.get('/professional-profile/:id', ctrl.getProfileById);
router.put('/professional-profile/:id', authMiddleware, professionalAccess, ctrl.updateProfile);

export default router;
