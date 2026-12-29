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
      tile: { ar: "الصين وتركيا وماليزيا وروسيا ودول أخرى", en: "China, Turkey, Malaysia, Russia and more" },
      sub: { ar: "جامعات في الصين وتركيا وماليزيا وروسيا وأوروبا والعالم العربي وغيرها: المدينة والنوع والرسوم الموثقة وروابط المواقع الرسمية.", en: "Universities in China, Turkey, Malaysia, Russia, Europe, the Arab world and beyond: city, type, documented fees and official website links." } },
    { r: "countries", special: true, ico: "🌏", name: { ar: "الدول", en: "Countries" },
      tile: { ar: "الصين وتركيا وماليزيا والمجر وروسيا وغيرها", en: "China, Turkey, Malaysia, Hungary, Russia and more" },
      sub: { ar: "الدول والمدن الدراسية: ماذا تقدّم كل وجهة وما المتاح فيها على المنصة.", en: "Study countries and cities: what each destination offers and what is available on the platform." } },
    { r: "majors", kind: "major", ico: "📚", name: { ar: "التخصصات", en: "Majors" },
      tile: { ar: "اختر مجالك الدراسي", en: "Choose your field" },
      sub: { ar: "نظرة عامة على أشهر التخصصات وما يناسب كلًّا منها.", en: "An overview of popular majors and what suits each." } },
    { r: "courses", kind: "course", ico: "🎬", name: { ar: "الدورات", en: "Courses" },
      tile: { ar: "دورات مجانية وأكاديمية CSCA", en: "Free courses and the CSCA Academy" },
      sub: { ar: "دورات مجانية من جهات معروفة مع بيان واضح لحالة الشهادة، إضافة إلى دورات الأكاديمية المسجّلة والاختبارات التجريبية.", en: "Free courses from well-known providers with a clear statement of the certificate status, plus the academy's recorded courses and mock exams." } },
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
    { r: "ai", kind: "ai", ico: "🤖", name: { ar: "أدوات الذكاء الاصطناعي", en: "AI tools" },
      tile: { ar: "حاسبات وقوالب أوامر وأدلة أدوات", en: "Calculators, prompt builders and a tool directory" },
      sub: { ar: "أدوات تسهّل على الطالب الحساب والتخطيط والكتابة والمذاكرة: أدوات مدمجة تعمل على جهازك، وقوالب أوامر جاهزة لأي مساعد ذكاء اصطناعي، ودليل لأدوات خارجية مفيدة.", en: "Tools that make calculating, planning, writing and studying easier: built-in tools that run on your device, ready-made prompts for any AI assistant, and a directory of useful external tools." } },
    { r: "learn", special: true, hidden: true, ico: "🎧", name: { ar: "مختبر اللغات", en: "Language lab" },
      sub: { ar: "دروس تفاعلية بالصوت: الحروف والنطق والمفردات والمحادثة والقواعد، مع اختبارات وبطاقات وتقدّم محفوظ على جهازك.", en: "Interactive lessons with sound: letters, pronunciation, vocabulary, dialogues and grammar, with quizzes, flashcards and progress saved on your device." } },
    { r: "cities", kind: "destination", hidden: true, ico: "📍", name: { ar: "المدن والوجهات", en: "Cities & destinations" },
      sub: { ar: "المدن والوجهات الدراسية.", en: "Study cities and destinations." } }
  ];
  function secByR(r) { return SECTIONS.filter(function (s) { return s.r === r; })[0]; }
  function secByKind(k) { return SECTIONS.filter(function (s) { return s.kind === k; })[0]; }
  function navKey(sec) { return sec.r === "learn" ? "ex-languages" : sec.hidden ? "ex-countries" : "ex-" + sec.r; }

  var COUNTRIES = {
    CN: { flag: "🇨🇳", name: { ar: "الصين", en: "China" }, blurb: { ar: "مئات الجامعات، ومنح حكومية وإقليمية وجامعية، واختبارا CSCA وHSK.", en: "Hundreds of universities, national, provincial and university scholarships, and the CSCA and HSK tests." } },
    TR: { flag: "🇹🇷", name: { ar: "تركيا", en: "Turkey" }, blurb: { ar: "جامعات حكومية ووقفية، ومنحة Türkiye Bursları، واختبار YÖS وسنة اللغة التركية.", en: "State and foundation universities, the Türkiye Scholarships, the YÖS exam and the Turkish language year." } },
    MY: { flag: "🇲🇾", name: { ar: "ماليزيا", en: "Malaysia" }, blurb: { ar: "جامعات حكومية وخاصة وفروع لجامعات أجنبية، ومنحتا MIS وMTCP للدراسات العليا.", en: "Public and private universities, branch campuses of foreign universities, and the MIS and MTCP scholarships for postgraduate study." } },
    HU: { flag: "🇭🇺", name: { ar: "المجر", en: "Hungary" }, blurb: { ar: "جامعات في بودابست وديبريسين وسيغيد وغيرها، ومنحة Stipendium Hungaricum الحكومية. تفاصيل المنحة الكاملة في صفحة المنحة المجرية.", en: "Universities in Budapest, Debrecen, Szeged and elsewhere, plus the Stipendium Hungaricum government scholarship. Full scholarship details are on the Hungary scholarship page." } },
    RU: { flag: "🇷🇺", name: { ar: "روسيا", en: "Russia" }, blurb: { ar: "جامعات حكومية عريقة في موسكو وسان بطرسبرغ وقازان وغيرها، وتقدّم روسيا منحًا حكومية للطلاب الأجانب.", en: "Long-established state universities in Moscow, Saint Petersburg, Kazan and elsewhere; Russia offers government scholarships to foreign students." } },
    KZ: { flag: "🇰🇿", name: { ar: "كازاخستان", en: "Kazakhstan" }, blurb: { ar: "جامعات في ألماتي وأستانا، ومنحة حكومية كازاخستانية للأجانب؛ تفاصيلها في صفحة المنحة الكازاخستانية.", en: "Universities in Almaty and Astana, plus a Kazakh government scholarship for foreign students; details are on the Kazakhstan scholarship page." } },
    IN: { flag: "🇮🇳", name: { ar: "الهند", en: "India" }, blurb: { ar: "جامعات ومعاهد تقنية كبرى مثل معاهد IIT، حكومية وخاصة، وتتوفر منح حكومية للأجانب مثل منح ICCR.", en: "Major universities and technical institutes such as the IITs, public and private; government scholarships for foreigners such as ICCR are available." } },
    EG: { flag: "🇪🇬", name: { ar: "مصر", en: "Egypt" }, blurb: { ar: "جامعات حكومية وخاصة وجامعة الأزهر، وتستقبل طلابًا عربًا وأجانب.", en: "Public and private universities including Al-Azhar, welcoming Arab and international students." } },
    JO: { flag: "🇯🇴", name: { ar: "الأردن", en: "Jordan" }, blurb: { ar: "جامعات حكومية وخاصة في عمّان وإربد والزرقاء وغيرها، وتستقبل طلابًا عربًا وأجانب.", en: "Public and private universities in Amman, Irbid, Zarqa and elsewhere, welcoming Arab and international students." } },
    SA: { flag: "🇸🇦", name: { ar: "السعودية", en: "Saudi Arabia" }, blurb: { ar: "جامعات حكومية وخاصة كبرى، وتقدّم بعض الجامعات السعودية منحًا للطلاب الدوليين.", en: "Major public and private universities; some Saudi universities offer scholarships to international students." } },
    AE: { flag: "🇦🇪", name: { ar: "الإمارات", en: "United Arab Emirates" }, blurb: { ar: "جامعات حكومية وخاصة وفروع لجامعات أجنبية في أبوظبي والشارقة والعين وعجمان.", en: "Public and private universities and branch campuses of foreign universities in Abu Dhabi, Sharjah, Al Ain and Ajman." } },
    QA: { flag: "🇶🇦", name: { ar: "قطر", en: "Qatar" }, blurb: { ar: "جامعة قطر الحكومية وجامعة حمد بن خليفة، وفي الدوحة فروع لجامعات أجنبية.", en: "Qatar University and Hamad Bin Khalifa University, with branch campuses of foreign universities in Doha." } },
    OM: { flag: "🇴🇲", name: { ar: "عُمان", en: "Oman" }, blurb: { ar: "جامعة السلطان قابوس، جامعة حكومية في مسقط.", en: "Sultan Qaboos University, a state university in Muscat." } },
    KW: { flag: "🇰🇼", name: { ar: "الكويت", en: "Kuwait" }, blurb: { ar: "جامعة الكويت، جامعة حكومية في مدينة الكويت.", en: "Kuwait University, a state university in Kuwait City." } },
    BH: { flag: "🇧🇭", name: { ar: "البحرين", en: "Bahrain" }, blurb: { ar: "جامعة البحرين، جامعة حكومية.", en: "The University of Bahrain, a state university." } },
    LB: { flag: "🇱🇧", name: { ar: "لبنان", en: "Lebanon" }, blurb: { ar: "الجامعة الأمريكية في بيروت، من أعرق الجامعات الخاصة في المنطقة.", en: "The American University of Beirut, one of the region's oldest private universities." } },
    PS: { flag: "🇵🇸", name: { ar: "دولة فلسطين", en: "State of Palestine" }, blurb: { ar: "جامعات فلسطينية عريقة مثل جامعة النجاح الوطنية وجامعة بيرزيت والجامعة الإسلامية في غزة وجامعة القدس، وتدرّس معظمها بالعربية والإنجليزية.", en: "Long-established Palestinian universities such as An-Najah National University, Birzeit University, the Islamic University of Gaza and Al-Quds University, teaching mostly in Arabic and English." } },
    YE: { flag: "🇾🇪", name: { ar: "اليمن", en: "Yemen" }, blurb: { ar: "جامعات يمنية حكومية عريقة مثل جامعة صنعاء وجامعة عدن.", en: "Long-established Yemeni state universities such as Sana'a University and the University of Aden." } },
    DE: { flag: "🇩🇪", name: { ar: "ألمانيا", en: "Germany" }, blurb: { ar: "جامعات حكومية رسومها منخفضة أو معدومة في كثير من الولايات (تختلف حسب الولاية والبرنامج)، ومن المنح المعروفة DAAD.", en: "State universities with low or no tuition in many federal states (varies by state and programme); DAAD is a well-known scholarship." } },
    GB: { flag: "🇬🇧", name: { ar: "المملكة المتحدة", en: "United Kingdom" }, blurb: { ar: "جامعات عريقة عالمية الصيت، ومن المنح المعروفة Chevening للدراسات العليا.", en: "Renowned long-established universities; Chevening is a well-known scholarship for postgraduate study." } },
    FR: { flag: "🇫🇷", name: { ar: "فرنسا", en: "France" }, blurb: { ar: "جامعات حكومية ومعاهد كبرى، ومن المنح المعروفة Eiffel للماجستير والدكتوراه.", en: "State universities and leading institutes; Eiffel is a well-known scholarship for master's and PhD study." } },
    IT: { flag: "🇮🇹", name: { ar: "إيطاليا", en: "Italy" }, blurb: { ar: "جامعات حكومية عريقة وكليات بوليتكنيك، وتتوفر منح للطلاب الدوليين.", en: "Long-established state universities and polytechnics, with scholarships available for international students." } },
    PL: { flag: "🇵🇱", name: { ar: "بولندا", en: "Poland" }, blurb: { ar: "جامعات حكومية، ومن برامج المنح المعروفة منح وكالة NAWA للطلاب الأجانب.", en: "State universities; the NAWA agency's scholarships for foreign students are a well-known programme." } },
    CZ: { flag: "🇨🇿", name: { ar: "التشيك", en: "Czechia" }, blurb: { ar: "جامعات حكومية عريقة في براغ وبرنو وأولوموك، وتتوفر منح حكومية للأجانب.", en: "Long-established state universities in Prague, Brno and Olomouc, with government scholarships available for foreigners." } },
    US: { flag: "🇺🇸", name: { ar: "الولايات المتحدة", en: "United States" }, blurb: { ar: "جامعات خاصة وحكومية رائدة؛ التكلفة مرتفعة عمومًا، وتتوفر مساعدات مالية ومنح (مثل Fulbright للدراسات العليا).", en: "Leading private and public universities; costs are generally high, with financial aid and scholarships available (such as Fulbright for graduate study)." } },
    CA: { flag: "🇨🇦", name: { ar: "كندا", en: "Canada" }, blurb: { ar: "جامعات حكومية بحثية كبرى؛ تتوفر منح وتمويل من الجامعات نفسها.", en: "Major public research universities; scholarships and funding are available from the universities themselves." } },
    AU: { flag: "🇦🇺", name: { ar: "أستراليا", en: "Australia" }, blurb: { ar: "جامعات حكومية بحثية، ومن المنح المعروفة Australia Awards للدول المؤهلة.", en: "Public research universities; Australia Awards is a well-known scholarship for eligible countries." } },
    JP: { flag: "🇯🇵", name: { ar: "اليابان", en: "Japan" }, blurb: { ar: "جامعات حكومية وخاصة رائدة، ومن المنح المعروفة منحة MEXT الحكومية.", en: "Leading public and private universities; the MEXT government scholarship is well known." } },
    KR: { flag: "🇰🇷", name: { ar: "كوريا الجنوبية", en: "South Korea" }, blurb: { ar: "جامعات حكومية وخاصة رائدة، ومن المنح المعروفة منحة GKS الحكومية.", en: "Leading public and private universities; the GKS government scholarship is well known." } }
  };
  var CORDER = ["CN", "TR", "MY", "HU", "RU", "KZ", "IN", "EG", "JO", "SA", "AE", "QA", "OM", "KW", "BH", "LB", "PS", "YE", "DE", "GB", "FR", "IT", "PL", "CZ", "US", "CA", "AU", "JP", "KR"];
  /* دول إضافية (من ملف countries.js): بطاقة عامة لكل دولة ليس لها نص مكتوب بخط اليد */
  (function () {
    var M = window.MEEP_COUNTRIES || {};
    function flagOf(c) { return c.length === 2 ? String.fromCharCode(0xD83C, 0xDDE6 + c.charCodeAt(0) - 65, 0xD83C, 0xDDE6 + c.charCodeAt(1) - 65) : "🌐"; }
    Object.keys(M).forEach(function (c) {
      if (COUNTRIES[c] || (window.MEPPOLICY && MEPPOLICY.blocked(c))) return;
      COUNTRIES[c] = { flag: flagOf(c), name: { ar: M[c][0], en: M[c][1] },
        blurb: { ar: "جامعات ومؤسسات تعليم عالٍ في " + M[c][0] + ": بطاقات تعريفية بأسمائها ومواقعها الرسمية.", en: "Universities and higher-education institutions in " + M[c][1] + ": introductory cards with their names and official websites." } };
      CORDER.push(c);
    });
  })();
  function cName(c) { return COUNTRIES[c] ? pick(COUNTRIES[c].name) : (c || ""); }

  /* ---------- واجهة المرجع (كحلي وذهبي) بصور حقيقية: الجامعات والدول ----------
     البانر بصورة، البحث مع زر التصفية، رقائق الدول بأعلامها، بطاقات صور كبيرة بإطار ذهبي وصفوف مختصرة.
     الصور من theme.js (MEPPH) وأنماطها في opportunities/lux.css. */
  var PH = window.MEPPH || { topic: function () { return ""; }, country: function () { return ""; }, city: function () { return ""; }, uni: function () { return ""; }, best: function () { return ""; }, set: function () {} };
  var TOPIC = { universities: "campus", countries: "world", country: "world", destinations: "world", scholarships: "grad", tests: "exam", majors: "lab", articles: "library",
    languages: "library", learn: "library", courses: "library", tools: "study", services: "study", ai: "study", favs: "study" };
  var REG = [
    ["arab", { ar: "العالم العربي", en: "Arab world" }, "DZ BH KM DJ EG IQ JO KW LB LY MR MA OM PS QA SA SO SD SY TN AE YE"],
    ["asia", { ar: "آسيا", en: "Asia" }, "AF AM AZ BD BT BN KH CN GE HK IN ID IR JP KZ KG LA MO MY MV MN MM NP KP PK PH SG KR LK TW TJ TH TL TM TR UZ VN"],
    ["europe", { ar: "أوروبا", en: "Europe" }, "AL AD AT BY BE BA BG HR CY CZ DK EE FI FR DE GR HU IS IE IT XK LV LI LT LU MT MD MC ME NL MK NO PL PT RO RU SM RS SK SI ES SE CH UA GB VA"],
    ["americas", { ar: "الأمريكتان", en: "Americas" }, "AG AR BS BB BZ BO BR CA CL CO CR CU DM DO EC SV GD GT GY HT HN JM MX NI PA PY PE KN LC VC SR TT US UY VE"],
    ["africa", { ar: "أفريقيا", en: "Africa" }, "AO BJ BW BF BI CV CM CF TD CD CG CI GQ ER SZ ET GA GM GH GN GW KE LS LR MG MW ML MU MZ NA NE NG RW ST SN SC SL ZA SS TZ TG UG ZM ZW"],
    ["oceania", { ar: "أوقيانوسيا", en: "Oceania" }, "AU FJ KI MH FM NR NZ PW PG WS SB TO TV VU"]
  ];
  function regOf(c) { for (var i = 0; i < REG.length; i++) if ((" " + REG[i][2] + " ").indexOf(" " + c + " ") > -1) return REG[i][0]; return ""; }
  function ico(n) { return window.MEPICON ? MEPICON.svg(n) : ""; }
  function fImg(c, w) { return /^[A-Z]{2}$/.test(c || "") ? '<img class="lx-fl" src="../assets/flags/r/' + c.toLowerCase() + '.webp" alt="" width="' + (w || 22) + '" height="' + Math.round((w || 22) * .75) + '" loading="lazy" decoding="async">' : ""; }
  var ARR = { l: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>', r: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>' };
  function arr() { return '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ARR[lang === "en" ? "r" : "l"] + "</svg>"; }
  function chv() { return '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (lang === "en" ? "m9 18 6-6-6-6" : "m15 18-6-6 6-6") + '"/></svg>'; }
  /* البانر: صورة حقيقية في جهة، والعنوان والوصف وزر ذهبي في الجهة الأخرى */
  function lxHero(o) {
    return '<section class="lx-hero ex-lxh" aria-labelledby="exT">' +
      (o.img ? '<img class="lx-art lx-nf" src="' + esc(o.img) + '" width="1200" height="675" alt="" fetchpriority="high" decoding="async">' : "") +
      '<div class="lx-tx"><h1 id="exT">' + (o.flag ? fImg(o.flag, 30) + " " : "") + esc(o.h1) + "</h1>" + (o.lead ? '<p class="lx-lead">' + esc(o.lead) + "</p>" : "") +
      (o.cta ? '<a class="lx-cta" href="' + esc(o.cta[0]) + '"><span>' + esc(o.cta[1]) + "</span></a>" : "") + "</div></section>";
  }
  function lxSearch(id, val, ph, open) {
    return '<form class="lx-search" role="search" id="' + id + 'f"><label class="lx-sf"><span class="lx-sr">' + esc(ph) + '</span><input type="search" id="' + id + '" placeholder="' + esc(ph) + '" value="' + esc(val || "") + '" autocomplete="off" enterkeyhint="search">' +
      '<button type="submit" aria-label="' + esc(X("بحث", "Search")) + '">' + ico("search") + "</button></label>" +
      '<button type="button" class="lx-filter" id="' + id + 'flt" aria-controls="' + id + 'fp" aria-expanded="' + (open ? "true" : "false") + '" aria-label="' + esc(X("خيارات التصفية", "Filter options")) + '" title="' + esc(X("خيارات التصفية", "Filter options")) + '">' + ico("sliders") + "</button></form>";
  }
  function wireLxSearch(root, id, onInput) {
    var f = $("#" + id + "f", root), q = $("#" + id, root), b = $("#" + id + "flt", root), fp = $("#" + id + "fp", root);
    if (f) f.addEventListener("submit", function (e) { e.preventDefault(); if (q) q.blur(); });
    if (q && onInput) q.addEventListener("input", function (e) { onInput(e.target.value); });
    if (b && fp) b.addEventListener("click", function () { fp.hidden = !fp.hidden; b.setAttribute("aria-expanded", fp.hidden ? "false" : "true"); if (!fp.hidden) { var x = fp.querySelector("select,button"); if (x) x.focus(); } });
  }
  function lxChip(val, label, on, flag, attr) {
    return '<button type="button" class="lx-chip" ' + (attr || "data-c") + '="' + esc(val) + '" aria-pressed="' + (on ? "true" : "false") + '"><span>' + esc(label) + "</span>" + (flag ? fImg(flag) : "") + "</button>";
  }
  function lxH(t, n) { return '<h2 class="lx-h">' + esc(t) + (n != null ? ' <small class="lx-hn">' + esc(num(n)) + "</small>" : "") + "</h2>"; }
  /* بطاقة صورة كبيرة (جامعة لها صورتها أو دولة) */
  function lxBig(o) {
    return '<article class="lx-card ' + (o.cls || "") + '"><a class="lx-ln" href="' + esc(o.href) + '">' +
      '<img class="lx-ph" src="' + esc(sm(o.img)) + '" width="480" height="300" alt="" loading="lazy" decoding="async">' +
      (o.c ? '<span class="lx-ct"><span>' + esc(cName(o.c)) + "</span>" + fImg(o.c) + "</span>" : "") +
      '<span class="lx-cap"><b class="lx-t">' + esc(o.t) + "</b>" + (o.sub ? '<span class="lx-lv">' + esc(o.sub) + "</span>" : "") +
      '<span class="lx-more">' + esc(o.more || X("عرض التفاصيل", "View details")) + arr() + "</span></span></a>" +
      "</article>";
  }
  /* البطاقة الموحّدة (الأنماط: .ds-sc في ds.css): صورة 16:10، المفضلة، العلم، الاسم، الجهة، ثلاثة أسطر حقيقية، وزر التفاصيل */
  function sm(u) { return String(u || "").replace(/(assets\/ph\/)(?!sm\/)/, "$1sm/"); }
  function favBtn(it) { var k = fkey(it), on = !!favs()[k]; return '<button type="button" class="ds-fav" data-fav="' + esc(k) + '" aria-pressed="' + (on ? "true" : "false") + '" aria-label="' + esc(X("أضف إلى المفضلة", "Save") + ": " + pick(it.title)) + '">' + ico("heart") + "</button>"; }
  function scRow(i, t) { return t ? "<li>" + ico(i) + "<span>" + esc(t) + "</span></li>" : ""; }
  function photoCard(it) {
    var m = it.meta || {}, sub = subTitle(it), fee = m.tuition ? clip(pick(m.tuition), 60) : "", ty = (it.tags || []).slice(0, 2).map(tagLabel).join(X("، ", ", "));
    return '<article class="ds-sc"><div class="ds-sc-ph"><img class="ph" src="' + esc(sm(PH.best(it, "campus"))) + '" width="480" height="300" alt="" loading="lazy" decoding="async"></div>' + favBtn(it) +
      '<div class="ds-sc-b"><div class="ds-sc-c">' + fImg(it.country, 18) + "<span>" + esc(cName(it.country)) + '</span></div><h3><a href="' + esc(itemHref(it)) + '">' + esc(pick(it.title)) + "</a></h3>" + (sub ? '<div class="ds-sc-o" dir="auto">' + esc(sub) + "</div>" : "") +
      "<ul>" + scRow("pin", it.city ? cityLabel(it) : "") + scRow("landmark", ty) + scRow("wallet", fee) + "</ul>" +
      '<span class="ds-sc-go" aria-hidden="true">' + X("التفاصيل", "Details") + chv() + "</span></div></article>";
  }
  function uniList(rows) { return '<div class="ds-grid">' + rows.map(photoCard).join("") + "</div>"; }

  /* الوسوم مخزّنة بالعربية؛ هذا القاموس لعرضها بالإنجليزية */
  var TAGS_EN = {
    "هندسة وتقنية": "Engineering & technology", "طب وصحة": "Medicine & health", "تربية": "Education", "زراعة": "Agriculture",
    "اقتصاد وقانون": "Economics & law", "لغات": "Languages", "قوميات": "Nationalities", "علوم البحار": "Ocean science",
    "حكومية": "Public", "خاصة": "Private", "فرع جامعة أجنبية": "Foreign branch campus", "إسلامية": "Islamic",
    "هندسة": "Engineering", "علوم": "Science", "إنسانيات": "Humanities", "طب": "Medicine", "اقتصاد": "Economics", "حاسوب": "Computing",
    "تقنية": "Technology", "شامل": "Comprehensive", "رياضيات": "Maths", "فيزياء": "Physics", "كيمياء": "Chemistry",
    "لغة صينية": "Chinese language", "صيني": "Chinese", "إنجليزي": "English", "تركي": "Turkish", "تقديم": "Applying", "جامعات": "Universities",
    "بكالوريوس": "Bachelor", "ماجستير": "Master", "دكتوراه": "PhD", "تركيا": "Turkey", "ماليزيا": "Malaysia",
    "دراسات عليا": "Graduate study",
    "شهادة مجانية": "Free certificate", "شارة رقمية": "Digital badge", "الشهادة تختلف": "Certificate varies", "بدون شهادة": "No certificate",
    "برمجة": "Programming", "ذكاء اصطناعي": "Artificial intelligence", "علم البيانات": "Data science", "قواعد البيانات": "Databases",
    "تطوير الويب": "Web development", "تطوير الألعاب": "Game development", "أعمال وتسويق": "Business & marketing",
    "سحابة وشبكات": "Cloud & networking", "اللغة الإنجليزية": "English language", "رياضيات وعلوم": "Maths & science",
    "مهارات مهنية": "Professional skills", "دورات عربية": "Arabic-language courses",
    "قبول جامعي": "University admission", "لغات أخرى": "Other languages", "شهادات وطنية": "National certificates", "ترخيص مهني": "Professional licensing",
    "ألماني": "German", "فرنسي": "French", "إسباني": "Spanish", "إيطالي": "Italian", "ياباني": "Japanese", "كوري": "Korean", "روسي": "Russian",
    "قانون": "Law", "إدارة أعمال": "Business",
    "أداة مدمجة": "Built-in tool", "قالب أوامر": "Prompt builder", "أداة خارجية": "External tool",
    "حسابات الدراسة": "Study calculations", "التكاليف والمنح": "Costs and funding", "التخطيط والمتابعة": "Planning and tracking",
    "كتابة وتحرير": "Writing and editing", "دراسة وتعلّم": "Study and learning", "إرشاد وتوجيه": "Guidance", "بحث علمي": "Research",
    "مساعدات ذكاء عام": "General assistants", "تعلّم اللغات": "Language learning", "كتابة وترجمة": "Writing and translation",
    "عروض وتصميم": "Slides and design", "إنتاجية وصوت": "Productivity and audio", "برمجة وبيانات": "Code and data", "مسار مهني": "Career"
  };
  function tagLabel(t) { return lang === "en" && TAGS_EN[t] ? TAGS_EN[t] : t; }

  /* حالة الشهادة في الدورات: الرمز يُخزَّن في meta.cert (free | badge | varies | none) */
  var CERT = {
    free: { ico: "🏅", name: { ar: "شهادة إتمام مجانية", en: "Free completion certificate" }, help: { ar: "تمنحها الجهة المقدِّمة مجانًا عند استيفاء شروط الدورة.", en: "Issued free by the provider once you meet the course requirements." } },
    badge: { ico: "🎖", name: { ar: "شارة رقمية", en: "Digital badge" }, help: { ar: "إثبات رقمي يمكن مشاركته بدل الشهادة الورقية.", en: "A digital credential you can share instead of a paper certificate." } },
    varies: { ico: "ℹ️", name: { ar: "تختلف حسب الدورة", en: "Varies by course" }, help: { ar: "الشروط تختلف أو لم نؤكد سياسة موحّدة؛ راجع صفحة الدورة.", en: "Conditions vary or we could not confirm one policy; check the course page." } },
    none: { ico: "📖", name: { ar: "بدون شهادة", en: "No certificate" }, help: { ar: "مواد للتعلّم فقط دون شهادة.", en: "Learning material only, with no certificate." } }
  };
  var CERT_TAGS = ["شهادة مجانية", "شارة رقمية", "الشهادة تختلف", "بدون شهادة"];
  function certOf(it) { var c = it.meta && it.meta.cert; return c && CERT.hasOwnProperty(c) ? CERT[c] : null; }
  function certLine(it) { var c = certOf(it); return c ? c.ico + " " + pick(c.name) : ""; }

  /* قسم أدوات الذكاء الاصطناعي: النوع في meta.type (tool | prompt | ext) والتصنيف في meta.cat */
  var AITYPE = {
    tool: { ico: "🧮", name: { ar: "أداة مدمجة", en: "Built-in tool" }, note: { ar: "حسابات تقريبية تعمل على جهازك ولا تُرسل بياناتك إلى أي جهة. الجامعات والمنح تعتمد قواعدها الخاصة، فاستخدم النتيجة للتقدير فقط.", en: "Approximate calculations that run on your device and send your data nowhere. Universities and scholarships use their own rules, so use the result as an estimate only." } },
    prompt: { ico: "✍️", name: { ar: "قالب أوامر", en: "Prompt builder" }, note: { ar: "قالب يجهّز لك نص أمر فقط؛ لا ترسل المنصة شيئًا إلى أي خدمة. راجع إجابة المساعد فقد تخطئ، ولا تنسخها كما هي في طلباتك: اكتب بنفسك والتزم بسياسة جهتك في استخدام الذكاء الاصطناعي.", en: "This template only prepares prompt text; the platform sends nothing to any service. Check the assistant's answer, which can be wrong, and do not paste it unchanged into applications: write it yourself and follow your institution's AI policy." } },
    ext: { ico: "🔗", name: { ar: "أداة خارجية", en: "External tool" }, note: { ar: "هذه جهة مستقلة عن المنصة. الأسعار والحدود المجانية وشروط الاستخدام تتغيّر، فتحقّق منها في موقع الأداة. لا تُدخل بيانات شخصية حساسة، والتزم بسياسة جامعتك في استخدام الذكاء الاصطناعي.", en: "This is a service independent of the platform. Prices, free limits and terms change, so check them on the tool's site. Do not enter sensitive personal data, and follow your university's AI policy." } }
  };
  var PRICE = { free: { ar: "مجاني", en: "Free" }, freemium: { ar: "مجاني مع خطط مدفوعة", en: "Free tier with paid plans" } };
  function aiType(it) { return it.kind === "ai" && it.meta && AITYPE[it.meta.type] ? AITYPE[it.meta.type] : null; }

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
      ? '<details class="mep-note ex-notes"><summary>' + X("ℹ ملاحظات عن الرسوم في الصين وتركيا وماليزيا (اضغط للعرض)", "ℹ Notes on fees in China, Turkey and Malaysia (tap to view)") + "</summary>" + body + "</details>"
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
  /* سياسة المحتوى (opportunities/theme.js): تُستبعد البيانات المحظورة من كل مصدر قبل العرض والبحث والعدّ */
  function pol(rows) { return window.MEPPOLICY ? MEPPOLICY.clean(rows) : rows; }
  function seedItems() { return pol(window.MEEP_CATALOG_SEED || []).map(function (r) { var o = {}; for (var k in r) o[k] = r[k]; o.id = r.kind + ":" + r.slug; if (o.published == null) o.published = true; return o; }).sort(byPos); }
  /* البيانات المضمّنة (seed-1..7، ~630KB) نسخة احتياطية فقط: لا تُحمَّل إلا إن تأخرت قاعدة البيانات أو فشلت */
  var SEEDS = [["seed-1.js", "20261226a"], ["seed-2.js", "20261209a"], ["seed-3.js", "20261209a"], ["seed-4.js", "20261209b"], ["seed-5.js", "20261210a"], ["seed-6.js", "20261210a"], ["seed-7.js", "20261227b"]], seedP = null;
  function addScript(f) { return new Promise(function (res) { var s = document.createElement("script"); s.src = f[0] + "?v=" + f[1]; s.onload = s.onerror = function () { res(); }; document.head.appendChild(s); }); }
  function fromSeed() {
    if (!seedP) seedP = addScript(SEEDS[0]).then(function () { return Promise.all(SEEDS.slice(1).map(addScript)); });
    return seedP.then(function () { if (SRC !== "db") { ITEMS = seedItems(); SRC = "seed"; } return ITEMS; });
  }
  /* يجلب كل الصفوف على دفعات: الخادم يحدّ الرد الواحد (1000 صف) والكتالوج أكبر من ذلك */
  function getAll(path) {
    var ctl = ("AbortController" in window) ? new AbortController() : null, to = ctl ? setTimeout(function () { ctl.abort(); }, 15000) : null;
    function one(off, cnt) {
      var h = { apikey: CFG.supabaseAnonKey }; if (cnt) h.Prefer = "count=exact";
      return fetch(CFG.supabaseUrl + "/rest/v1/" + path + "&limit=1000&offset=" + off, { headers: h, signal: ctl ? ctl.signal : undefined }).then(function (r) {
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
    }).then(function (rows) { if (to) clearTimeout(to); return pol(rows); }, function (e) { if (to) clearTimeout(to); throw e; });
  }
  /* الكتالوج (~3500 صف) كبير على شبكات الجوال، لذلك:
     1) نحفظ آخر نسخة من قاعدة البيانات في Cache Storage ونعرضها فورًا في الزيارات التالية، ونحدّثها في الخلفية كل 3 ساعات.
     2) في أول زيارة: إن لم تصل البيانات خلال 3.5 ثانية نعرض البيانات المضمّنة (المحمّلة أصلًا)، ثم نعيد رسم الصفحة الحالية عند وصول القاعدة.
     3) النسخة الاحتياطية الكبيرة seed-7 لا تُحمَّل إلا عند فشل القاعدة. */
  var DB_WAIT = 4000, CACHE_NAME = "mep-data-catalog", CACHE_KEY = "./__catalog_v1", CACHE_TTL = 3 * 36e5;
  var CAT_PATH = "catalog_items?select=*&published=eq.true&order=kind.asc,slug.asc";
  function readCache() {
    if (!window.caches) return Promise.resolve(null);
    return caches.open(CACHE_NAME).then(function (c) { return c.match(CACHE_KEY); })
      .then(function (r) { return r ? r.json() : null; })
      .then(function (o) { if (o && o.rows) o.rows = pol(o.rows); return o && o.rows && o.rows.length ? o : null; }, function () { return null; });
  }
  function writeCache(rows) {
    if (!window.caches) return;
    try { caches.open(CACHE_NAME).then(function (c) { return c.put(CACHE_KEY, new Response(JSON.stringify({ t: Date.now(), rows: rows }), { headers: { "Content-Type": "application/json" } })); }).catch(function () {}); } catch (e) {}
  }
  /* إعادة رسم الصفحة الحالية بالبيانات الكاملة، إلا إذا كان الطالب يكتب في حقل بحث/تصفية (لا نمسح ما كتبه) */
  function repaint() {
    var m = document.getElementById("mepMain"), a = document.activeElement;
    if (m && ((a && m.contains(a) && /INPUT|SELECT|TEXTAREA/.test(a.tagName)) || [].some.call(m.querySelectorAll("input[type=search],input[type=text]"), function (i) { return i.value; }))) return;
    var y = window.scrollY; TOP = false; route(); if (y) setTimeout(function () { window.scrollTo(0, y); }, 0);
  }
  /* الجامعات (~3200 صف، ~90% من الحجم) تُجلب على حدة: بقية الأقسام تظهر فور وصول جزئها الصغير */
  /* NEED_UNI: الصفحة تنتظر الجامعات (حتى 3.5 ث). الصفحة الرئيسية للدليل تُرسم فورًا ثم تُحدَّث أعدادها عند وصولها */
  var NEED_UNI = false, UNI_DONE = false, HUB_VIEW = false;
  function needsUni(r, sec) { return r.a === "country" || !!(sec && (sec.r === "universities" || sec.r === "countries")); }
  function load() {
    if (loading) return loading;
    loading = new Promise(function (resolve) {
      ITEMS = []; SRC = "seed";
      if (!haveDb()) return fromSeed().then(function () { UNI_DONE = true; resolve(ITEMS); });
      readCache().then(function (cached) {
        if (cached) {
          ITEMS = cached.rows; SRC = "db"; UNI_DONE = true; resolve(ITEMS);
          if (Date.now() - (cached.t || 0) > CACHE_TTL) Promise.all([getAll(CAT_PATH + "&kind=neq.university"), getAll(CAT_PATH + "&kind=eq.university")])
            .then(function (p) { var rows = p[0].concat(p[1]).sort(byPos); if (rows.length) { ITEMS = rows; writeCache(rows); } }, function () {});
          return;
        }
        var done = false, rest = null, seeded = false;
        function fin() { if (!done) { done = true; resolve(ITEMS); } }
        function useSeeds() {
          if (seeded) return; seeded = true;
          fromSeed().then(function () {
            if (UNI_DONE && SRC === "db") return;
            var su = seedItems();
            ITEMS = rest ? rest.concat(su.filter(function (i) { return i.kind === "university"; })).sort(byPos) : su;
            if (done) { loading = Promise.resolve(ITEMS); repaint(); } else fin();
          });
        }
        /* شبكة بطيئة أو قاعدة محجوبة: بعد 4 ثوانٍ نبدأ تحميل النسخة الاحتياطية بالتوازي */
        var wait = setTimeout(useSeeds, DB_WAIT);
        var pRest = getAll(CAT_PATH + "&kind=neq.university").then(function (rows) {
          if (!rows || !rows.length) throw new Error("empty");
          rest = rows; if (UNI_DONE) return;
          if (!NEED_UNI) { ITEMS = rows.concat(ITEMS.filter(function (i) { return i.kind === "university"; })).sort(byPos); SRC = "db"; if (done) { loading = Promise.resolve(ITEMS); repaint(); } else fin(); }
        });
        var pUni = getAll(CAT_PATH + "&kind=eq.university");
        Promise.all([pRest, pUni]).then(function (p) {
          clearTimeout(wait); UNI_DONE = true;
          var rows = rest.concat(p[1] || []).sort(byPos); ITEMS = rows; SRC = "db"; writeCache(rows);
          if (done) { loading = Promise.resolve(ITEMS); if (NEED_UNI || HUB_VIEW || seeded) repaint(); } else fin();
        }, function () { clearTimeout(wait); useSeeds(); });
      });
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
    var main = pick(it.title);
    return out.filter(function (x) { return x !== main; }).join(" · ");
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
    return '<section class="mep-banner"><h2 role="heading" aria-level="1">' + esc(title) + "</h2>" + (sub ? "<p>" + esc(sub) + "</p>" : "") + "</section>";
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
    if (it.kind === "test") {
      if (m.org) r.push([X("الجهة", "Organiser"), pick(m.org)]);
      if (m.score) r.push([X("الدرجات", "Scores"), clip(pick(m.score), 60)]);
    }
    if (it.kind === "ai") {
      var at = aiType(it);
      if (at) r.push([X("النوع", "Type"), at.ico + " " + pick(at.name)]);
      if (m.cat) r.push([X("التصنيف", "Category"), tagLabel(m.cat)]);
      if (m.price && PRICE[m.price]) r.push([X("السعر", "Price"), pick(PRICE[m.price])]);
    }
    if (it.kind === "course") {
      if (m.provider) r.push([X("الجهة", "Provider"), pick(m.provider)]);
      if (certOf(it)) r.push([X("الشهادة", "Certificate"), certLine(it)]);
      if (m.language) r.push([X("اللغة", "Language"), pick(m.language)]);
    }
    return r;
  }
  var KICO = { test: "clip", ai: "sparkles", course: "play", major: "library", language: "languages", article: "news", service: "buoy", job: "brief" };
  var RICO = { "المدينة": "pin", City: "pin", "الدولة": "globe", Country: "globe", "الرسوم": "wallet", Tuition: "wallet", "المخصص الشهري": "wallet", "Monthly stipend": "wallet", "الموعد": "calendar", Deadline: "calendar", "الشهادة": "award", Certificate: "award", "اللغة": "languages", Language: "languages", "الجهة": "landmark", Provider: "landmark", Organiser: "landmark", "الدرجات": "level", Scores: "level", "السعر": "wallet", Price: "wallet", "النوع": "sliders", Type: "sliders", "التصنيف": "tag", Category: "tag" };
  function cardHtml(it, showKind) {
    var s = secByKind(it.kind), href = itemHref(it), badge = s && showKind ? '<span class="ds-badge teal">' + esc(pick(s.name)) + "</span>" : "";
    if (it.kind === "scholarship" && window.MEPSCH) return window.MEPSCH.card({ slug: it.slug, country: it.country, cn: COUNTRIES[it.country] ? [COUNTRIES[it.country].name.ar, COUNTRIES[it.country].name.en] : null, title: it.title, tags: it.tags }, { li: lang === "en" ? 1 : 0, base: "../", href: href });
    if (it.kind === "university" || it.kind === "destination") return photoCard(it);
    var sub = subTitle(it), rows = cardRows(it).slice(0, 3);
    return '<article class="ds-sc ds-ti">' + favBtn(it) + '<div class="ds-sc-b"><div class="ds-ti-h"><i>' + ico(KICO[it.kind] || "file") + "</i>" + badge + "</div>" +
      '<h3><a href="' + esc(href) + '">' + esc(pick(it.title)) + "</a></h3>" + (sub ? '<div class="ds-sc-o" dir="auto">' + esc(sub) + "</div>" : "") +
      '<p class="ds-ti-p">' + esc(pick(it.summary)) + "</p>" +
      (rows.length ? "<ul>" + rows.map(function (r) { return scRow(RICO[r[0]] || "check", String(r[1]).replace(/^[^\w\u0600-\u06FF\u4e00-\u9fff(]+/, "")); }).join("") + "</ul>" : "") +
      '<span class="ds-sc-go" aria-hidden="true">' + (it.kind === "article" ? X("اقرأ", "Read") : X("التفاصيل", "Details")) + chv() + "</span></div></article>";
  }
  function wireFavs(root, onChange) {
    $$("[data-fav]", root).forEach(function (b) {
      b.addEventListener("click", function () {
        var on = toggleFav(b.getAttribute("data-fav"));
        b.setAttribute("aria-pressed", on ? "true" : "false");
        if (onChange) onChange();
      });
    });
  }

  /* ---------- العرض داخل الصفحة + التنقل ---------- */
  var TOKEN = 0, TOP = false;
  function setActive(key) {
    if (window.MEPNAV && document.querySelector(".mep-nav .mep-navg")) { window.MEPNAV.setActive(key); return; }
    $$(".mep-nav a").forEach(function (a) { a.classList.toggle("active", !!key && a.getAttribute("data-nav") === key); });
    var act = $(".mep-nav a.active");
    if (act && act.scrollIntoView) { try { act.scrollIntoView({ block: "nearest", inline: "center" }); } catch (e) {} }
  }
  function paint(tok, o) {
    if (tok !== TOKEN) return;
    var main = document.getElementById("mepMain");
    main.innerHTML = o.html;
    document.body.classList.toggle("lx-page", !!o.lux);
    PH.set(o.ph !== undefined ? o.ph : PH.topic(TOPIC[parse().a] || "campus"));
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
      /* أكثر 12 دولة محتوى تظهر هنا بترتيبها المعتاد، وبقية الدول من بطاقة «كل الدول» */
      var cl = CORDER.filter(function (c) { return byC[c]; });
      var top = cl.slice().sort(function (a, b) { return byC[b] - byC[a] || cl.indexOf(a) - cl.indexOf(b); }).slice(0, 12);
      var ctiles = cl.filter(function (c) { return top.indexOf(c) > -1; }).map(function (c) {
        return '<a class="ex-tile" href="#/country/' + c + '"><span class="ico fl">' + fImg(c, 30) + '</span><span class="tx"><b>' + esc(cName(c)) + "</b><small>" + esc(num(byC[c]) + " " + X("عنصر", "items")) + "</small></span></a>";
      }).join("") + (cl.length > top.length ? '<a class="ex-tile" href="#/countries"><span class="ico">' + ico("globe") + '</span><span class="tx"><b>' + X("كل الدول", "All countries") + "</b><small>" + esc(num(cl.length) + " " + X("دولة", "countries")) + "</small></span></a>" : "");
      var html = banner(X("استكشف", "Explore"), X("الجامعات والمنح والدول والتخصصات والدورات والاختبارات في مكان واحد — من الصين وتركيا وماليزيا إلى روسيا وأوروبا والعالم.", "Universities, scholarships, countries, majors, courses and tests in one place — from China, Turkey and Malaysia to Russia, Europe and beyond.")) +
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
            (rows.length ? '<div class="ds-grid">' + rows.slice(0, 30).map(function (i) { return cardHtml(i, true); }).join("") + "</div>" : '<div class="mep-empty ex-empty"><div class="big">🔎</div><p>' + esc(X("لا توجد نتائج مطابقة.", "No matching results.")) + "</p></div>");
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
    if (kind === "language") return '<h2 class="ex-h">' + X("مختبر اللغات التفاعلي", "Interactive language lab") + '</h2><p class="ex-sub">' + esc(X("دروس بالصوت وتمارين استماع وإملاء وبطاقات، مجانًا وبدون تسجيل.", "Lessons with sound, listening and dictation drills and flashcards — free, no sign-up.")) + '</p><div id="labhub"></div><h2 class="ex-h">' + X("عن اللغات", "About the languages") + "</h2>";
    if (kind === "test") return '<h2 class="ex-h">' + X("تدرّب الآن", "Practise now") + "</h2>" + infoLinks([
      ["⏱", { ar: "اختبارات المحاكاة CSCA", en: "CSCA mock exams" }, "../csca/#/mocks", { ar: "اختبارات بزمن حقيقي مع تصحيح فوري", en: "Timed exams with instant marking" }],
      ["🧠", { ar: "بنك أسئلة CSCA", en: "CSCA question bank" }, "../csca/#/bank", { ar: "رياضيات وفيزياء وكيمياء ولغة صينية", en: "Maths, physics, chemistry and Chinese" }],
      ["📘", { ar: "امتحان التبادل الثقافي", en: "Cultural exchange exam" }, "../exchange-exam/", { ar: "أسئلة سابقة محلولة وامتحانات تجريبية", en: "Solved past papers and practice exams" }]
    ]) + '<h2 class="ex-h">' + X("الاختبارات الدولية", "International tests") + "</h2>";
    if (kind === "course") return '<div id="exown"></div>';
    if (kind === "ai") return '<div class="ai-types">' + ["tool", "prompt", "ext"].map(function (k) {
      var t = AITYPE[k], d = { tool: X("حاسبات ومخطِّطات تعمل على جهازك: المعدل، الرسوم، المواعيد، المذاكرة وغيرها.", "Calculators and planners that run on your device: GPA, fees, deadlines, studying and more."),
        prompt: X("تملأ حقولًا بسيطة فيخرج لك أمر جاهز تنسخه إلى أي مساعد ذكاء اصطناعي.", "Fill in a few fields and get a ready prompt to paste into any AI assistant."),
        ext: X("دليل لأدوات ذكاء اصطناعي مستقلة مفيدة للطالب، مع رابط كل أداة.", "A directory of independent AI tools useful to students, with a link to each.") }[k];
      return "<div><b>" + t.ico + " " + esc(pick(t.name)) + "</b>" + esc(d) + "</div>";
    }).join("") + "</div>";
    return "";
  }

  /* شهادات المنصة نفسها: موجودة أصلًا في أكاديمية CSCA (اختبار شهادة لكل مادة)، لذلك نربط بها ولا نكرّرها */
  function platformCerts() {
    return '<h2 class="ex-h">' + X("شهادات المنصة", "The platform's certificates") + '</h2><p class="ex-sub">' + esc(X("الدورات الخارجية تُصدر شهاداتها (إن وُجدت) الجهة المقدِّمة نفسها بقالبها. أما شهادات المنصة فتُصدر من أكاديمية CSCA بقالب منصة الشرق الأوسط التعليمية بعد اجتياز اختبار الشهادة في المادة.", "For external courses, any certificate is issued by the provider in its own template. The platform's certificates are issued by the CSCA Academy in the Middle East Educational Platform template after you pass the subject's certificate exam.")) + "</p>" +
      infoLinks([["🏅", { ar: "شهادات المنصة", en: "Platform certificates" }, "../csca/#/certs", { ar: "اختبار شهادة لكل مادة بقالب المنصة", en: "A certificate exam per subject in the platform's template" }]]);
  }

  /* أسفل قائمة الدورات: كيف نقرأ حالة الشهادة، وشهادات المنصة نفسها، وأقسام الأكاديمية */
  function courseBottom() {
    var legend = '<div class="mep-note ex-legend"><p style="margin:0 0 6px"><b>' + X("كيف نقرأ حالة الشهادة؟", "How to read the certificate status") + "</b></p><ul style=\"margin:0;padding-inline-start:18px\">" +
      ["free", "badge", "varies", "none"].map(function (k) { return "<li>" + CERT[k].ico + " <b>" + esc(pick(CERT[k].name)) + "</b> — " + esc(pick(CERT[k].help)) + "</li>"; }).join("") + "</ul></div>";
    var platform = platformCerts();
    var academy = '<h2 class="ex-h">' + X("أقسام الأكاديمية", "Academy sections") + '</h2><p class="ex-sub">' + esc(X("تفتح هذه الروابط أكاديمية CSCA. الدخول بحسابك مطلوب لحفظ تقدّمك والاشتراك في الدورات المدفوعة.", "These links open the CSCA Academy. Sign in to save your progress and to join paid courses.")) + "</p>" + infoLinks([
      ["▶️", { ar: "الدورات المسجّلة", en: "Recorded courses" }, "../csca/#/courses", { ar: "دورات بالفيديو مع شروحات وملفات ونقاش", en: "Video courses with explanations, files and discussion" }],
      ["⏱", { ar: "اختبارات المحاكاة", en: "Mock exams" }, "../csca/#/mocks", { ar: "اختبارات CSCA بزمن حقيقي", en: "Timed CSCA exams" }],
      ["🧠", { ar: "بنك الأسئلة", en: "Question bank" }, "../csca/#/bank", { ar: "آلاف الأسئلة مع الحل", en: "Thousands of questions with solutions" }],
      ["∑", { ar: "الرياضيات", en: "Mathematics" }, "../csca/#/subject/math", { ar: "دروس وتمارين تفاعلية", en: "Interactive lessons and exercises" }],
      ["⚛", { ar: "الفيزياء", en: "Physics" }, "../csca/#/subject/physics", { ar: "دروس وتمارين تفاعلية", en: "Interactive lessons and exercises" }],
      ["⚗", { ar: "الكيمياء", en: "Chemistry" }, "../csca/#/subject/chemistry", { ar: "دروس وتمارين تفاعلية", en: "Interactive lessons and exercises" }],
      ["中", { ar: "اللغة الصينية", en: "Chinese" }, "../csca/#/subject/chinese", { ar: "دروس ومفردات وبينيين", en: "Lessons, vocabulary and pinyin" }]
    ]);
    return legend + platform + academy;
  }

  /* دورات المنصة نفسها (جدول courses) تظهر أعلى القائمة إن وُجدت منشورة */
  function loadOwnCourses(root) {
    var box = $("#exown", root);
    if (!box || !haveDb()) return;
    api("courses?select=id,title,subtitle,price,currency,seats_left&published=eq.true&order=position.asc&limit=50")
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (rows) {
        if (!rows || !rows.length || !document.body.contains(box)) return;
        var cards = rows.map(function (c) {
          var price = Number(c.price) ? num(c.price) + " " + esc(c.currency || "") : X("مجاني", "Free");
          return '<article class="mep-card ex-card"><div class="mep-card-head"><div><h3><a href="../csca/#/course/' + encodeURIComponent(c.id) + '">' + esc(c.title) + "</a></h3></div><span class=\"ex-badge\">" + price + "</span></div>" +
            '<div class="mep-card-body">' + (c.subtitle ? '<p class="ex-sum">' + esc(c.subtitle) + "</p>" : "") +
            (c.seats_left != null && c.seats_left !== "" ? '<ul class="mep-rows"><li><span class="k">' + X("المقاعد المتبقية", "Seats left") + '</span><span class="v">' + esc(num(c.seats_left)) + "</span></li></ul>" : "") +
            '<div class="mep-card-foot"><a class="mep-btn" href="../csca/#/course/' + encodeURIComponent(c.id) + '">' + X("تفاصيل الدورة", "Course details") + " ←</a></div></div></article>";
        }).join("");
        box.innerHTML = '<h2 class="ex-h">' + X("دورات المنصة (أكاديمية CSCA)", "Platform courses (CSCA Academy)") + '</h2><div class="ds-grid">' + cards + "</div>" +
          '<h2 class="ex-h">' + X("دورات مجانية من جهات أخرى", "Free courses from other providers") + "</h2>";
      })
      .catch(function () {});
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
      var tags = Object.keys(freq).sort(function (a, b) { return freq[b] - freq[a]; }).slice(0, kind === "ai" ? 20 : 12);
      if (st.tag && tags.indexOf(st.tag) < 0) st.tag = "";
      var cities = uniq(inC.map(function (i) { return i.city; }).filter(Boolean));
      var cityLbl = {}; inC.forEach(function (i) { if (i.city && !cityLbl[i.city]) cityLbl[i.city] = cityLabel(i); });
      cities.sort(function (a, b) { return cityLbl[a].localeCompare(cityLbl[b], lang === "en" ? "en" : "ar"); });
      if (st.city && cities.indexOf(st.city) < 0) st.city = "";
      function cityOpt(c) { return cityLbl[c] || c; }
      /* أكثر من 8 دول: قائمة منسدلة بدل الأزرار؛ وقائمة المدن تظهر بعد اختيار دولة */
      var manyC = countries.length > 8, cnt = {};
      all.forEach(function (i) { if (i.country) cnt[i.country] = (cnt[i.country] || 0) + 1; });
      var showCity = cities.length > 8 && (!manyC || !!st.c);
      var showTools = all.length > 6;
      /* الجامعات: واجهة المرجع (بانر بصورة، بحث وتصفية، رقائق الدول بأعلامها، بطاقات صور وصفوف) */
      var LX = kind === "university";
      if (LX) {
        var topC = countries.slice().sort(function (a, b) { return cnt[b] - cnt[a]; }).slice(0, 14);
        if (st.c && topC.indexOf(st.c) < 0) topC.unshift(st.c);
        var fOpen = !!(st.city || st.tag);
        var lxHtml = lxHero({ img: (st.c && PH.country(st.c)) || PH.topic("campus"), flag: st.c || "", h1: st.c ? X("جامعات ", "Universities in ") + cName(st.c) : pick(sec.name),
            lead: X(num(all.length) + " جامعة في " + num(countries.length) + " دولة: المدينة والنوع والرسوم الموثقة وروابط المواقع الرسمية.", num(all.length) + " universities in " + num(countries.length) + " countries: city, type, documented fees and official links."),
            cta: ["#/countries", X("تصفح حسب الدولة", "Browse by country")] }) +
          '<div class="lx-wrap ex-lx">' + crumbs(esc(pick(sec.name))) +
          lxSearch("exq", st.q, X("ابحث عن جامعة أو مدينة", "Search universities or cities"), fOpen) +
          '<div class="lx-chips" id="exctry" role="group" aria-label="' + esc(X("الدولة", "Country")) + '">' + lxChip("", X("كل الدول", "All countries"), !st.c) +
            topC.map(function (c) { return lxChip(c, cName(c), st.c === c, c); }).join("") + "</div>" +
          '<div class="ex-fp" id="exqfp"' + (fOpen ? "" : " hidden") + '><div class="ex-fp-r">' +
            '<select id="exctrysel" aria-label="' + esc(X("الدولة", "Country")) + '"><option value="">' + X("كل الدول", "All countries") + " (" + num(all.length) + ")</option>" + countries.map(function (c) { return '<option value="' + c + '"' + (st.c === c ? " selected" : "") + ">" + esc(cName(c)) + " (" + num(cnt[c]) + ")</option>"; }).join("") + "</select>" +
            (st.c && cities.length > 1 ? '<select id="excity" aria-label="' + esc(X("المدينة", "City")) + '"><option value="">' + X("كل المدن", "All cities") + "</option>" + cities.map(function (c) { return '<option value="' + esc(c) + '"' + (st.city === c ? " selected" : "") + ">" + esc(cityOpt(c)) + "</option>"; }).join("") + "</select>" : "") + "</div>" +
            (tags.length > 1 ? '<div class="lx-chips wrap" id="extags">' + lxChip("", X("كل الأنواع", "All types"), !st.tag, "", "data-t") + tags.map(function (t) { return lxChip(t, tagLabel(t), st.tag === t, "", "data-t"); }).join("") + "</div>" : "") + "</div>" +
          notesHtml(kind, st.c) +
          lxH(st.c ? X("جامعات ", "Universities in ") + cName(st.c) : pick(sec.name)) +
          '<p class="ex-count" id="excount"></p><div id="exlist" class="lx-ulist"></div><div class="ex-more"><button type="button" class="mep-btn ghost lx-morebtn" id="exmore" hidden></button></div>' +
          (extraBottom(kind) ? lxH(X("روابط مفيدة", "Useful links")) + extraBottom(kind) : "") + "</div>";
      }
      var html = LX ? lxHtml : banner(pick(sec.name), pick(sec.sub)) + '<div class="mep-wrap ex-wrap">' + crumbs(esc(pick(sec.name))) +
        extraTop(kind) +
        (showTools ? '<div class="mep-tools"><input type="search" id="exq" placeholder="' + esc(X("ابحث…", "Search…")) + '" value="' + esc(st.q) + '" autocomplete="off">' +
          (manyC ? '<select id="exctrysel" aria-label="' + esc(X("الدولة", "Country")) + '"><option value="">' + X("كل الدول", "All countries") + " (" + num(all.length) + ")</option>" + countries.map(function (c) { return '<option value="' + c + '"' + (st.c === c ? " selected" : "") + ">" + COUNTRIES[c].flag + " " + esc(cName(c)) + " (" + num(cnt[c]) + ")</option>"; }).join("") + "</select>" : "") +
          (showCity ? '<select id="excity" aria-label="' + esc(X("المدينة", "City")) + '"><option value="">' + X("كل المدن", "All cities") + "</option>" + cities.map(function (c) { return '<option value="' + esc(c) + '"' + (st.city === c ? " selected" : "") + ">" + esc(cityOpt(c)) + "</option>"; }).join("") + "</select>" : "") + "</div>" : "") +
        (countries.length > 1 && !manyC ? '<div class="ex-chips" id="exctry"><button type="button" class="mep-chip' + (st.c ? "" : " on") + '" data-c="">' + X("كل الدول", "All countries") + "</button>" + countries.map(function (c) { return '<button type="button" class="mep-chip' + (st.c === c ? " on" : "") + '" data-c="' + c + '">' + COUNTRIES[c].flag + " " + esc(cName(c)) + "</button>"; }).join("") + "</div>" : "") +
        (tags.length > 1 && showTools ? '<div class="ex-chips" id="extags"><button type="button" class="mep-chip' + (st.tag ? "" : " on") + '" data-t="">' + X("الكل", "All") + "</button>" + tags.map(function (t) { return '<button type="button" class="mep-chip' + (st.tag === t ? " on" : "") + '" data-t="' + esc(t) + '">' + esc(tagLabel(t)) + "</button>"; }).join("") + "</div>" : "") +
        (kind === "university" || kind === "scholarship" ? notesHtml(kind, st.c) : "") +
        '<p class="ex-count" id="excount"></p><div id="exlist" class="ds-grid"></div><div class="ex-more"><button type="button" class="mep-btn ghost" id="exmore" hidden></button></div>' +
        (kind === "course" ? courseBottom() : (extraBottom(kind) ? '<h2 class="ex-h">' + X("روابط مفيدة", "Useful links") + "</h2>" + extraBottom(kind) : "")) + "</div>";
      paint(tok, { nav: navKey(sec), title: pick(sec.name), html: html, lux: LX, wire: function (root) {
        var lh = $("#labhub", root); if (lh && window.MEEP_LAB) window.MEEP_LAB.hub(lh);
        if (LX) wireLxSearch(root, "exq");
        function draw() {
          var q = norm(st.q.trim());
          var rows = inC.filter(function (i) { return (!st.tag || (i.tags || []).indexOf(st.tag) > -1) && (!st.city || i.city === st.city) && (!q || searchText(i).indexOf(q) > -1); });
          /* الجامعات ذوات الصور الخاصة تتصدّر القائمة ببطاقات كبيرة */
          if (LX) rows = rows.filter(function (i) { return PH.uni(i.slug); }).concat(rows.filter(function (i) { return !PH.uni(i.slug); }));
          $("#exlist", root).innerHTML = rows.length ? (LX ? uniList(rows.slice(0, st.n)) : rows.slice(0, st.n).map(function (i) { return cardHtml(i); }).join("")) : "";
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
        function pickCountry(code) { st.c = code; st.city = ""; st.tag = ""; st.n = PAGE; try { history.replaceState(null, "", "#/" + sec.r + (st.c ? "?c=" + st.c : "")); } catch (e) {} rerender(); }
        $$("#exctry [data-c]", root).forEach(function (b) { b.addEventListener("click", function () { pickCountry(b.getAttribute("data-c")); }); });
        var cc = $("#exctrysel", root); if (cc) cc.addEventListener("change", function (e) { pickCountry(e.target.value); });
        $$("#extags [data-t]", root).forEach(function (b) { b.addEventListener("click", function () { st.tag = b.getAttribute("data-t"); st.n = PAGE; rerender(); }); });
        if (kind === "course") loadOwnCourses(root);
        draw();
      } });
    });
  }

  /* ---------- صفحة عنصر ---------- */
  var FACTS = [["org", X("الجهة المنظِّمة", "Organiser")], ["score", X("الدرجات", "Scores")], ["tuition", X("الرسوم", "Tuition")], ["coverage", X("ما تغطيه", "Coverage")], ["stipend", X("المخصص الشهري", "Monthly stipend")], ["scholarships", X("المنح المتاحة", "Scholarships")], ["deadline", X("موعد التقديم", "Deadline")],
    ["provider", X("الجهة المقدّمة", "Provider")], ["certificate", X("الشهادة", "Certificate")], ["language", X("لغة الدورة", "Course language")]];
  var FICO = { org: "landmark", score: "level", tuition: "wallet", coverage: "shield", stipend: "wallet", scholarships: "grad", deadline: "calendar", provider: "landmark", certificate: "award", language: "languages" };
  function fact(i, k, v) { return '<div class="' + (String(v).length > 34 ? "wide" : "") + '"><i>' + ico(i) + "</i><span><small>" + esc(k) + "</small><b>" + esc(v) + "</b></span></div>"; }
  function factsHtml(it) {
    var m = it.meta || {};
    var aiRows = "";
    if (it.kind === "ai") {
      var at = aiType(it);
      aiRows = (at ? fact("sliders", X("النوع", "Type"), pick(at.name)) : "") + (m.cat ? fact("tag", X("التصنيف", "Category"), tagLabel(m.cat)) : "") +
        (m.price && PRICE[m.price] ? fact("wallet", X("السعر", "Price"), pick(PRICE[m.price]) + " · " + X("قد يتغيّر", "may change")) : "");
    }
    var caution = m.caution || (it.kind === "ai" && aiType(it) ? aiType(it).note : null);
    var rows = aiRows + FACTS.filter(function (f) { return m[f[0]]; }).map(function (f) {
      var v = pick(m[f[0]]), cf = f[0] === "certificate" ? certOf(it) : null;
      if (cf) v = v === pick(cf.name) ? pick(cf.name) : pick(cf.name) + " — " + v;
      return fact(FICO[f[0]] || "info", f[1], v);
    }).join("");
    var src = (m.sources || []).filter(function (u) { return /^https?:\/\//i.test(u); }).map(function (u) {
      return '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(u.replace(/^https?:\/\/(www\.)?/, "").split("/")[0]) + " ↗</a>";
    }).join(" · ");
    var noFee = it.kind === "university" && !m.tuition ? '<p class="mep-note" style="margin:0 0 4px">ℹ ' + esc(X("لا تتوفر لدينا رسوم موثقة لهذه الجامعة بعد. راجع صفحة القبول الدولي في موقعها الرسمي.", "We do not have documented fees for this university yet. Check the international admissions page on its official site.")) + "</p>" : "";
    if (!rows) return noFee ? '<section class="mep-section">' + noFee + "</section>" : "";
    return '<section class="mep-section"><h3>' + (it.kind === "course" ? X("تفاصيل الدورة", "Course details") : it.kind === "test" ? X("تفاصيل الاختبار", "Test details") : it.kind === "ai" ? X("التفاصيل", "Details") : X("الرسوم والتفاصيل", "Fees and details")) + '</h3><div class="ds-info">' + rows + "</div>" +
      (caution ? '<p class="mep-note">⚠ ' + esc(pick(caution)) + "</p>" : "") + noFee +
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

  /* ---------- صفحة الاختبار: قالب موحّد لكل الاختبارات (SAT وIELTS وCSCA...) ---------- */
  function tIc(n) { return window.MEPICON && MEPICON.has(n) ? MEPICON.svg(n) : ""; }
  function testShort(it) {
    var sp = (window.MEP_TEST_SPECS || {})[it.slug];
    if (sp && sp.short) return sp.short;
    var en = (it.title && it.title.en) || it.slug.toUpperCase(), ab = en.match(/\(([A-Z0-9ÖÜ\- ]{2,8})\)/);
    if (ab) return ab[1].trim();
    var b = en.replace(/\s*\(.*\)\s*/g, "").trim(), w = b.split(/\s+/);
    return b.length <= 10 ? b : (w.slice(0, 2).join(" ").length <= 12 ? w.slice(0, 2).join(" ") : w[0]);
  }
  function testPage(it, sec, on, related) {
    var sp = (window.MEP_TEST_SPECS || {})[it.slug] || {}, m = it.meta || {}, short = testShort(it), l = linkOf(it);
    var ttl = pick(it.title);
    function card(ic, h, body, cls) { return '<section class="tp-card' + (cls ? " " + cls : "") + '"><h2><span class="tp-ic">' + tIc(ic) + "</span>" + esc(h) + "</h2>" + body + "</section>"; }
    var facts = sp.facts ? sp.facts.map(function (f) { return [f[0], pick(f[1]), pick(f[2])]; }) : [];
    if (!facts.length) {
      if (m.org) facts.push(["landmark", X("الجهة المنظِّمة", "Organiser"), pick(m.org)]);
      if (m.score) facts.push(["award", X("الدرجات", "Scores"), pick(m.score)]);
      if (COUNTRIES[it.country]) facts.push(["globe", X("البلد", "Country"), cName(it.country)]);
    }
    var res = sp.res ? sp.res.map(function (r) { return [r[0], pick(r[1]), r[2], true]; }) : [];
    if (!res.length) {
      if (l) res.push(["book", X("الموقع الرسمي للاختبار", "Official test website"), it.url, true]);
      res.push(["play", X("دورات مجانية", "Free courses"), "#/courses", false]);
      res.push(["timer", X("مؤقت ومخطط المذاكرة", "Study timer and planner"), "../study-timer/", false]);
      res.push(["sparkles", X("أدوات الذكاء الاصطناعي للطالب", "AI tools for students"), "#/ai", false]);
    }
    var srcs = (sp.sources || m.sources || []).filter(function (u) { return /^https?:\/\//i.test(u); });
    var cta = sp.cta || (l ? it.url : "");
    var html = '<div class="tp">' +
      '<header class="tp-hero"><div class="mep-wrap tp-hwrap">' +
        '<a class="tp-back" href="#/' + sec.r + '" aria-label="' + esc(X("رجوع إلى الاختبارات", "Back to tests")) + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg></a>' +
        '<div class="tp-ht' + (ttl.length > 14 ? " tp-long" : "") + '"><h1>' + esc(ttl) + "</h1><p>" + esc(X("السمات والمعايير والتحضير", "Format, scoring and preparation")) + "</p></div>" +
        '<div class="tp-art" aria-hidden="true"><img src="../assets/tests/books.webp" width="416" height="228" alt="" decoding="async"><span class="tp-spine" style="font-size:' + Math.min(10.5, 40 / Math.max(1, short.length)).toFixed(2) + 'cqw">' + esc(short) + "</span></div>" +
      '</div><svg class="tp-wave" viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 40V22C120 2 260 40 400 8V40z"/></svg></header>' +
      '<div class="mep-wrap tp-body">' +
      card("book", X("نظرة عامة على ", "About the ") + (lang === "en" ? short : ttl), '<div class="tp-ov"><img src="../assets/tests/checklist.webp" width="180" height="186" alt="" decoding="async" loading="lazy"><p>' + esc(sp.overview ? pick(sp.overview) : pick(it.summary)) + "</p></div>", "tp-first") +
      (facts.length ? card("info", X("معلومات سريعة", "Quick facts"), '<div class="tp-facts" style="grid-template-columns:repeat(' + Math.min(4, facts.length) + ',minmax(0,1fr))">' + facts.map(function (f) { return '<div class="tp-fact"><span>' + tIc(f[0]) + "</span><small>" + esc(f[1]) + "</small><b>" + esc(f[2]) + "</b></div>"; }).join("") + "</div>") : "") +
      (sp.sections ? card("dash", X("أقسام الاختبار والدرجات", "Sections and scores"), '<div class="tp-tw"><table class="tp-tbl"><thead><tr><th>' + esc(X("المقياس", "Section")) + "</th><th>" + esc(X("الحد الأدنى", "Min")) + "</th><th>" + esc(X("الحد الأقصى", "Max")) + "</th></tr></thead><tbody>" +
        sp.sections.map(function (r) { return "<tr><td>" + esc(pick(r[0])) + (r[3] ? "<small>" + esc(pick(r[3])) + "</small>" : "") + "</td><td>" + r[1] + "</td><td>" + r[2] + "</td></tr>"; }).join("") +
        (sp.total ? '<tr class="tot"><td>' + esc(X("الدرجة الكلية", "Total score")) + "</td><td>" + sp.total[0] + "</td><td>" + sp.total[1] + "</td></tr>" : "") + "</tbody></table></div>") : "") +
      (sp.range ? card("award", X("نطاق الدرجة", "Score range"), "<p>" + esc(pick(sp.range)) + "</p>") : "") +
      card("brief", X("موارد التحضير", "Preparation resources"), '<div class="tp-res">' + res.map(function (r) {
        var ext = /^https?:/.test(r[2]);
        return '<a class="tp-r" href="' + esc(r[2]) + '"' + (ext ? ' target="_blank" rel="noopener noreferrer"' : "") + "><span>" + tIc(r[0]) + "</span><b>" + esc(r[1]) + "</b></a>";
      }).join("") + "</div>") +
      (cta ? '<a class="tp-cta" href="' + esc(cta) + '" target="_blank" rel="noopener noreferrer"><span>' + esc(X("ابدأ التحضير لـ", "Start preparing for the ") + (lang === "en" ? short : ttl)) + '</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg></a>' : "") +
      (m.caution ? '<p class="mep-note">⚠ ' + esc(pick(m.caution)) + "</p>" : "") +
      (srcs.length ? '<p class="ex-src">' + X("المصادر", "Sources") + ((sp.asof || m.asof) ? " — " + esc(sp.asof || m.asof) : "") + ": " + srcs.map(function (u) { return '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(u.replace(/^https?:\/\/(www\.)?/, "").split("/")[0]) + " ↗</a>"; }).join(" · ") + "</p>" : "") +
      '<div class="ex-actions"><button type="button" class="mep-btn ghost" id="exfav">' + (on ? "❤ " + X("محفوظ", "Saved") : "♡ " + X("احفظ", "Save")) + "</button>" +
      '<a class="mep-btn ghost" href="#/' + sec.r + '">← ' + esc(pick(sec.name)) + "</a></div>" +
      (related.length ? '<h2 class="ex-h">' + X("اختبارات مشابهة", "Similar tests") + '</h2><div class="ds-grid">' + related.map(function (i) { return cardHtml(i); }).join("") + "</div>" : "") +
      "</div></div>";
    return html;
  }

  addEventListener("hashchange", function () { if (!/^#\/tests\/./.test(location.hash)) document.body.classList.remove("tp-on"); });
  function vItem(tok, sec, slug) {
    return load().then(function (items) {
      if (tok !== TOKEN) return;
      var it = live(items).filter(function (i) { return i.kind === sec.kind && i.slug === slug; })[0];
      if (!it) return vList(tok, sec, null);
      var c = COUNTRIES[it.country], on = !!favs()[fkey(it)], sub = subTitle(it);
      function topics(x) { return (x.tags || []).filter(function (t) { return CERT_TAGS.indexOf(t) < 0; }); }
      var tp = topics(it);
      var related = live(items).filter(function (i) {
        if (i.kind !== it.kind || i.slug === it.slug) return false;
        if (it.kind === "ai") return !!(it.meta && i.meta && it.meta.cat === i.meta.cat);
        if (it.kind === "course" || it.kind === "test") return topics(i).some(function (t) { return tp.indexOf(t) > -1; });
        return i.country === it.country;
      }).slice(0, 4);
      var l = linkOf(it);
      var needForm = it.kind === "service" && (it.url === "wa" || !it.url);
      /* صورة حقيقية للجامعة (أو مدينتها أو دولتها) أعلى بطاقة التعريف */
      var hph = it.kind === "university" || it.kind === "destination" ? PH.best(it, "campus") : "";
      var body = it.body ? bodyHtml(pick(it.body)) : "", more = X("المزيد", "More");
      function acc(i, h, inner, open) { return inner ? '<details class="ds-acc"' + (open ? " open" : "") + "><summary><i>" + ico(i) + "</i><span>" + esc(h) + "</span>" + ico("chev") + "</summary><div>" + inner + "</div></details>" : ""; }
      var pic = hph || (it.kind === "scholarship" && window.MEPSCH ? (PH.country(it.country) || PH.topic("grad")) : "");
      var html = it.kind === "test" ? testPage(it, sec, on, related) : '<div class="mep-wrap ex-wrap ds-dt">' +
        '<header class="ds-dh' + (pic ? " ph" : "") + '">' + (pic ? '<img src="' + esc(pic) + '" width="1200" height="675" alt="" fetchpriority="high" decoding="async">' : "") +
          '<div class="ds-dh-t"><a class="ds-ib" href="#/' + sec.r + '" aria-label="' + esc(X("رجوع إلى ", "Back to ") + pick(sec.name)) + '">' + ico(lang === "en" ? "back" : "fwd") + '</a><span></span>' +
          '<button type="button" class="ds-ib" id="exfav" aria-pressed="' + (on ? "true" : "false") + '" aria-label="' + esc(on ? X("محفوظ في المفضلة", "Saved") : X("أضف إلى المفضلة", "Save")) + '">' + ico("heart") + '</button><button type="button" class="ds-ib" id="exshare" aria-label="' + esc(X("مشاركة", "Share")) + '">' + ico("share") + "</button></div>" +
          '<div class="ds-dh-b">' + (pic ? "" : '<i class="ds-dh-i">' + ico(KICO[it.kind] || "grad") + "</i>") + "<h1>" + esc(pick(it.title)) + "</h1>" + (sub ? '<p class="en" dir="auto">' + esc(sub) + "</p>" : "") +
          '<p class="mt">' + (c ? fImg(it.country, 18) + " " + esc(cName(it.country)) : esc(pick(sec.name))) + (it.city ? " · " + esc(cityLabel(it)) : "") + (it.kind === "course" && certOf(it) ? " · " + esc(pick(certOf(it).name)) : "") + (aiType(it) ? " · " + esc(pick(aiType(it).name)) : "") + "</p></div></header>" +
        crumbs(secLink(sec), esc(clip(pick(it.title), 60))) +
        '<div class="ex-detail">' + (it.kind === "ai" && it.meta && (it.meta.type === "tool" || it.meta.type === "prompt") ? '<section class="mep-section ai-box"><h3>' + X("استخدم الأداة", "Use the tool") + '</h3><div id="aibox"></div></section>' : "") +
        factsHtml(it) +
        acc("info", X("نبذة", "Overview"), "<p>" + esc(pick(it.summary)) + "</p>" + tagsHtml(it), true) +
        acc("book", it.kind === "course" ? X("محتويات الدورة وطريقة الاستفادة", "What the course covers") : X("التفاصيل الكاملة", "Full details"), body ? '<div class="ex-body">' + body + srcOnly(it) + "</div>" : "", true) +
        (it.kind === "course" ? acc("award", X("شهادات المنصة", "Platform certificates"), platformCerts()) : "") +
        '<div class="ex-actions">' + (l ? linkBtn(it, "") : "") + '<a class="mep-btn ghost" href="#/' + sec.r + '">' + esc(pick(sec.name)) + "</a></div>" +
        (needForm ? requestForm(it) : "") +
        '<p class="mep-note">' + esc(X("المعلومات تعريفية وقد تتغير؛ تحقّق من الموقع الرسمي قبل أي قرار أو دفع. لا تَعِد المنصة بقبول مضمون.", "The information is introductory and may change; check the official site before any decision or payment. The platform does not promise guaranteed admission.")) + "</p>" +
        (related.length ? lxH(more) + '<div class="ds-grid">' + related.map(function (i) { return cardHtml(i); }).join("") + "</div>" : "") +
        "</div></div>";
      paint(tok, { nav: navKey(sec), title: pick(it.title), html: html, ph: hph ? PH.city(it.country, it.city) || PH.country(it.country) || PH.topic("campus") : undefined, wire: function (root) {
        $("#exfav", root).addEventListener("click", function () { toggleFav(fkey(it)); vItem(TOKEN, sec, slug); });
        var sh = $("#exshare", root); if (sh) sh.addEventListener("click", function () {
          var d = { title: pick(it.title), url: location.href };
          if (navigator.share) navigator.share(d).catch(function () {});
          else if (navigator.clipboard) navigator.clipboard.writeText(d.url).then(function () { sh.innerHTML = ico("check"); sh.setAttribute("aria-label", X("نُسخ الرابط", "Link copied")); setTimeout(function () { sh.innerHTML = ico("share"); }, 1600); });
        });
        wireFavs(root);
        wireRequest(root, it);
        var ab = $("#aibox", root); if (ab && window.MEEP_AI) window.MEEP_AI.mount(it, ab);
        document.body.classList.toggle("tp-on", it.kind === "test");
      } });
    });
  }

  /* ---------- الدول (واجهة المرجع: بانر بصورة، بحث، رقائق المناطق، بطاقات صور للوجهات الكبرى ثم كل الدول بأعلامها) ---------- */
  var CST = { q: "", r: "" };
  function vCountries(tok) {
    return load().then(function (items) {
      if (tok !== TOKEN) return;
      var lv = live(items);
      var cn = {}; lv.forEach(function (i) { if (i.country) cn[i.country + "|" + i.kind] = (cn[i.country + "|" + i.kind] || 0) + 1; });
      function n(c, k) { return cn[c + "|" + k] || 0; }
      var list = CORDER.filter(function (c) { return SECTIONS.some(function (s) { return s.kind && n(c, s.kind); }); });
      function line(c) {
        var p = [], u = n(c, "university"), sc = n(c, "scholarship"), te = n(c, "test");
        if (u) p.push(num(u) + " " + X(u === 1 ? "جامعة" : u === 2 ? "جامعتان" : u <= 10 ? "جامعات" : "جامعة", u === 1 ? "university" : "universities"));
        if (sc) p.push(num(sc) + " " + X(sc === 1 ? "منحة" : sc === 2 ? "منحتان" : sc <= 10 ? "منح" : "منحة", sc === 1 ? "scholarship" : "scholarships"));
        if (te) p.push(num(te) + " " + X(te === 1 ? "اختبار" : te === 2 ? "اختباران" : te <= 10 ? "اختبارات" : "اختبارًا", te === 1 ? "test" : "tests"));
        return p.join(" • ");
      }
      function sText(c) { return norm(vals(COUNTRIES[c].name) + " " + c); }
      var big = list.filter(function (c) { return PH.country(c); }), rest = list.filter(function (c) { return !PH.country(c); });
      var cards = big.map(function (c) {
        return '<div class="lx-cw" data-c="' + c + '" data-r="' + regOf(c) + '" data-s="' + esc(sText(c)) + '">' + lxBig({ href: "#/country/" + c, img: PH.country(c), c: c, t: cName(c), sub: line(c), cls: "lx-cc" }) + "</div>";
      }).join("");
      var tiles = rest.map(function (c) {
        return '<a class="lx-ctile" href="#/country/' + c + '" data-c="' + c + '" data-r="' + regOf(c) + '" data-s="' + esc(sText(c)) + '">' + fImg(c, 32) +
          '<span class="tx"><b>' + esc(cName(c)) + "</b><small>" + esc(line(c)) + '</small></span><span class="lx-chev">' + chv() + "</span></a>";
      }).join("");
      var dest = lv.filter(function (i) { return i.kind === "destination"; });
      var sec = secByR("countries");
      var html = lxHero({ img: PH.topic("world"), h1: pick(sec.name),
          lead: X(num(list.length) + " دولة: الجامعات والمنح والاختبارات في كل وجهة دراسية، مع روابط المصادر الرسمية.", num(list.length) + " countries: the universities, scholarships and tests in every study destination, with official sources."),
          cta: ["../opportunities/map.html", X("خريطة الجامعات", "Universities map")] }) +
        '<div class="lx-wrap ex-lx">' + crumbs(esc(pick(sec.name))) +
        lxSearch("excq", CST.q, X("ابحث عن دولة", "Search countries"), false) +
        '<div class="ex-fp" id="excqfp" hidden><p class="ex-fp-note">' + esc(X("اختر منطقة لعرض دولها، أو ابحث بالاسم العربي أو الإنجليزي.", "Pick a region to see its countries, or search by Arabic or English name.")) + "</p></div>" +
        '<div class="lx-chips" id="exreg" role="group" aria-label="' + esc(X("المنطقة", "Region")) + '">' + lxChip("", X("كل المناطق", "All regions"), !CST.r, "", "data-r") +
          REG.map(function (r) { return lxChip(r[0], pick(r[1]), CST.r === r[0], "", "data-r"); }).join("") + "</div>" +
        '<section id="exbig">' + lxH(X("أبرز الوجهات الدراسية", "Top study destinations")) + '<div class="lx-cgrid">' + cards + "</div></section>" +
        '<section id="exall">' + lxH(X("كل الدول", "All countries")) + '<div class="lx-ctiles">' + tiles + "</div></section>" +
        '<div class="mep-empty ex-empty" id="exnone" hidden><p>' + esc(X("لا توجد دولة بهذا الاسم.", "No country matches.")) + "</p></div>" +
        (dest.length ? lxH(X("المدن والوجهات", "Cities and destinations")) + '<div class="ds-grid">' + dest.map(function (i) { return cardHtml(i); }).join("") + "</div>" : "") +
        infoLinks([["🗺️", { ar: "خريطة الجامعات التفاعلية", en: "Interactive universities map" }, "../opportunities/map.html", { ar: "اضغط على مدينة لترى جامعاتها ومنحها", en: "Tap a city to see its universities and scholarships" }],
          ["🇭🇺", { ar: "المنحة المجرية", en: "Hungary scholarship" }, "../opportunities/hungary.html", { ar: "Stipendium Hungaricum بالتفصيل", en: "Stipendium Hungaricum in detail" }],
          ["🇰🇿", { ar: "المنحة الكازاخستانية", en: "Kazakhstan scholarship" }, "../opportunities/kazakhstan.html", { ar: "550 مقعدًا سنويًا", en: "550 seats a year" }]]) + "</div>";
      paint(tok, { nav: "ex-countries", title: pick(sec.name), html: html, lux: true, wire: function (root) {
        wireFavs(root);
        var els = $$("[data-s]", root);
        function apply() {
          var q = norm(CST.q.trim()), seen = { b: 0, a: 0 };
          els.forEach(function (e) {
            var ok = (!CST.r || e.getAttribute("data-r") === CST.r) && (!q || e.getAttribute("data-s").indexOf(q) > -1);
            e.hidden = !ok; if (ok) seen[e.classList.contains("lx-cw") ? "b" : "a"]++;
          });
          $("#exbig", root).hidden = !seen.b; $("#exall", root).hidden = !seen.a; $("#exnone", root).hidden = !!(seen.a || seen.b);
          $$("#exreg [data-r]", root).forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-r") === CST.r ? "true" : "false"); });
        }
        wireLxSearch(root, "excq", function (v) { CST.q = v; apply(); });
        $$("#exreg [data-r]", root).forEach(function (b) { b.addEventListener("click", function () { CST.r = b.getAttribute("data-r") || ""; apply(); }); });
        apply();
      } });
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
      var unis = lv.filter(function (i) { return i.kind === "university"; });
      unis = unis.filter(function (i) { return PH.uni(i.slug); }).concat(unis.filter(function (i) { return !PH.uni(i.slug); }));
      var sec = secByR("countries"), cn = cName(code);
      var html = lxHero({ img: PH.country(code) || PH.topic("world"), flag: code, h1: cn, lead: pick(c.blurb),
          cta: unis.length ? ["#/universities?c=" + code, X("جامعات ", "Universities in ") + cn] : null }) +
        '<div class="lx-wrap ex-lx">' + crumbs(secLink(sec), esc(cn)) +
        (tiles ? '<div class="ex-tiles lx-tiles">' + tiles + "</div>" : '<div class="mep-empty ex-empty"><p>' + esc(X("لا يوجد محتوى منشور لهذه الدولة بعد.", "Nothing is published for this country yet.")) + "</p></div>") +
        (unis.length ? lxH(X("جامعات ", "Universities in ") + cn) + '<div class="lx-ulist">' + uniList(unis.slice(0, 8)) + "</div>" +
          (unis.length > 8 ? '<a class="lx-all" href="#/universities?c=' + code + '"><span>' + esc(X("كل جامعات ", "All universities in ") + cn) + '</span><span class="lx-n">' + num(unis.length) + "</span>" + arr() + "</a>" : "") : "") +
        "</div>";
      paint(tok, { nav: "ex-countries", title: cn, html: html, lux: true, wire: function (root) { wireFavs(root); } });
    });
  }

  /* ---------- مختبر اللغات (دروس تفاعلية بالصوت، المحتوى والمنطق في lang.js) ---------- */
  function vLearn(tok, code) {
    var sec = secByR("learn"), lab = window.MEEP_LAB, meta = lab && lab.META[code];
    var name = meta ? pick(meta.name) : pick(sec.name);
    var html = banner(meta ? meta.flag + " " + name : pick(sec.name), meta ? "" : pick(sec.sub)) + '<div class="mep-wrap ex-wrap">' +
      (meta ? crumbs('<a href="#/languages">' + X("اللغات", "Languages") + "</a>", '<a href="#/learn">' + esc(pick(sec.name)) + "</a>", esc(name))
        : crumbs('<a href="#/languages">' + X("اللغات", "Languages") + "</a>", esc(pick(sec.name)))) +
      '<div id="labbox" style="margin-top:14px"></div>' +
      '<p class="mep-note" style="margin-top:18px">' + esc(X("الدروس من تأليف المنصة بصياغتها الخاصة. النطق بأصوات جهازك المدمجة (قد تحتاج لتثبيت صوت اللغة من إعدادات الجهاز)، والتقدّم يُحفظ على جهازك فقط.", "The lessons are written by the platform in its own words. Pronunciation uses your device's built-in voices (you may need to install the language voice in your device settings); progress is saved on your device only.")) + "</p></div>";
    paint(tok, { nav: "ex-languages", title: name, html: html, wire: function (root) {
      var box = $("#labbox", root);
      if (!lab) { box.innerHTML = '<p class="mep-note">' + esc(X("تعذّر تحميل مختبر اللغات.", "The language lab could not be loaded.")) + "</p>"; return; }
      if (meta) lab.open(code, box); else lab.hub(box);
    } });
    return Promise.resolve();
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
        ["⏱", { ar: "مؤقت المذاكرة", en: "Study timer" }, "../study-timer/", { ar: "ساعة وتايمر وتشجيع وأنت تذاكر", en: "Clock, timer and encouragement while you study" }],
        ["🗜️", { ar: "ضغط الملفات", en: "Compress files" }, "../opportunities/compress.html", { ar: "صغّر PDF والصور لحد الرفع في البوابة", en: "Shrink PDFs and images to fit portal upload limits" }],
        ["🗺️", { ar: "خريطة الجامعات", en: "Universities map" }, "../opportunities/map.html", { ar: "الصين والشرق الأوسط ودول أخرى", en: "China, the Middle East and more" }],
        ["📝", { ar: "نماذج جاهزة", en: "Ready templates" }, "../opportunities/templates.html", { ar: "سيرة ذاتية وخطاب دافع وتوصية", en: "CV, motivation and recommendation letters" }],
        ["📖", { ar: "الدليل الشامل", en: "Comprehensive guide" }, "../guide.html", { ar: "16 فصلًا من الحلم إلى القبول", en: "16 chapters from dream to admission" }],
        ["🏅", { ar: "شهادات المنصة", en: "Platform certificates" }, "../csca/#/certs", { ar: "اختبار شهادة لكل مادة بقالب المنصة", en: "A certificate exam per subject in the platform's template" }],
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
        (rows.length ? '<div class="ds-grid">' + rows.map(function (i) { return cardHtml(i, true); }).join("") + "</div>" : '<div class="mep-empty ex-empty"><div class="big">♡</div><p>' + esc(X("لم تحفظ شيئًا بعد. اضغط ♡ على أي بطاقة.", "Nothing saved yet. Tap ♡ on any card.")) + "</p></div>") + "</div>";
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
    NEED_UNI = !UNI_DONE && needsUni(r, sec);
    HUB_VIEW = !r.a;
    /* قائمة التخصصات انتقلت إلى «دليل التخصصات» المستقل؛ صفحات التخصص القديمة (#/majors/<id>) تبقى تعمل */
    if (r.a === "majors" && !r.b) { location.replace("../majors/"); return; }
    if (!ITEMS) document.getElementById("mepMain").innerHTML = loadingHtml();
    var p;
    if (!r.a) p = vHub(tok, r.qs);
    else if (r.a === "favs") p = vFavs(tok);
    else if (r.a === "country") p = r.b ? vCountry(tok, r.b) : vCountries(tok);
    else if (!sec) p = notFoundToHub(tok);
    else if (sec.r === "countries") p = vCountries(tok);
    else if (sec.r === "tools") p = vTools(tok);
    else if (sec.r === "learn") p = vLearn(tok, r.b);
    else if (r.b) p = vItem(tok, sec, r.b);
    else p = vList(tok, sec, r.qs);
    return p;
  }

  M.mount("", "");
  /* opp.js يضع روابط الحساب والتذييل بالنسبة لمجلد opportunities/ */
  window.addEventListener("hashchange", function () { TOP = true; route(); });
  route();
})();
