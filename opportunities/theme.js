/*policy:start*/
/* سياسة المحتوى (قرار إدارة المنصة): لا تُعرض في المنصة ولا تُضاف إليها أي دولة أو جامعة أو منحة أو رابط من قائمة الحظر أدناه،
   بكل اللغات. كل جزء يقرأ بيانات من قاعدة البيانات أو من الملفات المضمّنة يمرّرها على MEPPOLICY.clean قبل العرض أو البحث أو العدّ،
   ولوحة الإدارة ترفض حفظ أي سجل يطابقها. أدوات البناء (tools/policy.js) تقرأ هذا الجزء نفسه، فهو المصدر الوحيد للقائمة. */
(function (g) {
  var CC = { IL: 1, ISR: 1 };
  var RX = /إسرائيل|اسرائيل|إسرائيلي|اسرائيلي|الكيان الصهيوني|\bisrael(?:i|is)?\b|以色列|\bisrail\b|İsrail|tel[\s-]?aviv|تل[\s-]?أبيب|تل[\s-]?ابيب|technion|تخنيون|weizmann|وايزمان|hebrew university|الجامعة العبرية|ben[\s-]?gurion|بن[\s-]?غوريون|bar[\s-]?ilan|بار[\s-]?إيلان|university of haifa|جامعة حيفا|ariel university|جامعة أرئيل|reichman university|\.ac\.il\b|\.org\.il\b|\.gov\.il\b|\.co\.il\b/i;
  /* أسماء ليست لها علاقة بالدولة وتحتوي الكلمة نفسها (جامعة في الإكوادور) */
  var OK = /universidad tecnol[oó]gica israel|uisrael\.ec/gi;
  function flat(v, d) {
    if (v == null || d > 3) return "";
    if (typeof v === "string" || typeof v === "number") return String(v);
    if (Array.isArray(v)) return v.map(function (x) { return flat(x, d + 1); }).join(" ");
    if (typeof v === "object") { var o = ""; for (var k in v) if (Object.prototype.hasOwnProperty.call(v, k)) o += " " + flat(v[k], d + 1); return o; }
    return "";
  }
  function blockedText(t) { return RX.test(String(t || "").replace(OK, " ")); }
  function blocked(r) {
    if (!r) return false;
    if (typeof r === "string") return blockedText(r) || !!CC[r.toUpperCase()];
    var c = String(r.country || r.cc || r.code || "").toUpperCase();
    if (CC[c]) return true;
    return blockedText(flat([r.title, r.name, r.ar, r.en, r.summary, r.body, r.city, r.cityAr, r.url, r.tags, r.cn, r.meta], 0));
  }
  function clean(rows) { return Array.isArray(rows) ? rows.filter(function (r) { return !blocked(r); }) : rows; }
  g.MEPPOLICY = { blocked: blocked, blockedText: blockedText, clean: clean, countries: Object.keys(CC),
    PS: { code: "PS", flag: "🇵🇸", ar: "دولة فلسطين", en: "State of Palestine", zh: "巴勒斯坦国", tr: "Filistin Devleti" } };
})(typeof window !== "undefined" ? window : globalThis);
/*policy:end*/

/* الوضع الليلي — زر قمر/شمس مشترك لكل صفحات المنصة */
(function () {
  var KEY = "mep-theme", root = document.documentElement; root.classList.add("mep-js");
  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function syncAcademy(v) {
    try { var p = JSON.parse(localStorage.getItem("meep:prefs") || "{}"); p.theme = v; localStorage.setItem("meep:prefs", JSON.stringify(p)); } catch (e) {}
  }
  function apply(v) {
    if (v === "dark") root.setAttribute("data-theme", "dark"); else root.removeAttribute("data-theme");
    var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute("content", v === "dark" ? "#0F1A30" : "#FFFFFF");
  }
  /* الزائر الجديد يبدأ بالوضع الفاتح في كل الصفحات. اختيار المستخدم (فاتح/داكن) يُحفظ ويُطبَّق قبل أول رسم. */
  var HOME = (function () {
    var r = "/"; try { r = new URL("../", document.currentScript.src).pathname; } catch (e) {}
    var p = location.pathname; return p === r || p === r + "index.html";
  })();

  /* صور حقيقية بعلامة المنصة المائية (assets/ph/، مصادرها وتراخيصها في assets/ph/CREDITS.md وصفحة «حقوق الصور»).
     t: صور البانرات حسب القسم، c: صورة لكل دولة، y: صور المدن، u: صور الجامعات. تولّدها tools/photos/build.py. */
  /*ph:start*/var PHM = {"v": "20261227a", "t": ["campus", "china", "exam", "exchange", "grad", "lab", "library", "stories", "study", "world"], "c": ["AE", "AU", "CN", "CU", "CZ", "DE", "DZ", "EG", "ES", "FR", "GB", "HU", "ID", "IN", "IT", "JO", "JP", "KZ", "MA", "MY", "NL", "PK", "PS", "QA", "RU", "SA", "TN", "TR"], "y": {"CN:Beijing": "beijing", "CN:Hangzhou": "hangzhou", "TR:Istanbul": "istanbul", "CN:Shanghai": "shanghai"}, "u": ["bogazici", "harvard", "mit", "pku", "um"], "s": ["cn", "hu", "my", "tr"]};/*ph:end*/
  var PHB = (function () { try { return new URL("../", document.currentScript.src).href; } catch (e) { return "/"; } })();
  function phUrl(f) { return PHB + "assets/ph/" + f + ".webp?v=" + PHM.v; }
  function phIn(a, k) { return a.indexOf(k) > -1; }
  var PH = {
    topic: function (k) { return k && phIn(PHM.t, k) ? phUrl("t-" + k) : ""; },
    country: function (c) { return c && phIn(PHM.c, c) ? phUrl("c-" + c.toLowerCase()) : ""; },
    city: function (c, city) { var k = PHM.y[c + ":" + city]; return k ? phUrl("y-" + k) : ""; },
    uni: function (slug) { return slug && phIn(PHM.u, slug) ? phUrl("u-" + slug) : ""; },
    sch: function (c) { c = String(c || "").toLowerCase(); return c && PHM.s && phIn(PHM.s, c) ? phUrl("s-" + c) : ""; },
    /* أفضل صورة لعنصر: صورة الجامعة، ثم مدينتها، ثم دولتها، ثم صورة القسم */
    best: function (it, topic) { return (it && (PH.uni(it.slug) || PH.city(it.country, it.city) || PH.country(it.country))) || PH.topic(topic || "campus"); },
    /* صورة بانر الصفحة: متغير CSS ‎--mep-ph‎ على <html> مع الصنف mep-ph */
    set: function (u) {
      if (u) { root.style.setProperty("--mep-ph", 'url("' + u + '")'); root.classList.add("mep-ph"); }
      else { root.style.removeProperty("--mep-ph"); root.classList.remove("mep-ph"); }
    }
  };
  window.MEPPH = PH;
  if (!HOME) (function () {
    var p = location.pathname.replace(/^\/+/, "/"), k = "";
    var R = [[/\/scholarships\//, "grad"], [/\/(bachelor|graduate)(\.html)?$/, "grad"], [/\/china-language/, "china"], [/\/exchange(\.html)?$/, "exchange"],
      [/\/(file-prep|templates|compress|compare|calendar|account)(\.html)?$/, "study"], [/\/map(\.html)?$/, "world"], [/\/(about|founder|channels)(\.html)?$/, "campus"],
      [/\/articles\//, "library"], [/\/credits\//, "world"], [/\/academy\//, "study"], [/\/(privacy|terms|guide)(\.html)?$/, "library"], [/\/csca\/guide\//, "exam"], [/\/exchange-exam\//, "exam"], [/\/majors\//, "lab"], [/\/stories\//, "stories"]];
    for (var i = 0; i < R.length; i++) if (R[i][0].test(p)) { k = R[i][1]; break; }
    if (/\/hungary(\.html)?$/.test(p)) PH.set(PH.country("HU")); else if (/\/kazakhstan(\.html)?$/.test(p)) PH.set(PH.country("KZ")); else if (k) PH.set(PH.topic(k));
  })();
  function pref() { return get() === "dark" ? "dark" : "light"; }
  apply(pref());
  function isEn() { return /^(en|zh)/.test(root.getAttribute("lang") || ""); }
  function paint(b) {
    var dark = root.getAttribute("data-theme") === "dark";
    if (window.MEPICON) b.innerHTML = window.MEPICON.svg(dark ? "sun" : "moon"); else b.textContent = dark ? "☀️" : "🌙";
    var l = dark ? (isEn() ? "Light mode" : "الوضع النهاري") : (isEn() ? "Dark mode" : "الوضع الليلي");
    b.title = l; b.setAttribute("aria-label", l);
  }
  function mount() {
    if (document.getElementById("mepTheme")) return;
    var b = document.createElement("button");
    b.type = "button"; b.id = "mepTheme"; b.className = "mep-theme-btn";
    var host = document.querySelector(".mep-topbar .mep-wrap, .guide-nav .guide-wrap");
    if (host) {
      var before = host.querySelector("#mepAcct, .mep-lang-btn");
      if (before) host.insertBefore(b, before); else host.appendChild(b);
    } else { b.className += " floating"; document.body.appendChild(b); }
    paint(b);
    b.addEventListener("click", function () {
      var v = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      var done = function () { apply(v); set(v); syncAcademy(v); paint(b); };
      var rm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (rm) return done();
      // انتقال يشبه الغروب/الشروق ينطلق من الزر (~0.5 ثانية)
      var r = b.getBoundingClientRect();
      root.style.setProperty("--vt-x", (r.left + r.width / 2) + "px"); root.style.setProperty("--vt-y", (r.top + r.height / 2) + "px");
      if (document.startViewTransition) {
        root.classList.add("mep-theme-vt");
        var vt = document.startViewTransition(done);
        vt.finished.then(function () { root.classList.remove("mep-theme-vt"); }, function () { root.classList.remove("mep-theme-vt"); });
      } else {
        root.classList.add("mep-theme-anim"); done();
        setTimeout(function () { root.classList.remove("mep-theme-anim"); }, 320);
      }
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
  // لمسات الهوية والحركة المشتركة
  (function () {
    var s = document.currentScript && document.currentScript.src, base;
    try { base = new URL("./", s).href; } catch (e) { return; }
    var v = "?v=20261229c";
    if (!document.getElementById("mepTouchCss")) { var l = document.createElement("link"); l.id = "mepTouchCss"; l.rel = "stylesheet"; l.href = base + "touches.css" + v; var ds = document.querySelector('link[href*="/ds.css"], link[href^="ds.css"]'); if (ds) ds.parentNode.insertBefore(l, ds); else document.head.appendChild(l); }
    if (!document.getElementById("mepTouchJs")) { var j = document.createElement("script"); j.id = "mepTouchJs"; j.src = base + "touches.js" + v; j.defer = true; document.head.appendChild(j); }
    // بوابة البحث العامة (زر في رأس الصفحة + نافذة بحث) — لا تُحمَّل داخل أكاديمية CSCA لأنها لا تستدعي theme.js
    if (!document.getElementById("mepSearchJs")) { var q = document.createElement("script"); q.id = "mepSearchJs"; q.src = base + "../search/search.js?v=20261229c"; q.defer = true; document.head.appendChild(q); }
  })();
  window.MEPTheme = { apply: apply };
})();

/* تثبيت المنصة كتطبيق (PWA) */
(function () {
  var ROOT = (function () {
    var s = document.currentScript && document.currentScript.src;
    try { return s ? new URL("../", s).href : "/"; } catch (e) { return "/"; }
  })();
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", function () { navigator.serviceWorker.register(ROOT + "sw.js").catch(function () {}); });
  }
  var KEY = "mep-install-dismiss";
  function dismissedRecently() { try { var v = +localStorage.getItem(KEY); return v && Date.now() - v < 14 * 864e5; } catch (e) { return false; } }
  function standalone() { return (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true; }
  var en = /^(en|zh)/.test(document.documentElement.getAttribute("lang") || "");
  function tx(a, b) { return en ? b : a; }
  var deferred = null;

  function css() {
    if (document.getElementById("mepInstCss")) return;
    var st = document.createElement("style"); st.id = "mepInstCss";
    st.textContent = ".mep-inst{position:fixed;z-index:96;left:50%;transform:translateX(-50%);bottom:14px;width:min(440px,calc(100vw - 24px));display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:16px;background:#16224e;color:#fff;box-shadow:0 12px 32px rgba(0,0,0,.35);font-family:'Tajawal',sans-serif;direction:rtl;animation:mepInstIn .35s ease}" +
      ".mep-inst img{width:42px;height:42px;border-radius:10px;background:#fff;flex:none}.mep-inst .tx{flex:1;font-size:.86rem;line-height:1.5}.mep-inst b{display:block;font:800 .95rem 'Cairo','Tajawal',sans-serif}" +
      ".mep-inst .go{flex:none;border:0;border-radius:10px;padding:8px 14px;font:800 .85rem 'Tajawal',sans-serif;background:#ffd86b;color:#3b2603;cursor:pointer}.mep-inst .x{flex:none;border:0;background:transparent;color:#fff;opacity:.7;font-size:1.1rem;cursor:pointer;padding:4px}" +
      "@keyframes mepInstIn{from{opacity:0;transform:translate(-50%,20px)}to{opacity:1;transform:translate(-50%,0)}}";
    document.head.appendChild(st);
  }
  function toast(html, onGo) {
    if (document.querySelector(".mep-inst")) return;
    css();
    var d = document.createElement("div"); d.className = "mep-inst"; d.setAttribute("role", "dialog");
    d.innerHTML = '<img src="' + ROOT + 'icon-192.png" alt=""><div class="tx">' + html + "</div>" + (onGo ? '<button class="go" type="button">' + tx("تثبيت", "Install") + "</button>" : "") + '<button class="x" type="button" aria-label="close">✕</button>';
    document.body.appendChild(d);
    d.querySelector(".x").onclick = function () { try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {} d.remove(); };
    if (onGo) d.querySelector(".go").onclick = function () { d.remove(); onGo(); };
  }
  function install() {
    if (!deferred) return;
    deferred.prompt();
    deferred.userChoice.then(function () { deferred = null; }).catch(function () {});
  }
  window.MEPInstall = { available: function () { return !!deferred; }, prompt: install };

  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault(); deferred = e;
    if (standalone() || dismissedRecently()) return;
    setTimeout(function () {
      toast("<b>" + tx("ثبّت المنصة على جوالك", "Install the platform") + "</b>" + tx("افتحها كتطبيق بضغطة واحدة، وتصفّح الصفحات المحفوظة بدون إنترنت.", "Open it like an app in one tap and browse saved pages offline."), install);
    }, 8000);
  });
  // آيفون: لا يدعم زر التثبيت التلقائي، فنعرض طريقة الإضافة يدويًا مرة واحدة
  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) && !/crios|fxios/i.test(navigator.userAgent);
  if (ios && !standalone() && !dismissedRecently()) {
    window.addEventListener("load", function () {
      setTimeout(function () {
        toast("<b>" + tx("أضف المنصة لشاشتك الرئيسية", "Add to your Home Screen") + "</b>" + tx("اضغط زر المشاركة ⬆️ ثم «إضافة إلى الشاشة الرئيسية».", "Tap Share ⬆️ then “Add to Home Screen”."));
      }, 8000);
    });
  }
})();

/* القائمة الرئيسية المجمّعة (6 أقسام) + القائمة الجانبية والشريط السفلي على الجوال
   الأيقونات: Lucide (رخصة ISC) — https://lucide.dev */
(function () {
  var ROOT = (function () {
    var s = document.currentScript && document.currentScript.src;
    try { return s ? new URL("../", s).href : "/"; } catch (e) { return "/"; }
  })();
  var root = document.documentElement;
  var ICONS = {"help":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3\"/><path d=\"M12 17h.01\"/>","cl":"<path d=\"m15 18-6-6 6-6\"/>","cr":"<path d=\"m9 18 6-6-6-6\"/>","house":"<path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\"/><path d=\"M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\"/>","search":"<circle cx=\"11\" cy=\"11\" r=\"8\"/><path d=\"m21 21-4.3-4.3\"/>","heart":"<path d=\"M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z\"/>","grad":"<path d=\"M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z\"/><path d=\"M22 10v6\"/><path d=\"M6 12.5V16a6 3 0 0 0 12 0v-3.5\"/>","user":"<path d=\"M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2\"/><circle cx=\"12\" cy=\"7\" r=\"4\"/>","menu":"<path d=\"M4 6h16\"/><path d=\"M4 12h16\"/><path d=\"M4 18h16\"/>","moon":"<path d=\"M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z\"/>","sun":"<circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v2\"/><path d=\"M12 20v2\"/><path d=\"m4.93 4.93 1.41 1.41\"/><path d=\"m17.66 17.66 1.41 1.41\"/><path d=\"M2 12h2\"/><path d=\"M20 12h2\"/><path d=\"m6.34 17.66-1.41 1.41\"/><path d=\"m19.07 4.93-1.41 1.41\"/>","x":"<path d=\"M18 6 6 18\"/><path d=\"m6 6 12 12\"/>","landmark":"<path d=\"M3 22h18\"/><path d=\"M6 18v-7\"/><path d=\"M10 18v-7\"/><path d=\"M14 18v-7\"/><path d=\"M18 18v-7\"/><path d=\"M12 2 20 7H4z\"/>","globe":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20\"/><path d=\"M2 12h20\"/>","book":"<path d=\"M12 7v14\"/><path d=\"M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z\"/>","map":"<path d=\"M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z\"/><path d=\"M15 5.764v15\"/><path d=\"M9 3.236v15\"/>","flask":"<path d=\"M10 2v7.527a2 2 0 0 1-.211.896L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.069-10.127A2 2 0 0 1 14 9.527V2\"/><path d=\"M8.5 2h7\"/><path d=\"M7 16h10\"/>","play":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m10 8 6 4-6 4z\"/>","languages":"<path d=\"m5 8 6 6\"/><path d=\"m4 14 6-6 2-3\"/><path d=\"M2 5h12\"/><path d=\"M7 2h1\"/><path d=\"m22 22-5-10-5 10\"/><path d=\"M14 18h6\"/>","clip":"<rect width=\"8\" height=\"4\" x=\"8\" y=\"2\" rx=\"1\"/><path d=\"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2\"/><path d=\"m9 14 2 2 4-4\"/>","news":"<path d=\"M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2\"/><path d=\"M18 14h-8\"/><path d=\"M15 18h-5\"/><path d=\"M10 6h8v4h-8z\"/>","library":"<path d=\"m16 6 4 14\"/><path d=\"M12 6v14\"/><path d=\"M8 8v12\"/><path d=\"M4 4v16\"/>","compass":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m16.24 7.76-2.12 6.36-6.36 2.12 2.12-6.36z\"/>","star":"<path d=\"M12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26z\"/>","folder":"<path d=\"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z\"/><path d=\"m9 13 2 2 4-4\"/>","calendar":"<path d=\"M8 2v4\"/><path d=\"M16 2v4\"/><rect width=\"18\" height=\"18\" x=\"3\" y=\"4\" rx=\"2\"/><path d=\"M3 10h18\"/>","file":"<path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M10 9H8\"/><path d=\"M16 13H8\"/><path d=\"M16 17H8\"/>","timer":"<path d=\"M10 2h4\"/><path d=\"m12 14 3-3\"/><circle cx=\"12\" cy=\"14\" r=\"8\"/>","calc":"<rect width=\"16\" height=\"20\" x=\"4\" y=\"2\" rx=\"2\"/><path d=\"M8 6h8\"/><path d=\"M16 14v4\"/><path d=\"M16 10h.01\"/><path d=\"M12 10h.01\"/><path d=\"M8 10h.01\"/><path d=\"M12 14h.01\"/><path d=\"M8 14h.01\"/><path d=\"M12 18h.01\"/><path d=\"M8 18h.01\"/>","bot":"<path d=\"M12 8V4H8\"/><rect width=\"16\" height=\"12\" x=\"4\" y=\"8\" rx=\"2\"/><path d=\"M2 14h2\"/><path d=\"M20 14h2\"/><path d=\"M15 13v2\"/><path d=\"M9 13v2\"/>","buoy":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m4.93 4.93 4.24 4.24\"/><path d=\"m14.83 9.17 4.24-4.24\"/><path d=\"m14.83 14.83 4.24 4.24\"/><path d=\"m9.17 14.83-4.24 4.24\"/><circle cx=\"12\" cy=\"12\" r=\"4\"/>","brief":"<path d=\"M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16\"/><rect width=\"20\" height=\"14\" x=\"2\" y=\"6\" rx=\"2\"/>","info":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 16v-4\"/><path d=\"M12 8h.01\"/>","sparkles":"<path d=\"M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z\"/>","scale":"<path d=\"m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z\"/><path d=\"m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z\"/><path d=\"M7 21h10\"/><path d=\"M12 3v18\"/><path d=\"M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2\"/>","users":"<path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\"/><circle cx=\"9\" cy=\"7\" r=\"4\"/><path d=\"M22 21v-2a4 4 0 0 0-3-3.87\"/><path d=\"M16 3.13a4 4 0 0 1 0 7.75\"/>","award":"<path d=\"m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526\"/><circle cx=\"12\" cy=\"8\" r=\"6\"/>","flag":"<path d=\"M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z\"/><path d=\"M4 22v-7\"/>","grid":"<rect width=\"7\" height=\"7\" x=\"3\" y=\"3\" rx=\"1\"/><rect width=\"7\" height=\"7\" x=\"14\" y=\"3\" rx=\"1\"/><rect width=\"7\" height=\"7\" x=\"14\" y=\"14\" rx=\"1\"/><rect width=\"7\" height=\"7\" x=\"3\" y=\"14\" rx=\"1\"/>","chev":"<path d=\"m6 9 6 6 6-6\"/>","bell":"<path d=\"M10.268 21a2 2 0 0 0 3.464 0\"/><path d=\"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326\"/>","megaphone":"<path d=\"m3 11 18-5v12L3 14v-3z\"/><path d=\"M11.6 16.8a3 3 0 1 1-5.8-1.6\"/>","sliders":"<path d=\"M20 7h-9\"/><path d=\"M14 17H5\"/><circle cx=\"17\" cy=\"17\" r=\"3\"/><circle cx=\"7\" cy=\"7\" r=\"3\"/>","msg":"<path d=\"M7.9 20A9 9 0 1 0 4 16.1L2 22Z\"/>","route":"<circle cx=\"6\" cy=\"19\" r=\"3\"/><path d=\"M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15\"/><circle cx=\"18\" cy=\"5\" r=\"3\"/>","dash":"<rect width=\"7\" height=\"9\" x=\"3\" y=\"3\" rx=\"1\"/><rect width=\"7\" height=\"5\" x=\"14\" y=\"3\" rx=\"1\"/><rect width=\"7\" height=\"9\" x=\"14\" y=\"12\" rx=\"1\"/><rect width=\"7\" height=\"5\" x=\"3\" y=\"16\" rx=\"1\"/>","bookmark":"<path d=\"m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z\"/>","send":"<path d=\"M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z\"/><path d=\"m21.854 2.147-10.94 10.939\"/>","logout":"<path d=\"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4\"/><path d=\"m16 17 5-5-5-5\"/><path d=\"M21 12H9\"/>","target":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><circle cx=\"12\" cy=\"12\" r=\"6\"/><circle cx=\"12\" cy=\"12\" r=\"2\"/>","shrink":"<path d=\"m14 10 7-7\"/><path d=\"M20 10h-6V4\"/><path d=\"m3 21 7-7\"/><path d=\"M4 14h6v6\"/>","shield":"<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\"/>","phone":"<path d=\"M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384\"/>","pen":"<path d=\"M13 21h8\"/><path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\"/>","check":"<path d=\"M20 6 9 17l-5-5\"/>","alert":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 8v4\"/><path d=\"M12 16h.01\"/>","link":"<path d=\"M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71\"/><path d=\"M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71\"/>","pin":"<path d=\"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0\"/><circle cx=\"12\" cy=\"10\" r=\"3\"/>","mail":"<rect width=\"20\" height=\"16\" x=\"2\" y=\"4\" rx=\"2\"/><path d=\"m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7\"/>","tag":"<path d=\"M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z\"/><circle cx=\"7.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\"/>","clock":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 6v6l4 2\"/>","wallet":"<path d=\"M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1\"/><path d=\"M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4\"/>","level":"<path d=\"M2 20h.01\"/><path d=\"M7 20v-4\"/><path d=\"M12 20v-8\"/><path d=\"M17 20V8\"/><path d=\"M22 4v16\"/>","screen":"<rect width=\"20\" height=\"14\" x=\"2\" y=\"3\" rx=\"2\"/><path d=\"M8 21h8\"/><path d=\"M12 17v4\"/>","share":"<circle cx=\"18\" cy=\"5\" r=\"3\"/><circle cx=\"6\" cy=\"12\" r=\"3\"/><circle cx=\"18\" cy=\"19\" r=\"3\"/><path d=\"m8.59 13.51 6.83 3.98\"/><path d=\"m15.41 6.51-6.82 3.98\"/>","chat":"<path d=\"M7.9 20A9 9 0 1 0 4 16.1L2 22Z\"/>","back":"<path d=\"m12 19-7-7 7-7\"/><path d=\"M19 12H5\"/>","fwd":"<path d=\"M5 12h14\"/><path d=\"m12 5 7 7-7 7\"/>","layers":"<path d=\"m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z\"/><path d=\"m22 12.5-9.17 4.16a2 2 0 0 1-1.66 0L2 12.5\"/><path d=\"m22 17.5-9.17 4.16a2 2 0 0 1-1.66 0L2 17.500\"/>","steth":"<path d=\"M11 2v2\"/><path d=\"M5 2v2\"/><path d=\"M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1\"/><path d=\"M8 15a6 6 0 0 0 12 0v-3\"/><circle cx=\"20\" cy=\"10\" r=\"2\"/>","wrench":"<path d=\"M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z\"/>","palette":"<path d=\"M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z\"/><path d=\"M13.5 6.5h.01\"/><path d=\"M17.5 10.5h.01\"/><path d=\"M8.5 7.5h.01\"/><path d=\"M6.5 12.5h.01\"/>","leaf":"<path d=\"M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z\"/><path d=\"M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12\"/>","rocket":"<path d=\"M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z\"/><path d=\"m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z\"/><path d=\"M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0\"/><path d=\"M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5\"/>","bulb":"<path d=\"M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5\"/><path d=\"M9 18h6\"/><path d=\"M10 22h4\"/>","pulse":"<path d=\"M22 12h-4l-3 9L9 3l-3 9H2\"/>","code":"<path d=\"m16 18 6-6-6-6\"/><path d=\"m8 6-6 6 6 6\"/>","chart":"<path d=\"M12 20V10\"/><path d=\"M18 20V4\"/><path d=\"M6 20v-4\"/>","ban":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m4.9 4.9 14.2 14.2\"/>","repeat":"<path d=\"m17 2 4 4-4 4\"/><path d=\"M3 11v-1a4 4 0 0 1 4-4h14\"/><path d=\"m7 22-4-4 4-4\"/><path d=\"M21 13v1a4 4 0 0 1-4 4H3\"/>","lock":"<rect x=\"3\" y=\"11\" width=\"18\" height=\"11\" rx=\"2\"/><path d=\"M7 11V7a5 5 0 0 1 10 0v4\"/>","down":"<path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\"/><path d=\"m7 10 5 5 5-5\"/><path d=\"M12 15V3\"/>","up":"<path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\"/><path d=\"m17 8-5-5-5 5\"/><path d=\"M12 3v12\"/>","audio":"<path d=\"M11 5 6 9H2v6h4l5 4z\"/><path d=\"M15.5 8.5a5 5 0 0 1 0 7\"/><path d=\"M19 5a10 10 0 0 1 0 14\"/>","head":"<path d=\"M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3\"/>","text":"<path d=\"M4 7V5h16v2\"/><path d=\"M12 5v14\"/><path d=\"M9 19h6\"/>","image":"<rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\"/><circle cx=\"9\" cy=\"9\" r=\"2\"/><path d=\"m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21\"/>","puzzle":"<path d=\"M4 7h4a2 2 0 1 1 4 0h4v4a2 2 0 1 1 0 4v5H4z\"/>","trophy":"<path d=\"M6 9H4.5a2.5 2.5 0 0 1 0-5H6\"/><path d=\"M18 9h1.5a2.5 2.5 0 0 0 0-5H18\"/><path d=\"M4 22h16\"/><path d=\"M10 14.7V17c0 .6-.5 1-1 1.2C7.9 18.8 7 20.2 7 22\"/><path d=\"M14 14.7V17c0 .6.5 1 1 1.2 1.1.6 2 2 2 3.8\"/><path d=\"M18 2H6v7a6 6 0 0 0 12 0z\"/>","cloud":"<path d=\"M17.5 19H9a7 7 0 1 1 6.7-9h1.8a4.5 4.5 0 1 1 0 9z\"/>"};
  function svg(n, cls) { return '<svg class="' + (cls || "ic") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[n] || "") + "</svg>"; }
  window.MEPICON = { svg: svg, has: function (n) { return !!ICONS[n]; } };

  /* ---------- إيموجي الواجهة → أيقونات SVG (مركزيًا، للنصوص المعروضة فقط) ----------
     لا يلمس السمات ولا الحقول ولا روابط المشاركة؛ أعلام الدول ودوائر الحالة والقلوب تبقى كما هي. */
  var EMO = { "🧭": "compass", "📅": "calendar", "🗓": "calendar", "⏳": "timer", "⏰": "timer", "🕘": "timer", "🛡": "shield", "🗂": "folder",
    "🔗": "link", "📞": "phone", "📝": "pen", "✍": "pen", "📘": "book", "📖": "book", "📚": "library", "📍": "pin", "📋": "clip", "📄": "file",
    "🎓": "grad", "🌍": "globe", "🌏": "globe", "✉": "mail", "✈": "send", "⚠": "alert", "✅": "check", "👤": "user", "🧮": "calc", "🤖": "bot",
    "🔎": "search", "🔍": "search", "💬": "msg", "🏷": "tag", "🏠": "house", "🏅": "award", "🌟": "star", "⭐": "star", "💼": "brief", "📰": "news",
    "🎯": "target", "🏛": "landmark", "🗣": "languages", "🏮": "languages", "🛎": "bell", "🔔": "bell", "❓": "info", "🧰": "brief", "🧠": "sparkles", "📢": "megaphone", "⚖": "scale",
    "ℹ": "info", "💠": "layers", "⏱": "timer", "🌐": "globe", "🗺": "map", "📜": "news", "📊": "chart", "📈": "chart", "💡": "bulb", "🚀": "rocket", "🚫": "ban", "🔁": "repeat", "🏆": "trophy", "🎖": "award", "💰": "wallet", "💵": "wallet", "💳": "wallet", "🔤": "text", "🔡": "text", "🔢": "calc", "📐": "calc", "➗": "calc", "⚗": "flask", "🧪": "flask", "🔬": "flask", "⚛": "flask", "⚙": "wrench", "🏗": "wrench", "🖌": "palette", "🎨": "palette", "🌾": "leaf", "🌱": "leaf", "🩺": "steth", "💻": "screen", "📱": "screen", "🔊": "audio", "🎧": "head", "👂": "head", "🎬": "play", "▶": "play", "🧩": "puzzle", "🔒": "lock", "🔐": "lock", "📕": "book", "📗": "book", "📙": "book", "📧": "mail", "🖼": "image", "📸": "image", "🗜": "shrink", "⬇": "down", "☁": "cloud", "🎒": "brief", "👥": "users", "🤝": "users", "📣": "megaphone", "📡": "send", "🧾": "file", "🏦": "landmark", "✨": "sparkles", "🎉": "sparkles", "🎊": "sparkles" };
  var EMO_RE = new RegExp("(" + Object.keys(EMO).join("|") + ")️?\\s?", "g");
  var EMO_SKIP = /^(SCRIPT|STYLE|TEXTAREA|INPUT|OPTION|SELECT|TITLE|NOSCRIPT|CODE|PRE|svg)$/i;
  function emoText(t) {
    var v = t.nodeValue; if (!v || v.length > 400) return;
    EMO_RE.lastIndex = 0; if (!EMO_RE.test(v)) return;
    var el = t.parentNode; if (!el || el.closest && el.closest("[data-no-ic],[contenteditable]")) return;
    var f = document.createDocumentFragment(), last = 0; EMO_RE.lastIndex = 0;
    v.replace(EMO_RE, function (m, e, i) {
      if (i > last) f.appendChild(document.createTextNode(v.slice(last, i)));
      var w = document.createElement("span"); w.className = "ic-emo"; w.setAttribute("aria-hidden", "true");
      w.innerHTML = svg(EMO[e]); f.appendChild(w); last = i + m.length; return m;
    });
    if (last < v.length) f.appendChild(document.createTextNode(v.slice(last)));
    el.replaceChild(f, t);
  }
  function emoScan(root) {
    if (!root || root.nodeType === 3) { if (root && root.parentNode && !EMO_SKIP.test(root.parentNode.nodeName)) emoText(root); return; }
    if (root.nodeType !== 1 || EMO_SKIP.test(root.nodeName)) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { var p = n.parentNode; return p && !EMO_SKIP.test(p.nodeName) && !(p.closest && p.closest("svg,textarea,select")) ? 1 : 2; } }), list = [], n;
    while ((n = w.nextNode())) list.push(n);
    list.forEach(emoText);
  }
  var emoQ = [], emoT = 0;
  function emoFlush() { emoT = 0; var q = emoQ; emoQ = []; q.forEach(function (n) { if (n.isConnected) emoScan(n); }); }
  function emoStart() {
    if (!document.body || !window.MutationObserver) return;
    emoScan(document.body);
    new MutationObserver(function (ms) {
      ms.forEach(function (m) { if (m.type === "characterData") emoQ.push(m.target); else m.addedNodes.forEach(function (n) { emoQ.push(n); }); });
      if (!emoT) emoT = requestAnimationFrame(emoFlush);
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", emoStart); else emoStart();

  function lang() {
    var l = root.getAttribute("lang") || "";
    if (l) return /^(en|zh)/.test(l) ? "en" : "ar";
    try { var v = localStorage.getItem("mep-lang"); return v === '"en"' || v === "en" ? "en" : "ar"; } catch (e) { return "ar"; }
  }
  function L(o) { return o[lang()] || o.ar; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function I(key, path, ico, ar, en) { return { k: key, p: path, i: ico, t: { ar: ar, en: en } }; }

  var HOME = I("home", "", "house", "الرئيسية", "Home");
  var GROUPS = [
    { g: "me", i: "user", t: { ar: "مساحتي الشخصية", en: "My space" }, s: { ar: "مساحتي", en: "Me" }, items: [
      I("account", "opportunities/account.html", "dash", "لوحتي", "My dashboard"),
      I("my-learn", "opportunities/account.html#learn", "book", "تعلّمي", "My learning"),
      I("favs", "opportunities/account.html#saved", "heart", "محفوظاتي", "Saved"),
      I("journey", "opportunities/account.html#journey", "route", "رحلتي الدراسية", "My journey"),
      I("notifs", "opportunities/account.html#notifs", "bell", "إشعاراتي", "Notifications"),
      I("certs", "opportunities/account.html#certs", "award", "شهاداتي", "Certificates")
    ] },
    { g: "learn", i: "book", t: { ar: "التعليم والتطوير", en: "Learning" }, s: { ar: "التعلّم", en: "Learn" }, items: [
      I("academy", "academy/", "grad", "أكاديمية الشرق الأوسط", "Middle East Academy"),
      I("csca", "csca/", "flask", "أكاديمية CSCA", "CSCA Academy"),
      I("ex-courses", "explore/#/courses", "play", "الدورات", "Courses"),
      I("ex-languages", "explore/#/languages", "languages", "اللغات", "Languages"),
      I("ex-tests", "explore/#/tests", "clip", "الاختبارات", "Tests"),
      I("majors", "majors/", "book", "دليل التخصصات", "Majors guide"),
      I("ex-articles", "articles/", "news", "المقالات", "Articles"),
      I("guides", "scholarships/", "library", "مكتبة الأدلة", "Guides library"),
      I("guide", "guide.html", "compass", "الدليل الشامل", "Complete guide")
    ] },
    { g: "opps", i: "grad", t: { ar: "المنح والمستقبل", en: "Scholarships & future" }, s: { ar: "المنح", en: "Scholarships" }, items: [
      I("hub", "opportunities/", "sparkles", "كل الفرص والمنح", "All opportunities"),
      I("ex-scholarships", "explore/#/scholarships", "grad", "المنح الدراسية", "Scholarships"),
      I("lang", "opportunities/china-language.html", "languages", "برامج اللغة الصينية", "Chinese language"),
      I("bachelor", "opportunities/bachelor.html", "grad", "البكالوريوس", "Bachelor"),
      I("graduate", "opportunities/graduate.html", "award", "الدراسات العليا", "Graduate"),
      I("hungary", "opportunities/hungary.html", "flag", "المنحة المجرية", "Hungary"),
      I("kazakh", "opportunities/kazakhstan.html", "flag", "المنحة الكازاخستانية", "Kazakhstan"),
      I("exchange", "opportunities/exchange.html", "users", "التبادل الثقافي", "Cultural exchange"),
      I("compare", "opportunities/compare.html", "scale", "مقارنة المنح", "Compare"),
      I("ex-universities", "explore/#/universities", "landmark", "الجامعات", "Universities"),
      I("ex-countries", "explore/#/countries", "globe", "الدول", "Countries"),
      I("map", "opportunities/map.html", "map", "خريطة الجامعات", "Universities map"),
      I("ex-jobs", "explore/#/jobs", "brief", "الوظائف", "Jobs")
    ] },
    { g: "tools", i: "calc", t: { ar: "الأدوات الذكية", en: "Smart tools" }, s: { ar: "الأدوات", en: "Tools" }, items: [
      I("fileprep", "opportunities/file-prep.html", "folder", "ملف المنحة", "Scholarship file"),
      I("calendar", "opportunities/calendar.html", "calendar", "الرزنامة الأكاديمية", "Academic calendar"),
      I("templates", "opportunities/templates.html", "file", "نماذج جاهزة", "Templates"),
      I("timer", "study-timer/", "timer", "مؤقت المذاكرة", "Study timer"),
      I("compress", "opportunities/compress.html", "shrink", "ضغط الملفات", "Compress files"),
      I("ex-ai", "explore/#/ai", "bot", "أدوات الذكاء الاصطناعي", "AI tools"),
      I("ex-tools", "explore/#/tools", "calc", "كل الأدوات", "All tools")
    ] },
    { g: "community", i: "users", t: { ar: "المجتمع", en: "Community" }, items: [
      I("stories", "stories/", "star", "قصص النجاح", "Success stories"),
      I("channels", "opportunities/channels.html", "megaphone", "قنواتي", "My channels"),
      I("ex-services", "explore/#/services", "buoy", "الخدمات", "Services"),
      I("messages", "opportunities/account.html#messages", "msg", "مراسلاتي", "Messages")
    ] },
    { g: "settings", i: "sliders", t: { ar: "الإعدادات", en: "Settings" }, items: [
      I("settings", "opportunities/account.html#settings", "sliders", "إعدادات الحساب", "Account settings"),
      I("about", "opportunities/about.html", "info", "من نحن", "About us")
    ] }
  ];
  function href(p) { return ROOT + p; }
  var CUR = "";

  /* الأنماط كلها في opportunities/ds.css */
  function css() {}

  function itemLink(it, cls) {
    return '<a role="menuitem" href="' + href(it.p) + '" data-nav="' + it.k + '"' + (it.k === CUR ? ' class="active"' : "") + '><span class="mep-sq">' + svg(it.i) + "</span>" + esc(L(it.t)) + "</a>";
  }
  function html(active) {
    css(); CUR = active || "";
    var out = '<a class="mep-nt' + (active === "home" ? " active" : "") + '" href="' + href(HOME.p) + '" data-nav="home">' + esc(L(HOME.t)) + "</a>";
    GROUPS.forEach(function (G) {
      var has = G.items.some(function (it) { return it.k === active; });
      out += '<div class="mep-dd" data-g="' + G.g + '"><button type="button" class="mep-nt' + (has ? " active" : "") + '" aria-haspopup="true" aria-expanded="false">' +
        '<span class="lg">' + esc(L(G.t)) + "</span>" + (G.s ? '<span class="sh">' + esc(L(G.s)) + "</span>" : "") + svg("chev", "ic cv") +
        '</button><div class="mep-menu" role="menu">' + G.items.map(function (it) { return itemLink(it); }).join("") + "</div></div>";
    });
    return out;
  }

  var OPEN = null, hoverT = null, openedAt = 0;
  function place(dd) {
    var btn = dd.querySelector(".mep-nt"), menu = dd.querySelector(".mep-menu"), nav = dd.closest(".mep-nav");
    var r = btn.getBoundingClientRect(), nb = nav ? nav.getBoundingClientRect().bottom : r.bottom;
    menu.style.top = Math.round(nb) + "px";
    if (window.innerWidth <= 760) { menu.style.left = menu.style.right = ""; return; }
    var w = menu.offsetWidth || 250, vw = document.documentElement.clientWidth;
    var rtl = getComputedStyle(nav || document.body).direction === "rtl";
    var x = rtl ? r.right - w : r.left;
    x = Math.max(10, Math.min(x, vw - w - 10));
    menu.style.left = Math.round(x) + "px"; menu.style.right = "auto";
  }
  function close() {
    if (!OPEN) return;
    OPEN.classList.remove("open"); OPEN.querySelector(".mep-nt").setAttribute("aria-expanded", "false"); OPEN = null;
  }
  function open(dd) {
    if (OPEN === dd) return;
    close(); OPEN = dd; openedAt = Date.now(); dd.classList.add("open");
    dd.querySelector(".mep-nt").setAttribute("aria-expanded", "true");
    place(dd);
  }
  function wire(wrap) {
    if (!wrap || wrap.__mepNav) return; wrap.__mepNav = true;
    var hover = window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches;
    wrap.querySelectorAll(".mep-dd").forEach(function (dd) {
      var btn = dd.querySelector(".mep-nt");
      btn.addEventListener("click", function (e) { e.stopPropagation(); if (OPEN === dd) { if (Date.now() - openedAt > 500) close(); } else open(dd); });
      btn.addEventListener("keydown", function (e) {
        if (e.key === "ArrowDown") { e.preventDefault(); open(dd); var f = dd.querySelector(".mep-menu a"); if (f) f.focus(); }
      });
      dd.querySelector(".mep-menu").addEventListener("keydown", function (e) {
        var as = [].slice.call(dd.querySelectorAll(".mep-menu a")), i = as.indexOf(document.activeElement);
        if (e.key === "ArrowDown") { e.preventDefault(); as[(i + 1) % as.length].focus(); }
        else if (e.key === "ArrowUp") { e.preventDefault(); as[(i - 1 + as.length) % as.length].focus(); }
      });
      dd.addEventListener("focusout", function (e) { if (!dd.contains(e.relatedTarget) && OPEN === dd) close(); });
      if (hover) {
        dd.addEventListener("mouseenter", function () { clearTimeout(hoverT); open(dd); });
        dd.addEventListener("mouseleave", function () { clearTimeout(hoverT); hoverT = setTimeout(function () { if (OPEN === dd) close(); }, 220); });
      }
      dd.querySelectorAll(".mep-menu a").forEach(function (a) { a.addEventListener("click", function () { setTimeout(close, 0); }); });
    });
    wrap.addEventListener("scroll", function () { if (Date.now() - openedAt > 600) close(); else if (OPEN) place(OPEN); }, { passive: true });
  }
  document.addEventListener("click", function (e) { if (OPEN && !OPEN.contains(e.target)) close(); });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (OPEN) { var b = OPEN.querySelector(".mep-nt"); close(); b.focus(); }
    else if (DRW && !DRW.hidden) drwClose();
  });
  window.addEventListener("resize", function () { if (OPEN) place(OPEN); });

  /* يحوّل أي قائمة .mep-nav ثابتة (مثل الرئيسية والدليل الشامل) إلى القائمة المجمّعة */
  function fill(active) {
    var wrap = document.querySelector(".mep-nav .mep-wrap"); if (!wrap) return;
    wrap.classList.add("mep-navg"); wrap.innerHTML = html(active); wire(wrap);
    if (document.body) { acctBtn(); menuBtn(); bell(); searchRow(); }   /* قبل أول رسم: لا إزاحة للمحتوى */
  }
  function setActive(key) {
    CUR = key || "";
    document.querySelectorAll(".mep-navg a[data-nav], .mep-drw a[data-nav]").forEach(function (a) { a.classList.toggle("active", !!key && a.getAttribute("data-nav") === key); });
    var home = document.querySelector('.mep-navg .mep-nt[data-nav="home"]'); if (home) home.classList.toggle("active", key === "home");
    document.querySelectorAll(".mep-navg .mep-dd").forEach(function (dd) {
      dd.querySelector(".mep-nt").classList.toggle("active", !!dd.querySelector(".mep-menu a.active"));
    });
    document.querySelectorAll(".mep-drw-g").forEach(function (g) { g.classList.toggle("cur", !!g.querySelector("a.active")); });
    bbarActive();
  }

  /* ---------- القائمة الجانبية (الجوال) ---------- */
  var DRW = null, DRW_OPENER = null, DRW_ST = (function () { try { return JSON.parse(localStorage.getItem("mep-drw-st")) || {}; } catch (e) { return {}; } })();
  function drwBuild() {
    if (DRW) return DRW;
    var en = lang() === "en";
    var d = document.createElement("div"); d.className = "mep-drw"; d.id = "mepDrw"; d.hidden = true;
    var lb = document.getElementById("mepLangBtn");
    d.innerHTML = '<div class="mep-drw-bg" data-x></div><aside class="mep-drw-p" role="dialog" aria-modal="true" aria-label="' + (en ? "Menu" : "القائمة") + '">' +
      '<div class="mep-drw-h"><img src="' + ROOT + 'assets/brand/meep-mark.webp" alt=""><b>' + (en ? "MEEP | Middle East" : "MEEP | الشرق الأوسط") + '<small>' + (en ? "Educational Platform" : "المنصة التعليمية") + '</small></b><button type="button" class="mep-ib" data-x aria-label="' + (en ? "Close" : "إغلاق") + '">' + svg("x") + "</button></div>" +
      '<div class="mep-drw-b"><a class="mep-drw-a' + (CUR === "home" ? " active" : "") + '" href="' + href("") + '" data-nav="home"><span class="mep-sq">' + svg("house") + '</span><span class="lb">' + esc(L(HOME.t)) + "</span></a>" +
      GROUPS.map(function (G) {
        var has = G.items.some(function (it) { return it.k === CUR; }), op = has || DRW_ST[G.g] === 1;
        return '<div class="mep-drw-g' + (op ? " open" : "") + (has ? " cur" : "") + '" data-g="' + G.g + '"><button type="button" class="mep-drw-gb" aria-expanded="' + op + '"><span class="mep-sq">' + svg(G.i) + '</span><span class="lb">' + esc(L(G.t)) + "</span>" + svg("chev", "ic cv") + "</button>" +
          '<div class="mep-drw-l">' + G.items.map(function (it) { return itemLink(it); }).join("") + "</div></div>";
      }).join("") +
      '<div class="mep-drw-f">' + (lb ? '<button type="button" class="mep-drw-a" data-lang><span class="mep-sq">' + svg("globe") + '</span><span class="lb">' + (en ? "العربية" : "English") + "</span></button>" : "") +
      '<button type="button" class="mep-drw-a" data-theme-tg><span class="mep-sq">' + svg(root.getAttribute("data-theme") === "dark" ? "sun" : "moon") + '</span><span class="lb">' + (root.getAttribute("data-theme") === "dark" ? (en ? "Light mode" : "الوضع النهاري") : (en ? "Dark mode" : "الوضع الليلي")) + "</span></button></div>" +
      "</div></aside>";
    document.body.appendChild(d);
    d.addEventListener("click", function (e) {
      var t = e.target.closest("[data-x], .mep-drw-gb, [data-lang], [data-theme-tg], a");
      if (!t) return;
      if (t.hasAttribute("data-x")) return drwClose();
      if (t.hasAttribute("data-theme-tg")) { var tb = document.getElementById("mepTheme"); if (tb) tb.click(); var dk = root.getAttribute("data-theme") === "dark";
        t.querySelector(".mep-sq").innerHTML = svg(dk ? "sun" : "moon"); t.querySelector(".lb").textContent = dk ? (en ? "Light mode" : "الوضع النهاري") : (en ? "Dark mode" : "الوضع الليلي"); return; }
      if (t.hasAttribute("data-lang")) { var b = document.getElementById("mepLangBtn"); if (b) b.click(); return; }
      if (t.classList.contains("mep-drw-gb")) {
        var g = t.parentNode, on = !g.classList.contains("open");
        g.classList.toggle("open", on); t.setAttribute("aria-expanded", on ? "true" : "false");
        DRW_ST[g.getAttribute("data-g")] = on ? 1 : 0; try { localStorage.setItem("mep-drw-st", JSON.stringify(DRW_ST)); } catch (er) {} return;
      }
      setTimeout(drwClose, 0);
    });
    DRW = d; badge(LSget("mep-nt-unread", 0)); return d;
  }
  function drwOpen() {
    var d = drwBuild(); DRW_OPENER = document.activeElement;
    d.hidden = false; document.body.classList.add("mep-lock");
    var b = document.getElementById("mepMenuBtn"); if (b) b.setAttribute("aria-expanded", "true");
    var f = d.querySelector(".mep-drw-h .mep-ib"); if (f) f.focus();
  }
  function drwClose() {
    if (!DRW || DRW.hidden) return;
    DRW.hidden = true; document.body.classList.remove("mep-lock");
    var b = document.getElementById("mepMenuBtn"); if (b) b.setAttribute("aria-expanded", "false");
    try { if (DRW_OPENER && DRW_OPENER.focus) DRW_OPENER.focus(); } catch (e) {}
  }
  /* زر الحساب في الصفحات الثابتة التي لا تبنيه opp.js */
  function acctBtn() {
    var host = document.querySelector(".mep-topbar .mep-wrap"), a = document.getElementById("mepAcct");
    if (!host) return;
    if (!a) { a = document.createElement("a"); a.id = "mepAcct"; a.className = "mep-acct"; a.href = ROOT + "opportunities/account.html"; host.appendChild(a); }
    if (!a.getAttribute("aria-label")) a.setAttribute("aria-label", L({ ar: "حسابي", en: "My account" }));
    if (!a.firstChild) a.innerHTML = svg("user") + "<b>" + esc(L({ ar: "حسابي", en: "Account" })) + "</b>";
  }
  function menuBtn() {
    var host = document.querySelector(".mep-topbar .mep-wrap");
    if (!host || document.getElementById("mepMenuBtn") || !document.querySelector(".mep-navg")) return;
    var b = document.createElement("button"); b.type = "button"; b.id = "mepMenuBtn"; b.className = "mep-ib";
    b.setAttribute("aria-label", lang() === "en" ? "Menu" : "القائمة"); b.setAttribute("aria-haspopup", "dialog"); b.setAttribute("aria-expanded", "false");
    b.innerHTML = svg("menu");
    host.appendChild(b); document.body.classList.add("has-drw");
    b.addEventListener("click", drwOpen);
  }

  /* ---------- الشريط السفلي: الرئيسية، التعلّم، المنح، الإشعارات، حسابي ---------- */
  var BBAR = [
    I("home", "", "house", "الرئيسية", "Home"),
    I("learn", "academy/", "book", "التعلّم", "Learn"),
    I("tests", "csca/#/mocks", "clip", "الاختبارات", "Tests"),
    I("opps", "opportunities/", "grad", "المنح", "Scholarships"),
    I("me", "opportunities/account.html", "user", "حسابي", "Account")
  ];
  function bbarKey() {
    var p = location.pathname, r; try { r = new URL(ROOT).pathname; } catch (e) { r = "/"; }
    var rel = p.indexOf(r) === 0 ? p.slice(r.length) : p.replace(/^\//, ""), h = location.hash;
    if (/^((en|zh)\/)?(index(\.html)?)?$/.test(rel)) return "home";
    if (/^opportunities\/account(\.html)?/.test(rel)) return "me";
    if (/^(csca|exchange-exam)\//.test(rel)) return "tests";
    if (/^(academy|majors|study-timer)\//.test(rel) || /^guide(\.html)?$/.test(rel) || /^articles\//.test(rel)) return "learn";
    if (/^scholarships\//.test(rel) || /^opportunities\/((index|bachelor|graduate|china-language|hungary|kazakhstan|exchange|compare|map)(\.html)?)?$/.test(rel)) return "opps";
    if (/^explore\//.test(rel)) return /^#\/(scholarships|universities|countries|jobs)/.test(h) ? "opps" : /^#\/tests/.test(h) ? "tests" : /^#\/(courses|languages|articles)/.test(h) ? "learn" : "";
    return "";
  }
  /* عداد الإشعارات غير المقروءة: إشعارات القاعدة (العامة + الشخصية) ومواعيد الإغلاق التي حسبتها لوحة الطالب */
  function LSget(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function LSset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function badge(n) {
    document.querySelectorAll('.mep-drw a[data-nav="notifs"], .mep-navg a[data-nav="notifs"]').forEach(function (m) {
      var e = m.querySelector(".mep-cnt"); if (!n) { if (e) e.remove(); return; }
      if (!e) { e = document.createElement("em"); e.className = "mep-cnt"; m.appendChild(e); } e.textContent = n > 99 ? "99+" : n;
    });
    var bl = document.getElementById("mepBell");
    if (bl) { var be = bl.querySelector(".mep-bdg"); if (!n) { if (be) be.remove(); } else { if (!be) { be = document.createElement("em"); be.className = "mep-bdg"; bl.appendChild(be); } be.textContent = n > 99 ? "99+" : n; } bl.setAttribute("aria-label", L({ ar: "الإشعارات", en: "Notifications" }) + (n ? " (" + n + ")" : "")); }
    var a = document.querySelector('#mepBbar a[data-k="me"]'); if (!a) return;
    var b = a.querySelector(".mep-bdg"), lb = L({ ar: "حسابي", en: "Account" }) + " · " + L({ ar: "إشعارات غير مقروءة", en: "unread notifications" });
    if (!n) { if (b) b.remove(); a.removeAttribute("aria-label"); return; }
    if (!b) { b = document.createElement("em"); b.className = "mep-bdg"; a.querySelector(".mep-sq").appendChild(b); }
    b.textContent = n > 99 ? "99+" : n;
    a.setAttribute("aria-label", lb + " (" + n + ")");
  }
  var NT_URL = "https://pzpybzjuheksnguysnwp.supabase.co", NT_KEY = "sb_publishable_pbRB3Q1EnQWLq32LFZTCDQ_31Btqxk8";
  function token() {
    try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (/^sb-.*-auth-token$/.test(k)) { var v = JSON.parse(localStorage.getItem(k)); if (v && v.access_token && v.expires_at * 1000 > Date.now()) return v.access_token; } } } catch (e) {}
    return null;
  }
  function checkNotifs() {
    var cfg = window.MEEP_CONFIG || window.MEEF_CONFIG || {}, url = cfg.supabaseUrl || NT_URL, key = cfg.supabaseAnonKey || NT_KEY;
    badge(LSget("mep-nt-unread", 0));
    if (!window.fetch || /account\.html$/.test(location.pathname)) return;
    var last = LSget("mep-nt-checked", 0); if (Date.now() - last < 5 * 60000) return;
    LSset("mep-nt-checked", Date.now());
    var h = { apikey: key }, tk = token(); if (tk) h.Authorization = "Bearer " + tk;
    fetch(url + "/rest/v1/student_notifications?select=id,kind,title,url&order=created_at.desc&limit=100", { headers: h }).then(function (r) { return r.ok ? r.json() : null; }).then(function (rows) {
      if (!rows) return;
      LSset("mep-nt-cache", rows.slice(0, 20).map(function (n) { return { id: n.id, kind: n.kind, title: n.title, url: n.url }; }));
      var read = LSget("mep-nt-read", []), prefs = LSget("mep-prefs", {}), mute = prefs.mute || {};
      var fresh = rows.filter(function (n) { return read.indexOf("n" + n.id) < 0; });
      var n = fresh.length + LSget("mep-nt-local", []).filter(function (id) { return read.indexOf(id) < 0; }).length;
      LSset("mep-nt-unread", n); badge(n);
      /* تنبيهات الجهاز بعد موافقة الطالب */
      if (prefs.push && window.Notification && Notification.permission === "granted" && navigator.serviceWorker) {
        var shown = LSget("mep-nt-shown", []), out = fresh.filter(function (x) { return shown.indexOf("n" + x.id) < 0 && !mute[x.kind]; }).slice(0, 3);
        if (!out.length) return;
        navigator.serviceWorker.ready.then(function (reg) {
          out.forEach(function (x) {
            var t = x.title || {}, u = x.url ? (/^https:/.test(x.url) ? x.url : ROOT + x.url) : ROOT + "opportunities/account.html#notifs";
            reg.showNotification(L(t) || t.ar || "", { icon: ROOT + "icon-192.png", badge: ROOT + "icon-192.png", tag: "mep-" + x.id, data: { url: u } });
          });
        });
        LSset("mep-nt-shown", shown.concat(out.map(function (x) { return "n" + x.id; })).slice(-300));
      }
    }).catch(function () {});
  }
  /* ---------- مركز الإشعارات السريع (جرس الشريط العلوي) ---------- */
  var NP = null;
  function ntUrl(x) { return x.url ? (/^https:/.test(x.url) ? x.url : ROOT + x.url) : ROOT + "opportunities/account.html#notifs"; }
  function npRender() {
    var rows = LSget("mep-nt-cache", []), read = LSget("mep-nt-read", []), en = lang() === "en";
    var list = rows.slice(0, 6).map(function (x) {
      var t = x.title || {}, un = read.indexOf("n" + x.id) < 0;
      return '<a class="mep-np-it' + (un ? " un" : "") + '" href="' + esc(ntUrl(x)) + '" data-id="n' + esc(x.id) + '">' + (un ? '<span class="meep-dot-unread" aria-hidden="true"></span><span class="sr">' + (en ? "Unread: " : "غير مقروء: ") + "</span>" : "") + esc(L(t) || t.ar || "") + "</a>";
    }).join("");
    NP.querySelector(".mep-np-l").innerHTML = list || '<p class="mep-np-e">' + (en ? "No notifications yet." : "لا توجد إشعارات بعد.") + "</p>";
    var n = LSget("mep-nt-unread", 0); NP.querySelector("[data-all-read]").hidden = !n;
  }
  function npToggle(btn) {
    if (!NP) {
      var en = lang() === "en";
      NP = document.createElement("div"); NP.className = "mep-np"; NP.id = "mepNp"; NP.hidden = true; NP.setAttribute("role", "dialog"); NP.setAttribute("aria-label", en ? "Notifications" : "الإشعارات");
      NP.innerHTML = '<div class="mep-np-h"><b>' + (en ? "Notifications" : "الإشعارات") + '</b><button type="button" class="mep-np-x" data-all-read>' + (en ? "Mark all read" : "تحديد الكل كمقروء") + '</button></div><div class="mep-np-l"></div><a class="mep-np-f" href="' + ROOT + 'opportunities/account.html#notifs">' + (en ? "Open notification center" : "فتح مركز الإشعارات") + "</a>";
      document.body.appendChild(NP);
      NP.addEventListener("click", function (e) {
        var it = e.target.closest(".mep-np-it"), all = e.target.closest("[data-all-read]"), read = LSget("mep-nt-read", []);
        if (it) { if (read.indexOf(it.getAttribute("data-id")) < 0) read.push(it.getAttribute("data-id")); LSset("mep-nt-read", read.slice(-400)); LSset("mep-nt-unread", Math.max(0, LSget("mep-nt-unread", 0) - 1)); return; }
        if (all) {
          LSget("mep-nt-cache", []).forEach(function (x) { if (read.indexOf("n" + x.id) < 0) read.push("n" + x.id); });
          LSget("mep-nt-local", []).forEach(function (id) { if (read.indexOf(id) < 0) read.push(id); });
          LSset("mep-nt-read", read.slice(-400)); LSset("mep-nt-unread", 0); badge(0); npRender();
        }
      });
      document.addEventListener("click", function (e) { if (NP && !NP.hidden && !NP.contains(e.target) && !e.target.closest("#mepBell")) npClose(); });
      document.addEventListener("keydown", function (e) { if (e.key === "Escape" && NP && !NP.hidden) { npClose(); var b = document.getElementById("mepBell"); if (b) b.focus(); } });
    }
    if (!NP.hidden) return npClose();
    npRender(); NP.hidden = false; btn.setAttribute("aria-expanded", "true");
    var r = btn.getBoundingClientRect(), w = Math.min(340, innerWidth - 16);
    NP.style.width = w + "px"; NP.style.top = (r.bottom + 8) + "px";
    NP.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + "px";
  }
  function npClose() { if (!NP || NP.hidden) return; NP.hidden = true; var b = document.getElementById("mepBell"); if (b) b.setAttribute("aria-expanded", "false"); }
  function bell() {
    var host = document.querySelector(".mep-topbar .mep-wrap, .guide-nav .guide-wrap");
    if (!host || document.getElementById("mepBell") || /account\.html$/.test(location.pathname)) return;
    var b = document.createElement("button"); b.type = "button"; b.id = "mepBell"; b.className = "mep-theme-btn mep-bell";
    b.setAttribute("aria-haspopup", "dialog"); b.setAttribute("aria-expanded", "false");
    b.setAttribute("aria-label", L({ ar: "الإشعارات", en: "Notifications" }));
    b.innerHTML = svg("bell");
    var before = host.querySelector("#mepTheme, #mepAcct, .mep-lang-btn");
    if (before) host.insertBefore(b, before); else host.appendChild(b);
    b.addEventListener("click", function (e) { e.stopPropagation(); npToggle(b); });
  }
  /* ---------- صف البحث الموحّد: حقل + زر + بحث ذكي ---------- */
  function searchRow() {
    var b = document.body, hd = document.querySelector(".mep-topbar");
    if (!b || !hd || document.querySelector(".ds-srch, .hx-search, .lx-search") || /(^| )(mh2|lx-page)( |$)/.test(b.className) || b.hasAttribute("data-no-search")) return;
    var f = document.createElement("form"); f.className = "ds-srch"; f.id = "dsSrch"; f.setAttribute("role", "search"); f.action = ROOT + "explore/";
    var zh = /^zh/.test(root.getAttribute("lang") || ""), en = lang() === "en", T = zh ? ["在平台中搜索", "搜索", "智能搜索"] : en ? ["Search the platform", "Search", "Smart search"] : ["ابحث في المنصة", "بحث", "بحث ذكي"];
    f.innerHTML = '<label class="ds-sf"><span class="ds-sr">' + T[0] + '</span><input type="search" name="q" placeholder="' + T[0] + '..." autocomplete="off" enterkeyhint="search"><button type="submit" aria-label="' + T[1] + '">' + svg("search") + "</button></label>" +
      '<button type="button" class="ds-ai" data-adv="1" aria-label="' + T[2] + '">' + svg("sparkles") + "<span>" + T[2] + "</span></button>";
    var nav = document.querySelector(".mep-nav"), after = nav && nav.compareDocumentPosition(hd) & 2 ? nav : hd;
    after.parentNode.insertBefore(f, after.nextSibling);
  }

  /* ---------- الزر العائم الواحد: المساعد، واتساب، تيليجرام، الدعم ---------- */
  function loadJs(src) { return new Promise(function (ok) { var x = document.createElement("script"); x.src = src; x.onload = x.onerror = ok; document.head.appendChild(x); }); }
  function advisor() {
    var go = function () { var a = document.querySelector(".adv-fab"); if (a) a.click(); else location.href = ROOT + "explore/#/ai"; };
    if (document.querySelector(".adv-fab")) return go();
    (window.MEP_DATA ? Promise.resolve() : loadJs(ROOT + "opportunities/data.js?v=20261226a")).then(function () { return loadJs(ROOT + "opportunities/advisor.js?v=20261229c"); }).then(function () { setTimeout(go, 30); });
  }
  document.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest("[data-adv]"); if (a) { e.preventDefault(); advisor(); } });
  var WA = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15l-1.3 4.8 5-1.3A10 10 0 1 0 12 2zm0 18.2a8.200 8.200 0 0 1-4.200-1.200l-.3-.2-2.900.8.8-2.900-.2-.3A8.200 8.200 0 1 1 12 20.200zm4.500-6.100c-.2-.1-1.500-.7-1.700-.8s-.4-.1-.6.1-.6.8-.8 1-.3.200-.5.100a6.700 6.700 0 0 1-3.300-2.900c-.3-.4.3-.4.700-1.300.1-.200 0-.300 0-.400l-.8-1.800c-.2-.5-.4-.400-.6-.400h-.5a.9.9 0 0 0-.7.300 2.700 2.700 0 0 0-.9 2c0 1.200.9 2.400 1 2.500s1.700 2.700 4.200 3.700c1.600.7 2.200.7 3 .6a2.500 2.500 0 0 0 1.700-1.200c.2-.4.2-.8.1-.9l-.3-.300z"/></svg>';
  function fab() {
    if (document.getElementById("dsFab") || !document.body || document.body.hasAttribute("data-no-fab")) return;
    var zh = /^zh/.test(root.getAttribute("lang") || ""), en = lang() === "en", t = function (a, b, c) { return zh ? c : en ? b : a; };
    var d = document.createElement("div"); d.className = "ds-fab"; d.id = "dsFab";
    var help = "https://wa.me/967716621214?text=" + encodeURIComponent(t("أحتاج دعمًا فنيًا في صفحة: ", "I need technical support on: ", "我需要技术支持，页面：") + location.href);
    d.innerHTML = '<div class="ds-fab-m" id="dsFabM" role="menu" hidden>' +
      '<button type="button" role="menuitem" data-adv="1"><i>' + svg("bot") + "</i>" + t("المساعد الذكي", "Smart assistant", "智能助手") + "</button>" +
      '<a role="menuitem" href="https://wa.me/967716621214" target="_blank" rel="noopener"><i>' + WA + "</i>" + t("واتساب", "WhatsApp", "WhatsApp") + "</a>" +
      '<a role="menuitem" href="https://t.me/mideast99" target="_blank" rel="noopener"><i>' + svg("send") + "</i>" + t("تيليجرام", "Telegram", "Telegram") + "</a>" +
      '<a role="menuitem" href="' + esc(help) + '" target="_blank" rel="noopener"><i>' + svg("buoy") + "</i>" + t("الدعم الفني", "Technical support", "技术支持") + "</a></div>" +
      '<button type="button" class="ds-fab-b" aria-haspopup="menu" aria-expanded="false" aria-controls="dsFabM" aria-label="' + t("المساعدة والتواصل", "Help and contact", "帮助与联系") + '">' + svg("chat") + "</button>";
    document.body.appendChild(d);
    var b = d.querySelector(".ds-fab-b"), m = d.querySelector(".ds-fab-m");
    function set(on) { m.hidden = !on; b.setAttribute("aria-expanded", on ? "true" : "false"); b.innerHTML = svg(on ? "x" : "chat"); }
    b.addEventListener("click", function (e) { e.stopPropagation(); set(m.hidden); if (!m.hidden) m.firstChild.focus(); });
    document.addEventListener("click", function (e) { if (!m.hidden && !e.target.closest(".ds-fab-b")) set(false); });
    d.addEventListener("keydown", function (e) { if (e.key === "Escape") { set(false); b.focus(); } });
    var last = window.scrollY || 0;
    window.addEventListener("scroll", function () { var y = window.scrollY || 0; if (Math.abs(y - last) < 8) return; if (m.hidden) d.classList.toggle("off", y > last && y > 120); last = y; }, { passive: true });
  }

  function bbarActive() {
    var bar = document.getElementById("mepBbar"); if (!bar) return;
    var k = bbarKey();
    bar.querySelectorAll("a").forEach(function (a) { var on = a.getAttribute("data-k") === k; a.classList.toggle("active", on); if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  }
  function bbar() {
    if (!document.body || document.body.hasAttribute("data-no-bbar")) return;
    if (!document.querySelector(".mep-topbar, .guide-nav")) return;
    acctBtn(); menuBtn(); bell(); searchRow(); fab();
    if (document.getElementById("mepBbar")) return;
    var n = document.createElement("nav"); n.id = "mepBbar"; n.className = "mep-bbar";
    n.setAttribute("aria-label", lang() === "en" ? "Quick navigation" : "تنقّل سريع");
    var ZH = /^zh/.test(root.getAttribute("lang") || "") ? { home: "首页", learn: "学习", tests: "考试", opps: "奖学金", me: "我的" } : {};
    n.innerHTML = BBAR.map(function (it) {
      return '<a href="' + href(it.p) + '" data-k="' + it.k + '"><span class="mep-sq">' + svg(it.i) + "</span>" + esc(ZH[it.k] || L(it.t)) + "</a>";
    }).join("");
    document.body.appendChild(n); document.body.classList.add("has-bbar");
    n.addEventListener("click", function (e) {
      var a = e.target.closest('a[data-k="search"]');
      if (a && window.MEEP_SEARCH) { e.preventDefault(); window.MEEP_SEARCH.open(""); }
    });
    bbarActive(); checkNotifs();
  }
  window.addEventListener("hashchange", bbarActive);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bbar); else bbar();
  /* الصفحات التي تبني محتواها بالكامل (mount) تستبدل body؛ نعيد الشريط إن اختفى */
  window.addEventListener("load", bbar);

  window.MEPNAV = { html: html, wire: wire, fill: fill, setActive: setActive, bbar: bbar, badge: badge, groups: GROUPS, advisor: advisor };
})();
