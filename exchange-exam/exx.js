/* منصة التدريب على امتحان المفاضلة لمنح التبادل الثقافي */
(function () {
  "use strict";
  var PAST = window.EXX_PAST || [], BANK = window.EXX_BANK || {};
  var app = document.getElementById("app");
  var SUBJ = {
    chem: { name: "الكيمياء", ic: "⚗️", n: 15, min: 36, cls: "s-chem", letters: ["أ", "ب", "ج", "د"] },
    eng: { name: "اللغة الإنجليزية", ic: "🔤", n: 20, min: 48, cls: "s-eng", letters: ["A", "B", "C", "D"], en: true },
    math: { name: "الرياضيات", ic: "📐", n: 15, min: 36, cls: "s-math", letters: ["أ", "ب", "ج", "د"] }
  };
  var ORDER = ["chem", "eng", "math"];
  // المدة الرسمية: ساعتان للامتحان كاملاً (50 سؤالاً) — وللمادة الواحدة نصيبها بنفس النسبة
  var FULL_MIN = 120;
  var TOPICS = {
    chem: { thermo: "الكيمياء الحرارية", electro: "الكيمياء الكهربائية", redox: "الأكسدة والاختزال", nuc: "الكيمياء النووية", tr: "العناصر الانتقالية", org: "الكيمياء العضوية", bio: "الكيمياء الحيوية والصناعية" },
    math: { cx: "الأعداد المركبة", bin: "نظرية ذات الحدين", cnt: "التباديل والتوافيق", prob: "الاحتمالات", con: "القطوع المخروطية", lim: "النهايات والاتصال", der: "الاشتقاق وتطبيقاته", int: "التكامل وتطبيقاته" },
    eng: { tense: "الأزمنة", passive: "المبني للمجهول", comp: "المقارنة والتفضيل", cond: "الجمل الشرطية", rel: "أسماء الموصول", quant: "المحددات الكمية", prep: "حروف الجر", conn: "أدوات الربط", adj: "ترتيب الصفات", modal: "الأفعال الناقصة", word: "أقسام الكلام والكلمة المختلفة", vocab: "المفردات والمعاني", spell: "الإملاء", misc: "قواعد متنوعة" }
  };

  /* ---------- التخزين ---------- */
  var KEY = "exx:v1";
  function load() { try { var v = JSON.parse(localStorage.getItem(KEY)); if (v && v.q) return v; } catch (e) {} return { q: {}, mocks: [] }; }
  var ST = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) {} cloud(); }
  function cloud() { if (window.MEPAccount) MEPAccount.changed("exchange"); }
  function record(id, ok) { ST.q[id] = ok ? 1 : 0; save(); }
  // حفظ مكان الطالب: آخر صفحة، موضع التمرير، التدريب والاختبار غير المكتملين، وإجابات النماذج
  var RKEY = "exx:resume";
  var RS = (function () { try { var v = JSON.parse(localStorage.getItem(RKEY)); if (v && typeof v === "object") return v; } catch (e) {} return {}; })();
  RS.past = RS.past || {};
  // لكل مادة تدريبها الخاص: الانتقال لمادة أخرى لا يمسح مكان الطالب في المادة الأولى
  function normRS() { RS.past = RS.past || {}; RS.drills = RS.drills || {}; RS.drillsEnd = RS.drillsEnd || {}; RS.topic = RS.topic || {}; if (RS.drill && RS.drill.s && !RS.drills[RS.drill.s]) RS.drills[RS.drill.s] = RS.drill; delete RS.drill; }
  normRS();
  function rsave() { RS.ts = Date.now(); try { localStorage.setItem(RKEY, JSON.stringify(RS)); } catch (e) {} cloud(); }
  var scrollT = null;
  window.addEventListener("scroll", function () { if (scrollT) return; scrollT = setTimeout(function () { scrollT = null; RS.last = { h: location.hash, y: Math.round(window.scrollY), ts: Date.now() }; rsave(); }, 400); }, { passive: true });

  /* ---------- أدوات ---------- */
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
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
  function resumeCard() {
    var items = [];
    if (RS.exam && RS.exam.ids && (RS.exam.kind === "full" || SUBJ[RS.exam.kind])) {
      var e = RS.exam, done = e.picks.filter(function (x) { return x != null; }).length;
      items.push(['#/exam/' + e.kind, "⏱️ اختبار " + (e.kind === "full" ? "الامتحان الكامل" : SUBJ[e.kind].name) + " غير مكتمل", "أجبت " + done + " من " + e.ids.length + " — بقي " + Math.ceil(e.left / 60000) + " دقيقة (الوقت متوقف حتى تعود)"]);
    }
    ORDER.forEach(function (s) {
      var d = RS.drills[s], tp = RS.topic[s];
      if (d && d.ids) items.push([d.h, "✍️ " + SUBJ[s].name + " — " + (TOPICS[s][d.t] || (d.t === "wrong" ? "أخطائي" : "أسئلة عشوائية")), "وقفت عند السؤال " + (d.cur + 1) + " من " + d.ids.length, d.ts || 0]);
      else if (tp && tp.t && TOPICS[s][tp.t]) items.push(["#/drill/" + s + "/" + tp.t, "📘 " + SUBJ[s].name + " — " + TOPICS[s][tp.t], "آخر موضوع تدربت عليه — أسئلة جديدة منه", tp.ts || 0]);
    });
    if (RS.last && RS.last.h && !/^#?\/?$/.test(RS.last.h) && !/^#\/(exam|drill)\//.test(RS.last.h)) {
      items.push([RS.last.h, "📍 آخر صفحة كنت فيها", pageName(RS.last.h)]);
    }
    if (!items.length) return "";
    var head = items[0] && /^#\/exam\//.test(items[0][0]) ? [items.shift()] : [];
    items = head.concat(items.sort(function (a, b) { return (b[3] || 0) - (a[3] || 0); }));
    return '<section class="exx-resume"><h2>↩ تابع من حيث توقفت</h2>' + items.map(function (x) {
      return '<a class="exx-resume-item" href="' + esc(x[0]) + '"><b>' + esc(x[1]) + "</b><span>" + esc(x[2]) + '</span><i>متابعة ←</i></a>';
    }).join("") + "</section>";
  }
  function pageName(h) {
    var p = h.replace(/^#\/?/, "").split("?")[0].split("/");
    if (p[0] === "past" && p[1]) { var e = PAST.filter(function (x) { return x.id === p[1]; })[0]; return (e ? e.title : "نموذج") + (SUBJ[p[2]] ? " — " + SUBJ[p[2]].name : ""); }
    if (p[0] === "past") return "النماذج الرسمية";
    if (p[0] === "practice" && SUBJ[p[1]]) return "بنك أسئلة " + SUBJ[p[1]].name;
    if (p[0] === "mock") return "اختبارات المحاكاة";
    if (p[0] === "stats") return "تقدّمي";
    return "الصفحة";
  }
  function home() {
    var h = '<section class="exx-hero"><h1>تدرّب لامتحان المفاضلة</h1>' +
      "<p>منح التبادل الثقافي — أسئلة وتمارين فقط في الكيمياء والإنجليزية والرياضيات، بنفس شكل الامتحان.</p>" +
      '<div class="exx-chips"><span class="exx-chip">⏱️ المدة الرسمية: ساعتان</span><span class="exx-chip">50 سؤالاً: 15 + 20 + 15</span><span class="exx-chip">4 خيارات لكل سؤال</span></div></section>';
    h += resumeCard();
    h += '<h2 class="exx-big-title">ابدأ التدريب — اختر المادة</h2><div class="exx-subjects">';
    ORDER.forEach(function (s) {
      var b = bankOf(s), x = stats(b), S = SUBJ[s], tops = Object.keys(TOPICS[s]);
      h += '<a class="exx-subject ' + S.cls + '" href="#/practice/' + s + '"><span class="ic">' + S.ic + '</span><span class="nm">' + S.name + "</span>" +
        '<span class="cnt">' + b.length + " سؤالاً · " + tops.length + " مواضيع</span>" +
        '<span class="tops">' + tops.slice(0, 4).map(function (t) { return "<em>" + esc(TOPICS[s][t]) + "</em>"; }).join("") + (tops.length > 4 ? "<em>+" + (tops.length - 4) + "</em>" : "") + "</span>" +
        '<span class="prog"><i style="width:' + pct(x.done, x.total) + '%"></i></span><span class="meta">حللت ' + x.done + (x.done ? " — صحيح " + pct(x.ok, x.done) + "%" : "") + '</span><span class="go">ابدأ التدريب ←</span></a>';
    });
    h += "</div>";
    h += '<h2 class="exx-sec-title">بعد التدريب</h2><div class="exx-grid">' +
      '<a class="exx-card" href="#/past"><span class="ic">📜</span><h3>النماذج الرسمية السابقة</h3><p>' + PAST.length + " امتحانات فعلية بنص أسئلتها، والحل من الكتاب المدرسي مع رقم الصفحة.</p></a>" +
      '<a class="exx-card" href="#/mock"><span class="ic">⏱️</span><h3>اختبار محاكاة بالوقت الرسمي</h3><p>امتحان كامل 50 سؤالاً في ساعتين، أو مادة واحدة بوقتها.</p></a>' +
      '<a class="exx-card" href="#/stats"><span class="ic">📊</span><h3>تقدّمي</h3><p>نسبة إجاباتك الصحيحة في كل مادة وموضوع، ونتائج اختباراتك.</p></a></div>';
    mount(h);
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
    var pk = id + "/" + s;
    var state = (RS.past[pk] && RS.past[pk].length === list.length) ? RS.past[pk] : list.map(function () { return {}; });
    function keep() { RS.past[pk] = state; rsave(); }
    function draw() {
      var x = 0, ok = 0;
      state.forEach(function (st, i) { if (st.reveal && st.pick != null) { x++; if (st.pick === list[i].a) ok++; } });
      var h = crumb([["النماذج الرسمية", "#/past"], [e.title + " — " + SUBJ[s].name]]) +
        "<h2>" + esc(e.title) + " — " + SUBJ[s].name + "</h2>" + '<div class="exx-tabs">';
      ORDER.forEach(function (k) { h += '<a class="exx-tab' + (k === s ? " on" : "") + '" href="#/past/' + id + "/" + k + '">' + SUBJ[k].name + "</a>"; });
      h += "</div>" + (e.note ? '<div class="exx-banner">ℹ️ ' + esc(e.note) + "</div>" : "") +
        '<div class="exx-nav"><span class="exx-meta">اختر إجابة لكل سؤال لتظهر لك النتيجة والحل. أجبت ' + x + " من " + list.length + " — صحيح " + ok + "</span>" +
        '<span><button class="exx-btn ghost sm" id="revAll" type="button">إظهار كل الحلول</button> <button class="exx-btn ghost sm" id="rstP" type="button">إعادة النموذج</button></span></div>';
      list.forEach(function (q, i) { h += qHtml(q, { num: i + 1, total: list.length, meta: q.p ? "الكتاب ص " + q.p : "", state: state[i] }); });
      return h;
    }
    function bind() {
      app.querySelectorAll(".exx-q").forEach(function (el, i) {
        el.querySelectorAll(".exx-opt").forEach(function (b) {
          b.onclick = function () {
            var p = +b.getAttribute("data-i"); state[i] = { pick: p, reveal: true }; keep();
            if (list[i].a >= 0) record(list[i].id, p === list[i].a);
            var y = window.scrollY; app.innerHTML = draw(); bind(); window.scrollTo(0, y);
            if (p === list[i].a && window.MEPCelebrate) MEPCelebrate(app.querySelectorAll(".exx-q")[i].querySelectorAll(".exx-opt")[p]);
          };
        });
      });
      var r = document.getElementById("revAll");
      var rp = document.getElementById("rstP");
      if (rp) rp.onclick = function () { state = list.map(function () { return {}; }); delete RS.past[pk]; rsave(); app.innerHTML = draw(); bind(); };
      if (r) r.onclick = function () { state.forEach(function (st) { st.reveal = true; }); keep(); var y = window.scrollY; app.innerHTML = draw(); bind(); window.scrollTo(0, y); };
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
    var byId = {}; b.forEach(function (q) { byId[q.id] = q; });
    var sv = RS.drills[s];
    if (sv && sv.h === location.hash && sv.ids) {
      var rl = sv.ids.map(function (x) { return byId[x]; }).filter(Boolean);
      if (rl.length === sv.ids.length) { list = rl; cur = sv.cur || 0; score = sv.score || 0; state = sv.state || list.map(function () { return {}; }); }
    }
    if (TOPICS[s][t]) RS.topic[s] = { t: t, ts: Date.now() };
    function keep() {
      if (cur < list.length) RS.drills[s] = { h: location.hash, s: s, t: t, ids: list.map(function (q) { return q.id; }), cur: cur, score: score, state: state, ts: Date.now() }; else { delete RS.drills[s]; RS.drillsEnd[s] = Date.now(); }
      rsave();
    }
    function draw() {
      keep();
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
          if (p === q.a) score++; record(q.id, p === q.a); draw(); window.scrollTo(0, 0);
          if (p === q.a && window.MEPCelebrate) MEPCelebrate(app.querySelectorAll(".exx-opt")[p]);
        };
      });
      var nx = document.getElementById("nx"); if (nx) nx.onclick = function () { cur++; draw(); };
    }
    draw();
  }

  /* ---------- اختبار المحاكاة ---------- */
  var timerId = null, keepExam = null;
  function onHide() { if (keepExam) keepExam(); }
  window.addEventListener("pagehide", onHide);
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") onHide(); });
  function mockMenu() {
    var h = crumb([["اختبار محاكاة"]]) + '<h2>اختبار محاكاة بالوقت الرسمي</h2><p class="exx-sub">مدة امتحان المفاضلة الرسمية ساعتان لكامل الامتحان (50 سؤالاً). اختبار المادة الواحدة يأخذ نصيبها من الوقت بنفس النسبة. أسئلة جديدة في كل مرة، ولا تظهر الإجابات إلا بعد التسليم. إذا خرجت من المنصة يتوقف الوقت ويُحفظ مكانك.</p>';
    if (RS.exam && RS.exam.ids && (RS.exam.kind === "full" || SUBJ[RS.exam.kind])) {
      var e = RS.exam;
      h += '<div class="exx-banner"><b>↩ لديك اختبار غير مكتمل: ' + (e.kind === "full" ? "الامتحان الكامل" : SUBJ[e.kind].name) + "</b> — أجبت " + e.picks.filter(function (x) { return x != null; }).length + " من " + e.ids.length + "، وبقي " + Math.ceil(e.left / 60000) + ' دقيقة.<div style="margin-top:8px"><a class="exx-btn sm" href="#/exam/' + e.kind + '">أكمل من حيث توقفت</a> <a class="exx-btn ghost sm" href="#/exam/' + e.kind + "?new=" + Date.now() + '">ابدأ اختباراً جديداً</a></div></div>';
    }
    h += '<div class="exx-grid">';
    ORDER.forEach(function (s) {
      h += '<a class="exx-card" href="#/exam/' + s + '"><span class="ic">' + SUBJ[s].ic + "</span><h3>" + SUBJ[s].name + "</h3><p>" + SUBJ[s].n + " سؤالاً — " + SUBJ[s].min + " دقيقة</p></a>";
    });
    h += '<a class="exx-card" href="#/exam/full"><span class="ic">🎯</span><h3>الامتحان الكامل</h3><p>50 سؤالاً (15 + 20 + 15) — ساعتان (المدة الرسمية)</p></a></div>';
    mount(h);
  }
  function pickSpread(s, n) {
    var b = bankOf(s), groups = {}, out = [];
    shuffle(b).forEach(function (q) { (groups[q.tp] = groups[q.tp] || []).push(q); });
    var keys = shuffle(Object.keys(groups));
    while (out.length < n) { var added = false; keys.forEach(function (k) { if (out.length < n && groups[k].length) { out.push(groups[k].pop()); added = true; } }); if (!added) break; }
    return out;
  }
  function exam(kind, fresh) {
    var subs = kind === "full" ? ORDER : SUBJ[kind] ? [kind] : null;
    if (!subs) return mockMenu();
    var list = [];
    var mins = kind === "full" ? FULL_MIN : SUBJ[kind].min, end, picks, cur = 0, done = false;
    if (fresh) { delete RS.exam; RS.examEnd = Date.now(); rsave(); try { history.replaceState(null, "", location.pathname + location.search + "#/exam/" + kind); } catch (e) {} }
    var sv = RS.exam;
    if (sv && sv.kind === kind && sv.ids) {
      var all = {}; subs.forEach(function (s) { bankOf(s).forEach(function (q) { all[q.id] = q; }); });
      list = sv.ids.map(function (x) { return all[x]; }).filter(Boolean);
      if (list.length !== sv.ids.length) list = [];
      else { picks = sv.picks; cur = sv.cur || 0; end = Date.now() + sv.left; }
    }
    if (!list.length) {
      subs.forEach(function (s) { list = list.concat(pickSpread(s, SUBJ[s].n)); });
      picks = list.map(function () { return null; }); end = Date.now() + mins * 60000;
    }
    // الوقت يتجمّد عند الخروج من المنصة ويكمل من نفس النقطة عند العودة
    function keep() { if (done) return; RS.exam = { kind: kind, ids: list.map(function (q) { return q.id; }), picks: picks, cur: cur, left: Math.max(0, end - Date.now()), ts: Date.now() }; rsave(); }
    keepExam = keep;
    var title = kind === "full" ? "الامتحان الكامل" : SUBJ[kind].name;
    function tick() {
      var el = document.getElementById("tm"); if (!el) { clearInterval(timerId); return; }
      var left = Math.max(0, end - Date.now()), m = Math.floor(left / 60000), sec = Math.floor(left / 1000) % 60;
      el.textContent = (m < 10 ? "0" : "") + m + ":" + (sec < 10 ? "0" : "") + sec; el.className = "t" + (left < 120000 ? " low" : "");
      if (sec % 5 === 0) keep();
      if (!left) finish();
    }
    function draw() {
      var q = list[cur], answered = picks.filter(function (p) { return p != null; }).length;
      var h = crumb([["اختبار محاكاة", "#/mock"], [title]]) +
        '<div class="exx-timer"><span>⏱️ <span class="t" id="tm"></span></span><span class="exx-meta">أجبت ' + answered + " من " + list.length + '</span><button class="exx-btn sm" id="sub" type="button">تسليم</button></div><div class="exx-dots">';
      list.forEach(function (x, i) { h += '<button type="button" class="exx-dot' + (picks[i] != null ? " done" : "") + (i === cur ? " cur" : "") + '" data-j="' + i + '">' + (i + 1) + "</button>"; });
      h += "</div>" + qHtml(q, { num: cur + 1, total: list.length, meta: SUBJ[q.subj].name, state: { pick: picks[cur] } }) +
        '<div class="exx-nav"><button class="exx-btn ghost" id="pv" type="button"' + (cur ? "" : " disabled") + '>→ السابق</button><button class="exx-btn" id="nx" type="button"' + (cur + 1 < list.length ? "" : " disabled") + ">التالي ←</button></div>";
      mount(h); tick(); keep();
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
      if (done) return; done = true; clearInterval(timerId); delete RS.exam; RS.examEnd = Date.now(); rsave(); keepExam = null;
      var score = 0, per = {};
      list.forEach(function (q, i) { var ok = picks[i] === q.a; if (ok) score++; per[q.subj] = per[q.subj] || [0, 0]; per[q.subj][1]++; if (ok) per[q.subj][0]++; if (picks[i] != null) record(q.id, ok); });
      ST.mocks.unshift({ k: kind, s: score, n: list.length, d: Date.now() }); ST.mocks = ST.mocks.slice(0, 30); save();
      var h = crumb([["اختبار محاكاة", "#/mock"], [title + " — النتيجة"]]) + '<div class="exx-card exx-score"><div class="big">' + score + " من " + list.length + "</div><p>النسبة " + pct(score, list.length) + "%</p>";
      Object.keys(per).forEach(function (s) { h += '<p class="exx-meta">' + SUBJ[s].name + ": " + per[s][0] + " من " + per[s][1] + "</p>"; });
      h += '<p><a class="exx-btn" href="#/exam/' + kind + "?new=" + Date.now() + '">اختبار جديد</a> <a class="exx-btn ghost" href="#/mock">القائمة</a></p></div><h3 class="exx-sec-title">مراجعة الإجابات</h3>';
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
    if (keepExam) { keepExam(); keepExam = null; }
    clearInterval(timerId);
    var qs = location.hash.split("?")[1] || "";
    var p = (location.hash.replace(/^#\/?/, "").split("?")[0] || "").split("/");
    if (p[0] === "past" && p[1]) return pastExam(p[1], p[2] || "chem");
    if (p[0] === "past") return pastList();
    if (p[0] === "practice") return practiceSubj(p[1]);
    if (p[0] === "drill") return drill(p[1], p[2] || "all");
    if (p[0] === "mock") return mockMenu();
    if (p[0] === "exam") return exam(p[1], /(^|&)new=/.test(qs));
    if (p[0] === "stats") return statsView();
    home();
  }
  function routeAndRemember() {
    route();
    RS.last = { h: location.hash, y: 0, ts: Date.now() }; rsave();
  }
  window.addEventListener("hashchange", routeAndRemember);

  /* ---------- الحساب: حفظ التقدم على كل الأجهزة ---------- */
  function mergeCloud(l, r) {
    l = l || {}; r = r || {};
    var ls = l.st || { q: {}, mocks: [] }, rs = r.st || { q: {}, mocks: [] };
    var q = {}; Object.keys(rs.q || {}).forEach(function (k) { q[k] = rs.q[k]; }); Object.keys(ls.q || {}).forEach(function (k) { q[k] = ls.q[k]; });
    var seen = {}, mocks = (ls.mocks || []).concat(rs.mocks || []).filter(function (m) { var k = m.k + "|" + m.d; if (seen[k]) return false; seen[k] = 1; return true; });
    mocks.sort(function (a, b) { return b.d - a.d; });
    var lr = l.rs || {}, rr = r.rs || {}, res = { ts: Math.max(lr.ts || 0, rr.ts || 0) };
    var pick = function (k) { var a = lr[k], b = rr[k]; return !a ? b : !b ? a : (a.ts || 0) >= (b.ts || 0) ? a : b; };
    res.last = pick("last");
    res.drills = {}; res.drillsEnd = {}; res.topic = {};
    ORDER.forEach(function (s) {
      var a = (lr.drills || {})[s] || (lr.drill && lr.drill.s === s ? lr.drill : null), b = (rr.drills || {})[s] || (rr.drill && rr.drill.s === s ? rr.drill : null);
      var v = !a ? b : !b ? a : (a.ts || 0) >= (b.ts || 0) ? a : b, end = Math.max((lr.drillsEnd || {})[s] || 0, (rr.drillsEnd || {})[s] || 0);
      if (end) res.drillsEnd[s] = end; if (v && (v.ts || 0) > end) res.drills[s] = v;
      var ta = (lr.topic || {})[s], tb = (rr.topic || {})[s], tv = !ta ? tb : !tb ? ta : (ta.ts || 0) >= (tb.ts || 0) ? ta : tb; if (tv) res.topic[s] = tv;
    });
    ["exam"].forEach(function (k) {
      var end = Math.max(lr[k + "End"] || 0, rr[k + "End"] || 0), v = pick(k);
      if (end) res[k + "End"] = end;
      if (v && (v.ts || 0) > end) res[k] = v;
    });
    res.past = {}; [rr.past || {}, lr.past || {}].forEach(function (o) { Object.keys(o).forEach(function (k) { res.past[k] = o[k]; }); });
    return { st: { q: q, mocks: mocks.slice(0, 30) }, rs: res };
  }
  if (window.MEPAccount) {
    var accBtn = document.getElementById("accBtn"); if (accBtn) MEPAccount.button(accBtn);
    MEPAccount.register("exchange", {
      get: function () { return { st: ST, rs: RS }; },
      set: function (o) {
        ST = o.st && o.st.q ? o.st : { q: {}, mocks: [] }; RS = o.rs || {}; normRS();
        try { localStorage.setItem(KEY, JSON.stringify(ST)); localStorage.setItem(RKEY, JSON.stringify(RS)); } catch (e) {}
        if (!keepExam) route();
      },
      merge: mergeCloud,
      onSignOut: function () {
        // عند الخروج من الحساب يُمسح التقدم من هذا الجهاز ويبقى محفوظاً في الحساب
        if (keepExam) keepExam = null;
        ST = { q: {}, mocks: [] }; RS = { past: {} }; normRS();
        try { localStorage.removeItem(KEY); localStorage.removeItem(RKEY); } catch (e) {}
        location.hash = "#/"; route();
      }
    });
  }
  // عند فتح المنصة من جديد: نرجع الطالب لآخر صفحة وموضع كان فيه
  var startY = 0;
  if ((!location.hash || location.hash === "#" || location.hash === "#/") && RS.last && RS.last.h && !/^#?\/?$/.test(RS.last.h)) {
    try { history.replaceState(null, "", location.pathname + location.search + RS.last.h); startY = RS.last.y || 0; } catch (e) {}
  }
  routeAndRemember();
  if (startY) { [60, 400].forEach(function (ms) { setTimeout(function () { if (window.scrollY < startY - 40) window.scrollTo(0, startY); }, ms); }); RS.last.y = startY; rsave(); }
})();
