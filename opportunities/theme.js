/* الوضع الليلي — زر قمر/شمس مشترك لكل صفحات المنصة */
(function () {
  var KEY = "mep-theme", root = document.documentElement;
  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function syncAcademy(v) {
    try { var p = JSON.parse(localStorage.getItem("meep:prefs") || "{}"); p.theme = v; localStorage.setItem("meep:prefs", JSON.stringify(p)); } catch (e) {}
  }
  function apply(v) {
    if (v === "dark") root.setAttribute("data-theme", "dark"); else root.removeAttribute("data-theme");
    var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute("content", v === "dark" ? "#0f1638" : "#7a0d1e");
  }
  apply(get());
  function isEn() { return (root.getAttribute("lang") || "").indexOf("en") === 0; }
  function paint(b) {
    var dark = root.getAttribute("data-theme") === "dark";
    b.textContent = dark ? "☀️" : "🌙";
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
        setTimeout(function () { root.classList.remove("mep-theme-anim"); }, 600);
      }
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
  // لمسات الهوية والحركة المشتركة
  (function () {
    var s = document.currentScript && document.currentScript.src, base;
    try { base = new URL("./", s).href; } catch (e) { return; }
    var v = "?v=20261211k";
    /* خطوط Google تُحمَّل في الخلفية: إن كانت بطيئة أو محجوبة تظهر الصفحة فورًا بخط النظام */
    if (!document.getElementById("mepTouchFonts")) { var fl = document.createElement("link"); fl.id = "mepTouchFonts"; fl.rel = "stylesheet"; fl.href = "https://fonts.googleapis.com/css2?family=Aref+Ruqaa:wght@700&family=Cinzel:wght@600&family=Cairo:wght@800&display=swap"; document.head.appendChild(fl); }
    if (!document.getElementById("mepTouchCss")) { var l = document.createElement("link"); l.id = "mepTouchCss"; l.rel = "stylesheet"; l.href = base + "touches.css" + v; document.head.appendChild(l); }
    if (!document.getElementById("mepTouchJs")) { var j = document.createElement("script"); j.id = "mepTouchJs"; j.src = base + "touches.js" + v; j.defer = true; document.head.appendChild(j); }
    // بوابة البحث العامة (زر في رأس الصفحة + نافذة بحث) — لا تُحمَّل داخل أكاديمية CSCA لأنها لا تستدعي theme.js
    if (!document.getElementById("mepSearchJs")) { var q = document.createElement("script"); q.id = "mepSearchJs"; q.src = base + "../search/search.js?v=20261211i"; q.defer = true; document.head.appendChild(q); }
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
  var en = (document.documentElement.getAttribute("lang") || "").indexOf("en") === 0;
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

/* القائمة الرئيسية المجمّعة (6 أقسام بقوائم منسدلة) + الشريط السفلي على الجوال */
(function () {
  var ROOT = (function () {
    var s = document.currentScript && document.currentScript.src;
    try { return s ? new URL("../", s).href : "/"; } catch (e) { return "/"; }
  })();
  var root = document.documentElement;
  function lang() {
    var l = root.getAttribute("lang") || "";
    if (l) return l.indexOf("en") === 0 ? "en" : "ar";
    try { var v = localStorage.getItem("mep-lang"); return v === '"en"' || v === "en" ? "en" : "ar"; } catch (e) { return "ar"; }
  }
  function L(o) { return o[lang()] || o.ar; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function I(key, path, ico, ar, en) { return { k: key, p: path, i: ico, t: { ar: ar, en: en } }; }

  var HOME = I("home", "", "🏠", "الرئيسية", "Home");
  var GROUPS = [
    { g: "opps", t: { ar: "الفرص والمنح", en: "Opportunities" }, s: { ar: "المنح", en: "Scholarships" }, items: [
      I("hub", "opportunities/", "✨", "كل الفرص والمنح", "All opportunities"),
      I("ex-scholarships", "explore/#/scholarships", "🎓", "المنح الدراسية", "Scholarships"),
      I("lang", "opportunities/china-language.html", "🏮", "برامج اللغة الصينية", "Chinese language"),
      I("bachelor", "opportunities/bachelor.html", "🎓", "البكالوريوس", "Bachelor"),
      I("graduate", "opportunities/graduate.html", "📜", "الدراسات العليا", "Graduate"),
      I("hungary", "opportunities/hungary.html", "🇭🇺", "المنحة المجرية", "Hungary"),
      I("kazakh", "opportunities/kazakhstan.html", "🇰🇿", "المنحة الكازاخستانية", "Kazakhstan"),
      I("exchange", "opportunities/exchange.html", "🤝", "التبادل الثقافي", "Cultural exchange"),
      I("compare", "opportunities/compare.html", "⚖️", "مقارنة المنح", "Compare")
    ] },
    { g: "unis", t: { ar: "الجامعات والتخصصات", en: "Universities" }, s: { ar: "الجامعات", en: "Universities" }, items: [
      I("ex-universities", "explore/#/universities", "🏛", "الجامعات", "Universities"),
      I("ex-countries", "explore/#/countries", "🌏", "الدول", "Countries"),
      I("majors", "majors/", "📚", "دليل التخصصات", "Majors guide"),
      I("map", "opportunities/map.html", "🗺", "خريطة الجامعات", "Universities map")
    ] },
    { g: "learn", t: { ar: "التعلّم", en: "Learn" }, items: [
      I("csca", "csca/", "🧪", "أكاديمية CSCA", "CSCA Academy"),
      I("ex-courses", "explore/#/courses", "▶️", "الدورات", "Courses"),
      I("ex-languages", "explore/#/languages", "🗣", "اللغات", "Languages"),
      I("ex-tests", "explore/#/tests", "📝", "الاختبارات", "Tests"),
      I("ex-articles", "explore/#/articles", "📰", "المقالات", "Articles"),
      I("guides", "scholarships/", "📖", "مكتبة الأدلة", "Guides library"),
      I("guide", "guide.html", "🧭", "الدليل الشامل", "Complete guide"),
      I("stories", "stories/", "🌟", "قصص النجاح", "Success stories")
    ] },
    { g: "tools", t: { ar: "الأدوات", en: "Tools" }, items: [
      I("fileprep", "opportunities/file-prep.html", "🗂", "ملف المنحة", "Scholarship file"),
      I("calendar", "opportunities/calendar.html", "📅", "الرزنامة الأكاديمية", "Academic calendar"),
      I("templates", "opportunities/templates.html", "📄", "نماذج جاهزة", "Templates"),
      I("timer", "study-timer/", "⏱", "مؤقت المذاكرة", "Study timer"),
      I("ex-tools", "explore/#/tools", "🧮", "كل الأدوات", "All tools"),
      I("ex-ai", "explore/#/ai", "🤖", "أدوات الذكاء الاصطناعي", "AI tools")
    ] },
    { g: "more", t: { ar: "المزيد", en: "More" }, items: [
      I("ex-services", "explore/#/services", "🛎", "الخدمات", "Services"),
      I("ex-jobs", "explore/#/jobs", "💼", "الوظائف", "Jobs"),
      I("account", "opportunities/account.html", "👤", "حسابي", "My account"),
      I("about", "opportunities/about.html", "ℹ️", "من نحن", "About us")
    ] }
  ];
  function href(p) { return ROOT + p; }

  function css() {
    if (document.getElementById("mepNavCss")) return;
    var st = document.createElement("style"); st.id = "mepNavCss";
    st.textContent =
      ".mep-nav .mep-wrap.mep-navg{gap:2px;align-items:stretch}" +
      ".mep-navg .mep-nt{white-space:nowrap;text-decoration:none;color:var(--mep-ink);font:700 .92rem 'Tajawal',sans-serif;padding:12px 14px;border:0;border-bottom:3px solid transparent;background:none;cursor:pointer;display:inline-flex;align-items:center;gap:6px;transition:color .15s}" +
      ".mep-navg .mep-nt:hover,.mep-navg .mep-dd.open>.mep-nt{color:var(--mep-wine)}" +
      ".mep-navg .mep-nt.active{color:var(--mep-wine)}" +
      ".mep-navg .mep-nt .cv{font-size:.7rem;opacity:.7;transition:transform .2s;font-style:normal}" +
      ".mep-navg .mep-dd.open>.mep-nt .cv{transform:rotate(180deg)}" +
      ".mep-navg .mep-nt .sh{display:none}" +
      ".mep-menu{display:none;position:fixed;z-index:80;min-width:240px;max-width:calc(100vw - 20px);background:var(--mep-card);border:1px solid var(--mep-line);border-top:3px solid var(--mep-gold,#e19a2c);border-radius:0 0 16px 16px;box-shadow:0 18px 40px rgba(22,20,60,.18);padding:8px;animation:mepMenuIn .16s ease}" +
      ".mep-dd.open .mep-menu{display:grid;gap:2px}" +
      ".mep-menu a{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:10px;color:var(--mep-ink);text-decoration:none;font:700 .92rem 'Tajawal',sans-serif;white-space:nowrap;border:0}" +
      ".mep-menu a .i{width:24px;text-align:center;flex:none}" +
      ".mep-menu a:hover,.mep-menu a:focus-visible{background:rgba(122,13,30,.07);color:var(--mep-wine);outline:none}" +
      ".mep-menu a.active{background:rgba(122,13,30,.09);color:var(--mep-wine)}" +
      "@keyframes mepMenuIn{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}" +
      "@media (max-width:760px){.mep-nav .mep-wrap.mep-navg{justify-content:space-between}.mep-navg .mep-nt{padding:11px 8px;font-size:.88rem;gap:4px}.mep-navg .mep-nt:has(.sh) .lg{display:none}.mep-navg .mep-nt .sh{display:inline}body.has-bbar .mep-navg>.mep-nt[data-nav=home]{display:none}.mep-menu{left:10px!important;right:10px!important;min-width:0;grid-template-columns:1fr 1fr}.mep-menu a{white-space:normal;padding:10px 8px;font-size:.88rem}}" +
      /* الشريط السفلي */
      ".mep-bbar{display:none}" +
      "@media (max-width:760px){" +
        "body.has-bbar{padding-bottom:calc(64px + env(safe-area-inset-bottom))}" +
        ".mep-bbar{display:flex;position:fixed;z-index:70;left:0;right:0;bottom:0;background:var(--mep-card);border-top:1px solid var(--mep-line);box-shadow:0 -6px 20px rgba(22,20,60,.10);padding:4px 4px calc(4px + env(safe-area-inset-bottom))}" +
        ".mep-bbar a{flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 2px 4px;text-decoration:none;color:var(--mep-muted);font:700 .7rem 'Tajawal',sans-serif;border-radius:12px;position:relative}" +
        ".mep-bbar a .i{font-size:1.25rem;line-height:1.2;filter:grayscale(.35);transition:transform .2s}" +
        ".mep-bbar a.active{color:var(--mep-wine)}" +
        ".mep-bbar a.active .i{filter:none;transform:translateY(-1px)}" +
        ".mep-bbar a.active::before{content:'';position:absolute;top:-4px;left:28%;right:28%;height:3px;border-radius:0 0 3px 3px;background:linear-gradient(90deg,#e19a2c,#ffd37a,#e19a2c)}" +
        "body.has-bbar .mep-wa{bottom:calc(76px + env(safe-area-inset-bottom))}" +
        "body.has-bbar .adv-fab{bottom:calc(124px + env(safe-area-inset-bottom))}" +
        "body.has-bbar .mep-inst,body.has-bbar .rl-toast{bottom:calc(78px + env(safe-area-inset-bottom))}" +
        "body.has-bbar .mep-theme-btn.floating{bottom:calc(78px + env(safe-area-inset-bottom))}" +
      "}";
    document.head.appendChild(st);
  }

  function html(active) {
    css();
    var out = '<a class="mep-nt' + (active === "home" ? " active" : "") + '" href="' + href(HOME.p) + '" data-nav="home">' + esc(L(HOME.t)) + "</a>";
    GROUPS.forEach(function (G) {
      var has = G.items.some(function (it) { return it.k === active; });
      out += '<div class="mep-dd" data-g="' + G.g + '"><button type="button" class="mep-nt' + (has ? " active" : "") + '" aria-haspopup="true" aria-expanded="false">' +
        '<span class="lg">' + esc(L(G.t)) + '</span>' + (G.s ? '<span class="sh">' + esc(L(G.s)) + "</span>" : "") + '<i class="cv" aria-hidden="true">▾</i></button><div class="mep-menu" role="menu">' +
        G.items.map(function (it) {
          return '<a role="menuitem" href="' + href(it.p) + '" data-nav="' + it.k + '"' + (it.k === active ? ' class="active"' : "") + '><span class="i" aria-hidden="true">' + it.i + "</span>" + esc(L(it.t)) + "</a>";
        }).join("") + "</div></div>";
    });
    return out;
  }

  var OPEN = null, hoverT = null, openedAt = 0;
  function place(dd) {
    var btn = dd.querySelector(".mep-nt"), menu = dd.querySelector(".mep-menu"), nav = dd.closest(".mep-nav");
    var r = btn.getBoundingClientRect(), nb = nav ? nav.getBoundingClientRect().bottom : r.bottom;
    menu.style.top = Math.round(nb) + "px";
    if (window.innerWidth <= 760) { menu.style.left = menu.style.right = ""; return; }
    var w = menu.offsetWidth || 240, vw = document.documentElement.clientWidth;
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
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && OPEN) { var b = OPEN.querySelector(".mep-nt"); close(); b.focus(); } });
  window.addEventListener("resize", function () { if (OPEN) place(OPEN); });

  /* يحوّل أي قائمة .mep-nav ثابتة (مثل الرئيسية والدليل الشامل) إلى القائمة المجمّعة */
  function fill(active) {
    var wrap = document.querySelector(".mep-nav .mep-wrap"); if (!wrap) return;
    wrap.classList.add("mep-navg"); wrap.innerHTML = html(active); wire(wrap);
  }
  function setActive(key) {
    var wrap = document.querySelector(".mep-nav .mep-navg"); if (!wrap) return;
    wrap.querySelectorAll("a[data-nav]").forEach(function (a) { a.classList.toggle("active", !!key && a.getAttribute("data-nav") === key); });
    var home = wrap.querySelector('.mep-nt[data-nav="home"]'); if (home) home.classList.toggle("active", key === "home");
    wrap.querySelectorAll(".mep-dd").forEach(function (dd) {
      dd.querySelector(".mep-nt").classList.toggle("active", !!dd.querySelector(".mep-menu a.active"));
    });
    bbarActive();
  }

  /* الشريط السفلي: الرئيسية، الفرص، الأكاديمية، المحفوظات، حسابي */
  var BBAR = [
    I("home", "", "🏠", "الرئيسية", "Home"),
    I("opps", "opportunities/", "🎓", "الفرص", "Opportunities"),
    I("csca", "csca/", "🧪", "الأكاديمية", "Academy"),
    I("favs", "explore/#/favs", "⭐", "المحفوظات", "Saved"),
    I("account", "opportunities/account.html", "👤", "حسابي", "Account")
  ];
  function bbarKey() {
    var p = location.pathname, r; try { r = new URL(ROOT).pathname; } catch (e) { r = "/"; }
    var rel = p.indexOf(r) === 0 ? p.slice(r.length) : p.replace(/^\//, "");
    if (rel === "" || rel === "index.html") return "home";
    if (/^explore\//.test(rel) && /^#\/favs/.test(location.hash)) return "favs";
    if (/^opportunities\/account\.html/.test(rel)) return "account";
    if (/^opportunities\//.test(rel) && !/^opportunities\/(about|founder)\.html/.test(rel)) return "opps";
    if (/^explore\//.test(rel) && /^#\/scholarships/.test(location.hash)) return "opps";
    return "";
  }
  function bbarActive() {
    var bar = document.getElementById("mepBbar"); if (!bar) return;
    var k = bbarKey();
    bar.querySelectorAll("a").forEach(function (a) { var on = a.getAttribute("data-k") === k; a.classList.toggle("active", on); if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  }
  function bbar() {
    if (document.getElementById("mepBbar") || document.body.hasAttribute("data-no-bbar")) return;
    if (!document.querySelector(".mep-topbar, .guide-nav")) return;
    css();
    var n = document.createElement("nav"); n.id = "mepBbar"; n.className = "mep-bbar";
    n.setAttribute("aria-label", lang() === "en" ? "Quick navigation" : "تنقّل سريع");
    n.innerHTML = BBAR.map(function (it) {
      return '<a href="' + href(it.p) + '" data-k="' + it.k + '"><span class="i" aria-hidden="true">' + it.i + "</span>" + esc(L(it.t)) + "</a>";
    }).join("");
    document.body.appendChild(n); document.body.classList.add("has-bbar");
    bbarActive();
    window.addEventListener("hashchange", bbarActive);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bbar); else bbar();
  /* الصفحات التي تبني محتواها بالكامل (mount) تستبدل body؛ نعيد الشريط إن اختفى */
  window.addEventListener("load", bbar);

  window.MEPNAV = { html: html, wire: wire, fill: fill, setActive: setActive, bbar: bbar, groups: GROUPS };
})();
