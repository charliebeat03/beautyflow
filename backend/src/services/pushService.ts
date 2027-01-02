import { query } from '../db/index';
import {runWithDbContext} from '../db/context';

// Generate VAPID keys (run once and store in .env)
// Command: node -e "const webpush = require('web-push'); const vapidKeys = webpush.generateVAPIDKeys(); console.log(JSON.stringify(vapidKeys));"

export async function subscribeToPush(userId: string, subscription: any) {
  // Store subscription in DB
  const res = await query(
    `INSERT INTO push_subscriptions (usuario_id, subscription, created_at)
     VALUES ($1, $2, now())
     ON CONFLICT (usuario_id, subscription) DO NOTHING
     RETURNING *`,
    [userId, JSON.stringify(subscription)]
  );
  return res.rows[0] || null;
}

export async function unsubscribeFromPush(userId: string, endpoint: string) {
  const res = await query(
    `DELETE FROM push_subscriptions WHERE usuario_id = $1 AND subscription->>'endpoint' = $2 RETURNING *`,
    [userId, endpoint]
  );
  return res.rows[0] || null;
}

export async function getPushSubscriptions(userId: string) {
  const res = await query(
    `SELECT * FROM push_subscriptions WHERE usuario_id = $1`,
    [userId]
  );
  return res.rows.map((row: any) => ({
    ...row,
    subscription: typeof row.subscription === 'string' ? JSON.parse(row.subscription) : row.subscription
  }));
}

export async function sendPushNotification(userId: string, title: string, options: any = {}) {
  const result = { sent: 0, failed: 0, removed: 0, skipped: false };
  const vapidPublicKey = process.env.VAPID_PUBLIC_KEY;
  const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY;
  if (!vapidPublicKey || !vapidPrivateKey) {
    console.warn('VAPID keys not configured; push delivery skipped');
    result.skipped = true;
    return result;
  }

  try {
    const webpush = require('web-push');
    webpush.setVapidDetails(
      process.env.VAPID_SUBJECT || 'mailto:admin@beautyflow.local',
      vapidPublicKey,
      vapidPrivateKey
    );
    const subscriptions = await runWithDbContext({userId},()=>getPushSubscriptions(userId));
    if (!subscriptions.length) return result;

    const payload = JSON.stringify({
      title,
      options: {
        ...options,
        body: options.body || '',
        icon: '/web-app-manifest-192x192.png',
        badge: '/brand/beautyflow-badge-96.png',
        silent: false,
        vibrate: options.vibrate || [120,60,120],
        renotify: true
      }
    });

    for (const item of subscriptions) {
      try {
        await webpush.sendNotification(item.subscription, payload, { TTL: 3600, urgency: 'high' });
        result.sent += 1;
      } catch (err: any) {
        result.failed += 1;
        if (err?.statusCode === 404 || err?.statusCode === 410) {
          await runWithDbContext({userId},()=>unsubscribeFromPush(userId, item.subscription.endpoint));
          result.removed += 1;
        } else {
          console.warn('Push delivery failed for subscription:', err?.statusCode || err?.message || err);
        }
      }
    }
  } catch (err: any) {
    result.failed += 1;
    console.error('Push notification service error:', err?.message || err);
  }
  return result;
}

export async function sendPushToAll(title: string, body: string, options: any = {}) {
  try {
    const webpush = require('web-push');
    const vapidPublicKey = process.env.VAPID_PUBLIC_KEY;
    const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY;

    if (!vapidPublicKey || !vapidPrivateKey) {
      console.warn('VAPID keys not configured, skipping broadcast push');
      return;
    }

    webpush.setVapidDetails(
      process.env.VAPID_SUBJECT || 'mailto:admin@beautyflow.local',
      vapidPublicKey,
      vapidPrivateKey
    );

    const res = await query('SELECT DISTINCT usuario_id FROM push_subscriptions');
    const userIds = res.rows.map((r: any) => r.usuario_id);

    for (const userId of userIds) {
      await sendPushNotification(userId, title, { body, ...options });
    }
  } catch (err) {
    console.error('Broadcast push error:', err);
  }
}

export function validatePushConfiguration(){
 const publicKey=process.env.VAPID_PUBLIC_KEY,privateKey=process.env.VAPID_PRIVATE_KEY;
 if(!publicKey||!privateKey)return {configured:false,valid:false,error:'VAPID keys are not configured'};
 try{
  const webpush=require('web-push');
  webpush.setVapidDetails(process.env.VAPID_SUBJECT||'mailto:admin@beautyflow.local',publicKey,privateKey);
  return {configured:true,valid:true};
 }catch(err:any){return {configured:true,valid:false,error:err?.message||'Invalid VAPID configuration'};}
}
