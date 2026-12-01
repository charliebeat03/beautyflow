import { query } from '../db/index';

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
  try {
    // Get webpush library dynamically
    const webpush = require('web-push');
    const vapidPublicKey = process.env.VAPID_PUBLIC_KEY;
    const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY;

    if (!vapidPublicKey || !vapidPrivateKey) {
      console.warn('VAPID keys not configured, skipping push');
      return;
    }

    webpush.setVapidDetails(
      process.env.VAPID_SUBJECT || 'mailto:admin@beautyflow.local',
      vapidPublicKey,
      vapidPrivateKey
    );

    const subs = await getPushSubscriptions(userId);
    for (const sub of subs) {
      try {
        await webpush.sendNotification(sub.subscription, JSON.stringify({
          title,
          options: {
            icon: '/web-app-manifest-192x192.png',
            badge: '/web-app-manifest-192x192.png',
            ...options
          }
        }));
      } catch (err: any) {
        if (err.statusCode === 410) {
          // Subscription expired, remove it
          await unsubscribeFromPush(userId, sub.subscription.endpoint);
        } else {
          console.warn('Failed to send push notification:', err.message);
        }
      }
    }
  } catch (err) {
    console.error('Push notification service error:', err);
  }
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
