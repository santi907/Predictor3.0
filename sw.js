// ============================================================
// sw.js – Service Worker con caché offline tolerante (v2.1)
// ============================================================
const CACHE_NAME = 'pizarra-futbolera-v2';
const CORE_ASSETS = [
  './',
  './index.html',
  './registro.html',
  './styles.css',
  './manifest.json',
  './app.js',
  './app-integracion.js',
  './api.js',
  './leagues.js',
  './model.js',
  './picks.js',
  './ratings.js',
  './stats.js',
  './registro.js',
  './clv.js',
  './params.json',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await Promise.allSettled(
        CORE_ASSETS.map(async (asset) => {
          const res = await fetch(asset, { cache: 'no-cache' });
          if (res.ok) await cache.put(asset, res);
        })
      );
    })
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
  const { request } = event;
  if (request.method !== 'GET') return;

  if (request.url.includes('bzzoiro.com')) return;

  event.respondWith(
    fetch(request)
      .then((res) => {
        if (res && res.status === 200) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
        }
        return res;
      })
      .catch(() => caches.match(request))
  );
});
