/* ============================================================
   Anesthesia Master Pro — Service Worker (Offline-First)
   Strategy:
   - App shell (index.html + assets): pre-cached at install.
   - Navigations: network-first (so updates arrive), offline
     falls back to the cached app — the app is 100% functional
     without a connection.
   - Static assets: stale-while-revalidate.
   Version: 2.0.0  |  License: BSD-2-Clause
   ============================================================ */
var VERSION = 'v2.0.0';
var PRECACHE = 'anesth-precache-' + VERSION;
var RUNTIME = 'anesth-runtime-' + VERSION;

var PRECACHE_URLS = [
  './',
  './index.html',
  './pwa.js',
  './manifest.json',
  './icons/icon.svg',
  './icons/maskable.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(PRECACHE).then(function (cache) {
      return Promise.allSettled(
        PRECACHE_URLS.map(function (u) {
          return cache.add(new Request(u, { cache: 'reload' }));
        })
      );
    })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys
          .filter(function (k) { return k !== PRECACHE && k !== RUNTIME; })
          .map(function (k) { return caches.delete(k); })
      ).then(function () { return self.clients.claim(); });
    })
  );
});

self.addEventListener('message', function (e) {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  /* Navigations: network-first, offline -> cached app shell */
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then(function (res) {
          if (res && res.ok) {
            var copy = res.clone();
            caches.open(PRECACHE).then(function (c) { c.put('./index.html', copy); });
          }
          return res;
        })
        .catch(function () {
          return caches.open(PRECACHE).then(function (c) {
            return c.match('./index.html').then(function (m) {
              return m || c.match('./') || Response.error();
            });
          });
        })
    );
    return;
  }

  /* Static assets: stale-while-revalidate */
  e.respondWith(
    caches.open(RUNTIME).then(function (cache) {
      return cache.match(req).then(function (cached) {
        var fetching = fetch(req)
          .then(function (res) {
            if (res && res.status === 200) cache.put(req, res.clone());
            return res;
          })
          .catch(function () { return cached; });
        return cached || fetching;
      });
    })
  );
});
