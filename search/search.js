/* ============================================================
   بوابة البحث العامة — تظهر في رأس صفحات المنصة وتبحث في أي كلمة:
   الجامعات والمنح والاختبارات والدورات وأدوات الذكاء الاصطناعي (من قاعدة البيانات)
   + الدليل الشامل ومكتبة المنح والفرص والأسئلة الشائعة والنماذج (من search/site-index.js).
   يُحمَّل من opportunities/theme.js. لا يُحمَّل داخل csca/.
   ============================================================ */
(function () {
  "use strict";
  if (window.MEEP_SEARCH) return;
  var CS = document.currentScript, ROOT, V = "20261229c";
  try { ROOT = new URL("../", CS.src).href; } catch (e) { return; }

  /* ---------- لغة واتجاه ---------- */
  function isEn() {
    var l = (document.documentElement.getAttribute("lang") || "").toLowerCase();
    if (l) return l.indexOf("en") === 0 || l.indexOf("zh") === 0;   /* /zh/ تستعمل واجهة البحث الإنجليزية */
    try { return JSON.parse(localStorage.getItem("mep-lang")) === "en"; } catch (e) { return false; }
  }
  function X(ar, en) { return isEn() ? en : ar; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function nf(n) { try { return Number(n).toLocaleString(isEn() ? "en-US" : "ar-EG-u-nu-latn"); } catch (e) { return String(n); } }

  /* ---------- التطبيع والتجذيع ---------- */
  var TASH = /[ً-ٰٟۖ-ۭـ]/g;
  function norm(s) {
    s = String(s == null ? "" : s).toLowerCase();
    try { s = s.normalize("NFD").replace(/[̀-ͯ]/g, ""); } catch (e) {}
    return s.replace(TASH, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/ؤ/g, "و").replace(/ئ/g, "ي").replace(/ı/g, "i")
      .replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); })
      .replace(/[^a-z0-9؀-ۿ぀-ヿ㐀-鿿가-힯\s]/g, " ").replace(/\s+/g, " ").trim();
  }
  var PRE = ["وال", "بال", "كال", "فال", "لل", "ال"], SUF = ["ات", "ون", "ين", "ان", "ها", "هم", "ه", "ي"];
  function stems(w) {
    var out = [];
    if (!/[؀-ۿ]/.test(w)) {
      if (w.length > 4 && /s$/.test(w)) out.push(w.slice(0, -1));
      return out;
    }
    var base = w;
    for (var i = 0; i < PRE.length; i++) if (w.indexOf(PRE[i]) === 0 && w.length - PRE[i].length >= 3) { base = w.slice(PRE[i].length); break; }
    if (base !== w) out.push(base);
    for (var j = 0; j < SUF.length; j++) {
      var s = SUF[j];
      if (base.length - s.length >= 3 && base.slice(-s.length) === s) { out.push(base.slice(0, -s.length)); break; }
    }
    return out;
  }
  function wordsOf(n) {
    var raw = n ? n.split(" ") : [], out = [], seen = {};
    raw.forEach(function (w) {
      if (!w) return;
      [w].concat(stems(w).slice(0, 1)).forEach(function (x) { if (!seen[x]) { seen[x] = 1; out.push(x); } });
    });
    return out;
  }
  function within1(a, b) {
    var la = a.length, lb = b.length;
    if (Math.abs(la - lb) > 1 || la < 4) return false;
    var i = 0;
    while (i < la && i < lb && a.charAt(i) === b.charAt(i)) i++;
    if (i === la && i === lb) return true;
    if (la === lb) {
      if (a.slice(i + 1) === b.slice(i + 1)) return true;
      return a.charAt(i) === b.charAt(i + 1) && a.charAt(i + 1) === b.charAt(i) && a.slice(i + 2) === b.slice(i + 2);
    }
    return la > lb ? a.slice(i + 1) === b.slice(i) : b.slice(i + 1) === a.slice(i);
  }

  /* ---------- مرادفات وكتابات بديلة (عربي ↔ إنجليزي) ---------- */
  var SYN = [
    ["توفل", "تويفل", "toefl"], ["ايلتس", "ايلتز", "ielts"], ["سات", "sat"], ["جي ار اي", "gre"], ["جي مات", "gmat"], ["هسك", "اتش اس كي", "hsk"], ["سيسكا", "كسكا", "csca"],
    ["منحه", "منح", "scholarship", "scholarships", "bursary", "funding", "مساعده ماليه"], ["جامعه", "جامعات", "university", "universities", "college"],
    ["اختبار", "امتحان", "اختبارات", "test", "tests", "exam", "exams"], ["شهاده", "شهادات", "certificate", "certificates", "diploma"],
    ["دوره", "دورات", "course", "courses", "كورس"], ["لغه", "لغات", "language", "languages"], ["تخصص", "تخصصات", "major", "majors", "subject"],
    ["وظيفه", "وظائف", "عمل", "job", "jobs", "career", "internship", "تدريب"], ["ذكاء اصطناعي", "الذكاء الاصطناعي", "ai", "artificial intelligence", "شات", "chatgpt", "تشات جي بي تي"],
    ["معدل", "معدل تراكمي", "gpa", "grade", "grades", "درجات"], ["رسوم", "تكلفه", "تكاليف", "fees", "tuition", "cost", "price"], ["راتب", "مخصص", "stipend", "allowance", "salary"],
    ["سيره ذاتيه", "سيره", "cv", "resume", "curriculum vitae"], ["خطاب", "رساله", "letter"], ["خطاب دافع", "دافع", "motivation", "motivation letter", "statement of purpose", "personal statement"],
    ["توصيه", "خطاب توصيه", "recommendation", "reference letter"], ["تقديم", "التقديم", "apply", "application", "applying"], ["موعد", "مواعيد", "deadline", "deadlines", "تاريخ"],
    ["تاشيره", "فيزا", "visa"], ["سكن", "اقامه", "housing", "accommodation", "dorm", "dormitory"], ["تامين", "insurance"], ["ترجمه", "translation", "translate"],
    ["مقابله", "مقابلات", "interview", "interviews"], ["ماجستير", "master", "masters", "msc", "ma"], ["دكتوراه", "phd", "doctorate", "doctoral"], ["بكالوريوس", "بكالوريوس", "bachelor", "undergraduate", "ليسانس"],
    ["دراسات عليا", "graduate", "postgraduate"], ["صينيه", "لغه صينيه", "mandarin", "chinese"], ["انجليزيه", "english", "انجليزي"], ["تركيه", "turkish", "تركي"],
    ["الصين", "صين", "china", "chinese", "中国"], ["تركيا", "تركيه", "turkey", "turkiye", "türkiye"], ["ماليزيا", "malaysia"], ["روسيا", "russia"], ["كازاخستان", "kazakhstan"],
    ["المجر", "هنغاريا", "hungary", "هنجاريا"], ["الهند", "india"], ["مصر", "egypt"], ["الاردن", "jordan"], ["السعوديه", "السعودية", "saudi", "saudi arabia"], ["الامارات", "uae", "emirates"],
    ["قطر", "qatar"], ["عمان", "oman"], ["الكويت", "kuwait"], ["البحرين", "bahrain"], ["لبنان", "lebanon"], ["فلسطين", "دوله فلسطين", "palestine", "state of palestine", "巴勒斯坦"], ["اليمن", "yemen"], ["المانيا", "germany", "deutschland"], ["بريطانيا", "المملكه المتحده", "uk", "britain", "united kingdom", "england"],
    ["فرنسا", "france"], ["ايطاليا", "italy"], ["بولندا", "poland"], ["التشيك", "czech", "czechia"], ["امريكا", "الولايات المتحده", "usa", "us", "america", "united states"], ["كندا", "canada"], ["استراليا", "australia"], ["اليابان", "japan"], ["كوريا", "كوريا الجنوبيه", "korea", "south korea"],
    ["بكين", "beijing"], ["شنغهاي", "shanghai"], ["هاربين", "harbin"], ["ووهان", "wuhan"], ["هانغتشو", "هانجتشو", "hangzhou"], ["قوانغتشو", "جوانجو", "guangzhou"], ["شنتشن", "shenzhen"], ["تشنغدو", "chengdu"], ["نانجينغ", "nanjing"],
    ["اسطنبول", "istanbul"], ["انقره", "ankara"], ["كوالالمبور", "kuala lumpur"], ["موسكو", "moscow"], ["بودابست", "budapest"], ["ديب سيك", "deepseek"], ["جيميني", "gemini"], ["كلود", "claude"],
    ["الدليل", "دليل", "guide", "guidelines"], ["خريطه", "map"], ["مقارنه", "compare", "comparison"], ["نماذج", "نموذج", "template", "templates"], ["رزنامه", "تقويم", "calendar"],
    ["اسئله شائعه", "faq", "اسئله"], ["حاسبه", "calculator"], ["تحضير", "استعداد", "prepare", "preparation"], ["مجاني", "free"]
  ];
  var SYNMAP = null;
  function synmap() {
    if (SYNMAP) return SYNMAP;
    SYNMAP = {};
    SYN.forEach(function (g, gi) { g.forEach(function (t) { var k = norm(t); (SYNMAP[k] = SYNMAP[k] || []).push(gi); }); });
    return SYNMAP;
  }
  function synonyms(tok) {
    var m = synmap(), idx = (m[tok] || []).slice(), out = [];
    stems(tok).forEach(function (s) { (m[s] || []).forEach(function (g) { if (idx.indexOf(g) < 0) idx.push(g); }); });
    idx.forEach(function (gi) { SYN[gi].forEach(function (t) { var k = norm(t); if (k && k !== tok && out.indexOf(k) < 0) out.push(k); }); });
    return out.slice(0, 12);
  }
  /* عبارات من كلمتين (مثل «دراسات عليا») */
  function phraseSyn(nq) {
    var m = synmap(), out = [];
    if (nq.indexOf(" ") < 0) return out;
    (m[nq] || []).forEach(function (gi) { SYN[gi].forEach(function (t) { var k = norm(t); if (k !== nq && out.indexOf(k) < 0) out.push(k); }); });
    return out;
  }

  /* ---------- الأقسام ---------- */
  var KIND = {
    scholarship: { r: "scholarships", ico: "🎓", ar: "المنح الدراسية", en: "Scholarships" },
    university: { r: "universities", ico: "🏛", ar: "الجامعات", en: "Universities" },
    country: { r: "country", ico: "🌏", ar: "الدول", en: "Countries" },
    test: { r: "tests", ico: "📝", ar: "الاختبارات", en: "Tests" },
    ai: { r: "ai", ico: "🤖", ar: "أدوات الذكاء الاصطناعي", en: "AI tools" },
    course: { r: "courses", ico: "▶️", ar: "الدورات", en: "Courses" },
    major: { r: "majors", ico: "📚", ar: "التخصصات", en: "Majors" },
    destination: { r: "cities", ico: "📍", ar: "المدن والوجهات", en: "Cities" },
    language: { r: "languages", ico: "🗣", ar: "اللغات", en: "Languages" },
    article: { r: "articles", ico: "📰", ar: "المقالات", en: "Articles" },
    service: { r: "services", ico: "🛎", ar: "الخدمات", en: "Services" },
    job: { r: "jobs", ico: "💼", ar: "الوظائف", en: "Jobs" }
  };
  var SITEG = { opp: "🎯", tool: "🧮", guide: "📖", lib: "🗂", faq: "❓", tmpl: "📄", csca: "🧠", page: "🏠", story: "🌟" };
  var ORDER = ["scholarship", "university", "country", "test", "ai", "course", "major", "story", "destination", "language", "opp", "tool", "guide", "lib", "faq", "tmpl", "csca", "page", "article", "service", "job"];
  var CTRY = { CN: ["الصين", "China"], TR: ["تركيا", "Turkey"], MY: ["ماليزيا", "Malaysia"], HU: ["المجر", "Hungary"], RU: ["روسيا", "Russia"], KZ: ["كازاخستان", "Kazakhstan"], IN: ["الهند", "India"], EG: ["مصر", "Egypt"], JO: ["الأردن", "Jordan"], SA: ["السعودية", "Saudi Arabia"], AE: ["الإمارات", "United Arab Emirates"], QA: ["قطر", "Qatar"], OM: ["عُمان", "Oman"], KW: ["الكويت", "Kuwait"], BH: ["البحرين", "Bahrain"], LB: ["لبنان", "Lebanon"], PS: ["دولة فلسطين", "State of Palestine"], YE: ["اليمن", "Yemen"], DE: ["ألمانيا", "Germany"], GB: ["المملكة المتحدة", "United Kingdom"], FR: ["فرنسا", "France"], IT: ["إيطاليا", "Italy"], PL: ["بولندا", "Poland"], CZ: ["التشيك", "Czechia"], US: ["الولايات المتحدة", "United States"], CA: ["كندا", "Canada"], AU: ["أستراليا", "Australia"], JP: ["اليابان", "Japan"], KR: ["كوريا الجنوبية", "South Korea"] };
  var FLAG = { CN: "🇨🇳", TR: "🇹🇷", MY: "🇲🇾", HU: "🇭🇺", RU: "🇷🇺", KZ: "🇰🇿", IN: "🇮🇳", EG: "🇪🇬", JO: "🇯🇴", SA: "🇸🇦", AE: "🇦🇪", QA: "🇶🇦", OM: "🇴🇲", KW: "🇰🇼", BH: "🇧🇭", LB: "🇱🇧", PS: "🇵🇸", YE: "🇾🇪", DE: "🇩🇪", GB: "🇬🇧", FR: "🇫🇷", IT: "🇮🇹", PL: "🇵🇱", CZ: "🇨🇿", US: "🇺🇸", CA: "🇨🇦", AU: "🇦🇺", JP: "🇯🇵", KR: "🇰🇷" };
  var SITE_G = {};   // يُملأ من site-index.js

  /* ---------- الوثائق ---------- */
  var DID = 0;
  function mkDoc(g, url, tAr, tEn, xAr, xEn, kw, extra) {
    var t = norm((tAr || "") + " " + (tEn || "") + " " + ((extra && extra.zh) || "")), k = norm(kw || ""), x = norm((xAr || "") + " " + (xEn || ""));
    var d = { _id: ++DID, g: g, url: url, tAr: tAr || "", tEn: tEn || "", xAr: xAr || "", xEn: xEn || "", t: t, tw: wordsOf(t), k: k, kw: wordsOf(k), x: x, xw: wordsOf(x), sub: (extra && extra.sub) || null, flag: (extra && extra.flag) || "" };
    return d;
  }
  var DOCS = { site: [], cat: [], ctry: [] }, READY = { site: false, cat: false }, ALL = [];
  function rebuild() { ALL = DOCS.site.concat(DOCS.cat, DOCS.ctry); }

  function buildCountries() {
    var out = [];
    Object.keys(CTRY).forEach(function (c) {
      var n = CTRY[c];
      out.push(mkDoc("country", ROOT + "explore/#/country/" + c, n[0], n[1], "الجامعات والمنح والاختبارات في " + n[0], "Universities, scholarships and tests in " + n[1], "دولة بلد country " + c, { flag: FLAG[c] }));
    });
    DOCS.ctry = out;
  }
  function catDoc(r) {
    var K = KIND[r.kind]; if (!K || r.published === false) return null;
    var m = r.meta || {}, ti = r.title || {}, su = r.summary || {};
    var cityAr = r.cityAr || m.cityAr || "", cat = r.cat || m.cat || "", c = CTRY[r.country] || ["", ""];
    var kw = (r.tags || []).join(" ") + " " + c[0] + " " + c[1] + " " + (r.city || "") + " " + cityAr + " " + (cat || "") + " " + K.ar + " " + K.en + " " + (r.country || "");
    var sub = [];
    if (c[0]) sub.push({ ar: (FLAG[r.country] || "") + " " + c[0], en: (FLAG[r.country] || "") + " " + c[1] });
    if (r.city) sub.push({ ar: cityAr || r.city, en: r.city });
    if (cat) sub.push({ ar: cat, en: cat });
    var d = mkDoc(r.kind, ROOT + "explore/#/" + K.r + "/" + encodeURIComponent(r.slug), ti.ar, ti.en, su.ar, su.en, kw, { zh: ti.zh, sub: sub });
    return d;
  }
  function setCatalog(rows) {
    if (window.MEPPOLICY) rows = MEPPOLICY.clean(rows);
    var out = [];
    (rows || []).forEach(function (r) { var d = catDoc(r); if (d) out.push(d); });
    if (out.length) { DOCS.cat = out; READY.cat = true; rebuild(); }
  }

  /* ---------- التحميل ---------- */
  function loadScript(src) {
    return new Promise(function (res) {
      var s = document.createElement("script"); s.src = src; s.async = true; s.onload = function () { res(true); }; s.onerror = function () { res(false); };
      document.head.appendChild(s);
    });
  }
  /* يجلب كل الصفوف على دفعات (الخادم يحدّ الرد الواحد): الدفعة الأولى تعطي العدد الكلي ثم تُجلب الباقي بالتوازي */
  function getAll(url, hdr, ms) {
    var ctl = ("AbortController" in window) ? new AbortController() : null, to = ctl ? setTimeout(function () { ctl.abort(); }, ms || 12000) : null;
    function one(off, cnt) {
      var h = {}; for (var k in hdr) h[k] = hdr[k]; if (cnt) h.Prefer = "count=exact";
      return fetch(url + "&limit=1000&offset=" + off, { headers: h, signal: ctl ? ctl.signal : undefined }).then(function (r) {
        if (!r.ok) throw new Error("http"); var m = /\/(\d+)$/.exec(r.headers.get("content-range") || "");
        return r.json().then(function (a) { return { a: a, total: m ? +m[1] : null }; });
      });
    }
    function seq(rows, off, step) { return one(off, false).then(function (p) { rows = rows.concat(p.a); return p.a.length >= step ? seq(rows, off + step, step) : rows; }); }
    return one(0, true).then(function (f) {
      var step = f.a.length, total = f.total;
      if (!step || (total != null && step >= total)) return f.a;
      if (total == null) return step < 1000 ? f.a : seq(f.a, step, step);
      var ps = []; for (var o = step; o < total; o += step) ps.push(one(o, false));
      return Promise.all(ps).then(function (rs) { return rs.reduce(function (acc, x) { return acc.concat(x.a); }, f.a); });
    }).then(function (rows) { if (to) clearTimeout(to); return rows; }, function (e) { if (to) clearTimeout(to); throw e; });
  }
  var siteP = null, catP = null;
  /* جدول الدول الموسّع (ملف مشترك مع صفحة استكشف) */
  function flagOf(c) { return c.length === 2 ? String.fromCharCode(0xD83C, 0xDDE6 + c.charCodeAt(0) - 65, 0xD83C, 0xDDE6 + c.charCodeAt(1) - 65) : ""; }
  function mergeCountries() {
    var M = window.MEEP_COUNTRIES || {};
    Object.keys(M).forEach(function (c) { if (window.MEPPOLICY && MEPPOLICY.blocked(c)) return; if (!CTRY[c]) { CTRY[c] = M[c]; FLAG[c] = flagOf(c); } });
    buildCountries(); rebuild();
  }
  function loadCountries() {
    return (window.MEEP_COUNTRIES ? Promise.resolve(true) : loadScript(ROOT + "explore/countries.js?v=" + V)).then(mergeCountries);
  }
  function loadSite() {
    if (siteP) return siteP;
    siteP = (window.MEEP_SITE_INDEX ? Promise.resolve(true) : loadScript(ROOT + "search/site-index.js?v=" + V)).then(function () {
      var I = window.MEEP_SITE_INDEX;
      if (I && I.d) {
        SITE_G = I.g || {};
        DOCS.site = I.d.map(function (e) { return mkDoc(e[0], ROOT + e[1], e[2], e[3], e[4], e[5], e[6]); });
      }
      READY.site = true; rebuild();
    });
    return siteP;
  }
  function seedRows() { return window.MEEP_CATALOG_SEED || []; }
  function loadSeeds() {
    var p = Promise.resolve();
    if (seedRows().length <= 50) [1, 2, 3, 4, 5, 6].forEach(function (n) { p = p.then(function () { return loadScript(ROOT + "explore/seed-" + n + ".js?v=" + V); }); });
    return p.then(function () { return loadScript(ROOT + "explore/seed-7.js?v=" + V); });   /* الجامعات الإضافية: تُحمَّل عند غياب قاعدة البيانات فقط */
  }
  function loadCatalog() {
    if (catP) return catP;
    if (seedRows().length > 50) setCatalog(seedRows());      /* في صفحة استكشف تكون النسخة الاحتياطية جاهزة فورًا */
    catP = (window.MEEF_CONFIG ? Promise.resolve() : loadScript(ROOT + "config.js")).then(function () {
      var C = window.MEEF_CONFIG || {};
      if (!(C.supabaseUrl && C.supabaseAnonKey && window.fetch)) return null;
      var q = "catalog_items?select=kind,slug,title,summary,country,city,tags,cityAr:meta->>cityAr,cat:meta->>cat&published=eq.true&order=kind.asc,slug.asc";
      return getAll(C.supabaseUrl + "/rest/v1/" + q, { apikey: C.supabaseAnonKey }, 12000).catch(function () { return null; });
    }).then(function (rows) {
      return loadCountries().then(function () { return rows; });
    }).then(function (rows) {
      if (rows && rows.length) { setCatalog(rows); return; }
      return loadSeeds().then(function () { setCatalog(seedRows()); });
    }).catch(function () {}).then(function () { READY.cat = true; render(); });
    return catP;
  }

  /* ---------- البحث ---------- */
  /* عبارة مرادفة (مثل «ديب سيك» ← deepseek): نبحث بها أيضًا ونجمع النتائج */
  function search(q) {
    var base = core(q), ps = phraseSyn(norm(q));
    if (!ps.length) return base;
    var map = {}; base.forEach(function (r) { map[r.d._id] = r; });
    ps.slice(0, 4).forEach(function (p) {
      core(p).forEach(function (r) {
        var s = r.s * .95, cur = map[r.d._id];
        if (!cur) map[r.d._id] = { d: r.d, s: s, all: r.all }; else if (s > cur.s) { cur.s = s; cur.all = cur.all || r.all; }
      });
    });
    var out = Object.keys(map).map(function (k) { return map[k]; });
    var full = out.filter(function (r) { return r.all; });
    if (full.length >= 4) out = full;
    out.sort(function (a, b) { return b.s - a.s || ORDER.indexOf(a.d.g) - ORDER.indexOf(b.d.g); });
    return out.slice(0, 400);
  }
  function core(q) {
    var nq = norm(q); if (!nq) return [];
    var toks = nq.split(" ").filter(Boolean).slice(0, 6), plist = phraseSyn(nq);
    var qs = toks.map(function (t) {
      var alts = [{ s: t, w: 1 }];
      stems(t).forEach(function (s) { alts.push({ s: s, w: .85 }); });
      synonyms(t).forEach(function (s) { alts.push({ s: s, w: .8 }); });
      return alts;
    });
    var res = [];
    ALL.forEach(function (d) {
      var sum = 0, hit = 0;
      for (var i = 0; i < qs.length; i++) {
        var best = 0;
        for (var j = 0; j < qs[i].length; j++) {
          var a = qs[i][j], s = a.s, w = a.w;
          if (s.indexOf(" ") > -1) { if (d.t.indexOf(s) > -1) best = Math.max(best, 9 * w); else if (d.k.indexOf(s) > -1) best = Math.max(best, 5 * w); else if (d.x.indexOf(s) > -1) best = Math.max(best, 2.5 * w); continue; }
          var f = 0;
          if (d.tw.indexOf(s) > -1) f = 12; else if (d.kw.indexOf(s) > -1) f = 7; else if (d.xw.indexOf(s) > -1) f = 3;
          if (!f) {
            var cjk = /[぀-ヿ㐀-鿿가-힯]/.test(s);
            var minSub = cjk ? 1 : 3, k2;
            if (s.length >= 2) {
              for (k2 = 0; k2 < d.tw.length; k2++) if (d.tw[k2].indexOf(s) === 0) { f = 9; break; }
              if (!f) for (k2 = 0; k2 < d.kw.length; k2++) if (d.kw[k2].indexOf(s) === 0) { f = 5; break; }
              if (!f) for (k2 = 0; k2 < d.xw.length; k2++) if (d.xw[k2].indexOf(s) === 0) { f = 2.5; break; }
            }
            if (!f && s.length >= minSub) { if (d.t.indexOf(s) > -1) f = 6; else if (d.k.indexOf(s) > -1) f = 3; else if (d.x.indexOf(s) > -1) f = 2; }
            if (!f && s.length >= 4 && a.w === 1) {
              for (k2 = 0; k2 < d.tw.length; k2++) if (within1(s, d.tw[k2])) { f = 4.5; break; }
              if (!f) for (k2 = 0; k2 < d.kw.length; k2++) if (within1(s, d.kw[k2])) { f = 2; break; }
            }
          }
          if (f * w > best) best = f * w;
        }
        if (best > 0) { sum += best; hit++; }
      }
      if (!hit) return;
      var all = hit === qs.length;
      if (!all) sum *= .3 * (hit / qs.length);
      if (d.t.indexOf(nq) > -1) sum += 10;
      if (d.t.indexOf(nq) === 0) sum += 4;
      plist.forEach(function (p) { if (d.t.indexOf(p) > -1) sum += 4; });
      res.push({ d: d, s: sum, all: all });
    });
    var full = res.filter(function (r) { return r.all; });
    if (full.length >= 4) res = full;
    res.sort(function (a, b) { return b.s - a.s || ORDER.indexOf(a.d.g) - ORDER.indexOf(b.d.g); });
    return res.slice(0, 400);
  }

  /* ---------- التمييز ---------- */
  var LOOSE = { "ا": "[اأإآٱ]", "ي": "[يى]", "ه": "[هة]", "و": "[وؤ]" };
  function hlRe(q) {
    var nq = norm(q), toks = nq.split(" ").filter(function (t) { return t.length > 0; }), list = [];
    toks.forEach(function (t) { list.push(t); stems(t).forEach(function (s) { list.push(s); }); });
    list = list.filter(function (t, i) { return t.length >= (/[぀-ヿ㐀-鿿가-힯]/.test(t) ? 1 : 2) && list.indexOf(t) === i; }).sort(function (a, b) { return b.length - a.length; });
    if (!list.length) return null;
    var parts = list.map(function (t) {
      return t.split("").map(function (c) { return (LOOSE[c] || c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")) + "[ً-ٰـ]*"; }).join("");
    });
    try { return new RegExp(parts.join("|"), "gi"); } catch (e) { return null; }
  }
  function hl(text, re) {
    text = String(text || ""); if (!re) return esc(text);
    var out = "", last = 0, m; re.lastIndex = 0;
    while ((m = re.exec(text))) {
      if (!m[0]) { re.lastIndex++; continue; }
      out += esc(text.slice(last, m.index)) + "<mark>" + esc(m[0]) + "</mark>"; last = m.index + m[0].length;
      if (out.length > 4000) break;
    }
    return out + esc(text.slice(last));
  }
  function snippet(text, re) {
    text = String(text || "").replace(/\s+/g, " ").trim(); if (!text) return "";
    var start = 0;
    if (re) { re.lastIndex = 0; var m = re.exec(text); if (m && m.index > 70) start = Math.max(0, m.index - 40); }
    var s = text.slice(start, start + 150);
    return (start ? "…" : "") + s + (start + 150 < text.length ? "…" : "");
  }

  /* ---------- الواجهة ---------- */
  var OV = null, INP = null, BODY = null, CHIPS = null, LIVE = null, OPENER = null, FILTER = "", SHOWN = {}, ACT = -1, LASTQ = "";
  var RKEY = "mep-search-recent";
  function recent() { try { var v = JSON.parse(localStorage.getItem(RKEY) || "[]"); return Array.isArray(v) ? v.slice(0, 6) : []; } catch (e) { return []; } }
  function saveRecent(q) { q = q.trim(); if (q.length < 2) return; try { var l = recent().filter(function (x) { return x !== q; }); l.unshift(q); localStorage.setItem(RKEY, JSON.stringify(l.slice(0, 6))); } catch (e) {} }
  function clearRecent() { try { localStorage.removeItem(RKEY); } catch (e) {} }
  function glabel(g) {
    if (KIND[g]) return (isEn() ? KIND[g].en : KIND[g].ar);
    var s = SITE_G[g]; return s ? (isEn() ? s[1] : s[0]) : g;
  }
  function gico(g) { return KIND[g] ? KIND[g].ico : (SITEG[g] || "•"); }
  var SUGG = [["CSCA", "CSCA"], ["منحة الصين", "China scholarship"], ["HSK", "HSK"], ["IELTS", "IELTS"], ["تركيا", "Turkey"], ["ماليزيا", "Malaysia"], ["السيرة الذاتية", "CV"], ["حاسبة المعدل", "GPA calculator"], ["خطاب الدافع", "motivation letter"], ["المنحة المجرية", "Hungary scholarship"]];

  function build() {
    if (OV) return;
    OV = document.createElement("div"); OV.className = "sr-ov"; OV.id = "mepSearch"; OV.hidden = true;
    OV.innerHTML = '<div class="sr-back" data-close></div><div class="sr-panel" role="dialog" aria-modal="true" aria-labelledby="srTitle">' +
      '<div class="sr-head"><h2 id="srTitle" class="sr-sr"></h2><div class="sr-field"><span class="sr-mag" aria-hidden="true">🔍</span>' +
      '<input id="srInp" type="search" role="combobox" aria-autocomplete="list" aria-expanded="true" aria-controls="srList" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search">' +
      '<button type="button" class="sr-clear" data-clear hidden></button></div><button type="button" class="sr-x" data-close></button></div>' +
      '<div class="sr-chips" id="srChips" role="toolbar"></div><div class="sr-body" id="srList" role="listbox"></div>' +
      '<p class="sr-live sr-sr" id="srLive" role="status" aria-live="polite"></p><div class="sr-foot"></div></div>';
    document.body.appendChild(OV);
    INP = OV.querySelector("#srInp"); BODY = OV.querySelector("#srList"); CHIPS = OV.querySelector("#srChips"); LIVE = OV.querySelector("#srLive");
    var t;
    INP.addEventListener("input", function () { clearTimeout(t); t = setTimeout(function () { FILTER = ""; SHOWN = {}; render(); }, 70); });
    OV.addEventListener("click", function (e) {
      var el = e.target.closest ? e.target.closest("[data-close],[data-clear],[data-g],[data-q],[data-more],[data-all],[data-wipe],a.sr-item") : null;
      if (!el) return;
      if (el.hasAttribute("data-close")) { close(); return; }
      if (el.hasAttribute("data-clear")) { INP.value = ""; FILTER = ""; render(); INP.focus(); return; }
      if (el.hasAttribute("data-g")) { FILTER = el.getAttribute("data-g"); SHOWN = {}; ACT = -1; render(); return; }
      if (el.hasAttribute("data-all")) { FILTER = el.getAttribute("data-all"); SHOWN = {}; ACT = -1; render(); return; }
      if (el.hasAttribute("data-more")) { var g = el.getAttribute("data-more"); SHOWN[g] = (SHOWN[g] || 20) + 30; render(true); return; }
      if (el.hasAttribute("data-wipe")) { clearRecent(); render(); return; }
      if (el.hasAttribute("data-q")) { INP.value = el.getAttribute("data-q"); FILTER = ""; render(); INP.focus(); return; }
      if (el.classList.contains("sr-item")) { saveRecent(INP.value); close(); }
    });
    OV.addEventListener("keydown", onKey);
  }
  function fixed() {
    OV.setAttribute("dir", isEn() ? "ltr" : "rtl"); OV.setAttribute("lang", isEn() ? "en" : "ar");
    OV.querySelector("#srTitle").textContent = X("البحث في المنصة", "Search the platform");
    INP.placeholder = X("ابحث عن جامعة، منحة، اختبار، أداة، أو أي كلمة…", "Search a university, scholarship, test, tool or any word…");
    INP.setAttribute("aria-label", X("ابحث في المنصة", "Search the platform"));
    var c = OV.querySelector("[data-clear]"); c.textContent = "×"; c.setAttribute("aria-label", X("مسح", "Clear"));
    var x = OV.querySelector(".sr-x"); x.textContent = X("إغلاق", "Close"); x.setAttribute("aria-label", X("إغلاق البحث", "Close search"));
    OV.querySelector(".sr-foot").innerHTML = '<span><kbd>↑</kbd><kbd>↓</kbd> ' + X("للتنقل", "navigate") + '</span><span><kbd>Enter</kbd> ' + X("للفتح", "open") + '</span><span><kbd>Esc</kbd> ' + X("للإغلاق", "close") + "</span>";
  }
  function itemHtml(r, re, idx) {
    var d = r.d, ti = isEn() ? (d.tEn || d.tAr) : (d.tAr || d.tEn), other = isEn() ? "" : (d.tEn && d.tEn !== ti ? d.tEn : "");
    var sn = snippet(isEn() ? (d.xEn || d.xAr) : (d.xAr || d.xEn), re);
    var sub = (d.sub || []).map(function (s) { return isEn() ? s.en : s.ar; }).filter(Boolean).join(" · ");
    return '<a class="sr-item" role="option" id="sr-o' + idx + '" href="' + esc(d.url) + '" tabindex="-1"><span class="sr-ico" aria-hidden="true">' + (d.flag || gico(d.g)) + '</span><span class="sr-tx"><b>' + hl(ti, re) + "</b>" +
      (other && norm(ti).indexOf(norm(other)) < 0 ? '<i class="sr-en" dir="auto">' + hl(other, re) + "</i>" : "") + (sub ? '<small class="sr-sub">' + esc(sub) + "</small>" : "") + (sn ? '<span class="sr-sn">' + hl(sn, re) + "</span>" : "") + '</span><span class="sr-go" aria-hidden="true">' + (isEn() ? "→" : "←") + "</span></a>";
  }
  function render(keepScroll) {
    if (!OV) return;
    fixed();
    var q = INP.value, nq = norm(q), top = BODY.scrollTop;
    OV.querySelector("[data-clear]").hidden = !q;
    ACT = -1; INP.removeAttribute("aria-activedescendant");
    if (!nq) {
      CHIPS.innerHTML = "";
      var rc = recent();
      BODY.innerHTML = (rc.length ? '<div class="sr-sec"><div class="sr-sech"><span>' + X("عمليات بحثك الأخيرة", "Recent searches") + '</span><button type="button" class="sr-link" data-wipe>' + X("مسح", "Clear") + "</button></div><div class=\"sr-sug\">" + rc.map(function (s) { return '<button type="button" data-q="' + esc(s) + '">🕘 ' + esc(s) + "</button>"; }).join("") + "</div></div>" : "") +
        '<div class="sr-sec"><div class="sr-sech"><span>' + X("جرّب البحث عن", "Try searching for") + '</span></div><div class="sr-sug">' + SUGG.map(function (s) { var v = isEn() ? s[1] : s[0]; return '<button type="button" data-q="' + esc(v) + '">' + esc(v) + "</button>"; }).join("") + "</div></div>" +
        '<p class="sr-hint">' + X("يبحث في الجامعات والمنح والاختبارات والدورات وأدوات الذكاء الاصطناعي والدليل الشامل ومكتبة المنح والأسئلة الشائعة. يفهم العربية والإنجليزية، ويتجاوز الأخطاء الإملائية البسيطة.", "Searches universities, scholarships, tests, courses, AI tools, the comprehensive guide, the scholarship library and the FAQ. Works in Arabic and English and forgives small typos.") + "</p>";
      LIVE.textContent = ""; LASTQ = ""; return;
    }
    var loading = !READY.site || !READY.cat;
    var res = search(q), groups = {}, order = [];
    res.forEach(function (r) { if (!groups[r.d.g]) { groups[r.d.g] = []; order.push(r.d.g); } groups[r.d.g].push(r); });
    order.sort(function (a, b) { return groups[b][0].s - groups[a][0].s || ORDER.indexOf(a) - ORDER.indexOf(b); });
    if (FILTER && !groups[FILTER]) FILTER = "";
    CHIPS.innerHTML = res.length ? '<button type="button" class="sr-chip' + (FILTER ? "" : " on") + '" data-g="" aria-pressed="' + (FILTER ? "false" : "true") + '">' + X("الكل", "All") + " <em>" + nf(res.length) + "</em></button>" + order.map(function (g) {
      return '<button type="button" class="sr-chip' + (FILTER === g ? " on" : "") + '" data-g="' + g + '" aria-pressed="' + (FILTER === g ? "true" : "false") + '">' + gico(g) + " " + esc(glabel(g)) + " <em>" + nf(groups[g].length) + "</em></button>";
    }).join("") : "";
    var re = hlRe(q), html = "", idx = 0;
    if (!res.length) {
      html = (loading ? '<p class="sr-hint">' + X("جارٍ تحميل الفهرس…", "Loading the index…") + "</p>" :
        '<div class="sr-empty"><div class="sr-big">🔎</div><p><b>' + X("لا توجد نتائج لـ «", "No results for “") + esc(q.trim()) + X("»", "”") + "</b></p><p>" + X("جرّب كلمة أقصر أو مرادفًا، أو اكتب الاسم بالإنجليزية. يمكنك أيضًا تصفّح الأقسام:", "Try a shorter word or a synonym, or type the name in English. You can also browse the sections:") + '</p><div class="sr-sug">' +
        [["../explore/#/universities", "🏛", "الجامعات", "Universities"], ["../explore/#/scholarships", "🎓", "المنح", "Scholarships"], ["../explore/#/tests", "📝", "الاختبارات", "Tests"], ["../explore/#/ai", "🤖", "أدوات الذكاء الاصطناعي", "AI tools"], ["../guide.html", "📖", "الدليل الشامل", "Guide"]].map(function (l) {
          return '<a class="sr-pill" href="' + esc(ROOT + l[0].replace("../", "")) + '">' + l[1] + " " + esc(isEn() ? l[3] : l[2]) + "</a>"; }).join("") +
        '</div><p><a class="sr-wa" target="_blank" rel="noopener noreferrer" href="https://wa.me/967716621214?text=' + encodeURIComponent(X("أبحث عن: ", "I am looking for: ") + q.trim()) + '">' + X("اسألنا عبر واتساب", "Ask us on WhatsApp") + " ↗</a></p></div>");
      LIVE.textContent = loading ? "" : X("لا توجد نتائج", "No results");
    } else {
      var list = FILTER ? [FILTER] : order;
      list.forEach(function (g) {
        var rows = groups[g], lim = FILTER ? (SHOWN[g] || 20) : 4, vis = rows.slice(0, lim);
        html += '<div class="sr-grp" role="group" aria-label="' + esc(glabel(g)) + '"><div class="sr-gh"><span>' + gico(g) + " " + esc(glabel(g)) + " <em>" + nf(rows.length) + "</em></span>" +
          (!FILTER && rows.length > lim ? '<button type="button" class="sr-link" data-all="' + g + '">' + X("عرض الكل", "Show all") + " (" + nf(rows.length) + ")</button>" : "") + "</div>" +
          vis.map(function (r) { return itemHtml(r, re, idx++); }).join("") +
          (FILTER && rows.length > lim ? '<div class="sr-morew"><button type="button" class="sr-btn" data-more="' + g + '">' + X("عرض المزيد", "Show more") + " (" + nf(rows.length - lim) + ")</button></div>" : "") + "</div>";
      });
      if (loading) html += '<p class="sr-hint">' + X("جارٍ تحميل بقية الفهرس…", "Still loading the rest of the index…") + "</p>";
      LIVE.textContent = X("عدد النتائج: ", "Results: ") + nf(res.length);
    }
    BODY.innerHTML = html;
    BODY.scrollTop = keepScroll ? top : 0;
    LASTQ = q;
  }
  function items() { return Array.prototype.slice.call(BODY.querySelectorAll("a.sr-item")); }
  function setAct(i) {
    var l = items(); if (!l.length) return;
    if (i < 0) i = l.length - 1; if (i >= l.length) i = 0;
    l.forEach(function (a, k) { a.classList.toggle("act", k === i); a.setAttribute("aria-selected", k === i ? "true" : "false"); });
    ACT = i; INP.setAttribute("aria-activedescendant", l[i].id);
    try { l[i].scrollIntoView({ block: "nearest" }); } catch (e) {}
  }
  function onKey(e) {
    if (e.key === "Escape") { e.preventDefault(); close(); return; }
    if (e.key === "ArrowDown") { e.preventDefault(); setAct(ACT + 1); return; }
    if (e.key === "ArrowUp") { e.preventDefault(); setAct(ACT - 1); return; }
    if (e.key === "Enter" && e.target === INP) {
      var l = items(), a = l[ACT >= 0 ? ACT : 0];
      if (a) { e.preventDefault(); saveRecent(INP.value); close(); location.href = a.href; }
      return;
    }
    if (e.key === "Tab") {
      var f = Array.prototype.slice.call(OV.querySelectorAll("input, button:not([hidden]), a[href]")).filter(function (x) { return x.offsetParent !== null && x.tabIndex !== -1; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }
  function open(q) {
    build(); OPENER = document.activeElement;
    OV.hidden = false; document.documentElement.classList.add("sr-lock");
    if (typeof q === "string") INP.value = q;
    FILTER = ""; SHOWN = {}; fixed(); render();
    loadSite().then(render); loadCatalog();
    requestAnimationFrame(function () { INP.focus(); try { INP.select(); } catch (e) {} });
    TRIG.forEach(function (b) { b.setAttribute("aria-expanded", "true"); });
  }
  function close() {
    if (!OV || OV.hidden) return;
    OV.hidden = true; document.documentElement.classList.remove("sr-lock");
    TRIG.forEach(function (b) { b.setAttribute("aria-expanded", "false"); });
    try { if (OPENER && OPENER.focus && document.contains(OPENER)) OPENER.focus(); } catch (e) {}
  }

  /* ---------- صف البحث في الصفحة (‎.ds-srch‎ من theme.js و‎.hx-search‎ في الرئيسية و‎.lx-search‎ في المنح): اقتراحات فورية مرتبة حسب القسم ---------- */
  var TRIG = [];
  var SICO = { scholarship: "grad", university: "landmark", country: "globe", test: "clip", ai: "sparkles", course: "play", major: "library", destination: "pin", language: "languages", article: "news", service: "buoy", job: "brief", opp: "target", tool: "calc", guide: "book", lib: "folder", faq: "info", tmpl: "file", csca: "flask", page: "house", story: "star" };
  /* المنح ثم الجامعات والدورات والتخصصات أولًا، ثم بقية الأقسام حسب قوة المطابقة */
  var FIRST = ["scholarship", "university", "course", "major"];
  function icon(g) { return window.MEPICON ? window.MEPICON.svg(SICO[g] || "search") : ""; }
  function suggest(q) {
    var res = search(q), by = {}, order = [], html = "", n = 0;
    res.forEach(function (r) { var g = r.d.g; if (!by[g]) { by[g] = []; order.push(g); } by[g].push(r); });
    order.sort(function (a, b) { var x = FIRST.indexOf(a), y = FIRST.indexOf(b); return (x < 0 ? 9 : x) - (y < 0 ? 9 : y) || by[b][0].s - by[a][0].s; });
    var re = hlRe(q);
    order.slice(0, 5).forEach(function (g) {
      html += "<h4>" + esc(glabel(g)) + "</h4>" + by[g].slice(0, n > 6 ? 1 : 2).map(function (r) {
        var d = r.d, ti = isEn() ? (d.tEn || d.tAr) : (d.tAr || d.tEn), sub = (d.sub || []).map(function (s) { return isEn() ? s.en : s.ar; }).filter(Boolean).join(" · ") || snippet(isEn() ? (d.xEn || d.xAr) : (d.xAr || d.xEn), null);
        n++; return '<a role="option" href="' + esc(d.url) + '"><i>' + icon(g) + "</i><span><b>" + hl(ti, re) + "</b>" + (sub ? "<small>" + esc(sub) + "</small>" : "") + "</span></a>";
      }).join("");
    });
    return { html: html, n: res.length };
  }
  function bindForm(f) { if (f.hasAttribute("data-nobind")) return;
    if (!f || f.getAttribute("data-sr")) return; f.setAttribute("data-sr", "1");
    var inp = f.querySelector('input[type="search"]'); if (!inp) return;
    var box = document.createElement("div"), t = 0, act = -1; box.className = "ds-sug"; box.id = (f.id || "sr") + "Sug"; box.hidden = true; box.setAttribute("role", "listbox"); f.appendChild(box);
    inp.setAttribute("role", "combobox"); inp.setAttribute("aria-autocomplete", "list"); inp.setAttribute("aria-controls", box.id); inp.setAttribute("aria-expanded", "false");
    function hide() { box.hidden = true; inp.setAttribute("aria-expanded", "false"); act = -1; }
    function draw() {
      var q = inp.value.trim(); if (norm(q).length < 2) return hide();
      var r = suggest(q), loading = !READY.site || !READY.cat; act = -1;
      box.innerHTML = (r.html || '<p class="ds-sug-no">' + (loading ? X("جارٍ البحث…", "Searching…") : X("لا نتائج مطابقة. جرّب كلمة أقصر.", "No matches. Try a shorter word.")) + "</p>") +
        (r.n ? '<a class="ds-sug-all" href="#" data-all-res>' + X("كل النتائج", "All results") + " (" + nf(r.n) + ")</a>" : "");
      box.hidden = false; inp.setAttribute("aria-expanded", "true");
    }
    function warm() { loadSite().then(function () { if (document.activeElement === inp) draw(); }); }
    inp.addEventListener("focus", function () { warm(); draw(); });
    inp.addEventListener("input", function () { clearTimeout(t); t = setTimeout(function () { draw(); if (!READY.cat && inp.value.trim().length > 1) loadCatalog().then(function () { if (document.activeElement === inp) draw(); }); }, 90); });
    inp.addEventListener("keydown", function (e) {
      if (e.key === "Escape") return hide();
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp" && e.key !== "Enter") return;
      var l = [].slice.call(box.querySelectorAll("a")); if (box.hidden || !l.length) return;
      if (e.key === "Enter") { if (act >= 0) { e.preventDefault(); l[act].click(); } return; }
      e.preventDefault(); act = (act + (e.key === "ArrowDown" ? 1 : -1) + l.length) % l.length;
      l.forEach(function (a, i) { a.setAttribute("aria-selected", i === act ? "true" : "false"); }); l[act].scrollIntoView({ block: "nearest" });
    });
    box.addEventListener("click", function (e) { var a = e.target.closest("a"); if (!a) return; saveRecent(inp.value); if (a.hasAttribute("data-all-res")) { e.preventDefault(); var q = inp.value; hide(); open(q); } else hide(); });
    f.addEventListener("submit", function (e) { e.preventDefault(); var q = inp.value.trim(); hide(); inp.blur(); saveRecent(q); open(q); });
    document.addEventListener("click", function (e) { if (!f.contains(e.target)) hide(); });
    f.addEventListener("focusout", function (e) { if (e.relatedTarget && !f.contains(e.relatedTarget)) hide(); });
  }
  function bindForms() { [].forEach.call(document.querySelectorAll(".ds-srch, .hx-search, .lx-search"), bindForm); }
  document.addEventListener("keydown", function (e) {
    var tg = e.target, typing = tg && (/^(input|textarea|select)$/i.test(tg.tagName) || tg.isContentEditable);
    if ((e.key === "k" || e.key === "K") && (e.ctrlKey || e.metaKey)) { e.preventDefault(); if (OV && !OV.hidden) close(); else open(); return; }
    if (e.key === "/" && !typing && !e.ctrlKey && !e.metaKey && !e.altKey && (!OV || OV.hidden)) { e.preventDefault(); open(); }
  });

  var css = document.createElement("link"); css.rel = "stylesheet"; css.href = ROOT + "search/search.css?v=" + V; document.head.appendChild(css);
  buildCountries(); rebuild();
  window.MEEP_SEARCH = { open: open, close: close, bind: bindForms, _search: search, _norm: norm };
  function start() { bindForms(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(start, 0); }); else start();
})();
