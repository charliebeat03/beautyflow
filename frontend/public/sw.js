const CACHE_NAME = 'beautyflow-v15';
const APP_SHELL = [
  '/',
  '/index.html',
  '/site.webmanifest',
  '/favicon.svg',
  '/brand/beautyflow-mark.svg',
  '/brand/beautyflow-badge-96.png',
  '/brand/beautyflow-maskable.svg',
  '/brand/beautyflow-wordmark.svg'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(key => key.startsWith('beautyflow-') && key !== CACHE_NAME)
        .map(key => caches.delete(key))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).then(response => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put('/index.html', copy));
        }
        return response;
      }).catch(async () => {
        return (await caches.match('/index.html')) ||
          (await caches.match('/')) || Response.error();
      })
    );
    return;
  }

  // Cache only local static assets; API responses and personal data stay network-only.
  if (['script', 'style', 'image', 'font'].includes(request.destination)) {
    event.respondWith(
      caches.match(request).then(cached => {
        if (cached) return cached;
        return fetch(request).then(response => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
          }
          return response;
        });
      })
    );
  }
});

self.addEventListener('push', event => {
  let data = {};
  if (event.data) {
    try { data = event.data.json(); }
    catch { data = { title: 'BeautyFlow', options: { body: event.data.text() } }; }
  }
  const title = data.title || 'BeautyFlow';
  const supplied = data.options || {};
  const options = {
    body: supplied.body || data.body || 'Tienes una actualización en BeautyFlow.',
    icon: supplied.icon || '/web-app-manifest-192x192.png',
    badge: supplied.badge || '/brand/beautyflow-badge.svg',
    tag: supplied.tag || 'beautyflow-notification',
    renotify: true,
    silent: false,
    vibrate: [120, 60, 120],
    data: supplied.data || data.data || { url: '/' },
    timestamp: Date.now(),
    ...supplied,
    silent: false,
    vibrate: supplied.vibrate || [120, 60, 120],
    renotify: true
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || '/', self.location.origin).href;
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async clientList => {
    for (const client of clientList) {
      if ('focus' in client) {
        if ('navigate' in client && client.url !== target) await client.navigate(target);
        return client.focus();
      }
    }
    return self.clients.openWindow(target);
  }));
});
