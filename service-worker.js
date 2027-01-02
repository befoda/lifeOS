const CACHE_NAME = 'lifeos-v62';
const ASSETS = [
  './',
  './index.html',
  './themes.css?v=lifeos-v62',
  './design.css?v=lifeos-v62',
  './dash.css?v=lifeos-v62',
  './leitura-plus.css?v=lifeos-v62',
  './dash.js?v=lifeos-v62',
  './leitura-plus.js?v=lifeos-v62',
  './app.js?v=lifeos-v62',
  './config.js?v=lifeos-v62',
  './cloud.js?v=lifeos-v62',
  './manifest.json?v=lifeos-v62',
  './rotation-notes.json',
  './lifeos-eclipse-v62.svg?v=lifeos-v62',
  './lifeos-eclipse-180-v62.png?v=lifeos-v62',
  './lifeos-eclipse-192-v62.png?v=lifeos-v62',
  './lifeos-eclipse-512-v62.png?v=lifeos-v62',
  './lifeos-eclipse-maskable-192-v62.png?v=lifeos-v62',
  './lifeos-eclipse-maskable-512-v62.png?v=lifeos-v62'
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
