const CACHE_NAME = 'prepara-clase-b-v27';
const ASSETS = [
  './',
  './index.html',
  './clase-b.html',
  './clase-b-ht.js',
  './clase-c.html',
  './clase-c-ht.js',
  './clase-a.html',
  './clase-a-ht.js',
  './clase-d.html',
  './clase-d-ht.js',
  './styles.css',
  './shared.js',
  './consejos-aprobar-clase-b.html',
  './requisitos-licencia-clase-b.html',
  './guia-licencia-clase-c.html',
  './guia-licencia-clase-a.html',
  './guia-licencia-clase-d.html',
  './privacidad.html',
  './manifest.webmanifest',
  './logo.png',
  './icon.svg',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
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
  const req = event.request;
  if (new URL(req.url).origin !== self.location.origin) return;
  const isNav = req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html');

  if (isNav) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req).then((r) => r || caches.match('./index.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      });
    })
  );
});
