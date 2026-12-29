/* لمسات الهوية والحركة — منصة الشرق الأوسط التعليمية */
(function () {
  if (window.__mepTouches) return; window.__mepTouches = true;
  var root = document.documentElement;
  var RM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } }
  var SVGNS = "http://www.w3.org/2000/svg";

  /* ---------- 5. وميض ذهبي على الزر الرئيسي ---------- */
  function shine() {
    $$(".home-hero .actions .mep-btn:not(.ghost), .mep-hero-card .mep-btn:not(.ghost), .exx-cta .mep-btn, [data-shine]").forEach(function (b) {
      b.classList.add("mep-shine");
      var fire = function () { if (RM || b.classList.contains("go")) return; b.classList.add("go"); setTimeout(function () { b.classList.remove("go"); }, 800); };
      b.addEventListener("mouseenter", fire); b.addEventListener("touchstart", fire, { passive: true }); b.addEventListener("focus", fire);
    });
  }

  /* ---------- 9. الخط الذهبي تحت القائمة ---------- */
  function navLine() {
    var nav = $(".mep-nav .mep-wrap"); if (!nav) return;
    var line = document.createElement("span"); line.className = "mep-nav-line"; nav.appendChild(line);
    var tops = $$(".mep-nt", nav); if (!tops.length) tops = $$("a", nav);
    var act = tops.filter(function (a) { return a.classList.contains("active"); })[0] || null;
    function pos(a) { return { l: a.offsetLeft, w: a.offsetWidth }; }
    function put(p, instant) { if (instant) line.style.transition = "none"; line.style.left = p.l + "px"; line.style.width = p.w + "px"; line.style.opacity = p.w ? 1 : 0; if (instant) { line.offsetWidth; line.style.transition = ""; } }
    var prev = null; try { prev = JSON.parse(ss("mep-navline") || "null"); } catch (e) {}
    if (act) {
      if (prev && !RM) { put(prev, true); requestAnimationFrame(function () { requestAnimationFrame(function () { put(pos(act)); }); }); } else put(pos(act), true);
    } else put({ l: 0, w: 0 }, true);
    tops.forEach(function (a) {
      a.addEventListener("mouseenter", function () { put(pos(a)); });
      a.addEventListener("click", function () { ss("mep-navline", JSON.stringify(pos(a))); });
    });
    nav.addEventListener("mouseleave", function () { put(act ? pos(act) : { l: 0, w: 0 }); });
    window.addEventListener("resize", function () { if (act) put(pos(act), true); });
    nav.addEventListener("scroll", function () { if (act) put(pos(act), true); }, { passive: true });
  }

  /* ---------- 12. شريط التمرير بنقطة ضوء ---------- */
  function progress() {
    var host = $(".mep-nav") || $(".mep-topbar"); if (!host) return;
    if (getComputedStyle(host).position === "static") host.style.position = "relative";
    var p = document.createElement("div"); p.className = "mep-progress"; p.innerHTML = '<span class="fill"></span><span class="dot"></span>'; host.appendChild(p);
    var fill = p.firstChild, dot = p.lastChild, tick = false;
    function upd() {
      tick = false;
      var max = document.documentElement.scrollHeight - innerHeight, f = max > 40 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
      fill.style.width = (f * 100) + "%"; dot.style.insetInlineStart = (f * 100) + "%"; p.style.opacity = f > 0.002 ? 1 : 0;
    }
    window.addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
    window.addEventListener("resize", upd); upd();
  }

  /* ---------- 11. المفضلة تتحول إلى شريط كتاب ---------- */
  function ribbonFor(card, on, still) {
    if (!card) return;
    if (getComputedStyle(card).position === "static") card.style.position = "relative";
    var r = $(":scope > .mep-ribbon", card);
    if (on && !r) { r = document.createElement("span"); r.className = "mep-ribbon"; r.setAttribute("aria-hidden", "true"); if (still) r.style.animation = "none"; card.appendChild(r); }
    else if (!on && r) { r.classList.add("out"); setTimeout(function () { r.remove(); }, 360); }
  }
  function ribbons() {
    document.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest(".mep-fav"); if (!b) return;
      setTimeout(function () { ribbonFor(b.closest(".mep-card, article"), b.classList.contains("on")); }, 0);
    });
    var scan = function () { $$(".mep-fav.on").forEach(function (b) { var c = b.closest(".mep-card, article"); if (c && !$(":scope > .mep-ribbon", c)) ribbonFor(c, true, true); }); };
    scan();
    if ("MutationObserver" in window) { var to; new MutationObserver(function () { clearTimeout(to); to = setTimeout(scan, 120); }).observe(document.body, { childList: true, subtree: true }); }
  }

  /* ---------- 6. البطاقة تتمدد إلى رأس الصفحة التالية ---------- */
  function morph() {
    if (!("onpageswap" in window) && !document.startViewTransition) return;
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a[href]"); if (!a || a.target === "_blank" || e.metaKey || e.ctrlKey) return;
      var card = a.closest(".mep-cat, .mep-card"); if (!card) return;
      $$(".mep-banner, .mep-hero-card").forEach(function (x) { x.style.viewTransitionName = "none"; });
      card.style.viewTransitionName = "mep-hero";
      setTimeout(function () { card.style.viewTransitionName = ""; $$(".mep-banner, .mep-hero-card").forEach(function (x) { x.style.viewTransitionName = ""; }); }, 1500);
    }, true);
  }

  /* ---------- 19. ختم مخبّأ عند الضغط ثلاث مرات على الشعار ---------- */
  function stamp() {
    var logo = $(".mep-logo, .exx-brand img, .mep-brand img"); if (!logo) return;
    logo.addEventListener("click", function (e) {
      if (e.detail !== 3) return; e.preventDefault();
      var old = $(".mep-stamp"); if (old) old.remove();
      var s = document.createElement("div"); s.className = "mep-stamp"; s.setAttribute("aria-hidden", "true");
      var y = new Date().getFullYear();
      s.innerHTML = '<svg viewBox="0 0 200 200"><defs><path id="mepArc" d="M100 100 m-72 0 a72 72 0 1 1 144 0 a72 72 0 1 1 -144 0"/><filter id="mepInk"><feTurbulence baseFrequency=".9" numOctaves="2" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="3"/></filter></defs>' +
        '<g fill="none" stroke="currentColor" filter="url(#mepInk)"><circle cx="100" cy="100" r="92" stroke-width="5"/><circle cx="100" cy="100" r="60" stroke-width="2"/>' +
        '<text style="font-family:var(--ds-font)" font-weight="800" font-size="15" fill="currentColor" stroke="none"><textPath href="#mepArc" startOffset="0">منصة الشرق الأوسط التعليمية ✦ من اليمن إلى العالم ✦</textPath></text>' +
        '<text x="100" y="96" text-anchor="middle" style="font-family:var(--ds-font)" font-weight="700" font-size="24" fill="currentColor" stroke="none">الشرق الأوسط</text>' +
        '<text x="100" y="124" text-anchor="middle" style="font-family:var(--ds-font)" font-weight="800" font-size="15" fill="currentColor" stroke="none">' + y + "</text></g></svg>";
      document.body.appendChild(s);
      if (navigator.vibrate) try { navigator.vibrate(30); } catch (er) {}
      setTimeout(function () { s.remove(); }, RM ? 1500 : 2000);
    });
  }

  /* ---------- 20. توقيع الشعار بخط واحد ---------- */
  var SIGN = "M10 96 C 40 96, 52 96, 62 96 L 62 60 Q 62 40 80 34 L 80 22 L 84 14 L 88 22 L 88 34 Q 106 40 106 60 L 106 96 L 120 96 L 120 70 Q 140 30 160 70 L 160 96 L 172 96 L 172 52 L 176 40 L 180 52 L 180 96 C 200 96, 214 82, 226 82 C 238 82, 240 96, 252 96 C 266 96, 270 70, 284 70 C 296 70, 298 96, 310 96 L 350 96";
  function signature() {
    var f = $(".mep-footer .mep-wrap, .exx-foot"); if (!f || $(".mep-sign", f)) return;
    var d = document.createElement("div"); d.className = "mep-sign";
    d.innerHTML = '<svg viewBox="0 0 360 110" aria-hidden="true"><path d="' + SIGN + '"/></svg><b>من اليمن إلى العالم</b>';
    var copy = $(".copy", f); if (copy) f.insertBefore(d, copy); else f.appendChild(d);
    var p = $("path", d); try { d.style.setProperty("--len", Math.ceil(p.getTotalLength())); } catch (e) {}
    if (RM || !("IntersectionObserver" in window)) { d.classList.add("draw"); return; }
    var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { d.classList.add("draw"); io.disconnect(); } }, { threshold: .4 });
    io.observe(d);
  }

  function init() { shine(); navLine(); progress(); ribbons(); morph(); stamp(); signature(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
