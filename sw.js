// Offline cache for the Bonjour flashcards. Build 596f1d5b097f.
var CACHE = 'bonjour-596f1d5b097f';
var FILES = ['./', 'index.html', 'cards.json', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('bonjour-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  var url = new URL(e.request.url);
  var isFont = /(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (url.origin !== self.location.origin && !isFont) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: !isFont }).then(function (hit) {
    if (hit) return hit;
    return fetch(e.request).then(function (res) {
      if (res && (res.ok || res.type === 'opaque')) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copy); }); }
      return res;
    }).catch(function () { return e.request.mode === 'navigate' ? caches.match('index.html') : Response.error(); });
  }));
});

// Daily reminder: the text depends on today's progress, which the page saves in the 'bonjour-stats' cache.
function plural(n, one, few, many) {
  var m10 = n % 10, m100 = n % 100;
  return n + ' ' + (m10 === 1 && m100 !== 11 ? one : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? few : many);
}
function pad(n) { return (n < 10 ? '0' : '') + n; }
self.addEventListener('push', function (e) {
  e.waitUntil(caches.open('bonjour-stats').then(function (c) { return c.match('stats.json'); })
    .then(function (r) { return r ? r.json() : null; }).catch(function () { return null; })
    .then(function (s) {
      var d = new Date(), today = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
      var goal = (s && s.goal) || 25, learned = s && s.date === today ? s.learned : 0, streak = (s && s.streak) || 0;
      var title, body;
      if (learned >= goal) {
        title = 'Р¦РµР»СЊ РІС‹РїРѕР»РЅРµРЅР° рџ”Ґ';
        body = 'РЎРµСЂРёСЏ: ' + plural(streak, 'РґРµРЅСЊ', 'РґРЅСЏ', 'РґРЅРµР№') + '. РњРѕР¶РЅРѕ РїРѕРІС‚РѕСЂРёС‚СЊ РІС‹СѓС‡РµРЅРЅС‹Рµ СЃР»РѕРІР°.';
      } else {
        title = learned ? 'Р•С‰С‘ ' + plural(goal - learned, 'СЃР»РѕРІРѕ', 'СЃР»РѕРІР°', 'СЃР»РѕРІ') + ' РґРѕ С†РµР»Рё' : 'Bonjour! Р’СЂРµРјСЏ С„СЂР°РЅС†СѓР·СЃРєРѕРіРѕ';
        body = 'РЎРµРіРѕРґРЅСЏ РІС‹СѓС‡РµРЅРѕ ' + learned + ' РёР· ' + goal + '.' + (streak ? ' РќРµ РїСЂРµСЂС‹РІР°Р№С‚Рµ СЃРµСЂРёСЋ: ' + plural(streak, 'РґРµРЅСЊ', 'РґРЅСЏ', 'РґРЅРµР№') + ' рџ”Ґ' : ' 10 РјРёРЅСѓС‚, Рё С†РµР»СЊ Р±Р»РёР¶Рµ.');
      }
      return self.registration.showNotification(title, { body: body, icon: 'icon-192.png', badge: 'icon-192.png', tag: 'bonjour-daily' });
    }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) { if ('focus' in list[i]) return list[i].focus(); }
    return self.clients.openWindow('./');
  }));
});