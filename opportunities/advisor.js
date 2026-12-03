/* ============================================================
   المستشار الذكي للتخصصات والمنح — نافذة دردشة داخل الموقع
   يعمل بالكامل داخل المتصفح: يفهم المعدل والمرحلة والتخصص والدولة
   ويرشّح أنسب المنح والجامعات مع روابطها داخل المنصة.
   ============================================================ */
(function () {
  if (window.MEPAdvisor) return;
  var ROOT = (function () {
    var s = document.currentScript && document.currentScript.src;
    try { return s ? new URL("../", s).href : "/"; } catch (e) { return "/"; }
  })();
  var EN = (function () { try { return localStorage.getItem("mep-lang") === "en"; } catch (e) { return false; } })();
  function tx(a, e) { return EN ? e : a; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function L(n) { return n ? (EN ? n.en || n.ar : n.ar) : ""; }

  /* ---------- قاعدة المعرفة ---------- */
  var FIELDS = {
    cs:   { n: { ar: "البرمجة وعلوم الحاسوب والذكاء الاصطناعي", en: "Computer science, programming & AI" }, k: ["برمج", "حاسوب", "حاسب", "كمبيوتر", "ذكاء اصطناعي", "الذكاء", "بيانات", "سايبر", "امن معلومات", "شبكات", "تقنية معلومات", "نظم معلومات", "روبوت", "software", "computer", "programming", "coding", " ai", "a.i", "artificial", "data", "cyber", "it ", "robot", "machine learning"] },
    eng:  { n: { ar: "الهندسة", en: "Engineering" }, k: ["هندس", "ميكانيك", "كهرب", "مدني", "معماري", "اتصالات", "الكترون", "إلكترون", "طيران", "بترول", "صناعي", "engineer", "mechanic", "electric", "civil", "aerospace", "petroleum"] },
    med:  { n: { ar: "الطب والعلوم الصحية", en: "Medicine & health sciences" }, k: ["طب", "صيدل", "اسنان", "أسنان", "تمريض", "مختبرات", "صحة", "medic", "pharm", "dent", "nurs", "health", "mbbs"] },
    biz:  { n: { ar: "إدارة الأعمال والاقتصاد", en: "Business & economics" }, k: ["ادارة", "إدارة", "اقتصاد", "محاسب", "تسويق", "مالية", "اعمال", "أعمال", "تجارة", "business", "econom", "account", "market", "finance", "mba", "management"] },
    sci:  { n: { ar: "العلوم الأساسية", en: "Natural sciences" }, k: ["فيزياء", "كيمياء", "رياضيات", "احياء", "أحياء", "علوم", "physics", "chemistry", "math", "biology", "science"] },
    isl:  { n: { ar: "الشريعة والدراسات الإسلامية والعربية", en: "Islamic & Arabic studies" }, k: ["شريعة", "اسلامي", "إسلامي", "قران", "قرآن", "فقه", "عربية", "دعوة", "islamic", "sharia", "arabic", "quran"] },
    lang: { n: { ar: "اللغات والترجمة", en: "Languages & translation" }, k: ["لغة صينية", "اللغة الصينية", "ترجمة", "لغات", "صيني", "chinese language", "translation", "languages", "mandarin"] },
    soc:  { n: { ar: "العلوم الإنسانية والاجتماعية", en: "Humanities & social sciences" }, k: ["قانون", "حقوق", "سياس", "علاقات دولية", "اعلام", "إعلام", "علم نفس", "اجتماع", "تربية", "law", "politic", "international relations", "media", "journalism", "psycholog", "education"] }
  };
  var COUNTRIES = {
    cn: { n: { ar: "الصين", en: "China" }, k: ["الصين", "صين", "china", "chinese"] },
    hu: { n: { ar: "المجر", en: "Hungary" }, k: ["المجر", "هنغاريا", "hungary", "europe", "اوروبا", "أوروبا"] },
    kz: { n: { ar: "كازاخستان", en: "Kazakhstan" }, k: ["كازاخستان", "kazakh"] },
    tr: { n: { ar: "تركيا", en: "Türkiye" }, k: ["تركيا", "turkey", "türkiye", "turkiye"] },
    sa: { n: { ar: "السعودية", en: "Saudi Arabia" }, k: ["السعودية", "سعودي", "saudi"] },
    ru: { n: { ar: "روسيا", en: "Russia" }, k: ["روسيا", "russia"] },
    de: { n: { ar: "ألمانيا", en: "Germany" }, k: ["المانيا", "ألمانيا", "germany"] }
  };
  var ALL = ["cs", "eng", "med", "biz", "sci", "isl", "lang", "soc"];

  /* المنح — levels: lang | bach | grad */
  var SCH = [
    { id: "csc", c: "cn", lv: ["bach", "grad"], f: ALL, funded: 3, min: 0,
      n: { ar: "المنحة الحكومية الصينية (CSC) ومنح الجامعات الصينية", en: "Chinese Government (CSC) & university scholarships" },
      why: { ar: "تغطي غالبًا الرسوم والسكن والتأمين مع راتب شهري، وتشمل مئات الجامعات والتخصصات. البكالوريوس يتطلب اختبار CSCA.", en: "Usually covers tuition, housing and insurance plus a stipend, across hundreds of universities. Bachelor applicants need the CSCA exam." },
      url: "scholarships/china-comprehensive.html" },
    { id: "hit", c: "cn", lv: ["lang"], f: ["lang", "cs", "eng", "med", "biz", "sci", "soc", "isl"], funded: 0, min: 0,
      n: { ar: "برنامج اللغة الصينية — معهد هاربين HIT (مارس 2027)", en: "HIT Chinese language program (March 2027)" },
      why: { ar: "سنة تأسيسية في اللغة الصينية تقوّي ملفك قبل التقديم على البكالوريوس أو الماجستير بالصينية. برنامج مدفوع وليس منحة.", en: "A foundation year in Chinese that strengthens your file before a Chinese-taught degree. Self-funded, not a scholarship." },
      url: "opportunities/china-language.html#hit-language" },
    { id: "hungary", c: "hu", lv: ["bach", "grad"], f: ALL, funded: 3, min: 0,
      n: { ar: "المنحة المجرية Stipendium Hungaricum", en: "Stipendium Hungaricum" },
      why: { ar: "ممولة بالكامل: إعفاء من الرسوم وراتب شهري وسكن وتأمين، وبرامج كثيرة بالإنجليزية في الهندسة والحاسوب والطب.", en: "Fully funded: tuition waiver, stipend, housing and insurance, with many English-taught programs in engineering, CS and medicine." },
      url: "opportunities/hungary.html" },
    { id: "kazakhstan", c: "kz", lv: ["bach", "grad"], f: ["cs", "eng", "biz", "sci", "soc", "med"], funded: 2, min: 0,
      n: { ar: "منحة حكومة كازاخستان", en: "Kazakhstan Government Scholarship" },
      why: { ar: "550 مقعدًا سنويًا بتغطية كاملة للرسوم ومعاش شهري. للدراسات العليا بالإنجليزية: IELTS 5.5 أو TOEFL 46.", en: "550 seats a year, tuition covered plus a stipend. Graduate English programs: IELTS 5.5 or TOEFL 46." },
      url: "opportunities/kazakhstan.html" },
    { id: "exchange", c: "", lv: ["bach"], f: ALL, funded: 2, min: 85,
      n: { ar: "منح التبادل الثقافي — اليمن", en: "Cultural exchange scholarships — Yemen" },
      why: { ar: "مقاعد عبر وزارة التعليم العالي في الصين والمجر والمغرب وتونس وكوبا والجزائر — تشترط معدلًا فوق 85%.", en: "Seats via the Ministry of Higher Education in China, Hungary, Morocco, Tunisia, Cuba and Algeria — requires a GPA above 85%." },
      url: "opportunities/exchange.html" },
    { id: "turkiye", c: "tr", lv: ["bach", "grad"], f: ALL, funded: 3, min: 0,
      n: { ar: "المنح التركية (Türkiye Bursları)", en: "Türkiye Scholarships (Türkiye Bursları)" },
      why: { ar: "منحة حكومية شاملة مع سنة لغة تركية، وتعتمد كثيرًا على قوة خطاب الدافع والمقابلة.", en: "A comprehensive government scholarship with a Turkish language year; the motivation letter and interview matter a lot." },
      url: "scholarships/turkiye-application.html" },
    { id: "saudi", c: "sa", lv: ["bach", "grad"], f: ["isl", "sci", "eng", "med", "cs", "biz"], funded: 3, min: 0,
      n: { ar: "المنح السعودية للطلاب الدوليين", en: "Saudi scholarships for international students" },
      why: { ar: "قوية جدًا في الدراسات الإسلامية والعربية، وتشمل تخصصات علمية في جامعات كبرى مثل الملك سعود والملك عبدالعزيز.", en: "Very strong for Islamic and Arabic studies, plus science programs at major universities like King Saud and King Abdulaziz." },
      url: "scholarships/saudi-external.html" },
    { id: "russia", c: "ru", lv: ["bach", "grad"], f: ["eng", "med", "sci", "cs", "soc"], funded: 2, min: 0,
      n: { ar: "منحة الحكومة الروسية", en: "Russian Government Scholarship" },
      why: { ar: "تغطي الرسوم الدراسية مع سنة تحضيرية للغة الروسية، وتشتهر بالهندسة والطب والعلوم.", en: "Covers tuition with a Russian preparatory year; known for engineering, medicine and sciences." },
      url: "scholarships/russia-government.html" },
    { id: "isdb", c: "", lv: ["bach", "grad"], f: ["eng", "med", "sci", "cs"], funded: 3, min: 0,
      n: { ar: "منحة البنك الإسلامي للتنمية", en: "Islamic Development Bank scholarship" },
      why: { ar: "تركّز على التخصصات العلمية والتقنية والطبية للطلاب من الدول الأعضاء.", en: "Focused on science, technology and medical fields for students from member countries." },
      url: "scholarships/isdb-isfd.html" },
    { id: "germany", c: "de", lv: ["grad", "bach"], f: ["eng", "cs", "sci"], funded: 1, min: 0,
      n: { ar: "الدراسة في ألمانيا (جامعات حكومية بلا رسوم تقريبًا)", en: "Studying in Germany (public universities, near-zero tuition)" },
      why: { ar: "الجامعات الحكومية لا تفرض رسومًا دراسية تقريبًا، مع منح مثل DAAD للدراسات العليا.", en: "Public universities charge almost no tuition, with DAAD scholarships for graduate study." },
      url: "scholarships/germany-guide.html" }
  ];

  /* الجامعات — t: درجة القوة في التخصص (2 = من الأقوى) */
  var UNI = [
    { n: { ar: "جامعة تسينغهوا", en: "Tsinghua University" }, c: "cn", city: { ar: "بكين", en: "Beijing" }, f: { cs: 2, eng: 2, sci: 2, biz: 1 }, sch: "csc" },
    { n: { ar: "جامعة بكين", en: "Peking University" }, c: "cn", city: { ar: "بكين", en: "Beijing" }, f: { sci: 2, med: 2, cs: 2, soc: 2, biz: 1, lang: 1 }, sch: "csc" },
    { n: { ar: "جامعة تشجيانغ", en: "Zhejiang University" }, c: "cn", city: { ar: "هانغتشو", en: "Hangzhou" }, f: { cs: 2, eng: 2, med: 1, sci: 1, biz: 1 }, sch: "csc" },
    { n: { ar: "جامعة شنغهاي جياو تونغ", en: "Shanghai Jiao Tong University" }, c: "cn", city: { ar: "شنغهاي", en: "Shanghai" }, f: { cs: 2, eng: 2, med: 2, biz: 1 }, sch: "csc" },
    { n: { ar: "جامعة فودان", en: "Fudan University" }, c: "cn", city: { ar: "شنغهاي", en: "Shanghai" }, f: { med: 2, biz: 2, soc: 2, sci: 1, cs: 1 }, sch: "csc" },
    { n: { ar: "معهد هاربين للتكنولوجيا (HIT)", en: "Harbin Institute of Technology" }, c: "cn", city: { ar: "هاربين", en: "Harbin" }, f: { eng: 2, cs: 2, sci: 1, lang: 1 }, sch: "csc" },
    { n: { ar: "جامعة هواتشونغ للعلوم والتكنولوجيا", en: "Huazhong University of Science & Technology" }, c: "cn", city: { ar: "ووهان", en: "Wuhan" }, f: { eng: 2, cs: 2, med: 1 }, sch: "csc" },
    { n: { ar: "جامعة ووهان", en: "Wuhan University" }, c: "cn", city: { ar: "ووهان", en: "Wuhan" }, f: { sci: 1, soc: 2, cs: 1, med: 1, biz: 1 }, sch: "csc" },
    { n: { ar: "جامعة تونغجي", en: "Tongji University" }, c: "cn", city: { ar: "شنغهاي", en: "Shanghai" }, f: { eng: 2, cs: 1, med: 1 }, sch: "csc" },
    { n: { ar: "جامعة بكين للغات والثقافة", en: "Beijing Language and Culture University" }, c: "cn", city: { ar: "بكين", en: "Beijing" }, f: { lang: 2, soc: 1 }, sch: "csc" },
    { n: { ar: "جامعة بودابست للتكنولوجيا والاقتصاد (BME)", en: "Budapest University of Technology and Economics" }, c: "hu", city: { ar: "بودابست", en: "Budapest" }, f: { eng: 2, cs: 2, biz: 1, sci: 1 }, sch: "hungary" },
    { n: { ar: "جامعة إيوتفوش لوراند (ELTE)", en: "Eötvös Loránd University (ELTE)" }, c: "hu", city: { ar: "بودابست", en: "Budapest" }, f: { cs: 2, sci: 2, soc: 2, lang: 1 }, sch: "hungary" },
    { n: { ar: "جامعة سيميلفايس", en: "Semmelweis University" }, c: "hu", city: { ar: "بودابست", en: "Budapest" }, f: { med: 2 }, sch: "hungary" },
    { n: { ar: "جامعة دبرتسن", en: "University of Debrecen" }, c: "hu", city: { ar: "دبرتسن", en: "Debrecen" }, f: { med: 2, eng: 1, cs: 1, biz: 1 }, sch: "hungary" },
    { n: { ar: "جامعة نزارباييف", en: "Nazarbayev University" }, c: "kz", city: { ar: "أستانا", en: "Astana" }, f: { cs: 2, eng: 2, biz: 1, sci: 1, med: 1 }, sch: "kazakhstan" },
    { n: { ar: "جامعة الفارابي الوطنية الكازاخية", en: "Al-Farabi Kazakh National University" }, c: "kz", city: { ar: "ألماتي", en: "Almaty" }, f: { sci: 2, soc: 1, cs: 1, lang: 1 }, sch: "kazakhstan" },
    { n: { ar: "جامعة الشرق الأوسط التقنية (METU)", en: "Middle East Technical University" }, c: "tr", city: { ar: "أنقرة", en: "Ankara" }, f: { eng: 2, cs: 2, sci: 1 }, sch: "turkiye" },
    { n: { ar: "جامعة إسطنبول التقنية", en: "Istanbul Technical University" }, c: "tr", city: { ar: "إسطنبول", en: "Istanbul" }, f: { eng: 2, cs: 1 }, sch: "turkiye" },
    { n: { ar: "جامعة حاجي تبه", en: "Hacettepe University" }, c: "tr", city: { ar: "أنقرة", en: "Ankara" }, f: { med: 2, sci: 1 }, sch: "turkiye" },
    { n: { ar: "جامعة الملك سعود", en: "King Saud University" }, c: "sa", city: { ar: "الرياض", en: "Riyadh" }, f: { med: 1, eng: 1, sci: 1, cs: 1 }, sch: "saudi" },
    { n: { ar: "الجامعة الإسلامية بالمدينة المنورة", en: "Islamic University of Madinah" }, c: "sa", city: { ar: "المدينة المنورة", en: "Madinah" }, f: { isl: 2 }, sch: "saudi" },
    { n: { ar: "جامعة الملك عبدالعزيز", en: "King Abdulaziz University" }, c: "sa", city: { ar: "جدة", en: "Jeddah" }, f: { eng: 1, med: 1, sci: 1, biz: 1 }, sch: "saudi" },
    { n: { ar: "جامعة موسكو الحكومية", en: "Lomonosov Moscow State University" }, c: "ru", city: { ar: "موسكو", en: "Moscow" }, f: { sci: 2, cs: 1, soc: 1 }, sch: "russia" },
    { n: { ar: "جامعة الصداقة بين الشعوب (RUDN)", en: "RUDN University" }, c: "ru", city: { ar: "موسكو", en: "Moscow" }, f: { med: 2, eng: 1, soc: 1, lang: 1 }, sch: "russia" }
  ];

  /* ---------- فهم الرسالة ---------- */
  var DIG = { "٠": 0, "١": 1, "٢": 2, "٣": 3, "٤": 4, "٥": 5, "٦": 6, "٧": 7, "٨": 8, "٩": 9 };
  function norm(s) {
    return (" " + String(s || "") + " ").toLowerCase().replace(/[٠-٩]/g, function (d) { return DIG[d]; })
      .replace(/٫/g, ".").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");
  }
  function has(s, words) { for (var i = 0; i < words.length; i++) if (s.indexOf(norm(words[i]).slice(1, -1)) !== -1) return true; return false; }

  function parse(msg) {
    var s = norm(msg), P = { fields: [], country: "", level: "", gpa: null, english: false, chinese: false, funded: false };
    var m = s.match(/(\d(?:\.\d{1,2})?)\s*(?:\/|من|out of)\s*4(?!\d)/) || s.match(/(?:gpa|جي بي اي)\s*(\d(?:\.\d{1,2})?)/);
    if (m && +m[1] <= 4) P.gpa = Math.round(+m[1] * 25);
    if (P.gpa == null) { m = s.match(/(\d(?:\.\d{1,2})?)\s*(?:\/|من|out of)\s*5(?!\d)/); if (m && +m[1] <= 5) P.gpa = Math.round(+m[1] * 20); }
    if (P.gpa == null) {
      m = s.match(/(\d{2,3}(?:\.\d{1,2})?)\s*(?:%|٪|بالميه|في الميه|percent)/) || s.match(/(?:معدل[يه]?|نسبت[يه]|نسبه|درجت[يه]|grade|gpa|average|score)\D{0,12}(\d{2,3}(?:\.\d{1,2})?)/);
      if (m && +m[1] >= 40 && +m[1] <= 100) P.gpa = Math.round(+m[1]);
    }
    for (var k in FIELDS) if (has(s, FIELDS[k].k)) P.fields.push(k);
    if (P.fields.indexOf("lang") !== -1 && P.fields.length > 1 && !has(s, ["ترجمه", "translation", "لغات"])) P.fields.splice(P.fields.indexOf("lang"), 1);
    for (var c in COUNTRIES) if (has(s, COUNTRIES[c].k)) { P.country = c; break; }
    if (has(s, ["دكتوراه", "دكتوراة", "phd", "doctor"]) || has(s, ["ماجستير", "ماستر", "master", "دراسات عليا", "graduate"])) P.level = "grad";
    else if (has(s, ["بكالوريوس", "بكالريوس", "جامعه", "ثانويه", "ثانوي", "بكلوريا", "bachelor", "undergrad", "high school", "توجيهي"])) P.level = "bach";
    if (has(s, ["برنامج لغه", "سنه لغه", "تعلم اللغه", "تعلم الصيني", "language program", "language year"])) P.level = "lang";
    P.english = has(s, ["ielts", "ايلتس", "توفل", "toefl", "انجليزي", "english"]);
    P.chinese = has(s, ["hsk", "اتش اس كي"]);
    P.funded = has(s, ["ممول", "مجاني", "كامل", "fully funded", "free", "راتب", "stipend"]);
    return P;
  }

  /* ---------- الترشيح ---------- */
  function recommend(P) {
    var lv = P.level || "bach", fl = P.fields;
    var sch = SCH.map(function (x) {
      var sc = 0, notes = [];
      if (x.lv.indexOf(lv) === -1) sc -= 6; else sc += 3;
      if (fl.length) { var hit = fl.filter(function (f) { return x.f.indexOf(f) !== -1; }).length; sc += hit ? 2 + hit : -4; }
      if (P.country) sc += x.c === P.country ? 6 : (x.c ? -2 : 0);
      if (x.min && P.gpa != null) { if (P.gpa >= x.min) { sc += 3; notes.push(tx("معدلك يحقق الشرط (فوق " + x.min + "%)", "your GPA meets the " + x.min + "% minimum")); } else sc -= 10; }
      if (x.min && P.gpa == null) sc -= 1;
      sc += x.funded * (P.funded ? 1.2 : 0.6);
      if (P.english && (x.id === "hungary" || x.id === "kazakhstan")) { sc += 1.5; notes.push(tx("برامج كثيرة بالإنجليزية", "many English-taught programs")); }
      if (P.chinese && x.c === "cn") sc += 1.5;
      if (fl.indexOf("isl") !== -1 && x.id === "saudi") sc += 4;
      if (fl.indexOf("lang") !== -1 && x.id === "hit") sc += 4;
      if (fl.indexOf("med") !== -1 && x.id === "hungary") sc += 1;
      if ((fl.indexOf("cs") !== -1 || fl.indexOf("eng") !== -1) && (x.id === "csc" || x.id === "hungary")) sc += 1;
      return { x: x, sc: sc, notes: notes };
    }).filter(function (r) { return r.sc > 0; }).sort(function (a, b) { return b.sc - a.sc; }).slice(0, 3);

    var allowed = {}; sch.forEach(function (r) { allowed[r.x.id] = 1; });
    var uni = UNI.map(function (u) {
      var sc = 0;
      if (fl.length) fl.forEach(function (f) { sc += (u.f[f] || 0) * 3; }); else sc += 2;
      if (fl.length && !fl.some(function (f) { return u.f[f]; })) sc -= 10;
      if (P.country) sc += u.c === P.country ? 5 : -4;
      if (allowed[u.sch]) sc += 3;
      return { u: u, sc: sc };
    }).filter(function (r) { return r.sc > 0; }).sort(function (a, b) { return b.sc - a.sc; });
    // تنويع: لا أكثر من جامعتين من نفس الدولة إذا لم يحدّد الطالب دولة
    var pick = [], per = {};
    uni.forEach(function (r) { if (pick.length >= 3) return; if (!P.country && (per[r.u.c] || 0) >= 2) return; per[r.u.c] = (per[r.u.c] || 0) + 1; pick.push(r); });
    return { sch: sch, uni: pick };
  }

  function link(href, label) { return '<a href="' + esc(ROOT + href) + '">' + esc(label) + "</a>"; }

  function answer(msg) {
    var s = norm(msg), P = parse(msg);
    var known = P.fields.length || P.gpa != null || P.country || P.level;
    if (!known) {
      if (has(s, ["مرحبا", "السلام", "اهلا", "هلا", "hello", "hi ", "hey"])) return greet();
      if (has(s, ["csca"])) return "<p>" + esc(tx("اختبار CSCA مطلوب للبكالوريوس في الجامعات الصينية (رياضيات، فيزياء، كيمياء، لغة صينية حسب التخصص). ابدأ من هنا:", "CSCA is required for bachelor's admission in China (math, physics, chemistry, Chinese by major). Start here:")) + "</p><p>" + link("csca/#/placement", tx("🎯 اختبار تحديد المستوى", "🎯 Placement test")) + " · " + link("csca/", tx("أكاديمية CSCA", "CSCA academy")) + "</p>";
      var D = window.MEP && window.MEP.D, best = null, bs = 0;
      if (D && D.faq) D.faq.forEach(function (f) {
        var words = norm(L(f.q)).split(/\s+/).filter(function (w) { return w.length > 2; });
        var sc = words.filter(function (w) { return s.indexOf(w) !== -1; }).length;
        if (sc > bs) { bs = sc; best = f; }
      });
      if (best && bs >= 2) return "<p><b>" + esc(L(best.q)) + "</b></p><p>" + esc(L(best.a)) + "</p>";
      return "<p>" + esc(tx("حتى أرشّح لك بدقة، أخبرني بثلاثة أشياء: معدلك، والتخصص الذي تحبه، والمرحلة (بكالوريوس أو ماجستير). ويمكنك ذكر الدولة التي تفضّلها.", "To recommend accurately, tell me three things: your GPA, the field you like, and the level (bachelor's or master's). You can also mention a preferred country.")) + "</p><p class=\"adv-eg\">" + esc(tx("مثال: «معدلي 85% وأحب البرمجة والذكاء الاصطناعي، أريد بكالوريوس»", "Example: \"My GPA is 85% and I love programming and AI, I want a bachelor's\"")) + "</p>";
    }
    var R = recommend(P), lv = P.level || "bach";
    var lvName = { lang: tx("برنامج لغة", "language program"), bach: tx("بكالوريوس", "bachelor's"), grad: tx("دراسات عليا", "graduate") }[lv];
    var h = '<div class="adv-prof">' +
      (P.gpa != null ? "<span>📊 " + esc(tx("المعدل", "GPA")) + ": " + P.gpa + "%</span>" : "") +
      (P.fields.length ? "<span>💡 " + esc(P.fields.map(function (f) { return L(FIELDS[f].n); }).join(tx("، ", ", "))) + "</span>" : "") +
      "<span>🎓 " + esc(lvName) + (P.level ? "" : tx(" (افتراضي)", " (assumed)")) + "</span>" +
      (P.country ? "<span>📍 " + esc(L(COUNTRIES[P.country].n)) + "</span>" : "") + "</div>";
    if (R.sch.length) {
      h += "<p><b>" + esc(tx("🏆 أنسب المنح لك:", "🏆 Best-matching scholarships:")) + "</b></p><ol class=\"adv-list\">" +
        R.sch.map(function (r) { return "<li>" + link(r.x.url, L(r.x.n)) + "<small>" + esc(L(r.x.why)) + (r.notes.length ? " — " + esc(r.notes.join(tx("، ", ", "))) : "") + "</small></li>"; }).join("") + "</ol>";
    } else h += "<p>" + esc(tx("لم أجد منحة مطابقة تمامًا لهذه الشروط ضمن ما نغطيه حاليًا — جرّب تغيير الدولة أو المرحلة، أو تصفّح مكتبة الأدلة.", "No exact match among what we cover now — try another country or level, or browse the guides library.")) + " " + link("scholarships/", tx("مكتبة الأدلة", "Guides library")) + "</p>";
    if (R.uni.length && lv !== "lang") {
      h += "<p><b>" + esc(tx("🏛️ جامعات قوية في مجالك:", "🏛️ Strong universities in your field:")) + "</b></p><ol class=\"adv-list\">" +
        R.uni.map(function (r) { return "<li>" + esc(L(r.u.n)) + " — " + esc(L(r.u.city)) + "، " + esc(L(COUNTRIES[r.u.c].n)) + "<small>" + link("opportunities/map.html", tx("على الخريطة", "On the map")) + " · " + link((SCH.filter(function (x) { return x.id === r.u.sch; })[0] || {}).url || "opportunities/", tx("المنحة المناسبة", "Matching scholarship")) + "</small></li>"; }).join("") + "</ol>";
    }
    var tips = [];
    if (P.gpa != null && P.gpa < 75) tips.push(tx("معدلك أقل من المتوسط التنافسي؛ ركّز على برامج اللغة أو المنح الجامعية، وقوِّ ملفك بشهادة لغة وخطاب دافع ممتاز.", "Your GPA is below the competitive average; consider language programs or university scholarships and strengthen your file with a language certificate and a strong motivation letter."));
    if (P.gpa != null && P.gpa >= 90) tips.push(tx("معدلك ممتاز ويجعلك منافسًا قويًا في المنح الممولة بالكامل.", "Your GPA is excellent and makes you a strong candidate for fully funded scholarships."));
    if (lv === "bach" && (!P.country || P.country === "cn")) tips.push(tx("للبكالوريوس في الصين ستحتاج اختبار CSCA — ", "For a bachelor's in China you'll need the CSCA exam — ") + "@@csca");
    if (lv === "grad" && !P.english) tips.push(tx("للدراسات العليا جهّز شهادة IELTS أو TOEFL وخطة بحثية.", "For graduate study, prepare IELTS/TOEFL and a research plan."));
    tips.push(tx("الخطوة التالية: ", "Next step: ") + "@@next");
    h += "<p><b>" + esc(tx("✅ نصائح وخطوات:", "✅ Tips & next steps:")) + "</b></p><ul class=\"adv-list\">" + tips.map(function (t) {
      return "<li>" + esc(t).replace("@@csca", link("csca/#/placement", tx("ابدأ باختبار تحديد المستوى المجاني", "start with the free placement test"))).replace("@@next", link("opportunities/file-prep.html", tx("جهّز ملف المنحة", "prepare your file")) + " · " + link("opportunities/templates.html", tx("النماذج الجاهزة", "templates")) + " · " + link("opportunities/calendar.html", tx("مواعيد الإغلاق", "deadlines"))) + "</li>";
    }).join("") + "</ul>";
    h += '<p class="adv-disc">' + esc(tx("ترشيح استرشادي بناءً على ما كتبته — تحقّق دائمًا من الشروط في صفحة المنحة والمصدر الرسمي.", "Guidance only, based on what you wrote — always verify requirements on the scholarship page and official source.")) + "</p>";
    return h;
  }

  function greet() {
    return "<p>" + esc(tx("أهلًا بك 👋 أنا مستشار التخصصات والمنح في المنصة. اكتب لي معدلك والتخصص الذي تحبه والمرحلة، وسأرشّح لك أنسب 3 منح وجامعات مع روابطها.", "Hi 👋 I'm the platform's majors & scholarships advisor. Tell me your GPA, the field you like and the level, and I'll suggest the 3 best scholarships and universities with links.")) + "</p>";
  }

  /* ---------- الواجهة ---------- */
  var CHIPS = EN
    ? ["My GPA is 85% and I love programming and AI, bachelor's", "I want a fully funded master's in engineering in Europe", "GPA 92%, I want to study medicine", "I want to learn Chinese first"]
    : ["معدلي 85% وأحب البرمجة والذكاء الاصطناعي، أريد بكالوريوس", "أريد ماجستير ممول بالكامل في الهندسة بأوروبا", "معدلي 92% وأحب الطب", "أريد أتعلم اللغة الصينية أولًا"];

  function css() {
    var st = document.createElement("style");
    st.textContent = [
      ".adv-fab{position:fixed;bottom:68px;inset-inline-start:14px;z-index:61;height:44px;border-radius:999px;border:0;cursor:pointer;display:flex;align-items:center;gap:6px;padding:0 14px 0 12px;background:linear-gradient(90deg,#7a0d1e,#2b3a8f);color:#fff;font:800 .85rem 'Cairo','Tajawal',sans-serif;box-shadow:0 6px 18px rgba(43,58,143,.35)}",
      ".adv-fab span{font-size:1.15rem}",
      "@media(max-width:640px){.adv-fab{bottom:60px;inset-inline-start:10px;width:40px;height:40px;padding:0;justify-content:center;font-size:0}.adv-fab span{font-size:1.2rem}}",
      ".adv-panel{position:fixed;z-index:95;bottom:16px;inset-inline-start:16px;width:min(400px,calc(100vw - 32px));height:min(600px,calc(100vh - 32px));display:none;flex-direction:column;background:var(--mep-card,#fff);color:var(--mep-ink,#2a2430);border:1px solid var(--mep-line,#e7e2ee);border-radius:20px;box-shadow:0 20px 50px rgba(0,0,0,.28);overflow:hidden;font-family:'Tajawal',sans-serif}",
      ".adv-panel.open{display:flex}",
      "@media(max-width:640px){.adv-panel{inset:auto 0 0 0;width:100%;height:88vh;border-radius:20px 20px 0 0}}",
      ".adv-head{background:linear-gradient(120deg,#16224e,#7a0d1e 60%,#a31226);color:#fff;padding:12px 14px;display:flex;align-items:center;gap:10px}",
      ".adv-head b{font:800 1rem 'Cairo',sans-serif;display:block}.adv-head small{opacity:.85;font-size:.75rem}",
      ".adv-head .av{width:38px;height:38px;border-radius:50%;background:rgba(255,255,255,.18);display:grid;place-items:center;font-size:1.2rem;flex:none}",
      ".adv-x{margin-inline-start:auto;background:rgba(255,255,255,.15);border:0;color:#fff;width:32px;height:32px;border-radius:50%;cursor:pointer;font-size:1rem}",
      ".adv-body{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px;background:var(--mep-bg,#f6f4fa)}",
      ".adv-msg{max-width:92%;padding:10px 13px;border-radius:16px;font-size:.9rem;line-height:1.75}",
      ".adv-msg p{margin:0 0 6px}.adv-msg p:last-child{margin:0}",
      ".adv-bot{align-self:flex-start;background:var(--mep-card,#fff);border:1px solid var(--mep-line,#e7e2ee);border-start-start-radius:4px}",
      ".adv-me{align-self:flex-end;background:linear-gradient(90deg,#7a0d1e,#2b3a8f);color:#fff;border-start-end-radius:4px}",
      ".adv-list{margin:2px 0 8px;padding-inline-start:20px}.adv-list li{margin-bottom:6px}.adv-list small{display:block;color:var(--mep-muted,#6f6880);font-size:.8rem;line-height:1.6}",
      ".adv-msg a{color:var(--mep-navy-2,#2b3a8f);font-weight:800}",
      ".adv-prof{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}.adv-prof span{background:var(--mep-bg,#f6f4fa);border:1px solid var(--mep-line,#e7e2ee);border-radius:999px;padding:2px 10px;font-size:.78rem;font-weight:700}",
      ".adv-disc,.adv-eg{color:var(--mep-muted,#6f6880);font-size:.78rem}",
      ".adv-chips{display:flex;gap:6px;overflow-x:auto;padding:8px 12px 0;scrollbar-width:none;background:var(--mep-card,#fff)}.adv-chips::-webkit-scrollbar{display:none}",
      ".adv-chips button{flex:none;border:1px solid var(--mep-line,#e7e2ee);background:var(--mep-bg,#f6f4fa);color:var(--mep-ink,#2a2430);border-radius:999px;padding:5px 12px;font:700 .78rem 'Tajawal',sans-serif;cursor:pointer;white-space:nowrap}",
      ".adv-form{display:flex;gap:8px;padding:10px 12px 12px;background:var(--mep-card,#fff)}",
      ".adv-form textarea{flex:1;resize:none;border:1.5px solid var(--mep-line,#e7e2ee);border-radius:14px;padding:9px 12px;font:500 .9rem 'Tajawal',sans-serif;background:var(--mep-bg,#f6f4fa);color:var(--mep-ink,#2a2430);height:44px;outline:none}",
      ".adv-form button{flex:none;width:44px;height:44px;border-radius:50%;border:0;background:linear-gradient(90deg,#7a0d1e,#2b3a8f);color:#fff;font-size:1.1rem;cursor:pointer}",
      ".adv-typing{display:inline-flex;gap:4px}.adv-typing i{width:7px;height:7px;border-radius:50%;background:#a9a3b8;animation:advB 1s infinite}.adv-typing i:nth-child(2){animation-delay:.15s}.adv-typing i:nth-child(3){animation-delay:.3s}",
      "@keyframes advB{0%,80%,100%{opacity:.3;transform:translateY(0)}40%{opacity:1;transform:translateY(-3px)}}"
    ].join("\n");
    document.head.appendChild(st);
  }

  function mount() {
    css();
    var fab = document.createElement("button");
    fab.className = "adv-fab"; fab.type = "button";
    fab.innerHTML = "<span>🤖</span>" + esc(tx("المستشار الذكي", "Smart advisor"));
    var pan = document.createElement("div");
    pan.className = "adv-panel"; pan.setAttribute("role", "dialog"); pan.setAttribute("aria-label", tx("مستشار التخصصات والمنح", "Majors & scholarships advisor"));
    pan.innerHTML = '<div class="adv-head"><span class="av">🤖</span><div><b>' + esc(tx("مستشار التخصصات والمنح", "Majors & Scholarships Advisor")) + "</b><small>" + esc(tx("اسألني عن أنسب المنح والجامعات لك", "Ask me which scholarships and universities fit you")) + '</small></div><button class="adv-x" type="button" aria-label="close">✕</button></div>' +
      '<div class="adv-body"></div><div class="adv-chips">' + CHIPS.map(function (c) { return '<button type="button">' + esc(c) + "</button>"; }).join("") + "</div>" +
      '<form class="adv-form"><textarea rows="1" placeholder="' + esc(tx("اكتب معدلك وتخصصك المفضل…", "Type your GPA and preferred field…")) + '"></textarea><button type="submit" aria-label="send">➤</button></form>';
    document.body.appendChild(fab); document.body.appendChild(pan);
    var body = pan.querySelector(".adv-body"), ta = pan.querySelector("textarea");
    function add(html, me) { var d = document.createElement("div"); d.className = "adv-msg " + (me ? "adv-me" : "adv-bot"); d.innerHTML = html; body.appendChild(d); body.scrollTop = body.scrollHeight; return d; }
    function ask(q) {
      q = String(q || "").trim(); if (!q) return;
      add(esc(q), true); ta.value = "";
      var w = add('<span class="adv-typing"><i></i><i></i><i></i></span>');
      setTimeout(function () { w.innerHTML = answer(q); body.scrollTop = Math.max(0, w.offsetTop - 10); }, 550);
    }
    var started = false;
    function open() { pan.classList.add("open"); fab.style.display = "none"; if (!started) { started = true; add(greet()); } setTimeout(function () { ta.focus(); }, 50); }
    function close() { pan.classList.remove("open"); fab.style.display = ""; }
    fab.onclick = open;
    pan.querySelector(".adv-x").onclick = close;
    pan.querySelectorAll(".adv-chips button").forEach(function (b) { b.onclick = function () { ask(b.textContent); }; });
    pan.querySelector("form").onsubmit = function (e) { e.preventDefault(); ask(ta.value); };
    ta.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); ask(ta.value); } });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    if (/[#&]advisor\b/.test(location.hash)) open();
  }

  window.MEPAdvisor = { parse: parse, recommend: recommend, answer: answer };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
})();
