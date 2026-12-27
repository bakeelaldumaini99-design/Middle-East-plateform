/* لوحة إدارة أكاديمية الشرق الأوسط — للمشرفين فقط (profiles.role = admin، والصلاحيات مفروضة بسياسات RLS).
   الأقسام: الإحصائيات · الدورات · الدروس · بنك الأسئلة · الدورات العالمية · الطلاب والمشاريع · الشهادات */
(function () {
  "use strict";
  var M = window.MEP, esc = M.esc, EN = M.lang === "en";
  var C = window.MEEP_CONFIG || {}, C2 = window.MEEF_CONFIG || {}, URL_ = C.supabaseUrl || C2.supabaseUrl, KEY = C.supabaseAnonKey || C2.supabaseAnonKey;
  var sb, user, courses = [], cur = { tab: "stats", course: null, lesson: "" };
  function tx(a, e) { return EN ? e : a; }
  function L(o) { return !o ? "" : typeof o === "string" ? o : (EN ? o.en || o.ar : o.ar || o.en) || ""; }
  function $(s, r) { return (r || document).querySelector(s); }
  function ic(n) { return window.MEPICON ? MEPICON.svg(n) : ""; }
  function box() { return $("#meaAdm"); }
  function toast(t, bad) { var el = document.createElement("div"); el.className = "stu-toast" + (bad ? " bad" : ""); el.setAttribute("role", "status"); el.textContent = t; document.body.appendChild(el); setTimeout(function () { el.remove(); }, 3500); }
  function q(p) { return p.then(function (r) { if (r.error) throw r.error; return r.data; }); }
  function fail(e) { toast((e && e.message) || String(e), true); }
  function get(o, path) { return path.split(".").reduce(function (a, k) { return a == null ? a : a[k]; }, o); }
  function set(o, path, v) { var ks = path.split("."), last = ks.pop(); ks.reduce(function (a, k) { return a[k] = a[k] && typeof a[k] === "object" ? a[k] : {}; }, o)[last] = v; }

  /* ---------- مدير جداول عام: قائمة + نموذج إضافة/تعديل/حذف ---------- */
  var T = {
    courses: { table: "academy_courses", key: "id", order: "position", label: function (r) { return L(r.title) + " · " + r.slug + (r.published ? "" : tx(" · مسودة", " · draft")); },
      fields: [["slug", "slug", "text", { req: 1, dir: "ltr" }], ["title.ar", tx("العنوان بالعربية", "Title (Arabic)"), "text", { req: 1 }], ["title.en", tx("العنوان بالإنجليزية", "Title (English)"), "text", { dir: "ltr" }],
        ["position", tx("الترتيب", "Order"), "number"], ["published", tx("منشورة (يُرسل إشعار للطلاب عند النشر)", "Published (notifies students)"), "bool"],
        ["meta", tx("البيانات الوصفية JSON: subtitle، description، objectives، level، field، duration_min، language، cost، cert_cost، cert_type، icon، colors، majors، project", "Meta JSON"), "json", { rows: 14 }]],
      blank: { title: {}, meta: { duration_min: 240, project: { min_chars: 900 } }, published: false, position: 0 } },
    lessons: { table: "academy_lessons", key: "id", order: "position", scope: "course_id", label: function (r) { return r.position + ". " + L(r.title) + " · " + r.lid + " · " + r.minutes + tx(" د", " min"); },
      fields: [["lid", tx("معرّف الدرس", "Lesson id"), "text", { req: 1, dir: "ltr" }], ["position", tx("الترتيب", "Order"), "number"], ["unit", tx("رقم الوحدة", "Unit no."), "number"],
        ["unit_title.ar", tx("عنوان الوحدة (عربي)", "Unit title (AR)"), "text"], ["unit_title.en", tx("عنوان الوحدة (إنجليزي)", "Unit title (EN)"), "text", { dir: "ltr" }],
        ["title.ar", tx("عنوان الدرس (عربي)", "Lesson title (AR)"), "text", { req: 1 }], ["title.en", tx("عنوان الدرس (إنجليزي)", "Lesson title (EN)"), "text", { dir: "ltr" }],
        ["minutes", tx("المدة بالدقائق", "Minutes"), "number"], ["body", tx("نص المقال (Markdown)", "Article (Markdown)"), "textarea", { rows: 18 }],
        ["summary", tx("الملخص", "Summary"), "textarea", { rows: 3 }], ["key_points", tx("أهم النقاط (سطر لكل نقطة)", "Key points (one per line)"), "lines"]],
      blank: { title: {}, unit_title: {}, unit: 1, minutes: 10, key_points: [] } },
    questions: { table: "academy_questions", key: "id", order: "id", scope: "course_id", sub: "lesson_lid", label: function (r) { return "L" + r.level + " · " + r.prompt + (r.active ? "" : tx(" · معطّل", " · off")); },
      fields: [["lesson_lid", tx("معرّف الدرس", "Lesson id"), "text", { req: 1, dir: "ltr" }], ["level", tx("المستوى (1 فهم، 2 تطبيق، 3 تحليل)", "Level 1–3"), "number"], ["prompt", tx("نص السؤال", "Question"), "textarea", { rows: 3, req: 1 }],
        ["options", tx("الخيارات (سطر لكل خيار)", "Options (one per line)"), "lines"], ["answer", tx("رقم الإجابة الصحيحة (يبدأ من 0)", "Correct option index (from 0)"), "number"],
        ["explanation", tx("الشرح", "Explanation"), "textarea", { rows: 3 }], ["active", tx("مفعّل", "Active"), "bool"]],
      blank: { level: 1, options: [], answer: 0, active: true } },
    external: { table: "catalog_items", key: "id", order: "position", fixed: { kind: "course" }, label: function (r) { return L(r.title) + " · " + L((r.meta || {}).provider) + (r.published ? "" : tx(" · مسودة", " · draft")); },
      fields: [["slug", "slug", "text", { req: 1, dir: "ltr" }], ["title.ar", tx("الاسم بالعربية", "Name (AR)"), "text", { req: 1 }], ["title.en", tx("الاسم بالإنجليزية", "Name (EN)"), "text", { dir: "ltr" }],
        ["summary.ar", tx("الوصف بالعربية", "Summary (AR)"), "textarea", { rows: 3 }], ["summary.en", tx("الوصف بالإنجليزية", "Summary (EN)"), "textarea", { rows: 3, dir: "ltr" }],
        ["url", tx("الرابط الرسمي", "Official URL"), "text", { dir: "ltr" }], ["position", tx("الترتيب", "Order"), "number"], ["published", tx("منشورة", "Published"), "bool"],
        ["meta", tx("JSON: provider، logo، image، language، cert (free/badge/varies/none)، cost، cert_cost، duration، level، field، objectives، topics، majors، asof", "Meta JSON"), "json", { rows: 12 }]],
      blank: { title: {}, summary: {}, meta: {}, published: true, position: 0 } }
  };
  function field(f, row) {
    var k = f[0], v = get(row, k), o = f[3] || {}, id = "f_" + k.replace(/\./g, "_"), a = (o.req ? " required" : "") + (o.dir ? ' dir="' + o.dir + '"' : "");
    if (f[2] === "bool") return '<label class="chk"><input type="checkbox" name="' + k + '"' + (v ? " checked" : "") + "> " + esc(f[1]) + "</label>";
    var inp = f[2] === "number" ? '<input type="number" name="' + k + '" value="' + esc(v == null ? "" : v) + '"' + a + ">"
      : f[2] === "text" ? '<input name="' + k + '" value="' + esc(v || "") + '"' + a + ">"
      : '<textarea name="' + k + '" rows="' + (o.rows || 5) + '"' + a + (f[2] === "json" ? ' dir="ltr" spellcheck="false"' : "") + ">" + esc(f[2] === "json" ? JSON.stringify(v || {}, null, 2) : f[2] === "lines" ? (v || []).join("\n") : v || "") + "</textarea>";
    return '<label for="' + id + '">' + esc(f[1]) + inp.replace(" name=", ' id="' + id + '" name=') + "</label>";
  }
  function read(form, spec, base) {
    var out = JSON.parse(JSON.stringify(base));
    spec.fields.forEach(function (f) {
      var el = form.elements[f[0]], v;
      if (f[2] === "bool") v = el.checked; else if (f[2] === "number") v = el.value === "" ? null : +el.value;
      else if (f[2] === "json") { try { v = JSON.parse(el.value || "{}"); } catch (e) { throw new Error(f[1] + ": JSON " + tx("غير صالح", "invalid")); } }
      else if (f[2] === "lines") v = el.value.split("\n").map(function (s) { return s.trim(); }).filter(Boolean);
      else v = el.value.trim() || (f[0].indexOf(".") > 0 ? "" : null);
      set(out, f[0], v);
    });
    return out;
  }
  function manager(name) {
    var spec = T[name], qy = sb.from(spec.table).select("*").order(spec.order);
    if (spec.fixed) Object.keys(spec.fixed).forEach(function (k) { qy = qy.eq(k, spec.fixed[k]); });
    if (spec.scope) { if (!cur.course) return Promise.resolve(coursePick() + '<p class="mep-src">' + tx("اختر دورة.", "Pick a course.") + "</p>"); qy = qy.eq(spec.scope, cur.course); }
    if (spec.sub && cur.lesson) qy = qy.eq(spec.sub, cur.lesson);
    return q(qy.limit(500)).then(function (rows) {
      spec.rows = rows;
      return (spec.scope ? coursePick(spec.sub) : "") + '<div class="stu-acts"><button type="button" class="mep-btn" data-new="' + name + '">' + tx("+ إضافة", "+ Add") + "</button><small class=\"mep-src\">" + rows.length + tx(" عنصر", " items") + "</small></div>" +
        '<div id="admForm"></div><ol class="adm-list">' + rows.map(function (r, i) { return '<li><span>' + esc(spec.label(r)) + '</span><span class="stu-acts"><button type="button" class="mep-btn sm ghost" data-edit="' + name + '" data-i="' + i + '">' + tx("تعديل", "Edit") + '</button><button type="button" class="mep-btn sm ghost" data-del="' + name + '" data-i="' + i + '">' + tx("حذف", "Delete") + "</button></span></li>"; }).join("") + "</ol>";
    });
  }
  function openForm(name, i) {
    var spec = T[name], row = i == null ? JSON.parse(JSON.stringify(spec.blank)) : spec.rows[i];
    $("#admForm").innerHTML = '<form class="mep-section stu-form adm-form" data-form="' + name + '" data-i="' + (i == null ? "" : i) + '"><h3>' + (i == null ? tx("إضافة", "Add") : tx("تعديل", "Edit")) + "</h3>" + spec.fields.map(function (f) { return field(f, row); }).join("") +
      '<div class="stu-acts"><button class="mep-btn">' + tx("حفظ", "Save") + '</button><button type="button" class="mep-btn ghost" data-cancel>' + tx("إلغاء", "Cancel") + "</button></div></form>";
    $("#admForm").scrollIntoView({ behavior: "smooth" });
  }
  function save(form) {
    var name = form.dataset.form, spec = T[name], i = form.dataset.i, base = i === "" ? spec.blank : spec.rows[+i], row;
    try { row = read(form, spec, base); } catch (e) { return fail(e); }
    if (spec.fixed) Object.assign(row, spec.fixed);
    if (spec.scope) row[spec.scope] = cur.course;
    ["created_at", "updated_at"].forEach(function (k) { delete row[k]; });
    if (window.MEPPOLICY && MEPPOLICY.blocked(row)) return fail(new Error(tx("لا يمكن الحفظ: هذا المحتوى غير مسموح في المنصة حسب سياسة المحتوى.", "Not saved: this content is not allowed on the platform (content policy).")));
    var op = i === "" ? (delete row[spec.key], sb.from(spec.table).insert(row)) : sb.from(spec.table).update(row).eq(spec.key, base[spec.key]);
    q(op).then(function () { toast(tx("تم الحفظ ✓", "Saved ✓")); if (name === "courses") courses = []; draw(); }).catch(fail);
  }
  function coursePick(sub) {
    return '<div class="stu-form adm-pick"><label>' + tx("الدورة", "Course") + '<select data-pick="course"><option value="">—</option>' + courses.map(function (c) { return '<option value="' + c.id + '"' + (c.id === cur.course ? " selected" : "") + ">" + esc(L(c.title)) + "</option>"; }).join("") + "</select></label>" +
      (sub ? "<label>" + tx("تصفية حسب الدرس (اختياري)", "Filter by lesson id") + '<input data-pick="lesson" dir="ltr" value="' + esc(cur.lesson) + '" placeholder="ai-01"></label>' : "") + "</div>";
  }

  /* ---------- الإحصائيات والطلاب والشهادات ---------- */
  function vStats() {
    return q(sb.rpc("academy_admin_stats")).then(function (rows) {
      rows = rows || [];
      return '<div class="adm-stats">' + rows.map(function (s) {
        var en = s.enrolled || 0, pc = function (n) { return en ? Math.round(n / en * 100) + "%" : "—"; };
        return '<section class="mep-section"><h3>' + esc(L(s.title)) + (s.published ? "" : tx(" (مسودة)", " (draft)")) + '</h3><dl class="mea-facts">' +
          [[tx("الدروس", "Lessons"), s.lessons], [tx("الأسئلة", "Questions"), s.questions], [tx("المسجّلون", "Enrolled"), en], [tx("اجتيازات الدروس", "Lesson passes"), s.lesson_passes],
            [tx("محاولات نهائية", "Final attempts"), s.final_attempts], [tx("ناجحون في النهائي", "Passed final"), (s.final_passed || 0) + " · " + pc(s.final_passed || 0)],
            [tx("مشاريع بانتظار المراجعة", "Projects pending"), s.projects_pending], [tx("شهادات صادرة (الإتمام)", "Certificates (completion)"), (s.certificates || 0) + " · " + pc(s.certificates || 0)]]
            .map(function (r) { return "<div><dt>" + esc(r[0]) + "</dt><dd>" + esc(r[1] == null ? 0 : r[1]) + "</dd></div>"; }).join("") + "</dl></section>";
      }).join("") + "</div>";
    });
  }
  function names(ids) {
    if (!ids.length) return Promise.resolve({});
    return q(sb.from("profiles").select("id,full_name,email").in("id", ids)).then(function (ps) { var m = {}; ps.forEach(function (p) { m[p.id] = p.full_name || p.email; }); return m; });
  }
  function vStudents() {
    if (!cur.course) return Promise.resolve(coursePick() + '<p class="mep-src">' + tx("اختر دورة.", "Pick a course.") + "</p>");
    return Promise.all([q(sb.from("academy_enrollments").select("user_id,last_lesson,updated_at").eq("course_id", cur.course).order("updated_at", { ascending: false }).limit(300)),
      q(sb.from("academy_progress").select("user_id,passed").eq("course_id", cur.course).eq("passed", true).limit(5000)),
      q(sb.from("academy_projects").select("user_id,content,status,admin_note,submitted_at").eq("course_id", cur.course).order("submitted_at", { ascending: false }).limit(300)),
      q(sb.from("academy_lessons").select("lid").eq("course_id", cur.course))]).then(function (r) {
      var en = r[0], pass = {}, pj = r[2], total = r[3].length;
      r[1].forEach(function (x) { pass[x.user_id] = (pass[x.user_id] || 0) + 1; });
      var ids = en.map(function (e) { return e.user_id; }).concat(pj.map(function (p) { return p.user_id; })).filter(function (v, i, a) { return a.indexOf(v) === i; });
      return names(ids).then(function (nm) {
        return coursePick() + '<section class="mep-section"><h3>' + tx("المشاريع", "Projects") + " (" + pj.length + ')</h3>' + (pj.length ? pj.map(function (p) {
          return '<details class="adm-proj"><summary><b>' + esc(nm[p.user_id] || p.user_id.slice(0, 8)) + "</b> · " + esc(p.status) + " · " + esc(M.fmtDate(p.submitted_at.slice(0, 10))) + "</summary><pre>" + esc(p.content) + '</pre><form class="stu-form" data-proj="' + p.user_id + '"><label>' + tx("ملاحظة للطالب", "Note to student") + '<input name="note" value="' + esc(p.admin_note || "") + '"></label><div class="stu-acts"><button class="mep-btn sm" value="accepted">' + tx("قبول", "Accept") + '</button><button class="mep-btn sm ghost" value="rejected">' + tx("رفض", "Reject") + "</button></div></form></details>";
        }).join("") : '<p class="mep-src">' + tx("لا توجد مشاريع.", "No projects.") + "</p>") + "</section>" +
          '<section class="mep-section"><h3>' + tx("تقدّم الطلاب", "Student progress") + " (" + en.length + ')</h3><table class="adm-tbl"><thead><tr><th>' + tx("الطالب", "Student") + "</th><th>" + tx("دروس مجتازة", "Lessons passed") + "</th><th>" + tx("آخر درس", "Last lesson") + "</th><th>" + tx("آخر نشاط", "Last active") + "</th></tr></thead><tbody>" +
          en.map(function (e) { return "<tr><td>" + esc(nm[e.user_id] || e.user_id.slice(0, 8)) + "</td><td>" + (pass[e.user_id] || 0) + (total ? "/" + total : "") + "</td><td dir=\"ltr\">" + esc(e.last_lesson || "—") + "</td><td>" + esc(M.fmtDate(String(e.updated_at).slice(0, 10))) + "</td></tr>"; }).join("") + "</tbody></table></section>";
      });
    });
  }
  function vCerts() {
    return q(sb.from("academy_certificates").select("serial,full_name,course_title,score,issued_at,revoked,revoked_reason").order("issued_at", { ascending: false }).limit(500)).then(function (rows) {
      return '<form class="stu-form adm-pick" id="admCertQ"><label>' + tx("بحث بالرقم أو الاسم", "Search serial or name") + '<input name="s" value="' + esc(cur.cq || "") + '"></label></form><table class="adm-tbl"><thead><tr><th>' + tx("الرقم", "Serial") + "</th><th>" + tx("الاسم", "Name") + "</th><th>" + tx("الدورة", "Course") + "</th><th>%</th><th>" + tx("التاريخ", "Date") + "</th><th></th></tr></thead><tbody>" +
        rows.filter(function (r) { var s = (cur.cq || "").toLowerCase(); return !s || (r.serial + " " + r.full_name).toLowerCase().indexOf(s) >= 0; }).map(function (r) {
          return "<tr" + (r.revoked ? ' class="off"' : "") + '><td dir="ltr"><a href="verify.html?id=' + esc(r.serial) + '" target="_blank" rel="noopener">' + esc(r.serial) + "</a></td><td>" + esc(r.full_name) + "</td><td>" + esc(L(r.course_title)) + "</td><td>" + r.score + "</td><td>" + esc(M.fmtDate(r.issued_at.slice(0, 10))) + "</td><td>" +
            (r.revoked ? '<button type="button" class="mep-btn sm ghost" data-unrevoke="' + esc(r.serial) + '">' + tx("إعادة تفعيل", "Restore") + "</button> <small>" + esc(r.revoked_reason || "") + "</small>" : '<button type="button" class="mep-btn sm ghost" data-revoke="' + esc(r.serial) + '">' + tx("إلغاء", "Revoke") + "</button>") + "</td></tr>";
        }).join("") + "</tbody></table>";
    });
  }

  /* ---------- الهيكل ---------- */
  var TABS = [["stats", "dash", tx("الإحصائيات", "Statistics")], ["courses", "library", tx("الدورات", "Courses")], ["lessons", "book", tx("الدروس والمقالات", "Lessons")], ["questions", "clip", tx("بنك الأسئلة", "Question bank")],
    ["external", "globe", tx("الدورات العالمية", "Global courses")], ["students", "users", tx("الطلاب والمشاريع", "Students & projects")], ["certs", "award", tx("الشهادات", "Certificates")]];
  function loadCourses() {
    if (courses.length) return Promise.resolve();
    return q(sb.from("academy_courses").select("id,slug,title,published").order("position")).then(function (r) { courses = r; if (!cur.course && r[0]) cur.course = r[0].id; });
  }
  function draw() {
    var b = box(); b.innerHTML = '<nav class="mea-tabs">' + TABS.map(function (t) { return '<a href="#' + t[0] + '" class="' + (cur.tab === t[0] ? "on" : "") + '">' + ic(t[1]) + esc(t[2]) + "</a>"; }).join("") + '</nav><div id="admBody"><p class="mep-src mea-wait">' + tx("جارٍ التحميل...", "Loading...") + "</p></div>";
    loadCourses().then(function () {
      var t = cur.tab; return t === "stats" ? vStats() : t === "students" ? vStudents() : t === "certs" ? vCerts() : manager(t);
    }).then(function (h) { $("#admBody").innerHTML = h; }).catch(function (e) { $("#admBody").innerHTML = '<p class="mea-result fail">' + esc(e.message || e) + "</p>"; });
  }
  function wire() {
    var b = box();
    window.addEventListener("hashchange", function () { cur.tab = location.hash.slice(1) || "stats"; draw(); });
    b.addEventListener("click", function (e) {
      var t = e.target.closest("button"); if (!t) return;
      if (t.dataset.new) openForm(t.dataset.new);
      else if (t.dataset.edit) openForm(t.dataset.edit, +t.dataset.i);
      else if (t.hasAttribute("data-cancel")) $("#admForm").innerHTML = "";
      else if (t.dataset.del) {
        var spec = T[t.dataset.del], row = spec.rows[+t.dataset.i];
        if (!confirm(tx("حذف هذا العنصر نهائيًا؟", "Delete this item permanently?"))) return;
        q(sb.from(spec.table).delete().eq(spec.key, row[spec.key])).then(function () { toast(tx("تم الحذف", "Deleted")); if (t.dataset.del === "courses") courses = []; draw(); }).catch(fail);
      } else if (t.dataset.revoke) {
        var why = prompt(tx("سبب الإلغاء:", "Reason:")); if (!why) return;
        q(sb.from("academy_certificates").update({ revoked: true, revoked_reason: why.slice(0, 300) }).eq("serial", t.dataset.revoke)).then(function () { toast(tx("أُلغيت الشهادة", "Revoked")); draw(); }).catch(fail);
      } else if (t.dataset.unrevoke) q(sb.from("academy_certificates").update({ revoked: false, revoked_reason: null }).eq("serial", t.dataset.unrevoke)).then(function () { toast(tx("أُعيد تفعيل الشهادة", "Restored")); draw(); }).catch(fail);
    });
    b.addEventListener("change", function (e) {
      var p = e.target.dataset.pick; if (!p) return;
      if (p === "course") { cur.course = e.target.value || null; cur.lesson = ""; } else cur.lesson = e.target.value.trim();
      draw();
    });
    b.addEventListener("submit", function (e) {
      var f = e.target; e.preventDefault();
      if (f.dataset.form) save(f);
      else if (f.id === "admCertQ") { cur.cq = f.s.value.trim(); draw(); }
      else if (f.dataset.proj) {
        var st = (e.submitter || {}).value || "accepted";
        q(sb.from("academy_projects").update({ status: st, admin_note: f.note.value.trim() || null }).eq("user_id", f.dataset.proj).eq("course_id", cur.course)).then(function () { toast(tx("تم التحديث ✓", "Updated ✓")); draw(); }).catch(fail);
      }
    });
  }
  function start() {
    M.mount("academy", M.banner({ ar: "إدارة الأكاديمية", en: "Academy admin" }, { ar: "الدورات والدروس والأسئلة والدورات العالمية والطلاب والشهادات.", en: "Courses, lessons, questions, global courses, students and certificates." }) + '<div class="mep-wrap" id="meaAdm"><p class="mep-src mea-wait">' + tx("جارٍ التحقق من الصلاحية...", "Checking access...") + "</p></div>");
    cur.tab = location.hash.slice(1) || "stats";
    var deny = function (m) { box().innerHTML = '<div class="mea-empty">' + ic("user") + "<p>" + m + '</p><a class="mep-btn" href="../opportunities/account.html">' + tx("لوحتي وتسجيل الدخول", "My dashboard & sign in") + "</a></div>"; };
    if (!URL_) return deny(tx("قاعدة البيانات غير مهيأة.", "Database not configured."));
    new Promise(function (res, rej) {
      if (window.supabase) return res();
      var s = document.createElement("script"); s.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"; s.onload = res; s.onerror = rej; document.head.appendChild(s);
    }).then(function () {
      sb = window.supabase.createClient(URL_, KEY);
      return sb.auth.getUser();
    }).then(function (r) {
      user = r.data && r.data.user; if (!user) throw new Error("signin");
      return q(sb.from("profiles").select("role").eq("id", user.id).maybeSingle());
    }).then(function (p) {
      if (!p || p.role !== "admin") return deny(tx("هذه الصفحة للمشرفين فقط.", "Admins only."));
      wire(); draw();
    }).catch(function (e) { deny(e && e.message === "signin" ? tx("سجّل الدخول بحساب مشرف للمتابعة.", "Sign in with an admin account.") : tx("تعذّر الاتصال بقاعدة البيانات.", "Could not reach the database.")); });
  }
  window.MEPADM = { start: start };
})();
