const CACHE_NAME = 'lifeos-v52';
const ASSETS = [
  './',
  './index.html',
  './themes.css?v=lifeos-v52',
  './design.css?v=lifeos-v52',
  './dash.css?v=lifeos-v52',
  './dash.js?v=lifeos-v52',
  './app.js?v=lifeos-v52',
  './config.js?v=lifeos-v27',
  './cloud.js?v=lifeos-v27',
  './manifest.json?v=lifeos-v52',
  './rotation-notes.json',
  './lifeos-icon.svg?v=lifeos-v52',
  './lifeos-icon-180.png?v=lifeos-v52',
  './lifeos-icon-192.png?v=lifeos-v52',
  './lifeos-icon-512.png?v=lifeos-v52',
  './lifeos-maskable-192.png?v=lifeos-v52',
  './lifeos-maskable-512.png?v=lifeos-v52'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      /* Um asset faltando (ex.: rotation-notes.json) não derruba a instalação inteira. */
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

/* Network-first para HTML/CSS/JS: versão nova aparece sem ficar presa no cache.
   Cache só como reserva offline. */
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return; { const u = new URL(event.request.url); if (u.origin !== self.location.origin) return; if ([...u.searchParams.keys()].some((k) => /token|code|invite|password|apikey/i.test(k))) return; if (event.request.headers.has('authorization') || event.request.headers.has('apikey')) return; }
  if (event.request.url.includes('supabase.co')) return;
  if (event.request.destination === 'image' && !event.request.url.startsWith(self.location.origin)) return;
  /* v17: cache primeiro (abre na hora), rede atualiza por trás */
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const net = fetch(event.request).then((response) => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)).catch(() => {});
        return response;
      }).catch(() => cached || caches.match('./index.html'));
      return cached || net;
    })
  );
});
