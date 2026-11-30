// Bonjour web app: works offline after the first visit.
// Pages are fetched fresh when online (so updates arrive at once) and from the cache when offline.
// Build files have content hashes in their names, so they are cached for good.
var CACHE = 'bonjour-web-3';
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(['./', 'manifest.webmanifest', 'icon-192.png']); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  // Also removes the caches of the old web app that lived at this address.
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  var url = new URL(req.url);
  // Recorded audio goes straight to the network: iPhone Safari plays media badly from a service worker.
  if (req.method !== 'GET' || url.origin !== self.location.origin || url.pathname.indexOf('/audio/') >= 0) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req, { cache: 'no-store' }).then(function (res) {
      var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put('./', copy); });
      return res;
    }).catch(function () { return caches.match('./'); }));
    return;
  }
  e.respondWith(caches.match(req).then(function (hit) {
    return hit || fetch(req).then(function (res) {
      if (res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); }
      return res;
    });
  }));
});
// Daily reminders sent by the repository's "Reminders" workflow to phones subscribed in the old web app.
self.addEventListener('push', function (e) {
  e.waitUntil(self.registration.showNotification('Bonjour! Время французского', {
    body: '10 минут, и цель на сегодня ближе.', icon: 'icon-192.png', badge: 'icon-192.png', tag: 'bonjour-daily',
  }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) { if ('focus' in list[i]) return list[i].focus(); }
    return self.clients.openWindow('./');
  }));
});
