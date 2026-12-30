// ============================================================
// sw.js – Service Worker con caché offline real (v2.0)
// ============================================================
const CACHE_NAME = 'pizarra-futbolera-v2';
const CORE_ASSETS = [
  './',
  './index.html',
  './registro.html',
  './styles.css',
  './manifest.json',
  './app.js',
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
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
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

  // Las llamadas a Bzzoiro siempre van directo a la red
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
