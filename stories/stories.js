/* قصص النجاح — صفحة العرض. البيانات في stories/data.js، والبطاقات من opportunities/rails.js */
(function () {
  "use strict";
  var MEP = window.MEP, R = window.MEPR, DATA = window.MEP_STORIES;
  var A = MEP.lang !== "en", esc = R.esc;
  function x(a, e) { return A ? a : e; }
  var RTL = A ? "" : ' dir="rtl" lang="ar"';
  var CAT = {}; DATA.cats.forEach(function (c) { CAT[c.id] = c; });
  var BY = {}; DATA.list.forEach(function (s) { BY[s.id] = s; });

  function inCat(id) {
    if (id === "fav") return R.favs().filter(function (k) { return k.indexOf("story:") === 0; }).map(function (k) { return BY[k.slice(6)]; }).filter(Boolean);
    return DATA.list.filter(function (s) { return s.cats.indexOf(id) >= 0; });
  }
  function cardOf(s) { return R.storyCard(s, ""); }

  function sv(n) { return R.svg(n); }
  function acc(i, h, inner, open) { return '<details class="ds-acc"' + (open ? " open" : "") + "><summary><i>" + sv(i) + "</i><span>" + h + "</span>" + sv("chev") + "</summary><div>" + inner + "</div></details>"; }
  function dhead(key, on, icon, t, en, sub, share, back) {
    return '<header class="ds-dh"><div class="ds-dh-t"><a class="ds-ib" href="#/" aria-label="' + esc(back) + '">' + sv(A ? "fwd" : "back") + '</a><span></span><button type="button" class="ds-ib rl-fv" data-fav="' + esc(key) + '" aria-pressed="' + on + '" aria-label="' + x("حفظ في المفضلة", "Save") + '">' + sv("heart") + '</button><button type="button" class="ds-ib rl-sh" data-share="' + esc(share) + '" data-title="' + esc(t) + '" aria-label="' + x("مشاركة", "Share") + '">' + sv("share") + "</button></div>" +
      '<div class="ds-dh-b"><i class="ds-dh-i">' + sv(icon) + "</i><h1>" + esc(t) + '</h1><p class="en" dir="auto">' + esc(en) + "</p>" + (sub ? '<p class="mt">' + esc(sub) + "</p>" : "") + "</div></header>";
  }
  function fact(i, k, v) { return '<div class="' + (String(v).length > 34 ? "wide" : "") + '"><i>' + sv(i) + "</i><span><small>" + esc(k) + "</small><b>" + esc(v) + "</b></span></div>"; }
  function hero() {
    return '<div class="rl-hero"><h2>' + x("قصص نجاح ملهمة", "Inspiring success stories") + "</h2><p>" + x(DATA.list.length + " قصة حقيقية من مصادر منشورة: كل واحد منهم بدأ طالبًا مثلك، ثم وصل.", DATA.list.length + " true stories from published sources: each of them started as a student like you.") + "</p></div>";
  }
  function chips(active) {
    var list = [["", x("الكل", "All")]].concat(DATA.cats.map(function (c) { return [c.id, x(c.ar, c.en)]; }));
    if (inCat("fav").length) list.push(["fav", x("مفضلتي", "My saved")]);
    return '<div class="ex-chips">' + list.map(function (c) {
      return '<a class="mep-chip' + (c[0] === active ? " on" : "") + '" href="#/' + (c[0] ? "c/" + c[0] : "") + '">' + sv(c[0] ? R.catIcon[c[0]] : "grid") + esc(c[1]) + "</a>";
    }).join("") + "</div>";
  }
  function cta() {
    var c = MEP.D.contact || {}, link = c.telegram || (c.whatsapp ? "https://wa.me/" + c.whatsapp : "");
    return '<div class="rl-cta"><div class="tx"><b>' + x("هل لديك قصة نجاح مع المنح؟", "Do you have a scholarship success story?") + "</b>" +
      x("إن حصلت على منحة أو قبول بمساعدة المنصة، شاركنا قصتك لتلهم غيرك. لن ننشر اسمك أو أي تفاصيل إلا بموافقتك.",
        "If you won a scholarship or admission with our help, share your story to inspire others. We publish nothing without your consent.") + "</div>" +
      (link ? '<a href="' + esc(link) + '" target="_blank" rel="noopener">' + x("شارك قصتك", "Share your story") + "</a>" : "") + "</div>";
  }
  function homeView() {
    var rails = [], fav = inCat("fav");
    if (fav.length) rails.push(R.rail({ icon: "heart", title: x("مفضلتي", "My saved stories"), count: fav.length, all: "#/c/fav", cards: fav.map(cardOf) }));
    DATA.cats.forEach(function (c) {
      var it = inCat(c.id);
      rails.push(R.rail({ id: "cat-" + c.id, icon: R.catIcon[c.id], title: x(c.ar, c.en), count: it.length, sub: x(c.sub, c.sube), all: "#/c/" + c.id, cards: it.map(cardOf) }));
    });
    return '<div class="mep-wrap">' + chips("") + rails.join("") + cta() + "</div>";
  }
  function gridView(id) {
    var c = id === "fav" ? { ico: "❤️", ar: "مفضلتي", en: "My saved stories" } : CAT[id];
    if (!c) return notFound();
    var it = inCat(id);
    return '<div class="mep-wrap">' + chips(id) +
      '<div class="ds-sh rl-sec"><span class="ds-sh-i">' + sv(R.catIcon[id]) + "</span><h2>" + esc(x(c.ar, c.en)) + "</h2><p>" + it.length + x(" قصة", " stories") + (c.sub ? " · " + esc(x(c.sub, c.sube)) : "") + "</p></div>" +
      (it.length ? '<div class="ds-grid">' + it.map(cardOf).join("") + "</div>" : '<p class="mep-empty-sm">' + x("لم تحفظ أي قصة بعد.", "Nothing saved yet.") + "</p>") +
      cta() + "</div>";
  }
  function detailView(id) {
    var s = BY[id]; if (!s) return notFound();
    var on = R.isFav("story:" + s.id);
    var rel = DATA.list.filter(function (o) { return o.id !== s.id && o.cats.some(function (k) { return s.cats.indexOf(k) >= 0; }); });
    document.title = x(s.ar, s.en) + " | " + x("قصص النجاح", "Success stories");
    return '<div class="mep-wrap ds-dt">' + dhead("story:" + s.id, on, R.catIcon[s.cats[0]], x(s.ar, s.en), x(s.en, s.ar), [x(s.role, s.roleEn), s.from].filter(Boolean).join(" · "), "#/s/" + s.id, x("رجوع إلى قصص النجاح", "Back to success stories")) +
      '<div class="ex-detail"><p class="ds-lead"><b>' + esc(x(s.tz, s.tzEn)) + "</b></p>" + (A ? "" : '<p class="mep-note">The full story below is in Arabic.</p>') +
      '<section class="mep-section ex-body"' + RTL + ">" + s.p.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") + "</section>" +
      acc("route", x("محطات في الرحلة", "Milestones"), '<ol class="rl-steps"' + RTL + ">" + s.st.map(function (t) { return "<li><b>" + esc(t[0]) + "</b>" + esc(t[1]) + "</li>"; }).join("") + "</ol>", true) +
      acc("bulb", x("دروس لك كطالب", "Lessons for you"), '<ul class="ds-checks"' + RTL + ">" + s.ls.map(function (l) { return "<li>" + sv("check") + "<span>" + esc(l) + "</span></li>"; }).join("") + "</ul>", true) +
      '<div class="ex-actions"><a class="mep-btn" href="../opportunities/index.html">' + x("ابدأ رحلتك: تصفح المنح", "Start your journey: scholarships") + '</a><a class="mep-btn ghost" href="../majors/">' + x("دليل التخصصات", "Majors guide") + "</a></div>" +
      '<p class="ex-src">' + x("كُتبت هذه القصة بأسلوب المنصة اعتمادًا على مصادر منشورة: ", "Written by our team from published sources: ") +
        s.src.map(function (r) { return '<a href="' + esc(r[1]) + '" target="_blank" rel="noopener">' + esc(r[0]) + "</a>"; }).join(" · ") + "</p></div>" +
      (rel.length ? R.rail({ icon: "sparkles", title: x("قصص قد تلهمك أيضًا", "More stories"), cards: rel.map(cardOf) }) : "") + "</div>";
  }
  function notFound() {
    return '<div class="mep-wrap"><p class="mep-empty-sm">' + x("لم نجد هذه القصة.", "Story not found.") + ' <a href="#/">' + x("كل القصص", "All stories") + "</a></p></div>";
  }

  var main;
  function route() {
    var h = (location.hash || "").replace(/^#\/?/, "").split("/");
    document.title = x("قصص النجاح | منصة الشرق الأوسط التعليمية", "Success stories | Middle East Educational Platform");
    var view = h[0] === "s" && h[1] ? detailView(decodeURIComponent(h[1])) : h[0] === "c" && h[1] ? gridView(decodeURIComponent(h[1])) : homeView();
    main.innerHTML = '<div class="rl-page">' + (h[0] === "s" ? "" : hero()) + view + "</div>";
    R.bind(main);
    window.scrollTo(0, 0);
  }
  MEP.mount("stories", "");
  main = document.getElementById("mepMain");
  main.addEventListener("rl-fav", function () { if (/^#\/c\/fav/.test(location.hash)) route(); });
  window.addEventListener("hashchange", route);
  route();
})();
