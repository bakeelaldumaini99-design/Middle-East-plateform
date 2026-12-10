/* ============================================================
   مختبر اللغات التفاعلي — «استكشف ← اللغات ← مختبر اللغات»
   دروس أصلية كُتبت لهذه المنصة (التركية والصينية والإنجليزية): أصوات وحروف ومفردات وحوارات
   وقواعد، مع نطق صوتي من مكتبة النطق في المتصفح (Web Speech) فلا توجد ملفات صوت ولا خدمة خارجية.
   التقدّم (النقاط والأيام المتتالية والوحدات المنجزة) يُحفظ على جهاز الطالب فقط.
   يُستدعى من explore.js: MEEP_LAB.hub(container) و MEEP_LAB.open(code, container).
   بيانات كل لغة في lang-tr.js / lang-zh.js / lang-en.js وتُحمَّل عند فتح اللغة.
   ============================================================ */
(function () {
  "use strict";
  var M = window.MEP;
  if (!M) return;
  var lang = M.lang, LS = M.LS;
  var VER = "20261211a";
  var DATA = window.MEEP_LABDATA = window.MEEP_LABDATA || {};
  function X(ar, en) { return lang === "en" ? en : ar; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function pick(o) { if (!o) return ""; if (typeof o === "string") return o; return (lang === "en" ? (o.en || o.ar) : (o.ar || o.en)) || ""; }
  function nf(n) { try { return Number(n).toLocaleString(lang === "en" ? "en-US" : "ar-EG-u-nu-latn"); } catch (e) { return String(n); } }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function uniq(a) { return a.filter(function (v, i) { return a.indexOf(v) === i; }); }

  /* بطاقات اللغات (لا تحتاج تحميل البيانات): units = عدد الوحدات في ملف البيانات */
  var META = {
    tr: { code: "tr", flag: "🇹🇷", native: "Türkçe", level: "A1", units: 9, name: { ar: "اللغة التركية", en: "Turkish" },
      blurb: { ar: "الحروف التسعة والعشرون، التحيات، الأرقام، المفردات اليومية، وقواعد الأساس (انسجام الحروف، الجمع، الزمن الحاضر).", en: "The 29 letters, greetings, numbers, everyday words and core grammar (vowel harmony, plurals, present tense)." } },
    zh: { code: "zh", flag: "🇨🇳", native: "中文", level: "HSK 1", units: 10, name: { ar: "اللغة الصينية", en: "Chinese" },
      blurb: { ar: "البينيين والنغمات الأربع، التحيات والأرقام، مفردات المبتدئ، قواعد الجملة، وكتابة الحروف الصينية.", en: "Pinyin and the four tones, greetings and numbers, beginner words, sentence grammar and writing characters." } },
    en: { code: "en", flag: "🇬🇧", native: "English", level: "A1–B1", units: 10, name: { ar: "اللغة الإنجليزية", en: "English" },
      blurb: { ar: "الأصوات والحروف، كلمات أساسية وأكاديمية للدراسة بالخارج، قواعد مبسّطة، وتمارين إملاء واستماع للتوفل.", en: "Sounds and letters, core and academic words for study abroad, simple grammar, plus dictation and listening drills for TOEFL." } }
  };
  var ORDER = ["tr", "zh", "en"];

  /* ---------- التقدّم (على الجهاز فقط) ---------- */
  var KEY = "mep-lab";
  function store() { var s = LS.get(KEY, null); if (!s || typeof s !== "object") s = { xp: 0, streak: 0, last: "", langs: {} }; if (!s.langs) s.langs = {}; return s; }
  function save(s) { LS.set(KEY, s); }
  function ymd(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function addXp(n) {
    var s = store(), t = new Date(), td = ymd(t), y = new Date(t.getTime() - 86400000);
    if (s.last !== td) { s.streak = (s.last === ymd(y)) ? (s.streak || 0) + 1 : 1; s.last = td; }
    s.xp = (s.xp || 0) + n; save(s);
  }
  function lstate(s, code) { if (!s.langs[code]) s.langs[code] = { units: {} }; if (!s.langs[code].units) s.langs[code].units = {}; return s.langs[code]; }
  function ustate(s, code, id) { var l = lstate(s, code); if (!l.units[id]) l.units[id] = { best: 0, done: false, known: {} }; if (!l.units[id].known) l.units[id].known = {}; return l.units[id]; }
  function doneCount(code) { var l = store().langs[code]; if (!l) return 0; var n = 0; Object.keys(l.units || {}).forEach(function (k) { if (l.units[k].done) n++; }); return n; }

  /* ---------- الصوت ---------- */
  var SYN = ("speechSynthesis" in window) && ("SpeechSynthesisUtterance" in window) ? window.speechSynthesis : null;
  var AUD = { slow: !!LS.get("mep-lab-slow", false), sfx: LS.get("mep-lab-sfx", true) !== false, voices: [] };
  function loadVoices() { if (!SYN) return; try { var v = SYN.getVoices(); if (v && v.length) AUD.voices = v; } catch (e) {} }
  if (SYN) { loadVoices(); try { SYN.addEventListener("voiceschanged", loadVoices); } catch (e) { SYN.onvoiceschanged = loadVoices; } }
  function norm(l) { return String(l || "").toLowerCase().replace("_", "-"); }
  function voiceFor(tts) {
    var want = norm(tts), pre = want.split("-")[0], vs = AUD.voices, i, exact = null, part = null;
    for (i = 0; i < vs.length; i++) { var vl = norm(vs[i].lang); if (vl === want && !exact) exact = vs[i]; if (vl.indexOf(pre) === 0 && !part) part = vs[i]; }
    return exact || part;
  }
  function voiceReady(tts) { loadVoices(); return !!(SYN && voiceFor(tts)); }
  function speak(text, tts, btn, done) {
    if (!SYN || !text) { if (done) done(); return false; }
    try {
      SYN.cancel();
      var u = new SpeechSynthesisUtterance(text); u.lang = tts;
      var v = voiceFor(tts); if (v) u.voice = v;
      u.rate = AUD.slow ? 0.6 : 0.92;
      if (btn) { btn.classList.add("playing"); u.onend = u.onerror = function () { btn.classList.remove("playing"); if (done) done(); }; }
      else if (done) u.onend = u.onerror = done;
      SYN.speak(u); return true;
    } catch (e) { if (done) done(); return false; }
  }
  var AC = null;
  function beep(ok) {
    if (!AUD.sfx) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      var o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime;
      o.type = "sine"; o.frequency.setValueAtTime(ok ? 660 : 200, t); if (ok) o.frequency.setValueAtTime(990, t + 0.09);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + (ok ? 0.28 : 0.22));
      o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + 0.3);
    } catch (e) {}
  }
  function burst() {
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var b = document.createElement("div"); b.className = "lb-burst";
    var em = ["🎉", "⭐", "✨", "🌟", "🎊", "💫"];
    for (var i = 0; i < 18; i++) { var e = document.createElement("i"); e.textContent = em[i % em.length]; e.style.left = (5 + Math.random() * 90) + "%"; e.style.bottom = (Math.random() * 20) + "%"; e.style.animationDelay = (Math.random() * 0.4) + "s"; b.appendChild(e); }
    document.body.appendChild(b); setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 2300);
  }

  /* ---------- تحميل بيانات اللغة ---------- */
  var LOADING = {};
  function loadData(code) {
    if (DATA[code]) return Promise.resolve(DATA[code]);
    if (LOADING[code]) return LOADING[code];
    LOADING[code] = new Promise(function (res) {
      var s = document.createElement("script"); s.src = "lang-" + code + ".js?v=" + VER;
      s.onload = function () { res(DATA[code] || null); }; s.onerror = function () { res(null); };
      document.head.appendChild(s);
    });
    return LOADING[code];
  }

  /* ---------- أدوات المحتوى ---------- */
  function mean(it) { return lang === "en" ? (it.en || it.ar || "") : (it.ar || it.en || ""); }
  function fold(s) {
    return String(s || "").toLowerCase().replace(/ı/g, "i").replace(/İ/g, "i").replace(/ğ/g, "g").replace(/ş/g, "s").replace(/ç/g, "c").replace(/ö/g, "o").replace(/ü/g, "u")
      .replace(/[^a-z0-9一-鿿 ]+/g, " ").replace(/\s+/g, " ").trim();
  }
  function clean(s) { return String(s || "").toLowerCase().replace(/[.,!?;:'"“”’()؟،]/g, " ").replace(/\s+/g, " ").trim(); }
  function poolOf(u) {
    var out = [];
    if (u.kind === "vocab") (u.items || []).forEach(function (a) { out.push({ t: a[0], ar: a[1], en: a[2], r: a[3] || "", say: a[4] || a[0] }); });
    else if (u.kind === "dialog") (u.lines || []).forEach(function (a) { out.push({ who: a[0], t: a[1], ar: a[2], en: a[3], r: a[4] || "", say: a[1] }); });
    else if (u.kind === "sounds") (u.items || []).forEach(function (a) { out.push({ t: a[0], say: a[1], ex: a[2], ar: a[3], en: a[4], hintAr: a[5] || "", hintEn: a[6] || "", exSay: a[7] || a[2], pairs: a[8] || null }); });
    else if (u.kind === "write") (u.items || []).forEach(function (a) { out.push({ t: a[0], r: a[1], ar: a[2], en: a[3], partsAr: a[4] || "", partsEn: a[5] || "", say: a[0] }); });
    return out;
  }
  function spkBtn(text, cls) { return '<button type="button" class="lb-spk ' + (cls || "") + '" data-act="say" data-say="' + esc(text) + '" aria-label="' + esc(X("استمع", "Listen")) + '">🔊</button>'; }
  function tspan(d, text) { return '<span lang="' + (d.code === "zh" ? "zh" : d.code) + '">' + esc(text) + "</span>"; }

  /* ---------- الحالة ---------- */
  var S = null;   /* { root, code, d, screen, uid, sess, deck } */

  function tipsHtml(d) {
    return '<div class="lb-note">' + esc(X("نصيحة: اضغط على أي كلمة أو حرف لتسمع نطقه، وكرّر بصوت عالٍ بعده. عشر دقائق يوميًا أفضل من ساعتين في الأسبوع.", "Tip: tap any word or letter to hear it, then repeat it aloud. Ten minutes a day beats two hours a week.")) + "</div>";
  }
  function audioBar(d) {
    var ready = voiceReady(d.tts), h = '<div class="lb-bar">';
    h += '<button type="button" class="lb-pill' + (AUD.slow ? " on" : "") + '" data-act="slow">🐢 ' + X("نطق بطيء", "Slow speech") + "</button>";
    h += '<button type="button" class="lb-pill' + (AUD.sfx ? " on" : "") + '" data-act="sfx">' + (AUD.sfx ? "🔔 " : "🔕 ") + X("مؤثرات", "Sound effects") + "</button>";
    if (d.code === "zh") h += '<button type="button" class="lb-pill' + (S.pinyin !== false ? " on" : "") + '" data-act="pinyin">拼 ' + X("إظهار البينيين", "Show pinyin") + "</button>";
    h += "</div>";
    if (!SYN) h += '<div class="lb-note warn">' + esc(X("متصفحك لا يدعم النطق الصوتي، فستعمل الدروس بالقراءة فقط. جرّب Chrome أو Edge أو Safari.", "Your browser has no speech support, so lessons work in read-only mode. Try Chrome, Edge or Safari.")) + "</div>";
    else if (!ready) h += '<div class="lb-note warn">' + esc(X("لم نجد صوتًا لهذه اللغة على جهازك بعد. على أندرويد: الإعدادات ← اللغة ← تحويل النص إلى كلام، وحمّل بيانات اللغة. على الكمبيوتر: أضف صوت اللغة من إعدادات النظام. قد يحتاج الأمر إعادة فتح الصفحة.", "No voice for this language was found on your device yet. On Android: Settings → Language → Text-to-speech, then download the voice data. On a computer, add the language voice in system settings, then reload the page.")) + "</div>";
    return h;
  }

  /* ---------- الصفحة الرئيسية للغة ---------- */
  function homeHtml() {
    var d = S.d, s = store(), units = d.units, done = 0;
    units.forEach(function (u) { if (ustate(s, d.code, u.id).done) done++; });
    var pct = units.length ? Math.round(done * 100 / units.length) : 0;
    var h = '<div class="lb-hero" data-l="' + d.code + '"><div class="wm" aria-hidden="true">' + esc(d.native) + "</div>" +
      "<h2>" + esc(d.native) + "<small>" + esc(pick(d.name)) + " · " + esc(d.level) + "</small></h2><p>" + esc(pick(d.tagline)) + "</p>" +
      '<div class="lb-stats"><div class="lb-ring" style="--p:' + pct + '"><b>' + pct + "%</b></div>" +
      '<div class="lb-stat"><b>' + nf(s.xp || 0) + "</b><span>" + X("نقطة خبرة", "XP") + "</span></div>" +
      '<div class="lb-stat"><b>🔥 ' + nf(s.streak || 0) + "</b><span>" + X("أيام متتالية", "Day streak") + "</span></div>" +
      '<div class="lb-stat"><b>' + nf(done) + " / " + nf(units.length) + "</b><span>" + X("وحدات منجزة", "Units done") + "</span></div></div></div>" +
      audioBar(d) + tipsHtml(d) + '<h3 class="lb-sec">' + X("مسار التعلّم", "Learning path") + '</h3><div class="lb-path">';
    units.forEach(function (u, i) {
      var st = ustate(s, d.code, u.id), kind = KINDS[u.kind] || KINDS.vocab;
      h += '<button type="button" class="lb-unit' + (st.done ? " done" : "") + '" data-act="unit" data-u="' + esc(u.id) + '"><span class="ic">' + esc(u.ico) + "</span><span><b>" + (i + 1) + ". " + esc(pick(u.title)) + "</b><small><span class=\"lb-kind\">" + esc(pick(kind)) + "</span>" + esc(pick(u.sub || u.intro)) + '</small></span><span class="st">' + (st.done ? "✓ " + X("تم", "Done") : (st.best ? st.best + "%" : "—")) + "</span></button>";
    });
    return h + "</div>";
  }
  var KINDS = {
    tips: { ar: "ابدأ من هنا", en: "Start here" }, sounds: { ar: "أصوات", en: "Sounds" }, vocab: { ar: "مفردات", en: "Vocabulary" },
    dialog: { ar: "حوار", en: "Dialogue" }, grammar: { ar: "قواعد", en: "Grammar" }, tones: { ar: "نغمات", en: "Tones" }, write: { ar: "كتابة", en: "Writing" }
  };

  /* ---------- شاشة الوحدة ---------- */
  function unitById(id) { for (var i = 0; i < S.d.units.length; i++) if (S.d.units[i].id === id) return S.d.units[i]; return null; }
  function unitHtml(u) {
    var d = S.d, h = '<button type="button" class="lb-back" data-act="home">← ' + esc(pick(d.name)) + "</button>" +
      '<div class="lb-h"><span class="ic">' + esc(u.ico) + "</span><h2>" + esc(pick(u.title)) + "</h2></div>" + (u.intro ? '<p class="lb-intro">' + esc(pick(u.intro)) + "</p>" : "") + audioBar(d);
    var learn = "";
    if (u.kind === "tips") learn = tipsUnit(u);
    else if (u.kind === "vocab") learn = vocabUnit(u);
    else if (u.kind === "sounds") learn = soundsUnit(u);
    else if (u.kind === "dialog") learn = dialogUnit(u);
    else if (u.kind === "grammar") learn = grammarUnit(u);
    else if (u.kind === "tones") learn = tonesUnit(u);
    else if (u.kind === "write") learn = writeUnit(u);
    return h + learn + modesHtml(u);
  }
  function tipsUnit(u) {
    var h = "";
    (u.blocks || []).forEach(function (b) { h += '<div class="lb-card"><h3>' + esc(pick(b.h)) + "</h3><p>" + esc(pick(b.p)) + "</p>" + exList(b.ex) + "</div>"; });
    return h + '<div class="lb-actions"><button type="button" class="lb-btn" data-act="tipsdone">' + X("فهمت، لننطلق ✓", "Got it, let's go ✓") + "</button></div>";
  }
  function exList(ex) {
    if (!ex || !ex.length) return "";
    return ex.map(function (e) {
      return '<div class="lb-ex">' + spkBtn(e[3] || e[0]) + '<span class="t">' + tspan(S.d, e[0]) + "</span>" + (e[4] && S.pinyin !== false ? '<span class="m" style="margin:0;color:var(--lb-a)">' + esc(e[4]) + "</span>" : "") + '<span class="m">' + esc(lang === "en" ? (e[2] || e[1]) : e[1]) + "</span></div>";
    }).join("");
  }
  function vocabUnit(u) {
    var h = '<div class="lb-list">';
    poolOf(u).forEach(function (p) {
      h += '<button type="button" class="lb-row" data-act="say" data-say="' + esc(p.say) + '"><span class="lb-spk">🔊</span><span class="t">' + tspan(S.d, p.t) + "</span>" + (p.r && S.pinyin !== false ? '<span class="r">' + esc(p.r) + "</span>" : "") + '<span class="m">' + esc(mean(p)) + "</span></button>";
    });
    return h + "</div>";
  }
  function soundsUnit(u) {
    var h = '<div class="lb-tiles">';
    poolOf(u).forEach(function (p, i) {
      h += '<button type="button" class="lb-tile" data-act="say" data-say="' + esc(p.say) + '" data-i="' + i + '"><span class="g">' + esc(p.t) + '</span><span class="e">' + tspan(S.d, p.ex) + '</span><span class="m">' + esc(mean(p)) + "</span>" + ((lang === "en" ? p.hintEn : p.hintAr) ? '<span class="h">' + esc(lang === "en" ? p.hintEn : p.hintAr) + "</span>" : "") + "</button>";
    });
    return h + "</div>" + (u.notes ? u.notes.map(function (n) { return '<div class="lb-card"><h3>' + esc(pick(n.h)) + "</h3><p>" + esc(pick(n.p)) + "</p>" + exList(n.ex) + "</div>"; }).join("") : "");
  }
  function dialogUnit(u) {
    var h = '<div class="lb-actions"><button type="button" class="lb-btn" data-act="playall">▶ ' + X("استمع للحوار كاملًا", "Play the whole dialogue") + "</button></div><div class=\"lb-chat\">";
    poolOf(u).forEach(function (p, i) {
      h += '<div class="lb-msg ' + (i % 2 ? "b" : "a") + '" data-act="say" data-say="' + esc(p.say) + '" role="button" tabindex="0">' + spkBtn(p.say) + "<span><span class=\"who\">" + esc(p.who) + '</span><span class="t">' + tspan(S.d, p.t) + "</span>" + (p.r && S.pinyin !== false ? '<span class="tr" style="color:var(--lb-a)">' + esc(p.r) + "</span>" : "") + '<span class="tr">' + esc(mean(p)) + "</span></span></div>";
    });
    return h + "</div>";
  }
  function grammarUnit(u) {
    var h = "";
    (u.blocks || []).forEach(function (b) { h += '<div class="lb-card"><h3>' + esc(pick(b.h)) + "</h3><p>" + esc(pick(b.p)) + "</p>" + exList(b.ex) + "</div>"; });
    return h;
  }
  var TONES = [
    { n: 1, d: "M8 12 L92 12", c: "妈", p: "mā", ar: "عالية مستوية", en: "high and level", m: { ar: "أمّ", en: "mother" } },
    { n: 2, d: "M8 46 L92 12", c: "麻", p: "má", ar: "صاعدة", en: "rising", m: { ar: "قنّب", en: "hemp" } },
    { n: 3, d: "M8 22 C 28 64, 58 64, 92 10", c: "马", p: "mǎ", ar: "هابطة ثم صاعدة", en: "dipping", m: { ar: "حصان", en: "horse" } },
    { n: 4, d: "M8 8 L92 52", c: "骂", p: "mà", ar: "هابطة حادّة", en: "sharp falling", m: { ar: "يشتم", en: "to scold" } }
  ];
  function tonesUnit(u) {
    var h = '<div class="lb-tones">';
    TONES.forEach(function (t) {
      h += '<button type="button" class="lb-tone" data-act="say" data-say="' + t.c + '"><svg viewBox="0 0 100 60" aria-hidden="true"><path d="' + t.d + '"/></svg><span class="p">' + t.p + '</span><span class="c" lang="zh">' + t.c + "</span><small>" + X("النغمة ", "Tone ") + t.n + " · " + esc(lang === "en" ? t.en : t.ar) + "</small><small>" + esc(pick(t.m)) + "</small></button>";
    });
    h += '<button type="button" class="lb-tone" data-act="say" data-say="吗"><svg viewBox="0 0 100 60" aria-hidden="true"><circle cx="50" cy="30" r="5" fill="currentColor"/></svg><span class="p">ma</span><span class="c" lang="zh">吗</span><small>' + X("النغمة الخفيفة", "Neutral tone") + "</small><small>" + X("أداة سؤال", "question particle") + "</small></button></div>";
    (u.notes || []).forEach(function (n) { h += '<div class="lb-card"><h3>' + esc(pick(n.h)) + "</h3><p>" + esc(pick(n.p)) + "</p>" + exList(n.ex) + "</div>"; });
    return h;
  }
  function writeUnit(u) {
    var pool = poolOf(u), h = '<div class="lb-card"><h3>' + X("اختر حرفًا وارسمه", "Pick a character and trace it") + '</h3><p>' + X("ارسم بإصبعك أو الفأرة فوق الحرف الباهت. الترتيب الصحيح للخطوط: من الأعلى إلى الأسفل، ومن اليسار إلى اليمين، والأفقي قبل العمودي غالبًا.", "Draw with your finger or mouse over the faint character. Stroke order: top to bottom, left to right, and horizontal before vertical in most cases.") + '</p><div class="lb-chips" id="lbPick">';
    pool.forEach(function (p, i) { h += '<button type="button" class="lb-chip" data-act="wpick" data-i="' + i + '" lang="zh">' + esc(p.t) + "</button>"; });
    h += '</div><div class="lb-pad" id="lbPad"><div class="ghost" id="lbGhost" lang="zh">' + esc(pool[0] ? pool[0].t : "") + '</div><canvas id="lbCv"></canvas></div><div class="lb-fb" id="lbWinfo">' + (pool[0] ? wInfo(pool[0]) : "") + '</div><div class="lb-actions"><button type="button" class="lb-btn ghost" data-act="wclear">🧽 ' + X("مسح", "Clear") + '</button><button type="button" class="lb-btn ghost" data-act="say" data-say="' + esc(pool[0] ? pool[0].t : "") + '" id="lbWsay">🔊 ' + X("استمع", "Listen") + "</button></div></div>";
    return h;
  }
  function wInfo(p) { return esc(p.t + "  " + p.r + " — " + mean(p)) + (p.partsAr ? "  ·  " + esc(lang === "en" ? p.partsEn : p.partsAr) : ""); }
  function modesHtml(u) {
    var modes = modesFor(u);
    if (!modes.length) return "";
    var s = store(), st = ustate(s, S.code, u.id);
    var h = '<h3 class="lb-sec">' + X("تدرّب", "Practise") + (st.best ? ' <small style="font-weight:600;color:var(--mep-muted)">· ' + X("أفضل نتيجة ", "best ") + st.best + "%</small>" : "") + '</h3><div class="lb-modes">';
    modes.forEach(function (m) { h += '<button type="button" class="lb-mode" data-act="mode" data-m="' + m.id + '"><span class="i">' + m.ico + "</span><b>" + esc(pick(m.t)) + "</b><small>" + esc(pick(m.s)) + "</small></button>"; });
    return h + "</div>";
  }
  var MODE = {
    flash: { id: "flash", ico: "🃏", t: { ar: "بطاقات", en: "Flashcards" }, s: { ar: "اقلب وراجع", en: "Flip and review" } },
    listen: { id: "listen", ico: "🎧", t: { ar: "استمع واختر", en: "Listen & pick" }, s: { ar: "اسمع المعنى", en: "Hear, pick meaning" } },
    read: { id: "read", ico: "📖", t: { ar: "اقرأ واختر", en: "Read & pick" }, s: { ar: "من الكلمة للمعنى", en: "Word to meaning" } },
    recall: { id: "recall", ico: "✍️", t: { ar: "من المعنى للكلمة", en: "Meaning → word" }, s: { ar: "اختر الكلمة", en: "Pick the word" } },
    match: { id: "match", ico: "🧩", t: { ar: "مطابقة", en: "Matching" }, s: { ar: "طابق الأزواج", en: "Match the pairs" } },
    type: { id: "type", ico: "⌨️", t: { ar: "اكتب الكلمة", en: "Type it" }, s: { ar: "من المعنى والصوت", en: "From meaning + audio" } },
    dictate: { id: "dictate", ico: "📝", t: { ar: "إملاء", en: "Dictation" }, s: { ar: "اكتب ما تسمع", en: "Type what you hear" } },
    build: { id: "build", ico: "🧱", t: { ar: "رتّب الجملة", en: "Build the sentence" }, s: { ar: "من الكلمات المبعثرة", en: "From scrambled words" } },
    mix: { id: "mix", ico: "🎲", t: { ar: "مزيج", en: "Mixed" }, s: { ar: "أسئلة متنوعة", en: "A bit of everything" } },
    hearglyph: { id: "hearglyph", ico: "👂", t: { ar: "أي حرف سمعت؟", en: "Which did you hear?" }, s: { ar: "اسمع واختر", en: "Listen and choose" } },
    exglyph: { id: "exglyph", ico: "🔤", t: { ar: "الكلمة والحرف", en: "Word → sound" }, s: { ar: "بماذا تبدأ؟", en: "What does it start with?" } },
    quiz: { id: "quiz", ico: "✅", t: { ar: "اختبار قصير", en: "Quick quiz" }, s: { ar: "أسئلة على الدرس", en: "Questions on the lesson" } },
    tonequiz: { id: "tonequiz", ico: "🎶", t: { ar: "أي نغمة سمعت؟", en: "Which tone?" }, s: { ar: "اسمع واختر النغمة", en: "Hear and pick" } },
    wquiz: { id: "wquiz", ico: "🖌", t: { ar: "المعنى والبينيين", en: "Meaning & pinyin" }, s: { ar: "اختبر نفسك", en: "Test yourself" } }
  };
  function modesFor(u) {
    var zh = S.code === "zh", n = (u.items || u.lines || []).length;
    if (u.kind === "vocab") { var m = [MODE.flash, MODE.listen, MODE.read, MODE.recall]; if (n >= 5) m.push(MODE.match); if (!zh) m.push(MODE.type); m.push(MODE.mix); return m; }
    if (u.kind === "sounds") return u.modes ? u.modes.map(function (k) { return MODE[k]; }) : [MODE.flash, MODE.hearglyph, MODE.exglyph, MODE.listen];
    if (u.kind === "dialog") { var d = [MODE.listen]; if (!zh) { d.push(MODE.build); d.push(MODE.dictate); } else d.push(MODE.read); return d; }
    if (u.kind === "grammar") return (u.quiz && u.quiz.length) ? [MODE.quiz] : [];
    if (u.kind === "tones") return [MODE.tonequiz];
    if (u.kind === "write") return [MODE.flash, MODE.wquiz];
    return [];
  }

  /* ---------- الأسئلة ---------- */
  function wrongPick(pool, cur, key, n) {
    var seen = {}, out = []; seen[key(cur)] = 1;
    shuffle(pool).forEach(function (p) { var k = key(p); if (!seen[k] && out.length < n) { seen[k] = 1; out.push(p); } });
    return out;
  }
  function pt(p) { return p.t + (p.r && S.pinyin !== false && S.code === "zh" ? "  (" + p.r + ")" : ""); }
  function makeQs(u, mode) {
    var pool = poolOf(u), qs = [], N = 8, i, picks;
    if (mode === "quiz") {
      return shuffle(u.quiz).slice(0, 10).map(function (q) {
        var opts = q.opts.map(function (o, k) { return { txt: typeof o === "string" ? o : pick(o), ok: k === q.a }; });
        return { type: "choice", lbl: pick(q.q), big: q.big || "", opts: shuffle(opts), why: pick(q.why), lang: !!q.big };
      });
    }
    if (mode === "tonequiz") {
      var sets = [["妈", "麻", "马", "骂"], ["八", "拔", "把", "爸"], ["诗", "十", "史", "是"], ["衣", "姨", "椅", "意"], ["屋", "无", "五", "物"]];
      for (i = 0; i < 10; i++) { var st = sets[i % sets.length], k = Math.floor(Math.random() * 4); qs.push({ type: "choice", lbl: X("أي نغمة سمعت؟", "Which tone did you hear?"), say: st[k], tone: true, opts: [1, 2, 3, 4].map(function (n) { return { txt: X("النغمة ", "Tone ") + n, ok: n === k + 1, svg: TONES[n - 1].d }; }), why: "" }); }
      return qs;
    }
    if (u.kind === "sounds") {
      if (mode === "hearglyph") picks = shuffle(pool).slice(0, N).map(function (p) {
        var opts = p.pairs ? [{ txt: p.t, ok: true, lang: true }].concat(p.pairs.slice(0, 3).map(function (w) { return { txt: w, ok: false, lang: true }; })) : [p].concat(wrongPick(pool, p, function (x) { return x.t; }, 3)).map(function (o) { return { txt: o.t, ok: o === p }; });
        return { type: "choice", lbl: p.pairs ? X("اسمع الكلمة واختر ما سمعت", "Listen and pick the word you heard") : X("اسمع واختر الحرف الصحيح", "Listen and choose the right one"), say: p.say, lang: !!p.pairs, opts: shuffle(opts), why: p.t + " — " + p.ex };
      });
      else if (mode === "exglyph") picks = shuffle(pool).slice(0, N).map(function (p) { return { type: "choice", lbl: X("بأي حرف/صوت تبدأ هذه الكلمة؟", "Which letter/sound does this word start with?"), big: p.ex, lang: true, say: p.exSay, opts: shuffle([p].concat(wrongPick(pool, p, function (x) { return x.t; }, 3))).map(function (o) { return { txt: o.t, ok: o === p }; }), why: p.t + " — " + p.ex + " (" + mean(p) + ")" }; });
      else picks = shuffle(pool).slice(0, N).map(function (p) { return { type: "choice", lbl: X("اسمع الكلمة، ما معناها؟", "Listen — what does it mean?"), say: p.exSay, opts: shuffle([p].concat(wrongPick(pool, p, function (x) { return mean({ ar: x.exAr || x.ar, en: x.exEn || x.en }); }, 3))).map(function (o) { return { txt: mean({ ar: o.exAr || o.ar, en: o.exEn || o.en }), ok: o === p }; }), why: p.ex }; });
      return picks;
    }
    if (mode === "wquiz") {
      return shuffle(pool).slice(0, N).map(function (p) { return { type: "choice", lbl: X("ما معنى هذا الحرف؟", "What does this character mean?"), big: p.t, lang: true, say: p.say, opts: shuffle([p].concat(wrongPick(pool, p, mean, 3))).map(function (o) { return { txt: mean(o), ok: o === p }; }), why: p.t + " " + p.r }; });
    }
    var modes = mode === "mix" ? ["read", "recall", "listen", "read", "recall", "listen", "type", "match"] : [mode];
    if (S.code === "zh") modes = modes.filter(function (m) { return m !== "type"; });
    if (mode === "mix" && pool.length < 5) modes = modes.filter(function (m) { return m !== "match"; });
    var src = shuffle(pool);
    if (mode === "build") src = src.filter(function (p) { return p.t.split(/\s+/).length >= 2; });
    if (mode === "match") return [{ type: "match", pairs: src.slice(0, 5) }];
    for (i = 0; i < Math.min(N, src.length); i++) {
      var p = src[i], m = modes[i % modes.length];
      if (m === "match") m = "read";
      if (m === "listen") qs.push({ type: "choice", lbl: X("اسمع واختر المعنى", "Listen and pick the meaning"), say: p.say, opts: shuffle([p].concat(wrongPick(pool, p, mean, 3))).map(function (o) { return { txt: mean(o), ok: o === p }; }), why: p.t + (p.r ? " (" + p.r + ")" : "") });
      else if (m === "read") qs.push({ type: "choice", lbl: X("ما معنى هذه الكلمة؟", "What does this mean?"), big: p.t, sub: S.pinyin !== false ? p.r : "", lang: true, say: p.say, opts: shuffle([p].concat(wrongPick(pool, p, mean, 3))).map(function (o) { return { txt: mean(o), ok: o === p }; }), why: "" });
      else if (m === "recall") qs.push({ type: "choice", lbl: X("اختر الكلمة المناسبة للمعنى", "Pick the word that matches"), big: mean(p), say: "", opts: shuffle([p].concat(wrongPick(pool, p, function (x) { return x.t; }, 3))).map(function (o) { return { txt: pt(o), ok: o === p, lang: true }; }), why: p.t + (p.r ? " (" + p.r + ")" : "") });
      else if (m === "type") qs.push({ type: "type", lbl: X("اكتب الكلمة بلغتها", "Type the word in the language"), big: mean(p), say: p.say, ans: p.t, why: "" });
      else if (m === "dictate") qs.push({ type: "type", lbl: X("اكتب ما تسمعه", "Type what you hear"), say: p.say, ans: p.t, dict: true, why: mean(p) });
      else if (m === "build") qs.push({ type: "build", lbl: X("رتّب الجملة", "Build the sentence"), big: mean(p), ans: p.t, say: p.say });
    }
    return qs;
  }

  /* ---------- شاشة التدريب ---------- */
  function startMode(u, mode) {
    if (mode === "flash") { S.screen = "flash"; S.deck = { u: u, pool: poolOf(u), i: 0, flip: false }; return render(); }
    var qs = makeQs(u, mode);
    if (!qs.length) return;
    S.screen = "practice"; S.sess = { u: u, mode: mode, qs: qs, i: 0, score: 0, total: 0, fb: "", done: false, answered: false };
    render();
    autoSay();
  }
  function curQ() { return S.sess.qs[S.sess.i]; }
  function autoSay() { var q = S && S.sess && curQ(), tts = S && S.d && S.d.tts; if (q && q.say) setTimeout(function () { if (S) speak(q.say, tts); }, 150); }
  function practiceHtml() {
    var ss = S.sess, u = ss.u, q = curQ(), d = S.d;
    var h = '<button type="button" class="lb-back" data-act="unit" data-u="' + esc(u.id) + '">← ' + esc(pick(u.title)) + "</button>";
    if (ss.done) return h + summaryHtml();
    var pct = Math.round(ss.i * 100 / ss.qs.length);
    h += '<div class="lb-prog"><i style="width:' + pct + '%"></i></div><div class="lb-card lb-q">';
    if (q.type === "match") return h + "</div>" + matchHtml(q);
    h += '<div class="lbl">' + esc(q.lbl) + "</div>";
    if (q.say !== undefined && q.say !== "") h += spkBtn(q.say);
    if (q.big) h += '<div class="big">' + (q.lang ? tspan(d, q.big) : esc(q.big)) + (q.sub ? "<small>" + esc(q.sub) + "</small>" : "") + "</div>";
    if (q.type === "choice") {
      h += '</div><div class="lb-opts">';
      q.opts.forEach(function (o, i) { h += '<button type="button" class="lb-opt" data-act="ans" data-i="' + i + '"' + (ss.answered ? " disabled" : "") + ">" + (o.svg ? '<svg viewBox="0 0 100 60" style="width:70px;height:36px;display:block;margin:0 auto 2px"><path d="' + o.svg + '" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/></svg>' : "") + (o.lang ? tspan(d, o.txt) : esc(o.txt)) + "</button>"; });
      h += "</div>";
    } else if (q.type === "type") {
      h += '</div><div class="lb-input"><input id="lbIn" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" lang="' + d.code + '" dir="ltr"><button type="button" class="lb-btn" data-act="check">' + X("تحقق", "Check") + "</button></div>";
    } else if (q.type === "build") {
      h += '</div><div class="lb-slot" id="lbSlot">' + q.placed.map(function (w, i) { return '<button type="button" class="lb-chip" data-act="unplace" data-i="' + i + '" lang="' + d.code + '">' + esc(w) + "</button>"; }).join("") + '</div><div class="lb-chips">' +
        q.pool().map(function (o) { return '<button type="button" class="lb-chip" data-act="place" data-w="' + esc(o) + '" lang="' + d.code + '">' + esc(o) + "</button>"; }).join("") + '</div><div class="lb-actions"><button type="button" class="lb-btn" data-act="check">' + X("تحقق", "Check") + "</button></div>";
    }
    h += '<div class="lb-fb ' + (ss.fbc || "") + '" id="lbFb" role="status" aria-live="polite">' + esc(ss.fb || "") + "</div>";
    if (ss.answered) h += '<div class="lb-actions"><button type="button" class="lb-btn" data-act="next">' + (ss.i + 1 >= ss.qs.length ? X("النتيجة", "Results") : X("التالي ←", "Next →")) + "</button></div>";
    else h += '<div class="lb-actions"><button type="button" class="lb-btn ghost" data-act="skip">' + X("تخطَّ", "Skip") + "</button></div>";
    return h;
  }
  /* بناء الجملة: الكلمات المتبقية بعد المستخدَمة */
  function ensureBuild(q) {
    if (q.type !== "build" || q.pool) return;
    q.words = shuffle(q.ans.split(/\s+/)); q.placed = [];
    q.pool = function () { var rest = q.words.slice(); q.placed.forEach(function (w) { var k = rest.indexOf(w); if (k > -1) rest.splice(k, 1); }); return rest; };
  }
  function matchHtml(q) {
    if (!q.left) { q.left = shuffle(q.pairs.map(function (p, i) { return i; })); q.right = shuffle(q.pairs.map(function (p, i) { return i; })); q.gone = {}; q.sel = null; q.miss = 0; }
    var d = S.d, h = '<div class="lb-card"><div class="lb-q"><div class="lbl">' + X("اضغط الكلمة ثم معناها", "Tap a word, then its meaning") + '</div></div><div class="lb-match"><div class="lb-mcol">';
    q.left.forEach(function (i) { var p = q.pairs[i]; h += '<button type="button" class="lb-mi' + (q.gone[i] ? " gone" : "") + (q.sel && q.sel.side === "l" && q.sel.i === i ? " sel" : "") + '" data-act="mt" data-s="l" data-i="' + i + '">' + tspan(d, pt(p)) + "</button>"; });
    h += '</div><div class="lb-mcol">';
    q.right.forEach(function (i) { var p = q.pairs[i]; h += '<button type="button" class="lb-mi' + (q.gone[i] ? " gone" : "") + (q.sel && q.sel.side === "r" && q.sel.i === i ? " sel" : "") + '" data-act="mt" data-s="r" data-i="' + i + '">' + esc(mean(p)) + "</button>"; });
    return h + "</div></div></div>";
  }
  function summaryHtml() {
    var ss = S.sess, pct = ss.total ? Math.round(ss.score * 100 / ss.total) : 0, stars = pct >= 95 ? 3 : pct >= 75 ? 2 : pct >= 50 ? 1 : 0;
    return '<div class="lb-card lb-sum"><div class="stars">' + "⭐".repeat(stars) + "☆".repeat(3 - stars) + '</div><div class="score">' + pct + "%</div><p>" + esc(pct >= 70 ? X("أحسنت! أنجزت هذه الوحدة. 🎉", "Well done! Unit completed. 🎉") : X("محاولة جيدة. أعد التدريب لتصل إلى 70% وتنجز الوحدة.", "Good try. Practise again to reach 70% and complete the unit.")) +
      "</p><p>" + X("إجابات صحيحة: ", "Correct: ") + ss.score + " / " + ss.total + " · +" + ss.xp + " " + X("نقطة", "XP") + '</p><div class="lb-actions"><button type="button" class="lb-btn" data-act="again">' + X("تدرّب ثانية", "Practise again") + '</button><button type="button" class="lb-btn ghost" data-act="unit" data-u="' + esc(ss.u.id) + '">' + X("العودة للدرس", "Back to lesson") + '</button><button type="button" class="lb-btn ghost" data-act="home">' + X("مسار التعلّم", "Learning path") + "</button></div></div>";
  }
  function finish() {
    var ss = S.sess, s = store(), st = ustate(s, S.code, ss.u.id), pct = ss.total ? Math.round(ss.score * 100 / ss.total) : 0;
    if (pct > st.best) st.best = pct;
    if (pct >= 70) { st.done = true; ss.xp += 20; burst(); }
    save(s); addXp(pct >= 70 ? 20 : 0); ss.done = true;
  }
  function award(ok) { var ss = S.sess; ss.total++; if (ok) { ss.score++; ss.xp = (ss.xp || 0) + 10; addXp(10); } }
  function answer(i) {
    var ss = S.sess, q = curQ(); if (ss.answered) return;
    var o = q.opts[i], ok = !!o.ok; ss.answered = true; award(ok); beep(ok);
    ss.fb = ok ? X("صحيح! ✓", "Correct! ✓") : X("ليس تمامًا. ", "Not quite. ") + (q.why ? q.why : (function () { var c = q.opts.filter(function (x) { return x.ok; })[0]; return c ? X("الصحيح: ", "Answer: ") + c.txt : ""; })());
    if (ok && q.why) ss.fb += "  " + q.why;
    ss.fbc = ok ? "ok" : "no"; render();
    $$(".lb-opt", S.root).forEach(function (b, k) { b.classList.toggle("ok", !!q.opts[k].ok); if (k === i && !ok) b.classList.add("no"); b.disabled = true; });
  }
  function typed(q, val) {
    var ok, almost = false;
    if (q.dict) { var a = clean(q.ans).split(" "), b = clean(val).split(" "), hit = 0; a.forEach(function (w) { if (b.indexOf(w) > -1) hit++; }); ok = a.length ? hit / a.length >= 0.8 : false; }
    else { ok = clean(val) === clean(q.ans); if (!ok && fold(val) && fold(val) === fold(q.ans)) { ok = true; almost = true; } }
    return { ok: ok, almost: almost };
  }
  function check() {
    var ss = S.sess, q = curQ(); if (ss.answered) return;
    var val;
    if (q.type === "type") { var inp = $("#lbIn", S.root); val = inp ? inp.value : ""; if (!val.trim()) return; }
    else if (q.type === "build") { val = q.placed.join(" "); if (!q.placed.length) return; }
    var r = q.type === "build" ? { ok: clean(val) === clean(q.ans) } : typed(q, val);
    ss.answered = true; award(r.ok); beep(r.ok);
    ss.fb = r.ok ? (r.almost ? X("صحيح ✓ (انتبه للحروف الخاصة: ", "Correct ✓ (mind the special letters: ") + q.ans + ")" : X("صحيح! ✓", "Correct! ✓")) : X("الصحيح: ", "Answer: ") + q.ans;
    if (q.why && q.dict) ss.fb += "  — " + q.why;
    ss.fbc = r.ok ? "ok" : "no"; render();
  }
  function nextQ() {
    var ss = S.sess; ss.i++; ss.answered = false; ss.fb = ""; ss.fbc = "";
    if (ss.i >= ss.qs.length) { finish(); render(); return; }
    render(); autoSay();
  }
  function matchTap(side, i) {
    var q = curQ(); if (q.gone[i]) return;
    if (!q.sel) { q.sel = { side: side, i: i }; if (side === "l") speak(q.pairs[i].say, S.d.tts); return render(); }
    if (q.sel.side === side) { q.sel = { side: side, i: i }; return render(); }
    var a = side === "l" ? i : q.sel.i, b = side === "r" ? i : q.sel.i;
    if (a === b) {
      q.gone[a] = 1; beep(true); q.sel = null;
      if (Object.keys(q.gone).length >= q.pairs.length) {
        var ss = S.sess, n = q.pairs.length, pct = Math.round(n * 100 / (n + q.miss)), s = store(), st = ustate(s, S.code, ss.u.id);
        ss.total = n + q.miss; ss.score = n; ss.xp = n * 5; addXp(n * 5);
        if (pct > st.best) st.best = pct;
        if (pct >= 70) { st.done = true; burst(); }
        save(s); ss.done = true;
      }
      return render();
    }
    q.miss++; beep(false); q.sel = null; render();
    var bad = $$(".lb-mi", S.root); bad.forEach(function (e) { e.classList.add("bad"); }); setTimeout(function () { bad.forEach(function (e) { e.classList.remove("bad"); }); }, 300);
  }

  /* ---------- بطاقات المراجعة ---------- */
  function flashHtml() {
    var fd = S.deck, u = fd.u, p = fd.pool[fd.i], s = store(), st = ustate(s, S.code, u.id), known = Object.keys(st.known).length, d = S.d, front, back;
    if (u.kind === "sounds") { front = '<div class="w">' + esc(p.t) + "</div>"; back = '<div class="w">' + tspan(d, p.ex) + "<small>" + esc(mean(p)) + "</small></div>"; }
    else { front = '<div class="w">' + tspan(d, p.t) + (p.r && S.pinyin !== false ? "<small>" + esc(p.r) + "</small>" : "") + "</div>"; back = '<div class="w">' + esc(mean(p)) + "</div>"; }
    return '<button type="button" class="lb-back" data-act="unit" data-u="' + esc(u.id) + '">← ' + esc(pick(u.title)) + "</button>" +
      '<div class="lb-fcount">' + (fd.i + 1) + " / " + fd.pool.length + " · ✓ " + known + "</div><div class=\"lb-prog\"><i style=\"width:" + Math.round((fd.i + 1) * 100 / fd.pool.length) + '%"></i></div>' +
      '<div class="lb-flash"><div class="lb-fc' + (fd.flip ? " flip" : "") + '" data-act="flip" role="button" tabindex="0" aria-label="' + esc(X("اقلب البطاقة", "Flip card")) + '"><div class="lb-face">' + front + '</div><div class="lb-face back">' + back + "</div></div></div>" +
      '<div class="lb-actions">' + spkBtn(p.say) + '<button type="button" class="lb-btn ghost" data-act="fprev">→</button><button type="button" class="lb-btn ghost" data-act="freview">↻ ' + X("أراجعها", "Review") + '</button><button type="button" class="lb-btn" data-act="fknow">✓ ' + X("أعرفها", "I know it") + '</button><button type="button" class="lb-btn ghost" data-act="fnext">←</button></div>';
  }
  function flashStep(delta, mark) {
    var fd = S.deck, s = store(), st = ustate(s, S.code, fd.u.id);
    if (mark === "know") { if (!st.known[fd.i]) { st.known[fd.i] = 1; addXp(2); } }
    else if (mark === "review") delete st.known[fd.i];
    var known = Object.keys(st.known).length;
    if (known >= Math.ceil(fd.pool.length * 0.8) && !st.done) { st.done = true; burst(); }
    save(s);
    fd.i = (fd.i + delta + fd.pool.length) % fd.pool.length; fd.flip = false; render();
    var p = fd.pool[fd.i]; if (p && delta) speak(p.say, S.d.tts);
  }

  /* ---------- لوحة كتابة الحروف ---------- */
  var DRAW = { ctx: null, on: false };
  function initPad() {
    var cv = $("#lbCv", S.root); if (!cv) return;
    var r = cv.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
    var c = cv.getContext("2d"); c.scale(dpr, dpr); c.lineWidth = 9; c.lineCap = "round"; c.lineJoin = "round";
    c.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue("--mep-navy").trim() || "#16224e"; DRAW.ctx = c;
    function pos(e) { var b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }
    cv.addEventListener("pointerdown", function (e) { DRAW.on = true; var p = pos(e); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[0] + 0.1, p[1] + 0.1); c.stroke(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); });
    cv.addEventListener("pointermove", function (e) { if (!DRAW.on) return; var p = pos(e); c.lineTo(p[0], p[1]); c.stroke(); });
    function up() { DRAW.on = false; }
    cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
  }
  function clearPad() { var cv = $("#lbCv", S.root); if (cv && DRAW.ctx) DRAW.ctx.clearRect(0, 0, cv.width, cv.height); }

  /* ---------- الرسم العام ---------- */
  function render() {
    var root = S.root, h;
    if (S.screen === "home") h = homeHtml();
    else if (S.screen === "unit") h = unitHtml(unitById(S.uid));
    else if (S.screen === "practice") { ensureBuild(curQ() || {}); h = practiceHtml(); }
    else if (S.screen === "flash") h = flashHtml();
    root.innerHTML = '<div class="lb" data-l="' + S.code + '">' + h + "</div>";
    if (S.screen === "unit" && unitById(S.uid).kind === "write") initPad();
    if (S.screen === "practice") { var inp = $("#lbIn", root); if (inp) inp.focus(); }
  }
  function onClick(e) {
    var b = e.target.closest && e.target.closest("[data-act]"); if (!b || !S) return;
    var act = b.getAttribute("data-act"), d = S.d, u;
    if (act === "say") { var tx = b.getAttribute("data-say"), btn = b.classList.contains("lb-spk") ? b : $(".lb-spk", b); speak(tx, d.tts, btn); }
    else if (act === "home") { S.screen = "home"; S.sess = null; render(); }
    else if (act === "unit") { S.uid = b.getAttribute("data-u"); S.screen = "unit"; S.sess = null; render(); window.scrollTo(0, 0); }
    else if (act === "slow") { AUD.slow = !AUD.slow; LS.set("mep-lab-slow", AUD.slow); render(); }
    else if (act === "sfx") { AUD.sfx = !AUD.sfx; LS.set("mep-lab-sfx", AUD.sfx); render(); }
    else if (act === "pinyin") { S.pinyin = S.pinyin === false; render(); }
    else if (act === "mode") { u = unitById(S.uid); S.lastMode = b.getAttribute("data-m"); startMode(u, S.lastMode); window.scrollTo(0, 0); }
    else if (act === "again") startMode(S.sess.u, S.lastMode);
    else if (act === "ans") answer(+b.getAttribute("data-i"));
    else if (act === "next") nextQ();
    else if (act === "skip") { var q = curQ(); S.sess.total++; S.sess.answered = true; S.sess.fb = X("الجواب: ", "Answer: ") + (q.ans || (q.opts && q.opts.filter(function (o) { return o.ok; })[0].txt) || ""); S.sess.fbc = "no"; render(); }
    else if (act === "check") check();
    else if (act === "place") { var q2 = curQ(); q2.placed.push(b.getAttribute("data-w")); render(); }
    else if (act === "unplace") { var q3 = curQ(); q3.placed.splice(+b.getAttribute("data-i"), 1); render(); }
    else if (act === "mt") matchTap(b.getAttribute("data-s"), +b.getAttribute("data-i"));
    else if (act === "flip") { S.deck.flip = !S.deck.flip; render(); }
    else if (act === "fnext") flashStep(1);
    else if (act === "fprev") flashStep(-1);
    else if (act === "fknow") flashStep(1, "know");
    else if (act === "freview") flashStep(1, "review");
    else if (act === "tipsdone") { var s = store(), st = ustate(s, S.code, S.uid); st.done = true; save(s); addXp(5); beep(true); S.screen = "home"; render(); window.scrollTo(0, 0); }
    else if (act === "playall") {
      var lines = poolOf(unitById(S.uid)), k = 0; (function nextLine() { if (k >= lines.length || !S || S.screen !== "unit") return; var ln = lines[k++]; speak(ln.say, d.tts, null, function () { setTimeout(nextLine, 350); }); })();
    }
    else if (act === "wpick") { var p = poolOf(unitById(S.uid))[+b.getAttribute("data-i")]; $("#lbGhost", S.root).textContent = p.t; $("#lbWinfo", S.root).textContent = p.t + "  " + p.r + " — " + mean(p) + (p.partsAr ? "  ·  " + (lang === "en" ? p.partsEn : p.partsAr) : ""); var ws = $("#lbWsay", S.root); ws.setAttribute("data-say", p.t); clearPad(); speak(p.t, d.tts); }
    else if (act === "wclear") clearPad();
  }
  function onKey(e) {
    if (!S) return;
    if (e.key === "Enter" && e.target && e.target.id === "lbIn") { e.preventDefault(); check(); return; }
    if ((e.key === "Enter" || e.key === " ") && e.target && e.target.getAttribute && (e.target.getAttribute("role") === "button") && e.target.getAttribute("data-act")) { e.preventDefault(); e.target.click(); }
  }

  /* ---------- نقاط الدخول ---------- */
  function open(code, root) {
    var meta = META[code];
    if (!meta) { root.innerHTML = ""; return Promise.resolve(); }
    root.innerHTML = '<p class="lb-note">' + esc(X("جارٍ تحميل الدروس…", "Loading lessons…")) + "</p>";
    return loadData(code).then(function (d) {
      if (!d) { root.innerHTML = '<div class="lb-note warn">' + esc(X("تعذّر تحميل الدروس. تحقّق من الاتصال وأعد المحاولة.", "Could not load the lessons. Check your connection and retry.")) + "</div>"; return; }
      if (S && S.root && S.root.__lb) { S.root.removeEventListener("click", onClick); S.root.removeEventListener("keydown", onKey); S.root.__lb = false; }
      S = { root: root, code: code, d: d, screen: "home", uid: "", sess: null, deck: null, pinyin: true };
      root.__lb = true; root.addEventListener("click", onClick); root.addEventListener("keydown", onKey);
      render();
    });
  }
  function hub(root) {
    S = null; var s = store();
    var h = '<div class="lb-hub">';
    ORDER.forEach(function (c) {
      var m = META[c], done = doneCount(c), pct = Math.round(done * 100 / m.units);
      h += '<a class="lb-lang lb" data-l="' + c + '" href="#/learn/' + c + '"><span class="fl">' + m.flag + '</span><div class="big" lang="' + (c === "zh" ? "zh" : c) + '">' + esc(m.native) + "</div><h3>" + esc(pick(m.name)) + " · " + esc(m.level) + "</h3><p>" + esc(pick(m.blurb)) + '</p><div class="bar"><i style="width:' + pct + '%"></i></div><small>' + nf(done) + " / " + nf(m.units) + " " + X("وحدات", "units") + " · " + X("ابدأ ←", "Start →") + "</small></a>";
    });
    h += "</div>";
    root.innerHTML = h;
  }
  window.MEEP_LAB = { open: open, hub: hub, META: META, ORDER: ORDER, _speak: speak };
})();
