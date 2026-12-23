/* 청담: 오프라인용 서비스 워커. 파일을 고쳐서 내보낼 때는 VERSION 을 올린다. */
var VERSION = 'cheongdam-v32';
var FILES = ['./', 'index.html', 'css/app.css', 'css/fonts.css', 'css/sans.css', 'fonts/sans.woff2', 'fonts/serif-1.woff2', 'fonts/serif-2.woff2', 'fonts/serif-3.woff2', 'fonts/serif-4.woff2', 'fonts/serif-5.woff2', 'fonts/en.woff2', 'fonts/logo.woff2', 'js/saju.js', 'js/luck.js', 'js/report.js', 'js/report-texts.js', 'js/texts.js', 'js/app.js', 'manifest.webmanifest', 'img/cloud.png', 'img/wave.png', 'img/pine.png', 'img/gat.svg', 'img/gat-mark.svg', 'img/baksa.svg', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(FILES.map(function (u) { return new Request(u, { cache: 'reload' }); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('cheongdam-') === 0 && k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
// 인터넷에서 먼저 받고, 안 되면 담아 둔 것을 쓴다. 받을 때는 브라우저 캐시(GitHub 10분)를 믿지 않고 서버에 바뀌었는지 묻는다(no-cache).
// 그래서 새로 공개하면 다음에 열 때 바로 바뀐다. 바뀌지 않았으면 서버가 짧게 "그대로"라고만 답한다.
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(fetch(req, { cache: 'no-cache' }).then(function (res) {
    if (res && res.ok) { var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(req, copy); }); }
    return res;
  }).catch(function () {
    return caches.match(req, { ignoreSearch: true }).then(function (hit) { return hit || caches.match('index.html'); });
  }));
});
