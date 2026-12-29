/* الرئيسية بثلاث لغات (/ و/en/ و/zh/): شريط الإعلانات، المفضلة، وتبويبات البطاقات (البحث: search/search.js، البحث الذكي: theme.js).
   البطاقات نفسها يولّدها tools/seo/home-cards.js. */
(function () {
  "use strict";
  /* الإعلانات: شريط واحد بالتناوب عند وجود أكثر من إعلان نشط؛ المغلق يُحفظ محليًا برقمه ولا يظهر ثانية */
  (function () {
    var box = document.getElementById("hxAnn"); if (!box) return;
    var KEY = "mep-ann-closed", rows = [].slice.call(box.querySelectorAll(".hx-an")), cur = 0;
    function closed() { try { var v = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
    function left() { var c = closed(); return rows.filter(function (r) { return c.indexOf(r.getAttribute("data-id")) < 0; }); }
    function show() { var l = left(); box.classList.toggle("none", !l.length); rows.forEach(function (r) { r.hidden = r !== l[cur % (l.length || 1)]; }); }
    show();
    if (left().length > 1) setInterval(function () { if (!document.hidden && !box.querySelector("dialog[open]")) { cur++; show(); } }, 7000);
    box.addEventListener("click", function (e) {
      var d = e.target.closest("[data-d]"), x = e.target.closest(".hx-an-x"), c = e.target.closest("[data-close]"), dl = e.target.closest("dialog");
      if (d) { var g = document.getElementById("dlg-" + d.getAttribute("data-d")); if (g.showModal) g.showModal(); else g.setAttribute("open", ""); }
      else if (x) { var l = closed(); l.push(x.parentNode.getAttribute("data-id")); try { localStorage.setItem(KEY, JSON.stringify(l)); } catch (er) {} show(); }
      else if (dl && (c || e.target === dl)) { if (dl.close) dl.close(); else dl.removeAttribute("open"); }
    });
  })();
  if (window.MEPSCH) window.MEPSCH.bind(document);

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
