/* دليل التخصصات — صفحة العرض. البيانات في majors/data.js، والبطاقات من opportunities/rails.js */
(function () {
  "use strict";
  var MEP = window.MEP, R = window.MEPR, DATA = window.MEP_MAJORS;
  var A = MEP.lang !== "en", esc = R.esc;
  function x(a, e) { return A ? a : e; }
  var CAT = {}; DATA.cats.forEach(function (c) { CAT[c.id] = c; }); CAT.future = DATA.future;
  var BY = {}; DATA.list.forEach(function (m) { BY[m.id] = m; });

  function inCat(id) {
    if (id === "future") return DATA.list.filter(function (m) { return m.f; });
    if (id === "fav") return R.favs().filter(function (k) { return k.indexOf("major:") === 0; }).map(function (k) { return BY[k.slice(6)]; }).filter(Boolean);
    return DATA.list.filter(function (m) { return m.c.indexOf(id) >= 0; });
  }
  function cardOf(m) { return R.majorCard(m, CAT, ""); }
  function catName(c) { return x(c.ar, c.en); }
  function norm(s) {
    return String(s || "").toLowerCase().replace(/[ً-ْـ]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");
  }
  function hay(m) { return norm([m.ar, m.en, m.s, m.se, m.sub.join(" "), m.jb.join(" "), m.sk.join(" ")].join(" ")); }

  function hero() {
    return '<div class="rl-hero"><span class="rl-pill">📚 ' + x(DATA.list.length + " تخصص في " + DATA.cats.length + " مجالات", DATA.list.length + " majors in " + DATA.cats.length + " fields") + "</span>" +
      "<h2>" + x("دليل التخصصات الجامعية", "University majors guide") + "</h2>" +
      "<p>" + x("قبل أن تختار منحة أو جامعة، اختر التخصص المناسب لك: ماذا ستدرس، وكم سنة، وما المهارات المطلوبة، وأين تعمل بعد التخرج.",
        "Before choosing a scholarship or university, choose the right major: what you'll study, for how long, which skills you need and where you'll work.") + "</p></div>" +
      '<div class="rl-search"><input id="mjQ" type="search" autocomplete="off" placeholder="' + x("ابحث عن تخصص أو مادة أو وظيفة…", "Search a major, subject or job…") + '" aria-label="' + x("بحث في التخصصات", "Search majors") + '"></div>';
  }
  function chips(active) {
    var list = [["", x("الكل", "All"), DATA.list.length], ["future", "🚀 " + catName(DATA.future), inCat("future").length]]
      .concat(DATA.cats.map(function (c) { return [c.id, c.ico + " " + catName(c).replace(/^(التخصصات|تخصصات) /, ""), inCat(c.id).length]; }));
    var fv = inCat("fav").length;
    if (fv) list.push(["fav", "❤️ " + x("مفضلتي", "My saved"), fv]);
    return '<div class="rl-chips" role="navigation" aria-label="' + x("المجالات", "Fields") + '">' + list.map(function (c) {
      return '<a class="rl-chip' + (c[0] === active ? " on" : "") + '" href="#/' + (c[0] ? "c/" + c[0] : "") + '">' + esc(c[1]) + "<small>" + c[2] + "</small></a>";
    }).join("") + "</div>";
  }
  function railFor(c) {
    var items = inCat(c.id);
    return R.rail({ id: "cat-" + c.id, ico: c.ico, title: catName(c), count: items.length + x(" تخصص", " majors"),
      sub: x(c.sub, c.sube), all: "#/c/" + c.id, cards: items.slice(0, 12).map(cardOf) });
  }
  function homeView() {
    var fav = inCat("fav");
    var rails = [];
    if (fav.length) rails.push(R.rail({ id: "cat-fav", ico: "❤️", title: x("مفضلتي", "My saved majors"), count: fav.length, all: "#/c/fav", cards: fav.map(cardOf) }));
    rails.push(railFor(DATA.future));
    DATA.cats.forEach(function (c) { rails.push(railFor(c)); });
    return '<div class="mep-wrap">' + chips("") + '<div id="mjOut">' + rails.join("") + "</div>" + help() + "</div>";
  }
  function help() {
    var tg = (MEP.D.contact || {}).telegram, wa = (MEP.D.contact || {}).whatsapp;
    var link = wa ? "https://wa.me/" + wa : tg;
    return '<div class="rl-cta"><div class="tx"><b>' + x("محتار في اختيار تخصصك؟", "Not sure which major to choose?") + "</b>" +
      x("فكّر في المواد التي تحبها، ومعدلك ومسارك في الثانوية، وسوق العمل في بلدك. ويمكنك سؤال فريق المنصة.", "Think about subjects you enjoy, your grades and track, and the job market at home. You can also ask our team.") + "</div>" +
      (link ? '<a href="' + esc(link) + '" target="_blank" rel="noopener">' + x("اسأل الفريق", "Ask the team") + "</a>" : "") + "</div>";
  }
  function gridView(id) {
    var c = id === "fav" ? { ico: "❤️", ar: "مفضلتي", en: "My saved majors" } : CAT[id];
    if (!c) return notFound();
    var items = inCat(id);
    return '<div class="mep-wrap">' + chips(id) +
      '<p class="rl-crumb"><a href="#/">' + x("دليل التخصصات", "Majors guide") + "</a> › " + esc(catName(c)) + "</p>" +
      '<div class="rl-head"><div class="tt"><h3><span class="ico">' + esc(c.ico) + "</span>" + esc(catName(c)) + '<span class="rl-count">' + items.length + x(" تخصص", " majors") + "</span></h3>" +
      (c.sub ? "<p>" + esc(x(c.sub, c.sube)) + "</p>" : "") + "</div></div>" +
      (items.length ? '<div class="rl-grid">' + items.map(cardOf).join("") + "</div>" : '<p class="rl-empty">' + x("لم تحفظ أي تخصص بعد. اضغط ♡ على أي بطاقة لحفظها.", "Nothing saved yet. Tap ♡ on any card.") + "</p>") +
      "</div>";
  }
  function list(arr) { return '<ul class="rl-list"' + (A ? "" : ' dir="rtl" lang="ar"') + ">" + arr.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ul>"; }
  function detailView(id) {
    var m = BY[id]; if (!m) return notFound();
    var c = CAT[m.c[0]], on = R.isFav("major:" + m.id);
    var rel = DATA.list.filter(function (o) { return o.id !== m.id && o.c.some(function (k) { return m.c.indexOf(k) >= 0; }); }).slice(0, 10);
    var extra = m.id === "chinese" ? '<a class="rl-btn" href="../opportunities/china-language.html">🀄 ' + x("منح اللغة الصينية", "Chinese language scholarships") + "</a>" : "";
    document.title = x(m.ar, m.en) + " | " + x("دليل التخصصات", "Majors guide");
    return '<div class="mep-wrap">' +
      '<p class="rl-crumb"><a href="#/">' + x("دليل التخصصات", "Majors guide") + '</a> › <a href="#/c/' + c.id + '">' + esc(catName(c)) + "</a> › " + esc(x(m.ar, m.en)) + "</p>" +
      '<article class="rl-detail">' + R.cover({ c: c.c, ico: m.ico, lbl: catName(c), badge: m.f ? x("تخصص مستقبل", "Future major") : "" }) +
      '<div class="rl-dbody"><h2>' + esc(x(m.ar, m.en)) + '</h2><div class="en">' + esc(x(m.en, m.ar)) + "</div>" +
      '<p class="rl-lead">' + esc(x(m.s, m.se)) + "</p>" +
      '<div class="rl-facts">' +
        '<div class="rl-fact"><b>⏱ ' + x("مدة الدراسة", "Duration") + "</b><span>" + esc(x(m.y, m.ye)) + "</span></div>" +
        '<div class="rl-fact"><b>🎒 ' + x("المسار في الثانوية", "School track") + "</b><span>" + esc(x(m.tr, m.tre)) + "</span></div>" +
        '<div class="rl-fact"><b>🗂 ' + x("المجال", "Field") + "</b><span>" + esc(m.c.map(function (k) { return catName(CAT[k]).replace(/^(التخصصات|تخصصات) /, ""); }).join(" · ")) + "</span></div>" +
      "</div>" +
      '<div class="rl-block"><h4>📖 ' + x("أبرز ما ستدرسه", "What you'll study") + "</h4>" + list(m.sub) + "</div>" +
      '<div class="rl-block"><h4>💼 ' + x("أين تعمل بعد التخرج", "Where graduates work") + "</h4>" + list(m.jb) + "</div>" +
      '<div class="rl-block"><h4>🧠 ' + x("مهارات تساعدك على النجاح", "Helpful skills") + "</h4>" + list(m.sk) + "</div>" +
      (A ? "" : '<p class="rl-src">Subject, job and skill lists are in Arabic.</p>') +
      (m.tip ? '<div class="rl-tip"' + (A ? "" : ' dir="rtl" lang="ar"') + '>💡 <b>' + x("نصيحة المنصة:", "Our tip:") + "</b> " + esc(m.tip) + "</div>" : "") +
      '<div class="rl-actions">' +
        '<a class="rl-btn pri" href="../opportunities/index.html">🎓 ' + x("ابحث عن منحة", "Find a scholarship") + "</a>" +
        '<a class="rl-btn" href="../explore/#/universities">🏛 ' + x("تصفح الجامعات", "Browse universities") + "</a>" + extra +
        '<button type="button" class="rl-btn" data-share="#/m/' + m.id + '" data-title="' + esc(x(m.ar, m.en)) + '">' + R.icons.share + x("مشاركة", "Share") + "</button>" +
        '<button type="button" class="rl-btn fav' + (on ? " on" : "") + '" data-fav="major:' + m.id + '">❤️ ' + x("حفظ", "Save") + "</button>" +
      "</div>" +
      '<p class="rl-src">' + x("ملاحظة: المدة والمسار تقريبيان ويختلفان حسب البلد والجامعة. راجع شروط القبول من موقع الجامعة الرسمي قبل التقديم.",
        "Note: duration and track are approximate and vary by country and university. Check the official admission requirements before applying.") + "</p>" +
      "</div></article>" +
      (rel.length ? R.rail({ ico: "🔗", title: x("تخصصات قريبة", "Related majors"), count: rel.length, cards: rel.map(cardOf) }) : "") +
      "</div>";
  }
  function notFound() {
    return '<div class="mep-wrap"><p class="rl-empty">' + x("لم نجد هذه الصفحة.", "Page not found.") + ' <a href="#/">' + x("العودة إلى دليل التخصصات", "Back to the guide") + "</a></p></div>";
  }
  function searchView(q) {
    var n = norm(q).trim().split(/\s+/).filter(Boolean);
    var r = DATA.list.filter(function (m) { var h = hay(m); return n.every(function (w) { return h.indexOf(w) >= 0; }); });
    return '<div class="rl-head"><div class="tt"><h3>🔎 ' + x("نتائج البحث", "Search results") + '<span class="rl-count">' + r.length + "</span></h3></div></div>" +
      (r.length ? '<div class="rl-grid">' + r.map(cardOf).join("") + "</div>" : '<p class="rl-empty">' + x("لا توجد نتائج. جرّب كلمة أخرى.", "No results. Try another word.") + "</p>");
  }

  var main, pendingQ = "";
  function route() {
    var h = (location.hash || "").replace(/^#\/?/, "").split("/");
    var view;
    document.title = x("دليل التخصصات | منصة الشرق الأوسط التعليمية", "Majors guide | Middle East Educational Platform");
    if (h[0] === "m" && h[1]) view = detailView(decodeURIComponent(h[1]));
    else if (h[0] === "c" && h[1]) view = gridView(decodeURIComponent(h[1]));
    else view = homeView();
    main.innerHTML = '<div class="rl-page">' + (h[0] === "m" ? "" : hero()) + view + "</div>";
    var q = document.getElementById("mjQ");
    function run() {
      var out = document.getElementById("mjOut");
      if (!out) { pendingQ = q.value; location.hash = "#/"; return; }
      if (out.__orig == null) out.__orig = out.innerHTML;
      out.innerHTML = q.value.trim() ? searchView(q.value) : out.__orig;
      R.bind(main);
    }
    if (q) q.addEventListener("input", run);
    R.bind(main);
    if (q && pendingQ) { q.value = pendingQ; pendingQ = ""; q.focus(); run(); return; }
    window.scrollTo(0, 0);
  }

  MEP.mount("majors", "");
  main = document.getElementById("mepMain");
  main.addEventListener("rl-fav", function () { if (/^#\/c\/fav/.test(location.hash)) route(); });
  window.addEventListener("hashchange", route);
  route();
})();
