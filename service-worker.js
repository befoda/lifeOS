const CACHE_NAME = 'lifeos-v59';
const ASSETS = [
  './',
  './index.html',
  './themes.css?v=lifeos-v59',
  './design.css?v=lifeos-v59',
  './dash.css?v=lifeos-v59',
  './leitura-plus.css?v=lifeos-v59',
  './dash.js?v=lifeos-v59',
  './leitura-plus.js?v=lifeos-v59',
  './app.js?v=lifeos-v59',
  './config.js?v=lifeos-v59',
  './cloud.js?v=lifeos-v59',
  './manifest.json?v=lifeos-v59',
  './rotation-notes.json',
  './lifeos-icon.svg?v=lifeos-v59',
  './lifeos-icon-180.png?v=lifeos-v59',
  './lifeos-icon-192.png?v=lifeos-v59',
  './lifeos-icon-512.png?v=lifeos-v59',
  './lifeos-maskable-192.png?v=lifeos-v59',
  './lifeos-maskable-512.png?v=lifeos-v59'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      /* Um asset faltando não derruba a instalação inteira. */
      .then((cache) => Promise.allSettled(ASSETS.map((asset) => cache.add(asset))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* v56: rede primeiro para página/código/dados (versão nova entra na hora,
   sem ficar uma abertura atrás); cache só como reserva offline.
   Imagem/ícone: cache primeiro. Resposta de erro nunca entra no cache. */
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const u = new URL(event.request.url);
  if (u.origin !== self.location.origin) return;
  if ([...u.searchParams.keys()].some((k) => /token|code|invite|password|apikey/i.test(k))) return;
  if (event.request.headers.has('authorization') || event.request.headers.has('apikey')) return;

  const cacheFirst = event.request.destination === 'image';
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    if (cacheFirst) {
      const hit = await cache.match(event.request);
      if (hit) return hit;
    }
    try {
      const response = await fetch(event.request);
      if (response.ok && response.type === 'basic') {
        cache.put(event.request, response.clone()).catch(() => {});
      }
      return response;
    } catch (e) {
      const cached = await cache.match(event.request);
      if (cached) return cached;
      if (event.request.mode === 'navigate') {
        const shell = await cache.match('./index.html');
        if (shell) return shell;
      }
      throw e;
    }
  })());
});
