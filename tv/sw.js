/* Nur für die Bildschirm-Seite (/tv/): Seite startet auch ohne Internet. */
var C = 'so-tv-v12', F = ['./', 'tv.css?v=2', 'tv.js?v=12', 'media/wach.mp4', '../config.js', '../logo.png', '../fonts/ar-600.woff2'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(C).then(function (c) { return c.addAll(F); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return /^so-tv-v/.test(x) && x !== C; }).map(function (x) { return caches.delete(x); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || /\/tv\/admin\//.test(u.pathname) || e.request.headers.get('range')) return;
  if (/\/media\/.*(jpg|-(v2|v3|s|s3)\.mp4)$/.test(u.pathname)) return;
  var nav = e.request.mode === 'navigate' && /\/tv\/(index\.html)?$/.test(u.pathname);
  e.respondWith(fetch(e.request).then(function (r) {
    if (nav && r.ok) { var cp = r.clone(); caches.open(C).then(function (c) { c.put('./', cp); }); } return r;
  }).catch(function () { return caches.open(C).then(function (c) { return c.match(nav ? './' : e.request); }).then(function (r) { return r || Response.error(); }); }));
});
