```javascript
const CACHE_NAME = 'pizarra-futbolera-v4';
const ASSETS = [
  './',
  './index.html',
  './registro.html',
  './backtest.html',
  './walkforward.html',
  './styles.css',
  './manifest.json',
  './api.js',
  './app.js',
  './leagues.js',
  './model.js',
  './stats.js',
  './picks.js',
  './ratings.js',
  './calibrate.js',
  './auto-calibrate.js',
  './registro.js',
  './clv.js',
  './roi-ci.js',
  './params.json'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  if (e.request.url.includes('sports.bzzoiro.com')) {
    e.respondWith(fetch(e.request));
    return;
  }
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        const clone = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(e.request, clone));
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
