/* لمسات الهوية والحركة — منصة الشرق الأوسط التعليمية */
(function () {
  if (window.__mepTouches) return; window.__mepTouches = true;
  var root = document.documentElement;
  var RM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } }
  var SVGNS = "http://www.w3.org/2000/svg";

  /* ---------- 3. السماء حسب وقت الزائر ---------- */
  function phase(d) {
    var h = (d || new Date()).getHours() + (d || new Date()).getMinutes() / 60;
    if (h >= 5 && h < 8) return "dawn";
    if (h >= 8 && h < 16.5) return "day";
    if (h >= 16.5 && h < 19) return "dusk";
    return "night";
  }
  function winter() { var m = new Date().getMonth(); return m === 11 || m <= 1 || /[?&]snow=1/.test(location.search); }

  /* مبانٍ من ثلاث طبقات بنوافذ مضاءة */
  function rnd(seed) { return function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }; }
  function layer(cls, seed, base, minH, maxH, wins, dome) {
    var r = rnd(seed), x = 0, d = "M0 400", w = "";
    while (x < 1200) {
      var bw = 34 + r() * 60, bh = minH + r() * (maxH - minH), top = 400 - bh;
      if (dome && r() < .22) { // قبة ومئذنة
        d += " L" + x + " " + (top + 30) + " Q" + (x + bw / 2) + " " + (top - 26) + " " + (x + bw) + " " + (top + 30);
        if (r() < .6) { var mx = x + bw + 4; d += " L" + (x + bw) + " " + (top + 30) + " L" + mx + " " + (top + 30) + " L" + mx + " " + (top - 40) + " L" + (mx + 4) + " " + (top - 56) + " L" + (mx + 8) + " " + (top - 40) + " L" + (mx + 8) + " " + (top + 30); bw += 8; }
      } else if (r() < .25) { // سقف مائل
        d += " L" + x + " " + (top + 14) + " L" + (x + bw / 2) + " " + top + " L" + (x + bw) + " " + (top + 14);
      } else d += " L" + x + " " + top + " L" + (x + bw) + " " + top;
      d += " L" + (x + bw) + " " + (400 - minH * .4);
      if (wins) for (var wy = top + 22; wy < 392; wy += 16) for (var wx = x + 7; wx < x + bw - 8; wx += 12) if (r() < .32) w += '<rect class="win" x="' + wx.toFixed(1) + '" y="' + wy + '" width="5" height="7" rx="1"/>';
      x += bw;
    }
    d += " L1200 400 Z";
    return '<g class="ly ' + cls + '" data-depth="' + base + '"><path class="' + cls + '" d="' + d + '"/>' + w + "</g>";
  }
  function skyline() {
    return '<svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' +
      layer("far", 7, .08, 120, 230, false, true) + layer("mid", 21, .16, 70, 170, true, true) + layer("near", 43, .28, 30, 110, true, false) + "</svg>";
  }

  function hero() {
    var h = $(".home-hero"); if (!h || h.classList.contains("mep-sky") || h.classList.contains("meep-hero")) return;
    var ph = phase(); h.classList.add("mep-sky", "t-" + ph);
    var bg = document.createElement("div"); bg.className = "mep-skyline";
    var stars = ""; var r = rnd(5);
    for (var i = 0; i < 40; i++) stars += '<i style="left:' + (r() * 100).toFixed(1) + "%;top:" + (r() * 100).toFixed(1) + "%;animation-delay:" + (r() * 3).toFixed(1) + 's"></i>';
    bg.innerHTML = '<div class="mep-stars">' + stars + '</div><div class="sun" data-depth=".05"></div>' + skyline();
    h.insertBefore(bg, h.firstChild);
    setInterval(function () { var p = phase(); if (!h.classList.contains("t-" + p)) { h.classList.remove("t-dawn", "t-day", "t-dusk", "t-night"); h.classList.add("t-" + p); } }, 6e5);

    // 2. العلامة الخطية
    var wrap = $(".mep-wrap", h);
    if (wrap && !$(".mep-wordmark", h)) {
      var wm = document.createElement("div"); wm.className = "mep-wordmark"; wm.setAttribute("aria-hidden", "true");
      wm.innerHTML = '<svg class="wm-arc" viewBox="0 0 300 46" preserveAspectRatio="none"><defs><linearGradient id="wmG" x1="0" x2="1"><stop offset="0" stop-color="#e19a2c" stop-opacity="0"/><stop offset=".25" stop-color="#f2b24a"/><stop offset=".5" stop-color="#ffe7a8"/><stop offset=".75" stop-color="#f2b24a"/><stop offset="1" stop-color="#e19a2c" stop-opacity="0"/></linearGradient></defs><path d="M4 44 Q150 -16 296 44" fill="none" stroke="url(#wmG)" stroke-width="2.6" stroke-linecap="round"/></svg><span class="wm-en" lang="en">MEE</span><span class="wm-ar">الشرق الأوسط</span><span class="wm-sub">منصة تعليمية</span>';
      wrap.insertBefore(wm, wrap.firstChild);
    }

    // 1. النافذة تنفتح على المدينة (مرة في الجلسة)
    if (!RM && !ss("mep-opened")) { h.classList.add("mep-open"); ss("mep-opened", "1"); h.addEventListener("animationend", function e(ev) { if (ev.target === h) { h.classList.remove("mep-open"); h.removeEventListener("animationend", e); } }); }

    // 4. الأفق المتحرك مع التمرير
    if (!RM) {
      var layers = $$("[data-depth]", bg), tick = false;
      var onScroll = function () {
        if (tick) return; tick = true;
        requestAnimationFrame(function () {
          tick = false; var y = window.scrollY; if (y > h.offsetHeight + 200) return;
          layers.forEach(function (l) { l.style.transform = "translateY(" + (y * +l.getAttribute("data-depth")).toFixed(1) + "px)"; });
        });
      };
      window.addEventListener("scroll", onScroll, { passive: true });
    }

    // 18. ليلة ثلج هاربين — موسمية وداخل الصورة فقط
    if (winter() && !RM) snow(h);

    // 17. صوت المطر — اختياري ويبدأ باللمس فقط
    soundBtn(h);
  }

  function snow(h) {
    var c = document.createElement("canvas"); c.className = "mep-snow"; h.insertBefore(c, h.children[1]);
    var tag = document.createElement("span"); tag.className = "mep-snow-tag"; tag.textContent = "❄ ليلة ثلج · هاربين"; h.appendChild(tag);
    var ctx = c.getContext("2d"), flakes = [], W, H, dpr = Math.min(window.devicePixelRatio || 1, 2), vis = true;
    function size() { W = h.offsetWidth; H = h.offsetHeight; c.width = W * dpr; c.height = H * dpr; c.style.width = W + "px"; c.style.height = H + "px"; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size(); window.addEventListener("resize", size);
    var n = Math.round(Math.min(110, W / 9));
    for (var i = 0; i < n; i++) flakes.push({ x: Math.random() * W, y: Math.random() * H, r: .8 + Math.random() * 2.4, s: .3 + Math.random() * .9, d: Math.random() * 6 });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { vis = e[0].isIntersecting; if (vis) requestAnimationFrame(draw); }).observe(h);
    var t = 0;
    function draw() {
      if (!vis || document.hidden) return;
      t += .01; ctx.clearRect(0, 0, W, H); ctx.fillStyle = "rgba(255,255,255,.88)"; ctx.beginPath();
      flakes.forEach(function (f) {
        f.y += f.s; f.x += Math.sin(t + f.d) * .4;
        if (f.y > H + 4) { f.y = -4; f.x = Math.random() * W; }
        ctx.moveTo(f.x, f.y); ctx.arc(f.x, f.y, f.r, 0, 6.283);
      });
      ctx.fill(); requestAnimationFrame(draw);
    }
    document.addEventListener("visibilitychange", function () { if (!document.hidden) requestAnimationFrame(draw); });
    requestAnimationFrame(draw);
  }

  function soundBtn(h) {
    var b = document.createElement("button"); b.type = "button"; b.className = "mep-sound"; b.textContent = "🔈";
    b.title = "صوت مطر خفيف"; b.setAttribute("aria-label", "تشغيل صوت مطر خفيف"); b.setAttribute("aria-pressed", "false");
    h.appendChild(b);
    var ac = null, gain = null;
    function start() {
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
      if (!ac) {
        ac = new AC(); gain = ac.createGain(); gain.gain.value = 0; gain.connect(ac.destination);
        var len = ac.sampleRate * 2, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0), last = 0;
        for (var i = 0; i < len; i++) { var w = Math.random() * 2 - 1; last = (last + .02 * w) / 1.02; d[i] = last * 3.2 + w * .08; }
        var src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
        var lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1400;
        var hp = ac.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 180;
        src.connect(hp); hp.connect(lp); lp.connect(gain); src.start();
        // قطرات متفرقة على النافذة
        (function drop() {
          if (!ac) return;
          if (b.classList.contains("on")) {
            var o = ac.createOscillator(), g = ac.createGain(), t0 = ac.currentTime;
            o.type = "sine"; o.frequency.setValueAtTime(1800 + Math.random() * 1600, t0); o.frequency.exponentialRampToValueAtTime(400, t0 + .06);
            g.gain.setValueAtTime(.025 + Math.random() * .03, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + .08);
            o.connect(g); g.connect(gain); o.start(t0); o.stop(t0 + .1);
          }
          setTimeout(drop, 120 + Math.random() * 520);
        })();
      }
      ac.resume(); gain.gain.cancelScheduledValues(ac.currentTime); gain.gain.linearRampToValueAtTime(.55, ac.currentTime + 1.2);
      return true;
    }
    b.addEventListener("click", function () {
      var on = !b.classList.contains("on");
      if (on && !start()) return;
      if (!on && ac) { gain.gain.cancelScheduledValues(ac.currentTime); gain.gain.linearRampToValueAtTime(0, ac.currentTime + .6); }
      b.classList.toggle("on", on); b.textContent = on ? "🌧️" : "🔈"; b.setAttribute("aria-pressed", String(on));
    });
    document.addEventListener("visibilitychange", function () { if (document.hidden && ac && b.classList.contains("on")) b.click(); });
  }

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
        '<text font-family="Cairo,Tajawal,sans-serif" font-weight="800" font-size="15" fill="currentColor" stroke="none"><textPath href="#mepArc" startOffset="0">منصة الشرق الأوسط التعليمية ✦ من اليمن إلى العالم ✦</textPath></text>' +
        '<text x="100" y="96" text-anchor="middle" font-family="Aref Ruqaa,Cairo,serif" font-weight="700" font-size="24" fill="currentColor" stroke="none">الشرق الأوسط</text>' +
        '<text x="100" y="124" text-anchor="middle" font-family="Cairo,sans-serif" font-weight="800" font-size="15" fill="currentColor" stroke="none">' + y + "</text></g></svg>";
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

  /* ---------- 14. عمق ثلاثي الأبعاد موحّد للبطاقات ----------
     تفويض واحد على المستند يغطي كل البطاقات (حتى المرسومة لاحقًا): ميلان خفيف يتبع المؤشر + لمعة وظل متحرك،
     وعلى اللمس ضغطة قصيرة بدل الميلان. يتوقف كليًا مع «تقليل الحركة». */
  var DEPTH = ".mep-card, .ex-card, .hi-card, .hc-it, .rl-card, .mep-cat, .mep-feat, .mep-stat, .mh-stat, .mep-about-card, .mh-feat";
  function depth() {
    if (RM) return;
    var cur = null, raf = 0, ev = null;
    function glare(el) {
      if (el._gl) return el._gl;
      if (getComputedStyle(el).position === "static") el.style.position = "relative";
      var g = document.createElement("i"); g.className = "mep-glare"; g.setAttribute("aria-hidden", "true"); el.appendChild(g); el._gl = g; return g;
    }
    function reset(el) { if (!el) return; el.classList.remove("mep-tilt"); el.style.removeProperty("--rx"); el.style.removeProperty("--ry"); }
    function paint() {
      raf = 0; if (!cur || !ev) return;
      var r = cur.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
      var max = r.width > 520 ? 1.6 : r.width > 300 ? 3.5 : 6;
      cur.style.setProperty("--rx", ((0.5 - y) * max * 2).toFixed(2) + "deg");
      cur.style.setProperty("--ry", ((x - 0.5) * max * 2).toFixed(2) + "deg");
      cur.style.setProperty("--mx", (x * 100).toFixed(1) + "%"); cur.style.setProperty("--my", (y * 100).toFixed(1) + "%");
    }
    document.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      var el = e.target.closest ? e.target.closest(DEPTH) : null;
      if (el && el.closest(".mep-menu, .mep-drw, .sr-ov")) el = null;
      if (el !== cur) { reset(cur); cur = el; if (cur) { glare(cur); cur.classList.add("mep-tilt"); } }
      ev = e; if (cur && !raf) raf = requestAnimationFrame(paint);
    }, { passive: true });
    document.addEventListener("pointerleave", function () { reset(cur); cur = null; }, true);
    document.addEventListener("scroll", function () { if (cur) { reset(cur); cur = null; } }, { passive: true });
    /* اللمس: ضغطة عمق قصيرة */
    document.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse") return;
      var el = e.target.closest ? e.target.closest(DEPTH) : null; if (!el) return;
      el.classList.add("mep-press");
      var up = function () { el.classList.remove("mep-press"); document.removeEventListener("pointerup", up); document.removeEventListener("pointercancel", up); };
      document.addEventListener("pointerup", up); document.addEventListener("pointercancel", up);
    }, { passive: true });
  }

  function init() { hero(); shine(); navLine(); progress(); ribbons(); morph(); stamp(); signature(); depth(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
