/* منصة التدريب على امتحان المفاضلة لمنح التبادل الثقافي */
(function () {
  "use strict";
  var PAST = window.EXX_PAST || [], BANK = window.EXX_BANK || {};
  var app = document.getElementById("app");
  var SUBJ = {
    chem: { name: "الكيمياء", ic: "⚗️", n: 15, min: 30, letters: ["أ", "ب", "ج", "د"] },
    eng: { name: "اللغة الإنجليزية", ic: "🔤", n: 20, min: 30, letters: ["A", "B", "C", "D"], en: true },
    math: { name: "الرياضيات", ic: "📐", n: 15, min: 30, letters: ["أ", "ب", "ج", "د"] }
  };
  var ORDER = ["chem", "eng", "math"];
  var TOPICS = {
    chem: { thermo: "الكيمياء الحرارية", electro: "الكيمياء الكهربائية", redox: "الأكسدة والاختزال", nuc: "الكيمياء النووية", tr: "العناصر الانتقالية", org: "الكيمياء العضوية", bio: "الكيمياء الحيوية والصناعية" },
    math: { cx: "الأعداد المركبة", bin: "نظرية ذات الحدين", cnt: "التباديل والتوافيق", prob: "الاحتمالات", con: "القطوع المخروطية", lim: "النهايات والاتصال", der: "الاشتقاق وتطبيقاته", int: "التكامل وتطبيقاته" },
    eng: { tense: "الأزمنة", passive: "المبني للمجهول", comp: "المقارنة والتفضيل", cond: "الجمل الشرطية", rel: "أسماء الموصول", quant: "المحددات الكمية", prep: "حروف الجر", conn: "أدوات الربط", adj: "ترتيب الصفات", modal: "الأفعال الناقصة", word: "أقسام الكلام والكلمة المختلفة", vocab: "المفردات والمعاني", spell: "الإملاء", misc: "قواعد متنوعة" }
  };

  /* ---------- التخزين ---------- */
  var KEY = "exx:v1";
  function load() { try { var v = JSON.parse(localStorage.getItem(KEY)); if (v && v.q) return v; } catch (e) {} return { q: {}, mocks: [] }; }
  var ST = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) {} }
  function record(id, ok) { ST.q[id] = ok ? 1 : 0; save(); }

  /* ---------- أدوات ---------- */
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  // الأعداد السالبة تُعرض من اليسار لليمين داخل النص العربي
  // داخل النص العربي: الأعداد ذات الإشارة (−3، +2) والصيغ اللاتينية (Fe³⁺، CH₃COOH) تُعرض من اليسار لليمين
  var LTR_RE = /(^|[\s(\[،,=:])([+−\-][0-9][0-9.,/]*)|([A-Za-z][A-Za-z0-9₀-₉⁰-⁹¹²³⁺⁻()]*)/g;
  function fmt(s, en) {
    s = String(s == null ? "" : s);
    if (en) return esc(s);
    var out = "", last = 0, m;
    LTR_RE.lastIndex = 0;
    while ((m = LTR_RE.exec(s))) {
      out += esc(s.slice(last, m.index));
      if (m[2]) out += esc(m[1]) + '<span dir="ltr">' + esc(m[2]) + "</span>";
      else out += '<span dir="ltr">' + esc(m[3]) + "</span>";
      last = LTR_RE.lastIndex;
      if (m[0] === "") LTR_RE.lastIndex++;
    }
    return out + esc(s.slice(last));
  }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function bankOf(s) { return (BANK[s] || []).map(function (q, i) { if (q.tp == null) { q.tp = q.t; delete q.t; } q.id = s + ":" + i; q.subj = s; return q; }); }
  function stats(list) { var d = 0, ok = 0; list.forEach(function (q) { if (q.id in ST.q) { d++; ok += ST.q[q.id]; } }); return { done: d, ok: ok, total: list.length }; }
  function pct(a, b) { return b ? Math.round(100 * a / b) : 0; }
  function crumb(parts) { return '<nav class="exx-crumb"><a href="#/">الرئيسية</a>' + parts.map(function (p) { return " › " + (p[1] ? '<a href="' + p[1] + '">' + esc(p[0]) + "</a>" : "<span>" + esc(p[0]) + "</span>"); }).join("") + "</nav>"; }
  function mount(h) { app.innerHTML = h; window.scrollTo(0, 0); }

  /* ---------- بطاقة السؤال ---------- */
  // opt: {num, total, meta, onAnswer(i), state:{pick, reveal}, past}
  function qHtml(q, o) {
    var S = SUBJ[q.subj], st = o.state || {}, revealed = !!st.reveal;
    var h = '<article class="exx-q' + (S.en ? " en" : "") + '" data-id="' + esc(q.id) + '">' +
      '<div class="exx-qhead"><span>السؤال ' + o.num + (o.total ? " من " + o.total : "") + "</span><span>" + esc(o.meta || "") + "</span></div>" +
      '<p class="exx-qt">' + fmt(q.q, S.en) + "</p><div class=\"exx-opts\">";
    q.o.forEach(function (op, i) {
      var cls = "exx-opt";
      if (revealed) { if (i === q.a) cls += " ok"; else if (i === st.pick) cls += " bad"; }
      else if (i === st.pick) cls += " pick";
      h += '<button type="button" class="' + cls + '" data-i="' + i + '"' + (revealed ? " disabled" : "") + "><b>" + S.letters[i] + "</b><span>" + fmt(op, S.en) + "</span></button>";
    });
    h += "</div>";
    if (revealed) h += solHtml(q, st.pick);
    return h + "</article>";
  }
  function solHtml(q, pick) {
    var S = SUBJ[q.subj], h = '<div class="exx-sol">';
    if (q.a < 0) h += '<p class="res bad">لا يوجد خيار صحيح بين الخيارات المطبوعة في ورقة الامتحان.</p>';
    else if (pick == null) h += '<p class="res">الإجابة الصحيحة: (' + S.letters[q.a] + ")</p>";
    else if (pick === q.a) h += '<p class="res ok">✔ إجابة صحيحة</p>';
    else h += '<p class="res bad">✘ إجابة خاطئة — الصحيحة: (' + S.letters[q.a] + ")</p>";
    if (q.t) h += '<div class="exx-quote"><small>📖 من الكتاب المدرسي' + (q.p ? " — صفحة " + q.p : "") + "</small>" + (S.en ? '<span class="exx-en">' + esc(q.t) + "</span>" : fmt(q.t)) + "</div>";
    else if (q.p) h += '<p class="exx-meta">📖 الكتاب المدرسي — صفحة ' + q.p + "</p>";
    if (q.s) h += "<p><strong>الحل:</strong> " + (S.en ? '<span class="exx-en">' + esc(q.s) + "</span>" : fmt(q.s)) + "</p>";
    if (q.n) h += '<p class="exx-note">⚠️ ' + fmt(q.n) + "</p>";
    return h + "</div>";
  }

  /* ---------- الرئيسية ---------- */
  function home() {
    var h = '<section class="exx-hero"><h1>التدريب على امتحان المفاضلة لمنح التبادل الثقافي</h1>' +
      "<p>أسئلة وتمارين فقط في الكيمياء والإنجليزية والرياضيات، بنفس شكل الامتحان: كل سؤال له أربعة خيارات.</p>" +
      '<div class="exx-chips"><span class="exx-chip">كيمياء 15 سؤالاً</span><span class="exx-chip">إنجليزي 20 سؤالاً</span><span class="exx-chip">رياضيات 15 سؤالاً</span><span class="exx-chip">' + PAST.length + " نماذج رسمية محلولة</span></div></section>";
    h += '<div class="exx-grid">' +
      '<a class="exx-card" href="#/past"><span class="ic">📜</span><h3>النماذج الرسمية السابقة</h3><p>أسئلة الامتحانات الفعلية بنصها، مع الحل من الكتاب المدرسي ورقم الصفحة.</p></a>' +
      '<a class="exx-card" href="#/mock"><span class="ic">⏱️</span><h3>اختبار محاكاة بتوقيت</h3><p>اختبار جديد في كل مرة بنفس عدد أسئلة الامتحان، وتصحيح فوري في النهاية.</p></a>' +
      '<a class="exx-card" href="#/stats"><span class="ic">📊</span><h3>تقدّمي</h3><p>نسبة إجاباتك الصحيحة في كل مادة وكل موضوع، ونتائج اختباراتك.</p></a></div>';
    h += '<h2 class="exx-sec-title">بنك الأسئلة التدريبية</h2><p class="exx-sub">1500 سؤال على نمط أسئلة المفاضلة — اختر المادة ثم الموضوع.</p><div class="exx-grid">';
    ORDER.forEach(function (s) {
      var b = bankOf(s), x = stats(b);
      h += '<a class="exx-card" href="#/practice/' + s + '"><span class="ic">' + SUBJ[s].ic + "</span><h3>" + SUBJ[s].name + "</h3><p>" + b.length + " سؤال</p>" +
        '<div class="exx-bar"><i style="width:' + pct(x.done, x.total) + '%"></i></div><div class="exx-meta">حللت ' + x.done + " — صحيح " + pct(x.ok, x.done) + "%</div></a>";
    });
    mount(h + "</div>");
  }

  /* ---------- النماذج السابقة ---------- */
  function pastList() {
    var h = crumb([["النماذج الرسمية"]]) + '<h2>النماذج الرسمية السابقة</h2><p class="exx-sub">نص الأسئلة كما ورد في ورقة الامتحان، والحل من الكتاب المدرسي.</p><div class="exx-grid">';
    PAST.forEach(function (e) {
      h += '<div class="exx-card"><span class="ic">📜</span><h3>' + esc(e.title) + "</h3><p>النموذج (" + esc(e.form) + ")</p>" + (e.note ? '<p class="exx-meta">' + esc(e.note) + "</p>" : "") + '<div class="exx-tabs">';
      ORDER.forEach(function (s) { h += '<a class="exx-tab" href="#/past/' + e.id + "/" + s + '">' + SUBJ[s].name + "</a>"; });
      h += "</div></div>";
    });
    mount(h + "</div>");
  }
  function pastExam(id, s) {
    var e = PAST.filter(function (x) { return x.id === id; })[0];
    if (!e || !SUBJ[s]) return home();
    var list = e.secs[s].map(function (q, i) { q.id = "p:" + id + ":" + s + ":" + i; q.subj = s; return q; });
    var state = list.map(function () { return {}; });
    function draw() {
      var x = 0, ok = 0;
      state.forEach(function (st, i) { if (st.reveal && st.pick != null) { x++; if (st.pick === list[i].a) ok++; } });
      var h = crumb([["النماذج الرسمية", "#/past"], [e.title + " — " + SUBJ[s].name]]) +
        "<h2>" + esc(e.title) + " — " + SUBJ[s].name + "</h2>" + '<div class="exx-tabs">';
      ORDER.forEach(function (k) { h += '<a class="exx-tab' + (k === s ? " on" : "") + '" href="#/past/' + id + "/" + k + '">' + SUBJ[k].name + "</a>"; });
      h += "</div>" + (e.note ? '<div class="exx-banner">ℹ️ ' + esc(e.note) + "</div>" : "") +
        '<div class="exx-nav"><span class="exx-meta">اختر إجابة لكل سؤال لتظهر لك النتيجة والحل. أجبت ' + x + " من " + list.length + " — صحيح " + ok + "</span>" +
        '<button class="exx-btn ghost sm" id="revAll" type="button">إظهار كل الحلول</button></div>';
      list.forEach(function (q, i) { h += qHtml(q, { num: i + 1, total: list.length, meta: q.p ? "الكتاب ص " + q.p : "", state: state[i] }); });
      return h;
    }
    function bind() {
      app.querySelectorAll(".exx-q").forEach(function (el, i) {
        el.querySelectorAll(".exx-opt").forEach(function (b) {
          b.onclick = function () {
            var p = +b.getAttribute("data-i"); state[i] = { pick: p, reveal: true };
            if (list[i].a >= 0) record(list[i].id, p === list[i].a);
            var y = window.scrollY; app.innerHTML = draw(); bind(); window.scrollTo(0, y);
          };
        });
      });
      var r = document.getElementById("revAll");
      if (r) r.onclick = function () { state.forEach(function (st) { st.reveal = true; }); var y = window.scrollY; app.innerHTML = draw(); bind(); window.scrollTo(0, y); };
    }
    mount(draw()); bind();
  }

  /* ---------- التدريب ---------- */
  function practiceSubj(s) {
    if (!SUBJ[s]) return home();
    var b = bankOf(s), groups = {};
    b.forEach(function (q) { (groups[q.tp] = groups[q.tp] || []).push(q); });
    var all = stats(b);
    var h = crumb([[SUBJ[s].name]]) + "<h2>" + SUBJ[s].ic + " " + SUBJ[s].name + " — بنك الأسئلة</h2>" +
      '<div class="exx-nav"><span class="exx-meta">' + b.length + " سؤال — حللت " + all.done + " — صحيح " + pct(all.ok, all.done) + '%</span><span>' +
      '<a class="exx-btn sm" href="#/drill/' + s + '/all">10 أسئلة عشوائية</a> <a class="exx-btn ghost sm" href="#/drill/' + s + '/wrong">أخطائي</a></span></div><div class="exx-grid">';
    Object.keys(TOPICS[s]).forEach(function (t) {
      var g = groups[t]; if (!g) return;
      var x = stats(g);
      h += '<a class="exx-card" href="#/drill/' + s + "/" + t + '"><h3>' + esc(TOPICS[s][t]) + "</h3><p>" + g.length + " سؤال</p>" +
        '<div class="exx-bar"><i style="width:' + pct(x.done, x.total) + '%"></i></div><div class="exx-meta">حللت ' + x.done + " — صحيح " + pct(x.ok, x.done) + "%</div></a>";
    });
    mount(h + "</div>");
  }
  function drill(s, t) {
    if (!SUBJ[s]) return home();
    var b = bankOf(s), pool;
    if (t === "all") pool = b;
    else if (t === "wrong") pool = b.filter(function (q) { return ST.q[q.id] === 0; });
    else pool = b.filter(function (q) { return q.tp === t; });
    var title = t === "all" ? "أسئلة عشوائية" : t === "wrong" ? "أسئلة أخطأت فيها" : TOPICS[s][t] || t;
    if (!pool.length) { mount(crumb([[SUBJ[s].name, "#/practice/" + s], [title]]) + '<p class="exx-empty">لا توجد أسئلة هنا بعد. 👍</p>'); return; }
    // الأسئلة التي لم تُحل أولاً
    var fresh = shuffle(pool.filter(function (q) { return !(q.id in ST.q); })), old = shuffle(pool.filter(function (q) { return q.id in ST.q; }));
    var list = fresh.concat(old).slice(0, 10), cur = 0, state = list.map(function () { return {}; }), score = 0;
    function draw() {
      if (cur >= list.length) {
        mount(crumb([[SUBJ[s].name, "#/practice/" + s], [title]]) + '<div class="exx-card exx-score"><div class="big">' + score + " من " + list.length + "</div><p>انتهت المجموعة.</p>" +
          '<p><a class="exx-btn" href="#/drill/' + s + "/" + t + '?' + Date.now() + '">مجموعة جديدة</a> <a class="exx-btn ghost" href="#/practice/' + s + '">المواضيع</a></p></div>');
        return;
      }
      var q = list[cur], st = state[cur];
      var h = crumb([[SUBJ[s].name, "#/practice/" + s], [title]]) + qHtml(q, { num: cur + 1, total: list.length, meta: TOPICS[s][q.tp] || "", state: st }) +
        '<div class="exx-nav"><span class="exx-meta">صحيح ' + score + "</span>" + (st.reveal ? '<button class="exx-btn" id="nx" type="button">' + (cur + 1 < list.length ? "التالي ←" : "النتيجة") + "</button>" : "") + "</div>";
      mount(h);
      app.querySelectorAll(".exx-opt").forEach(function (btn) {
        btn.onclick = function () {
          var p = +btn.getAttribute("data-i"); state[cur] = { pick: p, reveal: true };
          if (p === q.a) score++; record(q.id, p === q.a); draw();
        };
      });
      var nx = document.getElementById("nx"); if (nx) nx.onclick = function () { cur++; draw(); };
    }
    draw();
  }

  /* ---------- اختبار المحاكاة ---------- */
  var timerId = null;
  function mockMenu() {
    var h = crumb([["اختبار محاكاة"]]) + '<h2>اختبار محاكاة بتوقيت</h2><p class="exx-sub">أسئلة جديدة من البنك في كل مرة، موزعة على المواضيع. لا تظهر الإجابات إلا بعد التسليم. المدة مقترحة للتدريب.</p><div class="exx-grid">';
    ORDER.forEach(function (s) {
      h += '<a class="exx-card" href="#/exam/' + s + '"><span class="ic">' + SUBJ[s].ic + "</span><h3>" + SUBJ[s].name + "</h3><p>" + SUBJ[s].n + " سؤالاً — " + SUBJ[s].min + " دقيقة</p></a>";
    });
    h += '<a class="exx-card" href="#/exam/full"><span class="ic">🎯</span><h3>الامتحان الكامل</h3><p>50 سؤالاً (15 + 20 + 15) — 90 دقيقة</p></a></div>';
    mount(h);
  }
  function pickSpread(s, n) {
    var b = bankOf(s), groups = {}, out = [];
    shuffle(b).forEach(function (q) { (groups[q.tp] = groups[q.tp] || []).push(q); });
    var keys = shuffle(Object.keys(groups));
    while (out.length < n) { var added = false; keys.forEach(function (k) { if (out.length < n && groups[k].length) { out.push(groups[k].pop()); added = true; } }); if (!added) break; }
    return out;
  }
  function exam(kind) {
    var subs = kind === "full" ? ORDER : SUBJ[kind] ? [kind] : null;
    if (!subs) return mockMenu();
    var list = [];
    subs.forEach(function (s) { list = list.concat(pickSpread(s, SUBJ[s].n)); });
    var mins = kind === "full" ? 90 : SUBJ[kind].min, end = Date.now() + mins * 60000, picks = list.map(function () { return null; }), cur = 0, done = false;
    var title = kind === "full" ? "الامتحان الكامل" : SUBJ[kind].name;
    function tick() {
      var el = document.getElementById("tm"); if (!el) { clearInterval(timerId); return; }
      var left = Math.max(0, end - Date.now()), m = Math.floor(left / 60000), sec = Math.floor(left / 1000) % 60;
      el.textContent = (m < 10 ? "0" : "") + m + ":" + (sec < 10 ? "0" : "") + sec; el.className = "t" + (left < 120000 ? " low" : "");
      if (!left) finish();
    }
    function draw() {
      var q = list[cur], answered = picks.filter(function (p) { return p != null; }).length;
      var h = crumb([["اختبار محاكاة", "#/mock"], [title]]) +
        '<div class="exx-timer"><span>⏱️ <span class="t" id="tm"></span></span><span class="exx-meta">أجبت ' + answered + " من " + list.length + '</span><button class="exx-btn sm" id="sub" type="button">تسليم</button></div><div class="exx-dots">';
      list.forEach(function (x, i) { h += '<button type="button" class="exx-dot' + (picks[i] != null ? " done" : "") + (i === cur ? " cur" : "") + '" data-j="' + i + '">' + (i + 1) + "</button>"; });
      h += "</div>" + qHtml(q, { num: cur + 1, total: list.length, meta: SUBJ[q.subj].name, state: { pick: picks[cur] } }) +
        '<div class="exx-nav"><button class="exx-btn ghost" id="pv" type="button"' + (cur ? "" : " disabled") + '>→ السابق</button><button class="exx-btn" id="nx" type="button"' + (cur + 1 < list.length ? "" : " disabled") + ">التالي ←</button></div>";
      mount(h); tick();
      app.querySelectorAll(".exx-opt").forEach(function (b) { b.onclick = function () { picks[cur] = +b.getAttribute("data-i"); if (cur + 1 < list.length) cur++; draw(); }; });
      app.querySelectorAll(".exx-dot").forEach(function (b) { b.onclick = function () { cur = +b.getAttribute("data-j"); draw(); }; });
      document.getElementById("pv").onclick = function () { if (cur) { cur--; draw(); } };
      document.getElementById("nx").onclick = function () { if (cur + 1 < list.length) { cur++; draw(); } };
      document.getElementById("sub").onclick = function () {
        var left = list.length - answered;
        if (!left || confirm("بقي " + left + " سؤالاً بدون إجابة. هل تريد التسليم؟")) finish();
      };
    }
    function finish() {
      if (done) return; done = true; clearInterval(timerId);
      var score = 0, per = {};
      list.forEach(function (q, i) { var ok = picks[i] === q.a; if (ok) score++; per[q.subj] = per[q.subj] || [0, 0]; per[q.subj][1]++; if (ok) per[q.subj][0]++; if (picks[i] != null) record(q.id, ok); });
      ST.mocks.unshift({ k: kind, s: score, n: list.length, d: Date.now() }); ST.mocks = ST.mocks.slice(0, 30); save();
      var h = crumb([["اختبار محاكاة", "#/mock"], [title + " — النتيجة"]]) + '<div class="exx-card exx-score"><div class="big">' + score + " من " + list.length + "</div><p>النسبة " + pct(score, list.length) + "%</p>";
      Object.keys(per).forEach(function (s) { h += '<p class="exx-meta">' + SUBJ[s].name + ": " + per[s][0] + " من " + per[s][1] + "</p>"; });
      h += '<p><a class="exx-btn" href="#/exam/' + kind + "?" + Date.now() + '">اختبار جديد</a> <a class="exx-btn ghost" href="#/mock">القائمة</a></p></div><h3 class="exx-sec-title">مراجعة الإجابات</h3>';
      list.forEach(function (q, i) { h += qHtml(q, { num: i + 1, total: list.length, meta: SUBJ[q.subj].name, state: { pick: picks[i], reveal: true } }); });
      mount(h);
    }
    clearInterval(timerId); timerId = setInterval(tick, 1000);
    draw();
  }

  /* ---------- التقدم ---------- */
  function statsView() {
    var h = crumb([["تقدّمي"]]) + "<h2>تقدّمي</h2>";
    ORDER.forEach(function (s) {
      var b = bankOf(s), x = stats(b);
      h += '<h3 class="exx-sec-title">' + SUBJ[s].ic + " " + SUBJ[s].name + ' <small class="exx-meta">حللت ' + x.done + " من " + x.total + " — صحيح " + pct(x.ok, x.done) + "%</small></h3>" +
        '<table class="exx-table"><tr><th>الموضوع</th><th>حللت</th><th>صحيح</th></tr>';
      Object.keys(TOPICS[s]).forEach(function (t) {
        var g = b.filter(function (q) { return q.tp === t; }); if (!g.length) return;
        var y = stats(g);
        h += '<tr><td><a href="#/drill/' + s + "/" + t + '">' + esc(TOPICS[s][t]) + "</a></td><td>" + y.done + " من " + y.total + "</td><td>" + (y.done ? pct(y.ok, y.done) + "%" : "—") + "</td></tr>";
      });
      h += "</table>";
    });
    h += '<h3 class="exx-sec-title">نتائج اختبارات المحاكاة</h3>';
    if (!ST.mocks.length) h += '<p class="exx-empty">لم تؤدِّ أي اختبار بعد.</p>';
    else {
      h += '<table class="exx-table"><tr><th>الاختبار</th><th>النتيجة</th><th>التاريخ</th></tr>';
      ST.mocks.forEach(function (m) {
        var d = new Date(m.d);
        h += "<tr><td>" + (m.k === "full" ? "الامتحان الكامل" : SUBJ[m.k] ? SUBJ[m.k].name : m.k) + "</td><td>" + m.s + " من " + m.n + " (" + pct(m.s, m.n) + "%)</td><td>" + d.getDate() + "/" + (d.getMonth() + 1) + "/" + d.getFullYear() + "</td></tr>";
      });
      h += "</table>";
    }
    h += '<p style="margin-top:20px"><button class="exx-btn ghost sm" id="rst" type="button">مسح سجل التقدم</button></p>';
    mount(h);
    document.getElementById("rst").onclick = function () { if (confirm("مسح كل سجل التقدم؟")) { ST = { q: {}, mocks: [] }; save(); statsView(); } };
  }

  /* ---------- الموجّه ---------- */
  function route() {
    clearInterval(timerId);
    var p = (location.hash.replace(/^#\/?/, "").split("?")[0] || "").split("/");
    if (p[0] === "past" && p[1]) return pastExam(p[1], p[2] || "chem");
    if (p[0] === "past") return pastList();
    if (p[0] === "practice") return practiceSubj(p[1]);
    if (p[0] === "drill") return drill(p[1], p[2] || "all");
    if (p[0] === "mock") return mockMenu();
    if (p[0] === "exam") return exam(p[1]);
    if (p[0] === "stats") return statsView();
    home();
  }
  window.addEventListener("hashchange", route);
  route();
})();
