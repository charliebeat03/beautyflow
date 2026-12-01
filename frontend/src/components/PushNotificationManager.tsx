import React, { useEffect, useState } from 'react';
import * as api from '../api';

export default function PushNotificationManager() {
  const [isSupported, setIsSupported] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Check if push notifications are supported
    const supported = 'serviceWorker' in navigator && 'PushManager' in window;
    setIsSupported(supported);

    if (supported) {
      checkSubscriptionStatus();
    }
  }, []);

  async function checkSubscriptionStatus() {
    try {
      if (!('serviceWorker' in navigator)) return;
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      setIsSubscribed(!!sub);
    } catch (err) {
      console.warn('Failed to check subscription status:', err);
    }
  }

  async function handleToggle() {
    try {
      setLoading(true);
      setError(null);

      if (isSubscribed) {
        await handleUnsubscribe();
      } else {
        await handleSubscribe();
      }
    } catch (err: any) {
      setError(err.message || 'Error updating notifications');
    } finally {
      setLoading(false);
    }
  }

  async function handleSubscribe() {
    // Request notification permission
    if (typeof Notification === 'undefined') {
      setError('Las notificaciones no están disponibles en este navegador');
      return;
    }
    if (Notification.permission === 'denied') {
      setError('Notification permission denied');
      return;
    }

    if (Notification.permission === 'default') {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        setError('Notification permission denied');
        return;
      }
    }

    // Get service worker registration
    const reg = await navigator.serviceWorker.ready;

    // Get VAPID public key
    const vapidResponse = await api.getVAPIDPublicKey();
    const vapidPublicKey = vapidResponse.publicKey;

    // pushManager expects the VAPID key as raw bytes, not a base64url string.
    const padding = '='.repeat((4 - (vapidPublicKey.length % 4)) % 4);
    const base64 = vapidPublicKey.replace(/-/g, '+').replace(/_/g, '/') + padding;
    const binary = atob(base64);
    const applicationServerKey = Uint8Array.from(binary, char => char.charCodeAt(0));

    const subscription = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey
    });

    // Send subscription to backend
    await api.subscribeToPush(subscription.toJSON());
    setIsSubscribed(true);
  }

  async function handleUnsubscribe() {
    const reg = await navigator.serviceWorker.ready;
    const subscription = await reg.pushManager.getSubscription();

    if (subscription) {
      await api.unsubscribeFromPush(subscription.endpoint);
      await subscription.unsubscribe();
      setIsSubscribed(false);
    }
  }

  if (!isSupported) {
    return <p style={{ color: '#999' }}>Push notifications not supported in this browser</p>;
  }

  return (
    <div style={{ padding: '12px', border: '1px solid #ddd', borderRadius: '4px' }}>
      <h4>Push Notifications</h4>
      <p style={{ margin: '8px 0', fontSize: '14px' }}>
        {isSubscribed ? '✓ Enabled' : '○ Disabled'}
      </p>
      {error && <p style={{ color: 'red', margin: '8px 0' }}>{error}</p>}
      <button
        onClick={handleToggle}
        disabled={loading}
        style={{
          padding: '8px 16px',
          backgroundColor: isSubscribed ? '#f44336' : '#4CAF50',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: loading ? 'not-allowed' : 'pointer',
          opacity: loading ? 0.6 : 1
        }}
      >
        {loading ? 'Loading...' : isSubscribed ? 'Disable' : 'Enable'}
      </button>
    </div>
  );
}
