/* لوحة الطالب — المرحلة الأولى: الملف الشخصي الكامل، الصورة، الخصوصية، الأجهزة والجلسات،
   بطاقات الملخص (اكتمال الملف، المتابعة من آخر درس، نقاط القوة والضعف، منح تناسب ملفك)،
   وأدوات الإدارة (الأدوار، سجل العمليات، مفاتيح الميزات).
   تعتمد على supabase_phase1_accounts.sql؛ إن لم يُشغَّل بعد تعود اللوحة للسلوك السابق. */
(function () {
  "use strict";
  var STAGES = [["secondary", "ثانوي", "High school"], ["language", "سنة لغة", "Language year"], ["bachelor", "بكالوريوس", "Bachelor"], ["master", "ماجستير", "Master"], ["phd", "دكتوراه", "PhD"], ["graduate", "خريج", "Graduate"]];
  var TARGETS = [["language", "برنامج لغة", "Language program"], ["bachelor", "بكالوريوس", "Bachelor"], ["master", "ماجستير", "Master"], ["phd", "دكتوراه", "PhD"], ["training", "تدريب ودورات", "Training & courses"]];
  var INTERESTS = [["medicine", "الطب والعلوم الصحية", "Medicine & health"], ["engineering", "الهندسة", "Engineering"], ["cs", "علوم الحاسوب", "Computer science"], ["ai", "الذكاء الاصطناعي", "Artificial intelligence"],
    ["business", "إدارة الأعمال والاقتصاد", "Business & economics"], ["science", "العلوم الأساسية", "Natural sciences"], ["languages", "اللغات والترجمة", "Languages & translation"], ["law", "القانون والعلوم السياسية", "Law & politics"],
    ["education", "التربية والتعليم", "Education"], ["arts", "الفنون والتصميم", "Arts & design"], ["agri", "الزراعة والبيئة", "Agriculture & environment"], ["media", "الإعلام", "Media"]];
  var DEST = ["CN", "HU", "KZ", "TR", "RU", "DE", "MY", "SA", "EG", "IN", "KR", "JP", "GB", "US", "CA", "FR"];
  var TAG = { language: "لغة", bachelor: "بكالوريوس", master: "ماجستير", phd: "دكتوراه" };
  var ROLES = [["student", "طالب", "Student"], ["teacher", "مدرس", "Teacher"], ["moderator", "مشرف محتوى", "Moderator"], ["ambassador", "سفير", "Ambassador"], ["admin", "مدير المنصة", "Platform admin"]];
  var SUBJ = { M: ["الرياضيات", "Math", "math"], P: ["الفيزياء", "Physics", "physics"], C: ["الكيمياء", "Chemistry", "chemistry"], Z: ["اللغة الصينية", "Chinese", "chinese"] };
  var st = { devices: null, flags: null, sch: null, users: null, uq: "", urole: "", uoff: 0, audit: null, busy: false };

  function cname(c, code) { var C = window.MEEP_COUNTRIES || {}, n = C[code]; return n ? (c.EN ? n[1] : n[0]) : code; }
  function opt(c, list, cur) { return list.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === cur ? " selected" : "") + ">" + c.esc(c.tx(x[1], x[2])) + "</option>"; }).join(""); }
  function lbl(c, list, v) { var x = list.filter(function (y) { return y[0] === v; })[0]; return x ? c.tx(x[1], x[2]) : v || "—"; }
  function err(c, e) {
    var m = (e && e.message) || "";
    if (/does not exist|PGRST202|schema cache/i.test(m)) return c.tx("هذه الميزة تحتاج تشغيل ملف قاعدة البيانات supabase_phase1_accounts.sql.", "This feature needs supabase_phase1_accounts.sql to be run.");
    if (/check constraint|length|invalid|code/i.test(m)) return c.tx("تحقق من القيم المدخلة.", "Please check the values you entered.");
    return m || c.tx("حدث خطأ غير متوقع.", "Unexpected error.");
  }

  /* ---------- الجهاز الحالي ---------- */
  function deviceId(c) {
    var id = c.LS.get("mep-device-id", null);
    if (!id || !/^[a-zA-Z0-9-]{8,64}$/.test(id)) {
      id = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : "d-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 12);
      c.LS.set("mep-device-id", id);
    }
    return id;
  }
  function deviceLabel() {
    var u = navigator.userAgent || "";
    var b = /Edg\//.test(u) ? "Edge" : /SamsungBrowser/.test(u) ? "Samsung Internet" : /OPR\//.test(u) ? "Opera" : /Firefox\//.test(u) ? "Firefox" : /Chrome\//.test(u) ? "Chrome" : /Safari\//.test(u) ? "Safari" : "Browser";
    var o = /Android/.test(u) ? "Android" : /iPhone/.test(u) ? "iPhone" : /iPad/.test(u) ? "iPad" : /Windows/.test(u) ? "Windows" : /Mac OS X/.test(u) ? "macOS" : /Linux/.test(u) ? "Linux" : "";
    if (/; wv\)/.test(u)) b = "App";
    return b + (o ? " · " + o : "");
  }

  /* يُستدعى بعد كل تسجيل دخول: يسجّل الجهاز، ويخرج إن أُلغي من جهاز آخر */
  function onAuth(c) {
    if (!c.user) return Promise.resolve();
    return c.sb.rpc("touch_device", { p_device: deviceId(c), p_label: deviceLabel() }).then(function (r) {
      if (r.error) return;
      if (r.data && r.data.revoked) {
        return c.sb.auth.signOut({ scope: "local" }).then(function () { try { localStorage.removeItem("meep:session"); } catch (e) {} c.LS.set("mep-revoked-note", 1); location.reload(); });
      }
    }).catch(function () {});
  }
  function load(c) {
    var jobs = [c.sb.from("feature_flags").select("key,enabled,roles").then(function (r) {
      st.flags = r.error ? [] : r.data || [];
      /* النقاط تُحسب في الخادم فقط من أحداث تعلّم حقيقية؛ تظهر عند تفعيل مفتاح gamification */
      if (c.user && flag(c, "gamification")) return Promise.all([
        c.sb.rpc("my_gamification").then(function (g) { st.gam = g.error ? null : g.data; }),
        c.sb.rpc("leaderboard", { p_limit: 10 }).then(function (g) { st.lb = g.error ? null : g.data; })
      ]);
      st.gam = null;
    })];
    if (c.user && c.profile && c.profile.__v1) jobs.push(c.sb.from("user_devices").select("device_id,label,created_at,last_seen,revoked_at").eq("user_id", c.user.id).order("last_seen", { ascending: false }).then(function (r) { st.devices = r.error ? [] : r.data || []; }));
    return Promise.all(jobs).catch(function () {});
  }
  /* مفاتيح الميزات: مفعّلة للجميع، أو لأدوار محددة قبل الإطلاق */
  function flag(c, k) {
    var f = (st.flags || []).filter(function (x) { return x.key === k; })[0];
    if (!f) return false;
    return f.enabled || !!(c.profile && (f.roles || []).indexOf(c.profile.role) >= 0);
  }

  /* ---------- اكتمال الملف ---------- */
  var FIELDS = [["avatar_url", "الصورة الشخصية", "Profile photo"], ["country", "الدولة", "Country"], ["study_stage", "المرحلة الدراسية", "Study stage"], ["target_degree", "المرحلة المستهدفة", "Target degree"],
    ["major", "التخصص", "Major"], ["university", "الجامعة أو المدرسة", "University or school"], ["interests", "الاهتمامات", "Interests"], ["goals", "الأهداف", "Goals"]];
  function missing(p) { return FIELDS.filter(function (f) { var v = p[f[0]]; return Array.isArray(v) ? !v.length : !v; }); }
  function completion(p) { return Math.round((FIELDS.length - missing(p).length) / FIELDS.length * 100); }

  /* ---------- نقاط القوة والضعف من إجابات أكاديمية CSCA الحقيقية ---------- */
  function strengths(c) {
    var u = c.sess() || {}, ans = (c.LS.get("meep:u:" + u.sub, null) || {}).ans || {}, by = {};
    Object.keys(ans).forEach(function (id) {
      var s = SUBJ[String(id).charAt(0)]; if (!s || !Array.isArray(ans[id])) return;
      var k = s[2]; by[k] = by[k] || { s: s, n: 0, ok: 0 }; by[k].n++; if (ans[id][0]) by[k].ok++;
    });
    return Object.keys(by).map(function (k) { var x = by[k]; return { k: k, name: c.tx(x.s[0], x.s[1]), n: x.n, pc: Math.round(x.ok / x.n * 100) }; })
      .filter(function (x) { return x.n >= 5; }).sort(function (a, b) { return b.pc - a.pc; });
  }

  /* ---------- منح تناسب الملف: مطابقة شروط فعلية (المرحلة، البلد المستهدف) مع ذكر السبب والناقص ---------- */
  function loadSch(c) {
    if (st.sch) return Promise.resolve(st.sch);
    var pol = function (rows) { return (window.MEPPOLICY ? MEPPOLICY.clean(rows) : rows); };
    var seed = function () { return pol((window.MEEP_CATALOG_SEED || []).filter(function (x) { return x.kind === "scholarship"; })); };
    if (!c.SB_URL) return Promise.resolve(st.sch = seed());
    return fetch(c.SB_URL + "/rest/v1/catalog_items?select=slug,title,country,tags,url&kind=eq.scholarship&limit=300", { headers: { apikey: c.SB_KEY } })
      .then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; })
      .then(function (rows) { rows = pol(rows); st.sch = rows.length ? rows : seed(); return st.sch; });
  }
  function matches(c) {
    var p = c.profile || {}, tag = TAG[p.target_degree], dest = p.target_countries || [];
    if (!st.sch || (!tag && !dest.length)) return [];
    return st.sch.map(function (s) {
      var why = [], gap = [], score = 0, tags = s.tags || [];
      if (tag) { if (tags.indexOf(tag) >= 0) { score += 2; why.push(c.tx("تشمل مرحلة ", "Covers ") + lbl(c, TARGETS, p.target_degree)); } else if (tags.some(function (t) { return /بكالوريوس|ماجستير|دكتوراه|لغة/.test(t); })) return null; }
      else gap.push(c.tx("حدّد المرحلة المستهدفة", "Set your target degree"));
      if (dest.length) { if (s.country && dest.indexOf(s.country) >= 0) { score += 2; why.push(c.tx("في بلد اخترته: ", "In a country you chose: ") + cname(c, s.country)); } else return null; }
      else gap.push(c.tx("اختر بلدان الدراسة", "Choose study countries"));
      return score > 0 ? { s: s, score: score, why: why, gap: gap } : null;
    }).filter(Boolean).sort(function (a, b) { return b.score - a.score; }).slice(0, 4);
  }

  var BADGES = {
    first_lesson: ["play", "أول درس", "First lesson"], ten_lessons: ["book", "10 دروس", "10 lessons"], final_pass: ["check", "اجتياز اختبار نهائي", "Final exam passed"],
    first_certificate: ["award", "أول شهادة", "First certificate"], project_accepted: ["folder", "مشروع مقبول", "Project accepted"],
    streak_3: ["flag", "3 أيام متتالية", "3-day streak"], streak_7: ["star", "7 أيام متتالية", "7-day streak"]
  };
  var LEVELS = [["مبتدئ", "Beginner"], ["مستكشف", "Explorer"], ["مثابر", "Committed"], ["متقدم", "Advanced"], ["متميز", "Distinguished"], ["خبير", "Expert"], ["قائد", "Leader"], ["سفير", "Ambassador"]];
  function gamHtml(c) {
    var g = st.gam; if (!g) return "";
    var lv = LEVELS[(g.level || 1) - 1] || LEVELS[0], pc = g.next ? Math.round((g.xp - g.level_min) / (g.next - g.level_min) * 100) : 100;
    var b = (g.badges || []).filter(function (k) { return BADGES[k]; });
    return '<section class="mep-section stu-gam"><h3>' + c.ic("sparkles") + c.tx("تقدّمك", "Your progress") + "</h3>" +
      '<div class="stu-gam-top"><div><strong>' + c.tx("المستوى ", "Level ") + g.level + " · " + c.esc(c.tx(lv[0], lv[1])) + "</strong><small>" + g.xp + c.tx(" نقطة", " XP") +
      (g.next ? " · " + c.tx("تبقّى ", "") + (g.next - g.xp) + c.tx(" للمستوى التالي", " XP to next level") : "") + "</small></div>" +
      '<div class="stu-gam-streak" title="' + c.tx("أيام تعلّم متتالية", "Consecutive learning days") + '">' + c.ic("flag") + "<b>" + g.streak + "</b><small>" + c.tx("يوم متتالٍ", "day streak") + "</small></div></div>" +
      '<div class="mep-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pc + '"><i style="width:' + pc + '%"></i></div>' +
      (b.length ? '<ul class="stu-badges">' + b.map(function (k) { var x = BADGES[k]; return '<li>' + c.ic(x[0]) + c.esc(c.tx(x[1], x[2])) + "</li>"; }).join("") + "</ul>"
        : '<p class="mep-src">' + c.tx("اجتز أول درس في الأكاديمية لتحصل على أول نقاطك وشارتك.", "Pass your first academy lesson to earn your first points and badge.") + "</p>") +
      '<p class="mep-src">' + c.tx("النقاط تُحتسب تلقائيًا من دروسك واختباراتك وشهاداتك الفعلية.", "Points are earned automatically from your real lessons, exams and certificates.") + "</p></section>" + lbHtml(c);
  }
  function lbHtml(c) {
    var lb = st.lb; if (!lb || !lb.top || !lb.top.length) return "";
    var mine = lb.me && !lb.top.some(function (x) { return x.me; });
    return '<section class="mep-section stu-lb"><h3>' + c.ic("award") + c.tx("المتصدرون", "Leaderboard") + '</h3><ol class="stu-lb-l">' +
      lb.top.map(function (x) { return '<li' + (x.me ? ' class="me"' : "") + '><span class="rk">' + x.rank + "</span><b>" + c.esc(x.me ? c.tx("أنت", "You") : x.name) + "</b><span>" + x.xp + c.tx(" نقطة", " XP") + "</span></li>"; }).join("") +
      (mine ? '<li class="me"><span class="rk">' + lb.me.rank + "</span><b>" + c.tx("أنت", "You") + "</b><span>" + lb.me.xp + c.tx(" نقطة", " XP") + "</span></li>" : "") + "</ol>" +
      '<p class="mep-src">' + c.tx("يظهر الاسم الأول فقط. يمكنك إخفاء نفسك من «إعداداتي ← الخصوصية».", "Only first names are shown. You can hide yourself in Settings → Privacy.") + "</p></section>";
  }
  function summaryTop(c) {
    var p = c.profile || {}, out = gamHtml(c);
    if (p.__v1) {
      var pc = completion(p), miss = missing(p);
      if (pc < 100) out += '<section class="mep-section stu-complete"><h3>' + c.ic("user") + c.tx("أكمل ملفك الشخصي", "Complete your profile") + " · " + pc + '%</h3><div class="mep-progress"><i style="width:' + pc + '%"></i></div><p class="mep-src">' +
        c.tx("ينقصك: ", "Missing: ") + miss.map(function (f) { return c.esc(c.tx(f[1], f[2])); }).join("، ") + c.tx(". الملف المكتمل يحسّن ترشيح المنح والدورات لك.", ". A complete profile improves scholarship and course suggestions.") +
        '</p><a class="mep-btn sm" href="#settings">' + c.tx("أكمل الآن", "Complete now") + "</a></section>";
    }
    var go = (c.cache.acad || []).filter(function (x) { return x.last && x.done < x.total; })[0];
    if (go) out += '<section class="mep-section stu-resume"><h3>' + c.ic("play") + c.tx("تابع من حيث توقفت", "Continue where you stopped") + "</h3><p>" + c.esc(c.L(go.title)) + " · " + go.done + "/" + go.total + c.tx(" دروس", " lessons") +
      '</p><div class="mep-progress"><i style="width:' + (go.total ? Math.round(go.done / go.total * 100) : 0) + '%"></i></div><a class="mep-btn sm" href="../academy/#/l/' + c.esc(go.slug) + "/" + c.esc(go.last) + '">' + c.tx("متابعة الدرس", "Resume lesson") + "</a></section>";
    var sw = strengths(c);
    if (sw.length) out += '<section class="mep-section"><h3>' + c.ic("target") + c.tx("نقاط القوة والضعف", "Strengths and weaknesses") + '</h3><ul class="stu-list">' + sw.map(function (x, i) {
      var tag = sw.length > 1 && i === 0 ? '<em class="stu-tag ok">' + c.tx("الأقوى", "Strongest") + "</em>" : sw.length > 1 && i === sw.length - 1 ? '<em class="stu-tag weak">' + c.tx("يحتاج تدريبًا", "Needs practice") + "</em>" : "";
      return '<li class="stu-row col"><div><strong>' + c.esc(x.name) + "</strong> " + tag + "<small>" + x.pc + c.tx("% إجابات صحيحة من ", "% correct of ") + x.n + c.tx(" سؤالًا", " questions") + '</small></div><div class="mep-progress"><i style="width:' + x.pc + '%"></i></div></li>';
    }).join("") + "</ul>" + (sw.length > 1 ? '<a class="mep-btn sm ghost" href="../csca/#/subject/' + sw[sw.length - 1].k + '">' + c.tx("تدرّب على ", "Practise ") + c.esc(sw[sw.length - 1].name) + "</a>" : "") +
      '<p class="mep-src">' + c.tx("محسوبة من إجاباتك الفعلية في أكاديمية CSCA (5 أسئلة على الأقل لكل مادة).", "Computed from your real CSCA academy answers (at least 5 questions per subject).") + "</p></section>";
    if (p.__v1) {
      var m = matches(c);
      out += '<section class="mep-section"><h3>' + c.ic("award") + c.tx("منح تناسب ملفك", "Scholarships for your profile") + "</h3>" +
        (m.length ? '<ul class="stu-list">' + m.map(function (x) {
          return '<li class="stu-row col"><div><strong><a href="../explore/#/scholarships/' + encodeURIComponent(x.s.slug) + '">' + c.esc(c.L(x.s.title)) + "</a></strong><small>" + x.why.map(c.esc).join(" · ") + "</small>" +
            (x.gap.length ? '<small class="stu-gap">' + x.gap.map(c.esc).join(" · ") + "</small>" : "") + "</div></li>";
        }).join("") + "</ul>" : '<p class="mep-src">' + (p.target_degree || (p.target_countries || []).length ? c.tx("لا توجد منح في الدليل تطابق ملفك حاليًا. سنعرضها هنا فور إضافتها.", "No scholarships in the guide match your profile yet. They will appear here when added.") : c.tx("حدّد المرحلة المستهدفة وبلدان الدراسة في إعداداتي لنرشّح لك المنح.", "Set your target degree and study countries in Settings to get suggestions.")) + "</p>") +
        '<p class="mep-src">' + c.tx("مؤشر توافق مبني على شروط المنحة المسجلة في الدليل، وليس نسبة قبول.", "A fit indicator based on the scholarship's listed conditions, not an admission probability.") + "</p></section>";
    }
    return out;
  }

  /* ---------- الإعدادات: الملف الشخصي، الخصوصية، الأجهزة ---------- */
  function chips(c, name, list, cur) {
    return '<div class="stu-chips">' + list.map(function (x) {
      var v = Array.isArray(x) ? x[0] : x, t = Array.isArray(x) ? c.tx(x[1], x[2]) : cname(c, x);
      return '<label class="stu-chip"><input type="checkbox" name="' + name + '" value="' + c.esc(v) + '"' + (cur.indexOf(v) >= 0 ? " checked" : "") + "><span>" + c.esc(t) + "</span></label>";
    }).join("") + "</div>";
  }
  function profileHtml(c) {
    var p = c.profile || {}, u = c.sess() || {}, C = window.MEEP_COUNTRIES || {};
    var countries = Object.keys(C).sort(function (a, b) { return cname(c, a).localeCompare(cname(c, b), c.EN ? "en" : "ar"); });
    var av = p.avatar_url || u.picture || "";
    return '<section class="mep-section"><h3>' + c.ic("user") + c.tx("ملفي الشخصي", "My profile") + "</h3>" +
      '<div class="stu-avrow"><div class="stu-av lg">' + (av ? '<img src="' + c.esc(av) + '" alt="" referrerpolicy="no-referrer">' : c.esc(String(p.full_name || u.name || "?").charAt(0).toUpperCase())) + "</div>" +
      '<label class="mep-btn sm ghost stu-file">' + c.tx("تغيير الصورة", "Change photo") + '<input type="file" id="avFile" accept="image/jpeg,image/png,image/webp" hidden></label>' +
      (p.avatar_url ? '<button type="button" class="stu-link" id="avDel">' + c.tx("إزالة", "Remove") + "</button>" : "") + "</div>" +
      '<form id="profForm" class="stu-form">' +
      "<label>" + c.tx("الاسم الكامل", "Full name") + '<input name="full_name" minlength="2" maxlength="120" required value="' + c.esc(p.full_name || u.name || "") + '"></label>' +
      "<label>" + c.tx("البريد الإلكتروني", "Email") + '<input value="' + c.esc(c.user.email || "") + '" disabled dir="ltr"></label>' +
      "<label>" + c.tx("الدولة", "Country") + '<select name="country"><option value="">—</option>' + countries.map(function (k) { return '<option value="' + k + '"' + (k === p.country ? " selected" : "") + ">" + c.esc(cname(c, k)) + "</option>"; }).join("") + "</select></label>" +
      "<label>" + c.tx("المرحلة الدراسية الحالية", "Current study stage") + '<select name="study_stage"><option value="">—</option>' + opt(c, STAGES, p.study_stage) + "</select></label>" +
      "<label>" + c.tx("الجامعة أو المدرسة", "University or school") + '<input name="university" maxlength="160" value="' + c.esc(p.university || "") + '"></label>' +
      "<label>" + c.tx("التخصص", "Major") + '<input name="major" maxlength="120" value="' + c.esc(p.major || "") + '"></label>' +
      "<label>" + c.tx("أبحث عن", "I am looking for") + '<select name="target_degree"><option value="">—</option>' + opt(c, TARGETS, p.target_degree) + "</select></label>" +
      "<fieldset><legend>" + c.tx("بلدان أرغب بالدراسة فيها (حتى 8)", "Countries I want to study in (up to 8)") + "</legend>" + chips(c, "target_countries", DEST.filter(function (k) { return C[k]; }), p.target_countries || []) + "</fieldset>" +
      "<fieldset><legend>" + c.tx("اهتماماتي", "My interests") + "</legend>" + chips(c, "interests", INTERESTS, p.interests || []) + "</fieldset>" +
      "<label>" + c.tx("أهدافي التعليمية", "My learning goals") + '<textarea name="goals" maxlength="600" rows="3">' + c.esc(p.goals || "") + "</textarea></label>" +
      "<label>" + c.tx("نبذة قصيرة", "Short bio") + '<textarea name="bio" maxlength="300" rows="2">' + c.esc(p.bio || "") + "</textarea></label>" +
      '<button class="mep-btn sm">' + c.tx("حفظ الملف", "Save profile") + "</button></form></section>";
  }
  function privacyHtml(c) {
    var p = c.profile || {}, pv = p.privacy || {}, nt = p.notify || {};
    var ck = function (k, on, ar, en) { return '<label class="stu-chk"><input type="checkbox" data-pv="' + k + '"' + (on ? " checked" : "") + "> " + c.tx(ar, en) + "</label>"; };
    return '<section class="mep-section"><h3>' + c.ic("info") + c.tx("الخصوصية والإشعارات", "Privacy and notifications") + '</h3><div class="stu-form">' +
      ck("public_profile", pv.public_profile, "ملف شخصي عام يراه الطلاب الآخرون", "Public profile visible to other students") +
      ck("show_in_leaderboard", pv.show_in_leaderboard !== false, "أظهر اسمي في لوحات المتصدرين", "Show my name on leaderboards") +
      "<label>" + c.tx("من يستطيع مراسلتي", "Who can message me") + '<select data-pv="allow_messages">' + opt(c, [["none", "لا أحد", "Nobody"], ["followers", "من أتابعهم", "People I follow"], ["everyone", "جميع الطلاب", "All students"]], pv.allow_messages || "none") + "</select></label>" +
      '<label class="stu-chk"><input type="checkbox" data-nt="email"' + (nt.email !== false ? " checked" : "") + "> " + c.tx("رسائل البريد المهمة (المواعيد والطلبات)", "Important emails (deadlines and requests)") + "</label>" +
      "</div></section>";
  }
  function devicesHtml(c) {
    var me = deviceId(c), list = (st.devices || []).filter(function (d) { return !d.revoked_at; });
    return '<section class="mep-section"><h3>' + c.ic("shield") + c.tx("الأجهزة والجلسات", "Devices and sessions") + "</h3>" +
      (list.length ? '<ul class="stu-list">' + list.map(function (d) {
        var cur = d.device_id === me;
        return '<li class="stu-row"><div><strong>' + c.esc(d.label || c.tx("جهاز", "Device")) + (cur ? ' <em class="stu-tag ok">' + c.tx("هذا الجهاز", "This device") + "</em>" : "") + "</strong><small>" +
          c.tx("آخر نشاط: ", "Last active: ") + c.esc(c.when(d.last_seen)) + "</small></div>" + (cur ? "" : '<button type="button" class="mep-btn sm ghost" data-revdev="' + c.esc(d.device_id) + '">' + c.tx("إخراج", "Sign out") + "</button>") + "</li>";
      }).join("") + "</ul>" : '<p class="mep-src">' + c.tx("لا توجد أجهزة مسجلة بعد.", "No devices recorded yet.") + "</p>") +
      (list.length > 1 ? '<button type="button" class="mep-btn sm ghost" id="revOthers">' + c.tx("تسجيل الخروج من كل الأجهزة الأخرى", "Sign out of all other devices") + "</button>" : "") + "</section>";
  }
  function settingsHtml(c) { return c.profile && c.profile.__v1 ? profileHtml(c) + privacyHtml(c) + devicesHtml(c) : ""; }

  /* ---------- الإدارة: المستخدمون والأدوار، سجل العمليات، مفاتيح الميزات ---------- */
  function loadUsers(c) {
    return c.sb.rpc("admin_list_users", { p_q: st.uq, p_role: st.urole || null, p_offset: st.uoff }).then(function (r) { st.users = r.error ? { error: err(c, r.error) } : r.data; });
  }
  function adminLoad(c) {
    return Promise.all([loadUsers(c),
      c.sb.from("admin_audit_log").select("actor,action,target,details,created_at").order("created_at", { ascending: false }).limit(50).then(function (r) { st.audit = r.error ? [] : r.data || []; }),
      c.sb.from("feature_flags").select("key,enabled,roles,description").order("key").then(function (r) { st.flags = r.error ? [] : r.data || []; })]).catch(function () {});
  }
  function adminHtml(c) {
    var U = st.users; if (!U) return "";
    if (U.error) return '<section class="mep-section"><p class="mep-src">' + c.esc(U.error) + "</p></section>";
    var who = {}; (U.rows || []).forEach(function (x) { who[x.id] = x.full_name || x.email; });
    return '<section class="mep-section"><h3>' + c.ic("search") + "Global Visibility Dashboard" + '</h3><p class="mep-src">' + c.tx("حالة الفهرسة والوصول لروبوتات البحث وخريطة الموقع وIndexNow وسرعة الصفحات، من فحوص حقيقية مجدولة.", "Indexing, crawler access, sitemap, IndexNow and page speed, from real scheduled checks.") + '</p><a class="mep-btn sm" href="visibility.html">' + c.tx("فتح اللوحة", "Open dashboard") + "</a></section>" +
      '<section class="mep-section"><h3>' + c.ic("users") + c.tx("المستخدمون والصلاحيات", "Users and roles") + " (" + U.total + ')</h3><form id="usrSearch" class="stu-form row"><input name="q" value="' + c.esc(st.uq) + '" placeholder="' + c.tx("ابحث بالاسم أو البريد", "Search name or email") + '"><select name="role"><option value="">' + c.tx("كل الأدوار", "All roles") + "</option>" + opt(c, ROLES, st.urole) + '</select><button class="mep-btn sm">' + c.tx("بحث", "Search") + "</button></form>" +
      '<ul class="stu-list">' + (U.rows || []).map(function (x) {
        return '<li class="stu-row"><div><strong>' + c.esc(x.full_name || "—") + '</strong><small dir="ltr">' + c.esc(x.email) + "</small><small>" + c.esc(c.when(x.created_at)) + (x.country ? " · " + c.esc(cname(c, x.country)) : "") + "</small></div>" +
          '<select data-roleof="' + x.id + '">' + opt(c, ROLES, x.role) + '</select><button type="button" class="mep-btn sm ghost" data-setrole="' + x.id + '">' + c.tx("حفظ", "Save") + "</button></li>";
      }).join("") + "</ul>" +
      '<p class="stu-acts">' + (st.uoff > 0 ? '<button type="button" class="mep-btn sm ghost" data-upage="-1">' + c.tx("السابق", "Previous") + "</button>" : "") + (st.uoff + 50 < U.total ? '<button type="button" class="mep-btn sm ghost" data-upage="1">' + c.tx("التالي", "Next") + "</button>" : "") + "</p></section>" +
      '<section class="mep-section"><h3>' + c.ic("sliders") + c.tx("مفاتيح الميزات", "Feature flags") + '</h3><p class="mep-src">' + c.tx("الميزات غير المكتملة تبقى مخفية عن الطلاب حتى تفعيلها، ويراها مدير المنصة للتجربة.", "Unfinished features stay hidden from students until enabled; admins can preview them.") + '</p><div class="stu-form">' +
      (st.flags || []).map(function (f) { return '<label class="stu-chk"><input type="checkbox" data-flag="' + c.esc(f.key) + '"' + (f.enabled ? " checked" : "") + "> <b dir=\"ltr\">" + c.esc(f.key) + "</b> — " + c.esc(f.description || "") + "</label>"; }).join("") + "</div></section>" +
      '<section class="mep-section"><h3>' + c.ic("clip") + c.tx("سجل العمليات الإدارية", "Admin audit log") + "</h3>" +
      ((st.audit || []).length ? '<ul class="stu-list">' + st.audit.map(function (a) {
        return '<li class="stu-row"><div><strong>' + c.esc(a.action) + "</strong> <small dir=\"ltr\">" + c.esc(JSON.stringify(a.details)) + "</small><small>" + c.esc(who[a.actor] || String(a.actor || "").slice(0, 8)) + " → " + c.esc(who[a.target] || String(a.target || "").slice(0, 36)) + " · " + c.esc(c.when(a.created_at)) + "</small></div></li>";
      }).join("") + "</ul>" : '<p class="mep-src">' + c.tx("لا توجد عمليات مسجلة بعد.", "No actions recorded yet.") + "</p>") + "</section>";
  }

  /* ---------- الصورة: تصغير في المتصفح إلى 256×256 WebP ثم رفعها ---------- */
  function shrink(file) {
    return new Promise(function (res, rej) {
      if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > 8 * 1024 * 1024) return rej(new Error("type"));
      var img = new Image(), url = URL.createObjectURL(file);
      img.onload = function () {
        var s = Math.min(img.width, img.height), cv = document.createElement("canvas"); cv.width = cv.height = 256;
        cv.getContext("2d").drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 256, 256);
        URL.revokeObjectURL(url);
        cv.toBlob(function (b) { b ? res(b) : rej(new Error("encode")); }, "image/webp", 0.85);
      };
      img.onerror = function () { URL.revokeObjectURL(url); rej(new Error("type")); };
      img.src = url;
    });
  }
  function save(c, patch, okMsg) {
    return c.sb.rpc("update_my_profile", { p: patch }).then(function (r) {
      if (r.error) { c.toast(err(c, r.error), true); return false; }
      var role = c.profile && c.profile.role; c.setProfile(Object.assign({}, r.data, { role: role, __v1: true }));
      if (okMsg) c.toast(okMsg); c.draw(); return true;
    });
  }
  function upload(c, file) {
    var uid = c.user.id, path = uid + "/avatar-" + Date.now() + ".webp", bucket = c.sb.storage.from("avatars");
    c.toast(c.tx("جارٍ رفع الصورة...", "Uploading photo..."));
    return shrink(file).then(function (blob) { return bucket.upload(path, blob, { contentType: "image/webp", upsert: false }); }).then(function (r) {
      if (r.error) throw r.error;
      var url = bucket.getPublicUrl(path).data.publicUrl;
      return save(c, { avatar_url: url }, c.tx("تم تحديث الصورة.", "Photo updated.")).then(function () { cleanup(c, path); });
    }).catch(function (e) { c.toast(e.message === "type" ? c.tx("اختر صورة JPG أو PNG أو WebP أصغر من 8MB.", "Choose a JPG, PNG or WebP under 8MB.") : err(c, e), true); });
  }
  function cleanup(c, keep) {   // حذف الصور القديمة للطالب
    var b = c.sb.storage.from("avatars");
    b.list(c.user.id).then(function (r) { var old = (r.data || []).map(function (f) { return c.user.id + "/" + f.name; }).filter(function (p) { return p !== keep; }); if (old.length) b.remove(old); }).catch(function () {});
  }

  /* ---------- الأحداث: تُرجع true إن عالجت الحدث ---------- */
  function onClick(c, b) {
    var d = b.dataset;
    if (b.id === "avDel") { save(c, { avatar_url: null }, c.tx("أُزيلت الصورة.", "Photo removed.")).then(function (ok) { if (ok) cleanup(c, ""); }); return true; }
    if (d.revdev) { c.sb.rpc("revoke_device", { p_device: d.revdev }).then(function (r) { if (r.error) return c.toast(err(c, r.error), true); st.devices = st.devices.filter(function (x) { return x.device_id !== d.revdev; }); c.toast(c.tx("سيُسجَّل خروج هذا الجهاز عند فتحه التالي.", "That device will be signed out next time it opens.")); c.draw(); }); return true; }
    if (b.id === "revOthers") {
      b.disabled = true;
      c.sb.rpc("revoke_other_devices", { p_keep: deviceId(c) }).then(function (r) {
        if (r.error) { b.disabled = false; return c.toast(err(c, r.error), true); }
        return c.sb.auth.signOut({ scope: "others" }).then(function () { st.devices = st.devices.filter(function (x) { return x.device_id === deviceId(c); }); c.toast(c.tx("تم تسجيل الخروج من الأجهزة الأخرى.", "Signed out of other devices.")); c.draw(); });
      });
      return true;
    }
    if (d.setrole) {
      var sel = document.querySelector('[data-roleof="' + d.setrole + '"]'); if (!sel) return true;
      c.sb.rpc("admin_set_role", { p_user: d.setrole, p_role: sel.value }).then(function (r) { if (r.error) return c.toast(err(c, r.error), true); c.toast(c.tx("تم تحديث الدور.", "Role updated.")); adminLoad(c).then(c.draw); });
      return true;
    }
    if (d.upage) { st.uoff = Math.max(0, st.uoff + 50 * +d.upage); loadUsers(c).then(c.draw); return true; }
    return false;
  }
  function onChange(c, el) {
    var d = el.dataset;
    if (el.id === "avFile" && el.files && el.files[0]) { upload(c, el.files[0]); return true; }
    if (d.pv) { var pv = {}; pv[d.pv] = el.type === "checkbox" ? el.checked : el.value; save(c, { privacy: pv }, c.tx("تم الحفظ.", "Saved.")); return true; }
    if (d.nt) { var nt = {}; nt[d.nt] = el.checked; save(c, { notify: nt }, c.tx("تم الحفظ.", "Saved.")); return true; }
    if (d.flag) { c.sb.rpc("admin_set_flag", { p_key: d.flag, p_enabled: el.checked }).then(function (r) { if (r.error) { el.checked = !el.checked; return c.toast(err(c, r.error), true); } adminLoad(c).then(c.draw); }); return true; }
    if (el.name === "target_countries" && el.checked && el.form && el.form.querySelectorAll('[name="target_countries"]:checked').length > 8) { el.checked = false; c.toast(c.tx("يمكنك اختيار 8 بلدان كحد أقصى.", "You can choose up to 8 countries."), true); return true; }
    return false;
  }
  function onSubmit(c, f) {
    var fd = new FormData(f);
    if (f.id === "profForm") {
      var n = String(fd.get("full_name") || "").trim();
      save(c, { full_name: n, country: fd.get("country") || "", study_stage: fd.get("study_stage") || "", target_degree: fd.get("target_degree") || "", university: String(fd.get("university") || ""), major: String(fd.get("major") || ""),
        goals: String(fd.get("goals") || ""), bio: String(fd.get("bio") || ""), interests: fd.getAll("interests"), target_countries: fd.getAll("target_countries"), onboarded: true }, c.tx("تم حفظ ملفك.", "Profile saved.")).then(function (ok) {
        if (!ok) return;
        st.sch = st.sch || null;
        c.sb.auth.updateUser({ data: { full_name: n } }).then(function () { var s = c.sess(); if (s) { s.name = n; c.LS.set("meep:session", s); } });
      });
      return true;
    }
    if (f.id === "usrSearch") { st.uq = String(fd.get("q") || "").trim().slice(0, 80); st.urole = fd.get("role") || ""; st.uoff = 0; loadUsers(c).then(c.draw); return true; }
    return false;
  }

  window.MEPSP = { onAuth: onAuth, load: load, flag: flag, loadSch: loadSch, summaryTop: summaryTop, settingsHtml: settingsHtml, adminLoad: adminLoad, adminHtml: adminHtml,
    onClick: onClick, onChange: onChange, onSubmit: onSubmit, completion: completion, _matches: matches, _strengths: strengths };
})();
