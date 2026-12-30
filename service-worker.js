const CACHE_NAME = 'life-os-v16-manifest';
const ASSETS = [
  './',
  './index.html',
  './themes.css?v=lifeos-v16',
  './design.css?v=lifeos-v16',
  './app.js?v=lifeos-v16',
  './config.js?v=lifeos-v16',
  './cloud.js?v=lifeos-v16',
  './manifest.json?v=lifeos-v16',
  './rotation-notes.json',
  './icons/lifeos-icon.svg',
  './icons/lifeos-icon-180.png',
  './icons/lifeos-icon-192.png',
  './icons/lifeos-icon-512.png',
  './icons/lifeos-maskable-192.png',
  './icons/lifeos-maskable-512.png'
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
  event.respondWith(
    fetch(event.request).then((response) => {
      const copy = response.clone();
      caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)).catch(() => {});
      return response;
    }).catch(() => caches.match(event.request).then((cached) => cached || caches.match('./index.html')))
  );
});
