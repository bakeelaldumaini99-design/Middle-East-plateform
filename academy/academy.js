/* أكاديمية الشرق الأوسط — محرك موحّد للدورات (المحتوى في قاعدة البيانات، ونسخة احتياطية في content/*.json).
   المسارات: #/  ·  #/global  ·  #/c/<slug>  ·  #/x/<slug>  ·  #/l/<slug>/<lid>  ·  #/final/<slug>  ·  #/project/<slug>  ·  #/cert/<slug> */
(function () {
  "use strict";
  var M = window.MEP, D = M.D, LS = M.LS, esc = M.esc;
  var CFG = window.MEEP_CONFIG || {}, CFG2 = window.MEEF_CONFIG || {};
  var URL_ = CFG.supabaseUrl || CFG2.supabaseUrl, KEY = CFG.supabaseAnonKey || CFG2.supabaseAnonKey;
  var EN = M.lang === "en";
  function tx(a, e) { return EN ? e : a; }
  function L(o) { if (!o) return ""; if (typeof o === "string") return o; return (EN ? o.en || o.ar : o.ar || o.en) || ""; }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function ic(n) { return window.MEPICON ? MEPICON.svg(n) : ""; }
  function app() { return $("#meaApp"); }
  function toast(t, bad) { var el = document.createElement("div"); el.className = "stu-toast" + (bad ? " bad" : ""); el.setAttribute("role", "status"); el.textContent = t; document.body.appendChild(el); setTimeout(function () { el.remove(); }, 3500); }
  var ERR = {
    not_signed_in: ["سجّل الدخول أولًا لحفظ تقدّمك.", "Sign in first to save your progress."],
    lessons_incomplete: ["أكمل تمارين كل الدروس بنجاح (70% فأكثر) أولًا.", "Pass every lesson quiz (70%+) first."],
    too_many_attempts: ["استنفدت 3 محاولات خلال 24 ساعة. حاول لاحقًا.", "3 attempts used in 24 hours. Try later."],
    attempt_expired: ["انتهت مهلة المحاولة (ساعتان).", "The attempt expired (2 hours)."],
    already_submitted: ["سُلّمت هذه المحاولة من قبل.", "This attempt was already submitted."],
    project_too_short: ["المشروع أقصر من الحد الأدنى المطلوب.", "The project is shorter than required."],
    final_not_passed: ["تحتاج 80% على الأقل في الاختبار النهائي.", "You need at least 80% in the final exam."],
    project_missing: ["سلّم المشروع التطبيقي أولًا.", "Submit the applied project first."],
    name_required: ["اكتب اسمك الكامل كما تريده على الشهادة (3 إلى 80 حرفًا).", "Enter your full name for the certificate (3–80 characters)."],
    no_questions: ["لا توجد أسئلة لهذا الدرس بعد.", "No questions for this lesson yet."]
  };
  function errText(e) { var m = String(e && (e.message || e) || ""); for (var k in ERR) if (m.indexOf(k) >= 0) return tx(ERR[k][0], ERR[k][1]); return m || tx("حدث خطأ غير متوقع.", "Unexpected error."); }

  /* ---------- البيانات ---------- */
  function rest(path, timeout) {
    if (!URL_ || !window.fetch) return Promise.reject(new Error("offline"));
    var ctl = "AbortController" in window ? new AbortController() : null, to = ctl && setTimeout(function () { ctl.abort(); }, timeout || 4500);
    return fetch(URL_ + "/rest/v1/" + path, { headers: { apikey: KEY }, signal: ctl ? ctl.signal : undefined }).then(function (r) { clearTimeout(to); if (!r.ok) throw new Error(r.status); return r.json(); });
  }
  var sb = null, user = null, sbReady = null;
  function supa() {
    if (sbReady) return sbReady;
    sbReady = new Promise(function (res, rej) {
      if (window.supabase) return res();
      var s = document.createElement("script"); s.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"; s.onload = res; s.onerror = rej; document.head.appendChild(s);
      setTimeout(function () { if (!window.supabase) rej(new Error("timeout")); }, 8000);
    }).then(function () {
      sb = window.supabase.createClient(URL_, KEY);
      sb.auth.onAuthStateChange(function (ev, s) { var n = s && s.user || null; if ((n && n.id) !== (user && user.id)) { user = n; cache.prog = {}; route(); } });
      return sb.auth.getUser().then(function (r) { user = r.data && r.data.user || null; return sb; });
    });
    return sbReady;
  }
  var cache = { list: null, course: {}, prog: {}, ext: null };
  function courses() {
    if (cache.list) return Promise.resolve(cache.list);
    return rest("academy_courses?select=id,slug,title,meta,position&published=eq.true&order=position").then(function (rows) {
      if (!rows.length) throw new Error("empty"); return rows;
    }).catch(function () { return fetch("content/index.json").then(function (r) { return r.json(); }); }).then(function (rows) { cache.list = rows; return rows; });
  }
  function course(slug) {
    if (cache.course[slug]) return Promise.resolve(cache.course[slug]);
    var db = rest("academy_courses?select=id,slug,title,meta&slug=eq." + encodeURIComponent(slug)).then(function (r) {
      if (!r[0]) throw new Error("nf"); var c = r[0];
      return rest("academy_lessons?select=lid,unit,unit_title,position,title,minutes,body,summary,key_points&course_id=eq." + c.id + "&order=position").then(function (ls) { if (!ls.length) throw new Error("empty"); c.lessons = ls; c.src = "db"; return c; });
    });
    return db.catch(function () { return fetch("content/" + encodeURIComponent(slug) + ".json").then(function (r) { if (!r.ok) throw new Error("nf"); return r.json(); }).then(function (c) { c.src = "file"; return c; }); })
      .then(function (c) { cache.course[slug] = c; return c; });
  }
  /* التقدّم: من القاعدة للطالب المسجّل، ومحليًا للزائر */
  function progress(c) {
    if (cache.prog[c.slug]) return Promise.resolve(cache.prog[c.slug]);
    var local = LS.get("mea-prog:" + c.slug, {});
    var base = { lessons: local, final: null, project: null, cert: null, local: true };
    if (!user || !c.id) return Promise.resolve(base);
    return Promise.all([
      sb.from("academy_progress").select("lesson_lid,best_score,passed").eq("course_id", c.id),
      sb.from("academy_final_attempts").select("score,submitted_at").eq("course_id", c.id).not("submitted_at", "is", null).order("score", { ascending: false }).limit(1),
      sb.from("academy_projects").select("status,admin_note,submitted_at,content").eq("course_id", c.id).maybeSingle(),
      sb.from("academy_certificates").select("*").eq("course_id", c.id).eq("revoked", false).maybeSingle(),
      sb.from("academy_enrollments").select("last_lesson").eq("course_id", c.id).maybeSingle()
    ]).then(function (r) {
      var ls = {}; (r[0].data || []).forEach(function (x) { ls[x.lesson_lid] = { score: x.best_score, passed: x.passed }; });
      var p = { lessons: ls, final: r[1].data && r[1].data[0] || null, project: r[2].data, cert: r[3].data, last: r[4].data && r[4].data.last_lesson, local: false };
      cache.prog[c.slug] = p; return p;
    }).catch(function () { return base; });
  }
  function pct(c, p) { var n = c.lessons.length, d = c.lessons.filter(function (l) { return p.lessons[l.lid] && p.lessons[l.lid].passed; }).length; return { done: d, total: n, pct: n ? Math.round(d / n * 100) : 0 }; }
  function lastLesson(c, p) { return (p && p.last) || LS.get("mea-last:" + c.slug, null); }
  function favKey() { return M.userKey("mep-ex-favs"); }
  function isFav(k) { return !!LS.get(favKey(), {})[k]; }
  function toggleFav(k) { var f = LS.get(favKey(), {}); if (f[k]) delete f[k]; else f[k] = 1; LS.set(favKey(), f); return !!f[k]; }

  /* ---------- عرض النص الكتابي (Markdown مبسّط) ---------- */
  function inline(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>"); }
  function md(src) {
    var out = [], list = null;
    function close() { if (list) { out.push("</" + list + ">"); list = null; } }
    String(src || "").split(/\n/).forEach(function (raw) {
      var line = raw.trim(), m;
      if (!line) { close(); return; }
      if ((m = line.match(/^(#{2,3}) (.+)/))) { close(); out.push("<h" + (m[1].length + 1) + ">" + inline(m[2]) + "</h" + (m[1].length + 1) + ">"); }
      else if ((m = line.match(/^- (.+)/))) { if (list !== "ul") { close(); out.push("<ul>"); list = "ul"; } out.push("<li>" + inline(m[1]) + "</li>"); }
      else if ((m = line.match(/^\d+\. (.+)/))) { if (list !== "ol") { close(); out.push("<ol>"); list = "ol"; } out.push("<li>" + inline(m[1]) + "</li>"); }
      else if ((m = line.match(/^> (.+)/))) { close(); out.push('<aside class="mea-tip">' + ic("info") + "<p>" + inline(m[1]) + "</p></aside>"); }
      else { close(); out.push("<p>" + inline(line) + "</p>"); }
    });
    close(); return out.join("");
  }

  /* ---------- القالب الموحّد لصفحة الدورة ---------- */
  function cover(o, big) {
    return '<div class="mea-cover' + (big ? " big" : "") + '" style="background:linear-gradient(135deg,' + esc((o.colors || [])[0] || "#8B0E1D") + "," + esc((o.colors || [])[1] || "#3b0610") + ')">' +
      (o.image ? '<img src="' + esc(o.image) + '" alt="" loading="lazy">' : '<span class="emo" aria-hidden="true">' + esc(o.icon || "📘") + "</span>") +
      (o.logo ? '<img class="logo" src="' + esc(o.logo) + '" alt="' + esc(o.provider || "") + '" loading="lazy">' : '<span class="prov">' + esc(o.provider || "") + "</span>") + "</div>";
  }
  function facts(o) {
    var rows = [["calc", tx("تكلفة الدراسة", "Tuition"), o.cost], ["award", tx("تكلفة الشهادة", "Certificate fee"), o.certCost], ["languages", tx("لغة الدراسة", "Language"), o.language],
      ["file", tx("نوع الشهادة", "Certificate"), o.certType], ["timer", tx("المدة", "Duration"), o.duration], ["target", tx("المستوى", "Level"), o.level], ["compass", tx("المجال", "Field"), o.field]];
    return '<dl class="mea-facts">' + rows.filter(function (r) { return r[2]; }).map(function (r) { return "<div>" + ic(r[0]) + "<dt>" + esc(r[1]) + "</dt><dd>" + esc(r[2]) + "</dd></div>"; }).join("") + "</dl>";
  }
  function template(o) {
    var fav = isFav(o.favKey);
    return '<article class="mea-course">' + cover(o, true) +
      '<div class="mea-head"><h1>' + esc(o.title) + "</h1>" + (o.en ? '<p class="en" dir="' + (EN ? "rtl" : "ltr") + '">' + esc(o.en) + "</p>" : "") + (o.subtitle ? '<p class="sub">' + esc(o.subtitle) + "</p>" : "") +
      '<div class="mea-actions">' + (o.start ? '<a class="mep-btn" href="' + esc(o.start.href) + '"' + (o.start.ext ? ' target="_blank" rel="noopener"' : "") + ">" + ic("play") + esc(o.start.label) + "</a>" : "") +
      '<button type="button" class="mep-btn ghost' + (fav ? " on" : "") + '" data-fav="' + esc(o.favKey) + '" aria-pressed="' + fav + '">' + ic("heart") + "<span>" + (fav ? tx("محفوظة", "Saved") : tx("أضف للمفضلة", "Save")) + "</span></button>" +
      '<button type="button" class="mep-btn ghost" data-share="' + esc(o.shareUrl) + '" data-title="' + esc(o.title) + '">' + ic("send") + tx("مشاركة", "Share") + "</button></div>" +
      (o.progress != null ? '<div class="mea-prog"><div class="mep-progress"><i style="width:' + o.progress + '%"></i></div><small>' + tx("نسبة الإنجاز ", "Progress ") + o.progress + "%</small></div>" : "") + "</div>" +
      facts(o) +
      (o.description ? '<section class="mep-section"><h3>' + ic("info") + tx("عن الدورة", "About the course") + "</h3><p>" + esc(o.description) + "</p></section>" : "") +
      (o.objectives && o.objectives.length ? '<section class="mep-section"><h3>' + ic("target") + tx("ماذا ستتعلم", "What you will learn") + '</h3><ul class="mea-checks">' + o.objectives.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></section>" : "") +
      (o.topicsHtml || (o.topics && o.topics.length ? '<section class="mep-section"><h3>' + ic("book") + tx("محاور الدورة", "Course topics") + '</h3><ol class="mea-topics">' + o.topics.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ol></section>" : "")) +
      (o.extra || "") +
      (o.majors && o.majors.length ? '<section class="mep-section"><h3>' + ic("grad") + tx("التخصصات المرتبطة", "Related majors") + '</h3><div class="mea-tags">' + o.majors.map(function (x) { return '<a class="mea-tag" href="../majors/">' + esc(x) + "</a>"; }).join("") + "</div></section>" : "") +
      (o.official ? '<section class="mep-section"><h3>' + ic("globe") + tx("المصدر الرسمي", "Official source") + '</h3><div class="mea-src"><a href="' + esc(o.official) + '" target="_blank" rel="noopener" dir="ltr">' + esc(o.official) + '</a><button type="button" class="mep-btn sm ghost" data-copy="' + esc(o.official) + '">' + tx("نسخ الرابط", "Copy link") + "</button></div>" + (o.asof ? '<p class="mep-src">' + tx("آخر تحقق: ", "Last checked: ") + esc(o.asof) + "</p>" : "") + (o.caution ? '<p class="mep-src">' + esc(o.caution) + "</p>" : "") + "</section>" : "") +
      (o.note ? '<p class="mep-src mea-note">' + esc(o.note) + "</p>" : "") + "</article>";
  }

  /* ---------- الفهرس ---------- */
  function card(o) {
    var on = isFav(o.favKey);
    return '<article class="mea-card"><a href="' + esc(o.href) + '"' + (o.ext ? ' target="_blank" rel="noopener"' : "") + ">" + cover(o) +
      '<div class="b"><h3>' + esc(o.title) + "</h3>" + (o.en ? '<p class="en">' + esc(o.en) + "</p>" : "") + (o.sum ? '<p class="sum">' + esc(o.sum) + "</p>" : "") +
      '<div class="mea-meta">' + (o.meta || []).filter(Boolean).map(function (x) { return "<span>" + esc(x) + "</span>"; }).join("") + "</div>" +
      (o.progress != null ? '<div class="mep-progress"><i style="width:' + o.progress + '%"></i></div>' : "") + "</div></a>" +
      '<button type="button" class="mea-fav' + (on ? " on" : "") + '" data-fav="' + esc(o.favKey) + '" aria-pressed="' + on + '" aria-label="' + tx("حفظ في المفضلة", "Save") + '">' + ic("heart") + "</button></article>";
  }
  function featuredRail() {
    var items = (D.featured && D.featured.items || []).filter(function (f) { var d = f.deadline ? M.daysLeft(f.deadline) : 1; return d == null || d >= 0; });
    if (!items.length || !window.MEPR) return "";
    return MEPR.rail({ id: "meaFeat", ico: "⭐", title: tx("منح مميزة", "Featured scholarships"), count: items.length, all: "../opportunities/", cards: items.map(function (f) {
      var d = f.deadline ? M.daysLeft(f.deadline) : null;
      return MEPR.card({ href: "../" + f.page, ico: f.flag, lbl: d != null ? "⏳ " + tx(d + " يوم", d + " days") : "", tags: [L(f.tag)], title: L(f.name), sum: (f.perks || []).slice(0, 2).map(L).join(" · "), meta: f.deadline ? tx("آخر موعد: ", "Deadline: ") + M.fmtDate(f.deadline) : "", key: "featured:" + f.id });
    }) });
  }
  function tabs(k) {
    return '<nav class="mea-tabs"><a href="#/" class="' + (k === "me" ? "on" : "") + '">' + ic("library") + tx("دورات الشرق الأوسط", "Middle East courses") + '</a><a href="#/global" class="' + (k === "global" ? "on" : "") + '">' + ic("globe") + tx("المنصات العالمية", "Global platforms") + "</a></nav>";
  }
  function hero() {
    return '<section class="mea-hero"><div><span class="mea-kicker">' + tx("تعلّم ذاتي · كتابي · بشهادة إتمام", "Self-paced · text-based · certificate") + "</span><h2>" + tx("تعلّم بعمق في أقل من أربع ساعات", "Learn in depth in under four hours") + "</h2><p>" + tx("دورات قصيرة لا تتجاوز أربع ساعات: دروس مقالية متعمقة، وتمارين بثلاثة مستويات، واختبار نهائي، ومشروع تطبيقي، وشهادة إتمام يمكن التحقق منها.", "Short courses up to four hours: in-depth written lessons, three-level exercises, a final exam, an applied project and a verifiable certificate.") + "</p></div></section>";
  }
  function vHome() {
    return courses().then(function (list) {
      return Promise.all(list.map(function (c) { return progress({ slug: c.slug, id: c.id, lessons: [] }).catch(function () { return null; }); })).then(function (ps) {
        var cards = list.map(function (c, i) {
          var m = c.meta || {}, p = ps[i], n = c.lessons || (p && Object.keys(p.lessons).length) || null;
          var done = p ? Object.keys(p.lessons).filter(function (k) { return p.lessons[k].passed; }).length : 0;
          return card({ href: "#/c/" + c.slug, title: L(c.title), en: EN ? c.title.ar : c.title.en, sum: L(m.subtitle), icon: m.icon, colors: m.colors, provider: tx("منصة الشرق الأوسط", "MEEP"),
            meta: [L(m.level), m.duration_min ? tx("حتى " + Math.round(m.duration_min / 60) + " ساعات", "Up to " + Math.round(m.duration_min / 60) + "h") : "", L(m.cert_cost) ? tx("شهادة ", "Certificate ") + L(m.cert_cost) : ""],
            favKey: "academy:" + c.slug, progress: done && typeof n === "number" && c.lessons ? Math.round(done / n * 100) : null });
        }).join("");
        var cont = list.map(function (c) { var l = LS.get("mea-last:" + c.slug, null); return l ? '<a class="mea-cont" href="#/l/' + c.slug + "/" + l + '">' + ic("play") + "<span>" + tx("أكمل من حيث توقفت: ", "Continue: ") + esc(L(c.title)) + "</span></a>" : ""; }).join("");
        return hero() + tabs("me") + cont + '<div class="mea-grid">' + cards + "</div>" + featuredRail();
      });
    });
  }
  function vGlobal() {
    var get = cache.ext ? Promise.resolve(cache.ext) : rest("catalog_items?select=kind,slug,title,summary,url,meta,position&kind=eq.course&published=eq.true&order=position").catch(function () { return []; }).then(function (r) { cache.ext = r; return r; });
    return get.then(function (rows) {
      var body = rows.length ? '<div class="mea-grid">' + rows.map(function (r) { var m = r.meta || {};
        return card({ href: "#/x/" + encodeURIComponent(r.slug), title: L(r.title), en: EN ? (r.title || {}).ar : (r.title || {}).en, sum: L(r.summary), icon: m.icon || "🌐", colors: m.colors || ["#14204a", "#2b3a8f"], image: m.image, logo: m.logo, provider: L(m.provider),
          meta: [L(m.language), certLabel(m.cert), L(m.duration)], favKey: "course:" + r.slug }); }).join("") + "</div>"
        : '<div class="mea-empty">' + ic("globe") + "<p>" + tx("تعذّر تحميل الدورات العالمية الآن. جرّب صفحة الدورات في «استكشف».", "Could not load global courses now. Try the Explore courses page.") + '</p><a class="mep-btn" href="../explore/#/courses">' + tx("الدورات في استكشف", "Explore courses") + "</a></div>";
      return hero() + tabs("global") + '<p class="mep-src mea-note">' + tx("دورات من جهات عالمية مثل Harvard وMicrosoft وGoogle، تُدرس على مواقعها الرسمية. التكلفة والشهادة كما تعلنها الجهة المقدّمة.", "Courses from providers such as Harvard, Microsoft and Google, taken on their official sites. Cost and certificate as announced by each provider.") + "</p>" + body;
    });
  }
  function certLabel(c) { return { free: tx("شهادة مجانية", "Free certificate"), badge: tx("شارة رقمية", "Digital badge"), varies: tx("الشهادة تختلف", "Certificate varies"), none: tx("بدون شهادة", "No certificate") }[c] || ""; }

  /* ---------- صفحة الدورة الداخلية ---------- */
  function vCourse(slug) {
    return course(slug).then(function (c) {
      return progress(c).then(function (p) {
        var m = c.meta || {}, pr = pct(c, p), last = lastLesson(c, p), first = c.lessons[0];
        var startHref = "#/l/" + slug + "/" + (last || first.lid), units = {};
        c.lessons.forEach(function (l) { (units[l.unit] = units[l.unit] || { t: l.unit_title, ls: [] }).ls.push(l); });
        var topics = '<section class="mep-section"><h3>' + ic("book") + tx("محاور الدورة", "Course topics") + "</h3>" + Object.keys(units).map(function (u) {
          return '<div class="mea-unit"><h4>' + esc(L(units[u].t)) + '</h4><ol class="mea-lessons">' + units[u].ls.map(function (l) {
            var s = p.lessons[l.lid];
            return '<li class="' + (s && s.passed ? "done" : "") + '"><a href="#/l/' + slug + "/" + l.lid + '"><span class="n">' + l.position + "</span><span class='t'>" + esc(L(l.title)) + "</span><small>" + l.minutes + tx(" د", " min") + (s ? " · " + s.score + "%" : "") + "</small></a></li>";
          }).join("") + "</ol></div>";
        }).join("") +
          '<ol class="mea-lessons end"><li class="' + (p.final && p.final.score >= 80 ? "done" : "") + '"><a href="#/final/' + slug + '"><span class="n">' + ic("clip") + "</span><span class='t'>" + tx("الاختبار النهائي", "Final exam") + "</span><small>" + tx("20 سؤالًا · النجاح 80%", "20 questions · pass 80%") + (p.final ? " · " + p.final.score + "%" : "") + "</small></a></li>" +
          '<li class="' + (p.project && p.project.status !== "rejected" ? "done" : "") + '"><a href="#/project/' + slug + '"><span class="n">' + ic("folder") + "</span><span class='t'>" + tx("المشروع التطبيقي", "Applied project") + "</span><small>" + (p.project ? projStatus(p.project.status) : tx("مطلوب للشهادة", "Required for the certificate")) + "</small></a></li>" +
          '<li class="' + (p.cert ? "done" : "") + '"><a href="#/cert/' + slug + '"><span class="n">' + ic("award") + "</span><span class='t'>" + tx("شهادة الإتمام", "Certificate") + "</span><small>" + (p.cert ? p.cert.serial : tx("تصدر تلقائيًا عند الاستحقاق", "Issued when eligible")) + "</small></a></li></ol></section>";
        var mins = c.lessons.reduce(function (s, l) { return s + l.minutes; }, 0);
        return template({
          title: L(c.title), en: EN ? c.title.ar : c.title.en, subtitle: L(m.subtitle), icon: m.icon, colors: m.colors, image: m.image, provider: tx("منصة الشرق الأوسط التعليمية", "Middle East Educational Platform"),
          description: L(m.description), objectives: (m.objectives || []).map(L), cost: L(m.cost), certCost: L(m.cert_cost), language: L(m.language), certType: L(m.cert_type),
          duration: tx("حتى " + Math.round((m.duration_min || 240) / 60) + " ساعات (قراءة وتمارين " + mins + " د + الاختبارات والمشروع)", "Up to " + Math.round((m.duration_min || 240) / 60) + " hours (" + mins + " min lessons + exams & project)"),
          level: L(m.level), field: L(m.field), topicsHtml: topics, majors: (m.majors || []).map(L), favKey: "academy:" + slug, shareUrl: location.href.split("#")[0] + "#/c/" + slug,
          start: { href: startHref, label: pr.done ? tx("أكمل الدراسة", "Continue studying") : tx("ابدأ الدراسة", "Start studying") }, progress: pr.pct,
          note: (p.local && !user ? tx("سجّل الدخول من «لوحتي» ليُحفظ تقدّمك وتحصل على الشهادة. ", "Sign in from My dashboard to save progress and earn the certificate. ") : "") + tx("الشهادة شهادة إتمام صادرة عن منصة الشرق الأوسط التعليمية، وليست اعتمادًا أكاديميًا من جهة خارجية.", "The certificate is a completion certificate from the platform, not external academic accreditation.")
        });
      });
    });
  }
  function projStatus(s) { return { submitted: tx("مُسلَّم", "Submitted"), accepted: tx("مقبول", "Accepted"), rejected: tx("يحتاج تعديلًا", "Needs revision") }[s] || ""; }

  /* ---------- صفحة الدورة الخارجية ---------- */
  function vExternal(slug) {
    return rest("catalog_items?select=*&kind=eq.course&published=eq.true&slug=eq." + encodeURIComponent(slug)).then(function (r) {
      var it = r[0]; if (!it) throw new Error("nf");
      var m = it.meta || {}, url = /^https:\/\//.test(it.url || "") ? it.url : (m.sources || [])[0];
      var bodyHtml = it.body ? '<section class="mep-section"><h3>' + ic("news") + tx("تفاصيل", "Details") + '</h3><div class="mea-prose">' + md(L(it.body)) + "</div></section>" : "";
      return template({
        title: L(it.title), en: EN ? (it.title || {}).ar : (it.title || {}).en, icon: m.icon || "🌐", colors: m.colors || ["#14204a", "#2b3a8f"], image: m.image, logo: m.logo, provider: L(m.provider),
        description: L(it.summary), objectives: (m.objectives || []).map(L), cost: L(m.cost) || L(m.tuition), certCost: L(m.cert_cost) || L(m.certificate), language: L(m.language), certType: certLabel(m.cert),
        duration: L(m.duration), level: L(m.level), field: L(m.field), topics: (m.topics || []).map(L), majors: (m.majors || []).map(L), extra: bodyHtml,
        favKey: "course:" + slug, shareUrl: location.href, start: url ? { href: url, label: tx("ابدأ على الموقع الرسمي", "Start on the official site"), ext: true } : null,
        official: url, asof: m.asof, caution: L(m.caution), note: tx("دورة خارجية تقدّمها جهة أخرى؛ الشهادة والتكلفة تحددهما الجهة المقدّمة وقد تتغير.", "External course; the provider sets certificate and cost, which may change.")
      });
    });
  }

  /* ---------- قارئ الدرس + التمارين + الملاحظات ---------- */
  var quizState = {};
  function vLesson(slug, lid) {
    return course(slug).then(function (c) {
      var i = c.lessons.findIndex(function (l) { return l.lid === lid; }), l = c.lessons[i];
      if (!l) throw new Error("nf");
      LS.set("mea-last:" + slug, lid);
      if (user && c.id) sb.from("academy_enrollments").upsert({ user_id: user.id, course_id: c.id, last_lesson: lid, updated_at: new Date().toISOString() }).then(function () {});
      return progress(c).then(function (p) {
        var pr = pct(c, p), prev = c.lessons[i - 1], next = c.lessons[i + 1], st = p.lessons[lid];
        var note = LS.get("mea-note:" + slug + ":" + lid, "");
        setTimeout(function () { loadNote(c, lid); loadQuiz(slug, lid); }, 0);
        return '<div class="mea-read-bar"><i id="meaReadBar"></i></div><article class="mea-lesson">' +
          '<nav class="mea-crumb"><a href="#/c/' + slug + '">' + esc(L(c.title)) + "</a> · <span>" + esc(L(l.unit_title)) + "</span></nav>" +
          '<div class="mea-prog"><div class="mep-progress"><i style="width:' + pr.pct + '%"></i></div><small>' + tx("إنجاز الدورة ", "Course progress ") + pr.done + "/" + pr.total + " · " + pr.pct + "%</small></div>" +
          "<h1>" + esc(L(l.title)) + '</h1><p class="mea-lmeta">' + ic("timer") + l.minutes + tx(" دقائق قراءة وتطبيق", " min reading & practice") + (st ? " · " + tx("أفضل نتيجة ", "Best score ") + st.score + "%" : "") + "</p>" +
          '<div class="mea-prose">' + md(l.body) + "</div>" +
          '<section class="mea-sum"><h3>' + ic("sparkles") + tx("الملخص", "Summary") + "</h3><p>" + esc(l.summary || "") + "</p><h4>" + tx("أهم النقاط", "Key points") + '</h4><ul class="mea-checks">' + (l.key_points || []).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></section>" +
          '<section class="mep-section mea-notes"><h3>' + ic("file") + tx("ملاحظاتي", "My notes") + '</h3><textarea id="meaNote" rows="4" maxlength="10000" placeholder="' + tx("اكتب ملاحظاتك الشخصية على هذا الدرس...", "Write your personal notes for this lesson...") + '">' + esc(note) + '</textarea><small id="meaNoteSt" class="mep-src">' + (user ? tx("تُحفظ في حسابك تلقائيًا.", "Saved to your account automatically.") : tx("تُحفظ على هذا الجهاز. سجّل الدخول لحفظها في حسابك.", "Saved on this device. Sign in to keep them in your account.")) + "</small></section>" +
          '<section class="mep-section mea-quiz" id="meaQuiz"><h3>' + ic("clip") + tx("تمرين الدرس (10 أسئلة)", "Lesson quiz (10 questions)") + '</h3><p class="mep-src">' + tx("جارٍ تحميل الأسئلة...", "Loading questions...") + "</p></section>" +
          '<nav class="mea-pn">' + (prev ? '<a class="mep-btn ghost" href="#/l/' + slug + "/" + prev.lid + '">' + (EN ? "← " : "→ ") + tx("الدرس السابق", "Previous") + "</a>" : "<span></span>") +
          (next ? '<a class="mep-btn" href="#/l/' + slug + "/" + next.lid + '">' + tx("الدرس التالي", "Next lesson") + (EN ? " →" : " ←") + "</a>" : '<a class="mep-btn" href="#/final/' + slug + '">' + tx("إلى الاختبار النهائي", "Go to the final exam") + "</a>") + "</nav></article>";
      });
    });
  }
  var noteT = null;
  function loadNote(c, lid) {
    var ta = $("#meaNote"); if (!ta) return;
    if (user && c.id) sb.from("academy_notes").select("body").eq("course_id", c.id).eq("lesson_lid", lid).maybeSingle().then(function (r) { if (r.data && r.data.body && !ta.value) ta.value = r.data.body; });
    ta.addEventListener("input", function () {
      LS.set("mea-note:" + c.slug + ":" + lid, ta.value);
      clearTimeout(noteT);
      if (user && c.id) noteT = setTimeout(function () { sb.from("academy_notes").upsert({ user_id: user.id, course_id: c.id, lesson_lid: lid, body: ta.value, updated_at: new Date().toISOString() }).then(function (r) { var s = $("#meaNoteSt"); if (s) s.textContent = r.error ? r.error.message : tx("تم الحفظ ✓", "Saved ✓"); }); }, 900);
    });
  }
  var LVL = { 1: ["تذكّر وفهم", "Recall"], 2: ["تطبيق", "Apply"], 3: ["تحليل وتقييم", "Analyse"] };
  function loadQuiz(slug, lid) {
    var box = $("#meaQuiz"); if (!box) return;
    supa().then(function () { return sb.rpc("academy_quiz", { p_course: slug, p_lesson: lid }); }).then(function (r) {
      if (r.error) throw r.error;
      var qs = r.data || []; quizState = { slug: slug, lid: lid, qs: qs };
      if (!qs.length) { box.innerHTML = '<h3>' + ic("clip") + tx("تمرين الدرس", "Lesson quiz") + '</h3><p class="mep-src">' + tx("أسئلة هذا الدرس غير متاحة بعد.", "Questions for this lesson are not available yet.") + "</p>"; return; }
      box.innerHTML = '<h3>' + ic("clip") + tx("تمرين الدرس (" + qs.length + " أسئلة)", "Lesson quiz (" + qs.length + " questions)") + '</h3><p class="mep-src">' + tx("النجاح من 70%. يُصحَّح على الخادم، ويمكنك إعادة المحاولة.", "Pass mark 70%. Graded on the server; you can retry.") + "</p>" +
        '<form id="meaQuizForm">' + qs.map(qHtml).join("") + '<button class="mep-btn">' + tx("تصحيح الإجابات", "Check answers") + "</button></form>";
    }).catch(function (e) { box.innerHTML = '<h3>' + ic("clip") + tx("تمرين الدرس", "Lesson quiz") + '</h3><p class="mep-src">' + tx("تعذّر تحميل الأسئلة الآن. تحقق من الاتصال ثم أعد فتح الدرس.", "Could not load questions. Check your connection and reopen the lesson.") + "</p>"; console.warn(e); });
  }
  function qHtml(q, i) {
    var lv = LVL[q.level] || null;
    return '<fieldset class="mea-q" data-q="' + q.id + '"><legend><span class="n">' + (i + 1) + "</span>" + esc(q.prompt) + (lv ? ' <em class="lv l' + q.level + '">' + esc(tx(lv[0], lv[1])) + "</em>" : "") + "</legend>" +
      (q.options || []).map(function (o, j) { return '<label><input type="radio" name="q' + q.id + '" value="' + j + '" required> <span>' + esc(o) + "</span></label>"; }).join("") + '<p class="mea-exp" hidden></p></fieldset>';
  }
  function answers(form) { var a = {}; $$("fieldset[data-q]", form).forEach(function (f) { var c = $("input:checked", f); if (c) a[f.getAttribute("data-q")] = +c.value; }); return a; }
  function submitQuiz(form) {
    var btn = $("button", form); btn.disabled = true;
    sb.rpc("academy_submit_quiz", { p_course: quizState.slug, p_lesson: quizState.lid, p_answers: answers(form) }).then(function (r) {
      btn.disabled = false; if (r.error) return toast(errText(r.error), true);
      var res = r.data; (res.results || []).forEach(function (x) {
        var f = $('fieldset[data-q="' + x.id + '"]', form); if (!f) return;
        f.classList.toggle("ok", !!x.correct); f.classList.toggle("bad", !x.correct);
        $$("label", f).forEach(function (lb, j) { lb.classList.toggle("right", j === x.answer); });
        var e = $(".mea-exp", f); if (x.explanation) { e.hidden = false; e.textContent = x.explanation; }
      });
      var slug = quizState.slug, lid = quizState.lid;
      if (!user) { var lp = LS.get("mea-prog:" + slug, {}), o = lp[lid] || { score: 0, passed: false }; lp[lid] = { score: Math.max(o.score, res.score), passed: o.passed || res.passed }; LS.set("mea-prog:" + slug, lp); }
      delete cache.prog[slug];
      var msg = document.createElement("div"); msg.className = "mea-result " + (res.passed ? "pass" : "fail");
      msg.innerHTML = "<strong>" + res.score + "%</strong> " + esc(res.passed ? tx("أحسنت! اجتزت تمرين هذا الدرس.", "Well done! Lesson passed.") : tx("لم تصل إلى 70% بعد. راجع الشرح والتفسيرات ثم أعد المحاولة.", "Below 70%. Review the explanations and try again.")) +
        (!user ? " " + tx("(سجّل الدخول ليُحتسب في شهادتك)", "(sign in for it to count toward your certificate)") : "");
      var old = $(".mea-result", form); if (old) old.remove(); form.appendChild(msg); msg.scrollIntoView({ behavior: "smooth", block: "center" });
      $("button", form).textContent = tx("إعادة المحاولة", "Try again");
    });
  }

  /* ---------- الاختبار النهائي ---------- */
  var finalState = null;
  function vFinal(slug) {
    return course(slug).then(function (c) {
      return supa().then(function () { return progress(c); }).then(function (p) {
        var pr = pct(c, p);
        var head = '<nav class="mea-crumb"><a href="#/c/' + slug + '">' + esc(L(c.title)) + "</a></nav><h1>" + tx("الاختبار النهائي", "Final exam") + "</h1>";
        if (!user) return head + needLogin();
        var info = '<ul class="mea-checks"><li>' + tx("20 سؤالًا عشوائيًا من مستويي التطبيق والتحليل.", "20 random applied/analysis questions.") + "</li><li>" + tx("النجاح من 80%، والمهلة ساعتان من بدء المحاولة.", "Pass mark 80%; 2 hours per attempt.") + "</li><li>" + tx("3 محاولات كحد أقصى كل 24 ساعة، وتُحتسب أعلى نتيجة.", "Up to 3 attempts per 24 hours; best score counts.") + "</li></ul>";
        if (pr.done < pr.total) return head + '<section class="mep-section">' + info + '<p class="mea-result fail">' + tx("أكمل تمارين كل الدروس أولًا: ", "Pass all lesson quizzes first: ") + pr.done + "/" + pr.total + '</p><a class="mep-btn" href="#/c/' + slug + '">' + tx("عودة للدروس", "Back to lessons") + "</a></section>";
        return head + '<section class="mep-section" id="meaFinal">' + info + (p.final ? '<p class="mea-result ' + (p.final.score >= 80 ? "pass" : "fail") + '">' + tx("أفضل نتيجة حتى الآن: ", "Best score so far: ") + p.final.score + "%</p>" : "") +
          '<button type="button" class="mep-btn" id="meaFinalStart" data-slug="' + slug + '">' + (p.final ? tx("محاولة جديدة", "New attempt") : tx("ابدأ الاختبار", "Start the exam")) + "</button></section>";
      });
    });
  }
  function startFinal(slug) {
    var box = $("#meaFinal");
    sb.rpc("academy_final_start", { p_course: slug }).then(function (r) {
      if (r.error) return toast(errText(r.error), true);
      finalState = { slug: slug, attempt: r.data.attempt };
      box.innerHTML = '<form id="meaFinalForm">' + r.data.questions.map(qHtml).join("") + '<button class="mep-btn">' + tx("تسليم الاختبار", "Submit exam") + "</button></form>";
      window.scrollTo(0, box.offsetTop - 80);
    });
  }
  function submitFinal(form) {
    if ($$("fieldset[data-q]", form).some(function (f) { return !$("input:checked", f); })) return toast(tx("أجب عن كل الأسئلة قبل التسليم.", "Answer every question first."), true);
    $("button", form).disabled = true;
    sb.rpc("academy_final_submit", { p_attempt: finalState.attempt, p_answers: answers(form) }).then(function (r) {
      if (r.error) { $("button", form).disabled = false; return toast(errText(r.error), true); }
      delete cache.prog[finalState.slug];
      var d = r.data, s = finalState.slug;
      $("#meaFinal").innerHTML = '<div class="mea-result ' + (d.passed ? "pass" : "fail") + '"><strong>' + d.score + "%</strong> (" + d.correct + "/" + d.total + ") " + esc(d.passed ? tx("مبروك! اجتزت الاختبار النهائي.", "Congratulations! You passed the final exam.") : tx("لم تصل إلى 80%. راجع الدروس ثم حاول مجددًا.", "Below 80%. Review the lessons and try again.")) + "</div>" +
        '<div class="stu-acts">' + (d.passed ? '<a class="mep-btn" href="#/project/' + s + '">' + tx("إلى المشروع التطبيقي", "Go to the project") + "</a>" : '<a class="mep-btn" href="#/c/' + s + '">' + tx("مراجعة الدروس", "Review lessons") + "</a>") + "</div>";
    });
  }
  function needLogin() { return '<div class="mea-empty">' + ic("user") + "<p>" + tx("هذه الخطوة تحتاج حسابًا حتى يُتحقق من استحقاقك للشهادة على الخادم.", "This step needs an account so eligibility can be verified on the server.") + '</p><a class="mep-btn" href="../opportunities/account.html">' + tx("تسجيل الدخول / إنشاء حساب", "Sign in / register") + "</a></div>"; }

  /* ---------- المشروع التطبيقي ---------- */
  function vProject(slug) {
    return course(slug).then(function (c) {
      return supa().then(function () { return progress(c); }).then(function (p) {
        var pj = (c.meta || {}).project || {}, min = pj.min_chars || 600;
        var head = '<nav class="mea-crumb"><a href="#/c/' + slug + '">' + esc(L(c.title)) + "</a></nav><h1>" + tx("المشروع التطبيقي", "Applied project") + "</h1>";
        var brief = '<section class="mep-section"><h3>' + ic("folder") + tx("المطلوب", "The brief") + "</h3><p>" + esc(L(pj.prompt)) + '</p><h4>' + tx("قائمة التحقق", "Checklist") + '</h4><ul class="mea-checks">' + (pj.checklist || []).map(function (x) { return "<li>" + esc(L(x)) + "</li>"; }).join("") + "</ul></section>";
        if (!user) return head + brief + needLogin();
        var cur = p.project;
        return head + brief + '<section class="mep-section"><h3>' + ic("file") + tx("تقريرك", "Your report") + "</h3>" +
          (cur ? '<p class="mea-result ' + (cur.status === "rejected" ? "fail" : "pass") + '">' + tx("الحالة: ", "Status: ") + projStatus(cur.status) + (cur.admin_note ? " — " + esc(cur.admin_note) : "") + "</p>" : "") +
          '<form id="meaProjForm" data-slug="' + slug + '" data-min="' + min + '"><textarea name="content" rows="14" maxlength="20000" required placeholder="' + tx("اكتب تقرير مشروعك هنا...", "Write your project report here...") + '">' + esc(cur ? cur.content : LS.get("mea-proj:" + slug, "")) + '</textarea><p class="mep-src"><span id="meaProjCount">0</span> / ' + min + tx(" حرفًا كحد أدنى", " characters minimum") + '</p><button class="mep-btn">' + (cur ? tx("تحديث التسليم", "Update submission") : tx("تسليم المشروع", "Submit project")) + "</button></form></section>";
      });
    });
  }

  /* ---------- الشهادة ---------- */
  function vCert(slug) {
    return course(slug).then(function (c) {
      return supa().then(function () { return progress(c); }).then(function (p) {
        var head = '<nav class="mea-crumb"><a href="#/c/' + slug + '">' + esc(L(c.title)) + "</a></nav><h1>" + tx("شهادة الإتمام", "Certificate of completion") + "</h1>";
        if (!user) return head + needLogin();
        if (p.cert) { setTimeout(function () { drawCert(p.cert); }, 0); return head + certView(p.cert); }
        var pr = pct(c, p), fin = p.final && p.final.score >= 80, pj = p.project && p.project.status !== "rejected";
        var row = function (ok, t, href) { return '<li class="' + (ok ? "done" : "") + '"><a href="' + href + '">' + esc(t) + "</a></li>"; };
        return head + '<section class="mep-section"><h3>' + ic("award") + tx("شروط الاستحقاق (يتحقق منها الخادم)", "Eligibility (verified on the server)") + '</h3><ul class="mea-req">' +
          row(pr.done === pr.total, tx("اجتياز تمارين كل الدروس: ", "All lesson quizzes passed: ") + pr.done + "/" + pr.total, "#/c/" + slug) +
          row(fin, tx("الاختبار النهائي 80% فأكثر", "Final exam 80%+") + (p.final ? " (" + p.final.score + "%)" : ""), "#/final/" + slug) +
          row(pj, tx("تسليم المشروع التطبيقي", "Applied project submitted"), "#/project/" + slug) + "</ul>" +
          (pr.done === pr.total && fin && pj ? '<form id="meaCertForm" data-slug="' + slug + '" class="stu-form"><label>' + tx("الاسم الكامل كما سيظهر على الشهادة", "Full name as it will appear") + '<input name="name" minlength="3" maxlength="80" required value="' + esc(((user.user_metadata || {}).full_name) || "") + '"></label><button class="mep-btn">' + tx("إصدار الشهادة", "Issue certificate") + "</button></form>" : "") +
          '<p class="mep-src">' + tx("شهادة إتمام صادرة عن منصة الشرق الأوسط التعليمية، وليست اعتمادًا أكاديميًا من جهة خارجية.", "A completion certificate issued by the platform; not external academic accreditation.") + "</p></section>";
      });
    });
  }
  function verifyUrl(serial) { return location.origin + location.pathname.replace(/[^/]*$/, "") + "verify.html?id=" + encodeURIComponent(serial); }
  function certView(cert) {
    return '<section class="mep-section mea-certbox"><canvas id="meaCert" width="2000" height="1414" aria-label="' + tx("صورة الشهادة", "Certificate image") + '"></canvas>' +
      '<div class="stu-acts"><button type="button" class="mep-btn" id="meaPdf">' + ic("file") + tx("تحميل PDF", "Download PDF") + '</button><button type="button" class="mep-btn ghost" id="meaPng">' + tx("تحميل صورة", "Download image") + '</button><button type="button" class="mep-btn ghost" data-share="' + esc(verifyUrl(cert.serial)) + '" data-title="' + esc(L(cert.course_title)) + '">' + ic("send") + tx("مشاركة رابط التحقق", "Share verification link") + '</button><a class="mep-btn ghost" href="' + esc(verifyUrl(cert.serial)) + '" target="_blank" rel="noopener">' + tx("صفحة التحقق", "Verification page") + "</a></div>" +
      '<p class="mep-src">' + tx("الرقم التسلسلي: ", "Serial: ") + '<b dir="ltr">' + esc(cert.serial) + "</b></p></section>";
  }
  function loadImg(src) { return new Promise(function (res) { var i = new Image(); i.onload = function () { res(i); }; i.onerror = function () { res(null); }; i.src = src; }); }
  function drawCert(cert) {
    var cv = $("#meaCert"); if (!cv) return;
    var x = cv.getContext("2d"), W = 2000, H = 1414, wine = "#8B0E1D", gold = "#b8892a";
    var fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    Promise.all([loadImg("../meep-emblem.png"), fonts]).then(function (r) {
      var logo = r[0];
      x.fillStyle = "#FAF8F4"; x.fillRect(0, 0, W, H);
      x.strokeStyle = wine; x.lineWidth = 26; x.strokeRect(40, 40, W - 80, H - 80);
      x.strokeStyle = gold; x.lineWidth = 5; x.strokeRect(84, 84, W - 168, H - 168);
      if (logo) x.drawImage(logo, W / 2 - 110, 130, 220, 220 * logo.height / logo.width);
      x.textAlign = "center"; x.direction = "rtl"; x.fillStyle = wine;
      x.font = "800 64px 'MEP Sans', Tajawal, Arial"; x.fillText("منصة الشرق الأوسط التعليمية", W / 2, 440);
      x.fillStyle = gold; x.font = "700 34px Cinzel, Georgia, serif"; x.direction = "ltr"; x.fillText("MIDDLE EAST EDUCATIONAL PLATFORM", W / 2, 494);
      x.direction = "rtl"; x.fillStyle = "#2a2430"; x.font = "800 78px 'MEP Sans', Tajawal, Arial"; x.fillText("شهادة إتمام", W / 2, 620);
      x.direction = "ltr"; x.font = "600 36px Georgia, serif"; x.fillStyle = "#6f6880"; x.fillText("Certificate of Completion", W / 2, 676);
      x.direction = "rtl"; x.font = "500 40px Tajawal, Arial"; x.fillText("تشهد المنصة بأن", W / 2, 770);
      x.fillStyle = wine; x.font = "800 92px 'MEP Sans', Tajawal, Arial"; x.fillText(cert.full_name, W / 2, 880, W - 400);
      x.fillStyle = "#2a2430"; x.font = "500 40px Tajawal, Arial"; x.fillText("أتمّ بنجاح دورة", W / 2, 966);
      x.font = "800 58px 'MEP Sans', Tajawal, Arial"; x.fillText((cert.course_title || {}).ar || "", W / 2, 1048, W - 400);
      x.direction = "ltr"; x.font = "600 38px Georgia, serif"; x.fillStyle = "#6f6880"; x.fillText((cert.course_title || {}).en || "", W / 2, 1100, W - 400);
      var date = String(cert.issued_at).slice(0, 10);
      x.direction = "rtl"; x.fillStyle = "#2a2430"; x.font = "500 34px Tajawal, Arial";
      x.fillText("المدة: " + cert.hours + " ساعات · تاريخ الإتمام: " + date + " · نتيجة الاختبار النهائي: " + cert.score + "%", W / 2, 1180);
      x.font = "500 26px Tajawal, Arial"; x.fillStyle = "#6f6880";
      x.fillText("شهادة إتمام صادرة عن منصة الشرق الأوسط التعليمية، ولا تمثل اعتمادًا أكاديميًا من جهة خارجية.", W / 2, 1250);
      x.direction = "ltr"; x.textAlign = "left"; x.fillStyle = wine; x.font = "700 30px monospace"; x.fillText("No. " + cert.serial, 150, 1300);
      x.font = "400 22px monospace"; x.fillStyle = "#6f6880"; x.fillText(verifyUrl(cert.serial), 150, 1336);
      if (window.MEEP_QR) {
        var mtx = window.MEEP_QR.matrix(verifyUrl(cert.serial)), n = mtx.length, size = 220, cell = size / (n + 8), ox = W - 150 - size, oy = H - 150 - size;
        x.fillStyle = "#fff"; x.fillRect(ox, oy, size, size); x.fillStyle = "#111";
        for (var r2 = 0; r2 < n; r2++) for (var c2 = 0; c2 < n; c2++) if (mtx[r2][c2]) x.fillRect(ox + (c2 + 4) * cell, oy + (r2 + 4) * cell, Math.ceil(cell), Math.ceil(cell));
      }
    });
  }
  /* ملف PDF بصفحة واحدة يضم صورة الشهادة (JPEG) — بلا مكتبات */
  function pdfFromCanvas(cv) {
    var b64 = cv.toDataURL("image/jpeg", 0.92).split(",")[1], bin = atob(b64), img = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) img[i] = bin.charCodeAt(i);
    var pw = 842, ph = 595, enc = new TextEncoder(), parts = [], offs = [], len = 0;
    function add(x) { var u = typeof x === "string" ? enc.encode(x) : x; parts.push(u); len += u.length; }
    function obj(n, body, stream) { offs[n] = len; add(n + " 0 obj\n" + body); if (stream) { add("stream\n"); add(stream); add("\nendstream"); } add("\nendobj\n"); }
    add("%PDF-1.4\n");
    obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
    obj(2, "<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
    obj(3, "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + pw + " " + ph + "] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>");
    obj(4, "<< /Type /XObject /Subtype /Image /Width " + cv.width + " /Height " + cv.height + " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + img.length + " >>\n", img);
    var cs = "q " + pw + " 0 0 " + ph + " 0 0 cm /Im0 Do Q";
    obj(5, "<< /Length " + cs.length + " >>\n", enc.encode(cs));
    var xref = len, s = "xref\n0 6\n0000000000 65535 f \n";
    for (var k = 1; k <= 5; k++) s += ("0000000000" + offs[k]).slice(-10) + " 00000 n \n";
    add(s + "trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n" + xref + "\n%%EOF");
    return new Blob(parts, { type: "application/pdf" });
  }
  function download(blob, name) { var u = URL.createObjectURL(blob), a = document.createElement("a"); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 1500); }

  /* ---------- التوجيه ---------- */
  function route() {
    var h = (location.hash || "#/").slice(2).split("/"), k = h[0], el = app(); if (!el) return;
    var job = k === "global" ? vGlobal() : k === "c" ? vCourse(h[1]) : k === "x" ? vExternal(decodeURIComponent(h[1] || "")) : k === "l" ? vLesson(h[1], h[2]) :
      k === "final" ? vFinal(h[1]) : k === "project" ? vProject(h[1]) : k === "cert" ? vCert(h[1]) : vHome();
    el.innerHTML = '<p class="mep-src mea-wait">' + tx("جارٍ التحميل...", "Loading...") + "</p>";
    job.then(function (html) {
      el.innerHTML = html; if (window.MEPR) MEPR.bind(el);
      if (k !== "l") window.scrollTo(0, 0); else window.scrollTo(0, 0);
      var pc = $("#meaProjForm textarea"); if (pc) { var upd = function () { $("#meaProjCount").textContent = pc.value.trim().length; LS.set("mea-proj:" + $("#meaProjForm").dataset.slug, pc.value); }; pc.addEventListener("input", upd); upd(); }
    }).catch(function (e) {
      console.warn(e);
      el.innerHTML = '<div class="mea-empty">' + ic("info") + "<p>" + tx("لم نجد هذه الصفحة أو تعذّر تحميلها.", "Page not found or could not be loaded.") + '</p><a class="mep-btn" href="#/">' + tx("فهرس الأكاديمية", "Academy home") + "</a></div>";
    });
  }
  function wire() {
    document.addEventListener("click", function (e) {
      var b = e.target.closest("[data-fav],[data-copy],#meaFinalStart,#meaPdf,#meaPng,[data-share]"); if (!b || !app().contains(b)) return;
      if (b.dataset.fav && !b.classList.contains("rl-ib")) {
        e.preventDefault(); var on = toggleFav(b.dataset.fav); b.classList.toggle("on", on); b.setAttribute("aria-pressed", on);
        var sp = $("span", b); if (sp) sp.textContent = on ? tx("محفوظة", "Saved") : tx("أضف للمفضلة", "Save");
        toast(on ? tx("أُضيفت إلى المفضلة", "Added to favorites") : tx("أُزيلت من المفضلة", "Removed from favorites"));
      } else if (b.dataset.copy) { (navigator.clipboard ? navigator.clipboard.writeText(b.dataset.copy) : Promise.reject()).then(function () { toast(tx("تم نسخ الرابط ✓", "Link copied ✓")); }, function () { prompt("", b.dataset.copy); }); }
      else if (b.dataset.share && !b.classList.contains("rl-ib")) { var u = b.dataset.share; if (navigator.share) navigator.share({ title: b.dataset.title || document.title, url: u }).catch(function () {}); else if (navigator.clipboard) navigator.clipboard.writeText(u).then(function () { toast(tx("تم نسخ الرابط ✓", "Link copied ✓")); }); }
      else if (b.id === "meaFinalStart") startFinal(b.dataset.slug);
      else if (b.id === "meaPdf") download(pdfFromCanvas($("#meaCert")), "MEEP-certificate.pdf");
      else if (b.id === "meaPng") $("#meaCert").toBlob(function (bl) { download(bl, "MEEP-certificate.png"); });
    });
    document.addEventListener("submit", function (e) {
      var f = e.target; if (!app().contains(f)) return;
      e.preventDefault();
      if (f.id === "meaQuizForm") supa().then(function () { submitQuiz(f); });
      else if (f.id === "meaFinalForm") submitFinal(f);
      else if (f.id === "meaProjForm") {
        var txt = f.content.value.trim(); if (txt.length < +f.dataset.min) return toast(errText("project_too_short"), true);
        sb.rpc("academy_submit_project", { p_course: f.dataset.slug, p_content: txt }).then(function (r) { if (r.error) return toast(errText(r.error), true); delete cache.prog[f.dataset.slug]; toast(tx("تم تسليم المشروع ✓", "Project submitted ✓")); location.hash = "#/cert/" + f.dataset.slug; });
      } else if (f.id === "meaCertForm") {
        sb.rpc("academy_issue_certificate", { p_course: f.dataset.slug, p_name: f.name.value.trim() }).then(function (r) { if (r.error) return toast(errText(r.error), true); delete cache.prog[f.dataset.slug]; toast(tx("صدرت شهادتك 🎉", "Your certificate is ready 🎉")); route(); });
      }
    });
    window.addEventListener("scroll", function () { var bar = $("#meaReadBar"), art = $(".mea-prose"); if (!bar || !art) return; var r = art.getBoundingClientRect(), t = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight))); bar.style.width = Math.round(t * 100) + "%"; }, { passive: true });
    window.addEventListener("hashchange", route);
  }
  function start() {
    M.mount("academy", M.banner({ ar: "أكاديمية الشرق الأوسط", en: "Middle East Academy" }, { ar: "تعلّم ذاتي كتابي بدورات قصيرة وشهادات إتمام قابلة للتحقق.", en: "Self-paced written courses with verifiable completion certificates." }) + '<div class="mep-wrap" id="meaApp"></div>');
    wire(); route();
    supa().then(function () { if (user) route(); }).catch(function () {});
  }
  window.MEPA = { start: start, md: md, template: template };
})();
