/* Service worker — يجعل المنصة قابلة للتثبيت ويحفظ الصفحات للتصفح بدون إنترنت */
var VERSION = "mep-20261229i";
/* CSCA content files carry a hash in their name, so a file never changes: they live in their own cache, kept across
   versions (the academy page removes files that are no longer used) — a chapter opened once stays available offline */
var CSCA_DATA = "mep-data-csca";
var CSCA_FILE = /\/csca\/(dist\/|data\/(?:q\/|x\/|idx\.|concepts\.|match\.|mocks\.|quality\.|sizes\.|deep\.|passages\.)|vendor\/)/;
var CORE = [
  "./", "index.html", "guide.html", "assets/brand/logo-96.png", "assets/brand/favicon-96.png", "assets/brand/seal-480.png", "assets/brand/badge-96.png", "opportunities/install.js?v=20261229i", "icon-192.png", "manifest.webmanifest",
  "opportunities/", "opportunities/opp.css?v=20261229c", "opportunities/ds.css?v=20261229c", "opportunities/sch-cards.js?v=20261229c", "opportunities/meep.css?v=20261229c", "fonts/ibm-plex-sans-arabic-arabic-400-normal.woff2", "fonts/ibm-plex-sans-arabic-arabic-600-normal.woff2", "opportunities/brand.css?v=20261229c", "fonts/fonts.css?v=20261229c", "meep-emblem.png", "meep-emblem-sm.png", "opportunities/data.js?v=20261228e", "opportunities/opp.js?v=20261229c",
  "opportunities/extras.js?v=20261229a", "opportunities/advisor.js?v=20261229c", "opportunities/theme.js?v=20261229i", "search/search.js?v=20261229c", "search/search.css?v=20261229c", "search/site-index.js?v=20261228d", "opportunities/touches.js?v=20261229c", "opportunities/touches.css?v=20261229c", "opportunities/meep.css?v=20261229c", "opportunities/home.css?v=20261229c", "opportunities/home-ui.js?v=20261229c",
  "opportunities/china-language.html", "opportunities/hungary.html", "opportunities/kazakhstan.html", "opportunities/exchange.html",
  "opportunities/file-prep.html", "opportunities/calendar.html", "opportunities/compare.html", "opportunities/about.html",
  "opportunities/rails.css?v=20261229c", "opportunities/rails.js?v=20261229c", "majors/", "majors/data.js?v=20261229c", "majors/majors.js?v=20261229c",
  "stories/", "stories/data.js?v=20261229c", "stories/stories.js?v=20261229c",
  "opportunities/account.html", "opportunities/channels.html", "opportunities/student.js?v=20261229i", "opportunities/student-profile.js?v=20261227b", "opportunities/student.css?v=20261229c", "explore/countries.js",
  "academy/", "academy/academy.css?v=20261229c", "academy/academy.js?v=20261229f", "academy/content/index.json", "csca/js/qr.js",
  "csca/", "offline.html"
];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) {
    return Promise.all(CORE.map(function (u) { return c.add(u).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== VERSION && k.indexOf("mep-data-") !== 0; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;            // الخطوط والخرائط والخدمات الخارجية: بدون تخزين
  if (CSCA_FILE.test(url.pathname)) {
    e.respondWith(caches.open(CSCA_DATA).then(function (c) {
      return c.match(req, { ignoreSearch: true }).then(function (hit) {
        return hit || fetch(req).then(function (res) { if (res.ok && res.type === "basic") c.put(req, res.clone()); return res; });
      });
    }));
    return;
  }
  if (req.mode === "navigate" || (req.headers.get("accept") || "").indexOf("text/html") !== -1) {
    // الصفحات: الشبكة أولًا (لتظهر التحديثات فورًا)، والنسخة المحفوظة عند انقطاع الإنترنت
    // على شبكة بطيئة: إن لم تصل الصفحة خلال 4 ثوانٍ نعرض النسخة المحفوظة (إن وُجدت) ونحدّثها في الخلفية
    var net = fetch(req, { cache: "no-cache" }).then(function (res) {
      if (res.ok) { var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(req, copy); }); }
      return res;
    });
    var saved = function () { return caches.match(req, { ignoreSearch: true }); };
    e.respondWith(new Promise(function (resolve) {
      var done = false, finish = function (r) { if (!done && r) { done = true; resolve(r); } };
      var t = setTimeout(function () { saved().then(finish); }, 4000);
      net.then(function (r) { clearTimeout(t); finish(r); }, function () {
        clearTimeout(t);
        saved().then(function (r) { if (r) finish(r); else caches.match("offline.html").then(function (o) { finish(o || Response.error()); }); });
      });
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

/* إشعار من خادم المنصة (tools/push/index.ts) */
self.addEventListener("push", function (e) {
  var d = {}; try { d = e.data.json(); } catch (x) {}
  var base = self.registration.scope, u = base + "opportunities/account.html#notifs", ar = !/^(en|zh)$/.test(d.l || "");
  if (d.u) try { var t = new URL(d.u, base); if (t.protocol === "https:" || t.origin === self.location.origin) u = t.href; } catch (x) {}
  e.waitUntil(self.registration.showNotification(d.t || (ar ? "إشعار جديد من منصة الشرق الأوسط" : "New notification from MEEP"), {
    body: d.b || "", icon: base + "icon-192.png?v=2", badge: base + "assets/brand/badge-96.png", tag: "mep-" + (d.id || "new"), dir: ar ? "rtl" : "ltr", lang: d.l || "ar", data: { url: u }
  }));
});
/* المتصفح غيّر عنوان الإشعارات لهذا الجهاز: نسجّل العنوان الجديد */
self.addEventListener("pushsubscriptionchange", function (e) {
  var api = "https://pzpybzjuheksnguysnwp.supabase.co/rest/v1/rpc/", h = { apikey: "sb_publishable_pbRB3Q1EnQWLq32LFZTCDQ_31Btqxk8", "Content-Type": "application/json" };
  var call = function (f, b) { return fetch(api + f, { method: "POST", headers: h, body: JSON.stringify(b) }); };
  e.waitUntil((e.newSubscription ? Promise.resolve(e.newSubscription) : e.oldSubscription ? self.registration.pushManager.subscribe(e.oldSubscription.options) : Promise.reject()).then(function (s) {
    var j = s.toJSON();
    return call("push_subscribe", { p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth }).then(function () { if (e.oldSubscription && e.oldSubscription.endpoint !== j.endpoint) return call("push_unsubscribe", { p_endpoint: e.oldSubscription.endpoint }); });
  }).catch(function () {}));
});

/* الضغط على تنبيه الجهاز يفتح الصفحة المرتبطة به */
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || "./";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) if (list[i].url === url && "focus" in list[i]) return list[i].focus();
    return self.clients.openWindow(url);
  }));
});

/* رسائل انتظرت الاتصال (بلاغات الأسئلة والأعداد المجهولة): تُرسل عند عودة الإنترنت حتى لو أُغلقت الصفحة */
self.addEventListener("sync", function (e) {
  if (e.tag !== "meep-out") return;
  e.waitUntil(new Promise(function (ok, no) {
    var r = indexedDB.open("meep-out", 1);
    r.onupgradeneeded = function () { r.result.createObjectStore("q", { autoIncrement: true }); };
    r.onsuccess = function () { ok(r.result); }; r.onerror = function () { no(r.error); };
  }).then(function (db) {
    var all = function () { return new Promise(function (ok, no) { var a = [], c = db.transaction("q").objectStore("q").openCursor(); c.onsuccess = function () { var x = c.result; if (!x) return ok(a); a.push([x.key, x.value]); x.continue(); }; c.onerror = function () { no(c.error); }; }); };
    var del = function (k) { return new Promise(function (ok, no) { var x = db.transaction("q", "readwrite"); x.objectStore("q").delete(k); x.oncomplete = ok; x.onerror = function () { no(x.error); }; }); };
    return all().then(function (a) {
      return a.reduce(function (p, it) {
        return p.then(function () {
          return fetch(it[1].url, { method: "POST", headers: { apikey: it[1].key, Authorization: "Bearer " + it[1].key, "Content-Type": "application/json" }, body: it[1].body })
            .then(function (res) { if (res.status >= 500 || res.status === 429) throw new Error("retry"); return del(it[0]); });
        });
      }, Promise.resolve());
    }).then(function () { db.close(); }, function (x) { db.close(); throw x; });
  }));
});
