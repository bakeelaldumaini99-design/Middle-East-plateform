/* Service worker — يجعل المنصة قابلة للتثبيت ويحفظ الصفحات للتصفح بدون إنترنت */
var VERSION = "mep-20261211h";
var CORE = [
  "./", "index.html", "guide.html", "brand-logo.png", "icon-192.png", "manifest.webmanifest",
  "opportunities/", "opportunities/opp.css?v=20261204b", "opportunities/data.js?v=20261211g", "opportunities/opp.js?v=20261211g",
  "opportunities/extras.js?v=20261211g", "opportunities/advisor.js?v=20261204b", "opportunities/theme.js?v=20261211h", "search/search.js?v=20261211g", "search/search.css?v=20261211g", "search/site-index.js?v=20261211g", "opportunities/touches.js?v=20261211h", "opportunities/touches.css?v=20261211h",
  "opportunities/china-language.html", "opportunities/hungary.html", "opportunities/kazakhstan.html", "opportunities/exchange.html",
  "opportunities/file-prep.html", "opportunities/calendar.html", "opportunities/compare.html", "opportunities/about.html",
  "opportunities/rails.css?v=20261211g", "opportunities/rails.js?v=20261211g", "majors/", "majors/data.js?v=20261211g", "majors/majors.js?v=20261211g",
  "stories/", "stories/data.js?v=20261211g", "stories/stories.js?v=20261211g",
  "offline.html"
];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) {
    return Promise.all(CORE.map(function (u) { return c.add(u).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;            // الخطوط والخرائط والخدمات الخارجية: بدون تخزين
  if (req.mode === "navigate" || (req.headers.get("accept") || "").indexOf("text/html") !== -1) {
    // الصفحات: الشبكة أولًا (لتظهر التحديثات فورًا)، والنسخة المحفوظة عند انقطاع الإنترنت
    e.respondWith(fetch(req, { cache: "no-cache" }).then(function (res) {
      if (res.ok) { var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(req, copy); }); }
      return res;
    }).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (r) { return r || caches.match("offline.html"); });
    }));
    return;
  }
  // الملفات الثابتة: من المخزن فورًا مع تحديثه في الخلفية
  e.respondWith(caches.match(req).then(function (cached) {
    var net = fetch(req).then(function (res) {
      if (res.ok && res.type === "basic") { var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(req, copy); }); }
      return res;
    }).catch(function () { return cached; });
    return cached || net;
  }));
});
