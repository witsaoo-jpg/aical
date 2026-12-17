// Keep the page and its scripts together as one offline version.
const VERSION = 'aical-cubeiq-v2';
const SHELL = ['index.html', 'cube.css', 'app.js', 'solver.js', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(VERSION)
    .then(cache => cache.addAll(SHELL.map(path => new Request(path, {cache:'reload'}))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => (key.startsWith('aical-cubeiq-') || key === 'rubik-v1') && key !== VERSION)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if(req.method !== 'GET') return;
  const url = new URL(req.url);
  const scope = self.registration.scope;
  const font = ['fonts.googleapis.com','fonts.gstatic.com'].includes(url.hostname);
  const path = url.origin + url.pathname;
  if(!font && !path.startsWith(scope))return;
  const file = path.slice(scope.length) || 'index.html';
  if(!font && !SHELL.includes(file))return;
  event.respondWith((async () => {
    const cache = await caches.open(VERSION);
    const hit = await cache.match(font ? req : file);
    if(hit)return hit;
    const response = await fetch(req);
    if(font && (response.ok || response.type === 'opaque')){
      try{await cache.put(req,response.clone())}catch{}
    }
    return response;
  })());
});
