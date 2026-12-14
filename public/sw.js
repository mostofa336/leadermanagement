// LEADER MANAGEMENT Service Worker (Offline Shell + Fresh Dynamic Routes)
const CACHE_NAME = 'leader-management-v3';
const PRECACHE_ASSETS = [
  '/manifest.json',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/pwa-maskable-512x512.png',
  '/apple-touch-icon.png',
  '/assets/login-logo.png',
  '/assets/js/pwa-install.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_ASSETS))
      .catch(() => Promise.resolve())
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  const isSameOrigin = url.origin === self.location.origin;
  const isGoogleFont =
    url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';

  if (!isSameOrigin && !isGoogleFont) return;

  // Never intercept API, AJAX, or Vite HMR/module endpoints
  if (
    isSameOrigin &&
    (url.pathname.startsWith('/api/') ||
      url.pathname.startsWith('/@') ||
      url.pathname.includes('ajax_') ||
      url.searchParams.has('ajax_action') ||
      url.searchParams.has('ajax_check'))
  ) {
    return;
  }

  // Static assets & icons & fonts -> Cache-first with background refresh + guaranteed Response fallback
  const isStaticAsset =
    isGoogleFont ||
    url.pathname.startsWith('/assets/') ||
    url.pathname.startsWith('/uploads/') ||
    url.pathname === '/manifest.json' ||
    /^\/(pwa-.*\.png|apple-touch-icon\.png)$/.test(url.pathname);

  if (isStaticAsset) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) {
          fetch(event.request)
            .then((resp) => {
              if (resp && resp.status === 200) {
                const copy = resp.clone();
                caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
              }
            })
            .catch(() => {});
          return cached;
        }
        return fetch(event.request)
          .then((resp) => {
            if (resp && resp.status === 200) {
              const copy = resp.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
            }
            return resp;
          })
          .catch(() => new Response('', { status: 503, statusText: 'Offline' }));
      })
    );
    return;
  }

  // Pages (HTML / PHP / Dashboard) -> Network-first with safe cache/offline Response fallback
  event.respondWith(
    fetch(event.request)
      .then((resp) => {
        if (resp && resp.status === 200) {
          const copy = resp.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return resp;
      })
      .catch(() =>
        caches.match(event.request).then(
          (cached) =>
            cached ||
            new Response(
              '<!DOCTYPE html><html lang="bn"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Offline | LEADER MANAGEMENT</title></head><body style="font-family:sans-serif;text-align:center;padding:48px;background:#f8fafc;color:#0f172a;"><h2>অফলাইন মোড</h2><p>ইন্টারনেট সংযোগ চালু করে পুনরায় চেষ্টা করুন।</p><button onclick="location.reload()" style="padding:10px 22px;border:none;border-radius:50px;background:#047857;color:#fff;font-weight:bold;cursor:pointer;">আবার চেষ্টা করুন</button></body></html>',
              { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
            )
        )
      )
  );
});
