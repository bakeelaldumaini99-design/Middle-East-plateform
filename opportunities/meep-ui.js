/* MEEP UI — مكونات Magic UI منقولة إلى JavaScript بلا React (لا مكتبات، لا خطوة بناء).
   المصدر: https://github.com/magicuidesign/magicui (MIT License, Copyright (c) Magic UI).
   - Magic Card    → ضوء يتبع المؤشر على البطاقات (أجهزة الماوس فقط).
   - Border Beam   → شعاع ذهبي يدور على حافة «منحة الأسبوع».
   - Number Ticker → عدّاد بنابض (stiffness 100, damping 60) عند ظهور الرقم.
   - Animated Circular Progress Bar → MEEPUI.ring(pct) لنسب التقدّم الحقيقية.
   كلها اختيارية (opt-in) عبر data-mui="spot|beam|ticker" ولا تؤثر على أي عنصر لا يحملها.
   كل الحركة تتوقف مع prefers-reduced-motion. الأنماط في meep.css (قسم MEEP UI). */
(function () {
  "use strict";
  var RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var FINE = matchMedia("(hover: hover) and (pointer: fine)").matches;
  var SPOT = '[data-mui~="spot"]';

  /* ---------- Magic Card (gradient mode) ---------- */
  var cur = null;
  function off() { if (cur) { cur.classList.remove("mui-on"); cur = null; } }
  function spotMove(e) {
    var el = e.target.closest && e.target.closest(SPOT);
    if (el !== cur) { off(); if (!el) return; cur = el; }
    if (!el.__mui) { el.__mui = 1; el.classList.add("mui-spot"); var l = document.createElement("span"); l.className = "mui-spot-l"; l.setAttribute("aria-hidden", "true"); el.appendChild(l); }
    var r = el.getBoundingClientRect();
    el.style.setProperty("--mx", (e.clientX - r.left) + "px");
    el.style.setProperty("--my", (e.clientY - r.top) + "px");
    el.classList.add("mui-on");
  }

  /* ---------- Border Beam ---------- */
  function beam(root) {
    if (RM) return;
    (root || document).querySelectorAll('[data-mui~="beam"]').forEach(function (el) {
      if (el.querySelector(":scope > .mui-beam")) return;
      var b = document.createElement("span"); b.className = "mui-beam"; b.setAttribute("aria-hidden", "true");
      b.innerHTML = "<i></i>"; el.appendChild(b);
    });
  }

  /* ---------- Number Ticker ---------- */
  var fmt = new Intl.NumberFormat("en-US");
  function tick(el) {
    var to = +el.getAttribute("data-n"); if (!isFinite(to)) return;
    var x = 0, v = 0, k = 100, c = 60, last = performance.now();
    (function f(t) {
      var dt = Math.min(0.032, (t - last) / 1000); last = t;
      for (var i = 0; i < 4; i++) { var a = -k * (x - to) - c * v; v += a * dt / 4; x += v * dt / 4; }
      var done = Math.abs(to - x) < 0.5 && Math.abs(v) < 0.5;
      el.textContent = fmt.format(done ? to : Math.round(x));
      if (!done) requestAnimationFrame(f);
    })(last);
  }
  function tickers(root) {
    if (RM || !("IntersectionObserver" in window)) return;
    var els = (root || document).querySelectorAll('[data-mui~="ticker"][data-n]');
    if (!els.length) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); tick(e.target); } });
    }, { threshold: 0.4 });
    els.forEach(function (el) { if (!el.__mt) { el.__mt = 1; io.observe(el); } });
  }

  /* ---------- Animated Circular Progress Bar ---------- */
  function ring(pct, label) {
    var p = Math.max(0, Math.min(100, Math.round(+pct || 0)));
    return '<div class="mui-ring" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + p + '"' +
      (label ? ' aria-label="' + String(label).replace(/"/g, "&quot;") + '"' : "") + ' style="--p:' + p + '">' +
      '<svg viewBox="0 0 100 100" aria-hidden="true">' +
      (p <= 90 ? '<circle class="mui-ring-bg" cx="50" cy="50" r="45"/>' : "") +
      '<circle class="mui-ring-fg" cx="50" cy="50" r="45"/></svg><b>' + p + "<small>%</small></b></div>";
  }

  function enhance(root) { beam(root); tickers(root); }
  window.MEEPUI = { enhance: enhance, ring: ring };
  if (FINE) {
    document.addEventListener("pointermove", spotMove, { passive: true });
    document.addEventListener("pointerleave", off);
    addEventListener("blur", off);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { enhance(); });
  else enhance();
})();
