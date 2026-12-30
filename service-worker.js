const CACHE_NAME = 'life-os-v18-ghosting';
const ASSETS = [
  './',
  './index.html',
  './themes.css?v=lifeos-v18',
  './design.css?v=lifeos-v18',
  './app.js?v=lifeos-v18',
  './config.js?v=lifeos-v18',
  './cloud.js?v=lifeos-v18',
  './manifest.json?v=lifeos-v18',
  './rotation-notes.json',
  './lifeos-icon.svg',
  './lifeos-icon-180.png',
  './lifeos-icon-192.png',
  './lifeos-icon-512.png',
  './lifeos-maskable-192.png',
  './lifeos-maskable-512.png'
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
  if (event.request.method !== 'GET') return;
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
