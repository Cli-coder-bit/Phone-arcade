const CACHE='phone-arcade-v03-cuore-null-guard-20261217';
const FILES=['./','./index.html','./style.css','./app.js','./pazienti-animali.js','./cuore-in-tempo.js','./manifest.json','./icon.svg','./icon-192.png','./icon-512.png','./squad-busters-memorial.svg','./assets/quizzone-candidati.svg','kit.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(caches.match(e.request).then(c=>c||fetch(e.request)))});
