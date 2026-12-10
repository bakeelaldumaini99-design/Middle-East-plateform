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

  function hero() {
    return '<div class="rl-hero"><span class="rl-pill">🌟 ' + x(DATA.list.length + " قصة حقيقية من مصادر منشورة", DATA.list.length + " true stories from published sources") + "</span>" +
      "<h2>" + x("قصص نجاح ملهمة", "Inspiring success stories") + "</h2>" +
      "<p>" + x("كل واحد منهم بدأ طالبًا مثلك: رسب أو لجأ أو رُفض أو سافر وحده بلغة ضعيفة… ثم وصل. اقرأ رحلتهم والدروس التي تنفعك.",
        "Each of them started as a student like you: failed, was displaced, rejected or travelled alone with weak language… and made it. Read their journeys and the lessons.") + "</p></div>";
  }
  function chips(active) {
    var list = [["", x("الكل", "All"), DATA.list.length]].concat(DATA.cats.map(function (c) { return [c.id, c.ico + " " + x(c.ar, c.en), inCat(c.id).length]; }));
    var fv = inCat("fav").length;
    if (fv) list.push(["fav", "❤️ " + x("مفضلتي", "My saved"), fv]);
    return '<div class="rl-chips" style="margin-top:14px">' + list.map(function (c) {
      return '<a class="rl-chip' + (c[0] === active ? " on" : "") + '" href="#/' + (c[0] ? "c/" + c[0] : "") + '">' + esc(c[1]) + "<small>" + c[2] + "</small></a>";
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
    if (fav.length) rails.push(R.rail({ ico: "❤️", title: x("مفضلتي", "My saved stories"), count: fav.length, all: "#/c/fav", cards: fav.map(cardOf) }));
    DATA.cats.forEach(function (c) {
      var it = inCat(c.id);
      rails.push(R.rail({ id: "cat-" + c.id, ico: c.ico, title: x(c.ar, c.en), count: it.length + x(" قصة", " stories"), sub: x(c.sub, c.sube), all: "#/c/" + c.id, cards: it.map(cardOf) }));
    });
    return '<div class="mep-wrap">' + chips("") + rails.join("") + cta() + "</div>";
  }
  function gridView(id) {
    var c = id === "fav" ? { ico: "❤️", ar: "مفضلتي", en: "My saved stories" } : CAT[id];
    if (!c) return notFound();
    var it = inCat(id);
    return '<div class="mep-wrap">' + chips(id) +
      '<p class="rl-crumb"><a href="#/">' + x("قصص النجاح", "Success stories") + "</a> › " + esc(x(c.ar, c.en)) + "</p>" +
      '<div class="rl-head"><div class="tt"><h3><span class="ico">' + esc(c.ico) + "</span>" + esc(x(c.ar, c.en)) + '<span class="rl-count">' + it.length + x(" قصة", " stories") + "</span></h3>" +
      (c.sub ? "<p>" + esc(x(c.sub, c.sube)) + "</p>" : "") + "</div></div>" +
      (it.length ? '<div class="rl-grid">' + it.map(cardOf).join("") + "</div>" : '<p class="rl-empty">' + x("لم تحفظ أي قصة بعد.", "Nothing saved yet.") + "</p>") +
      cta() + "</div>";
  }
  function detailView(id) {
    var s = BY[id]; if (!s) return notFound();
    var on = R.isFav("story:" + s.id), c0 = CAT[s.cats[0]];
    var rel = DATA.list.filter(function (o) { return o.id !== s.id && o.cats.some(function (k) { return s.cats.indexOf(k) >= 0; }); });
    document.title = x(s.ar, s.en) + " | " + x("قصص النجاح", "Success stories");
    return '<div class="mep-wrap">' +
      '<p class="rl-crumb"><a href="#/">' + x("قصص النجاح", "Success stories") + '</a> › <a href="#/c/' + c0.id + '">' + esc(x(c0.ar, c0.en)) + "</a> › " + esc(x(s.ar, s.en)) + "</p>" +
      '<article class="rl-detail">' + R.cover({ c: s.c, ico: s.ico, lbl: s.from }) +
      '<div class="rl-dbody"><div class="rl-tags">' + s.cats.map(function (k) { return '<span class="rl-tag">' + esc(x(CAT[k].ar, CAT[k].en)) + "</span>"; }).join("") + "</div>" +
      "<h2>" + esc(x(s.ar, s.en)) + '</h2><div class="en">' + esc(x(s.en, s.ar)) + '</div><div class="rl-role">' + esc(x(s.role, s.roleEn)) + "</div>" +
      '<p class="rl-lead"><b>' + esc(x(s.tz, s.tzEn)) + "</b></p>" +
      (A ? "" : '<p class="rl-src">The full story below is in Arabic.</p>') +
      '<div class="rl-story"' + (A ? "" : ' dir="rtl" lang="ar"') + '>' + s.p.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") + "</div>" +
      '<div class="rl-block"><h4>🧭 ' + x("محطات في الرحلة", "Milestones") + '</h4><ol class="rl-steps"' + RTL + '>' +
        s.st.map(function (t) { return "<li><b>" + esc(t[0]) + "</b>" + esc(t[1]) + "</li>"; }).join("") + "</ol></div>" +
      '<div class="rl-block"><h4>🎯 ' + x("دروس لك كطالب", "Lessons for you") + '</h4><ul class="rl-lessons"' + RTL + '>' +
        s.ls.map(function (l) { return "<li>" + esc(l) + "</li>"; }).join("") + "</ul></div>" +
      '<div class="rl-actions">' +
        '<a class="rl-btn pri" href="../opportunities/index.html">🎓 ' + x("ابدأ رحلتك: تصفح المنح", "Start your journey: scholarships") + "</a>" +
        '<a class="rl-btn" href="../majors/">📚 ' + x("دليل التخصصات", "Majors guide") + "</a>" +
        '<button type="button" class="rl-btn" data-share="#/s/' + s.id + '" data-title="' + esc(x(s.ar, s.en)) + '">' + R.icons.share + x("مشاركة", "Share") + "</button>" +
        '<button type="button" class="rl-btn fav' + (on ? " on" : "") + '" data-fav="story:' + s.id + '">❤️ ' + x("حفظ", "Save") + "</button>" +
      "</div>" +
      '<p class="rl-src">' + x("كُتبت هذه القصة بأسلوب المنصة اعتمادًا على مصادر منشورة: ", "Written by our team from published sources: ") +
        s.src.map(function (r) { return '<a href="' + esc(r[1]) + '" target="_blank" rel="noopener">' + esc(r[0]) + "</a>"; }).join(" · ") + "</p>" +
      "</div></article>" +
      (rel.length ? R.rail({ ico: "✨", title: x("قصص قد تلهمك أيضًا", "More stories"), count: rel.length, cards: rel.map(cardOf) }) : "") +
      "</div>";
  }
  function notFound() {
    return '<div class="mep-wrap"><p class="rl-empty">' + x("لم نجد هذه القصة.", "Story not found.") + ' <a href="#/">' + x("كل القصص", "All stories") + "</a></p></div>";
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
