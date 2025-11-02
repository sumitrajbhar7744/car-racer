self.addEventListener('install', e => {
  e.waitUntil(
    caches.open('car-racer-v1').then(cache => cache.addAll([
      './',
      './index.html',
      './game.js'
    ]))
  );
});

self.addEventListener('fetch', e => {
  e.respondWith(
    caches.match(e.request).then(r => r || fetch(e.request))
  );
});
