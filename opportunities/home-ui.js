/* الرئيسية بثلاث لغات (/ و/en/ و/zh/): شريط البحث، البحث الذكي، وتبويبات البطاقات.
   البطاقات نفسها يولّدها tools/seo/home-cards.js. */
(function () {
  "use strict";
  var ROOT = "/";
  try { ROOT = new URL("../", document.currentScript.src).href; } catch (e) {}
  var loading = null;
  function search(q) {
    if (window.MEEP_SEARCH) { window.MEEP_SEARCH.open(q); return; }
    /* في /en/ و/zh/ لا يحمّل theme.js بوابة البحث، فنحمّلها عند أول بحث */
    if (!loading) loading = new Promise(function (res) {
      var s = document.createElement("script"); s.src = ROOT + "search/search.js?v=20261227b"; s.onload = s.onerror = res; document.head.appendChild(s);
    });
    loading.then(function () { if (window.MEEP_SEARCH) window.MEEP_SEARCH.open(q); else location.href = ROOT + "explore/"; });
  }
  var f = document.getElementById("hxSearch");
  if (f) f.addEventListener("submit", function (e) { e.preventDefault(); search((f.q.value || "").trim()); });

  /* «بحث ذكي» وبطاقة «المستشار الذكي»: تفتح نافذة المستشار إن وُجدت */
  Array.prototype.forEach.call(document.querySelectorAll("[data-adv]"), function (b) {
    b.addEventListener("click", function (e) {
      e.preventDefault();
      var fab = document.querySelector(".adv-fab");
      if (fab) fab.click(); else search(f && f.q.value ? f.q.value.trim() : "");
    });
  });

  /* «المنح الدراسية»: رقائق الدول تصفّي البطاقات («كل الدول» = أهم المنح الصينية ثم بطاقة لكل دولة) */
  var sch = document.getElementById("sch");
  if (sch && sch.classList.contains("lx-sch")) {
    var chips = Array.prototype.slice.call(sch.querySelectorAll(".lx-chip")), grps = Array.prototype.slice.call(sch.querySelectorAll(".lx-grp"));
    var allA = sch.querySelector(".lx-all"), allH = allA ? allA.getAttribute("href") : "";
    var setF = function (c, scroll) {
      sch.setAttribute("data-f", c);
      chips.forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-c") === c ? "true" : "false"); });
      grps.forEach(function (g) { g.hidden = !!c && g.getAttribute("data-c") !== c; });
      if (allA) allA.setAttribute("href", allH + (c ? "?c=" + c : ""));
      var on = sch.querySelector('.lx-chip[aria-pressed="true"]');
      if (on && on.scrollIntoView) try { on.scrollIntoView({ block: "nearest", inline: "nearest" }); } catch (e) {}
      if (scroll) { var h = sch.querySelector(".lx-h"); if (h && h.scrollIntoView) h.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); }
    };
    chips.forEach(function (b) { b.addEventListener("click", function () { setF(b.getAttribute("data-c") || ""); }); });
    Array.prototype.forEach.call(sch.querySelectorAll(".lx-gmore"), function (a) {
      a.addEventListener("click", function (e) { e.preventDefault(); setF(a.getAttribute("data-c") || "", true); });
    });
    /* زر الحفظ: نفس «المفضلة» في الدليل (explore) — محفوظة على الجهاز */
    var favKey = function () { var u = null; try { u = JSON.parse(localStorage.getItem("meep:session") || "null"); } catch (e) {} return "mep-ex-favs" + (u && u.sub ? ":" + u.sub : ""); };
    var favs = function () { try { var f = JSON.parse(localStorage.getItem(favKey()) || "{}"); return f && typeof f === "object" ? f : {}; } catch (e) { return {}; } };
    var bms = Array.prototype.slice.call(sch.querySelectorAll(".lx-bm"));
    var paintBm = function () { var f = favs(); bms.forEach(function (b) { b.setAttribute("aria-pressed", f[b.getAttribute("data-fav")] ? "true" : "false"); }); };
    bms.forEach(function (b) {
      b.addEventListener("click", function () {
        var f = favs(), k = b.getAttribute("data-fav");
        if (f[k]) delete f[k]; else f[k] = 1;
        try { localStorage.setItem(favKey(), JSON.stringify(f)); } catch (e) {}
        paintBm();
      });
    });
    paintBm();
    addEventListener("storage", function (e) { if (!e.key || e.key.indexOf("mep-ex-favs") === 0) paintBm(); });
  }

  /* التبويبات (أسهم لوحة المفاتيح تتبع اتجاه الصفحة) */
  Array.prototype.forEach.call(document.querySelectorAll(".hx-tabs"), function (tl) {
    var tabs = Array.prototype.slice.call(tl.querySelectorAll('[role="tab"]'));
    var rtl = getComputedStyle(tl).direction === "rtl";
    function pick(t, focus) {
      tabs.forEach(function (x) {
        var on = x === t;
        x.setAttribute("aria-selected", on ? "true" : "false"); x.tabIndex = on ? 0 : -1;
        var p = document.getElementById(x.getAttribute("aria-controls")); if (p) p.hidden = !on;
      });
      if (focus) t.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { pick(t); });
      t.addEventListener("keydown", function (e) {
        var d = e.key === "ArrowLeft" ? (rtl ? 1 : -1) : e.key === "ArrowRight" ? (rtl ? -1 : 1) : 0;
        if (d) { e.preventDefault(); pick(tabs[(i + d + tabs.length) % tabs.length], true); }
      });
    });
  });
})();
