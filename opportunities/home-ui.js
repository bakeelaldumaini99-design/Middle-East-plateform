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
