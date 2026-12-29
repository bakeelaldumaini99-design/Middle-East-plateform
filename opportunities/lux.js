/* صفحة «المنح» (opportunities/): البانر، البحث مع زر التصفية، رقائق الدول، وبطاقات المنح الموحّدة (بطاقتان في صف الهاتف)، الصين أولًا.
   البيانات: opportunities/scholarships-index.js (مولَّد بعد سياسة المحتوى) ثم تحديث حيّ من قاعدة البيانات.
   الاستخدام (opp.js): MEPLUX.top({ en: false }) يعيد HTML، ثم MEPLUX.bind() بعد التركيب. الأنماط: opportunities/lux.css */
(function () {
  "use strict";
  var BASE = (function () { try { return new URL("../", document.currentScript.src).href; } catch (e) { return "/"; } })();
  var CN_TOP = 4, EN = false;
  var S = {
    t: ["منحتك القادمة تبدأ من هنا", "Your next scholarship starts here"],
    lead: ["منح دراسية موثقة من مصادرها الرسمية، تتصدرها المنح الصينية، مع أدلة تأخذك خطوة بخطوة حتى القبول.", "Verified scholarships from their official sources, led by China's, with step-by-step guides all the way to admission."],
    cta: ["اكتشف ما يناسبك", "Find your match"],
    q: ["ابحث عن منحة أو جامعة", "Search scholarships"], search: ["بحث", "Search"],
    filter: ["تصفية المنح حسب الدولة والمرحلة", "Filter scholarships by country and level"],
    all: ["كل الدول", "All countries"], byC: ["تصفية المنح حسب الدولة", "Filter scholarships by country"],
    h: ["المنح الدراسية", "Scholarships"], details: ["عرض التفاصيل", "View details"], save: ["احفظ المنحة", "Save scholarship"],
    allSch: ["تصفح جميع المنح الدراسية", "Browse all scholarships"], types: ["برامج وأدوات المنح", "Programs and tools"]
  };
  function tx(a) { return a[EN ? 1 : 0]; }
  function lo(o) { return o ? (EN ? o.en || o.ar : o.ar || o.en) || "" : ""; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function ic(n) { return window.MEPICON ? window.MEPICON.svg(n) : ""; }
  var ARROW = { l: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>', r: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>' };
  function arrow() { return '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ARROW[EN ? "r" : "l"] + "</svg>"; }
  /* أعلام نقطية صغيرة لكل الدول (assets/flags/r/، من flag-icons) */
  function flag(c) { return /^[A-Z]{2}$/.test(c || "") ? '<img class="lx-fl" src="' + BASE + "assets/flags/r/" + c.toLowerCase() + '.webp" alt="" width="22" height="16" decoding="async">' : ""; }
  function names() { var n = {}; (window.MEP_SCH_COUNTRIES || []).forEach(function (c) { n[c.c] = c.n; }); return n; }
  function cname(c, N) { return (N[c] || [])[EN ? 1 : 0] || c; }
  function clean(rows) { return window.MEPPOLICY ? window.MEPPOLICY.clean(rows || []) : rows || []; }

  /* ---------- البناء ---------- */
  function groups(rows) {
    var by = {}, N = names();
    clean(rows).forEach(function (r) { if (r && r.country && r.slug) (by[r.country] = by[r.country] || []).push(r); });
    var cs = Object.keys(by).sort(function (a, b) { return (b === "CN") - (a === "CN") || by[b].length - by[a].length || (a < b ? -1 : 1); });
    cs.forEach(function (c) { by[c].sort(function (a, b) { return (a.position || 0) - (b.position || 0); }); });
    return { cs: cs, by: by, N: N, n: cs.reduce(function (s, c) { return s + by[c].length; }, 0) };
  }
  /* «كل الدول»: أهم المنح الصينية ثم بقية الدول، ثمانٍ أولًا و«عرض المزيد»؛ واختيار دولة يعرض كل منحها. البطاقة الموحّدة: sch-cards.js */
  var FIRST = 8;
  function schInner(rows) {
    var G = groups(rows); if (!G.cs.length) return "";
    var list = [], rest = [];
    G.cs.forEach(function (c) { G.by[c].forEach(function (r, i) { r.cn = r.cn || G.N[c]; (c === "CN" ? (i < CN_TOP ? list : rest) : i < 2 ? list : rest).push(r); }); });
    list = list.concat(rest);
    return '<div class="lx-chips" role="group" aria-label="' + esc(tx(S.byC)) + '">' +
        '<button type="button" class="lx-chip" data-c="" aria-pressed="true"><span>' + esc(tx(S.all)) + "</span></button>" +
        G.cs.map(function (c) { return '<button type="button" class="lx-chip" data-c="' + esc(c) + '" aria-pressed="false"><span>' + esc(cname(c, G.N)) + "</span>" + flag(c) + "</button>"; }).join("") +
      "</div>" +
      '<h2 class="lx-h" id="schT">' + esc(tx(S.h)) + "</h2>" +
      '<div class="ds-grid">' + list.map(function (r, i) { return window.MEPSCH.card(r, { li: EN ? 1 : 0, base: BASE, eager: i < 2 }); }).join("") + "</div>" +
      (list.length > FIRST ? '<button type="button" class="lx-all lx-morebtn" data-more><span>' + (EN ? "Show more" : "عرض المزيد") + '</span><span class="lx-n">' + (list.length - FIRST) + "</span></button>" : "") +
      '<a class="lx-all" href="' + BASE + 'explore/#/scholarships"><span>' + esc(tx(S.allSch)) + '</span><span class="lx-n">' + G.n + "</span>" + arrow() + "</a>";
  }
  function top(o) {
    o = o || {}; EN = !!o.en;
    return '<section class="lx-hero" aria-labelledby="lxT">' +
        '<img class="lx-art" src="' + BASE + 'assets/lux/hero-pavilion.webp" width="512" height="293" alt="" fetchpriority="high">' +
        '<div class="lx-tx"><h1 id="lxT">' + esc(tx(S.t)) + '</h1><p class="lx-lead">' + esc(tx(S.lead)) + "</p>" +
        '<a class="lx-cta" href="' + esc(o.cta || "#finder") + '"><span>' + esc(tx(S.cta)) + "</span></a></div>" +
      "</section>" +
      '<div class="lx-wrap">' +
        '<form class="lx-search" role="search" action="' + BASE + 'explore/" id="lxSearch">' +
          '<label class="lx-sf"><span class="lx-sr">' + esc(tx(S.q)) + '</span><input type="search" name="q" placeholder="' + esc(tx(S.q)) + '" autocomplete="off" enterkeyhint="search">' +
          '<button type="submit" aria-label="' + esc(tx(S.search)) + '">' + ic("search") + "</button></label>" +
          '<a class="lx-filter" href="' + BASE + 'explore/#/scholarships" aria-label="' + esc(tx(S.filter)) + '" title="' + esc(tx(S.filter)) + '">' + ic("sliders") + "</a>" +
        "</form>" +
        '<section class="lx-sch" id="sch" data-f="" aria-labelledby="schT">' + schInner(window.MEP_SCHOLARSHIPS) + "</section>" +
      "</div>";
  }
  function title(t) { return '<h2 class="lx-h">' + esc(t || tx(S.types)) + "</h2>"; }

  /* ---------- السلوك ---------- */
  function bindSch(sch) {
    var chips = [].slice.call(sch.querySelectorAll(".lx-chip")), cards = [].slice.call(sch.querySelectorAll(".ds-sc"));
    var allA = sch.querySelector("a.lx-all"), allH = allA ? allA.getAttribute("href") : "", more = sch.querySelector("[data-more]"), open = false;
    function setF(c) {
      sch.setAttribute("data-f", c);
      chips.forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-c") === c ? "true" : "false"); });
      cards.forEach(function (g, i) { g.hidden = c ? g.getAttribute("data-c") !== c : !open && i >= FIRST; });
      if (more) more.hidden = !!c || open;
      if (allA) allA.setAttribute("href", allH + (c ? "?c=" + c : ""));
    }
    chips.forEach(function (b) { b.addEventListener("click", function () { setF(b.getAttribute("data-c") || ""); }); });
    if (more) more.addEventListener("click", function () { open = true; setF(""); });
    setF(""); window.MEPSCH.bind(sch);
  }
  function search(q) {
    if (window.MEEP_SEARCH) { window.MEEP_SEARCH.open(q); return; }
    location.href = BASE + "explore/" + (q ? "?q=" + encodeURIComponent(q) : "");
  }
  /* تحديث حيّ: إن اختلفت منح قاعدة البيانات عن الملف المولَّد تُعاد رسم البطاقات بصمت */
  function live(sch) {
    var C = window.MEEF_CONFIG || {};
    if (!C.supabaseUrl || !C.supabaseAnonKey || !window.fetch) return;
    var ctl = ("AbortController" in window) ? new AbortController() : null, to = ctl ? setTimeout(function () { ctl.abort(); }, 10000) : null;
    fetch(C.supabaseUrl + "/rest/v1/catalog_items?select=slug,country,url,tags,title,position&kind=eq.scholarship&published=eq.true&order=position.asc",
      { headers: { apikey: C.supabaseAnonKey }, signal: ctl ? ctl.signal : undefined })
      .then(function (r) { if (!r.ok) throw new Error("http"); return r.json(); })
      .then(function (rows) {
        if (to) clearTimeout(to);
        rows = clean(rows);
        if (!rows.length) return;
        var sig = function (a) { var G = groups(a); return G.cs.map(function (c) { return c + ":" + G.by[c].map(function (x) { return x.slug + JSON.stringify(x.title) + (x.tags || []).join(); }).join(","); }).join("|"); };
        if (sig(rows) === sig(window.MEP_SCHOLARSHIPS)) return;
        var f = sch.getAttribute("data-f") || "";
        sch.innerHTML = schInner(rows); sch.setAttribute("data-f", "");
        bindSch(sch);
        if (f) { var b = sch.querySelector('.lx-chip[data-c="' + f + '"]'); if (b) b.click(); }
      })
      .catch(function () { if (to) clearTimeout(to); });
  }
  function bind() {
    var f = document.getElementById("lxSearch");
    if (f) f.addEventListener("submit", function (e) { e.preventDefault(); search((f.q.value || "").trim()); });
    var sch = document.getElementById("sch");
    if (sch && window.MEPSCH && sch.classList.contains("lx-sch")) { bindSch(sch); live(sch); }
    document.body.classList.add("lx-page");
  }
  window.MEPLUX = { top: top, title: title, bind: bind };
})();
