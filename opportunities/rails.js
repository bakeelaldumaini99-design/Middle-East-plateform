/* ============================================================
   محرك صفوف البطاقات (rails.css) — مشترك بين دليل التخصصات وقصص النجاح ومعاينات الرئيسية.
   MEPR.card(o)  ← HTML بطاقة واحدة
   MEPR.rail(o)  ← HTML قسم كامل (عنوان + عدّاد + عرض الكل + أسهم + شريط أفقي)
   MEPR.bind(root) ← يفعّل الأسهم والمفضلة والمشاركة داخل root (مرة واحدة يكفي، يعمل بالتفويض)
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
  var IC = {
    share: '<svg viewBox="0 0 24 24"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>',
    heart: '<svg viewBox="0 0 24 24"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/></svg>'
  };
  function cover(o) {
    var c = o.c || ["#7a0d1e", "#3b0610"];
    return '<div class="rl-cover' + (o.img ? " has-ph" : "") + '" style="background:linear-gradient(135deg,' + esc(c[0]) + "," + esc(c[1]) + ')">' +
      (o.img ? '<img class="rl-ph" src="' + esc(o.img) + '" alt="" loading="lazy" decoding="async"><span class="rl-flag" aria-hidden="true">' + esc(o.ico || "") + "</span>"
        : '<span class="emo" aria-hidden="true">' + esc(o.ico || "📘") + "</span>") +
      (o.lbl ? '<span class="lbl">' + esc(o.lbl) + "</span>" : "") +
      (o.badge ? '<span class="new">' + esc(o.badge) + "</span>" : "") + "</div>";
  }
  /* o: {href, ico, img, c, lbl, badge, tags[], title, en, sum, meta, key, share} */
  function card(o) {
    var on = o.key && isFav(o.key);
    return '<article class="rl-card">' +
      '<a class="rl-link" href="' + esc(o.href) + '">' + cover(o) +
        '<div class="rl-body">' +
          (o.tags && o.tags.length ? '<div class="rl-tags">' + o.tags.map(function (t) { return '<span class="rl-tag">' + esc(t) + "</span>"; }).join("") + "</div>" : "") +
          '<h4 class="rl-title">' + esc(o.title) + (o.en ? '<span class="en">' + esc(o.en) + "</span>" : "") + "</h4>" +
          (o.sum ? '<p class="rl-sum">' + esc(o.sum) + "</p>" : "") +
        "</div></a>" +
      '<div class="rl-foot"><span class="meta">' + esc(o.meta || "") + "</span>" +
        '<button type="button" class="rl-ib" data-share="' + esc(o.share || o.href) + '" data-title="' + esc(o.title) + '" aria-label="' + (ar() ? "مشاركة" : "Share") + '">' + IC.share + "</button>" +
        (o.key ? '<button type="button" class="rl-ib fav' + (on ? " on" : "") + '" data-fav="' + esc(o.key) + '" aria-pressed="' + (on ? "true" : "false") + '" aria-label="' + (ar() ? "حفظ في المفضلة" : "Save") + '">' + IC.heart + "</button>" : "") +
      "</div></article>";
  }
  /* o: {id, ico, title, count, sub, all, allLabel, cards[] (HTML)} */
  function rail(o) {
    var A = ar();
    return '<section class="rl-sec"' + (o.id ? ' id="' + esc(o.id) + '"' : "") + ">" +
      '<div class="rl-head"><div class="tt"><h3>' + (o.ico ? '<span class="ico" aria-hidden="true">' + esc(o.ico) + "</span>" : "") + esc(o.title) +
        (o.count != null ? '<span class="rl-count">' + esc(o.count) + "</span>" : "") + "</h3>" +
        (o.sub ? "<p>" + esc(o.sub) + "</p>" : "") + "</div>" +
        '<div class="rl-ctrl">' +
          (o.all ? '<a class="rl-all" href="' + esc(o.all) + '">' + esc(o.allLabel || (A ? "عرض الكل ←" : "View all →")) + "</a>" : "") +
          '<button type="button" class="rl-arrow" data-dir="-1" aria-label="' + (A ? "السابق" : "Previous") + '">' + (A ? "→" : "←") + "</button>" +
          '<button type="button" class="rl-arrow" data-dir="1" aria-label="' + (A ? "التالي" : "Next") + '">' + (A ? "←" : "→") + "</button>" +
        "</div></div>" +
      '<div class="rl-track">' + o.cards.join("") + "</div></section>";
  }
  function toast(msg) {
    var t = document.createElement("div");
    t.className = "rl-toast"; t.setAttribute("role", "status"); t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 2200);
  }
  function absUrl(h) { try { return new URL(h, location.href).href; } catch (e) { return h; } }
  /* حالة الأسهم: في RTL يكون scrollLeft سالبًا في المتصفحات الحديثة */
  function arrows(sec) {
    var tr = sec.querySelector(".rl-track"); if (!tr) return;
    var max = tr.scrollWidth - tr.clientWidth, x = Math.abs(tr.scrollLeft);
    var b = sec.querySelectorAll(".rl-arrow");
    if (b[0]) b[0].disabled = x <= 2;
    if (b[1]) b[1].disabled = x >= max - 2;
    if (max <= 2) sec.querySelector(".rl-ctrl").classList.add("noscroll");
  }
  function bind(root) {
    root = root || document;
    if (root.__rlBound) { root.querySelectorAll(".rl-sec").forEach(arrows); return; }
    root.__rlBound = true;
    root.addEventListener("click", function (e) {
      var a = e.target.closest(".rl-arrow");
      if (a) {
        var tr = a.closest(".rl-sec").querySelector(".rl-track");
        var rtl = getComputedStyle(tr).direction === "rtl";
        var d = +a.getAttribute("data-dir") * tr.clientWidth * .9;
        tr.scrollBy({ left: rtl ? -d : d, behavior: "smooth" });
        return;
      }
      var f = e.target.closest("[data-fav]");
      if (f) {
        var on = toggleFav(f.getAttribute("data-fav"));
        document.querySelectorAll('[data-fav="' + f.getAttribute("data-fav") + '"]').forEach(function (x) {
          x.classList.toggle("on", on); x.setAttribute("aria-pressed", on ? "true" : "false");
        });
        toast(on ? (ar() ? "أُضيف إلى المفضلة ❤️" : "Saved ❤️") : (ar() ? "أُزيل من المفضلة" : "Removed"));
        root.dispatchEvent(new CustomEvent("rl-fav"));
        return;
      }
      var s = e.target.closest("[data-share]");
      if (s) {
        var url = absUrl(s.getAttribute("data-share")), title = s.getAttribute("data-title") || document.title;
        if (navigator.share) { navigator.share({ title: title, url: url }).catch(function () {}); return; }
        var done = function () { toast(ar() ? "تم نسخ الرابط ✓" : "Link copied ✓"); };
        if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, function () { prompt("", url); });
        else prompt("", url);
      }
    });
    root.addEventListener("scroll", function (e) {
      if (e.target.classList && e.target.classList.contains("rl-track")) arrows(e.target.closest(".rl-sec"));
    }, true);
    window.addEventListener("resize", function () { root.querySelectorAll(".rl-sec").forEach(arrows); });
    root.querySelectorAll(".rl-sec").forEach(arrows);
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
      out.push(rail({ id: "homeMajors", ico: "📚", title: "دليل التخصصات", count: M.list.length + " تخصص",
        sub: "تعرّف على كل تخصص: ماذا تدرس فيه، ومدته، والمهارات المطلوبة، وأين تعمل بعد التخرج.",
        all: base + "majors/", cards: pick.map(function (m) { return majorCard(m, cat, base + "majors/"); }) }));
    }
    if (S) {
      out.push(rail({ id: "homeStories", ico: "🌟", title: "قصص نجاح ملهمة", count: S.list.length + " قصة",
        sub: "شخصيات حقيقية بدأت مثلك طالبًا، وتجاوزت الصعوبات حتى وصلت.",
        all: base + "stories/", cards: S.list.map(function (s) { return storyCard(s, base + "stories/"); }) }));
    }
    el.innerHTML = out.join("");
    bind(el);
  }
  function majorCard(m, cat, pre) {
    var A = ar(), c = cat[m.c[0]] || {};
    var tags = m.c.slice(0, 2).map(function (id) { var x = cat[id]; return x ? (A ? x.ar : x.en).replace(/^(التخصصات|تخصصات) /, "") : ""; }).filter(Boolean);
    if (m.f) tags.push(A ? "تخصص مستقبل" : "Future");
    return card({ href: pre + "#/m/" + m.id, ico: m.ico, c: c.c, lbl: "⏱ " + (A ? m.y.replace(/ \(.*\)$/, "").replace(" غالبًا", "").replace("سنة امتياز", "امتياز") : m.ye.replace(/ \(.*\)$/, "").replace("Usually ", "").replace(" year", "")),
      tags: tags, title: A ? m.ar : m.en, en: A ? m.en : m.ar, sum: A ? m.s : m.se,
      meta: (A ? "المسار: " + m.tr.replace(/ \(.*\)$/, "") : "Track: " + m.tre.replace(/ \(.*\)$/, "")), key: "major:" + m.id });
  }
  function storyCard(s, pre) {
    var A = ar(), cats = window.MEP_STORIES.cats, cm = {};
    cats.forEach(function (c) { cm[c.id] = c; });
    return card({ href: pre + "#/s/" + s.id, ico: s.ico, c: s.c, lbl: s.from,
      tags: s.cats.slice(0, 2).map(function (id) { return cm[id] ? (A ? cm[id].ar : cm[id].en) : ""; }).filter(Boolean),
      title: A ? s.ar : s.en, en: A ? s.en : s.ar, sum: A ? s.tz : s.tzEn, meta: A ? s.role : s.roleEn, key: "story:" + s.id });
  }

  window.MEPR = { card: card, rail: rail, bind: bind, toast: toast, favs: favs, isFav: isFav, esc: esc, cover: cover,
    homeRails: homeRails, majorCard: majorCard, storyCard: storyCard, icons: IC };
})();
