/* ============================================================
   منصة الشرق الأوسط التعليمية — قسم «استكشف»
   الجامعات، المنح، الدول، التخصصات، الدورات، اللغات، المقالات،
   الخدمات، الاختبارات، الوظائف، الأدوات.
   البيانات: جدول catalog_items في Supabase (قراءة عامة للمنشور فقط)،
   ونسخة احتياطية في seed-*.js تُستخدم إذا تعذّر الوصول لقاعدة البيانات.
   الترويسة والتنقل والتذييل تأتي من opp.js كبقية صفحات المنصة.
   ============================================================ */
(function () {
  "use strict";
  var M = window.MEP;
  if (!M) return;
  var D = M.D, LS = M.LS, lang = M.lang;
  var CFG = window.MEEF_CONFIG || {};
  var PAGE = 24;
  var WA = (D.contact && D.contact.whatsapp) || "967716621214";
  var SITE = lang === "en" ? "Middle East Educational Platform" : "منصة الشرق الأوسط التعليمية";

  function X(ar, en) { return lang === "en" ? en : ar; }
  function pick(o) { if (!o) return ""; return (lang === "en" ? (o.en || o.ar) : (o.ar || o.en)) || ""; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function num(n) { try { return Number(n).toLocaleString(lang === "en" ? "en-US" : "ar-EG-u-nu-latn"); } catch (e) { return String(n); } }
  function clip(s, n) { s = String(s || ""); return s.length > n ? s.slice(0, n).replace(/\s+\S*$/, "") + "…" : s; }
  function uniq(a) { return a.filter(function (v, i) { return a.indexOf(v) === i; }); }

  /* ---------- الأقسام (بنفس ترتيب أزرار القائمة الرئيسية) ---------- */
  var SECTIONS = [
    { r: "scholarships", kind: "scholarship", ico: "🎓", name: { ar: "المنح الدراسية", en: "Scholarships" },
      tile: { ar: "منح حكومية وإقليمية وجامعية", en: "National, provincial and university awards" },
      sub: { ar: "منح حكومية وإقليمية وجامعية في الصين وتركيا وماليزيا والمجر، مع روابط المصادر الرسمية.", en: "National, provincial and university scholarships in China, Turkey, Malaysia and Hungary, with official source links." } },
    { r: "universities", kind: "university", ico: "🏛", name: { ar: "الجامعات", en: "Universities" },
      tile: { ar: "الصين وتركيا وماليزيا", en: "China, Turkey and Malaysia" },
      sub: { ar: "جامعات في الصين وتركيا وماليزيا: المدينة والنوع والرسوم الموثقة وروابط المواقع الرسمية.", en: "Universities in China, Turkey and Malaysia: city, type, documented fees and official website links." } },
    { r: "countries", special: true, ico: "🌏", name: { ar: "الدول", en: "Countries" },
      tile: { ar: "الصين وتركيا وماليزيا والمجر", en: "China, Turkey, Malaysia and Hungary" },
      sub: { ar: "الدول والمدن الدراسية: ماذا تقدّم كل وجهة وما المتاح فيها على المنصة.", en: "Study countries and cities: what each destination offers and what is available on the platform." } },
    { r: "majors", kind: "major", ico: "📚", name: { ar: "التخصصات", en: "Majors" },
      tile: { ar: "اختر مجالك الدراسي", en: "Choose your field" },
      sub: { ar: "نظرة عامة على أشهر التخصصات وما يناسب كلًّا منها.", en: "An overview of popular majors and what suits each." } },
    { r: "courses", special: true, ico: "▶️", name: { ar: "الدورات", en: "Courses" },
      tile: { ar: "دورات CSCA المسجّلة", en: "Recorded CSCA courses" },
      sub: { ar: "الدورات والدروس والاختبارات التجريبية في أكاديمية CSCA.", en: "Courses, lessons and mock exams in the CSCA Academy." } },
    { r: "languages", kind: "language", ico: "🗣", name: { ar: "اللغات", en: "Languages" },
      tile: { ar: "الصينية والتركية والإنجليزية", en: "Chinese, Turkish and English" },
      sub: { ar: "اللغات التي تحتاجها للدراسة: الصينية (HSK) والتركية والإنجليزية.", en: "The languages you need to study abroad: Chinese (HSK), Turkish and English." } },
    { r: "articles", kind: "article", ico: "📰", name: { ar: "المقالات", en: "Articles" },
      tile: { ar: "أدلة ونصائح للتقديم", en: "Guides and application tips" },
      sub: { ar: "مقالات وأدلة مختصرة للتحضير والتقديم.", en: "Short articles and guides for preparing and applying." } },
    { r: "services", kind: "service", ico: "🛎", name: { ar: "الخدمات", en: "Services" },
      tile: { ar: "استشارة ودعم من الفريق", en: "Advice and support from the team" },
      sub: { ar: "خدمات الدعم والاستشارة من فريق المنصة.", en: "Support and advisory services from the platform team." } },
    { r: "tests", kind: "test", ico: "📝", name: { ar: "الاختبارات", en: "Tests" },
      tile: { ar: "CSCA وHSK وIELTS وغيرها", en: "CSCA, HSK, IELTS and more" },
      sub: { ar: "الاختبارات المطلوبة للقبول والمنح، وكيف تستعد لها.", en: "The tests required for admission and scholarships, and how to prepare." } },
    { r: "jobs", kind: "job", ico: "💼", name: { ar: "الوظائف", en: "Jobs" },
      tile: { ar: "فرص العمل والتدريب", en: "Work and training opportunities" },
      sub: { ar: "فرص العمل والتدريب الموثوقة للطلاب والخريجين.", en: "Verified work and training opportunities for students and graduates." } },
    { r: "tools", special: true, ico: "🧮", name: { ar: "الأدوات", en: "Tools" },
      tile: { ar: "حاسبات وأدوات التقديم", en: "Calculators and application tools" },
      sub: { ar: "حاسبة المعدل وميزانية الدراسة، وروابط أدوات المنصة.", en: "GPA and budget calculators, plus the platform's application tools." } },
    { r: "cities", kind: "destination", hidden: true, ico: "📍", name: { ar: "المدن والوجهات", en: "Cities & destinations" },
      sub: { ar: "المدن والوجهات الدراسية.", en: "Study cities and destinations." } }
  ];
  function secByR(r) { return SECTIONS.filter(function (s) { return s.r === r; })[0]; }
  function secByKind(k) { return SECTIONS.filter(function (s) { return s.kind === k; })[0]; }
  function navKey(sec) { return sec.hidden ? "ex-countries" : "ex-" + sec.r; }

  var COUNTRIES = {
    CN: { flag: "🇨🇳", name: { ar: "الصين", en: "China" }, blurb: { ar: "مئات الجامعات، ومنح حكومية وإقليمية وجامعية، واختبارا CSCA وHSK.", en: "Hundreds of universities, national, provincial and university scholarships, and the CSCA and HSK tests." } },
    TR: { flag: "🇹🇷", name: { ar: "تركيا", en: "Turkey" }, blurb: { ar: "جامعات حكومية ووقفية، ومنحة Türkiye Bursları، واختبار YÖS وسنة اللغة التركية.", en: "State and foundation universities, the Türkiye Scholarships, the YÖS exam and the Turkish language year." } },
    MY: { flag: "🇲🇾", name: { ar: "ماليزيا", en: "Malaysia" }, blurb: { ar: "جامعات حكومية وخاصة وفروع لجامعات أجنبية، ومنحتا MIS وMTCP للدراسات العليا.", en: "Public and private universities, branch campuses of foreign universities, and the MIS and MTCP scholarships for postgraduate study." } },
    HU: { flag: "🇭🇺", name: { ar: "المجر", en: "Hungary" }, blurb: { ar: "منحة Stipendium Hungaricum الحكومية. تفاصيلها الكاملة في صفحة المنحة المجرية.", en: "The Stipendium Hungaricum government scholarship. Full details are on the Hungary scholarship page." } }
  };
  var CORDER = ["CN", "TR", "MY", "HU"];
  function cName(c) { return COUNTRIES[c] ? pick(COUNTRIES[c].name) : (c || ""); }

  /* الوسوم مخزّنة بالعربية؛ هذا القاموس لعرضها بالإنجليزية */
  var TAGS_EN = {
    "هندسة وتقنية": "Engineering & technology", "طب وصحة": "Medicine & health", "تربية": "Education", "زراعة": "Agriculture",
    "اقتصاد وقانون": "Economics & law", "لغات": "Languages", "قوميات": "Nationalities", "علوم البحار": "Ocean science",
    "حكومية": "Public", "خاصة": "Private", "فرع جامعة أجنبية": "Foreign branch campus", "إسلامية": "Islamic",
    "هندسة": "Engineering", "علوم": "Science", "إنسانيات": "Humanities", "طب": "Medicine", "اقتصاد": "Economics", "حاسوب": "Computing",
    "تقنية": "Technology", "شامل": "Comprehensive", "رياضيات": "Maths", "فيزياء": "Physics", "كيمياء": "Chemistry",
    "لغة صينية": "Chinese language", "صيني": "Chinese", "إنجليزي": "English", "تركي": "Turkish", "تقديم": "Applying", "جامعات": "Universities",
    "بكالوريوس": "Bachelor", "ماجستير": "Master", "دكتوراه": "PhD", "تركيا": "Turkey", "ماليزيا": "Malaysia"
  };
  function tagLabel(t) { return lang === "en" && TAGS_EN[t] ? TAGS_EN[t] : t; }

  /* ملاحظات الرسوم العامة فوق القوائم */
  var NOTES = {
    university: {
      CN: function () { return X("الرسوم في الصين: في الجامعات التي وثّقناها يتراوح البكالوريوس بالصينية بين نحو 18,000 و42,000 يوان سنويًا، والبرامج بالإنجليزية أعلى بكثير (من نحو 38,000 للطب إلى 120,000 للهندسة في بعض الجامعات). المصادر متفاوتة التاريخ، وللجامعات غير الموثقة راجع موقعها الرسمي.", "Fees in China: at the universities we documented, Chinese-taught bachelor's programmes run from about CNY 18,000 to 42,000 a year, while English-taught programmes cost much more (from about 38,000 for medicine to 120,000 for engineering at some universities). Sources vary in date; for undocumented universities check their official sites."); },
      TR: function () { return X("الرسوم في تركيا: الجامعات الحكومية تحدد رسوم الدوليين كل سنة (أدلة ثانوية غير رسمية تذكر نحو 250–1,500 دولار للبكالوريوس). الجامعات الوقفية أغلى (من نحو 18,000 إلى 36,500 دولار في الأمثلة التي وجدناها) مع إعفاءات جدارة.", "Fees in Turkey: state universities set international fees every year (unofficial secondary guides cite roughly USD 250–1,500 for bachelor's). Foundation universities cost more (about USD 18,000 to 36,500 in the examples we found) with merit waivers."); },
      MY: function () { return X("الرسوم في ماليزيا: بعض الجامعات الحكومية تنشر رسوم البرنامج كاملًا لا للسنة (مثل جامعة ملايا)، بينما تنشر الخاصة وفروع الجامعات الأجنبية رسومًا سنوية (مثال: الهندسة المدنية في هيريوت وات ماليزيا نحو 24,060 رينغت سنويًا).", "Fees in Malaysia: some public universities publish the fee for the whole programme rather than per year (for example Universiti Malaya), while private universities and branch campuses publish annual fees (for example Civil Engineering at Heriot-Watt Malaysia about RM 24,060 a year)."); }
    },
    scholarship: {
      "": function () { return X("تواريخ التقديم المذكورة في أغلب البطاقات هي لدورة 2026 وقد انتهت — راجع الموقع الرسمي لمعرفة موعد الدورة القادمة.", "Most deadlines shown are for the 2026 round and have passed — check the official site for the next round."); }
    }
  };
  function notesHtml(kind, c) {
    var n = NOTES[kind]; if (!n) return "";
    var list = c ? (n[c] ? [n[c]] : []) : (n[""] ? [n[""]] : Object.keys(n).map(function (k) { return n[k]; }));
    if (!list.length) return "";
    var body = list.map(function (f) { return "<p style='margin:0 0 6px'>ℹ " + esc(f()) + "</p>"; }).join("");
    return list.length > 1
      ? '<details class="mep-note ex-notes"><summary>' + X("ℹ ملاحظات عن الرسوم في كل دولة (اضغط للعرض)", "ℹ Notes on fees in each country (tap to view)") + "</summary>" + body + "</details>"
      : '<div class="mep-note">' + body + "</div>";
  }

  /* روابط داخل أكاديمية CSCA (المسارات المخزّنة تبدأ بـ #/) */
  function linkOf(it) {
    var u = it.url || "";
    if (!u) return null;
    if (u === "wa") return { href: "https://wa.me/" + WA, ext: true, label: X("تواصل عبر واتساب", "Chat on WhatsApp") };
    if (u.charAt(0) === "#") return { href: "../csca/" + u, ext: false, label: X("افتح في الأكاديمية", "Open in the academy") };
    if (!/^https?:\/\//i.test(u)) return null;
    var rest = u.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""), host = rest.split("/")[0];
    return { href: u, ext: true, label: host };
  }
  function linkBtn(it, cls) {
    var l = linkOf(it); if (!l) return "";
    return '<a class="mep-btn ' + (cls == null ? "ghost sm" : cls) + '" href="' + esc(l.href) + '"' + (l.ext ? ' target="_blank" rel="noopener noreferrer"' : "") + ">" + esc(l.label) + (l.ext ? " ↗" : " ←") + "</a>";
  }

  /* ---------- طبقة البيانات ---------- */
  var ITEMS = null, SRC = "seed", loading = null;
  function api(path, opts) {
    opts = opts || {};
    var h = { apikey: CFG.supabaseAnonKey };
    if (opts.json) h["Content-Type"] = "application/json";
    if (opts.prefer) h.Prefer = opts.prefer;
    var ctl = ("AbortController" in window) ? new AbortController() : null;
    var to = ctl ? setTimeout(function () { ctl.abort(); }, opts.timeout || 4500) : null;
    return fetch(CFG.supabaseUrl + "/rest/v1/" + path, { method: opts.method || "GET", headers: h, body: opts.body, signal: ctl ? ctl.signal : undefined })
      .then(function (r) { if (to) clearTimeout(to); return r; }, function (e) { if (to) clearTimeout(to); throw e; });
  }
  function haveDb() { return !!(CFG.supabaseUrl && CFG.supabaseAnonKey && window.fetch); }
  function byPos(a, b) { return (a.position || 0) - (b.position || 0); }
  function load() {
    if (loading) return loading;
    loading = new Promise(function (resolve) {
      var seed = (window.MEEP_CATALOG_SEED || []).map(function (r) { var o = {}; for (var k in r) o[k] = r[k]; o.id = r.kind + ":" + r.slug; if (o.published == null) o.published = true; return o; });
      ITEMS = seed.sort(byPos); SRC = "seed";
      if (!haveDb()) return resolve(ITEMS);
      api("catalog_items?select=*&published=eq.true&order=position.asc&limit=2000")
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (rows) { if (rows && rows.length) { ITEMS = rows.sort(byPos); SRC = "db"; } resolve(ITEMS); })
        .catch(function () { resolve(ITEMS); });
    });
    return loading;
  }
  function live(items) { return items.filter(function (i) { return i.published !== false; }); }

  /* ---------- المفضلة (على الجهاز فقط) ---------- */
  function favKey() { var u = M.sessUser(); return "mep-ex-favs" + (u ? ":" + u.sub : ""); }
  function favs() { var f = LS.get(favKey(), {}); return f && typeof f === "object" ? f : {}; }
  function fkey(it) { return it.kind + ":" + it.slug; }
  function toggleFav(k) { var f = favs(); if (f[k]) delete f[k]; else f[k] = 1; LS.set(favKey(), f); return !!f[k]; }

  /* ---------- أدوات العرض ---------- */
  function itemHref(it) { var s = secByKind(it.kind); return "#/" + (s ? s.r : "universities") + "/" + encodeURIComponent(it.slug); }
  function cityLabel(it) { var m = it.meta || {}; return (lang === "ar" && m.cityAr) || it.city || ""; }
  var SUBKINDS = { university: 1, destination: 1, scholarship: 1, test: 1, language: 1, major: 1 };
  function subTitle(it) {
    if (!SUBKINDS[it.kind]) return "";
    var t = it.title || {}, out = [];
    if (lang === "en") { if (t.zh) out.push(t.zh); if (t.ar) out.push(t.ar); } else { if (t.en) out.push(t.en); if (t.zh) out.push(t.zh); }
    return out.join(" · ");
  }
  function bodyHtml(txt) {
    var lines = String(txt || "").split("\n"), out = "", ul = false;
    lines.forEach(function (l) {
      if (/^\s*-\s+/.test(l)) { if (!ul) { out += "<ul>"; ul = true; } out += "<li>" + esc(l.replace(/^\s*-\s+/, "")) + "</li>"; }
      else { if (ul) { out += "</ul>"; ul = false; } if (l.trim()) out += "<p>" + esc(l) + "</p>"; }
    });
    return out + (ul ? "</ul>" : "");
  }
  function tagsHtml(it) {
    return (it.tags || []).length ? '<div class="ex-tags">' + it.tags.map(function (t) { return "<span>" + esc(tagLabel(t)) + "</span>"; }).join("") + "</div>" : "";
  }
  function norm(s) {
    return String(s == null ? "" : s).toLowerCase().replace(/[ً-ٰٟـ]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه");
  }
  function vals(o) { return o ? Object.keys(o).map(function (k) { return o[k]; }).join(" ") : ""; }
  function searchText(i) {
    return i._s || (i._s = norm([vals(i.title), vals(i.summary), i.city || "", (i.meta && (i.meta.cityAr || i.meta.cityZh)) || "", COUNTRIES[i.country] ? vals(COUNTRIES[i.country].name) : "", (i.tags || []).join(" ")].join(" ")));
  }
  function banner(title, sub) {
    return '<section class="mep-banner"><h2>' + esc(title) + "</h2>" + (sub ? "<p>" + esc(sub) + "</p>" : "") + "</section>";
  }
  function crumbs() {
    var p = Array.prototype.slice.call(arguments);
    return '<div class="ex-crumbs"><a href="../index.html">' + X("الرئيسية", "Home") + '</a> / <a href="#/">' + X("استكشف", "Explore") + "</a>" + (p.length ? " / " + p.join(" / ") : "") + "</div>";
  }
  function secLink(s) { return '<a href="#/' + s.r + '">' + esc(pick(s.name)) + "</a>"; }
  function loadingHtml() { return '<div class="mep-wrap ex-wrap"><p class="ex-count">…</p></div>'; }
  function infoLinks(list) {
    return '<div class="ex-links">' + list.map(function (l) {
      return '<a class="ex-link" href="' + esc(l[2]) + '"><b><i>' + l[0] + "</i>" + esc(pick(l[1])) + "</b><span>" + esc(pick(l[3])) + "</span></a>";
    }).join("") + "</div>";
  }

  /* ---------- بطاقة عنصر ---------- */
  function cardRows(it) {
    var m = it.meta || {}, c = COUNTRIES[it.country], r = [];
    if (it.city) r.push([X("المدينة", "City"), "📍 " + cityLabel(it)]);
    if (c && it.kind !== "destination") r.push([X("الدولة", "Country"), c.flag + " " + pick(c.name)]);
    if (m.tuition) r.push([X("الرسوم", "Tuition"), "💰 " + clip(pick(m.tuition), 80)]);
    else if (m.stipend) r.push([X("المخصص الشهري", "Monthly stipend"), "💰 " + clip(pick(m.stipend), 80)]);
    else if (m.coverage) r.push([X("التغطية", "Coverage"), clip(pick(m.coverage), 80)]);
    if (m.deadline) r.push([X("الموعد", "Deadline"), "📅 " + clip(pick(m.deadline), 60)]);
    return r;
  }
  function cardHtml(it, showKind) {
    var s = secByKind(it.kind), href = itemHref(it), on = !!favs()[fkey(it)], sub = subTitle(it), rows = cardRows(it);
    return '<article class="mep-card ex-card">' +
      '<div class="mep-card-head"><div><h3><a href="' + esc(href) + '">' + esc(pick(it.title)) + "</a>" + (sub ? '<span class="en">' + esc(sub) + "</span>" : "") + "</h3></div>" +
      (s && showKind ? '<span class="ex-badge">' + s.ico + " " + esc(pick(s.name)) + "</span>" : "") + "</div>" +
      '<div class="mep-card-body">' +
      (rows.length ? '<ul class="mep-rows">' + rows.map(function (r) { return '<li><span class="k">' + esc(r[0]) + '</span><span class="v">' + esc(r[1]) + "</span></li>"; }).join("") + "</ul>" : "") +
      '<p class="ex-sum">' + esc(pick(it.summary)) + "</p>" + tagsHtml(it) +
      '<div class="mep-card-foot"><a class="mep-btn" href="' + esc(href) + '">' + (it.kind === "article" ? X("اقرأ", "Read") : X("التفاصيل", "Details")) + " ←</a>" +
      '<button type="button" class="mep-fav' + (on ? " on" : "") + '" data-fav="' + esc(fkey(it)) + '" aria-pressed="' + (on ? "true" : "false") + '" aria-label="' + esc(X("حفظ في المفضلة", "Save")) + '">' + (on ? "❤" : "♡") + "</button>" +
      linkBtn(it) + "</div></div></article>";
  }
  function wireFavs(root, onChange) {
    $$("[data-fav]", root).forEach(function (b) {
      b.addEventListener("click", function () {
        var on = toggleFav(b.getAttribute("data-fav"));
        b.classList.toggle("on", on); b.textContent = on ? "❤" : "♡"; b.setAttribute("aria-pressed", on ? "true" : "false");
        if (onChange) onChange();
      });
    });
  }

  /* ---------- العرض داخل الصفحة + التنقل ---------- */
  var TOKEN = 0, TOP = false;
  function setActive(key) {
    $$(".mep-nav a").forEach(function (a) { a.classList.toggle("active", !!key && a.getAttribute("data-nav") === key); });
    var act = $(".mep-nav a.active");
    if (act && act.scrollIntoView) { try { act.scrollIntoView({ block: "nearest", inline: "center" }); } catch (e) {} }
  }
  function paint(tok, o) {
    if (tok !== TOKEN) return;
    var main = document.getElementById("mepMain");
    main.innerHTML = o.html;
    document.title = o.title + " | " + SITE;
    setActive(o.nav || "");
    if (o.wire) o.wire(main);
    if (TOP) { TOP = false; window.scrollTo(0, 0); }
  }
  function notFoundToHub(tok) { return vHub(tok, new URLSearchParams()); }

  /* ---------- الصفحة الرئيسية لقسم استكشف ---------- */
  function vHub(tok, qs) {
    return load().then(function (items) {
      var lv = live(items), counts = {}, byC = {};
      lv.forEach(function (i) { counts[i.kind] = (counts[i.kind] || 0) + 1; if (i.country) byC[i.country] = (byC[i.country] || 0) + 1; });
      var tiles = SECTIONS.filter(function (s) { return !s.hidden; }).map(function (s) {
        var n = s.kind ? (counts[s.kind] || 0) : 0;
        var small = s.kind ? (n ? num(n) + " · " : "") + pick(s.tile) : pick(s.tile);
        return '<a class="ex-tile" href="#/' + s.r + '"><span class="ico">' + s.ico + '</span><span class="tx"><b>' + esc(pick(s.name)) + "</b><small>" + esc(small) + "</small></span></a>";
      }).join("");
      var ctiles = CORDER.filter(function (c) { return byC[c]; }).map(function (c) {
        return '<a class="ex-tile" href="#/country/' + c + '"><span class="ico">' + COUNTRIES[c].flag + '</span><span class="tx"><b>' + esc(cName(c)) + "</b><small>" + esc(num(byC[c]) + " " + X("عنصر", "items")) + "</small></span></a>";
      }).join("");
      var html = banner(X("استكشف", "Explore"), X("الجامعات والمنح والدول والتخصصات والدورات والاختبارات في مكان واحد — الصين وتركيا وماليزيا.", "Universities, scholarships, countries, majors, courses and tests in one place — China, Turkey and Malaysia.")) +
        '<div class="mep-wrap ex-wrap">' + crumbs() +
        '<div class="mep-tools"><input type="search" id="exq" placeholder="' + esc(X("ابحث في كل الأقسام: جامعة، منحة، مدينة، تخصص…", "Search everything: university, scholarship, city, major…")) + '" value="' + esc(qs.get("q") || "") + '" autocomplete="off"></div>' +
        '<div id="exRes"></div>' +
        '<div id="exBrowse"><h2 class="ex-h">' + X("تصفّح حسب القسم", "Browse by section") + '</h2><div class="ex-tiles">' + tiles + "</div>" +
        (ctiles ? '<h2 class="ex-h">' + X("تصفّح حسب الدولة", "Browse by country") + '</h2><div class="ex-tiles">' + ctiles + "</div>" : "") + "</div>" +
        '<p class="mep-note">' + esc(X("تنبيه: المعلومات هنا تعريفية، وبعضها من مصادر غير رسمية. تحقّق من الرسوم والمواعيد والشروط من المواقع الرسمية قبل التقديم. لا تَعِد المنصة بقبول مضمون.", "Note: the information here is introductory and some comes from unofficial sources. Verify fees, deadlines and requirements on the official sites before applying. The platform does not promise guaranteed admission.")) + "</p></div>";
      paint(tok, { nav: "", title: X("استكشف", "Explore"), html: html, wire: function (root) {
        var q = $("#exq", root), box = $("#exRes", root), br = $("#exBrowse", root);
        function draw() {
          var v = norm(q.value.trim());
          br.hidden = !!v;
          if (!v) { box.innerHTML = ""; return; }
          var rows = lv.filter(function (i) { return searchText(i).indexOf(v) > -1; });
          box.innerHTML = '<p class="ex-count">' + (rows.length ? X("النتائج: ", "Results: ") + num(rows.length) + (rows.length > 30 ? X(" (يعرض أول 30)", " (showing first 30)") : "") : "") + "</p>" +
            (rows.length ? '<div class="ex-grid">' + rows.slice(0, 30).map(function (i) { return cardHtml(i, true); }).join("") + "</div>" : '<div class="mep-empty ex-empty"><div class="big">🔎</div><p>' + esc(X("لا توجد نتائج مطابقة.", "No matching results.")) + "</p></div>");
          wireFavs(box);
        }
        q.addEventListener("input", draw);
        if (q.value) draw();
      } });
    });
  }

  /* ---------- قوائم الأقسام ---------- */
  var ST = {};
  function stOf(kind) { return ST[kind] || (ST[kind] = { q: "", tag: "", c: "", city: "", n: PAGE }); }

  /* روابط تربط القوائم بأدوات المنصة الحالية: extraTop أعلى القائمة (التدرّب على الاختبارات)، وextraBottom أسفلها */
  function extraBottom(kind) {
    if (kind === "scholarship") return infoLinks([
      ["🧭", { ar: "مساعد اختيار المنحة", en: "Scholarship finder" }, "../opportunities/index.html#finder", { ar: "ثلاثة أسئلة وتظهر لك الفرص الأنسب", en: "Three questions to find the best fit" }],
      ["🎯", { ar: "الفرص والمنح المعتمدة", en: "Verified opportunities" }, "../opportunities/", { ar: "فرص بمواعيد وروابط تقديم رسمية", en: "Opportunities with deadlines and official apply links" }],
      ["📋", { ar: "ملف المنحة", en: "Scholarship file" }, "../opportunities/file-prep.html", { ar: "قائمة تفاعلية لتجهيز وثائقك", en: "An interactive checklist for your documents" }],
      ["⚖️", { ar: "مقارنة المنح", en: "Compare scholarships" }, "../opportunities/compare.html", { ar: "قارن بين منحتين أو ثلاث", en: "Compare two or three scholarships" }]
    ]);
    if (kind === "university") return infoLinks([
      ["🗺️", { ar: "خريطة الجامعات", en: "Universities map" }, "../opportunities/map.html", { ar: "اضغط على مدينة لترى جامعاتها", en: "Tap a city to see its universities" }],
      ["🎓", { ar: "منح البكالوريوس", en: "Bachelor scholarships" }, "../opportunities/bachelor.html", { ar: "المنح المتاحة بمواعيدها", en: "Available scholarships and deadlines" }],
      ["🛡", { ar: "منح الدراسات العليا", en: "Graduate scholarships" }, "../opportunities/graduate.html", { ar: "ماجستير ودكتوراه", en: "Master's and PhD" }]
    ]);
    if (kind === "major") return infoLinks([
      ["🧭", { ar: "مساعد اختيار المنحة", en: "Scholarship finder" }, "../opportunities/index.html#finder", { ar: "يقترح عليك منحًا وجامعات حسب تخصصك", en: "Suggests scholarships and universities for your major" }]
    ]);
    if (kind === "language") return infoLinks([
      ["🏮", { ar: "برامج اللغة الصينية", en: "Chinese language programs" }, "../opportunities/china-language.html", { ar: "برامج سنة اللغة وتواريخ التقديم", en: "Language-year programs and deadlines" }],
      ["中", { ar: "تعلّم الصينية في الأكاديمية", en: "Learn Chinese in the academy" }, "../csca/#/subject/chinese", { ar: "دروس وبنك أسئلة ومفردات وبينيين", en: "Lessons, questions, vocabulary and pinyin" }]
    ]);
    return "";
  }
  function extraTop(kind) {
    if (kind === "test") return '<h2 class="ex-h">' + X("تدرّب الآن", "Practise now") + "</h2>" + infoLinks([
      ["⏱", { ar: "اختبارات المحاكاة CSCA", en: "CSCA mock exams" }, "../csca/#/mocks", { ar: "اختبارات بزمن حقيقي مع تصحيح فوري", en: "Timed exams with instant marking" }],
      ["🧠", { ar: "بنك أسئلة CSCA", en: "CSCA question bank" }, "../csca/#/bank", { ar: "رياضيات وفيزياء وكيمياء ولغة صينية", en: "Maths, physics, chemistry and Chinese" }],
      ["📘", { ar: "امتحان التبادل الثقافي", en: "Cultural exchange exam" }, "../exchange-exam/", { ar: "أسئلة سابقة محلولة وامتحانات تجريبية", en: "Solved past papers and practice exams" }]
    ]) + '<h2 class="ex-h">' + X("الاختبارات الدولية", "International tests") + "</h2>";
    return "";
  }
  function emptyList(sec, any) {
    if (sec.kind === "job" && !any) {
      return '<div class="mep-empty ex-empty"><div class="big">💼</div><p>' + esc(X("لا توجد وظائف أو فرص تدريب منشورة حاليًا. نضيف هنا الفرص الموثوقة فور التحقق منها من مصدرها.", "No jobs or training opportunities are published right now. We add verified opportunities here as soon as we confirm them with their source.")) + '</p><a class="mep-btn ghost" href="https://wa.me/' + esc(WA) + "?text=" + encodeURIComponent(X("أرغب بمعرفة فرص العمل والتدريب المتاحة", "I would like to know about available work and training opportunities")) + '" target="_blank" rel="noopener noreferrer">' + X("اسألنا عبر واتساب", "Ask us on WhatsApp") + " ↗</a></div>";
    }
    return '<div class="mep-empty ex-empty"><div class="big">🗂️</div><p>' + esc(any ? X("لا توجد نتائج مطابقة.", "No matching results.") : X("لا يوجد محتوى منشور في هذا القسم حاليًا.", "Nothing is published in this section yet.")) + "</p></div>";
  }

  function vList(tok, sec, qs) {
    var kind = sec.kind, st = stOf(kind);
    var pc = qs ? qs.get("c") : null;
    if (pc !== null) { st.c = COUNTRIES[pc] ? pc : ""; st.city = ""; st.tag = ""; st.n = PAGE; }
    return load().then(function (items) {
      if (tok !== TOKEN) return;
      var all = live(items).filter(function (i) { return i.kind === kind; });
      var countries = CORDER.filter(function (c) { return all.some(function (i) { return i.country === c; }); });
      if (st.c && countries.indexOf(st.c) < 0) st.c = "";
      var inC = all.filter(function (i) { return !st.c || i.country === st.c; });
      var freq = {}; inC.forEach(function (i) { (i.tags || []).forEach(function (t) { freq[t] = (freq[t] || 0) + 1; }); });
      var tags = Object.keys(freq).sort(function (a, b) { return freq[b] - freq[a]; }).slice(0, 12);
      if (st.tag && tags.indexOf(st.tag) < 0) st.tag = "";
      var cities = uniq(inC.map(function (i) { return i.city; }).filter(Boolean)).sort();
      if (st.city && cities.indexOf(st.city) < 0) st.city = "";
      function cityOpt(c) { var it = inC.filter(function (i) { return i.city === c; })[0]; return it ? cityLabel(it) : c; }
      var showTools = all.length > 6;
      var html = banner(pick(sec.name), pick(sec.sub)) + '<div class="mep-wrap ex-wrap">' + crumbs(esc(pick(sec.name))) +
        extraTop(kind) +
        (showTools ? '<div class="mep-tools"><input type="search" id="exq" placeholder="' + esc(X("ابحث…", "Search…")) + '" value="' + esc(st.q) + '" autocomplete="off">' +
          (cities.length > 8 ? '<select id="excity" aria-label="' + esc(X("المدينة", "City")) + '"><option value="">' + X("كل المدن", "All cities") + "</option>" + cities.map(function (c) { return '<option value="' + esc(c) + '"' + (st.city === c ? " selected" : "") + ">" + esc(cityOpt(c)) + "</option>"; }).join("") + "</select>" : "") + "</div>" : "") +
        (countries.length > 1 ? '<div class="ex-chips" id="exctry"><button type="button" class="mep-chip' + (st.c ? "" : " on") + '" data-c="">' + X("كل الدول", "All countries") + "</button>" + countries.map(function (c) { return '<button type="button" class="mep-chip' + (st.c === c ? " on" : "") + '" data-c="' + c + '">' + COUNTRIES[c].flag + " " + esc(cName(c)) + "</button>"; }).join("") + "</div>" : "") +
        (tags.length > 1 && showTools ? '<div class="ex-chips" id="extags"><button type="button" class="mep-chip' + (st.tag ? "" : " on") + '" data-t="">' + X("الكل", "All") + "</button>" + tags.map(function (t) { return '<button type="button" class="mep-chip' + (st.tag === t ? " on" : "") + '" data-t="' + esc(t) + '">' + esc(tagLabel(t)) + "</button>"; }).join("") + "</div>" : "") +
        (kind === "university" || kind === "scholarship" ? notesHtml(kind, st.c) : "") +
        '<p class="ex-count" id="excount"></p><div id="exlist" class="ex-grid"></div><div class="ex-more"><button type="button" class="mep-btn ghost" id="exmore" hidden></button></div>' +
        (extraBottom(kind) ? '<h2 class="ex-h">' + X("روابط مفيدة", "Useful links") + "</h2>" + extraBottom(kind) : "") + "</div>";
      paint(tok, { nav: navKey(sec), title: pick(sec.name), html: html, wire: function (root) {
        function draw() {
          var q = norm(st.q.trim());
          var rows = inC.filter(function (i) { return (!st.tag || (i.tags || []).indexOf(st.tag) > -1) && (!st.city || i.city === st.city) && (!q || searchText(i).indexOf(q) > -1); });
          $("#exlist", root).innerHTML = rows.length ? rows.slice(0, st.n).map(function (i) { return cardHtml(i); }).join("") : "";
          if (!rows.length) $("#exlist", root).innerHTML = '<div style="grid-column:1/-1">' + emptyList(sec, all.length > 0) + "</div>";
          $("#excount", root).textContent = rows.length ? X("يعرض ", "Showing ") + num(Math.min(st.n, rows.length)) + X(" من ", " of ") + num(rows.length) : "";
          var more = $("#exmore", root), left = rows.length - st.n;
          more.hidden = left <= 0; more.textContent = X("عرض المزيد", "Show more") + " (" + num(Math.max(0, left)) + ")";
          more.onclick = function () { st.n += PAGE; draw(); };
          wireFavs($("#exlist", root));
        }
        function rerender() { vList(TOKEN, sec, null); }
        var q = $("#exq", root); if (q) q.addEventListener("input", function (e) { st.q = e.target.value; st.n = PAGE; draw(); });
        var cs = $("#excity", root); if (cs) cs.addEventListener("change", function (e) { st.city = e.target.value; st.n = PAGE; draw(); });
        $$("#exctry [data-c]", root).forEach(function (b) { b.addEventListener("click", function () { st.c = b.getAttribute("data-c"); st.city = ""; st.tag = ""; st.n = PAGE; try { history.replaceState(null, "", "#/" + sec.r + (st.c ? "?c=" + st.c : "")); } catch (e) {} rerender(); }); });
        $$("#extags [data-t]", root).forEach(function (b) { b.addEventListener("click", function () { st.tag = b.getAttribute("data-t"); st.n = PAGE; rerender(); }); });
        draw();
      } });
    });
  }

  /* ---------- صفحة عنصر ---------- */
  var FACTS = [["tuition", X("الرسوم", "Tuition")], ["coverage", X("ما تغطيه", "Coverage")], ["stipend", X("المخصص الشهري", "Monthly stipend")], ["scholarships", X("المنح المتاحة", "Scholarships")], ["deadline", X("موعد التقديم", "Deadline")]];
  function factsHtml(it) {
    var m = it.meta || {};
    var rows = FACTS.filter(function (f) { return m[f[0]]; }).map(function (f) { return "<div><dt>" + esc(f[1]) + "</dt><dd>" + esc(pick(m[f[0]])) + "</dd></div>"; }).join("");
    var src = (m.sources || []).filter(function (u) { return /^https?:\/\//i.test(u); }).map(function (u) {
      return '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(u.replace(/^https?:\/\/(www\.)?/, "").split("/")[0]) + " ↗</a>";
    }).join(" · ");
    var noFee = it.kind === "university" && !m.tuition ? '<p class="mep-note" style="margin:0 0 4px">ℹ ' + esc(X("لا تتوفر لدينا رسوم موثقة لهذه الجامعة بعد. راجع صفحة القبول الدولي في موقعها الرسمي.", "We do not have documented fees for this university yet. Check the international admissions page on its official site.")) + "</p>" : "";
    if (!rows) return noFee ? '<section class="mep-section">' + noFee + "</section>" : "";
    return '<section class="mep-section"><h3>' + X("الرسوم والتفاصيل", "Fees and details") + '</h3><dl class="ex-facts">' + rows + "</dl>" +
      (m.caution ? '<p class="mep-note">⚠ ' + esc(pick(m.caution)) + "</p>" : "") + noFee +
      (src ? '<p class="ex-src">' + X("المصادر", "Sources") + (m.asof ? " — " + esc(m.asof) : "") + ": " + src + "</p>" : "") + "</section>";
  }
  function srcOnly(it) {
    var m = it.meta || {};
    var src = (m.sources || []).filter(function (u) { return /^https?:\/\//i.test(u); });
    return src.length && !FACTS.some(function (f) { return m[f[0]]; }) ? '<p class="ex-src">' + X("المصادر", "Sources") + ": " + src.map(function (u) { return '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(u.replace(/^https?:\/\/(www\.)?/, "").split("/")[0]) + " ↗</a>"; }).join(" · ") + "</p>" : "";
  }

  function requestForm(it) {
    return '<section class="mep-section"><h3>' + X("أرسل طلبك", "Send a request") + '</h3><form class="ex-form" id="exreq" novalidate>' +
      '<label>' + X("الاسم", "Name") + '<input name="name" required maxlength="120" autocomplete="name"></label>' +
      '<label>' + X("واتساب أو بريد للتواصل", "WhatsApp or email") + '<input name="contact" required maxlength="160" autocomplete="off"></label>' +
      '<label>' + X("رسالتك (اختياري)", "Your message (optional)") + '<textarea name="message" rows="3" maxlength="2000"></textarea></label>' +
      '<input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<div><button class="mep-btn" type="submit">' + X("إرسال", "Send") + '</button></div><p class="ex-msg" id="exmsg" role="status"></p></form>' +
      '<p class="ex-src">' + esc(X("بإرسالك الطلب توافق على أن نتواصل معك عبر الوسيلة التي كتبتها.", "By sending this request you agree that we contact you using the details you entered.")) + "</p></section>";
  }
  function wireRequest(root, it) {
    var f = $("#exreq", root); if (!f) return;
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var out = $("#exmsg", root), btn = $("button[type=submit]", f);
      function say(t, err) { out.textContent = t; out.className = "ex-msg" + (err ? " err" : ""); }
      var name = f.name.value.trim(), contact = f.contact.value.trim();
      if (f.website.value) { say("✓ " + X("تم.", "Done.")); return; }              /* حقل الفخّ: لا يملؤه إلا الآلات */
      if (!name || !contact) { say(X("اكتب اسمك ووسيلة التواصل.", "Please enter your name and contact details."), true); return; }
      if (!haveDb()) { say(X("الخدمة غير متصلة الآن، تواصل عبر واتساب.", "Not connected right now; please use WhatsApp."), true); return; }
      btn.disabled = true;
      api("service_requests", { method: "POST", json: true, prefer: "return=minimal", body: JSON.stringify({ name: name, contact: contact, message: f.message.value.trim() || null, item_slug: it.slug }) })
        .then(function (r) {
          if (!r.ok) throw new Error("http " + r.status);
          f.reset(); say("✓ " + X("وصلنا طلبك وسنتواصل معك.", "Request received, we will contact you."));
        })
        .catch(function () { say(X("تعذّر الإرسال، حاول لاحقًا أو تواصل عبر واتساب.", "Could not send; please try later or use WhatsApp."), true); })
        .then(function () { setTimeout(function () { btn.disabled = false; }, 4000); });
    });
  }

  function vItem(tok, sec, slug) {
    return load().then(function (items) {
      if (tok !== TOKEN) return;
      var it = live(items).filter(function (i) { return i.kind === sec.kind && i.slug === slug; })[0];
      if (!it) return vList(tok, sec, null);
      var c = COUNTRIES[it.country], on = !!favs()[fkey(it)], sub = subTitle(it);
      var related = live(items).filter(function (i) { return i.kind === it.kind && i.slug !== it.slug && i.country === it.country; }).slice(0, 3);
      var l = linkOf(it);
      var needForm = it.kind === "service" && (it.url === "wa" || !it.url);
      var html = banner(pick(sec.name), "") + '<div class="mep-wrap ex-wrap">' + crumbs(secLink(sec), esc(clip(pick(it.title), 60))) +
        '<section class="mep-hero-card"><span class="badge2">' + sec.ico + " " + esc(pick(sec.name)) + (it.city ? " · " + esc(cityLabel(it)) : "") + (c ? " · " + c.flag + " " + esc(cName(it.country)) : "") + "</span>" +
        "<h2>" + esc(pick(it.title)) + "</h2>" + (sub ? '<p class="ex-hero-sub">' + esc(sub) + "</p>" : "") + "<p>" + esc(pick(it.summary)) + "</p></section>" +
        '<div class="ex-detail">' + factsHtml(it) +
        (it.body ? '<section class="mep-section ex-body">' + bodyHtml(pick(it.body)) + srcOnly(it) + "</section>" : "") +
        (it.tags && it.tags.length ? '<div>' + tagsHtml(it) + "</div>" : "") +
        '<div class="ex-actions">' + (l ? linkBtn(it, "") : "") +
        '<button type="button" class="mep-btn ghost" id="exfav">' + (on ? "❤ " + X("محفوظ", "Saved") : "♡ " + X("احفظ", "Save")) + "</button>" +
        '<a class="mep-btn ghost" href="#/' + sec.r + '">← ' + esc(pick(sec.name)) + "</a></div>" +
        (needForm ? requestForm(it) : "") +
        '<p class="mep-note">' + esc(X("المعلومات تعريفية وقد تتغير؛ تحقّق من الموقع الرسمي قبل أي قرار أو دفع. لا تَعِد المنصة بقبول مضمون.", "The information is introductory and may change; check the official site before any decision or payment. The platform does not promise guaranteed admission.")) + "</p>" +
        (related.length ? '<h2 class="ex-h">' + X("المزيد", "More") + '</h2><div class="ex-grid">' + related.map(function (i) { return cardHtml(i); }).join("") + "</div>" : "") +
        "</div></div>";
      paint(tok, { nav: navKey(sec), title: pick(it.title), html: html, wire: function (root) {
        $("#exfav", root).addEventListener("click", function () { toggleFav(fkey(it)); vItem(TOKEN, sec, slug); });
        wireFavs(root);
        wireRequest(root, it);
      } });
    });
  }

  /* ---------- الدول ---------- */
  function vCountries(tok) {
    return load().then(function (items) {
      if (tok !== TOKEN) return;
      var lv = live(items);
      function n(c, k) { return lv.filter(function (i) { return i.country === c && i.kind === k; }).length; }
      var cards = CORDER.filter(function (c) { return lv.some(function (i) { return i.country === c; }); }).map(function (c) {
        var links = SECTIONS.filter(function (s) { return s.kind && n(c, s.kind); }).map(function (s) {
          return '<a href="#/' + s.r + "?c=" + c + '">' + s.ico + " " + esc(pick(s.name)) + " (" + num(n(c, s.kind)) + ")</a>";
        }).join("");
        return '<article class="mep-card ex-card"><div class="mep-card-head"><div><h3><a href="#/country/' + c + '">' + COUNTRIES[c].flag + " " + esc(cName(c)) + '</a><span class="en">' + esc(lang === "en" ? COUNTRIES[c].name.ar : COUNTRIES[c].name.en) + "</span></h3></div></div>" +
          '<div class="mep-card-body"><p class="ex-sum" style="-webkit-line-clamp:6">' + esc(pick(COUNTRIES[c].blurb)) + '</p><div class="ex-country-links">' + links + "</div>" +
          '<div class="mep-card-foot"><a class="mep-btn" href="#/country/' + c + '">' + X("افتح الدولة", "Open country") + " ←</a></div></div></article>";
      }).join("");
      var dest = lv.filter(function (i) { return i.kind === "destination"; });
      var sec = secByR("countries");
      var html = banner(pick(sec.name), pick(sec.sub)) + '<div class="mep-wrap ex-wrap">' + crumbs(esc(pick(sec.name))) +
        '<div class="ex-grid">' + cards + "</div>" +
        (dest.length ? '<h2 class="ex-h">' + X("المدن والوجهات", "Cities and destinations") + '</h2><div class="ex-grid">' + dest.map(function (i) { return cardHtml(i); }).join("") + "</div>" : "") +
        infoLinks([["🗺️", { ar: "خريطة الجامعات التفاعلية", en: "Interactive universities map" }, "../opportunities/map.html", { ar: "اضغط على مدينة لترى جامعاتها ومنحها", en: "Tap a city to see its universities and scholarships" }],
          ["🇭🇺", { ar: "المنحة المجرية", en: "Hungary scholarship" }, "../opportunities/hungary.html", { ar: "Stipendium Hungaricum بالتفصيل", en: "Stipendium Hungaricum in detail" }],
          ["🇰🇿", { ar: "المنحة الكازاخستانية", en: "Kazakhstan scholarship" }, "../opportunities/kazakhstan.html", { ar: "550 مقعدًا سنويًا", en: "550 seats a year" }]]) + "</div>";
      paint(tok, { nav: "ex-countries", title: pick(sec.name), html: html, wire: function (root) { wireFavs(root); } });
    });
  }
  function vCountry(tok, code) {
    var c = COUNTRIES[code];
    if (!c) return vCountries(tok);
    return load().then(function (items) {
      if (tok !== TOKEN) return;
      var lv = live(items).filter(function (i) { return i.country === code; });
      var tiles = SECTIONS.filter(function (s) { return s.kind; }).map(function (s) {
        var n = lv.filter(function (i) { return i.kind === s.kind; }).length;
        return n ? '<a class="ex-tile" href="#/' + s.r + "?c=" + code + '"><span class="ico">' + s.ico + '</span><span class="tx"><b>' + esc(pick(s.name)) + "</b><small>" + esc(num(n)) + "</small></span></a>" : "";
      }).join("");
      var sec = secByR("countries");
      var html = banner(c.flag + " " + cName(code), pick(c.blurb)) + '<div class="mep-wrap ex-wrap">' + crumbs(secLink(sec), esc(cName(code))) +
        (tiles ? '<div class="ex-tiles">' + tiles + "</div>" : '<div class="mep-empty ex-empty"><p>' + esc(X("لا يوجد محتوى منشور لهذه الدولة بعد.", "Nothing is published for this country yet.")) + "</p></div>") + "</div>";
      paint(tok, { nav: "ex-countries", title: cName(code), html: html });
    });
  }

  /* ---------- الدورات ---------- */
  function vCourses(tok) {
    var sec = secByR("courses");
    var fixed = infoLinks([
      ["▶️", { ar: "الدورات المسجّلة", en: "Recorded courses" }, "../csca/#/courses", { ar: "دورات بالفيديو مع شروحات وملفات ونقاش", en: "Video courses with explanations, files and discussion" }],
      ["⏱", { ar: "اختبارات المحاكاة", en: "Mock exams" }, "../csca/#/mocks", { ar: "اختبارات CSCA بزمن حقيقي", en: "Timed CSCA exams" }],
      ["🧠", { ar: "بنك الأسئلة", en: "Question bank" }, "../csca/#/bank", { ar: "آلاف الأسئلة مع الحل", en: "Thousands of questions with solutions" }],
      ["∑", { ar: "الرياضيات", en: "Mathematics" }, "../csca/#/subject/math", { ar: "دروس وتمارين تفاعلية", en: "Interactive lessons and exercises" }],
      ["⚛", { ar: "الفيزياء", en: "Physics" }, "../csca/#/subject/physics", { ar: "دروس وتمارين تفاعلية", en: "Interactive lessons and exercises" }],
      ["⚗", { ar: "الكيمياء", en: "Chemistry" }, "../csca/#/subject/chemistry", { ar: "دروس وتمارين تفاعلية", en: "Interactive lessons and exercises" }],
      ["中", { ar: "اللغة الصينية", en: "Chinese" }, "../csca/#/subject/chinese", { ar: "دروس ومفردات وبينيين", en: "Lessons, vocabulary and pinyin" }]
    ]);
    function page(liveHtml) {
      var html = banner(pick(sec.name), pick(sec.sub)) + '<div class="mep-wrap ex-wrap">' + crumbs(esc(pick(sec.name))) +
        liveHtml + '<h2 class="ex-h">' + X("أقسام الأكاديمية", "Academy sections") + '</h2><p class="ex-sub">' + esc(X("تفتح هذه الروابط أكاديمية CSCA. الدخول بحسابك مطلوب لحفظ تقدّمك والاشتراك في الدورات المدفوعة.", "These links open the CSCA Academy. Sign in to save your progress and to join paid courses.")) + "</p>" + fixed + "</div>";
      paint(tok, { nav: "ex-courses", title: pick(sec.name), html: html });
    }
    page("");
    if (!haveDb()) return Promise.resolve();
    return api("courses?select=id,title,subtitle,price,currency,seats_left&published=eq.true&order=position.asc&limit=50")
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (rows) {
        if (!rows || !rows.length) return;
        var cards = rows.map(function (c) {
          var price = Number(c.price) ? num(c.price) + " " + esc(c.currency || "") : X("مجاني", "Free");
          return '<article class="mep-card ex-card"><div class="mep-card-head"><div><h3><a href="../csca/#/course/' + encodeURIComponent(c.id) + '">' + esc(c.title) + "</a></h3></div><span class=\"ex-badge\">" + price + "</span></div>" +
            '<div class="mep-card-body">' + (c.subtitle ? '<p class="ex-sum">' + esc(c.subtitle) + "</p>" : "") +
            (c.seats_left != null && c.seats_left !== "" ? '<ul class="mep-rows"><li><span class="k">' + X("المقاعد المتبقية", "Seats left") + '</span><span class="v">' + esc(num(c.seats_left)) + "</span></li></ul>" : "") +
            '<div class="mep-card-foot"><a class="mep-btn" href="../csca/#/course/' + encodeURIComponent(c.id) + '">' + X("تفاصيل الدورة", "Course details") + " ←</a></div></div></article>";
        }).join("");
        page('<h2 class="ex-h">' + X("الدورات المتاحة", "Available courses") + '</h2><div class="ex-grid">' + cards + "</div>");
      })
      .catch(function () {});
  }

  /* ---------- الأدوات ---------- */
  function vTools(tok) {
    var sec = secByR("tools");
    var html = banner(pick(sec.name), pick(sec.sub)) + '<div class="mep-wrap ex-wrap">' + crumbs(esc(pick(sec.name))) +
      '<div class="ex-two" style="margin-top:20px">' +
      '<section class="mep-section"><h3>' + X("تحويل المعدل", "GPA converter") + '</h3><p class="ex-sub">' + esc(X("تحويل تقريبي بنسبة خطية. الجامعات تعتمد طرقها الخاصة، فاستخدمه للتقدير فقط.", "A rough linear conversion. Universities use their own methods, so treat it as an estimate.")) + "</p>" +
      '<div class="ex-calc"><label>' + X("النسبة المئوية", "Percentage") + '<input id="gp" type="number" inputmode="decimal" min="0" max="100" step="0.1" placeholder="85"></label>' +
      '<label>' + X("السلّم المطلوب", "Target scale") + '<select id="gs"><option value="4">4.0</option><option value="5">5.0</option></select></label></div><p class="ex-result" id="gr">—</p></section>' +
      '<section class="mep-section"><h3>' + X("تقدير ميزانية سنة دراسية", "Yearly budget estimate") + '</h3><p class="ex-sub">' + esc(X("أدخل أرقامك من المواقع الرسمية للجامعة (بنفس العملة).", "Enter figures from the university's official site (same currency).")) + "</p>" +
      '<div class="ex-calc"><label>' + X("الرسوم الدراسية للسنة", "Tuition per year") + '<input id="b1" type="number" inputmode="decimal" min="0" value="0"></label>' +
      '<label>' + X("السكن شهريًا", "Housing per month") + '<input id="b2" type="number" inputmode="decimal" min="0" value="0"></label>' +
      '<label>' + X("المعيشة شهريًا", "Living per month") + '<input id="b3" type="number" inputmode="decimal" min="0" value="0"></label>' +
      '<label>' + X("عدد الأشهر", "Months") + '<input id="b4" type="number" inputmode="numeric" min="1" max="12" value="10"></label>' +
      '<label>' + X("تذاكر وتأمين وأخرى", "Flights, insurance, other") + '<input id="b5" type="number" inputmode="decimal" min="0" value="0"></label>' +
      '<label>' + X("تغطية المنحة من الإجمالي %", "Scholarship covers % of total") + '<input id="b6" type="number" inputmode="decimal" min="0" max="100" value="0"></label></div>' +
      '<p class="ex-result" id="br">—</p></section></div>' +
      '<h2 class="ex-h">' + X("أدوات المنصة", "Platform tools") + "</h2>" + infoLinks([
        ["🧭", { ar: "مساعد اختيار المنحة", en: "Scholarship finder" }, "../opportunities/index.html#finder", { ar: "ثلاثة أسئلة وتظهر لك الفرص الأنسب", en: "Three questions to find the best fit" }],
        ["📋", { ar: "ملف المنحة", en: "Scholarship file" }, "../opportunities/file-prep.html", { ar: "قائمة تفاعلية لتجهيز وثائقك", en: "An interactive checklist for your documents" }],
        ["⚖️", { ar: "مقارنة المنح", en: "Compare scholarships" }, "../opportunities/compare.html", { ar: "الراتب والسكن واللغة وموعد الإغلاق", en: "Stipend, housing, language and deadline" }],
        ["⏰", { ar: "الرزنامة الأكاديمية", en: "Academic calendar" }, "../opportunities/calendar.html", { ar: "كل المواعيد مع تذكير على جوالك", en: "All deadlines with a phone reminder" }],
        ["🗺️", { ar: "خريطة الجامعات", en: "Universities map" }, "../opportunities/map.html", { ar: "الصين والشرق الأوسط ودول أخرى", en: "China, the Middle East and more" }],
        ["📝", { ar: "نماذج جاهزة", en: "Ready templates" }, "../opportunities/templates.html", { ar: "سيرة ذاتية وخطاب دافع وتوصية", en: "CV, motivation and recommendation letters" }],
        ["📖", { ar: "الدليل الشامل", en: "Comprehensive guide" }, "../guide.html", { ar: "16 فصلًا من الحلم إلى القبول", en: "16 chapters from dream to admission" }],
        ["⭐", { ar: "المفضلة", en: "Saved items" }, "#/favs", { ar: "ما حفظته من جامعات ومنح", en: "The universities and scholarships you saved" }]
      ]) + "</div>";
    paint(tok, { nav: "ex-tools", title: pick(sec.name), html: html, wire: function (root) {
      function n(id) { return Math.max(0, parseFloat($("#" + id, root).value) || 0); }
      function gpa() { var p = parseFloat($("#gp", root).value), s = $("#gs", root).value; $("#gr", root).textContent = isNaN(p) || p < 0 || p > 100 ? "—" : (p / 100 * +s).toFixed(2) + " / " + s; }
      function bud() {
        var total = n("b1") + (n("b2") + n("b3")) * Math.min(12, Math.max(1, n("b4") || 1)) + n("b5"), cov = Math.min(100, n("b6"));
        $("#br", root).textContent = X("الإجمالي: ", "Total: ") + num(Math.round(total)) + " · " + X("المتبقي عليك: ", "You pay: ") + num(Math.round(total * (100 - cov) / 100));
      }
      $$("#gp,#gs", root).forEach(function (e) { e.addEventListener("input", gpa); });
      $$("[id^=b]", root).forEach(function (e) { e.addEventListener("input", bud); });
      gpa(); bud();
    } });
    return Promise.resolve();
  }

  /* ---------- المفضلة ---------- */
  function vFavs(tok) {
    return load().then(function (items) {
      if (tok !== TOKEN) return;
      var F = favs(), rows = live(items).filter(function (i) { return F[fkey(i)]; });
      var html = banner(X("المفضلة", "Saved"), X("ما حفظته من جامعات ومنح وأقسام — محفوظ على جهازك فقط.", "The universities, scholarships and items you saved — stored on this device only.")) +
        '<div class="mep-wrap ex-wrap">' + crumbs(X("المفضلة", "Saved")) +
        (rows.length ? '<div class="ex-grid">' + rows.map(function (i) { return cardHtml(i, true); }).join("") + "</div>" : '<div class="mep-empty ex-empty"><div class="big">♡</div><p>' + esc(X("لم تحفظ شيئًا بعد. اضغط ♡ على أي بطاقة.", "Nothing saved yet. Tap ♡ on any card.")) + "</p></div>") + "</div>";
      paint(tok, { nav: "", title: X("المفضلة", "Saved"), html: html, wire: function (root) { wireFavs(root, function () { vFavs(TOKEN); }); } });
    });
  }

  /* ---------- التوجيه ---------- */
  function parse() {
    var raw = location.hash.replace(/^#\/?/, ""), qi = raw.indexOf("?");
    var path = qi < 0 ? raw : raw.slice(0, qi);
    var qs = new URLSearchParams(qi < 0 ? "" : raw.slice(qi + 1));
    var p = path.split("/").filter(Boolean).map(function (s) { try { return decodeURIComponent(s); } catch (e) { return s; } });
    return { a: p[0] || "", b: p[1] || "", qs: qs };
  }
  function route() {
    var r = parse(), tok = ++TOKEN, sec = secByR(r.a);
    if (!ITEMS) document.getElementById("mepMain").innerHTML = loadingHtml();
    var p;
    if (!r.a) p = vHub(tok, r.qs);
    else if (r.a === "favs") p = vFavs(tok);
    else if (r.a === "country") p = r.b ? vCountry(tok, r.b) : vCountries(tok);
    else if (!sec) p = notFoundToHub(tok);
    else if (sec.r === "countries") p = vCountries(tok);
    else if (sec.r === "courses") p = vCourses(tok);
    else if (sec.r === "tools") p = vTools(tok);
    else if (r.b) p = vItem(tok, sec, r.b);
    else p = vList(tok, sec, r.qs);
    return p;
  }

  M.mount("", "");
  /* opp.js يضع روابط الحساب والتذييل بالنسبة لمجلد opportunities/ */
  window.addEventListener("hashchange", function () { TOP = true; route(); });
  route();
})();
