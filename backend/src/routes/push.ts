import { Router } from 'express';
import { auth } from '../middleware/auth';
import * as pushCtrl from '../controllers/pushController';

const router = Router();

router.post('/subscribe', auth, pushCtrl.subscribeToPushHandler);
router.post('/unsubscribe', auth, pushCtrl.unsubscribeFromPushHandler);
router.post('/test', auth, pushCtrl.sendTestPushHandler);
router.get('/subscriptions', auth, pushCtrl.getPushSubscriptionsHandler);
router.get('/vapid-key', pushCtrl.getVAPIDPublicKeyHandler);

export default router;
