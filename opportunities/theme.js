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
    var v = "?v=20261211h";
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
