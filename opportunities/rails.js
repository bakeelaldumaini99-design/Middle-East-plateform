/* ============================================================
   محرك صفوف البطاقات (rails.css) — مشترك بين دليل التخصصات وقصص النجاح ومعاينات الرئيسية.
   MEPR.card(o)  ← HTML بطاقة واحدة
   MEPR.rail(o)  ← HTML قسم كامل (رأس قسم موحّد + شبكة بطاقات)
   MEPR.bind(root) ← يفعّل المفضلة والمشاركة داخل root (مرة واحدة يكفي، يعمل بالتفويض)
   ============================================================ */
(function () {
  "use strict";
  var FK = "mep-rl-fav";
  var ar = function () { return (document.documentElement.lang || "ar") !== "en"; };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function favs() { try { return JSON.parse(localStorage.getItem(FK) || "[]"); } catch (e) { return []; } }
  function isFav(k) { return favs().indexOf(k) >= 0; }
  function toggleFav(k) {
    var f = favs(), i = f.indexOf(k);
    if (i >= 0) f.splice(i, 1); else f.unshift(k);
    try { localStorage.setItem(FK, JSON.stringify(f.slice(0, 300))); } catch (e) {}
    return i < 0;
  }
  function svg(n) { return window.MEPICON && MEPICON.has(n) ? MEPICON.svg(n) : ""; }
  var IC = { get share() { return svg("share"); }, get heart() { return svg("heart"); } };
  /* أيقونة كل مجال (بدل الرموز التعبيرية) */
  var CI = { h: "steth", e: "wrench", it: "screen", sci: "flask", biz: "brief", hum: "scale", lng: "languages", art: "palette", agri: "leaf", future: "rocket", fav: "heart", grit: "pulse", women: "star", her: "library" };
  /* البطاقة الموحّدة (.ds-sc في ds.css). o: {href, icon, img, flag, badge, title, en, sum, rows[[أيقونة، نص]], key, cta} */
  function card(o) {
    var on = o.key && isFav(o.key);
    return '<article class="ds-sc' + (o.img ? "" : " ds-ti") + '">' + (o.img ? '<div class="ds-sc-ph"><img class="ph" src="' + esc(o.img) + '" width="480" height="300" alt="" loading="lazy" decoding="async">' + (o.badge ? '<span class="ds-badge gold">' + esc(o.badge) + "</span>" : "") + "</div>" : "") +
      (o.key ? '<button type="button" class="ds-fav rl-ib" data-fav="' + esc(o.key) + '" aria-pressed="' + (on ? "true" : "false") + '" aria-label="' + (ar() ? "حفظ في المفضلة: " : "Save: ") + esc(o.title) + '">' + IC.heart + "</button>" : "") +
      '<div class="ds-sc-b">' + (o.img ? "" : '<div class="ds-ti-h"><i>' + svg(o.icon || "book") + "</i>" + (o.badge ? '<span class="ds-badge gold">' + esc(o.badge) + "</span>" : "") + "</div>") +
      '<h3><a href="' + esc(o.href) + '">' + esc(o.title) + "</a></h3>" + (o.en ? '<div class="ds-sc-o" dir="auto">' + esc(o.en) + "</div>" : "") +
      (o.sum ? '<p class="ds-ti-p">' + esc(o.sum) + "</p>" : "") +
      "<ul>" + (o.rows || []).filter(function (r) { return r && r[1]; }).map(function (r) { return "<li>" + svg(r[0]) + "<span>" + esc(r[1]) + "</span></li>"; }).join("") + "</ul>" +
      '<span class="ds-sc-go" aria-hidden="true">' + esc(o.cta || (ar() ? "التفاصيل" : "Details")) + svg(ar() ? "cl" : "cr") + "</span></div></article>";
  }
  /* o: {id, icon, title, count, sub, all, cards[] (HTML)} — أول أربع بطاقات على الهاتف وثمانٍ على الشاشات الأكبر، والباقي في «عرض الكل» */
  function rail(o) {
    return '<section class="rl-sec"' + (o.id ? ' id="' + esc(o.id) + '"' : "") + '><div class="ds-sh"><span class="ds-sh-i">' + svg(o.icon || "book") + "</span><h2>" + esc(o.title) + "</h2>" +
      (o.all ? '<a class="ds-all" href="' + esc(o.all) + '">' + esc((ar() ? "عرض الكل" : "View all") + (o.count != null ? " (" + String(o.count).replace(/[^0-9]/g, "") + ")" : "")) + svg(ar() ? "cl" : "cr") + "</a>" : "") +
      (o.sub ? "<p>" + esc(o.sub) + "</p>" : "") + '</div><div class="ds-grid rl-track">' + o.cards.slice(0, 8).join("") + "</div></section>";
  }
  function toast(msg) {
    var t = document.createElement("div");
    t.className = "rl-toast"; t.setAttribute("role", "status"); t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 2200);
  }
  function absUrl(h) { try { return new URL(h, location.href).href; } catch (e) { return h; } }
  function bind(root) {
    root = root || document;
    /* الشريحة المختارة تظهر كاملة في الشريط الأفقي */
    var on = root.querySelector(".ex-chips .on"); if (on && on.parentNode.scrollWidth > on.parentNode.clientWidth) { var a = on.getBoundingClientRect(), b = on.parentNode.getBoundingClientRect(); on.parentNode.scrollLeft += a.left + a.width / 2 - b.left - b.width / 2; }
    if (root.__rlBound) return;
    root.__rlBound = true;
    root.addEventListener("click", function (e) {
      var f = e.target.closest("[data-fav].rl-ib, [data-fav].rl-fv");
      if (f) {
        var on = toggleFav(f.getAttribute("data-fav"));
        document.querySelectorAll('[data-fav="' + f.getAttribute("data-fav") + '"]').forEach(function (x) {
          x.classList.toggle("on", on); x.setAttribute("aria-pressed", on ? "true" : "false");
        });
        toast(on ? (ar() ? "أُضيف إلى المفضلة" : "Saved") : (ar() ? "أُزيل من المفضلة" : "Removed"));
        root.dispatchEvent(new CustomEvent("rl-fav"));
        return;
      }
      var s = e.target.closest("[data-share].rl-sh");
      if (s) {
        var url = absUrl(s.getAttribute("data-share")), title = s.getAttribute("data-title") || document.title;
        if (navigator.share) { navigator.share({ title: title, url: url }).catch(function () {}); return; }
        var done = function () { toast(ar() ? "تم نسخ الرابط ✓" : "Link copied ✓"); };
        if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, function () { prompt("", url); });
        else prompt("", url);
      }
    });
  }

  /* ---------- معاينات الرئيسية: صف تخصصات + صف قصص ---------- */
  function homeRails(el, base) {
    if (!el) return;
    base = base || "";
    var M = window.MEP_MAJORS, S = window.MEP_STORIES, out = [];
    if (M) {
      var cat = {}; M.cats.forEach(function (c) { cat[c.id] = c; });
      var seen = {}, pick = [];
      /* تخصص من كل مجال أولًا ثم تخصصات المستقبل */
      M.cats.forEach(function (c) { var m = M.list.filter(function (x) { return x.c[0] === c.id; })[0]; if (m) { pick.push(m); seen[m.id] = 1; } });
      M.list.forEach(function (m) { if (m.f && !seen[m.id] && pick.length < 14) { pick.push(m); seen[m.id] = 1; } });
      out.push(rail({ id: "homeMajors", icon: "library", title: "دليل التخصصات", count: M.list.length + " تخصص",
        sub: "تعرّف على كل تخصص: ماذا تدرس فيه، ومدته، والمهارات المطلوبة، وأين تعمل بعد التخرج.",
        all: base + "majors/", cards: pick.map(function (m) { return majorCard(m, cat, base + "majors/"); }) }));
    }
    if (S) {
      out.push(rail({ id: "homeStories", icon: "star", title: "قصص نجاح ملهمة", count: S.list.length + " قصة",
        sub: "شخصيات حقيقية بدأت مثلك طالبًا، وتجاوزت الصعوبات حتى وصلت.",
        all: base + "stories/", cards: S.list.map(function (s) { return storyCard(s, base + "stories/"); }) }));
    }
    el.innerHTML = out.join("");
    bind(el);
  }
  function majorCard(m, cat, pre) {
    var A = ar(), c = cat[m.c[0]] || {};
    var y = A ? m.y.replace(/ \(.*\)$/, "").replace(" غالبًا", "").replace("سنة امتياز", "امتياز") : m.ye.replace(/ \(.*\)$/, "").replace("Usually ", "");
    return card({ href: pre + "#/m/" + m.id, icon: CI[m.c[0]], badge: m.f ? (A ? "مستقبلي" : "Future") : "", title: A ? m.ar : m.en, en: A ? m.en : m.ar, sum: A ? m.s : m.se,
      rows: [["timer", y], ["grad", (A ? m.tr : m.tre).replace(/ \(.*\)$/, "")]], key: "major:" + m.id });
  }
  function storyCard(s, pre) {
    var A = ar();
    return card({ href: pre + "#/s/" + s.id, icon: CI[s.cats[0]], title: A ? s.ar : s.en, en: A ? s.en : s.ar, sum: A ? s.tz : s.tzEn,
      rows: [["brief", A ? s.role : s.roleEn], ["pin", s.from]], key: "story:" + s.id, cta: A ? "اقرأ القصة" : "Read" });
  }

  window.MEPR = { card: card, rail: rail, bind: bind, toast: toast, favs: favs, isFav: isFav, esc: esc, svg: svg, catIcon: CI,
    homeRails: homeRails, majorCard: majorCard, storyCard: storyCard, icons: IC };
})();
