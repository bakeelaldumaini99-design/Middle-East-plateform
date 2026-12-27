/* الواجهة الفاخرة للصفحات الداخلية (مرجع التصميم: كحلي وذهبي) — صفحة «المنح» (opportunities/).
   البانر، البحث مع زر التصفية، رقائق الدول، و«المنح الدراسية» ببطاقات صور كبيرة: الصين أولًا ثم بقية الدول بعدد منحها.
   بطاقة كبيرة لأول منحة في كل دولة، وبقية منحها صفوف مختصرة. «كل الدول» يعرض أهم المنح الصينية فقط، واختيار دولة يعرض كل منحها.
   البيانات: opportunities/scholarships-index.js (مولَّد بعد سياسة المحتوى) ثم تحديث حيّ من قاعدة البيانات.
   الاستخدام (opp.js): MEPLUX.top({ en: false }) يعيد HTML، ثم MEPLUX.bind() بعد التركيب. الأنماط: opportunities/lux.css */
(function () {
  "use strict";
  var BASE = (function () { try { return new URL("../", document.currentScript.src).href; } catch (e) { return "/"; } })();
  var IMG = { CN: ["assets/lux/sch-cn.webp", 804, 446], TR: ["assets/lux/sch-tr.webp", 803, 423], MY: ["assets/lux/sch-my.webp", 840, 472], HU: ["assets/lux/sch-hu.webp", 900, 506] };
  var LV = [["بكالوريوس", "Bachelor"], ["ماجستير", "Master's"], ["دكتوراه", "PhD"]];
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
  function chev() { return '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (EN ? "m9 18 6-6-6-6" : "m15 18-6-6 6-6") + '"/></svg>'; }
  /* أعلام نقطية صغيرة لكل الدول (assets/flags/r/، من flag-icons) */
  function flag(c) { return /^[A-Z]{2}$/.test(c || "") ? '<img class="lx-fl" src="' + BASE + "assets/flags/r/" + c.toLowerCase() + '.webp" alt="" width="22" height="16" decoding="async">' : ""; }
  function names() { var n = {}; (window.MEP_SCH_COUNTRIES || []).forEach(function (c) { n[c.c] = c.n; }); return n; }
  function cname(c, N) { return (N[c] || [])[EN ? 1 : 0] || c; }
  function levels(r) { return LV.filter(function (l) { return (r.tags || []).indexOf(l[0]) > -1; }).map(function (l) { return esc(l[EN ? 1 : 0]); }).join(" • "); }
  function href(r) { return BASE + "explore/#/scholarships/" + encodeURIComponent(r.slug); }
  function more(n, c) {
    if (EN) return "+" + n + " more in " + c;
    return n === 1 ? "منحة أخرى في " + c : n === 2 ? "منحتان أخريان في " + c : n <= 10 ? n + " منح أخرى في " + c : n + " منحة أخرى في " + c;
  }
  function clean(rows) { return window.MEPPOLICY ? window.MEPPOLICY.clean(rows || []) : rows || []; }

  /* ---------- البناء ---------- */
  function groups(rows) {
    var by = {}, N = names();
    clean(rows).forEach(function (r) { if (r && r.country && r.slug) (by[r.country] = by[r.country] || []).push(r); });
    var cs = Object.keys(by).sort(function (a, b) { return (b === "CN") - (a === "CN") || by[b].length - by[a].length || (a < b ? -1 : 1); });
    cs.forEach(function (c) { by[c].sort(function (a, b) { return (a.position || 0) - (b.position || 0); }); });
    return { cs: cs, by: by, N: N, n: cs.reduce(function (s, c) { return s + by[c].length; }, 0) };
  }
  function grpHtml(G, c, gi) {
    var list = G.by[c], f = list[0], img = IMG[c] || ["assets/scholar/graduate.webp", 800, 500], name = cname(c, G.N);
    /* نسخة الصورة بعلامة المنصة المائية (assets/ph/) إن وُجدت، ثم صورة الدولة */
    var PH = window.MEPPH, wm = PH && (PH.sch(c) || (!IMG[c] && PH.country(c)));
    var rest = list.slice(1), shown = c === "CN" ? Math.min(CN_TOP, rest.length) : 0, n = rest.length - shown, lv = levels(f);
    return '<div class="lx-grp" data-c="' + esc(c) + '">' +
      '<article class="lx-card"><a class="lx-ln" href="' + esc(href(f)) + '">' +
        '<img class="lx-ph" src="' + (wm || BASE + img[0]) + '" width="' + img[1] + '" height="' + img[2] + '" alt=""' + (gi ? ' loading="lazy" decoding="async"' : ' fetchpriority="high"') + ">" +
        '<span class="lx-ct"><span>' + esc(name) + "</span>" + flag(c) + "</span>" +
        '<span class="lx-cap"><b class="lx-t">' + esc(lo(f.title)) + "</b>" + (lv ? '<span class="lx-lv">' + lv + "</span>" : "") +
        '<span class="lx-more">' + esc(tx(S.details)) + arrow() + "</span></span></a>" +
        '<button type="button" class="lx-bm" data-fav="scholarship:' + esc(f.slug) + '" aria-pressed="false" aria-label="' + esc(tx(S.save) + ": " + lo(f.title)) + '">' + ic("bookmark") + "</button>" +
      "</article>" +
      (rest.length ? '<div class="lx-rows' + (shown ? "" : " x") + '">' + rest.map(function (r, i) {
        var l = levels(r);
        return '<a class="lx-row' + (i < shown ? " top" : "") + '" href="' + esc(href(r)) + '"><i>' + ic("grad") + '</i><span class="tx"><b>' + esc(lo(r.title)) + "</b>" +
          (l ? "<small>" + l + "</small>" : "") + '</span><span class="lx-chev">' + chev() + "</span></a>";
      }).join("") + "</div>" : "") +
      (n > 0 ? '<a class="lx-gmore" href="' + BASE + "explore/#/scholarships?c=" + esc(c) + '" data-c="' + esc(c) + '"><span>' + esc(more(n, name)) + "</span>" + chev() + "</a>" : "") +
    "</div>";
  }
  function schInner(rows) {
    var G = groups(rows);
    if (!G.cs.length) return "";
    return '<div class="lx-chips" role="group" aria-label="' + esc(tx(S.byC)) + '">' +
        '<button type="button" class="lx-chip" data-c="" aria-pressed="true"><span>' + esc(tx(S.all)) + "</span></button>" +
        G.cs.map(function (c) { return '<button type="button" class="lx-chip" data-c="' + esc(c) + '" aria-pressed="false"><span>' + esc(cname(c, G.N)) + "</span>" + flag(c) + "</button>"; }).join("") +
      "</div>" +
      '<h2 class="lx-h" id="schT"><span>' + esc(tx(S.h)) + "</span></h2>" +
      '<div class="lx-grps">' + G.cs.map(function (c, i) { return grpHtml(G, c, i); }).join("") + "</div>" +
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
  function title(t) { return '<h2 class="lx-h"><span>' + esc(t || tx(S.types)) + "</span></h2>"; }

  /* ---------- السلوك ---------- */
  function favKey() { var u = null; try { u = JSON.parse(localStorage.getItem("meep:session") || "null"); } catch (e) {} return "mep-ex-favs" + (u && u.sub ? ":" + u.sub : ""); }
  function favs() { try { var f = JSON.parse(localStorage.getItem(favKey()) || "{}"); return f && typeof f === "object" ? f : {}; } catch (e) { return {}; } }
  function bindSch(sch) {
    var chips = [].slice.call(sch.querySelectorAll(".lx-chip")), grps = [].slice.call(sch.querySelectorAll(".lx-grp"));
    var allA = sch.querySelector(".lx-all"), allH = allA ? allA.getAttribute("href") : "";
    function setF(c, scroll) {
      sch.setAttribute("data-f", c);
      chips.forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-c") === c ? "true" : "false"); });
      grps.forEach(function (g) { g.hidden = !!c && g.getAttribute("data-c") !== c; });
      if (allA) allA.setAttribute("href", allH + (c ? "?c=" + c : ""));
      if (scroll) { var h = sch.querySelector(".lx-h"); if (h && h.scrollIntoView) h.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); }
    }
    chips.forEach(function (b) { b.addEventListener("click", function () { setF(b.getAttribute("data-c") || ""); }); });
    [].forEach.call(sch.querySelectorAll(".lx-gmore"), function (a) { a.addEventListener("click", function (e) { e.preventDefault(); setF(a.getAttribute("data-c") || "", true); }); });
    var bms = [].slice.call(sch.querySelectorAll(".lx-bm"));
    function paint() { var f = favs(); bms.forEach(function (b) { b.setAttribute("aria-pressed", f[b.getAttribute("data-fav")] ? "true" : "false"); }); }
    bms.forEach(function (b) {
      b.addEventListener("click", function () {
        var f = favs(), k = b.getAttribute("data-fav");
        if (f[k]) delete f[k]; else f[k] = 1;
        try { localStorage.setItem(favKey(), JSON.stringify(f)); } catch (e) {}
        paint();
      });
    });
    paint();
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
    if (sch && sch.classList.contains("lx-sch")) { bindSch(sch); live(sch); }
    document.body.classList.add("lx-page");
  }
  window.MEPLUX = { top: top, title: title, bind: bind };
})();
