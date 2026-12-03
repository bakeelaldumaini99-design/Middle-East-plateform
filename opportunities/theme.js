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
      apply(v); set(v); syncAcademy(v); paint(b);
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
  window.MEPTheme = { apply: apply };
})();
