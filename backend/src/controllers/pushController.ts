import { Request, Response } from 'express';
import * as pushSvc from '../services/pushService';

export async function subscribeToPushHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });

  const { subscription } = req.body;
  if (!subscription || typeof subscription !== 'object' || typeof subscription.endpoint !== 'string' || !subscription.keys || typeof subscription.keys.p256dh !== 'string' || typeof subscription.keys.auth !== 'string') {
    return res.status(400).json({ error: 'Invalid subscription' });
  }

  try {
    const result = await pushSvc.subscribeToPush(user.id, subscription);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
}

export async function unsubscribeFromPushHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });

  const { endpoint } = req.body;
  if (!endpoint) return res.status(400).json({ error: 'Missing endpoint' });

  try {
    const result = await pushSvc.unsubscribeFromPush(user.id, endpoint);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
}

export async function getPushSubscriptionsHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });

  try {
    const subscriptions = await pushSvc.getPushSubscriptions(user.id);
    res.json({ success: true, data: subscriptions });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
}

export async function getVAPIDPublicKeyHandler(req: Request, res: Response) {
  const key = process.env.VAPID_PUBLIC_KEY;
  if (!key) {
    return res.status(500).json({ error: 'VAPID keys not configured' });
  }
  res.json({ publicKey: key });
}

export async function sendTestPushHandler(req: Request, res: Response) {
  const user = req.user;
  if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });
  try {
    const result = await pushSvc.sendPushNotification(user.id, 'BeautyFlow está conectado', {
      body: 'Esta es una notificación de prueba en este dispositivo.',
      tag: 'beautyflow-push-test',
      data: { url: '/#/notifications' }
    });
    if (result.skipped) return res.status(503).json({ success: false, message: 'El servidor no tiene configuradas las claves VAPID.', delivery: result });
    if (result.sent === 0) return res.status(409).json({ success: false, message: 'No hay una suscripción push activa para este usuario.', delivery: result });
    return res.json({ success: true, message: 'Notificación de prueba enviada.', delivery: result });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err?.message || 'No se pudo enviar la notificación de prueba.' });
  }
}
