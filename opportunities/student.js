/* لوحة الطالب: الحساب (Supabase: بريد + Google + استعادة كلمة المرور)، اختيار الدورات،
   ملخصي، تعلّمي، محفوظاتي، مراسلاتي، خدماتي، رحلتي الدراسية، إشعاراتي، إعداداتي، وأدوات المشرف.
   الجداول والصلاحيات: supabase_student_portal.sql */
(function () {
  "use strict";
  var M = window.MEP, D = M.D, LS = M.LS, esc = M.esc, t = M.t;
  var CFG = window.MEEP_CONFIG || {}, CFG2 = window.MEEF_CONFIG || {};
  var SB_URL = CFG.supabaseUrl || CFG2.supabaseUrl, SB_KEY = CFG.supabaseAnonKey || CFG2.supabaseAnonKey;
  var GCID = (CFG.googleClientId || CFG2.googleClientId || "").trim();
  var EN = M.lang === "en";
  function tx(a, e) { return EN ? e : a; }
  function ic(n) { return window.MEPICON ? MEPICON.svg(n) : ""; }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function L(o) { if (!o) return ""; if (typeof o === "string") return o; return (EN ? o.en || o.ar : o.ar || o.en) || ""; }
  function link(u) { u = String(u || ""); if (/^https:\/\//.test(u) || u.charAt(0) === "#") return u; if (/^[a-z0-9_.-]+\//i.test(u) || /^\.\.\//.test(u)) return /^\.\.\//.test(u) ? u : "../" + u; return "#"; }
  function when(iso) { try { return new Date(iso).toLocaleString(EN ? "en-GB" : "ar-EG", { dateStyle: "medium", timeStyle: "short" }); } catch (e) { return ""; } }

  var sb = null, user = null, profile = null, ready = false, busy = false, msg = null, mode = "login";
  var cache = { ntf: null, reqs: null, msgs: null, enr: null, admin: null, exTitles: {}, acad: null, certs: null };
  var TABS = [
    ["summary", "dash", "ملخصي", "Summary"], ["learn", "book", "تعلّمي", "Learning"], ["certs", "award", "شهاداتي", "Certificates"], ["saved", "bookmark", "محفوظاتي", "Saved"],
    ["messages", "msg", "مراسلاتي", "Messages"], ["services", "clip", "خدماتي", "Services"], ["journey", "route", "رحلتي الدراسية", "My journey"],
    ["notifs", "bell", "إشعاراتي", "Notifications"], ["settings", "sliders", "إعداداتي", "Settings"]
  ];
  var PUBLIC_TABS = { notifs: 1, saved: 1 };

  /* ---------- الجلسة القديمة (meep:session) تبقى هي مفتاح المحفوظات والتقدّم على هذا الجهاز ---------- */
  function sess() { return M.sessUser(); }
  function key(base) { var u = sess(); return u ? base + ":" + u.sub : base; }
  function legacyFrom(u) {
    var md = u.user_metadata || {}, g = (u.identities || []).filter(function (i) { return i.provider === "google"; })[0];
    return { sub: g ? (g.identity_data && g.identity_data.sub) || g.id : "sb-" + u.id, name: md.full_name || md.name || u.email, email: u.email, picture: md.avatar_url || md.picture || "", sb: u.id };
  }
  function adoptSession(u) {
    var cur = sess(), next = legacyFrom(u);
    if (cur && cur.sub === next.sub && cur.sb === u.id) return;
    ["mep-favs", "mep-checks", "mep-ex-favs"].forEach(function (base) {   // ضمّ ما حُفظ قبل الدخول إلى الحساب
      var anon = LS.get(base, null), k = base + ":" + next.sub, mine = LS.get(k, null);
      if (!anon) return;
      if (Array.isArray(anon)) { mine = Array.isArray(mine) ? mine : []; anon.forEach(function (x) { if (mine.indexOf(x) < 0) mine.push(x); }); }
      else { mine = mine && typeof mine === "object" ? mine : {}; for (var x in anon) mine[x] = anon[x]; }
      LS.set(k, mine);
    });
    LS.set("meep:session", next);
  }

  /* ---------- حفظ البيانات في الحساب (student_state) ---------- */
  var SYNC = { favs: "mep-favs", exfavs: "mep-ex-favs", checks: "mep-checks" };
  function localState() {
    var u = sess(), o = { prefs: LS.get("mep-prefs", {}), ntRead: LS.get("mep-nt-read", []), journey: LS.get(key("mep-journey"), {}) };
    for (var k in SYNC) o[k] = LS.get(key(SYNC[k]), k === "favs" ? [] : {});
    if (u) { var a = LS.get("meep:u:" + u.sub, null); if (a && JSON.stringify(a).length < 120000) o.acad = a; }
    o.rlfav = LS.get("mep-rl-fav", []);
    return o;
  }
  function mergeIn(r) {
    if (!r) return;
    for (var k in SYNC) {
      var cur = LS.get(key(SYNC[k]), null), v = r[k];
      if (!v) continue;
      if (Array.isArray(v)) { cur = Array.isArray(cur) ? cur : []; v.forEach(function (x) { if (cur.indexOf(x) < 0) cur.push(x); }); }
      else { cur = cur && typeof cur === "object" ? cur : {}; for (var x in v) if (!(x in cur)) cur[x] = v[x]; }
      LS.set(key(SYNC[k]), cur);
    }
    var rd = LS.get("mep-nt-read", []); (r.ntRead || []).forEach(function (x) { if (rd.indexOf(x) < 0) rd.push(x); }); LS.set("mep-nt-read", rd.slice(-400));
    var p = LS.get("mep-prefs", {}); for (var q in (r.prefs || {})) if (!(q in p)) p[q] = r.prefs[q]; LS.set("mep-prefs", p);
    var j = LS.get(key("mep-journey"), {}); for (var s in (r.journey || {})) if (!(s in j)) j[s] = r.journey[s]; LS.set(key("mep-journey"), j);
    var u = sess(); if (u && r.acad && !LS.get("meep:u:" + u.sub, null)) LS.set("meep:u:" + u.sub, r.acad);
    if (Array.isArray(r.rlfav)) { var rl = LS.get("mep-rl-fav", []); rl = Array.isArray(rl) ? rl : []; r.rlfav.forEach(function (x) { if (rl.indexOf(x) < 0) rl.push(x); }); LS.set("mep-rl-fav", rl.slice(0, 300)); }
  }
  var pushT = null;
  function push() {
    if (!sb || !user) return;
    clearTimeout(pushT);
    pushT = setTimeout(function () { sb.from("student_state").upsert({ user_id: user.id, data: localState(), updated_at: new Date().toISOString() }).then(function (r) { if (r.error) console.warn("sync", r.error.message); }); }, 600);
  }
  function pull() {
    return sb.from("student_state").select("data").eq("user_id", user.id).maybeSingle().then(function (r) { if (r.data) mergeIn(r.data.data); push(); });
  }

  /* ---------- الإشعارات ---------- */
  function deadlineItems() {
    var seen = {}, out = [], favs = LS.get(key("mep-favs"), []);
    D.compare.map(function (c) { return { id: c.id, name: c.name, page: c.page, deadline: c.deadline }; })
      .concat((D.featured && D.featured.items || []).map(function (f) { return { id: f.id, name: f.name, page: "../" + f.page, deadline: f.deadline }; }))
      .forEach(function (o) {
        if (!o.deadline || seen[o.id]) return; seen[o.id] = 1;
        var d = M.daysLeft(o.deadline); if (d == null || d < 0 || d > 30) return;
        out.push({ id: "dl:" + o.id + ":" + o.deadline, kind: "deadline", priority: d <= 7 || favs.indexOf(o.id) >= 0 ? "high" : "normal",
          title: { ar: "اقترب إغلاق التسجيل: " + o.name.ar, en: "Registration closing soon: " + o.name.en },
          url: o.page, deadline: o.deadline + "T23:59:59", created_at: new Date(Date.now() - 864e5 * Math.max(0, 30 - d)).toISOString(), local: true });
      });
    LS.set("mep-nt-local", out.map(function (x) { return x.id; }));
    return out;
  }
  function loadNotifs() {
    var q = sb ? sb.from("student_notifications").select("*").order("created_at", { ascending: false }).limit(100).then(function (r) { return r.data || []; })
      : Promise.resolve([]);
    return q.catch(function () { return []; }).then(function (rows) {
      rows = rows.map(function (r) { r.id = "n" + r.id; return r; });
      cache.ntf = rows.concat(deadlineItems()).sort(function (a, b) { return a.created_at < b.created_at ? 1 : -1; });
      saveUnread(); return cache.ntf;
    });
  }
  function isRead(id) { return LS.get("mep-nt-read", []).indexOf(id) >= 0; }
  function markRead(ids) { var r = LS.get("mep-nt-read", []); ids.forEach(function (i) { if (r.indexOf(i) < 0) r.push(i); }); LS.set("mep-nt-read", r.slice(-400)); saveUnread(); push(); }
  function unread() { return (cache.ntf || []).filter(function (n) { return !isRead(n.id); }).length; }
  function saveUnread() { var n = unread(); LS.set("mep-nt-unread", n); if (window.MEPNAV && MEPNAV.badge) MEPNAV.badge(n); }
  var KINDS = { scholarship: ["المنح", "Scholarships"], opportunity: ["الفرص", "Opportunities"], deadline: ["مواعيد الإغلاق", "Deadlines"], course: ["الدورات", "Courses"], exam: ["الاختبارات", "Exams"], request: ["طلباتي", "My requests"], message: ["المراسلات", "Messages"], general: ["عام", "General"] };
  function countdown(iso) {
    var ms = new Date(iso) - Date.now(); if (!(ms > 0)) return '<span class="stu-cd over">' + tx("انتهى الموعد", "Closed") + "</span>";
    var d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5), m = Math.floor(ms % 36e5 / 6e4);
    return '<span class="stu-cd" data-cd="' + esc(iso) + '">⏳ ' + tx(d + " يوم " + h + " س " + m + " د", d + "d " + h + "h " + m + "m") + "</span>";
  }
  function ntfCard(n) {
    var r = isRead(n.id), k = KINDS[n.kind] || KINDS.general;
    return '<article class="stu-ntf' + (r ? "" : " new") + " p-" + esc(n.priority) + '" data-id="' + esc(n.id) + '">' +
      '<div class="stu-ntf-h"><span class="stu-tag k-' + esc(n.kind) + '">' + esc(tx(k[0], k[1])) + "</span>" + (n.priority === "high" ? '<span class="stu-tag hi">' + tx("مهم", "Important") + "</span>" : "") + "<time>" + esc(when(n.created_at)) + "</time></div>" +
      "<h4>" + esc(L(n.title)) + "</h4>" + (n.body ? "<p>" + esc(L(n.body)) + "</p>" : "") +
      '<div class="stu-ntf-f">' + (n.deadline ? countdown(n.deadline) : "") + (n.url ? '<a class="mep-btn sm" href="' + esc(link(n.url)) + '" data-open="' + esc(n.id) + '">' + tx("فتح", "Open") + "</a>" : "") +
      (r ? "" : '<button type="button" class="mep-btn sm ghost" data-read="' + esc(n.id) + '">' + tx("تحديد كمقروء", "Mark as read") + "</button>") + "</div></article>";
  }

  /* ---------- البيانات الشخصية من القاعدة ---------- */
  function loadReqs() { return sb.from("student_requests").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).then(function (r) { cache.reqs = r.data || []; return cache.reqs; }); }
  function loadMsgs() { return sb.from("student_messages").select("*").eq("user_id", user.id).order("created_at").limit(300).then(function (r) { cache.msgs = r.data || []; return cache.msgs; }); }
  function loadEnr() { return sb.from("enrollments").select("course_id,courses(title)").eq("user_id", user.id).then(function (r) { cache.enr = r.error ? [] : r.data || []; return cache.enr; }, function () { cache.enr = []; }); }
  function loadAcad() {   // دورات أكاديمية الشرق الأوسط وشهاداتها (RLS: صفوف الطالب فقط)
    return Promise.all([sb.from("academy_enrollments").select("course_id,last_lesson,academy_courses(slug,title)").eq("user_id", user.id),
      sb.from("academy_progress").select("course_id").eq("user_id", user.id).eq("passed", true),
      sb.from("academy_lessons").select("course_id"),
      sb.from("academy_certificates").select("serial,course_title,score,hours,issued_at,revoked,course_id,academy_courses(slug)").eq("user_id", user.id).order("issued_at", { ascending: false })]).then(function (r) {
      var cnt = function (rows) { var m = {}; (rows || []).forEach(function (x) { m[x.course_id] = (m[x.course_id] || 0) + 1; }); return m; }, done = cnt(r[1].data), tot = cnt(r[2].data);
      cache.acad = (r[0].data || []).map(function (e) { return { slug: e.academy_courses && e.academy_courses.slug, title: e.academy_courses && e.academy_courses.title, last: e.last_lesson, done: done[e.course_id] || 0, total: tot[e.course_id] || 0 }; }).filter(function (e) { return e.slug; });
      cache.certs = r[3].error ? [] : r[3].data || [];
    }, function () { cache.acad = []; cache.certs = []; });
  }
  function isAdmin() { return profile && profile.role === "admin"; }
  /* سياق مشترك لوحدة الملف الشخصي (student-profile.js) */
  function C() {
    return { sb: sb, user: user, profile: profile, cache: cache, EN: EN, D: D, LS: LS, SB_URL: SB_URL, SB_KEY: SB_KEY, tx: tx, esc: esc, ic: ic, L: L, when: when, sess: sess, key: key,
      toast: toast, draw: draw, setProfile: function (p) { profile = p; } };
  }
  var SP = window.MEPSP || null;

  /* ---------- اختيار الدورات ---------- */
  var STEPS = [
    ["section", "اختر القسم", "Choose the section", [["languages", "لغات", "Languages"], ["development", "تطوير", "Development"], ["csca", "CSCA", "CSCA"]]],
    ["language", "اختر اللغة", "Choose the language", [["chinese", "الصينية", "Chinese"], ["english", "الإنجليزية", "English"]]],
    ["field", "اختر المجال", "Choose the field", [["engineering", "هندسة", "Engineering"], ["technology", "تقنية", "Technology"], ["environment", "بيئة", "Environment"]]],
    ["subject", "اختر المادة", "Choose the subject", [["math", "رياضيات E", "Mathematics E"], ["chemistry", "كيمياء E", "Chemistry E"], ["physics", "فيزياء E", "Physics E"], ["chinese", "لغة صينية", "Chinese language"]]]
  ];
  function optLabel(step, v) { var s = STEPS.filter(function (x) { return x[0] === step; })[0]; var o = s && s[3].filter(function (x) { return x[0] === v; })[0]; return o ? tx(o[1], o[2]) : v; }
  function courseName(d) { return [optLabel("subject", d.subject), optLabel("section", d.section), optLabel("language", d.language), optLabel("field", d.field)].join(" · "); }
  var pick = {};
  function pickerHtml() {
    var i = 0; while (i < STEPS.length && pick[STEPS[i][0]]) i++;
    var crumbs = STEPS.map(function (s, n) { return '<li class="' + (n < i ? "done" : n === i ? "cur" : "") + '"><b>' + (n + 1) + "</b>" + esc(n < i ? optLabel(s[0], pick[s[0]]) : tx(s[1], s[2])) + "</li>"; }).join("");
    var body;
    if (i < STEPS.length) {
      var s = STEPS[i];
      body = "<h4>" + (i + 1) + ". " + esc(tx(s[1], s[2])) + '</h4><div class="stu-opts">' + s[3].map(function (o, n) { return '<button type="button" data-pick="' + s[0] + '" data-v="' + o[0] + '"><b>' + (n + 1) + "</b>" + esc(tx(o[1], o[2])) + "</button>"; }).join("") + "</div>";
    } else {
      body = '<div class="stu-pick-sum"><strong>' + esc(courseName(pick)) + "</strong><p>" + tx("سيصل طلب تسجيلك إلى إدارة المنصة، وتجد حالته في «خدماتي» ويصلك إشعار عند قبوله.", "Your enrollment request goes to the platform team; track it under Services and you will be notified when it is approved.") + '</p><button type="button" class="mep-btn" id="pickSend"' + (busy ? " disabled" : "") + ">" + tx("سجّلني في هذه الدورة", "Enroll me in this course") + "</button></div>";
    }
    return '<section class="mep-section stu-picker"><h3>' + ic("target") + tx("اختر الدورة التي تريد دخولها", "Pick the course you want to join") + '</h3><ol class="stu-steps">' + crumbs + "</ol>" + body +
      (i ? '<button type="button" class="stu-link" id="pickBack">' + tx("رجوع خطوة", "Back one step") + "</button>" : "") + "</section>";
  }
  function startUrl(d) { return d.subject && d.section === "csca" || d.subject === "chinese" ? "../csca/#/subject/" + d.subject : "../explore/#/courses"; }

  /* ---------- الأقسام ---------- */
  function stat(n, label, href) { return '<a class="stu-stat" href="' + href + '"><strong>' + n + "</strong><span>" + label + "</span></a>"; }
  function savedCount() { return LS.get(key("mep-favs"), []).length + Object.keys(LS.get(key("mep-ex-favs"), {})).length; }
  function vSummary() {
    var u = sess() || {}, reqs = cache.reqs || [], pend = reqs.filter(function (r) { return r.status === "pending"; }).length;
    var next = (cache.ntf || []).filter(function (n) { return n.deadline && new Date(n.deadline) > Date.now(); }).sort(function (a, b) { return a.deadline < b.deadline ? -1 : 1; })[0];
    var acad = LS.get("meep:u:" + u.sub, null) || {}, solved = Object.keys(acad.ans || {}).length, todo = [];
    var lastMsg = (cache.msgs || []).slice(-1)[0];
    if (lastMsg && lastMsg.from_admin) todo.push(["msg", tx("لديك رد من إدارة المنصة", "You have a reply from the platform team"), "#messages"]);
    if (unread()) todo.push(["bell", tx(unread() + " إشعارات غير مقروءة", unread() + " unread notifications"), "#notifs"]);
    if (next) todo.push(["calendar", L(next.title), "#notifs"]);
    if (!reqs.some(function (r) { return r.kind === "course"; })) todo.push(["target", tx("اختر دورتك الأولى", "Choose your first course"), "#learn"]);
    var checks = LS.get(key("mep-checks"), {}), nChecks = Object.keys(checks).filter(function (k) { return checks[k]; }).length;
    if (!nChecks) todo.push(["folder", tx("ابدأ تجهيز ملف المنحة", "Start preparing your scholarship file"), "file-prep.html"]);
    return '<div class="stu-stats">' + stat(unread(), tx("إشعارات جديدة", "New notifications"), "#notifs") + stat(savedCount(), tx("محفوظات", "Saved"), "#saved") +
      stat(pend, tx("طلبات قيد المراجعة", "Pending requests"), "#services") + stat(solved, tx("سؤال CSCA محلول", "CSCA questions solved"), "#learn") + "</div>" + (SP ? SP.summaryTop(C()) : "") +
      (next ? '<section class="mep-section stu-next"><h3>' + ic("timer") + tx("أقرب موعد إغلاق", "Next deadline") + "</h3><p>" + esc(L(next.title)) + "</p>" + countdown(next.deadline) + "</section>" : "") +
      '<section class="mep-section"><h3>' + ic("sparkles") + tx("خطواتك التالية", "Your next steps") + "</h3>" +
      (todo.length ? '<ul class="stu-todo">' + todo.map(function (x) { return '<li><a href="' + x[2] + '">' + ic(x[0]) + "<span>" + esc(x[1]) + "</span></a></li>"; }).join("") + "</ul>" : "<p class='mep-src'>" + tx("أنت على المسار الصحيح، لا مهام معلّقة.", "You are on track — nothing pending.") + "</p>") + "</section>";
  }
  function vLearn() {
    var reqs = (cache.reqs || []).filter(function (r) { return r.kind === "course" && r.status !== "cancelled"; });
    var u = sess() || {}, acad = LS.get("meep:u:" + u.sub, null) || {};
    var mine = reqs.map(function (r) {
      return '<li class="stu-row"><div><strong>' + esc(courseName(r.details)) + '</strong><small>' + esc(when(r.created_at)) + "</small></div>" + statusPill(r.status) +
        (r.status === "approved" ? '<a class="mep-btn sm" href="' + startUrl(r.details) + '">' + tx("ابدأ", "Start") + "</a>" : "") + "</li>";
    }).join("") + (cache.enr || []).map(function (e) { return '<li class="stu-row"><div><strong>' + esc(e.courses ? e.courses.title : "") + "</strong><small>" + tx("دورة مفعّلة في الأكاديمية", "Active academy course") + "</small></div>" + statusPill("approved") + '<a class="mep-btn sm" href="../csca/#/course/' + esc(e.course_id) + '">' + tx("ادخل", "Open") + "</a></li>"; }).join("");
    var ac = (cache.acad || []).map(function (c) { var pc = c.total ? Math.round(c.done / c.total * 100) : 0;
      return '<li class="stu-row col"><div><strong>' + esc(L(c.title)) + "</strong><small>" + c.done + "/" + c.total + tx(" دروس مجتازة · ", " lessons passed · ") + pc + '%</small></div><div class="mep-progress"><i style="width:' + pc + '%"></i></div><a class="mep-btn sm" href="../academy/#/' + (c.last ? "l/" + esc(c.slug) + "/" + esc(c.last) : "c/" + esc(c.slug)) + '">' + tx("أكمل", "Continue") + "</a></li>"; }).join("");
    return '<section class="mep-section"><h3>' + ic("grad") + tx("أكاديمية الشرق الأوسط", "Middle East Academy") + "</h3>" + (ac ? '<ul class="stu-list">' + ac + "</ul>" : "<p class='mep-src'>" + tx("لم تبدأ أي دورة بعد.", "No course started yet.") + "</p>") + '<div class="stu-acts"><a class="mep-btn sm ghost" href="../academy/">' + tx("تصفّح الدورات", "Browse courses") + "</a></div></section>" +
      '<section class="mep-section"><h3>' + ic("book") + tx("دوراتي", "My courses") + "</h3>" + (mine ? '<ul class="stu-list">' + mine + "</ul>" : "<p class='mep-src'>" + tx("لم تسجّل في أي دورة بعد. اختر دورتك من الخطوات التالية.", "No courses yet — pick one below.") + "</p>") + "</section>" +
      pickerHtml() +
      '<section class="mep-section"><h3>' + ic("flask") + tx("تقدّمي في أكاديمية CSCA والاختبارات", "CSCA academy & tests progress") + '</h3><p class="stu-big">' + Object.keys(acad.ans || {}).length + " / " + D.stats.questions + "</p><p class='mep-src'>" + tx("سؤالًا حللته · ", "questions solved · ") + (acad.xp || 0) + ' XP</p><div class="stu-acts"><a class="mep-btn sm" href="../csca/">' + tx("تابع المذاكرة", "Continue studying") + '</a><a class="mep-btn sm ghost" href="../csca/#/mocks">' + tx("الاختبارات التجريبية", "Mock exams") + '</a><a class="mep-btn sm ghost" href="../explore/#/tests">' + tx("دليل الاختبارات", "Tests guide") + '</a><a class="mep-btn sm ghost" href="../csca/#/certs">' + tx("شهاداتي", "My certificates") + "</a></div></section>";
  }
  /* المحفوظات مصنّفة: منح · جامعات · تخصصات · دورات · أدلة (من مفضلة المنح، ومفضلة الدليل، وبطاقات الأشرطة) */
  var SAVED_CATS = [["sch", "award", "منح", "Scholarships"], ["uni", "landmark", "جامعات", "Universities"], ["maj", "grad", "تخصصات", "Majors"], ["crs", "book", "دورات", "Courses"], ["gui", "news", "أدلة", "Guides"]];
  function savedItems() {
    var favs = LS.get(key("mep-favs"), []), ex = LS.get(key("mep-ex-favs"), {}), rl = LS.get("mep-rl-fav", []), names = {}, out = [];
    D.opportunities.forEach(function (o) { names[o.id] = { n: o.name, p: "china-language.html#" + o.id }; });
    D.compare.forEach(function (c) { names[c.id] = { n: c.name, p: c.page }; });
    favs.forEach(function (id) { var n = names[id]; if (n) out.push({ c: "sch", t: L(n.n), h: n.p, del: "unfav", k: id }); });
    Object.keys(ex).forEach(function (k) {
      var p = k.split(":"), kind = p[0], slug = p.slice(1).join(":"), ttl = cache.exTitles[k];
      var c = { scholarship: "sch", university: "uni", destination: "uni", major: "maj", course: "crs", academy: "crs", language: "crs", test: "crs" }[kind] || "gui";
      var sec = { scholarship: "scholarships", university: "universities", course: "courses", major: "majors", test: "tests", job: "jobs", service: "services", language: "languages", article: "articles", ai: "ai", destination: "cities" }[kind] || "articles";
      var h = kind === "academy" ? "../academy/#/c/" + encodeURIComponent(slug) : kind === "course" ? "../academy/#/x/" + encodeURIComponent(slug) : "../explore/#/" + sec + "/" + encodeURIComponent(slug);
      out.push({ c: c, t: ttl ? L(ttl) : slug.replace(/-/g, " "), h: h, del: "unexfav", k: k });
    });
    (Array.isArray(rl) ? rl : []).forEach(function (k) {
      var p = k.split(":"), kind = p[0], id = p.slice(1).join(":"), f = kind === "featured" && (D.featured && D.featured.items || []).filter(function (x) { return String(x.id) === id; })[0];
      if (kind === "featured") out.push({ c: "sch", t: f ? L(f.name) : id, h: f ? "../" + f.page : "index.html", del: "unrl", k: k });
      else out.push({ c: kind === "major" ? "maj" : "gui", t: id.replace(/-/g, " "), h: kind === "major" ? "../majors/" : "../index.html", del: "unrl", k: k });
    });
    return out;
  }
  function savedCount() { return savedItems().length; }
  function vSaved() {
    var all = savedItems(), cat = LS.get("mep-saved-cat", "all"), by = {};
    all.forEach(function (x) { by[x.c] = (by[x.c] || 0) + 1; });
    if (cat !== "all" && !by[cat]) cat = "all";
    var list = all.filter(function (x) { return cat === "all" || x.c === cat; });
    var chips = '<nav class="stu-chips" aria-label="' + tx("التصنيفات", "Categories") + '"><button type="button" data-savedcat="all" class="' + (cat === "all" ? "on" : "") + '">' + tx("الكل", "All") + " <em>" + all.length + "</em></button>" +
      SAVED_CATS.map(function (c) { return '<button type="button" data-savedcat="' + c[0] + '" class="' + (cat === c[0] ? "on" : "") + '">' + ic(c[1]) + esc(tx(c[2], c[3])) + " <em>" + (by[c[0]] || 0) + "</em></button>"; }).join("") + "</nav>";
    if (!all.length) return '<section class="mep-section stu-empty">' + ic("heart") + "<h3>" + tx("لا توجد محفوظات بعد", "Nothing saved yet") + "</h3><p>" + tx("اضغط ♡ على أي منحة أو جامعة أو تخصص أو دورة لتجدها هنا، حتى بدون تسجيل الدخول. عند دخولك تُنقل إلى حسابك تلقائيًا.", "Tap ♡ on any scholarship, university, major or course to keep it here — even without signing in. It moves to your account when you sign in.") +
      '</p><div class="stu-acts"><a class="mep-btn" href="index.html">' + tx("تصفّح المنح", "Browse scholarships") + '</a><a class="mep-btn ghost" href="../academy/">' + tx("تصفّح الدورات", "Browse courses") + "</a></div></section>";
    return chips + '<section class="mep-section"><ul class="stu-list">' + list.map(function (x) {
      var c = SAVED_CATS.filter(function (y) { return y[0] === x.c; })[0];
      return '<li class="stu-row"><a href="' + esc(x.h) + '">' + ic(c[1]) + " " + esc(x.t) + '</a><button type="button" class="mep-btn sm ghost" data-' + x.del + '="' + esc(x.k) + '" aria-label="' + tx("حذف من المحفوظات", "Remove") + '">' + tx("حذف", "Remove") + "</button></li>";
    }).join("") + "</ul></section>";
  }
  function vCerts() {
    var cs = cache.certs;
    if (cs == null) return '<section class="mep-section"><p class="mep-src">' + tx("جارٍ التحميل...", "Loading...") + "</p></section>";
    if (!cs.length) return '<section class="mep-section stu-empty">' + ic("award") + "<h3>" + tx("لا شهادات بعد", "No certificates yet") + "</h3><p>" + tx("أكمل دورة في أكاديمية الشرق الأوسط، واجتز الاختبار النهائي بنسبة 80% على الأقل، وسلّم المشروع التطبيقي، لتحصل على شهادة إتمام قابلة للتحقق.", "Complete an academy course, score 80%+ in the final exam and submit the project to earn a verifiable completion certificate.") + '</p><a class="mep-btn" href="../academy/">' + tx("ابدأ دورة", "Start a course") + "</a></section>";
    return '<section class="mep-section"><ul class="stu-list">' + cs.map(function (c) {
      var slug = c.academy_courses && c.academy_courses.slug;
      return '<li class="stu-row col"><div><strong>' + esc(L(c.course_title)) + "</strong><small dir=\"ltr\">" + esc(c.serial) + "</small><small>" + esc(when(c.issued_at)) + " · " + c.score + "% · " + c.hours + tx(" ساعات", " hours") + (c.revoked ? " · " + tx("ملغاة", "revoked") : "") + '</small></div><div class="stu-acts">' +
        (slug && !c.revoked ? '<a class="mep-btn sm" href="../academy/#/cert/' + esc(slug) + '">' + tx("عرض وتحميل PDF", "View & download PDF") + "</a>" : "") + '<a class="mep-btn sm ghost" href="../academy/verify.html?id=' + esc(c.serial) + '" target="_blank" rel="noopener">' + tx("رابط التحقق", "Verification link") + "</a></div></li>";
    }).join("") + '</ul><p class="mep-src">' + tx("شهادات إتمام صادرة عن المنصة، وليست اعتمادًا من جهة خارجية.", "Platform completion certificates, not external accreditation.") + "</p></section>";
  }
  function statusPill(s) { var m = { pending: ["قيد المراجعة", "Pending"], approved: ["مقبول", "Approved"], rejected: ["مرفوض", "Declined"], cancelled: ["ملغى", "Cancelled"] }[s] || [s, s]; return '<span class="stu-pill s-' + esc(s) + '">' + esc(tx(m[0], m[1])) + "</span>"; }
  function vMessages() {
    var ms = cache.msgs || [];
    return '<section class="mep-section stu-chat"><h3>' + ic("msg") + tx("التواصل مع إدارة المنصة", "Contact the platform team") + '</h3><div class="stu-thread" id="stuThread">' +
      (ms.length ? ms.map(function (m) { return '<div class="stu-bub' + (m.from_admin ? " adm" : "") + '"><p>' + esc(m.body) + "</p><time>" + (m.from_admin ? tx("الإدارة · ", "Team · ") : "") + esc(when(m.created_at)) + "</time></div>"; }).join("") : "<p class='mep-src'>" + tx("اكتب سؤالك وستصلك الإجابة هنا مع إشعار.", "Write your question; the reply arrives here with a notification.") + "</p>") +
      '</div><form id="msgForm" class="stu-send"><textarea name="body" maxlength="2000" rows="2" required placeholder="' + tx("اكتب رسالتك...", "Write your message...") + '"></textarea><button class="mep-btn" ' + (busy ? "disabled" : "") + ">" + ic("send") + tx("إرسال", "Send") + "</button></form></section>";
  }
  function vServices() {
    var reqs = cache.reqs || [];
    var opts = D.compare.map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(L(c.name)) + "</option>"; }).join("");
    return '<section class="mep-section"><h3>' + ic("clip") + tx("طلباتي", "My requests") + "</h3>" +
      (reqs.length ? '<ul class="stu-list">' + reqs.map(function (r) {
        var d = r.details || {}, name = r.kind === "course" ? courseName(d) : r.kind === "scholarship" ? (d.name || "") : (d.service || "");
        return '<li class="stu-row"><div><strong>' + esc({ course: tx("تسجيل دورة", "Course enrollment"), scholarship: tx("منحة", "Scholarship"), service: tx("خدمة تعليمية", "Education service") }[r.kind]) + " — " + esc(name) + "</strong><small>" + esc(when(r.created_at)) + (r.admin_note ? " · " + esc(r.admin_note) : "") + "</small></div>" + statusPill(r.status) +
          (r.status === "pending" ? '<button type="button" class="mep-btn sm ghost" data-cancel="' + r.id + '">' + tx("إلغاء", "Cancel") + "</button>" : "") + "</li>";
      }).join("") + "</ul>" : "<p class='mep-src'>" + tx("لا توجد طلبات بعد.", "No requests yet.") + "</p>") + "</section>" +
      '<section class="mep-section"><h3>' + ic("buoy") + tx("طلب جديد", "New request") + '</h3><form id="reqForm" class="stu-form">' +
      '<label>' + tx("نوع الطلب", "Request type") + '<select name="kind"><option value="scholarship">' + tx("مساعدة في التقديم على منحة", "Help applying for a scholarship") + '</option><option value="service">' + tx("خدمة تعليمية أخرى", "Other education service") + "</option></select></label>" +
      '<label data-for="scholarship">' + tx("المنحة", "Scholarship") + '<select name="sch">' + opts + "</select></label>" +
      '<label data-for="service" hidden>' + tx("الخدمة", "Service") + '<select name="service"><option>' + tx("مراجعة ملف المنحة", "Scholarship file review") + "</option><option>" + tx("ترجمة وتصديق الوثائق", "Document translation & attestation") + "</option><option>" + tx("كتابة خطاب الدافع / خطة الدراسة", "Motivation letter / study plan") + "</option><option>" + tx("استشارة اختيار التخصص والجامعة", "Major & university advice") + "</option></select></label>" +
      '<label>' + tx("تفاصيل (اختياري)", "Details (optional)") + '<textarea name="note" maxlength="600" rows="3"></textarea></label><button class="mep-btn" ' + (busy ? "disabled" : "") + ">" + tx("إرسال الطلب", "Submit request") + "</button></form></section>";
  }
  function vJourney() {
    var reqs = cache.reqs || [], j = LS.get(key("mep-journey"), {}), checks = LS.get(key("mep-checks"), {});
    var nChecks = Object.keys(checks).filter(function (k) { return checks[k]; }).length;
    var steps = [
      ["acc", tx("إنشاء الحساب", "Create your account"), true],
      ["path", tx("اختيار المسار والدورة", "Choose your path & course"), reqs.some(function (r) { return r.kind === "course"; })],
      ["save", tx("حفظ المنح المناسبة", "Shortlist scholarships"), savedCount() > 0],
      ["file", tx("تجهيز الأوراق", "Prepare documents"), nChecks >= 5, nChecks + " " + tx("بند مكتمل", "items done")],
      ["req", tx("إرسال طلب التقديم", "Submit an application request"), reqs.some(function (r) { return r.kind !== "course" && r.status !== "cancelled"; })],
      ["applied", tx("قدّمت رسميًا على المنحة", "Applied officially"), !!j.applied, null, true],
      ["accepted", tx("حصلت على القبول", "Got accepted"), !!j.accepted, null, true],
      ["travel", tx("السفر وبدء الدراسة", "Travel & start studying"), !!j.travel, null, true]
    ];
    var done = steps.filter(function (s) { return s[2]; }).length;
    return '<section class="mep-section"><h3>' + ic("route") + tx("مراحل الإنجاز والتقديم", "Milestones") + '</h3><div class="mep-progress"><i style="width:' + Math.round(done / steps.length * 100) + '%"></i></div><p class="mep-src">' + done + " / " + steps.length + '</p><ol class="stu-journey">' +
      steps.map(function (s) { return '<li class="' + (s[2] ? "done" : "") + '"><span class="dot"></span><div><strong>' + esc(s[1]) + "</strong>" + (s[3] ? "<small>" + esc(s[3]) + "</small>" : "") + (s[4] ? '<label class="stu-chk"><input type="checkbox" data-jr="' + s[0] + '"' + (s[2] ? " checked" : "") + "> " + tx("تم", "Done") + "</label>" : "") + "</div></li>"; }).join("") + "</ol></section>";
  }
  var NF = { kind: "", prio: "" };
  function vNotifs() {
    var all = cache.ntf || [], rows = all.filter(function (n) { return (!NF.kind || n.kind === NF.kind) && (!NF.prio || n.priority === NF.prio); });
    var kinds = Object.keys(KINDS).filter(function (k) { return all.some(function (n) { return n.kind === k; }); });
    var push = "Notification" in window ? Notification.permission : "unsupported";
    return '<section class="mep-section"><div class="stu-ntf-bar"><div class="stu-chips"><button type="button" data-nk="" class="' + (NF.kind ? "" : "on") + '">' + tx("الكل", "All") + "</button>" +
      kinds.map(function (k) { return '<button type="button" data-nk="' + k + '" class="' + (NF.kind === k ? "on" : "") + '">' + esc(tx(KINDS[k][0], KINDS[k][1])) + "</button>"; }).join("") +
      '<button type="button" data-np="high" class="' + (NF.prio ? "on" : "") + '">' + tx("المهمة فقط", "Important only") + "</button></div>" +
      (unread() ? '<button type="button" class="mep-btn sm ghost" id="readAll">' + tx("تحديد الكل كمقروء", "Mark all as read") + "</button>" : "") + "</div>" +
      (push === "default" ? '<div class="stu-push"><span>' + ic("bell") + tx("فعّل تنبيهات الجهاز لتصلك المنح والمواعيد فور نشرها.", "Turn on device alerts for new scholarships and deadlines.") + '</span><button type="button" class="mep-btn sm" id="pushOn">' + tx("تفعيل", "Enable") + "</button></div>" : "") +
      (rows.length ? rows.map(ntfCard).join("") : "<p class='mep-src'>" + tx("لا توجد إشعارات.", "No notifications.") + "</p>") + "</section>";
  }
  function vSettings() {
    var u = sess() || {}, p = LS.get("mep-prefs", {}), perm = "Notification" in window ? Notification.permission : "unsupported";
    var rich = SP && profile && profile.__v1;
    return (rich ? SP.settingsHtml(C()) : "") + '<section class="mep-section"><h3>' + ic("user") + tx("الحساب", "Account") + "</h3>" + (rich ? "" : '<form id="nameForm" class="stu-form"><label>' + tx("الاسم الكامل", "Full name") + '<input name="full_name" maxlength="120" value="' + esc(u.name || "") + '" required></label><label>' + tx("البريد الإلكتروني", "Email") + '<input value="' + esc(user.email || "") + '" disabled dir="ltr"></label><button class="mep-btn sm">' + tx("حفظ", "Save") + "</button></form>") +
      '<form id="pwForm" class="stu-form"><label>' + tx("كلمة مرور جديدة", "New password") + '<input name="password" type="password" minlength="8" autocomplete="new-password" required></label><button class="mep-btn sm ghost">' + tx("تغيير كلمة المرور", "Change password") + "</button></form></section>" +
      '<section class="mep-section"><h3>' + ic("sliders") + tx("التفضيلات", "Preferences") + '</h3><div class="stu-form">' +
      '<label class="stu-chk"><input type="checkbox" data-theme-t' + (document.documentElement.getAttribute("data-theme") === "dark" ? " checked" : "") + "> " + tx("الوضع الليلي", "Dark mode") + "</label>" +
      '<label class="stu-chk"><input type="checkbox" data-lang-t' + (EN ? " checked" : "") + "> English</label>" +
      '<label class="stu-chk"><input type="checkbox" data-push-t' + (perm === "granted" && p.push !== false ? " checked" : "") + (perm === "denied" || perm === "unsupported" ? " disabled" : "") + "> " + tx("تنبيهات الجهاز (Push)", "Device alerts (push)") + (perm === "denied" ? " — " + tx("محظورة من إعدادات المتصفح", "blocked in browser settings") : "") + "</label>" +
      Object.keys(KINDS).filter(function (k) { return k !== "request" && k !== "message"; }).map(function (k) { return '<label class="stu-chk"><input type="checkbox" data-mute="' + k + '"' + ((p.mute || {})[k] ? "" : " checked") + "> " + tx("إشعارات ", "Notify: ") + esc(tx(KINDS[k][0], KINDS[k][1])) + "</label>"; }).join("") +
      '</div></section><section class="mep-section"><h3>' + ic("info") + tx("الخصوصية", "Privacy") + "</h3><p class='mep-src'>" + tx("تُحفظ محفوظاتك وتقدّمك في حسابك ولا يراها غيرك. لطلب حذف الحساب وبياناته راسل الإدارة من «مراسلاتي».", "Your saved items and progress are stored in your account and visible only to you. To delete your account and data, message the team from Messages.") +
      '</p><button type="button" class="mep-btn ghost" id="outBtn">' + ic("logout") + tx("تسجيل الخروج", "Sign out") + "</button></section>";
  }

  /* ---------- أدوات المشرف ---------- */
  function vAdmin() {
    var A = cache.admin; if (!A) return '<section class="mep-section"><p class="mep-src">' + tx("جارٍ التحميل...", "Loading...") + "</p></section>";
    var who = function (id) { var p = A.people[id]; return p ? (p.full_name || p.email) : id.slice(0, 8); };
    var threads = {}; A.msgs.forEach(function (m) { threads[m.user_id] = m; });
    return '<p class="stu-acts"><a class="mep-btn" href="../academy/admin.html">' + ic("library") + tx("إدارة الأكاديمية: الدورات والأسئلة والشهادات", "Academy admin: courses, questions, certificates") + "</a></p>" + (SP ? SP.adminHtml(C()) : "") +
      '<section class="mep-section"><h3>' + ic("clip") + tx("طلبات قيد المراجعة", "Pending requests") + " (" + A.reqs.length + ")</h3>" +
      (A.reqs.length ? '<ul class="stu-list">' + A.reqs.map(function (r) { var d = r.details || {}; return '<li class="stu-row col"><div><strong>' + esc(who(r.user_id)) + " — " + esc(r.kind === "course" ? courseName(d) : d.name || d.service || "") + "</strong><small>" + esc(when(r.created_at)) + (d.note ? " · " + esc(d.note) : "") + '</small></div><input data-note="' + r.id + '" maxlength="300" placeholder="' + tx("ملاحظة للطالب (اختياري)", "Note to student (optional)") + '"><div class="stu-acts"><button type="button" class="mep-btn sm" data-decide="' + r.id + '" data-s="approved">' + tx("قبول", "Approve") + '</button><button type="button" class="mep-btn sm ghost" data-decide="' + r.id + '" data-s="rejected">' + tx("رفض", "Decline") + "</button></div></li>"; }).join("") + "</ul>" : "<p class='mep-src'>" + tx("لا طلبات معلّقة.", "Nothing pending.") + "</p>") + "</section>" +
      '<section class="mep-section"><h3>' + ic("msg") + tx("مراسلات الطلاب", "Student messages") + "</h3>" +
      (Object.keys(threads).length ? '<ul class="stu-list">' + Object.keys(threads).sort(function (a, b) { return threads[a].created_at < threads[b].created_at ? 1 : -1; }).map(function (id) { var m = threads[id]; return '<li class="stu-row col"><div><strong>' + esc(who(id)) + (m.from_admin ? "" : ' <span class="stu-pill s-pending">' + tx("بانتظار الرد", "Awaiting reply") + "</span>") + "</strong><small>" + esc(m.body.slice(0, 140)) + '</small></div><form class="stu-send" data-reply="' + id + '"><textarea name="body" rows="1" maxlength="2000" required></textarea><button class="mep-btn sm">' + tx("رد", "Reply") + "</button></form></li>"; }).join("") + "</ul>" : "<p class='mep-src'>" + tx("لا مراسلات.", "No messages.") + "</p>") + "</section>" +
      vPush() +
      '<section class="mep-section"><h3>' + ic("megaphone") + tx("نشر إشعار لكل الطلاب", "Broadcast a notification") + '</h3><form id="ntfForm" class="stu-form"><label>' + tx("النوع", "Type") + '<select name="kind">' + Object.keys(KINDS).filter(function (k) { return k !== "request" && k !== "message"; }).map(function (k) { return '<option value="' + k + '">' + esc(tx(KINDS[k][0], KINDS[k][1])) + "</option>"; }).join("") + '</select></label><label>' + tx("الأهمية", "Priority") + '<select name="priority"><option value="normal">' + tx("عادية", "Normal") + '</option><option value="high">' + tx("مهمة", "High") + '</option><option value="low">' + tx("منخفضة", "Low") + '</option></select></label><label>' + tx("العنوان بالعربية", "Title (Arabic)") + '<input name="ar" required maxlength="160"></label><label>' + tx("العنوان بالإنجليزية", "Title (English)") + '<input name="en" maxlength="160" dir="ltr"></label><label>' + tx("التفاصيل", "Details") + '<textarea name="body" maxlength="600" rows="2"></textarea></label><label>' + tx("الرابط (اختياري)", "Link (optional)") + '<input name="url" dir="ltr" placeholder="https://… / explore/#/scholarships/…"></label><label>' + tx("موعد الإغلاق (اختياري)", "Deadline (optional)") + '<input name="deadline" type="date"></label>' + (PS && PS.ready ? '<label class="stu-chk"><input type="checkbox" name="devices" checked> ' + tx("أرسله أيضًا إلى أجهزة الطلاب", "Also send it to student devices") + " (" + PS.total + ")</label>" : "") + '<button class="mep-btn">' + tx("نشر", "Publish") + "</button></form><p class='mep-src'>" + tx("تُنشأ الإشعارات تلقائيًا أيضًا عند نشر منحة أو دورة أو اختبار جديد في قاعدة البيانات.", "Notifications are also created automatically when a new scholarship, course or test is published.") + "</p></section>";
  }
  /* إشعارات أجهزة الطلاب: الأعداد من push_stats، والإرسال من دالة الخادم push */
  var PS = null, PSE = false;
  function loadPush() { return sb.rpc("push_stats").then(function (r) { PSE = !!r.error; PS = r.error ? null : r.data; }, function () { PSE = true; }); }
  function vPush() {
    var h = '<section class="mep-section" id="pushBox"><h3>' + ic("bell") + tx("إشعارات أجهزة الطلاب", "Student device notifications") + "</h3>";
    if (!PS) return h + '<p class="mep-src">' + (PSE ? tx("لم يُجهّز الخادم بعد: شغّل ملف supabase_push.sql في Supabase.", "The server is not ready: run supabase_push.sql in Supabase.") : tx("جارٍ التحميل...", "Loading...")) + "</p></section>";
    if (!PS.ready) return h + "<p>" + tx("قاعدة البيانات جاهزة. بعد نشر دالة push اضغط الزر مرة واحدة.", "The database is ready. Once the push function is deployed, press this once.") + '</p><button type="button" class="mep-btn" id="pushSetup">' + tx("تشغيل الإشعارات", "Switch on notifications") + "</button></section>";
    var p = PS.platforms || {}, nm = { android: tx("أندرويد", "Android"), ios: tx("آيفون", "iPhone"), desktop: tx("حاسوب", "Desktop"), other: tx("أخرى", "Other") };
    return h + "<p><strong>" + PS.total + "</strong> " + tx("جهازًا يستقبل الإشعارات", "devices receive notifications") + (PS.total ? " · " + Object.keys(p).map(function (k) { return nm[k] + " " + p[k]; }).join(" · ") : "") + "</p>" +
      (PS.log.length ? '<ul class="stu-list">' + PS.log.map(function (x) { return '<li class="stu-row"><div><strong>' + esc((x.title || {}).ar || "") + "</strong><small>" + esc(when(x.started_at)) + " · " + tx("أُرسل إلى ", "Sent to ") + x.sent + (x.failed ? " · " + tx("تعذّر ", "Failed ") + x.failed : "") + "</small></div>" + (x.done_at ? "" : '<button type="button" class="mep-btn sm" data-push="' + x.id + '">' + tx("أكمل الإرسال", "Resume") + "</button>") + "</li>"; }).join("") + "</ul>" : "") + "</section>";
  }
  function pushCall(body) { return sb.functions.invoke("push", { body: body }).then(function (r) { if (r.error || !r.data || r.data.error) throw new Error((r.data && r.data.error) || (r.error && r.error.message) || "push"); return r.data; }); }
  function pushSend(id) {
    var step = function () { return pushCall({ action: "send", id: id }).then(function (d) { return d.more ? step() : d; }); };
    return step().then(function (d) { toast(tx("وصل الإشعار إلى خدمة الإرسال لعدد ", "Handed to the push service for ") + d.sent + tx(" من الأجهزة.", " devices.") + (d.failed ? " " + tx("تعذّر: ", "Failed: ") + d.failed : "")); },
      function (e) { toast(tx("نُشر الإشعار داخل المنصة، لكن الإرسال إلى الأجهزة لم يكتمل: ", "Published on the platform, but sending to devices did not finish: ") + e.message, true); }).then(loadPush).then(draw);
  }
  function loadAdmin() {
    return Promise.all([Promise.all([SP ? SP.adminLoad(C()) : 0, loadPush()]),
      sb.from("student_requests").select("*").eq("status", "pending").order("created_at").limit(200),
      sb.from("student_messages").select("*").order("created_at").limit(1000),
      sb.from("profiles").select("id,email,full_name").limit(5000)
    ]).then(function (r) { r = r.slice(1); var ppl = {}; (r[2].data || []).forEach(function (p) { ppl[p.id] = p; }); cache.admin = { reqs: r[0].data || [], msgs: r[1].data || [], people: ppl }; });
  }

  /* ---------- الدخول ---------- */
  function pwInput(n, ac, ph) { return '<span class="stu-pw"><input name="' + n + '" type="password" minlength="8" autocomplete="' + ac + '" required' + (ph ? ' placeholder="' + ph + '"' : "") + '><button type="button" data-pwtoggle aria-label="' + tx("إظهار كلمة المرور", "Show password") + '">' + tx("إظهار", "Show") + "</button></span>"; }
  /* رمز OTP للتسجيل: مهلة إعادة الإرسال 60 ث، وقفل 15 دقيقة بعد 5 محاولات خاطئة (والحدود الفعلية للإرسال والصلاحية تُفرض في إعدادات Supabase Auth) */
  function otp() { return LS.get("mep-otp", {}) || {}; }
  function otpSet(o) { LS.set("mep-otp", Object.assign(otp(), o)); }
  var otpTick = null;
  function otpTimer() { clearInterval(otpTick); if (mode !== "verify") return; otpTick = setInterval(function () { var b = $("[data-otpresend]"); if (mode !== "verify" || !b) return clearInterval(otpTick); var cd = Math.max(0, Math.ceil((otp().sent + 60000 - Date.now()) / 1000)); b.disabled = cd > 0; b.textContent = cd ? tx("إعادة الإرسال بعد " + cd + " ث", "Resend in " + cd + "s") : tx("إعادة إرسال الرمز", "Resend code"); if (!cd) clearInterval(otpTick); }, 1000); }
  function authHtml() {
    var reset = mode === "reset", f = mode === "forgot", reg = mode === "register", ver = mode === "verify", cd = ver ? Math.max(0, Math.ceil((otp().sent + 60000 - Date.now()) / 1000)) : 0;
    return '<section class="mep-section stu-auth"><h3>' + ic("user") + (ver ? tx("تأكيد البريد الإلكتروني", "Verify your email") : reset ? tx("تعيين كلمة مرور جديدة", "Set a new password") : f ? tx("استعادة كلمة المرور", "Reset your password") : reg ? tx("إنشاء حساب طالب", "Create a student account") : tx("تسجيل دخول الطلاب", "Student sign-in")) + "</h3>" +
      (reset || f || ver ? "" : '<div class="stu-tabs2"><button type="button" data-mode="login" class="' + (reg ? "" : "on") + '">' + tx("دخول", "Sign in") + '</button><button type="button" data-mode="register" class="' + (reg ? "on" : "") + '">' + tx("حساب جديد", "Register") + "</button></div>") +
      (reset || f || ver ? "" : '<div id="gbtn" class="stu-g"></div><div class="stu-or"><span>' + tx("أو بالبريد الإلكتروني", "or with email") + "</span></div>") +
      '<form id="authForm" class="stu-form">' + (reg ? '<label>' + tx("الاسم الكامل", "Full name") + '<input name="full_name" maxlength="120" autocomplete="name" required></label>' : "") +
      (reset || ver ? "" : '<label>' + tx("البريد الإلكتروني", "Email") + '<input name="email" type="email" dir="ltr" autocomplete="email" required></label>') +
      (f || ver ? "" : '<label>' + tx("كلمة المرور", "Password") + pwInput("password", reg || reset ? "new-password" : "current-password", tx("٨ أحرف على الأقل", "At least 8 characters")) + "</label>") +
      (reg || reset ? '<label>' + tx("تأكيد كلمة المرور", "Confirm password") + pwInput("password2", "new-password", "") + "</label>" : "") +
      (ver ? '<p class="mep-src">' + tx("أرسلنا رمزًا من 6 أرقام إلى ", "We sent a 6-digit code to ") + '<b dir="ltr">' + esc(otp().email || "") + "</b>. " + tx("اكتبه هنا لتفعيل حسابك.", "Enter it to activate your account.") + '</p><label class="stu-otp">' + tx("رمز التحقق", "Verification code") + '<input name="token" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="one-time-code" required></label>' : "") +
      '<button class="mep-btn"' + (busy || !sb ? " disabled" : "") + ">" + (busy ? tx("جارٍ التنفيذ...", "Please wait...") : ver ? tx("تأكيد", "Verify") : reset ? tx("حفظ كلمة المرور", "Save password") : f ? tx("إرسال رابط الاستعادة", "Send reset link") : reg ? tx("إنشاء الحساب", "Create account") : tx("دخول", "Sign in")) + "</button>" +
      (ver ? '<button type="button" class="stu-link" data-otpresend' + (cd ? " disabled" : "") + ">" + (cd ? tx("إعادة الإرسال بعد " + cd + " ث", "Resend in " + cd + "s") : tx("إعادة إرسال الرمز", "Resend code")) + '</button><button type="button" class="stu-link" data-mode="register">' + tx("تغيير البريد", "Use another email") + "</button>" : "") +
      (mode === "login" ? '<button type="button" class="stu-link" data-mode="forgot">' + tx("نسيت كلمة المرور؟", "Forgot password?") + "</button>" : f ? '<button type="button" class="stu-link" data-mode="login">' + tx("العودة لتسجيل الدخول", "Back to sign in") + "</button>" : "") +
      "</form>" + (msg ? '<p class="stu-msg ' + msg[0] + '" role="status">' + esc(msg[1]) + "</p>" : "") +
      "<p class='mep-src'>" + tx("حساب واحد يعمل في المنصة وأكاديمية CSCA، ويحفظ محفوظاتك وتقدّمك وتفضيلاتك.", "One account for the platform and the CSCA academy; it keeps your saved items, progress and preferences.") + "</p></section>";
  }
  function googleBtn() {
    var el = $("#gbtn"); if (!el) return;
    if (!GCID || !sb) { el.remove(); return; }
    var init = function () {
      google.accounts.id.initialize({ client_id: GCID, ux_mode: "popup", auto_select: false, callback: function (r) {
        busy = true; draw();
        sb.auth.signInWithIdToken({ provider: "google", token: r.credential }).then(function (x) { busy = false; if (x.error) { msg = ["err", x.error.message]; draw(); } });
      } });
      google.accounts.id.renderButton(el, { theme: "outline", size: "large", shape: "pill", text: "continue_with", locale: EN ? "en" : "ar", width: Math.min(320, el.clientWidth || 300) });
    };
    if (window.google && google.accounts) init();
    else { var s = document.createElement("script"); s.src = "https://accounts.google.com/gsi/client"; s.async = true; s.onload = init; document.head.appendChild(s); }
  }
  function onAuthSubmit(f) {
    var fd = new FormData(f), email = String(fd.get("email") || "").trim().toLowerCase(), pw = String(fd.get("password") || ""), back = location.origin + location.pathname;
    if ((mode === "register" || mode === "reset") && pw !== String(fd.get("password2") || "")) { msg = ["err", tx("كلمتا المرور غير متطابقتين.", "Passwords do not match.")]; return draw(); }
    if (mode === "verify") {
      var o = otp(); if (o.lock > Date.now()) { msg = ["err", tx("محاولات كثيرة. حاول بعد ", "Too many attempts. Try again in ") + Math.ceil((o.lock - Date.now()) / 60000) + tx(" دقيقة.", " min.")]; return draw(); }
      busy = true; msg = null; draw();
      return sb.auth.verifyOtp({ email: o.email, token: String(fd.get("token") || "").trim(), type: "signup" }).then(function (r) {
        busy = false;
        if (r.error) { var n = (o.fails || 0) + 1; otpSet(n >= 5 ? { fails: 0, lock: Date.now() + 15 * 60000 } : { fails: n }); msg = ["err", n >= 5 ? tx("أدخلت رمزًا خاطئًا 5 مرات. انتظر 15 دقيقة ثم اطلب رمزًا جديدًا.", "5 wrong codes. Wait 15 minutes, then request a new code.") : tx("الرمز غير صحيح أو انتهت صلاحيته.", "The code is wrong or expired.") + " (" + (5 - n) + tx(" محاولات متبقية)", " attempts left)")]; }
        else { try { localStorage.removeItem("mep-otp"); } catch (x) {} mode = "login"; msg = ["ok", tx("تم تأكيد بريدك ✓", "Email verified ✓")]; }
        draw();
      });
    }
    busy = true; msg = null; draw();
    var p = mode === "reset" ? sb.auth.updateUser({ password: pw })
      : mode === "forgot" ? sb.auth.resetPasswordForEmail(email, { redirectTo: back })
      : mode === "register" ? sb.auth.signUp({ email: email, password: pw, options: { data: { full_name: String(fd.get("full_name") || "").trim() }, emailRedirectTo: location.origin + location.pathname } })
      : sb.auth.signInWithPassword({ email: email, password: pw });
    p.then(function (r) {
      busy = false;
      if (r.error && mode === "login" && /confirm/i.test(r.error.message)) { otpSet({ email: email, sent: 0, fails: 0 }); mode = "verify"; msg = ["err", tx("بريدك غير مؤكَّد بعد. اطلب رمزًا جديدًا ثم أدخله.", "Your email is not verified yet. Request a code and enter it.")]; }
      else if (r.error) msg = ["err", r.error.message];
      else if (mode === "forgot") { msg = ["ok", tx("إذا كان البريد مسجّلًا ستصلك رسالة لاستعادة كلمة المرور.", "If that email is registered, a reset link is on its way.")]; mode = "login"; }
      else if (mode === "register" && !r.data.session) { LS.set("mep-otp", { email: email, sent: Date.now(), fails: 0 }); msg = ["ok", tx("أرسلنا رمز التحقق إلى بريدك.", "We emailed you a verification code.")]; mode = "verify"; }
      else if (mode === "reset") { msg = ["ok", tx("تم تغيير كلمة المرور.", "Password updated.")]; mode = "login"; history.replaceState(null, "", "#summary"); }
      draw();
    });
  }

  /* ---------- العرض ---------- */
  function tab() { var h = (location.hash || "").slice(1); return TABS.some(function (x) { return x[0] === h; }) || (h === "admin" && isAdmin()) ? h : "summary"; }
  function view(k) { return { summary: vSummary, learn: vLearn, certs: vCerts, saved: vSaved, messages: vMessages, services: vServices, journey: vJourney, notifs: vNotifs, settings: vSettings, admin: vAdmin }[k](); }
  function draw() {
    var main = $("#stuMain"); if (!main) return;
    if (!ready) { main.innerHTML = '<p class="mep-src stu-wait">' + tx("جارٍ التحقق من حسابك...", "Checking your account...") + "</p>"; return; }
    var k = tab(), u = sess();
    if (!user || mode === "reset") {
      var pub = PUBLIC_TABS[k] && mode !== "reset";
      main.innerHTML = authHtml() + (pub ? view(k) : "");
      googleBtn(); otpTimer(); return;
    }
    var tabs = TABS.concat(isAdmin() ? [["admin", "users", "الإدارة", "Admin"]] : []);
    main.innerHTML = '<section class="stu-head"><div class="stu-av">' + ((profile && profile.avatar_url) || (u && u.picture) ? '<img src="' + esc((profile && profile.avatar_url) || u.picture) + '" alt="" referrerpolicy="no-referrer">' : esc(String((u && u.name) || user.email || "?").charAt(0).toUpperCase())) + "</div><div><h2>" + tx("أهلًا، ", "Hi, ") + esc((profile && profile.full_name) || (u ? u.name : user.email)) + '</h2><small dir="ltr">' + esc(user.email || "") + "</small></div></section>" +
      '<nav class="stu-tabs" aria-label="' + tx("أقسام لوحتي", "Dashboard sections") + '">' + tabs.map(function (x) {
        var b = x[0] === "notifs" && unread() ? '<em class="stu-badge">' + unread() + "</em>" : "";
        return '<a href="#' + x[0] + '" class="' + (x[0] === k ? "on" : "") + '"' + (x[0] === k ? ' aria-current="page"' : "") + ">" + ic(x[1]) + "<span>" + esc(tx(x[2], x[3])) + "</span>" + b + "</a>";
      }).join("") + "</nav>" + '<div class="stu-body">' + view(k) + "</div>";
    var cur = $(".stu-tabs a.on"); if (cur && cur.scrollIntoView) try { cur.scrollIntoView({ block: "nearest", inline: "center" }); } catch (e) {}
    var th = $("#stuThread"); if (th) th.scrollTop = th.scrollHeight;
  }
  function refreshUser() {
    var jobs = [loadNotifs()];
    if (user) jobs.push(loadReqs(), loadMsgs(), loadEnr(), loadAcad());
    if (user && SP) jobs.push(SP.load(C()), SP.loadSch(C()));
    if (isAdmin() && tab() === "admin") jobs.push(loadAdmin());
    return Promise.all(jobs.map(function (p) { return p.catch(function (e) { console.warn(e); }); })).then(draw);
  }
  function exTitles() {
    var ex = Object.keys(LS.get(key("mep-ex-favs"), {})).filter(function (k) { return !cache.exTitles[k]; });
    if (!ex.length || !SB_URL) return;
    var or = ex.slice(0, 60).map(function (k) { var p = k.split(":"); return "and(kind.eq." + encodeURIComponent(p[0]) + ",slug.eq." + encodeURIComponent(p.slice(1).join(":")) + ")"; }).join(",");
    fetch(SB_URL + "/rest/v1/catalog_items?select=kind,slug,title&or=(" + or + ")", { headers: { apikey: SB_KEY } }).then(function (r) { return r.ok ? r.json() : []; })
      .then(function (rows) { rows = (window.MEPPOLICY ? MEPPOLICY.clean(rows) : rows); rows.forEach(function (r) { cache.exTitles[r.kind + ":" + r.slug] = r.title; }); if (tab() === "saved") draw(); }).catch(function () {});
  }

  /* ---------- الأحداث ---------- */
  function wire() {
    var main = $("#stuMain");
    main.addEventListener("click", function (e) {
      var b = e.target.closest("button, a"); if (!b) return;
      if (SP && user && SP.onClick(C(), b)) return;
      var d = b.dataset;
      if (d.mode) { mode = d.mode; msg = null; draw(); }
      else if (b.hasAttribute("data-pwtoggle")) { var inp = b.previousElementSibling, show = inp.type === "password"; inp.type = show ? "text" : "password"; b.textContent = show ? tx("إخفاء", "Hide") : tx("إظهار", "Show"); b.setAttribute("aria-label", show ? tx("إخفاء كلمة المرور", "Hide password") : tx("إظهار كلمة المرور", "Show password")); }
      else if (b.hasAttribute("data-otpresend")) {
        var o = otp(); if (!o.email || o.sent + 60000 > Date.now()) return;
        b.disabled = true;
        sb.auth.resend({ type: "signup", email: o.email }).then(function (r) { if (r.error) { b.disabled = false; return toast(r.error.message, true); } otpSet({ sent: Date.now(), fails: 0 }); toast(tx("أُرسل رمز جديد.", "A new code was sent.")); otpTimer(); });
      }
      else if (d.read) { markRead([d.read]); draw(); }
      else if (d.open) markRead([d.open]);
      else if (b.id === "readAll") { markRead((cache.ntf || []).map(function (n) { return n.id; })); draw(); }
      else if (d.nk != null) { NF.kind = d.nk; draw(); }
      else if (d.np) { NF.prio = NF.prio ? "" : "high"; draw(); }
      else if (b.id === "pushOn") askPush().then(draw);
      else if (b.id === "pushSetup") { b.disabled = true; pushCall({ action: "setup" }).then(function () { toast(tx("الإشعارات تعمل الآن.", "Notifications are on.")); }, function (e) { toast(tx("لم تعمل دالة push: ", "The push function did not answer: ") + e.message, true); }).then(loadPush).then(draw); }
      else if (d.push) { b.disabled = true; pushSend(+d.push); }
      else if (d.pick) { pick[d.pick] = d.v; draw(); }
      else if (b.id === "pickBack") { for (var i = STEPS.length - 1; i >= 0; i--) if (pick[STEPS[i][0]]) { delete pick[STEPS[i][0]]; break; } draw(); }
      else if (b.id === "pickSend") {
        busy = true; draw();
        sb.from("student_requests").insert({ user_id: user.id, kind: "course", details: { section: pick.section, language: pick.language, field: pick.field, subject: pick.subject } }).then(function (r) {
          busy = false; if (r.error) return toast(r.error.message, true);
          pick = {}; toast(tx("تم إرسال طلب التسجيل.", "Enrollment request sent.")); loadReqs().then(draw);
        });
      }
      else if (d.unfav) { var f = LS.get(key("mep-favs"), []).filter(function (x) { return x !== d.unfav; }); LS.set(key("mep-favs"), f); push(); draw(); }
      else if (d.unexfav) { var o = LS.get(key("mep-ex-favs"), {}); delete o[d.unexfav]; LS.set(key("mep-ex-favs"), o); push(); draw(); }
      else if (d.unrl) { LS.set("mep-rl-fav", LS.get("mep-rl-fav", []).filter(function (x) { return x !== d.unrl; })); push(); draw(); }
      else if (d.savedcat) { LS.set("mep-saved-cat", d.savedcat); draw(); }
      else if (d.cancel) sb.rpc("cancel_my_request", { rid: +d.cancel }).then(function (r) { if (r.error) toast(r.error.message, true); loadReqs().then(draw); });
      else if (d.decide) {
        var note = ($('[data-note="' + d.decide + '"]') || {}).value || null;
        sb.from("student_requests").update({ status: d.s, admin_note: note ? note.trim() : null }).eq("id", +d.decide).then(function (r) { if (r.error) toast(r.error.message, true); loadAdmin().then(draw); });
      }
      else if (b.id === "outBtn") { sb.auth.signOut().then(function () { try { localStorage.removeItem("meep:session"); } catch (x) {} location.hash = ""; location.reload(); }); }
    });
    main.addEventListener("change", function (e) {
      var el = e.target, d = el.dataset;
      if (SP && user && SP.onChange(C(), el)) return;
      if (d.jr) { var j = LS.get(key("mep-journey"), {}); if (el.checked) j[d.jr] = new Date().toISOString().slice(0, 10); else delete j[d.jr]; LS.set(key("mep-journey"), j); push(); draw(); }
      else if ("themeT" in d) { var tb = document.getElementById("mepTheme"); if (tb) tb.click(); else if (window.MEPTheme) MEPTheme.apply(el.checked ? "dark" : "light"); }
      else if ("langT" in d) { var lb = document.getElementById("mepLangBtn"); if (lb) lb.click(); }
      else if ("pushT" in d) { var p = LS.get("mep-prefs", {}); p.push = el.checked; LS.set("mep-prefs", p); push(); if (el.checked) askPush().then(draw); else if (window.MEPPush) MEPPush.disable(); }
      else if (d.mute) { var q = LS.get("mep-prefs", {}); q.mute = q.mute || {}; if (el.checked) delete q.mute[d.mute]; else q.mute[d.mute] = 1; LS.set("mep-prefs", q); push(); }
      else if (el.name === "kind" && el.closest("#reqForm")) $$("#reqForm [data-for]").forEach(function (l) { l.hidden = l.dataset.for !== el.value; });
    });
    main.addEventListener("submit", function (e) {
      e.preventDefault(); var f = e.target, fd = new FormData(f);
      if (SP && user && SP.onSubmit(C(), f)) return;
      if (f.id === "authForm") return onAuthSubmit(f);
      if (f.id === "msgForm" || f.dataset.reply) {
        var body = String(fd.get("body") || "").trim(); if (!body) return;
        var admin = !!f.dataset.reply;
        busy = true;
        sb.from("student_messages").insert({ user_id: admin ? f.dataset.reply : user.id, from_admin: admin, body: body }).then(function (r) {
          busy = false; if (r.error) return toast(r.error.message, true);
          (admin ? loadAdmin() : loadMsgs()).then(draw);
        });
      } else if (f.id === "reqForm") {
        var kind = fd.get("kind"), c = D.compare.filter(function (x) { return x.id === fd.get("sch"); })[0];
        var det = kind === "scholarship" ? { id: c && c.id, name: c && L(c.name) } : { service: fd.get("service") };
        det.note = String(fd.get("note") || "").trim().slice(0, 600) || undefined;
        sb.from("student_requests").insert({ user_id: user.id, kind: kind, details: det }).then(function (r) { if (r.error) return toast(r.error.message, true); toast(tx("تم إرسال الطلب.", "Request sent.")); loadReqs().then(draw); });
      } else if (f.id === "nameForm") {
        var n = String(fd.get("full_name") || "").trim();
        sb.auth.updateUser({ data: { full_name: n } }).then(function (r) { if (r.error) return toast(r.error.message, true); var s = sess(); if (s) { s.name = n; LS.set("meep:session", s); } toast(tx("تم الحفظ.", "Saved.")); draw(); });
      } else if (f.id === "pwForm") {
        sb.auth.updateUser({ password: String(fd.get("password")) }).then(function (r) { if (r.error) return toast(r.error.message, true); f.reset(); toast(tx("تم تغيير كلمة المرور.", "Password updated.")); });
      } else if (f.id === "ntfForm") {
        var url = String(fd.get("url") || "").trim(), dl = fd.get("deadline"), dev = !!fd.get("devices");
        if (window.MEPPOLICY && MEPPOLICY.blockedText([fd.get("ar"), fd.get("en"), fd.get("body"), url].join(" "))) return toast(tx("لا يمكن النشر: هذا المحتوى غير مسموح في المنصة حسب سياسة المحتوى.", "Not published: this content is not allowed on the platform (content policy)."), true);
        sb.from("student_notifications").insert({ kind: fd.get("kind"), priority: fd.get("priority"), title: { ar: fd.get("ar"), en: fd.get("en") || fd.get("ar") },
          body: fd.get("body") ? { ar: fd.get("body"), en: fd.get("body") } : null, url: url || null, deadline: dl ? dl + "T23:59:59" : null }).select("id").single().then(function (r) {
          if (r.error) return toast(r.error.message, true); f.reset(); toast(tx("تم نشر الإشعار.", "Notification published.")); loadNotifs();
          if (dev) pushSend(r.data.id);
        });
      }
    });
    window.addEventListener("hashchange", function () { if (tab() === "admin" && !cache.admin) loadAdmin().then(draw); else draw(); if (tab() === "saved") exTitles(); window.scrollTo(0, 0); });
    setInterval(function () { $$("[data-cd]").forEach(function (el) { el.outerHTML = countdown(el.getAttribute("data-cd")); }); }, 60000);
  }
  function toast(text, bad) {
    var el = document.createElement("div"); el.className = "stu-toast" + (bad ? " bad" : ""); el.setAttribute("role", "status"); el.textContent = text;
    document.body.appendChild(el); setTimeout(function () { el.remove(); }, 3500);
  }
  function askPush() {
    if (!("Notification" in window)) return Promise.resolve("unsupported");
    if (window.MEPPush && MEPPush.supported) return MEPInstall.notify().then(function (r) { LS.set("mep-nt-shown", (cache.ntf || []).map(function (n) { return n.id; })); push(); return r; });
    return Promise.resolve(Notification.requestPermission()).then(function (p) { var q = LS.get("mep-prefs", {}); q.push = p === "granted"; LS.set("mep-prefs", q); LS.set("mep-nt-shown", (cache.ntf || []).map(function (n) { return n.id; })); push(); return p; });
  }

  function loadLib() {
    return new Promise(function (res, rej) {
      if (window.supabase) return res();
      var s = document.createElement("script"); s.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"; s.onload = res; s.onerror = rej; document.head.appendChild(s);
      setTimeout(function () { if (!window.supabase) rej(new Error("timeout")); }, 8000);
    });
  }
  function render() {
    M.mount("account", M.banner({ ar: "لوحتي", en: "My dashboard" }, { ar: "دوراتك، محفوظاتك، طلباتك، إشعاراتك ورحلتك الدراسية في مكان واحد.", en: "Your courses, saved items, requests, notifications and study journey in one place." }) + '<div class="mep-wrap" id="stuMain"></div>');
    if (/(^|&|#)type=recovery/.test(location.hash)) mode = "reset";
    if (LS.get("mep-revoked-note", 0)) { LS.set("mep-revoked-note", 0); msg = ["err", tx("سُجّل خروجك من هذا الجهاز بطلب من حسابك. سجّل الدخول مجددًا.", "This device was signed out from your account. Please sign in again.")]; }
    draw(); wire();
    if (!SB_URL || !SB_KEY) return M.renderAccount();
    loadLib().then(function () {
      sb = window.supabase.createClient(SB_URL, SB_KEY);
      sb.auth.onAuthStateChange(function (ev, s) {
        if (ev === "PASSWORD_RECOVERY") { mode = "reset"; }
        var next = s && s.user || null, changed = (user && user.id) !== (next && next.id);
        user = next;
        if (ev === "INITIAL_SESSION" || !changed) { if (ev !== "INITIAL_SESSION") draw(); return; }
        setTimeout(afterAuth, 0);
      });
      return sb.auth.getUser().then(function (r) { user = r.data && r.data.user || null; return afterAuth(); });
    }).catch(function (e) {   // تعذّر الاتصال: نعرض صفحة الحساب المحلية السابقة كما هي
      console.warn("Supabase unavailable", e); M.renderAccount();
    });
  }
  var PCOLS = "role,full_name,avatar_url,country,target_countries,university,major,study_stage,target_degree,interests,goals,bio,privacy,notify,onboarded_at";
  function loadProfile() {   // الحقول الجديدة إن شُغّل ترحيل المرحلة الأولى، وإلا الحقول الأساسية
    return sb.from("profiles").select(PCOLS).eq("id", user.id).maybeSingle().then(function (r) {
      if (!r.error) { profile = r.data ? Object.assign(r.data, { __v1: true }) : null; return; }
      return sb.from("profiles").select("role,full_name").eq("id", user.id).maybeSingle().then(function (x) { profile = x.data; });
    });
  }
  function afterAuth() {
    profile = null;
    var p = Promise.resolve();
    if (user) {
      adoptSession(user);
      p = Promise.all([loadProfile().then(function () { return SP && SP.onAuth(C()); }), pull()]).catch(function (e) { console.warn(e); });
    }
    return p.then(function () { ready = true; exTitles(); return refreshUser(); });
  }

  /* ---------- قنواتي ---------- */
  function renderChannels() {
    var c = D.contact, rows = [];
    if (c.telegram) rows.push(["send", tx("قناة تيليجرام الرسمية", "Official Telegram channel"), tx("المنح والفرص الجديدة أولًا بأول", "New scholarships and opportunities as they open"), c.telegram]);
    if (c.whatsapp) rows.push(["msg", tx("واتساب المنصة", "Platform WhatsApp"), tx("استفسارات التسجيل والخدمات", "Registration and service questions"), "https://wa.me/" + c.whatsapp]);
    if (c.facebook) rows.push(["users", "Facebook", "", c.facebook]);
    if (c.instagram) rows.push(["star", "Instagram", "", c.instagram]);
    if (c.email) rows.push(["news", tx("البريد الإلكتروني", "Email"), c.email, "mailto:" + c.email]);
    if (c.phone) rows.push(["info", tx("الهاتف", "Phone"), c.phone, "tel:" + c.phone.replace(/\s/g, "")]);
    var inside = [["bell", tx("إشعاراتي", "My notifications"), "account.html#notifs"], ["msg", tx("مراسلة الإدارة", "Message the team"), "account.html#messages"], ["news", tx("المقالات", "Articles"), "../explore/#/articles"], ["star", tx("قصص النجاح", "Success stories"), "../stories/"]];
    M.mount("channels", M.banner({ ar: "قنواتي", en: "My channels" }, { ar: "القنوات الرسمية لمنصة الشرق الأوسط التعليمية.", en: "Official channels of the Middle East Educational Platform." }) +
      '<div class="mep-wrap" style="margin-top:22px"><section class="mep-section"><h3>' + ic("megaphone") + tx("القنوات الرسمية", "Official channels") + '</h3><ul class="stu-list">' +
      rows.map(function (r) { var ext = /^https:/.test(r[3]); return '<li class="stu-row"><span class="stu-ch">' + ic(r[0]) + '</span><div><strong>' + esc(r[1]) + "</strong>" + (r[2] ? "<small" + (/^[+\w]/.test(r[2]) && r[0] !== "send" && r[0] !== "msg" ? ' dir="ltr"' : "") + ">" + esc(r[2]) + "</small>" : "") + '</div><a class="mep-btn sm" href="' + esc(r[3]) + '"' + (ext ? ' target="_blank" rel="noopener"' : "") + ">" + tx("فتح", "Open") + "</a></li>"; }).join("") +
      '</ul></section><section class="mep-section"><h3>' + ic("grid") + tx("داخل المنصة", "Inside the platform") + '</h3><div class="stu-acts">' + inside.map(function (r) { return '<a class="mep-btn sm ghost" href="' + r[2] + '">' + ic(r[0]) + esc(r[1]) + "</a>"; }).join("") + "</div></section></div>");
  }

  window.MEPS = { render: render, renderChannels: renderChannels };
})();
