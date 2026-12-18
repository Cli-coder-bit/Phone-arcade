const CACHE = 'phone-arcade-recovery-20261218';
const FILES = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './pazienti-animali.js',
  './cuore-in-tempo.js',
  './manifest.json',
  './icon.svg',
  './icon-192.png',
  './icon-512.png',
  './squad-busters-memorial.svg',
  './assets/quizzone-candidati.svg',
  './kit.png'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // Un singolo asset mancante non deve bloccare l'installazione dell'intera cache.
    await Promise.allSettled(FILES.map(path => cache.add(path)));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.includes('/api/')) return;

  // Prima prova la versione online più recente; usa la cache solo offline.
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(request);
      if (response && response.ok) {
        await cache.put(request, response.clone());
      }
      return response;
    } catch (error) {
      const cached = await cache.match(request);
      if (cached) return cached;
      throw error;
    }
  })());
});
