var C = 'mr-admin-v1';
self.addEventListener('install', function (e) { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(
    caches.open(C).then(function (c) {
      return fetch(e.request).then(function (r) { c.put(e.request, r.clone()); return r; })
        .catch(function () { return c.match(e.request); });
    })
  );
});
