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

  function sv(n) { return R.svg(n); }
  function acc(i, h, inner, open) { return '<details class="ds-acc"' + (open ? " open" : "") + "><summary><i>" + sv(i) + "</i><span>" + h + "</span>" + sv("chev") + "</summary><div>" + inner + "</div></details>"; }
  function dhead(key, on, icon, t, en, sub, share, back) {
    return '<header class="ds-dh"><div class="ds-dh-t"><a class="ds-ib" href="#/" aria-label="' + esc(back) + '">' + sv(A ? "fwd" : "back") + '</a><span></span><button type="button" class="ds-ib rl-fv" data-fav="' + esc(key) + '" aria-pressed="' + on + '" aria-label="' + x("حفظ في المفضلة", "Save") + '">' + sv("heart") + '</button><button type="button" class="ds-ib rl-sh" data-share="' + esc(share) + '" data-title="' + esc(t) + '" aria-label="' + x("مشاركة", "Share") + '">' + sv("share") + "</button></div>" +
      '<div class="ds-dh-b"><i class="ds-dh-i">' + sv(icon) + "</i><h1>" + esc(t) + '</h1><p class="en" dir="auto">' + esc(en) + "</p>" + (sub ? '<p class="mt">' + esc(sub) + "</p>" : "") + "</div></header>";
  }
  function fact(i, k, v) { return '<div class="' + (String(v).length > 34 ? "wide" : "") + '"><i>' + sv(i) + "</i><span><small>" + esc(k) + "</small><b>" + esc(v) + "</b></span></div>"; }
  function hero() {
    return '<div class="rl-hero"><h2>' + x("دليل التخصصات الجامعية", "University majors guide") + "</h2><p>" + x(DATA.list.length + " تخصصًا في " + DATA.cats.length + " مجالات: ماذا ستدرس، وكم سنة، وأين تعمل بعد التخرج.", DATA.list.length + " majors in " + DATA.cats.length + " fields: what you'll study, for how long, and where you'll work.") + "</p></div>" +
      '<div class="mep-wrap"><div class="mep-tools"><input id="mjQ" type="search" autocomplete="off" placeholder="' + x("ابحث عن تخصص أو مادة أو وظيفة", "Search a major, subject or job") + '" aria-label="' + x("بحث في التخصصات", "Search majors") + '"></div></div>';
  }
  function chips(active) {
    var list = [["", x("الكل", "All")], ["future", catName(DATA.future)]].concat(DATA.cats.map(function (c) { return [c.id, catName(c).replace(/^(التخصصات|تخصصات) /, "")]; }));
    if (inCat("fav").length) list.push(["fav", x("مفضلتي", "My saved")]);
    return '<div class="ex-chips" role="navigation" aria-label="' + x("المجالات", "Fields") + '">' + list.map(function (c) {
      return '<a class="mep-chip' + (c[0] === active ? " on" : "") + '" href="#/' + (c[0] ? "c/" + c[0] : "") + '">' + sv(c[0] ? R.catIcon[c[0]] : "grid") + esc(c[1]) + "</a>";
    }).join("") + "</div>";
  }
  function railFor(c) {
    var items = inCat(c.id);
    return R.rail({ id: "cat-" + c.id, icon: R.catIcon[c.id], title: catName(c), count: items.length,
      sub: x(c.sub, c.sube), all: "#/c/" + c.id, cards: items.slice(0, 12).map(cardOf) });
  }
  function homeView() {
    var fav = inCat("fav");
    var rails = [];
    if (fav.length) rails.push(R.rail({ id: "cat-fav", icon: "heart", title: x("مفضلتي", "My saved majors"), count: fav.length, all: "#/c/fav", cards: fav.map(cardOf) }));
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
      '<div class="ds-sh rl-sec"><span class="ds-sh-i">' + sv(R.catIcon[id]) + "</span><h2>" + esc(catName(c)) + "</h2><p>" + items.length + x(" تخصص", " majors") + (c.sub ? " · " + esc(x(c.sub, c.sube)) : "") + "</p></div>" +
      (items.length ? '<div class="ds-grid">' + items.map(cardOf).join("") + "</div>" : '<p class="mep-empty-sm">' + x("لم تحفظ أي تخصص بعد. اضغط زر القلب على أي بطاقة لحفظها.", "Nothing saved yet. Tap the heart on any card.") + "</p>") +
      "</div>";
  }
  function list(arr) { return '<ul class="rl-list"' + (A ? "" : ' dir="rtl" lang="ar"') + ">" + arr.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ul>"; }
  function detailView(id) {
    var m = BY[id]; if (!m) return notFound();
    var c = CAT[m.c[0]], on = R.isFav("major:" + m.id);
    var rel = DATA.list.filter(function (o) { return o.id !== m.id && o.c.some(function (k) { return m.c.indexOf(k) >= 0; }); }).slice(0, 10);
    document.title = x(m.ar, m.en) + " | " + x("دليل التخصصات", "Majors guide");
    return '<div class="mep-wrap ds-dt">' + dhead("major:" + m.id, on, R.catIcon[m.c[0]], x(m.ar, m.en), x(m.en, m.ar), m.f ? x("تخصص مستقبل", "Future major") : catName(c), "#/m/" + m.id, x("رجوع إلى دليل التخصصات", "Back to the majors guide")) +
      '<div class="ex-detail"><p class="ds-lead">' + esc(x(m.s, m.se)) + "</p>" +
      '<div class="ds-info">' + fact("timer", x("مدة الدراسة", "Duration"), x(m.y, m.ye)) + fact("grad", x("المسار في الثانوية", "School track"), x(m.tr, m.tre)) +
        fact("layers", x("المجال", "Field"), m.c.map(function (k) { return catName(CAT[k]).replace(/^(التخصصات|تخصصات) /, ""); }).join(x("، ", ", "))) + "</div>" +
      acc("book", x("أبرز ما ستدرسه", "What you'll study"), list(m.sub), true) + acc("brief", x("أين تعمل بعد التخرج", "Where graduates work"), list(m.jb), true) + acc("sparkles", x("مهارات تساعدك على النجاح", "Helpful skills"), list(m.sk), true) +
      (A ? "" : '<p class="mep-note">Subject, job and skill lists are in Arabic.</p>') +
      (m.tip ? '<div class="mep-note"' + (A ? "" : ' dir="rtl" lang="ar"') + "><b>" + x("نصيحة المنصة:", "Our tip:") + "</b> " + esc(m.tip) + "</div>" : "") +
      '<div class="ex-actions"><a class="mep-btn" href="../opportunities/index.html">' + x("ابحث عن منحة", "Find a scholarship") + '</a><a class="mep-btn ghost" href="../explore/#/universities">' + x("تصفح الجامعات", "Browse universities") + "</a>" +
        (m.id === "chinese" ? '<a class="mep-btn ghost" href="../opportunities/china-language.html">' + x("منح اللغة الصينية", "Chinese language scholarships") + "</a>" : "") + "</div>" +
      '<p class="ex-src">' + x("ملاحظة: المدة والمسار تقريبيان ويختلفان حسب البلد والجامعة. راجع شروط القبول من موقع الجامعة الرسمي قبل التقديم.",
        "Note: duration and track are approximate and vary by country and university. Check the official admission requirements before applying.") + "</p></div>" +
      (rel.length ? R.rail({ icon: "layers", title: x("تخصصات قريبة", "Related majors"), cards: rel.map(cardOf) }) : "") + "</div>";
  }
  function notFound() {
    return '<div class="mep-wrap"><p class="mep-empty-sm">' + x("لم نجد هذه الصفحة.", "Page not found.") + ' <a href="#/">' + x("العودة إلى دليل التخصصات", "Back to the guide") + "</a></p></div>";
  }
  function searchView(q) {
    var n = norm(q).trim().split(/\s+/).filter(Boolean);
    var r = DATA.list.filter(function (m) { var h = hay(m); return n.every(function (w) { return h.indexOf(w) >= 0; }); });
    return '<div class="ds-sh rl-sec"><span class="ds-sh-i">' + sv("search") + "</span><h2>" + x("نتائج البحث", "Search results") + " (" + r.length + ")</h2></div>" +
      (r.length ? '<div class="ds-grid">' + r.map(cardOf).join("") + "</div>" : '<p class="mep-empty-sm">' + x("لا توجد نتائج. جرّب كلمة أخرى.", "No results. Try another word.") + "</p>");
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
